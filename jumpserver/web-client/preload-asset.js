'use strict'

const { ipcRenderer } = require('electron')
const { waitForSelectors, runFill } = require('./lib/fill-script')

let running = false

ipcRenderer.on('web-autofill:init', async (_event, payload) => {
  if (running) return
  running = true
  try {
    await waitForSelectors(payload)
    ipcRenderer.send('web-autofill:ready', { url: location.href })
  } catch (err) {
    ipcRenderer.send('web-autofill:error', err && err.message ? err.message : String(err))
  }
})

ipcRenderer.on('web-autofill:fill', async (_event, payload) => {
  try {
    const result = await runFill({
      ...payload,
      typer: async (text) => {
        await ipcRenderer.invoke('web-autofill:type', text)
      }
    })
    ipcRenderer.send('web-autofill:done', result)
  } catch (err) {
    ipcRenderer.send('web-autofill:error', err && err.message ? err.message : String(err))
  }
})
