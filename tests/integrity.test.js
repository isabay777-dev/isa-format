import test from "node:test";
import assert from "node:assert/strict";
import { sha256 } from "../src/checksums.js";
import { assertSafeRelativePath } from "../src/paths.js";

test("computes stable SHA-256", () => {
  assert.equal(sha256(new TextEncoder().encode("isa")), "4102b7c87b16b30cee51e3cd881034b5b2ccd6ef7af31fafbfe8091764146f72");
});

test("accepts portable archive paths", () => {
  assert.equal(assertSafeRelativePath("data/results.csv"), "data/results.csv");
});

test("rejects archive traversal and non-portable paths", () => {
  for (const path of ["../secret", "/absolute", "data\\file.csv", "a//b", "a/./b", "a/../b", "a\0b"]) {
    assert.throws(() => assertSafeRelativePath(path), /unsafe/i, path);
  }
});
