'use strict'

const { app, BrowserWindow, ipcMain, session, Menu } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const { JmsClient, normalizeBaseUrl } = require('./lib/jms')
const webproxy = require('./lib/webproxy')

// 主进程兜底日志：未捕获异常/未处理 Promise 不再让整个客户端直接退出。
process.on('uncaughtException', (err) => {
  log('[main] uncaughtException:', err)
})
process.on('unhandledRejection', (reason) => {
  log('[main] unhandledRejection:', reason)
})

let mainWindow = null
let client = null
let profile = null

// webContents.id -> 会话上下文（代理、票据、凭据、填充配置）
const assetContexts = new Map()
// 代理认证必须走 app 级 login 事件：会话级 login 不会收到 CONNECT 407。
const proxyAuthBySession = new Map()

function userFile(name) {
  return path.join(app.getPath('userData'), name)
}

// 关键流程写入 userData/main.log，窗口异常消失时也能回溯原因。
function log(...args) {
  const text = args
    .map((item) => {
      if (item instanceof Error) return item.stack || item.message
      if (typeof item === 'object') {
        try {
          return JSON.stringify(item)
        } catch {
          return String(item)
        }
      }
      return String(item)
    })
    .join(' ')
  console.log(text)
  try {
    fs.appendFileSync(userFile('main.log'), `[${new Date().toISOString()}] ${text}\n`)
  } catch {
    // 日志失败不影响主流程
  }
}

function readJsonFile(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

function writeJsonFile(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(value, null, 2), 'utf8')
}

function loadSettings() {
  const raw = readJsonFile(userFile('settings.json'), {})
  return {
    baseUrl: typeof raw.baseUrl === 'string' ? raw.baseUrl.trim() : '',
    proxyUrl: typeof raw.proxyUrl === 'string' ? raw.proxyUrl.trim() : '',
    insecureTls: !!raw.insecureTls
  }
}

function applyTlsSetting(settings) {
  if (settings.insecureTls) {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
  } else {
    delete process.env.NODE_TLS_REJECT_UNAUTHORIZED
  }
}

function deriveProxyUrl(baseUrl) {
  const url = new URL(baseUrl)
  return `http://${url.hostname}:5001`
}

function ensureClient() {
  const settings = loadSettings()
  if (!settings.baseUrl) throw new Error('请先填写 JumpServer 访问地址')
  const baseUrl = normalizeBaseUrl(settings.baseUrl)
  if (!client || client.baseUrl !== baseUrl) {
    client = new JmsClient(baseUrl)
  }
  return client
}

function loadOverrides() {
  const raw = readJsonFile(userFile('web-autofill.json'), {})
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
}

function normalizeOrigin(value) {
  try {
    const url = new URL(String(value))
    const port = url.port ? `:${url.port}` : ''
    return `${url.protocol}//${url.hostname.toLowerCase()}${port}`
  } catch {
    return ''
  }
}

function matchOverride(overrides, origin) {
  if (!overrides) return null
  const key = normalizeOrigin(origin)
  return overrides[key] || overrides[origin] || overrides['*'] || null
}

function pick(candidate, fallback) {
  const value = typeof candidate === 'string' ? candidate.trim() : ''
  return value || fallback || ''
}

function normalizeProtocols(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => (typeof item === 'string' ? { name: item } : item))
    .filter((item) => item && item.name)
}

function selectAccount(accounts, accountId) {
  const list = Array.isArray(accounts) ? accounts : []
  if (!list.length) return null
  if (accountId) {
    const found = list.find((item) => item.id === accountId)
    if (found) return found
  }
  const withoutAlias = list.filter((item) => !String(item.alias || '').startsWith('@'))
  const passwordAccount = withoutAlias.find(
    (item) => item.has_secret !== false && (!item.secret_type || item.secret_type === 'password')
  )
  return passwordAccount || withoutAlias[0] || list[0]
}

