<div align="center">

<img src="imagens-projeto/img-proj-toca-discos-(3).png" alt="Toca-discos com o disco girando e a agulha percorrendo o vinil" width="100%">

<br><br>

# 🎵 TOCA-DISCOS

**Um player de música com alma de vinil: o som nasce dentro do navegador.**

HTML5 · CSS3 · JavaScript · PWA

<p>
  <img src="https://img.shields.io/badge/PROJETO-PORTFÓLIO-070B1A?style=for-the-badge" alt="Projeto de portfólio">
  <img src="https://img.shields.io/badge/STACK-HTML%20%7C%20CSS%20%7C%20JS-9B6BFF?style=for-the-badge" alt="HTML, CSS e JavaScript">
  <img src="https://img.shields.io/badge/PWA-INSTALÁVEL-5A0FC8?style=for-the-badge" alt="PWA instalável">
  <img src="https://img.shields.io/badge/STATUS-ONLINE-16A34A?style=for-the-badge" alt="Projeto online">
</p>

<p>
  <a href="https://paulapsox.github.io/toca-discos/">
    <img src="https://img.shields.io/badge/▶_EXPLORAR_PROJETO-070B1A?style=for-the-badge&logo=googlechrome&logoColor=38E1FF" alt="Explorar o projeto online">
  </a>
  <a href="https://github.com/paulaPSOx/toca-discos">
    <img src="https://img.shields.io/badge/VER_CÓDIGO-FF9F43?style=for-the-badge&logo=github&logoColor=white" alt="Ver código no GitHub">
  </a>
</p>

</div>

---

## ⚡ Em 30 segundos

