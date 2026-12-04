# 🧱 Tutorial: construindo o CrossPointSyncAPI passo a passo

> Você vai construir, do zero, uma estante **"O que estou lendo"**: um app React que entra na sua conta do **crosspoint-sync** (servidor de sincronização compatível com o KOReader) e mostra o progresso de cada livro em todos os seus aparelhos (CrossPoint, KOReader e até Kindle), com abas, busca, capas, painel por aparelho e tema claro/escuro.

Pense neste tutorial como uma caixa de **peças de LEGO**: a mesa começa vazia e você encaixa **uma peça de cada vez**, conferindo cada encaixe num ✅ **Checkpoint**. No fim, você terá exatamente o projeto do repositório.

> 💡 **Combinado:** digite o código você mesmo. Se travar, compare com o arquivo final, mas só depois de tentar.

> 📖 **Não tem um leitor CrossPoint/KOReader?** Sem problema! O app tem um **modo demonstração** com dados de exemplo. Dá para fazer o tutorial inteiro só com ele.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** 100% front-end (sem servidor próprio) e publicá-lo no **GitHub Pages**.
- Organizar o código em camadas: **config → utils → service → hooks → componentes**.
- **Componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`), `useMemo`, `useCallback` e `useRef`.
- Criar **hooks personalizados** (`useSession`, `useLibrary`, `useTheme`).
- Chamar uma API REST com `fetch`, **cabeçalhos de autenticação**, **timeout**, **cancelamento** (`AbortController`) e **paginação por cursor**.
- Entender **CORS** e por que este projeto não precisa de backend.
- Guardar coisas no **`localStorage`** com segurança.
- Montar **tema claro/escuro** sem "piscar" ao carregar.
- Usar o elemento nativo **`<dialog>`** para um painel modal acessível.
- Formatar textos em português com **`Intl`** ("há 2 horas", "49%").

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | roda o Vite | [nodejs.org](https://nodejs.org) — `node -v` |
| **Editor** (VS Code) | escrever código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Conta no crosspoint-sync** (opcional) | ver a SUA estante | a mesma conta que o seu leitor usa para sincronizar, no servidor hospedado `https://sync.crosspointreader.com` ou num servidor próprio ([README do servidor](https://github.com/crosspoint-reader/crosspoint-sync#run-it)) |
| **Conta no GitHub** (opcional) | publicar no GitHub Pages | [github.com](https://github.com) |

> ✅ **Não há chave de API nem `.env`** neste projeto: cada pessoa entra com a própria conta.

---

## 🗺️ Mapa das peças

```text
Peça 1  — Projeto Vite + React do zero (base "./", fontes, limpeza)
Peça 2  — index.css: temas claro e escuro com variáveis + classes reutilizáveis
Peça 3  — Tema sem piscar: script no index.html + useTheme + ThemeToggle
Peça 4  — PageLayout: a moldura (faixa verde com o botão de tema)
Peça 5  — crosspointConfig.js: servidor, rotas, abas e chaves
Peça 6  — utils: storage.js, md5.js e format.js
Peça 7  — crosspointService.js: conversando com a API (auth, timeout, cursor)
Peça 8  — useSession: entrar, modo demonstração e sair
Peça 9  — LoginForm: o formulário de entrada
Peça 10 — demoLibrary.js + useLibrary: carregar a estante
Peça 11 — BookCover e BookCard: o livro na estante
Peça 12 — Bookshelf: resumo, abas com contagem, busca sem acento e grade
Peça 13 — BookDetails: painel <dialog> com a posição em cada aparelho
Peça 14 — Acabamento visual (CSS dos componentes)
Peça 15 — Deploy no GitHub Pages
```

Árvore final:

```text
CrossPointSyncAPI/
├── public/pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/   ├── ThemeToggle/   ├── LoginForm/
│   │   ├── Bookshelf/    ├── BookCard/      ├── BookCover/
│   │   └── BookDetails/        (cada pasta: Componente.jsx + Componente.css)
│   ├── config/crosspointConfig.js
│   ├── data/demoLibrary.js
│   ├── hooks/useSession.js  useLibrary.js  useTheme.js
│   ├── services/crosspointService.js
│   ├── utils/md5.js  format.js  storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

Como os dados viajam (sem servidor próprio!):

```text
Navegador (React) ──GET + x-auth-user / x-auth-key──▶ crosspoint-sync
   /users/auth               confere a conta
   /api/v1/progress          livros + progresso (mais recente de cada)
   /api/v1/progress/{doc}    posição em cada aparelho
   /api/v1/stats/activity    páginas lidas
```

> 🤔 **Por que não precisa de backend aqui, se no CanvasAPI precisou?** Dois motivos: (1) não existe **chave secreta do app** para esconder; cada usuário digita a própria senha; (2) o crosspoint-sync **libera CORS** para `/users/*` e `/api/v1/*`. **CORS** é a regra do navegador que só deixa uma página ler respostas de **outro domínio** se esse domínio autorizar. Como ele autoriza, o React pode chamá-lo direto.

---

## Peça 1 — Criando o projeto do zero

```bash
npm create vite@latest CrossPointSyncAPI -- --template react
cd CrossPointSyncAPI
npm install
npm install react-icons
npm install -D gh-pages
```

| Pacote | Para que serve |
| --- | --- |
| `react`, `react-dom` | a biblioteca de interface e a ponte com o navegador |
| `react-icons` | ícones como componentes (livro, Amazon, tablet, sol/lua...) |
| `gh-pages` (dev) | publica a pasta `dist/` na branch `gh-pages` do GitHub |

`-D` instala como **dependência de desenvolvimento**: só é usada no seu computador, não vai para o site.

No `package.json`, troque o nome para `"crosspoint-sync-api"` e adicione o script `deploy`:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "deploy": "vite build && gh-pages -d dist"
}
```

Versões principais do projeto final: `react ^19.2`, `react-icons ^5.7`, `vite ^8.3`, `gh-pages ^6.3`.

### `vite.config.js`

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Projeto 100% front-end: não há pasta api/ nem servidor.
export default defineConfig({
  plugins: [react()],
  base: "./",
});
```

> 🤔 **Por que `base: "./"`?** No GitHub Pages o site fica numa **subpasta** (`https://seu-usuario.github.io/CrossPointSyncAPI/`). Com caminhos relativos (`./`), os arquivos do build são encontrados em qualquer subpasta.

### Limpeza

Apague `src/App.css`, o conteúdo de `src/assets/` e `public/vite.svg`. Coloque `pucminas-logo.png` em `src/assets/images/` e em `public/`.

### `index.html` (primeira versão)

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="./pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>CrossPoint Sync API - React</title>
```

Repare no `./pucminas-logo.png` (relativo, por causa do GitHub Pages) e no `color-scheme`, que avisa o navegador que a página tem tema claro e escuro.

Duas fontes do Google Fonts: **Montserrat** (interface) e **Literata** (títulos de livros, desenhada para leitura em tela):

```html
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,500;7..72,600&family=Montserrat:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

O `src/main.jsx` fica como o template gera (com `StrictMode`, `createRoot` e o import do `index.css`). E um `App.jsx` provisório:

```jsx
function App() {
  return <h1>Olá, estante!</h1>;
}

export default App;
```

> 🧠 **Componente** = função que devolve um pedaço de tela em **JSX**. Nome com maiúscula; `class` vira `className`.

### ✅ Checkpoint 1

`npm run dev` → `http://localhost:5173` mostra "Olá, estante!".

---

## Peça 2 — `index.css`: dois temas e peças reutilizáveis

O visual imita uma **encadernação de livro**: tecido verde com filete dourado.

### 2.1 Tema claro

```css
* { margin: 0; padding: 0; box-sizing: border-box; }

:root {
  color-scheme: light;

  --font-body: "Montserrat", "Segoe UI", system-ui, sans-serif;
  --font-book: "Literata", Georgia, "Times New Roman", serif;

  --brand: #2f5d50;
  --brand-deep: #1a3a31;
  --title: #1d3d34;

  /* Dourado do filete */
  --foil: #b8923a;
  --foil-text: #8a6a1f;

  /* Faixa do topo e botão principal */
  --hero-from: #142e27;
  --hero-to: #2f5d50;
  --primary: #2f5d50;
  --on-primary: #ffffff;

  /* Selo do Kindle */
  --kindle-bg: #fff1d6;
  --kindle-text: #8a4b00;

  --background: #eef2f0;
  --foreground: #18211e;
  --muted: #5d6a65;
  --border: #dde5e1;
  --surface: #ffffff;
  --track: #e3e9e6;
  /* ...e mais: --brand-tint, --foil-bright, --primary-hover, --border-strong,
     --surface-muted, --input-background, --placeholder, --glow-1/2,
     --shadow-card, --focus-ring, --error-*, --success-*, --radius */
}
```

### 2.2 Tema escuro: as **mesmas variáveis**, outros valores

```css
:root[data-theme="dark"] {
  color-scheme: dark;

  --brand: #8cc4b2;
  --title: #e6efe9;
  --foil: #d4b062;
  --primary: #8cc4b2;
  --on-primary: #0d1f1a;
  --background: #0f1513;
  --foreground: #e3e9e6;
  --surface: #161e1b;
  /* ...redefina todas as outras com tons escuros (veja o arquivo final) */
}
```

> 🤔 **Este é o grande truque do tema escuro.** Os componentes **nunca** usam cores diretas, só variáveis (`color: var(--foreground)`). Para trocar o tema, basta mudar o atributo `data-theme` do `<html>`: todas as variáveis mudam juntas e a página inteira acompanha.

### 2.3 Classes reutilizáveis

Ainda no `index.css`, crie classes usadas por vários componentes (detalhes no arquivo final):

| Classe | Para quê |
| --- | --- |
| `.sr-only` | texto só para leitores de tela (invisível na tela) |
| `.section-title` | títulos de seção (fonte Literata) |
| `.field`, `.check` | campos de formulário e checkbox |
| `.btn`, `.btn-primary`, `.btn-ghost` | botões |
| `.spin` | ícone girando (animação) |
| `.alert`, `.alert-error` | mensagens de erro |
| `.progress`, `.progress-fill` | barra de progresso de leitura |
| `.kindle-chip` | o selinho "Kindle" |

O `body` usa `var(--font-body)`, `var(--foreground)` e um fundo com dois `radial-gradient` (`--glow-1` e `--glow-2`) sobre `var(--background)`. Feche com media queries para telas pequenas e `@media (prefers-reduced-motion: reduce)` (desliga animações para quem pediu no sistema).

---

## Peça 3 — Tema sem "piscar"

### 3.1 O problema

Se o tema só for aplicado quando o React carregar, quem usa tema escuro vê a página **branca por um instante** e depois escura. Feio! A solução é aplicar o tema **antes** do React, com um script pequenininho direto no `<head>` do `index.html` (logo depois do `<title>`):

```html
<script>
  (function () {
    var tema = null;
    try {
      tema = localStorage.getItem("crosspoint:theme");
    } catch (e) {}
    if (tema !== "light" && tema !== "dark") {
      tema = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.documentElement.dataset.theme = tema;
  })();
</script>
```

- Lê a escolha salva; se não houver, segue o tema do sistema operacional (`prefers-color-scheme`).
- `document.documentElement.dataset.theme = tema` escreve `data-theme="dark"` no `<html>`.
- O `try/catch` existe porque o `localStorage` pode estar bloqueado (aba anônima de alguns navegadores).

### 3.2 `storage.js` (primeira parte)

Antes do hook, precisamos ler/gravar no `localStorage` com segurança. Crie `src/utils/storage.js`. Por enquanto, a chave pode ficar fixa; na Peça 5 vamos buscá-la da config:

```js
function ler(chave) {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave, valor) {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
  } catch {
    // sem localStorage: segue só em memória
  }
}

