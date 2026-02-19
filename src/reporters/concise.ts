import type { ScanReport } from '../types.js';

/**
 * Concise reporter - default output format
 * Shows: verdict + top 3 findings + disposition
 */
export function renderConcise(report: ScanReport): string {
  const lines: string[] = [];
  
  // Verdict / confidence tiers
  const hasCodeCritical = report.findings.some(f => f.severity === 'critical' && (f.scope === 'code' || f.scope === 'config'));
  const hasAnyFindings = report.findings.length > 0;
  const verdict = hasAnyFindings ? 'FAIL' : 'PASS';
  const disposition = hasCodeCritical ? 'BLOCK' : (hasAnyFindings ? 'WARN' : 'PASS');
  
  lines.push(`=== SentrySkill Scan ===`);
  lines.push(`Target: ${report.scannedRoot}`);
  lines.push(`Files scanned: ${report.filesScanned}`);
  lines.push(`Risk score: ${report.riskScore}/100`);
  lines.push(`Verdict: ${verdict}`);
  lines.push(`Disposition: ${disposition}`);
  lines.push('');
  
  // Top 3 findings
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...report.findings].sort((a, b) => 
    severityOrder[a.severity] - severityOrder[b.severity]
  );
  const top3 = sorted.slice(0, 3);
  
  if (top3.length > 0) {
    lines.push('Top findings:');
    for (const f of top3) {
      const loc = f.file ? `${f.file}${f.line ? `:${f.line}` : ''}` : '';
      const location = loc ? ` (${loc})` : '';
      lines.push(`  [${f.severity.toUpperCase()}] ${f.title}${location}`);
    }
    lines.push('');
  }
  
  // Summary counts
  const counts = report.findings.reduce<Record<string, number>>((acc, f) => {
    acc[f.severity] = (acc[f.severity] ?? 0) + 1;
    return acc;
  }, {});
  
  lines.push(`Findings: ${counts.critical ?? 0} critical, ${counts.high ?? 0} high, ${counts.medium ?? 0} medium, ${counts.low ?? 0} low`);
  lines.push('Ask for full report to see detailed findings and remediation.');
  
  return lines.join('\n');
}
