import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { networkInterfaces } from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import pkg from 'electron-updater'
const { autoUpdater } = pkg

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const configPath = path.join(__dirname, 'config.json')

// Variable global para la ventana
let mainWindow = null

// ============================================================
// CONFIGURACIÓN DEL AUTO-UPDATER
// ============================================================
autoUpdater.autoDownload = false
autoUpdater.autoInstallOnAppQuit = true

// Logging para debug
autoUpdater.logger = {
  info: (msg) => console.log('[AutoUpdater]', msg),
  warn: (msg) => console.warn('[AutoUpdater]', msg),
  error: (msg) => console.error('[AutoUpdater]', msg),
  debug: (msg) => console.log('[AutoUpdater Debug]', msg)
}

// Eventos del auto-updater
autoUpdater.on('checking-for-update', () => {
  console.log('[AutoUpdater] Buscando actualizaciones...')
  sendUpdateStatus('checking')
})

autoUpdater.on('update-available', (info) => {
  console.log('[AutoUpdater] Actualización disponible:', info.version)
  sendUpdateStatus('available', info)
})

autoUpdater.on('update-not-available', (info) => {
  console.log('[AutoUpdater] No hay actualizaciones disponibles')
  sendUpdateStatus('not-available', info)
})

autoUpdater.on('error', (err) => {
  console.error('[AutoUpdater] Error:', err)
  sendUpdateStatus('error', { message: err.message })
})

autoUpdater.on('download-progress', (progressObj) => {
  console.log('[AutoUpdater] Progreso:', Math.round(progressObj.percent) + '%')
  sendUpdateStatus('downloading', progressObj)
})

autoUpdater.on('update-downloaded', (info) => {
  console.log('[AutoUpdater] Actualización descargada:', info.version)
  sendUpdateStatus('downloaded', info)
})

function sendUpdateStatus(status, data = {}) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('update-status', { status, ...data })
  }
}

// ============================================================
// FUNCIONES DE RED
// ============================================================
function getLocalIP() {
  const nets = networkInterfaces()
  const results = []
  
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      const isIPv4 = net.family === 'IPv4' || net.family === 4
      
      if (isIPv4 && !net.internal) {
        results.push({
          name: name,
          address: net.address
        })
      }
    }
  }
  
  if (results.length > 0) {
    const ethernet = results.find(r => 
      r.name.toLowerCase().includes('ethernet') || 
      r.name.toLowerCase().includes('eth') ||
      r.name.toLowerCase().includes('local area')
    )
    const wifi = results.find(r => 
      r.name.toLowerCase().includes('wi-fi') || 
      r.name.toLowerCase().includes('wifi') || 
      r.name.toLowerCase().includes('wlan') ||
      r.name.toLowerCase().includes('wireless')
    )
    
    const selected = ethernet || wifi || results[0]
    return selected.address
  }
  
  return '127.0.0.1'
}

function getAllIPs() {
  const nets = networkInterfaces()
  const results = []
  
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      const isIPv4 = net.family === 'IPv4' || net.family === 4
      
      if (isIPv4) {
        results.push({
          name: name,
          address: net.address,
          internal: net.internal
        })
      }
    }
  }
  
  return results
}

// ============================================================
// FUNCIONES DE CONFIGURACIÓN
// ============================================================
function getConfig() {
  try {
    if (existsSync(configPath)) {
      const data = readFileSync(configPath, 'utf-8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('Error leyendo config:', error)
  }
  return {
    appName: 'Vetesoft DICOM',
    aeTitle: 'VETESOFT',
    port: 4242,
    maxStorageGB: 1
  }
}

function saveConfig(config) {
  try {
    writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8')
    return { success: true }
  } catch (error) {
    console.error('Error guardando config:', error)
    return { success: false, error: error.message }
  }
}

// ============================================================
// VENTANA PRINCIPAL
// ============================================================
const createWindow = () => {
  const preloadPath = path.join(__dirname, 'preload.cjs')
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadFile('public_html/index.html')
  
  // Verificar actualizaciones al abrir (después de 3 segundos)
  mainWindow.webContents.on('did-finish-load', () => {
    setTimeout(() => {
      console.log('[AutoUpdater] Verificando actualizaciones al inicio...')
      autoUpdater.checkForUpdates().catch(err => {
        console.error('[AutoUpdater] Error al verificar:', err)
      })
    }, 3000)
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// ============================================================
// IPC HANDLERS
// ============================================================
ipcMain.handle('get-config', () => {
  return getConfig()
})

ipcMain.handle('save-config', (event, config) => {
  return saveConfig(config)
})

ipcMain.handle('get-local-ip', () => {
  return getLocalIP()
})

ipcMain.handle('get-all-ips', () => {
  return getAllIPs()
})

ipcMain.handle('apply-config', async (event, config) => {
  const result = saveConfig(config)
  return result
})

// IPC para obtener versión de la app
ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})

// IPC para verificar actualizaciones manualmente
ipcMain.handle('check-for-updates', async () => {
  try {
    const result = await autoUpdater.checkForUpdates()
    return { success: true, result }
  } catch (error) {
    console.error('[AutoUpdater] Error:', error)
    return { success: false, error: error.message }
  }
})

// IPC para descargar actualización
ipcMain.handle('download-update', async () => {
  try {
    await autoUpdater.downloadUpdate()
    return { success: true }
  } catch (error) {
    console.error('[AutoUpdater] Error descargando:', error)
    return { success: false, error: error.message }
  }
})

// IPC para instalar actualización y reiniciar
ipcMain.handle('install-update', () => {
  autoUpdater.quitAndInstall(false, true)
})

// ============================================================
// APP LIFECYCLE
// ============================================================
app.whenReady().then(() => {
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
