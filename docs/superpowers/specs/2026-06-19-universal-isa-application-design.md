# Universal ISA Format and Application Design

**Status:** Approved product design  
**Date:** 2026-06-19  
**Scope:** Universal ISA format and local ISA application  
**Deferred:** Social network, researcher matching, institutional reviews, and cloud collaboration

## 1. Vision

ISA (Integrated Scientific Artifact) is a universal, open, portable format for a complete scientific research object. The `.isa` file plays the role that PDF plays for documents and ZIP plays for collections: it gives research a recognizable, independently readable unit while preserving the original scientific files inside it.

The ISA application is the reference tool for creating, reading, inspecting, validating, and exporting `.isa` files. It must present a research object as research—not as a ZIP listing or raw JSON document.

ISA is intended for every scientific discipline. Universality is achieved through a small stable core, composable scientific profiles, and format adapters. It is not achieved by placing every discipline-specific concept into one monolithic schema.

## 2. Product Principles

1. **Open and independent.** The specification is public, royalty-free, and implementable without a proprietary service.
2. **Portable and offline-first.** A self-contained artifact can be inspected without an account, network connection, or private API.
3. **Native-file preservation.** Source files are preserved byte-for-byte unless the user explicitly creates a derivative.
4. **Human- and machine-readable.** Every artifact has a useful human preview and structured machine metadata.
5. **Universal core, specialized profiles.** Cross-disciplinary concepts remain in the core; domain concepts live in versioned profiles.
6. **Traceability over file collection.** ISA records how claims, results, methods, software, instruments, samples, and data relate.
7. **Validation is not scientific judgment.** ISA can verify structure, integrity, declared provenance, and reproducibility evidence. It cannot declare a conclusion true.
8. **Safe by default.** Opening an artifact never executes embedded code, macros, notebooks, or active content.
9. **Large and restricted data are first-class.** Resources may be embedded, externally referenced, access-controlled, or represented by a verifiable metadata record.
10. **Forward-compatible identity.** Stable identifiers, versions, authorship, and relationships are designed to support future publishing and networking without making the format dependent on them.

## 3. System Layers

### 3.1 ISA Core

The core describes concepts common to scientific work:

- research object identity and version;
- title, abstract, keywords, and language;
- people, organisations, affiliations, and contributor roles;
- research questions, hypotheses, objectives, claims, and conclusions;
- studies, experiments, observations, simulations, and analyses;
- methods, protocols, workflows, software, and environments;
- participants, samples, specimens, materials, reagents, and instruments;
- datasets, files, media, models, outputs, and supplementary resources;
- provenance events and relationships;
- ethics, consent, personal-data declarations, access, licenses, and retention;
- integrity information and validation evidence.

### 3.2 Scientific Profiles

Profiles extend the core without weakening it. One artifact may declare multiple profiles.

Initial profile families are:

- computational;
- laboratory experimental;
- observational;
- clinical;
- qualitative;
- theoretical and mathematical;
- simulation and modelling;
- field research;
- survey and social science;
- engineering and measurement.

Later domain profiles may cover genomics, microscopy, proteomics, chemistry, medical imaging, neuroscience, climate science, economics, and other communities. Profiles define additional entities, required metadata, recommended resource roles, controlled vocabularies, and validation rules.

### 3.3 Format Adapters

Adapters recognize native scientific formats and extract non-destructive metadata. They do not silently replace the original files.

Adapter families include:

- publications: PDF, DOCX, LaTeX, Markdown, JATS;
- tables and data: CSV, TSV, XLSX, Parquet, HDF5, NetCDF;
- code and notebooks: Python, R, MATLAB, JavaScript, Jupyter;
- microscopy: TIFF, OME-TIFF, OME-Zarr, supported vendor formats;
- genomics: FASTA, FASTQ, SAM, BAM, CRAM, VCF;
- medical and neuroimaging: DICOM, NIfTI, BIDS;
- mass spectrometry and proteomics: mzML, mzIdentML, mzTab, imzML;
- flow cytometry: FCS;
- chemistry and crystallography: MOL, SDF, CIF;
- systems biology: SBML and COMBINE/OMEX;
- geospatial and environmental data: GeoTIFF, NetCDF, HDF5;
- common images, audio, video, archives, and plain text.

An adapter reports its name and version, extracted metadata, warnings, and confidence. Users can correct classifications and extracted fields.

## 4. Scientific Object Model

The primary traceability chain is:

