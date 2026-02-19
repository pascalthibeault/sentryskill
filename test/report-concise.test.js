import test from 'node:test';
import assert from 'node:assert/strict';
import { renderConcise } from '../dist/reporters/concise.js';

test('concise output contains verdict', () => {
  const report = {
    scannedRoot: '/test',
    startedAt: '2026-01-01',
    finishedAt: '2026-01-01',
    filesScanned: 5,
    findings: [
      { severity: 'critical', scope: 'code', ruleId: 'TEST', title: 'Test finding', description: 'desc' }
    ],
    riskScore: 100
  };
  
  const output = renderConcise(report);
  assert.ok(output.includes('Verdict: FAIL'));
  assert.ok(output.includes('Disposition: BLOCK'));
});

test('concise output shows top 3 findings', () => {
  const report = {
    scannedRoot: '/test',
    startedAt: '2026-01-01',
    finishedAt: '2026-01-01',
    filesScanned: 5,
    findings: [
      { severity: 'low', ruleId: 'TEST1', title: 'Low finding', description: 'desc' },
      { severity: 'critical', ruleId: 'TEST2', title: 'Critical finding', description: 'desc' },
      { severity: 'high', ruleId: 'TEST3', title: 'High finding', description: 'desc' },
      { severity: 'medium', ruleId: 'TEST4', title: 'Medium finding', description: 'desc' }
    ],
    riskScore: 75
  };
  
  const output = renderConcise(report);
  // Should show top 3 (critical, high, medium) - not low
  assert.ok(output.includes('Critical finding'));
  assert.ok(output.includes('High finding'));
  assert.ok(output.includes('Medium finding'));
  assert.ok(!output.includes('Low finding'));
});

test('concise output contains hint for full report', () => {
  const report = {
    scannedRoot: '/test',
    startedAt: '2026-01-01',
    finishedAt: '2026-01-01',
    filesScanned: 5,
    findings: [],
    riskScore: 0
  };
  
  const output = renderConcise(report);
  assert.ok(output.includes('full report'));
});
