#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { extractArchive, readArchive } from "./archive.js";
import { packDirectory } from "./pack.js";
import { validateArtifact } from "./validator.js";

const HELP = `ISA 0.1 reference tools

Usage:
  isa pack <folder> --metadata <json> --output <file.isa> [--force]
  isa validate <file.isa> [--json]
  isa inspect <file.isa> [--json]
  isa extract <file.isa> --output <folder> [--force]
`;

function option(args, name) {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}

function requireValue(value, message) {
  if (!value) throw new UsageError(message);
  return value;
}

function ensureWritable(target, force) {
  if (fs.existsSync(target) && !force) throw new UsageError(`Output already exists: ${target}. Use --force to replace it.`);
}

class UsageError extends Error {}

function printHumanReport(report) {
  console.log(`ISA validation: ${report.valid ? "VALID" : "INVALID"}`);
  console.log(`Conformance level: ${report.level}`);
  for (const item of report.diagnostics) console.log(`${item.severity.toUpperCase()} ${item.code}: ${item.message}`);
}

function commandPack(args) {
  const folder = requireValue(args[0], "pack requires a research folder");
  const metadataPath = requireValue(option(args, "--metadata"), "pack requires --metadata <json>");
  const output = requireValue(option(args, "--output"), "pack requires --output <file.isa>");
  ensureWritable(output, args.includes("--force"));
  const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
  const bytes = packDirectory(folder, metadata);
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(output, bytes);
  console.log(`Created ${output} (${bytes.length} bytes)`);
}

function commandValidate(args) {
  const artifact = requireValue(args[0], "validate requires a .isa file");
  const report = validateArtifact(new Uint8Array(fs.readFileSync(artifact)));
  if (args.includes("--json")) console.log(JSON.stringify(report, null, 2));
  else printHumanReport(report);
  if (!report.valid) process.exitCode = 1;
}

function commandInspect(args) {
  const artifact = requireValue(args[0], "inspect requires a .isa file");
  const files = readArchive(new Uint8Array(fs.readFileSync(artifact)));
  if (!files["manifest.json"]) throw new Error("Artifact has no manifest.json");
  const manifest = JSON.parse(new TextDecoder().decode(files["manifest.json"]));
  if (args.includes("--json")) console.log(JSON.stringify(manifest, null, 2));
  else {
    console.log(`${manifest.title} (${manifest.version})`);
    console.log(`Identifier: ${manifest.identifier}`);
    console.log(`Authors: ${manifest.authors.map((author) => author.name).join(", ")}`);
    console.log(`Resources: ${manifest.resources.length}`);
  }
}

function commandExtract(args) {
  const artifact = requireValue(args[0], "extract requires a .isa file");
  const output = requireValue(option(args, "--output"), "extract requires --output <folder>");
  ensureWritable(output, args.includes("--force"));
  if (fs.existsSync(output) && args.includes("--force")) fs.rmSync(output, { recursive: true, force: true });
  const files = extractArchive(new Uint8Array(fs.readFileSync(artifact)), output);
  console.log(`Extracted ${files.length} files to ${output}`);
}

function main(argv) {
  if (argv.length === 0 || argv.includes("--help") || argv.includes("-h")) {
    console.log(HELP);
    return;
  }
  const [command, ...args] = argv;
  if (command === "pack") return commandPack(args);
  if (command === "validate") return commandValidate(args);
  if (command === "inspect") return commandInspect(args);
  if (command === "extract") return commandExtract(args);
  throw new UsageError(`Unknown command: ${command}`);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  if (error instanceof UsageError) {
    console.error(HELP);
    process.exitCode = 2;
  } else {
    process.exitCode = 1;
  }
}
