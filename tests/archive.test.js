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
