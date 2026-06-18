import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createArchive, readArchive } from "../src/archive.js";
import { packDirectory } from "../src/pack.js";
import { validateArtifact } from "../src/validator.js";

function artifact() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "isa-validate-"));
  fs.mkdirSync(path.join(root, "data"));
  fs.writeFileSync(path.join(root, "data", "results.csv"), "value\n1\n");
  return packDirectory(root, {
    identifier: "urn:isa:test-validation",
    version: "1.0.0",
    title: "Validation test",
    abstract: "Tests artifact validation.",
    authors: [{ name: "Test Author" }],
    license: "https://spdx.org/licenses/CC-BY-4.0.html",
    access: { classification: "open" },
    profiles: ["observational"]
  }, { createdAt: "2026-06-18T00:00:00Z" });
}

test("validates a complete artifact", () => {
  const report = validateArtifact(artifact());
  assert.equal(report.valid, true);
  assert.equal(report.level, "Complete");
  assert.deepEqual(report.diagnostics, []);
});

test("reports a missing required file", () => {
  const files = readArchive(artifact());
  delete files["preview.html"];
  const report = validateArtifact(createArchive(files));
  assert.equal(report.valid, false);
  assert.ok(report.diagnostics.some((item) => item.code === "ISA001_MISSING_REQUIRED_FILE"));
});

test("reports checksum modification", () => {
  const files = readArchive(artifact());
  files["data/results.csv"] = new TextEncoder().encode("value\n999\n");
  const report = validateArtifact(createArchive(files));
  assert.equal(report.valid, false);
  assert.ok(report.diagnostics.some((item) => item.code === "ISA101_CHECKSUM_MISMATCH"));
});

test("requires a policy for confidential artifacts", () => {
  const files = readArchive(artifact());
  const manifest = JSON.parse(new TextDecoder().decode(files["manifest.json"]));
  manifest.access = { classification: "confidential" };
  files["manifest.json"] = new TextEncoder().encode(JSON.stringify(manifest));
  const report = validateArtifact(createArchive(files));
  assert.ok(report.diagnostics.some((item) => item.code === "ISA301_PRIVACY_DECLARATION_INCOMPLETE"));
});
