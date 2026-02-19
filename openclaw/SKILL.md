# SentrySkill

> Fast, local security scanner for OpenClaw skills — detect suspicious behavior before you install.

## Overview

SentrySkill scans agent skill, tool, and plugin packages for supply chain security risks. It detects dangerous patterns like lifecycle scripts, shell execution, secret access, and obfuscation.

**Use when:**
- Installing a new skill from an external source
- Auditing skills in your workspace before running
- Validating a skill you built for security compliance
- Pre-flight check before shipping a skill

## Installation

```bash
npm install -g sentryskill
```

Or run directly from source:

```bash
cd /path/to/sentryskill
npm install
npm run build
```

## Usage

```bash
# Quick scan (concise output)
sentry scan ./path/to/skill

# Full markdown report
sentry scan ./path/to/skill --full-report

# JSON output for automation
sentry scan ./path/to/skill --json

# Write report to file
sentry scan ./path/to/skill --out report.md

# Custom policy
sentry scan ./path/to/skill --policy my-policy.json
```

## What It Detects

| Category | Patterns |
|----------|----------|
| **Lifecycle scripts** | `postinstall`, `preinstall`, `install`, `prepare` |
| **Shell execution** | `child_process.exec`, `child_process.spawn` |
| **Network exfil** | `fetch`, `axios`, `https.request`, WebSocket |
| **Secret access** | `process.env`, `.env` files, key paths |
| **Obfuscation** | `eval`, `Function`, base64 blobs |

## Output Interpretation

**Concise (default):**
- Verdict: PASS / FAIL
- Top 3 findings with severity
- Disposition: BLOCK / WARN

**Full Report:**
- Risk score breakdown
- All findings with file:line evidence
- False-positive assessment
- Remediation checklist

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Scan completed (findings may exist) |
| 1 | Error |
| 2 | Policy violation (BLOCK on critical) |

## Policy

Default: **BLOCK on critical findings**.

Create a `policy.json` to customize:

```json
{
  "allowDomains": ["api.openai.com", "*.anthropic.com"],
  "denyDomains": [],
  "allowLifecycleScripts": false,
  "allowShellExecution": false
}
```
