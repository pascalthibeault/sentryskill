import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function tempFile(name) {
  return path.join(os.tmpdir(), `sentryskill-${process.pid}-${Date.now()}-${name}`);
}

test('CLI --full-report writes markdown to --out path', () => {
  const outPath = tempFile('report.md');
  const result = spawnSync('node', ['dist/cli.js', 'scan', './test/fixtures/bad-skill', '--full-report', '--out', outPath], {
    encoding: 'utf8',
  });

  assert.strictEqual(result.status, 2);
  const written = fs.readFileSync(outPath, 'utf8');
  assert.ok(written.includes('# SentrySkill Security Scan Report'));
  fs.rmSync(outPath, { force: true });
});

test('CLI --json writes JSON to --out path', () => {
  const outPath = tempFile('report.json');
  const result = spawnSync('node', ['dist/cli.js', 'scan', './test/fixtures/bad-skill', '--json', '--out', outPath], {
    encoding: 'utf8',
  });

  assert.strictEqual(result.status, 2);
  const written = fs.readFileSync(outPath, 'utf8');
  const parsed = JSON.parse(written);
  assert.ok(Array.isArray(parsed.findings));
  fs.rmSync(outPath, { force: true });
});

test('unsupported input errors are concise', () => {
  const patchPath = tempFile('example.patch');
  fs.writeFileSync(patchPath, 'diff --git a/file b/file\n');
  const result = spawnSync('node', ['dist/cli.js', 'scan', patchPath], { encoding: 'utf8' });
  fs.rmSync(patchPath, { force: true });

  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /^Error: Unsupported input type:/);
  assert.doesNotMatch(result.stderr, /at prepareInput|at async main/);
});