function sendStatus(message, level = 'info') {
  const payload = { message, level, time: new Date().toISOString() }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('status', payload)
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function takeCredentials(ctx) {
  if (ctx.credentialPromise) return ctx.credentialPromise
  ctx.credentialPromise = (async () => {
    const response = await webproxy.releaseCredentials({
      proxyUrl: ctx.proxyUrl,
      credentialId: ctx.ws.id,
      accessToken: ctx.ws.access_token,
      origin: ctx.ws.origin
    })
    return webproxy.decryptCredentials({
      privateKey: ctx.keys.privateKey,
      serverPublicKey: ctx.ws.server_public_key,
      nonce: response.nonce,
      ciphertext: response.ciphertext,
      credentialId: ctx.ws.id,
      origin: ctx.ws.origin
    })
  })()
  return ctx.credentialPromise
}

async function openWebAsset({ assetId, accountId, protocolName }) {
  if (!client || !client.accessToken) throw new Error('请先登录 JumpServer')

  const settings = loadSettings()
  const proxyUrl = webproxy.normalizeProxyUrl(
    settings.proxyUrl || deriveProxyUrl(settings.baseUrl || client.baseUrl)
  )

  const detail = await client.getAssetDetail(assetId)
  const protocols = normalizeProtocols(
    detail.permedProtocols || detail.permed_protocols || detail.protocols
  )
  const webProtocols = protocols.filter((item) =>
    ['http', 'https'].includes(String(item.name || '').toLowerCase())
  )
  if (!webProtocols.length) throw new Error('该资产没有可用的 HTTP/HTTPS 协议')

  const protocol = protocolName
    ? webProtocols.find((item) => item.name === protocolName) || webProtocols[0]
    : webProtocols[0]
  const protocolValue = String(protocol.name || '').toLowerCase()

  const accounts = Array.isArray(detail.permedAccounts)
    ? detail.permedAccounts
    : Array.isArray(detail.permed_accounts)
      ? detail.permed_accounts
      : Array.isArray(detail.accounts)
        ? detail.accounts
        : []
  const account = selectAccount(accounts, accountId)
  if (!account) {
    throw new Error('该资产没有可用账号，请先在 JumpServer 上给资产绑定账号')
  }

  sendStatus(`正在创建连接令牌：${detail.name || assetId} / ${protocolValue}`)

  const token = await client.createConnectToken({
    assetId,
    accountId: account.id,
    protocol: protocolValue
  })
  const ticket = await client.createConnectTicket(token.id)
  const keys = webproxy.generateKeyPair()
  const ws = await webproxy.createWebSession({
    proxyUrl,
    ticket,
    tokenId: token.id,
    tokenValue: token.value,
    clientPublicKey: keys.publicKey
  })

  const partition = `jms-web-${ws.session_id}`
  const target = new URL(proxyUrl)
  const ses = session.fromPartition(partition)
  await ses.setProxy({
    proxyRules: `${target.hostname}:${target.port || '80'}`,
    proxyBypassRules: ''
  })
  // Web 资产多为自签证书，此会话只用于该资产，禁用证书校验由用户自行承担风险。
  ses.setCertificateVerifyProc((_request, callback) => callback(0))
  // Electron 的会话级 login 不会收到 HTTPS CONNECT 的 407，必须在 app 级处理。
  proxyAuthBySession.set(ses, { username: ws.session_id, password: ticket })

  const override = matchOverride(loadOverrides(), ws.origin)
  const fillConfig = {
    usernameSelector: pick(override && override.usernameSelector, ws.username_selector),
    passwordSelector: pick(override && override.passwordSelector, ws.password_selector),
    submitSelector: pick(override && override.submitSelector, ws.submit_selector),
    inputMode: (override && override.inputMode) || 'auto',
    delayMs: override && Number.isFinite(override.delayMs) ? override.delayMs : 600,
    timeoutMs: override && Number.isFinite(override.timeoutMs) ? override.timeoutMs : 20000
  }

  const win = new BrowserWindow({
    width: 1280,
    height: 900,
    title: `Web 资产 - ${detail.name || detail.address || ''}`,
    autoHideMenuBar: true,
    webPreferences: {
      partition,
      preload: path.join(__dirname, 'preload-asset.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false
    }
  })

  const wcId = win.webContents.id
  const ctx = {
    proxyUrl,
    ticket,
    ws,
    keys,
    credentialPromise: null,
    credentialRequested: false,
    fillConfig
  }
  assetContexts.set(wcId, ctx)

  win.webContents.on('dom-ready', () => {
    // 每次导航都尝试初始化：登录页常由跳转后才出现。
    if (ctx.credentialRequested) return
    if (!ws.id || !ws.access_token) {
      sendStatus(
        '服务端未启用基本代填：请在 JumpServer 资产上把“自动代填”设为“基本”，并填写用户名/密码/提交选择器',
        'warn'
      )
      return
    }
    if (!fillConfig.passwordSelector) {
      sendStatus('缺少密码选择器，跳过自动填充', 'warn')
      return
    }
    win.webContents.send('web-autofill:init', { ...fillConfig })
  })

  win.webContents.on('did-fail-load', (_event, code, description, url) => {
    sendStatus(`页面加载失败(${code} ${description}): ${url}`, 'error')
  })

  win.loadURL(ws.target_url).catch((err) => {
    sendStatus(`打开页面失败: ${err.message}`, 'error')
  })

  const heartbeatTimer = setInterval(() => {
    webproxy
      .heartbeat({ proxyUrl, sessionId: ws.session_id, ticket })
      .catch((err) => sendStatus(`会话心跳失败: ${err.message}`, 'warn'))
  }, 60000)

  win.on('closed', () => {
    clearInterval(heartbeatTimer)
    assetContexts.delete(wcId)
    proxyAuthBySession.delete(ses)
    webproxy.closeSession({ proxyUrl, sessionId: ws.session_id, ticket }).catch(() => {})
    sendStatus('Web 会话已关闭，JumpServer 会话记录已同步结束')
  })

  return {
    ok: true,
    targetUrl: ws.target_url,
    origin: ws.origin,
    autofillAvailable: !!(ws.id && ws.access_token),
    selectors: {
      usernameSelector: fillConfig.usernameSelector,
      passwordSelector: fillConfig.passwordSelector,
      submitSelector: fillConfig.submitSelector
    }
  }
}

function registerIpc() {
  ipcMain.handle('app:info', () => ({
    version: app.getVersion(),
    electron: process.versions.electron,
    userData: app.getPath('userData')
  }))

  ipcMain.on('renderer-log', (_event, payload) => {
    if (!payload || !payload.message) return
    log(`[ui:${payload.level || 'info'}]`, payload.message)
  })

  ipcMain.handle('settings:get', () => loadSettings())

  ipcMain.handle('settings:save', (_event, input) => {
    const settings = {
      baseUrl: String((input && input.baseUrl) || '').trim(),
      proxyUrl: String((input && input.proxyUrl) || '').trim(),
      insecureTls: !!(input && input.insecureTls)
    }
    writeJsonFile(userFile('settings.json'), settings)
    applyTlsSetting(settings)
    return settings
  })

  ipcMain.handle('auth:login', async () => {
    const jms = ensureClient()
    log('[auth] login start', jms.baseUrl)
    await jms.discover()
    const request = jms.buildAuthorizationRequest()
    const callbackPromise = jms.waitForCallback()

    const authWin = new BrowserWindow({
      width: 860,
      height: 920,
      title: 'JumpServer 登录',
      autoHideMenuBar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    })

    // JumpServer 只注册了 jms2://auth/callback。自定义协议的跳转在 Electron 里
    // 不会触发 will-navigate，必须用 will-frame-navigate 拦截并 preventDefault，
    // 否则 Chromium 会真的去拉起系统协议处理器。
    const handleRedirect = (event, url) => {
      if (!url || !url.startsWith('jms2:')) return
      log('[auth] intercept redirect', url.split('?')[0], url.includes('code=') ? 'has-code' : 'no-code')
      event.preventDefault()
      jms.completeCallback(url)
    }
    authWin.webContents.on('will-redirect', handleRedirect)
    authWin.webContents.on('will-navigate', handleRedirect)
    authWin.webContents.on('will-frame-navigate', (event) => {
      const url = event && event.url
      if (!url || !url.startsWith('jms2:')) return
      log('[auth] intercept frame redirect', url.split('?')[0], url.includes('code=') ? 'has-code' : 'no-code')
      if (typeof event.preventDefault === 'function') event.preventDefault()
      jms.completeCallback(url)
    })
    authWin.webContents.setWindowOpenHandler(({ url }) => {
      if (url && url.startsWith('jms2:')) {
        log('[auth] intercept window.open', url.split('?')[0])
        jms.completeCallback(url)
      }
      return { action: 'deny' }
    })
    authWin.webContents.on('did-fail-load', (_event, code, description, validatedURL) => {
      if (validatedURL && validatedURL.startsWith('jms2:')) {
        jms.completeCallback(validatedURL)
      } else {
        log('[auth] did-fail-load', code, description, validatedURL)
      }
    })

    authWin.on('close', () => {
      log('[window] auth close')
    })
    authWin.on('closed', () => {
      log('[window] auth closed')
      jms.cancelCallback()
    })
    authWin.webContents.on('render-process-gone', (_event, details) => {
      log('[auth] renderer gone', details)
    })
    // 登录页内的表单跳转会让 loadURL 以 ERR_ABORTED 结束，属正常现象；
    // 这里必须捕获，避免未处理的 Promise 拒绝。
    authWin.loadURL(request.authUrl).catch((err) => {
      if (!err || err.code !== 'ERR_ABORTED') {
        log('[auth] loadURL failed:', err && err.message)
      }
    })

    try {
      const callback = await callbackPromise
      log('[auth] callback received')
      sendStatus('已获取授权码，正在换取访问令牌')
      log('[auth] exchanging token')
      await jms.exchangeCode(callback.code, request.verifier)
      log('[auth] token exchanged')
      await jms.loadCurrentOrg().catch(() => null)
      profile = await jms.api('/api/v1/users/profile/').catch(() => null)
      log('[auth] login success', profile && (profile.username || profile.name))
      sendStatus('登录成功，可以打开 Web 资产')
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.focus()
      return { ok: true, profile }
    } catch (err) {
      log('[auth] login failed', err && (err.stack || err.message))
      throw err
    } finally {
      if (!authWin.isDestroyed()) authWin.close()
    }
  })

  ipcMain.handle('auth:logout', () => {
    client = null
    profile = null
    return { ok: true }
  })

  ipcMain.handle('auth:profile', () => profile)

  ipcMain.handle('assets:list', async () => {
    if (!client || !client.accessToken) throw new Error('请先登录 JumpServer')
    const assets = await client.listAssets()
    return assets.map((item) => {
      const protocols = Array.isArray(item.permedProtocols)
        ? item.permedProtocols
        : Array.isArray(item.protocols)
          ? item.protocols
          : []
      return {
        id: item.id,
        name: item.name || item.address || item.id,
        address: item.address || '',
        platform:
          item.platform && typeof item.platform === 'object'
            ? item.platform.name || ''
            : item.platform || '',
        type:
          item.type && typeof item.type === 'object'
            ? item.type.value || item.type.label || ''
            : item.type || '',
        protocols: protocols.map((p) => (typeof p === 'string' ? p : p.name)).filter(Boolean)
      }
    })
  })

  ipcMain.handle('assets:detail', async (_event, assetId) => {
    if (!client || !client.accessToken) throw new Error('请先登录 JumpServer')
    return client.getAssetDetail(assetId)
  })

  ipcMain.handle('connect:open', async (_event, payload) => {
    return openWebAsset(payload || {})
  })

  ipcMain.handle('overrides:get', () => loadOverrides())

  ipcMain.handle('overrides:save', (_event, value) => {
    const data = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
    writeJsonFile(userFile('web-autofill.json'), data)
    return data
  })

  ipcMain.handle('web-autofill:type', async (event, text) => {
    const wc = event.sender
    if (!wc || wc.isDestroyed()) return
    // sendInputEvent 需要窗口处于聚焦状态
    const win = BrowserWindow.fromWebContents(wc)
    if (win && !win.isDestroyed()) win.focus()
    wc.focus()
    for (const ch of String(text || '')) {
      wc.sendInputEvent({ type: 'char', keyCode: ch })
      await sleep(15)
    }
  })

  ipcMain.on('web-autofill:ready', async (event) => {
    const ctx = assetContexts.get(event.sender.id)
    if (!ctx || ctx.credentialRequested) return
    ctx.credentialRequested = true
    try {
      const credentials = await takeCredentials(ctx)
      if (!credentials.password) throw new Error('服务端返回的密码为空')
      if (event.sender.isDestroyed()) return
      event.sender.send('web-autofill:fill', {
        ...ctx.fillConfig,
        username: credentials.username || '',
        password: credentials.password
      })
      sendStatus('已找到登录框，正在自动填充账号密码')
    } catch (err) {
      sendStatus(`获取凭据失败: ${err.message}`, 'error')
    }
  })

  ipcMain.on('web-autofill:done', (event) => {
    if (!assetContexts.has(event.sender.id)) return
    sendStatus('账号密码已填入并提交，请确认登录结果')
  })

  ipcMain.on('web-autofill:error', (event, message) => {
    if (!assetContexts.has(event.sender.id)) return
    sendStatus(`自动填充未完成: ${message}`, 'warn')
  })
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 780,
    minWidth: 900,
    minHeight: 600,
    title: 'JumpServer Web Client',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'))
  mainWindow.on('close', () => {
    log('[window] main close')
  })
  mainWindow.on('closed', () => {
    log('[window] main closed')
    mainWindow = null
  })
  log('[window] main created')
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  log('[app] single instance lock not acquired, quitting')
  app.quit()
} else {
  app.on('second-instance', (_event, argv) => {
    log('[app] second-instance', argv)
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    log('[app] ready', process.versions.electron)
    applyTlsSetting(loadSettings())
    Menu.setApplicationMenu(null)
    app.on('render-process-gone', (_event, contents, details) => {
      log('[renderer gone]', contents && contents.getURL(), details)
    })
    app.on('child-process-gone', (_event, details) => {
      log('[child process gone]', details)
    })
    app.on('login', (event, webContents, _details, authInfo, callback) => {
      if (!authInfo || !authInfo.isProxy) return
      const ses = webContents ? webContents.session : null
      const creds = ses ? proxyAuthBySession.get(ses) : null
      if (!creds) return
      event.preventDefault()
      log('[proxy] auth', authInfo.host, authInfo.port)
      callback(creds.username, creds.password)
    })
    registerIpc()
    createMainWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
    })
  })

  app.on('window-all-closed', () => {
    log('[app] window-all-closed, quitting')
    app.quit()
  })

  app.on('before-quit', () => {
    log('[app] before-quit')
  })
}
