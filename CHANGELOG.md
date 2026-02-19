# Changelog

All notable changes to SentrySkill are documented here.

## [1.0.0] - 2026-02-19

### Core Scanner
- Path-or-name target resolver (`sentry scan <path-or-skill-name>`)
- Concise default output with top findings and disposition
- Full markdown report mode (`--full-report`)
- JSON output for automation (`--json`)
- Policy file support (`--policy`)

### Detection Coverage
- Lifecycle/install scripts in `package.json`
- Shell execution patterns (`child_process`, `exec*`, `spawn`, `fork`)
- Network egress primitives (`fetch`, `axios`, `http(s).request`, `WebSocket`)
- Secret source access (`process.env`, `.env`, key path indicators)
- Obfuscation signals (`eval`, `new Function`, large base64 blobs)

### File-Type Scoping
- **Code/config rules** only on: `.js`, `.ts`, `.mjs`, `.cjs`, `.py`, `.json`
- **Doc rules** only on: `.md`, `.txt`, `.rst`

### Documentation Attack Detection
- `DOC_SHELL_INJECTION` (`curl|bash`, `wget|bash`, heredoc shell payloads)
- `DOC_INSTALL_PROMPT` (social-engineering install phrasing)
- `DOC_EXTERNAL_DOWNLOAD` (external download links in docs)
- `DOC_BASE64_PAYLOAD` (encoded command/payload hints)

### Confidence Tiers
- **BLOCK**: code/config-level critical findings
- **WARN**: doc-only suspicious text (or non-critical findings)
- **PASS**: no findings

### Exit Codes
- `0`: scan completed
- `1`: scanner/runtime error
- `2`: policy violation (`BLOCK`)