export function getSavedTheme() {
  const tema = ler("crosspoint:theme");
  return tema === "light" || tema === "dark" ? tema : null;
}

export function saveTheme(tema) {
  gravar("crosspoint:theme", tema);
}
```

> 🧠 **`localStorage`** guarda textos no navegador, por site, e eles sobrevivem ao recarregar a página. Mas pode falhar (modo privado, cota cheia), e um erro ali **não pode quebrar o app**. Por isso tudo passa por `try/catch`.

### 3.3 O hook `useTheme`

> 🧠 **Hook personalizado** é uma função que começa com `use` e usa outros hooks. Empacota uma lógica para qualquer componente reaproveitar.

Crie `src/hooks/useTheme.js`:

```js
import { useCallback, useEffect, useState } from "react";
import { getSavedTheme, saveTheme } from "../utils/storage";

export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  );
```

> 🧠 **`useState`** guarda um valor entre os desenhos; mudar com `setTheme` redesenha. A função `() => ...` é o **valor inicial preguiçoso**: só roda na primeira vez. Aqui ele lê o tema que o script do `index.html` já aplicou.

Dois efeitos:

```js
  // 1. Sempre que o tema mudar, escreve no <html>
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // 2. Sem escolha salva, acompanha o tema do sistema
  useEffect(() => {
    const sistemaEscuro = window.matchMedia("(prefers-color-scheme: dark)");
    const aoMudar = (evento) => {
      if (!getSavedTheme()) setTheme(evento.matches ? "dark" : "light");
    };
    sistemaEscuro.addEventListener("change", aoMudar);
    return () => sistemaEscuro.removeEventListener("change", aoMudar);
  }, []);
```

> 🧠 **`useEffect(fn, deps)`** roda `fn` depois do desenho, e de novo sempre que algo em `deps` mudar. Com `[]`, roda uma vez. A função **devolvida** é a "faxina": aqui ela remove o ouvinte de evento quando o componente sai da tela.

E a ação de alternar:

```js
  const toggleTheme = useCallback(() => {
    const proximo = theme === "dark" ? "light" : "dark";
    saveTheme(proximo);
    setTheme(proximo);
  }, [theme]);

  return { theme, toggleTheme };
}
```

> 🧠 **`useCallback`** devolve **a mesma função** entre desenhos (enquanto `theme` não mudar). Evita recriar funções à toa e é importante quando a função vira dependência de outro efeito (veremos isso no `useLibrary`).

### 3.4 O botão `ThemeToggle`

`src/components/ThemeToggle/ThemeToggle.jsx`:

```jsx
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

O botão só tem ícone, então o `aria-label` é obrigatório para leitores de tela. O `ThemeToggle.css` faz um botão redondo, semitransparente, que fica no canto da faixa do topo.

---

## Peça 4 — `PageLayout`: a moldura

`src/components/PageLayout/PageLayout.jsx`:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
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
      <ThemeToggle />
    </header>

    <section className="page-intro">
      <span className="page-label">PUC Minas</span>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" aria-hidden="true" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">Projeto didático · PUC Minas · React + Vite + crosspoint-sync</footer>
  </div>
);

export default PageLayout;
```

> 🧠 **Props**: os "atributos" do componente. `icon: Icon` renomeia para maiúscula (o JSX só trata como componente o que começa com maiúscula). **`children`** é tudo que fica entre `<PageLayout>` e `</PageLayout>`. `{x && <Algo />}` é **renderização condicional**.

No `PageLayout.css`, a `.page-hero` usa `linear-gradient(var(--hero-from), var(--hero-to))` (o "tecido verde") com um filete em `var(--foil)` (dourado). Os detalhes estão no arquivo final.

No `App.jsx`:

```jsx
import { LuBookOpenText } from "react-icons/lu";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={LuBookOpenText}
      brand="CrossPoint Sync"
      title="O que estou lendo"
      description="Sua estante a partir do crosspoint-sync: o progresso de cada livro no CrossPoint, no KOReader e no Kindle, juntos em um lugar só."
    >
      <p>Aqui vai entrar a estante.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 4

Aparece o cartão com a faixa verde, o título e o botão 🌙. Clique nele: a página fica escura. **Recarregue (F5)**: continua escura, **sem piscar branco**. 🎉

---

## Peça 5 — `crosspointConfig.js`

Todas as configurações num lugar só. `src/config/crosspointConfig.js`:

