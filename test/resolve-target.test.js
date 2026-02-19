import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { resolveTarget } from '../dist/resolve-target.js';

test('explicit path resolves directly', async () => {
  const result = await resolveTarget('./test/fixtures/bad-skill');
  assert.strictEqual(result.kind, 'resolved');
  assert.ok(result.path?.endsWith('bad-skill'));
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
