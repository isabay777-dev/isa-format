import fs from "node:fs";
import path from "node:path";
import { createArchive } from "./archive.js";
import { sha256 } from "./checksums.js";
import { createManifest, createPreview, createRoCrate } from "./manifest.js";
import { validateManifest } from "./schema.js";

const GENERATED = new Set(["manifest.json", "ro-crate-metadata.json", "preview.html"]);
const MEDIA_TYPES = new Map([
  [".md", "text/markdown"], [".txt", "text/plain"], [".csv", "text/csv"],
  [".json", "application/json"], [".xml", "application/xml"], [".html", "text/html"],
  [".pdf", "application/pdf"], [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  [".tex", "application/x-tex"], [".ipynb", "application/x-ipynb+json"], [".py", "text/x-python"],
  [".r", "text/x-r-source"], [".js", "text/javascript"], [".png", "image/png"],
  [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"], [".svg", "image/svg+xml"], [".tiff", "image/tiff"]
]);

function walk(directory, base = directory) {
  const results = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.isSymbolicLink()) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) results.push(...walk(absolute, base));
    else if (entry.isFile()) results.push(path.relative(base, absolute).split(path.sep).join("/"));
  }
  return results.sort();
}

function inferRole(location) {
  const first = location.split("/")[0].toLowerCase();
  if (["article", "manuscript"].includes(first)) return "manuscript";
  if (["references", "bibliography"].includes(first)) return "bibliography";
  if (first === "data") return "data";
  if (first === "code") return "code";
  if (first === "figures") return "figure";
  if (first === "models") return "model";
  if (first === "environment") return "environment";
  if (first === "protocols") return "protocol";
  if (first === "outputs") return "output";
  if (first === "supplementary") return "supplement";
  return "other";
}

export function packDirectory(directory, metadata, options = {}) {
  const files = {};
  const resources = [];
  for (const location of walk(directory)) {
    if (GENERATED.has(location) || location.endsWith(".isa")) continue;
    const bytes = new Uint8Array(fs.readFileSync(path.join(directory, ...location.split("/"))));
    files[location] = bytes;
    resources.push({
      id: location,
      location,
      mediaType: MEDIA_TYPES.get(path.extname(location).toLowerCase()) ?? "application/octet-stream",
      role: inferRole(location),
      embedded: true,
      sha256: sha256(bytes)
    });
  }

  const manifest = createManifest(metadata, resources, options);
  const result = validateManifest(manifest);
  if (!result.valid) throw new Error(`Invalid ISA manifest: ${JSON.stringify(result.errors)}`);

  files["manifest.json"] = new TextEncoder().encode(`${JSON.stringify(manifest, null, 2)}\n`);
  files["ro-crate-metadata.json"] = new TextEncoder().encode(`${JSON.stringify(createRoCrate(manifest), null, 2)}\n`);
  files["preview.html"] = new TextEncoder().encode(createPreview(manifest));
  return createArchive(files);
}