| | |
| :-- | :-- |
| **O que é** | Um player de música com visual de vitrola: disco girando, agulha em movimento, playlists, busca online e arquivos próprios. |
| **Objetivo** | Praticar Web Audio API, armazenamento local, PWA, acessibilidade e organização de um projeto sem frameworks. |
| **Destaque** | As músicas do catálogo **não são arquivos de áudio**: são sintetizadas em tempo real (acordes, baixo, bateria e chiado de vinil). |
| **Catálogo** | 9 faixas sintetizadas em 3 estilos (Lo-fi, Chuva e Bossa) e playlists com prévias do iTunes. |
| **Extras** | Equalizador de 3 bandas, visualizador de frequências, 33/45 rpm, temporizador, 5 temas e modo offline. |
| **Stack** | HTML5 · CSS3 · JavaScript puro, sem frameworks e sem etapa de build |
| **Online** | [Acessar o Toca-discos](https://paulapsox.github.io/toca-discos/) |

---

## 🎧 Uma visita à vitrola

### 🖥️ Versão desktop

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="imagens-projeto/img-proj-toca-discos-(1).png" alt="Tela inicial com a playlist Rock Pesado em destaque e atalhos" width="100%">
      <p align="center"><strong>01 · Início</strong><br>Saudação, playlist em destaque, atalhos para as coleções e player fixo na base.</p>
    </td>
    <td width="50%" valign="top">
      <img src="imagens-projeto/img-proj-toca-discos-(2).png" alt="Playlist Rock Pesado em reprodução, com Numb, do Linkin Park, tocando" width="100%">
      <p align="center"><strong>02 · Playlist tocando</strong><br>Playlist Rock Pesado com a primeira faixa, do Linkin Park, tocando, e ações de favoritar, adicionar, editar e remover.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="imagens-projeto/img-proj-toca-discos-(3).png" alt="Toca-discos com disco girando e braço da agulha" width="100%">
      <p align="center"><strong>03 · Toca-discos</strong><br>Vitrola animada, agulha que caminha pelo disco e visualizador de frequências.</p>
    </td>
    <td width="50%" valign="top">
      <img src="imagens-projeto/img-proj-toca-discos-(4).png" alt="Janela de ajustes com equalizador, temporizador e dados locais" width="100%">
      <p align="center"><strong>04 · Ajustes</strong><br>Equalizador, temporizador de pausa e gerenciamento dos dados locais.</p>
    </td>
  </tr>
</table>

### 📱 Versão mobile

<table>
  <tr>
    <td width="50%" valign="top" align="center">
      <img src="imagens-projeto/img-proj-toca-discos-(5).png" alt="Tela inicial no celular" width="75%">
      <p align="center"><strong>05 · Início no celular</strong><br>Cabeçalho, busca e player reorganizados para telas estreitas.</p>
    </td>
    <td width="50%" valign="top" align="center">
      <img src="imagens-projeto/img-proj-toca-discos-(6).png" alt="Toca-discos no celular" width="75%">
      <p align="center"><strong>06 · Vitrola no celular</strong><br>O disco, a agulha e os controles se adaptam ao toque.</p>
    </td>
  </tr>
</table>

> 💡 **Experimente:** troque o tema de cores, alterne entre 33 e 45 rpm, ative o chiado de vinil, monte uma playlist e arraste as faixas da fila.

---

## ✨ Recursos implementados

### 🎹 Catálogo sintetizado
- 9 faixas em 3 estilos: Lo-fi, Chuva e Bossa.
- Cada música é uma sequência de acordes, kick, snare e hi-hat programada com osciladores e filtros da Web Audio API.
- "Swing" aplicado para dar o clima lo-fi.
- Playlists prontas: Lo-fi de madrugada, Dia de chuva, Bossa e café e Todas as músicas.

### 🌐 Músicas online
- Playlist **Rock Pesado** (Linkin Park, Skillet, Evanescence, Guns N’ Roses e AC/DC) com prévias de 30 segundos do iTunes.
- A primeira faixa de rock já fica pronta no player ao abrir o app.
- Playlist **Pop Party Hits Mix** com clássicos pop dos anos 80.
- Busca por músicas e artistas com capas e metadados, além de atalhos para explorar por estilo.
- Sem internet, o catálogo sintetizado continua funcionando.

### 📁 Biblioteca pessoal
- Importação de músicas do computador, que ficam salvas no navegador.
- Edição do nome e do artista das faixas importadas e opção de remover.
- Playlists próprias: criar, editar, excluir e adicionar faixas.
- Favoritos e histórico das últimas 50 músicas ouvidas.
- Fila de reprodução reorganizável por arrastar e soltar.
- Exportação da biblioteca em JSON.

### 🎚️ Reprodução e áudio
- Controles de tocar/pausar, anterior, próxima, progresso e volume.
- Modos aleatório, repetir playlist e repetir faixa.
- Rotação de **33 ou 45 rpm**: o 45 rpm toca mais rápido e mais agudo, como no vinil.
- Chiado de vinil que pode ser ligado ou desligado.
- Equalizador de 3 bandas (graves, médios e agudos).
- Visualizador de frequências desenhado em `<canvas>`.
- Temporizador para interromper a reprodução automaticamente.

### 💿 A vitrola
- Disco que gira conforme a rotação escolhida e acelera a cada interação.
- Braço da agulha que caminha em direção ao centro conforme a música avança.
- Disco de fundo animado e miniatura giratória no player.

### 🎨 Visual e experiência
- Cinco temas de cores: Oceano, Pôr do sol, Floresta, Uva e Claro.
- Tema escolhido mantido entre visitas.
- Layout responsivo, com player e navegação adaptados ao celular.
- Controles do sistema pela **Media Session API**: título, capa e botões na tela de bloqueio e nas teclas de mídia.
- Diálogos nativos com `<dialog>` no lugar dos alertas do navegador.
- Respeito à preferência do sistema por movimento reduzido.

### 📲 PWA
- Instalável no celular ou no computador.
- Interface disponível offline depois da primeira visita.
- Service worker que mostra o cache na hora e atualiza em segundo plano.
- Fontes hospedadas no próprio projeto.

---

## ⌨️ Atalhos de teclado

| Tecla | Ação |
| :-- | :-- |
| `Espaço` | Tocar / pausar |
| `Alt` + `→` | Próxima faixa |
| `Alt` + `←` | Faixa anterior |
| `M` | Silenciar / restaurar o volume |
| `Enter` ou `Espaço` em uma faixa | Tocar a faixa selecionada |

---

## 🔧 Por dentro do código

Algumas decisões e mecanismos presentes na implementação:

| Decisão técnica | Como funciona |
| :-- | :-- |
| **Separação de responsabilidades** | Cada arquivo em `js/` cuida de uma parte: catálogo, armazenamento, motor de áudio, telas e biblioteca. |
| **Catálogo como dados** | `catalog.js` descreve as faixas com acordes, andamento e padrões de bateria; a função `mk()` gera variações de tom e velocidade a partir de três bases musicais. |
| **Motor de áudio** | `player.js` agenda notas, kick, snare e hi-hat com osciladores, filtros e ruído, e liga tudo à cadeia de equalizador e visualizador. |
| **Arquivos e prévias** | Faixas importadas e prévias online tocam em um `<audio>` conectado à mesma cadeia do Web Audio, e ganham equalizador e visualizador. |
| **Animação da vitrola** | Um laço com `requestAnimationFrame()` calcula a rotação do disco, a aceleração do fundo e o ângulo da agulha. |
| **Persistência local** | `storage.js` encapsula o IndexedDB (`TocaDB`) para guardar áudios importados, playlists, favoritos, histórico e ajustes. |
| **Busca online** | `app.js` consulta a iTunes Search API e converte cada resultado em uma faixa do player. |
| **Navegação** | A interface troca de tela pelo `location.hash` (`#/`, `#/busca`, `#/lista/…`, `#/agora`), sem framework de rotas. |
| **Controles do sistema** | `syncMediaSession()` atualiza título, artista e capa e registra os botões de mídia. |
| **Cache offline** | `sw.js` pré-carrega os arquivos principais e responde pelo cache enquanto atualiza em segundo plano. |

### 🎯 Destaque: música sem arquivos de áudio

Cada faixa do catálogo é uma sequência de 512 passos de semicolcheia (32 compassos) com acordes, baixo e bateria programados. O motor agenda os sons à frente do relógio do `AudioContext`, o que mantém o ritmo estável, e aplica "swing" para o clima lo-fi.

A velocidade de 33 ou 45 rpm altera o andamento e a afinação ao mesmo tempo, como em um disco de verdade. O mesmo equalizador e o mesmo visualizador atendem às músicas sintetizadas, aos arquivos importados e às prévias online.

### 🎯 Destaque: dados locais e modo offline

Os áudios importados são guardados como `Blob` no IndexedDB, em uma camada própria separada da interface. Playlists, favoritos, histórico e configurações ficam no mesmo banco, e apenas o tema de cores usa o `localStorage`.

O service worker responde pelo cache e atualiza os arquivos em segundo plano: a próxima visita já recebe a versão nova. As fontes (Syne, DM Sans e Fraunces) são servidas pelo próprio projeto para que a interface funcione sem conexão.

---

## 🧱 Tecnologias

<table>
  <tr>
    <td align="center" width="33%">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" width="48" alt="HTML5"><br>
      <strong>HTML5</strong><br>
      <sub>Estrutura semântica, diálogos nativos, canvas e controles da interface.</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" width="48" alt="CSS3"><br>
      <strong>CSS3</strong><br>
      <sub>Identidade visual, temas com variáveis, animações, Grid, Flexbox e media queries.</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" width="48" alt="JavaScript"><br>
      <strong>JavaScript</strong><br>
      <sub>Motor de áudio, rotas, eventos, manipulação do DOM e persistência de dados.</sub>
    </td>
  </tr>
</table>

**APIs e recursos do navegador:** Web Audio API, IndexedDB, Service Worker, Web App Manifest, Media Session API, Canvas, Drag and Drop, elemento `<dialog>`, `localStorage` e `requestAnimationFrame()`.

**Serviços e recursos externos:** iTunes Search API (prévias, capas e metadados) e Devicon para os ícones das tecnologias nesta documentação. As fontes do projeto (Syne, DM Sans e Fraunces) são hospedadas localmente, junto de suas licenças.

---

## 🗂️ Estrutura do projeto

```text
toca-discos/
├── css/
│   └── style.css            # Estilos, temas e responsividade
├── js/
│   ├── catalog.js           # Faixas sintetizadas e playlists
│   ├── storage.js           # Camada do IndexedDB
│   ├── player.js            # Motor de áudio, disco, agulha e controles
│   ├── app.js               # Telas, rotas, busca online e Media Session
│   └── library.js           # Arquivos, playlists, favoritos, ajustes e PWA
├── fonts/                   # Fontes hospedadas (Syne, DM Sans e Fraunces) e licenças
├── icons/                   # Ícones do PWA e imagem de prévia para compartilhamento
├── imagens-projeto/         # Capturas de tela para a documentação
│   ├── img-proj-toca-discos-(1).png
│   ├── img-proj-toca-discos-(2).png
│   ├── img-proj-toca-discos-(3).png
│   ├── img-proj-toca-discos-(4).png
│   ├── img-proj-toca-discos-(5).png
│   └── img-proj-toca-discos-(6).png
├── favicon.svg              # Ícone do site
├── index.html               # Estrutura da página e diálogos
├── manifest.webmanifest     # Configuração de instalação do PWA
├── sw.js                    # Service worker (cache offline)
├── LICENSE                  # Licença MIT
└── README.md
```

---

## 🚀 Como executar

O armazenamento local e o service worker exigem `localhost` ou HTTPS, por isso abrir o `index.html` direto no navegador não ativa todos os recursos. O projeto não tem dependências nem etapa de build.

**1. Online**

[Abrir o Toca-discos](https://paulapsox.github.io/toca-discos/)

**2. Localmente**

- Baixe o ZIP pelo botão **Code → Download ZIP** do repositório.
- Extraia os arquivos.
- Dentro da pasta, inicie um servidor local:

```bash
python -m http.server 8000
```

- Abra `http://localhost:8000/` no navegador.

**3. Com Git**

```bash
git clone https://github.com/paulaPSOx/toca-discos.git
cd toca-discos
python -m http.server 8000
```

Também funciona com a extensão **Live Server** do VS Code.

---

## 🔐 Armazenamento e privacidade

O app não exige cadastro e não envia seus arquivos para nenhum servidor. As músicas importadas, playlists, favoritos, histórico e ajustes ficam no IndexedDB do navegador utilizado, e o tema de cores fica no `localStorage`.

O JSON exportado contém metadados, favoritos, histórico e playlists, mas **não** os arquivos de áudio. Nada é sincronizado entre dispositivos ou navegadores. O botão **Limpar dados locais**, nos Ajustes, pede confirmação antes de apagar músicas importadas, playlists, favoritos e histórico; limpar os dados do site no navegador também remove essas informações.

As buscas online consultam a iTunes Search API, que depende de internet. As prévias são trechos promocionais de 30 segundos, reproduzidos por streaming e não armazenados; consulte os termos da Apple sobre o conteúdo.

---

## ♿ Acessibilidade

- Controles com suporte a interação por teclado e foco visível nos elementos interativos.
- Atalhos para tocar/pausar, trocar de faixa e silenciar.
- Faixas da lista acionáveis com `Enter` ou `Espaço`.
- Rótulos acessíveis (`aria-label`) em botões de ícone, no campo de busca e nos controles do player.
- Mensagens de status, como a do temporizador, anunciadas por região `aria-live`.
- Diálogos nativos com `<dialog>`, incluindo confirmação antes de apagar dados.
- Respeito à configuração `prefers-reduced-motion` do sistema.

---

## 📚 Aprendizados

- Síntese de música em tempo real com osciladores, filtros e envelopes da Web Audio API.
- Agendamento de sons com o relógio do `AudioContext` para manter o ritmo estável.
- Cadeia de áudio com equalizador e analisador, compartilhada por fontes diferentes.
- Armazenamento de arquivos e configurações no IndexedDB, com uma camada separada da interface.
- Criação de um PWA com manifesto, service worker e estratégia de cache offline.
- Integração com a Media Session API e com uma API pública de busca.
- Navegação entre telas com `location.hash`, sem framework.
- Uso de arrastar e soltar, `<dialog>` e `<canvas>`.
- Construção de layouts responsivos e atenção a recursos de acessibilidade.

---

## ⚠️ Observações

- Os navegadores não permitem tocar áudio sozinho ao abrir a página: a faixa fica pronta e começa no primeiro clique em play.
- As prévias online dependem de internet e da disponibilidade de cada faixa no iTunes.
- Ao publicar uma nova versão, aumente o número da constante `CACHE` em `sw.js` para atualizar o cache dos visitantes.

---

## 🏁 Próximas fases

Melhorias que **ainda não estão implementadas**:

- [ ] Importar de volta a biblioteca exportada em JSON.
- [ ] Criar novos estilos de músicas sintetizadas.
- [ ] Adicionar novos temas e capas para as playlists.

---

## 🎨 Inspiração e créditos

Projeto autoral desenvolvido para estudo e portfólio, inspirado no charme dos discos de vinil e das vitrolas. A identidade visual, a vitrola animada e o catálogo sintetizado foram criados para o Toca-discos.

Fontes [Syne](fonts/LICENSE-syne.txt), [DM Sans](fonts/LICENSE-dm-sans.txt) e [Fraunces](fonts/LICENSE-fraunces.txt), distribuídas com suas respectivas licenças.

Distribuído sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE).

---

<div align="center">

## 👩‍💻 Desenvolvido por Paula Oliveira

Projeto de aprendizado que reúne áudio no navegador, armazenamento local, PWA e desenvolvimento front-end com HTML, CSS e JavaScript.

<p>
  <a href="https://github.com/paulaPSOx">
    <img src="https://img.shields.io/badge/GitHub-paulaPSOx-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub de Paula Oliveira">
  </a>
  <a href="https://www.linkedin.com/in/oliveiraspaula/">
    <img src="https://img.shields.io/badge/LinkedIn-Paula_Oliveira-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn de Paula Oliveira">
  </a>
</p>

**Se curtiu o projeto, deixe uma ⭐ no repositório!** 🎵

</div>
