import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { packDirectory } from "../src/pack.js";
import { readArchive } from "../src/archive.js";
import { sha256 } from "../src/checksums.js";

test("packages a research folder with generated metadata and checksums", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "isa-pack-"));
  fs.mkdirSync(path.join(root, "article"));
  fs.mkdirSync(path.join(root, "data"));
  fs.writeFileSync(path.join(root, "article", "manuscript.md"), "# Finding\n");
  fs.writeFileSync(path.join(root, "data", "results.csv"), "year,value\n2026,1\n");

  const metadata = {
    identifier: "urn:isa:test-pack",
    version: "1.0.0",
    title: "Pack test",
    abstract: "Tests the ISA packager.",
    authors: [{ name: "Test Author" }],
    license: "https://spdx.org/licenses/CC-BY-4.0.html",
    access: { classification: "open" },
    profiles: ["observational"]
  };

  const bytes = packDirectory(root, metadata, { createdAt: "2026-06-18T00:00:00Z" });
  const files = readArchive(bytes);
  for (const required of ["manifest.json", "ro-crate-metadata.json", "preview.html", "article/manuscript.md", "data/results.csv"]) {
    assert.ok(files[required], required);
  }

  const manifest = JSON.parse(new TextDecoder().decode(files["manifest.json"]));
  const data = manifest.resources.find((resource) => resource.location === "data/results.csv");
  assert.equal(data.sha256, sha256(files["data/results.csv"]));
  assert.equal(data.role, "data");
  assert.equal(manifest.title, "Pack test");

  const crate = JSON.parse(new TextDecoder().decode(files["ro-crate-metadata.json"]));
  assert.ok(crate["@graph"].some((entry) => entry["@id"] === "./"));
});

test("escapes research metadata in the HTML preview", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "isa-preview-"));
  fs.writeFileSync(path.join(root, "notes.txt"), "safe");
  const bytes = packDirectory(root, {
    identifier: "urn:isa:test-preview",
    version: "1.0.0",
    title: "<script>alert(1)</script>",
    abstract: "Preview escaping.",
    authors: [{ name: "Test Author" }],
    license: "https://spdx.org/licenses/CC-BY-4.0.html",
    access: { classification: "open" },
    profiles: ["observational"]
  }, { createdAt: "2026-06-18T00:00:00Z" });
  const html = new TextDecoder().decode(readArchive(bytes)["preview.html"]);
  assert.doesNotMatch(html, /<script>alert/);
  assert.match(html, /&lt;script&gt;/);
});
