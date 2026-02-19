import fs from 'node:fs/promises';
import path from 'node:path';
import type { Finding, Severity } from './types.js';

export type Policy = {
  // allow/deny are glob-like patterns (e.g., api.openai.com, *.stripe.com)
  allowDomains?: string[];
  denyDomains?: string[];
  notes?: string;
  // Disposition settings
  blockOnCritical?: boolean;  // Default: true
  blockOnHigh?: boolean;      // Default: false
};

export type Disposition = 'BLOCK' | 'WARN' | 'PASS';

export type LoadedPolicy = {
  policyPath: string;
  policy: Policy;
};

// Default policy - block on critical findings
export const DEFAULT_POLICY: Policy = {
  blockOnCritical: true,
  blockOnHigh: false,
};

/**
 * Evaluate findings against policy to determine disposition
 */
export function evaluatePolicy(findings: Finding[], policy: Policy = DEFAULT_POLICY): Disposition {
  const codeCritical = findings.some(f => f.severity === 'critical' && (f.scope === 'code' || f.scope === 'config'));
  const codeHigh = findings.some(f => f.severity === 'high' && (f.scope === 'code' || f.scope === 'config'));

  if (codeCritical && (policy.blockOnCritical !== false)) {
    return 'BLOCK';
  }

  if (codeHigh && policy.blockOnHigh) {
    return 'BLOCK';
  }

  if (findings.length > 0) {
    return 'WARN';
  }

  return 'PASS';
}

export async function loadPolicy(maybePath: string | undefined, root: string): Promise<LoadedPolicy | null> {
  if (!maybePath) return null;

  const abs = path.isAbsolute(maybePath) ? maybePath : path.join(root, maybePath);
  const raw = await fs.readFile(abs, 'utf8');
  const policy = JSON.parse(raw) as Policy;
  return { policyPath: abs, policy };
}
