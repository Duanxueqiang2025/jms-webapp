'use strict'

const $ = (selector) => document.querySelector(selector)
const canvas = $('#screen')
const ctx = canvas.getContext('2d', { alpha: false })
const keySink = $('#keySink')

const state = {
  user: null,
  assets: [],
  selectedId: null,
  detail: null,
  session: null,
  socket: null,
  retries: 0,
  meta: null
}

let frameBusy = false
let pendingFrame = null
let dragging = false
let lastMove = null
let moveTimer = null
let clickInfo = { time: 0, x: 0, y: 0, count: 1 }

/* ---------- 基础工具 ---------- */

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  if (!res.ok) {
    throw new Error((data && data.error) || `请求失败（HTTP ${res.status}）`)
  }
  return data
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function formatTime(value) {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) return ''
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function log(message, level = 'info', time) {
  const box = $('#log')
  const line = document.createElement('div')
  line.className = `log-line log-${level}`
  const stamp = document.createElement('span')
  stamp.className = 'log-time'
  stamp.textContent = formatTime(time)
  line.appendChild(stamp)
  line.appendChild(document.createTextNode(String(message)))
  box.appendChild(line)
  while (box.childElementCount > 500) box.removeChild(box.firstChild)
  box.scrollTop = box.scrollHeight
}

function fail(error) {
  log((error && error.message) || String(error), 'error')
}

/* ---------- 视图切换 ---------- */

function showApp() {
  $('#loginView').hidden = true
  $('#appView').hidden = false
  const name = (state.user && (state.user.name || state.user.username)) || ''
  $('#profileName').textContent = name ? `已登录：${name}` : '已登录'
}

function showLogin() {
  $('#appView').hidden = true
  $('#loginView').hidden = false
  $('#loginError').hidden = true
}

/* ---------- 资产列表 ---------- */

/**
 * JumpServer 5 的 type/category 可能是 {value,label} 对象，也可能是字符串。
 */
function fieldValue(field) {
  if (field === null || field === undefined) return ''
  if (typeof field === 'string') return field.trim().toLowerCase()
  if (typeof field === 'object') {
    const raw = field.value !== undefined ? field.value : field.name !== undefined ? field.name : field.label
    return String(raw === undefined ? '' : raw).trim().toLowerCase()
  }
  return String(field).trim().toLowerCase()
}

function protocolNames(asset) {
  const candidates = [asset.protocols, asset.permedProtocols, asset.permed_protocols]
  const list = candidates.find((item) => Array.isArray(item)) || []
  return list.map(fieldValue).filter(Boolean)
}

function isWebAsset(asset) {
  const type = fieldValue(asset.type)
  const category = fieldValue(asset.category)
  if (type === 'web' || type === 'website' || category === 'web') return true
  if (!type && !category) return true
  return protocolNames(asset).some((name) => name === 'http' || name === 'https')
}

function renderAssets() {
  const ul = $('#assetList')
  ul.textContent = ''
  if (!state.assets.length) {
    const li = document.createElement('li')
    li.className = 'empty'
    li.textContent = '没有可访问的 Web 资产'
    ul.appendChild(li)
    return
  }
  for (const asset of state.assets) {
    const li = document.createElement('li')
    li.dataset.id = asset.id
    if (state.selectedId === asset.id) li.classList.add('active')

    const name = document.createElement('div')
    name.className = 'asset-name'
    name.textContent = asset.name || asset.id

    const meta = document.createElement('div')
    meta.className = 'asset-meta'
    const protocols = protocolNames(asset)
    const suffix = protocols.length ? ` · ${protocols.join('/')}` : ''
    meta.textContent = `${asset.address || ''}${suffix}`

    li.appendChild(name)
    li.appendChild(meta)
    li.addEventListener('click', () => {
      selectAsset(asset.id).catch(fail)
    })
    ul.appendChild(li)
  }
}

async function loadAssets() {
  const list = await api('/api/assets')
  state.assets = (Array.isArray(list) ? list : []).filter(isWebAsset)
  renderAssets()
  log(`已加载 ${state.assets.length} 个 Web 资产`)
}

