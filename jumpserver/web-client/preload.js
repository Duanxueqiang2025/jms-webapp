'use strict'

const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('jms', {
  info: () => ipcRenderer.invoke('app:info'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (value) => ipcRenderer.invoke('settings:save', value),
  login: () => ipcRenderer.invoke('auth:login'),
  logout: () => ipcRenderer.invoke('auth:logout'),
  getProfile: () => ipcRenderer.invoke('auth:profile'),
  listAssets: () => ipcRenderer.invoke('assets:list'),
  getAssetDetail: (assetId) => ipcRenderer.invoke('assets:detail', assetId),
  openAsset: (payload) => ipcRenderer.invoke('connect:open', payload),
  getOverrides: () => ipcRenderer.invoke('overrides:get'),
  saveOverrides: (value) => ipcRenderer.invoke('overrides:save', value),
  logToMain: (message, level) => ipcRenderer.send('renderer-log', { message, level }),
  onStatus: (callback) => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('status', listener)
    return () => ipcRenderer.removeListener('status', listener)
  }
})
