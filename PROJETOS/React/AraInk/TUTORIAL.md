# 🧱 Tutorial: construindo o AraInk passo a passo

> Você vai construir, do zero, o **AraInk**: um estúdio de tatuagem com IA feito em **React + Vite**. A pessoa descreve uma ideia, escolhe estilo, traço, acabamento e formato, e o app pede à IA (**GPT Image**, da OpenAI, ou **Gemini**, do Google) desenhos inéditos. Dá para gerar variações, ajustar um desenho ("linhas mais finas"), baixar e guardar os melhores numa coleção no navegador.

Pense neste tutorial como uma caixa de **peças de LEGO**. Cada "Peça" é um pedaço pequeno do projeto: você encaixa, confere (✅ Checkpoint) e só então segue. No final, o que você terá montado é **exatamente** o projeto desta pasta.

> 💡 Digite o código em vez de copiar. Quando travar, compare com o arquivo final no repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto React com Vite e organizar o código em **config → services → hooks → componentes**.
- **Componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`), `useRef`, `useCallback`, `useId`.
- **"Levantar o estado"**: um único objeto `settings` no `App`, alterado por vários componentes.
- Deixar a interface **guiada por dados** (as opções vêm de arrays de configuração).
- **Render props** (`renderVisual`, `renderHint`) para componentes reutilizáveis.
- Consumir **APIs de IA** com `fetch`: JSON, `FormData` (multipart), imagens em **base64 / data URL**.
- Cancelar requisições com **`AbortController`** e criar **tempo limite** (timeout).
- Rodar várias requisições com **limite de concorrência** (uma "fila de trabalhadores").
- Criar **erros próprios** (`class ImageError extends Error`) com mensagens amigáveis.
- **Variáveis de ambiente** do Vite e os **riscos** de colocar uma chave no navegador.
- Guardar imagens grandes no **IndexedDB** (o `localStorage` não aguenta).
- Escrever um **script Node** que reaproveita o código do app.
- Tema claro/escuro sem "piscar" e deploy na Vercel.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como obter |
|---|---|---|
| **Node.js 20.19+** (ou 22.12+) | O Vite 8 exige | [nodejs.org](https://nodejs.org/) (LTS). Confira com `node -v` |
| Editor e navegador | Para programar e testar | VS Code + Chrome/Edge/Firefox (DevTools com `F12`) |
| **Uma** chave de API de imagem | A IA que desenha | Veja abaixo. **As duas são pagas** |

### Escolha um provedor (você precisa de só um)

**Opção A — OpenAI (GPT Image), o padrão do projeto**

1. Entre em [platform.openai.com](https://platform.openai.com) (é separado do ChatGPT: assinar o ChatGPT Plus **não** dá crédito na API).
2. Em **Settings → Billing**, adicione crédito (pré-pago). Deixe a recarga automática **desligada** enquanto testa.
3. Em **Settings → Organization → General**, faça a **verificação da organização** (o `gpt-image-1` exige; pede documento e selfie).
4. Em **Settings → Projects**, crie um projeto `AraInk` com um **limite de gastos** baixo (ex.: US$ 5).
5. Em **API keys**, crie uma chave **Restricted** só com permissão de **Images**. Ela começa com `sk-proj-` e aparece **uma vez só**.

**Opção B — Google Gemini**

1. Entre em [aistudio.google.com/apikey](https://aistudio.google.com/apikey) e clique em **Create API key** (começa com `AIza`).
2. Clique em **Set up billing** ao lado do projeto: na API, o plano gratuito tem limite **zero** para gerar imagens.
3. (Recomendado) Crie um alerta de orçamento no Google Cloud e restrinja a chave a `http://localhost:5173/*` e à *Generative Language API*.

> 💰 Cada imagem gerada ou ajustada custa alguns centavos de dólar (confira os preços atuais nos sites oficiais). Para testar gastando pouco: **1 variação** e qualidade `low`.

> ⚠️ Nunca mostre sua chave em prints, commits ou no chat da turma. Neste tutorial ela aparece sempre como `SUA_CHAVE_AQUI`.

---

## 🗺️ Mapa das peças

```
Peça 1  ─ Projeto Vite do zero (limpeza, react-icons, oxlint, index.html com tema)
Peça 2  ─ A moldura: CSS base, PageLayout, logo e botão de tema
Peça 3  ─ O cardápio: todas as opções do estúdio num arquivo de dados
Peça 4  ─ O prompt: funções puras que montam o texto para a IA
Peça 5  ─ O formulário: OptionGroup, StyleSelector e TattooForm
Peça 6  ─ Chaves e provedores: .env.local e configs
Peça 7  ─ Erros amigáveis: a classe ImageError
Peça 8  ─ Os services: OpenAI, Gemini e a "fachada" imageService
Peça 9  ─ O cérebro: hook useTattooGenerator (fila, cancelamento, ajustes)
Peça 10 ─ A bancada: ResultStage, ResultCard e NeedleLoader
Peça 11 ─ A coleção: IndexedDB, useCollection e Collection
Peça 12 ─ Exemplos: galeria + script Node que gera as imagens
Peça 13 ─ Lint, build, segurança e deploy
```

Árvore final (sem `node_modules` e `dist`):

```
AraInk/
├── .env.example              ← modelo das variáveis (sem chaves)
├── index.html                ← página única + script do tema
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.svg
│   └── exemplos/             ← 6 PNGs gerados pelo script
├── scripts/
│   └── gerar-exemplos.mjs    ← npm run exemplos (Node)
└── src/
    ├── main.jsx  App.jsx  index.css
    ├── assets/images/pucminas-logo.png
    ├── config/
    │   ├── appConfig.js       ← limites, chaves do storage, nome do banco
    │   ├── tattooOptions.js   ← estilos, traços, formatos, exemplos...
    │   ├── openaiConfig.js  geminiConfig.js  providerConfig.js
    ├── services/
    │   ├── promptBuilder.js   ← monta o prompt
    │   ├── imageErrors.js     ← ImageError + mensagens
    │   ├── openaiService.js  geminiService.js
    │   └── imageService.js    ← escolhe o provedor
    ├── hooks/
    │   ├── useTattooGenerator.js  useCollection.js  useTheme.js
    ├── utils/
    │   ├── download.js  imageDb.js  storage.js
    └── components/
        ├── AraInkLogo/  ThemeToggle/  PageLayout/
        ├── OptionGroup/  StyleSelector/ (StyleSelector + StyleArt)
        ├── TattooForm/  NeedleLoader/
        ├── ResultStage/ (ResultStage + ResultCard)
        ├── ExampleGallery/  Collection/
```

> 🤔 **Por que separar assim?** O `promptBuilder` não sabe nada de React; o `openaiService` não sabe nada de botões; os componentes não sabem qual IA está por trás. Se amanhã você trocar a OpenAI por outra IA, mexe em **um** arquivo.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar com o Vite

```bash
npm create vite@latest AraInk -- --template react
cd AraInk
npm install
npm run dev
```

O **Vite** cria o projeto e roda um servidor que recarrega a página sempre que você salva. Abra `http://localhost:5173`.

✅ **Checkpoint:** a página de boas-vindas do Vite + React aparece.

### 1.2 Limpar o template

Apague `src/App.css`, `src/assets/react.svg`, `public/vite.svg` e `eslint.config.js`. Esvazie o `src/index.css`. Remova o ESLint do template e instale o que vamos usar:

```bash
npm uninstall eslint @eslint/js eslint-plugin-react-hooks eslint-plugin-react-refresh globals
npm install react-icons
npm install -D oxlint
```

| Pacote | Para que serve |
|---|---|
| `react` / `react-dom` (19) | A biblioteca React |
| `react-icons` | Milhares de ícones como componentes. Usaremos o conjunto **Lucide** (`react-icons/lu`) |
| `vite` + `@vitejs/plugin-react` | Servidor de desenvolvimento e build |
| `oxlint` | **Linter**: aponta erros comuns (ex.: hook dentro de `if`) |

Repare: **não há** biblioteca de rotas nem SDK de IA. O AraInk é uma página só e conversa com as APIs usando só `fetch`.

No `package.json`, deixe os scripts assim:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "exemplos": "node scripts/gerar-exemplos.mjs"
}
```

O script `exemplos` será criado na Peça 12. O `vite.config.js` do template já serve como está:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Projeto 100% front-end: não há pasta api/ nem servidor.
export default defineConfig({
  plugins: [react()],
});
```