function normalizeProtocols(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => (typeof item === 'string' ? { name: item } : item))
    .filter((item) => item && item.name)
}

function fillSelect(select, options) {
  select.textContent = ''
  for (const option of options) {
    const el = document.createElement('option')
    el.value = option.value
    el.textContent = option.label
    select.appendChild(el)
  }
}

async function selectAsset(assetId) {
  state.selectedId = assetId
  document.querySelectorAll('#assetList li[data-id]').forEach((li) => {
    li.classList.toggle('active', li.dataset.id === assetId)
  })
  const detail = await api(`/api/assets/${encodeURIComponent(assetId)}`)
  state.detail = detail
  renderDetail(detail)
}

function renderDetail(detail) {
  $('#assetTitle').textContent = detail.name || detail.id
  $('#assetAddress').textContent = detail.address || ''

  const protocols = normalizeProtocols(
    detail.permedProtocols || detail.permed_protocols || detail.protocols
  )
  const webProtocols = protocols.filter((item) =>
    ['http', 'https'].includes(String(item.name || '').toLowerCase())
  )

  const accounts = Array.isArray(detail.permedAccounts)
    ? detail.permedAccounts
    : Array.isArray(detail.permed_accounts)
      ? detail.permed_accounts
      : Array.isArray(detail.accounts)
        ? detail.accounts
        : []

  const accountOptions = [{ value: '', label: '（默认账号）' }]
  for (const account of accounts) {
    const label = account.name || account.username || account.alias || account.id
    const alias = account.alias && account.alias.startsWith('@') ? ` ${account.alias}` : ''
    accountOptions.push({ value: account.id, label: `${label}${alias}` })
  }

  const protocolOptions = (webProtocols.length ? webProtocols : protocols).map((item) => ({
    value: item.name,
    label: item.port ? `${item.name} (${item.port})` : item.name
  }))

  $('#protocolSelect').textContent = ''
  fillSelect($('#protocolSelect'), protocolOptions)
  fillSelect($('#accountSelect'), accountOptions)

  const controls = $('#assetControls')
  controls.hidden = false
  const connectBtn = $('#connectBtn')
  if (!webProtocols.length) {
    connectBtn.disabled = true
    log(`${detail.name || detail.id} 没有可用的 HTTP/HTTPS 协议`, 'warn')
  } else if (!accounts.length) {
    connectBtn.disabled = true
    log(`${detail.name || detail.id} 未绑定账号，请先在 JumpServer 上配置`, 'warn')
  } else {
    connectBtn.disabled = false
  }
}

/* ---------- 登录 / 退出 ---------- */

