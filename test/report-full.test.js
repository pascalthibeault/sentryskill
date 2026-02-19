import test from 'node:test';
import assert from 'node:assert/strict';
import { renderFullMarkdown } from '../dist/reporters/full-markdown.js';

test('full report renders markdown sections', () => {
  const report = {
    scannedRoot: '/test',
    startedAt: '2026-01-01T00:00:00.000Z',
    finishedAt: '2026-01-01T00:00:01.000Z',
    filesScanned: 5,
    findings: [
      { severity: 'critical', ruleId: 'TEST', title: 'Test finding', description: 'desc', file: 'test.js', line: 10, evidence: 'evil()' }
    ],
    riskScore: 100
  };
  
  const output = renderFullMarkdown(report);
  assert.ok(output.includes('# SentrySkill Security Scan Report'));
  assert.ok(output.includes('## Risk Assessment'));
  assert.ok(output.includes('## Findings'));
  assert.ok(output.includes('## Remediation Checklist'));
  assert.ok(output.includes('## False Positive Assessment'));
});

test('full report includes finding details', () => {
  const report = {
    scannedRoot: '/test',
    startedAt: '2026-01-01T00:00:00.000Z',
    finishedAt: '2026-01-01T00:00:01.000Z',
    filesScanned: 5,
    findings: [
      { severity: 'critical', ruleId: 'TEST', title: 'Test finding', description: 'desc', file: 'test.js', line: 10, evidence: 'evil()' }
    ],
    riskScore: 100
  };
  
  const output = renderFullMarkdown(report);
  assert.ok(output.includes('test.js:10'));
  assert.ok(output.includes('TEST'));
  assert.ok(output.includes('Evidence'));
});
