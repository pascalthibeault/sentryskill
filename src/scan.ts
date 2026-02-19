import fs from 'node:fs/promises';
import path from 'node:path';
import { minimatch } from 'minimatch';
import { RULES } from './rules.js';
import type { Finding, FindingScope, ScanOptions, ScanReport, Severity } from './types.js';
import { walkFiles } from './fswalk.js';
import { extractDomainsFromSource } from './ast.js';
import type { LoadedPolicy } from './policy.js';

const TEXT_EXT = new Set(['.js', '.ts', '.mjs', '.cjs', '.jsx', '.tsx', '.json', '.md', '.yml', '.yaml', '.txt', '.py', '.rst']);

function inferScopeFromFile(file?: string): FindingScope {
  if (!file) return 'other';
  const ext = path.extname(file).toLowerCase();
  if (ext === '.md' || ext === '.txt' || ext === '.rst') return 'doc';
  if (ext === '.json' || ext === '.yml' || ext === '.yaml') return 'config';
  if (ext === '.js' || ext === '.ts' || ext === '.mjs' || ext === '.cjs' || ext === '.jsx' || ext === '.tsx' || ext === '.py') return 'code';
  return 'other';
}

function sevWeight(s: Severity): number {
  switch (s) {
    case 'critical':
      return 25;
    case 'high':
      return 15;
    case 'medium':
      return 7;
    case 'low':
      return 2;
  }
}

async function readMaybeText(file: string, maxBytes: number): Promise<string | null> {
  const st = await fs.stat(file);
  if (st.size > maxBytes) return null;
  const ext = path.extname(file).toLowerCase();
  if (!TEXT_EXT.has(ext)) return null;
  return await fs.readFile(file, 'utf8');
}

export async function scan(options: ScanOptions, loadedPolicy?: LoadedPolicy | null): Promise<ScanReport> {
  const startedAt = new Date().toISOString();
  const findings: Finding[] = [];

  // package.json lifecycle scripts
  try {
    const pkgPath = path.join(options.root, 'package.json');
    const raw = await fs.readFile(pkgPath, 'utf8');
    const pkg = JSON.parse(raw);
    const scripts = pkg?.scripts ?? {};
    const keys = Object.keys(scripts);
    const lifecycle = keys.filter((k) => ['preinstall', 'install', 'postinstall', 'prepare'].includes(k));
    if (lifecycle.length > 0) {
      findings.push({
        severity: 'high',
        ruleId: 'PKG_POSTINSTALL',
        title: 'Lifecycle scripts present',
        description: `Lifecycle scripts found in package.json: ${lifecycle.join(', ')}`,
        scope: 'config',
        file: 'package.json',
        evidence: lifecycle.map((k) => `${k}: ${scripts[k]}`).join('\n'),
      });
    }
  } catch {
    // ignore missing/invalid package.json
  }

  const files = await walkFiles(options.root);
  let filesScanned = 0;

  const policy = loadedPolicy?.policy;
  const allow = policy?.allowDomains ?? [];
  const deny = policy?.denyDomains ?? [];

  const domainsSeen = new Set<string>();

  for (const abs of files) {
    const rel = path.relative(options.root, abs);
    const text = await readMaybeText(abs, options.maxFileBytes);
    if (text == null) continue;
    filesScanned++;

    const lines = text.split(/\r?\n/);

    // line-based heuristic rules
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      for (const rule of RULES) {
        // Apply file filter if rule has one (e.g., doc-only rules)
        if (rule.fileFilter && !rule.fileFilter(rel)) {
          continue;
        }
        if (rule.patterns.length === 0) continue;
        for (const p of rule.patterns) {
          if (p.test(line)) {
            findings.push({
              severity: rule.severity,
              ruleId: rule.id,
              title: rule.title,
              description: rule.description,
              scope: inferScopeFromFile(rel),
              file: rel,
              line: i + 1,
              evidence: line.trim().slice(0, 240),
            });
            break;
          }
        }
      }
    }

    // AST extraction for obvious domains
    const astDomains = extractDomainsFromSource(text, rel);
    for (const d of astDomains) {
      domainsSeen.add(d.value);
    }
  }

  // Policy enforcement (very conservative v1): if denyDomains includes "*" and a domain isn't explicitly allowed, flag.
  if (loadedPolicy) {
    for (const domain of domainsSeen) {
      const allowed = allow.length > 0 && allow.some((p) => minimatch(domain, p));
      const denied = deny.length > 0 && deny.some((p) => minimatch(domain, p));

      if (denied && !allowed) {
        findings.push({
          severity: 'high',
          ruleId: 'POLICY_DOMAIN_DENY',
          title: 'Domain violates policy denylist',
          description: `Domain ${domain} matched denyDomains and was not allowlisted.`,
          scope: 'other',
          evidence: `domain=${domain}; policy=${loadedPolicy.policyPath}`,
        });
      }

      if (!denied && deny.includes('*') && !allowed) {
        findings.push({
          severity: 'medium',
          ruleId: 'POLICY_DOMAIN_NOT_ALLOWLISTED',
          title: 'Domain not allowlisted (denyDomains includes "*")',
          description: `Domain ${domain} was observed but not explicitly allowlisted.`,
          scope: 'other',
          evidence: `domain=${domain}; policy=${loadedPolicy.policyPath}`,
        });
      }
    }
  }

  // risk score: capped sum of weights
  const score = Math.min(100, findings.reduce((acc, f) => acc + sevWeight(f.severity), 0));

  return {
    scannedRoot: options.root,
    startedAt,
    finishedAt: new Date().toISOString(),
    filesScanned,
    findings,
    riskScore: score,
  };
}
