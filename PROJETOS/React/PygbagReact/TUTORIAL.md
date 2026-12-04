# 🧱 Tutorial: construindo o PygbagReact passo a passo

> Neste tutorial você vai pegar um **jogo feito em Python com Pygame** (uma Cobrinha/Snake) e colocá-lo **para rodar dentro de um site React**, no navegador de qualquer pessoa, sem instalar nada e sem servidor Python. A ponte entre os dois mundos é o **pygbag**, que transforma o jogo num site estático com Python compilado para WebAssembly. O React cuida da página: capa, botão **Jogar**, tela cheia, reiniciar, tema claro/escuro.

Pense no projeto como uma caixa de **LEGO** com dois tipos de peça: peças **Python** (o jogo) e peças **React** (a vitrine). Você vai encaixar uma de cada vez, conferindo no **✅ Checkpoint** ao final de cada etapa. Se uma peça não encaixar, não siga em frente: volte e confira.

---

## 🎯 O que você vai aprender

- Como um jogo Pygame precisa ser adaptado para o navegador (**laço `async`** + `await asyncio.sleep(0)`).
- O que o **pygbag** gera e por que o Python consegue rodar no navegador (WebAssembly).
- Criar um projeto React com o **Vite** e entender a pasta `public/` e a opção `base`.
- Escrever um **script Node.js** que automatiza o build do jogo.
- Componentes, **props**, **estado** (`useState`), **efeitos** (`useEffect`), **referências** (`useRef`), `useCallback`.
- Usar um `<iframe>` dentro do React e controlar **foco do teclado** e **tela cheia** (Fullscreen API).
- O truque de **mudar a `key`** para "reiniciar" um componente.
- Criar um **hook** próprio (`useTheme`) e **ícones SVG** sem biblioteca.
- Publicar na **Vercel** ou no **GitHub Pages**.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
|---|---|---|
| **Node.js 20.19+** (ou 22.12+) | Exigido pelo Vite 8 | [nodejs.org](https://nodejs.org/) → versão LTS. Confira com `node -v` |
| **Python 3.12+** | Rodar o jogo no computador e gerar o build web | [python.org](https://www.python.org/downloads/). No Windows, marque **Add Python to PATH** na instalação |
| **pip** | Instalar o `pygame-ce` e o `pygbag` | Vem junto com o Python. Confira com `pip --version` |
| **Internet** | Na primeira vez que o jogo abre, o navegador baixa o Python do CDN do pygbag | — |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| Conhecimento básico | HTML, CSS, JavaScript e um pouco de Python (funções, classes, laços) | — |

> ✅ Não há chaves de API, contas pagas nem banco de dados neste projeto.

---

## 🗺️ Mapa das peças

```text
Peça 1  Criar o projeto React com Vite (e a opção base: "./")
Peça 2  index.html (fontes + tema sem piscar) e index.css (papel quadriculado)
Peça 3  O jogo em Python: game/cobrinha/main.py com laço async
Peça 4  Testar o jogo no navegador com o pygbag
Peça 5  Script de build: scripts/build-game.mjs → public/games/
Peça 6  Configuração e dados: appConfig.js, games.js, gameUrl.js
Peça 7  Ícones SVG feitos à mão: Icon.jsx
Peça 8  Tema claro/escuro: useTheme + Header
Peça 9  Seção de um jogo: GameSection + Controls
Peça 10 O coração: GamePlayer (capa → iframe, foco, tela cheia, reiniciar)
Peça 11 Fechamento: HowItWorks, Footer e App final
Peça 12 Deploy na Vercel ou no GitHub Pages
```

A árvore final:

```text
PygbagReact/
├── game/                          ← o jogo em Python (código-fonte)
│   ├── requirements.txt
│   └── cobrinha/
│       ├── main.py
│       └── favicon.png
├── public/
│   ├── favicon.ico, favicon-32.png, favicon-192.png, apple-touch-icon.png
│   └── games/cobrinha/            ← build gerado pelo pygbag (não edite à mão)
│       ├── index.html
│       ├── cobrinha.apk
│       ├── cobrinha.tar.gz
│       └── favicon.png
├── scripts/
│   └── build-game.mjs
├── src/
│   ├── assets/images/cobrinha-capa.webp
│   ├── components/
│   │   ├── Controls/      ├── Footer/      ├── GamePlayer/
│   │   ├── GameSection/   ├── Header/      ├── HowItWorks/
│   │   └── Icon/
│   ├── config/appConfig.js
│   ├── data/games.js
│   ├── hooks/useTheme.js
│   ├── utils/gameUrl.js
│   ├── App.jsx + App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

---

## Peça 1 — Criando o projeto React do zero

### 1.1 Gerar o esqueleto

```bash
npm create vite@latest PygbagReact -- --template react
cd PygbagReact
npm install
```

- O **Vite** cria o projeto e roda um servidor de desenvolvimento muito rápido.
- `--template react` escolhe React com JavaScript.
- `npm install` baixa as dependências para `node_modules`.

### 1.2 Limpar o template

1. Apague `src/assets/react.svg` e `public/vite.svg`.
2. Esvazie `src/index.css` e `src/App.css`.
3. Deixe o `src/App.jsx` assim:

```jsx
export default function App() {
  return <h1>Pygame no portfólio</h1>;
}
```

O `src/main.jsx` gerado já serve:

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

### 1.3 Dependências

Este projeto é enxuto de propósito: **só React e React DOM**. Nenhuma biblioteca de ícones, de rotas ou de estilos.

```json
"dependencies": {
  "react": "^19.3.1",
  "react-dom": "^19.3.1"
},
"devDependencies": {
  "@vitejs/plugin-react": "^6.1.2",
  "oxlint": "^1.88.0",
  "vite": "^8.3.4"
}
```

No `package.json`, dê o nome `pygbag-react` e acrescente o script do jogo (que vamos criar na Peça 5):

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "game:build": "node scripts/build-game.mjs"
}
```

### 1.4 O `vite.config.js` com `base: "./"`

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// O jogo não passa pelo Vite: o build do pygbag fica em public/games/<pasta>/ e é
// copiado do jeito que está para o dist/. O React só abre esse index.html num <iframe>.
// base "./" deixa o build funcionar tanto na Vercel quanto no GitHub Pages (subpasta).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
```

> 🤔 **O que é `base`?** É o "endereço raiz" que o Vite usa para montar os caminhos dos arquivos no build. O padrão (`"/"`) supõe que o site fica na raiz do domínio (`meusite.com/`). No GitHub Pages o site costuma ficar numa **subpasta** (`usuario.github.io/portfolio/`), e os caminhos absolutos quebrariam. Com `"./"`, os caminhos ficam **relativos** e funcionam em qualquer lugar.

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece "Pygame no portfólio". 🧱

---

## Peça 2 — A base visual

### 2.1 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Pygame no portfólio - React + pygbag</title>
    <meta name="description" content="Exemplo de como jogar um jogo feito com Pygame dentro de um site React + Vite usando o pygbag." />

    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
    <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="theme-color" content="#1d2b53" />
```

Coloque os ícones (`favicon.ico`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png`) na pasta `public/`. Tudo em `public/` vai para o site **do jeito que está**, sem o Vite mexer. Guarde essa ideia: é exatamente por isso que o jogo vai morar em `public/games/`.

Três fontes do Google Fonts, cada uma com um papel:

```html
    <!-- Pixelify Sans (títulos), IBM Plex Sans (textos) e IBM Plex Mono (código) -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Pixelify+Sans:wght@500;700&display=swap"
      rel="stylesheet"
    />
```

E um script que aplica o tema **antes** de o React carregar:

```html
    <script>
      (function () {
        var tema = null;
        try { tema = localStorage.getItem("pygbag-react:theme"); } catch (e) {}
        if (tema !== "light" && tema !== "dark") {
          tema = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        document.documentElement.dataset.theme = tema;
      })();
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

> 🤔 **Por que no HTML?** O React só roda depois de baixar o JavaScript do app. Se ele aplicasse o tema, quem usa tema escuro veria um "flash" claro. Este script roda antes do primeiro pixel. O `try/catch` evita quebrar em aba anônima (onde o `localStorage` pode lançar erro).
>
> ⚠️ **Erro comum:** a chave `"pygbag-react:theme"` precisa ser idêntica à do `appConfig.js` (Peça 6).

### 2.2 O `src/index.css`: papel de caderno + cores do Python

As cores ficam em **variáveis CSS**. O tema escuro só redefine essas variáveis:

```css
:root {
  --paper: #f3f6fb;
  --paper-raised: #ffffff;
  --grid: #dbe3f0;
  --line-strong: #b8c4d9;
  --ink: #1d2b53;
  --ink-soft: #4a5878;
  --py-blue: #3776ab;   /* azul do logo do Python */
  --py-yellow: #ffd43b; /* amarelo do logo do Python */
  --bezel: #141b3a;     /* moldura da "tela" do jogo */
  --ok: #1d7a4a;

  --font-pixel: "Pixelify Sans", "Courier New", monospace;
  --font-sans: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, Consolas, monospace;

  color-scheme: light;
}

[data-theme="dark"] {
  --paper: #10172e;
  --paper-raised: #1a2342;
  --grid: #19223f;
  --line-strong: #34406a;
  --ink: #e8eefc;
  --ink-soft: #a7b3d1;
  --py-blue: #4b8bc4;
  --bezel: #070b1c;
  --ok: #6ad39a;

  color-scheme: dark;
}
```

O fundo quadriculado é feito só com **dois degradês** cruzados, sem imagem:

```css
body {
  margin: 0;
  min-height: 100vh;
  font-family: var(--font-sans);
  color: var(--ink);
  background-color: var(--paper);
  background-image:
    linear-gradient(var(--grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 28px 28px;
}
```

> 🤔 **Como isso vira um quadriculado?** Cada `linear-gradient` desenha uma linha de 1px e o resto transparente. Um é horizontal, o outro vertical (`90deg`). O `background-size` repete esse "ladrilho" a cada 28px.

Complete o `index.css` com: `box-sizing: border-box` para tudo, `img { max-width: 100% }`, cor dos links (e um tom mais claro no escuro), estilo de `code`, os botões `.botao` e `.botao-icone` (borda grossa, fundo amarelo no `:hover`) e `:focus-visible` com contorno azul.

No `src/App.css`, um container central:

```css
.pagina {
  width: min(100% - 2.5rem, 70rem);
  margin-inline: auto;
}

@media (max-width: 560px) {
  .pagina {
    width: calc(100% - 1.5rem);
  }
}
```

`min(100% - 2.5rem, 70rem)` significa "ocupe a tela menos uma margem, mas no máximo 70rem".

### ✅ Checkpoint 2

O título aparece sobre um fundo de papel quadriculado. Mude o sistema para o tema escuro e recarregue: o papel fica azul-escuro.

---

## Peça 3 — O jogo em Python

Agora a peça Python. Crie a pasta `game/` na raiz do projeto, com o arquivo `game/requirements.txt`:

```text
# Para rodar o jogo no computador e gerar o build web
pygame-ce>=2.5
pygbag>=0.9.3
```

E instale:

```bash
pip install -r game/requirements.txt
```

| Pacote | Para que serve |
|---|---|
| `pygame-ce` | A *community edition* do Pygame. É a versão que roda no navegador, então usamos a mesma no computador |
| `pygbag` | Empacota o jogo para o navegador (Python + pygame compilados para **WebAssembly**) |

> ⚠️ **Erro comum:** ter `pygame` e `pygame-ce` instalados juntos dá erros estranhos ao importar. Se acontecer: `pip uninstall pygame pygame-ce` e depois `pip install pygame-ce`.

### 3.1 As 4 regras do pygbag

Um jogo Pygame "normal" precisa de **quatro** ajustes para rodar no navegador:

1. O arquivo principal precisa se chamar **`main.py`**.
2. O laço principal fica dentro de uma função **`async`**.
3. No fim de cada volta do laço vem **`await asyncio.sleep(0)`**.
4. Não use `sys.exit()` nem `pygame.quit()` para "fechar" no meio do jogo: no navegador, o jogo simplesmente continua (volta ao menu).

> 🤔 **Por que o `await asyncio.sleep(0)`?** No navegador, o JavaScript (e o Python que roda nele) usa **uma única linha de execução**, compartilhada com o desenho da tela. Um `while True` comum nunca devolveria a vez, e a aba congelaria. O `await asyncio.sleep(0)` diz "pode desenhar agora, já volto". É o "respiro" de cada quadro.

### 3.2 Configuração e janela

Crie `game/cobrinha/main.py`. Comece pelos imports e constantes:

```python
import asyncio
import random
import sys

import pygame

LARGURA, ALTURA = 640, 480
CELULA = 20                         # tamanho de cada quadradinho do tabuleiro
ALTURA_PLACAR = 40                  # faixa de cima com pontos e recorde
COLUNAS = LARGURA // CELULA         # 32
LINHAS = (ALTURA - ALTURA_PLACAR) // CELULA  # 22
FPS = 60

VELOCIDADE_INICIAL = 8              # passos por segundo
VELOCIDADE_MAXIMA = 20
MACAS_POR_NIVEL = 5
```

> 📌 Anote o tamanho **640 × 480**. Ele vai aparecer de novo no React (Peça 6) para a tela do jogo ter a proporção certa.

As cores (azul e amarelo do logo do Python), as direções e o mapa de teclas:

```python
COR_FUNDO = (14, 20, 44)
COR_AZUL = (55, 118, 171)
COR_AMARELO = (255, 212, 59)
COR_MACA = (226, 72, 72)
# ...defina também COR_CASA_A, COR_CASA_B, COR_PLACAR, COR_TEXTO, COR_TEXTO_SUAVE,
#    COR_AZUL_ESCURO e COR_FOLHA (veja o arquivo final)

CIMA, BAIXO, ESQUERDA, DIREITA = (0, -1), (0, 1), (-1, 0), (1, 0)
TECLAS_DIRECAO = {
    pygame.K_UP: CIMA, pygame.K_w: CIMA,
    pygame.K_DOWN: BAIXO, pygame.K_s: BAIXO,
    pygame.K_LEFT: ESQUERDA, pygame.K_a: ESQUERDA,
    pygame.K_RIGHT: DIREITA, pygame.K_d: DIREITA,
}

NO_NAVEGADOR = sys.platform == "emscripten"  # True quando roda pelo pygbag
```

Uma direção é um par `(dx, dy)`: somar à posição da cabeça move a cobrinha uma casa. E `sys.platform` vale `"emscripten"` dentro do navegador, o que permite saber onde o jogo está rodando.

Iniciando o Pygame:

```python
pygame.init()
tela = pygame.display.set_mode((LARGURA, ALTURA))
pygame.display.set_caption("Cobrinha")
relogio = pygame.time.Clock()

fonte_titulo = pygame.font.Font(None, 72)
fonte_media = pygame.font.Font(None, 34)
fonte_pequena = pygame.font.Font(None, 24)
```

> ⚠️ **Erro comum:** usar `pygame.font.SysFont("arial", 30)`. O navegador não tem as fontes do seu computador. `Font(None, tamanho)` usa a fonte embutida do Pygame e funciona em qualquer lugar (ou coloque um `.ttf` na pasta do jogo).

### 3.3 Funções de desenho

O tabuleiro quadriculado é desenhado **uma vez só** numa `Surface` e reaproveitado em todo quadro (desenhar 700 retângulos a cada quadro seria desperdício):

```python
def retangulo_da_casa(posicao):
    coluna, linha = posicao
    return pygame.Rect(coluna * CELULA, ALTURA_PLACAR + linha * CELULA, CELULA, CELULA)


def criar_tabuleiro():
    """Tabuleiro quadriculado, desenhado uma vez só (fica guardado numa Surface)."""
    fundo = pygame.Surface((LARGURA, ALTURA))
    fundo.fill(COR_FUNDO)
    pygame.draw.rect(fundo, COR_PLACAR, (0, 0, LARGURA, ALTURA_PLACAR))
    for linha in range(LINHAS):
        for coluna in range(COLUNAS):
            cor = COR_CASA_A if (linha + coluna) % 2 == 0 else COR_CASA_B
            pygame.draw.rect(fundo, cor, retangulo_da_casa((coluna, linha)))
    return fundo
```

Crie também `texto_centralizado(superficie, texto, fonte, cor, y)` (renderiza e centraliza um texto na horizontal) e `desenhar_maca(superficie, posicao, tempo)` (círculos vermelho e brilho + folha verde; o raio "pulsa" usando o `tempo`).

### 3.4 A classe `Cobrinha`

O corpo é uma **lista de posições**; `corpo[0]` é a cabeça:

```python
class Cobrinha:
    def __init__(self):
        meio = (COLUNAS // 2, LINHAS // 2)
        self.corpo = [meio, (meio[0] - 1, meio[1]), (meio[0] - 2, meio[1])]
        self.direcao = DIREITA
        self.fila_de_direcoes = []  # guarda as teclas apertadas entre um passo e outro
        self.crescer = 0

    @property
    def cabeca(self):
        return self.corpo[0]
```

Virar, sem permitir meia-volta (morreria batendo em si mesma):

```python
    def virar(self, nova):
        ultima = self.fila_de_direcoes[-1] if self.fila_de_direcoes else self.direcao
        if nova == ultima or (nova[0] == -ultima[0] and nova[1] == -ultima[1]):
            return
        if len(self.fila_de_direcoes) < 3:
            self.fila_de_direcoes.append(nova)
```

> 🤔 **Por que uma fila de direções?** Se o jogador aperta ↑ e → muito rápido, entre dois passos da cobrinha, a segunda tecla apagaria a primeira. A fila guarda até 3 viradas e aplica uma por passo, deixando o controle preciso.

Andar e crescer:

```python
    def proxima_cabeca(self):
        if self.fila_de_direcoes:
            self.direcao = self.fila_de_direcoes.pop(0)
        return (self.cabeca[0] + self.direcao[0], self.cabeca[1] + self.direcao[1])

    def andar(self, nova_cabeca):
        self.corpo.insert(0, nova_cabeca)
        if self.crescer > 0:
            self.crescer -= 1
        else:
            self.corpo.pop()
```

O truque clássico do Snake: põe uma cabeça nova na frente e tira a ponta do rabo. Para crescer, basta **não** tirar o rabo.

Colisão:

```python
    def bateu(self, posicao):
        coluna, linha = posicao
        fora = not (0 <= coluna < COLUNAS and 0 <= linha < LINHAS)
        # a ponta do rabo sai do lugar neste passo, então não conta (a não ser que esteja crescendo)
        corpo = self.corpo if self.crescer else self.corpo[:-1]
        return fora or posicao in corpo
```

Complete com o método `desenhar(superficie)`: o corpo azul como uma faixa contínua (unindo cada parte à seguinte com `Rect.union`), listras escuras, a cabeça amarela e dois olhos que olham para a `direcao`. Consulte o arquivo final para o desenho completo.

### 3.5 A classe `Jogo`: uma máquina de estados

O jogo está sempre em **um** de quatro estados: `"menu"`, `"jogando"`, `"pausa"` ou `"fim"`. Cada estado trata teclas e desenha a tela de um jeito.

```python
class Jogo:
    def __init__(self):
        self.tabuleiro = criar_tabuleiro()
        self.recorde = 0
        self.estado = "menu"  # menu -> jogando <-> pausa -> fim -> jogando ...
        self.tempo = 0.0
        self.toque_inicio = None
        self.reiniciar()

    def reiniciar(self):
        self.cobra = Cobrinha()
        self.pontos = 0
        self.acumulado = 0.0
        self.maca = self.sortear_maca()

    @property
    def velocidade(self):
        return min(VELOCIDADE_MAXIMA, VELOCIDADE_INICIAL + self.pontos // MACAS_POR_NIVEL)

    def sortear_maca(self):
        livres = [(c, l) for c in range(COLUNAS) for l in range(LINHAS) if (c, l) not in self.cobra.corpo]
        return random.choice(livres)

    def comecar(self):
        self.reiniciar()
        self.estado = "jogando"
```

**Entrada (teclado e toque):**

```python
    def tratar_evento(self, evento):
        if evento.type == pygame.KEYDOWN:
            if evento.key in (pygame.K_SPACE, pygame.K_RETURN) and self.estado in ("menu", "fim"):
                self.comecar()
            elif evento.key in (pygame.K_p, pygame.K_ESCAPE):
                if self.estado == "jogando":
                    self.estado = "pausa"
                elif self.estado == "pausa":
                    self.estado = "jogando"
            elif evento.key in TECLAS_DIRECAO and self.estado == "jogando":
                self.cobra.virar(TECLAS_DIRECAO[evento.key])

        # no navegador, o toque na tela chega como evento de mouse
        elif evento.type == pygame.MOUSEBUTTONDOWN:
            self.toque_inicio = evento.pos
        elif evento.type == pygame.MOUSEBUTTONUP and self.toque_inicio:
            inicio, self.toque_inicio = self.toque_inicio, None
            if self.estado in ("menu", "fim"):
                self.comecar()
            elif self.estado == "pausa":
                self.estado = "jogando"
            else:
                self.tratar_toque(inicio, evento.pos)
```

O método `tratar_toque(inicio, fim)` decide a direção: se o dedo **deslizou** mais de 24px, vale a direção do movimento (horizontal ou vertical, a maior); se foi só um **toque**, a cobrinha vira para o lado do toque em relação à cabeça. Assim o jogo funciona no celular.

**Regras com passo fixo:**

```python
    def atualizar(self, dt):
        self.tempo += dt
        if self.estado != "jogando":
            return

        self.acumulado += dt
        intervalo = 1 / self.velocidade
        while self.acumulado >= intervalo and self.estado == "jogando":
            self.acumulado -= intervalo
            self.passo()
```

> 🤔 **Por que "passo fixo"?** O laço roda a ~60 quadros por segundo, mas a cobrinha deve andar, por exemplo, 8 casas por segundo, **em qualquer computador**. Acumulamos o tempo (`dt`) e damos um passo cada vez que ele passa de `1 / velocidade`. Num computador lento ou numa aba que travou por um instante, a cobrinha continua na velocidade certa.

```python
    def passo(self):
        nova = self.cobra.proxima_cabeca()
        if self.cobra.bateu(nova):
            self.recorde = max(self.recorde, self.pontos)
            self.estado = "fim"
            return
        if nova == self.maca:
            self.pontos += 1
            self.cobra.crescer += 1
            self.cobra.andar(nova)
            self.maca = self.sortear_maca()
        else:
            self.cobra.andar(nova)
```

**Desenho por estado:** crie `desenhar(superficie)` que sempre desenha o tabuleiro e o placar, e depois:

- `"menu"`: chama `desenhar_menu` (título, instruções piscando e, no rodapé, `"Rodando no navegador (pygbag)"` ou `"Rodando no computador (Python)"` conforme `NO_NAVEGADOR`);
- demais estados: desenha a maçã e a cobra;
- `"pausa"` e `"fim"`: escurecem a tela com uma `Surface` semitransparente (`pygame.SRCALPHA`) e escrevem "Pausado" ou "Fim de jogo" + pontos + recorde.

### 3.6 O laço principal `async` (a parte mais importante!)

```python
async def main():
    jogo = Jogo()
    rodando = True

    while rodando:
        dt = relogio.tick(FPS) / 1000
        dt = min(dt, 0.1)  # evita vários passos de uma vez se a aba ficou parada

        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                rodando = False  # no navegador este evento não acontece
            else:
                jogo.tratar_evento(evento)

        jogo.atualizar(dt)
        jogo.desenhar(tela)
        pygame.display.flip()

        await asyncio.sleep(0)  # OBRIGATÓRIO no pygbag: devolve o controle ao navegador

    pygame.quit()


asyncio.run(main())
```

Compare com um laço Pygame comum: a **única** diferença real é `async def main()`, o `await asyncio.sleep(0)` e o `asyncio.run(main())`. O mesmo arquivo continua rodando no computador.

Coloque também um `favicon.png` (um ícone qualquer) em `game/cobrinha/`.

### ✅ Checkpoint 3

```bash
python game/cobrinha/main.py
```

Abre uma janela com o menu da Cobrinha. O rodapé diz **"Rodando no computador (Python)"**. Aperte Espaço, jogue, pause com P. 🐍

---

## Peça 4 — Testando o jogo no navegador com o pygbag

### 4.1 Conceito: o que o pygbag faz

O pygbag pega a pasta do jogo e gera um **site estático**:

```text
game/cobrinha/            pygbag --build            game/cobrinha/build/web/
├── main.py      ─────────────────────────────▶      ├── index.html        (carrega o Python do CDN)
└── favicon.png                                      ├── cobrinha.apk      (main.py + arquivos da pasta)
                                                     ├── cobrinha.tar.gz   (mesmo conteúdo)
                                                     └── favicon.png
```

- O `.apk` **não tem nada a ver com Android**: é só um `.zip` com tudo da pasta do jogo. O `.tar.gz` tem o mesmo conteúdo.
- O `index.html` baixa do CDN do pygbag o **CPython compilado para WebAssembly** e o **pygame-ce**, abre o pacote e roda o `main.py`.
- **WebAssembly** (wasm) é um formato que permite rodar no navegador programas escritos em C, C++, Rust... inclusive o interpretador do Python.

### 4.2 Rodar o servidor de teste

```bash
pygbag game/cobrinha
```

(Se o comando não for encontrado, use `python -m pygbag game/cobrinha`.)

Ele empacota o jogo e abre um servidor em `http://localhost:8000`.

### ✅ Checkpoint 4

Abra `http://localhost:8000`. Na primeira vez demora um pouco (baixa o Python). Clique na página e o menu aparece com **"Rodando no navegador (pygbag)"**. O seu Python está rodando dentro do navegador! 🤯

> ⚠️ **Tela preta que não responde?** Provavelmente falta o `await asyncio.sleep(0)` ou o código deu erro. Abra `http://localhost:8000/#debug` para ver o console do Python.

---

## Peça 5 — Automatizando o build: `scripts/build-game.mjs`

### 5.1 O plano

Para o React mostrar o jogo, precisamos colocar o resultado do pygbag em `public/games/cobrinha/`. Lembra? O Vite copia `public/` para o site **sem mexer**. Fazer isso à mão toda vez seria chato e sujeito a erro, então escrevemos um **script Node.js** que:

1. roda `python -m pygbag --build --ume_block 0 --icon game/<nome>/favicon.png game/<nome>`;
2. apaga `public/games/<nome>/` e copia para lá `game/<nome>/build/web/`;
3. corrige um detalhe no `index.html` (veja 5.4).

### 5.2 Imports e caminhos

Crie `scripts/build-game.mjs`:

```js
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const RAIZ = resolve(import.meta.dirname, "..");
const PASTA_JOGOS = join(RAIZ, "game");
const PASTA_PUBLICA = join(RAIZ, "public", "games");
```

- `spawnSync` executa outro programa (o Python) e **espera** ele terminar.
- `import.meta.dirname` é a pasta deste script; subindo um nível (`..`) chegamos à raiz do projeto.
- `join` monta caminhos com a barra certa em qualquer sistema (Windows usa `\`).

### 5.3 Funções auxiliares

**Achar o Python** (o nome do comando varia entre sistemas):

```js
function acharPython() {
  for (const comando of ["python", "python3", "py"]) {
    const teste = spawnSync(comando, ["--version"], { encoding: "utf8" });
    if (teste.status === 0) return comando;
  }
  return null;
}
```

**Listar os jogos**: toda pasta de `game/` que tenha um `main.py`. Se o usuário pediu jogos específicos (`npm run game:build -- cobrinha`), confere se existem:

```js
function listarJogos(pedidos) {
  const todos = readdirSync(PASTA_JOGOS).filter((nome) => {
    const pasta = join(PASTA_JOGOS, nome);
    return statSync(pasta).isDirectory() && existsSync(join(pasta, "main.py"));
  });
  if (pedidos.length === 0) return todos;

  for (const nome of pedidos) {
    if (!todos.includes(nome)) {
      console.error(`\n✖ Não achei game/${nome}/main.py. Jogos encontrados: ${todos.join(", ") || "nenhum"}`);
      process.exit(1);
    }
  }
  return pedidos;
}
```

### 5.4 A correção do `.tar.gz` (um bug real!)

```js
// O servidor do Vite entrega arquivos .gz com o cabeçalho "Content-Encoding: gzip".
// O navegador descompacta sozinho e o Python recebe um .tar comum, mas o template do
// pygbag abre com tarfile.open(..., mode="r:gz") e falha em silêncio: a tela fica
// parada em "Loading, please wait". Com "r:*" o tarfile detecta sozinho.
function corrigirTarGz(indexHtml) {
  const html = readFileSync(indexHtml, "utf8");
  const corrigido = html.replaceAll('mode="r:gz"', 'mode="r:*"');
  if (corrigido !== html) {
    writeFileSync(indexHtml, corrigido);
    console.log('✔ index.html ajustado: tarfile "r:gz" -> "r:*"');
  }
}
```

> 🤔 **Moral da história:** quando dois sistemas se encontram (servidor do Vite + template do pygbag), aparecem bugs que nenhum dos dois tem sozinho. Automatizar a correção no script garante que ninguém esqueça de aplicá-la.

### 5.5 As verificações e o laço principal

Antes de rodar, verificamos se há Python e pygbag, com mensagens claras:

```js
const python = acharPython();
if (!python) {
  console.error("\n✖ Python não encontrado. Instale o Python 3.12+ e tente de novo.");
  process.exit(1);
}

const temPygbag = spawnSync(python, ["-m", "pygbag", "--help"], { encoding: "utf8" });
if (`${temPygbag.stdout}${temPygbag.stderr}`.includes("No module named pygbag")) {
  console.error("\n✖ pygbag não instalado. Rode:  pip install -r game/requirements.txt");
  process.exit(1);
}

const jogos = listarJogos(process.argv.slice(2));
if (jogos.length === 0) {
  console.error("\n✖ Nenhum jogo em game/. Crie game/<nome-do-jogo>/main.py.");
  process.exit(1);
}
```

`process.argv.slice(2)` pega os argumentos depois de `node scripts/build-game.mjs`.

E, para cada jogo:

```js
for (const nome of jogos) {
  const pastaJogo = join(PASTA_JOGOS, nome);
  console.log(`\n▶ pygbag: game/${nome}`);

  // --ume_block 0: o jogo começa sem o clique extra do pygbag
  // (o clique em "Jogar" na página React já conta como interação do usuário).
  const args = ["-m", "pygbag", "--build", "--ume_block", "0"];

  // --icon: sem ele, o pygbag procura favicon.png na pasta de onde o comando foi rodado.
  const icone = join(pastaJogo, "favicon.png");
  if (existsSync(icone)) args.push("--icon", icone);

  const build = spawnSync(python, [...args, pastaJogo], { stdio: "inherit" });
  const pastaBuild = join(pastaJogo, "build", "web");
  if (build.status !== 0 || !existsSync(join(pastaBuild, "index.html"))) {
    console.error(`\n✖ O pygbag não gerou game/${nome}/build/web/index.html. Veja o erro acima.`);
    process.exit(1);
  }

  const destino = join(PASTA_PUBLICA, nome);
  rmSync(destino, { recursive: true, force: true });
  cpSync(pastaBuild, destino, { recursive: true });
  corrigirTarGz(join(destino, "index.html"));
  console.log(`✔ Copiado para public/games/${nome}/`);
}

console.log("\nPronto. Rode  npm run dev  e abra http://localhost:5173");
```

- `stdio: "inherit"` mostra no seu terminal a saída do pygbag em tempo real.
- `--ume_block 0` desliga a tela "clique para começar" do pygbag. Os navegadores só liberam **som** depois de uma interação do usuário; o clique no nosso botão **Jogar** já conta.

> 💡 Adicione `game/*/build/` ao `.gitignore`: é uma pasta intermediária. O que vai para o Git é a cópia em `public/games/`.

### ✅ Checkpoint 5

```bash
npm run game:build
```

No final aparece `✔ Copiado para public/games/cobrinha/`. Com `npm run dev` rodando, abra direto `http://localhost:5173/games/cobrinha/index.html`: o jogo roda servido pelo Vite. 🎮

---

## Peça 6 — Configuração e dados

### 6.1 `src/config/appConfig.js`

```js
// Textos do cabeçalho e do rodapé. Troque pelos seus dados no seu portfólio.
export const SITE = {
  titulo: "Pygame no portfólio",
  subtitulo: "Exemplo React + Vite + pygbag",
  repositorio:
    "https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/tree/main/PROJETOS/React/PygbagReact",
};

// Chave do localStorage usada pelo tema claro/escuro (a mesma do script do index.html).
export const THEME_STORAGE_KEY = "pygbag-react:theme";

// Pasta (dentro de public/) onde ficam os builds do pygbag.
export const GAMES_FOLDER = "games";
```

Aqui usamos **exports nomeados** (`export const`), importados com chaves: `import { SITE } from ...`.

### 6.2 `src/data/games.js`

Cada jogo é **um objeto de dados**. A página desenha uma seção por jogo, então colocar um segundo jogo é só adicionar um objeto.

Primeiro, a **capa**: tire um print do jogo rodando, salve como `src/assets/images/cobrinha-capa.webp` e importe:

```js
import capaCobrinha from "../assets/images/cobrinha-capa.webp";
```

> 🤔 Imagens em `src/assets` são **importadas**: o Vite otimiza, coloca um código no nome (para cache) e avisa no build se o arquivo não existir.

```js
export const GAMES = [
  {
    pasta: "cobrinha",
    titulo: "Cobrinha",
    descricao:
      "O clássico Snake: coma as maçãs para crescer e não bata nas paredes nem no próprio corpo. A cada 5 maçãs a cobrinha fica mais rápida.",
    autor: "Seu nome aqui",
    disciplina: "Trabalho de Programação com Pygame",
    largura: 640,
    altura: 480,
    capa: capaCobrinha,
    tecnologias: ["Python", "Pygame", "pygbag"],
    codigoFonte:
      "https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/tree/main/PROJETOS/React/PygbagReact/game/cobrinha",
```

Os controles também são dados (uma lista de teclas + a ação):

```js
    controles: [
      { teclas: ["←", "↑", "→", "↓"], acao: "Mudar a direção (ou W, A, S, D)" },
      { teclas: ["Deslizar"], acao: "No celular, deslize o dedo para virar" },
      { teclas: ["Espaço"], acao: "Começar e jogar de novo (ou toque)" },
      { teclas: ["P"], acao: "Pausar e continuar (ou Esc)" },
    ],
  },
];
```

| Campo | Ligação com o resto do projeto |
|---|---|
| `pasta` | Nome da pasta em `game/` **e** em `public/games/` |
| `largura` / `altura` | O mesmo valor do `pygame.display.set_mode((640, 480))`; define a proporção da tela |
| `capa` | Imagem mostrada antes do clique em **Jogar** |

### 6.3 `src/utils/gameUrl.js`

```js
import { GAMES_FOLDER } from "../config/appConfig.js";

// import.meta.env.BASE_URL é "/" no `npm run dev` e "./" no build (base do vite.config.js),
// então o mesmo código funciona na raiz (Vercel) e numa subpasta (GitHub Pages).
export function gameUrl(pasta) {
  return `${import.meta.env.BASE_URL}${GAMES_FOLDER}/${pasta}/index.html`;
}
```

`import.meta.env.BASE_URL` é uma variável que o Vite preenche com o valor de `base`. Usá-la em vez de escrever `"/games/..."` é o que faz o projeto funcionar no GitHub Pages.

### ✅ Checkpoint 6

No `App.jsx`, teste:

```jsx
import { GAMES } from "./data/games.js";
import { gameUrl } from "./utils/gameUrl.js";

export default function App() {
  return (
    <div className="pagina">
      <h1>{GAMES[0].titulo}</h1>
      <img src={GAMES[0].capa} alt="" width="320" />
      <p>{gameUrl(GAMES[0].pasta)}</p>
    </div>
  );
}
```

Você vê o título, a capa e o texto `/games/cobrinha/index.html`.

---

## Peça 7 — Ícones SVG feitos à mão (`Icon.jsx`)

Em vez de instalar uma biblioteca de ícones inteira para usar 8 ícones, desenhamos cada um com um `<path>` SVG. Crie `src/components/Icon/Icon.jsx`.

Um objeto guarda o "desenho" de cada ícone (JSX também pode ser um valor!):

```jsx
const PATHS = {
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  reiniciar: (
    <>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
      <path d="M4.5 4.5v4h4" />
    </>
  ),
  telaCheia: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  parar: <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />,
  lua: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  // ...teclado, sol e github: veja o arquivo final
};
```

O componente monta a "moldura" SVG comum e escolhe o desenho pelo nome:

```jsx
export default function Icon({ name, size = 18 }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
```

- `viewBox="0 0 24 24"` define um "papel" de 24×24 unidades; o SVG escala para qualquer `size` sem perder qualidade.
- `stroke="currentColor"` faz o ícone usar **a cor do texto** do elemento pai. Trocou o tema? O ícone acompanha sozinho.
- Em JSX, atributos com hífen viram camelCase: `stroke-width` → `strokeWidth`.
- `aria-hidden="true"`: o ícone é decorativo; o texto do botão (ou o `aria-label`) é que descreve a ação.

### ✅ Checkpoint 7

```jsx
<p><Icon name="play" /> <Icon name="reiniciar" size={32} /> <Icon name="lua" /></p>
```

Os três ícones aparecem, na cor do texto.

---

## Peça 8 — Tema claro/escuro e cabeçalho

### 8.1 Conceitos rápidos

- **Estado** (`useState`): a memória do componente. Mudar o estado redesenha a tela.
- **Efeito** (`useEffect`): código que roda **depois** do desenho, para conversar com o mundo fora do React (DOM, `localStorage`, eventos).
- **Hook customizado**: uma função `useAlgo` que junta estado + efeitos para reaproveitar.

### 8.2 `src/hooks/useTheme.js`

```js
import { useCallback, useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "../config/appConfig.js";

// Tema claro/escuro. O valor inicial já foi aplicado pelo script do index.html.
export function useTheme() {
  const [tema, setTema] = useState(() => document.documentElement.dataset.theme || "light");

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, tema);
    } catch {
      // modo privado ou storage bloqueado: o tema só não fica salvo
    }
  }, [tema]);

  const alternar = useCallback(() => setTema((t) => (t === "dark" ? "light" : "dark")), []);

  return { tema, alternar };
}
```

- O valor inicial vem do atributo que o script do `index.html` já colocou no `<html>`.
- O efeito roda sempre que `tema` muda (a lista `[tema]` são as **dependências**) e sincroniza o `<html>` e o `localStorage`.
- `setTema((t) => ...)` recebe o valor **atual** do estado: é a forma segura quando o próximo valor depende do anterior.
- `useCallback` mantém a mesma função `alternar` entre os desenhos.

### 8.3 `src/components/Header/Header.jsx`

O `Header` **não** usa o hook: ele recebe `tema` e `onAlternarTema` por **props**. Quem guarda o estado é o `App`. Assim o `Header` fica simples e reutilizável.

```jsx
import { SITE } from "../../config/appConfig.js";
import Icon from "../Icon/Icon.jsx";
import "./Header.css";

export default function Header({ tema, onAlternarTema }) {
  const escuro = tema === "dark";
  return (
    <header className="header">
      <div className="header-marca">
        <img src={`${import.meta.env.BASE_URL}favicon-32.png`} alt="" width="32" height="32" />
        <div>
          <strong>{SITE.titulo}</strong>
          <span>{SITE.subtitulo}</span>
        </div>
      </div>
```

Repare de novo no `import.meta.env.BASE_URL` para apontar para um arquivo de `public/`.

```jsx
      <nav className="header-acoes" aria-label="Atalhos">
        <a className="botao botao-icone" href={SITE.repositorio} target="_blank" rel="noreferrer">
          <Icon name="github" />
          <span className="some-no-celular">Código</span>
        </a>
        <button
          type="button"
          className="botao botao-icone"
          onClick={onAlternarTema}
          aria-label={escuro ? "Usar tema claro" : "Usar tema escuro"}
          title={escuro ? "Tema claro" : "Tema escuro"}
        >
          <Icon name={escuro ? "sol" : "lua"} />
        </button>
      </nav>
    </header>
  );
}
```

No `Header.css`: `.header` (flex, `justify-content: space-between`), `.header-marca` (título com a fonte `var(--font-pixel)`), `.header-acoes`, e `.some-no-celular` (esconde o texto "Código" em telas pequenas com uma media query).

No `App.jsx`:

```jsx
import Header from "./components/Header/Header.jsx";
import { useTheme } from "./hooks/useTheme.js";
import "./App.css";

export default function App() {
  const { tema, alternar } = useTheme();
  return (
    <div className="pagina">
      <Header tema={tema} onAlternarTema={alternar} />
    </div>
  );
}
```

### ✅ Checkpoint 8

O cabeçalho aparece com ícone, título, botão **Código** e o botão de lua. Clique: o tema troca e o ícone vira sol. Recarregue: o tema continua, sem piscar.

---

## Peça 9 — A seção de um jogo

### 9.1 `src/components/Controls/Controls.jsx`

Uma **lista de definições** (`<dl>`): termo (`<dt>`, as teclas) e descrição (`<dd>`, a ação). É a tag HTML semântica certa para pares "nome: explicação".

```jsx
import "./Controls.css";

export default function Controls({ controles }) {
  return (
    <dl className="controles">
      {controles.map(({ teclas, acao }) => (
        <div key={acao} className="controles-item">
          <dt>
            {teclas.map((tecla) => (
              <kbd key={tecla}>{tecla}</kbd>
            ))}
          </dt>
          <dd>{acao}</dd>
        </div>
      ))}
    </dl>
  );
}
```

- Dois `.map()` aninhados: um para os controles, outro para as teclas de cada controle.
- `<kbd>` é a tag HTML para "tecla do teclado".
- A `key` precisa ser única **entre irmãos**: `acao` serve para os controles e `tecla` para as teclas.

No `Controls.css`: `.controles-item` em linha, e `kbd` desenhado como uma teclinha (borda, sombra embaixo, fonte mono).

### 9.2 `src/components/GameSection/GameSection.jsx`

```jsx
import Controls from "../Controls/Controls.jsx";
import GamePlayer from "../GamePlayer/GamePlayer.jsx";
import "./GameSection.css";

export default function GameSection({ game, primeiro }) {
  const Titulo = primeiro ? "h1" : "h2";
```

> 🤔 **Que truque é esse?** Uma página deve ter **um único `<h1>`** (bom para acessibilidade e SEO). O primeiro jogo usa `<h1>`; os seguintes, `<h2>`. Guardamos o **nome da tag** numa variável com letra maiúscula e usamos `<Titulo>` no JSX. O React entende que `"h1"` é uma tag HTML.

```jsx
  return (
    <section className="jogo" aria-labelledby={`jogo-${game.pasta}`}>
      <div className="jogo-cabecalho">
        <Titulo id={`jogo-${game.pasta}`} className="jogo-titulo">
          {game.titulo}
        </Titulo>
        <p className="jogo-descricao">{game.descricao}</p>
        <ul className="jogo-tecnologias" aria-label="Tecnologias">
          {game.tecnologias.map((tec) => (
            <li key={tec}>{tec}</li>
          ))}
        </ul>
      </div>

      <div className="jogo-grade">
        <GamePlayer game={game} />

        <aside className="jogo-lateral">
          <h3>Como jogar</h3>
          <Controls controles={game.controles} />

          <h3>Sobre o projeto</h3>
          <p>
            Feito por <strong>{game.autor}</strong>
            <br />
            {game.disciplina}
          </p>
          {game.codigoFonte && (
            <a href={game.codigoFonte} target="_blank" rel="noreferrer">
              Ver o código Python do jogo
            </a>
          )}
        </aside>
      </div>
    </section>
  );
}
```

`{game.codigoFonte && (...)}` só mostra o link se o campo existir.

No `GameSection.css`: `.jogo-titulo` com a fonte pixelada, `.jogo-tecnologias` como "etiquetas", e `.jogo-grade` em grid: jogo à esquerda (maior) e lateral à direita, virando uma coluna em telas estreitas.

Para testar antes de existir o `GamePlayer`, crie um provisório `src/components/GamePlayer/GamePlayer.jsx`:

```jsx
export default function GamePlayer({ game }) {
  return <img src={game.capa} alt="" />;
}
```

E no `App.jsx`, dentro de um `<main>`:

```jsx
{GAMES.map((game, i) => (
  <GameSection key={game.pasta} game={game} primeiro={i === 0} />
))}
```

### ✅ Checkpoint 9

Aparece a seção da Cobrinha: título pixelado, descrição, etiquetas de tecnologia, a capa e, ao lado, "Como jogar" com as teclas desenhadas e "Sobre o projeto".

---

## Peça 10 — O coração: `GamePlayer`

Esta é a peça mais importante. Ela mostra a capa com o botão **Jogar** e, depois do clique, o jogo num `<iframe>`, com barra de ações embaixo.

### 10.1 Conceito: por que um `<iframe>`?

Um `<iframe>` é "uma página dentro da página". O pygbag gera um site completo (HTML, CSS, `<canvas>`), e o `<iframe>` é o jeito mais simples e seguro de encaixá-lo:

| Vantagem | Explicação |
|---|---|
| Isolamento | O CSS e o HTML do pygbag não interferem no CSS do portfólio |
| Sem configuração no Vite | O build do pygbag é um site pronto em `public/` |
| Teclado | Com o foco no jogo, as setas movem a cobrinha e **não rolam a página** |
| Desligar de verdade | Remover o `<iframe>` encerra o Python; senão, o jogo continuaria rodando escondido |

> 🤔 **Por que só criar o `<iframe>` depois do clique?** O Python + pygame têm alguns MB. Criando no clique, a página abre rápido para quem só está olhando o portfólio. E o clique conta como **interação do usuário**, que o navegador exige para liberar o som.

### 10.2 Os estados e as referências

Substitua o `GamePlayer.jsx` provisório:

```jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { gameUrl } from "../../utils/gameUrl.js";
import Icon from "../Icon/Icon.jsx";
import "./GamePlayer.css";

export default function GamePlayer({ game }) {
  const [ligado, setLigado] = useState(false);
  const [rodada, setRodada] = useState(0); // mudar a key recria o <iframe> = reiniciar
  const [tecladoNoJogo, setTecladoNoJogo] = useState(false);
  const [telaCheia, setTelaCheia] = useState(false);
  const molduraRef = useRef(null);
  const iframeRef = useRef(null);

  const src = gameUrl(game.pasta);
  const podeTelaCheia = typeof document !== "undefined" && document.fullscreenEnabled;
```

| Estado | Para quê |
|---|---|
| `ligado` | Mostra a capa (`false`) ou o `<iframe>` (`true`) |
| `rodada` | Um contador usado como `key` do `<iframe>` (ver 10.6) |
| `tecladoNoJogo` | Se as teclas estão indo para o jogo ou para a página |
| `telaCheia` | Se a moldura está em tela cheia |

**`useRef`** cria uma "caixinha" (`.current`) que guarda um elemento do DOM (a moldura e o `<iframe>`) sem causar redesenho. Precisamos deles para chamar métodos nativos: `focus()` e `requestFullscreen()`.

### 10.3 Dando o foco ao jogo

```jsx
  const focarJogo = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    iframe.focus();
    try {
      // mesma origem (o jogo está em public/), então dá para focar o canvas do pygbag
      iframe.contentWindow?.focus();
      iframe.contentDocument?.getElementById("canvas")?.focus();
    } catch {
      // se um dia o jogo vier de outro domínio, o clique do usuário resolve
    }
  }, []);
```

> 🤔 **"Mesma origem"?** Por segurança, o navegador só deixa uma página mexer **dentro** de um `<iframe>` se os dois vierem do mesmo domínio (a *same-origin policy*). Como o jogo está em `public/` do próprio site, temos acesso ao `contentDocument` e focamos direto o `<canvas>` do pygbag. Se não tivéssemos, o `try/catch` evita erro e o usuário clica no jogo.

### 10.4 Descobrindo se o teclado está no jogo

Quando o usuário clica **dentro** do `<iframe>`, a página principal perde o foco (evento `blur`) e o `document.activeElement` passa a ser o `<iframe>`:

```jsx
  useEffect(() => {
    if (!ligado) return undefined;
    const aoSairDaPagina = () =>
      setTimeout(() => setTecladoNoJogo(document.activeElement === iframeRef.current), 0);
    const aoVoltarParaPagina = () => setTecladoNoJogo(false);
    window.addEventListener("blur", aoSairDaPagina);
    window.addEventListener("focus", aoVoltarParaPagina);
    return () => {
      window.removeEventListener("blur", aoSairDaPagina);
      window.removeEventListener("focus", aoVoltarParaPagina);
    };
  }, [ligado]);
```

- Só escutamos enquanto o jogo está ligado.
- O `setTimeout(..., 0)` espera o navegador terminar de mudar o foco antes de conferir quem ficou com ele.
- A função devolvida é a **limpeza**: remove os ouvintes quando o jogo desliga ou o componente sai da tela.

### 10.5 Tela cheia (Fullscreen API)

Acompanhamos se a moldura está em tela cheia (o usuário pode sair com **Esc**, sem passar pelo nosso botão):

```jsx
  useEffect(() => {
    const atualizar = () => setTelaCheia(document.fullscreenElement === molduraRef.current);
    document.addEventListener("fullscreenchange", atualizar);
    return () => document.removeEventListener("fullscreenchange", atualizar);
  }, []);

  function alternarTelaCheia() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      molduraRef.current?.requestFullscreen().then(focarJogo).catch(() => {});
    }
  }
```

`requestFullscreen()` devolve uma **Promise** (uma promessa de resultado futuro): quando a tela cheia entra (`.then`), devolvemos o foco ao jogo. O `.catch` ignora recusas (alguns navegadores bloqueiam).

> 💡 Colocamos em tela cheia a **moldura**, e não o `<iframe>`, para manter a borda escura e a proporção do jogo.

### 10.6 Reiniciar e desligar

```jsx
  function reiniciar() {
    setRodada((r) => r + 1);
  }

  function desligar() {
    if (document.fullscreenElement) document.exitFullscreen();
    setLigado(false);
    setTecladoNoJogo(false);
  }
```

> 🤔 **Como somar 1 num número reinicia o jogo?** O `<iframe>` usa `key={rodada}`. Quando a `key` de um elemento muda, o React entende que é **outro** elemento: destrói o antigo e cria um novo do zero. Um `<iframe>` novo carrega a página de novo, e o Python recomeça. É um truque muito útil para "resetar" qualquer componente.

### 10.7 A tela: capa ou `<iframe>`

```jsx
  return (
    <div className="player">
      <div
        ref={molduraRef}
        className={`player-moldura${telaCheia ? " is-fullscreen" : ""}`}
        style={{ "--proporcao": `${game.largura} / ${game.altura}` }}
      >
        <div className="player-tela">
          {ligado ? (
            <iframe
              key={rodada}
              ref={iframeRef}
              src={src}
              title={`Jogo ${game.titulo}`}
              allow="autoplay; fullscreen; gamepad"
              onLoad={focarJogo}
            />
          ) : (
            <button type="button" className="player-capa" onClick={() => setLigado(true)}>
              <img src={game.capa} alt="" width={game.largura} height={game.altura} />
              <span className="player-jogar">
                <Icon name="play" />
                Jogar
              </span>
            </button>
          )}
        </div>
      </div>
```

- `style={{ "--proporcao": "640 / 480" }}` passa uma **variável CSS** do React para o CSS. No `GamePlayer.css`, a tela usa `aspect-ratio: var(--proporcao)`, então outro jogo com outro tamanho ganha a proporção certa automaticamente.
- `allow="autoplay; fullscreen; gamepad"` libera som, tela cheia e controles de videogame dentro do `<iframe>`.
- `onLoad={focarJogo}`: assim que o `index.html` do pygbag carrega, o teclado vai para o jogo.
- A capa é um `<button>` (funciona com Tab + Enter) com `alt=""` porque o texto "Jogar" já descreve a ação.

### 10.8 A barra de ações

```jsx
      <div className="player-barra" aria-live="polite">
        {ligado ? (
          <>
            <p className={`player-status${tecladoNoJogo ? " is-ativo" : ""}`}>
              <Icon name="teclado" />
              {tecladoNoJogo ? "Teclado no jogo" : "Clique no jogo para usar o teclado"}
            </p>
            <div className="player-acoes">
              {podeTelaCheia && (
                <button type="button" className="botao" onClick={alternarTelaCheia}>
                  <Icon name="telaCheia" />
                  Tela cheia
                </button>
              )}
              <button type="button" className="botao" onClick={reiniciar}>
                <Icon name="reiniciar" />
                Reiniciar
              </button>
              <button type="button" className="botao" onClick={desligar}>
                <Icon name="parar" />
                Fechar jogo
              </button>
            </div>
          </>
        ) : (
          <p className="player-status">
            O jogo roda no navegador, sem instalar nada. Na primeira vez ele baixa o Python (alguns MB).
          </p>
        )}
      </div>
    </div>
  );
}
```

`aria-live="polite"` faz leitores de tela anunciarem quando o status muda para "Teclado no jogo".

### 10.9 O CSS da "tela"

O ponto conceitual do `GamePlayer.css` é a moldura com proporção fixa:

```css
.player-moldura {
  padding: 10px;
  border-radius: 14px;
  background: var(--bezel);
  box-shadow: 0 0 0 2px var(--ink), 8px 8px 0 0 var(--py-blue);
}

.player-tela {
  position: relative;
  aspect-ratio: var(--proporcao);
  overflow: hidden;
  border-radius: 6px;
}

.player-tela iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
```

Complete com `.player-capa` (cobre a tela, imagem com `filter: brightness(0.75)` que clareia no `:hover`), `.player-jogar` (botão amarelo grande no centro), `.player-barra`, `.player-status` (+ `.is-ativo` em verde, `var(--ok)`), `.player-acoes`, e `.player-moldura.is-fullscreen` (centraliza o jogo na tela inteira mantendo a proporção). Consulte o arquivo final para os detalhes.

### ✅ Checkpoint 10

- A página mostra a capa escurecida com o botão **Jogar**. Abra o DevTools → Network: **nenhum** arquivo do jogo foi baixado ainda.
- Clique **Jogar**: o jogo carrega dentro da moldura e o status vira "Teclado no jogo". As setas movem a cobrinha e a página **não rola**.
- Clique fora do jogo: "Clique no jogo para usar o teclado".
- **Reiniciar**: o jogo volta ao menu do zero. **Tela cheia**: ocupa a tela; Esc sai. **Fechar jogo**: volta para a capa.

---

## Peça 11 — Fechamento: `HowItWorks`, `Footer` e o `App` final

### 11.1 `src/components/HowItWorks/HowItWorks.jsx`

Uma seção que explica, na própria página, o caminho do Pygame até o site. Os passos são **dados** num array:

```jsx
import "./HowItWorks.css";

const PASSOS = [
  {
    titulo: "Deixe o laço principal assíncrono",
    texto:
      "O pygbag roda o Python dentro do navegador, que precisa de um respiro a cada quadro para desenhar a tela. O laço vai para uma função async e ganha um await no final.",
    codigo: `import asyncio

async def main():
    while rodando:
        ...  # eventos, regras e desenho
        pygame.display.flip()
        await asyncio.sleep(0)

asyncio.run(main())`,
  },
  // ...mais 3 passos: "Teste com o pygbag", "Gere o build e copie para public/"
  //    e "Cadastre o jogo na página" (veja o arquivo final)
];
```

As crases (`` ` ``) criam **template strings**, que podem ter várias linhas: perfeito para guardar trechos de código.

```jsx
export default function HowItWorks() {
  return (
    <section className="passos" aria-labelledby="passos-titulo">
      <h2 id="passos-titulo">Do Pygame para o site</h2>
      <p className="passos-intro">
        O mesmo main.py roda no computador com <code>python main.py</code> e aqui na página. O
        caminho tem quatro passos; o README do projeto explica cada um com mais detalhes.
      </p>
      <ol>
        {PASSOS.map((passo) => (
          <li key={passo.titulo}>
            <h3>{passo.titulo}</h3>
            <p>{passo.texto}</p>
            <pre>
              <code>{passo.codigo}</code>
            </pre>
          </li>
        ))}
      </ol>
    </section>
  );
}
```

> 🤔 Usar `<ol>` (lista **ordenada**) não é só estética: os passos são uma sequência de verdade, e o leitor de tela anuncia "item 1 de 4". No `HowItWorks.css`, os números grandes são feitos com contador CSS.

### 11.2 `src/components/Footer/Footer.jsx`

```jsx
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        Jogo feito com <a href="https://pyga.me/" target="_blank" rel="noreferrer">pygame-ce</a> e
        convertido para o navegador com o{" "}
        <a href="https://github.com/pygame-web/pygbag" target="_blank" rel="noreferrer">pygbag</a>.
        Site em React + Vite.
      </p>
    </footer>
  );
}
```

### 11.3 O `App.jsx` final

```jsx
import Footer from "./components/Footer/Footer.jsx";
import GameSection from "./components/GameSection/GameSection.jsx";
import Header from "./components/Header/Header.jsx";
import HowItWorks from "./components/HowItWorks/HowItWorks.jsx";
import { GAMES } from "./data/games.js";
import { useTheme } from "./hooks/useTheme.js";
import "./App.css";

export default function App() {
  const { tema, alternar } = useTheme();

  return (
    <div className="pagina">
      <Header tema={tema} onAlternarTema={alternar} />
      <main>
        {GAMES.map((game, i) => (
          <GameSection key={game.pasta} game={game} primeiro={i === 0} />
        ))}
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}
```

Veja como o `App` ficou curto: ele só **encaixa as peças**. Toda a lógica está nos componentes, no hook e nos dados.

### ✅ Checkpoint 11

A página completa: cabeçalho, seção da Cobrinha com o jogo e os controles, "Do Pygame para o site" com 4 passos numerados e o rodapé. Alterne o tema e veja tudo acompanhar, inclusive os ícones.

---

## Peça 12 — Deploy

Tudo neste projeto é **estático**: o Python roda no navegador de quem visita. Não há servidor Python em lugar nenhum, então qualquer hospedagem de site estático serve.

### 12.1 Testar o build

```bash
npm run build
npm run preview
```

O `build` gera a pasta `dist/` (com `dist/games/cobrinha/` copiada de `public/`). O `preview` serve essa pasta (geralmente em `http://localhost:4173`). Teste o jogo ali antes de publicar.

### 12.2 Vercel

1. Faça o commit **incluindo** a pasta `public/games/` e suba para o GitHub.
2. Em [vercel.com/new](https://vercel.com/new), clique **Import** no repositório (preset **Vite**).
3. **Deploy**. Não há variáveis de ambiente.

### 12.3 GitHub Pages

Como o `vite.config.js` usa `base: "./"`, o `dist/` funciona numa subpasta (`https://seu-usuario.github.io/portfolio/`):

```bash
npm run build
# publique o conteúdo de dist/ na branch gh-pages (ou pelo GitHub Actions)
```

> ⚠️ **Mudou o `main.py` e o site continua igual?** O site usa a **cópia** em `public/games/`. Rode `npm run game:build` de novo e recarregue com `Ctrl + Shift + R`.

### ✅ Checkpoint 12

Abra o endereço publicado no celular, toque em **Jogar** e jogue deslizando o dedo. 🎉

---

## 🧪 Teste final / checklist

- [ ] `python game/cobrinha/main.py` roda no computador ("Rodando no computador").
- [ ] `pygbag game/cobrinha` roda em `localhost:8000` ("Rodando no navegador").
- [ ] `npm run game:build` termina com `✔ Copiado para public/games/cobrinha/` e mostra o ajuste `"r:gz" -> "r:*"`.
- [ ] `npm run dev`: a página abre rápido e nenhum arquivo do jogo é baixado antes do clique.
- [ ] **Jogar** carrega o jogo; o status alterna entre "Teclado no jogo" e "Clique no jogo...".
- [ ] As setas movem a cobrinha sem rolar a página.
- [ ] **Reiniciar**, **Tela cheia** (e sair com Esc) e **Fechar jogo** funcionam.
- [ ] O tema alterna, é lembrado e não pisca.
- [ ] Há um único `<h1>` na página: o título do primeiro jogo (o nome do site no cabeçalho é um `<strong>`).
- [ ] `npm run build && npm run preview` funciona igual.
- [ ] No celular, dá para jogar com toques e deslizes.

---

## 🚀 Desafios para ir além

1. **Seu jogo:** crie `game/meu-jogo/main.py` (com imagens em `assets/` e sons em `.ogg`), rode `npm run game:build -- meu-jogo` e adicione um segundo objeto em `games.js`. A página mostra os dois.
2. **Recorde persistente:** no Python, quando `NO_NAVEGADOR` for `True`, salve o recorde no `localStorage` do navegador (pesquise `platform.window.localStorage` no pygbag).
3. **Indicador de carregamento:** mostre "Carregando o Python..." por cima do `<iframe>` até o `onLoad` disparar.
4. **Botões de toque:** para celulares, adicione setas na tela (fora do jogo) que enviem teclas para o `<iframe>` via `iframe.contentWindow.dispatchEvent(new KeyboardEvent(...))`.
5. **Níveis com obstáculos:** a cada 10 maçãs, coloque paredes no meio do tabuleiro (e ajuste `bateu` e `sortear_maca`).
6. **Deploy automático:** crie um GitHub Actions que roda `npm run build` e publica o `dist/` no GitHub Pages a cada push.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Pygame / pygame-ce** | Biblioteca Python para jogos 2D; a *community edition* é a que roda no navegador |
| **pygbag** | Ferramenta que empacota um jogo Pygame como site estático com Python em WebAssembly |
| **WebAssembly (wasm)** | Formato que permite rodar no navegador programas compilados de outras linguagens |
| **`async` / `await asyncio.sleep(0)`** | Laço que devolve a vez ao navegador a cada quadro, para a aba não congelar |
| **Máquina de estados** | O jogo está sempre em um estado (menu, jogando, pausa, fim) que define o que acontece |
| **Passo fixo** | Atualizar a lógica num ritmo constante, independente dos quadros por segundo |
| **`public/`** | Pasta do Vite copiada para o site sem processamento |
| **`base` / `import.meta.env.BASE_URL`** | Raiz dos caminhos do site; `"./"` funciona em subpastas |
| **Componente / props** | Função que devolve JSX / parâmetros que o pai passa ao filho |
| **Estado / efeito** | Memória que redesenha a tela / código que roda depois do desenho, com limpeza |
| **`useRef`** | Referência a um elemento do DOM, sem redesenhar |
| **`key`** | Identidade de um elemento; mudá-la recria o elemento (reiniciar o jogo) |
| **`<iframe>` / same-origin** | Página dentro da página / regra que só deixa mexer no `<iframe>` se for do mesmo domínio |
| **Fullscreen API** | `requestFullscreen()`, `exitFullscreen()` e o evento `fullscreenchange` |

**Documentação oficial**

- pygbag: <https://github.com/pygame-web/pygbag> e wiki <https://pygame-web.github.io/>
- pygame-ce: <https://pyga.me/docs/>
- Python `asyncio`: <https://docs.python.org/pt-br/3/library/asyncio.html>
- React: <https://react.dev/learn>
- Vite (`public/` e `base`): <https://vite.dev/guide/assets> e <https://vite.dev/config/shared-options#base>
- Node.js `child_process`: <https://nodejs.org/api/child_process.html>
- MDN `<iframe>`: <https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/iframe>
- MDN Fullscreen API: <https://developer.mozilla.org/pt-BR/docs/Web/API/Fullscreen_API>
- MDN `aspect-ratio`: <https://developer.mozilla.org/pt-BR/docs/Web/CSS/aspect-ratio>
- Vercel + Vite: <https://vercel.com/docs/frameworks/frontend/vite>

Parabéns! Você encaixou a última peça. 🧱🎉 Agora troque a Cobrinha pelo **seu** jogo e coloque-o no seu portfólio.
