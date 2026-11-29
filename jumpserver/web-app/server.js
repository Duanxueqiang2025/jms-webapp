'use strict'

const path = require('node:path')
const http = require('node:http')
const crypto = require('node:crypto')
const express = require('express')
const { WebSocketServer, WebSocket } = require('ws')
const { JmsClient, normalizeBaseUrl } = require('./lib/jms')
const webproxy = require('./lib/webproxy')
const { BrowserManager, runAutofill } = require('./lib/browser')
const { Streamer } = require('./lib/stream')

const PORT = Number(process.env.PORT || 8091)
const HOST = process.env.HOST || '0.0.0.0'
const JMS_BASE_URL = normalizeBaseUrl(process.env.JMS_BASE_URL || 'http://192.168.158.188:8090')
const MAX_SESSIONS = Math.max(1, Number(process.env.MAX_SESSIONS || 4))
const BROWSER_CHANNEL = process.env.BROWSER_CHANNEL || ''
const HEARTBEAT_MS = Number(process.env.HEARTBEAT_MS || 60000)
const DISCONNECT_GRACE_MS = Number(process.env.DISCONNECT_GRACE_MS || 30000)
const COOKIE_NAME = 'jms_web_sid'

if (process.env.INSECURE_TLS === '1') {
  // 仅用于 JumpServer 自身使用自签证书的 HTTPS 场景
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

function deriveProxyUrl(baseUrl) {
  const url = new URL(baseUrl)
  return `http://${url.hostname}:5001`
}

const DEFAULT_PROXY_URL = (() => {
  const raw = String(process.env.JMS_PROXY_URL || '').trim()
  if (raw) return webproxy.normalizeProxyUrl(raw)
  return deriveProxyUrl(JMS_BASE_URL)
})()

const authSessions = new Map()
const viewerSessions = new Map()
const browserManager = new BrowserManager({ maxSessions: MAX_SESSIONS, channel: BROWSER_CHANNEL })

function httpError(status, message) {
  const err = new Error(message)
  err.status = status
  return err
}

function wrap(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

function parseCookies(header) {
  const out = {}
  for (const part of String(header || '').split(';')) {
    const idx = part.indexOf('=')
    if (idx < 0) continue
    const key = part.slice(0, idx).trim()
    if (!key) continue
    const raw = part.slice(idx + 1).trim()
    try {
      out[key] = decodeURIComponent(raw)
    } catch {
      out[key] = raw
    }
  }
  return out
}

function getSid(req) {
  return parseCookies(req.headers.cookie)[COOKIE_NAME] || ''
}

function getAuth(req) {
  const sid = getSid(req)
  if (!sid) return null
  return authSessions.get(sid) || null
}

function requireAuth(req, res, next) {
  const auth = getAuth(req)
  if (!auth) return res.status(401).json({ error: '未登录或会话已过期' })
  req.auth = auth
  req.sid = getSid(req)
  next()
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

function sendJson(viewer, payload) {
  if (!viewer.socket || viewer.socket.readyState !== WebSocket.OPEN) return
  try {
    viewer.socket.send(JSON.stringify(payload))
  } catch {
    // 浏览器端已断开
  }
}

function logTo(viewer, message, level = 'info') {
  const entry = { type: 'log', message: String(message), level, time: new Date().toISOString() }
  viewer.logs.push(entry)
  if (viewer.logs.length > 200) viewer.logs.shift()
  sendJson(viewer, entry)
}

async function closeViewer(key, reason) {
  const viewer = viewerSessions.get(key)
  if (!viewer || viewer.closing) return
  viewer.closing = true
  viewer.aborted = true
  viewerSessions.delete(key)
  clearInterval(viewer.heartbeat)
  clearTimeout(viewer.disconnectTimer)
  clearTimeout(viewer.connectTimer)

  sendJson(viewer, { type: 'closed', reason: reason || '会话已关闭' })

  try {
    if (viewer.streamer) await viewer.streamer.stop()
  } catch {
    // ignore
  }
  try {
    if (viewer.socket) viewer.socket.close()
  } catch {
    // ignore
  }
  await browserManager.close(key).catch(() => {})
  await webproxy
    .closeSession({
      proxyUrl: viewer.proxyUrl,
      sessionId: viewer.koko.session_id,
      ticket: viewer.ticket
    })
    .catch(() => {})
}

function startHeartbeat(viewer) {
  viewer.heartbeat = setInterval(() => {
    webproxy
      .heartbeat({
        proxyUrl: viewer.proxyUrl,
        sessionId: viewer.koko.session_id,
        ticket: viewer.ticket
      })
      .catch((err) => {
        logTo(viewer, `会话心跳失败：${err.message}`, 'warn')
      })
  }, HEARTBEAT_MS)
}

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '1mb' }))
app.use(express.static(path.join(__dirname, 'public')))