```js
const CROSSPOINT_CONFIG = {
  // Servidor hospedado oficial (pode ser trocado no formulário)
  DEFAULT_SERVER: "https://sync.crosspointreader.com",

  // Rotas usadas (todas GET, autenticadas com x-auth-user / x-auth-key)
  ROUTES: {
    AUTH: "/users/auth",
    PROGRESS: "/api/v1/progress",
    DEVICES: (documento) => `/api/v1/progress/${encodeURIComponent(documento)}`,
    ACTIVITY: "/api/v1/stats/activity",
  },

  PAGE_LIMIT: 200, // livros por página (máximo do servidor: 500)
  MAX_PAGES: 10,   // limite de segurança de páginas em sequência
  TIMEOUT: 15000,  // ms por requisição
```

Repare que `DEVICES` é uma **função**: a rota depende de qual livro (`documento`). `encodeURIComponent` protege a URL.

```js
  // O conector Kindle grava o progresso como um "aparelho" com este id
  KINDLE_DEVICE_ID: "kindle",

  // Abas da estante. "status" vem pronto do servidor.
  TABS: [
    { id: "reading", label: "Lendo agora" },
    { id: "paused", label: "Pausados" },
    { id: "finished", label: "Concluídos" },
    { id: "dnf", label: "Abandonados" },
    { id: "all", label: "Todos" },
  ],

  // Chaves do localStorage. A do tema também é usada no index.html.
  STORAGE_KEYS: {
    THEME: "crosspoint:theme",
    SESSION: "crosspoint:session",
  },
};

export default CROSSPOINT_CONFIG;
```

Agora volte ao `storage.js` e troque as strings fixas pelas da config:

```js
import CROSSPOINT_CONFIG from "../config/crosspointConfig";

const { THEME, SESSION } = CROSSPOINT_CONFIG.STORAGE_KEYS;
// getSavedTheme usa ler(THEME); saveTheme usa gravar(THEME, tema)
```

> ⚠️ **Erro comum:** a chave `"crosspoint:theme"` aparece em **dois** lugares (config e script do `index.html`, que roda antes do JS do app e não consegue importar nada). Se mudar uma, mude a outra.

---

## Peça 6 — Utilitários: sessão salva, MD5 e formatação

### 6.1 Sessão no `storage.js`

Acrescente ao `storage.js`:

```js
/** Sessão salva: { server, user, key }. A key é o MD5 da senha, nunca a senha. */
export function getSavedSession() {
  try {
    const sessao = JSON.parse(ler(SESSION));
    if (sessao?.server && sessao?.user && /^[0-9a-f]{32}$/.test(sessao?.key)) return sessao;
  } catch {
    // JSON inválido: ignora
  }
  return null;
}

export function saveSession(sessao) {
  gravar(SESSION, sessao ? JSON.stringify(sessao) : null);
}
```

O `localStorage` só guarda texto, por isso `JSON.stringify` para salvar e `JSON.parse` para ler. A validação (`/^[0-9a-f]{32}$/` = 32 caracteres hexadecimais) descarta lixo ou dados antigos.

### 6.2 `md5.js`: a "senha" que o protocolo exige

O crosspoint-sync usa o mesmo login do **KOReader** (protocolo **KOSync**):

```text
x-auth-user: <usuário>
x-auth-key:  <MD5 em hexadecimal da senha>
```

> 🧠 **O que é MD5?** Uma **função de hash**: transforma qualquer texto num código de 32 caracteres, sempre o mesmo para a mesma entrada, e sem como "voltar" ao texto original. `md5("abc")` é sempre `900150983cd24fb0d6963f7d28e17f72`.
>
> ⚠️ MD5 é **antigo e inseguro** para guardar senhas. Ele está aqui só porque é o formato que o protocolo KOSync exige. Para essa API, o MD5 funciona **como se fosse a própria senha**. Use uma senha exclusiva para a sincronização.

O navegador tem criptografia embutida (`crypto.subtle`), mas **não oferece MD5**. Por isso o projeto traz `src/utils/md5.js`, uma implementação em JavaScript puro do algoritmo oficial (RFC 1321), com cerca de 70 linhas.

Como é um algoritmo matemático padronizado (não há "decisões de projeto" a tomar), **copie o arquivo do repositório** e leia com atenção os comentários. O formato que importa para o resto do app é:

```js
export default function md5(texto) {
  // 1. Texto → bytes (TextEncoder, UTF-8)
  // 2. Preenchimento: 0x80, zeros e o tamanho em bits no fim
  // 3. Processa blocos de 64 bytes em 64 rodadas (tabelas S e K)
  // 4. Junta os 4 números finais em hexadecimal
  return "…32 caracteres hex…";
}
```

> 💡 **Curiosidade:** a tabela `K` é calculada com `Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32)`. Sim, o MD5 usa o **seno** para gerar suas constantes!

### ✅ Checkpoint 6.2

No console do navegador (com o `npm run dev` rodando) ou num `console.log` temporário:

```js
import md5 from "./utils/md5";
console.log(md5(""));    // d41d8cd98f00b204e9800998ecf8427e
console.log(md5("abc")); // 900150983cd24fb0d6963f7d28e17f72
```

Se bater com os valores acima (os "vetores de teste" oficiais), o seu MD5 está certo.

### 6.3 `format.js`: textos em português

Crie `src/utils/format.js`. Começe pelos formatadores do `Intl` (criados uma vez só, fora das funções, porque criá-los é caro):

```js
import CROSSPOINT_CONFIG from "../config/crosspointConfig";

const relativo = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
const numero = new Intl.NumberFormat("pt-BR");
const data = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" });
```

"Há quanto tempo" a partir de um timestamp em **segundos** (formato do servidor):

```js
export function haQuantoTempo(timestamp) {
  if (!timestamp) return "";
  const segundos = timestamp - Date.now() / 1000;
  const passos = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.35, "week"],
    [12, "month"],
    [Infinity, "year"],
  ];
  let valor = segundos;
  for (const [tamanho, unidade] of passos) {
    if (Math.abs(valor) < tamanho) return relativo.format(Math.round(valor), unidade);
    valor /= tamanho;
  }
  return "";
}
```

A ideia: começa em segundos; se passou de 60, divide e tenta minutos; se passou de 60, horas... até achar a unidade certa. O `Intl.RelativeTimeFormat` escreve "há 2 horas", "ontem" (`numeric: "auto"`), "há 3 semanas".

Porcentagem que **nunca mostra 100% antes da hora**:

```js
export function formatarPorcentagem(p) {
  const valor = Math.max(0, Math.min(1, p ?? 0)) * 100;
  return `${valor >= 99.5 && valor < 100 ? 99 : Math.round(valor)}%`;
}
```

E as outras (veja o arquivo final):

- `formatarData(timestamp)` e `formatarNumero(n)`.
- `paginaAtual(livro)`: `Math.round(percentage × page_count)` (no mínimo 1), ou `null` se não houver `page_count`.
- `veioDoKindle(linha)`: `linha?.device_id === CROSSPOINT_CONFIG.KINDLE_DEVICE_ID`.
- `nomeDoAparelho(linha)`: `"Kindle"` se veio do Kindle; senão tira o que está entre parênteses (`"Boox Palma (KOReader)"` → `"Boox Palma"`).
- `tituloDe(livro)`: o título; senão o nome do arquivo sem extensão; senão `Documento a1b2c3d4` (8 primeiros caracteres do hash).

> 💡 Se no seu leitor a opção de **enviar metadados** estiver desligada, o servidor só conhece o hash do livro. É por isso que `tituloDe` tem três níveis de "plano B".

---

## Peça 7 — `crosspointService.js`: conversando com a API

O **serviço** é a única parte do app que faz `fetch`. Componentes e hooks só chamam funções com nomes claros.

### 7.1 Erro próprio, normalização e sessão

```js
import CROSSPOINT_CONFIG from "../config/crosspointConfig";
import md5 from "../utils/md5";

const { ROUTES, TIMEOUT, PAGE_LIMIT, MAX_PAGES } = CROSSPOINT_CONFIG;

export class CrossPointError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "CrossPointError";
    this.status = status;
  }
}

/** Tira espaços e a barra final: "https://x.com/" -> "https://x.com" */
export function normalizarServidor(url) {
  let limpo = url.trim().replace(/\/+$/, "");
  if (limpo && !/^https?:\/\//i.test(limpo)) limpo = `https://${limpo}`;
  return limpo;
}

