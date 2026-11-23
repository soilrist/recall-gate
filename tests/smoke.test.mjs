import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const root = new URL('../site/', import.meta.url);

test('index.html 이 있고 제목이 Recall Gate', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  assert.match(html, /<title>Recall Gate<\/title>/);
});

test('런타임 사본이 있다', async () => {
  await access(new URL('runtime/index.js', root));
  await access(new URL('runtime/LICENSE.txt', root));
});
