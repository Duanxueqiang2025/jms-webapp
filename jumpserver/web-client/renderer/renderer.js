'use strict'

const $ = (selector) => document.querySelector(selector)

const state = {
  settings: null,
  profile: null,
  assets: [],
  selectedAssetId: null,
  detail: null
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
  const text = String(message)
  try {
    if (window.jms && window.jms.logToMain) window.jms.logToMain(text, level)
  } catch {
    // 日志转发失败不影响界面
  }
  const box = $('#log')
  const line = document.createElement('div')
  line.className = `log-line log-${level}`
  const stamp = document.createElement('span')
  stamp.className = 'log-time'
  stamp.textContent = formatTime(time)
  line.appendChild(stamp)
  line.appendChild(document.createTextNode(text))
  box.appendChild(line)
  box.scrollTop = box.scrollHeight
}

function fail(error) {
  log((error && error.message) || String(error), 'error')
}

function renderProfile() {
  const name =
    (state.profile && (state.profile.name || state.profile.username)) || ''
  $('#profile').textContent = name ? `已登录：${name}` : '未登录'
}

async function saveSettings() {
  const value = {
    baseUrl: $('#baseUrl').value.trim(),
    proxyUrl: $('#proxyUrl').value.trim(),
    insecureTls: $('#insecureTls').checked
  }
  state.settings = await window.jms.saveSettings(value)
  log('设置已保存', 'ok')
  return state.settings
}

async function login() {
  const button = $('#loginBtn')
  button.disabled = true
  try {
    await saveSettings()
    log('正在打开 JumpServer 登录窗口…')
    const result = await window.jms.login()
    state.profile = result.profile || null
    renderProfile()
    log('登录成功', 'ok')
    await refreshAssets()
  } catch (error) {
    fail(error)
  } finally {
    button.disabled = false
  }
}

async function logout() {
  await window.jms.logout()
  state.profile = null
  state.assets = []
  state.selectedAssetId = null
  state.detail = null
  renderProfile()
  $('#assetList').innerHTML = '<li class="empty">登录后显示有权限的资产</li>'
  $('#detail').innerHTML = '<p class="empty">选择左侧资产查看连接信息</p>'
  log('已退出登录')
}

async function refreshAssets() {
  const list = await window.jms.listAssets()
  // 资产列表接口不返回协议明细，类型未知的资产一并展示，选中后再由详情判断。
  state.assets = list.filter((asset) => {
    const type = String(asset.type || '').toLowerCase()
    if (!type) return true
    if (['web', 'website'].includes(type)) return true
    return (asset.protocols || []).some((name) => ['http', 'https'].includes(name))
  })
  const ul = $('#assetList')
  ul.textContent = ''
  if (!state.assets.length) {
    ul.innerHTML = '<li class="empty">没有可访问的 Web 资产</li>'
    return
  }
  for (const asset of state.assets) {
    const li = document.createElement('li')
    li.dataset.id = asset.id
    if (state.selectedAssetId === asset.id) li.classList.add('active')

    const name = document.createElement('div')
    name.className = 'asset-name'
    name.textContent = asset.name

    const meta = document.createElement('div')
    meta.className = 'asset-meta'
    const protocols = asset.protocols && asset.protocols.length ? ` · ${asset.protocols.join('/')}` : ''
    meta.textContent = `${asset.address || ''}${protocols}`

    li.appendChild(name)
    li.appendChild(meta)
    li.addEventListener('click', () => {
      selectAsset(asset.id).catch(fail)
    })
    ul.appendChild(li)
  }
  log(`已加载 ${state.assets.length} 个 Web 资产`)
}

async function selectAsset(assetId) {
  state.selectedAssetId = assetId
  document.querySelectorAll('#assetList li[data-id]').forEach((li) => {
    li.classList.toggle('active', li.dataset.id === assetId)
  })
  const detail = await window.jms.getAssetDetail(assetId)
  state.detail = detail
  renderDetail(detail)
}

function normalizeProtocols(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => (typeof item === 'string' ? { name: item } : item))
    .filter((item) => item && item.name)
}