/** Monta a sessão a partir do formulário. A senha nunca é guardada: só o MD5. */
export function criarSessao({ servidor, usuario, senha }) {
  return {
    server: normalizarServidor(servidor),
    user: usuario.trim(),
    key: md5(senha),
  };
}
```

A "sessão" é só um objeto `{ server, user, key }`. A senha vira MD5 **na hora** e nunca mais é usada.

### 7.2 A função `request`: timeout + cancelamento

> 🧠 **`AbortController`** é o "botão de cancelar" do `fetch`. Vamos usá-lo para duas coisas: **timeout** (desistir depois de 15 s) e **cancelamento** (o usuário fechou o painel antes da resposta chegar).

```js
async function request(sessao, caminho, { signal } = {}) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(new DOMException("timeout", "TimeoutError")), TIMEOUT);
  const cancelar = () => controle.abort(signal.reason);
  signal?.addEventListener("abort", cancelar);
```

- Nosso `controle` pode ser abortado pelo timer **ou** pelo `signal` de quem chamou (que repassamos com o ouvinte `cancelar`).

O `fetch` com os cabeçalhos do KOSync:

```js
  let resposta;
  try {
    resposta = await fetch(`${sessao.server}${caminho}`, {
      headers: {
        "x-auth-user": sessao.user,
        "x-auth-key": sessao.key,
        Accept: "application/json",
      },
      signal: controle.signal,
    });
  } catch (erro) {
    if (signal?.aborted) throw erro;
    if (erro?.name === "TimeoutError" || controle.signal.reason?.name === "TimeoutError") {
      throw new CrossPointError("O servidor demorou demais para responder. Tente de novo.");
    }
    throw new CrossPointError(
      `Não foi possível falar com ${sessao.server}. Confira o endereço e se o servidor libera CORS (CORS_ORIGINS).`
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancelar);
  }
```

> 🧠 **`async`/`await`**: `await` espera a resposta sem travar a página. Erros caem no `catch`. O `finally` roda sempre, para limpar timer e ouvinte.
>
> 🤔 **Por que a mensagem fala de CORS?** Quando o navegador bloqueia por CORS (ou o endereço está errado, ou você está offline), o `fetch` falha **sem dizer o motivo exato**, por segurança. Damos uma dica cobrindo as causas mais comuns.

Por fim, os status HTTP viram mensagens claras:

```js
  if (resposta.status === 401) throw new CrossPointError("Usuário ou senha incorretos.", 401);
  if (resposta.status === 429) throw new CrossPointError("Muitas tentativas seguidas. Espere um minuto e tente de novo.", 429);
  if (resposta.status === 404) {
    throw new CrossPointError(
      "Este servidor não tem a API estendida (/api/v1). Ele precisa ser um crosspoint-sync, não um kosync comum.",
      404
    );
  }
  if (!resposta.ok) throw new CrossPointError(`O servidor respondeu com erro ${resposta.status}.`, resposta.status);
  return resposta.json();
}
```

### 7.3 As funções públicas

```js
/** GET /users/auth: confere usuário e senha. */
export async function autenticar(sessao, opcoes) {
  const dados = await request(sessao, ROUTES.AUTH, opcoes);
  if (dados?.authorized !== "OK") throw new CrossPointError("Usuário ou senha incorretos.", 401);
  return true;
}
```

A lista de livros usa **paginação por cursor**: cada resposta traz `items` e, se houver mais, um `next` (o "marcador de página") para pedir a próxima.

```js
export async function listarLivros(sessao, opcoes) {
  const livros = [];
  let cursor = null;

  for (let pagina = 0; pagina < MAX_PAGES; pagina++) {
    const params = new URLSearchParams({ limit: String(PAGE_LIMIT) });
    if (cursor) params.set("cursor", cursor);
    const dados = await request(sessao, `${ROUTES.PROGRESS}?${params}`, opcoes);
    livros.push(...(dados.items ?? []));
    cursor = dados.next;
    if (!cursor) break;
  }
  return livros;
}
```

`MAX_PAGES` evita um laço infinito se o servidor se comportar mal.

```js
/** GET /api/v1/progress/{document}: a posição salva por cada aparelho. */
export async function listarAparelhos(sessao, documento, opcoes) {
  const dados = await request(sessao, ROUTES.DEVICES(documento), opcoes);
  return dados.devices ?? [];
}

/** GET /api/v1/stats/activity: páginas lidas, livros concluídos e dias de leitura. */
export async function buscarAtividade(sessao, opcoes) {
  const tz = new Date().getTimezoneOffset();
  return request(sessao, `${ROUTES.ACTIVITY}?tz=${tz}`, opcoes);
}
```

O `tz` informa o seu fuso, para o servidor contar "dias de leitura" no seu horário.

---

## Peça 8 — `useSession`: entrar, demonstrar e sair

`src/hooks/useSession.js`:

```js
import { useCallback, useState } from "react";
import { autenticar, criarSessao } from "../services/crosspointService";
import { getSavedSession, saveSession } from "../utils/storage";

export default function useSession() {
  const [sessao, setSessao] = useState(getSavedSession);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState(null);
```

`useState(getSavedSession)` (sem parênteses!) passa a **função** como valor inicial preguiçoso: ela roda uma vez e, se houver sessão lembrada, o usuário já entra direto.

```js
  const entrar = useCallback(async ({ servidor, usuario, senha, lembrar }) => {
    setEntrando(true);
    setErro(null);
    try {
      const nova = criarSessao({ servidor, usuario, senha });
      await autenticar(nova);
      saveSession(lembrar ? nova : null);
      setSessao(nova);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEntrando(false);
    }
  }, []);
```

Só salva no `localStorage` se o usuário marcou **"Lembrar neste navegador"**. Sem isso, a sessão fica só em memória e acaba ao recarregar.

```js
  const entrarDemo = useCallback(() => {
    setErro(null);
    setSessao({ demo: true, user: "demonstração", server: "dados de exemplo" });
  }, []);

  const sair = useCallback(() => {
    saveSession(null);
    setSessao(null);
  }, []);

  return { sessao, entrando, erro, entrar, entrarDemo, sair };
}
```

A sessão de demonstração é marcada com `demo: true`. Os outros hooks vão olhar esse campo para usar dados de exemplo em vez de chamar o servidor.

---

## Peça 9 — `LoginForm`: o formulário de entrada

`src/components/LoginForm/LoginForm.jsx`. Um **único estado** para o formulário inteiro:

```jsx
import { useState } from "react";
import { FaAmazon } from "react-icons/fa";
import { LuBookOpen, LuLogIn } from "react-icons/lu";
import CROSSPOINT_CONFIG from "../../config/crosspointConfig";
import "./LoginForm.css";

