import path from "node:path";

export function assertSafeRelativePath(value) {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0") || value.includes("\\") || path.posix.isAbsolute(value)) {
    throw new Error(`Unsafe ISA path: ${String(value)}`);
  }
  const segments = value.split("/");
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) {
    throw new Error(`Unsafe ISA path: ${value}`);
  }
  return value;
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
