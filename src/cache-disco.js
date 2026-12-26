'use strict';

const fsp = require('node:fs/promises');
const path = require('node:path');

const MB = 1024 * 1024;
const LIMITE_CACHE_HTTP = 150 * MB; // por conta; sem isto o Chromium usa até 1,25 GB em cada uma
const LIMPAR_ACIMA = 200 * MB;

async function tamanho(pasta) {
  let total = 0;
  for (const item of await fsp.readdir(pasta, { withFileTypes: true }).catch(() => [])) {
    const caminho = path.join(pasta, item.name);
    if (item.isDirectory()) total += await tamanho(caminho);
    else total += (await fsp.lstat(caminho).catch(() => ({ size: 0 }))).size;
  }
  return total;
}

// Apaga os caches do navegador que passaram do limite (o Electron não limita o "Code Cache").
// Só com as contas ainda fechadas. Login e mensagens ficam em outras pastas da partição.
async function limparCaches(pastaParticoes, limite = LIMPAR_ACIMA) {
  const contas = await fsp.readdir(pastaParticoes).catch(() => []);
  await Promise.all(contas.flatMap((conta) => ['Cache', 'Code Cache'].map(async (nome) => {
    const pasta = path.join(pastaParticoes, conta, nome);
    if (await tamanho(pasta) > limite) await fsp.rm(pasta, { recursive: true, force: true }).catch(() => {}); // arquivo preso: fica para a próxima abertura
  })));
}

module.exports = { LIMITE_CACHE_HTTP, limparCaches };
