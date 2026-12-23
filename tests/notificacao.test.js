'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const FONTE = fs.readFileSync(path.join(__dirname, '..', 'src', 'preload-notificacao.js'), 'utf8');

// Roda o preload numa página falsa e devolve o que o site veria.
function abrir(endereco) {
  const criadas = [];
  const enviados = [];
  const aoWorker = [];
  class Notification extends EventTarget {
    static permission = 'granted';
    constructor(titulo, opcoes = {}) {
      super();
      Object.assign(this, { titulo, opcoes, fechada: false });
      criadas.push(this);
    }
    close() { this.fechada = true; this.dispatchEvent(new Event('close')); }
  }
  class ServiceWorkerRegistration { showNotification() {} getNotifications() {} }
  class ServiceWorker { postMessage(m) { aoWorker.push(m); } }
  const pagina = { Notification, ServiceWorkerRegistration, ServiceWorker, location: new URL(endereco), navigator: {} };
  pagina.window = pagina;
  pagina.require = () => ({
    contextBridge: { executeInMainWorld: ({ func, args }) => func(...args) },
    ipcRenderer: { send: (...a) => enviados.push(a) },
  });
  vm.runInNewContext(FONTE, pagina);
  return { pagina, criadas, enviados, aoWorker, registro: new ServiceWorkerRegistration(), worker: new ServiceWorker() };
}
const WA = 'https://web.whatsapp.com/';
const TG = 'https://web.telegram.org/a/';

test('a tag não vai para o sistema e a mensagem nova fecha a anterior de mesma tag', () => {
  const { pagina, criadas } = abrir(WA);
  const n = new pagina.Notification('Maria', { body: 'um', tag: 'c1' });
  new pagina.Notification('Maria', { body: 'dois', tag: 'c1' });
  new pagina.Notification('João', { body: 'três', tag: 'c2' });
  assert.ok(criadas.every((c) => !('tag' in c.opcoes)));
  assert.deepEqual(criadas.map((c) => c.fechada), [true, false, false]);
  assert.equal(n.tag, 'c1');
  assert.ok(n instanceof pagina.Notification);
  assert.equal(pagina.Notification.permission, 'granted');
});

test('repetição vazia logo depois mantém a notificação que tem texto', () => {
  const { pagina, criadas } = abrir(WA);
  new pagina.Notification('Maria', { body: 'oi', tag: 'c1' });
  new pagina.Notification('Maria', { tag: 'c1' });
  assert.equal(criadas.length, 1);
  assert.equal(criadas[0].fechada, false);
});

test('WhatsApp: a notificação do registro vira comum, e o clique leva o nome da conversa', async () => {
  const { criadas, enviados, registro } = abrir(WA);
  await registro.showNotification('Maria', { body: 'oi', tag: 'c1' });
  assert.equal(criadas.length, 1);
  assert.equal((await registro.getNotifications({ tag: 'c1' })).length, 1);
  assert.equal((await registro.getNotifications({ tag: 'c2' })).length, 0);
  criadas[0].dispatchEvent(new Event('click'));
  assert.deepEqual(enviados, [['conta:focar', 'Maria']]);
});

test('Telegram: sem as funções do registro, o site cai no Notification comum', () => {
  const { pagina, criadas, enviados, aoWorker, registro, worker } = abrir(TG);
  assert.equal('showNotification' in registro, false);
  assert.equal('getNotifications' in registro, false);
  worker.postMessage({ type: 'closeMessageNotifications' });
  worker.postMessage({ type: 'clientReady' });
  assert.deepEqual(aoWorker, [{ type: 'clientReady' }]);
  new pagina.Notification('Grupo', { body: 'oi', tag: '10' });
  criadas[0].dispatchEvent(new Event('click'));
  assert.deepEqual(enviados, [['conta:focar', '']]); // o próprio Telegram abre a conversa
});

test('outros sites ficam como estavam', () => {
  const { pagina, criadas, registro } = abrir('https://exemplo.com/');
  new pagina.Notification('x', { tag: 'c1' });
  assert.equal(criadas[0].opcoes.tag, 'c1');
  assert.equal('showNotification' in registro, true);
});

test('Telegram A: o total de não lidas vai para o app; no WhatsApp vale o título', () => {
  const { pagina, enviados } = abrir(TG);
  pagina.navigator.setAppBadge(1);
  assert.deepEqual(enviados, [['conta:naoLidas', 1]]);
  assert.equal(abrir(WA).pagina.navigator.setAppBadge, undefined);
});
