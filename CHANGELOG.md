# Changelog

All notable changes to SentrySkill will be documented in this file.

## [1.1.0] - 2026-02-18

### Added
- **SentrySkill branding** - Renamed from agent-skill-supplychain-scanner
- **Path-or-name target resolver** - Scan by path or skill name with ambiguity detection
- **Concise default output** - Verdict + top 3 findings + disposition by default
- **Full markdown report** - Detailed report available via `--full-report` flag
- **Default BLOCK policy** - Critical findings now block by default (exit code 2)
- **Automation stability** - Stable JSON schema and deterministic exit codes

### Changed
- CLI command is now `/sentry scan <target>` or `sentry scan <target>`
- Default output is now concise (previously showed all findings)

### Exit Codes
- `0` - Scan completed, no critical issues
- `1` - Error
- `2` - Policy violation (critical findings detected)

## [1.0.0] - 2026-02-05

### Added
- Initial release
- Scan local directories for risk signals
- JSON and human-readable output
- Policy file support (allowlists/denylists)
