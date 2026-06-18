# ISA 0.1 Design

## Purpose

ISA (Integrated Scientific Artifact) is an open, portable, machine-readable research object format. It packages a scientific manuscript, metadata, evidence, data, code, execution instructions, provenance, and human-readable previews into one verifiable artifact.

ISA does not replace LaTeX, Jupyter, Docker, Git, Zenodo, JATS, or RO-Crate. It defines a strict exchange and validation contract that connects their outputs.

## Design Principles

- Open specification and royalty-free implementation.
- Based on existing standards, primarily RO-Crate and JATS.
- Readable by people and machines.
- Extractable with ordinary ZIP tooling.
- No automatic execution of embedded code.
- Universal core with optional discipline profiles.
- Large or restricted resources may be referenced rather than embedded.
- Validation measures technical completeness, not scientific truth.

## Container

An `.isa` file is a ZIP-compatible container with this logical structure:

```text
research.isa
|-- manifest.json
|-- ro-crate-metadata.json
|-- preview.html
|-- article/
|   |-- article.xml
|   `-- preview.pdf
|-- references/
|-- figures/
|-- data/
|-- code/
|-- models/
|-- supplementary/
`-- provenance/
    |-- authors.json
    |-- history.json
    `-- checksums.json
```

## Required Core

Every ISA artifact must declare:

- ISA specification version;
- stable artifact identifier and version;
- title, abstract, authors, affiliations, and identifiers;
- structured manuscript or research description;
- bibliography and licenses;
- inventory of embedded and externally referenced resources;
- integrity checksums;
- access and confidentiality classification;
- provenance for the artifact and its components;
- a human-readable HTML preview.

## Scientific Model

The core model supports research questions, hypotheses, methods, inputs, outputs, claims, evidence, limitations, and conclusions. Relationships can connect a claim to a result, result to an analysis, analysis to code and environment, and output to source data.

ISA does not assign a scientific quality score. It reports whether required evidence and relationships are present and machine-resolvable.

## Discipline Profiles

- `ISA-Computational`: software, workflows, models, environments, and execution.
- `ISA-Experimental`: samples, instruments, materials, protocols, and assays.
- `ISA-Observational`: populations, sampling, variables, surveys, and statistics.
- `ISA-Clinical`: ethics, consent, controlled access, and sensitive data.
- `ISA-Theoretical`: definitions, propositions, proofs, and formal dependencies.
- `ISA-Qualitative`: interviews, coding schemes, consent, and analytic themes.

An artifact may conform to multiple profiles.

## Validation Metrics

The reference validator reports:

- completeness;
- integrity;
- traceability;
- reproducibility readiness;
- interoperability;
- portability;
- accessibility;
- privacy declaration completeness;
- citation readiness.

Conformance levels are `Basic`, `Complete`, `Traceable`, `Reproducible`, and `Verified`. Higher levels add requirements; they do not indicate that conclusions are correct.

## Execution

Execution is declarative. An artifact may identify entry points, inputs, expected outputs, dependencies, and container images. A separate sandboxed runner may execute these instructions only after explicit user approval. Viewers must never execute embedded code automatically.

## Compatibility

ISA 0.1 is defined as a strict RO-Crate profile. It reuses JSON-LD metadata and may embed JATS XML, DOCX, LaTeX, notebooks, tabular data, software containers, and domain formats. Importers and exporters preserve source files whenever conversion would be lossy.

## Reference Implementation

The minimum viable implementation consists of:

1. a normative specification;
2. JSON Schema and semantic validation rules;
3. a command-line packager;
4. a command-line and web validator;
5. a browser-based read-only viewer;
6. three example artifacts: economics, biology, and computational research;
7. import from a folder and export to a folder, HTML, and RO-Crate.

Execution, editing, journal submission, and additional profiles follow after the core format is stable.

## Adoption Test

ISA 0.1 succeeds when an independent laboratory can create an artifact, validate it with a separately installed validator, inspect it without the authoring tool, recover every embedded file with ZIP software, and resolve every required relationship without private platform APIs.

## Governance

The specification, schemas, examples, validator, and test suite will be developed openly. Versions use semantic versioning. Changes require public proposals, compatibility notes, and conformance tests. The long-term route is community governance through the RO-Crate ecosystem and research-data organisations rather than control by a single application vendor.
