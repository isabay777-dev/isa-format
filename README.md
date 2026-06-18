# ISA Format

**Integrated Scientific Artifact (ISA)** is a proposed open format for packaging a scientific manuscript, data, code, metadata, provenance, and human-readable previews as one verifiable research object.

> Status: experimental ISA 0.1 reference implementation. ISA is not yet an international standard.

## Why ISA

LaTeX, Jupyter, Docker, Git, repositories, and DOI services solve different parts of research. ISA does not replace them. It defines one portable exchange contract connecting their outputs for review, publication, preservation, and reproducibility checks.

## Principles

- Open specification and royalty-free implementation
- ZIP-compatible container
- Strict RO-Crate profile
- Human-readable `preview.html`
- Machine-readable `manifest.json` and `ro-crate-metadata.json`
- Integrity checks for embedded resources
- Explicit access, ethics, and personal-data declarations
- No automatic execution of embedded code

## Current Scope

The first prototype will package, inspect, validate, and extract `.isa` files and display them locally in a browser. It does not determine whether scientific conclusions are true, provide legal compliance certification, or automatically execute research code.

## Quick Start

Requirements: Node.js 20 or newer.

```bash
npm install
npm test
npm run example
node src/cli.js validate dist/economics-example.isa
```

Create an artifact from a research folder and a metadata document:

```bash
node src/cli.js pack ./research \
  --metadata ./research-metadata.json \
  --output ./research.isa
```

Inspect or extract it:

```bash
node src/cli.js inspect ./research.isa
node src/cli.js extract ./research.isa --output ./research-extracted
```

Build the local reader and serve it from the repository root:

```bash
npm run build:viewer
python3 -m http.server 8080
```

Open `http://localhost:8080/viewer/`. Selected artifacts remain in the browser and are not uploaded.

## Compatibility

ISA preserves native LaTeX, Jupyter, DOCX, PDF, CSV, images, source code, container declarations, and domain files. Its metadata layer is designed as a strict RO-Crate profile and can carry JATS XML. Git remains the development history, repositories such as Zenodo remain publication and DOI services, and execution environments remain separate tools.

## Governance

ISA is developed through public proposals, versioned schemas, conformance tests, and backwards-compatibility review. See [GOVERNANCE.md](GOVERNANCE.md) and [the adoption roadmap](docs/adoption-roadmap.md).

## License

Reference implementation: Apache-2.0. Specification and documentation: CC BY 4.0.
