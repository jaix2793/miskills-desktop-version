import { contextBridge, ipcRenderer } from "electron"
import { desktopCapturer } from "electron/main"

// =======================================================
// APP API
// =======================================================
const api = {
  quitApp: () => ipcRenderer.invoke("app:quit"),

  // 🔥 GLOBAL REFRESH
  reloadApp: () => ipcRenderer.invoke("app:reload"),

  downloadFile: (url: string) => ipcRenderer.send("download-file", url),
  
  onDownloadComplete: (cb: () => void) =>
    ipcRenderer.on('download-complete', () => cb()),
}

// =======================================================
// UPDATER API
// =======================================================
const updaterAPI = {
  onStatus: (cb: (msg: string) => void) =>
    ipcRenderer.on("update:status", (_, msg) => cb(msg)),

  onProgress: (cb: (p: number) => void) =>
    ipcRenderer.on("update:progress", (_, p) => cb(p)),

  onError: (cb: (e: string) => void) =>
    ipcRenderer.on("update:error", (_, e) => cb(e)),
}


// =======================================================
// SCREEN CAPTURE API (🔥 REQUIRED FOR LIVEKIT)
// =======================================================
// const screenAPI = {
//   getSources: async () => {
//     return desktopCapturer.getSources({
//       types: ["screen", "window"],
//       fetchWindowIcons: true,
//     })
//   },
// }

// =======================================================
// SAFE EXPOSURE
// =======================================================
contextBridge.exposeInMainWorld("api", api)
contextBridge.exposeInMainWorld("updater", updaterAPI)
