'use strict';

// Transcrição de áudio local: converte o áudio com ffmpeg (WAV mono 16 kHz) e transcreve
// com whisper.cpp (whisper-cli), que lê janelas de 30 segundos. Nada sai do computador.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

// limite: só os primeiros N segundos (prévia de vídeo).
function buildFfmpegArgs(input, output, limite = null) {
  const corte = limite ? ['-t', String(limite)] : [];
  return ['-y', '-loglevel', 'error', '-i', input, '-vn', ...corte, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', output];
}

function buildWhisperArgs({ model, wav, outPrefix, language = 'pt', threads = 4, segundos = 30 }) {
  const janela = Math.ceil(segundos * 50) + 100; // o whisper usa 50 posições por segundo; 100 (2 s) de folga
  return [
    '-m', model,
    '-f', wav,
    '-l', language,
    '-t', String(threads),
    '-bs', '1', '-bo', '1', // busca simples: bem mais rápida que a padrão (5 candidatos)
    '-mc', '0',     // sem o texto da janela anterior: com ele, a busca simples perde o fim de áudios longos
    ...(janela < 1500 ? ['-ac', String(janela)] : []), // áudio curto: não processa os 30 s inteiros (1500)
    '-nt',          // sem timestamps no texto
    '-oj',          // saída em JSON
    '-of', outPrefix,
  ];
}

// Lê o JSON gerado pelo whisper-cli e devolve só o texto e o idioma detectado.
function parseWhisperJson(json) {
  const data = typeof json === 'string' ? JSON.parse(json) : json;
  const segmentos = Array.isArray(data.transcription) ? data.transcription : [];
  const texto = segmentos.map((s) => String(s.text || '').trim()).filter(Boolean).join(' ').trim();
  return {
    texto,
    idioma: data.result && data.result.language ? data.result.language : null,
  };
}

function run(bin, args, aoEscrever = () => {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let erro = '';
    proc.stdout.setEncoding('utf8').on('data', aoEscrever);
    proc.stderr.on('data', (d) => { erro += d; });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      // 0xC0000135 (3221225781): uma DLL necessária não foi encontrada (no Windows, quase sempre o Visual C++).
      if (code === 3221225781) reject(new Error('faltam componentes do Windows (Visual C++). Abra Opções › Transcrição e toque em Preparar de novo'));
      else reject(new Error(`${path.basename(bin)} saiu com código ${code}: ${erro.trim().slice(-300)}`));
    });
  });
}

// Caminho com pasta (ex.: /usr/bin/ffmpeg) é conferido aqui; nome solto (ex.: ffmpeg) vem do PATH.
function caminhoConferido(valor) {
  return !valor.includes(path.sep) || fs.existsSync(valor);
}

// config: { ffmpeg, whisper, model, language?, threads? }
// opcoes.onParcial(texto): chamado a cada janela de 30 s transcrita, com o texto até ali (só para exibir).
// O texto final vem do JSON. Erro nesse callback não derruba a transcrição.
// Entrada .wav já tem que estar em 16 kHz mono (é o que o whisper.cpp usa); os demais formatos passam pelo ffmpeg.
async function transcreverArquivo(inputPath, config, opcoes = {}) {
  const ehWav = path.extname(inputPath).toLowerCase() === '.wav';
  const exigidos = [['whisper', config.whisper], ['model', config.model]];
  if (!ehWav) exigidos.push(['ffmpeg', config.ffmpeg]);
  for (const [nome, valor] of exigidos) {
    if (!valor || !caminhoConferido(valor)) {
      throw new Error(`transcrição não está pronta (${nome} não encontrado). Abra Opções › Transcrição e toque em Preparar.`);
    }
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dm-transcricao-'));
  try {
    const wav = path.join(tmp, 'audio.wav');
    if (ehWav) fs.copyFileSync(inputPath, wav);
    else {
      try {
        await run(config.ffmpeg, buildFfmpegArgs(inputPath, wav, opcoes.limiteSegundos));
      } catch (err) {
        // Vídeo sem faixa de áudio (ex.: GIF do WhatsApp): o ffmpeg não gera o WAV.
        if (/does not contain any stream|matches no streams|Output file #0 does not contain/i.test(err.message)) throw new Error('este vídeo não tem áudio');
        throw err;
      }
    }

    const outPrefix = path.join(tmp, 'saida');
    let parcial = '';
    await run(config.whisper, buildWhisperArgs({
      model: config.model,
      wav,
      outPrefix,
      language: config.language || 'pt',
      threads: config.threads || 4,
      segundos: fs.statSync(wav).size / 32000, // 16 kHz mono de 16 bits
    }), (saida) => {
      parcial += saida;
      const texto = parcial.replace(/\s+/g, ' ').trim();
      if (!texto || !opcoes.onParcial) return;
      try {
        opcoes.onParcial(texto);
      } catch {
        // a página pode ter fechado ou navegado: a transcrição segue até o fim
      }
    });
    return parseWhisperJson(fs.readFileSync(`${outPrefix}.json`, 'utf8'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

module.exports = { buildFfmpegArgs, buildWhisperArgs, parseWhisperJson, transcreverArquivo };
