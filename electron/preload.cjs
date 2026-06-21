const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("isaBridge", {
  onOpen: (callback) => ipcRenderer.on("artifact:open", (_event, payload) => callback(payload)),
  onFocusValidation: (callback) => ipcRenderer.on("artifact:focus-validation", () => callback()),
  getCurrent: () => ipcRenderer.invoke("artifact:get-current")
});
