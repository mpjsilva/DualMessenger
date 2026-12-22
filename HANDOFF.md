# Passagem do projeto para outro agente

Estado em 22/12/2026. Leia este arquivo e depois o `README.md`, que descreve o produto, a estrutura do código e as limitações.

## 1. O projeto

Dual Messenger é um app Electron para Linux e Windows. Ele abre várias contas de WhatsApp Web e Telegram Web em abas, cada uma com sessão própria. Também transcreve áudios localmente (whisper.cpp) e roda userscripts. A interface, os comentários e os commits são em português.

| Item | Valor |
|---|---|
| Repositório | `mpjsilva/DualMessenger` (público) |
| Branch de trabalho | `claude/affectionate-rubin-3kmfup` |
| Pull request | https://github.com/mpjsilva/DualMessenger/pull/1, aberto para `main` |
| Versão no código | 0.2.11 |
| Última release publicada | v0.1.24 |
| Motor | Electron 45.8.2 (Chromium 156), electron-builder 26.18.1 |

## 2. Começar

```bash
git clone https://github.com/mpjsilva/DualMessenger.git
cd DualMessenger
git checkout claude/affectionate-rubin-3kmfup
npm install
npm test
```

O esperado são 92 testes aprovados. Para abrir o app, use `npm start`. Para testar sem tocar nos dados reais, defina `DM_DATA_DIR` com uma pasta vazia.

Em servidor sem tela, este comando salva uma imagem da barra e fecha o app:

```bash
DM_DATA_DIR=/tmp/dm-teste DM_SHOT=/tmp/dm-barra.png npx electron . --no-sandbox --ozone-platform=headless --disable-gpu
```

As outras variáveis `DM_SHOT_*` (menu, painel, tema, destaques) estão no fim de `src/main.js`.

## 3. O que o dono do projeto pediu

- Só WhatsApp e Telegram. As outras funções de navegação foram removidas a pedido.
- Visual Liquid Glass, seguindo o manual de design do Portal de Cursos. Os valores usados estão em `ui/styles.css`.
- **Compilar na VPS, não no computador pessoal.** Até aqui, a compilação foi feita no contêiner na nuvem; o dono não confirmou se era essa a "VPS".
- Foco no RPM, instalado por cima da versão anterior no Fedora com KDE.
- Barra e páginas transparentes sobre as janelas de trás: feito e depois **desfeito a pedido**.
- Hibernar abas para poupar memória: descartado, porque perderia notificações.

## 4. O que já foi feito desde a 0.1.24

| Commit | Conteúdo |
|---|---|
| `c82a897` | Navegação só do WhatsApp e do Telegram, Electron 45.8.2, correções do RPM |
| `e04d308` | Interface em Liquid Glass |
| `c05d49e` | Remove contas de serviços antigos; menu "+" mais transparente |
| `b5c3e34` | Versão 0.2.9; RPM sem links de build-id |
| `241ded3` | README e Manual do app |
| `cec1780`, `0b850fc` | Transparência, revertida em `f799734` e `95b3f5c` |
| `c8c2425` | Zoom por teclado e por Ctrl + rolagem |
| `d2ada97` | Correção dos destaques apagados (abaixo) |
| `76fb2fd` | Versão 0.2.10 |
| `c573ebe` | Versão 0.2.11: Opções › Acessibilidade; zoom no README e no Manual |

**Defeito dos destaques.** O commit `c05d49e` filtrava os destaques por `f.service`, campo que eles não têm. O app apagava todos os destaques a cada abertura e regravava o `state.json` sem eles. O filtro agora usa a conta (`f.accountId`). Foi conferido no app real: antes, os destaques sumiam; depois, fica o da conta válida e sai o da conta removida. Não há teste automático para isso.

**Todos os pacotes 0.2.9 têm esse defeito.** Não os publique. A 0.2.10 é a primeira com a correção, conferida também no app extraído do RPM. Os destaques já apagados não voltam com a correção.

**Zoom (Opções › Acessibilidade).** Os botões −, + e Restaurar mudam o zoom das conversas de 50% a 250%, em passos de 10%. O valor vale para todas as contas e fica em `preferencias.json` (`zoom`). A barra e as Opções não mudam de tamanho.

- Botões, teclado e rolagem passam por `aplicarZoom`, em `src/main.js`, que aplica, salva e atualiza a tela.
- Os botões usam o canal `zoom:mudar`, com 1, -1 ou 0 (restaurar). `renderZoom`, em `ui/app.js`, mostra o valor e trava os botões nos limites.
- As teclas são lidas em `src/atalhos.js`. A rolagem é captada por um script na página (`PAGINA_ZOOM_RODA`), que avisa o app pelo console.

**O que foi conferido na 0.2.11.** No app aberto pelo código, com duas contas e nos temas claro e escuro: botões, limites, Restaurar, valor salvo e atalho com Opções aberta. A rolagem foi conferida na 0.2.10 e não mudou. O app extraído do RPM 0.2.11 abre, mostra a seção Acessibilidade e mantém os destaques; os botões não foram clicados nele.

## 5. Pendências, em ordem

1. **Conferir o zoom nos sites reais.** Botões, atalhos e rolagem foram testados no app com páginas locais no lugar do WhatsApp e do Telegram. O dono recebeu o RPM 0.2.11, mas ainda não confirmou a instalação nem o resultado.
2. **Gerar o AppImage e o .deb da 0.2.11.** Só o RPM foi gerado e entregue ao dono (SHA-256 `4036d2184c5ad4e48621df08fb6b6bf6e7c350024b0f4ec97dd5f6815f5ba87e`). Para publicar, compile os três juntos. Suba a versão a cada pacote de teste novo: o `dnf install` não troca pacotes de mesma versão.
3. **Publicar a release** (seção 7).

