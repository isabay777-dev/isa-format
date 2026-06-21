import { readArchive } from "./archive.js";

const decoder = new TextDecoder();

// Read manifest (and the raw file map) out of an .isa byte stream.
export function readManifest(bytes) {
  const files = readArchive(bytes);
  if (!files["manifest.json"]) throw new Error("Artifact has no manifest.json");
  return { files, manifest: JSON.parse(decoder.decode(files["manifest.json"])) };
}

function createdYear(manifest) {
  const stamp = manifest.provenance?.createdAt || manifest.date || "";
  const year = String(stamp).slice(0, 4);
  return /^\d{4}$/.test(year) ? year : "";
}

// Split a display name into CSL family/given without inventing data.
function splitName(name) {
  const parts = String(name || "").trim().split(/\s+/);
  if (parts.length <= 1) return { family: name || "", given: "" };
  return { family: parts[parts.length - 1], given: parts.slice(0, -1).join(" ") };
}

function isDoi(identifier) {
  return /^10\.\d{4,9}\/\S+$/.test(identifier || "") || /doi\.org\/10\./.test(identifier || "");
}

function bibtexKey(manifest) {
  const last = splitName(manifest.authors?.[0]?.name).family || "isa";
  const year = createdYear(manifest) || "nd";
  return `${last}${year}`.replace(/[^A-Za-z0-9]/g, "") || "isa";
}

// Escape characters that are special in BibTeX field values.
function bibtexEscape(value) {
  return String(value).replace(/([{}])/g, "\\$1").replace(/&/g, "\\&").replace(/%/g, "\\%").replace(/[#_$]/g, "\\$&");
}

export function toBibTeX(manifest) {
  const rows = [];
  const add = (key, value) => { if (value) rows.push(`  ${key} = {${bibtexEscape(value)}}`); };
  add("title", manifest.title);
  add("author", (manifest.authors ?? []).map((a) => a.name).filter(Boolean).join(" and "));
  add("year", createdYear(manifest));
  add("abstract", manifest.abstract);
  add("keywords", (manifest.keywords ?? []).join(", "));
  add("version", manifest.version);
  add("license", manifest.license);
  if (isDoi(manifest.identifier)) add("doi", manifest.identifier.replace(/^https?:\/\/doi\.org\//, ""));
  else add("note", manifest.identifier);
  add("howpublished", "Integrated Scientific Artifact (ISA)");
  return `@misc{${bibtexKey(manifest)},\n${rows.join(",\n")}\n}\n`;
}

export function toCSL(manifest) {
  const item = {
    id: manifest.identifier || bibtexKey(manifest),
    type: "dataset",
    title: manifest.title,
    abstract: manifest.abstract,
    author: (manifest.authors ?? []).map((a) => splitName(a.name)),
    version: manifest.version,
    keyword: (manifest.keywords ?? []).join(", ") || undefined,
    license: manifest.license
  };
  const year = createdYear(manifest);
  if (year) item.issued = { "date-parts": [[Number(year)]] };
  if (isDoi(manifest.identifier)) item.DOI = manifest.identifier.replace(/^https?:\/\/doi\.org\//, "");
  else if (manifest.identifier) item.note = manifest.identifier;
  // Drop undefined keys so the output stays clean.
  for (const key of Object.keys(item)) if (item[key] === undefined) delete item[key];
  return JSON.stringify([item], null, 2) + "\n";
}

export function toJsonLd(manifest) {
  const doc = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: manifest.title,
    description: manifest.abstract,
    version: manifest.version,
    identifier: manifest.identifier,
    license: manifest.license,
    keywords: manifest.keywords ?? [],
    author: (manifest.authors ?? []).map((a) => {
      const person = { "@type": "Person", name: a.name };
      if (a.orcid) person["@id"] = a.orcid.startsWith("http") ? a.orcid : `https://orcid.org/${a.orcid}`;
      if (a.affiliation) person.affiliation = { "@type": "Organization", name: a.affiliation };
      return person;
    })
  };
  const created = manifest.provenance?.createdAt || manifest.date;
  if (created) doc.dateCreated = created;
  for (const key of Object.keys(doc)) {
    if (doc[key] === undefined || (Array.isArray(doc[key]) && doc[key].length === 0)) delete doc[key];
  }
  return JSON.stringify(doc, null, 2) + "\n";
}

// RO-Crate already lives inside the artifact; export = surface it verbatim.
export function toROCrate(files) {
  const entry = files["ro-crate-metadata.json"];
  if (!entry) throw new Error("Artifact has no ro-crate-metadata.json");
  return decoder.decode(entry);
}

export const FORMATS = {
  bibtex: { label: "BibTeX", extension: "bib", generate: ({ manifest }) => toBibTeX(manifest) },
  csl: { label: "CSL-JSON", extension: "json", generate: ({ manifest }) => toCSL(manifest) },
  jsonld: { label: "JSON-LD (schema.org)", extension: "jsonld", generate: ({ manifest }) => toJsonLd(manifest) },
  rocrate: { label: "RO-Crate metadata", extension: "json", generate: ({ files }) => toROCrate(files) }
};

// Generate one export format from raw .isa bytes.
export function exportArtifact(bytes, format) {
  const spec = FORMATS[format];
  if (!spec) throw new Error(`Unknown export format: ${format}`);
  const { files, manifest } = readManifest(bytes);
  return { content: spec.generate({ files, manifest }), extension: spec.extension, label: spec.label };
}
