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

## License

Reference implementation: Apache-2.0. Specification and documentation: CC BY 4.0.
