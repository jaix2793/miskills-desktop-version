import { app, shell, BrowserWindow, ipcMain, session, desktopCapturer } from 'electron'
import path, { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { initAutoUpdater } from './autoUpdater'
import { createUpdaterWindow, setUpdaterWindow } from './updater'

// 👇 ADD THIS IMMEDIATELY AFTER IMPORTS
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  }
})


let mainWindow: BrowserWindow | null = null

function createWindow(): void {



  mainWindow = new BrowserWindow({
    width: 1920,
    minWidth: 830,
    height: 1080,
    minHeight: 461,
    show: false,
    icon: join(__dirname, '/assets/icon.png'),
    // fullscreen: true,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true, // ✅ MUST BE TRUE
      nodeIntegration: false, // ✅ MUST BE FALSE
    }
  })

  mainWindow?.on('ready-to-show', () => {
    mainWindow?.show()
    // initAutoUpdater(mainWindow) // ✅ HERE
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
if (gotTheLock) {
  app.whenReady().then(() => {
    // Set app user model id for windows
    electronApp.setAppUserModelId('com.electron')

    // =======================================================
    // SCREEN SHARE HANDLER (Electron official way)
    // =======================================================
    session.defaultSession.setDisplayMediaRequestHandler(
      async (_request, callback) => {
        const sources = await desktopCapturer.getSources({
          types: ['screen', 'window'],
        })

        // 👉 For now, auto-select the first source
        // (later you can build your own picker UI)
        callback({
          video: sources[0],
          audio: 'loopback', // Windows only, ignored on macOS/Linux
        })
      },
      {
        useSystemPicker: true, // ✅ Use OS-native picker when available
      }
    )


    session.defaultSession.on('will-download', (_event, item) => {
      item.on('done', (_e, state) => {
        if (state === 'completed') {
          mainWindow?.webContents.send('download-complete')
        }
      })
    })


    // Default open or close DevTools by F12 in development
    // and ignore CommandOrControl + R in production.
    // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    // 🔥 UPDATED: Create updater window FIRST
    const updaterWindow = createUpdaterWindow()
    setUpdaterWindow(updaterWindow)

    // IPC test
    // ipcMain.on('ping', () => console.log('pong'))

    // 🔥 UPDATED: Run updater before main window
    initAutoUpdater({
      onReadyToLaunch: () => {
        updaterWindow.close()
        createWindow()
      },
    })


    // createWindow()

    app.on('activate', function () {
      // On macOS it's common to re-create a window in the app when the
      // dock icon is clicked and there are no other windows open.
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}


ipcMain.handle("app:quit", () => {
  app.quit();
});

ipcMain.handle("app:reload", () => {
  const win = BrowserWindow.getFocusedWindow()
  if (win) {
    win.reload()
  }
})


ipcMain.on("download-file", (event, url) => {
  const win = BrowserWindow.getFocusedWindow()
  if (win) {
    win.webContents.downloadURL(url)
  }
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
