# 🧱 Tutorial: construindo o ReactBits passo a passo

> Você vai construir uma página com **cinco efeitos animados que seguem o mouse pelo fundo do site** (Fumaça, Fitas, Grade de pontos, Rastro de pixels e Enxame), usando componentes do [React Bits](https://reactbits.dev/). A página deixa escolher o efeito, mostra o código pronto para copiar e explica cada prop.

Pense neste tutorial como uma caixa de LEGO: cada **Peça** é um bloquinho. Você encaixa um, confere no **✅ Checkpoint** se ficou firme, e só então passa para o próximo. No fim, você terá exatamente o projeto desta pasta.

> 💡 **Dica:** digite o código em vez de copiar e colar. Os componentes do React Bits (que são grandes e cheios de WebGL) são a única exceção: esses você **vai** copiar, porque é assim que o React Bits funciona.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero.
- Montar um **layout reutilizável** com a prop especial `children`.
- Usar ícones prontos com a biblioteca **react-icons**.
- Entender como funciona o **React Bits**: componentes que você **copia** para o seu projeto (não é um pacote npm).
- Colocar um efeito **atrás do conteúdo** sem bloquear os cliques (`position: fixed` + `pointer-events: none`).
- Guardar **componentes dentro de dados** (uma lista de efeitos) e desenhá-los dinamicamente.
- Usar **estado** (`useState`), **efeitos** (`useEffect`) com **limpeza**, e a prop **`key`** para recriar um componente.
- Sincronizar o estado com o **endereço da página** (`#fitas`, `#pontos`).
- Gerar texto de código automaticamente e **copiar para a área de transferência**.
- Entender um bug real causado pelo **StrictMode** e como foi corrigido.

## 🧰 Pré-requisitos

| O quê | Por quê | Como obter |
|---|---|---|
| **Node.js 20.19+** (ou 22.12+) | O Vite 8 exige | [nodejs.org](https://nodejs.org/) (versão LTS). Confira com `node -v` |
| Editor de código (VS Code) | Para escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| HTML, CSS e JavaScript básicos | O tutorial parte daí | — |
| Conta na **Vercel** (opcional) | Para publicar no final | [vercel.com](https://vercel.com/) |

> ✅ Este projeto **não usa API externa nem chave**. Não há `.env` para configurar.

---

## 🗺️ Mapa das peças

```
Peça 1  – Projeto Vite do zero + react-icons + fonte
Peça 2  – Estilos globais (index.css) com as cores da PUC Minas
Peça 3  – O card da página: PageLayout (children)
Peça 4  – Conhecendo o React Bits e copiando o primeiro efeito (Ribbons)
Peça 5  – A camada do fundo: BackgroundEffect
Peça 6  – Os dados: src/data/effects.js
Peça 7  – Escolhendo o efeito: EffectPicker + estado no App
Peça 8  – Os outros quatro efeitos (SplashCursor, DotGrid, PixelTrail, SwarmCursor)
Peça 9  – Explicando o efeito: EffectDetails + tabela de props
Peça 10 – Gerando o código de exemplo: buildCode.js
Peça 11 – Botão Copiar: CodeBlock
Peça 12 – Toques finais no App: #efeito no endereço, "Ver só o fundo" e Esc
Peça 13 – Deploy na Vercel
```

A árvore final (sem `node_modules`):

```
ReactBits/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.png
│   └── pucminas-logo.png
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── assets/images/pucminas-logo.png
    ├── data/effects.js
    └── components/
        ├── PageLayout/        PageLayout.jsx + .css
        ├── BackgroundEffect/  BackgroundEffect.jsx + .css
        ├── EffectPicker/      EffectPicker.jsx + .css
        ├── EffectDetails/     EffectDetails.jsx + .css + buildCode.js
        ├── CodeBlock/         CodeBlock.jsx + .css
        └── reactbits/         (copiados do React Bits)
            ├── SplashCursor/  SplashCursor.jsx
            ├── Ribbons/       Ribbons.jsx + .css
            ├── DotGrid/       DotGrid.jsx + .css
            ├── PixelTrail/    PixelTrail.jsx + .css
            ├── SwarmCursor/   SwarmCursor.jsx + .css
            └── LICENSE-react-bits.md
```

> 🤔 **Por que uma pasta `reactbits/` separada?** Para deixar claro o que é código **seu** e o que é código **de terceiros**. Se um dia você atualizar um componente do React Bits, sabe exatamente onde ele está.

---

## Peça 1 — Criando o projeto do zero

### 1.1 O esqueleto

No terminal:

```bash
npm create vite@latest ReactBits -- --template react
cd ReactBits
npm install
npm install react-icons
npm run dev
```

- `npm create vite@latest ... --template react` cria um projeto React com JavaScript.
- `npm install` baixa as dependências para `node_modules`.
- `react-icons` é uma biblioteca com milhares de ícones (Font Awesome, Tabler, Material...) prontos como componentes React.

✅ **Checkpoint:** `http://localhost:5173` mostra a página padrão do Vite.

### 1.2 Conferindo o `package.json`

O projeto final tem estas dependências:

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

| Pacote | Para que serve |
|---|---|
| `react` / `react-dom` | Criar componentes e ligá-los ao navegador |
| `react-icons` | Ícones dos botões e da faixa azul |
| `vite` + `@vitejs/plugin-react` | Servidor de desenvolvimento e build; entende JSX |
| `oxlint` | Revisor automático de código (`npm run lint`) |

> 🤔 **Cadê o React Bits no `package.json`?** Não está, e não vai estar! O React Bits **não é um pacote npm**: você copia o código dos componentes para dentro do projeto (Peça 4).

Se o seu template veio com ESLint, troque pelo oxlint (`npm install -D oxlint`) e deixe o script `"lint": "oxlint"`.

O `vite.config.js` é o padrão:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
```

### 1.3 Limpando o template

Apague `src/App.css`, `src/assets/react.svg` e `public/vite.svg`. Deixe o `src/index.css` vazio por enquanto.

O `src/main.jsx` fica:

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

- `createRoot` liga o React à `<div id="root">` do `index.html`.
- `<StrictMode>` é um "modo exigente" do React **só em desenvolvimento**: ele monta seus componentes, desmonta e monta de novo, de propósito, para revelar bugs. Guarde essa informação – ela vai ser importante na Peça 8!

E um `src/App.jsx` mínimo:

```jsx
function App() {
  return <h1>React Bits</h1>;
}

export default App;
```

> 📘 **Conceito: componente.** Um componente React é uma **função que devolve o que aparece na tela** (JSX, um "HTML dentro do JavaScript"). O nome começa com maiúscula e você o usa como uma tag: `<App />`.

### 1.4 O `index.html`

Coloque o idioma, o título, o favicon e a fonte **Montserrat** do Google Fonts:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Bits - Efeitos de mouse</title>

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

Copie do repositório o `public/favicon.png` e o logo `pucminas-logo.png` (em `public/` e em `src/assets/images/`).

> 🤔 **`public/` × `src/assets/`?** Arquivos em `public/` são servidos como estão, pelo caminho `/arquivo.png` (bom para o favicon, referenciado no HTML). Arquivos em `src/assets/` são **importados** no JavaScript (`import logo from "..."`) e o Vite cuida do caminho final no build.

✅ **Checkpoint:** a página mostra "React Bits" e a aba do navegador tem o título e o ícone novos.

---

## Peça 2 — Estilos globais (`src/index.css`)

O `index.css` define o **reset**, as **variáveis de cor** (paleta azul da PUC Minas) e o fundo da página.

### 2.1 Reset e variáveis

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --brand: #005380;      /* azul PUC Minas principal */
  --brand-deep: #00334f; /* escuro */
  --brand-mid: #0a6ea6;
  --brand-soft: #4fa8d8; /* claro */

  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --surface: #ffffff;
  --surface-muted: #f1f5f9;

  --radius: 12px;
  /* ... cores de mensagens (erro, sucesso, aviso) – veja o arquivo final */
}
```

> 🤔 **Por que variáveis CSS?** Você escreve `var(--brand)` em vinte lugares. Se a cor mudar, muda num lugar só.

### 2.2 O `body`: espaço para o mouse "pintar"

```css
body {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;

  /* Espaço em volta do card: é por aqui que o mouse "pinta" o fundo */
  padding: 4rem 2rem 6rem;

  font-family: "Montserrat", sans-serif;
  color: var(--foreground);
  background:
    radial-gradient(circle at 10% 10%, rgba(0, 83, 128, 0.08), transparent 30%),
    radial-gradient(circle at 90% 90%, rgba(79, 168, 216, 0.1), transparent 30%),
    var(--background);
}

#root {
  display: flex;
  justify-content: center;
  width: 100%;
}

input, button, select, textarea {
  font-family: inherit;
}
```

O `padding` generoso deixa laterais livres em volta do card: é ali que o efeito aparece melhor.

O arquivo final também tem as classes `.stage`, `.stage.is-hidden` e `.stage-toggle` (o botão "Ver só o fundo"), além de regras responsivas e `prefers-reduced-motion`. Vamos escrevê-las na Peça 12.

✅ **Checkpoint:** o fundo da página fica cinza-claro com dois brilhos azulados nos cantos e o título usa a fonte Montserrat.

---

## Peça 3 — O card da página: `PageLayout`

### 3.1 O componente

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

    <footer className="page-footer">
      Projeto didático · PUC Minas · React + Vite
    </footer>
  </div>
);

export default PageLayout;
```

Vamos destrinchar:

> 📘 **Conceito: props.** As **props** são os "parâmetros" de um componente. Quando você escreve `<PageLayout brand="React Bits" title="..." />`, o React chama `PageLayout({ brand: "React Bits", title: "..." })`. A sintaxe `({ brand, title })` já "desembrulha" esse objeto (desestruturação).

> 📘 **Conceito: `children`.** Tudo o que você coloca **entre** as tags de abertura e fechamento chega na prop especial `children`. É assim que o `PageLayout` vira uma "moldura": ele desenha a faixa azul, o título e o rodapé, e coloca o seu conteúdo no meio.

- `icon: Icon` **renomeia** a prop `icon` para `Icon` (com maiúscula). Por quê? Porque o JSX só trata como componente o que começa com maiúscula: `<Icon />` funciona, `<icon />` viraria uma tag HTML inexistente.
- `{Icon && <Icon ... />}` é **renderização condicional**: se não vier ícone, nada é desenhado.
- `import pucLogo from "...png"` faz o Vite devolver a URL da imagem.

### 3.2 O CSS do card

O `PageLayout.css` cria:

- `.page-container` – o card branco, `width: min(920px, 92vw)`, cantos arredondados, sombra e **`position: relative; z-index: 1`** (importante: assim ele fica **na frente** do efeito de fundo).
- `.page-hero` – a faixa azul com `linear-gradient(145deg, var(--brand-deep), var(--brand))` e dois círculos decorativos com `::before` e `::after`.
- `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon` – logo, divisória e marca.
- `.page-intro`, `.page-label`, `.page-description`, `.page-divider` – o título centralizado.
- `.page-content` e `.page-footer`.

Copie o arquivo final do repositório para os detalhes visuais.

### 3.3 Usando no `App`

```jsx
import { TbClick } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={TbClick}
      brand="React Bits"
      title="Efeitos que seguem o mouse"
      description="Cinco componentes do React Bits aplicados no fundo do site. Escolha um efeito, mova o mouse pelas laterais da página e copie o código para o seu projeto."
    >
      <p>Aqui vai o conteúdo.</p>
    </PageLayout>
  );
}

