const DEFAULT_LIMITS = {
  maxArchiveBytes: 512 * 1024 * 1024,
  maxEntries: 10_000,
  maxEntryUncompressedBytes: 256 * 1024 * 1024,
  maxTotalUncompressedBytes: 512 * 1024 * 1024,
  maxCompressionRatio: 1_000
};

export function assertArchivePath(value) {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0") || value.includes("\\") || value.startsWith("/")) {
    throw new Error(`Unsafe ISA path: ${String(value)}`);
  }
  const segments = value.split("/");
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) {
    throw new Error(`Unsafe ISA path: ${value}`);
  }
  return value;
}

function findEndOfCentralDirectory(view) {
  const minimum = Math.max(0, view.byteLength - 65_557);
  for (let offset = view.byteLength - 22; offset >= minimum; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) return offset;
  }
  throw new Error("Invalid ZIP: end of central directory not found");
}

export function inspectArchive(bytes, overrides = {}) {
  const limits = { ...DEFAULT_LIMITS, ...overrides };
  if (bytes.byteLength > limits.maxArchiveBytes) throw new Error("ISA archive exceeds the configured input size limit");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = findEndOfCentralDirectory(view);
  const entries = view.getUint16(end + 10, true);
  const directorySize = view.getUint32(end + 12, true);
  const directoryOffset = view.getUint32(end + 16, true);
  if (entries === 0xffff || directorySize === 0xffffffff || directoryOffset === 0xffffffff) throw new Error("ZIP64 archives are not supported by ISA 0.1 reference tools");
  if (entries > limits.maxEntries) throw new Error("ISA archive exceeds the configured file-count limit");
  if (directoryOffset + directorySize > end) throw new Error("Invalid ZIP: central directory is out of bounds");

  let offset = directoryOffset;
  let totalUncompressed = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  for (let index = 0; index < entries; index += 1) {
    if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50) throw new Error("Invalid ZIP: malformed central directory entry");
    const compressed = view.getUint32(offset + 20, true);
    const uncompressed = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const next = offset + 46 + nameLength + extraLength + commentLength;
    if (next > end) throw new Error("Invalid ZIP: central directory entry is out of bounds");
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    assertArchivePath(name);
    if (uncompressed > limits.maxEntryUncompressedBytes) throw new Error(`ISA entry has an unsafe declared uncompressed size: ${name}`);
    if (uncompressed > 0 && (compressed === 0 || uncompressed / compressed > limits.maxCompressionRatio)) throw new Error(`ISA entry has an unsafe declared compression ratio: ${name}`);
    totalUncompressed += uncompressed;
    if (totalUncompressed > limits.maxTotalUncompressedBytes) throw new Error("ISA archive exceeds the configured total uncompressed size limit");
    offset = next;
  }
  if (offset !== directoryOffset + directorySize) throw new Error("Invalid ZIP: central directory size does not match its entries");
  return { entries, compressedBytes: bytes.byteLength, uncompressedBytes: totalUncompressed };
}
