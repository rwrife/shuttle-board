const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('shuttle', {
  fetchText: (url) => ipcRenderer.invoke('feed:fetch', url),
});
