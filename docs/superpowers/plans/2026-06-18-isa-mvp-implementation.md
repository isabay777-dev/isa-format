# ISA 0.1 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an open-source reference implementation that packages a research folder as `.isa`, validates it, extracts it, and displays it in a browser.

**Architecture:** ISA is a ZIP-compatible strict RO-Crate profile. A small JavaScript core owns manifest validation, checksums, archive operations, and conformance reports; the CLI and browser viewer consume that core without embedding automatic code execution.

**Tech Stack:** Node.js 24, ECMAScript modules, `node:test`, Ajv JSON Schema validation, fflate ZIP support, browser HTML/CSS/JavaScript, GitHub Actions.

---

## File Map

- `package.json`: package metadata, scripts, CLI binary, and runtime dependencies.
- `LICENSE`: Apache-2.0 license for implementation and specification.
- `README.md`: public explanation, quick start, scope, governance, and adoption path.
- `CONTRIBUTING.md`: contribution and compatibility rules.
- `SECURITY.md`: reporting policy and no-auto-execution guarantee.
- `spec/isa-0.1.md`: normative ISA 0.1 requirements using RFC 2119 terms.
- `schemas/isa-manifest.schema.json`: machine-readable core manifest contract.
- `profiles/*.json`: discipline profile declarations.
- `src/constants.js`: format identifiers, filenames, and conformance levels.
- `src/schema.js`: schema loading and Ajv compilation.
- `src/checksums.js`: SHA-256 generation and verification.
- `src/manifest.js`: manifest creation and semantic validation.
- `src/archive.js`: deterministic ZIP creation, reading, listing, and extraction.
- `src/validator.js`: combined structural, integrity, privacy, and portability report.
- `src/pack.js`: folder-to-ISA orchestration.
- `src/cli.js`: `pack`, `validate`, `inspect`, and `extract` commands.
- `viewer/index.html`: accessible viewer shell.
- `viewer/app.js`: local-file loading and report rendering.
- `viewer/styles.css`: responsive scientific-document interface.
- `scripts/build-example.js`: reproducible sample artifact generator.
- `examples/economics/*`: small mixed-method research fixture.
- `tests/*.test.js`: unit and integration tests.
- `.github/workflows/ci.yml`: cross-platform tests and example validation.

### Task 1: Repository Foundation

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `LICENSE`
- Create: `README.md`

- [ ] **Step 1: Create package metadata**

```json
{
  "name": "@isa-format/reference",
  "version": "0.1.0",
  "description": "Open reference implementation of Integrated Scientific Artifact",
  "type": "module",
  "bin": { "isa": "./src/cli.js" },
  "scripts": {
    "test": "node --test",
    "example": "node scripts/build-example.js",
    "check": "npm test && npm run example && node src/cli.js validate dist/economics-example.isa"
  },
  "dependencies": {
    "ajv": "^8.17.1",
    "fflate": "^0.8.2"
  },
  "engines": { "node": ">=20" },
  "license": "Apache-2.0"
}
```

- [ ] **Step 2: Add ignore rules and Apache-2.0 license**

Ignore `node_modules/`, `dist/`, `.DS_Store`, and coverage output. Use the unmodified Apache License 2.0 text so commercial and academic implementations remain royalty-free while preserving attribution and patent terms.

- [ ] **Step 3: Add a README with explicit boundaries**

Document that ISA is a proposed open RO-Crate profile, not an accepted international standard; it packages existing formats, never auto-executes code, and does not certify scientific truth or GDPR compliance.

- [ ] **Step 4: Install dependencies and run the empty test suite**

Run: `npm install && npm test`

Expected: dependencies install and Node reports zero failing tests.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json .gitignore LICENSE README.md
git commit -m "chore: initialize ISA reference implementation"
```

### Task 2: Normative Specification and Schemas

**Files:**
- Create: `spec/isa-0.1.md`
- Create: `schemas/isa-manifest.schema.json`
- Create: `profiles/computational.json`
- Create: `profiles/experimental.json`
- Create: `profiles/observational.json`
- Test: `tests/schema.test.js`

- [ ] **Step 1: Write a failing schema test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { validateManifest } from "../src/schema.js";

test("accepts the minimum ISA manifest", () => {
  const result = validateManifest({
    isaVersion: "0.1",
    identifier: "https://doi.org/10.0000/example",
    version: "1.0.0",
    title: "Example research",
    abstract: "A compact example.",
    authors: [{ name: "Example Researcher", orcid: "https://orcid.org/0000-0000-0000-0000" }],
    license: "https://spdx.org/licenses/CC-BY-4.0.html",
    access: { classification: "open" },
    profiles: ["observational"],
    resources: [],
    provenance: { createdAt: "2026-06-18T00:00:00Z", createdBy: "isa-reference/0.1.0" }
  });
  assert.equal(result.valid, true);
});

test("rejects a manifest without access classification", () => {
  const result = validateManifest({ isaVersion: "0.1" });
  assert.equal(result.valid, false);
  assert.match(JSON.stringify(result.errors), /access|title|authors/);
});
```

