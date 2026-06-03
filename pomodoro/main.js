const { app, BrowserWindow, ipcMain, Notification, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const Store = require('electron-store');

const store = new Store({
  defaults: {
    settings: {
      workDuration: 25,
      shortBreak: 5,
      longBreak: 15,
      longBreakInterval: 4,
      alwaysOnTop: true,
      soundEnabled: true
    },
    tasks: [],
    history: []
  }
});

let mainWindow = null;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 560,
    minWidth: 320,
    minHeight: 480,
    resizable: true,
    frame: false,
    transparent: false,
    titleBarStyle: 'hidden',
    alwaysOnTop: store.get('settings.alwaysOnTop', true),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    vibrancy: 'under-window',
    visualEffectState: 'active'
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('close', (event) => {
    if (tray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  // Create a simple 16x16 tray icon programmatically
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAfRJREFUWEftlr1KA0EUhe+ZTRQsRLAQBLGw8A1EY2FhIVhYWPkAPoJYiIWFlZWo+AQWVhaCjSAoBIuAnYV/gY2FldhEiAqJuzObOxMb3F22mHXm7L1z7pw7HyGHP/kcf4E5AdQNIGcAj4+PRCKRnrIsl4rFIlMUBV3Xq76vqnFcRFEUjo+Pjevra6nVaj2dnZ3t5J4BgUAg0mw2416v92Nra4v3er2WfwL1ZpijKLIsy+Nyufj+/j4Vj8ffPR4Pn2GbSiB9+7yJRCI5ODjASKVSNOlx4/F4XiAQ6JlZzi2AjY0NT9I/ZpBDwsZxHE2n06nBgB1CqOvr656W1yUCaOzOe36//+vh4WFGEiQ4HA6jk5OT3aenp2Jzc7NZKBT2pVRBd3c3KpfLsrOzMy2Xy81Op3N9fX2Nc25X0zS10Wg8R6NRCoKAwcHBZLFY/LTaOwB1OjAwkJZK5dl8S3d3d7y1tYXi8fi+FVClAKanp+PhcBg6nc58PB5HPp9Pn52dGR8fH98Wi/O52dXVRZVKRa6srKSNRoP1er3YxMQE9fv9WL1eJ7vdboHAmSgUCq9WQJUFEPq3lQVARCKR50KhIGu1mkmgIiTnHOZyORYMBs14zKIAQfWjIPp7IZLcCbY/6/8GkQNbJAHkAEDO6r8U+p/9BoC/WEI4n4n0AAAAAElFTkSuQmCC'
  );
  const resizedIcon = icon.resize({ width: 16, height: 16 });

  tray = new Tray(resizedIcon);
  tray.setToolTip('Pomodoro Timer');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show/Hide',
      click: () => {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        tray = null;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
    }
  });
}

// IPC Handlers
ipcMain.handle('get-data', (event, key) => {
  return store.get(key);
});

ipcMain.handle('set-data', (event, key, value) => {
  store.set(key, value);
  return true;
});

ipcMain.handle('set-always-on-top', (event, flag) => {
  if (mainWindow) {
    mainWindow.setAlwaysOnTop(flag);
    return true;
  }
  return false;
});

ipcMain.handle('show-notification', (event, title, body) => {
  if (Notification.isSupported()) {
    new Notification({ title, body, silent: false }).show();
    return true;
  }
  return false;
});

ipcMain.handle('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('close-window', () => {
  if (mainWindow) {
    if (tray) {
      mainWindow.hide();
    } else {
      mainWindow.close();
    }
  }
});

ipcMain.handle('get-window-state', () => {
  return {
    alwaysOnTop: mainWindow ? mainWindow.isAlwaysOnTop() : false
  };
});

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  if (!tray) {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow) {
    mainWindow.show();
  }
});