export default App;
```

- `TbClick` vem do pacote de ícones **Tabler** (`react-icons/tb`). Repare que passamos o **componente** (`icon={TbClick}`), e não `<TbClick />`. Quem decide onde e como desenhá-lo é o `PageLayout`.

✅ **Checkpoint:** aparece um card branco com a faixa azul (logo da PUC + ícone de clique + "React Bits"), o título, a descrição, o texto "Aqui vai o conteúdo." e o rodapé.

---

## Peça 4 — Conhecendo o React Bits e copiando o primeiro efeito

### 4.1 O que é o React Bits

O [React Bits](https://reactbits.dev/) é uma coleção gratuita e open source, criada por **David Haz**, com mais de 200 componentes animados: textos, fundos, cursores, menus...

O jeito de usar é diferente de uma biblioteca comum:

- **Não é um pacote npm.** Você copia o código do componente para o seu projeto.
- Cada componente tem 4 variantes: JS ou TS, com CSS puro ou Tailwind. Este projeto usa **JS + CSS**.
- Como o código fica com você, dá para ler e alterar tudo.
- No site, cada componente tem uma área de testes para brincar com as props antes de copiar.

> ⚖️ **Licença:** MIT + Commons Clause. Você pode usar os componentes em qualquer site (inclusive comercial), mas **não** pode vender ou redistribuir os componentes em si. Copie o arquivo `src/components/reactbits/LICENSE-react-bits.md` do repositório junto com os componentes – é obrigatório manter o aviso de copyright.

### 4.2 Copiando o `Ribbons`

1. Abra <https://reactbits.dev/animations/ribbons>.
2. Escolha a variante **JS + CSS**.
3. Crie `src/components/reactbits/Ribbons/` e salve lá o `Ribbons.jsx` e o `Ribbons.css`.

(Ou copie direto a pasta do repositório deste projeto, que tem exatamente esses arquivos.)

### 4.3 Anatomia de um componente do React Bits

O arquivo tem quase 500 linhas, a maioria de **WebGL** (desenho pela placa de vídeo, com "shaders" escritos numa linguagem chamada GLSL). Você **não** precisa entender o WebGL. Mas vale entender o **esqueleto React**, que é o mesmo nos cinco efeitos:

```jsx
export default function Ribbons({
  colors = DEFAULT_COLORS,
  thickness = 30,
  length = 1.4,
  spread = 18,
  stiffness = 0.5,
  bounce = 0.5,
  // ... outras props com valor padrão
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl2", { /* ... */ });
    // ... prepara o desenho ...
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });

    return () => {
      // limpeza: para a animação e remove os ouvintes
      cancelAnimationFrame(state.raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      // ... libera os recursos do WebGL
    };
  }, []);

  return (
    <div ref={containerRef} className={`ribbons ${className}`.trim()} style={style}>
      <canvas ref={canvasRef} className="ribbons-canvas" />
    </div>
  );
}
```

> 📘 **Conceito: `useRef`.** Um `ref` é uma "caixinha" que guarda uma referência a um elemento real da página (aqui, o `<canvas>`). Diferente do estado, mudar um ref **não** redesenha a tela. É o jeito de o React entregar o `<canvas>` para o código de WebGL.

> 📘 **Conceito: `useEffect` e limpeza.** `useEffect(() => { ... }, [])` roda **depois** que o componente aparece na tela. Com `[]` vazio, roda só uma vez. A função que ele **retorna** é a **limpeza**: roda quando o componente sai da tela. Aqui ela para a animação e remove os ouvintes do mouse. Sem limpeza, cada troca de efeito deixaria um efeito "fantasma" rodando e consumindo a placa de vídeo.

> 🤔 **Por que o efeito escuta o mouse no `window` e não no `<canvas>`?** Porque vamos colocar o efeito atrás do card com `pointer-events: none` (o canvas não recebe cliques). Escutando no `window`, ele continua sabendo onde o mouse está. Guarde isso para a próxima peça.

### 4.4 Testando

No `App.jsx`, adicione o efeito antes do card, de forma provisória:

```jsx
import Ribbons from "./components/reactbits/Ribbons/Ribbons";