- [ ] **Step 2: Run the test and verify failure**

Run: `node --test tests/schema.test.js`

Expected: FAIL because `src/schema.js` does not exist.

- [ ] **Step 3: Define the core schema**

Require version, identifier, artifact version, title, abstract, author identity, SPDX-compatible license URI, access classification (`open`, `restricted`, `confidential`, or `embargoed`), profiles, resource inventory, and provenance. Resource entries require path or URI, media type, role, SHA-256 when embedded, and optional relationships.

- [ ] **Step 4: Implement `validateManifest`**

```js
import Ajv from "ajv";
import schema from "../schemas/isa-manifest.schema.json" with { type: "json" };

const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);

export function validateManifest(manifest) {
  const valid = validate(manifest);
  return { valid: Boolean(valid), errors: validate.errors ?? [] };
}
```

- [ ] **Step 5: Write normative requirements and profile declarations**

Use MUST/SHOULD/MAY language. Define core filenames, ZIP compatibility, UTF-8 paths, safe relative paths, HTML preview, RO-Crate metadata, checksums, external resources, access declarations, and no automatic execution. Profiles add requirements without weakening the core.

- [ ] **Step 6: Run tests and commit**

Run: `node --test tests/schema.test.js`

Expected: 2 passing tests.

```bash
git add spec schemas profiles src/schema.js tests/schema.test.js
git commit -m "feat: define ISA manifest and profile schemas"
```

### Task 3: Integrity and Safe Paths

**Files:**
- Create: `src/checksums.js`
- Create: `src/paths.js`
- Test: `tests/integrity.test.js`

- [ ] **Step 1: Write failing tests for hashing and unsafe paths**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { sha256 } from "../src/checksums.js";
import { assertSafeRelativePath } from "../src/paths.js";

test("computes stable SHA-256", () => {
  assert.equal(sha256(new TextEncoder().encode("isa")), "4102b7c87b16b30cee51e3cd881034b5b2ccd6ef7af31fafbfe8091764146f72");
});

test("rejects archive traversal", () => {
  assert.throws(() => assertSafeRelativePath("../secret"), /unsafe/i);
  assert.throws(() => assertSafeRelativePath("/absolute"), /unsafe/i);
});
```

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/integrity.test.js`

Expected: FAIL because integrity modules do not exist.

- [ ] **Step 3: Implement hashing and path checks**

Use `node:crypto` for SHA-256. Reject absolute paths, backslashes, empty segments, `.` and `..` segments, NUL bytes, and paths outside the destination root.

- [ ] **Step 4: Run tests and commit**

Run: `node --test tests/integrity.test.js`

Expected: 2 passing tests.

```bash
git add src/checksums.js src/paths.js tests/integrity.test.js
git commit -m "feat: add artifact integrity primitives"
```

### Task 4: Archive Creation and Extraction

**Files:**
- Create: `src/archive.js`
- Test: `tests/archive.test.js`

- [ ] **Step 1: Write a failing round-trip test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { createArchive, readArchive } from "../src/archive.js";

test("round-trips an ISA archive", () => {
  const bytes = createArchive({ "manifest.json": new TextEncoder().encode("{}") });
  const files = readArchive(bytes);
  assert.equal(new TextDecoder().decode(files["manifest.json"]), "{}");
});
```

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/archive.test.js`

Expected: FAIL because archive functions do not exist.

- [ ] **Step 3: Implement deterministic ZIP operations**

Use fflate `zipSync` and `unzipSync`; sort input paths and set a stable timestamp so identical inputs produce identical archives. Validate every path before archive creation and extraction.

- [ ] **Step 4: Run tests and commit**

Run: `node --test tests/archive.test.js`

Expected: round-trip test passes.

```bash
git add src/archive.js tests/archive.test.js
git commit -m "feat: add deterministic ISA archive support"
```

### Task 5: Packager

