# 🧱 Tutorial: construindo o CurvasBezier passo a passo

> Você vai construir, do zero, uma página em que **qualquer logo ganha vida em quatro animações** (Partículas, Bandeira, Órbita e Pulo), todas feitas com a **mesma fórmula**: a curva de Bézier cúbica. No caminho você vai escrever à mão a mesma matemática que o navegador usa na `cubic-bezier()` do CSS.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a mesa vazia e encaixa **uma peça de cada vez**. A cada peça, você confere se ela ficou firme (✅ **Checkpoint**) antes de seguir. No final, a sua construção vai ser igual ao projeto que está no repositório.

> 💡 **Combinado:** digite o código você mesmo, trecho por trecho. Ler, digitar e errar é o que faz o conhecimento "grudar". Se travar, compare com o arquivo final do repositório, mas só depois de tentar.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender para que serve cada arquivo.
- Pensar a tela em **componentes** que recebem **props** (inclusive `children`).
- Guardar informação que muda com **`useState`**, reagir a mudanças com **`useEffect`** e guardar coisas "fora da tela" com **`useRef`**.
- A **matemática da curva de Bézier cúbica**: a fórmula, a derivada (tangente), o algoritmo de **De Casteljau** e o **comprimento de arco**.
- Como a **`cubic-bezier()` do CSS** funciona por dentro (e por que precisamos do método de **Newton-Raphson**).
- Desenhar no **`<canvas>`** a 60 quadros por segundo com **`requestAnimationFrame`**.
- Desenhar curvas em **SVG** e arrastar pontos com **Pointer Events**.
- Ler e alterar os **pixels de uma imagem** (remover o fundo de uma logo).
- Receber arquivos com `<input type="file">` e **arrastar e soltar**.
- Gravar o canvas em **vídeo** com `MediaRecorder`.
- Publicar o site na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | roda o Vite e o `npm` | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **VS Code** (ou outro editor) | escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Um navegador moderno** (Chrome, Edge, Firefox ou Safari) | ver o resultado e usar o DevTools (F12) | — |
| **Conta na Vercel** (opcional) | publicar na internet | [vercel.com](https://vercel.com), entre com o GitHub |

🔑 **Boa notícia:** este projeto **não usa nenhuma API externa nem chave**. Não existe `.env`, não existe servidor. Tudo roda no navegador, e a imagem enviada pelo usuário **nunca sai do computador dele**.

Você precisa saber HTML, CSS e JavaScript básico (variáveis, funções, arrays, objetos, `map`/`forEach`). React e a matemática a gente aprende juntos. Se você lembra o que é uma média ponderada, já tem tudo o que precisa.

---

## 🗺️ Mapa das peças

Esta é a ordem em que você vai encaixar as peças:

```text
Peça 1  — Projeto Vite + React do zero (limpeza, react-icons, fonte, logo)
Peça 2  — Estilos globais (index.css)
Peça 3  — PageLayout: a moldura da página (props e children)
Peça 4  — bezier.js (parte 1): a fórmula, a tangente e De Casteljau
Peça 5  — bezier.js (parte 2): o easing do CSS + presets.js
Peça 6  — loadLogo.js: abrir a imagem, remover o fundo, cortar bordas
Peça 7  — draw.js: o "estojo de canetas" do modo Mostrar curvas
Peça 8  — O primeiro efeito: Pulo (jump.js) e a lista effects.js
Peça 9  — LogoStage: o <canvas> e o loop de animação
Peça 10 — App.jsx: carregando a logo e ligando tudo
Peça 11 — EffectPicker: escolher o efeito (e guardar no endereço #)
Peça 12 — StageControls: pausar, curvas, velocidade e fundo
Peça 13 — Enviar a sua logo: botão, arrastar e soltar, validação
Peça 14 — Efeito Partículas
Peça 15 — Efeito Bandeira
Peça 16 — Efeito Órbita
Peça 17 — CodeBlock + EasingEditor: a curva que você arrasta
Peça 18 — EffectDetails: explicando cada efeito
Peça 19 — Gravar 6 segundos de vídeo (useCanvasRecorder)
Peça 20 — Deploy na Vercel
```

E esta é a **árvore de pastas final**:

```text
CurvasBezier/
├── public/
│   ├── favicon.png
│   └── pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── CodeBlock/       (CodeBlock.jsx + CodeBlock.css)
│   │   ├── EasingEditor/    (EasingEditor.jsx + EasingEditor.css)
│   │   ├── EffectDetails/   (EffectDetails.jsx + EffectDetails.css)
│   │   ├── EffectPicker/    (EffectPicker.jsx + EffectPicker.css)
│   │   ├── LogoStage/       (LogoStage.jsx + LogoStage.css)
│   │   ├── PageLayout/      (PageLayout.jsx + PageLayout.css)
│   │   └── StageControls/   (StageControls.jsx + StageControls.css)
│   ├── data/
│   │   ├── effects.js       ← a lista dos 4 efeitos
│   │   └── presets.js       ← easings prontos e cores do palco
│   ├── effects/
│   │   ├── flag.js          ← Bandeira
│   │   ├── jump.js          ← Pulo
│   │   ├── orbit.js         ← Órbita
│   │   └── particles.js     ← Partículas
│   ├── hooks/
│   │   └── useCanvasRecorder.js
│   ├── utils/
│   │   ├── bezier.js        ← TODA a matemática
│   │   ├── draw.js          ← desenho das curvas no canvas
│   │   └── loadLogo.js      ← prepara a imagem
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

> 🤔 **Por que separar em tantas pastas?** Cada pasta tem um "tipo" de responsabilidade: `components` desenha a interface React, `effects` sabe animar, `utils` faz contas e `data` guarda listas fixas. Quando você quiser mudar a matemática, sabe que é em `utils/bezier.js`; quando quiser mudar um botão, é em `components/`. É como organizar as peças de LEGO por cor antes de montar.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos web modernos. Ele monta um servidor de desenvolvimento que recarrega a página sozinho quando você salva um arquivo.

Abra o terminal na pasta onde você guarda seus projetos e rode:

```bash
npm create vite@latest CurvasBezier -- --template react
cd CurvasBezier
npm install
```

- `npm create vite@latest` baixa o criador de projetos do Vite.
- `--template react` escolhe o modelo com **React em JavaScript**.
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

Agora instale a única biblioteca extra do projeto:

```bash
npm install react-icons
```

Abra o `package.json`. As dependências principais devem ficar parecidas com isto (os números podem ser um pouco mais novos):

```json
"dependencies": {
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-icons": "^5.7.0"
},
"devDependencies": {
  "@types/react": "^19.2.18",
  "@types/react-dom": "^19.2.7",
  "@vitejs/plugin-react": "^6.1.1",
  "oxlint": "^1.81.0",
  "vite": "^8.3.0"
}
```

Para que serve cada uma:

| Pacote | Para quê |
| --- | --- |
| `react` | a biblioteca que monta a interface em **componentes** |
| `react-dom` | conecta o React ao navegador (ao DOM, a árvore de elementos HTML) |
| `react-icons` | milhares de ícones prontos como componentes React. Vamos usar os da família **Tabler** (`react-icons/tb`) |
| `vite` + `@vitejs/plugin-react` | servidor de desenvolvimento e empacotador (`npm run build`) |
| `oxlint` | o "corretor ortográfico" do código: aponta erros comuns (`npm run lint`) |
| `@types/...` | dicas de autocompletar para o editor |

> 🧮 **Repare no que NÃO está aí:** nenhuma biblioteca de animação (GSAP, Framer Motion...). Toda a matemática das curvas você vai escrever à mão, para entender de verdade.

O `vite.config.js` gerado já está certo e não precisa de mudança:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
});
```

### 1.2 Limpando o template

O Vite cria uma página de exemplo (contador, logos do Vite e do React). Vamos jogar isso fora:

1. Apague `src/App.css` e os arquivos de exemplo dentro de `src/assets/` e de `public/` (logos do Vite/React).
2. Crie a pasta `src/assets/images/` e coloque nela a imagem `pucminas-logo.png` (pegue no repositório do professor).
3. Coloque em `public/` o `favicon.png` (o ícone da aba) e uma cópia de `pucminas-logo.png`.

> 🤔 **`public/` ou `src/assets/`?** Arquivos em `public/` são servidos "como estão" no endereço `/nome-do-arquivo` (bom para o favicon, que o `index.html` precisa achar). Arquivos em `src/assets/` são **importados no JavaScript** (`import pucLogo from "..."`): o Vite otimiza e dá um nome com "impressão digital" no build.

### 1.3 O `index.html`

Substitua o conteúdo do `index.html` da raiz:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Curvas de Bézier - Logo animada</title>

    <!-- Fonte Montserrat - Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

O ponto mais importante é o `<div id="root"></div>`: é a "caixa vazia" onde o React vai montar toda a página. O `<script type="module">` carrega o nosso JavaScript.

### 1.4 O `main.jsx`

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

- `createRoot(...)` diz ao React: "a partir de agora, você manda nessa `<div id="root">`".
- `<App />` é o **componente** principal. Um componente é uma **função que devolve um pedaço de tela** (escrito em **JSX**, que parece HTML dentro do JavaScript).
- `<StrictMode>` é um "modo exigente" que só existe em desenvolvimento: ele roda alguns efeitos **duas vezes** de propósito, para revelar bugs. Guarde isso, vai importar na Peça 10.

Por enquanto, crie um `src/App.jsx` provisório:

```jsx
function App() {
  return <h1>Curvas de Bézier</h1>;
}

export default App;
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver o título "Curvas de Bézier" (ainda feio, sem estilo) e o favicon na aba.

> ⚠️ **Erro comum:** `Failed to resolve import "./index.css"`. Você apagou o `index.css`? Crie um vazio em `src/index.css` por enquanto; ele ganha conteúdo na próxima peça.

---

## Peça 2 — Estilos globais (`index.css`)

O `src/index.css` vale para a página inteira. Ele tem quatro partes. Escreva a primeira, que é a mais importante conceitualmente:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --brand: #005380;      /* azul PUC Minas */
  --brand-deep: #00334f;
  --brand-mid: #0a6ea6;
  --brand-soft: #4fa8d8;

  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --surface: #ffffff;

  --error-background: #fef2f2;
  --error-border: #fecaca;
  --error-text: #b91c1c;

  --radius: 12px;
}
```

- O `*` com `box-sizing: border-box` é um **reset**: faz `width` incluir o padding e a borda, o que evita muita conta de cabeça.
- As linhas `--brand: ...` são **variáveis CSS** (custom properties). Você escreve a cor uma vez e usa em todo lugar com `var(--brand)`. Para mudar o tema, muda num lugar só.

Depois complete o arquivo com:

- `body`: fonte `"Montserrat", sans-serif`, fundo `var(--background)`, `display: flex` para centralizar o card.
- `input, button, select, textarea { font: inherit; }` — para os botões usarem a mesma fonte da página.
- As classes que o `App.jsx` vai usar: `.stage-hint` (texto pequeno de dica), `.message` e `.message-error` (caixa vermelha de erro, com `display: flex` e o ícone ao lado) e `.study-grid` (uma grade de **duas colunas** que vira uma coluna em telas menores que `860px`, via `@media`).

> 📎 Os detalhes visuais (sombras, tamanhos exatos) estão no `src/index.css` do repositório. Não precisa decorar: o importante é entender **variáveis**, **reset** e **media queries**.

### ✅ Checkpoint 2

O título agora aparece em Montserrat, sobre um fundo cinza bem claro.

---

## Peça 3 — `PageLayout`: a moldura da página

Todo projeto da disciplina tem a mesma "moldura": uma faixa azul com a logo da PUC, um título e o conteúdo embaixo. Vamos criar isso como um **componente reutilizável**.

Crie `src/components/PageLayout/PageLayout.jsx`:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import "./PageLayout.css";

const PageLayout = ({ icon: Icon, brand, title, description, children }) => (
  <div className="page-container">
    <header className="page-hero">
      <img src={pucLogo} alt="Logo PUC Minas" className="page-hero-puc" />
      <span className="page-hero-divider" aria-hidden="true" />
      <div className="page-hero-brand">
        {Icon && <Icon className="page-hero-icon" aria-hidden="true" />}
        <span>{brand}</span>
      </div>
    </header>

    <section className="page-intro">
      <span className="page-label">PUC MINAS</span>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">Projeto didático · PUC Minas · React + Vite</footer>
  </div>
);

export default PageLayout;
```

Vamos destrinchar os conceitos novos:

- **Props** são os "parâmetros" de um componente. Quem usa escreve `<PageLayout title="Olá">` e o componente recebe `{ title: "Olá" }`. Aqui usamos **desestruturação** (`({ icon, brand, title, ... })`) para tirar cada prop do objeto.
- **`icon: Icon`** renomeia a prop `icon` para `Icon` com letra maiúscula. Por quê? No JSX, `<icon />` (minúsculo) seria tratado como uma tag HTML; `<Icon />` (maiúsculo) é tratado como componente. Assim podemos passar **um ícone do react-icons como prop**.
- **`children`** é uma prop especial: é tudo o que fica **entre** a tag de abertura e a de fechamento. Funciona como um "encaixe" de LEGO onde qualquer conteúdo cabe.
- **`{Icon && <Icon />}`** é renderização condicional: se `Icon` existir, desenha; se não, não desenha nada.
- `aria-hidden="true"` esconde enfeites dos leitores de tela (acessibilidade).

Crie também `PageLayout.css` com as classes `.page-container` (o card branco, `width: min(920px, 92vw)`, cantos arredondados e sombra), `.page-hero` (faixa azul com gradiente, `display: flex`, logos centralizadas), `.page-intro`, `.page-content` e `.page-footer`. Copie os detalhes visuais do repositório.

Agora use a moldura no `App.jsx`:

```jsx
import { TbVectorBezier2 } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={TbVectorBezier2}
      brand="Curvas de Bézier"
      title="Logo animada com curvas de Bézier"
      description="Envie a logo que quiser e veja ela se mexer em quatro animações. Todas são feitas com a mesma fórmula: a curva de Bézier cúbica, a mesma do CSS, do SVG e da ferramenta Caneta do Figma."
    >
      <p>Aqui vai entrar o palco.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 3

Você vê um card branco centralizado, com a faixa azul (logo da PUC + ícone de curva + "Curvas de Bézier"), o título, a descrição e o texto "Aqui vai entrar o palco."

---

## Peça 4 — `bezier.js` (parte 1): a fórmula da curva

Agora vem o coração do projeto. Antes de qualquer código, entenda a ideia.

### O que é uma curva de Bézier cúbica?

Ela é definida por **4 pontos**:

```text
P0  ponto inicial   (a curva passa por ele)
P1  controle 1      (puxa a curva, como um ímã, mas ela não encosta nele)
P2  controle 2      (idem)
P3  ponto final     (a curva passa por ele)
```

Um número **t** vai de 0 a 1. Para cada t, a fórmula dá um ponto da curva:

```text
B(t) = (1−t)³·P0 + 3(1−t)²t·P1 + 3(1−t)t²·P2 + t³·P3
```

Com `t = 0`, só sobra P0. Com `t = 1`, só sobra P3. No meio, o ponto é uma **média ponderada** dos quatro (os pesos sempre somam 1). Calculando para t = 0; 0,01; 0,02... e ligando os pontos, a curva aparece.

> 📜 **Um pouco de história:** nos anos 1960, Paul de Casteljau (Citroën) e Pierre Bézier (Renault) inventaram, cada um na sua fábrica, um jeito de descrever a lataria dos carros para as máquinas de corte. Bézier publicou primeiro; por isso a curva leva o nome dele.

### 4.1 Os blocos básicos

Crie `src/utils/bezier.js` e comece pelos tijolinhos:

```js
export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const lerp = (a, b, t) => a + (b - a) * t;

/** Interpolação linear entre dois pontos {x, y}. */
export const lerpPoint = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
```

- `clamp` "prende" um número dentro de um intervalo (por padrão, entre 0 e 1).
- `lerp` (**l**inear int**erp**olation) anda uma fração `t` do caminho entre `a` e `b`. `lerp(10, 20, 0.5)` dá `15`. É a Bézier **linear**, a mais simples de todas: uma reta.
- `lerpPoint` faz o mesmo com pontos `{x, y}`.

### 4.2 A cúbica em uma dimensão

```js
/** Bézier cúbica em UMA dimensão (só números). Usada no easing e na bandeira. */
export const cubic1D = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
```

É a fórmula escrita direto, com `u = 1 − t` para não repetir conta. Repare nos números `1, 3, 3, 1`: são a linha 3 do triângulo de Pascal.

> 🤔 **Por que em uma dimensão?** Porque um ponto 2D é só "a mesma conta duas vezes": uma para o x e outra para o y. E em alguns lugares (easing, bandeira) nós só precisamos de **um** número.

### 4.3 A derivada (a direção da curva)

```js
/** Derivada da Bézier cúbica em uma dimensão (a "inclinação" da curva). */
export const cubic1DDerivative = (a, b, c, d, t) => {
  const u = 1 - t;
  return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
};
```

A **derivada** diz **para onde e com que velocidade** o ponto está andando naquele instante. Não se assuste com o nome: pense na seta do velocímetro de um carro. Vamos usá-la para **inclinar a logo nas curvas** (Órbita) e para **fazer sombra** (Bandeira).

### 4.4 Ponto e tangente em 2D

```js
export const cubicPoint = (p0, p1, p2, p3, t) => ({
  x: cubic1D(p0.x, p1.x, p2.x, p3.x, t),
  y: cubic1D(p0.y, p1.y, p2.y, p3.y, t),
});

export const cubicTangent = (p0, p1, p2, p3, t) => ({
  x: cubic1DDerivative(p0.x, p1.x, p2.x, p3.x, t),
  y: cubic1DDerivative(p0.y, p1.y, p2.y, p3.y, t),
});
```

Exatamente o que prometemos: a conta 1D aplicada no x e no y.

### 4.5 O algoritmo de De Casteljau

Existe outro jeito de achar o **mesmo** ponto, sem a fórmula, só com `lerp`. Para t = 0,3:

1. Ande 30% de P0→P1, de P1→P2 e de P2→P3. Sobram **3 pontos**.
2. Ande 30% entre esses 3. Sobram **2 pontos**.
3. Ande 30% entre esses 2. Sobra **1 ponto**: ele está na curva!

```js
export const deCasteljau = (points, t) => {
  const levels = [points];
  let current = points;

  while (current.length > 1) {
    const next = [];
    for (let i = 0; i < current.length - 1; i += 1) {
      next.push(lerpPoint(current[i], current[i + 1], t));
    }
    levels.push(next);
    current = next;
  }

  return levels;
};
```

A função devolve **todos os níveis** (4 pontos, 3, 2, 1), não só o resultado. Por quê? Porque no modo **Mostrar curvas** vamos **desenhar** essas linhas intermediárias, e o aluno vai ver a curva "nascendo".

### ✅ Checkpoint 4

Teste a matemática antes de seguir. No `App.jsx`, coloque temporariamente (fora da função `App`):

```js
import { cubicPoint, deCasteljau } from "./utils/bezier";

const P = [{ x: 0, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 }, { x: 100, y: 0 }];
console.log("fórmula:", cubicPoint(...P, 0.3));
console.log("De Casteljau:", deCasteljau(P, 0.3).at(-1)[0]);
```

Abra o console (F12). Os **dois resultados devem ser iguais** (`x: 21.6, y: 63`). Duas estradas diferentes, mesmo destino. Depois apague esse teste.

---

## Peça 5 — `bezier.js` (parte 2): o easing do CSS

### A `cubic-bezier()` do CSS

Você talvez já tenha escrito isto:

```css
.botao { transition: transform 0.4s ease-in-out; }
```

Por dentro, `ease-in-out` é **`cubic-bezier(0.42, 0, 0.58, 1)`**: uma curva de Bézier cúbica! Mas aqui ela não é um caminho na tela, é um **gráfico**:

- eixo **x = tempo** (0 = começo da animação, 1 = fim);
- eixo **y = progresso** (0 = posição inicial, 1 = posição final);
- **P0 = (0, 0)** e **P3 = (1, 1)** são fixos. Você só escolhe P1 e P2.

Isso se chama **easing** ("suavização"): a função que decide se a animação começa devagar, termina devagar, passa do ponto...

### O problema (e a solução esperta)

A fórmula recebe **t** e devolve **(x, y)**. Mas, na animação, nós temos o **tempo x** e queremos o **progresso y**. Então precisamos primeiro descobrir **qual t gera aquele x**, e depois calcular `y(t)`. É exatamente o que o navegador faz.

Adicione ao `bezier.js`:

```js
export const makeEasing = (x1, y1, x2, y2) => {
  const curveX = (t) => cubic1D(0, x1, x2, 1, t);
  const curveY = (t) => cubic1D(0, y1, y2, 1, t);
  const slopeX = (t) => cubic1DDerivative(0, x1, x2, 1, t);
```

`makeEasing` é uma **fábrica de funções**: ela recebe os 4 números e devolve uma função `ease(x)` pronta para usar. As três funções internas são a curva só no x, só no y, e a inclinação do x.

Agora o "achador de t":

```js
  const solveT = (x) => {
    // 1) Newton-Raphson: rápido quando a curva é "bem comportada"
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const error = curveX(t) - x;
      if (Math.abs(error) < 1e-6) return t;
      const slope = slopeX(t);
      if (Math.abs(slope) < 1e-6) break;
      t -= error / slope;
    }
```

**Newton-Raphson** é um método de "chute e corrija": começa com `t = x`, mede o erro e usa a inclinação para dar um chute melhor. Em 2 ou 3 voltas, normalmente acerta. Mas, se a inclinação for quase zero, a divisão explode; aí desistimos (`break`) e usamos o plano B:

```js
    // 2) Bisseção: mais lenta, mas nunca falha (x(t) é crescente em [0, 1])
    let low = 0;
    let high = 1;
    t = x;
    for (let i = 0; i < 40; i += 1) {
      const value = curveX(t);
      if (Math.abs(value - x) < 1e-6) break;
      if (value < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return t;
  };
```

**Bisseção** é o jogo do "está quente ou frio": corta o intervalo ao meio até achar. Mais lenta, porém infalível.

Por fim, a função devolvida:

```js
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return curveY(solveT(x));
  };
};
```

E um ajudante para mostrar o texto pronto para colar no CSS:

```js
export const toCss = ({ x1, y1, x2, y2 }) => {
  const f = (n) => Number(n.toFixed(2));
  return `cubic-bezier(${f(x1)}, ${f(y1)}, ${f(x2)}, ${f(y2)})`;
};
```

> 🤔 **Por que o y pode passar de 1?** O x precisa ficar entre 0 e 1 (o tempo não anda para trás), mas o y não. Com `y2 = 1.55`, a animação **passa do ponto e volta**, como um elástico. Vamos usar isso no preset "Elástico".

### 5.1 Comprimento de arco (para a Órbita)

Ainda no `bezier.js`, adicione as duas últimas funções. Elas resolvem um problema sutil: **t andando em passos iguais NÃO faz o ponto andar distâncias iguais**. O ponto acelera onde os controles estão longe e freia onde estão perto.

```js
export const buildArcTable = (p0, p1, p2, p3, samples = 200) => {
  const table = [{ t: 0, length: 0 }];
  let previous = p0;
  let total = 0;

  for (let i = 1; i <= samples; i += 1) {
    const t = i / samples;
    const point = cubicPoint(p0, p1, p2, p3, t);
    total += Math.hypot(point.x - previous.x, point.y - previous.y);
    table.push({ t, length: total });
    previous = point;
  }

  return { table, total };
};
```

A ideia: cortamos a curva em 200 pedacinhos retos, medimos cada um (`Math.hypot` é o teorema de Pitágoras) e anotamos numa **tabela** "até o t tal, já andei tantos pixels".

Depois, a pergunta inversa: "quero estar em 40% da distância total: qual é o t?"

```js
export const tAtLength = ({ table, total }, fraction) => {
  const target = clamp(fraction) * total;
  let low = 0;
  let high = table.length - 1;

  while (low < high) {
    const mid = (low + high) >> 1;
    if (table[mid].length < target) low = mid + 1;
    else high = mid;
  }

  if (low === 0) return 0;
  const a = table[low - 1];
  const b = table[low];
  const span = b.length - a.length || 1;
  return lerp(a.t, b.t, (target - a.length) / span);
};
```

É uma **busca binária** na tabela (de novo o "quente ou frio"), e um `lerp` final entre as duas linhas vizinhas para ficar preciso. `>> 1` é só um jeito rápido de dividir por 2 e arredondar para baixo.

### 5.2 Os presets: `src/data/presets.js`

Crie `src/data/presets.js` com os easings prontos. Os cinco primeiros são as palavras-chave do CSS:

```js
export const EASING_PRESETS = [
  { id: "ease", label: "ease", value: { x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 } },
  { id: "linear", label: "linear", value: { x1: 0, y1: 0, x2: 1, y2: 1 } },
  { id: "ease-in", label: "ease-in", value: { x1: 0.42, y1: 0, x2: 1, y2: 1 } },
  { id: "ease-out", label: "ease-out", value: { x1: 0, y1: 0, x2: 0.58, y2: 1 } },
  { id: "ease-in-out", label: "ease-in-out", value: { x1: 0.42, y1: 0, x2: 0.58, y2: 1 } },
  { id: "elastico", label: "Elástico", value: { x1: 0.68, y1: -0.55, x2: 0.27, y2: 1.55 } },
];

export const DEFAULT_EASING = { x1: 0.65, y1: 0, x2: 0.35, y2: 1 };
```

No mesmo arquivo, crie os **temas do palco** (as cores de fundo e as cores do modo "Mostrar curvas"). Comece com um e depois adicione os outros dois:

```js
export const STAGE_THEMES = {
  puc: {
    label: "Azul PUC",
    background: ["#00334f", "#005380"], // gradiente do fundo
    curves: {
      background: "#00334f",
      accent: "#7cc7f0",               // a curva principal
      anchor: "#ffffff",               // P0 e P3
      handle: "rgba(255, 255, 255, 0.75)", // hastes e P1/P2
      text: "rgba(255, 255, 255, 0.85)",
      faint: "rgba(255, 255, 255, 0.16)",  // linhas apagadinhas
      shadow: "#001a29",
      construction: ["#ffd166", "#ff9f80"], // linhas de De Casteljau
    },
  },
  // escuro: { label: "Escuro", background: ["#0f172a", "#1e293b"], curves: {...} },
  // claro:  { label: "Claro",  background: ["#ffffff", "#e8f1f7"], curves: {...} },
};
```

Preencha `escuro` e `claro` com o mesmo formato (os valores exatos estão no repositório; no tema claro as cores das curvas precisam ser escuras para aparecer).

### ✅ Checkpoint 5

Teste rápido no `App.jsx` (depois apague):

```js
import { makeEasing } from "./utils/bezier";
const linear = makeEasing(0, 0, 1, 1);
const easeIn = makeEasing(0.42, 0, 1, 1);
console.log(linear(0.5), easeIn(0.5));
```

`linear(0.5)` deve dar `0.5` (metade do tempo, metade do caminho). `easeIn(0.5)` deve dar algo **menor**, perto de `0.32`: o `ease-in` começa devagar.

---

## Peça 6 — `loadLogo.js`: preparando a imagem

Os efeitos não vão desenhar a imagem original. Antes, ela passa por uma "oficina":

1. abre a imagem;
2. reduz para no máximo **520 px** (as animações ficam leves);
3. se ela não tem transparência, **apaga a cor do fundo**;
4. corta as bordas vazias.

Crie `src/utils/loadLogo.js`.

### 6.1 Abrir a imagem com uma Promise

```js
const MAX_SIZE = 520;

const openImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível abrir esta imagem."));
    image.src = src;
  });
```

Carregar uma imagem **demora**. Uma **Promise** é uma "promessa de resultado futuro": ela termina com `resolve` (deu certo) ou `reject` (deu erro). Assim podemos usar `await openImage(src)` mais à frente, como se fosse uma linha normal.

### 6.2 Ler os pixels

No canvas, `getImageData` devolve um array gigante chamado `data` com **4 números por pixel**: vermelho, verde, azul e alfa (transparência), cada um de 0 a 255. O pixel número `n` começa na posição `n * 4`.

Primeiro, um palpite para a cor do fundo: a média dos 4 cantos.

```js
const cornerColor = (data, width, height) => {
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  const sum = [0, 0, 0];

  corners.forEach((pixel) => {
    sum[0] += data[pixel * 4];
    sum[1] += data[pixel * 4 + 1];
    sum[2] += data[pixel * 4 + 2];
  });

  return sum.map((value) => value / 4);
};
```

Depois, uma "distância" entre duas cores (Pitágoras de novo, agora em 3D: R, G, B):

```js
const colorDistance = (data, index, color) =>
  Math.hypot(data[index] - color[0], data[index + 1] - color[1], data[index + 2] - color[2]);
```

Crie também `hasTransparentBorder(data, width, height)`: ela percorre a borda da imagem (pulando de 2 em 2 pixels) e devolve `true` se mais da metade dos pixels já tem alfa menor que 20. Nesse caso a logo **já não tem fundo** e não mexemos nela.

### 6.3 Remover o fundo

```js
const removeBackground = (imageData) => {
  const { data, width, height } = imageData;
  if (hasTransparentBorder(data, width, height)) return;

  const background = cornerColor(data, width, height);
  const HARD = 28;
  const SOFT = 70;

  for (let i = 0; i < data.length; i += 4) {
    const distance = colorDistance(data, i, background);
    if (distance < HARD) data[i + 3] = 0;
    else if (distance < SOFT) data[i + 3] *= (distance - HARD) / (SOFT - HARD);
  }
};
```

- Pixel **muito parecido** com o fundo (distância < 28): fica totalmente transparente.
- Pixel **um pouco parecido** (entre 28 e 70): fica meio transparente, proporcionalmente. Isso faz uma **borda suave** em vez de serrilhada.
- O resto fica como está.

> ⚠️ **Limitação:** se a logo tem letras brancas sobre fundo branco, as letras somem também. Por isso existirá uma caixa **Remover fundo** para desligar.

### 6.4 Cortar as bordas vazias

Crie `visibleBounds({ data, width, height })`: dois `for` (y e x) que procuram o menor e o maior x e y com alfa maior que 16. Ela devolve `{ x, y, width, height }` do retângulo visível, ou `null` se a imagem ficou vazia.

### 6.5 A função principal

```js
export const loadLogo = async (src, { removeBg = true } = {}) => {
  const image = await openImage(src);

  // SVG sem width/height pode chegar com tamanho 0
  const naturalWidth = image.naturalWidth || 512;
  const naturalHeight = image.naturalHeight || 512;
  const scale = Math.min(1, MAX_SIZE / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const work = document.createElement("canvas");
  work.width = width;
  work.height = height;
  const workCtx = work.getContext("2d", { willReadFrequently: true });
  workCtx.drawImage(image, 0, 0, width, height);
```

- `async` marca que a função usa `await`.
- Criamos um canvas **invisível** (nunca entra na página), só para trabalhar nos pixels. `willReadFrequently: true` avisa o navegador que vamos ler pixels, e ele otimiza.

Continue:

```js
  const imageData = workCtx.getImageData(0, 0, width, height);
  if (removeBg) removeBackground(imageData);

  const bounds = visibleBounds(imageData);
  if (!bounds) throw new Error("A imagem ficou vazia. Tente desligar “Remover fundo”.");

  workCtx.putImageData(imageData, 0, 0);

  const canvas = document.createElement("canvas");
  canvas.width = bounds.width;
  canvas.height = bounds.height;
  canvas
    .getContext("2d")
    .drawImage(work, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);

  return {
    canvas,
    width: bounds.width,
    height: bounds.height,
    pixels: canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, bounds.width, bounds.height),
  };
};
```

O resultado é um objeto **logo** com: o `canvas` recortado (que os efeitos desenham como se fosse a imagem), o tamanho e os `pixels` (as Partículas vão precisar deles).

Por último, um ajudante que todo efeito usa para a logo caber numa caixa sem distorcer:

```js
export const fitLogo = (logo, boxWidth, boxHeight) => {
  const scale = Math.min(boxWidth / logo.width, boxHeight / logo.height);
  return { width: logo.width * scale, height: logo.height * scale, scale };
};
```

### ✅ Checkpoint 6

Ainda não dá para ver na tela, mas dá para testar no console. Temporariamente no `App.jsx`:

```js
import { loadLogo } from "./utils/loadLogo";
import pucLogo from "./assets/images/pucminas-logo.png";
loadLogo(pucLogo).then((logo) => console.log(logo.width, logo.height));
```

Deve aparecer a largura e a altura da logo já recortada (no máximo 520). Apague o teste.

---

## Peça 7 — `draw.js`: o estojo de canetas

O botão **Mostrar curvas** vai desenhar os pontos P0–P3, as hastes, as linhas de De Casteljau e a tangente. Como os 4 efeitos fazem isso, vamos criar as "canetas" uma vez só em `src/utils/draw.js`.

Primeiro, a curva inteira usando a função **nativa** do canvas:

```js
export const strokeCubic = (ctx, p0, p1, p2, p3, color, width = 2, dash = []) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.stroke();
  ctx.restore();
};
```

- `ctx` é o **contexto 2D**, o "pincel" do canvas.
- `ctx.save()` / `ctx.restore()` guardam e devolvem as configurações do pincel (cor, espessura...). Assim uma caneta não "suja" a próxima.
- `bezierCurveTo` é o próprio navegador desenhando a cúbica. Ele **só desenha**: não diz onde está o ponto no instante t. Para **mover** coisas pela curva, precisamos do nosso `cubicPoint`.

Depois escreva as outras canetas (os detalhes estão no repositório):

| Função | O que desenha |
| --- | --- |
| `drawHandles(ctx, [p0, p1, p2, p3], theme, labels = true)` | hastes tracejadas P0→P1 e P3→P2, P0/P3 como **quadrados**, P1/P2 como **círculos** e os rótulos "P0"..."P3" |
| `drawConstruction(ctx, levels, theme)` | recebe os níveis do `deCasteljau` e desenha os níveis do meio (`levels.slice(1, -1)`) com as cores de `theme.construction`, e o ponto final maior |
| `drawArrow(ctx, from, to, color)` | uma seta (usa `Math.atan2` para achar o ângulo da ponta) |
| `drawCaption(ctx, text, theme, x = 16, y = 26)` | um texto pequeno no canto do palco |

Veja o miolo do `drawConstruction`, que é o mais interessante:

```js
levels.slice(1, -1).forEach((level, index) => {
  ctx.strokeStyle = theme.construction[index % theme.construction.length];
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  level.forEach((point, i) => (i === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y)));
  ctx.stroke();
  // ...e uma bolinha em cada ponto do nível
});
```

`slice(1, -1)` pula o nível 0 (os pontos originais, já desenhados pelo `drawHandles`) e o último (o ponto da curva, desenhado à parte).

### ✅ Checkpoint 7

Sem resultado visual ainda. Confira só que `npm run dev` não mostra erro no terminal.

---

## Peça 8 — O primeiro efeito: Pulo

Agora vamos definir um **contrato** que todo efeito vai seguir. É isso que permite trocar de efeito sem mudar o resto do código:

```text
createEfeito(logo, { width, height })   ← roda UMA vez: prepara o que é fixo
   devolve { draw }

draw(ctx, time, { ease, showCurves, pointer, theme })   ← roda ~60x por segundo
```

> 🤔 **Por que separar `create` de `draw`?** Tudo o que é caro e não muda (posições, curvas, tabelas) fica no `create`. O `draw` só faz o mínimo a cada quadro. É como montar o cenário de uma peça de teatro uma vez e depois só mexer os atores.

Começamos pelo **Pulo** porque é o efeito em que a Bézier aparece de forma mais pura: ela é o **próprio easing**. A altura do pulo é o y da `cubic-bezier()`.

Crie `src/effects/jump.js`:

```js
import { clamp, lerp } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawCaption } from "../utils/draw";

const CROUCH = 0.28; // agachar
const RISE = 0.62;   // subir
const FALL = 0.5;    // descer
const LAND = 0.34;   // aterrissar
const CYCLE = CROUCH + RISE + FALL + LAND;
```

O pulo tem **4 fases** com duração em segundos. Somadas, formam um ciclo que se repete.

```js
export const createJump = (logo, { width, height }) => {
  const fit = fitLogo(logo, width * 0.3, height * 0.36);
  const ground = height * 0.84;
  const jumpHeight = height * 0.42;

  const state = (time, ease) => {
    const local = ((time % CYCLE) + CYCLE) % CYCLE;
    const jump = Math.floor(time / CYCLE);

    if (local < CROUCH) {
      const p = local / CROUCH;
      return { lift: 0, squash: -Math.sin(p * Math.PI) * 0.18, flight: 0, jump };
    }
    if (local < CROUCH + RISE) {
      const p = (local - CROUCH) / RISE;
      return { lift: ease(p), squash: (1 - p) * 0.16, flight: p * 0.5, jump };
    }
    if (local < CROUCH + RISE + FALL) {
      const p = (local - CROUCH - RISE) / FALL;
      return { lift: 1 - ease(p), squash: p * 0.14, flight: 0.5 + p * 0.5, jump };
    }
    const p = (local - CROUCH - RISE - FALL) / LAND;
    return { lift: 0, squash: -Math.sin(p * Math.PI) * 0.26 * (1 - p * 0.4), flight: 1, jump };
  };
```

Vamos ler com calma:

- `local` é "em que segundo do ciclo estamos". O `((a % b) + b) % b` garante um resto **positivo**, mesmo com tempo negativo.
- Em cada fase, `p` vai de 0 a 1.
- **Subida:** `lift = ease(p)`. Aqui está a Bézier! O tempo entra, o progresso sai, e o progresso vira **altura**.
- **Descida:** `lift = 1 - ease(p)`, o mesmo easing espelhado.
- `squash` é "esticar e amassar" (*squash and stretch*), um dos 12 princípios da animação da Disney: a logo amassa ao agachar e ao bater no chão, e estica quando está rápida.

Agora o `draw`. Primeiro a sombra no chão, que encolhe quando a logo sobe:

```js
  const draw = (ctx, time, { ease, showCurves, theme }) => {
    const { lift, squash, flight, jump } = state(time, ease);
    const y = ground - lift * jumpHeight;

    const shadowScale = 1 - clamp(lift, 0, 1.3) * 0.55;
    ctx.save();
    ctx.fillStyle = theme.shadow;
    ctx.globalAlpha = 0.55 * shadowScale;
    ctx.beginPath();
    ctx.ellipse(width / 2, ground + 6, (fit.width / 2) * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
```

Depois a logo, com o pivô embaixo (para amassar contra o chão) e uma cambalhota a cada dois pulos:

```js
    const scaleY = 1 + squash;
    const scaleX = 1 - squash * 0.7;
    const spin = jump % 2 === 1 && flight > 0 && flight < 1 ? ease(flight) * Math.PI * 2 : 0;

    ctx.save();
    ctx.translate(width / 2, y);
    ctx.translate(0, -fit.height / 2);
    ctx.rotate(spin);
    ctx.translate(0, fit.height / 2);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(logo.canvas, -fit.width / 2, -fit.height, fit.width, fit.height);
    ctx.restore();
```

> 🤔 **Por que tantos `translate`?** No canvas, `rotate` e `scale` sempre giram/esticam em volta da origem (0, 0). Para girar em volta do **centro** da logo, levamos a origem até lá, giramos e voltamos. Para amassar contra o **chão**, a origem fica embaixo da logo.

Por fim, o modo didático: se `showCurves` estiver ligado, desenhe um gráfico "altura × tempo" num retângulo no canto (amostrando `state` 160 vezes ao longo de um ciclo e ligando os pontos com `lineTo`), uma bolinha marcando o instante atual, e as legendas com `drawCaption`. Feche o `draw` e devolva `{ draw }`:

```js
    if (showCurves) {
      // ...gráfico altura × tempo (veja o repositório)
      drawCaption(ctx, `Altura × tempo (a sua cubic-bezier)  ·  altura = ${lift.toFixed(2)}`, theme);
    }
  };

  return { draw };
};
```

### 8.1 A lista de efeitos: `src/data/effects.js`

Crie a lista, por enquanto com um item só:

```js
import { TbArrowBigUpLines } from "react-icons/tb";
import { createJump } from "../effects/jump";

const EFFECTS = [
  {
    id: "pulo",
    label: "Pulo",
    icon: TbArrowBigUpLines,
    create: createJump,
    file: "src/effects/jump.js",
    description: "A logo agacha, pula, gira de vez em quando e amassa ao tocar o chão. ...",
    bezier: "Aqui a Bézier é o próprio easing: a altura do pulo é o y da cubic-bezier() e o tempo é o x. ...",
    code: `// subida: o y da cubic-bezier vira altura
const lift = ease(p);
const y = ground - lift * jumpHeight;`,
  },
];

export default EFFECTS;
```

Cada efeito é um **objeto de dados**: identificador, nome, ícone, a função `create` e os textos explicativos (que vamos mostrar na Peça 18). Repare que a função `createJump` é guardada **sem parênteses**: guardamos a função em si, não o resultado dela.

### ✅ Checkpoint 8

Ainda sem tela; confira que não há erros no terminal. O palco vem agora.

---

## Peça 9 — `LogoStage`: o palco e o loop de animação

Esta é a peça mais rica em conceitos de React. Crie `src/components/LogoStage/LogoStage.jsx`.

### 9.1 `useRef`: guardando coisas que não são tela

```jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { TbPhotoUp } from "react-icons/tb";
import { makeEasing } from "../../utils/bezier";
import { STAGE_THEMES } from "../../data/presets";
import "./LogoStage.css";

const LogoStage = ({ canvasRef, logo, effect, easing, speed, paused, showCurves, themeId, loading, onFile }) => {
  const wrapRef = useRef(null);
  const instanceRef = useRef(null);
  const pointerRef = useRef(null);
  const optionsRef = useRef(null);
  const [size, setSize] = useState(null);
  const [dragging, setDragging] = useState(false);
```

Dois "armários" diferentes do React:

- **`useState`** guarda dados que **aparecem na tela**. Quando você muda (`setSize(...)`), o React **redesenha** o componente.
- **`useRef`** guarda dados que **não precisam redesenhar** a tela: um elemento do DOM (`<canvas>`), o efeito atual, a posição do mouse. Você lê e escreve em `ref.current` e o React nem fica sabendo.

> 🤔 **Por que isso importa aqui?** A animação roda 60 vezes por segundo. Se a posição do mouse fosse `useState`, o React redesenharia o componente inteiro a cada movimento. Com `useRef`, o loop simplesmente lê o valor mais novo.

### 9.2 `useMemo`: não refazer contas à toa

```jsx
  const ease = useMemo(() => makeEasing(easing.x1, easing.y1, easing.x2, easing.y2), [easing]);
```

`useMemo` guarda o resultado de uma conta e só refaz quando algo da **lista de dependências** (`[easing]`) mudar.

### 9.3 O "quadro de avisos" das opções

```jsx
  useEffect(() => {
    optionsRef.current = { ease, speed, paused, showCurves, theme: STAGE_THEMES[themeId] };
  }, [ease, speed, paused, showCurves, themeId]);
```

**`useEffect`** roda um código **depois** que o componente aparece na tela e, de novo, sempre que algo da lista de dependências mudar. Aqui, toda vez que uma opção muda, atualizamos o "quadro de avisos" (`optionsRef`). O loop de animação lê esse quadro a cada quadro, **sem precisar ser reiniciado**.

### 9.4 Tamanho que acompanha a tela

```jsx
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(Math.min(560, Math.max(300, width * 0.62)));
      setSize((old) => (old && old.width === width && old.height === height ? old : { width, height }));
    });
    observer.observe(wrapRef.current);
    return () => observer.disconnect();
  }, []);
```

- `ResizeObserver` avisa quando o tamanho de um elemento muda (girar o celular, redimensionar a janela).
- A altura é 62% da largura, entre 300 e 560 px.
- A lista vazia `[]` significa "rode só uma vez, quando aparecer".
- A função devolvida (`return () => ...`) é a **limpeza**: o React a chama quando o componente sai da tela. Sem ela, o observador continuaria vivo, gastando memória.

### 9.5 Criar o efeito

```jsx
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);

    instanceRef.current = logo ? effect.create(logo, size) : null;
  }, [canvasRef, logo, effect, size]);
```

- `devicePixelRatio` é a densidade da tela (telas "retina" têm 2 ou 3 pixels reais por pixel CSS). Fazemos o canvas com mais pixels para ficar nítido, mas limitamos a 2 para não pesar.
- Sempre que a logo, o efeito ou o tamanho mudam, chamamos `effect.create(...)` de novo e guardamos o resultado (`{ draw }`) no `instanceRef`.

### 9.6 O loop de animação

```jsx
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return undefined;

    const ctx = canvas.getContext("2d");
    let frame = 0;
    let last = performance.now();
    let time = 0;

    const render = (now) => {
      const options = optionsRef.current;
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (options && !options.paused) time += delta * options.speed;
```

**`requestAnimationFrame(render)`** pede ao navegador: "chame `render` antes de pintar o próximo quadro". Isso dá cerca de 60 chamadas por segundo, sincronizadas com a tela, e **pausa sozinho** quando a aba fica escondida.

- `delta` é quanto tempo passou desde o último quadro, em segundos. Limitamos a 0,1 para a animação não "pular" ao voltar para a aba.
- `time` só anda se não estiver pausado, multiplicado pela **velocidade**.

Continue pintando o fundo e chamando o efeito:

```jsx
      const dpr = canvas.width / size.width;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const theme = options?.theme ?? STAGE_THEMES.puc;
      const gradient = ctx.createLinearGradient(0, 0, size.width, size.height);
      gradient.addColorStop(0, theme.background[0]);
      gradient.addColorStop(1, theme.background[1]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size.width, size.height);

      if (instanceRef.current && options) {
        instanceRef.current.draw(ctx, time, {
          ease: options.ease,
          showCurves: options.showCurves,
          pointer: pointerRef.current,
          theme: theme.curves,
        });
      }

      frame = requestAnimationFrame(render);
    };

    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [canvasRef, size]);
```

- `setTransform(dpr, ...)` faz com que os efeitos desenhem em "pixels CSS" sem se preocupar com a densidade da tela.
- O fundo é pintado **dentro** do canvas (e não com CSS) para aparecer também no vídeo gravado (Peça 19).
- `?.` e `??`: "se `options` existir, pegue `theme`; se não, use o tema PUC".
- A limpeza `cancelAnimationFrame` **para o loop** quando o componente sai da tela.

> ⚠️ **Erro comum:** colocar `ease`, `paused` etc. nas dependências deste `useEffect`. Funcionaria, mas o loop seria **destruído e recriado** a cada mudança, e o `time` voltaria a zero (a animação "pularia" para o começo). É por isso que usamos o `optionsRef`.

### 9.7 O JSX do palco

```jsx
  return (
    <div ref={wrapRef} className="logo-stage">
      <canvas
        ref={canvasRef}
        className="logo-stage-canvas"
        style={size ? { height: size.height } : undefined}
        role="img"
        aria-label={`Logo animada com o efeito ${effect.label}`}
      />

      {loading && (
        <div className="logo-stage-overlay" aria-live="polite">
          <span className="logo-stage-spinner" aria-hidden="true" />
          <span>Preparando a logo…</span>
        </div>
      )}
    </div>
  );
};

export default LogoStage;
```

`ref={canvasRef}` liga o elemento `<canvas>` real ao `canvasRef.current`. Repare que o `canvasRef` vem **de fora** (prop): o `App` também vai precisar dele para gravar o vídeo.

Crie o `LogoStage.css` com `.logo-stage` (fundo `var(--brand-deep)`, cantos arredondados, `position: relative`), `.logo-stage-canvas` (`display: block; width: 100%; touch-action: none;`), `.logo-stage-overlay` (camada escura por cima, centralizada) e `.logo-stage-spinner` (um círculo girando com `@keyframes`).

> 🤔 **`touch-action: none`?** No celular, arrastar o dedo no palco normalmente rola a página. Com isso, o dedo vai "empurrar as partículas" em vez de rolar.

### ✅ Checkpoint 9

Ainda não ligamos o palco no `App`. Isso é a próxima peça.

---

## Peça 10 — `App.jsx`: carregando a logo e ligando tudo

Reescreva o `App.jsx` para esta primeira versão funcional:

```jsx
import { useEffect, useRef, useState } from "react";
import { TbAlertCircle, TbVectorBezier2 } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";
import LogoStage from "./components/LogoStage/LogoStage";
import { loadLogo } from "./utils/loadLogo";
import { DEFAULT_EASING } from "./data/presets";
import EFFECTS from "./data/effects";
import pucLogo from "./assets/images/pucminas-logo.png";

const PUC_LOGO = { src: pucLogo, name: "pucminas-logo.png", isDefault: true };

function App() {
  const canvasRef = useRef(null);

  const [effectId, setEffectId] = useState(EFFECTS[0].id);
  const [source, setSource] = useState(PUC_LOGO);
  const [removeBg, setRemoveBg] = useState(true);
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [easing, setEasing] = useState(DEFAULT_EASING);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [showCurves, setShowCurves] = useState(false);
  const [themeId, setThemeId] = useState("puc");

  const effect = EFFECTS.find(({ id }) => id === effectId);
```

O `App` é o **dono do estado**: ele guarda todas as escolhas do usuário e as distribui como props para os componentes filhos. É como o "cérebro" que manda nas mãos.

`source` é **de onde vem** a imagem (a da PUC, ou a que o usuário enviar); `logo` é a imagem **já preparada** pelo `loadLogo`.

### 10.1 Carregando a logo com `useEffect`

```jsx
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    loadLogo(source.src, { removeBg })
      .then((result) => {
        if (cancelled) return;
        setLogo(result);
        setError("");
      })
      .catch((reason) => !cancelled && setError(reason.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [source, removeBg]);
```

Sempre que a imagem ou o "Remover fundo" mudarem, preparamos a logo de novo.

> 🤔 **Por que o `cancelled`?** Imagine que o usuário envia a imagem A e logo em seguida a B. A preparação de A ainda não terminou... e termina **depois** da de B! Sem cuidado, a logo A apareceria por cima. A limpeza do efeito marca `cancelled = true` na execução antiga, e o resultado atrasado é ignorado. Lembra do `StrictMode` rodando efeitos duas vezes? Ele existe justamente para te forçar a escrever essa limpeza.

### 10.2 O JSX

```jsx
  return (
    <PageLayout icon={TbVectorBezier2} brand="Curvas de Bézier" title="..." description="...">
      <LogoStage
        canvasRef={canvasRef}
        logo={logo}
        effect={effect}
        easing={easing}
        speed={speed}
        paused={paused}
        showCurves={showCurves}
        themeId={themeId}
        loading={loading}
      />

      {error && (
        <p className="message message-error" role="alert">
          <TbAlertCircle aria-hidden="true" />
          {error}
        </p>
      )}
    </PageLayout>
  );
}

export default App;
```

(Mantenha o `title` e a `description` da Peça 3.) Os setters `setSpeed`, `setPaused` etc. ainda não são usados; eles ganham botões nas próximas peças.

### ✅ Checkpoint 10

🎉 **A logo da PUC pula!** Ela agacha, sobe, desce, amassa no chão, e a cada dois pulos dá uma cambalhota. Redimensione a janela: o palco acompanha.

Experimente: troque temporariamente `DEFAULT_EASING` por `{ x1: 0, y1: 0, x2: 1, y2: 1 }` (linear). O pulo fica "robótico". Agora tente `{ x1: 0.68, y1: -0.55, x2: 0.27, y2: 1.55 }`: a logo passa do topo e volta. **Mesma animação, só o easing mudou.** Volte ao valor original.

---

## Peça 11 — `EffectPicker`: escolhendo o efeito

Crie `src/components/EffectPicker/EffectPicker.jsx`:

```jsx
import "./EffectPicker.css";

const EffectPicker = ({ effects, value, onChange }) => (
  <div className="effect-picker" role="radiogroup" aria-label="Escolha o efeito">
    {effects.map(({ id, label, icon: Icon }) => {
      const active = id === value;

      return (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={active}
          className={`effect-pill${active ? " is-active" : ""}`}
          onClick={() => onChange(id)}
        >
          <Icon aria-hidden="true" />
          {label}
        </button>
      );
    })}
  </div>
);

export default EffectPicker;
```

- `effects.map(...)` transforma cada objeto da lista em um botão. É assim que se faz "repetição" no JSX.
- **`key={id}`** é obrigatório em listas: ajuda o React a saber qual botão é qual quando a lista muda.
- Este componente **não tem estado próprio**. Ele recebe o valor (`value`) e avisa quando o usuário clica (`onChange`). Quem guarda o estado é o `App`. Esse padrão se chama **componente controlado**, e você vai vê-lo em todos os controles deste projeto.
- `role="radiogroup"` / `role="radio"` / `aria-checked` contam aos leitores de tela que é um "escolha um entre vários".

No `EffectPicker.css`, crie as "pílulas" (`.effect-pill`, com borda arredondada) e o estado `.is-active` (fundo azul).

### 11.1 Guardando o efeito no endereço

Queremos que o link `http://localhost:5173/#orbita` já abra na Órbita. No `App.jsx`, **fora** da função `App`:

```jsx
const effectFromHash = () => {
  const id = window.location.hash.slice(1);
  return EFFECTS.some((effect) => effect.id === id) ? id : EFFECTS[0].id;
};
```

E troque o estado inicial por `useState(effectFromHash)`.

> 🤔 **Por que `useState(effectFromHash)` e não `useState(effectFromHash())`?** Passando a **função**, o React só a chama na primeira vez. Com os parênteses, ela rodaria a cada redesenho (à toa).

Dentro do `App`, dois efeitos:

```jsx
  useEffect(() => {
    window.history.replaceState(null, "", `#${effectId}`);
  }, [effectId]);

  useEffect(() => {
    const onHash = () => setEffectId(effectFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
```

O primeiro escreve o `#efeito` no endereço sempre que o efeito muda (`replaceState` não cria uma entrada nova no histórico). O segundo escuta o caso contrário: o usuário edita o endereço na mão.

Por fim, coloque o seletor acima do palco:

```jsx
<EffectPicker effects={EFFECTS} value={effectId} onChange={setEffectId} />
```

### ✅ Checkpoint 11

Aparece um botão "Pulo" (só um, por enquanto) e o endereço muda para `/#pulo`. Os outros efeitos vão aparecer conforme forem criados.

---

## Peça 12 — `StageControls`: pausar, curvas, velocidade e fundo

Crie `src/components/StageControls/StageControls.jsx`. Ele recebe **muitas** props, porque só exibe controles; o estado continua no `App`. Comece pela segunda linha de controles (a da animação):

```jsx
import { TbPlayerPause, TbPlayerPlay, TbVectorBezier2 } from "react-icons/tb";
import { STAGE_THEMES } from "../../data/presets";
import "./StageControls.css";

const StageControls = ({ paused, onTogglePause, showCurves, onToggleCurves, speed, onSpeedChange, themeId, onThemeChange }) => (
  <div className="stage-controls">
    <div className="stage-controls-row">
      <button type="button" className="control-button" onClick={onTogglePause} aria-pressed={paused}>
        {paused ? <TbPlayerPlay aria-hidden="true" /> : <TbPlayerPause aria-hidden="true" />}
        {paused ? "Continuar" : "Pausar"}
      </button>

      <button
        type="button"
        className={`control-button${showCurves ? " is-on" : ""}`}
        onClick={onToggleCurves}
        aria-pressed={showCurves}
      >
        <TbVectorBezier2 aria-hidden="true" />
        Mostrar curvas
      </button>
```

`aria-pressed` diz aos leitores de tela que o botão é do tipo "liga/desliga".

O controle de velocidade é um `<input type="range">` controlado:

```jsx
      <label className="control-range">
        <span>Velocidade {speed.toFixed(2).replace(/\.?0+$/, "")}×</span>
        <input
          type="range"
          min="0.25"
          max="2"
          step="0.25"
          value={speed}
          onChange={(event) => onSpeedChange(Number(event.target.value))}
        />
      </label>
```

- `event.target.value` sempre chega como **texto**; `Number(...)` converte.
- A expressão regular `/\.?0+$/` tira zeros desnecessários: `1.00` vira `1`, `1.50` vira `1.5`.

E o seletor de fundo, gerado a partir do objeto `STAGE_THEMES`:

```jsx
      <div className="control-segmented" role="radiogroup" aria-label="Fundo do palco">
        {Object.entries(STAGE_THEMES).map(([id, theme]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={themeId === id}
            className={themeId === id ? "is-active" : ""}
            onClick={() => onThemeChange(id)}
          >
            <span className="control-swatch" style={{ background: theme.background[0] }} aria-hidden="true" />
            {theme.label}
          </button>
        ))}
      </div>
    </div>
  </div>
);

export default StageControls;
```

`Object.entries` transforma `{ puc: {...}, escuro: {...} }` em `[["puc", {...}], ["escuro", {...}]]`, que dá para percorrer com `map`.

Crie o `StageControls.css` com `.stage-controls-row` (`display: flex; flex-wrap: wrap; gap`), `.control-button` (+ `.is-primary`, `.is-on`, `.is-recording`), `.control-check`, `.control-range`, `.control-segmented` e `.control-swatch`.

No `App.jsx`, abaixo do palco:

```jsx
<StageControls
  paused={paused}
  onTogglePause={() => setPaused((value) => !value)}
  showCurves={showCurves}
  onToggleCurves={() => setShowCurves((value) => !value)}
  speed={speed}
  onSpeedChange={setSpeed}
  themeId={themeId}
  onThemeChange={setThemeId}
/>
```

> 🤔 **Por que `setPaused((value) => !value)`?** Quando o novo valor depende do anterior, passe uma **função**. O React garante que `value` é o mais atualizado, mesmo se vários cliques acontecerem muito rápido.

### 12.1 Respeitando quem pediu menos animação

Algumas pessoas ativam no sistema operacional a opção "reduzir movimento" (animações podem causar enjoo). No `App.jsx`, fora do componente:

```jsx
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
```

E troque o estado: `const [paused, setPaused] = useState(prefersReducedMotion);`. Para essas pessoas, o palco já abre **pausado**.

### ✅ Checkpoint 12

- **Pausar** congela a logo no ar; **Continuar** retoma de onde parou (o tempo não volta a zero!).
- **Velocidade** 0,25× deixa o pulo em câmera lenta.
- Os três **fundos** trocam as cores do palco.
- **Mostrar curvas** desenha o gráfico "altura × tempo" no canto, com a bolinha correndo pela curva.

---

## Peça 13 — Enviar a sua logo

### 13.1 Validando o arquivo no `App`

No `App.jsx`, fora do componente:

```jsx
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
```

E dentro:

```jsx
  const onFile = (file) => {
    if (!file.type.startsWith("image/")) {
      setError(`“${file.name}” não é uma imagem. Envie um PNG, JPG, SVG ou WEBP.`);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError(`“${file.name}” tem mais de 10 MB. Envie uma imagem menor.`);
      return;
    }
    setError("");
    setSource({ src: URL.createObjectURL(file), name: file.name, isDefault: false });
  };
```

**`URL.createObjectURL(file)`** cria um endereço temporário (`blob:http://...`) que aponta para o arquivo **dentro do navegador**. Nada é enviado para nenhum servidor: a privacidade do usuário fica garantida.

Esse endereço ocupa memória até ser liberado. Por isso:

```jsx
  useEffect(() => {
    if (source.isDefault) return undefined;
    return () => URL.revokeObjectURL(source.src);
  }, [source]);
```

Quando o `source` muda (outra imagem), a limpeza libera o endereço da imagem antiga.

### 13.2 O botão "Enviar logo"

No `StageControls.jsx`, transforme o componente numa função com corpo (para usar um `useRef`) e adicione a **primeira linha** de controles:

```jsx
const inputRef = useRef(null);

const onPick = (event) => {
  const [file] = event.target.files;
  if (file) onFile(file);
  event.target.value = ""; // permite escolher o mesmo arquivo de novo
};
```

```jsx
<div className="stage-controls-row">
  <button type="button" className="control-button is-primary" onClick={() => inputRef.current.click()}>
    <TbPhotoUp aria-hidden="true" />
    Enviar logo
  </button>
  <input
    ref={inputRef}
    type="file"
    accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
    hidden
    onChange={onPick}
  />

  {!isDefaultLogo && (
    <button type="button" className="control-button" onClick={onResetLogo}>
      <TbRefresh aria-hidden="true" />
      Voltar para a PUC Minas
    </button>
  )}

  <label className="control-check">
    <input type="checkbox" checked={removeBg} onChange={(event) => onRemoveBgChange(event.target.checked)} />
    Remover fundo
  </label>

  <span className="stage-controls-file" title={logoName}>{logoName}</span>
</div>
```

> 🤔 **Por que um `<input>` escondido?** O `<input type="file">` padrão é feio e difícil de estilizar. O truque é escondê-lo (`hidden`) e "clicar nele" por código quando o botão bonito for clicado.

Adicione as props novas na desestruturação (`logoName, isDefaultLogo, removeBg, onRemoveBgChange, onFile, onResetLogo`) e passe-as no `App`:

```jsx
logoName={source.name}
isDefaultLogo={source.isDefault}
removeBg={removeBg}
onRemoveBgChange={setRemoveBg}
onFile={onFile}
onResetLogo={() => setSource(PUC_LOGO)}
```

### 13.3 Arrastar e soltar no palco

No `LogoStage.jsx`, adicione:

```jsx
  const onDragOver = (event) => {
    event.preventDefault();
    setDragging(true);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const [file] = event.dataTransfer.files;
    if (file) onFile(file);
  };
```

E ligue no `<div>` do palco:

```jsx
<div
  ref={wrapRef}
  className={`logo-stage${dragging ? " is-dragging" : ""}`}
  onDragOver={onDragOver}
  onDragLeave={() => setDragging(false)}
  onDrop={onDrop}
>
```

> ⚠️ **Erro comum:** esquecer o `event.preventDefault()`. Sem ele, o navegador faz o comportamento padrão: **abre a imagem numa aba nova** e sai do seu site.

Atualize o overlay para mostrar "Solte a imagem para animar" quando `dragging` for verdadeiro:

```jsx
{(dragging || loading) && (
  <div className="logo-stage-overlay" aria-live="polite">
    {dragging ? <TbPhotoUp aria-hidden="true" /> : <span className="logo-stage-spinner" aria-hidden="true" />}
    <span>{dragging ? "Solte a imagem para animar" : "Preparando a logo…"}</span>
  </div>
)}
```

Passe `onFile={onFile}` para o `<LogoStage>` no `App` e, logo abaixo dele, a dica:

```jsx
<p className="stage-hint">Dica: arraste uma imagem para cima do palco.</p>
```

### 13.4 O mouse (para as Partículas)

Ainda no `LogoStage.jsx`, guarde a posição do ponteiro no `pointerRef` (relativa ao canvas):

```jsx
  const trackPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
```

E no `<canvas>`: `onPointerMove={trackPointer}`, `onPointerDown={trackPointer}` e `onPointerLeave={() => (pointerRef.current = null)}`. **Pointer Events** funcionam igual para mouse, dedo e caneta.

### ✅ Checkpoint 13

- Clique em **Enviar logo** e escolha um JPG com fundo branco: o fundo some e a sua logo pula.
- Arraste uma imagem para o palco: aparece "Solte a imagem para animar".
- Tente enviar um PDF: aparece a caixa vermelha de erro.
- **Voltar para a PUC Minas** restaura a logo padrão.
- Desmarque **Remover fundo**: a imagem volta com o fundo.

---

## Peça 14 — Efeito Partículas

A logo vira milhares de quadradinhos, e **cada um tem a sua própria curva de Bézier**:

```text
P0 = um ponto fora da tela (de onde ele vem)
P1 = controle perto de P0 (define a saída, com um "redemoinho")
P2 = controle perto do destino (define a chegada)
P3 = o lugar daquele pixel na logo
```

Crie `src/effects/particles.js`:

```js
import { clamp, cubicPoint, deCasteljau, lerp } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawConstruction, drawHandles, drawCaption, strokeCubic } from "../utils/draw";

const MAX_PARTICLES = 3200;

const ASSEMBLE = 2.4; // montar
const HOLD = 2.2;     // ficar parada
const SCATTER = 1.8;  // espalhar
const REST = 0.5;     // descansar
const CYCLE = ASSEMBLE + HOLD + SCATTER + REST;
const STAGGER = 0.7;  // atraso máximo entre a primeira e a última partícula

const random = (min, max) => min + Math.random() * (max - min);
```

### 14.1 Escolhendo os pixels

```js
export const createParticles = (logo, { width, height }) => {
  const fit = fitLogo(logo, width * 0.62, height * 0.72);
  const left = (width - fit.width) / 2;
  const top = (height - fit.height) / 2;
  const center = { x: width / 2, y: height / 2 };
  const radius = Math.hypot(width, height) * 0.6;

  const { data } = logo.pixels;
  let visible = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) visible += 1;

  const gap = Math.max(1, Math.ceil(Math.sqrt(visible / MAX_PARTICLES)));
  const size = Math.max(1.4, gap * fit.scale * 0.92);
```

Uma logo de 520×520 pode ter 200 mil pixels visíveis. Desenhar todos travaria o celular. Então contamos os visíveis e calculamos um **espaçamento** (`gap`): pegamos 1 pixel a cada `gap` na horizontal e na vertical, para ficar perto de 3.200 partículas. Raiz quadrada porque o espaçamento vale para as duas direções.

### 14.2 Montando a curva de cada partícula

```js
  const particles = [];
  for (let y = 0; y < logo.height; y += gap) {
    for (let x = 0; x < logo.width; x += gap) {
      const index = (y * logo.width + x) * 4;
      if (data[index + 3] <= 128) continue;

      const target = { x: left + x * fit.scale, y: top + y * fit.scale };

      const angle = random(0, Math.PI * 2);
      const start = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
      const swirl = random(0.35, 0.8) * (Math.random() < 0.5 ? -1 : 1);
      const control1 = {
        x: lerp(start.x, target.x, 0.35) - Math.sin(angle) * radius * swirl,
        y: lerp(start.y, target.y, 0.35) + Math.cos(angle) * radius * swirl,
      };
      const control2 = {
        x: target.x + random(-0.25, 0.25) * width,
        y: target.y + random(-0.35, 0.35) * height,
      };
```

- `start` (P0) é um ponto num **círculo** grande em volta do palco, num ângulo sorteado: a partícula vem "de fora da tela".
- `control1` (P1) fica a 35% do caminho, mas empurrado para o lado (perpendicular, por isso `sin` e `cos` trocados). Isso dá o efeito de **redemoinho**; `swirl` sorteia o sentido.
- `control2` (P2) é sorteado perto do destino.

Guarde cada partícula:

```js
      particles.push({
        curve: [start, control1, control2, target],
        color: `rgba(${data[index]}, ${data[index + 1]}, ${data[index + 2]}, ${data[index + 3] / 255})`,
        delay: (x / logo.width) * STAGGER * 0.75 + random(0, STAGGER * 0.25),
        offsetX: 0,
        offsetY: 0,
      });
    }
  }

  const guide = particles[Math.floor(particles.length * 0.42)];
```

- A `color` é a cor original do pixel: a logo se remonta com as cores certas.
- O `delay` faz as partículas da esquerda chegarem antes: a logo se monta "varrendo" da esquerda para a direita.
- `guide` é uma partícula escolhida para mostrar a construção de De Casteljau no modo didático.

### 14.3 Progresso no ciclo

```js
  const progressOf = (particle, local, ease) => {
    if (local < ASSEMBLE) {
      return ease(clamp((local - particle.delay) / (ASSEMBLE - STAGGER)));
    }
    if (local < ASSEMBLE + HOLD) return 1;
    if (local < ASSEMBLE + HOLD + SCATTER) {
      const raw = clamp((local - ASSEMBLE - HOLD - particle.delay * 0.6) / (SCATTER - STAGGER * 0.6));
      return 1 - ease(raw);
    }
    return 0;
  };
```

O valor devolvido (0 a 1) vira o **t** da curva da partícula: 0 = lá fora, 1 = no lugar.

### 14.4 Desenhando (e o mouse empurrando)

```js
  const draw = (ctx, time, { ease, showCurves, pointer, theme }) => {
    const local = time % CYCLE;

    if (showCurves) {
      for (let i = 0; i < particles.length; i += Math.max(1, Math.floor(particles.length / 70))) {
        strokeCubic(ctx, ...particles[i].curve, theme.faint, 1);
      }
    }

    for (const particle of particles) {
      const k = progressOf(particle, local, ease);
      const point = cubicPoint(...particle.curve, k);
```

No modo didático, desenhamos as curvas de umas 70 partículas, bem apagadas. Depois, para cada partícula, calculamos onde ela está.

O empurrão do mouse, com uma "mola" para voltar:

```js
      let pushX = 0;
      let pushY = 0;
      if (pointer) {
        const dx = point.x - pointer.x;
        const dy = point.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const reach = 90;
        if (distance < reach && distance > 0.01) {
          const force = ((reach - distance) / reach) * 34;
          pushX = (dx / distance) * force;
          pushY = (dy / distance) * force;
        }
      }
      particle.offsetX += (pushX - particle.offsetX) * 0.16;
      particle.offsetY += (pushY - particle.offsetY) * 0.16;

      ctx.fillStyle = particle.color;
      ctx.fillRect(point.x + particle.offsetX, point.y + particle.offsetY, size, size);
    }
```

- Quanto mais perto do mouse (até 90 px), mais forte o empurrão, na direção oposta ao mouse.
- `offset += (alvo - offset) * 0.16` é uma **suavização**: a cada quadro anda 16% do caminho até o alvo. Isso dá a sensação de mola, sem física complicada.

Por fim, a partícula guia:

```js
    if (showCurves && guide) {
      const k = progressOf(guide, local, ease);
      strokeCubic(ctx, ...guide.curve, theme.accent, 2.5);
      drawHandles(ctx, guide.curve, theme);
      drawConstruction(ctx, deCasteljau(guide.curve, k), theme);
      drawCaption(ctx, `Partícula guia: t = ${k.toFixed(2)}  ·  ${particles.length} partículas, cada uma com a sua curva`, theme);
    }
  };

  return { draw };
};
```

### 14.5 Registrando o efeito

No `effects.js`, importe `TbGrain` e `createParticles` e adicione o objeto **no começo** da lista (para ser o efeito padrão):

```js
{
  id: "particulas",
  label: "Partículas",
  icon: TbGrain,
  create: createParticles,
  file: "src/effects/particles.js",
  description: "A logo é desmontada em milhares de pontos. Cada ponto tem a sua própria curva de Bézier cúbica: ...",
  bezier: "Uma curva por partícula, com P1 e P2 sorteados. O easing decide a velocidade em cada trecho. ...",
  code: `// P0 = de onde vem, P3 = lugar na logo
const curve = [start, control1, control2, target];
const k = ease(progress);
const { x, y } = cubicPoint(...curve, k);
ctx.fillRect(x, y, size, size);`,
},
```

### ✅ Checkpoint 14

Recarregue: o padrão agora é **Partículas**. Pontos vêm de fora da tela em redemoinho, montam a logo, esperam e se espalham. Passe o mouse sobre a logo montada: os pontos fogem e voltam. Ligue **Mostrar curvas**: você vê a curva da partícula guia, P0–P3 e as linhas amarelas e laranja "dobrando" até o ponto.

> 💡 **Viu como o contrato `create`/`draw` valeu a pena?** Você não mexeu em nenhuma linha do `LogoStage` para adicionar um efeito novo.

---

## Peça 15 — Efeito Bandeira

A logo é fatiada em **tiras verticais** finas. Uma única curva de Bézier funciona como a "espinha" da bandeira: cada tira sobe ou desce até encostar nela.

### O truque matemático: x(t) = t

Se os pontos de controle ficam em **x = 0, ⅓, ⅔ e 1**, a fórmula da cúbica dá exatamente **x(t) = t** (faça a conta com `cubic1D(0, 1/3, 2/3, 1, t)` no console!). Isso significa que **não precisamos procurar o t** de cada tira: a tira na posição `u` usa direto `y = B(u)`. Só o y dos controles importa.

Crie `src/effects/flag.js`:

```js
import { clamp, cubic1D, cubic1DDerivative, lerp } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawCaption, drawHandles, strokeCubic } from "../utils/draw";

const STRIP = 3;    // largura de cada tira, em pixels de tela
const PERIOD = 1.6; // segundos para um controle ir de baixo até em cima

const swing = (time, offset, ease) => {
  const phase = (((time + offset) / PERIOD) % 2 + 2) % 2;
  return phase < 1 ? ease(phase) : 1 - ease(phase - 1);
};
```

`swing` vai de 0 a 1 e volta, passando pelo easing nos dois sentidos. O `offset` atrasa cada ponto de controle: é isso que faz a **onda** correr pela bandeira.

```js
export const createFlag = (logo, { width, height }) => {
  const fit = fitLogo(logo, width * 0.62, height * 0.62);
  const left = (width - fit.width) / 2;
  const top = (height - fit.height) / 2;
  const amplitude = Math.min(fit.height * 0.22, height * 0.12);
  const strips = Math.max(24, Math.round(fit.width / STRIP));

  const layer = document.createElement("canvas");
  const layerCtx = layer.getContext("2d");
```

O `layer` é um canvas de apoio. Desenhamos as tiras nele e depois aplicamos sombra **só onde existe logo** (veremos já já).

### 15.1 Os quatro valores da espinha

```js
  const draw = (ctx, time, { ease, showCurves, theme }) => {
    const dpr = ctx.getTransform().a;
    if (layer.width !== Math.round(width * dpr)) {
      layer.width = Math.round(width * dpr);
      layer.height = Math.round(height * dpr);
    }
    layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layerCtx.clearRect(0, 0, width, height);

    const y0 = 0;
    const y1 = lerp(-amplitude, amplitude, swing(time, 0, ease)) * 1.6;
    const y2 = lerp(-amplitude, amplitude, swing(time, -0.55, ease)) * 1.6;
    const y3 = lerp(-amplitude, amplitude, swing(time, -1.1, ease)) * 0.9;
```

- `ctx.getTransform().a` lê de volta a escala que o `LogoStage` aplicou (o `dpr`), para o canvas de apoio ter a mesma nitidez.
- `y0 = 0` sempre: P0 é o **mastro**, preso.
- `y1`, `y2`, `y3` sobem e descem, cada um um pouco atrasado.

### 15.2 Fatiando a logo

```js
    const sliceWidth = logo.width / strips;
    const destWidth = fit.width / strips;

    for (let i = 0; i < strips; i += 1) {
      const u = (i + 0.5) / strips;
      const offset = cubic1D(y0, y1, y2, y3, u);
      const slope = cubic1DDerivative(y0, y1, y2, y3, u) / fit.width;
      const squeeze = 1 - Math.min(0.12, Math.abs(slope) * 0.25);

      layerCtx.drawImage(
        logo.canvas,
        i * sliceWidth, 0, sliceWidth + 0.5, logo.height,          // pedaço da origem
        left + i * destWidth,
        top + offset + (fit.height * (1 - squeeze)) / 2,
        destWidth + 0.75,                                           // evita frestas
        fit.height * squeeze,
      );
```

- `drawImage` com **9 argumentos** recorta um retângulo da imagem de origem e desenha em outro lugar/tamanho. Cada tira é um recorte de 1/`strips` da logo.
- `offset` (a Bézier!) diz quanto a tira sobe ou desce.
- `slope` (a **derivada**) diz o quanto a bandeira está inclinada ali. Onde inclina, a tira fica um pouco mais baixa (`squeeze`), imitando perspectiva.
- O `+ 0.75` sobrepõe as tiras um pouquinho, para não aparecerem frestas.

### 15.3 Luz e sombra pela derivada

```js
      const shade = clamp(slope * 1.8, -0.35, 0.35);
      layerCtx.globalCompositeOperation = "source-atop";
      layerCtx.fillStyle = shade > 0 ? `rgba(0, 0, 0, ${shade})` : `rgba(255, 255, 255, ${-shade * 0.7})`;
      layerCtx.fillRect(left + i * destWidth, 0, destWidth + 0.75, height);
      layerCtx.globalCompositeOperation = "source-over";
    }

    ctx.drawImage(layer, 0, 0, width, height);
```

Inclinação positiva = sombra (preto transparente); negativa = brilho (branco transparente).

> 🤔 **O que é `source-atop`?** É um modo de composição: "pinte só por cima do que já existe". Assim o retângulo de sombra só escurece os pixels da logo, e não o fundo transparente em volta. Depois voltamos ao modo normal (`source-over`).

### 15.4 Modo didático

Se `showCurves` estiver ligado, monte a espinha em 2D e desenhe:

```js
    if (showCurves) {
      const baseY = top + fit.height / 2;
      const spine = [
        { x: left, y: baseY + y0 },
        { x: left + fit.width / 3, y: baseY + y1 },
        { x: left + (fit.width * 2) / 3, y: baseY + y2 },
        { x: left + fit.width, y: baseY + y3 },
      ];

      strokeCubic(ctx, ...spine, theme.accent, 3);
      drawHandles(ctx, spine, theme);
      // + a espinha "em repouso" tracejada, 9 linhas verticais marcando tiras
      drawCaption(ctx, `${strips} tiras  ·  cada tira sobe ou desce y = B(u), com x(t) = t`, theme);
    }
  };

  return { draw };
};
```

Registre no `effects.js` (ícone `TbFlag`, `id: "bandeira"`, `create: createFlag`, logo depois de Partículas).

### ✅ Checkpoint 15

A logo tremula como uma bandeira ao vento, com dobras claras e escuras. Com **Mostrar curvas**, a espinha aparece com P0 preso à esquerda e P1, P2, P3 dançando. Com o easing `linear`, a onda fica dura; com o padrão, natural.

---

## Peça 16 — Efeito Órbita

A logo percorre um **∞** feito de **4 curvas cúbicas emendadas**, inclinando-se nas curvas e deixando um rastro.

### Emendas sem "bico"

Para juntar duas curvas sem quina, o último controle da primeira, o ponto de encontro e o primeiro controle da segunda precisam estar **alinhados** (isso se chama continuidade **C1**). É exatamente o que a ferramenta Caneta do Figma faz quando você arrasta a "alça" de um ponto.

Crie `src/effects/orbit.js`:

```js
import { buildArcTable, cubicPoint, cubicTangent, deCasteljau, tAtLength } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawArrow, drawCaption, drawConstruction, drawHandles, strokeCubic } from "../utils/draw";

const SEGMENT_TIME = 1.25; // segundos por trecho
const TRAIL = 7;           // quantos "fantasmas" atrás da logo

export const createOrbit = (logo, { width, height }) => {
  const c = { x: width / 2, y: height / 2 };
  const w = width * 0.32;
  const h = height * 0.3;

  const segments = [
    [c, { x: c.x + w * 0.35, y: c.y - h }, { x: c.x + w, y: c.y - h }, { x: c.x + w, y: c.y }],
    [{ x: c.x + w, y: c.y }, { x: c.x + w, y: c.y + h }, { x: c.x + w * 0.35, y: c.y + h }, c],
    [c, { x: c.x - w * 0.35, y: c.y - h }, { x: c.x - w, y: c.y - h }, { x: c.x - w, y: c.y }],
    [{ x: c.x - w, y: c.y }, { x: c.x - w, y: c.y + h }, { x: c.x - w * 0.35, y: c.y + h }, c],
  ];

  const arcTables = segments.map((segment) => buildArcTable(...segment));
  const fit = fitLogo(logo, width * 0.24, height * 0.36);
```

Confira o alinhamento numa emenda: no fim do trecho 1, o controle P2 é `(c.x + w, c.y − h)` e o ponto é `(c.x + w, c.y)`; no começo do trecho 2, o controle P1 é `(c.x + w, c.y + h)`. Os três têm o **mesmo x**: estão numa reta vertical. Sem bico!

As **tabelas de comprimento de arco** (Peça 5.1) são calculadas uma vez só, no `create`.

### 16.1 Onde está a logo agora?

```js
  const locate = (time, ease) => {
    const total = segments.length * SEGMENT_TIME;
    const local = ((time % total) + total) % total;
    const index = Math.floor(local / SEGMENT_TIME);
    const raw = (local - index * SEGMENT_TIME) / SEGMENT_TIME;
    const t = tAtLength(arcTables[index], ease(raw));
    const segment = segments[index];

    return {
      index,
      t,
      point: cubicPoint(...segment, t),
      tangent: cubicTangent(...segment, t),
    };
  };
```

Aqui se juntam **três ideias**:

1. `index` diz em qual dos 4 trechos estamos; `raw` é o progresso de tempo dentro dele (0 a 1).
2. `ease(raw)` aplica o easing: **que fração da distância** já deveria ter sido percorrida.
3. `tAtLength` converte essa fração de distância no **t** certo. Com easing `linear`, a velocidade fica realmente constante.

### 16.2 Inclinando pela tangente

```js
  const bank = ({ x, y }) => {
    let angle = Math.atan2(y, x);
    if (angle > Math.PI / 2) angle -= Math.PI;
    if (angle < -Math.PI / 2) angle += Math.PI;
    return angle * 0.45;
  };

  const drawLogo = (ctx, { point, tangent }, alpha, scale = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(point.x, point.y);
    ctx.rotate(bank(tangent));
    ctx.drawImage(logo.canvas, (-fit.width * scale) / 2, (-fit.height * scale) / 2, fit.width * scale, fit.height * scale);
    ctx.restore();
  };
```

- `Math.atan2(y, x)` transforma o vetor tangente num **ângulo**.
- Os dois `if` impedem a logo de ficar de cabeça para baixo quando anda para a esquerda.
- `* 0.45` suaviza: a logo só **inclina** um pouco, como um carro numa curva, em vez de girar inteira.

### 16.3 O `draw`, com rastro

```js
  const draw = (ctx, time, { ease, showCurves, theme }) => {
    segments.forEach((segment) => strokeCubic(ctx, ...segment, theme.faint, showCurves ? 1.5 : 1, showCurves ? [] : [2, 8]));

    for (let i = TRAIL; i >= 1; i -= 1) {
      drawLogo(ctx, locate(time - i * 0.045, ease), 0.05 + (TRAIL - i) * 0.025, 1 - i * 0.03);
    }

    const now = locate(time, ease);
    drawLogo(ctx, now, 1);
```

O **rastro** é um truque simples: a mesma conta, em instantes um pouquinho anteriores (`time - i * 0.045`), mais transparentes e menores.

No modo didático, destaque o trecho atual, desenhe as hastes, a construção de De Casteljau no t atual e uma **seta da tangente** com 70 px:

```js
    if (showCurves) {
      const segment = segments[now.index];
      strokeCubic(ctx, ...segment, theme.accent, 3);
      segments.forEach((s) => drawHandles(ctx, s, theme, s === segment));
      drawConstruction(ctx, deCasteljau(segment, now.t), theme);

      const length = Math.hypot(now.tangent.x, now.tangent.y) || 1;
      drawArrow(
        ctx,
        now.point,
        { x: now.point.x + (now.tangent.x / length) * 70, y: now.point.y + (now.tangent.y / length) * 70 },
        theme.anchor,
      );

      drawCaption(ctx, `Trecho ${now.index + 1} de 4  ·  t = ${now.t.toFixed(2)}  ·  seta = tangente B′(t)`, theme);
    }
  };

  return { draw };
};
```

Dividir o vetor pelo seu comprimento (`/ length`) o **normaliza** (tamanho 1); multiplicando por 70, a seta fica sempre do mesmo tamanho.

Registre no `effects.js` (ícone `TbInfinity`, `id: "orbita"`), entre Bandeira e Pulo. A ordem final é: **Partículas, Bandeira, Órbita, Pulo**.

### ✅ Checkpoint 16

Os 4 botões de efeito aparecem. Na Órbita, a logo desenha um ∞ com rastro, inclinando nas curvas. Com **Mostrar curvas**, aparece a seta da tangente sempre "deitada" sobre a curva. Abra `http://localhost:5173/#orbita` numa aba nova: já abre na Órbita.

---

## Peça 17 — `CodeBlock` + `EasingEditor`

### 17.1 `CodeBlock`: um bloco de código com "Copiar"

Crie `src/components/CodeBlock/CodeBlock.jsx`:

```jsx
import { useEffect, useState } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import "./CodeBlock.css";

const CodeBlock = ({ code, title }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
```

- `navigator.clipboard.writeText` copia texto para a área de transferência. Pode falhar (permissão negada, página sem HTTPS), por isso o `try/catch`.
- O `useEffect` volta o botão para "Copiar" depois de 2 segundos. A limpeza `clearTimeout` evita erro se o componente sumir antes.

```jsx
  return (
    <div className="code-block">
      <div className="code-block-bar">
        <span>{title}</span>
        <button type="button" className="code-block-copy" onClick={copy}>
          {copied ? <TbCheck aria-hidden="true" /> : <TbCopy aria-hidden="true" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
```

Estilize no `CodeBlock.css` (fundo escuro, fonte monoespaçada, `overflow-x: auto` no `<pre>`).

### 17.2 `EasingEditor`: o gráfico que você arrasta

Este componente desenha o gráfico da `cubic-bezier()` em **SVG** e deixa o usuário arrastar P1 e P2.

Crie `src/components/EasingEditor/EasingEditor.jsx` e comece pelas coordenadas:

```jsx
import { useRef, useState } from "react";
import CodeBlock from "../CodeBlock/CodeBlock";
import { clamp, toCss } from "../../utils/bezier";
import { EASING_PRESETS } from "../../data/presets";
import "./EasingEditor.css";

const VIEW_W = 280;
const VIEW_H = 262;
const PAD_X = 20;
const PAD_TOP = 5;
const UNIT_X = 240;
const UNIT_Y = 115;
const Y_MIN = -0.6;
const Y_MAX = 1.6;

const toSvg = (x, y) => ({ x: PAD_X + x * UNIT_X, y: PAD_TOP + (Y_MAX - y) * UNIT_Y });
const fromSvg = (px, py) => ({ x: (px - PAD_X) / UNIT_X, y: Y_MAX - (py - PAD_TOP) / UNIT_Y });

const round = (n) => Math.round(n * 100) / 100;
```

Temos **dois sistemas de coordenadas**: o do gráfico (x de 0 a 1, y de −0,6 a 1,6) e o do SVG (pixels do `viewBox`, com y crescendo **para baixo**). `toSvg` e `fromSvg` convertem de um para o outro. O `(Y_MAX - y)` inverte o eixo y.

> 🤔 **Por que o y vai de −0,6 a 1,6?** Para caber o preset Elástico, cujo y passa de 0 e de 1.

O componente:

```jsx
const EasingEditor = ({ value, onChange, paused }) => {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null);

  const p0 = toSvg(0, 0);
  const p1 = toSvg(value.x1, value.y1);
  const p2 = toSvg(value.x2, value.y2);
  const p3 = toSvg(1, 1);
  const css = toCss(value);

  const move = (handle, x, y) => {
    const next = { ...value };
    next[`x${handle}`] = round(clamp(x, 0, 1));
    next[`y${handle}`] = round(clamp(y, Y_MIN, Y_MAX));
    onChange(next);
  };
```

- `dragging` guarda qual ponto está sendo arrastado (`1`, `2` ou `null`).
- `move` cria uma **cópia** do objeto (`{ ...value }`), muda só o ponto certo e avisa o `App`. O x é preso entre 0 e 1 (o tempo não volta).

> ⚠️ **Erro comum:** fazer `value.x1 = 0.5; onChange(value)`. Mudar o objeto original não avisa o React (ele compara referências e acha que nada mudou). **Sempre crie um objeto novo** ao atualizar estado.

### 17.3 Arrastar com mouse ou dedo

```jsx
  const onPointerMove = (event) => {
    if (!dragging) return;
    const matrix = svgRef.current.getScreenCTM().inverse();
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    const { x, y } = fromSvg(point.x, point.y);
    move(dragging, x, y);
  };

  const startDrag = (handle) => (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(handle);
  };
```

- O SVG pode estar esticado na tela. `getScreenCTM().inverse()` dá a "matriz" que converte a posição do mouse na tela para as coordenadas internas do `viewBox`. Assim funciona em qualquer tamanho.
- `setPointerCapture` "prende" o ponteiro no elemento: mesmo que o mouse saia do círculo rápido demais, ele continua recebendo os eventos até soltar.
- `startDrag(handle)` é uma função que **devolve outra função**: assim dá para escrever `onPointerDown={startDrag(1)}`.

### 17.4 Teclado (acessibilidade)

```jsx
  const onKeyDown = (handle) => (event) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const delta = moves[event.key];
    if (!delta) return;
    event.preventDefault();
    move(handle, value[`x${handle}`] + delta[0], value[`y${handle}`] + delta[1]);
  };
```

Quem não usa mouse foca o ponto com `Tab` e move com as setas (0,01) ou `Shift` + setas (0,1). O `preventDefault` evita que a seta role a página.

### 17.5 O SVG

```jsx
  const box = { a: toSvg(0, 1), b: toSvg(1, 0) };
  const activePreset = EASING_PRESETS.find(({ value: preset }) => toCss(preset) === css);

  return (
    <section className="easing-editor" aria-labelledby="easing-title">
      <h2 id="easing-title">Easing (a velocidade da animação)</h2>
      <p className="easing-hint">
        Arraste os pontos <strong>P1</strong> e <strong>P2</strong>. O eixo horizontal é o tempo e o vertical é o
        progresso. Todos os efeitos usam esta curva.
      </p>

      <svg
        ref={svgRef}
        className={`easing-graph${dragging ? " is-dragging" : ""}`}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(null)}
        onPointerCancel={() => setDragging(null)}
      >
        <rect className="easing-box" x={box.a.x} y={box.a.y} width={box.b.x - box.a.x} height={box.b.y - box.a.y} />
        <line className="easing-linear" x1={p0.x} y1={p0.y} x2={p3.x} y2={p3.y} />

        <line className="easing-handle" x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} />
        <line className="easing-handle" x1={p3.x} y1={p3.y} x2={p2.x} y2={p2.y} />

        <path className="easing-curve" d={`M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`} />
```

A estrela é o `<path>`: **`M`** ("move to") vai até P0 e **`C`** ("curve") desenha uma cúbica com P1, P2 e P3. É a **terceira** forma de desenhar Bézier no navegador (a primeira foi `bezierCurveTo` no canvas, a segunda é a nossa `cubicPoint` à mão).

Complete com os rótulos "tempo" e "progresso" (`<text>`), os quadradinhos de P0 e P3 (`<rect className="easing-anchor">`) e os dois pontos arrastáveis:

```jsx
        {[
          [1, p1],
          [2, p2],
        ].map(([handle, point]) => (
          <g key={handle}>
            <circle
              className="easing-point"
              cx={point.x}
              cy={point.y}
              r="9"
              tabIndex={0}
              role="slider"
              aria-label={`Ponto de controle P${handle}`}
              aria-valuetext={`x ${value[`x${handle}`]}, y ${value[`y${handle}`]}`}
              onPointerDown={startDrag(handle)}
              onKeyDown={onKeyDown(handle)}
            />
            <text className="easing-label" x={point.x + 12} y={point.y - 10}>P{handle}</text>
          </g>
        ))}
      </svg>
```

`tabIndex={0}` torna o círculo focável pelo teclado; `role="slider"` e `aria-valuetext` contam ao leitor de tela o que ele é e o valor atual.

### 17.6 Presets, corrida e código CSS

```jsx
      <div className="easing-presets" role="group" aria-label="Easings prontos">
        {EASING_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={activePreset?.id === preset.id ? "is-active" : ""}
            onClick={() => onChange(preset.value)}
          >
            {preset.label}
          </button>
        ))}
      </div>
```

E a parte mais bonita: uma **corrida** entre `linear` e a sua curva, rodando em **CSS puro**:

```jsx
      <div className="easing-race" style={{ "--race-state": paused ? "paused" : "running" }}>
        <div className="easing-lane">
          <span>linear</span>
          <div className="easing-track">
            <i style={{ animationTimingFunction: "linear" }} />
          </div>
        </div>
        <div className="easing-lane">
          <span>sua curva</span>
          <div className="easing-track">
            <i style={{ animationTimingFunction: css }} />
          </div>
        </div>
      </div>

      <CodeBlock title="CSS" code={`transition-timing-function: ${css};`} />
    </section>
  );
};

export default EasingEditor;
```

No `EasingEditor.css`, a bolinha `.easing-track i` usa:

```css
  animation: easing-race 1.8s infinite alternate;
  animation-play-state: var(--race-state, running);
```

com um `@keyframes easing-race` que a leva da esquerda para a direita. Repare que passamos a string `css` (ex.: `cubic-bezier(0.65, 0, 0.35, 1)`) **direto** para `animationTimingFunction`: é o navegador quem calcula. Se a bolinha do CSS e as animações do canvas "batem", é a prova de que a nossa `makeEasing` faz a mesma conta que o navegador.

A variável CSS `--race-state`, definida pelo React via `style`, liga a pausa do palco à pausa da corrida.

### 17.7 Ligando no `App`

No `App.jsx`:

```jsx
<div className="study-grid">
  <EasingEditor value={easing} onChange={setEasing} paused={paused} />
</div>
```

### ✅ Checkpoint 17

- Arraste P1 e P2: a curva muda e **os efeitos no palco mudam na hora**.
- Clique em **Elástico**: a corrida "passa do ponto e volta", e no Pulo a logo ultrapassa o topo.
- Clique no círculo P1, aperte `Tab` até ele e use as setas.
- **Copiar** copia a linha CSS. Cole num arquivo `.css` qualquer e use!

---

## Peça 18 — `EffectDetails`: explicando cada efeito

Agora vamos usar os textos que guardamos em cada objeto do `effects.js`. Crie `src/components/EffectDetails/EffectDetails.jsx`:

```jsx
import CodeBlock from "../CodeBlock/CodeBlock";
import "./EffectDetails.css";

const EffectDetails = ({ effect }) => (
  <section className="effect-details" aria-labelledby="effect-title">
    <h2 id="effect-title">{effect.label}</h2>
    <p>{effect.description}</p>

    <h3>Onde está a Bézier</h3>
    <p>{effect.bezier}</p>

    <CodeBlock title={effect.file} code={effect.code} />

    <div className="effect-formula">
      <h3>A fórmula usada em todos os efeitos</h3>
      <p className="effect-formula-math">B(t) = (1−t)³·P0 + 3(1−t)²t·P1 + 3(1−t)t²·P2 + t³·P3</p>
      <p>
        Com t indo de 0 a 1, o ponto sai de P0 e chega em P3. P1 e P2 não são tocados: eles só puxam a curva. Ligue{" "}
        <strong>Mostrar curvas</strong> para ver os quatro pontos e as linhas de construção de De Casteljau.
      </p>
    </div>
  </section>
);

export default EffectDetails;
```

Veja como o `CodeBlock` foi **reaproveitado**: mesma peça de LEGO, outro lugar. O `{" "}` força um espaço entre o texto e o `<strong>` (o JSX come espaços em quebras de linha).

Complete os textos `description`, `bezier` e `code` dos 4 efeitos no `effects.js` (veja o repositório) e coloque o componente ao lado do editor:

```jsx
<div className="study-grid">
  <EasingEditor value={easing} onChange={setEasing} paused={paused} />
  <EffectDetails effect={effect} />
</div>
```

### ✅ Checkpoint 18

Abaixo dos controles há duas colunas: o editor de easing e a explicação do efeito escolhido. Troque de efeito: a explicação e o código mudam. No celular (ou janela estreita), as colunas viram uma só.

---

## Peça 19 — Gravar 6 segundos de vídeo

Crie `src/hooks/useCanvasRecorder.js`. Um **hook personalizado** é uma função que começa com `use` e usa outros hooks: é um jeito de empacotar lógica com estado para reaproveitar.

```js
import { useCallback, useState } from "react";

const TYPES = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];

const pickType = () =>
  typeof MediaRecorder === "undefined" ? null : TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;

export const canRecordCanvas = () =>
  typeof HTMLCanvasElement !== "undefined" && "captureStream" in HTMLCanvasElement.prototype && pickType() !== null;
```

Cada navegador grava em formatos diferentes (Chrome/Edge/Firefox: WebM; Safari: MP4). `pickType` testa a lista em ordem de preferência e pega o primeiro suportado. `canRecordCanvas` diz se dá para gravar, para escondermos o botão nos navegadores que não suportam.

```js
const useCanvasRecorder = (canvasRef) => {
  const [recording, setRecording] = useState(false);

  const record = useCallback(
    (seconds, fileName = "logo-animada") => {
      const canvas = canvasRef.current;
      const mimeType = pickType();
      if (!canvas || !mimeType || recording) return;

      const stream = canvas.captureStream(60);
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
      const chunks = [];

      recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
```

- `canvas.captureStream(60)` transforma o canvas numa **"câmera"** a 60 quadros por segundo.
- `MediaRecorder` grava essa câmera. Os pedaços de vídeo (`chunks`) chegam em `ondataavailable`.
- `useCallback` é o primo do `useMemo` para funções: só recria `record` quando as dependências mudam.

Quando a gravação para, juntamos os pedaços e forçamos o download:

```js
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks, { type: mimeType });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `${fileName}.${mimeType.includes("mp4") ? "mp4" : "webm"}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        setRecording(false);
      };

      setRecording(true);
      recorder.start();
      setTimeout(() => recorder.stop(), seconds * 1000);
    },
    [canvasRef, recording],
  );

  return { recording, record };
};