async function login(event) {
  event.preventDefault()
  const errorEl = $('#loginError')
  errorEl.hidden = true
  const button = $('#loginBtn')
  button.disabled = true
  try {
    const payload = {
      baseUrl: $('#baseUrl').value.trim(),
      proxyUrl: $('#proxyUrl').value.trim(),
      username: $('#username').value.trim(),
      password: $('#password').value
    }
    if (!payload.username || !payload.password) throw new Error('请输入用户名和密码')
    const data = await api('/api/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    state.user = data.user || null
    localStorage.setItem('jms.baseUrl', payload.baseUrl)
    localStorage.setItem('jms.proxyUrl', payload.proxyUrl)
    $('#password').value = ''
    showApp()
    log('登录成功', 'ok')
    await loadAssets()
    await loadOverrides()
  } catch (error) {
    errorEl.textContent = error.message
    errorEl.hidden = false
  } finally {
    button.disabled = false
  }
}

async function logout() {
  await disconnect()
  await api('/api/logout', { method: 'POST' }).catch(() => {})
  state.user = null
  state.assets = []
  state.selectedId = null
  state.detail = null
  $('#assetList').innerHTML = '<li class="empty">登录后显示有权限的资产</li>'
  $('#assetTitle').textContent = '未选择资产'
  $('#assetAddress').textContent = '选择左侧资产查看连接信息'
  $('#assetControls').hidden = true
  showLogin()
}

/* ---------- 代填覆盖配置 ---------- */

async function loadOverrides() {
  const data = await api('/api/overrides')
  $('#overridesText').value = JSON.stringify(data || {}, null, 2)
}

async function saveOverrides() {
  const text = $('#overridesText').value.trim()
  let parsed = {}
  try {
    parsed = text ? JSON.parse(text) : {}
  } catch (error) {
    log(`覆盖配置不是合法 JSON：${error.message}`, 'error')
    return
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    log('覆盖配置必须是 JSON 对象', 'error')
    return
  }
  await api('/api/overrides', { method: 'PUT', body: JSON.stringify(parsed) })
  log('覆盖配置已保存', 'ok')
}

/* ---------- 会话与画面 ---------- */

function send(message) {
  if (!state.socket || state.socket.readyState !== WebSocket.OPEN) return
  try {
    state.socket.send(JSON.stringify(message))
  } catch {
    // ignore
  }
}

function sendText(text) {
  if (!text) return
  send({ type: 'text', text: String(text) })
}

function showStage() {
  $('#stageEmpty').hidden = true
  canvas.hidden = false
  $('#toolbar').hidden = false
}

function clearStage() {
  state.meta = null
  canvas.hidden = true
  $('#toolbar').hidden = true
  $('#stageEmpty').hidden = false
  $('#textInput').value = ''
  try {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  } catch {
    // ignore
  }
}

function resetSession() {
  state.session = null
  state.retries = 0
  const socket = state.socket
  state.socket = null
  if (socket) {
    try {
      socket.close()
    } catch {
      // ignore
    }
  }
  clearStage()
}

async function connect() {
  if (!state.selectedId) return
  const button = $('#connectBtn')
  button.disabled = true
  try {
    const protocol = $('#protocolSelect').value || ''
    const accountId = $('#accountSelect').value || ''
    log(`正在连接：${(state.detail && state.detail.name) || state.selectedId}`)
    const data = await api('/api/connect', {
      method: 'POST',
      body: JSON.stringify({ assetId: state.selectedId, accountId, protocol })
    })
    state.session = data
    state.retries = 0
    showStage()
    log(`会话已创建：${data.targetUrl}`, 'ok')
    if (data.autofill && !data.autofill.available) {
      log('服务端未启用基本代填：请检查资产“自动代填”与三个选择器', 'warn')
    }
    openStream(data.key)
  } catch (error) {
    fail(error)
  } finally {
    button.disabled = false
  }
}

async function disconnect() {
  const session = state.session
  resetSession()
  if (session) {
    await api(`/api/sessions/${encodeURIComponent(session.key)}/close`, {
      method: 'POST'
    }).catch(() => {})
    log('已断开 Web 会话', 'ok')
  }
}

function openStream(key) {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  const socket = new WebSocket(`${protocol}//${location.host}/ws?key=${encodeURIComponent(key)}`)
  socket.binaryType = 'arraybuffer'
  state.socket = socket

  socket.addEventListener('open', () => {
    state.retries = 0
  })

  socket.addEventListener('message', (event) => {
    if (typeof event.data === 'string') {
      let message
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }
      if (message.type === 'meta') {
        applyMeta(message.width, message.height)
      } else if (message.type === 'log') {
        log(message.message, message.level, message.time)
      } else if (message.type === 'closed') {
        log(message.reason || '会话已关闭', 'warn')
        resetSession()
      }
      return
    }
    drawFrame(event.data)
  })

  socket.addEventListener('close', () => {
    if (state.socket !== socket) return
    state.socket = null
    if (!state.session) return
    if (state.retries < 2) {
      state.retries += 1
      log('画面连接中断，正在重连…', 'warn')
      setTimeout(() => {
        if (state.session) openStream(state.session.key)
      }, 1000)
      return
    }
    log('画面连接已断开', 'error')
    resetSession()
  })

  socket.addEventListener('error', () => {})
}