**Files:**
- Create: `src/manifest.js`
- Create: `src/pack.js`
- Test: `tests/pack.test.js`

- [ ] **Step 1: Write a failing packager integration test**

Create a temporary research folder with `article/manuscript.md` and `data/results.csv`. Assert that packing creates `manifest.json`, `ro-crate-metadata.json`, `preview.html`, both resources, and matching SHA-256 values.

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/pack.test.js`

Expected: FAIL because `packDirectory` does not exist.

- [ ] **Step 3: Implement manifest and RO-Crate generation**

`createManifest(metadata, resources)` normalizes resource roles and records checksums. `createRoCrate(manifest)` maps the artifact, authors, license, profiles, and resources to JSON-LD using schema.org terms and `conformsTo`.

- [ ] **Step 4: Implement `packDirectory`**

Read source files recursively, exclude hidden VCS files and output archives, infer media types for common research formats, generate the two metadata files and an accessible HTML preview, then create the deterministic archive.

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/pack.test.js`

Expected: integration test passes.

```bash
git add src/manifest.js src/pack.js tests/pack.test.js
git commit -m "feat: package research folders as ISA artifacts"
```

### Task 6: Validator and Conformance Report

**Files:**
- Create: `src/validator.js`
- Test: `tests/validator.test.js`

- [ ] **Step 1: Write failing validation tests**

Test a valid artifact, a missing preview, a modified resource checksum, an unsafe archive path, a broken external URI, and a confidential artifact without a stated access policy. Assert stable diagnostic codes such as `ISA001_MISSING_REQUIRED_FILE`, `ISA101_CHECKSUM_MISMATCH`, and `ISA301_PRIVACY_DECLARATION_INCOMPLETE`.

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/validator.test.js`

Expected: FAIL because the validator does not exist.

- [ ] **Step 3: Implement report generation**

Return `{ valid, level, metrics, diagnostics }`. Metrics cover completeness, integrity, traceability, reproducibility readiness, interoperability, portability, accessibility, privacy declaration completeness, and citation readiness. Do not perform network requests by default.

- [ ] **Step 4: Implement conformance levels**

`Basic` requires valid core metadata and required files. `Complete` requires all declared embedded resources. `Traceable` requires resource provenance and relationships. `Reproducible` requires declared execution inputs, environment, and expected outputs. `Verified` is reserved for a separately recorded successful verification event.

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/validator.test.js`

Expected: all validator cases pass.

```bash
git add src/validator.js tests/validator.test.js
git commit -m "feat: validate ISA conformance and integrity"
```

### Task 7: Command-Line Interface

**Files:**
- Create: `src/cli.js`
- Test: `tests/cli.test.js`

- [ ] **Step 1: Write failing CLI tests**

Spawn Node with `src/cli.js`. Verify `--help`, `pack`, `validate --json`, `inspect`, and `extract`; invalid artifacts must exit `1`, usage errors `2`, and valid operations `0`.

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/cli.test.js`

Expected: FAIL because CLI commands are unavailable.

- [ ] **Step 3: Implement dependency-free argument parsing**

Support:

```text
isa pack <folder> --metadata <json> --output <file.isa>
isa validate <file.isa> [--json]
isa inspect <file.isa> [--json]
isa extract <file.isa> --output <folder>
```

Never overwrite existing output unless `--force` is provided.

- [ ] **Step 4: Run tests and commit**

Run: `node --test tests/cli.test.js`

Expected: CLI tests pass.

```bash
git add src/cli.js tests/cli.test.js
git commit -m "feat: add ISA command-line tools"
```

### Task 8: Browser Viewer

**Files:**
- Create: `viewer/index.html`
- Create: `viewer/app.js`
- Create: `viewer/styles.css`
- Create: `scripts/build-viewer.js`
- Test: `tests/viewer.test.js`

- [ ] **Step 1: Write a failing static viewer test**

Assert that the built viewer contains a file input accepting `.isa`, an artifact summary, validation status, authors, access classification, profile list, resource table, diagnostics, and download/extract controls.

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/viewer.test.js`

Expected: FAIL because viewer assets do not exist.

- [ ] **Step 3: Build the read-only viewer**

Bundle only the archive reader and validator for browser use. Render locally selected files without uploading them. Use semantic HTML, keyboard-accessible controls, clear privacy labels, and no automatic execution or external network calls.

- [ ] **Step 4: Run static tests and manual browser QA**

Run: `node --test tests/viewer.test.js && python3 -m http.server 8080 -d viewer`

