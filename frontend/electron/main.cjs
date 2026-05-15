const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');

// Disable GPU acceleration to prevent crash on Windows (error code -1073740791)
app.disableHardwareAcceleration();

// Disable security warnings in development
process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = 'true';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
    },
    title: "EduLMS — Faculty Portal",
    show: false // Show only when ready
  });

  const isDev = process.env.NODE_ENV === 'development';
  const host = process.env.HOST || 'localhost';
  const startURL = isDev 
    ? `http://${host}:3000` 
    : `file://${path.join(__dirname, '../build/index.html')}`;

  console.log(`Loading URL: ${startURL}`);
  mainWindow.loadURL(startURL);

  // Open DevTools in development
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle load failures in dev mode (retry if React server isn't up yet)
  mainWindow.webContents.on('did-fail-load', () => {
    if (isDev) {
      console.log('Failed to load, retrying in 2 seconds...');
      setTimeout(() => {
        if (mainWindow) mainWindow.loadURL(startURL);
      }, 2000);
    }
  });
}

// Custom Menu Template
const template = [
  {
    label: 'App',
    submenu: [
      { role: 'about' },
      { type: 'separator' },
      { role: 'quit' }
    ]
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      { type: 'separator' },
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' },
      { role: 'selectAll' }
    ]
  },
  {
    label: 'View',
    submenu: [
      { role: 'reload' },
      { role: 'forceReload' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' }
    ]
  }
];

app.whenReady().then(() => {
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers for app communication
ipcMain.handle('get-version', () => app.getVersion());
ipcMain.handle('get-path', (event, name) => app.getPath(name));
