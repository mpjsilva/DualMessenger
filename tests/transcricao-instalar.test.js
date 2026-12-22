'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { criarInstalador, caminhos, mensagemFalhaFerramentas } = require('../src/transcricao-instalar');
const { pastaTemp } = require('./ajuda');

function pastas() {
  return {
    dataDir: pastaTemp('dm-inst-dados-'),
    appDir: pastaTemp('dm-inst-app-'),
  };
}

test('caminhos ficam dentro da pasta de dados do app', () => {
  const c = caminhos('/dados', '/app');
  assert.equal(c.whisperBin, path.join('/dados', 'whisper.cpp', 'build', 'bin', 'whisper-cli'));
  assert.equal(c.modelo, path.join('/dados', 'modelos', 'ggml-small.bin'));
  assert.equal(c.config, path.join('/dados', 'transcricao.json'));
  assert.equal(c.ffmpegDoProjeto, path.join('/app', 'vendor', 'bin', 'ffmpeg'));
});

test('sem nada instalado, o estado diz que não está pronto', () => {
  const { dataDir, appDir } = pastas();
  const e = criarInstalador({ dataDir, appDir }).estado();
  assert.equal(e.pronto, false);
  assert.equal(e.whisper, false);
  assert.equal(e.modelo, false);
});

test('whisper-cli e modelo presentes são reconhecidos', () => {
  const { dataDir, appDir } = pastas();
  const c = caminhos(dataDir, appDir);
  fs.mkdirSync(path.dirname(c.whisperBin), { recursive: true });
  fs.writeFileSync(c.whisperBin, '');
  fs.mkdirSync(path.dirname(c.modelo), { recursive: true });
  fs.writeFileSync(c.modelo, '');
  const e = criarInstalador({ dataDir, appDir }).estado();
  assert.equal(e.whisper, true);
  assert.equal(e.modelo, true);
});

test('falha das ferramentas: pedido cancelado (pkexec 126) diz que não teve permissão', () => {
  const m = mensagemFalhaFerramentas(Object.assign(new Error('x'), { code: 126, ultima: '' }), ['git']);
  assert.equal(m, 'a instalação das ferramentas foi cancelada ou não tem permissão');
});

test('falha das ferramentas: outro erro mostra o motivo do dnf', () => {
  const erro = Object.assign(new Error('x'), { code: 1, ultima: 'Error: Unable to find a match: git2' });
  assert.equal(mensagemFalhaFerramentas(erro, ['git']), 'a instalação das ferramentas falhou: Error: Unable to find a match: git2');
});

test('falha das ferramentas: sem o ffmpeg no Fedora, sugere o RPM Fusion', () => {
  const erro = Object.assign(new Error('x'), { code: 1, ultima: 'No match for argument: ffmpeg' });
  const m = mensagemFalhaFerramentas(erro, ['git', 'ffmpeg']);
  assert.match(m, /RPM Fusion/);
  assert.doesNotMatch(mensagemFalhaFerramentas(erro, ['git']), /RPM Fusion/);
});
