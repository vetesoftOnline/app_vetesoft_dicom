const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // Configuración
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  getLocalIP: () => ipcRenderer.invoke('get-local-ip'),
  getAllIPs: () => ipcRenderer.invoke('get-all-ips'),
  applyConfig: (config) => ipcRenderer.invoke('apply-config', config),
  
  // Versión y Actualizaciones
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  downloadUpdate: () => ipcRenderer.invoke('download-update'),
  installUpdate: () => ipcRenderer.invoke('install-update'),
  
  // Listener para eventos de actualización
  onUpdateStatus: (callback) => {
    ipcRenderer.on('update-status', (event, data) => callback(data))
  },
  
  // Remover listener
  removeUpdateStatusListener: () => {
    ipcRenderer.removeAllListeners('update-status')
  }
})
