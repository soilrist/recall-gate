import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkSeal } from '../eval/seal.mjs';

const evalDir = fileURLToPath(new URL('../eval/', import.meta.url));
const copy = () => { const d = mkdtempSync(join(tmpdir(), 'seal-')); cpSync(evalDir, d, { recursive: true }); return d; };

test('원본 봉인은 맞는다', () => assert.equal(checkSeal(evalDir).ok, true));
test('RUBRIC 한 글자 바꾸면 MISMATCH, 종료 코드 1', () => {
  const d = copy();
  appendFileSync(join(d, 'RUBRIC.md'), 'x');
  const r = spawnSync('node', [join(evalDir, 'run.mjs'), '--set', 'test', '--root', d], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /SEAL MISMATCH: RUBRIC\.md/);
});
test('평가용 셋을 바꿔도 멈춘다', () => {
  const d = copy();
  appendFileSync(join(d, 'items.test.json'), ' ');
  assert.deepEqual(checkSeal(d).bad, ['items.test.json']);
});
