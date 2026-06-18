import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildExample } from "../scripts/build-example.js";
import { extractArchive, readArchive } from "../src/archive.js";
import { validateArtifact } from "../src/validator.js";

test("builds a reproducible economics ISA example", () => {
  const output = buildExample();
  const bytes = new Uint8Array(fs.readFileSync(output));
  const report = validateArtifact(bytes);
  assert.equal(report.valid, true, JSON.stringify(report.diagnostics));
  assert.equal(report.level, "Reproducible");
  assert.equal(report.metrics.privacyDeclarationCompleteness, true);

  const files = readArchive(bytes);
  const manifest = JSON.parse(new TextDecoder().decode(files["manifest.json"]));
  assert.equal(manifest.authors[0].name, "Isa Yesmagambetov");
  assert.equal(manifest.governance.personalData, "none");
  assert.equal(manifest.governance.ethicsReview, "not-required");
  assert.ok(manifest.relationships.some((item) => item.predicate === "generatedBy"));

  const extracted = fs.mkdtempSync(path.join(os.tmpdir(), "isa-example-"));
  extractArchive(bytes, extracted);
  assert.ok(fs.existsSync(path.join(extracted, "outputs", "summary.json")));
});
