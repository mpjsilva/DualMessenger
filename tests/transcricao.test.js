'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildFfmpegArgs, buildWhisperArgs, parseWhisperJson, transcreverArquivo } = require('../src/transcricao');
const { pastaTemp } = require('./ajuda');

test('buildFfmpegArgs converte para WAV mono 16 kHz', () => {
  const args = buildFfmpegArgs('/a/entrada.ogg', '/t/saida.wav');
  assert.ok(args.includes('-ar') && args[args.indexOf('-ar') + 1] === '16000');
  assert.ok(args.includes('-ac') && args[args.indexOf('-ac') + 1] === '1');
  assert.equal(args.at(-1), '/t/saida.wav');
  assert.equal(args[args.indexOf('-i') + 1], '/a/entrada.ogg');
});

test('buildWhisperArgs usa português por padrão e gera JSON', () => {
  const args = buildWhisperArgs({ model: '/m.bin', wav: '/t/a.wav', outPrefix: '/t/saida' });
  assert.equal(args[args.indexOf('-l') + 1], 'pt');
  assert.ok(args.includes('-oj'));
  assert.equal(args[args.indexOf('-of') + 1], '/t/saida');
  assert.equal(args[args.indexOf('-m') + 1], '/m.bin');
  assert.equal(args[args.indexOf('-mc') + 1], '0'); // sem isto, áudios de mais de 1 min perdem o fim
});

test('buildWhisperArgs reduz a janela só nos áudios curtos', () => {
  const janela = (segundos) => {
    const args = buildWhisperArgs({ model: '/m.bin', wav: '/t/a.wav', outPrefix: '/t/saida', segundos });
    return args.includes('-ac') ? args[args.indexOf('-ac') + 1] : null;
  };
  assert.equal(janela(6), '400');
  assert.equal(janela(27.9), '1495');
  assert.equal(janela(28), null);
  assert.equal(janela(98), null);
});

test('parseWhisperJson junta os segmentos e devolve o idioma', () => {
  const json = {
    result: { language: 'pt' },
    transcription: [
      { text: ' Por isso que vir e mexe, ' },
      { text: 'eu abro os consórnios um pouquinho.' },
    ],
  };
  const r = parseWhisperJson(JSON.stringify(json));
  assert.equal(r.idioma, 'pt');
  assert.equal(r.texto, 'Por isso que vir e mexe, eu abro os consórnios um pouquinho.');
});

test('parseWhisperJson lida com áudio sem fala', () => {
  const r = parseWhisperJson({ result: { language: 'pt' }, transcription: [] });
  assert.equal(r.texto, '');
});

// whisper-cli falso: escreve o texto aos poucos na saída, como o real, e grava o JSON no fim.
function preparar() {
  const pasta = pastaTemp('dm-teste-parciais-');
  const falso = path.join(pasta, 'whisper-falso');
  fs.writeFileSync(falso, `#!${process.execPath}
const fs = require('node:fs');
const a = process.argv.slice(2);
process.stdout.write('\\n Olá,');
setTimeout(() => {
  process.stdout.write(' mundo.\\n');
  fs.writeFileSync(a[a.indexOf('-of') + 1] + '.json', JSON.stringify({ result: { language: 'pt' }, transcription: [{ text: ' Olá,' }, { text: ' mundo.' }] }));
}, 200);
`);
  fs.chmodSync(falso, 0o755);
  const modelo = path.join(pasta, 'modelo.bin');
  fs.writeFileSync(modelo, 'x');
  const entrada = path.join(pasta, 'audio.wav');
  fs.writeFileSync(entrada, 'x');
  return { entrada, config: { whisper: falso, model: modelo } };
}

test('transcreverArquivo entrega o texto parcial conforme o whisper escreve', async () => {
  const { entrada, config } = preparar();
  const parciais = [];
  const r = await transcreverArquivo(entrada, config, { onParcial: (t) => parciais.push(t) });
  assert.deepEqual(parciais, ['Olá,', 'Olá, mundo.']);
  assert.deepEqual(r, { texto: 'Olá, mundo.', idioma: 'pt' });
});

test('erro no onParcial não interrompe a transcrição', async () => {
  const { entrada, config } = preparar();
  const r = await transcreverArquivo(entrada, config, { onParcial: () => { throw new Error('página fechada'); } });
  assert.equal(r.texto, 'Olá, mundo.');
});

test('ffmpeg ignora a faixa de vídeo (-vn) e extrai só o áudio', () => {
  const args = buildFfmpegArgs('video.mp4', 'audio.wav');
  assert.ok(args.includes('-vn'));
  assert.equal(args.indexOf('-vn') > args.indexOf('-i'), true);
});

test('ffmpeg: o limite corta o áudio nos primeiros N segundos (prévia de vídeo)', () => {
  const com = buildFfmpegArgs('v.mp4', 'a.wav', 60);
  assert.deepEqual(com.slice(com.indexOf('-t'), com.indexOf('-t') + 2), ['-t', '60']);
  assert.equal(buildFfmpegArgs('v.mp4', 'a.wav').includes('-t'), false);
});
