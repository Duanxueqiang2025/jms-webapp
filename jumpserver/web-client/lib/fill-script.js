'use strict'

// 该模块在 preload（隔离世界）中执行，可直接操作 DOM，但不会向页面暴露任何接口。

const POLL_INTERVAL = 150
const SUBMIT_TIMEOUT = 8000

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function cssEscape(value) {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(String(value))
  }
  return String(value).replace(/[^a-zA-Z0-9_\u00a0-\uffff-]/g, (ch) => `\\${ch}`)
}

function attrEscape(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

/**
 * 解析 JumpServer 选择器格式：name= / id= / type= / class_name= / css= / css_selector= / xpath=
 */
function parseSelector(raw) {
  const text = String(raw || '').trim()
  if (!text) return null
  const idx = text.indexOf('=')
  if (idx < 0) return { type: 'css', value: text }
  const key = text.slice(0, idx).trim().toLowerCase()
  const value = text.slice(idx + 1)
  if (!value.trim()) return null
  switch (key) {
    case 'name':
      return { type: 'name', value }
    case 'id':
      return { type: 'id', value }
    case 'type':
      return { type: 'type', value }
    case 'class_name':
      return { type: 'class', value }
    case 'css':
    case 'css_selector':
      return { type: 'css', value }
    case 'xpath':
      return { type: 'xpath', value }
    default:
      return { type: 'css', value: text }
  }
}

function queryOne(selector) {
  try {
    switch (selector.type) {
      case 'id':
        return document.getElementById(selector.value)
      case 'name':
        return document.querySelector(`[name="${attrEscape(selector.value)}"]`)
      case 'type':
        return document.querySelector(`[type="${attrEscape(selector.value)}"]`)
      case 'class':
        return document.querySelector(`.${cssEscape(selector.value)}`)
      case 'xpath': {
        const result = document.evaluate(
          selector.value,
          document,
          null,
          XPathResult.FIRST_ORDERED_NODE_TYPE,
          null
        )
        return result.singleNodeValue
      }
      case 'css':
      default:
        return document.querySelector(selector.value)
    }
  } catch {
    return null
  }
}

function isVisible(el) {
  if (!el || el.nodeType !== 1) return false
  if (el.disabled) return false
  const rects = el.getClientRects()
  if (rects && rects.length > 0) return true
  return !!el.offsetParent
}

async function waitForElement(selector, timeoutMs, requireVisible) {
  const deadline = Date.now() + Math.max(0, timeoutMs)
  for (;;) {
    const el = queryOne(selector)
    if (el && (!requireVisible || isVisible(el))) return el
    if (Date.now() >= deadline) break
    await sleep(POLL_INTERVAL)
  }
  throw new Error(`等待登录元素超时: ${selector.type}=${selector.value}`)
}

function setNativeValue(el, value) {
  const proto =
    el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value')
  if (descriptor && descriptor.set) {
    descriptor.set.call(el, value)
  } else {
    el.value = value
  }
}

function dispatchInput(el) {
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
}

async function fillField(el, value, inputMode, typer) {
  el.focus()
  if (typeof el.select === 'function') {
    try {
      el.select()
    } catch {
      // 部分自定义元素不支持 select
    }
  }
  if (inputMode === 'typing' && typeof typer === 'function') {
    // 模拟键盘输入：某些前端框架只监听真实按键事件，原生 setter 会被忽略。
    setNativeValue(el, '')
    dispatchInput(el)
    await typer(String(value))
  } else {
    setNativeValue(el, String(value))
  }
  dispatchInput(el)
  el.blur()
}

function clickElement(el) {
  try {
    el.scrollIntoView({ block: 'center', inline: 'center' })
  } catch {
    // ignore
  }
  el.focus()
  el.click()
}

function waitForSelectors({ usernameSelector, passwordSelector, submitSelector, timeoutMs }) {
  return (async () => {
    const password = parseSelector(passwordSelector)
    if (!password) throw new Error('缺少密码选择器，服务端未下发凭据')
    const username = parseSelector(usernameSelector)
    const submit = parseSelector(submitSelector)
    const deadline = Date.now() + Math.max(0, timeoutMs || 20000)
    for (;;) {
      const p = queryOne(password)
      const u = username ? queryOne(username) : null
      const s = submit ? queryOne(submit) : null
      if (p && (!username || u) && (!submit || s)) return true
      if (Date.now() >= deadline) {
        throw new Error('页面已打开，但在限定时间内未找到登录元素')
      }
      await sleep(POLL_INTERVAL)
    }
  })()
}

async function runFill({
  usernameSelector,
  passwordSelector,
  submitSelector,
  username,
  password,
  inputMode,
  delayMs,
  typer
}) {
  const passwordSel = parseSelector(passwordSelector)
  if (!passwordSel) throw new Error('缺少密码选择器')
  const usernameSel = parseSelector(usernameSelector)
  const submitSel = parseSelector(submitSelector)

  const passwordEl = await waitForElement(passwordSel, 15000, false)
  if (usernameSel && username) {
    const usernameEl = await waitForElement(usernameSel, 15000, false)
    await fillField(usernameEl, username, inputMode, typer)
  }
  await fillField(passwordEl, password, inputMode, typer)

  if (submitSel) {
    const submitEl = await waitForElement(submitSel, SUBMIT_TIMEOUT, true)
    await sleep(Math.max(0, delayMs || 0))
    clickElement(submitEl)
  }
  return { ok: true }
}

module.exports = {
  parseSelector,
  queryOne,
  waitForElement,
  waitForSelectors,
  runFill
}