// dentro do return, envolvendo com <>...</>:
<>
  <div style={{ position: "fixed", inset: 0 }}>
    <Ribbons colors={["#00334f", "#005380", "#4fa8d8"]} />
  </div>
  <PageLayout ...>...</PageLayout>
</>
```

- `<>...</>` é um **Fragment**: agrupa elementos sem criar uma `div` extra.

✅ **Checkpoint:** mova o mouse pelas laterais: três fitas azuis perseguem o cursor. Mas repare: talvez elas apareçam **por cima** do card, ou o card pare de responder a cliques. Vamos consertar isso agora.

---

## Peça 5 — A camada do fundo: `BackgroundEffect`

### 5.1 O CSS da camada

Crie `src/components/BackgroundEffect/BackgroundEffect.css`:

```css
.background-effect {
  position: fixed;
  inset: 0;
  z-index: 0;

  pointer-events: none;
}
```

| Propriedade | O que faz |
|---|---|
| `position: fixed` | A camada fica parada mesmo quando a página rola |
| `inset: 0` | Ocupa a tela inteira (atalho para `top/right/bottom/left: 0`) |
| `z-index: 0` | Fica atrás do card (que tem `z-index: 1`) |
| `pointer-events: none` | Os cliques "atravessam" a camada e chegam à página |

### 5.2 O componente

Alguns efeitos ficam **atrás** do conteúdo; o `SplashCursor` (Peça 8) já se posiciona sozinho **por cima** de tudo. Por isso o componente olha a propriedade `layer`:

```jsx
import "./BackgroundEffect.css";

const BackgroundEffect = ({ effect }) => {
  const { Component, props, layer } = effect;

  if (layer === "frente") return <Component {...props} />;

  return (
    <div className="background-effect" aria-hidden="true">
      <Component {...props} />
    </div>
  );
};

export default BackgroundEffect;
```

- `const { Component, props, layer } = effect` desestrutura o objeto do efeito (que vamos criar na próxima peça).
- `<Component {...props} />` – o **spread** `{...props}` espalha todas as chaves do objeto como props. Se `props = { thickness: 26, fade: true }`, é o mesmo que `<Component thickness={26} fade={true} />`.
- `aria-hidden="true"`: o efeito é decorativo; leitores de tela devem ignorá-lo.
- Um `return` antecipado (o `if`) é uma forma limpa de renderização condicional.

✅ **Checkpoint:** ainda não dá para testar sozinho – ele precisa de um objeto `effect`. Siga para a Peça 6.

---

## Peça 6 — Os dados: `src/data/effects.js`

Esta é a peça central do projeto: **uma lista de objetos**, um por efeito. Tudo na tela (botões, texto, código, tabela) é gerado a partir dela.

### 6.1 Começando com um efeito

```js
import { TbWaveSine } from "react-icons/tb";
import Ribbons from "../components/reactbits/Ribbons/Ribbons";