```text
Research object
  -> Study or experiment
    -> Participant, sample, specimen, or material
      -> Method, protocol, instrument, or software workflow
        -> Acquisition or observation
          -> Raw data
            -> Processing or analysis
              -> Derived result
                -> Figure, table, model, or other evidence
                  -> Claim or conclusion
```

The model is a graph rather than a fixed folder hierarchy. Each entity has a stable local identifier and may have an external persistent identifier. Relationships are typed, directional, and independently addressable.

Core relationship types include:

- `partOf`;
- `used`;
- `generatedBy`;
- `derivedFrom`;
- `measuredFrom`;
- `appliedTo`;
- `performedWith`;
- `performedBy`;
- `followedProtocol`;
- `supports`;
- `contradicts`;
- `cites`;
- `versionOf`;
- `replaces`;
- `requires`.

Profiles may add relationship types in their own namespace.

## 5. Container Design

An `.isa` file remains ZIP-compatible. Ordinary ZIP software can recover embedded files, while ISA-aware software understands the research model.

Required top-level entries:

```text
manifest.json
ro-crate-metadata.json
preview.html
```

Recommended logical layout:

```text
research.isa
|-- manifest.json
|-- ro-crate-metadata.json
|-- preview.html
|-- article/
|-- bibliography/
|-- studies/
|-- protocols/
|-- samples/
|-- instruments/
|-- data/
|   |-- raw/
|   `-- processed/
|-- code/
|-- environments/
|-- models/
|-- outputs/
|-- figures/
|-- supplementary/
`-- provenance/
```

The folder layout is a convention, not the semantic model. Meaning comes from the manifest and graph relationships.

Every embedded resource has a media type, role, size, SHA-256 digest, and provenance declaration. External resources have a persistent URI when available, expected media type, access classification, and digest or version identity when obtainable.

## 6. Artifact Identity and Versioning

Every artifact has:

- an ISA specification version;
- a stable research-object identifier;
- an artifact version;
- a creation timestamp;
- creator-tool identity and version;
- a link to the previous version when one exists.

DOIs, ORCID IDs, ROR IDs, accession numbers, registry IDs, and repository URLs are recorded when available but never invented. A future network URL may be included as one location of the research object, never as its only identity.

Artifacts may later support cryptographic signatures. SHA-256 checksums prove integrity, not authorship.

## 7. ISA Application Experience

### 7.1 Home

The home screen provides three primary actions:

1. **Create research object**
2. **Open `.isa`**
3. **Import existing project**

Recent local projects may be shown without uploading their contents.

### 7.2 Project Creation

Users can create a project from:

- a folder;
- selected files;
- an empty project;
- a Git repository;
- a supported repository or persistent identifier in a later connector release.

The application scans files, proposes profiles and resource roles, extracts available metadata, and presents uncertain decisions for confirmation. It must never discard an unrecognized file merely because no adapter exists.

### 7.3 Workspace

The workspace contains:

- **Overview:** identity, abstract, authors, questions, hypotheses, status;
- **Research:** studies, experiments, observations, simulations, and analyses;
- **Materials:** participants, samples, specimens, reagents, instruments;
- **Files:** native files, external resources, roles, metadata, and previews;
- **Evidence Map:** visual claim-to-evidence and provenance graph;
- **Reproduce:** declared environments, entry points, inputs, and expected outputs;
- **Ethics & Access:** consent, personal data, access, embargo, licenses, retention;
- **Validation:** prioritized findings and guided fixes;
- **Publish:** package creation, review variants, export, and versioning.

Raw JSON is available in an advanced inspector but is never the primary interface.

### 7.4 Reading

Opening an artifact presents the title, abstract, authors, research structure, key results, claims, limitations, files, and evidence map. Supported files receive safe previews. Unsupported files remain downloadable and verifiable.

### 7.5 Guided Validation

Findings are grouped as:

- blocking errors;
- reproducibility gaps;
- traceability gaps;
- ethics and access warnings;
- metadata recommendations;
- adapter warnings.

Every finding states what is wrong, why it matters, which entity is affected, and how the user can fix it. Automated fixes require confirmation when they change scientific metadata or resource roles.

### 7.6 Export

The application can:

- save a project draft locally;
- create a `.isa` artifact;
- reopen the created artifact;
- extract native files;
- export the manifest and RO-Crate metadata;
- create a human-readable validation report;
- create a review variant that excludes or references restricted resources;
- preserve a new artifact version without overwriting the previous version by default.

## 8. Conformance and Validation

Conformance levels describe technical evidence, not scientific quality:

