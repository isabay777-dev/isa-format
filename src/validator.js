import { readArchive } from "./archive.js";
import { verifySha256 } from "./checksums.js";
import { validateManifest } from "./schema.js";

const decoder = new TextDecoder();
const REQUIRED_FILES = ["manifest.json", "ro-crate-metadata.json", "preview.html"];

function diagnostic(code, message, path, severity = "error") {
  return { code, severity, message, ...(path ? { path } : {}) };
}

function parseJson(files, name, diagnostics) {
  if (!files[name]) return null;
  try {
    return JSON.parse(decoder.decode(files[name]));
  } catch (error) {
    diagnostics.push(diagnostic("ISA002_INVALID_JSON", `${name} is not valid JSON: ${error.message}`, name));
    return null;
  }
}

export function validateArtifact(bytes) {
  const diagnostics = [];
  let files;
  try {
    files = readArchive(bytes);
  } catch (error) {
    return {
      valid: false,
      level: "Invalid",
      metrics: {},
      diagnostics: [diagnostic("ISA000_INVALID_ARCHIVE", error.message)]
    };
  }

  for (const name of REQUIRED_FILES) {
    if (!files[name]) diagnostics.push(diagnostic("ISA001_MISSING_REQUIRED_FILE", `Required file is missing: ${name}`, name));
  }

  const manifest = parseJson(files, "manifest.json", diagnostics);
  parseJson(files, "ro-crate-metadata.json", diagnostics);
  if (manifest) {
    const schema = validateManifest(manifest);
    for (const error of schema.errors) {
      diagnostics.push(diagnostic("ISA003_MANIFEST_SCHEMA", `${error.instancePath || "/"} ${error.message}`, "manifest.json"));
    }

    for (const resource of manifest.resources ?? []) {
      if (resource.embedded) {
        if (!files[resource.location]) {
          diagnostics.push(diagnostic("ISA100_RESOURCE_MISSING", `Embedded resource is missing: ${resource.location}`, resource.location));
        } else if (!verifySha256(files[resource.location], resource.sha256)) {
          diagnostics.push(diagnostic("ISA101_CHECKSUM_MISMATCH", `Checksum does not match: ${resource.location}`, resource.location));
        }
      } else if (!/^https?:\/\//.test(resource.location)) {
        diagnostics.push(diagnostic("ISA201_EXTERNAL_URI_INVALID", `External resource must use an HTTP(S) URI: ${resource.location}`, resource.location));
      }
    }

    if (["restricted", "confidential", "embargoed"].includes(manifest.access?.classification) && !manifest.access.policy && !manifest.access.contact) {
      diagnostics.push(diagnostic("ISA301_PRIVACY_DECLARATION_INCOMPLETE", "Non-open artifacts require an access policy or contact", "manifest.json"));
    }
  }

  const errors = diagnostics.filter((item) => item.severity === "error");
  const schemaValid = manifest ? validateManifest(manifest).valid : false;
  const complete = schemaValid && REQUIRED_FILES.every((name) => files[name]) && (manifest.resources ?? []).every((resource) => !resource.embedded || files[resource.location]);
  const integrity = complete && !(diagnostics.some((item) => item.code === "ISA101_CHECKSUM_MISMATCH"));
  const traceable = integrity && (manifest.relationships?.length > 0 || (manifest.resources?.length > 0 && manifest.resources.every((resource) => resource.provenance)));
  const reproducible = traceable && Boolean(manifest.execution?.entrypoint && manifest.execution?.environment && manifest.execution?.inputs && manifest.execution?.expectedOutputs);
  const privacyDeclared = Boolean(manifest?.governance?.personalData && manifest?.governance?.ethicsReview);

  let level = "Invalid";
  if (schemaValid) level = "Basic";
  if (complete && integrity) level = "Complete";
  if (traceable) level = "Traceable";
  if (reproducible) level = "Reproducible";

  return {
    valid: errors.length === 0,
    level,
    metrics: {
      completeness: complete,
      integrity,
      traceability: traceable,
      reproducibilityReadiness: reproducible,
      interoperability: Boolean(files["ro-crate-metadata.json"]),
      portability: !diagnostics.some((item) => item.code.startsWith("ISA2")),
      accessibility: Boolean(files["preview.html"]),
      privacyDeclarationCompleteness: privacyDeclared,
      citationReadiness: Boolean(manifest?.identifier && manifest?.version)
    },
    diagnostics
  };
}