export default useCanvasRecorder;
```

O truque do download: criamos um link `<a download>` invisível, apontamos para o vídeo (de novo `createObjectURL`) e "clicamos" nele por código.

No `App.jsx`:

```jsx
import useCanvasRecorder, { canRecordCanvas } from "./hooks/useCanvasRecorder";
// ...
const { recording, record } = useCanvasRecorder(canvasRef);
```

Agora entende por que o `canvasRef` nasceu no `App` (Peça 10)? O `LogoStage` desenha nele **e** o gravador lê dele.

Passe para o `StageControls`:

```jsx
recording={recording}
canRecord={canRecordCanvas()}
onRecord={() => record(6, `logo-${effect.id}`)}
```

E no fim da segunda linha do `StageControls.jsx` (importe `TbVideo` e `TbPlayerRecordFilled`):

```jsx
{canRecord && (
  <button
    type="button"
    className={`control-button${recording ? " is-recording" : ""}`}
    onClick={onRecord}
    disabled={recording}
  >
    {recording ? <TbPlayerRecordFilled aria-hidden="true" /> : <TbVideo aria-hidden="true" />}
    {recording ? "Gravando…" : "Gravar 6 s"}
  </button>
)}
```

### ✅ Checkpoint 19

Clique em **Gravar 6 s**: o botão vira "Gravando…" e, 6 segundos depois, o navegador baixa `logo-particulas.webm` (ou `.mp4` no Safari). Abra o vídeo: o fundo azul também aparece, porque foi pintado dentro do canvas (Peça 9.6).

🎉 **O projeto está completo!** Compare o seu `App.jsx` com o do repositório: deve ter os mesmos estados, os mesmos efeitos e os mesmos componentes, na ordem `EffectPicker` → `LogoStage` → dica → erro → `StageControls` → `study-grid`.

---

## Peça 20 — Deploy na Vercel

Como o projeto não tem servidor nem chaves, publicar é simples:

1. Teste o build localmente:

   ```bash
   npm run build
   npm run preview
   ```

   O `build` gera a pasta `dist/` com HTML, CSS e JS otimizados. O `preview` serve essa pasta em `http://localhost:4173` para você conferir.

