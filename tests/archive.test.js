import test from "node:test";
import assert from "node:assert/strict";
import { createArchive, readArchive } from "../src/archive.js";

test("round-trips an ISA archive", () => {
  const bytes = createArchive({ "manifest.json": new TextEncoder().encode("{}") });
  const files = readArchive(bytes);
  assert.equal(new TextDecoder().decode(files["manifest.json"]), "{}");
});

test("creates deterministic archives", () => {
  const files = {
    "b.txt": new TextEncoder().encode("second"),
    "a.txt": new TextEncoder().encode("first")
  };
  assert.deepEqual(createArchive(files), createArchive(files));
});

test("rejects unsafe entries before packing", () => {
  assert.throws(() => createArchive({ "../escape": new Uint8Array() }), /unsafe/i);
});

test("rejects implausible declared expansion before decompression", () => {
  const bytes = createArchive({ "data.txt": new TextEncoder().encode("small") });
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let centralDirectory = -1;
  for (let offset = 0; offset <= bytes.length - 4; offset += 1) {
    if (view.getUint32(offset, true) === 0x02014b50) {
      centralDirectory = offset;
      break;
    }
  }
  assert.notEqual(centralDirectory, -1);
  view.setUint32(centralDirectory + 24, 600 * 1024 * 1024, true);
  assert.throws(() => readArchive(bytes), /declared uncompressed size/i);
});
