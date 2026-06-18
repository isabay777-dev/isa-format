import test from "node:test";
import assert from "node:assert/strict";
import { validateManifest } from "../src/schema.js";

const minimum = {
  isaVersion: "0.1",
  identifier: "urn:isa:example",
  version: "1.0.0",
  title: "Example research",
  abstract: "A compact example.",
  authors: [{ name: "Example Researcher", orcid: "https://orcid.org/0000-0000-0000-0000" }],
  license: "https://spdx.org/licenses/CC-BY-4.0.html",
  access: { classification: "open" },
  profiles: ["observational"],
  resources: [],
  provenance: { createdAt: "2026-06-18T00:00:00Z", createdBy: "isa-reference/0.1.0" }
};

test("accepts the minimum ISA manifest", () => {
  assert.deepEqual(validateManifest(minimum), { valid: true, errors: [] });
});

test("rejects a manifest without required research metadata", () => {
  const result = validateManifest({ isaVersion: "0.1" });
  assert.equal(result.valid, false);
  assert.match(JSON.stringify(result.errors), /access/);
  assert.match(JSON.stringify(result.errors), /authors/);
  assert.match(JSON.stringify(result.errors), /title/);
});

test("requires a checksum for embedded resources", () => {
  const manifest = structuredClone(minimum);
  manifest.resources.push({ id: "data", location: "data/results.csv", mediaType: "text/csv", role: "data", embedded: true });
  const result = validateManifest(manifest);
  assert.equal(result.valid, false);
  assert.match(JSON.stringify(result.errors), /sha256/);
});