Sem prazo, deixados de lado pelo dono:

- Aba fechada e reaberta que volta a pedir o QR code. A causa não foi encontrada.
- Uso de memória (seção 8).
- Instalador do Windows da versão nova (`npm run dist:win:docker`).
- Imagens de `docs/prints/`: as de Opções foram feitas antes da seção Acessibilidade.

## 6. Gerar os pacotes

Precisa do `rpmbuild` instalado.

```bash
npm test
npm run dist
npm run sha256
```

Para gerar só o RPM, troque o `npm run dist` por:

```bash
npx electron-builder --linux rpm --publish never && node scripts/limpar-dist.js
```

Os arquivos saem em `dist/<versão>/`, pasta fora do git. Confira se o RPM não tem links de build-id; o resultado deve ser 0:

```bash
rpm -qlp dist/0.2.11/DualMessenger-0.2.11.rpm | grep -c build-id
```

Para instalar o RPM no Fedora:

```bash
sudo dnf install ./DualMessenger-0.2.11.rpm
```

Se a mesma versão já estiver instalada, use `sudo dnf reinstall` no lugar de `install`. Compare o SHA-256 antes de instalar: já houve confusão entre pacotes com o mesmo nome.

## 7. Publicar no GitHub

Não há tag nem release da 0.2.9 em diante no GitHub. A sessão anterior recebeu erro 403 ao enviar tags e ao criar releases. Era um limite daquele ambiente, não do repositório. Quem publicar precisa de uma credencial com permissão de escrita, ou o dono faz pela página do GitHub.

1. Tenha a autorização do dono para publicar e, se for o caso, para fazer o merge do PR.
2. Gere os pacotes a partir do commit que receberá a tag.
3. Crie a tag `v<versão>` nesse commit e envie.
4. Crie a release com o AppImage, o .deb, o .rpm, os três `.sha256` e o `latest-linux.yml`.

O `latest-linux.yml` é obrigatório: o atualizador automático do app lê esse arquivo na release. Ele precisa ser da mesma compilação dos pacotes. O README já aponta para a 0.2.11 na página de Releases, então os links só valem depois da publicação.

## 8. O que já se sabe

- **Build-id no RPM.** Apps Electron com os mesmos binários disputam `/usr/lib/.build-id`; houve conflito com o `orca-ide`. A opção que resolve é `--rpm-rpmbuild-define=_build_id_links none`, em `package.json`. O fpm recusa a grafia `--rpmbuild-define`.
- **`console-message`.** No Electron 45, o evento entrega um objeto com `.message`; os argumentos separados estão obsoletos.
- **Estado salvo.** `openTabs` é uma lista de ids, não de objetos. Os destaques têm só `id`, `accountId` e `nome`.
- **Ctrl+0** não é atalho: um teste existente exige isso.
- **Transparência no Linux.** O `backdrop-filter` não desfoca as janelas atrás do app.
- **Memória.** Com 4 contas em branco, foram 1104 MB, ou 1015 MB com `--disable-gpu`. Com 4 contas reais, o dono viu 1,5 GiB. Congelar a página não reduziu a memória e atrasou mensagens em até 19 s.
- **Sites reais.** O WhatsApp e o Telegram estavam bloqueados no ambiente anterior. Nada da 0.2.9 em diante foi testado neles pelo agente.

## 9. Testar sem acesso aos sites

Se o WhatsApp e o Telegram estiverem bloqueados, dá para abrir o app real com páginas locais no lugar deles:

1. Crie uma pasta de dados com um `state.json` que tenha uma conta de teste, com `id` `teste001` e `partition` `persist:conta-teste001`:

```json
{"accounts":[{"id":"teste001","service":"whatsapp","name":"Teste","partition":"persist:conta-teste001"}],"openTabs":["teste001"],"favoritas":[],"tema":"auto"}
```

2. Fora do repositório, crie um script que troca o site e depois carrega o app (ajuste o caminho do `require`):

```js
const { app, session, webContents } = require('electron');
app.whenReady().then(() => {
  session.fromPartition('persist:conta-teste001').protocol.handle('https', () =>
    new Response('<title>t</title><body>oi</body>', { headers: { 'content-type': 'text/html' } }));
});
require('/caminho/do/DualMessenger/src/main.js');
app.whenReady().then(async () => {
  await new Promise((r) => setTimeout(r, 4000));
  // webContents.getAllWebContents() devolve a interface (file://) e as contas (https://).
  // Use executeJavaScript, sendInputEvent e capturePage para agir e conferir.
  app.exit(0);
});
```

3. Rode a partir da pasta do projeto, com uma tela virtual:

```bash
DM_DATA_DIR=/tmp/dm-teste xvfb-run -a npx electron /tmp/teste.js --no-sandbox --ozone-platform=x11 --disable-gpu
```

O modo `--ozone-platform=headless` só serve junto com `DM_SHOT`. Sem ele, o app tenta criar o ícone da bandeja e cai por falta de tela.

## 10. Cuidados

- O repositório é público. Não inclua e-mail, nomes de máquinas, caminhos pessoais nem credenciais.
- Trabalhe no branch acima e não envie direto para `main`.
- Peça autorização antes de publicar releases, fazer merge ou agir no computador do dono.
- Teste no Electron real o que mexe em `src/main.js`: os testes unitários não cobrem esse arquivo, e o defeito dos destaques passou por eles.
