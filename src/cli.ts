#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { scan } from './scan.js';
import { prepareInput } from './archive.js';
import { loadPolicy, evaluatePolicy, DEFAULT_POLICY } from './policy.js';
import { resolveTarget } from './resolve-target.js';
import { renderConcise } from './reporters/concise.js';
import { renderFullMarkdown } from './reporters/full-markdown.js';

const HELP = `SentrySkill v1.0.0 - Security scanner for agent skills/tools

USAGE:
  /sentry scan <target> [options]
  sentry scan <target> [options]
  sentryskill scan <target> [options]

ARGUMENTS:
  target              Path to skill directory, or skill name to resolve

OPTIONS:
  --json              Output raw JSON report
  --full-report       Show detailed markdown report
  --out <file>        Write report to file
  --policy <file>     Custom policy file (JSON)
  --help              Show this help message

CONFIDENCE TIERS:
  BLOCK               Critical code/config findings
  WARN                Doc-only suspicious or non-critical findings
  PASS                No findings

EXAMPLES:
  sentry scan ./my-skill
  sentry scan ./my-skill --json
  sentry scan bad-skill --full-report

For more info: https://github.com/pascalthibeault/sentryskill
`;

function usage(): never {
  console.error(HELP);
  process.exit(2);
}

function showHelp(): void {
  console.log(HELP);
  process.exit(0);
}

function parseArgs(argv: string[]) {
  const out: { cmd?: string; dir?: string; json?: boolean; fullReport?: boolean; outPath?: string; policyPath?: string; help?: boolean } = {};
  
  // Handle --help/-h before anything else
  if (argv.includes('--help') || argv.includes('-h')) {
    out.help = true;
    return out;
  }
  
  const [cmd, dir, ...rest] = argv;
  if (cmd) out.cmd = cmd;
  if (dir) out.dir = dir;
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--json') out.json = true;
    else if (a === '--full-report') out.fullReport = true;
    else if (a === '--out') {
      const next = rest[i + 1];
      if (next) out.outPath = next;
    } else if (a === '--policy') {
      const next = rest[i + 1];
      if (next) out.policyPath = next;
    }
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  
  if (args.help || args.cmd === 'help') {
    showHelp();
    return; // unreachable but ensures type safety
  }
  
  if (args.cmd !== 'scan') usage();
  const target = args.dir;
  if (!target) usage();

  // Resolve target (path or skill name)
  const resolved = await resolveTarget(target);
  
  if (resolved.kind === 'missing') {
    console.error(`Error: Target not found: ${target}`);
    console.error('Provide a valid path or skill name.');
    process.exit(1);
  }
  
  if (resolved.kind === 'ambiguous') {
    console.error(`Error: Ambiguous target "${target}". Found multiple matches:`);
    resolved.choices.forEach((choice, i) => {
      console.error(`  ${i + 1}. ${choice}`);
    });
    console.error('Use a more specific path.');
    process.exit(1);
  }

  const input = path.resolve(process.cwd(), resolved.path);
  const prepared = await prepareInput(input);
  const policy = await loadPolicy(args.policyPath, prepared.root);

  try {
    const report = await scan({ root: prepared.root, maxFileBytes: 1024 * 1024 }, policy);

    const json = JSON.stringify(report, null, 2);
    const outPath = args.outPath;
    if (outPath) {
      fs.writeFileSync(outPath, json);
    }

    if (args.json) {
      console.log(json);
    } else if (args.fullReport) {
      // Full markdown report on request
      console.log(renderFullMarkdown(report));
    } else {
      // Default: concise output
      console.log(renderConcise(report));
    }
    
    // Exit code based on policy disposition
    const disposition = evaluatePolicy(report.findings, policy?.policy ?? DEFAULT_POLICY);
    if (disposition === 'BLOCK') {
      process.exit(2);
    }
  } finally {
    if (prepared.cleanup) await prepared.cleanup();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
