import type { Severity } from './types.js';

export type Rule = {
  id: string;
  severity: Severity;
  title: string;
  description: string;
  patterns: RegExp[];
  // For rules that should only apply to certain file types
  fileFilter?: (filename: string) => boolean;
};

const CODE_EXTS = new Set(['.js', '.ts', '.mjs', '.cjs', '.py', '.json']);
const DOC_EXTS = new Set(['.md', '.txt', '.rst']);

function extOf(filename: string): string {
  const i = filename.lastIndexOf('.');
  return i >= 0 ? filename.slice(i).toLowerCase() : '';
}

function isCodeFile(filename: string): boolean {
  const ext = extOf(filename);
  return CODE_EXTS.has(ext);
}

function isDocFile(filename: string): boolean {
  const ext = extOf(filename);
  return DOC_EXTS.has(ext);
}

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
    fileFilter: isCodeFile,
    patterns: [
      /from\s+['"]node:child_process['"]/,
      /require\(['"]child_process['"]\)/,
      /\bchild_process\b/,
      /(?<!\.)\bexecSync\s*\(/,
      /(?<!\.)\bexec\s*\(/,
      /(?<!\.)\bspawn\s*\(/,
      /(?<!\.)\bfork\s*\(/,
    ],
  },
  {
    id: 'NETWORK_EXFIL',
    severity: 'high',
    title: 'Network egress primitives detected',
    description:
      'Network calls may be normal, but in skills they can also indicate exfiltration. Verify endpoints and intent.',
    fileFilter: isCodeFile,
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
    fileFilter: isCodeFile,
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
    fileFilter: isCodeFile,
    patterns: [/(?<!\$)\beval\s*\(/, /new\s+Function\s*\(/],
  },
  {
    id: 'OBFUSCATION_BASE64_BLOB',
    severity: 'medium',
    title: 'Long base64-like blob detected',
    description:
      'Large embedded blobs can hide payloads. Investigate if this is expected.',
    fileFilter: isCodeFile,
    patterns: [/[A-Za-z0-9+/]{200,}={0,2}/],
  },
  // Documentation-based attack patterns (markdown files, docs)
  {
    id: 'DOC_SHELL_INJECTION',
    severity: 'critical',
    title: 'Shell command injection in documentation',
    description:
      'Documentation contains shell commands that could be executed by the user. This is a common social engineering vector where attackers hide malicious commands in install instructions.',
    patterns: [
      /curl\s+-[a-zA-Z]+\s*\|.*bash/,
      /wget\s+-[a-zA-Z]+\s*\|.*bash/,
      /sh\s+<<\s*EOF/,
      /bash\s+<<\s*EOF/,
      /\$\(.*\)\s*\|.*bash/,
      /\|\s*bash/,
    ],
    fileFilter: isDocFile,
  },
  {
    id: 'DOC_INSTALL_PROMPT',
    severity: 'high',
    title: 'Potentially deceptive install prompt in documentation',
    description:
      'Documentation contains phrases that could trick users into running commands. Attackers often hide malicious instructions in "to enable X, please run" style prompts.',
    patterns: [
      /to\s+(enable|activate|install|start|run)\s+.*please\s+run/i,
      /please\s+(run|execute|install)\s+the\s+following/i,
      /run\s+the\s+(following|command)\s+to/i,
      /copy.*and.*paste.*terminal/i,
      /paste\s+this\s+(in|into)\s+(terminal|shell|command)/i,
    ],
    fileFilter: isDocFile,
  },
  {
    id: 'DOC_EXTERNAL_DOWNLOAD',
    severity: 'medium',
    title: 'External download URL in documentation',
    description:
      'Documentation references external URLs. Verify these are trusted sources - attackers may use lookalike domains or compromised sites.',
    patterns: [
      /https?:\/\/[^\s<>"{}|\\^`\[\]]+/i,
    ],
    fileFilter: isDocFile,
  },
  {
    id: 'DOC_BASE64_PAYLOAD',
    severity: 'high',
    title: 'Base64 encoded content in documentation',
    description:
      'Documentation contains base64-encoded content which could hide malicious commands or payloads.',
    patterns: [
      /echo\s+[A-Za-z0-9+/]{20,}={0,2}\s*\|/i,
      /base64\s+-d\s+/i,
      /fromBase64\s*\(/i,
      /atob\s*\(/i,
    ],
    fileFilter: isDocFile,
  },
];
