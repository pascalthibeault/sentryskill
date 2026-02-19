import type { Severity } from './types.js';

export type Rule = {
  id: string;
  severity: Severity;
  title: string;
  description: string;
  patterns: RegExp[];
};

// v0 rules: intentionally simple. These are *signals*, not proof.
export const RULES: Rule[] = [
  {
    id: 'PKG_POSTINSTALL',
    severity: 'high',
    title: 'Lifecycle scripts present (postinstall/preinstall/install)',
    description:
      'Packages that run lifecycle scripts can execute arbitrary code at install time. Review carefully.',
    patterns: [],
  },
  {
    id: 'CHILD_PROCESS_EXEC',
    severity: 'critical',
    title: 'Uses child_process execution',
    description:
      'Executing shell commands can be used for persistence, data exfiltration, or system modification.',
    patterns: [
      /from\s+['"]node:child_process['"]/,
      /require\(['"]child_process['"]\)/,
      /\bchild_process\b/,
      /\bexecSync\b|\bexec\b|\bspawn\b|\bfork\b/,
    ],
  },
  {
    id: 'NETWORK_EXFIL',
    severity: 'high',
    title: 'Network egress primitives detected',
    description:
      'Network calls may be normal, but in skills they can also indicate exfiltration. Verify endpoints and intent.',
    patterns: [
      /\bfetch\s*\(/,
      /\baxios\b/,
      /\bgot\b/,
      /\bhttps?\.request\b/,
      /from\s+['"]node:https['"]/,
      /from\s+['"]node:http['"]/,
      /\bWebSocket\b/,
    ],
  },
  {
    id: 'SECRET_SOURCES',
    severity: 'high',
    title: 'Potential secret sources accessed',
    description:
      'Reading env vars or key files is common in malicious tooling. Ensure least privilege and justification.',
    patterns: [
      /\bprocess\.env\b/,
      /\.env\b/,
      /\bAWS_(ACCESS_KEY_ID|SECRET_ACCESS_KEY|SESSION_TOKEN)\b/,
      /\bOPENAI_API_KEY\b|\bANTHROPIC_API_KEY\b|\bGITHUB_TOKEN\b/,
      /\.ssh\//,
      /(id_rsa|id_ed25519)/,
    ],
  },
  {
    id: 'OBFUSCATION_EVAL',
    severity: 'critical',
    title: 'Eval/dynamic code execution detected',
    description:
      'eval/Function are strong signals of obfuscation or runtime payload execution.',
    patterns: [/\beval\s*\(/, /new\s+Function\s*\(/],
  },
  {
    id: 'OBFUSCATION_BASE64_BLOB',
    severity: 'medium',
    title: 'Long base64-like blob detected',
    description:
      'Large embedded blobs can hide payloads. Investigate if this is expected.',
    patterns: [/[A-Za-z0-9+/]{200,}={0,2}/],
  },
];
