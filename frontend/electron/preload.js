const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
  'electronAPI', {
    getVersion: () => ipcRenderer.invoke('get-version'),
    getPath: (name) => ipcRenderer.invoke('get-path', name),
    // Add more functions as needed for app communication
  }
);

console.log('Preload script loaded successfully');
