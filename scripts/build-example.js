import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { packDirectory } from "../src/pack.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, "..");

export function buildExample() {
  const source = path.join(project, "examples", "economics");
  const metadata = JSON.parse(fs.readFileSync(path.join(source, "metadata.json"), "utf8"));
  const bytes = packDirectory(source, metadata, { createdAt: "2026-06-18T00:00:00Z" });
  const output = path.join(project, "dist", "economics-example.isa");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, bytes);
  return output;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`Created ${buildExample()}`);
}