function renderDetail(detail) {
  const container = $('#detail')
  container.textContent = ''

  const title = document.createElement('h3')
  title.textContent = detail.name || detail.id
  const address = document.createElement('div')
  address.className = 'address'
  address.textContent = detail.address || ''
  container.appendChild(title)
  container.appendChild(address)

  const protocols = normalizeProtocols(
    detail.permedProtocols || detail.permed_protocols || detail.protocols
  )
  const webProtocols = protocols.filter((item) =>
    ['http', 'https'].includes(String(item.name || '').toLowerCase())
  )

  const protocolField = document.createElement('label')
  protocolField.className = 'field'
  const protocolLabel = document.createElement('span')
  protocolLabel.textContent = '协议'
  const protocolSelect = document.createElement('select')
  protocolSelect.id = 'protocolSelect'
  for (const item of webProtocols.length ? webProtocols : protocols) {
    const option = document.createElement('option')
    option.value = item.name
    option.textContent = item.port ? `${item.name} (${item.port})` : item.name
    protocolSelect.appendChild(option)
  }
  protocolField.appendChild(protocolLabel)
  protocolField.appendChild(protocolSelect)
  container.appendChild(protocolField)

  const accounts = Array.isArray(detail.permedAccounts)
    ? detail.permedAccounts
    : Array.isArray(detail.permed_accounts)
      ? detail.permed_accounts
      : Array.isArray(detail.accounts)
        ? detail.accounts
        : []
  const accountField = document.createElement('label')
  accountField.className = 'field'
  const accountLabel = document.createElement('span')
  accountLabel.textContent = '账号'
  const accountSelect = document.createElement('select')
  accountSelect.id = 'accountSelect'
  const anonymous = document.createElement('option')
  anonymous.value = ''
  anonymous.textContent = '（默认账号）'
  accountSelect.appendChild(anonymous)
  for (const account of accounts) {
    const option = document.createElement('option')
    option.value = account.id
    const label = account.name || account.username || account.alias || account.id
    const alias = account.alias && account.alias.startsWith('@') ? ` ${account.alias}` : ''
    option.textContent = `${label}${alias}`
    accountSelect.appendChild(option)
  }
  accountField.appendChild(accountLabel)
  accountField.appendChild(accountSelect)
  container.appendChild(accountField)

  const row = document.createElement('div')
  row.className = 'row'
  const connectBtn = document.createElement('button')
  connectBtn.id = 'connectBtn'
  connectBtn.className = 'btn btn-primary'
  connectBtn.textContent = '打开 Web 资产'
  connectBtn.addEventListener('click', () => {
    connect().catch(fail)
  })
  row.appendChild(connectBtn)
  container.appendChild(row)

  const notice = document.createElement('div')
  notice.className = 'notice'
  notice.textContent =
    '需要在 JumpServer 上把该资产的“自动代填”设为“基本”，并填写用户名/密码/提交选择器，服务端才会下发凭据。若某站点仍代填失败，可在下方高级配置中把 inputMode 改为 typing 后重试。'
  container.appendChild(notice)
}

async function connect() {
  if (!state.selectedAssetId || !state.detail) return
  const protocolName = ($('#protocolSelect') && $('#protocolSelect').value) || undefined
  const accountId = ($('#accountSelect') && $('#accountSelect').value) || undefined
  const button = $('#connectBtn')
  if (button) button.disabled = true
  try {
    log(`正在连接：${state.detail.name || state.selectedAssetId}`)
    const result = await window.jms.openAsset({
      assetId: state.selectedAssetId,
      accountId,
      protocolName
    })
    log(`已打开页面：${result.targetUrl}`, 'ok')
    if (result.autofillAvailable) {
      log('服务端已下发代填凭据，正在等待页面登录框')
    } else {
      log('服务端未启用基本代填：请检查资产的自动代填与三个选择器配置', 'warn')
    }
    log(
      `选择器：用户=${result.selectors.usernameSelector || '(空)'} ` +
        `密码=${result.selectors.passwordSelector || '(空)'} ` +
        `提交=${result.selectors.submitSelector || '(空)'}`
    )
  } catch (error) {
    fail(error)
  } finally {
    if (button) button.disabled = false
  }
}

async function loadOverrides() {
  const data = await window.jms.getOverrides()
  $('#overridesText').value = JSON.stringify(data, null, 2)
}

async function saveOverrides() {
  const text = $('#overridesText').value.trim()
  let parsed
  try {
    parsed = text ? JSON.parse(text) : {}
  } catch (error) {
    log(`覆盖配置不是合法 JSON：${error.message}`, 'error')
    return
  }
  await window.jms.saveOverrides(parsed)
  log('覆盖配置已保存', 'ok')
}

function bindEvents() {
  $('#saveBtn').addEventListener('click', () => saveSettings().catch(fail))
  $('#loginBtn').addEventListener('click', () => login())
  $('#logoutBtn').addEventListener('click', () => logout().catch(fail))
  $('#refreshBtn').addEventListener('click', () => {
    refreshAssets().catch(fail)
  })
  $('#saveOverridesBtn').addEventListener('click', () => saveOverrides().catch(fail))
  $('#reloadOverridesBtn').addEventListener('click', () => loadOverrides().catch(fail))

  window.jms.onStatus((payload) => {
    log(payload.message, payload.level || 'info', payload.time)
  })
}

async function init() {
  bindEvents()
  const info = await window.jms.info()
  log(`客户端 v${info.version}（Electron ${info.electron}）`)
  const settings = await window.jms.getSettings()
  state.settings = settings
  $('#baseUrl').value = settings.baseUrl || ''
  $('#proxyUrl').value = settings.proxyUrl || ''
  $('#insecureTls').checked = !!settings.insecureTls
  await loadOverrides()
  renderProfile()
}

init().catch(fail)
