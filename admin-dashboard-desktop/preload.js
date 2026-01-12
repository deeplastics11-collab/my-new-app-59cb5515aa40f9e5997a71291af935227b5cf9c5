/**
 * DFMS Fleet Pro - Preload Script
 * Secure bridge between renderer and main process
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  onNavigate: (callback) => ipcRenderer.on('navigate', (event, section) => callback(section)),
  onExportReports: (callback) => ipcRenderer.on('export-reports', () => callback())
});
