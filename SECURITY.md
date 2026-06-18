# Security Policy

## Reporting

Until a public security contact is established, report vulnerabilities privately to the repository owner through GitHub Security Advisories. Do not include personal or confidential research data in a report.

## Trust Boundaries

- ISA viewers must never automatically execute embedded code.
- Extractors must reject absolute paths, traversal segments, NUL bytes, and non-portable separators.
- Implementations should enforce archive size, file count, and decompression-ratio limits before accepting untrusted artifacts in production.
- HTML and SVG resources are untrusted active content and should be sandboxed or downloaded rather than rendered directly.
- External links may expose network metadata and should not be fetched without user action.
- Checksums detect changes but do not prove authorship; signatures require a separate trusted identity profile.
- Governance declarations do not replace legal, privacy, ethics, or institutional review.
