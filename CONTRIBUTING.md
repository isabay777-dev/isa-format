# Contributing to ISA

ISA welcomes researchers, publishers, repositories, infrastructure providers, software developers, data stewards, and research participants.

## Development

1. Create a focused branch.
2. Add a failing conformance or behavior test.
3. Implement the smallest compatible change.
4. Run `npm run check`.
5. Explain effects on existing `.isa` artifacts in the pull request.

Normative changes require a public issue, examples, validator tests, and a compatibility statement. Discipline profiles must identify their community, required concepts, existing standards reused, and at least one real pilot use case.

Do not add required fields merely because one application needs them. Prefer optional extensions and profiles when a concept is not universal across scientific disciplines.
