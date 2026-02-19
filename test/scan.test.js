import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { scan } from '../dist/index.js';

test('scan flags high-risk patterns', async () => {
  const root = path.resolve('test/fixtures/bad-skill');
  const report = await scan({ root, maxFileBytes: 1024 * 1024 });
  const ids = new Set(report.findings.map((f) => f.ruleId));
  assert.ok(ids.has('PKG_POSTINSTALL'));
  assert.ok(ids.has('CHILD_PROCESS_EXEC'));
  assert.ok(ids.has('SECRET_SOURCES'));
  assert.ok(ids.has('OBFUSCATION_EVAL'));
  assert.ok(report.riskScore >= 50);
});
