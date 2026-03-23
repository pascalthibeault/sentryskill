# SentrySkill

Security scanner for agent skills, tools, and plugins.

Think of it as **"npm audit for skills"**: run it before you install or run untrusted skill packages.

## Why this matters now

Skill ecosystems are growing quickly, and the threat model has changed:

- **Marketplace supply-chain risk:** malicious or compromised skills can land in public catalogs.
- **Doc-level social engineering:** READMEs can push dangerous commands like `curl | bash`.
- **Command-injection patterns:** install scripts and runtime code can execute shells, exfiltrate data, or pull payloads.

SentrySkill helps you catch these issues early, before they run on your machine or CI host.

## Who this is for

- Developers installing third-party skills/plugins
- Teams operating internal or public skill marketplaces
- Security reviewers vetting agent extensions before approval

## What it catches

### Code/config signals
(Scanned in `.js`, `.ts`, `.mjs`, `.cjs`, `.py`, `.json`)

- Lifecycle scripts (`preinstall`, `install`, `postinstall`, `prepare`)
- Shell execution (`child_process`, `exec*`, `spawn`, `fork`)
- Network egress primitives (`fetch`, `axios`, `http(s).request`, `WebSocket`)
- Secret-source access (`process.env`, `.env`, key-path indicators)
- Obfuscation indicators (`eval`, `new Function`, large base64 blobs)

### Documentation signals
(Scanned in `.md`, `.txt`, `.rst`)

- Shell-injection style instructions (`curl|bash`, `wget|bash`, heredoc shell payloads)
- Social-engineering install prompts
- External download links in docs
- Encoded payload hints in docs

## What it does not do

- It does **not** prove code is safe.
- It does **not** sandbox or execute packages.
- It does **not** replace full code review, signing, or runtime isolation.

Use it as a fast pre-install gate, then apply deeper review for sensitive environments.

## Confidence tiers (policy disposition)

- **BLOCK**: critical code/config findings
- **WARN**: doc-only suspicious findings or non-critical findings
- **PASS**: no findings

Default policy blocks on **BLOCK**.

## Install

```bash
git clone https://github.com/pascalthibeault/sentryskill.git
cd sentryskill
npm install
npm run build
npm link
```

## 30-second pre-install check

```bash
sentry scan ./path/to/skill
```

If output shows `Disposition: BLOCK`, do not install/run until reviewed.
If output shows `Disposition: WARN`, inspect findings before proceeding.

## Usage

```bash
# scan local directory
/sentry scan ./path/to/skill
sentry scan ./path/to/skill

# JSON output for automation
sentry scan ./path/to/skill --json

# full markdown report
sentry scan ./path/to/skill --full-report

# write JSON report to file
sentry scan ./path/to/skill --json --out report.json

# write markdown report to file
sentry scan ./path/to/skill --full-report --out report.md

# apply custom policy
sentry scan ./path/to/skill --policy policy.json
```

## Exit codes

- `0` scan completed
- `1` scanner/runtime error
- `2` policy violation (`BLOCK`)

## OpenClaw wrapper (optional)

```bash
./scripts/install-openclaw.sh ~/openclaw-workspace
```

## Notes

- Raw `.patch` / `.diff` files are not direct scan targets. For GitHub PR review, first check out the branch or download an archive, then scan that directory/archive.
- Unsupported inputs now fail with a concise `Error: ...` message instead of a full stack trace.

## License

MIT
