const { app, BrowserWindow, ipcMain, safeStorage, Menu } = require('electron')
const path = require('node:path')
const fs = require('node:fs/promises')

app.setPath('userData', path.join(app.getPath('appData'), 'routecraft-desktop'))

const secretsFile = () => path.join(app.getPath('userData'), 'routecraft-secrets.bin')

ipcMain.handle('routecraft:load-secrets', async () => {
  if (!safeStorage.isEncryptionAvailable()) return {}
  try {
    const encrypted = await fs.readFile(secretsFile())
    const decoded = safeStorage.decryptString(encrypted)
    const value = JSON.parse(decoded)
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
})

ipcMain.handle('routecraft:save-secrets', async (_event, secrets) => {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('Bu cihazda şifrəli saxlama mümkün deyil.')
  const safeValues = {}
  if (secrets && typeof secrets === 'object') {
    for (const [key, value] of Object.entries(secrets)) {
      if (typeof value === 'string' && value) safeValues[key] = value
    }
  }
  await fs.writeFile(secretsFile(), safeStorage.encryptString(JSON.stringify(safeValues)))
  return true
})

function createWindow() {
  const devUrl = process.env.VITE_DEV_SERVER_URL || (process.env.ROUTECRAFT_DEV === '1' ? 'http://127.0.0.1:4173' : '')
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#101114',
    title: 'RequestBase',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  if (devUrl) win.loadURL(devUrl)
  else win.loadFile(path.join(__dirname, '../dist/index.html'))
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

