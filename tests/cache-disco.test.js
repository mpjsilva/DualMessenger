'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { limparCaches } = require('../src/cache-disco');
const { pastaTemp } = require('./ajuda');

test('limparCaches apaga só os caches acima do limite, nunca o login nem as mensagens', async () => {
  const raiz = pastaTemp('dm-teste-cache-');
  const criar = (caminho, bytes) => {
    fs.mkdirSync(path.dirname(path.join(raiz, caminho)), { recursive: true });
    fs.writeFileSync(path.join(raiz, caminho), Buffer.alloc(bytes));
  };
  criar('conta-a/Cache/Cache_Data/x', 60);
  criar('conta-a/Cache/Cache_Data/y', 60);
  criar('conta-a/Code Cache/js/x', 10);
  criar('conta-a/IndexedDB/mensagens', 500);
  criar('conta-a/Cookies', 500);
  criar('conta-b/Code Cache/wasm/x', 500);
  await limparCaches(raiz, 100);
  const existe = (c) => fs.existsSync(path.join(raiz, c));
  assert.equal(existe('conta-a/Cache'), false);
  assert.equal(existe('conta-b/Code Cache'), false);
  for (const c of ['conta-a/Code Cache/js/x', 'conta-a/IndexedDB/mensagens', 'conta-a/Cookies']) assert.ok(existe(c), c);
});

test('limparCaches não falha sem a pasta de contas (primeira abertura)', async () => {
  await limparCaches(path.join(pastaTemp('dm-teste-cache-'), 'Partitions'));
});