function applyMeta(width, height) {
  if (!width || !height) return
  state.meta = { width, height }
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  layoutCanvas()
}

function layoutCanvas() {
  if (!state.meta) return
  const stage = $('#stage')
  const rect = stage.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const ratio = state.meta.width / state.meta.height
  let width = rect.width - 32
  let height = width / ratio
  if (height > rect.height - 32) {
    height = rect.height - 32
    width = height * ratio
  }
  canvas.style.width = `${Math.max(160, Math.floor(width))}px`
  canvas.style.height = `${Math.max(100, Math.floor(height))}px`
}

async function drawFrame(buffer) {
  if (frameBusy) {
    pendingFrame = buffer
    return
  }
  frameBusy = true
  try {
    if (!state.meta) return
    if (canvas.width !== state.meta.width || canvas.height !== state.meta.height) {
      canvas.width = state.meta.width
      canvas.height = state.meta.height
      layoutCanvas()
    }
    const bitmap = await createImageBitmap(new Blob([buffer], { type: 'image/jpeg' }))
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
  } catch {
    // 帧解码失败时跳过，等待下一帧
  } finally {
    frameBusy = false
    if (pendingFrame) {
      const next = pendingFrame
      pendingFrame = null
      drawFrame(next)
    }
  }
}

/* ---------- 输入转发 ---------- */

function modifiersOf(event) {
  return {
    alt: event.altKey,
    ctrl: event.ctrlKey,
    meta: event.metaKey,
    shift: event.shiftKey
  }
}

function pointOf(event) {
  const rect = canvas.getBoundingClientRect()
  const x = rect.width ? (event.clientX - rect.left) / rect.width : 0
  const y = rect.height ? (event.clientY - rect.top) / rect.height : 0
  return {
    x: Math.min(1, Math.max(0, x)),
    y: Math.min(1, Math.max(0, y))
  }
}

function buttonName(button) {
  return ['left', 'middle', 'right'][button] || 'none'
}

function nextClickCount(event) {
  const now = Date.now()
  const point = pointOf(event)
  const sameSpot = Math.abs(point.x - clickInfo.x) < 0.01 && Math.abs(point.y - clickInfo.y) < 0.01
  if (now - clickInfo.time < 400 && sameSpot) {
    clickInfo.count = Math.min(3, clickInfo.count + 1)
  } else {
    clickInfo.count = 1
  }
  clickInfo.time = now
  clickInfo.x = point.x
  clickInfo.y = point.y
  return clickInfo.count
}

function focusSink() {
  try {
    keySink.focus({ preventScroll: true })
  } catch {
    keySink.focus()
  }
}

function bindCanvasEvents() {
  canvas.addEventListener('contextmenu', (event) => event.preventDefault())

  canvas.addEventListener('mousedown', (event) => {
    if (!state.session) return
    event.preventDefault()
    focusSink()
    if (event.button === 0) dragging = true
    const point = pointOf(event)
    send({
      type: 'mouse',
      action: 'down',
      ...point,
      button: buttonName(event.button),
      buttons: event.buttons & 7,
      clickCount: nextClickCount(event),
      ...modifiersOf(event)
    })
  })

  canvas.addEventListener('mousemove', (event) => {
    if (!state.session) return
    lastMove = event
    if (moveTimer) return
    moveTimer = setTimeout(() => {
      moveTimer = null
      if (!lastMove || !state.session) return
      const point = pointOf(lastMove)
      send({
        type: 'mouse',
        action: 'move',
        ...point,
        button: 'none',
        buttons: lastMove.buttons & 7,
        clickCount: 0,
        ...modifiersOf(lastMove)
      })
    }, 30)
  })

  window.addEventListener('mouseup', (event) => {
    if (!dragging || !state.session) return
    dragging = false
    const point = pointOf(event)
    send({
      type: 'mouse',
      action: 'up',
      ...point,
      button: buttonName(event.button),
      buttons: event.buttons & 7,
      clickCount: 1,
      ...modifiersOf(event)
    })
  })

  canvas.addEventListener(
    'wheel',
    (event) => {
      if (!state.session) return
      event.preventDefault()
      const point = pointOf(event)
      send({
        type: 'mouse',
        action: 'wheel',
        ...point,
        deltaX: event.deltaX,
        deltaY: event.deltaY,
        ...modifiersOf(event)
      })
    },
    { passive: false }
  )
}

