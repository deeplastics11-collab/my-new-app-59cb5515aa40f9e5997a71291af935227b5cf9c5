/**
 * DFMS Fleet Pro - Admin Dashboard Desktop Application
 * Electron Main Process
 */
const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    title: 'DFMS Fleet Pro - Admin Dashboard',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    autoHideMenuBar: false,
    backgroundColor: '#0f172a'
  });

  // Load the index.html
  mainWindow.loadFile('index.html');

  // Create application menu
  const menuTemplate = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Refresh Data',
          accelerator: 'CmdOrCtrl+R',
          click: () => mainWindow.reload()
        },
        { type: 'separator' },
        {
          label: 'Export Reports',
          accelerator: 'CmdOrCtrl+E',
          click: () => mainWindow.webContents.send('export-reports')
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: 'Alt+F4',
          click: () => app.quit()
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Toggle Full Screen',
          accelerator: 'F11',
          click: () => mainWindow.setFullScreen(!mainWindow.isFullScreen())
        },
        { type: 'separator' },
        {
          label: 'Zoom In',
          accelerator: 'CmdOrCtrl+Plus',
          click: () => mainWindow.webContents.setZoomLevel(mainWindow.webContents.getZoomLevel() + 0.5)
        },
        {
          label: 'Zoom Out',
          accelerator: 'CmdOrCtrl+-',
          click: () => mainWindow.webContents.setZoomLevel(mainWindow.webContents.getZoomLevel() - 0.5)
        },
        {
          label: 'Reset Zoom',
          accelerator: 'CmdOrCtrl+0',
          click: () => mainWindow.webContents.setZoomLevel(0)
        },
        { type: 'separator' },
        {
          label: 'Developer Tools',
          accelerator: 'F12',
          click: () => mainWindow.webContents.toggleDevTools()
        }
      ]
    },
    {
      label: 'Fleet',
      submenu: [
        {
          label: 'Dashboard',
          click: () => mainWindow.webContents.send('navigate', 'overview')
        },
        {
          label: 'Drivers',
          click: () => mainWindow.webContents.send('navigate', 'drivers')
        },
        {
          label: 'Vehicles',
          click: () => mainWindow.webContents.send('navigate', 'vehicles')
        },
        {
          label: 'Fuel Logs',
          click: () => mainWindow.webContents.send('navigate', 'fuel')
        },
        { type: 'separator' },
        {
          label: 'Incidents',
          click: () => mainWindow.webContents.send('navigate', 'incidents')
        }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About DFMS Fleet Pro',
          click: () => {
            const { dialog } = require('electron');
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About DFMS Fleet Pro',
              message: 'DFMS Fleet Pro Admin Dashboard',
              detail: 'Version 1.0.0\n\nProfessional Fleet Management Solution\n\n© 2026 DFMS Fleet Pro. All rights reserved.'
            });
          }
        },
        { type: 'separator' },
        {
          label: 'Documentation',
          click: () => shell.openExternal('https://dfmsfleetpro.com/docs')
        },
        {
          label: 'Support',
          click: () => shell.openExternal('https://dfmsfleetpro.com/support')
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

// App ready
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-system-info', () => {
  return {
    platform: process.platform,
    arch: process.arch,
    nodeVersion: process.version,
    electronVersion: process.versions.electron
  };
});
