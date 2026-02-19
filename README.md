# SentrySkill

> "npm audit for agent skills" — scan agent skill/plugin/tool packages for **suspicious behavior** before installing/running.

SentrySkill scans agent skill, tool, and plugin packages for supply chain security risks. It detects dangerous patterns like lifecycle scripts, shell execution, secret access, and obfuscation.

## Install

```bash
# Clone
 git clone https://github.com/pascalthibeault/sentryskill.git
 cd sentryskill

# Build locally
npm i
npm run build
```

### OpenClaw one-command install (skill wrapper)

Point your local clone at your OpenClaw workspace and install the wrapper:

```bash
./scripts/install-openclaw.sh ~/clawd
```

This installs:

- `~/clawd/skills/sentryskill/SKILL.md`

Then make CLI available globally from your clone:

```bash
npm install && npm run build && npm link
```

(Optional, once published to npm)

```bash
npm install -g sentryskill
```

## Usage

```bash
# Scan a local directory
/sentry scan ./path/to/skill
sentry scan ./path/to/skill

# Scan and get JSON output (automation-friendly)
/sentry scan ./path/to/skill --json
sentry scan ./path/to/skill --json

# Full markdown report
sentry scan ./path/to/skill --full-report

# Write to file
sentry scan ./path/to/skill --out report.json

# Custom policy
sentry scan ./path/to/skill --policy my-policy.json
```

## Default Output (Concise)

The default output shows:
- Verdict (PASS/FAIL)
- Top 3 findings
- Disposition (BLOCK/WARN)

## Full Report

Use `--full-report` to get detailed findings including:
- Risk score breakdown
- All findings with evidence
- False-positive assessment
- Remediation checklist

## What it Flags

- `postinstall` / lifecycle scripts (`preinstall`, `install`, `postinstall`, `prepare`)
- `child_process.exec/spawn` - shell command execution
- Network exfil primitives (`fetch`, `axios`, `https.request`, WebSocket)
- Secret sources (`process.env`, `.env` files, key files)
- Obfuscation (`eval`, `Function`, base64 blobs)

## Exit Codes

- `0` - Scan completed (findings may exist)
- `1` - Error
- `2` - Policy violation (BLOCK on critical findings by default)

## Policy

Default policy: **BLOCK on critical findings**.

Create a `policy.json`:

```json
{
  "allowDomains": ["api.openai.com", "*.anthropic.com"],
  "denyDomains": [],
  "notes": "Allowed domains for this project"
}
```

## Roadmap

- [x] Scan local directories
- [x] JSON output for automation
- [x] Policy files (allowlists/denylists)
- [x] Concise default output
- [x] Full markdown report
- [ ] Scan npm tarballs
- [ ] GitHub Action for PR scanning

## License

MIT