app.get('/healthz', (_req, res) => {
  res.json({ ok: true, activeSessions: viewerSessions.size })
})

app.post(
  '/api/login',
  wrap(async (req, res) => {
    const baseUrl = normalizeBaseUrl(req.body.baseUrl || JMS_BASE_URL)
    const username = String(req.body.username || '').trim()
    const password = String(req.body.password || '')
    if (!username || !password) throw httpError(400, '请输入用户名和密码')

    const proxyUrl = req.body.proxyUrl
      ? webproxy.normalizeProxyUrl(req.body.proxyUrl)
      : DEFAULT_PROXY_URL || deriveProxyUrl(baseUrl)

    const client = new JmsClient(baseUrl)
    let data
    try {
      data = await client.login(username, password)
    } catch (err) {
      throw httpError(err.status === 401 ? 401 : 400, err.message)
    }

    await client
      .loadCurrentOrg()
      .then((org) => {
        console.log(`[login] user=${username} org=${(org && org.id) || '-'}`)
      })
      .catch((err) => {
        // 某些账号没有组织接口权限，继续使用默认组织
        console.warn(`[login] user=${username} current org failed: ${err.message}`)
      })

    const sid = crypto.randomBytes(24).toString('hex')
    authSessions.set(sid, {
      client,
      user: data.user || null,
      baseUrl,
      proxyUrl,
      overrides: {},
      createdAt: Date.now()
    })
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800`
    )
    res.json({ user: data.user || null, baseUrl, proxyUrl })
  })
)

app.get('/api/me', (req, res) => {
  const auth = getAuth(req)
  if (!auth) return res.json({ user: null })
  res.json({ user: auth.user, baseUrl: auth.baseUrl, proxyUrl: auth.proxyUrl })
})

app.post(
  '/api/logout',
  wrap(async (req, res) => {
    const sid = getSid(req)
    if (sid) {
      for (const [key, viewer] of [...viewerSessions.entries()]) {
        if (viewer.sid === sid) await closeViewer(key, '用户已退出登录')
      }
      authSessions.delete(sid)
    }
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)
    res.json({ ok: true })
  })
)

app.get(
  '/api/assets',
  requireAuth,
  wrap(async (req, res) => {
    const client = req.auth.client
    // 优先按 Web 分类查询（与官方客户端一致），为空时回退到全部资产。
    let assets = await client.listAssets({ category: 'web' })
    const categorized = assets.length
    if (!assets.length) assets = await client.listAssets()
    console.log(
      `[assets] user=${(req.auth.user && req.auth.user.username) || '-'} org=${client.orgId || '-'} ` +
        `category=web:${categorized} total:${assets.length}`
    )
    res.json(assets)
  })
)

app.get(
  '/api/assets/:id',
  requireAuth,
  wrap(async (req, res) => {
    const detail = await req.auth.client.getAssetDetail(req.params.id)
    res.json(detail)
  })
)

app.get('/api/overrides', requireAuth, (req, res) => {
  res.json(req.auth.overrides || {})
})

app.put('/api/overrides', requireAuth, (req, res) => {
  const value = req.body
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return res.status(400).json({ error: '覆盖配置必须是 JSON 对象' })
  }
  req.auth.overrides = value
  res.json({ ok: true })
})

app.post(
  '/api/connect',
  requireAuth,
  wrap(async (req, res) => {
    const { assetId, accountId, protocol: protocolName } = req.body || {}
    if (!assetId) throw httpError(400, '缺少资产 ID')
    if (viewerSessions.size >= MAX_SESSIONS) {
      throw httpError(429, '并发会话已达上限，请先关闭其他资产页面')
    }

    const client = req.auth.client
    const proxyUrl = req.auth.proxyUrl

    const detail = await client.getAssetDetail(assetId)
    const protocols = normalizeProtocols(
      detail.permedProtocols || detail.permed_protocols || detail.protocols
    )
    const webProtocols = protocols.filter((item) =>
      ['http', 'https'].includes(String(item.name || '').toLowerCase())
    )
    if (!webProtocols.length) throw httpError(400, '该资产没有可用的 HTTP/HTTPS 协议')

    const chosen = protocolName
      ? webProtocols.find((item) => item.name === protocolName) || webProtocols[0]
      : webProtocols[0]
    const protocolValue = String(chosen.name || '').toLowerCase()

    const accounts = Array.isArray(detail.permedAccounts)
      ? detail.permedAccounts
      : Array.isArray(detail.permed_accounts)
        ? detail.permed_accounts
        : Array.isArray(detail.accounts)
          ? detail.accounts
          : []
    const account = selectAccount(accounts, accountId)
    if (!account) {
      throw httpError(400, '该资产没有可用账号，请先在 JumpServer 上给资产绑定账号')
    }

    const token = await client.createConnectToken({
      assetId,
      accountId: account.id,
      protocol: protocolValue
    })
    const ticket = await client.createConnectTicket(token.id)
    const keys = webproxy.generateKeyPair()
    const koko = await webproxy.createWebSession({
      proxyUrl,
      ticket,
      tokenId: token.id,
      tokenValue: token.value,
      clientPublicKey: keys.publicKey
    })

    const override = matchOverride(req.auth.overrides, koko.origin)
    const fillConfig = {
      usernameSelector: pick(override && override.usernameSelector, koko.username_selector),
      passwordSelector: pick(override && override.passwordSelector, koko.password_selector),
      submitSelector: pick(override && override.submitSelector, koko.submit_selector),
      inputMode: (override && override.inputMode) || 'auto',
      delayMs: override && Number.isFinite(override.delayMs) ? override.delayMs : 600,
      timeoutMs: override && Number.isFinite(override.timeoutMs) ? override.timeoutMs : 20000
    }
    const autofillAvailable = !!(koko.id && koko.access_token && fillConfig.passwordSelector)

    const key = crypto.randomBytes(16).toString('hex')
    let record
    try {
      record = await browserManager.open({
        key,
        proxyUrl,
        proxyUsername: koko.session_id,
        proxyPassword: ticket,
        viewport: { width: 1280, height: 800 }
      })
    } catch (err) {
      // 浏览器没起来时立即释放 koko 会话，避免留下悬挂记录
      await webproxy
        .closeSession({ proxyUrl, sessionId: koko.session_id, ticket })
        .catch(() => {})
      throw err
    }

    const viewer = {
      key,
      sid: req.sid,
      assetName: detail.name || detail.address || assetId,
      proxyUrl,
      ticket,
      koko,
      keys,
      page: record.page,
      cdp: record.cdp,
      socket: null,
      streamer: null,
      logs: [],
      closing: false,
      aborted: false,
      heartbeat: null,
      disconnectTimer: null,
      connectTimer: null
    }
    viewerSessions.set(key, viewer)
    startHeartbeat(viewer)
    // 浏览器端迟迟不建立画面连接时回收会话
    viewer.connectTimer = setTimeout(() => {
      if (!viewer.socket && !viewer.closing) closeViewer(key, '未建立画面连接')
    }, 60000)

    res.status(201).json({
      key,
      targetUrl: koko.target_url,
      origin: koko.origin,
      viewport: { width: 1280, height: 800 },
      autofill: {
        available: autofillAvailable,
        selectors: {
          usernameSelector: fillConfig.usernameSelector,
          passwordSelector: fillConfig.passwordSelector,
          submitSelector: fillConfig.submitSelector
        }
      }
    })

    // 导航与代填在后台执行，避免慢站点阻塞接口响应
    ;(async () => {
      try {
        logTo(viewer, `正在打开 ${koko.target_url}`)
        await viewer.page.goto(koko.target_url, {
          waitUntil: 'domcontentloaded',
          timeout: 45000
        })
        logTo(viewer, '页面已加载', 'ok')
        if (viewer.streamer) viewer.streamer.syncViewport().catch(() => {})
        if (!autofillAvailable) {
          logTo(
            viewer,
            '服务端未启用基本代填：请在 JumpServer 资产上把“自动代填”设为“基本”并填写选择器',
            'warn'
          )
          return
        }
        if (viewer.aborted) return
        let credentials
        try {
          const sealed = await webproxy.releaseCredentials({
            proxyUrl,
            credentialId: koko.id,
            accessToken: koko.access_token,
            origin: koko.origin
          })
          credentials = webproxy.decryptCredentials({
            privateKey: keys.privateKey,
            serverPublicKey: koko.server_public_key,
            nonce: sealed.nonce,
            ciphertext: sealed.ciphertext,
            credentialId: koko.id,
            origin: koko.origin
          })
        } catch (err) {
          logTo(viewer, `获取代填凭据失败：${err.message}`, 'error')
          return
        }
        await runAutofill(viewer.page, {
          fillConfig,
          credentials,
          log: (message, level) => logTo(viewer, message, level)
        })
      } catch (err) {
        if (!viewer.aborted) logTo(viewer, `页面加载失败：${err.message}`, 'error')
      }
    })()
  })
)

app.post(
  '/api/sessions/:key/close',
  requireAuth,
  wrap(async (req, res) => {
    const viewer = viewerSessions.get(req.params.key)
    if (viewer && viewer.sid !== req.sid) throw httpError(403, '无权操作该会话')
    if (viewer) await closeViewer(req.params.key, '用户已断开')
    res.json({ ok: true })
  })
)

app.use((err, _req, res, _next) => {
  const status = Number(err.status) || 500
  if (status >= 500) console.error('[server]', err)
  res.status(status).json({ error: err.message || '服务器内部错误' })
})

const server = http.createServer(app)
const wss = new WebSocketServer({ noServer: true })

server.on('upgrade', (req, socket, head) => {
  let url
  try {
    url = new URL(req.url, 'http://localhost')
  } catch {
    socket.destroy()
    return
  }
  if (url.pathname !== '/ws') {
    socket.destroy()
    return
  }
  const sid = getSid(req)
  const key = url.searchParams.get('key') || ''
  const viewer = viewerSessions.get(key)
  if (!viewer || !sid || viewer.sid !== sid || viewer.closing) {
    socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n')
    socket.destroy()
    return
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit('connection', ws, req, viewer)
  })
})

wss.on('connection', async (ws, _req, viewer) => {
  if (viewer.closing) {
    ws.close()
    return
  }
  if (viewer.streamer) {
    await viewer.streamer.stop().catch(() => {})
    viewer.streamer = null
  }
  clearTimeout(viewer.disconnectTimer)
  viewer.disconnectTimer = null
  clearTimeout(viewer.connectTimer)
  viewer.connectTimer = null
  viewer.socket = ws

  for (const entry of viewer.logs) {
    try {
      ws.send(JSON.stringify(entry))
    } catch {
      break
    }
  }

  const streamer = new Streamer({
    cdp: viewer.cdp,
    page: viewer.page,
    send: (data) => {
      if (ws.readyState !== WebSocket.OPEN) return
      try {
        ws.send(data)
      } catch {
        // 浏览器端已断开
      }
    }
  })
  viewer.streamer = streamer
  streamer.start().catch((err) => {
    logTo(viewer, `画面串流启动失败：${err.message}`, 'error')
  })

  ws.on('message', (data) => {
    streamer.handleMessage(data).catch((err) => {
      logTo(viewer, `操作失败：${err.message}`, 'warn')
    })
  })

  ws.on('close', () => {
    streamer.stop().catch(() => {})
    if (viewer.streamer === streamer) viewer.streamer = null
    if (viewer.socket === ws) viewer.socket = null
    if (viewer.closing) return
    viewer.disconnectTimer = setTimeout(() => {
      if (!viewer.socket) closeViewer(viewer.key, '浏览器页面已关闭')
    }, DISCONNECT_GRACE_MS)
  })

  ws.on('error', () => {})
})

server.listen(PORT, HOST, () => {
  console.log(`[jumpserver-web-app] listening on http://${HOST}:${PORT}`)
  console.log(`[jumpserver-web-app] JumpServer: ${JMS_BASE_URL}`)
  console.log(`[jumpserver-web-app] Koko proxy: ${DEFAULT_PROXY_URL}`)
  console.log(`[jumpserver-web-app] max sessions: ${MAX_SESSIONS}`)
})

async function shutdown(signal) {
  console.log(`[jumpserver-web-app] ${signal} received, shutting down`)
  for (const key of [...viewerSessions.keys()]) {
    await closeViewer(key, '服务已停止').catch(() => {})
  }
  await browserManager.closeAll().catch(() => {})
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 5000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
