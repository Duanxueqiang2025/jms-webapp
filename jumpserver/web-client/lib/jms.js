'use strict'

const crypto = require('node:crypto')
const { URL } = require('node:url')

// JumpServer 5.x 内置客户端只注册了 jms2:// 回调，http 回环地址仅在 DEBUG_DEV 下允许。
const REDIRECT_URI = 'jms2://auth/callback'

function base64url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function normalizeBaseUrl(raw) {
  const value = String(raw || '').trim().replace(/\/+$/, '')
  if (!/^https?:\/\//i.test(value)) {
    throw new Error('JumpServer 地址必须以 http:// 或 https:// 开头')
  }
  return value
}

async function readJson(res) {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return { raw: text }
  }
}

class JmsClient {
  constructor(baseUrl) {
    this.baseUrl = normalizeBaseUrl(baseUrl)
    this.accessToken = ''
    this.refreshToken = ''
    this.orgId = ''
    this.oauth = null
  }

  async discover() {
    const url = `${this.baseUrl}/core/auth/oauth2-provider/.well-known/oauth-authorization-server`
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error(`获取 OAuth 配置失败: HTTP ${res.status}`)
    this.oauth = await res.json()
    return this.oauth
  }

  buildAuthorizationRequest() {
    const verifier = base64url(crypto.randomBytes(32))
    const challenge = base64url(crypto.createHash('sha256').update(verifier).digest())
    const state = base64url(crypto.randomBytes(16))
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.oauth.client_id,
      redirect_uri: REDIRECT_URI,
      scope: 'read write',
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      // JumpServer 5.x 客户端登录策略能力标识，缺少会被拒绝：
      // “请升级 JumpServer 客户端后使用当前登录策略。”
      client_login_policy_version: '1'
    })
    const authUrl = `${this.oauth.authorization_endpoint}?${params.toString()}`
    this._authState = state
    return { authUrl, verifier, state }
  }

  /**
   * 注册一个等待授权回调的 Promise。
   * 回调 URL 由主进程在登录窗口拦截 jms2:// 跳转后通过 completeCallback 传入。
   */
  waitForCallback(timeoutMs = 300000) {
    if (this._authPending) {
      throw new Error('已有登录流程在进行中')
    }
    return new Promise((resolve, reject) => {
      this._authPending = { resolve, reject }
      this._authTimer = setTimeout(() => {
        this.cancelCallback('登录超时')
      }, timeoutMs)
    })
  }

  /**
   * 解析 jms2://auth/callback?code=...&state=... 并唤醒等待中的登录流程。
   */
  completeCallback(rawUrl) {
    const pending = this._authPending
    if (!pending) return false
    let url
    try {
      url = new URL(rawUrl)
    } catch {
      return false
    }
    if (url.protocol !== 'jms2:') return false

    const error = url.searchParams.get('error')
    const code = url.searchParams.get('code')
    const state = url.searchParams.get('state')
    this._settleAuth()

    if (error) {
      pending.reject(new Error(`授权失败: ${error}`))
      return true
    }
    if (!code) {
      pending.reject(new Error('回调缺少 code'))
      return true
    }
    if (this._authState && state !== this._authState) {
      pending.reject(new Error('state 校验失败'))
      return true
    }
    pending.resolve({ code })
    return true
  }

  /**
   * 取消当前等待中的回调（例如用户关闭了登录窗口）。
   */
  cancelCallback(message = '登录已取消') {
    const pending = this._authPending
    if (!pending) return
    this._settleAuth()
    pending.reject(new Error(message))
  }

  _settleAuth() {
    clearTimeout(this._authTimer)
    this._authTimer = null
    this._authPending = null
    this._authState = ''
  }

  async exchangeCode(code, verifier) {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      client_id: this.oauth.client_id,
      code_verifier: verifier
    })
    const res = await fetch(this.oauth.token_endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(20000)
    })
    const data = await readJson(res)
    if (!res.ok || !data || !data.access_token) {
      const detail = data && (data.error_description || data.error || data.detail || data.raw)
      throw new Error(`换取令牌失败: ${detail || res.status}`)
    }
    this.accessToken = data.access_token
    this.refreshToken = data.refresh_token || ''
    return data
  }

  async api(path, options = {}) {
    if (!this.accessToken) throw new Error('尚未登录 JumpServer')
    const headers = {
      Authorization: `Bearer ${this.accessToken}`,
      ...(options.headers || {})
    }
    if (this.orgId && !headers['X-JMS-ORG']) {
      headers['X-JMS-ORG'] = this.orgId
    }
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json'
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
      signal: options.signal || AbortSignal.timeout(20000)
    })
    const data = await readJson(res)
    if (!res.ok) {
      const detail = data && (data.detail || data.error || data.msg)
      const err = new Error(`接口 ${path} 失败: ${detail || res.status}`)
      err.status = res.status
      err.data = data
      throw err
    }
    return data
  }

  async loadCurrentOrg() {
    const data = await this.api('/api/v1/orgs/orgs/current/')
    this.orgId = (data && data.id) || ''
    return data
  }

  async listAssets() {
    const all = []
    let offset = 0
    const limit = 100
    // 防止异常分页导致死循环
    for (let i = 0; i < 50; i++) {
      const data = await this.api(`/api/v1/perms/users/self/assets/?limit=${limit}&offset=${offset}`)
      const results = Array.isArray(data) ? data : (data && data.results) || []
      all.push(...results)
      if (results.length < limit) break
      offset += limit
    }
    return all
  }

  getAssetDetail(assetId) {
    return this.api(`/api/v1/perms/users/self/assets/${encodeURIComponent(assetId)}/`)
  }

  async createConnectToken({ assetId, accountId, protocol }) {
    const bodies = [
      {
        asset: assetId,
        account: accountId || '',
        protocol,
        input_username: '',
        input_secret: '',
        connect_method: 'chrome',
        connect_options: {}
      },
      {
        asset: assetId,
        account: accountId || '',
        protocol,
        input_username: '',
        input_secret: '',
        connect_method: 'web',
        connect_options: {}
      },
      {
        asset: assetId,
        account: accountId || '',
        protocol,
        input_username: '',
        input_secret: '',
        connect_options: {}
      }
    ]
    let lastError = null
    for (const body of bodies) {
      try {
        const data = await this.api('/api/v1/authentication/connection-token/', {
          method: 'POST',
          body: JSON.stringify(body)
        })
        if (data && data.id && data.value) return data
        lastError = new Error(`连接令牌响应缺少 id/value: ${JSON.stringify(data)}`)
      } catch (err) {
        lastError = err
        if (err.status && err.status !== 400 && err.status !== 403) throw err
      }
    }
    throw lastError || new Error('创建连接令牌失败')
  }

  async createConnectTicket(tokenId) {
    const data = await this.api('/koko/api/connect-ticket/', {
      method: 'POST',
      body: JSON.stringify({ token_id: tokenId, org_id: this.orgId })
    })
    if (!data || !data.ticket) {
      throw new Error('获取 Koko 连接票据失败')
    }
    return data.ticket
  }
}

module.exports = { JmsClient, REDIRECT_URI, normalizeBaseUrl }
