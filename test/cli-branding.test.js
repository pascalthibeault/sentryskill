import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('CLI help text shows SentrySkill branding', () => {
  const result = spawnSync('node', ['dist/cli.js', '--help'], { encoding: 'utf8' });
  const output = result.stdout + result.stderr;
  assert.ok(output.includes('SentrySkill'), 'Help should mention SentrySkill');
  assert.ok(output.includes('/sentry scan'), 'Help should show /sentry scan example');
  assert.strictEqual(result.status, 0, '--help should exit 0');
});

test('CLI help text shows /sentry scan <target> example', () => {
  const result = spawnSync('node', ['dist/cli.js', '--help'], { encoding: 'utf8' });
  const output = result.stdout + result.stderr;
  assert.ok(output.includes('<target>'), 'Help should show target placeholder');
});
