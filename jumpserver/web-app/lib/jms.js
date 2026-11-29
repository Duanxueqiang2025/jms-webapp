'use strict'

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

/**
 * JumpServer 5.x 账号密码登录客户端。
 * 令牌只保存在服务端内存，浏览器端仅持有随机会话 Cookie。
 */
class JmsClient {
  constructor(baseUrl) {
    this.baseUrl = normalizeBaseUrl(baseUrl)
    this.accessToken = ''
    this.orgId = ''
    this.user = null
  }

  async login(username, password) {
    const res = await fetch(`${this.baseUrl}/api/v1/authentication/auth/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      signal: AbortSignal.timeout(20000)
    })
    const data = await readJson(res)
    if (!res.ok || !data || !data.token) {
      const detail = data && (data.detail || data.error || data.msg || data.raw)
      const err = new Error(
        typeof detail === 'string' && detail
          ? `登录失败: ${detail}`
          : `登录失败: HTTP ${res.status}`
      )
      err.status = res.status
      throw err
    }
    this.accessToken = data.token
    this.user = data.user || null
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

  /**
   * 拉取当前用户有权限的资产。
   * JumpServer 5 的 Web 资产需要用 category=web 查询，否则可能只返回主机类资产。
   */
  async listAssets({ category = '' } = {}) {
    const all = []
    let offset = 0
    const limit = 100
    // 防止异常分页导致死循环
    for (let i = 0; i < 50; i++) {
      const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
      if (category) params.set('category', category)
      const data = await this.api(`/api/v1/perms/users/self/assets/?${params.toString()}`)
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

module.exports = { JmsClient, normalizeBaseUrl }
