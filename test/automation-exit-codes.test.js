import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

test('json output is stable schema', () => {
  const result = spawnSync('node', ['dist/cli.js', 'scan', 'test/fixtures/bad-skill', '--json'], {
    encoding: 'utf8',
    cwd: process.cwd()
  });
  
  const report = JSON.parse(result.stdout);
  
  // Check required fields
  assert.ok(report.scannedRoot);
  assert.ok(report.startedAt);
  assert.ok(report.finishedAt);
  assert.ok(typeof report.filesScanned === 'number');
  assert.ok(Array.isArray(report.findings));
  assert.ok(typeof report.riskScore === 'number');
  
  // Check finding structure
  for (const f of report.findings) {
    assert.ok(f.severity);
    assert.ok(f.ruleId);
    assert.ok(f.title);
    assert.ok(f.description);
  }
});

test('exit code non-zero on policy violation', () => {
  // bad-skill has critical findings, should exit non-zero
  const result = spawnSync('node', ['dist/cli.js', 'scan', 'test/fixtures/bad-skill'], {
    encoding: 'utf8',
    cwd: process.cwd()
  });
  
  assert.notStrictEqual(result.status, 0, 'Should exit non-zero on critical findings');
});

test('exit code zero when no issues', () => {
  // Create a clean directory with no issues
  const tmpDir = '/tmp/clean-skill-test-' + Date.now();
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({ name: 'clean', version: '1.0.0' }));
  fs.writeFileSync(path.join(tmpDir, 'index.js'), 'console.log("hello")');
  
  try {
    const result = spawnSync('node', ['dist/cli.js', 'scan', tmpDir], {
      encoding: 'utf8',
      cwd: process.cwd()
    });
    
    assert.strictEqual(result.status, 0, 'Should exit zero when no issues');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
