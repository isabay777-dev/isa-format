# ISA Collaboration Guide

## Project

ISA (Integrated Scientific Artifact) 0.1 is an experimental open format for packaging a scientific manuscript, data, code, metadata, provenance, and human-readable previews as one verifiable research object.

ISA is a ZIP-compatible strict RO-Crate profile. It does not replace LaTeX, Jupyter, Docker, Git, Zenodo, JATS, or RO-Crate, and it must not be described as an accepted international standard.

## Working Agreement

- Read `spec/isa-0.1.md` and the design document before proposing format changes.
- Preserve native research files byte-for-byte unless conversion is explicitly requested.
- Never auto-execute code embedded in an ISA artifact.
- Treat all archive paths, HTML, SVG, links, and metadata as untrusted input.
- Do not claim that ISA validates scientific truth, ethics approval, or GDPR compliance.
- Prefer existing standards and mappings over new ISA-specific vocabulary.
- Keep the core discipline-neutral; place domain requirements in profiles.
- Every normative change requires tests, examples, and compatibility analysis.
- Do not invent DOI, ORCID, ROR, repository, domain, grant, or institutional values.

## Repository Map

- `spec/isa-0.1.md`: normative draft.
- `schemas/isa-manifest.schema.json`: machine-readable manifest contract.
- `profiles/`: initial discipline profiles.
- `src/pack.js`: folder-to-ISA packaging.
- `src/validator.js`: conformance and integrity reporting.
- `src/archive.js`: deterministic ZIP and safe extraction.
- `src/cli.js`: command-line interface.
- `viewer/`: private local browser reader.
- `examples/economics/`: reproducible synthetic example.
- `docs/adoption-roadmap.md`: community and standards path.

## Verification

Run before and after changes:

```bash
npm install
npm run check
```

Expected baseline:

- 21 tests pass.
- `dist/economics-example.isa` is generated.
- Validator reports `VALID` and `Reproducible`.

## Codex and Claude Code Roles

- Claude Code may perform independent review, threat analysis, standards comparison, and isolated implementation tasks.
- Codex owns integration, cross-file consistency, UI verification, and final regression testing in this workflow.
- Use separate branches or worktrees for concurrent edits.
- Never edit the same files concurrently.
- Report findings with exact file and line references before making broad changes.
