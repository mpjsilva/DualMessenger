'use strict';

// Notificações do WhatsApp e do Telegram Web. Roda antes dos scripts do site e troca o Notification
// da página por um que:
// - avisa o app do clique, para ele trazer a janela e abrir a conta;
// - não repassa "tag" ao sistema: no Electron para Linux, repetir a tag desliga o clique, fecha a
//   notificação de outra conta e, no KDE, atualiza sem mostrar uma notificação que já saiu da tela.
// Trata também as do service worker, que o Electron aceita e descarta em silêncio (ver "registro").
const { contextBridge, ipcRenderer } = require('electron');

const SITES = ['web.whatsapp.com', 'web.telegram.org'];

// Executada no mundo principal da página: não pode usar nada de fora dela além dos argumentos.
function instalar(focar, contar, telegramA) {
  // O Telegram Web A informa aqui o total de não lidas. O título não serve: ele só mostra o número se a
  // conta já tinha alguma não lida quando o usuário saiu dela.
  if (telegramA) navigator.setAppBadge = async (total) => { contar(total); };
  if (typeof Notification !== 'function') return;
  const Original = Notification;
  const porTag = new Map(); // tag do site -> { n, corpo, quando } da última notificação
  const doRegistro = new Set(); // as que o site criou por registration.showNotification

  // Se ela ainda estiver carregando o ícone, close() não faz nada: fecha assim que aparecer.
  const fechar = (n) => { n.addEventListener('show', () => n.close()); n.close(); };

  function criar(titulo, opcoes, peloRegistro) {
    const { tag, renotify, actions, ...resto } = opcoes || {};
    const chave = tag == null ? '' : String(tag);
    const corpo = resto.body == null ? '' : String(resto.body);
    const anterior = chave ? porTag.get(chave) : null;
    // Repetição vazia logo depois da mensagem: mantém a que tem o texto.
    if (anterior && anterior.corpo && !corpo && Date.now() - anterior.quando < 5000) return anterior.n;

    const n = new Original(titulo, resto);
    Object.defineProperty(n, 'tag', { value: chave });
    if (anterior) fechar(anterior.n);
    if (chave) porTag.set(chave, { n, corpo, quando: Date.now() });
    if (peloRegistro) doRegistro.add(n);
    const esquecer = () => {
      doRegistro.delete(n);
      if (chave && porTag.get(chave)?.n === n) porTag.delete(chave);
    };
    n.addEventListener('close', esquecer);
    n.addEventListener('click', () => {
      esquecer();
      // Pelo registro, o site só saberia do clique no service worker, que o Electron não avisa:
      // o app abre a conversa pelo nome.
      focar(peloRegistro ? String(titulo) : '');
    });
    return n;
  }

  function DMNotification(titulo, opcoes) {
    if (!new.target) return Original(titulo, opcoes); // chamada sem new: mesmo erro do original
    if (!arguments.length) return new Original();
    return criar(titulo, opcoes, false);
  }
  // Herda protótipo e estáticos (permission, requestPermission), então instanceof continua valendo.
  DMNotification.prototype = Original.prototype;
  Object.setPrototypeOf(DMNotification, Original);
  window.Notification = DMNotification;

  const registro = window.ServiceWorkerRegistration && window.ServiceWorkerRegistration.prototype;
  if (!registro) return;
  if (telegramA) {
    // O Telegram Web A pede a notificação ao service worker dele, fora do alcance da página. Sem estas
    // funções, ele mesmo usa o Notification comum, cujo clique abre a conversa.
    delete registro.showNotification;
    delete registro.getNotifications;
    // Pedido para o service worker fechar notificações: ele não mostrou nenhuma, e getNotifications()
    // nunca responde no Electron, o que prenderia um lock que o Telegram usa até para sair da conta.
    const enviar = window.ServiceWorker.prototype.postMessage;
    window.ServiceWorker.prototype.postMessage = function (mensagem, ...outros) {
      if (mensagem && mensagem.type === 'closeMessageNotifications') return undefined;
      return enviar.call(this, mensagem, ...outros);
    };
    return;
  }
  registro.showNotification = async function (titulo, opcoes) { criar(titulo, opcoes, true); };
  registro.getNotifications = async function (filtro) {
    const tag = filtro && filtro.tag ? String(filtro.tag) : '';
    return [...doRegistro].filter((n) => !tag || n.tag === tag);
  };
}

if (SITES.includes(location.hostname)) {
  contextBridge.executeInMainWorld({
    func: instalar,
    args: [
      (conversa) => ipcRenderer.send('conta:focar', conversa),
      (total) => ipcRenderer.send('conta:naoLidas', total),
      location.hostname === 'web.telegram.org' && location.pathname.startsWith('/a'),
    ],
  });
}