Expected: tests pass and `http://localhost:8080` loads the viewer; a valid example displays without console errors at desktop and mobile widths.

- [ ] **Step 5: Commit**

```bash
git add viewer scripts/build-viewer.js tests/viewer.test.js
git commit -m "feat: add private local ISA web viewer"
```

### Task 9: Example Artifact and European Metadata Needs

**Files:**
- Create: `examples/economics/metadata.json`
- Create: `examples/economics/article/manuscript.md`
- Create: `examples/economics/data/results.csv`
- Create: `examples/economics/code/analyse.js`
- Create: `scripts/build-example.js`
- Test: `tests/example.test.js`

- [ ] **Step 1: Write a failing end-to-end example test**

Build the example, validate it, extract it, and assert that its title, ORCID, license, access classification, funding, ethics-not-required declaration, provenance, and checksums survive the round trip.

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/example.test.js`

Expected: FAIL because the example generator does not exist.

- [ ] **Step 3: Add machine-actionable European research metadata**

Represent FAIR identifiers, funder and grant identifiers, data-management contact, access classification, embargo, personal-data presence, ethics review status, legal/consent basis as declarations, retention policy, repository links, and EOSC-compatible RO-Crate relationships. State explicitly that declarations support governance review but do not establish legal compliance.

- [ ] **Step 4: Generate and validate the example**

Run: `npm run example && node src/cli.js validate dist/economics-example.isa`

Expected: exit `0`, `valid: true`, level at least `Traceable`.

- [ ] **Step 5: Commit**

```bash
git add examples scripts/build-example.js tests/example.test.js
git commit -m "test: add traceable economics ISA example"
```

### Task 10: Open-Source Governance and Continuous Integration

**Files:**
- Create: `CONTRIBUTING.md`
- Create: `CODE_OF_CONDUCT.md`
- Create: `SECURITY.md`
- Create: `GOVERNANCE.md`
- Create: `.github/ISSUE_TEMPLATE/profile-proposal.yml`
- Create: `.github/ISSUE_TEMPLATE/compatibility-report.yml`
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Document governance**

Define public proposals, semantic versioning, backwards-compatibility expectations, two-maintainer review for normative changes, profile ownership, neutral community language, and a future independent steering group. Keep the format royalty-free and implementation-neutral.

- [ ] **Step 2: Document security boundaries**

Cover archive traversal, decompression limits, malicious HTML, untrusted code, external links, personal data, checksums versus signatures, and responsible disclosure. State that viewers never auto-run code.

- [ ] **Step 3: Add CI**

Run `npm ci`, `npm test`, build the example, validate it, and verify a clean working tree on Linux, macOS, and Windows using maintained Node versions.

- [ ] **Step 4: Run complete verification**

Run: `npm run check`

Expected: all tests pass, example builds, validator exits `0`.

- [ ] **Step 5: Commit**

```bash
git add CONTRIBUTING.md CODE_OF_CONDUCT.md SECURITY.md GOVERNANCE.md .github
git commit -m "docs: establish open ISA governance and CI"
```

### Task 11: Release Readiness

**Files:**
- Modify: `README.md`
- Create: `CHANGELOG.md`
- Create: `CITATION.cff`
- Create: `docs/adoption-roadmap.md`

- [ ] **Step 1: Add reproducible quick start and examples**

Document installation, packing, validating, inspecting, extracting, browser viewing, format limitations, and compatibility with RO-Crate, JATS, LaTeX, Jupyter, Docker, Git, and Zenodo.

- [ ] **Step 2: Add citation and release metadata**

Use ISA Format as the project title, Isa Yesmagambetov as creator, Apache-2.0 for code, and CC-BY-4.0 for specification text. Do not invent DOI, affiliation, ORCID, or email values; mark those fields as absent until supplied.

- [ ] **Step 3: Write the adoption roadmap**

Sequence: public repository, v0.1 release, Zenodo DOI, three independent pilots, RO-Crate community proposal, Research Data Alliance presentation, EOSC consortium partnerships, MIME/PRONOM registration, and only then formal standards-body work.

- [ ] **Step 4: Verify release contents**

Run: `npm run check && git status --short`

Expected: checks pass and only intentionally generated `dist/` files are ignored.

- [ ] **Step 5: Commit**

```bash
git add README.md CHANGELOG.md CITATION.cff docs/adoption-roadmap.md
git commit -m "docs: prepare ISA 0.1 prototype release"
```
