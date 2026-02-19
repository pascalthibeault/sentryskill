# SentrySkill v1.0.0 Quality Checks

Date: 2026-02-19

This document records the release validation run for v1.0.0.

## Checks

- License: MIT
- Build: `npm run build`
- Tests: `npm test`
- CLI: help text and scan command verified
- Docs: README + CHANGELOG aligned with v1.0.0 behavior

## Scanner behavior verified

- Disposition tiers: **BLOCK / WARN / PASS**
- Default policy: BLOCK on critical findings
- Exit codes:
  - `0` scan completed
  - `1` error
  - `2` policy violation (BLOCK)