### 1.3 O `index.html` com o tema aplicado antes do React

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>AraInk - Gerador de tatuagens com IA</title>

    <script>
      (function () {
        var tema = null;
        try {
          tema = localStorage.getItem("araink:theme");
        } catch (e) {}
        if (tema !== "light" && tema !== "dark") {
          tema = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        document.documentElement.dataset.theme = tema;
      })();
    </script>

    <!-- Montserrat (texto) e Pirata One (letreiro gótico) -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Pirata+One&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

> 🤔 **Por que o script do tema fica no `<head>`?** O React só roda depois que o JavaScript carrega. Se o tema fosse aplicado lá, a página apareceria clara por um instante e "piscaria" para o escuro. Aqui, ele é aplicado antes do primeiro desenho. Sem escolha salva, segue o tema do sistema operacional (`prefers-color-scheme`).

Copie o `favicon.svg` do repositório para `public/` e a imagem `pucminas-logo.png` para `src/assets/images/`.

✅ **Checkpoint:** `npm run lint` roda sem erro.

---

## Peça 2 — A moldura: CSS, layout, logo e tema

### 2.1 `src/config/appConfig.js`

Constantes gerais num lugar só:

```js
const APP_CONFIG = {
  MAX_IDEA: 400,          // tamanho máximo da ideia
  MAX_REFINE: 200,        // tamanho máximo do pedido de ajuste
  MIN_VARIATIONS: 1,
  MAX_VARIATIONS: 4,      // cada variação é uma chamada (paga) à API

  STORAGE_KEYS: {
    THEME: "araink:theme", // a mesma chave do index.html
  },

  DB: {                   // banco IndexedDB da coleção (Peça 11)
    NAME: "araink",
    VERSION: 1,
    STORE: "colecao",
  },
};

export default APP_CONFIG;
```

### 2.2 `src/utils/storage.js`

Em aba anônima ou com armazenamento bloqueado, `localStorage` pode **lançar erro** e derrubar o app. Por isso, `try/catch`:

```js
import APP_CONFIG from "../config/appConfig";

const { THEME } = APP_CONFIG.STORAGE_KEYS;

function ler(chave) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave, valor) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    // sem localStorage: fica só na memória desta aba
  }
}

/** "light", "dark" ou null (nunca escolheu: segue o sistema). */
export function getSavedTheme() {
  const tema = ler(THEME);
  return tema === "light" || tema === "dark" ? tema : null;
}

export function saveTheme(tema) {
  gravar(THEME, tema);
}
```

### 2.3 `src/index.css`

O CSS global (~600 linhas) é visual, então **copie-o do repositório**. O que você precisa entender é a técnica: **variáveis CSS** e um bloco que as redefine no tema escuro.

```css
:root {
  --font-body: "Montserrat", "Segoe UI", system-ui, sans-serif;
  --font-display: "Pirata One", "UnifrakturMaguntia", Georgia, serif;
  --brand: #5b37a6;          /* roxo da tinta de stencil */
  --background: #efedf3;
  --foreground: #1d1826;
  --surface: #ffffff;
  --paper: #ffffff;          /* o "papel" onde a tatuagem aparece */
  --ink: #1b1622;
  /* ... */
}

:root[data-theme="dark"] {
  --background: /* tons escuros */;
  --foreground: /* texto claro */;
  /* ... */
}
```

O resto do CSS só usa `var(--background)`, `var(--brand)` etc. Mudou o `data-theme` no `<html>`, mudou tudo. Ele também define classes usadas em vários componentes: `.btn` (`.btn-primary`, `.btn-sm`, `.btn-lg`), `.btn-icon`, `.chip`, `.section-title`, `.section-head`, `.field-title`, `.field-hint`, `.form-message` (`.warning`, `.error`), `.sr-only` e as áreas `.studio`, `.studio-form`, `.studio-stage`.

> 🤔 **`.sr-only`** esconde algo da tela, mas não do **leitor de tela** (usado por pessoas cegas). Vamos usá-la para esconder os `<input type="radio">` de verdade atrás de cartões bonitos.

### 2.4 `useTheme` e `ThemeToggle`

Um **hook** é uma função que começa com `use` e usa outros hooks do React. Serve para **reaproveitar lógica**.

```js
// src/hooks/useTheme.js
import { useCallback, useEffect, useState } from "react";
import { getSavedTheme, saveTheme } from "../utils/storage";

export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  );
```

- **`useState`** é a "memória" do componente. Mudou o estado, o React redesenha.
- O valor inicial é **lido do `<html>`**, onde o `index.html` já aplicou o tema certo.

```js
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
```

**`useEffect`** roda código *depois* do desenho. A lista `[theme]` diz: "rode de novo sempre que `theme` mudar". Aqui sincronizamos o estado do React com o DOM.

```js
  useEffect(() => {
    const sistemaEscuro = window.matchMedia("(prefers-color-scheme: dark)");
    const aoMudar = (evento) => {
      if (!getSavedTheme()) setTheme(evento.matches ? "dark" : "light");
    };
    sistemaEscuro.addEventListener("change", aoMudar);
    return () => sistemaEscuro.removeEventListener("change", aoMudar);
  }, []);
```

Se a pessoa nunca escolheu um tema, o app acompanha o sistema em tempo real. A função **retornada** pelo efeito é a **limpeza**: remove o ouvinte quando o componente sai da tela (senão ficariam ouvintes "pendurados").

```js
  const toggleTheme = useCallback(() => {
    const proximo = theme === "dark" ? "light" : "dark";
    saveTheme(proximo);
    setTheme(proximo);
  }, [theme]);

  return { theme, toggleTheme };
}
```

`useCallback` memoriza a função, recriando-a só quando `theme` muda.

O botão:

```jsx
// src/components/ThemeToggle/ThemeToggle.jsx
import { LuMoon, LuSun } from "react-icons/lu";
import useTheme from "../../hooks/useTheme";
import "./ThemeToggle.css";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const escuro = theme === "dark";
  const rotulo = escuro ? "Usar tema claro" : "Usar tema escuro";

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={rotulo} title={rotulo}>
      {escuro ? <LuSun aria-hidden="true" /> : <LuMoon aria-hidden="true" />}
    </button>
  );
}

export default ThemeToggle;
```

Um botão só com ícone precisa de `aria-label`, senão o leitor de tela não sabe o que dizer. O ícone em si recebe `aria-hidden`.

### 2.5 `AraInkLogo` — um SVG com máscara

A logo é uma gota de tinta com um "A" vazado, desenhada em SVG:

```jsx
import { useId } from "react";

function AraInkLogo({ className = "", title = "Logo AraInk" }) {
  const maskId = `araink-a-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={title}>
      <defs>
        <mask id={maskId}>
          <rect width="64" height="64" fill="#fff" />
          <path d="M32 25 L24.5 48 M32 25 L39.5 48 M27.4 40 H36.6"
                fill="none" stroke="#000" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <path d="M32 3 C32 3 11 27 11 40 a21 21 0 0 0 42 0 C53 27 32 3 32 3 Z"
            fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

export default AraInkLogo;
```

- Na **máscara**, branco = mostra e preto = esconde. O "A" preto "fura" a gota.
- `useId()` gera um id **único**. Se a logo aparecer duas vezes na página, cada uma tem sua máscara (ids repetidos quebram SVGs).
- `fill="currentColor"`: a gota pega a cor do texto em volta.

### 2.6 `PageLayout` — a moldura da página

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import AraInkLogo from "../AraInkLogo/AraInkLogo";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import "./PageLayout.css";

const PageLayout = ({ label, description, children }) => (
  <div className="page-container">
    <header className="page-hero">
      <img src={pucLogo} alt="Logo PUC Minas" className="page-hero-puc" />
      <span className="page-hero-divider" aria-hidden="true" />
      <div className="page-hero-brand">
        <AraInkLogo className="page-hero-icon" />
        <span>AraInk</span>
      </div>
      <ThemeToggle />
    </header>

    <section className="page-intro">
      {label && <span className="page-label">{label}</span>}
      <h1 className="page-title">AraInk</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" aria-hidden="true" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">AraInk · João Paulo Aramuni · React + Vite + IA</footer>
  </div>
);

export default PageLayout;
```

Conceitos novos:

- **Props**: `label` e `description` chegam como "atributos" do componente.
- **`children`**: tudo o que você escrever **entre** `<PageLayout>` e `</PageLayout>`. É o "miolo" da moldura.
- `{label && <span>...}`: só desenha o `<span>` se `label` existir.
- `import pucLogo from "...png"`: o Vite transforma a imagem numa URL e a inclui no build.

Copie `PageLayout.css` e `ThemeToggle.css` do repositório.

### 2.7 Juntando no `App.jsx`

```jsx
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      label="Estúdio de tatuagem com IA"
      description="Descreva uma ideia, escolha o estilo e o traço, e o AraInk desenha tatuagens inéditas com o GPT Image ou o Gemini. Ajuste, compare variações e guarde as melhores."
    >
      <p>Em breve: o estúdio.</p>
    </PageLayout>
  );
}

export default App;
```

E o `src/main.jsx`:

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

✅ **Checkpoint:** aparece a faixa roxa com a logo da PUC e do AraInk, o título gótico e o rodapé. O botão sol/lua troca o tema, e a escolha continua ao recarregar.

---

## Peça 3 — O cardápio: as opções do estúdio

Todas as escolhas do estúdio ficam em **um arquivo de dados**: `src/config/tattooOptions.js`. A interface vai ser **desenhada a partir desses arrays**. Quer um estilo novo? Adicione um objeto aqui e ele aparece na tela, sem mexer em componente.

### 3.1 Estilos

```js
export const STYLES = [
  {
    id: "fineline",
    nome: "Fineline",
    categoria: "traco",
    descricao: "Traços finos e delicados, feitos com uma agulha só.",
    bomPara: "pulso, costela, flores e frases curtas",
    sugestao: { linha: "fina", acabamento: "linhas" },
    prompt: "fineline tattoo, single-needle delicate thin lines, minimal shading, elegant and airy composition",
  },
  // oldschool, neotrad, blackwork, dotwork, geometrico, aquarela,
  // japones, realismo, minimalista, sketch, ornamental (12 no total)
];
```

Cada estilo tem:

- `nome`, `descricao`, `bomPara`: textos **para a pessoa** (em português).
- `categoria`: `"traco"`, `"sombra"` ou `"cor"`, usada nos filtros.
- `sugestao`: ao escolher o estilo, o traço e o acabamento mudam para combinar.
- `prompt`: o trecho **para a IA** (em inglês).

> 🤔 **Por que o prompt em inglês?** Os modelos de imagem seguem melhor termos técnicos de tatuagem em inglês ("single-needle", "whip shading"). A ideia da pessoa vai em português mesmo, e os modelos entendem.

Os filtros:

```js
export const STYLE_FILTERS = [
  { id: "todos", nome: "Todos" },
  { id: "traco", nome: "Só traço" },
  { id: "sombra", nome: "Preto e sombra" },
  { id: "cor", nome: "Com cor" },
];
```

### 3.2 Traço, acabamento, detalhe e formato

Mesmo molde: `id`, `nome` e `prompt`, mais algum dado para desenhar a opção.

```js
export const LINE_WEIGHTS = [
  { id: "fina", nome: "Fina", espessura: 1.5, prompt: "thin delicate lines (3RL needle)" },
  { id: "media", nome: "Média", espessura: 3.5, prompt: "medium line weight (5RL to 7RL needle)" },
  { id: "grossa", nome: "Grossa", espessura: 6.5, prompt: "bold thick outlines (9RL to 14RL needle)" },
];

export const FINISHES = [
  { id: "linhas", nome: "Só linhas", dica: "Pronto para virar stencil", prompt: "linework only, no shading and no color, ..." },
  { id: "preto", nome: "Preto e cinza", dica: "Sombreado sem cor", prompt: "black and grey ink only with shading, no color" },
  { id: "colorido", nome: "Colorido", dica: "Paleta do estilo", prompt: "full color, saturated tattoo ink colors ..." },
];

export const DETAIL_LEVELS = [
  { id: "simples", nome: "Simples", prompt: "simple design with few elements, readable at small size" },
  { id: "equilibrado", nome: "Equilibrado", prompt: "balanced level of detail" },
  { id: "detalhado", nome: "Detalhado", prompt: "highly detailed and intricate design for a large piece" },
];
```

O formato é o mais interessante, porque **cada provedor fala uma "língua" de tamanho diferente**:

```js
// size: tamanhos aceitos pelo GPT Image (1024x1024, 1024x1536 ou 1536x1024)
// aspectRatio: proporções aceitas pelo imageConfig do Gemini
export const FORMATS = [
  { id: "quadrado", nome: "Quadrado", locais: "Ombro, mão, nuca", size: "1024x1024", aspectRatio: "1:1", w: 1, h: 1, prompt: "compact square composition" },
  { id: "vertical", nome: "Vertical", locais: "Antebraço, panturrilha", size: "1024x1536", aspectRatio: "2:3", w: 2, h: 3, prompt: "tall vertical composition ..." },
  { id: "retrato", nome: "Retrato", locais: "Costas, coxa", size: "1024x1536", aspectRatio: "2:3", w: 2, h: 3, prompt: "large vertical composition ..." },
  { id: "horizontal", nome: "Horizontal", locais: "Clavícula, peito", size: "1536x1024", aspectRatio: "3:2", w: 3, h: 2, prompt: "wide horizontal composition ..." },
];
```

`w` e `h` servem para a tela desenhar a moldura na proporção certa.

### 3.3 Ideias prontas, exemplos, padrão e um ajudante

```js
export const IDEA_SUGGESTIONS = [
  "Lobo uivando para a lua cheia",
  "Beija-flor com flores de ipê",
  // ... 6 no total
];

export const EXAMPLES = [
  {
    id: "oldschool-coracao",
    src: "/exemplos/oldschool-coracao.png",
    ideia: "Coração atravessado por uma adaga, com faixa escrita CORAGEM",
    estilo: "oldschool", linha: "grossa", acabamento: "colorido", detalhe: "equilibrado", formato: "vertical",
  },
  // blackwork-mariposa, fineline-lua, dotwork-mandala, geometrico-montanhas, aquarela-pena
];

export const DEFAULT_SETTINGS = {
  ideia: "",
  estilo: "fineline",
  linha: "fina",
  acabamento: "linhas",
  detalhe: "equilibrado",
  formato: "quadrado",
  variacoes: 2,
};

/** Procura uma opção pelo id (ou devolve a primeira). */
export const findById = (lista, id) => lista.find((item) => item.id === id) ?? lista[0];
```

`DEFAULT_SETTINGS` é o **formato do estado** do estúdio: só **ids** (texto), nunca os objetos inteiros. Quando precisarmos do objeto, usamos `findById(STYLES, settings.estilo)`.

> 🤔 **Por que guardar só ids?** Ids são pequenos, fáceis de comparar, de salvar no IndexedDB e de passar de um lado para o outro. Os detalhes ficam num lugar só (este arquivo).

Copie os textos completos de cada estilo e exemplo do arquivo final.

✅ **Checkpoint:** `npm run lint` sem erros.

---

## Peça 4 — O prompt: funções puras

`src/services/promptBuilder.js` transforma as escolhas em **texto para a IA**. São **funções puras**: recebem dados e devolvem texto, sem efeitos colaterais, sem React, sem `fetch`. São as mais fáceis de testar.

```js
import { DETAIL_LEVELS, FINISHES, FORMATS, LINE_WEIGHTS, STYLES, findById } from "../config/tattooOptions.js";

export function buildTattooPrompt(settings) {
  const estilo = findById(STYLES, settings.estilo);
  const linha = findById(LINE_WEIGHTS, settings.linha);
  const acabamento = findById(FINISHES, settings.acabamento);
  const detalhe = findById(DETAIL_LEVELS, settings.detalhe);
  const formato = findById(FORMATS, settings.formato);

  return [
    `Create an original, never-before-seen tattoo design (tattoo flash artwork) of: ${settings.ideia.trim()}.`,
    `Style: ${estilo.prompt}.`,
    `Linework: ${linha.prompt}.`,
    `Finish: ${acabamento.prompt}.`,
    `Detail: ${detalhe.prompt}.`,
    `Composition: ${formato.prompt}.`,
    "Rules: one finished tattoo design, centered, on a plain pure white background, with clean edges that a tattoo artist can turn into a stencil.",
    "Do not show skin, a body, a mockup or a photo. No watermark, signature or frame.",
    "Only include lettering if the idea explicitly asks for words.",
    "Do not copy existing characters, logos, brands or famous artworks.",
  ].join("\n");
}
```

Repare na estrutura de um bom prompt: **o que** desenhar, **como** (estilo, traço...) e **regras** claras (fundo branco, sem pele, sem marca d'água, não copiar personagens).

Quando pedimos várias variações ao mesmo tempo, queremos composições diferentes:

```js
export function withVariation(prompt, numero, total) {
  if (total <= 1) return prompt;
  return `${prompt}\nVariation ${numero} of ${total}: explore a composition clearly different from the other variations.`;
}
```

E o prompt de **ajuste**, que vai junto com a imagem atual:

```js
export function buildRefinePrompt(instrucao) {
  return [
    `Edit this tattoo design: ${instrucao.trim()}.`,
    "Keep the same subject, tattoo style and plain pure white background unless the request says otherwise.",
    "Return the full edited design, centered, with no mockup, skin or text added.",
  ].join("\n");
}
```

> ⚠️ **Repare no `.js` no import** (`"../config/tattooOptions.js"`). O Vite aceita sem extensão, mas o **Node** não. Como o script da Peça 12 roda no Node e importa este arquivo, a extensão é obrigatória aqui e no `tattooOptions.js`.

✅ **Checkpoint:** teste no Node, sem navegador! Na raiz do projeto:

```bash
node -e 'import("./src/services/promptBuilder.js").then(m => console.log(m.buildTattooPrompt({ ideia: "gato na lua", estilo: "dotwork", linha: "fina", acabamento: "preto", detalhe: "simples", formato: "quadrado" })))'
```

Você deve ver o prompt completo, com os trechos do dotwork.

---

## Peça 5 — O formulário do estúdio

### 5.1 O estado mora no `App` ("levantar o estado")

O formulário altera as escolhas, mas a **galeria de exemplos** (Peça 12) também vai alterá-las. Quando dois componentes precisam do mesmo dado, ele sobe para o **pai em comum**: o `App`.

```jsx
import { useCallback, useState } from "react";
import { DEFAULT_SETTINGS } from "./config/tattooOptions";

function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const mudar = useCallback((mudanca) => setSettings((atual) => ({ ...atual, ...mudanca })), []);
  // ...
}
```

`mudar({ estilo: "dotwork" })` **mescla** a mudança no estado atual. O `...atual` copia tudo; o `...mudanca` sobrescreve só o que mudou.

> ⚠️ **Erro comum:** fazer `settings.estilo = "dotwork"`. O React não percebe mudanças "por dentro" de um objeto. Sempre entregue um **objeto novo** ao `set...`.

### 5.2 `OptionGroup` — um grupo de opções reutilizável

Traço, acabamento, formato e detalhe são todos "escolha uma opção entre várias". Um só componente atende os quatro:

```jsx
import { useId } from "react";
import "./OptionGroup.css";

function OptionGroup({ name, title, hint, options, value, onChange, renderVisual, renderHint, columns }) {
  const tituloId = useId();

  return (
    <div className="option-group">
      <h3 className="field-title" id={tituloId}>{title}</h3>
      {hint && <p className="field-hint">{hint}</p>}

      <div
        className="option-row"
        role="radiogroup"
        aria-labelledby={tituloId}
        style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
      >
        {options.map((opcao) => {
          const ativo = opcao.id === value;
          return (
            <label key={opcao.id} className={`option${ativo ? " is-selected" : ""}`}>
              <input
                type="radio"
                name={name}
                value={opcao.id}
                checked={ativo}
                onChange={() => onChange(opcao.id)}
                className="sr-only"
              />
              {renderVisual && <span className="option-visual">{renderVisual(opcao)}</span>}
              <span className="option-name">{opcao.nome}</span>
              {renderHint && <span className="option-hint">{renderHint(opcao)}</span>}
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default OptionGroup;
```

Pontos-chave:

- **`options.map(...)`** desenha um item por opção. Cada item precisa de uma **`key`** única (o `id`), para o React saber qual é qual entre uma renderização e outra.
- **Radio de verdade, escondido**: o `<input type="radio">` fica invisível (`sr-only`), mas está lá. Resultado: as **setas do teclado** trocam a opção e o leitor de tela anuncia "botão de opção, 2 de 3". O `<label>` em volta faz o cartão inteiro ser clicável.
- **Componente controlado**: ele não guarda estado. Recebe `value` e avisa mudanças com `onChange`.
- **Render props**: `renderVisual` e `renderHint` são **funções** que o pai passa para decidir o que desenhar. O `OptionGroup` não sabe se vai mostrar uma linha, um círculo ou um retângulo.

Copie o `OptionGroup.css`.

### 5.3 `StyleArt` e `StyleSelector` — a folha de flash

O seletor de estilos mostra **o mesmo coração desenhado nas 12 técnicas**, para comparar o traço. Os desenhos estão em `src/components/StyleSelector/StyleArt.jsx` (~300 linhas de SVG). **Copie esse arquivo do repositório**: é arte, não lógica de React. Mas vale entender duas funções que ele exporta e que reaproveitaremos:

```js
// Curva paramétrica clássica do coração
export function heartPoint(t, escala = 1, cx = 50, cy = 47) {
  const x = 16 * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [cx + escala * 2.15 * x, cy - escala * 2.15 * y];
}

// Percorre a curva e monta o atributo "d" de um <path>
export function heartPath(escala = 1, cx = 50, cy = 47, passos = 90, jitter = null) { /* ... */ }
```

O componente em si é simples: `<StyleArt id="dotwork" />` devolve um `<svg viewBox="0 0 100 100">` com o desenho `ARTS[id]`.

Agora o `StyleSelector`. Ele tem um **estado local** (o filtro) que só interessa a ele:

```jsx
import { useState } from "react";
import { LuCheck } from "react-icons/lu";
import { FINISHES, LINE_WEIGHTS, STYLE_FILTERS, STYLES, findById } from "../../config/tattooOptions";
import StyleArt from "./StyleArt";
import "./StyleSelector.css";

function StyleSelector({ value, onChange }) {
  const [filtro, setFiltro] = useState("todos");

  const visiveis = filtro === "todos" ? STYLES : STYLES.filter((estilo) => estilo.categoria === filtro);
  const selecionado = findById(STYLES, value);
  const linhaSugerida = findById(LINE_WEIGHTS, selecionado.sugestao.linha);
  const acabamentoSugerido = findById(FINISHES, selecionado.sugestao.acabamento);
  const escondido = !visiveis.some((estilo) => estilo.id === value);
```

> 🤔 **Valores derivados:** `visiveis`, `selecionado` e `escondido` **não** são estados. São calculados a partir de `filtro` e `value` a cada renderização. Regra de ouro: se dá para calcular, não crie um estado para isso.

Os botões de filtro usam `aria-pressed` (botão "liga/desliga"):

```jsx
<div className="style-filters" role="group" aria-label="Filtrar estilos">
  {STYLE_FILTERS.map((item) => (
    <button key={item.id} type="button" className="chip"
            aria-pressed={filtro === item.id} onClick={() => setFiltro(item.id)}>
      {item.nome}
    </button>
  ))}
</div>
```

A grade de estilos usa o mesmo truque do radio escondido. Atenção: aqui o `onChange` devolve o **objeto** do estilo (não só o id), porque o formulário precisa da `sugestao`:

```jsx
<div className="style-grid" role="radiogroup" aria-labelledby="estilo-titulo">
  {visiveis.map((estilo) => {
    const ativo = estilo.id === value;
    return (
      <label key={estilo.id} className={`style-tile${ativo ? " is-selected" : ""}`} title={estilo.descricao}>
        <input type="radio" name="estilo" value={estilo.id} checked={ativo}
               onChange={() => onChange(estilo)} className="sr-only" />
        <span className="style-tile-art"><StyleArt id={estilo.id} /></span>
        <span className="style-tile-name">{estilo.nome}</span>
        {ativo && <span className="style-tile-stamp" aria-hidden="true"><LuCheck /></span>}
      </label>
    );
  })}
</div>
```

Abaixo da grade, um painel `div.style-detail` com `aria-live="polite"` (o leitor de tela anuncia quando o conteúdo muda) mostrando o desenho grande, o nome (com "(fora deste filtro)" se `escondido`), a descrição, "Bom para" e o "Traço sugerido". Monte-o olhando o arquivo final e copie o `StyleSelector.css`.

### 5.4 `TattooForm` — juntando as peças

No topo do arquivo, três pequenos componentes que desenham as opções (usados nas render props):

```jsx
const LineSwatch = ({ espessura }) => (
  <svg width="64" height="26" viewBox="0 0 64 26" aria-hidden="true">
    <path d="M4 18 C16 4 28 4 32 13 C36 22 48 22 60 8" fill="none"
          stroke="currentColor" strokeWidth={espessura} strokeLinecap="round" />
  </svg>
);

// FinishSwatch({ id }): um círculo vazio, em degradê cinza ou três círculos coloridos
// FormatSwatch({ w, h }): um retângulo tracejado na proporção do formato
```

Copie `FinishSwatch` e `FormatSwatch` do arquivo final. Agora o formulário. Por enquanto, sem a parte da chave (que vem na Peça 6):

```jsx
function TattooForm({ settings, onChange, onSubmit, onStop, gerando, ideaRef }) {
  const ideiaVazia = settings.ideia.trim().length === 0;
  const atualizar = (campo) => (valor) => onChange({ [campo]: valor });

  const escolherEstilo = (estilo) =>
    onChange({ estilo: estilo.id, linha: estilo.sugestao.linha, acabamento: estilo.sugestao.acabamento });

  const enviar = (evento) => {
    evento.preventDefault();
    if (!ideiaVazia && !gerando) onSubmit();
  };

  // Ctrl+Enter (ou Cmd+Enter) dentro da ideia também gera
  const atalho = (evento) => {
    if (evento.key === "Enter" && (evento.ctrlKey || evento.metaKey)) enviar(evento);
  };
```

- `atualizar("linha")` devolve **uma função** que, ao receber um valor, chama `onChange({ linha: valor })`. É uma "fábrica de funções" que evita repetir código. O `[campo]` entre colchetes é uma **chave computada**.
- `evento.preventDefault()` impede o comportamento padrão do `<form>`, que recarregaria a página.

O campo da ideia é um **input controlado** (o valor vem do estado e cada tecla atualiza o estado):

```jsx
<textarea
  id="ideia"
  ref={ideaRef}
  className="idea-input"
  rows={3}
  maxLength={APP_CONFIG.MAX_IDEA}
  placeholder="Ex.: uma raposa dormindo enrolada em galhos de café"
  value={settings.ideia}
  onChange={(evento) => onChange({ ideia: evento.target.value })}
  onKeyDown={atalho}
/>
```

Acima dele, o título "Sua ideia" com um contador `{settings.ideia.length}/{APP_CONFIG.MAX_IDEA}`; abaixo, os chips de `IDEA_SUGGESTIONS` (cada um chama `onChange({ ideia })`).

Os grupos de opção, usando as render props:

```jsx
<StyleSelector value={settings.estilo} onChange={escolherEstilo} />

<div className="form-pair">
  <OptionGroup name="linha" title="Espessura do traço" options={LINE_WEIGHTS}
               value={settings.linha} onChange={atualizar("linha")}
               renderVisual={(opcao) => <LineSwatch espessura={opcao.espessura} />} />
  <OptionGroup name="acabamento" title="Acabamento" options={FINISHES}
               value={settings.acabamento} onChange={atualizar("acabamento")}
               renderVisual={(opcao) => <FinishSwatch id={opcao.id} />} />
</div>

<OptionGroup name="formato" title="Formato e local do corpo" options={FORMATS}
             value={settings.formato} onChange={atualizar("formato")}
             renderVisual={(opcao) => <FormatSwatch w={opcao.w} h={opcao.h} />}
             renderHint={(opcao) => opcao.locais} />
```

Depois, `div.form-pair.form-pair-end` com o `OptionGroup` de detalhe e um **stepper** de variações (botões − e + com `LuMinus`/`LuPlus`, limitados por `APP_CONFIG.MIN_VARIATIONS` e `MAX_VARIATIONS`, e um `<output aria-live="polite">{variacoes}</output>` no meio):

```jsx
<button type="button" className="btn-icon"
        onClick={() => onChange({ variacoes: Math.max(APP_CONFIG.MIN_VARIATIONS, variacoes - 1) })}
        disabled={variacoes <= APP_CONFIG.MIN_VARIATIONS} aria-label="Menos variações">
  <LuMinus />
</button>
```

Por fim, o botão de gerar (com o texto `Gerar N variações` ou `Gerar tatuagem`), que vira "Desenhando…" com um ícone girando quando `gerando`, um botão "Parar" que aparece só durante a geração e uma nota de rodapé. Monte essa parte olhando o arquivo final e copie o `TattooForm.css`.

> ⚠️ **Erro comum:** esquecer `type="button"` nos botões que **não** enviam o formulário (chips, stepper, filtros). Dentro de um `<form>`, o tipo padrão de um botão é `submit`!

No `App.jsx`, use o formulário (por enquanto com um `gerar` de mentira):

```jsx
<div className="studio">
  <section className="studio-form" aria-labelledby="estudio-titulo">
    <h2 className="section-title" id="estudio-titulo">Estúdio</h2>
    <TattooForm settings={settings} onChange={mudar}
                onSubmit={() => console.log(buildTattooPrompt(settings))}
                onStop={() => {}} gerando={false} />
  </section>
</div>
```

✅ **Checkpoint:** o formulário completo aparece. Escolher "Old school" muda sozinho o traço para "Grossa" e o acabamento para "Colorido". Os filtros escondem estilos. As setas do teclado trocam as opções. Ao clicar em "Gerar", o prompt aparece no console (`F12`).

---

## Peça 6 — Chaves e provedores

### 6.1 Variáveis de ambiente

Uma **variável de ambiente** é uma configuração que fica **fora do código**, num arquivo `.env`. Assim cada pessoa usa a própria chave sem alterar o código, e a chave não vai para o GitHub.

Crie o `.env.example` (vai para o Git como modelo, **sem** chaves):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# ⚠️ Os dois provedores são PAGOS: cada imagem gerada ou ajustada é cobrada.
# ⚠️ Tudo que começa com VITE_ vai para o JavaScript do navegador.

# openai = GPT Image (padrão) | gemini = Google Gemini
VITE_IMAGE_PROVIDER=openai

# Chave: https://platform.openai.com/api-keys
VITE_OPENAI_API_KEY=
# VITE_OPENAI_IMAGE_MODEL=gpt-image-1
# VITE_OPENAI_IMAGE_QUALITY=medium

# Chave: https://aistudio.google.com/apikey
VITE_GEMINI_API_KEY=
# VITE_GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
```

Copie e preencha **só a chave do provedor que você escolheu**:

```bash
cp .env.example .env.local
```

```properties
VITE_IMAGE_PROVIDER=openai
VITE_OPENAI_API_KEY=SUA_CHAVE_AQUI
```

Confira que o `.gitignore` do Vite ignora `*.local` (ele já vem assim).

> ⚠️ **Erro comum:** mudar o `.env.local` e nada acontecer. O Vite só lê esse arquivo **ao iniciar**: pare com `Ctrl+C` e rode `npm run dev` de novo.

### 6.2 `openaiConfig.js` e `geminiConfig.js`

No código, o Vite entrega as variáveis em `import.meta.env`. **Só** as que começam com `VITE_` chegam ao navegador.

```js
// src/config/openaiConfig.js
const env = import.meta.env;

const QUALIDADES = ["low", "medium", "high"];
const qualidade = (env.VITE_OPENAI_IMAGE_QUALITY ?? "").trim().toLowerCase();

const OPENAI_CONFIG = {
  API_KEY: (env.VITE_OPENAI_API_KEY ?? "").trim(),
  MODEL: (env.VITE_OPENAI_IMAGE_MODEL ?? "").trim() || "gpt-image-1",
  QUALITY: QUALIDADES.includes(qualidade) ? qualidade : "medium",
  BASE_URL: "https://api.openai.com/v1/images",
  TIMEOUT_MS: 180_000,   // qualidade alta pode passar de um minuto
  SIMULTANEOS: 2,        // contas novas têm limite baixo de imagens por minuto
};

export default OPENAI_CONFIG;
```

- `?? ""` + `.trim()`: se a variável não existir, vira texto vazio; espaços acidentais são removidos.
- `|| "gpt-image-1"`: valor padrão quando vazio.
- `180_000`: o `_` é só para facilitar a leitura (180 mil ms = 3 minutos).

O `geminiConfig.js` segue o mesmo molde: `API_KEY` de `VITE_GEMINI_API_KEY`, `MODEL` padrão `"gemini-2.5-flash-image"`, `BASE_URL: "https://generativelanguage.googleapis.com/v1beta/models"`, `TIMEOUT_MS: 90_000` e `SIMULTANEOS: 4`.

### 6.3 `providerConfig.js` — quem desenha?

Um objeto descrevendo cada provedor, com tudo o que a **interface** precisa saber:

```js
import GEMINI_CONFIG from "./geminiConfig";
import OPENAI_CONFIG from "./openaiConfig";

const QUALIDADES = { low: "baixa", medium: "média", high: "alta" };

export const PROVIDERS = {
  openai: {
    id: "openai",
    nome: "GPT Image",
    empresa: "OpenAI",
    variavelChave: "VITE_OPENAI_API_KEY",
    modelo: OPENAI_CONFIG.MODEL,
    detalhe: `qualidade ${QUALIDADES[OPENAI_CONFIG.QUALITY]}`,
    simultaneos: OPENAI_CONFIG.SIMULTANEOS,
    temChave: OPENAI_CONFIG.API_KEY.length > 0,
  },
  gemini: {
    id: "gemini",
    nome: "Gemini",
    empresa: "Google",
    variavelChave: "VITE_GEMINI_API_KEY",
    modelo: GEMINI_CONFIG.MODEL,
    detalhe: "",
    simultaneos: GEMINI_CONFIG.SIMULTANEOS,
    temChave: GEMINI_CONFIG.API_KEY.length > 0,
  },
};

const escolhido = (import.meta.env.VITE_IMAGE_PROVIDER ?? "").trim().toLowerCase();

export const PROVIDER = PROVIDERS[escolhido] ?? PROVIDERS.openai;

/** O provedor escolhido tem chave configurada? */
export const providerPronto = () => PROVIDER.temChave;
```

> 🤔 Repare que a interface nunca recebe a **chave**, só `temChave: true/false`. Os componentes não precisam (nem devem) mexer nela.

### 6.4 Aviso de chave no formulário

Volte ao `TattooForm` e adicione:

```jsx
import { LuKeyRound } from "react-icons/lu";
import { PROVIDER, providerPronto } from "../../config/providerConfig";

// dentro do componente:
const semChave = !providerPronto();
```

Inclua `!semChave` na condição do `enviar` e `|| semChave` no `disabled` do botão de gerar. No topo do `<form>`:

```jsx
{semChave && (
  <div className="form-message warning" role="status">
    <LuKeyRound aria-hidden="true" />
    <span>
      Falta a chave do {PROVIDER.nome}. Cole a sua em <code>{PROVIDER.variavelChave}</code> no{" "}
      <code>.env.local</code> e reinicie o <code>npm run dev</code>. O passo a passo está no README.
    </span>
  </div>
)}
```

E a nota de rodapé passa a avisar o custo:

```jsx
<p className="form-footnote">
  {ideiaVazia
    ? "Escreva a ideia para liberar o botão."
    : `Cada variação é uma imagem cobrada pela ${PROVIDER.empresa} (${PROVIDER.nome}). Atalho: Ctrl + Enter.`}
</p>
```

✅ **Checkpoint:** renomeie o `.env.local` e reinicie: aparece o aviso amarelo e o botão fica desabilitado. Volte o nome, reinicie: o aviso some.

---

## Peça 7 — Erros amigáveis: `ImageError`

As APIs devolvem erros técnicos ("HTTP 429", "insufficient_quota"). A pessoa precisa de uma frase que diga **o que fazer**. Criamos nossa própria classe de erro em `src/services/imageErrors.js`.

Primeiro, um dicionário **código → mensagem**. Algumas mensagens dependem do provedor, então são **funções**:

```js
const MENSAGENS = {
  missing_key: (p) =>
    `A chave do ${p.nome} não está configurada. Coloque ${p.variavelChave} no .env.local e reinicie o npm run dev.`,
  invalid_key: (p) => `A ${p.empresa} recusou a chave. Confira a ${p.variavelChave} no .env.local.`,
  org_not_verified:
    "Sua organização na OpenAI precisa ser verificada para usar o GPT Image. ...",
  quota: (p) => `Limite de imagens por minuto atingido no ${p.nome}. Espere um minuto e gere menos variações.`,
  blocked: (p) => `O ${p.nome} recusou este pedido pelas regras de segurança. Reescreva a ideia de outro jeito.`,
  timeout: (p) => `O ${p.nome} demorou demais para responder. Tente de novo.`,
  network: (p) => `Sem conexão com a API do ${p.nome}. Confira a internet e tente de novo.`,
  // permission, no_credit, no_free_tier, model_not_found, no_image, server, bad_request
};
```

Agora a classe. Ela **herda** de `Error` (`extends`), então funciona com `try/catch` e `throw` como qualquer erro, mas carrega um `code`:

```js
export class ImageError extends Error {
  /** new ImageError("quota", provedor, "detalhe da API") */
  constructor(code, provedor, detalhe = "") {
    const mensagem = MENSAGENS[code];
    super(typeof mensagem === "function" ? mensagem(provedor) : (mensagem ?? (detalhe || "Erro ao gerar a imagem.")));
    this.code = code;
    this.detail = detalhe;
  }
}
```

E a lista de erros que valem para **todas** as variações (se a chave está errada, não adianta tentar as outras):

```js
export const ERROS_GERAIS = ["missing_key", "invalid_key", "org_not_verified", "permission", "no_credit", "no_free_tier"];
```

Copie as mensagens completas do arquivo final.

---

## Peça 8 — Os services: conversando com a IA

### 8.1 Conceitos rápidos

- **`fetch(url, opcoes)`** faz uma requisição HTTP e devolve uma **Promise**. Com `await`, esperamos a resposta como se fosse código sequencial (dentro de uma função `async`).
- **`POST`** envia dados no **corpo** (`body`). A chave vai num **cabeçalho** (`headers`).
- **base64 / data URL**: as IAs devolvem a imagem como um texto enorme em base64. Colocando `data:image/png;base64,` na frente, vira uma URL que o `<img src>` entende direto.
- **`AbortController`**: um "botão de cancelar" para o `fetch`. Você passa `controller.signal` e, ao chamar `controller.abort()`, a requisição é interrompida.

### 8.2 `openaiService.js`

Um atalho para criar erros já com o provedor certo:

```js
import OPENAI_CONFIG from "../config/openaiConfig";
import { PROVIDERS } from "../config/providerConfig";
import { ImageError } from "./imageErrors";

const erro = (code, detalhe = "") => new ImageError(code, PROVIDERS.openai, detalhe);
```

A tradução de status HTTP para os nossos códigos:

```js
function erroDaResposta(status, body) {
  const info = body?.error ?? {};
  const mensagem = info.message ?? "";
  const codigo = info.code ?? "";

  if (status === 401) return erro("invalid_key", mensagem);
  if (status === 403 && /verif/i.test(mensagem)) return erro("org_not_verified", mensagem);
  if (status === 403) return erro("permission", mensagem);
  if (status === 404) return erro("model_not_found", mensagem);
  if (codigo === "insufficient_quota" || codigo === "billing_hard_limit_reached" || /billing|quota/i.test(codigo)) {
    return erro("no_credit", mensagem);
  }
  if (status === 429) return erro("quota", mensagem);
  if (codigo === "moderation_blocked" || /safety|moderation/i.test(mensagem)) return erro("blocked", mensagem);
  if (status >= 500) return erro("server", mensagem);

  const falha = erro("bad_request", mensagem);
  falha.message = `${falha.message} ${mensagem}`.trim();
  return falha;
}
```

O coração: a função `chamar`, que junta **dois motivos de cancelamento** (o botão "Parar" e o tempo limite):

```js
async function chamar(endpoint, { body, json }, signal) {
  if (!OPENAI_CONFIG.API_KEY) throw erro("missing_key");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort("timeout"), OPENAI_CONFIG.TIMEOUT_MS);
  const aoCancelar = () => controller.abort("user");
  signal?.addEventListener("abort", aoCancelar);
```

- Criamos um controller **próprio**. O `setTimeout` o aborta se demorar demais.
- Se o `signal` de fora (do botão "Parar") for abortado, abortamos o nosso também.

```js
  let response;
  try {
    response = await fetch(`${OPENAI_CONFIG.BASE_URL}/${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_CONFIG.API_KEY}`,
        ...(json ? { "Content-Type": "application/json" } : {}),
      },
      body: json ? JSON.stringify(json) : body,
      signal: controller.signal,
    });
  } catch (falha) {
    if (signal?.aborted) throw new DOMException("Cancelado", "AbortError");
    if (controller.signal.aborted) throw erro("timeout");
    throw erro("network", falha?.message);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", aoCancelar);
  }
