import path from "node:path";
import { assertArchivePath } from "./zip-inspection.js";

export function assertSafeRelativePath(value) {
  return assertArchivePath(value);
}

export function resolveExtractionPath(root, relative) {
  assertSafeRelativePath(relative);
  const base = path.resolve(root);
  const destination = path.resolve(base, ...relative.split("/"));
  if (!destination.startsWith(`${base}${path.sep}`)) {
    throw new Error(`Unsafe ISA extraction path: ${relative}`);
  }
  return destination;
}