const EFFECTS = [
  {
    id: "fitas",
    label: "Fitas",
    icon: TbWaveSine,
    name: "Ribbons",
    category: "Animations",
    Component: Ribbons,
    layer: "fundo",
    docs: "https://reactbits.dev/animations/ribbons",
    description:
      "Três fitas em tons de azul perseguem o cursor com efeito de mola: atrasam, passam do ponto e voltam. Cada cor da lista vira uma fita, desenhada de trás para frente.",
    tip: "Mova o mouse pelas laterais da página, fora do card. Faça curvas rápidas para ver as fitas balançarem.",
    props: {
      colors: ["#00334f", "#005380", "#4fa8d8"],
      thickness: 26,
      length: 1.6,
      spread: 16,
      stiffness: 0.45,
      bounce: 0.6,
      wave: 0.3,
      fade: true,
    },
    propsInfo: {
      colors: "Uma fita para cada cor, de trás para frente",
      thickness: "Largura da fita, em pixels",
      length: "Comprimento do rastro atrás do cursor",
      spread: "Espaço entre as fitas, em pixels",
      stiffness: "De 0 a 1: quão colada a fita fica no cursor",
      bounce: "De 0 a 1: quanto ela passa do ponto e volta",
      wave: "De 0 a 1: ondulação ao longo da fita",
      fade: "Faz a ponta da fita desaparecer aos poucos",
    },
  },
];

export default EFFECTS;
```

| Campo | Para que serve |
|---|---|
| `id` | Identificador; vai aparecer no endereço (`#fitas`) |
| `label` / `icon` | Texto e ícone do botão de escolha |
| `name` / `category` / `docs` | Nome do componente, categoria e link no reactbits.dev |
| `Component` | **O próprio componente React** (a função `Ribbons`) |
| `layer` | `"fundo"` (atrás) ou `"frente"` (por cima) |
| `description` / `tip` | Textos explicativos |
| `props` | As props passadas para o efeito |
| `propsInfo` | Explicação em português de cada prop |

> 🤔 **Um componente dentro de um objeto?** Sim! Em JavaScript, funções são valores como qualquer outro. Como um componente é uma função, dá para guardá-lo numa lista e desenhá-lo depois (`<Component />`). Isso deixa o código **orientado a dados**: para adicionar um efeito, você mexe só na lista.

> 🤔 **Por que `props` e `propsInfo` separados?** `props` é o que **roda**. `propsInfo` é só texto para a tabela. Separando, o objeto `props` pode ser espalhado direto no componente (`{...props}`) sem levar "lixo" junto.

### 6.2 Testando com o `BackgroundEffect`

No `App.jsx`, troque o teste provisório da Peça 4:

```jsx
import BackgroundEffect from "./components/BackgroundEffect/BackgroundEffect";
import EFFECTS from "./data/effects";

function App() {
  const effect = EFFECTS[0];
  return (
    <>
      <BackgroundEffect effect={effect} />
      <PageLayout ...>...</PageLayout>
    </>
  );
}
```

✅ **Checkpoint:** as fitas aparecem **atrás** do card e você consegue selecionar o texto do card normalmente. Mesmo com `pointer-events: none`, as fitas continuam seguindo o mouse.

---

## Peça 7 — Escolhendo o efeito: `EffectPicker`

### 7.1 O componente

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

> 📘 **Conceito: listas e `key`.** Para desenhar uma lista, usamos `array.map(...)` devolvendo um elemento por item. Cada um precisa de uma `key` única (aqui, o `id`), que é o "RG" do item para o React saber quem é quem entre um desenho e outro.

> 📘 **Conceito: componente controlado.** O `EffectPicker` **não** guarda qual efeito está escolhido. Ele recebe o valor atual (`value`) e avisa quando alguém clica (`onChange`). Quem guarda o estado é o pai (`App`). Isso se chama "levantar o estado": o `App` precisa saber o efeito escolhido para desenhar o fundo **e** os detalhes.

- `role="radiogroup"` + `role="radio"` + `aria-checked`: para leitores de tela, os botões se comportam como opções de "escolha uma".
- A classe `is-active` pinta o botão escolhido de azul.

O `EffectPicker.css` deixa os botões em formato de pílula:

```css
.effect-picker {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}

.effect-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.1rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  cursor: pointer;
}

.effect-pill.is-active {
  color: #ffffff;
  background: var(--brand);
  border-color: var(--brand);
}
```

(O arquivo final tem também hover, foco e transições.)

### 7.2 O estado no `App`

```jsx
import { useState } from "react";
// ... outros imports
import EffectPicker from "./components/EffectPicker/EffectPicker";

function App() {
  const [effectId, setEffectId] = useState(EFFECTS[0].id);
  const effect = EFFECTS.find(({ id }) => id === effectId);

  return (
    <>
      <BackgroundEffect key={effect.id} effect={effect} />
      <PageLayout icon={TbClick} brand="React Bits" title="..." description="...">
        <EffectPicker effects={EFFECTS} value={effectId} onChange={setEffectId} />
      </PageLayout>
    </>
  );
}
```

> 📘 **Conceito: estado (`useState`).** Estado é a **memória** do componente. `const [effectId, setEffectId] = useState(valorInicial)` devolve o valor atual e a função para trocá-lo. Ao chamar `setEffectId("pontos")`, o React desenha o `App` de novo com o valor novo.

- Guardamos só o **id** no estado, e "achamos" o objeto com `find`. O objeto é **derivado** do id – não precisa de estado próprio.
- Passamos `setEffectId` direto como `onChange`: ele já recebe o id, que é exatamente o que o `EffectPicker` manda.

> 🤔 **Por que `key={effect.id}` no `BackgroundEffect`?** Quando a `key` muda, o React **desmonta** o componente antigo (rodando a limpeza do `useEffect`, que libera o WebGL) e **monta** um novo do zero. Sem a `key`, o React tentaria reaproveitar o mesmo componente, e um efeito de WebGL que se configura uma única vez (`useEffect(..., [])`) poderia ficar com o estado do efeito anterior.

