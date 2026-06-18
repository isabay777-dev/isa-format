import fs from "node:fs";
import path from "node:path";
import { unzipSync, zipSync } from "fflate";
import { assertSafeRelativePath, resolveExtractionPath } from "./paths.js";
import { inspectArchive } from "./zip-inspection.js";

export { inspectArchive } from "./zip-inspection.js";

const STABLE_DATE = new Date("2000-01-01T00:00:00Z");

export function createArchive(files) {
  const ordered = {};
  for (const name of Object.keys(files).sort()) {
    assertSafeRelativePath(name);
    ordered[name] = [files[name], { mtime: STABLE_DATE }];
  }
  return zipSync(ordered, { level: 6 });
}

export function readArchive(bytes, limits) {
  inspectArchive(bytes, limits);
  const files = unzipSync(bytes);
  for (const name of Object.keys(files)) assertSafeRelativePath(name);
  return files;
}

export function extractArchive(bytes, outputDirectory) {
  const files = readArchive(bytes);
  for (const [name, contents] of Object.entries(files)) {
    const destination = resolveExtractionPath(outputDirectory, name);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, contents);
  }
  return Object.keys(files).sort();
}