- **Basic:** valid identity, core metadata, and required container entries;
- **Complete:** all declared embedded resources are present and intact;
- **Traceable:** required provenance and evidence relationships are resolvable;
- **Reproducible:** execution or procedural requirements, inputs, environments, and expected outputs are declared;
- **Verified:** a separately recorded verification event successfully reproduced declared outputs or procedures under an identified verifier.

Profile validation runs after core validation. An artifact may be valid ISA while reporting incomplete conformance to one of its optional profiles.

## 9. Reproducibility and Execution Boundary

The first full application release records execution metadata but does not automatically run untrusted code. Opening an artifact is always passive.

A later runner is a separate security boundary with:

- explicit user consent;
- sandboxing;
- network and filesystem controls;
- resource limits;
- captured logs;
- output comparison;
- a signed or checksummed verification record.

The format supports this future runner without requiring it for ordinary reading.

## 10. Large, External, and Restricted Resources

ISA supports three resource modes:

1. **Embedded:** bytes are included in the artifact.
2. **External:** a resolvable location, version, and integrity identity are recorded.
3. **Restricted reference:** metadata and access instructions are included while protected bytes remain outside the artifact.

The application warns before embedding very large resources and offers reference mode. Public review variants must not leak restricted filenames, participant identifiers, credentials, access tokens, or sensitive metadata.

## 11. Privacy, Ethics, and Security

The application must:

- reject unsafe archive paths and implausible archive expansion;
- treat HTML, scripts, notebooks, macros, and executable files as untrusted;
- render previews with restrictive content-security rules;
- avoid network access during ordinary offline inspection;
- redact credentials and obvious secrets from generated previews and reports;
- distinguish researcher declarations from legal or ethics certification;
- preserve an audit trail when users change extracted metadata;
- require explicit action before including restricted or personal data in an export.

ISA does not certify GDPR, HIPAA, ethics approval, authorship, or scientific truth.

## 12. Modular Application Architecture

The application is divided into independently testable modules:

- project store;
- import scanner;
- format-adapter registry;
- scientific graph model;
- metadata editor;
- profile registry;
- validation engine;
- preview renderer;
- package builder;
- artifact reader and extractor;
- report exporter.

The shared core owns schemas, identifiers, graph rules, archive safety, checksums, validation, and packaging. User-interface code consumes this core and does not duplicate validation logic.

## 13. Error Handling

- Import failures identify the exact file and continue scanning safe files when possible.
- Unknown formats are preserved as `application/octet-stream` with a user-editable role.
- Adapter failures do not corrupt or remove source files.
- Invalid artifacts open in diagnostic mode when safe enough to inspect.
- Packaging is atomic: a failed build does not replace an existing artifact.
- Conflicting identifiers or relationships are reported before export.
- User edits are retained in a recoverable local draft.

## 14. Testing Strategy

The implementation requires:

- unit tests for schemas, graph rules, adapters, checksums, and identifiers;
- archive-security and malformed-input tests;
- round-trip tests from folder to `.isa` to extracted folder;
- profile conformance fixtures;
- adapter fixtures using small representative scientific files;
- end-to-end tests for create, edit, validate, export, reopen, and repair;
- accessibility and responsive-interface tests;
- cross-platform tests on Windows, macOS, and Linux;
- compatibility tests proving that older valid artifacts remain readable.

## 15. First Full Release Boundary

The first full release delivers:

- a complete create/open/edit/validate/export workflow;
- the universal graph model;
- computational, laboratory experimental, observational, clinical, qualitative, and theoretical profiles;
- adapters for common documents, tabular data, code, notebooks, images, and selected open scientific formats;
- safe previews;
- evidence-map editing;
- embedded, external, and restricted-reference resources;
- local drafts and versioned exports;
- actionable validation reports.

The following are intentionally deferred:

- social networking;
- researcher matching;
- university reviews;
- cloud accounts and collaboration;
- journal submission automation;
- automatic DOI registration;
- automatic execution of embedded code;
- legal or scientific certification.

## 16. Acceptance Criteria

The design is successful when an independent researcher can:

1. install or open the ISA application;
2. import a real multidisciplinary research folder;
3. understand and correct the proposed file classifications;
4. describe experiments, samples, methods, analyses, results, and claims;
5. connect a claim to its evidence and source data;
6. receive understandable validation findings;
7. export one portable `.isa` file;
8. send it to another person;
9. have that person inspect it offline with a separately installed reader;
10. recover every embedded native file without proprietary services;
11. verify that files and relationships are intact;
12. create a new version without destroying the prior artifact.

The future ISA social network may discover and exchange these artifacts, but the artifact remains useful and valid without that network.
