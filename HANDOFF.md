# Passagem do projeto para outro agente

Estado em 22/12/2026. Leia este arquivo e depois o `README.md`, que descreve o produto, a estrutura do código e as limitações.

## 1. O projeto

Dual Messenger é um app Electron para Linux e Windows. Ele abre várias contas de WhatsApp Web e Telegram Web em abas, cada uma com sessão própria. Também transcreve áudios localmente (whisper.cpp) e roda userscripts. A interface, os comentários e os commits são em português.

| Item | Valor |
|---|---|
| Repositório | `mpjsilva/DualMessenger` (público) |
| Branch de trabalho | `claude/affectionate-rubin-3kmfup` |
| Pull request | https://github.com/mpjsilva/DualMessenger/pull/1, aberto para `main` |
| Versão no código | 0.2.10 |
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

**Defeito dos destaques.** O commit `c05d49e` filtrava os destaques por `f.service`, campo que eles não têm. O app apagava todos os destaques a cada abertura e regravava o `state.json` sem eles. O filtro agora usa a conta (`f.accountId`). Foi conferido no app real: antes, os destaques sumiam; depois, fica o da conta válida e sai o da conta removida. Não há teste automático para isso.

**Todos os pacotes 0.2.9 têm esse defeito.** Não os publique. A 0.2.10 é a primeira com a correção, conferida também no app extraído do RPM. Os destaques já apagados não voltam com a correção.

## 5. Pendências, em ordem

1. **Gerar o AppImage e o .deb da 0.2.10.** Só o RPM foi gerado e entregue ao dono (SHA-256 `facec8e26421220a12356b1bd0dd98fe42ccd41c1ef3d9e685d08d2ef8a22841`). Para publicar, compile os três juntos. Suba a versão a cada pacote de teste novo: o `dnf install` não troca pacotes de mesma versão.
2. **Acessibilidade na interface.** O pedido foi uma funcionalidade de "Acessibilidade" para aumentar e diminuir o zoom, com os atalhos como comando adicional. Só os atalhos existem. Falta a seção em Opções, com botões de −, + e o valor atual. Pontos de partida: `aplicarZoom` e `prefs.zoom` em `src/main.js`, `snapshot()`, `src/preload.js`, `ui/index.html` e `ui/app.js`.
3. **Conferir o zoom nos sites reais.** No app, com uma página local no lugar do WhatsApp, Ctrl + `=`, Ctrl + `-` e Ctrl + rolagem mudaram o tamanho da página e a preferência foi salva. Falta conferir no WhatsApp e no Telegram.
4. **Documentar o zoom** no `README.md` (tabela de controles) e no Manual (`ui/index.html`, bloco Atalhos).
5. **Publicar a release** (seção 7).

Sem prazo, deixados de lado pelo dono:

- Aba fechada e reaberta que volta a pedir o QR code. A causa não foi encontrada.
- Uso de memória (seção 8).
- Instalador do Windows da versão nova (`npm run dist:win:docker`).

## 6. Gerar os pacotes

Precisa do `rpmbuild` instalado.

```bash
npm test
npm run dist
npm run sha256
```

Os arquivos saem em `dist/<versão>/`, pasta fora do git. Confira se o RPM não tem links de build-id; o resultado deve ser 0:

```bash
rpm -qlp dist/0.2.10/DualMessenger-0.2.10.rpm | grep -c build-id
```

Para instalar o RPM no Fedora:

```bash
sudo dnf install ./DualMessenger-0.2.10.rpm
```

Se a mesma versão já estiver instalada, use `sudo dnf reinstall` no lugar de `install`. Compare o SHA-256 antes de instalar: já houve confusão entre pacotes com o mesmo nome.

## 7. Publicar no GitHub

Não há tag nem release da 0.2.9 ou da 0.2.10 no GitHub. A sessão anterior recebeu erro 403 ao enviar tags e ao criar releases. Era um limite daquele ambiente, não do repositório. Quem publicar precisa de uma credencial com permissão de escrita, ou o dono faz pela página do GitHub.

1. Tenha a autorização do dono para publicar e, se for o caso, para fazer o merge do PR.
2. Gere os pacotes a partir do commit que receberá a tag.
3. Crie a tag `v<versão>` nesse commit e envie.
4. Crie a release com o AppImage, o .deb, o .rpm, os três `.sha256` e o `latest-linux.yml`.

O `latest-linux.yml` é obrigatório: o atualizador automático do app lê esse arquivo na release. Ele precisa ser da mesma compilação dos pacotes. O README já aponta para a 0.2.10 na página de Releases, então os links só valem depois da publicação.

## 8. O que já se sabe

- **Build-id no RPM.** Apps Electron com os mesmos binários disputam `/usr/lib/.build-id`; houve conflito com o `orca-ide`. A opção que resolve é `--rpm-rpmbuild-define=_build_id_links none`, em `package.json`. O fpm recusa a grafia `--rpmbuild-define`.
- **`console-message`.** No Electron 45, o evento entrega um objeto com `.message`; os argumentos separados estão obsoletos.
- **Estado salvo.** `openTabs` é uma lista de ids, não de objetos. Os destaques têm só `id`, `accountId` e `nome`.
- **Ctrl+0** não é atalho: um teste existente exige isso.
- **Transparência no Linux.** O `backdrop-filter` não desfoca as janelas atrás do app.
- **Memória.** Com 4 contas em branco, foram 1104 MB, ou 1015 MB com `--disable-gpu`. Com 4 contas reais, o dono viu 1,5 GiB. Congelar a página não reduziu a memória e atrasou mensagens em até 19 s.
- **Sites reais.** O WhatsApp e o Telegram estavam bloqueados no ambiente anterior. Nada da 0.2.9 nem da 0.2.10 foi testado neles pelo agente.

## 9. Cuidados

- O repositório é público. Não inclua e-mail, nomes de máquinas, caminhos pessoais nem credenciais.
- Trabalhe no branch acima e não envie direto para `main`.
- Peça autorização antes de publicar releases, fazer merge ou agir no computador do dono.
- Teste no Electron real o que mexe em `src/main.js`: os testes unitários não cobrem esse arquivo, e o defeito dos destaques passou por eles.
