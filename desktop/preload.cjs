const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('board', {
  command: (...args) => ipcRenderer.invoke('board:command', ...args),
  subscribe: (onState, onAddress) => {
    const state = (_event, value) => onState(value);
    const address = () => onAddress();
    ipcRenderer.on('board:navigation', state);
    ipcRenderer.on('board:address', address);
    return () => {
      ipcRenderer.off('board:navigation', state);
      ipcRenderer.off('board:address', address);
    };
  }
});
