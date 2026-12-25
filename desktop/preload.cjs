const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('board', {
  command: action => ipcRenderer.invoke('board:command', action)
});
