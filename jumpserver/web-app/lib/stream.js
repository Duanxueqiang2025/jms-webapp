'use strict'

function modifiersOf(payload) {
  let value = 0
  if (payload.alt) value |= 1
  if (payload.ctrl) value |= 2
  if (payload.meta) value |= 4
  if (payload.shift) value |= 8
  return value
}

function clamp01(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.min(1, Math.max(0, num))
}

/**
 * CDP screencast 串流 + 输入事件转发。
 * 每个浏览器会话对应一个 Streamer，同一时刻只服务一个浏览器端 WebSocket。
 */
class Streamer {
  constructor({ cdp, page, send }) {
    this.cdp = cdp
    this.page = page
    this.send = send
    this.running = false
    this.meta = null
    this._onFrame = this._onFrame.bind(this)
  }

  async start() {
    if (this.running) return
    this.running = true
    await this.cdp.send('Page.enable')
    // 输入坐标使用页面视口（CSS 像素），screencast 的 metadata 在部分浏览器
    // 形态下会小于真实视口（例如系统 Chrome 的 headless=new），不能用于换算。
    await this.syncViewport()
    this.cdp.on('Page.screencastFrame', this._onFrame)
    await this.cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 65,
      maxWidth: 1600,
      maxHeight: 1000,
      everyNthFrame: 1
    })
  }

  async syncViewport() {
    let timer = null
    try {
      const timeout = new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), 3000)
        if (timer.unref) timer.unref()
      })
      const size = await Promise.race([
        this.page.evaluate(() => ({
          width: window.innerWidth,
          height: window.innerHeight
        })),
        timeout
      ])
      if (size && size.width && size.height) {
        this.meta = { width: Math.round(size.width), height: Math.round(size.height) }
        this.send(JSON.stringify({ type: 'meta', width: this.meta.width, height: this.meta.height }))
      }
    } catch {
      // 页面尚未就绪时，回退到 screencast metadata
    } finally {
      if (timer) clearTimeout(timer)
    }
  }

  async stop() {
    if (!this.running) return
    this.running = false
    this.cdp.off('Page.screencastFrame', this._onFrame)
    try {
      await this.cdp.send('Page.stopScreencast')
    } catch {
      // 页面可能已关闭
    }
  }

  async _onFrame(event) {
    const { data, metadata, sessionId } = event || {}
    try {
      await this.cdp.send('Page.screencastFrameAck', { sessionId })
    } catch {
      // ignore
    }
    if (!data || !metadata) return
    if (!this.meta) {
      const width = Math.round(metadata.deviceWidth || 1280)
      const height = Math.round(metadata.deviceHeight || 800)
      this.meta = { width, height }
      this.send(JSON.stringify({ type: 'meta', width, height }))
    }
    this.send(Buffer.from(data, 'base64'))
  }

  _point(payload) {
    const meta = this.meta || { width: 1280, height: 800 }
    return {
      x: Math.round(clamp01(payload.x) * meta.width),
      y: Math.round(clamp01(payload.y) * meta.height)
    }
  }

  async handleMessage(raw) {
    let msg
    try {
      msg = JSON.parse(raw.toString())
    } catch {
      return
    }
    if (!msg || typeof msg !== 'object') return
    switch (msg.type) {
      case 'mouse':
        return this._mouse(msg)
      case 'key':
        return this._key(msg)
      case 'text':
        return this._text(msg)
      case 'resize':
        return this._resize(msg)
      case 'nav':
        return this._nav(msg)
      default:
        return undefined
    }
  }

  async _mouse(msg) {
    const { x, y } = this._point(msg)
    const modifiers = modifiersOf(msg)
    if (msg.action === 'wheel') {
      await this.cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseWheel',
        x,
        y,
        deltaX: Number(msg.deltaX) || 0,
        deltaY: Number(msg.deltaY) || 0,
        modifiers
      })
      return
    }
    const type =
      msg.action === 'down' ? 'mousePressed' : msg.action === 'up' ? 'mouseReleased' : 'mouseMoved'
    const button = ['left', 'middle', 'right'].includes(msg.button) ? msg.button : 'none'
    await this.cdp.send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button,
      buttons: Number(msg.buttons) || 0,
      clickCount: type === 'mouseMoved' ? 0 : Math.max(1, Number(msg.clickCount) || 1),
      modifiers
    })
  }

  async _key(msg) {
    const modifiers = modifiersOf(msg)
    const vk = Number(msg.vk) || 0
    const base = {
      modifiers,
      key: String(msg.key || ''),
      code: String(msg.code || ''),
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk
    }
    if (msg.action === 'up') {
      await this.cdp.send('Input.dispatchKeyEvent', { ...base, type: 'keyUp' })
      return
    }
    if (base.key === 'Enter') {
      await this.cdp.send('Input.dispatchKeyEvent', {
        ...base,
        type: 'keyDown',
        text: '\r',
        unmodifiedText: '\r'
      })
    } else {
      await this.cdp.send('Input.dispatchKeyEvent', { ...base, type: 'rawKeyDown' })
    }
  }

  async _text(msg) {
    const text = String(msg.text || '')
    if (!text) return
    await this.cdp.send('Input.insertText', { text })
  }

  async _resize(msg) {
    const width = Math.min(1920, Math.max(640, Math.round(Number(msg.width) || 1280)))
    const height = Math.min(1200, Math.max(400, Math.round(Number(msg.height) || 800)))
    await this.page.setViewportSize({ width, height })
    await this.syncViewport()
  }

  async _nav(msg) {
    const action = String(msg.action || '')
    if (action === 'reload') {
      this.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {})
    } else if (action === 'back') {
      this.page.goBack({ waitUntil: 'domcontentloaded' }).catch(() => {})
    } else if (action === 'forward') {
      this.page.goForward({ waitUntil: 'domcontentloaded' }).catch(() => {})
    }
  }
}

module.exports = { Streamer }