```

- Se o `fetch` falhar, descobrimos **por quê**: cancelado pela pessoa (um `AbortError`, que o app vai ignorar em silêncio), tempo esgotado ou sem internet.
- O `finally` roda **sempre** (deu certo ou não): limpa o timer e o ouvinte.

```js
  const resposta = await response.json().catch(() => ({}));
  if (!response.ok) throw erroDaResposta(response.status, resposta);

  const base64 = resposta.data?.[0]?.b64_json;
  if (!base64) throw erro("no_image");
  return `data:image/png;base64,${base64}`;
}
```

Agora as duas funções públicas. **Gerar** manda JSON para `/v1/images/generations`:

```js
export function gerarImagem({ prompt, size = "1024x1024", signal }) {
  return chamar(
    "generations",
    { json: { model: OPENAI_CONFIG.MODEL, prompt, n: 1, size, quality: OPENAI_CONFIG.QUALITY, output_format: "png" } },
    signal
  );
}
```

**Editar** precisa mandar a **imagem atual** como arquivo, então usamos `FormData` (o formato *multipart*, igual a um formulário com upload):

```js
async function dataUrlParaBlob(dataUrl) {
  return (await fetch(dataUrl)).blob();
}

export async function editarImagem({ src, prompt, size = "1024x1024", signal }) {
  const formulario = new FormData();
  formulario.append("model", OPENAI_CONFIG.MODEL);
  formulario.append("image", await dataUrlParaBlob(src), "tatuagem.png");
  formulario.append("prompt", prompt);
  formulario.append("size", size);
  formulario.append("quality", OPENAI_CONFIG.QUALITY);
  formulario.append("output_format", "png");
  return chamar("edits", { body: formulario }, signal);
}
```

> 🤔 **Truque:** `fetch(dataUrl)` funciona com data URLs! É o jeito mais curto de transformar o texto base64 de volta num arquivo (`Blob`).

> ⚠️ **Erro comum:** colocar `Content-Type: multipart/form-data` à mão. Com `FormData`, o navegador monta esse cabeçalho **sozinho**, com um "boundary" (separador) que você não sabe qual é. Por isso, no `chamar`, o `Content-Type` só é definido quando o corpo é JSON.

### 8.3 `geminiService.js`

Mesma ideia, outra API. As diferenças que importam:

- A chave vai no cabeçalho `x-goog-api-key`.
- O endpoint é `${BASE_URL}/${MODEL}:generateContent`.
- O corpo é uma "conversa" com **partes** (texto e, para editar, imagem):

```js
async function generateContent({ prompt, aspectRatio = "1:1", image = null, signal }) {
  if (!GEMINI_CONFIG.API_KEY) throw erro("missing_key");

  const parts = [];
  if (image) parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
  parts.push({ text: prompt });

  // ... mesmo AbortController + timeout do openaiService ...

  response = await fetch(`${GEMINI_CONFIG.BASE_URL}/${GEMINI_CONFIG.MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_CONFIG.API_KEY },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio } },
    }),
    signal: controller.signal,
  });
```

A resposta pode vir sem imagem (bloqueada pelo filtro de segurança). Procuramos a parte com `inlineData`:

```js
  if (json.promptFeedback?.blockReason) throw erro("blocked", json.promptFeedback.blockReason);

  const candidate = json.candidates?.[0];
  const partes = candidate?.content?.parts ?? [];
  const imagem = partes.find((parte) => parte.inlineData?.data || parte.inline_data?.data);

  if (!imagem) {
    if (BLOCK_REASONS.has(candidate?.finishReason)) throw erro("blocked", candidate.finishReason);
    throw erro("no_image");
  }

  const inline = imagem.inlineData ?? imagem.inline_data;
  const mimeType = inline.mimeType ?? inline.mime_type ?? "image/png";
  return `data:${mimeType};base64,${inline.data}`;
}
```

O `erroDaResposta` do Gemini tem um caso especial importante: `429` com `free_tier ... limit: 0` vira `no_free_tier` (o modelo não tem cota gratuita; esperar não resolve). Para editar, o data URL é separado em `{ mimeType, data }` por `dataUrlParaInline`. As funções exportadas são `gerarImagem({ prompt, aspectRatio, signal })` e `editarImagem({ src, prompt, aspectRatio, signal })`. Complete o arquivo (incluindo o `Set` `BLOCK_REASONS`) olhando o original.

### 8.4 `imageService.js` — a fachada

O resto do app não quer saber qual IA está por trás. Este arquivo é a **única porta de entrada**:

```js
import { PROVIDER } from "../config/providerConfig";
import * as gemini from "./geminiService";
import * as openai from "./openaiService";

export { PROVIDER };

export function gerar({ prompt, formato, signal }) {
  return PROVIDER.id === "gemini"
    ? gemini.gerarImagem({ prompt, aspectRatio: formato.aspectRatio, signal })
    : openai.gerarImagem({ prompt, size: formato.size, signal });
}

export function editar({ src, prompt, formato, signal }) {
  return PROVIDER.id === "gemini"
    ? gemini.editarImagem({ src, prompt, aspectRatio: formato.aspectRatio, signal })
    : openai.editarImagem({ src, prompt, size: formato.size, signal });
}
```

> 🤔 Este é o padrão **Facade** (fachada). Lembra que cada `FORMAT` tem `size` **e** `aspectRatio`? É aqui que cada um vai para o provedor certo.

✅ **Checkpoint (custa 1 imagem):** no `App.jsx`, troque temporariamente o `onSubmit` por:

```jsx
onSubmit={() =>
  gerar({ prompt: buildTattooPrompt(settings), formato: findById(FORMATS, settings.formato) })
    .then((src) => console.log(src.slice(0, 60)))
    .catch((e) => console.error(e.message))
}
```

Com 1 variação e uma ideia escrita, clique em Gerar. Em alguns segundos o console mostra `data:image/png;base64,iVBOR...`. (Sem chave, aparece a mensagem amigável.) Desfaça a alteração depois.

---

## Peça 9 — O cérebro: `useTattooGenerator`

Este hook controla a **bancada**: as variações, os ajustes, o botão "Parar". É a peça mais elaborada do projeto, então vamos devagar.

### 9.1 O formato de cada "cartão"

```
{ id, numero, status: "loading" | "done" | "error", naFila, erro,
  versoes: [{ id, src, prompt }], refinando, erroAjuste }
```

- `versoes` é uma **pilha**: a imagem mostrada é sempre a última (`versoes.at(-1)`). Cada ajuste empilha uma nova; "Desfazer" tira a última.
- `naFila`: a variação ainda não começou (esperando a vez).

### 9.2 Estados e o `useRef` do cancelamento

```js
import { useCallback, useEffect, useRef, useState } from "react";
import { FORMATS, findById } from "../config/tattooOptions";
import { ERROS_GERAIS, ImageError } from "../services/imageErrors";
import { PROVIDER, editar, gerar as gerarImagem } from "../services/imageService";
import { buildRefinePrompt, buildTattooPrompt, withVariation } from "../services/promptBuilder";
import { novoId } from "../utils/download";

export default function useTattooGenerator() {
  const [cards, setCards] = useState([]);
  const [sessao, setSessao] = useState(null); // { settings, prompt, provedor, criadoEm }
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");
  const controllerRef = useRef(null);

  // Cancela as chamadas pendentes se o componente sair da tela
  useEffect(() => () => controllerRef.current?.abort(), []);
```

> 🤔 **`useRef`** é uma caixinha que guarda um valor **entre renderizações sem causar nova renderização**. O `AbortController` atual não aparece na tela, então não deve ser estado.

> 🤔 **`sessao`** guarda uma **cópia** das escolhas do momento em que você clicou em Gerar. Se você mudar o formulário depois, a bancada continua mostrando (e ajustando) com as escolhas originais.

Antes de seguir, crie o `src/utils/download.js` com a função `novoId` (o resto do arquivo vem na Peça 10):

```js
/** Identificador curto e único para cada imagem. */
export const novoId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
```

### 9.3 Atualizar um cartão só

```js
  const atualizarCard = useCallback((id, mudanca) => {
    setCards((atual) =>
      atual.map((card) =>
        card.id === id ? { ...card, ...(typeof mudanca === "function" ? mudanca(card) : mudanca) } : card
      )
    );
  }, []);
```

`map` devolve um array **novo**, trocando só o cartão daquele `id`. A `mudanca` pode ser um objeto ou uma função que recebe o cartão atual (útil para empilhar versões sem perder as anteriores).

### 9.4 Gerar com limite de concorrência

Se a pessoa pedir 4 variações, não podemos disparar 4 requisições de uma vez na OpenAI (contas novas têm limite por minuto). Usamos uma **fila com N "trabalhadores"** (`PROVIDER.simultaneos`: 2 na OpenAI, 4 no Gemini).

```js
  const gerar = useCallback(
    async (settings) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      const prompt = buildTattooPrompt(settings);
      const formato = findById(FORMATS, settings.formato);
      const total = settings.variacoes;

      const novos = Array.from({ length: total }, (_, indice) => ({
        id: novoId(),
        numero: indice + 1,
        status: "loading",
        naFila: indice >= PROVIDER.simultaneos,
        erro: "",
        versoes: [],
        refinando: false,
        erroAjuste: "",
      }));

      setErro("");
      setSessao({ settings: { ...settings }, prompt, provedor: PROVIDER.id, criadoEm: Date.now() });
      setCards(novos);
      setGerando(true);
```

Primeiro: cancelamos qualquer geração anterior e criamos os cartões "carregando" de uma vez (a tela já mostra os espaços). Agora a fila:

```js
      const fila = [...novos];
      let pararTudo = false;

      const trabalhar = async () => {
        while (fila.length && !controller.signal.aborted && !pararTudo) {
          const card = fila.shift();
          atualizarCard(card.id, { naFila: false });
          const promptVariacao = withVariation(prompt, card.numero, total);
          try {
            const src = await gerarImagem({ prompt: promptVariacao, formato, signal: controller.signal });
            atualizarCard(card.id, { status: "done", versoes: [{ id: novoId(), src, prompt: promptVariacao }] });
          } catch (error) {
            if (error?.name === "AbortError") return;
            atualizarCard(card.id, { status: "error", erro: error.message });
            if (error instanceof ImageError && ERROS_GERAIS.includes(error.code)) {
              pararTudo = true;
              setErro(error.message);
            }
          }
        }
      };

      await Promise.allSettled(Array.from({ length: Math.min(PROVIDER.simultaneos, total) }, trabalhar));
```

Imagine um balcão com 2 atendentes e 4 clientes na fila. Cada **trabalhador** (`trabalhar`) pega o próximo da fila (`fila.shift()`), atende (`await gerarImagem`) e volta para pegar outro, até a fila acabar. `Promise.allSettled` espera **todos** os trabalhadores terminarem (mesmo que algum falhe).

- `AbortError` (botão Parar) é ignorado em silêncio.
- Erros "gerais" (chave errada, sem crédito) param tudo: não adianta tentar as outras.

Arremate:

```js
      if (pararTudo) {
        setCards((atual) => atual.filter((card) => card.status !== "loading"));
      }

      if (controllerRef.current === controller) {
        setGerando(false);
        controllerRef.current = null;
      }
    },
    [atualizarCard]
  );
```

> 🤔 **Por que `controllerRef.current === controller`?** Se a pessoa clicou em Gerar de novo no meio do caminho, já existe uma geração **mais nova**. A antiga não pode desligar o "gerando" da nova.

### 9.5 Parar, ajustar, desfazer e limpar

```js
  const parar = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setGerando(false);
    setCards((atual) => atual.filter((card) => card.status !== "loading"));
  }, []);
```

O ajuste pega a última versão do cartão e manda para `editar`:

```js
  const refinar = useCallback(
    async (cardId, instrucao) => {
      const card = cards.find((item) => item.id === cardId);
      const versao = card?.versoes.at(-1);
      if (!versao || card.refinando || !sessao) return false;

      atualizarCard(cardId, { refinando: true, erroAjuste: "" });
      const prompt = buildRefinePrompt(instrucao);
      try {
        const src = await editar({ src: versao.src, prompt, formato: findById(FORMATS, sessao.settings.formato) });
        atualizarCard(cardId, (atual) => ({
          refinando: false,
          versoes: [...atual.versoes, { id: novoId(), src, prompt, ajuste: instrucao }],
        }));
        return true;
      } catch (error) {
        atualizarCard(cardId, { refinando: false, erroAjuste: error.message });
        return false;
      }
    },
    [cards, sessao, atualizarCard]
  );
```

Repare que aqui usamos a **forma de função** no `atualizarCard`: `(atual) => ({ versoes: [...atual.versoes, nova] })`. Assim empilhamos sobre o valor mais recente, mesmo que algo tenha mudado durante o `await`.

`desfazerAjuste(cardId)` faz `versoes.slice(0, -1)` (se houver mais de uma) e `limpar()` aborta, zera `cards`, `sessao` e `erro`. Complete com o arquivo final e termine com:

```js
  return { cards, sessao, gerando, erro, gerar, parar, refinar, desfazerAjuste, limpar };
}
```

### 9.6 Ligar no `App`

```jsx
const gerador = useTattooGenerator();

<TattooForm
  settings={settings}
  onChange={mudar}
  onSubmit={() => gerador.gerar(settings)}
  onStop={gerador.parar}
  gerando={gerador.gerando}
/>
```

✅ **Checkpoint:** ainda não há bancada, mas ao gerar o botão vira "Desenhando…" e aparece "Parar". Clique em Parar: o botão volta ao normal. (Para ver os dados, coloque temporariamente `console.log(gerador.cards)` no `App`.)

---

## Peça 10 — A bancada: onde as tatuagens aparecem

### 10.1 Utilitários de download e cópia

Complete o `src/utils/download.js`:

```js
/** "Lobo uivando!" -> "lobo-uivando" (nome de arquivo seguro) */
export function slug(texto, max = 40) {
  return (
    texto
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")   // remove acentos
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, max)
      .replace(/-+$/g, "") || "tatuagem"
  );
}
```

Para baixar um data URL, criamos um `<a download>` invisível e "clicamos" nele:

```js
const ehDataUrl = (src) => src.startsWith("data:");

export const rotuloBaixar = (src) => (ehDataUrl(src) ? "Baixar imagem" : "Abrir imagem em nova aba para salvar");

export function baixarImagem(src, { estilo = "", ideia = "" } = {}) {
  const link = document.createElement("a");
  link.href = src;
  if (ehDataUrl(src)) {
    link.download = `araink-${slug(estilo, 16)}-${slug(ideia)}.${extensao(src)}`;
  } else {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  document.body.appendChild(link);
  link.click();
  link.remove();
}
```

A função `extensao(dataUrl)` (coloque-a no topo) lê o tipo do data URL (`png`, `jpeg` → `jpg`...). E `copiarTexto(texto)` usa `navigator.clipboard.writeText` com um plano B (um `<textarea>` invisível + `document.execCommand("copy")`) para navegadores que bloqueiam a área de transferência. Copie ambas do arquivo final.

### 10.2 `NeedleLoader` — o "carregando" temático

Enquanto a IA trabalha, uma "agulha" contorna o coração:

```jsx
import { heartPath } from "../StyleSelector/StyleArt";
import "./NeedleLoader.css";

const CAMINHO = heartPath(0.9, 50, 48, 120);

function NeedleLoader({ texto }) {
  return (
    <div className="needle-loader" role="status">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d={CAMINHO} className="needle-guide" />
        <path d={CAMINHO} className="needle-ink" pathLength="100" />
      </svg>
      <span>{texto}</span>
    </div>
  );
}

export default NeedleLoader;
```

`pathLength="100"` diz ao SVG que o caminho "mede 100", seja qual for o tamanho real. No CSS, `stroke-dasharray` e uma animação de `stroke-dashoffset` de 100 até 0 fazem o traço ir se desenhando. `role="status"` faz o leitor de tela anunciar o texto. Copie o `NeedleLoader.css`.

### 10.3 `ResultCard` — uma variação

Cada cartão tem estado **local** para o painel de ajuste (só interessa a ele):

```jsx
const AJUSTES_PRONTOS = ["Linhas mais finas", "Sem sombreamento", "Mais detalhes", "Mais simples", "Mais simétrico"];

function ResultCard({ card, total, sessao, guardado, onGuardar, onRefinar, onDesfazer }) {
  const [ajustando, setAjustando] = useState(false);
  const [instrucao, setInstrucao] = useState("");

  const { settings } = sessao;
  const estilo = findById(STYLES, settings.estilo);
  const formato = findById(FORMATS, settings.formato);
  const versao = card.versoes.at(-1);
  const ajustes = card.versoes.length - 1;
```

Enviar um ajuste (pode vir de um chip pronto ou do campo de texto):

```jsx
  const enviarAjuste = async (texto) => {
    const pedido = (texto ?? instrucao).trim();
    if (!pedido || card.refinando) return;
    setInstrucao(pedido);
    const ok = await onRefinar(card.id, pedido);
    if (ok) setInstrucao("");
  };
```

Guardar na coleção monta o objeto que irá para o IndexedDB (Peça 11):

```jsx
  const guardar = () =>
    onGuardar({ id: versao.id, criadoEm: Date.now(), src: versao.src, prompt: versao.prompt, ...settings });
```

O "papel" respeita a proporção do formato com `aspect-ratio`, e mostra o estado certo:

```jsx
<article className={`result-card is-${card.status}`}>
  <div className="result-paper" style={{ aspectRatio: `${formato.w} / ${formato.h}` }}>
    {card.status === "loading" && (
      <NeedleLoader texto={card.naFila
        ? `Na fila: variação ${card.numero} de ${total}`
        : `Desenhando variação ${card.numero} de ${total}`} />
    )}
    {card.status === "error" && (
      <div className="result-error" role="alert">
        <LuTriangleAlert aria-hidden="true" />
        <p>{card.erro}</p>
      </div>
    )}
    {versao && <img src={versao.src} alt={`Tatuagem gerada: ${settings.ideia}, estilo ${estilo.nome}`} className="result-image" />}
    {card.refinando && <div className="result-overlay"><NeedleLoader texto="Ajustando o desenho" /></div>}
  </div>
```

Quando `status === "done"`, aparece a barra com: a etiqueta "Variação N, X ajustes" e três `btn-icon` — **baixar** (`LuDownload`), **guardar** (`LuBookmark` / `LuBookmarkCheck`, desabilitado se `guardado`) e **ajustar** (`LuWandSparkles` / `LuX`, com `aria-expanded={ajustando}`). Se `ajustando`, abre o `refine-panel` com os chips de `AJUSTES_PRONTOS`, um mini formulário (input com `maxLength={APP_CONFIG.MAX_REFINE}` + botão "Ajustar"), a mensagem `card.erroAjuste` e o botão "Desfazer ajuste" (só se `ajustes > 0`). Monte essa parte olhando o arquivo final.

> 🤔 **`aria-expanded`** avisa ao leitor de tela que o botão abre/fecha um painel.

### 10.4 `ResultStage` — a bancada inteira

```jsx
const CONTORNO_VAZIO = heartPath(0.92, 50, 48, 120);

function ResultStage({ cards, sessao, erro, estaGuardado, onGuardar, onRefinar, onDesfazer, onLimpar }) {
  const [copiado, setCopiado] = useState(false);

  const copiarPrompt = async () => {
    if (await copiarTexto(sessao.prompt)) {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    }
  };

  const resumo = sessao
    ? [
        findById(STYLES, sessao.settings.estilo).nome,
        `Linha ${findById(LINE_WEIGHTS, sessao.settings.linha).nome.toLowerCase()}`,
        findById(FINISHES, sessao.settings.acabamento).nome,
        findById(DETAIL_LEVELS, sessao.settings.detalhe).nome,
        findById(FORMATS, sessao.settings.formato).nome,
      ]
    : [];
```

A estrutura do JSX:

```
section.stage
├── div.stage-head
│   ├── h2 "Bancada" + span.provider-badge (PROVIDER.nome, PROVIDER.detalhe)
│   └── botão "Limpar" (só se houver cartões)
├── div.form-message.error (se houver erro geral)
└── cards.length === 0 ?
    ├── div.stage-empty (coração tracejado + "Sua tatuagem aparece aqui")
    └── :
        ├── div.stage-summary (a ideia entre aspas + ul.stage-tags com o resumo)
        ├── div.stage-grid (um <ResultCard> por cartão; classe is-multi se > 1)
        └── details.stage-prompt (o prompt enviado em <pre> + botão Copiar)
```

A grade:

```jsx
<div className={`stage-grid${cards.length > 1 ? " is-multi" : ""}`}>
  {cards.map((card) => (
    <ResultCard
      key={card.id}
      card={card}
      total={cards.length}
      sessao={sessao}
      guardado={card.versoes.length > 0 && estaGuardado(card.versoes.at(-1).id)}
      onGuardar={onGuardar}
      onRefinar={onRefinar}
      onDesfazer={onDesfazer}
    />
  ))}
</div>
```

E o prompt "por trás das cortinas", ótimo para aprender:

```jsx
<details className="stage-prompt">
  <summary>Ver o prompt enviado ao {(PROVIDERS[sessao.provedor] ?? PROVIDER).nome}</summary>
  <pre>{sessao.prompt}</pre>
  <button type="button" className={`btn btn-sm${copiado ? " is-copied" : ""}`} onClick={copiarPrompt}>
    {copiado ? <LuCheck aria-hidden="true" /> : <LuCopy aria-hidden="true" />}
    {copiado ? "Copiado" : "Copiar prompt"}
  </button>
</details>
```

`<details>`/`<summary>` é HTML puro: um "acordeão" que abre e fecha sem nenhuma linha de JavaScript. Copie o `ResultStage.css` (ele estiliza o `ResultCard` também).

### 10.5 Ligar no `App`

Por enquanto, sem coleção (`estaGuardado` sempre falso):

```jsx
<div className="studio-stage" ref={bancadaRef}>
  <ResultStage
    cards={gerador.cards}
    sessao={gerador.sessao}
    erro={gerador.erro}
    estaGuardado={() => false}
    onGuardar={() => {}}
    onRefinar={gerador.refinar}
    onDesfazer={gerador.desfazerAjuste}
    onLimpar={gerador.limpar}
  />
</div>
```

No celular, a bancada fica **embaixo** do formulário. Para a pessoa ver o resultado, rolamos até lá. Use `useRef` para pegar o elemento:

```jsx
const bancadaRef = useRef(null);

const gerar = () => {
  gerador.gerar(settings);
  if (window.matchMedia("(max-width: 900px)").matches) {
    bancadaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};
```

E passe `onSubmit={gerar}` ao `TattooForm`.

✅ **Checkpoint (custa imagens):** escreva uma ideia, 2 variações, gere. Os cartões mostram a agulha ("Desenhando" e, na OpenAI, um deles "Na fila"), depois as imagens. Baixe uma (o nome do arquivo é `araink-<estilo>-<ideia>.png`). Abra o ajuste, clique em "Linhas mais finas": a imagem muda e aparece "1 ajuste". "Desfazer ajuste" volta. Abra "Ver o prompt enviado".

---

## Peça 11 — A coleção: guardando no IndexedDB

### 11.1 Por que não `localStorage`?

Uma imagem em base64 tem **1 a 3 MB de texto**. O `localStorage` aguenta cerca de 5 MB **no total**: duas ou três imagens e acabou. O **IndexedDB** é um banco de dados do próprio navegador que aguenta centenas de megabytes e guarda objetos JavaScript inteiros.

A API do IndexedDB é antiga e baseada em **eventos** (`onsuccess`, `onerror`). Vamos "embrulhá-la" em **Promises** para usar com `await`.

### 11.2 `src/utils/imageDb.js`

Abrir o banco (uma vez só, guardando a promessa):

```js
import APP_CONFIG from "../config/appConfig";

const { NAME, VERSION, STORE } = APP_CONFIG.DB;

let conexao = null;

function abrir() {
  if (conexao) return conexao;
  conexao = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Este navegador não tem IndexedDB."));
      return;
    }
    const pedido = window.indexedDB.open(NAME, VERSION);
    pedido.onupgradeneeded = () => {
      const db = pedido.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" }).createIndex("criadoEm", "criadoEm");
      }
    };
    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });
  conexao.catch(() => {
    conexao = null;
  });
  return conexao;
}
```

- `onupgradeneeded` roda na **primeira vez** (ou quando a `VERSION` sobe). É onde criamos a "tabela" (*object store*) `colecao`, com `id` como chave.
- Se falhar, zeramos `conexao` para tentar de novo na próxima.

Um ajudante que abre uma **transação**, executa uma ação e devolve uma Promise:

```js
async function executar(modo, acao) {
  const db = await abrir();
  return new Promise((resolve, reject) => {
    const transacao = db.transaction(STORE, modo);
    const pedido = acao(transacao.objectStore(STORE));
    transacao.oncomplete = () => resolve(pedido?.result);
    transacao.onerror = () => reject(transacao.error);
    transacao.onabort = () => reject(transacao.error ?? new Error("Transação cancelada."));
  });
}
```

Com ele, as três operações ficam com uma linha cada:

```js
export async function listarColecao() {
  const itens = (await executar("readonly", (store) => store.getAll())) ?? [];
  return itens.sort((a, b) => b.criadoEm - a.criadoEm);
}

export function salvarNaColecao(item) {
  return executar("readwrite", (store) => store.put(item));
}

export function removerDaColecao(id) {
  return executar("readwrite", (store) => store.delete(id));
}
```

### 11.3 `src/hooks/useCollection.js`

```js
import { useCallback, useEffect, useState } from "react";
import { listarColecao, removerDaColecao, salvarNaColecao } from "../utils/imageDb";

export default function useCollection() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;
    listarColecao()
      .then((lista) => ativo && setItens(lista))
      .catch(() => ativo && setErro("Não deu para abrir a coleção neste navegador."))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, []);
```

> 🤔 **`let ativo` + limpeza:** se o componente sair da tela antes de a Promise terminar, não chamamos `set...` num componente que já não existe. É um padrão que você vai usar em quase todo `useEffect` que busca dados. A lista `[]` vazia faz o efeito rodar **uma vez**, ao montar.

```js
  const guardar = useCallback(async (item) => {
    try {
      await salvarNaColecao(item);
      setItens((atual) => [item, ...atual.filter((outro) => outro.id !== item.id)]);
      setErro("");
      return true;
    } catch {
      setErro("Não deu para guardar a imagem. O armazenamento do navegador pode estar cheio.");
      return false;
    }
  }, []);

  // remover(id): removerDaColecao + setItens filtrando o id (com try/catch)

  const estaGuardado = useCallback((id) => itens.some((item) => item.id === id), [itens]);

  return { itens, carregando, erro, guardar, remover, estaGuardado };
}
```

### 11.4 O componente `Collection`

```jsx
import { LuBookmark, LuDownload, LuTrash2, LuTriangleAlert } from "react-icons/lu";
import { STYLES, findById } from "../../config/tattooOptions";
import { baixarImagem, rotuloBaixar } from "../../utils/download";
import "./Collection.css";

const formatarData = (timestamp) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(timestamp);

function Collection({ itens, carregando, erro, onRemover }) {
  const confirmarRemocao = (item) => {
    if (window.confirm("Excluir esta tatuagem da coleção?")) onRemover(item.id);
  };
```

`Intl.DateTimeFormat` é nativo do navegador e formata datas no padrão brasileiro ("04 de dez., 14:30").

O JSX tem: cabeçalho "Sua coleção" com a contagem, a mensagem de erro (se houver), um estado vazio (`!carregando && itens.length === 0`) e a grade:

```jsx
<ul className="collection-grid">
  {itens.map((item) => {
    const estilo = findById(STYLES, item.estilo);
    return (
      <li key={item.id} className="collection-item">
        <div className="collection-paper">
          <img src={item.src ?? item.dataUrl} alt={`${item.ideia}, estilo ${estilo.nome}`} loading="lazy" />
        </div>
        <div className="collection-body">
          <p className="collection-idea" title={item.ideia}>{item.ideia}</p>
          <p className="collection-meta">{estilo.nome}, {formatarData(item.criadoEm)}</p>
          <div className="collection-actions">
            {/* btn-icon baixar (LuDownload) e btn-icon danger excluir (LuTrash2) */}
          </div>
        </div>
      </li>
    );
  })}
</ul>
```

> 🤔 `item.src ?? item.dataUrl` mantém compatibilidade com itens salvos por uma versão antiga do app, que usava o nome `dataUrl`.

Complete os botões e copie o `Collection.css`.

### 11.5 Ligar no `App`

```jsx
const colecao = useCollection();

// no ResultStage:
estaGuardado={colecao.estaGuardado}
onGuardar={colecao.guardar}

// depois do div.studio:
<Collection itens={colecao.itens} carregando={colecao.carregando} erro={colecao.erro} onRemover={colecao.remover} />
```

✅ **Checkpoint:** guarde uma variação: o marcador fica preenchido e ela aparece em "Sua coleção". Recarregue a página: continua lá. No DevTools, abra **Application → IndexedDB → araink → colecao** e veja o objeto salvo. Exclua pela lixeira (com confirmação).

---

## Peça 12 — Exemplos: galeria e script Node

### 12.1 `ExampleGallery`

Seis desenhos prontos, em `public/exemplos/`, servem de ponto de partida:

```jsx
import { LuArrowUp } from "react-icons/lu";
import { EXAMPLES, FINISHES, STYLES, findById } from "../../config/tattooOptions";
import "./ExampleGallery.css";

function ExampleGallery({ onUsar }) {
  return (
    <section className="examples" aria-labelledby="exemplos-titulo">
      <div className="section-head">
        <h2 className="section-title" id="exemplos-titulo">Exemplos de flash</h2>
        <p className="section-hint">Seis desenhos em estilos diferentes. Escolha um como ponto de partida e mude o que quiser.</p>
      </div>

      <ul className="examples-grid">
        {EXAMPLES.map((exemplo) => {
          const estilo = findById(STYLES, exemplo.estilo);
          const acabamento = findById(FINISHES, exemplo.acabamento);
          return (
            <li key={exemplo.id} className="example-card">
              <div className="example-paper">
                <img src={exemplo.src} alt={`Exemplo ${estilo.nome}: ${exemplo.ideia}`} loading="lazy" />
              </div>
              <div className="example-body">
                <p className="example-style">{estilo.nome}<span>{acabamento.nome}</span></p>
                <p className="example-idea">{exemplo.ideia}</p>
                <button type="button" className="btn btn-sm" onClick={() => onUsar(exemplo)}>
                  <LuArrowUp aria-hidden="true" /> Usar esta ideia
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ExampleGallery;
```

> 🤔 **Por que `src: "/exemplos/..."` e não `import`?** Arquivos em `public/` são servidos **como estão**, na raiz do site. Funciona bem para arquivos que um script externo vai sobrescrever.

### 12.2 "Usar esta ideia" no `App`

Aqui fica claro por que o estado mora no `App`: a galeria muda as escolhas do formulário.

```jsx
const estudioRef = useRef(null);
const ideiaRef = useRef(null);

const usarExemplo = (exemplo) => {
  const { ideia, estilo, linha, acabamento, detalhe, formato } = exemplo;
  mudar({ ideia, estilo, linha, acabamento, detalhe, formato });
  estudioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  ideiaRef.current?.focus({ preventScroll: true });
};
```

- Desestruturamos só os campos de escolha (o exemplo tem também `id` e `src`, que não fazem parte de `settings`).
- Rolamos até o estúdio e colocamos o **foco** no campo da ideia. O `ideiaRef` é passado ao `TattooForm` pela prop `ideaRef` e chega ao `<textarea ref={ideaRef}>`.

O `App.jsx` final fica assim (resumido):

```jsx
<PageLayout label="..." description="...">
  <div className="studio" ref={estudioRef}>
    <section className="studio-form" aria-labelledby="estudio-titulo">
      <h2 className="section-title" id="estudio-titulo">Estúdio</h2>
      <TattooForm settings={settings} onChange={mudar} onSubmit={gerar}
                  onStop={gerador.parar} gerando={gerador.gerando} ideaRef={ideiaRef} />
    </section>
    <div className="studio-stage" ref={bancadaRef}>
      <ResultStage /* ...todas as props... */ />
    </div>
  </div>
  <ExampleGallery onUsar={usarExemplo} />
  <Collection /* ... */ />
</PageLayout>
```

Copie as 6 imagens de `public/exemplos/` do repositório (ou gere as suas, a seguir).

### 12.3 `scripts/gerar-exemplos.mjs` — reaproveitando o código no Node

Este script gera as imagens dos exemplos com **os mesmos prompts do app**. Ele roda no **Node**, fora do navegador. Os pontos que valem a pena entender:

**Reaproveitar o código do app:**

```js
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { EXAMPLES, FORMATS, findById } from "../src/config/tattooOptions.js";
import { buildTattooPrompt } from "../src/services/promptBuilder.js";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const PAUSA_MS = 3000; // folga entre uma imagem e outra
```

É por isso que `promptBuilder.js` e `tattooOptions.js` **não** usam nada do Vite (`import.meta.env`) nem do React: são JavaScript puro, que roda em qualquer lugar.

**Ler o `.env.local` à mão:** o Node não conhece o `import.meta.env` do Vite, então o script lê o arquivo linha a linha com uma expressão regular:

```js
async function lerEnv() {
  const env = {};
  for (const arquivo of [".env", ".env.local"]) {
    try {
      const texto = await readFile(join(RAIZ, arquivo), "utf8");
      for (const linha of texto.split(/\r?\n/)) {
        const achou = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
        if (achou) env[achou[1]] = achou[2].replace(/^["']|["']$/g, "");
      }
    } catch {
      // arquivo não existe: segue
    }
  }
  return { ...env, ...process.env };
}
```

**Gerar e gravar:** as funções `gerarOpenAI` e `gerarGemini` fazem a mesma chamada dos services, mas devolvem um `Buffer` (o "arquivo" binário do Node) a partir do base64:

```js
return Buffer.from(base64, "base64");
```

**O laço principal** escolhe os exemplos (todos ou os ids passados na linha de comando), gera um por vez e grava em `public/exemplos/`:

```js
const pedidos = process.argv.slice(2);
const exemplos = pedidos.length ? EXAMPLES.filter((exemplo) => pedidos.includes(exemplo.id)) : EXAMPLES;

for (const [indice, exemplo] of exemplos.entries()) {
  const prompt = buildTattooPrompt(exemplo);
  const formato = findById(FORMATS, exemplo.formato);
  const destino = join(RAIZ, "public", exemplo.src);
  try {
    await writeFile(destino, await gerar({ env, prompt, formato }));
    console.log(`✅ ${exemplo.id} -> public${exemplo.src}`);
  } catch (erro) {
    falhas++;
    console.error(`❌ ${exemplo.id}: ${erro.message}`);
    if (erro.parar) process.exit(1);   // chave errada, sem crédito...: não adianta seguir
  }
  if (indice < exemplos.length - 1) await new Promise((r) => setTimeout(r, PAUSA_MS));
}
```

Copie o script completo do repositório e leia-o com calma: é um ótimo exemplo de "mesma lógica, outro ambiente".

```bash
npm run exemplos                    # gera os 6 (custa 6 imagens)
npm run exemplos -- aquarela-pena   # gera só um
```

✅ **Checkpoint:** a galeria mostra os 6 exemplos. "Usar esta ideia" preenche o formulário, rola até o estúdio e coloca o cursor na ideia.

---

## Peça 13 — Lint, build, segurança e deploy

### 13.1 Conferir e gerar o build

```bash
npm run lint
npm run build
npm run preview
```

O `build` cria a pasta `dist/` otimizada; o `preview` a serve localmente para você testar exatamente o que vai para o ar.

### 13.2 🔐 Antes de publicar: entenda o risco

> ⚠️ **Tudo que começa com `VITE_` é embutido no JavaScript do site na hora do build.** No `npm run dev` só você acessa. Mas, **no site publicado, qualquer visitante consegue ver a sua chave** no DevTools (aba **Network**, cabeçalho `Authorization` ou `x-goog-api-key`) e **gastar o seu crédito**.

| | OpenAI | Gemini |
|---|---|---|
| Restringir a chave por **site** | ❌ Não existe | ✅ HTTP referrers (proteção fraca) |
| Restringir a chave por **API** | ✅ Chave *Restricted* só com Images | ✅ Só a Generative Language API |
| Limitar o gasto | ✅ Limite mensal do projeto + crédito sem recarga | ⚠️ Alerta de orçamento (avisa, não bloqueia) |

**Recomendação:** use o AraInk **localmente**. Para publicar para outras pessoas, a chave precisa sair do navegador: uma **função serverless** (por exemplo, uma *Vercel Function* em `api/imagem.js`) guarda a chave **sem** o prefixo `VITE_`, e o React chama `/api/imagem`. Uma **função serverless** é um pedacinho de código de back-end que roda na nuvem só quando chamado, sem você manter um servidor ligado. Nesse cenário, só o `imageService.js` mudaria (graças à fachada!).

### 13.3 Deploy na Vercel (se decidir publicar)

1. Suba o projeto para o GitHub (confira que o `.env.local` **não** foi junto).
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório (preset **Vite**).
3. Em **Environment Variables**, cadastre:

   | Key | Value |
   |---|---|
   | `VITE_IMAGE_PROVIDER` | `openai` ou `gemini` |
   | `VITE_OPENAI_API_KEY` | `SUA_CHAVE_AQUI` (se usar o GPT Image) |
   | `VITE_GEMINI_API_KEY` | `SUA_CHAVE_AQUI` (se usar o Gemini) |

4. Clique em **Deploy**. Com o Gemini, adicione o endereço publicado às restrições de site da chave.

> ⚠️ As variáveis `VITE_*` entram **na hora do build**: se trocar alguma, faça um **Redeploy**.

> 🤔 **Não precisa de `vercel.json`**: o AraInk tem uma página só, sem rotas.

✅ **Checkpoint final:** o site abre na URL da Vercel e gera tatuagens.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre sem erros no console.
- [ ] O tema claro/escuro alterna, persiste e não "pisca" ao recarregar; sem escolha salva, segue o sistema.
- [ ] Sem chave: aviso amarelo e botão de gerar desabilitado.
- [ ] O botão de gerar só libera com a ideia escrita; o contador de caracteres funciona.
- [ ] Escolher um estilo ajusta traço e acabamento sugeridos; os filtros escondem estilos.
- [ ] As setas do teclado trocam as opções de cada grupo.
- [ ] Ctrl+Enter na ideia gera.
- [ ] Com 4 variações na OpenAI, duas aparecem "Na fila" e começam depois.
- [ ] "Parar" cancela as que estão desenhando.
- [ ] Baixar salva `araink-<estilo>-<ideia>.png`.
- [ ] Ajustar cria uma nova versão; "Desfazer ajuste" volta à anterior.
- [ ] "Ver o prompt enviado" mostra o prompt e "Copiar prompt" funciona.
- [ ] Guardar leva a imagem para a coleção, que sobrevive a um recarregamento.
- [ ] Excluir pede confirmação.
- [ ] "Usar esta ideia" preenche o formulário e foca a ideia.
- [ ] No celular (ou janela estreita), gerar rola até a bancada.
- [ ] `npm run lint` e `npm run build` passam.

---

## 🚀 Desafios para ir além

1. **Novo estilo:** adicione "Tribal" ao `STYLES` (com `prompt`, `categoria` e `sugestao`) e desenhe a miniatura dele no `StyleArt`. Repare que nenhum componente precisa mudar.
2. **Histórico de prompts:** guarde no `localStorage` as últimas 5 ideias usadas e mostre-as como chips abaixo das sugestões.
3. **Comparar versões:** no `ResultCard`, deixe navegar entre todas as versões de um cartão (setas ◀ ▶) em vez de só desfazer a última.
4. **Exportar a coleção:** um botão que baixa um `.json` com todos os itens (ideia, estilo, prompt e imagem) e outro que importa esse arquivo.
5. **Back-end seguro:** crie uma Vercel Function `api/imagem.js` que recebe `{ prompt, formato }`, chama a OpenAI com a chave guardada no servidor e devolve o data URL. Altere só o `imageService.js` para chamar `/api/imagem`.
6. **Contador de gasto:** estime o custo da sessão (nº de imagens × preço aproximado da qualidade escolhida) e mostre na bancada.

---

## 📚 Glossário rápido

| Termo | Explicação curta |
|---|---|
| **Componente** | Função que devolve JSX; uma peça reutilizável da tela |
| **Props / children** | Dados que o pai passa ao filho / o conteúdo escrito entre as tags do componente |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **`useEffect`** | Código que roda depois de desenhar (buscar dados, ouvir eventos) e pode limpar depois |
| **`useRef`** | Caixinha para um valor ou elemento do DOM que não causa nova renderização |
| **`useCallback`** | Memoriza uma função entre renderizações |
| **`useId`** | Gera ids únicos para ligar `label`/`input` ou máscaras SVG |
| **Levantar o estado** | Mover um estado para o pai comum quando vários filhos precisam dele |
| **Componente controlado** | Componente cujo valor vem das props/estado do pai, não dele mesmo |
| **Render props** | Passar uma função como prop para o filho decidir o que desenhar |
| **Hook próprio** | Função `useAlgo` que reaproveita lógica com hooks |
| **`fetch` / `async-await`** | Requisição HTTP / jeito legível de esperar Promises |
| **`AbortController`** | Permite cancelar um `fetch` (botão Parar, tempo limite) |
| **`FormData` / multipart** | Formato para enviar arquivos numa requisição |
| **base64 / data URL** | Imagem codificada como texto / `data:image/png;base64,...`, usável no `<img src>` |
| **Variável de ambiente** | Configuração fora do código; no Vite só as `VITE_*` chegam (e ficam visíveis) no navegador |
| **IndexedDB** | Banco de dados do navegador para objetos grandes |
| **Função serverless** | Código de back-end que roda na nuvem sob demanda (ex.: Vercel Functions) |
| **Fachada (Facade)** | Um módulo que esconde vários outros atrás de uma interface simples |
| **Lint / Build / Deploy** | Verificar o código / gerar a versão otimizada / publicar |

### Referências oficiais

- React: <https://react.dev/learn>
- Vite (variáveis de ambiente): <https://vite.dev/guide/env-and-mode>
- React Icons: <https://react-icons.github.io/react-icons/>
- OpenAI, geração de imagens: <https://platform.openai.com/docs/guides/image-generation>
- Gemini, geração de imagens: <https://ai.google.dev/gemini-api/docs/image-generation>
- MDN `AbortController`: <https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController>
- MDN `FormData`: <https://developer.mozilla.org/pt-BR/docs/Web/API/FormData>
- MDN IndexedDB: <https://developer.mozilla.org/pt-BR/docs/Web/API/IndexedDB_API>
- MDN `<details>`: <https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/details>
- Vercel + Vite: <https://vercel.com/docs/frameworks/frontend/vite>
- Vercel Functions: <https://vercel.com/docs/functions>

Boa tattoo! 🖋️
