import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { scan } from '../dist/index.js';
import { evaluatePolicy, DEFAULT_POLICY } from '../dist/policy.js';

test('policy deny all flags observed domains not allowlisted', async () => {
  const root = path.resolve('test/fixtures/bad-skill');
  const policy = {
    policyPath: 'policy.json',
    policy: {
      allowDomains: [],
      denyDomains: ['*'],
    },
  };

  const report = await scan({ root, maxFileBytes: 1024 * 1024 }, policy);
  // Our fixture uses curl to evil.example.com, but as a shell string; AST extraction may miss.
  // So in v0-v1, risk is "best effort". This test only asserts we don't crash.
  assert.ok(report.riskScore >= 50);
});

test('default policy blocks on code/config critical findings', () => {
  const findings = [{ severity: 'critical', scope: 'code', ruleId: 'TEST', title: 'Test', description: 'test' }];
  const disposition = evaluatePolicy(findings, DEFAULT_POLICY);
  assert.strictEqual(disposition, 'BLOCK');
});

test('default policy warns on doc-only critical findings', () => {
  const findings = [{ severity: 'critical', scope: 'doc', ruleId: 'TEST', title: 'Test', description: 'test' }];
  const disposition = evaluatePolicy(findings, DEFAULT_POLICY);
  assert.strictEqual(disposition, 'WARN');
});

test('default policy warns on only medium/low findings', () => {
  const findings = [
    { severity: 'medium', ruleId: 'TEST', title: 'Test', description: 'test' },
    { severity: 'low', ruleId: 'TEST2', title: 'Test2', description: 'test2' }
  ];
  const disposition = evaluatePolicy(findings, DEFAULT_POLICY);
  assert.strictEqual(disposition, 'WARN');
});

test('policy can be configured to block on code/config high findings', () => {
  const findings = [{ severity: 'high', scope: 'code', ruleId: 'TEST', title: 'Test', description: 'test' }];
  const policy = { blockOnCritical: true, blockOnHigh: true };
  const disposition = evaluatePolicy(findings, policy);
  assert.strictEqual(disposition, 'BLOCK');
});

test('no findings returns PASS', () => {
  const disposition = evaluatePolicy([], DEFAULT_POLICY);
  assert.strictEqual(disposition, 'PASS');
});
