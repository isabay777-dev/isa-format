const PROFILE_BASE = "https://isa-format.org/profile";

export function createManifest(metadata, resources, options = {}) {
  return {
    isaVersion: "0.1",
    identifier: metadata.identifier,
    version: metadata.version,
    title: metadata.title,
    abstract: metadata.abstract,
    ...(metadata.keywords ? { keywords: metadata.keywords } : {}),
    authors: metadata.authors,
    license: metadata.license,
    access: metadata.access,
    profiles: metadata.profiles,
    ...(metadata.funding ? { funding: metadata.funding } : {}),
    ...(metadata.governance ? { governance: metadata.governance } : {}),
    resources,
    ...(metadata.relationships ? { relationships: metadata.relationships } : {}),
    ...(metadata.execution ? { execution: metadata.execution } : {}),
    provenance: {
      createdAt: options.createdAt ?? new Date().toISOString(),
      createdBy: options.createdBy ?? "isa-reference/0.1.0",
      ...(metadata.provenance ?? {})
    }
  };
}

export function createRoCrate(manifest) {
  const root = {
    "@id": "./",
    "@type": ["Dataset", "CreativeWork"],
    identifier: manifest.identifier,
    name: manifest.title,
    description: manifest.abstract,
    version: manifest.version,
    license: { "@id": manifest.license },
    author: manifest.authors.map((author, index) => ({ "@id": author.orcid ?? `#author-${index + 1}` })),
    conformsTo: manifest.profiles.map((profile) => ({ "@id": `${PROFILE_BASE}/${profile}/0.1` })),
    hasPart: manifest.resources.map((resource) => ({ "@id": resource.location }))
  };

  const authors = manifest.authors.map((author, index) => ({
    "@id": author.orcid ?? `#author-${index + 1}`,
    "@type": "Person",
    name: author.name,
    ...(author.affiliation ? { affiliation: author.affiliation } : {})
  }));

  const resources = manifest.resources.map((resource) => ({
    "@id": resource.location,
    "@type": resource.role === "data" ? "Dataset" : "MediaObject",
    encodingFormat: resource.mediaType,
    sha256: resource.sha256,
    ...(resource.description ? { description: resource.description } : {})
  }));

  return {
    "@context": "https://w3id.org/ro/crate/1.2/context",
    "@graph": [
      {
        "@id": "ro-crate-metadata.json",
        "@type": "CreativeWork",
        about: { "@id": "./" },
        conformsTo: { "@id": "https://w3id.org/ro/crate/1.2" }
      },
      root,
      ...authors,
      ...resources
    ]
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function createPreview(manifest) {
  const authors = manifest.authors.map((author) => escapeHtml(author.name)).join(", ");
  const resources = manifest.resources.map((resource) => `
        <tr><td>${escapeHtml(resource.role)}</td><td>${escapeHtml(resource.location)}</td><td>${escapeHtml(resource.mediaType)}</td></tr>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
  <title>${escapeHtml(manifest.title)} - ISA</title>
  <style>body{font-family:system-ui,sans-serif;max-width:960px;margin:40px auto;padding:0 20px;color:#17202a}header{border-bottom:3px solid #167c66;padding-bottom:20px}dt{font-weight:700}dd{margin:0 0 12px}table{width:100%;border-collapse:collapse}th,td{text-align:left;border-bottom:1px solid #dce3e6;padding:10px 6px}.badge{display:inline-block;padding:4px 8px;border:1px solid #167c66;color:#0c5b4b}</style>
</head>
<body>
  <header><p>Integrated Scientific Artifact 0.1</p><h1>${escapeHtml(manifest.title)}</h1><p>${escapeHtml(manifest.abstract)}</p></header>
  <main>
    <h2>Research object</h2>
    <dl><dt>Authors</dt><dd>${authors}</dd><dt>Identifier</dt><dd>${escapeHtml(manifest.identifier)}</dd><dt>Version</dt><dd>${escapeHtml(manifest.version)}</dd><dt>Access</dt><dd><span class="badge">${escapeHtml(manifest.access.classification)}</span></dd><dt>Profiles</dt><dd>${manifest.profiles.map(escapeHtml).join(", ")}</dd></dl>
    <h2>Resources</h2>
    <table><thead><tr><th>Role</th><th>Location</th><th>Media type</th></tr></thead><tbody>${resources}</tbody></table>
  </main>
</body>
</html>`;
}
