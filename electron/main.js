import { app, BrowserWindow, Menu, dialog, ipcMain, shell } from "electron";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateArtifact } from "../src/validator.js";
import { exportArtifact, FORMATS } from "../src/exports.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

let mainWindow = null;
let currentArtifactPath = null;
let pendingOpenPath = null;

function looksLikeArtifact(p) {
  return typeof p === "string" && p.toLowerCase().endsWith(".isa") && fs.existsSync(p);
}

function readCurrentBytes() {
  if (!currentArtifactPath) return null;
  return new Uint8Array(fs.readFileSync(currentArtifactPath));
}

function openArtifact(filePath) {
  if (!mainWindow) { pendingOpenPath = filePath; return; }
  try {
    const data = fs.readFileSync(filePath);
    currentArtifactPath = filePath;
    mainWindow.webContents.send("artifact:open", { name: path.basename(filePath), data: new Uint8Array(data) });
    mainWindow.setTitle(`ISA Weaver — ${path.basename(filePath)}`);
  } catch (error) {
    dialog.showErrorBox("Cannot open artifact", error.message);
  }
}

async function chooseAndOpen() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Open ISA artifact",
    properties: ["openFile"],
    filters: [{ name: "ISA artifact", extensions: ["isa"] }]
  });
  if (!result.canceled && result.filePaths[0]) openArtifact(result.filePaths[0]);
}

function validateCurrent() {
  const bytes = readCurrentBytes();
  if (!bytes) {
    dialog.showMessageBox(mainWindow, { type: "info", message: "Open an .isa artifact first." });
    return;
  }
  const report = validateArtifact(bytes);
  const errors = report.diagnostics.filter((d) => d.severity === "error");
  const detail = [
    `Conformance level: ${report.level}`,
    `Diagnostics: ${report.diagnostics.length} (${errors.length} error${errors.length === 1 ? "" : "s"})`,
    ...report.diagnostics.slice(0, 12).map((d) => `${d.severity.toUpperCase()} ${d.code}: ${d.message}`)
  ].join("\n");
  dialog.showMessageBox(mainWindow, {
    type: report.valid ? "info" : "warning",
    title: "ISA validation",
    message: report.valid ? "VALID ISA artifact" : "Validation issues found",
    detail
  });
  mainWindow.webContents.send("artifact:focus-validation");
}

async function exportCurrent(format) {
  const bytes = readCurrentBytes();
  if (!bytes) {
    dialog.showMessageBox(mainWindow, { type: "info", message: "Open an .isa artifact first." });
    return;
  }
  let output;
  try {
    output = exportArtifact(bytes, format);
  } catch (error) {
    dialog.showErrorBox("Export failed", error.message);
    return;
  }
  const base = path.basename(currentArtifactPath, ".isa");
  const result = await dialog.showSaveDialog(mainWindow, {
    title: `Export ${output.label}`,
    defaultPath: path.join(path.dirname(currentArtifactPath), `${base}.${output.extension}`),
    filters: [{ name: output.label, extensions: [output.extension] }]
  });
  if (result.canceled || !result.filePath) return;
  try {
    fs.writeFileSync(result.filePath, output.content);
    const choice = await dialog.showMessageBox(mainWindow, {
      type: "info",
      title: "Export complete",
      message: `${output.label} saved`,
      detail: result.filePath,
      buttons: ["OK", "Reveal in Finder"],
      defaultId: 0
    });
    if (choice.response === 1) shell.showItemInFolder(result.filePath);
  } catch (error) {
    dialog.showErrorBox("Export failed", error.message);
  }
}

function buildMenu() {
  const exportItems = Object.keys(FORMATS).map((key) => ({
    label: FORMATS[key].label,
    click: () => exportCurrent(key)
  }));

  const template = [
    ...(process.platform === "darwin" ? [{ role: "appMenu" }] : []),
    {
      label: "File",
      submenu: [
        { label: "Open .isa…", accelerator: "CmdOrCtrl+O", click: chooseAndOpen },
        { type: "separator" },
        { label: "Validate (strict)", accelerator: "CmdOrCtrl+Shift+V", click: validateCurrent },
        { label: "Generate exports", submenu: exportItems },
        { type: "separator" },
        process.platform === "darwin" ? { role: "close" } : { role: "quit" }
      ]
    },
    { role: "editMenu" },
    { role: "viewMenu" },
    { role: "windowMenu" }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 800,
    title: "ISA Weaver",
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(ROOT, "viewer", "index.html"));
  mainWindow.webContents.once("did-finish-load", () => {
    const fromArgv = process.argv.find(looksLikeArtifact);
    const target = pendingOpenPath || fromArgv;
    pendingOpenPath = null;
    if (target && looksLikeArtifact(target)) openArtifact(target);
  });
  mainWindow.on("closed", () => { mainWindow = null; });
}

// Must be registered before app is ready (macOS double-click / drag onto dock).
app.on("open-file", (event, filePath) => {
  event.preventDefault();
  if (mainWindow) openArtifact(filePath);
  else pendingOpenPath = filePath;
});

app.whenReady().then(() => {
  buildMenu();
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

// Renderer can request actions too (kept minimal for now).
ipcMain.handle("artifact:get-current", () => currentArtifactPath);
