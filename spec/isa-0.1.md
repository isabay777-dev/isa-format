# Integrated Scientific Artifact 0.1

Status: Experimental Draft 0.1  
License: CC BY 4.0

The key words MUST, MUST NOT, REQUIRED, SHOULD, SHOULD NOT, and MAY are to be interpreted as described in RFC 2119.

## 1. Purpose

ISA defines a portable and verifiable package for a scientific research object. It connects manuscripts, data, code, environments, outputs, identifiers, governance declarations, and provenance without replacing their native formats.

## 2. Container

An ISA artifact MUST be a valid ZIP archive and SHOULD use the `.isa` filename extension. Entry names MUST be UTF-8 safe relative paths, MUST use `/` separators, and MUST NOT contain absolute paths, NUL bytes, empty path segments, `.` segments, or `..` segments.

An artifact MUST contain:

- `manifest.json` conforming to the ISA 0.1 manifest schema;
- `ro-crate-metadata.json` conforming to RO-Crate 1.2;
- `preview.html` providing a human-readable summary.

An artifact MAY contain native research files in any documented media type. An implementation MUST preserve files byte-for-byte unless a user explicitly requests conversion.

## 3. Identity and Citation

The manifest MUST declare a stable identifier and artifact version. A DOI is RECOMMENDED after publication but MUST NOT be invented before registration. Authors SHOULD use ORCID identifiers and organisations SHOULD use ROR identifiers when available.

## 4. Resources and Integrity

Every embedded research resource MUST appear in the resource inventory and MUST declare its SHA-256 digest. External resources MUST declare a resolvable URI; implementations MUST NOT require network access for ordinary offline inspection.

Checksums establish integrity, not authorship. Future profiles MAY add cryptographic signatures.

## 5. Access, Ethics, and Privacy

Every artifact MUST declare one access classification: open, restricted, confidential, or embargoed. Restricted, confidential, and embargoed artifacts MUST declare an access policy or contact. Artifacts SHOULD declare whether personal data are present and the status of ethics review.

ISA governance fields are machine-actionable declarations. They MUST NOT be represented as automatic proof of GDPR, ethics, institutional, or legal compliance.

## 6. Provenance

The artifact MUST identify when and by which tool it was created. Resources SHOULD state their provenance. Relationships MAY connect claims, evidence, data, software, workflows, environments, and outputs.

## 7. Execution

Execution metadata is declarative. It MAY define an entry point, inputs, expected outputs, and environment. Readers and validators MUST NOT automatically execute embedded code. Execution requires a separate sandboxed runner and explicit user consent.

## 8. Profiles

The ISA core is discipline-neutral. An artifact MUST declare at least one profile and MAY declare several. Profiles MAY add requirements but MUST NOT weaken core requirements.

Initial profile identifiers are computational, experimental, observational, clinical, theoretical, and qualitative.

## 9. Validation

A validator MUST report stable diagnostic codes and MUST distinguish structural validity from scientific correctness. Conformance levels are Basic, Complete, Traceable, Reproducible, and Verified. A level describes available technical evidence and MUST NOT be presented as a quality score for scientific conclusions.

## 10. Compatibility

ISA 0.1 is designed as a strict RO-Crate profile. Implementations SHOULD reuse JATS for journal article structure, schema.org and JSON-LD for linked metadata, SPDX license identifiers, ORCID for people, ROR for organisations, and DOI-compatible identifiers for published artifacts.
