import type { ScanReport, Finding } from '../types.js';

/**
 * Full markdown reporter - detailed output on demand
 */
export function renderFullMarkdown(report: ScanReport): string {
  const lines: string[] = [];
  
  // Header
  lines.push('# SentrySkill Security Scan Report');
  lines.push('');
  lines.push('## Target');
  lines.push(`\`${report.scannedRoot}\``);
  lines.push('');
  
  // Metadata
  lines.push('## Scan Metadata');
  lines.push(`- **Started:** ${report.startedAt}`);
  lines.push(`- **Finished:** ${report.finishedAt}`);
  lines.push(`- **Files Scanned:** ${report.filesScanned}`);
  lines.push('');
  
  // Risk Summary / confidence tiers
  const hasCodeCritical = report.findings.some(f => f.severity === 'critical' && (f.scope === 'code' || f.scope === 'config'));
  const hasAnyFindings = report.findings.length > 0;
  const verdict = hasAnyFindings ? '**FAIL**' : 'PASS';
  const disposition = hasCodeCritical ? '**BLOCK**' : (hasAnyFindings ? '**WARN**' : 'PASS');
  
  lines.push('## Risk Assessment');
  lines.push(`- **Risk Score:** ${report.riskScore}/100`);
  lines.push(`- **Verdict:** ${verdict}`);
  lines.push(`- **Disposition:** ${disposition}`);
  lines.push('');
  
  // Findings
  lines.push('## Findings');
  lines.push('');
  
  if (report.findings.length === 0) {
    lines.push('No issues found. This skill appears safe.');
    lines.push('');
    return lines.join('\n');
  }
  
  // Group by severity
  const severityOrder = ['critical', 'high', 'medium', 'low'] as const;
  
  for (const sev of severityOrder) {
    const findingsOfSev = report.findings.filter(f => f.severity === sev);
    if (findingsOfSev.length === 0) continue;
    
    lines.push(`### ${sev.toUpperCase()} Severity (${findingsOfSev.length})`);
    lines.push('');
    
    for (const f of findingsOfSev) {
      lines.push(renderFinding(f));
    }
  }
  
  // Remediation checklist
  lines.push('## Remediation Checklist');
  lines.push('');
  lines.push('- [ ] Review all critical and high severity findings');
  lines.push('- [ ] Verify any `child_process` usage is intentional and safe');
  lines.push('- [ ] Check for unexpected network requests');
  lines.push('- [ ] Review lifecycle scripts in package.json');
  lines.push('- [ ] Ensure no secrets are being accessed or exfiltrated');
  lines.push('');
  
  // False positive notes
  lines.push('## False Positive Assessment');
  lines.push('');
  lines.push('Some findings may be false positives depending on the skill\'s intended use:');
  lines.push('- Lifecycle scripts are common in legitimate tools for setup');
  lines.push('- `process.env` access is normal for configuration');
  lines.push('- Network requests may be for legitimate API calls');
  lines.push('');
  
  return lines.join('\n');
}

function renderFinding(f: Finding): string {
  const lines: string[] = [];
  
  lines.push(`**${f.title}**`);
  lines.push('');
  lines.push(`- **Rule:** \`${f.ruleId}\``);
  lines.push(`- **Severity:** ${f.severity.toUpperCase()}`);
  if (f.scope) lines.push(`- **Scope:** ${f.scope.toUpperCase()}`);
  
  if (f.file) {
    const location = f.line ? `${f.file}:${f.line}` : f.file;
    lines.push(`- **Location:** \`${location}\``);
  }
  
  lines.push(`- **Description:** ${f.description}`);
  
  if (f.evidence) {
    lines.push(`- **Evidence:**`);
    lines.push('  ```');
    lines.push(`  ${f.evidence}`);
    lines.push('  ```');
  }
  
  lines.push('');
  return lines.join('\n');
}
