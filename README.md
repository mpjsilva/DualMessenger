<p align="center">
  <img src="assets/icone.png" width="120" alt="Dual Messenger">
</p>

<h1 align="center">Dual Messenger</h1>

<p align="center">
  <b>WhatsApp Web e Telegram Web em abas, cada conta com o seu login</b>, e transcrição das mensagens de voz no próprio computador.<br>
  Feito com Electron, para Linux e Windows.
</p>

<p align="center">
  <img src="docs/prints/01-inicio.png" width="760" alt="Tela inicial do Dual Messenger">
</p>

<p align="center">
  <i>Prints com dados fictícios. A interface é a do app; as conversas são ilustrativas.</i>
</p>

---

## O que é

O Dual Messenger abre várias contas de WhatsApp Web e Telegram Web numa janela só, em abas. Cada conta tem a sua sessão: o WhatsApp pessoal e o do trabalho convivem sem misturar login, histórico ou cache.

Este é um **projeto de estudo de UI/UX**. A interface foi desenhada e refeita para praticar design de interação: abas, faixa de destaques, estados da transcrição, configurações em painel lateral e temas.

Versão atual: **0.2.16** · [Releases](https://github.com/mpjsilva/DualMessenger/releases) · [Desenvolvimento](#para-desenvolvedores)

## Principais diferenciais

| | Navegador comum | Dual Messenger |
|---|---|---|
| **Contas** | Abas misturadas numa só sessão, ou perfis separados em janelas diferentes | Cada conta tem sessão própria, com nome e serviço visíveis na aba |
| **Destaques** | Favoritos genéricos | Conversas do WhatsApp e do Telegram numa faixa abaixo das abas. A bolinha mostra o serviço (verde no WhatsApp, azul no Telegram) e acende quando a conta está aberta |
| **Mensagens de voz** | Só tocar o áudio | Botão **Transcrever**: o texto aparece aos poucos, a cada 30 segundos de áudio, e tudo roda no computador |
| **Userscripts** | Extensão à parte, uma por navegador | Arquivos `.user.js` importados direto nas contas, com a API do Tampermonkey (`GM_*`, `GM.*`, `@require`, `@resource`, `@connect`, menus). `@require` e `@resource` só de domínios que você cadastra |
| **Teclado** | Atalhos fixos do navegador | Ctrl+Tab, Ctrl+1 a Ctrl+9, Ctrl+R e Esc para trocar, recarregar e fechar as Opções |
| **Abas** | Reordenação por arrastar com prévia ao vivo: as outras abas deslizam para abrir espaço | Ctrl+1 a Ctrl+9 seguem a ordem da barra |

E mais:
- **Tema claro, escuro ou automático**, em **Opções › Aparência** ou pelo botão lua/sol da barra. O tema vale também para as páginas das contas, via `nativeTheme` do Electron.
- **Zoom das conversas**: em **Opções › Acessibilidade**, com Ctrl + rolagem ou com Ctrl + `+` e Ctrl + `-`.
- **Notificações**: as contas que não estão em uso avisam das mensagens novas, também com a janela na bandeja. Clicar na notificação traz a janela para frente e seleciona a conta que a enviou.
- **Manual no próprio app**, em **Opções › Manual**, e **Créditos** com as licenças de cada componente.
- **Ícone no menu de aplicativos (Linux)**: ao abrir, o app grava o ícone e um atalho em `~/.local/share`. No Windows, a instalação cria o atalho do menu Iniciar.
- **Navegação só do WhatsApp e do Telegram**: o app não abre outros sites. Links para fora abrem no navegador padrão do sistema; o menu de contexto copia o endereço.
- **Interface em Liquid Glass**: superfícies translúcidas com desfoque, seguindo o manual de design do projeto, com alternativas para quem ativa "reduzir transparência", "aumentar contraste" ou "reduzir movimento" no sistema.

## Telas

| | | |
|:-:|:-:|:-:|
| <img src="docs/prints/01-inicio.png" width="300"><br>Contas abertas e destaques | <img src="docs/prints/02-inicio-escuro.png" width="300"><br>Tema escuro | <img src="docs/prints/03-novo-servico.png" width="300"><br>Nova conta |
| <img src="docs/prints/04-transcricao.png" width="300"><br>Opções › Transcrição | <img src="docs/prints/05-destaques.png" width="300"><br>Opções › Destaques | <img src="docs/prints/06-userscripts.png" width="300"><br>Opções › Userscripts |
| <img src="docs/prints/07-aparencia-escuro.png" width="300"><br>Opções › Aparência | <img src="docs/prints/08-manual.png" width="300"><br>Manual no app | |

## Instalação

### Linux: AppImage (recomendado)

1. Baixe `DualMessenger-0.2.16.AppImage` na página de [Releases](https://github.com/mpjsilva/DualMessenger/releases) e confira o SHA-256 (está no arquivo `.sha256` ao lado).
2. Torne o arquivo executável e abra:

```bash
chmod +x DualMessenger-0.2.16.AppImage
./DualMessenger-0.2.16.AppImage
```

> Em distribuições recentes, o AppImage pede o FUSE 2 (pacote `fuse-libs` no Fedora, `libfuse2` no Debian e no Ubuntu). Sem ele, rode com `./DualMessenger-0.2.16.AppImage --appimage-extract-and-run`.

### Linux: Fedora, Debian, Ubuntu e derivados (.rpm e .deb)

Baixe o pacote da [página de Releases](https://github.com/mpjsilva/DualMessenger/releases) e confira o SHA-256 (arquivo `.sha256` ao lado).

```bash
# Fedora, RHEL e derivados
sudo dnf install ./DualMessenger-0.2.16.rpm

# Debian, Ubuntu e derivados
sudo apt install ./DualMessenger-0.2.16.deb
```

O pacote registra o app no menu de aplicativos. Para atualizar, instale a versão nova por cima da anterior.

### Windows 10 e 11

Baixe `DualMessenger-Setup-0.2.16.exe` na página de [Releases](https://github.com/mpjsilva/DualMessenger/releases), confira o SHA-256 (arquivo `.sha256` ao lado) e execute. Ele instala para todos os usuários, pede permissão de administrador e deixa escolher a pasta de instalação.

> O instalador não tem assinatura digital. Na primeira execução, o Windows pode mostrar um aviso do SmartScreen: clique em **Mais informações** e depois em **Executar assim mesmo**.

Nem o AppImage nem o instalador incluem o whisper.cpp, o modelo de voz ou o ffmpeg. O botão **Preparar**, descrito abaixo, instala o que falta: no Linux, compila o whisper.cpp; no Windows, baixa os binários prontos. Nos dois, depois baixa o modelo de voz.

### Pelo código-fonte (Linux ou Windows)

Precisa de Node.js com npm.

```bash
git clone https://github.com/mpjsilva/DualMessenger.git
cd DualMessenger
npm install
npm start
```

## Transcrição de mensagens de voz

1. Em **Opções › Transcrição**, toque em **Preparar** uma vez. O app baixa o modelo Whisper small (487 MB), que transcreve em português. No Linux, ele instala o que falta e compila o whisper.cpp, com código do GitHub. No Windows, baixa o `whisper-cli.exe` (whisper.cpp v1.8.2) e o `ffmpeg.exe` (FFmpeg 8.1, build LGPL) já prontos, conferindo o SHA-256 de cada um, sem compilar nada. O modelo vem do Hugging Face.
2. Depois, cada mensagem de voz do WhatsApp e do Telegram ganha o botão **Transcrever**. O texto aparece aos poucos, a cada 30 segundos de áudio, e a versão final substitui o texto parcial.
3. O resultado fica guardado no computador (`transcricoes.json`, na pasta de dados do app). Transcrever o mesmo áudio de novo usa o texto guardado.

> **Requisitos no Linux:** o **Preparar** instala `git`, `cmake`, `g++` e `ffmpeg` com o `dnf`, pedindo a senha do sistema só se algum faltar. No Fedora, o `ffmpeg` vem do RPM Fusion: ative-o antes. Em outras distribuições, instale esses quatro programas antes do Preparar.

> **Requisitos no Windows:** Windows 10 ou 11 de 64 bits, com espaço para o modelo (487 MB) e as ferramentas. Se faltar o Visual C++ (runtime da Microsoft), o **Preparar** baixa e instala o oficial, com a permissão de administrador do Windows.

> **Velocidade:** a transcrição leva mais tempo que o áudio. Num dos computadores de teste (Linux), uma mensagem de 0:50 levou cerca de 31 segundos; o tempo depende da CPU.

## Controles principais

| Onde | Ação | O que faz |
|---|---|---|
| Janela | Ctrl + Tab / Ctrl + Shift + Tab | Próxima ou anterior aba (volta no fim) |
| Janela | Ctrl + 1 a Ctrl + 9 | Vai direto para a aba de mesmo número (a ordem é a da barra) |
| Janela | Ctrl + R | Recarrega a aba da frente |
| Janela | Ctrl + `+` / Ctrl + `-` | Aumenta ou diminui as conversas, de 50% a 250% |
| Conversas | Ctrl + rolagem do mouse | Aumenta ou diminui as conversas |
| Opções › Acessibilidade | − / + / Restaurar | Muda o zoom de todas as contas; o valor fica salvo |
| Barra | Arrastar uma aba | Reordena; as outras abas deslizam enquanto você arrasta, e a aba ocupa o lugar onde for solta |
| Destaques | Botão direito no destaque | Libera o destaque (a conversa não é afetada) |
| Destaques | Arrastar um destaque | Reordena a faixa e Opções › Destaques, com a mesma prévia ao vivo |
| Barra | **★** | Abre Opções › Destaques |
| Barra | Lua / sol | Alterna o tema claro e escuro (lua no claro, sol no escuro) |
| Barra | **</>** | Abre Opções › Userscripts |
| Barra | **+** | Nova conta: WhatsApp ou Telegram, ou uma conta salva |
| Barra | Ícone de ajustes | Abre Opções |
| Opções | Esc | Fecha Opções |
| Mensagem de voz | **Transcrever** | Transcreve no computador, em janelas de 30 segundos |

## Privacidade

- O WhatsApp e o Telegram são os sites oficiais, carregados dentro do app. O código não tem telemetria nem servidor do projeto.
- Cada conta usa uma partição própria do navegador embutido: cookies, cache e armazenamento não se misturam entre contas.
- O cache de páginas e mídias tem limite por conta e é limpo ao abrir o app quando passa dele. Isso não apaga login nem mensagens.
- A transcrição roda no seu computador. O áudio é gravado numa pasta temporária, usado e apagado no fim.
- Além do uso normal de WhatsApp e Telegram e dos scripts que você instalar, os downloads do app são os do **Preparar**: o whisper.cpp (no Linux, pelo git; no Windows, o binário pronto), o ffmpeg (só no Windows) e o modelo.

## Para desenvolvedores

- `src/main.js`: janela, abas, uma partição por conta e IPC.
- `src/motor.js`, `src/userscripts.js`, `src/gm-ipc.js`: userscripts e a API `GM_*`, sempre com token e permissão de `@grant`.
- `src/transcricao*.js`, `src/pagina-whatsapp.js`, `src/pagina-telegram.js`, `src/preload-transcricao.js`: transcrição local.
- `src/atalhos.js`: atalhos de teclado das abas (Ctrl+Tab, Ctrl+1…9, Ctrl+R) e do zoom.
- `src/abas.js`: reordenação das abas (`moverAba`), testada em `tests/abas.test.js`.
- `src/preload-notificacao.js`: roda antes dos scripts do site e troca a forma como a página notifica, para que toda notificação apareça no sistema e o clique abra a conta.
- `ui/app.js`: arrastar e prévia das abas e dos destaques (`atualizarPrevia`, `animarReordenacao`); a barra inteira recebe o arrasto.
- `src/store.js`: JSON com escrita atômica.
- `ui/`: barra de abas e Opções, em HTML, CSS e JavaScript puros.
- `docs/prints/`: as imagens deste README.

```bash
npm install
npm start          # abre o app
npm test           # testes unitários
npm run dist              # AppImage, .deb e .rpm em dist/<versão>/ (o .rpm precisa do rpmbuild)
npm run dist:win:docker   # instalador do Windows em dist/<versão>/ (container electronuserland/builder:wine)
npm run sha256            # gera o .sha256 de cada pacote
```

Diagnóstico: `DM_DEVTOOLS=1 npm start` abre o DevTools de cada conta, para inspecionar o HTML das mensagens.

Testes com o Electron real (não rodam no `npm test`):

```bash
npx electron tests/smoke-gm.js --no-sandbox --ozone-platform=headless --disable-gpu
WHISPER_BIN=... MODELO=... AUDIO=... node tests/smoke-transcricao.js   # WAV 16 kHz mono
```

## Limitações conhecidas

- A transcrição usa módulos internos do WhatsApp Web. Quando o WhatsApp mudar a estrutura, o botão pode parar de funcionar; o ajuste fica em `src/pagina-whatsapp.js`.
- No Telegram, o Transcrever toca a mensagem por um instante para carregar o áudio (e pausa logo depois). Se o áudio demorar, o app espera até 30 segundos. Os seletores seguem o Telegram Web A e podem mudar com as atualizações dele.
- Os destaques dependem da lista de conversas de cada site, lida pelos seletores de `src/conversas.js`. Grupos e conversas fora da lista carregada podem não ser encontrados.
- O instalador do **Preparar** no Linux conhece só o `dnf`. Em outras distribuições, a instalação das ferramentas é manual. No Windows, o whisper.cpp fica na versão 1.8.2, a última com binário pronto.
- No Linux, o ícone no GNOME (dock, Alt+Tab, Atividades) não foi testado numa área de trabalho real.
- No Windows, o instalador e a transcrição ainda não foram testados numa máquina Windows real. O instalador não é assinado digitalmente, então o SmartScreen avisa na primeira execução.
- As notificações dependem de o app estar aberto (a bandeja conta). O push em segundo plano não funciona no Electron, e o Telegram o mostra como indisponível.
- Ler a mensagem no celular não fecha a notificação do Telegram no computador.
- O tema das contas depende de cada site seguir o modo claro/escuro do sistema. No Electron isso foi verificado; nas contas, o resultado depende do site.
- A arrastar com prévia e a animação foram testados por lógica e build; o gesto na janela ainda deve ser conferido em cada versão.
- Userscripts: os scripts são injetados quando a página termina de carregar; o `@run-at` é ignorado.
- `GM_addValueChangeListener` avisa só alterações feitas na própria página; as outras páginas não recebem o aviso.
- `@connect` é conferido quando o script declara algum; sem ele, `GM_xmlhttpRequest` aceita qualquer http(s). `@connect self` não é reconhecido.
- Os `@require` e `@resource` ficam em cache em `userscripts/cache` e não são baixados de novo sozinhos; apague o arquivo da pasta para forçar a atualização.
- Os comandos de menu aparecem só para a aba da frente. `GM_openInTab` não existe: o app não abre outros sites, só WhatsApp e Telegram.

## Agradecimentos

O Dual Messenger só existe porque outros projetos livres fazem o trabalho pesado por baixo:

**Base do app**
- **[Electron](https://www.electronjs.org)**: a janela e o navegador embutido de cada conta (licença MIT).
- **[electron-builder](https://www.electron.build)**: gera o AppImage e o instalador NSIS do Windows.

**Transcrição**
- **[whisper.cpp](https://github.com/ggml-org/whisper.cpp)**, de ggml-org (licença MIT): a transcrição no computador.
- **Whisper**, da [OpenAI](https://openai.com), o modelo de voz usado pelo whisper.cpp, baixado do [Hugging Face](https://huggingface.co/ggerganov/whisper.cpp) no **Preparar**.
- **[FFmpeg](https://ffmpeg.org)** (LGPL ou GPL, conforme a build): converte os áudios para a transcrição. No Windows, o app baixa a build LGPL compartilhada do [BtbN/FFmpeg-Builds](https://github.com/BtbN/FFmpeg-Builds).

**Userscripts**
- Os scripts usam o cabeçalho `==UserScript==` e a API do [Tampermonkey](https://www.tampermonkey.net), extensão que popularizou o formato.

**Aviso:** WhatsApp e Telegram são marcas dos seus donos. Este projeto não é afiliado a nenhum dos dois.

## Licença

O código do Dual Messenger é distribuído sob a [GNU GPL v3.0](LICENSE). Os componentes de terceiros mantêm as licenças deles (veja os agradecimentos acima).

Feito por [mpjsilva](https://github.com/mpjsilva), com a ajuda do Claude (Anthropic) no desenvolvimento.
