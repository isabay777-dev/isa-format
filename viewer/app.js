import { unzipSync } from "fflate";
import { inspectArchive } from "../src/zip-inspection.js";

const decoder = new TextDecoder();
const required = ["manifest.json", "ro-crate-metadata.json", "preview.html"];
const fileInput = document.querySelector("#artifact-file");
const dropzone = document.querySelector("#dropzone");

async function digest(bytes) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((value) => value.toString(16).padStart(2, "0")).join("");
}

function text(id, value) { document.querySelector(id).textContent = value ?? "Not declared"; }

function metadataItem(term, value) {
  const wrapper = document.createElement("div");
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = term;
  dd.textContent = value || "Not declared";
  wrapper.append(dt, dd);
  return wrapper;
}

async function inspect(bytes) {
  inspectArchive(bytes);
  const files = unzipSync(bytes);
  const diagnostics = [];
  for (const name of required) if (!files[name]) diagnostics.push({ code: "ISA001_MISSING_REQUIRED_FILE", message: `${name} is missing` });
  if (!files["manifest.json"]) throw new Error("This artifact has no manifest.json");
  const manifest = JSON.parse(decoder.decode(files["manifest.json"]));
  const resourceRows = [];
  let integrity = true;
  for (const resource of manifest.resources ?? []) {
    let state = "External";
    let valid = true;
    if (resource.embedded) {
      if (!files[resource.location]) { state = "Missing"; valid = false; }
      else { valid = await digest(files[resource.location]) === resource.sha256; state = valid ? "Verified" : "Modified"; }
    }
    if (!valid) {
      integrity = false;
      diagnostics.push({ code: "ISA101_CHECKSUM_MISMATCH", message: resource.location });
    }
    resourceRows.push({ ...resource, state, valid });
  }
  const schemaCore = ["isaVersion", "identifier", "version", "title", "abstract", "authors", "license", "access", "profiles", "resources", "provenance"].every((key) => manifest[key] !== undefined);
  return {
    files, manifest, resourceRows, diagnostics,
    valid: diagnostics.length === 0 && schemaCore,
    level: schemaCore && integrity ? (manifest.relationships?.length ? (manifest.execution ? "Reproducible" : "Traceable") : "Complete") : "Invalid",
    metrics: {
      "Core metadata": schemaCore,
      "Integrity": integrity,
      "RO-Crate": Boolean(files["ro-crate-metadata.json"]),
      "Human preview": Boolean(files["preview.html"]),
      "Privacy declaration": Boolean(manifest.governance?.personalData && manifest.governance?.ethicsReview),
      "Citation ready": Boolean(manifest.identifier && manifest.version)
    }
  };
}

function render(report) {
  const { manifest } = report;
  document.querySelector("#empty-state").hidden = true;
  document.querySelector("#artifact").hidden = false;
  const status = document.querySelector("#statusbar");
  status.classList.toggle("invalid", !report.valid);
  status.textContent = `${report.valid ? "Valid ISA artifact" : "Validation issues found"} · ${report.level}`;
  text("#identifier", manifest.identifier);
  text("#title", manifest.title);
  text("#abstract", manifest.abstract);
  const metadata = document.querySelector("#metadata");
  metadata.replaceChildren(
    metadataItem("Authors", (manifest.authors ?? []).map((author) => author.name).join(", ")),
    metadataItem("Version", manifest.version),
    metadataItem("Access", manifest.access?.classification),
    metadataItem("Profiles", (manifest.profiles ?? []).join(", "))
  );
  text("#resource-count", `${report.resourceRows.length} files`);
  const rows = document.querySelector("#resource-list");
  rows.replaceChildren(...report.resourceRows.map((resource) => {
    const row = document.createElement("tr");
    for (const value of [resource.role, resource.location, resource.mediaType, resource.state]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      if (value === resource.state) cell.className = resource.valid ? "ok" : "bad";
      row.append(cell);
    }
    return row;
  }));
  text("#level", report.level);
  const metrics = document.querySelector("#metrics");
  metrics.replaceChildren(...Object.entries(report.metrics).map(([name, value]) => {
    const item = document.createElement("div");
    item.className = "metric";
    const label = document.createElement("span");
    const result = document.createElement("strong");
    label.textContent = name;
    result.textContent = value ? "Pass" : "Not declared";
    result.className = value ? "ok" : "bad";
    item.append(label, result);
    return item;
  }));
  const diagnostics = document.querySelector("#diagnostics");
  diagnostics.replaceChildren(...(report.diagnostics.length ? report.diagnostics : [{ code: "ISA000", message: "No validation issues" }]).map((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.code}: ${item.message}`;
    return li;
  }));
  document.querySelector("#manifest").textContent = JSON.stringify(manifest, null, 2);
}

async function openBytes(bytes) {
  try { render(await inspect(bytes)); }
  catch (error) { alert(`Unable to open ISA artifact: ${error.message}`); }
}

async function openFile(file) {
  openBytes(new Uint8Array(await file.arrayBuffer()));
}

// Electron desktop bridge: receive artifacts opened via native menu / file association.
if (window.isaBridge) {
  window.isaBridge.onOpen(({ data }) => openBytes(new Uint8Array(data)));
  window.isaBridge.onFocusValidation(() => {
    const tab = document.querySelector('.tab[data-panel="validation"]');
    if (tab) tab.click();
  });
}

fileInput.addEventListener("change", () => fileInput.files[0] && openFile(fileInput.files[0]));
for (const event of ["dragenter", "dragover"]) dropzone.addEventListener(event, (e) => { e.preventDefault(); dropzone.classList.add("dragging"); });
for (const event of ["dragleave", "drop"]) dropzone.addEventListener(event, (e) => { e.preventDefault(); dropzone.classList.remove("dragging"); });
dropzone.addEventListener("drop", (event) => event.dataTransfer.files[0] && openFile(event.dataTransfer.files[0]));
document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach((item) => { item.classList.toggle("active", item === tab); item.setAttribute("aria-selected", item === tab ? "true" : "false"); });
  document.querySelectorAll(".panel").forEach((panel) => { panel.hidden = panel.id !== `panel-${tab.dataset.panel}`; });
}));
document.querySelector("#copy-manifest").addEventListener("click", () => navigator.clipboard.writeText(document.querySelector("#manifest").textContent));
