import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { packDirectory } from "../src/pack.js";
import { exportArtifact, readManifest, toBibTeX, toCSL, toJsonLd } from "../src/exports.js";

function artifact() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "isa-exports-"));
  fs.mkdirSync(path.join(root, "data"));
  fs.writeFileSync(path.join(root, "data", "results.csv"), "value\n1\n");
  return packDirectory(root, {
    identifier: "urn:isa:test-exports",
    version: "1.0.0",
    title: "Exports test",
    abstract: "Tests citation export generation.",
    keywords: ["isa", "testing"],
    authors: [{ name: "Ada Lovelace" }, { name: "Alan Turing" }],
    license: "https://spdx.org/licenses/CC-BY-4.0.html",
    access: { classification: "open" },
    profiles: ["observational"]
  }, { createdAt: "2026-06-18T00:00:00Z" });
}

test("BibTeX export carries title, authors and year", () => {
  const { manifest } = readManifest(artifact());
  const bib = toBibTeX(manifest);
  assert.match(bib, /@misc\{Lovelace2026,/);
  assert.match(bib, /title = \{Exports test\}/);
  assert.match(bib, /author = \{Ada Lovelace and Alan Turing\}/);
  assert.match(bib, /year = \{2026\}/);
});

test("CSL-JSON export is a valid array with split author names", () => {
  const { manifest } = readManifest(artifact());
  const csl = JSON.parse(toCSL(manifest));
  assert.equal(Array.isArray(csl), true);
  assert.equal(csl[0].title, "Exports test");
  assert.deepEqual(csl[0].author[0], { family: "Lovelace", given: "Ada" });
  assert.deepEqual(csl[0].issued, { "date-parts": [[2026]] });
});

test("JSON-LD export uses schema.org Dataset", () => {
  const { manifest } = readManifest(artifact());
  const jsonld = JSON.parse(toJsonLd(manifest));
  assert.equal(jsonld["@context"], "https://schema.org");
  assert.equal(jsonld["@type"], "Dataset");
  assert.equal(jsonld.author.length, 2);
  assert.equal(jsonld.dateCreated, "2026-06-18T00:00:00Z");
});

test("RO-Crate export is surfaced from inside the artifact", () => {
  const { content } = exportArtifact(artifact(), "rocrate");
  const crate = JSON.parse(content);
  assert.ok(crate["@graph"], "RO-Crate has a @graph");
});

test("unknown export format throws", () => {
  assert.throws(() => exportArtifact(artifact(), "nope"), /Unknown export format/);
});
