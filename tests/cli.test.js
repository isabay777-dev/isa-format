import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const cli = path.resolve("src/cli.js");

function run(args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
}

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "isa-cli-"));
  const research = path.join(root, "research");
  fs.mkdirSync(research);
  fs.writeFileSync(path.join(research, "notes.txt"), "finding\n");
  const metadata = path.join(root, "metadata.json");
  fs.writeFileSync(metadata, JSON.stringify({
    identifier: "urn:isa:cli-test",
    version: "1.0.0",
    title: "CLI test",
    abstract: "Tests the command line.",
    authors: [{ name: "CLI Author" }],
    license: "https://spdx.org/licenses/CC-BY-4.0.html",
    access: { classification: "open" },
    profiles: ["observational"]
  }));
  return { root, research, metadata, artifact: path.join(root, "test.isa") };
}

test("prints help", () => {
  const result = run(["--help"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /isa pack/);
  assert.match(result.stdout, /isa validate/);
});

test("packs, validates, inspects, and extracts an artifact", () => {
  const item = fixture();
  let result = run(["pack", item.research, "--metadata", item.metadata, "--output", item.artifact]);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(fs.existsSync(item.artifact));

  result = run(["validate", item.artifact, "--json"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).valid, true);

  result = run(["inspect", item.artifact, "--json"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).title, "CLI test");

  const output = path.join(item.root, "extracted");
  result = run(["extract", item.artifact, "--output", output]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readFileSync(path.join(output, "notes.txt"), "utf8"), "finding\n");
});

test("returns usage status for unknown commands", () => {
  const result = run(["unknown"]);
  assert.equal(result.status, 2);
});
