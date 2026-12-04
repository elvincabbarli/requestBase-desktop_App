const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('routecraft', {
  loadSecrets: () => ipcRenderer.invoke('routecraft:load-secrets'),
  saveSecrets: (secrets) => ipcRenderer.invoke('routecraft:save-secrets', secrets),
})
