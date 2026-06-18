import fs from "node:fs";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const schemaUrl = new URL("../schemas/isa-manifest.schema.json", import.meta.url);
const schema = JSON.parse(fs.readFileSync(fileURLToPath(schemaUrl), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: false, formats: {
  uri: /^https?:\/\//,
  date: /^\d{4}-\d{2}-\d{2}$/,
  "date-time": /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/
} });
const validate = ajv.compile(schema);

export function validateManifest(manifest) {
  const valid = validate(manifest);
  return { valid: Boolean(valid), errors: validate.errors ? structuredClone(validate.errors) : [] };
}