2. Suba o projeto para um repositório no GitHub.
3. Entre em [vercel.com/new](https://vercel.com/new), importe o repositório e confira que o **Framework Preset** é **Vite**.
4. Clique em **Deploy**. **Não há variáveis de ambiente para configurar.**

Em menos de um minuto você recebe um endereço `https://seu-projeto.vercel.app`. A cada `git push`, a Vercel publica de novo sozinha.

> 🤔 **Por que não precisa de `vercel.json`?** Ele serve para configurar rotas, funções de servidor etc. Aqui é um site **estático** de uma página só (o `#efeito` é tratado pelo navegador, não pelo servidor), e a Vercel já sabe servir um projeto Vite.

### ✅ Checkpoint 20

Abra o endereço da Vercel no celular. Arraste o dedo sobre as partículas, troque de efeito, envie uma foto da galeria.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre sem erros no terminal nem no console.
- [ ] Os **4 efeitos** funcionam: Partículas, Bandeira, Órbita e Pulo.
- [ ] O endereço muda para `/#particulas`, `/#bandeira`, `/#orbita`, `/#pulo`, e abrir esses links já mostra o efeito certo.
- [ ] **Mostrar curvas** desenha P0–P3, hastes e (em Partículas e Órbita) a construção de De Casteljau; na Órbita, a seta da tangente.
- [ ] Arrastar P1/P2 no editor muda **todos** os efeitos na hora; as setas do teclado também funcionam.
- [ ] Os 6 presets funcionam e o botão do preset ativo fica destacado.
- [ ] Na corrida, a bolinha "sua curva" acompanha o easing escolhido e para quando o palco é pausado.
- [ ] **Pausar/Continuar** não reinicia a animação; **Velocidade** de 0,25× a 2×.
- [ ] Os 3 **fundos** trocam as cores do palco e das curvas.
- [ ] **Enviar logo** e **arrastar e soltar** funcionam; um JPG com fundo branco perde o fundo; arquivo que não é imagem ou maior que 10 MB mostra erro.
- [ ] **Gravar 6 s** baixa um vídeo.
- [ ] Com "reduzir movimento" ativado no sistema, o palco abre pausado.
- [ ] No celular, o dedo empurra as partículas sem rolar a página.
- [ ] `npm run lint` não aponta erros.
- [ ] `npm run build` termina sem erros.

---

## 🚀 Desafios para ir além

1. **Um 5º efeito.** Crie `src/effects/meuEfeito.js` seguindo o contrato `create(logo, { width, height })` → `{ draw(ctx, time, opcoes) }` e registre no `effects.js`. Ideia: a logo "escrita" por uma caneta que percorre o contorno de várias cúbicas.
2. **Bézier quadrática.** Escreva `quadPoint(p0, p1, p2, t)` no `bezier.js` (fórmula `(1−t)²·P0 + 2(1−t)t·P1 + t²·P2`) e um efeito que a use. Depois teste: o `deCasteljau` funciona com 3 pontos **sem mudar nada**. Por quê?
3. **Salvar o easing no endereço.** Além do `#efeito`, guarde os 4 números do easing (ex.: `#pulo&e=0.65,0,0.35,1`) para compartilhar exatamente a curva que você criou.
4. **Ver o comprimento de arco.** Hoje a Órbita usa comprimento de arco. Mostre, no modo didático da Órbita, 20 bolinhas com t em passos iguais e outras 20 com distância em passos iguais, lado a lado, para ver a diferença.
5. **Tolerância do "Remover fundo".** Adicione um `<input type="range">` que controle os valores `HARD` e `SOFT` do `loadLogo.js`.
6. **Mais um preset.** Pesquise em [easings.net](https://easings.net) o `easeOutBack` e adicione-o ao `EASING_PRESETS`.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela em JSX. |
| **Props** | Os "parâmetros" que um componente recebe de quem o usa. |
| **`children`** | Prop especial com o conteúdo entre as tags de abertura e fechamento. |
| **Estado (`useState`)** | Dado que, quando muda, faz o React redesenhar o componente. |
| **`useEffect`** | Código que roda depois de desenhar e quando as dependências mudam; pode devolver uma limpeza. |
| **`useRef`** | "Caixinha" que guarda um valor ou elemento do DOM sem redesenhar a tela. |
| **`useMemo` / `useCallback`** | Guardam um valor / uma função e só recriam quando as dependências mudam. |
| **Hook personalizado** | Função `useAlgo` que empacota lógica com hooks para reaproveitar. |
| **Componente controlado** | Componente que recebe o valor por prop e avisa mudanças por `onChange`. |
| **Curva de Bézier cúbica** | Curva definida por P0, P1, P2, P3; passa por P0 e P3, e P1/P2 a puxam. |
| **t** | Número de 0 a 1 que diz "em que ponto do caminho" estamos. |
| **lerp** | Interpolação linear: andar uma fração do caminho entre dois valores. |
| **De Casteljau** | Achar o ponto da curva só com lerps repetidos. |
| **Derivada / tangente** | A direção (e velocidade) da curva num instante. |
| **Easing** | Função que transforma tempo em progresso (devagar no começo, no fim...). |
| **Newton-Raphson / bisseção** | Métodos para achar o t que gera um certo x. |
| **Comprimento de arco** | Medir a curva para andar distâncias iguais em tempos iguais. |
| **Continuidade C1** | Emenda de curvas sem "bico" (controles alinhados com o ponto de encontro). |
| **`requestAnimationFrame`** | Pede ao navegador para chamar sua função antes do próximo quadro (~60/s). |
| **`devicePixelRatio`** | Quantos pixels reais a tela tem por pixel CSS. |
| **Object URL** | Endereço `blob:` temporário que aponta para um arquivo dentro do navegador. |

### Referências oficiais

- React: [react.dev](https://react.dev) (em especial [useEffect](https://react.dev/reference/react/useEffect) e [useRef](https://react.dev/reference/react/useRef))
- Vite: [vite.dev](https://vite.dev)
- react-icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- [A Primer on Bézier Curves](https://pomax.github.io/bezierinfo/): o guia interativo mais completo sobre o assunto
- [cubic-bezier.com](https://cubic-bezier.com/): editor de easing para comparar curvas
- MDN: [`<easing-function>`](https://developer.mozilla.org/pt-BR/docs/Web/CSS/easing-function), [`bezierCurveTo()`](https://developer.mozilla.org/pt-BR/docs/Web/API/CanvasRenderingContext2D/bezierCurveTo), [comandos de caminho do SVG](https://developer.mozilla.org/pt-BR/docs/Web/SVG/Tutorial/Paths), [`requestAnimationFrame`](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/requestAnimationFrame), [`MediaRecorder`](https://developer.mozilla.org/pt-BR/docs/Web/API/MediaRecorder), [Pointer Events](https://developer.mozilla.org/pt-BR/docs/Web/API/Pointer_events)
- Vercel: [vercel.com/docs](https://vercel.com/docs)

Bom trabalho! Agora, toda vez que você escrever `ease-in-out` no CSS, vai saber exatamente o que o navegador está calculando por baixo. 〰️
