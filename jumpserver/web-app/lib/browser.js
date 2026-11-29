'use strict'

const { chromium } = require('playwright')

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function escapeAttr(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

/**
 * 把 JumpServer 选择器（name=/id=/type=/class_name=/css=/xpath=）转换为 Playwright 选择器。
 */
function toPlaywrightSelector(raw) {
  const text = String(raw || '').trim()
  if (!text) return ''
  const idx = text.indexOf('=')
  if (idx < 0) return text
  const key = text.slice(0, idx).trim().toLowerCase()
  const value = text.slice(idx + 1).trim()
  if (!value) return ''
  switch (key) {
    case 'name':
      return `[name="${escapeAttr(value)}"]`
    case 'id':
      return `[id="${escapeAttr(value)}"]`
    case 'type':
      return `[type="${escapeAttr(value)}"]`
    case 'class_name':
      return `[class~="${escapeAttr(value)}"]`
    case 'css':
    case 'css_selector':
      return value
    case 'xpath':
      return `xpath=${value}`
    default:
      return text
  }
}

async function fillLocator(locator, value, inputMode) {
  await locator.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {})
  await locator.click({ timeout: 5000 }).catch(() => {})
  if (String(inputMode || '').toLowerCase() === 'typing') {
    // 某些前端框架只监听真实按键事件，原生赋值会被忽略。
    await locator.fill('', { timeout: 5000 }).catch(() => {})
    await locator.pressSequentially(String(value), { delay: 30 })
  } else {
    await locator.fill(String(value))
  }
}

/**
 * 在目标页面中等待登录框并代填。仅使用服务端下发（或本机覆盖）的选择器，
 * 用户名密码来自一次性解密的凭据。
 */
async function runAutofill(page, { fillConfig, credentials, log = () => {} }) {
  const passwordSelector = toPlaywrightSelector(fillConfig.passwordSelector)
  if (!passwordSelector) {
    log('未配置密码选择器，跳过自动代填', 'warn')
    return false
  }
  const usernameSelector = toPlaywrightSelector(fillConfig.usernameSelector)
  const submitSelector = toPlaywrightSelector(fillConfig.submitSelector)
  const timeout = Math.max(5000, Number(fillConfig.timeoutMs) || 20000)

  log('等待页面登录表单…')
  await page.waitForSelector(passwordSelector, { state: 'attached', timeout })
  log('已找到登录表单，正在填写账号密码')

  if (usernameSelector && credentials.username) {
    await fillLocator(page.locator(usernameSelector).first(), credentials.username, fillConfig.inputMode)
  }
  await fillLocator(page.locator(passwordSelector).first(), credentials.password, fillConfig.inputMode)

  if (submitSelector) {
    const submit = page.locator(submitSelector).first()
    await submit.waitFor({ state: 'visible', timeout: Math.min(timeout, 8000) }).catch(() => {})
    await sleep(Math.max(0, Number(fillConfig.delayMs) || 0))
    await submit.click({ timeout: 8000 }).catch(async () => {
      await submit.click({ force: true, timeout: 5000 }).catch(() => {})
    })
  }
  log('已提交登录表单', 'ok')
  return true
}

class BrowserManager {
  constructor({ maxSessions = 4, channel = '' } = {}) {
    this.maxSessions = maxSessions
    this.channel = channel
    this.browser = null
    this.launching = null
    this.sessions = new Map()
  }

  async ensureBrowser() {
    if (this.browser && this.browser.isConnected()) return this.browser
    if (!this.launching) {
      const options = {
        headless: process.env.HEADLESS !== '0',
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
      }
      if (this.channel) options.channel = this.channel
      this.launching = chromium
        .launch(options)
        .then((browser) => {
          this.browser = browser
          this.launching = null
          browser.on('disconnected', () => {
            this.browser = null
            for (const key of [...this.sessions.keys()]) {
              this.close(key).catch(() => {})
            }
          })
          return browser
        })
        .catch((err) => {
          this.launching = null
          throw err
        })
    }
    return this.launching
  }

  async open({ key, proxyUrl, proxyUsername, proxyPassword, viewport }) {
    if (this.sessions.size >= this.maxSessions) {
      throw new Error('并发会话已达上限，请先关闭其他资产页面')
    }
    const browser = await this.ensureBrowser()
    const proxy = new URL(proxyUrl)
    const context = await browser.newContext({
      proxy: {
        server: `${proxy.protocol}//${proxy.host}`,
        username: proxyUsername,
        password: proxyPassword
      },
      ignoreHTTPSErrors: true,
      viewport: viewport || { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      locale: 'zh-CN',
      acceptDownloads: false
    })
    const page = await context.newPage()
    page.setDefaultTimeout(20000)
    const cdp = await context.newCDPSession(page)
    const record = { key, context, page, cdp, createdAt: Date.now() }
    this.sessions.set(key, record)
    context.on('close', () => {
      this.sessions.delete(key)
    })
    return record
  }

  get(key) {
    return this.sessions.get(key) || null
  }

  async close(key) {
    const record = this.sessions.get(key)
    if (!record) return
    this.sessions.delete(key)
    try {
      await record.context.close()
    } catch {
      // 浏览器可能已经退出
    }
  }

  async closeAll() {
    await Promise.all([...this.sessions.keys()].map((key) => this.close(key)))
  }
}

module.exports = { BrowserManager, runAutofill, toPlaywrightSelector }
