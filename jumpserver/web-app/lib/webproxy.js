'use strict'

const crypto = require('node:crypto')

const CREDENTIAL_PREFIX = '/_jumpserver/web-sessions'
const KDF_INFO = 'jumpserver-web-autofill-v1'
const GCM_TAG_BYTES = 16

function normalizeProxyUrl(raw) {
  const value = String(raw || '').trim().replace(/\/+$/, '')
  if (!/^https?:\/\//i.test(value)) {
    throw new Error('Web 代理地址必须以 http:// 或 https:// 开头')
  }
  return value
}

function proxyAuthHeader(sessionId, ticket) {
  return `Basic ${Buffer.from(`${sessionId}:${ticket}`).toString('base64')}`
}

/**
 * 生成 X25519 密钥对，公钥以 DER(SPKI) base64 交给 koko。
 * 私钥留在内存中，凭据解密后即丢弃。
 */
function generateKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('x25519')
  return {
    privateKey,
    publicKey: publicKey.export({ type: 'spki', format: 'der' }).toString('base64')
  }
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
 * 创建 Web 会话：koko 会校验连接票据与连接令牌，并生成一次性凭据会话。
 */
async function createWebSession({ proxyUrl, ticket, tokenId, tokenValue, clientPublicKey }) {
  const base = normalizeProxyUrl(proxyUrl)
  const res = await fetch(`${base}${CREDENTIAL_PREFIX}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Koko-Connect-Ticket': ticket
    },
    body: JSON.stringify({
      token_id: tokenId,
      token_value: tokenValue,
      client_public_key: clientPublicKey
    }),
    signal: AbortSignal.timeout(20000)
  })
  const data = await readJson(res)
  if (res.status !== 201 || !data || !data.session_id) {
    const detail = data && (data.detail || data.error || data.raw)
    throw new Error(`创建 Web 会话失败: ${detail || res.status}`)
  }
  return data
}

/**
 * 释放凭据（只能取一次）。credentialId 是响应中的 id 字段。
 */
async function releaseCredentials({ proxyUrl, credentialId, accessToken, origin }) {
  const base = normalizeProxyUrl(proxyUrl)
  const res = await fetch(
    `${base}${CREDENTIAL_PREFIX}/${encodeURIComponent(credentialId)}/credentials`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({ origin }),
      signal: AbortSignal.timeout(15000)
    }
  )
  const data = await readJson(res)
  if (!res.ok || !data || !data.nonce || !data.ciphertext) {
    const detail = data && (data.detail || data.error || data.raw)
    throw new Error(`获取凭据失败: ${detail || res.status}`)
  }
  return data
}

/**
 * X25519 + HKDF-SHA256 + AES-256-GCM 解密
 * AAD = credentialId + "\n" + origin（与服务端 sealCredentials 一致）
 */
function decryptCredentials({ privateKey, serverPublicKey, nonce, ciphertext, credentialId, origin }) {
  const serverKey = crypto.createPublicKey({
    key: Buffer.from(serverPublicKey, 'base64'),
    format: 'der',
    type: 'spki'
  })
  const shared = crypto.diffieHellman({ privateKey, publicKey: serverKey })
  const key = Buffer.from(crypto.hkdfSync('sha256', shared, Buffer.alloc(0), KDF_INFO, 32))

  const nonceBuf = Buffer.from(nonce, 'base64')
  const payload = Buffer.from(ciphertext, 'base64')
  if (payload.length <= GCM_TAG_BYTES) {
    throw new Error('凭据密文长度异常')
  }
  const body = payload.subarray(0, payload.length - GCM_TAG_BYTES)
  const tag = payload.subarray(payload.length - GCM_TAG_BYTES)

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonceBuf)
  decipher.setAAD(Buffer.from(`${credentialId}\n${origin}`))
  decipher.setAuthTag(tag)
  const plain = Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8')
  return JSON.parse(plain)
}

/**
 * 心跳：代理会话空闲 5 分钟会被回收，需要定期续期。
 */
async function heartbeat({ proxyUrl, sessionId, ticket }) {
  const base = normalizeProxyUrl(proxyUrl)
  const res = await fetch(`${base}${CREDENTIAL_PREFIX}/${encodeURIComponent(sessionId)}/heartbeat`, {
    method: 'POST',
    headers: { 'Proxy-Authorization': proxyAuthHeader(sessionId, ticket) },
    signal: AbortSignal.timeout(10000)
  })
  if (!res.ok) {
    throw new Error(`心跳失败: HTTP ${res.status}`)
  }
}

/**
 * 关闭会话：koko 会同步断开 JumpServer 侧会话记录。
 */
async function closeSession({ proxyUrl, sessionId, ticket }) {
  const base = normalizeProxyUrl(proxyUrl)
  const res = await fetch(`${base}${CREDENTIAL_PREFIX}/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
    headers: { 'Proxy-Authorization': proxyAuthHeader(sessionId, ticket) },
    signal: AbortSignal.timeout(10000)
  })
  if (!res.ok && res.status !== 404) {
    throw new Error(`关闭会话失败: HTTP ${res.status}`)
  }
}

module.exports = {
  CREDENTIAL_PREFIX,
  generateKeyPair,
  createWebSession,
  releaseCredentials,
  decryptCredentials,
  heartbeat,
  closeSession,
  proxyAuthHeader,
  normalizeProxyUrl
}