function bindKeyboard() {
  keySink.addEventListener('keydown', (event) => {
    if (!state.session) return
    if (event.isComposing) return
    const command = event.ctrlKey || event.metaKey
    // 让浏览器触发 paste 事件，内容随事件发送到远端
    if (command && (event.key === 'v' || event.key === 'V')) return

    if (event.key.length === 1 && !command) {
      event.preventDefault()
      sendText(event.key)
      return
    }
    event.preventDefault()
    send({
      type: 'key',
      action: 'down',
      key: event.key,
      code: event.code,
      vk: event.keyCode,
      ...modifiersOf(event)
    })
    setTimeout(() => {
      keySink.value = ''
    }, 0)
  })

  keySink.addEventListener('keyup', (event) => {
    if (!state.session) return
    if (event.key.length === 1 && !(event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    send({
      type: 'key',
      action: 'up',
      key: event.key,
      code: event.code,
      vk: event.keyCode,
      ...modifiersOf(event)
    })
  })

  keySink.addEventListener('paste', (event) => {
    if (!state.session) return
    const text = event.clipboardData && event.clipboardData.getData('text')
    event.preventDefault()
    keySink.value = ''
    if (text) sendText(text)
  })
}

/* ---------- 事件绑定 ---------- */

function bindEvents() {
  $('#loginForm').addEventListener('submit', (event) => {
    login(event).catch(fail)
  })
  $('#logoutBtn').addEventListener('click', () => {
    logout().catch(fail)
  })
  $('#refreshBtn').addEventListener('click', () => {
    loadAssets().catch(fail)
  })
  $('#connectBtn').addEventListener('click', () => {
    connect().catch(fail)
  })
  $('#saveOverridesBtn').addEventListener('click', () => {
    saveOverrides().catch(fail)
  })
  $('#reloadOverridesBtn').addEventListener('click', () => {
    loadOverrides().catch(fail)
  })
  $('#clearLogBtn').addEventListener('click', () => {
    $('#log').textContent = ''
  })

  $('#toolbar').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-act]')
    if (!button) return
    const action = button.dataset.act
    if (action === 'disconnect') {
      disconnect().catch(fail)
      return
    }
    if (action === 'fullscreen') {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      } else {
        $('#stage').requestFullscreen().catch(() => {})
      }
      return
    }
    send({ type: 'nav', action })
    focusSink()
  })

  const textInput = $('#textInput')
  textInput.addEventListener('keydown', (event) => {
    event.stopPropagation()
    if (event.key !== 'Enter') return
    event.preventDefault()
    const value = textInput.value
    textInput.value = ''
    sendText(value)
  })

  window.addEventListener('resize', layoutCanvas)
  document.addEventListener('fullscreenchange', () => {
    setTimeout(layoutCanvas, 60)
  })
  window.addEventListener('beforeunload', () => {
    if (!state.session) return
    try {
      navigator.sendBeacon(`/api/sessions/${encodeURIComponent(state.session.key)}/close`)
    } catch {
      // ignore
    }
  })

  bindCanvasEvents()
  bindKeyboard()
}

/* ---------- 初始化 ---------- */

async function init() {
  $('#baseUrl').value = localStorage.getItem('jms.baseUrl') || 'http://192.168.158.188:8090'
  $('#proxyUrl').value = localStorage.getItem('jms.proxyUrl') || ''
  bindEvents()

  try {
    const me = await api('/api/me')
    state.user = me.user || null
    if (!state.user) {
      showLogin()
      return
    }
    showApp()
    await loadAssets()
    await loadOverrides()
  } catch {
    showLogin()
  }
}

init().catch(fail)
