import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { resolveTarget } from '../dist/resolve-target.js';

test('explicit directory path resolves directly', async () => {
  const result = await resolveTarget('./test/fixtures/bad-skill');
  assert.strictEqual(result.kind, 'resolved');
  assert.ok(result.path?.endsWith('bad-skill'));
});

test('explicit file path resolves to the file itself', async () => {
  const fixturePath = path.resolve('./test/fixtures/bad-skill/package.json');
  const result = await resolveTarget(fixturePath);
  assert.strictEqual(result.kind, 'resolved');
  assert.strictEqual(result.path, fixturePath);
});

test('missing name returns not found error', async () => {
  const result = await resolveTarget('nonexistent-skill-xyz');
  assert.strictEqual(result.kind, 'missing');
});

test('unique skill name resolves from default dirs', async () => {
  // bad-skill is in test/fixtures - create a skills dir to test name resolution
  const result = await resolveTarget('bad-skill');
  // Should find it in fixtures
  assert.strictEqual(result.kind, 'resolved');
});