function LoginForm({ onEntrar, onDemo, entrando, erro }) {
  const [form, setForm] = useState({
    servidor: CROSSPOINT_CONFIG.DEFAULT_SERVER,
    usuario: "",
    senha: "",
    lembrar: false,
  });

  const mudar = (evento) => {
    const { name, value, type, checked } = evento.target;
    setForm((atual) => ({ ...atual, [name]: type === "checkbox" ? checked : value }));
  };

  const enviar = (evento) => {
    evento.preventDefault();
    if (!entrando) onEntrar(form);
  };
```

> 🧠 **Um `onChange` para todos.** Cada input tem um `name` igual à chave do estado. `[name]: value` (chave calculada) atualiza só aquele campo. Checkbox usa `checked` em vez de `value`.
>
> 🧠 **Imutabilidade:** `{ ...atual, [name]: ... }` cria um **objeto novo**. Nunca altere o estado diretamente.
>
> 🧠 **`setForm((atual) => ...)`** (forma com função) garante que você parte do valor mais recente do estado.

O JSX (inputs **controlados**: `value` vem do estado e `onChange` atualiza):

```jsx
  return (
    <div className="login">
      <form className="login-form" onSubmit={enviar} aria-labelledby="login-titulo">
        <h2 className="section-title" id="login-titulo">Entrar na sua conta de sincronização</h2>
        <p className="login-hint">Use o mesmo usuário e senha configurados no CrossPoint ou no KOReader.</p>

        <label className="field">
          <span>Servidor</span>
          <input name="servidor" type="url" inputMode="url" autoComplete="url" required
            value={form.servidor} onChange={mudar} placeholder="https://sync.crosspointreader.com" />
        </label>

        {/* div.field-row com Usuário (autoComplete="username", autoCapitalize="none", spellCheck="false")
            e Senha (type="password", autoComplete="current-password") */}

        <label className="check">
          <input name="lembrar" type="checkbox" checked={form.lembrar} onChange={mudar} />
          <span>Lembrar neste navegador</span>
        </label>

        {erro && <p className="alert alert-error" role="alert">{erro}</p>}

        <div className="login-actions">
          <button type="submit" className="btn btn-primary" disabled={entrando}>
            <LuLogIn aria-hidden="true" />
            {entrando ? "Entrando…" : "Entrar"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onDemo} disabled={entrando}>
            <LuBookOpen aria-hidden="true" />
            Ver demonstração
          </button>
        </div>
      </form>
```

Os atributos `autoComplete` ajudam o gerenciador de senhas do navegador. O botão de demonstração é `type="button"` para **não** enviar o formulário.

Ao lado do formulário, um `<aside className="login-aside">` explicando o Kindle (ícone `FaAmazon`): o conector **Amazon Kindle** (beta, só leitura) vinculado em *Connected services* no site do servidor, o selo `<span className="kindle-chip">Kindle</span>` e uma nota dizendo que o app manda o MD5 da senha, como o KOReader. Copie o texto do arquivo final.

### Ligando no `App.jsx`

```jsx
import LoginForm from "./components/LoginForm/LoginForm";
import useSession from "./hooks/useSession";

function App() {
  const conta = useSession();

  return (
    <PageLayout /* ...mesmas props... */>
      {conta.sessao ? (
        <p>Entrou como {conta.sessao.user}! <button onClick={conta.sair}>Sair</button></p>
      ) : (
        <LoginForm onEntrar={conta.entrar} onDemo={conta.entrarDemo} entrando={conta.entrando} erro={conta.erro} />
      )}
    </PageLayout>
  );
}
```

### ✅ Checkpoint 9

- **Ver demonstração** → "Entrou como demonstração!". **Sair** volta ao formulário.
- Com uma conta real: senha errada mostra "Usuário ou senha incorretos."; endereço inventado mostra a mensagem de "Não foi possível falar com...".
- Com "Lembrar" marcado, recarregue a página: você continua logado. Abra o DevTools → **Application → Local Storage** e veja que só o **MD5** está salvo, nunca a senha.

---

## Peça 10 — Dados de demonstração e `useLibrary`

### 10.1 `demoLibrary.js`: dados no **mesmo formato** da API

> 🤔 **Por que imitar o formato da API?** Assim o resto do app **não sabe** se os dados são de verdade ou de exemplo. Funciona sem conta, no GitHub Pages, numa apresentação sem internet...

`src/data/demoLibrary.js` começa com os "aparelhos":

```js
const AGORA = Math.floor(Date.now() / 1000);
const HORA = 3600;
const DIA = 24 * HORA;

const KINDLE = { device_id: "kindle", device: "Amazon Kindle (Whispersync)" };
const CROSSPOINT = { device_id: "crossink-a1b2c3", device: "CrossPoint" };
const KOREADER = { device_id: "koreader-boox", device: "Boox Palma (KOReader)" };
```

Os livros numa forma **compacta** (cada linha um array), para não escrever 11 objetos gigantes:

```js
// [documento, título, autor, páginas, status, aparelhos: [aparelho, %, há quanto tempo]]
const LIVROS = [
  ["a1f0c2", "Torto Arado", "Itamar Vieira Junior", 264, "reading", [
    [KINDLE, 0.62, 2 * HORA],
    [CROSSPOINT, 0.58, 1 * DIA],
  ]],
  ["b2e1d3", "Duna", "Frank Herbert", 680, "reading", [
    [CROSSPOINT, 0.31, 5 * HORA],
    [KINDLE, 0.29, 2 * DIA],
  ]],
  // ...mais livros "reading", "finished", "paused" e um "dnf" (veja o arquivo final)
];
```

Depois, funções que **expandem** isso no formato da API:

- `hash(curto)` completa o id até 32 caracteres (`curto.padEnd(32, "0")`), como um hash de verdade.
- `linhas(aparelhos)` transforma cada `[aparelho, %, atrás]` numa linha `{ device_id, device, percentage, progress, position, timestamp }`, ordenada da mais nova para a mais antiga.

E três exportações:

```js
/** Igual ao GET /api/v1/progress: a linha mais nova de cada livro + metadados. */
export const DEMO_ITEMS = LIVROS.map(([doc, title, author, pages, status, aparelhos]) => {
  const [maisNova] = linhas(aparelhos);
  return {
    document: hash(doc),
    title,
    author,
    filename: `${title} - ${author}.epub`,
    status,
    status_at: null,
    cover_url: null, // sem capa: o app desenha uma capa de tecido
    page_count: pages,
    ...maisNova,
  };
}).sort((a, b) => b.timestamp - a.timestamp);
```

- `DEMO_DEVICES`: um objeto `{ hashDoLivro: [linhas] }` (use `Object.fromEntries`), igual ao `GET /api/v1/progress/{document}`.
- `DEMO_ACTIVITY`: `{ pages_total: 3184, books: [...], days: [] }`, um resumo do `GET /api/v1/stats/activity`.

### 10.2 `useLibrary`: carregar a estante

`src/hooks/useLibrary.js`:

```js
import { useCallback, useEffect, useState } from "react";
import { DEMO_ACTIVITY, DEMO_DEVICES, DEMO_ITEMS } from "../data/demoLibrary";
import { buscarAtividade, listarAparelhos, listarLivros } from "../services/crosspointService";

export default function useLibrary(sessao) {
  const [livros, setLivros] = useState([]);
  const [atividade, setAtividade] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [atualizadoEm, setAtualizadoEm] = useState(null);
  const [versao, setVersao] = useState(0);
```

O efeito que busca os dados sempre que a `sessao` (ou a `versao`) muda:

```js
  useEffect(() => {
    if (!sessao) return undefined;
    const controle = new AbortController();

    async function carregar() {
      setCarregando(true);
      setErro(null);
      try {
        if (sessao.demo) {
          await new Promise((r) => setTimeout(r, 350)); // só para ver o carregamento
          setLivros(DEMO_ITEMS);
          setAtividade(DEMO_ACTIVITY);
        } else {
          const opcoes = { signal: controle.signal };
          const [itens, stats] = await Promise.all([
            listarLivros(sessao, opcoes),
            buscarAtividade(sessao, opcoes).catch(() => null),
          ]);
          setLivros(itens);
          setAtividade(stats);
        }
        setAtualizadoEm(new Date());
      } catch (e) {
        if (!controle.signal.aborted) setErro(e.message);
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }

    carregar();
    return () => controle.abort();
  }, [sessao, versao]);
```

Entendendo:

- `Promise.all` busca livros e estatísticas **ao mesmo tempo**. As estatísticas têm `.catch(() => null)`: se falharem, a estante aparece mesmo assim.
- A **faixa** `return () => controle.abort()` cancela os pedidos se a sessão mudar (ex.: o usuário clicou em Sair no meio do carregamento). Sem isso, uma resposta atrasada poderia "ressuscitar" dados da sessão antiga.
- ⚠️ No `npm run dev`, o `StrictMode` monta, desmonta e monta o componente de novo: você verá o primeiro pedido **cancelado** na aba Network. É esperado, e prova que a faxina funciona!

O botão **Atualizar** só soma 1 em `versao`, e o efeito roda de novo:

```js
  const atualizar = useCallback(() => setVersao((v) => v + 1), []);

  /** Posição salva por cada aparelho (para o painel de detalhes). */
  const aparelhosDe = useCallback(
    (documento, opcoes) =>
      sessao?.demo ? Promise.resolve(DEMO_DEVICES[documento] ?? []) : listarAparelhos(sessao, documento, opcoes),
    [sessao]
  );

  return { livros, atividade, carregando, erro, atualizadoEm, atualizar, aparelhosDe };
}
```

`aparelhosDe` sempre devolve uma **Promise** (no modo demo, `Promise.resolve(...)`), então quem usa não precisa saber de onde vêm os dados.

No `App.jsx`, chame o hook logo depois do `useSession`:

```jsx
const biblioteca = useLibrary(conta.sessao);
```

E, para conferir, troque temporariamente o parágrafo de "Entrou como..." por `<pre>{JSON.stringify(biblioteca.livros.slice(0, 2), null, 2)}</pre>`.

### ✅ Checkpoint 10

No modo demonstração, aparecem (depois de um instantinho) os dados de "Torto Arado" e "Duna" em JSON.

---

## Peça 11 — `BookCover` e `BookCard`

### 11.1 A capa (real ou de tecido)

O servidor pode mandar uma `cover_url` (iTunes / Open Library). Se não houver, ou se a imagem falhar, desenhamos uma **capa de tecido** com o título. E o mesmo livro sempre ganha a mesma cor.

`src/components/BookCover/BookCover.jsx`:

```jsx
import { useState } from "react";
import "./BookCover.css";

const TECIDOS = ["#2f5d50", "#7a2e2e", "#26446b", "#5b4a2f", "#4a3a63", "#3f5a2a", "#6b3f55", "#2d4f5c"];

/** Mesmo livro, mesma cor: um hash simples do id do documento + título. */
function corDe(chave = "") {
  let h = 2166136261;
  for (const c of chave) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return TECIDOS[h % TECIDOS.length];
}
```

> 🤔 **Por que um hash e não `Math.random()`?** Com aleatório, a cor mudaria a cada carregamento. Este hash (chamado FNV-1a) transforma o texto num número **sempre igual** para o mesmo texto; o resto da divisão escolhe uma das 8 cores.

```jsx
function BookCover({ livro, titulo, tamanho = "md" }) {
  const [falhou, setFalhou] = useState(false);
  const temImagem = livro.cover_url && !falhou;

  if (temImagem) {
    return (
      <div className={`cover cover-${tamanho}`}>
        <img src={livro.cover_url} alt="" loading="lazy" onError={() => setFalhou(true)} />
      </div>
    );
  }

  return (
    <div className={`cover cover-${tamanho} cover-cloth`} style={{ "--cloth": corDe(`${livro.document}${titulo}`) }} aria-hidden="true">
      <div className="cover-frame">
        <span className="cover-title">{titulo}</span>
        {livro.author && <span className="cover-author">{livro.author}</span>}
      </div>
    </div>
  );
}

export default BookCover;
```

- `onError={() => setFalhou(true)}`: se a imagem não carregar, o estado muda e o componente se redesenha como capa de tecido.
- `loading="lazy"`: o navegador só baixa a imagem quando ela estiver perto de aparecer.
- `tamanho = "md"` é um **valor padrão** de prop (o painel de detalhes usa `"lg"`).
- A cor vai como **variável CSS** (`--cloth`) e o CSS faz o resto.

O `BookCover.css` é um bom exemplo de CSS criativo:

```css
.cover {
  position: relative;
  width: 100%;
  aspect-ratio: 2 / 3;          /* proporção de livro */
  overflow: hidden;
  container-type: inline-size;  /* fontes proporcionais à largura da capa */
  border-radius: 3px 6px 6px 3px;
  box-shadow: inset 6px 0 6px -4px rgba(0, 0, 0, 0.35), 0 10px 20px -10px rgba(0, 0, 0, 0.45);
}

.cover-cloth {
  background:
    repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.06) 0 1px, transparent 1px 3px),
    var(--cloth);
}
```

Os dois `repeating-linear-gradient` (linhas horizontais e verticais finíssimas) imitam a **trama do tecido**. Um `.cover::after` desenha a **lombada** escura à esquerda. Complete com `.cover-frame` (filete dourado), `.cover-title` (Literata, tamanho em `cqi`) e `.cover-author` (veja o arquivo final).

### 11.2 O livro na estante

`src/components/BookCard/BookCard.jsx`:

```jsx
import { FaAmazon } from "react-icons/fa";
import { formatarPorcentagem, haQuantoTempo, nomeDoAparelho, paginaAtual, tituloDe, veioDoKindle } from "../../utils/format";
import BookCover from "../BookCover/BookCover";
import "./BookCard.css";

function BookCard({ livro, onAbrir }) {
  const titulo = tituloDe(livro);
  const kindle = veioDoKindle(livro);
  const pagina = paginaAtual(livro);
  const pct = Math.max(0, Math.min(1, livro.percentage ?? 0));

  return (
    <li className="book">
      <button type="button" className="book-button" onClick={() => onAbrir(livro)}>
        <div className="book-cover-wrap">
          <BookCover livro={livro} titulo={titulo} />
          {kindle && (
            <span className="kindle-chip book-kindle">
              <FaAmazon aria-hidden="true" /> Kindle
            </span>
          )}
        </div>

        <span className="book-title">{titulo}</span>
        {livro.author && <span className="book-author">{livro.author}</span>}
        {/* barra de progresso + "49% · p. 129 de 264" + "Kindle · há 2 horas" */}
      </button>
    </li>
  );
}

export default BookCard;
```

> 🤔 **Por que o card inteiro é um `<button>`?** Porque ele é **clicável** (abre o painel). Um botão de verdade funciona com teclado (Tab + Enter) e é anunciado como clicável pelo leitor de tela. Uma `div` com `onClick` não faz nada disso.

A barra de progresso acessível:

```jsx
<span
  className="progress"
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={Math.round(pct * 100)}
  aria-label={`Progresso de ${titulo}`}
>
  <span className="progress-fill" style={{ width: `${pct * 100}%` }} />
</span>

<span className="book-meta">
  <strong>{formatarPorcentagem(pct)}</strong>
  {pagina && <span> · p. {pagina} de {livro.page_count}</span>}
</span>
<span className="book-when">
  {nomeDoAparelho(livro)} · {haQuantoTempo(livro.timestamp)}
</span>
```

---

## Peça 12 — `Bookshelf`: a estante

`src/components/Bookshelf/Bookshelf.jsx`. Primeiro, dois ajudantes:

```jsx
import { useMemo, useState } from "react";
import { LuLogOut, LuRefreshCw, LuSearch } from "react-icons/lu";
import CROSSPOINT_CONFIG from "../../config/crosspointConfig";
import { formatarNumero, tituloDe, veioDoKindle } from "../../utils/format";
import BookCard from "../BookCard/BookCard";
import BookDetails from "../BookDetails/BookDetails";
import "./Bookshelf.css";

const { TABS } = CROSSPOINT_CONFIG;

const semAcento = (texto) =>
  (texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const plural = (n, um, varios) => `${formatarNumero(n)} ${n === 1 ? um : varios}`;
```

> 🧠 **Busca sem acento.** `normalize("NFD")` separa a letra do acento (`"ã"` vira `"a"` + `"~"`), e a expressão regular remove os acentos soltos. Assim, buscar "sertao" acha "Sertão".

### 12.1 O resumo em uma frase

```jsx
function Resumo({ livros, atividade }) {
  const lendo = livros.filter((l) => l.status === "reading").length;
  const concluidos = livros.filter((l) => l.status === "finished").length;
  const doKindle = livros.filter(veioDoKindle).length;
  const paginas = atividade?.pages_total;

  return (
    <p className="shelf-summary">
      Você está lendo <b>{plural(lendo, "livro", "livros")}</b> e já terminou <b>{formatarNumero(concluidos)}</b>
      {paginas ? <>, com <b>{formatarNumero(paginas)}</b> páginas lidas</> : null}
      .{" "}
      {doKindle > 0 && <>Em <b>{plural(doKindle, "livro", "livros")}</b>, a leitura mais recente veio do Kindle.</>}
    </p>
  );
}
```

`<> ... </>` é um **Fragment**: agrupa elementos sem criar tag extra.

### 12.2 Estado e valores derivados

```jsx
function Bookshelf({ sessao, biblioteca, onSair }) {
  const { livros, atividade, carregando, erro, atualizar, aparelhosDe } = biblioteca;
  const [aba, setAba] = useState("reading");
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState(null);

  const contagem = useMemo(() => {
    const c = { all: livros.length };
    for (const l of livros) c[l.status] = (c[l.status] ?? 0) + 1;
    return c;
  }, [livros]);

  const visiveis = useMemo(() => {
    const termo = semAcento(busca.trim());
    return livros.filter((l) => {
      if (aba !== "all" && l.status !== aba) return false;
      if (!termo) return true;
      return semAcento(`${tituloDe(l)} ${l.author ?? ""}`).includes(termo);
    });
  }, [livros, aba, busca]);

  const abaAtual = TABS.find((t) => t.id === aba);
  const primeiraCarga = carregando && livros.length === 0;
```

> 🧠 **Só 3 estados**: aba, texto da busca e livro aberto. `contagem` e `visiveis` são **derivados** (calculados a partir dos estados) com `useMemo`, que só recalcula quando as dependências mudam. Regra de ouro: se dá para calcular, não crie estado.

### 12.3 O JSX, por blocos

**Barra da conta** (`div.shelf-bar`): título "Estante de {sessao.user}", o servidor (ou "Modo demonstração") e dois botões `btn-ghost`: **Atualizar** (com `className={carregando ? "spin" : ""}` no ícone e texto "Atualizando…") e **Sair**.

**Erro e resumo:**

```jsx
{erro && <p className="alert alert-error" role="alert">{erro}</p>}
{!primeiraCarga && livros.length > 0 && <Resumo livros={livros} atividade={atividade} />}
```

**Abas com contagem e busca:**

```jsx
<div className="shelf-controls">
  <div className="tabs" role="tablist" aria-label="Filtrar por situação">
    {TABS.map((t) => (
      <button key={t.id} type="button" role="tab" aria-selected={aba === t.id} className="tab" onClick={() => setAba(t.id)}>
        {t.label}
        <span className="tab-count">{contagem[t.id] ?? 0}</span>
      </button>
    ))}
  </div>

  <label className="search">
    <LuSearch aria-hidden="true" />
    <span className="sr-only">Buscar por título ou autor</span>
    <input type="search" placeholder="Buscar título ou autor" value={busca} onChange={(e) => setBusca(e.target.value)} />
  </label>
</div>
```

> ⚠️ **Erro comum:** `onClick={setAba(t.id)}` (sem a seta) chama a função **durante o desenho** e causa um loop. Use sempre `onClick={() => setAba(t.id)}`.

**A grade**, com três situações possíveis:

```jsx
{primeiraCarga && (
  <ul className="shelf-grid" aria-label="Carregando livros">
    {Array.from({ length: 5 }, (_, i) => <li key={i} className="skeleton" aria-hidden="true" />)}
  </ul>
)}

{!primeiraCarga && visiveis.length > 0 && (
  <ul className="shelf-grid" role="tabpanel" aria-label={abaAtual?.label}>
    {visiveis.map((livro) => (
      <BookCard key={livro.document} livro={livro} onAbrir={setAberto} />
    ))}
  </ul>
)}
```

> 🧠 **Listas e `key`**: cada item precisa de uma `key` única e estável. O `document` (hash do livro) é perfeito.

E o **estado vazio** (`div.shelf-empty`) com três mensagens: nenhum livro na conta (com instruções de como sincronizar), nenhum resultado para a busca ("Nenhum livro com “x” em lendo agora.") ou aba vazia.

Por fim, o painel, que só existe quando há um livro aberto:

```jsx
{aberto && <BookDetails livro={aberto} carregarAparelhos={aparelhosDe} onFechar={() => setAberto(null)} />}
```

Repare que passamos `setAberto` direto como `onAbrir` para o `BookCard`: quando o card chama `onAbrir(livro)`, o estado vira aquele livro.

### Ligando no `App.jsx`

Troque o `<pre>` provisório:

```jsx
{conta.sessao ? (
  <Bookshelf sessao={conta.sessao} biblioteca={biblioteca} onSair={conta.sair} />
) : (
  <LoginForm onEntrar={conta.entrar} onDemo={conta.entrarDemo} entrando={conta.entrando} erro={conta.erro} />
)}
```

(Por enquanto, comente a linha do `BookDetails` dentro do `Bookshelf`, que ainda não existe.)

### ✅ Checkpoint 12

No modo demonstração: aparecem o resumo, as abas com números (Lendo agora 4, Concluídos 4...), capas de tecido coloridas e o selo **Kindle**. Buscar "sertao" (sem acento) encontra "Grande Sertão: Veredas" na aba **Todos**.

---

## Peça 13 — `BookDetails`: o painel `<dialog>`

O elemento HTML **`<dialog>`** já vem com tudo que um modal precisa: fundo escuro (`::backdrop`), foco preso dentro dele e fechar com **Esc**. Só precisamos chamar `showModal()`, e para isso precisamos do elemento DOM de verdade.

> 🧠 **`useRef`** guarda uma referência ao elemento real do DOM (`ref={dialogRef}`), acessível em `dialogRef.current`. Diferente do estado, mudar um ref **não** redesenha.

`src/components/BookDetails/BookDetails.jsx`:

```jsx
import { useEffect, useRef, useState } from "react";
import { FaAmazon } from "react-icons/fa";
import { LuTablet, LuX } from "react-icons/lu";
import { formatarData, formatarPorcentagem, haQuantoTempo, nomeDoAparelho, paginaAtual, tituloDe, veioDoKindle } from "../../utils/format";
import BookCover from "../BookCover/BookCover";
import "./BookDetails.css";

const STATUS = { reading: "Lendo", paused: "Pausado", finished: "Concluído", dnf: "Abandonado" };

function BookDetails({ livro, carregarAparelhos, onFechar }) {
  const dialogRef = useRef(null);
  const [aparelhos, setAparelhos] = useState(null);
  const [erro, setErro] = useState(null);

  // Abre como modal assim que aparece
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  // Busca a posição em cada aparelho (cancelando se o painel fechar antes)
  useEffect(() => {
    const controle = new AbortController();
    carregarAparelhos(livro.document, { signal: controle.signal })
      .then(setAparelhos)
      .catch((e) => {
        if (!controle.signal.aborted) setErro(e.message);
      });
    return () => controle.abort();
  }, [livro.document, carregarAparelhos]);
```

> 🤔 **Por que o `useCallback` no `aparelhosDe` (Peça 10) importava?** Porque ele está nas dependências deste efeito. Se fosse uma função nova a cada desenho, o efeito rodaria de novo sem parar.

Fechar clicando no fundo escuro:

```jsx
  const cliqueFora = (evento) => {
    if (evento.target === dialogRef.current) onFechar();
  };
```

Quando você clica no fundo (`::backdrop`), o alvo do clique é o próprio `<dialog>`; quando clica no conteúdo, o alvo é algo **dentro** dele.

O JSX:

```jsx
  const titulo = tituloDe(livro);
  const pagina = paginaAtual(livro);

  return (
    <dialog ref={dialogRef} className="details" onClose={onFechar} onClick={cliqueFora} aria-labelledby="details-titulo">
      <div className="details-body">
        <button type="button" className="details-close" onClick={onFechar} aria-label="Fechar">
          <LuX aria-hidden="true" />
        </button>

        <div className="details-cover">
          <BookCover livro={livro} titulo={titulo} tamanho="lg" />
        </div>

        <div className="details-info">
          <span className={`status-pill status-${livro.status}`}>{STATUS[livro.status] ?? "Lendo"}</span>
          <h2 id="details-titulo">{titulo}</h2>
          {livro.author && <p className="details-author">{livro.author}</p>}
          <p className="details-progress">
            <strong>{formatarPorcentagem(livro.percentage)}</strong>
            {pagina && ` · página ${pagina} de ${livro.page_count}`}
          </p>

          <h3>Onde você parou em cada aparelho</h3>
          {erro && <p className="alert alert-error">{erro}</p>}
          {!erro && !aparelhos && <p className="details-loading">Carregando aparelhos…</p>}
          {/* lista de aparelhos */}
          {livro.filename && <p className="details-file">{livro.filename}</p>}
        </div>
      </div>
    </dialog>
  );
}

export default BookDetails;
```

`onClose` é disparado pelo próprio `<dialog>` quando o usuário aperta **Esc**: assim o estado `aberto` do pai volta a `null`.

A lista de aparelhos (a primeira linha é a mais recente):

```jsx
{aparelhos && (
  <ul className="devices">
    {aparelhos.map((linha, i) => {
      const kindle = veioDoKindle(linha);
      const pct = Math.max(0, Math.min(1, linha.percentage ?? 0));
      return (
        <li key={linha.device_id} className={`device ${i === 0 ? "device-latest" : ""}`}>
          <span className={`device-icon ${kindle ? "device-icon-kindle" : ""}`} aria-hidden="true">
            {kindle ? <FaAmazon /> : <LuTablet />}
          </span>
          <span className="device-name">
            <span title={linha.device}>{nomeDoAparelho(linha)}</span>
            {i === 0 && <span className="device-tag">mais recente</span>}
          </span>
          <span className="device-pct">{formatarPorcentagem(pct)}</span>
          <span className="progress device-bar" aria-hidden="true">
            <span className="progress-fill" style={{ width: `${pct * 100}%` }} />
          </span>
          <span className="device-when" title={formatarData(linha.timestamp)}>{haQuantoTempo(linha.timestamp)}</span>
        </li>
      );
    })}
  </ul>
)}
```

Descomente o `BookDetails` no `Bookshelf`.

### ✅ Checkpoint 13

Clique em "Torto Arado": abre o painel com a capa grande e dois aparelhos (Kindle 62% "mais recente" e CrossPoint 58%). Feche com o **X**, com **Esc** e clicando no fundo escuro. Navegue só com o teclado (Tab até um livro, Enter abre, Esc fecha).

---

## Peça 14 — Acabamento visual

Cada componente tem seu CSS ao lado. Os pontos conceitualmente importantes:

| Arquivo | O que observar |
| --- | --- |
| `PageLayout.css` | faixa `.page-hero` com gradiente `--hero-from → --hero-to` e filete `--foil`; `.page-label` em dourado (`--foil-text`) |
| `LoginForm.css` | `.login` em grid de 2 colunas (formulário + `aside`), virando 1 coluna no celular; `.field-row` com usuário e senha lado a lado |
| `Bookshelf.css` | `.shelf-grid` com `grid-template-columns: repeat(auto-fill, minmax(...))` (o número de colunas se ajusta sozinho); `.tab[aria-selected="true"]` para a aba ativa; `.skeleton` com animação de brilho; `.shelf-empty` |
| `BookCard.css` | `.book-button` sem aparência de botão; capa sobe um pouco no `:hover`/`:focus-visible`; `.book-kindle` posicionado sobre a capa |
| `BookDetails.css` | `.details::backdrop` (o fundo escuro do `<dialog>`), `.details-body` em grid (capa + informações), `.status-pill.status-*`, `.device` em grid com barra |
| `ThemeToggle.css` | botão redondo no canto da faixa (`margin-left: auto`) |

> 🤔 **Estilizar pelo atributo ARIA** (`.tab[aria-selected="true"]`) é uma boa prática: o mesmo atributo que informa o leitor de tela define o visual. Impossível ficarem dessincronizados.

### ✅ Checkpoint 14

O app fica igual às capturas do README, nos dois temas e no celular (DevTools → modo dispositivo).

---

## Peça 15 — Deploy no GitHub Pages

Como o projeto é **só front-end**, qualquer hospedagem de arquivos estáticos serve.

**Opção 1: script `deploy` (branch `gh-pages`)**

1. Suba o projeto para um repositório no GitHub.
2. Rode:

   ```bash
   npm run deploy
   ```

   Ele faz o `build` e publica a pasta `dist/` na branch `gh-pages`.
3. No GitHub: **Settings → Pages → Source: Deploy from a branch** → branch **`gh-pages`**, pasta **`/ (root)`** → **Save**.

**Opção 2: copiar o `dist/`** para uma pasta `CrossPointSyncAPI/` do seu repositório `seu-usuario.github.io`.

> ⚠️ **Mixed content:** uma página em **HTTPS** (GitHub Pages) não pode chamar um servidor em **HTTP**. Para usar um crosspoint-sync próprio pelo GitHub Pages, coloque-o atrás de HTTPS (Caddy, nginx...). No `npm run dev` (`http://localhost`), servidores HTTP funcionam.
>
> ⚠️ Se o seu servidor self-hosted mudou `CORS_ORIGINS`, inclua `https://seu-usuario.github.io`.

### ✅ Checkpoint 15

Abra `https://seu-usuario.github.io/CrossPointSyncAPI/` e clique em **Ver demonstração**.

---

## 🧪 Teste final / checklist

- [ ] Tema claro/escuro alterna, fica salvo e **não pisca** ao recarregar.
- [ ] Sem escolha salva, o tema acompanha o do sistema operacional.
- [ ] `md5("abc")` dá `900150983cd24fb0d6963f7d28e17f72`.
- [ ] "Ver demonstração" mostra a estante com resumo, abas com contagem e selo Kindle.
- [ ] A busca ignora acentos e maiúsculas.
- [ ] O painel do livro abre e fecha com X, Esc e clique fora; mostra cada aparelho com "mais recente".
- [ ] Com conta real: erro claro para senha errada, servidor inexistente e servidor sem `/api/v1`.
- [ ] Com "Lembrar", só o MD5 aparece no `localStorage`; sem "Lembrar", nada é salvo.
- [ ] Sair limpa a sessão.
- [ ] Tudo funciona no celular e só com o teclado.
- [ ] `npm run build` sem erros; site publicado no GitHub Pages.

---

## 🚀 Desafios para ir além

1. **Ordenação:** adicione um seletor "mais recente / título / progresso" na estante.
2. **Meta de leitura:** use o `DEMO_ACTIVITY.days` (e o `days` real da API) para mostrar um mini calendário de dias lidos.
3. **Atualização automática:** recarregue a estante a cada 5 minutos com `setInterval` dentro de um efeito (não esqueça a faxina!).
4. **Lembrar a aba:** salve a aba escolhida no `localStorage` usando o padrão do `storage.js`.
5. **Estatística por aparelho:** no resumo, conte quantos livros foram lidos por último em cada aparelho.
6. **Seus livros na demonstração:** troque os livros de `LIVROS` pelos que você leu este ano.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela (JSX). |
| **Props / children** | Parâmetros do componente / conteúdo entre as tags dele. |
| **`useState`** | Valor guardado entre desenhos; mudar redesenha. |
| **`useEffect`** | Efeitos depois do desenho (fetch, eventos); devolve a "faxina". |
| **`useMemo` / `useCallback`** | Guardam um cálculo / uma função entre desenhos. |
| **`useRef`** | Guarda um valor ou elemento do DOM sem redesenhar. |
| **Hook personalizado** | Função `useAlgo` que empacota lógica com outros hooks. |
| **Estado derivado** | Valor calculado a partir do estado, sem `useState` próprio. |
| **CORS** | Regra do navegador: só lê respostas de outro domínio se ele autorizar. |
| **`AbortController`** | Cancela um `fetch` (timeout ou usuário desistiu). |
| **Paginação por cursor** | A resposta traz um marcador (`next`) para pedir a página seguinte. |
| **Hash (MD5)** | Transforma um texto num código fixo, sem volta. |
| **`localStorage`** | Armazenamento de texto do navegador, por site, que sobrevive ao F5. |
| **`<dialog>`** | Elemento HTML nativo para janelas modais. |
| **KOSync** | Protocolo de sincronização de leitura do KOReader. |

**Documentação oficial:**

- React: [react.dev/learn](https://react.dev/learn) · Hooks: [react.dev/reference/react/hooks](https://react.dev/reference/react/hooks)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · Deploy no GitHub Pages: [vite.dev/guide/static-deploy#github-pages](https://vite.dev/guide/static-deploy#github-pages)
- crosspoint-sync: [github.com/crosspoint-reader/crosspoint-sync](https://github.com/crosspoint-reader/crosspoint-sync) · API: [docs/API.md](https://github.com/crosspoint-reader/crosspoint-sync/blob/main/docs/API.md)
- KOReader: [koreader.rocks](https://koreader.rocks/)
- MDN: [`fetch`](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch) · [CORS](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/CORS) · [`AbortController`](https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController) · [`<dialog>`](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/dialog) · [`Intl.RelativeTimeFormat`](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat) · [`localStorage`](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage)
- MD5 (RFC 1321): [rfc-editor.org/rfc/rfc1321](https://www.rfc-editor.org/rfc/rfc1321)
