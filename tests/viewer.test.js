import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("viewer exposes local artifact controls and validation surfaces", () => {
  const html = fs.readFileSync("viewer/index.html", "utf8");
  for (const pattern of [/accept="\.isa/, /Processed locally/, /id="resource-list"/, /id="diagnostics"/, /id="manifest"/]) {
    assert.match(html, pattern);
  }
});

test("viewer CSS includes responsive layout constraints", () => {
  const css = fs.readFileSync("viewer/styles.css", "utf8");
  assert.match(css, /@media \(max-width: 720px\)/);
  assert.match(css, /\[hidden\] \{ display: none !important; \}/);
  assert.match(css, /overflow-wrap: anywhere/);
  assert.match(css, /table-layout: fixed/);
});

test("viewer checks archive expansion before unzipping", () => {
  const app = fs.readFileSync("viewer/app.js", "utf8");
  assert.match(app, /inspectArchive\(bytes\);\s*const files = unzipSync\(bytes\);/);
});