✅ **Checkpoint:** aparece um botão "Fitas" pintado de azul. Ainda só existe um efeito – vamos adicionar os outros.

---

## Peça 8 — Os outros quatro efeitos

### 8.1 Copiando os componentes

Repita o processo da Peça 4 para cada um (variante **JS + CSS**), salvando em `src/components/reactbits/`:

| Efeito | Componente | Página no React Bits | Arquivos |
|---|---|---|---|
| Fumaça | `SplashCursor` | [/animations/splash-cursor](https://reactbits.dev/animations/splash-cursor) | só `.jsx` |
| Grade de pontos | `DotGrid` | [/backgrounds/dot-grid](https://reactbits.dev/backgrounds/dot-grid) | `.jsx` + `.css` |
| Rastro de pixels | `PixelTrail` | [/animations/pixel-trail](https://reactbits.dev/animations/pixel-trail) | `.jsx` + `.css` |
| Enxame | `SwarmCursor` | [/animations/swarm-cursor](https://reactbits.dev/animations/swarm-cursor) | `.jsx` + `.css` |

> 💡 Se as versões do site tiverem mudado, use os arquivos deste repositório: eles são exatamente os usados no projeto.

### 8.2 Adicionando à lista

No topo do `effects.js`, importe os ícones e os componentes:

```js
import { TbCloud, TbGrain, TbGridDots, TbLayoutGrid, TbWaveSine } from "react-icons/tb";

import SplashCursor from "../components/reactbits/SplashCursor/SplashCursor";
import Ribbons from "../components/reactbits/Ribbons/Ribbons";
import DotGrid from "../components/reactbits/DotGrid/DotGrid";
import PixelTrail from "../components/reactbits/PixelTrail/PixelTrail";
import SwarmCursor from "../components/reactbits/SwarmCursor/SwarmCursor";
```

A ordem final da lista é: **fumaca, fitas, pontos, pixels, enxame**. O primeiro, a Fumaça, é o único com `layer: "frente"`:

```js
{
  id: "fumaca",
  label: "Fumaça",
  icon: TbCloud,
  name: "SplashCursor",
  category: "Animations",
  Component: SplashCursor,
  layer: "frente",
  docs: "https://reactbits.dev/animations/splash-cursor",
  description: "Uma simulação de fluido em WebGL: o mouse solta uma fumaça azul que se espalha e some aos poucos. ...",
  tip: "Mova o mouse por qualquer lugar da página, inclusive sobre este card. Clique para soltar um jato de fumaça.",
  props: {
    COLOR: "#005380",
    RAINBOW_MODE: false,
    DENSITY_DISSIPATION: 2.5,
    VELOCITY_DISSIPATION: 2.5,
    PRESSURE: 0.15,
    CURL: 0,
    SPLAT_RADIUS: 0.2,
    SPLAT_FORCE: 5000,
    SHADING: true,
  },
  propsInfo: {
    COLOR: "Cor da fumaça (só vale com RAINBOW_MODE desligado)",
    RAINBOW_MODE: "true troca de cor o tempo todo (arco-íris)",
    // ... uma explicação para cada prop
  },
},
```

> 🤔 **Por que a Fumaça é "frente"?** O `SplashCursor` já vem com `position: fixed`, `z-index: 50` e `pointer-events: none` no próprio canvas. Ele foi feito para ficar por cima de tudo sem atrapalhar os cliques. Colocá-lo dentro da nossa camada de fundo seria redundante.

Os outros três seguem a mesma estrutura. As props usadas no projeto são:

```js
// pontos (DotGrid, category "Backgrounds", icon TbGridDots)
props: { baseColor: "#cfdde8", activeColor: "#005380", dotSize: 5, gap: 22, proximity: 150,
         strength: 1, tension: 0.4, shockRadius: 280, shockStrength: 5 },

// pixels (PixelTrail, icon TbLayoutGrid)
props: { gridSize: 48, trailSize: 0.08, maxAge: 400, color: "#005380", trailColor: "#4fa8d8",
         gooeyFilter: { strength: 2 }, clickBurst: true },

// enxame (SwarmCursor, icon TbGrain)
props: { count: 900, size: 2.6, color: "#005380", accentColor: "#4fa8d8", spread: 100,
         swirl: 0.6, tail: 0.6, lightMode: true, targets: "" },
```

Escreva com suas palavras a `description`, a `tip` e o `propsInfo` de cada um (ou confira os textos no arquivo final). Isso é ótimo exercício: para explicar uma prop, você precisa testá-la!

✅ **Checkpoint:** agora há cinco botões. Clique em cada um e mova o mouse: o fundo troca de efeito na hora. **Mas atenção:** no **Enxame**, é bem possível que nada apareça no `npm run dev`... 👇

### 8.3 🐞 O bug do StrictMode no `SwarmCursor`

Lembra do `<StrictMode>` da Peça 1? Em desenvolvimento, ele **monta, desmonta e monta de novo** cada componente, para pegar bugs de limpeza.

O `SwarmCursor` original chamava, na limpeza do `useEffect`:

```js
gl.getExtension("WEBGL_lose_context")?.loseContext();
```

Isso **desliga** o WebGL daquele `<canvas>`. Na segunda montagem do StrictMode, o canvas era **o mesmo**, já "morto", e o enxame não aparecia. No build de produção não acontecia, porque lá o StrictMode não faz a montagem dupla.

A correção (a única alteração feita nos componentes do React Bits deste projeto) fica no final da limpeza do `SwarmCursor.jsx`:

```js
// [Ajuste PUC Minas] No modo dev, o <StrictMode> do React monta, desmonta e
// monta de novo o componente no MESMO <canvas>. ...
if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
```

`canvas.isConnected` é `true` enquanto o elemento ainda está na página. Assim, o WebGL só é liberado quando o canvas saiu **de verdade**.

> ⚠️ **Lição para a vida:** se um efeito com canvas/WebGL funciona no `npm run build` mas não no `npm run dev`, desconfie do StrictMode e olhe a função de limpeza do `useEffect`. **Não** resolva removendo o `<StrictMode>` – ele está te mostrando um problema real.

✅ **Checkpoint:** com a correção, o Enxame aparece também no `npm run dev`.

---

## Peça 9 — Explicando o efeito: `EffectDetails`

Agora vamos mostrar, abaixo dos botões, tudo sobre o efeito escolhido.

### 9.1 O cabeçalho e os textos

Crie `src/components/EffectDetails/EffectDetails.jsx`:

```jsx
import { TbClick, TbExternalLink } from "react-icons/tb";
import "./EffectDetails.css";

const EffectDetails = ({ effect }) => {
  const { icon: Icon, name, category, layer, docs, description, tip, props, propsInfo } = effect;

  return (
    <article className="effect-details">
      <header className="effect-details-header">
        <span className="effect-details-icon">
          <Icon aria-hidden="true" />
        </span>

        <div className="effect-details-title">
          <h2>{name}</h2>
          <p>
            React Bits / {category} /{" "}
            {layer === "frente" ? "por cima do conteúdo" : "atrás do conteúdo"}
          </p>
        </div>

        <a className="effect-details-docs" href={docs} target="_blank" rel="noreferrer">
          Ver no reactbits.dev
          <TbExternalLink aria-hidden="true" />
        </a>
      </header>

      <p className="effect-details-description">{description}</p>

      <p className="effect-details-tip">
        <TbClick aria-hidden="true" />
        {tip}
      </p>

      {/* "Como usar" (Peça 11) e a tabela de props vêm aqui */}
    </article>
  );
};

export default EffectDetails;
```

- `{" "}` força um espaço em branco no JSX (quebras de linha no código não viram espaço).
- `target="_blank"` abre o link numa aba nova; `rel="noreferrer"` é uma proteção de segurança e privacidade para links externos.

### 9.2 A tabela de props

Uma função pequena para mostrar qualquer valor como texto:

```jsx
// Mostra o valor da prop na tabela
const showValue = (value) =>
  typeof value === "object" ? JSON.stringify(value) : String(value);
```

Arrays e objetos (`["#00334f", ...]`, `{ strength: 2 }`) viram texto com `JSON.stringify`; números e booleanos com `String`.

E a tabela, gerada a partir do objeto `props`:

```jsx
<h3>Props usadas neste exemplo</h3>
<div className="effect-details-table">
  <table>
    <thead>
      <tr>
        <th>Prop</th>
        <th>Valor</th>
        <th>O que faz</th>
      </tr>
    </thead>
    <tbody>
      {Object.entries(props).map(([key, value]) => (
        <tr key={key}>
          <td><code>{key}</code></td>
          <td><code>{showValue(value)}</code></td>
          <td>{propsInfo[key]}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

- `Object.entries({ a: 1, b: 2 })` devolve `[["a", 1], ["b", 2]]` – perfeito para percorrer um objeto com `map`.
- `([key, value]) =>` desestrutura cada par.
- Para cada prop, buscamos a explicação em `propsInfo[key]`.

> ⚠️ **Erro comum:** escrever `{value}` direto num `<td>` quando o valor é um objeto ou array. O React não sabe desenhar objetos e lança o erro *"Objects are not valid as a React child"*. Por isso o `showValue`. (E `true`/`false` simplesmente não aparecem na tela se você não converter para texto.)

O `EffectDetails.css` estiliza o cabeçalho (ícone num quadrado azul, título, link), a descrição, a dica com fundo azul claro e a tabela (com `overflow-x: auto` no `.effect-details-table`, para rolar de lado no celular). Consulte o arquivo final.

### 9.3 Ligando no `App`

```jsx
import EffectDetails from "./components/EffectDetails/EffectDetails";

<EffectPicker effects={EFFECTS} value={effectId} onChange={setEffectId} />
<EffectDetails effect={effect} />
```

✅ **Checkpoint:** abaixo dos botões aparecem o nome do componente, a categoria, o link para o reactbits.dev, a descrição, a dica e a tabela de props. Trocar o efeito troca tudo junto.

---

## Peça 10 — Gerando o código de exemplo: `buildCode.js`

Queremos mostrar para o aluno o código pronto para copiar. Poderíamos escrever o código à mão em cada efeito... mas aí, se alguém mudar uma prop no `effects.js`, o código mostrado ficaria **desatualizado**. A solução: **gerar** o código a partir das mesmas props que estão rodando.

Crie `src/components/EffectDetails/buildCode.js`. Primeiro, a conversão de um valor JavaScript para o formato de prop JSX:

```js
const formatValue = (value) => {
  if (typeof value === "string") return `"${value}"`;
  if (Array.isArray(value)) return `{[${value.map(formatValue).join(", ")}]}`;
  if (value && typeof value === "object") {
    const fields = Object.entries(value).map(([k, v]) => `${k}: ${v}`);
    return `{{ ${fields.join(", ")} }}`;
  }
  return `{${value}}`;
};
```

| Valor em JS | Vira no JSX |
|---|---|
| `"#005380"` | `"#005380"` |
| `26` | `{26}` |
| `true` | `{true}` |
| `["#00334f", "#005380"]` | `{["#00334f", "#005380"]}` |
| `{ strength: 2 }` | `{{ strength: 2 }}` |

Repare que, para arrays, a função chama **ela mesma** (`value.map(formatValue)`) para formatar cada item – isso é **recursão**.

Agora a função principal:

```js
const buildCode = ({ name, props, layer }) => {
  const importLine = `import ${name} from "./components/reactbits/${name}/${name}";`;
  const indent = layer === "frente" ? "" : "  ";

  const propLines = Object.entries(props)
    .map(([key, value]) => `${indent}  ${key}=${formatValue(value)}`)
    .join("\n");

  const tag = `${indent}<${name}\n${propLines}\n${indent}/>`;
```

- **Template strings** (crases `` ` ``) permitem colocar variáveis com `${...}` e quebras de linha com `\n`.
- Os efeitos de "fundo" ficam dentro de uma `div`, então ganham dois espaços a mais de indentação.

E o final, com um texto diferente para cada camada:

```js
  if (layer === "frente") {
    return `${importLine}

// O ${name} já é position: fixed e não bloqueia cliques:
// basta colocá-lo em qualquer lugar do App.
${tag}`;
  }

  return `${importLine}

// CSS: .background-effect { position: fixed; inset: 0;
//                           z-index: 0; pointer-events: none; }
<div className="background-effect" aria-hidden="true">
${tag}
</div>`;
};

export default buildCode;
```

> 🤔 **Por que um arquivo `.js` separado, e não dentro do componente?** Porque é **lógica pura**: recebe dados, devolve texto, não desenha nada. Funções assim são mais fáceis de testar e de reaproveitar.

✅ **Checkpoint:** teste no `EffectDetails.jsx` com um `console.log(buildCode(effect))` e veja no console (F12) o código do efeito escolhido. Depois apague o teste.

---

## Peça 11 — Botão Copiar: `CodeBlock`

### 11.1 O componente

Crie `src/components/CodeBlock/CodeBlock.jsx`:

```jsx
import { useEffect, useState } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import "./CodeBlock.css";

const CodeBlock = ({ code, title }) => {
  const [copied, setCopied] = useState(false);

  // Volta o botão para "Copiar" depois de 2 segundos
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

Pontos importantes:

> 📘 **Conceito: `async`/`await`.** `navigator.clipboard.writeText` devolve uma **Promise** (uma promessa de que a cópia vai terminar). Com `await`, a função espera o resultado sem travar a página. Se o navegador negar a permissão, cai no `catch`.

- O `useEffect` depende de `[copied]`: roda toda vez que `copied` muda. Quando vira `true`, agenda a volta para `false` em 2 segundos.
- A **limpeza** `clearTimeout(timer)` cancela o timer se o componente sumir (ou se o usuário clicar de novo) antes dos 2 segundos.
- `<pre>` preserva os espaços e quebras de linha do código.

> ⚠️ **Erro comum:** a área de transferência só funciona em **HTTPS** ou em `localhost`. Se você abrir o build por um IP da rede local (`http://192.168...`), o botão pode falhar.

O `CodeBlock.css` cria a barra de título escura (`.code-block-bar`), o botão `.code-block-copy` e o `pre` com fundo escuro, fonte monoespaçada e `overflow-x: auto`.

### 11.2 Usando no `EffectDetails`

```jsx
import CodeBlock from "../CodeBlock/CodeBlock";
import buildCode from "./buildCode";

// entre a dica e a tabela:
<h3>Como usar</h3>
<CodeBlock title={`App.jsx (${name})`} code={buildCode(effect)} />
```

✅ **Checkpoint:** aparece um bloco de código com o título "App.jsx (Ribbons)". Clique em **Copiar**: o botão vira "Copiado" com um ✓ e, após 2 segundos, volta. Cole num editor e confira que o código é idêntico às props da tabela.

---

## Peça 12 — Toques finais no `App`

### 12.1 O efeito no endereço da página

Queremos que `http://localhost:5173/#pontos` já abra com a Grade de pontos – assim dá para compartilhar o link.

Uma função que lê o `#` do endereço, fora do componente:

```jsx
// Lê o efeito do endereço (ex.: http://localhost:5173/#fitas)
const effectFromHash = () => {
  const id = window.location.hash.slice(1);
  return EFFECTS.some((effect) => effect.id === id) ? id : EFFECTS[0].id;
};
```

- `window.location.hash` é `"#pontos"`; `.slice(1)` tira o `#`.
- Se o id não existir (ou não houver `#`), usa o primeiro efeito.

E o estado começa com ela:

```jsx
const [effectId, setEffectId] = useState(effectFromHash);
```

> 🤔 **Por que `useState(effectFromHash)` e não `useState(effectFromHash())`?** Passando a **função** (sem parênteses), o React a chama só na primeira vez (inicialização preguiçosa). Com parênteses, ela rodaria a cada desenho, à toa.

Dois efeitos mantêm o endereço e o estado sincronizados:

```jsx
// Mantém o #efeito no endereço, para poder compartilhar o link
useEffect(() => {
  window.history.replaceState(null, "", `#${effectId}`);
}, [effectId]);

// Se o usuário trocar o # na barra de endereço, troca o efeito
useEffect(() => {
  const onHash = () => setEffectId(effectFromHash());
  window.addEventListener("hashchange", onHash);
  return () => window.removeEventListener("hashchange", onHash);
}, []);
```

- `history.replaceState` troca o endereço **sem recarregar** a página e sem criar uma entrada nova no histórico (o botão "Voltar" não fica cheio de `#fitas`, `#pontos`...).
- O evento `hashchange` dispara quando o usuário edita o `#` na barra de endereço.

### 12.2 "Ver só o fundo" e a tecla Esc

Um estado para esconder o card:

```jsx
const [cardHidden, setCardHidden] = useState(false);

// Esc mostra o card de novo
useEffect(() => {
  const onKey = (event) => event.key === "Escape" && setCardHidden(false);
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}, []);
```

### 12.3 O `App.jsx` completo

Junte tudo. O `return` final fica assim:

```jsx
return (
  <>
    {/* key: troca de efeito = desmonta o antigo e monta o novo do zero */}
    <BackgroundEffect key={effect.id} effect={effect} />

    <div className={`stage${cardHidden ? " is-hidden" : ""}`} inert={cardHidden}>
      <PageLayout
        icon={TbClick}
        brand="React Bits"
        title="Efeitos que seguem o mouse"
        description="Cinco componentes do React Bits aplicados no fundo do site. Escolha um efeito, mova o mouse pelas laterais da página e copie o código para o seu projeto."
      >
        <EffectPicker effects={EFFECTS} value={effectId} onChange={setEffectId} />
        <EffectDetails effect={effect} />
      </PageLayout>
    </div>

    <button
      type="button"
      className="stage-toggle"
      onClick={() => setCardHidden((hidden) => !hidden)}
    >
      {cardHidden ? <TbLayoutNavbar aria-hidden="true" /> : <TbEye aria-hidden="true" />}
      {cardHidden ? "Mostrar o card" : "Ver só o fundo"}
    </button>
  </>
);
```

E os imports do topo:

```jsx
import { useEffect, useState } from "react";
import { TbClick, TbEye, TbLayoutNavbar } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";
import BackgroundEffect from "./components/BackgroundEffect/BackgroundEffect";
import EffectPicker from "./components/EffectPicker/EffectPicker";
import EffectDetails from "./components/EffectDetails/EffectDetails";
import EFFECTS from "./data/effects";
```

- `setCardHidden((hidden) => !hidden)` é a **atualização funcional**: recebe o valor atual e devolve o novo. Use essa forma sempre que o novo valor depende do anterior.
- `inert={cardHidden}`: com o card escondido, ele fica "adormecido" – sem cliques e sem Tab. Quem navega pelo teclado não fica preso em botões invisíveis.

### 12.4 O CSS do palco e do botão

Acrescente ao `index.css`:

```css
.stage {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  width: 100%;
  transition: opacity 0.35s ease, transform 0.35s ease;
}

/* Esconde o card para o efeito ocupar a tela toda */
.stage.is-hidden {
  opacity: 0;
  transform: translateY(16px) scale(0.98);
  pointer-events: none;
}

.stage-toggle {
  position: fixed;
  right: 1.5rem;
  bottom: 1.5rem;
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.2rem;
  color: #ffffff;
  font-weight: 600;
  background: var(--brand);
  border: 0;
  border-radius: 999px;
  cursor: pointer;
}
```

> 🤔 **Por que `z-index: 60` no botão?** O `SplashCursor` usa `z-index: 50`. O botão precisa ficar acima até da fumaça.

No arquivo final há ainda: hover e foco do botão, regras para telas de até 700px e 400px (o botão vai para o centro, embaixo) e `prefers-reduced-motion` desligando as transições.

✅ **Checkpoint:**
- Escolha "Grade de pontos": o endereço vira `/#pontos`. Recarregue (F5): continua na Grade de pontos.
- Digite `#enxame` na barra de endereço e tecle Enter: o efeito troca.
- Clique em **Ver só o fundo**: o card desliza e some. Clique em **Mostrar o card** ou aperte **Esc**: ele volta.

---

## Peça 13 — Deploy na Vercel

Este projeto não tem variáveis de ambiente nem rotas, então o deploy é direto:

1. Teste o build:

   ```bash
   npm run build     # gera a pasta dist/
   npm run preview   # abre o build em http://localhost:4173
   ```

2. Suba o projeto para um repositório no GitHub.
3. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. O preset **Vite** é detectado sozinho.
4. Clique em **Deploy**.

✅ **Checkpoint:** a URL da Vercel abre a página com os cinco efeitos. No celular, os efeitos reagem ao **arrastar o dedo** (não existe "passar o mouse" no toque).

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre o card com a faixa azul, o título e cinco botões de efeito.
- [ ] Cada efeito aparece **atrás** do card (a Fumaça aparece por cima, sem bloquear cliques).
- [ ] É possível selecionar texto e clicar nos botões do card com qualquer efeito ativo.
- [ ] O Enxame funciona no `npm run dev` (correção do StrictMode aplicada).
- [ ] A descrição, a dica, o código e a tabela mudam junto com o efeito.
- [ ] O código gerado tem exatamente as mesmas props da tabela.
- [ ] O botão **Copiar** copia o código e volta ao normal após 2 segundos.
- [ ] O endereço muda para `#fumaca`, `#fitas`, `#pontos`, `#pixels`, `#enxame`, e o F5 mantém o efeito.
- [ ] **Ver só o fundo** esconde o card; **Esc** e **Mostrar o card** trazem de volta.
- [ ] No console (F12) não há avisos de `key` nem erros.
- [ ] `npm run lint` e `npm run build` terminam sem erros.

## 🚀 Desafios para ir além

1. **Sexto efeito:** copie outro componente de cursor do React Bits (por exemplo `GhostCursor`, `BlobCursor` ou `MagnetLines`) e adicione um item no `effects.js`. Se o seu código estiver bem orientado a dados, você não precisa mexer em mais nenhum arquivo!
2. **Editor de props:** para props numéricas, mostre um `<input type="range">` na tabela que altera o valor ao vivo (dica: guarde as props editadas num estado do `App`). O código gerado deve acompanhar.
3. **Tema escuro:** adicione um botão que troca o fundo para `#00334f`. A fumaça fica muito mais forte em fundo escuro – compare.
4. **Só no computador:** use `window.matchMedia("(hover: hover)").matches` para mostrar um aviso em celulares, explicando que o efeito reage ao toque.
5. **Respeitar "reduzir movimento":** se `prefers-reduced-motion` estiver ligado no sistema, comece com o card visível e um aviso, sem efeito ativo, até a pessoa escolher um.

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve JSX; uma peça reutilizável da tela |
| **Props** | Informações que o componente pai passa para o filho |
| **`children`** | Prop especial com o conteúdo colocado entre as tags do componente |
| **Spread (`{...props}`)** | Espalha todas as chaves de um objeto como props |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **`useEffect`** | Roda código depois do desenho (eventos, timers, DOM) |
| **Limpeza do efeito** | Função retornada pelo `useEffect`; desfaz o que ele fez |
| **`useRef`** | Caixinha que guarda um elemento do DOM sem redesenhar |
| **`key`** | Identidade de um item; mudar a `key` recria o componente |
| **StrictMode** | Modo de desenvolvimento que monta duas vezes para revelar bugs |
| **WebGL** | Desenho acelerado pela placa de vídeo dentro de um `<canvas>` |
| **`pointer-events: none`** | Faz os cliques atravessarem o elemento |
| **`inert`** | Desliga cliques e foco de um trecho da página |

Documentação oficial:

- React: <https://react.dev/learn>
- `useEffect` e limpeza: <https://react.dev/reference/react/useEffect>
- StrictMode: <https://react.dev/reference/react/StrictMode>
- Vite: <https://vite.dev/guide/>
- React Bits: <https://reactbits.dev/> e código-fonte <https://github.com/DavidHDev/react-bits>
- react-icons: <https://react-icons.github.io/react-icons/>
- Clipboard API (MDN): <https://developer.mozilla.org/pt-BR/docs/Web/API/Clipboard/writeText>
- Vercel + Vite: <https://vercel.com/docs/frameworks/vite>

Divirta-se pintando o fundo com o mouse! 🖱️
