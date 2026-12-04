# 🧱 Tutorial: construindo o Yu-Gi-Oh! Cartas passo a passo

> Você vai construir, do zero, um site em **React + Vite** para pesquisar cartas de Yu-Gi-Oh! na **API pública da YGOPRODeck**, ver os detalhes de cada carta, salvar suas **favoritas no Supabase** (PostgreSQL na nuvem), trocar entre **português e inglês** e, no fim, colocar tudo no ar na **Vercel**.

Pense neste tutorial como uma caixa de **peças de LEGO**. Cada "Peça" é um pedaço pequeno do projeto. Você encaixa uma, confere se ficou firme (✅ Checkpoint) e só então passa para a próxima. No final, o que você terá montado é **exatamente** o projeto que está nesta pasta.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar. É digitando (e errando!) que o cérebro aprende. Quando travar, compare com o arquivo final no repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e entender cada arquivo que ele gera.
- **Componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`), `useMemo`, `useCallback`, `useRef`, `memo`.
- Criar seus **próprios hooks** (`useAsync`, `useDebounce`, `useTheme`...).
- Consumir uma **API REST** com `fetch` + `async/await`, tratar erros e guardar respostas em **cache**.
- **Rotas** com React Router (`HashRouter`, `useParams`, `useSearchParams`, `NavLink`).
- Guardar o estado da busca **na URL** (para dar para compartilhar o link).
- **Context API** para compartilhar os favoritos entre todas as páginas.
- **Supabase**: tabela, **RLS** e **funções SQL** chamadas pelo navegador (`rpc`).
- **Variáveis de ambiente** no Vite (`import.meta.env.VITE_...`).
- **Tradução** (i18n) com `i18next` + `react-i18next`.
- Separar o código em camadas: **config → model → service → repository → hooks → componentes → páginas**.
- Acessibilidade básica, tema claro/escuro, "reduzir movimento" e deploy na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como obter |
|---|---|---|
| **Node.js 20.19+** (ou 22.12+) | O Vite 8 exige essa versão | [nodejs.org](https://nodejs.org/) → versão LTS. Confira com `node -v` |
| Editor de código | Para escrever o projeto | [VS Code](https://code.visualstudio.com/) |
| Navegador moderno | Para testar | Chrome, Edge ou Firefox (aprenda a abrir o **DevTools** com `F12`) |
| Conta no **Supabase** (grátis) | Para salvar os favoritos | [supabase.com](https://supabase.com/) → *Start your project* (dá para entrar com o GitHub). Só será usada na Peça 12 |
| Conta no **GitHub** e na **Vercel** (grátis) | Para o deploy | [github.com](https://github.com/) e [vercel.com](https://vercel.com/). Só na última peça |

A **API da YGOPRODeck** é pública e **não pede chave**. 🎉

Você deve saber HTML, CSS e JavaScript básico (variáveis, funções, arrays, `map`/`filter`, objetos). React a gente aprende aqui.

---

## 🗺️ Mapa das peças

Esta é a ordem em que você vai encaixar as peças. Repare que começamos pela **fundação** (coisas sem tela) e subimos até as **páginas**:

```
Peça 1  ─ Projeto Vite do zero (limpeza, dependências, index.html)
Peça 2  ─ Fundação: configurações, localStorage, formatação, CSS base
Peça 3  ─ Tradução (i18next): pt.json / en.json
Peça 4  ─ Modelo: transformar a carta da API em objeto da tela
Peça 5  ─ Service da API: fetch + cache
Peça 6  ─ Hooks próprios: useAsync e useDebounce
Peça 7  ─ Esqueleto do app: rotas, Header, Footer, página 404
Peça 8  ─ Peças visuais da carta: Icon, CardImage, CardTile, CardGrid, EmptyState
Peça 9  ─ Página de lista: busca, filtros, paginação (tudo na URL)
Peça 10 ─ Página de detalhes da carta
Peça 11 ─ Tema claro/escuro e seletor de idioma
Peça 12 ─ Supabase: tabela, RLS, funções e .env.local
Peça 13 ─ Favoritos: Context, estrela, aviso e página de favoritas
Peça 14 ─ Home: destaques do deck do Yugi, atalhos, tipos e cofre
Peça 15 ─ Efeitos: abertura animada, fumaça (React Bits) e música
Peça 16 ─ Lint, build e deploy na Vercel
```

E esta é a **árvore final** (sem `node_modules` e `dist`):

```
YuGiOhAPI/
├── .env.example            ← modelo das variáveis do Supabase
├── .oxlintrc.json          ← regras do linter
├── index.html              ← página única + script do tema
├── package.json
├── supabase_favorites.sql  ← tabela + RLS + funções (rodar no Supabase)
├── vite.config.js
├── public/                 ← favicons (copiados como estão para o build)
└── src/
    ├── main.jsx            ← ponto de entrada
    ├── App.jsx             ← rotas
    ├── index.css           ← variáveis de cor, temas, botões, layout
    ├── assets/
    │   ├── audio/yugioh-theme.mp3
    │   └── images/ (logo, Yugi, templo, anel, verso da carta)
    ├── config/
    │   ├── appConfig.js        ← constantes (URL da API, tamanho da página...)
    │   └── supabaseClient.js   ← cliente do Supabase
    ├── model/
    │   ├── Card.js             ← createCard(api)
    │   └── FrameType.js        ← cores das molduras, tipos, atributos
    ├── services/
    │   ├── ygoApiService.js    ← conversa com a YGOPRODeck
    │   └── favoriteService.js  ← regras dos favoritos
    ├── repository/
    │   └── favoriteRepository.js ← conversa com o Supabase
    ├── hooks/
    │   ├── useAsync.js  useDebounce.js  useFavoritos.js
    │   ├── useLanguage.js  useReducedMotion.js  useTheme.js
    ├── i18n/
    │   ├── index.js  useCardLabels.js
    │   └── locales/ pt.json  en.json
    ├── utils/
    │   ├── format.js  storage.js
    ├── components/
    │   ├── BackgroundMusic/  CardGrid/  CardImage/  CardTile/
    │   ├── EmptyState/  FavoriteButton/  FilterBar/  Footer/
    │   ├── Header/  Icon/  IntroSplash/  Pagination/
    │   ├── SmokeEffect/  SupabaseNotice/
    │   └── reactbits/SplashCursor/  (componente copiado do React Bits)
    └── pages/
        ├── HomePage.jsx  CardsPage.jsx  CardPage.jsx
        ├── FavoritesPage.jsx  NotFoundPage.jsx
        └── (um .css para cada página)
```

> 🤔 **Por que tantas pastas?** Cada pasta tem **uma responsabilidade**. Se a API mudar, você mexe só em `services/`. Se o visual de um botão mudar, só em `components/`. Isso é a mesma ideia de separar peças de LEGO por cor na caixa: fica fácil achar.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o projeto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end. Ele dá um servidor de desenvolvimento que recarrega a página na hora em que você salva um arquivo, e depois "empacota" tudo para publicar.

No terminal, na pasta onde quer criar o projeto:

```bash
npm create vite@latest YuGiOhAPI -- --template react
cd YuGiOhAPI
npm install
npm run dev
```

Abra `http://localhost:5173`. Você verá a página de boas-vindas do Vite com um contador.

✅ **Checkpoint:** a página do Vite + React aparece e o botão do contador funciona.

### 1.2 Limpar o template

O template vem com coisas de exemplo que não vamos usar. Apague:

- `src/App.css`
- `src/assets/react.svg` e `public/vite.svg`
- o conteúdo de `src/index.css` (deixe o arquivo vazio por enquanto)
- `eslint.config.js` (vamos usar outro linter, o **oxlint**, mais rápido)

Desinstale o ESLint que veio no template:

```bash
npm uninstall eslint @eslint/js eslint-plugin-react-hooks eslint-plugin-react-refresh globals
```

> Se algum desses pacotes não existir no seu `package.json`, tudo bem: o npm só avisa e segue.

### 1.3 Instalar as dependências do projeto

```bash
npm install react-router-dom @supabase/supabase-js i18next react-i18next
npm install -D oxlint
```

| Pacote | Para que serve |
|---|---|
| `react` / `react-dom` | A biblioteca React (já veio do template, versão 19) |
| `react-router-dom` (v7) | **Rotas**: várias "páginas" dentro de um único `index.html` |
| `@supabase/supabase-js` (v2) | SDK para falar com o banco Supabase pelo navegador |
| `i18next` + `react-i18next` | **Tradução** do site (português e inglês) |
| `vite` + `@vitejs/plugin-react` (dev) | Servidor de desenvolvimento e build |
| `oxlint` (dev) | **Linter**: aponta erros comuns no código, como usar hook no lugar errado |

Agora ajuste os `scripts` do `package.json` para ficarem assim:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

E crie o arquivo `.oxlintrc.json` na raiz:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "oxc"],
  "rules": {
    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "warn"
  },
  "ignorePatterns": ["dist"]
}
```

- `rules-of-hooks`: dá **erro** se você chamar um hook dentro de um `if` ou de um laço (React proíbe).
- `exhaustive-deps`: **avisa** quando você esquece uma dependência no `useEffect`.

### 1.4 Configurar o Vite

Substitua o `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { chunkSizeWarningLimit: 600 },
});
```

- `base: "./"` faz o build usar caminhos **relativos**. Assim, a pasta `dist/` funciona tanto na raiz de um domínio (Vercel) quanto numa subpasta (GitHub Pages).
- `chunkSizeWarningLimit: 600`: o supabase-js + React Router passam um pouco dos 500 kB padrão. Só subimos o limite do aviso.

### 1.5 O `index.html`

O `index.html` é a **única** página HTML do site. O React desenha tudo dentro da `<div id="root">`. Deixe o `<head>` assim (resumido):

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="./favicon-yugioh.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0B0806" />
    <title>Yu-Gi-Oh! Cartas</title>
    <!-- Google Fonts: Alegreya Sans, Barlow Condensed, Federant e Noto Sans Egyptian Hieroglyphs -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&family=Barlow+Condensed:wght@500;600;700&family=Federant&family=Noto+Sans+Egyptian+Hieroglyphs&display=swap" rel="stylesheet" />
```

E logo antes de fechar o `</head>`, um pequeno script **que roda antes do React**:

```html
    <script>
      (function () {
        var tema = null;
        try { tema = localStorage.getItem("yugioh:theme"); } catch (e) {}
        if (tema !== "light" && tema !== "dark") tema = "dark";
        document.documentElement.dataset.theme = tema;
        document.documentElement.style.colorScheme = tema;
      })();
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

> 🤔 **Por que o tema é aplicado aqui e não no React?** O React só começa a rodar depois que o JavaScript é baixado. Se o tema fosse aplicado lá, a página apareceria clara por uma fração de segundo e depois "piscaria" para o escuro. Aplicando no `<head>`, o tema já está certo no primeiro desenho. O tema padrão é o escuro ("Tumba"); o claro se chama "Papiro".

Coloque os favicons (`favicon-yugioh.svg`, `favicon-32.png`, `apple-touch-icon.png`) na pasta `public/`. Tudo em `public/` vai para o build exatamente como está. Pegue-os do repositório.

### 1.6 Criar as pastas

Dentro de `src/`, crie as pastas vazias: `assets/audio`, `assets/images`, `components`, `config`, `hooks`, `i18n/locales`, `model`, `pages`, `repository`, `services`, `utils`. Copie as imagens `.webp` e o `.mp3` do repositório para `assets/`.

✅ **Checkpoint:** `npm run dev` ainda abre (talvez com erro de import do `App.css` apagado — vamos reescrever o `App.jsx` já já). Rode `npm run lint` e veja que o oxlint funciona.

---

## Peça 2 — A fundação: configurações, localStorage e formatação

Antes de qualquer tela, vamos criar os "tijolos" que todo o resto usa.

### 2.1 `src/config/appConfig.js`

Este arquivo junta todas as **constantes** do projeto num só lugar. Se um dia a URL da API mudar, você troca aqui e pronto.

```js
/** API pública da YGOPRODeck (sem chave). Limite: ~20 requisições por segundo. */
export const API_BASE = "https://db.ygoprodeck.com/api/v7";

/** Cartas por página na lista. */
export const PAGE_SIZE = 24;

/** Quantas cartas do deck do Yugi aparecem em destaque na home. */
export const FEATURED_COUNT = 6;
```

Agora a lista de cartas clássicas do Yugi. Cada número é o **id (passcode)** da carta na YGOPRODeck:

```js
export const YUGI_DECK = [
  46986414, // Dark Magician
  38033121, // Dark Magician Girl
  40640057, // Kuriboh
  33396948, // Exodia the Forbidden One
  // ... mais 21 ids (veja o arquivo final)
];
```

E as chaves do `localStorage`, a música, a cor da fumaça e duas funções que montam a URL da imagem de uma carta:

```js
export const STORAGE_KEYS = {
  ownerToken: "yugioh:owner-token",
  theme: "yugioh:theme",
  language: "yugioh:language",
  music: "yugioh:music",
};

export const MUSIC_VOLUME = 0.35;
export const SMOKE_COLOR = "#E39A2D";

export const imageUrl = (id) => `https://images.ygoprodeck.com/images/cards/${id}.jpg`;
export const imageSmallUrl = (id) => `https://images.ygoprodeck.com/images/cards_small/${id}.jpg`;

/** Friso decorativo com hieróglifos (Unicode). */
export const FRISO = "𓂀 𓋹 𓆣 𓁹 𓃭 𓊽 𓇳 𓆓 𓅓 ..."; // repita a sequência algumas vezes
```

> 🤔 **Por que prefixar as chaves com `yugioh:`?** O `localStorage` é compartilhado por todos os sites que rodam em `localhost:5173`. Se outro projeto seu também gravar `theme`, um sobrescreveria o outro. O prefixo evita a briga.

### 2.2 `src/utils/storage.js` — localStorage sem quebrar o site

Em aba anônima ou com cookies bloqueados, `localStorage.getItem` pode **lançar uma exceção**. Se isso acontecer sem tratamento, a página inteira fica em branco. Então embrulhamos em `try/catch`:

```js
import { STORAGE_KEYS } from "../config/appConfig";

export function lerStorage(chave) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null;
  }
}

export function gravarStorage(chave, valor) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    // Sem armazenamento: o valor vale só até recarregar a página.
  }
}
```

Ainda neste arquivo, uma função muito importante para depois: o **owner token**. Como o site **não tem login**, cada navegador gera um identificador aleatório (um **UUID**) na primeira visita e guarda no `localStorage`. É ele que vai separar os favoritos de cada pessoa no banco.

```js
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let tokenEmMemoria = null;

export function getOwnerToken() {
  if (tokenEmMemoria) return tokenEmMemoria;

  const salvo = lerStorage(STORAGE_KEYS.ownerToken);
  if (salvo && UUID_REGEX.test(salvo)) {
    tokenEmMemoria = salvo;
    return salvo;
  }

  tokenEmMemoria = gerarUuid();
  gravarStorage(STORAGE_KEYS.ownerToken, tokenEmMemoria);
  return tokenEmMemoria;
}
```

A função `gerarUuid()` (coloque-a acima de `getOwnerToken`) usa `window.crypto.randomUUID()` quando existe e, como plano B, monta um UUID v4 com `crypto.getRandomValues`. Consulte o arquivo final para o plano B completo.

> 🤔 **Por que guardar também em `tokenEmMemoria`?** Se o `localStorage` estiver bloqueado, cada chamada geraria um UUID diferente. Guardando numa variável do módulo, pelo menos durante a visita o token é sempre o mesmo.

### 2.3 `src/utils/format.js` — números bonitos

A API devolve números "crus". Estas funções os deixam prontos para a tela:

```js
/** Passcodes têm 8 dígitos: 6368038 -> "06368038". */
export function formatarPasscode(id) {
  return String(id).padStart(8, "0");
}

/** "1.23" -> "$1.23" (en-US) ou "US$ 1,23" (pt-BR). Zero ou ausente vira null. */
export function formatarDolar(valor, locale = "en-US") {
  const n = Number(valor);
  return Number.isFinite(n) && n > 0
    ? new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(n)
    : null;
}
```

Crie também `formatarEuro` (igual, com `currency: "EUR"`), `formatarNumero(valor, locale)` (só `new Intl.NumberFormat(locale).format(valor)`) e:

```js
/** ATK/DEF: "?" na API vem como -1; ausente vira "—". */
export function formatarStat(valor) {
  if (valor === null || valor === undefined) return "—";
  return valor < 0 ? "?" : String(valor);
}
```

> 🤔 **`Intl.NumberFormat`** é nativo do navegador e já sabe que no Brasil se escreve `1.234,56` e nos EUA `1,234.56`. Não reinvente a roda.

### 2.4 `src/index.css` — o visual base

Este arquivo é grande (≈330 linhas) e é **visual**, então não vamos digitá-lo linha a linha. O que importa entender é a técnica de **variáveis CSS + atributo `data-theme`**:

```css
:root,
:root[data-theme="dark"] {
  --bg: #110b06;
  --surface: #1c140c;
  --ink: #f3e5c6;
  --accent: #e0b44a;
  /* ... */
}

:root[data-theme="light"] {
  --bg: #e7d5ae;
  --surface: #f3e6c9;
  --ink: #24170b;
  /* ... */
}

body {
  background: var(--bg);
  color: var(--ink);
}
```

Todo o resto do CSS usa só `var(--bg)`, `var(--ink)` etc. Para trocar o tema, basta mudar o atributo `data-theme` no `<html>` — exatamente o que o script do `index.html` faz.

Além das cores, o `index.css` define as fontes (`--font-display`, `--font-body`, `--font-stat`, `--font-hiero`), e classes reutilizadas em todo o site: `.page`, `.page-head`, `.button` (com `--primary`, `--ghost`, `--gold`), `.icon-button`, `.field`, `.cartouche`, `.frieze`, `.visually-hidden` e `.skip-link`. **Copie o `index.css` do repositório** e dê uma lida nele para reconhecer esses nomes quando aparecerem.

✅ **Checkpoint:** nada visível ainda, mas sem erros no terminal. Os tijolos estão prontos.

---

## Peça 3 — Tradução com i18next

O site fala **português e inglês**. Em vez de escrever textos direto nos componentes (`<h1>Cartas</h1>`), escrevemos uma **chave** (`t("cards.title")`) e o i18next procura o texto no idioma atual.

### 3.1 Os arquivos de textos

Crie `src/i18n/locales/pt.json`:

```json
{
  "meta": { "title": "Yu-Gi-Oh! Cartas" },
  "language": { "label": "Idioma", "pt": "Português", "en": "English" },
  "common": { "retry": "Tentar de novo" }
}
```

E `src/i18n/locales/en.json` com **as mesmas chaves**:

```json
{
  "meta": { "title": "Yu-Gi-Oh! Cards" },
  "language": { "label": "Language", "pt": "Português", "en": "English" },
  "common": { "retry": "Try again" }
}
```

Ao longo do tutorial, sempre que um componente usar `t("alguma.chave")`, **adicione a chave nos dois arquivos**. Os arquivos finais têm cerca de 330 linhas cada; consulte-os no repositório quando quiser o texto exato.

### 3.2 `src/i18n/index.js` — ligar o i18next

```js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { STORAGE_KEYS } from "../config/appConfig";
import { gravarStorage, lerStorage } from "../utils/storage";
import en from "./locales/en.json";
import pt from "./locales/pt.json";

export const IDIOMAS = ["pt", "en"];

function idiomaInicial() {
  const salvo = lerStorage(STORAGE_KEYS.language);
  if (IDIOMAS.includes(salvo)) return salvo;
  return navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
}
```

`idiomaInicial` usa o idioma salvo; se não houver, usa o do navegador. Agora a inicialização:

```js
i18n.use(initReactI18next).init({
  resources: { pt: { translation: pt }, en: { translation: en } },
  lng: idiomaInicial(),
  fallbackLng: "pt",
  supportedLngs: IDIOMAS,
  interpolation: { escapeValue: false }, // o React já escapa o HTML
  returnNull: false,
});
```

E por fim: sempre que o idioma mudar, salvamos a escolha e atualizamos o `<html lang>` e o título da aba.

```js
function aplicarNoDocumento(lng) {
  document.documentElement.lang = lng === "pt" ? "pt-BR" : "en";
  document.title = i18n.t("meta.title");
}

aplicarNoDocumento(i18n.language);
i18n.on("languageChanged", (lng) => {
  gravarStorage(STORAGE_KEYS.language, lng);
  aplicarNoDocumento(lng);
});

/** Locale do Intl (números e moedas) para cada idioma. */
export function localeDe(lng) {
  return lng === "pt" ? "pt-BR" : "en-US";
}

export default i18n;
```

### 3.3 `src/hooks/useLanguage.js` — seu primeiro hook

Um **hook** é uma função cujo nome começa com `use` e que pode usar outros hooks do React. Ele serve para **reaproveitar lógica** entre componentes.

```js
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { localeDe } from "../i18n";

export function useLanguage() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const setLanguage = useCallback((lng) => i18n.changeLanguage(lng), [i18n]);
  return { language, setLanguage, locale: localeDe(language) };
}
```

Qualquer componente agora faz `const { language, locale } = useLanguage();`. O mesmo idioma será mandado para a API, que devolve os nomes das cartas traduzidos.

> 🤔 **`useCallback`** "memoriza" uma função: ela só é recriada quando as dependências (`[i18n]`) mudam. Isso evita que componentes filhos achem que receberam uma função nova a cada renderização.

### 3.4 `src/main.jsx`

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./i18n"; // inicia o i18next antes de qualquer componente
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Para testar, troque provisoriamente o `src/App.jsx` por:

```jsx
import { useTranslation } from "react-i18next";

const App = () => {
  const { t } = useTranslation();
  return <h1>{t("meta.title")}</h1>;
};

export default App;
```

> ⚠️ **Erro comum:** esquecer o `import "./i18n"` no `main.jsx`. Aí o `t()` devolve a própria chave (`meta.title`) em vez do texto.

✅ **Checkpoint:** a página mostra "Yu-Gi-Oh! Cartas" (ou "Yu-Gi-Oh! Cards" se seu navegador estiver em inglês) com as cores do tema escuro.

---

## Peça 4 — O modelo: dando forma à carta

Abra no navegador: <https://db.ygoprodeck.com/api/v7/cardinfo.php?id=46986414>. Você verá o JSON do **Mago Negro**. Repare: os nomes dos campos são em `snake_case` (`card_images`, `card_prices`), alguns campos só existem em monstros (`atk`, `def`, `level`), cartas Link não têm `def`...

Em vez de espalhar esses detalhes pelos componentes, criamos um **modelo**: uma função que recebe a carta "crua" da API e devolve um objeto limpo, sempre com o mesmo formato.

### 4.1 `src/model/FrameType.js`

Cada carta tem um `frameType` (`normal`, `effect`, `fusion`, `spell`, `trap`...). Aqui guardamos a **cor da moldura** e a cor do texto de cada um:

```js
export const FRAME_TYPES = {
  normal: { color: "#C9A55B", text: "#2A1E08" },
  effect: { color: "#C46A35", text: "#FFFFFF" },
  spell: { color: "#1D8F78", text: "#FFFFFF" },
  trap: { color: "#B4497E", text: "#FFFFFF" },
  // ritual, fusion, synchro, xyz, link, token, skill
  // e as versões *_pendulum com pendulum: true (veja o arquivo final)
};

const DESCONHECIDO = { color: "#8E8A98", text: "#FFFFFF" };

export function getFrame(frameType) {
  return FRAME_TYPES[frameType]
    ? { key: frameType, ...FRAME_TYPES[frameType] }
    : { key: "unknown", ...DESCONHECIDO };
}
```

E três listas usadas pelos filtros (os **valores** são os que a API aceita; os **nomes** traduzidos vão para os JSONs):

```js
export const CARD_TYPES = [
  { value: "Normal Monster", frame: "normal" },
  { value: "Effect Monster", frame: "effect" },
  // ... Ritual, Fusion, Synchro, XYZ, Link, Pendulum, Spell Card, Trap Card
];

export const ATTRIBUTES = ["DARK", "LIGHT", "EARTH", "WATER", "FIRE", "WIND", "DIVINE"];
export const SORT_OPTIONS = ["name", "new", "atk", "def", "level"];
```

### 4.2 `src/model/Card.js`

```js
import { imageSmallUrl, imageUrl } from "../config/appConfig";
import { getFrame } from "./FrameType";

export function createCard(api) {
  const isMonster = api.type?.includes("Monster") ?? false;
  const isLink = api.frameType === "link";
  const isXyz = api.frameType?.startsWith("xyz") ?? false;
  const imagem = api.card_images?.[0];

  return {
    id: api.id,
    name: api.name,
    type: api.type,
    frameType: api.frameType,
    frame: getFrame(api.frameType),
    desc: api.desc ?? "",
    pendDesc: api.pend_desc ?? null,
    monsterDesc: api.monster_desc ?? null,
    isMonster,
    isLink,
    isXyz,
    atk: api.atk ?? null,
    def: isLink ? null : (api.def ?? null),
    // ... level, linkval, linkmarkers, scale, race, attribute, archetype, typeline
    sets: api.card_sets ?? [],
    prices: api.card_prices?.[0] ?? null,
    image: imagem?.image_url ?? imageUrl(api.id),
    imageSmall: imagem?.image_url_small ?? imageSmallUrl(api.id),
    url: api.ygoprodeck_url ?? `https://ygoprodeck.com/card/?search=${api.id}`,
  };
}
```

> 🤔 **`?.` e `??`** — o *optional chaining* (`api.card_images?.[0]`) não quebra se `card_images` não existir; devolve `undefined`. O *nullish coalescing* (`api.atk ?? null`) usa o valor da direita só quando o da esquerda é `null` ou `undefined` (diferente do `||`, que também trocaria o `0` — e um monstro pode ter ATK 0!).

### 4.3 `src/i18n/useCardLabels.js`

O modelo guarda os valores **originais** da API (`"DARK"`, `"Spellcaster"`). A tradução acontece só na hora de mostrar, com este hook:

```js
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

export function useCardLabels() {
  const { t } = useTranslation();

  return useMemo(() => {
    const traduzir = (grupo, valor) =>
      valor ? t(`${grupo}.${valor}`, { defaultValue: valor }) : null;

    return {
      frame: (card) => t(`frame.${card.frame.key}.label`),
      frameShort: (card) => t(`frame.${card.frame.key}.short`),
      attribute: (card) => traduzir("attributes", card.attribute),
      race: (card) => (card.isMonster ? traduzir("races", card.race) : traduzir("spellTrapRaces", card.race)),
      // typeline, levelLabel e linkMarker: veja o arquivo final
    };
  }, [t]);
}
```

O `defaultValue: valor` garante que, se faltar uma tradução, aparece o texto original da API (melhor do que mostrar a chave).

Adicione nos JSONs os grupos `frame`, `cardTypes`, `attributes`, `races`, `spellTrapRaces`, `typeline` e `linkMarkers` (copie-os dos arquivos finais — são listas longas de nomes).

✅ **Checkpoint:** sem tela nova, mas `npm run lint` passa sem erros.

---

## Peça 5 — O service da API: buscando cartas

Um **service** é o arquivo que conversa com o mundo de fora. Os componentes nunca chamam `fetch` direto: eles pedem ao service ("me dá a carta 46986414") e recebem objetos prontos.

### 5.1 Conceitos rápidos

- **`fetch(url)`** faz uma requisição HTTP e devolve uma **Promise** (uma "promessa" de resposta futura).
- **`async/await`**: `await` "espera" a promessa resolver, deixando o código com cara de sequencial. Só pode ser usado dentro de uma função `async`.
- **CORS**: por segurança, o navegador só deixa um site ler respostas de outro domínio se esse outro domínio permitir. A YGOPRODeck permite, por isso chamamos direto do navegador, **sem back-end**.

### 5.2 `src/services/ygoApiService.js` — o coração: `getJson`

```js
import { API_BASE, PAGE_SIZE } from "../config/appConfig";
import i18n from "../i18n";
import { createCard } from "../model/Card";

const cache = new Map();

async function getJson(caminho, params = {}) {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== null && valor !== "") query.set(chave, valor);
  }
  const url = `${API_BASE}/${caminho}${query.size ? `?${query}` : ""}`;

  if (cache.has(url)) return cache.get(url);
  // ...continua
```

- `URLSearchParams` monta a *query string* (`?fname=dark&num=24`) já com os caracteres especiais escapados. Pulamos os parâmetros vazios.
- O `cache` é um `Map` em memória: **URL → promessa**. Se você voltar para uma página que já viu, a resposta vem na hora, sem nova requisição. Isso também respeita o limite da API (~20 req/s).

Continuando:

```js
  const promessa = (async () => {
    let resposta;
    try {
      resposta = await fetch(url);
    } catch {
      throw new Error(i18n.t("errors.network"));
    }

    const corpo = await resposta.json().catch(() => null);

    if (resposta.status === 400 && corpo?.error) return { data: [], meta: { total_rows: 0 } };
    if (resposta.status === 429) throw new Error(i18n.t("errors.rateLimit"));
    if (!resposta.ok || !corpo) throw new Error(i18n.t("errors.http", { status: resposta.status }));

    return corpo;
  })();

  cache.set(url, promessa);
  promessa.catch(() => cache.delete(url)); // erros não ficam no cache
  return promessa;
}
```

> 🤔 **Por que o status 400 vira lista vazia?** Uma peculiaridade da YGOPRODeck: quando a busca não encontra nada, ela responde **HTTP 400** com `{ "error": "No card matching..." }`. Para o nosso site, "não achei nada" não é um erro, é só uma lista vazia.

> 🤔 **Por que guardar a promessa e não o resultado?** Se dois componentes pedirem a mesma URL ao mesmo tempo, o segundo recebe a mesma promessa em andamento. Uma requisição só.

Adicione em `errors` nos JSONs: `network`, `rateLimit`, `http` (com `{{status}}`), e já aproveite para `invalidId` e `supabaseOff`, que serão usados depois.

### 5.3 As funções públicas

```js
function langParam(language) {
  return language && language !== "en" ? language : undefined;
}

export async function searchCards({ q, type, attribute, archetype, sort = "name", page = 1, language } = {}) {
  const corpo = await getJson("cardinfo.php", {
    fname: q?.trim(),
    type,
    attribute,
    archetype,
    sort,
    num: PAGE_SIZE,
    offset: (Math.max(1, page) - 1) * PAGE_SIZE,
    language: langParam(language),
  });

  const total = corpo.meta?.total_rows ?? corpo.data.length;
  return {
    cards: corpo.data.map(createCard),
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}
```

- `fname` = busca **parcial** pelo nome; `num` + `offset` = **paginação** (página 3 com 24 por página → pula 48).
- O inglês é o idioma padrão da API, então só mandamos `language` quando é `pt`.

Agora uma carta pelo id:

```js
export async function getCardById(id, language) {
  const corpo = await getJson("cardinfo.php", { id, language: langParam(language) });
  return corpo.data[0] ? createCard(corpo.data[0]) : null;
}
```

Várias cartas pelos ids (a API aceita `id=1,2,3`); mandamos em blocos de 50 e devolvemos **na ordem pedida**:

```js
export async function getCardsByIds(ids, language) {
  if (!ids.length) return [];
  const blocos = [];
  for (let i = 0; i < ids.length; i += 50) blocos.push(ids.slice(i, i + 50));

  const respostas = await Promise.all(
    blocos.map((bloco) => getJson("cardinfo.php", { id: bloco.join(","), language: langParam(language) })),
  );

  const porId = new Map(respostas.flatMap((r) => r.data).map((c) => [c.id, createCard(c)]));
  return ids.map((id) => porId.get(id)).filter(Boolean);
}
```

Por fim, a lista de arquétipos (para o filtro) e um sorteio:

```js
export async function getArchetypes() {
  const corpo = await getJson("archetypes.php");
  return corpo.map((a) => a.archetype_name).sort((a, b) => a.localeCompare(b));
}

/** Embaralha (Fisher-Yates) e devolve n itens, sem alterar a lista original. */
export function sortear(lista, n) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, n);
}
```

✅ **Checkpoint:** no `App.jsx` provisório, adicione temporariamente:

```jsx
import { getCardById } from "./services/ygoApiService";
getCardById(46986414, "pt").then(console.log);
```

Abra o DevTools (`F12` → Console): deve aparecer o objeto do **Mago Negro** já no formato do seu modelo, com o nome em português. Depois apague essas duas linhas.

---

## Peça 6 — Hooks próprios: `useAsync` e `useDebounce`

### 6.1 Estado e efeito, em uma frase cada

- **`useState`**: a "memória" do componente. Quando você muda o estado com o `set...`, o React desenha o componente de novo.
- **`useEffect`**: código que roda **depois** de desenhar, para "efeitos colaterais" (buscar dados, timers, ouvir eventos). Ele roda de novo quando alguma dependência da lista `[...]` muda, e a função que você **retorna** é a "limpeza", executada antes da próxima vez (ou quando o componente sai da tela).

### 6.2 `src/hooks/useAsync.js`

Quase toda página faz o mesmo: "buscar algo, mostrar *carregando*, depois o resultado ou o erro". Vamos escrever isso **uma vez**:

```js
import { useCallback, useEffect, useState } from "react";

export function useAsync(funcao, deps) {
  const [estado, setEstado] = useState({ data: null, error: null, loading: true });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    setEstado((s) => ({ data: s.data, error: null, loading: true }));
    funcao()
      .then((data) => ativo && setEstado({ data, error: null, loading: false }))
      .catch((error) => ativo && setEstado({ data: null, error, loading: false }));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tentativa]);

  const tentarDeNovo = useCallback(() => setTentativa((t) => t + 1), []);
  return { ...estado, tentarDeNovo };
}
```

Linha a linha do que importa:

- `let ativo = true` + a limpeza `ativo = false`: se o usuário digitar "dar", "dark", "dark m" rápido, três buscas saem. Quando a busca de "dar" chegar **depois** da de "dark m", ela é ignorada, porque o efeito daquela rodada já foi limpo. Isso evita a famosa **condição de corrida**.
- `data: s.data` ao recarregar: mantemos os dados antigos na tela enquanto os novos chegam (sem "piscar" vazio).
- `tentativa`: incrementar esse número força o efeito a rodar de novo. É o botão "Tentar de novo".

Uso: `const { data, loading, error, tentarDeNovo } = useAsync(() => getCardById(id), [id]);`

### 6.3 `src/hooks/useDebounce.js`

**Debounce** = "só faça depois que pararem de mexer". Sem ele, cada tecla digitada na busca dispararia uma requisição.

```js
import { useEffect, useState } from "react";

export function useDebounce(valor, atraso = 400) {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setAtrasado(valor), atraso);
    return () => clearTimeout(t);
  }, [valor, atraso]);
  return atrasado;
}
```

Cada vez que `valor` muda, o timer anterior é cancelado (limpeza) e um novo começa. Só quando você para de digitar por `atraso` ms o valor "atrasado" é atualizado.

✅ **Checkpoint:** `npm run lint` sem erros. Os hooks serão usados a partir da Peça 9.

---

## Peça 7 — O esqueleto: rotas, Header, Footer e 404

### 7.1 O que é uma rota?

Num site tradicional, cada página é um arquivo HTML. Num app React (**SPA**, *Single Page Application*), existe um só HTML; o **React Router** olha a URL e decide **qual componente** mostrar. Nossas rotas:

| URL | Página |
|---|---|
| `#/` | `HomePage` |
| `#/cartas` | `CardsPage` (lista) |
| `#/cartas/46986414` | `CardPage` (detalhes) |
| `#/favoritos` | `FavoritesPage` |
| qualquer outra | `NotFoundPage` |

> 🤔 **Por que `HashRouter` (com `#`)?** Com URLs "normais" (`/cartas/123`), ao recarregar a página o servidor procuraria um arquivo `/cartas/123` que não existe, e daria 404. Tudo depois do `#` **nunca vai para o servidor**, então funciona em qualquer hospedagem estática (Vercel, GitHub Pages) **sem configurar nada**.

### 7.2 Páginas provisórias

Crie em `src/pages/` os arquivos `HomePage.jsx`, `CardsPage.jsx`, `CardPage.jsx` e `FavoritesPage.jsx`, cada um com algo simples como:

```jsx
const CardsPage = () => <div className="page"><h1>Cartas</h1></div>;
export default CardsPage;
```

Um **componente** é só uma função que devolve **JSX** (HTML dentro do JavaScript). Repare: em JSX usamos `className` em vez de `class`.

### 7.3 `EmptyState` e `NotFoundPage`

Primeiro um componente reutilizável para telas vazias. Ele recebe **props** (as "configurações" que o pai passa, como atributos HTML):

```jsx
// src/components/EmptyState/EmptyState.jsx
import "./EmptyState.css";

/** Tela vazia com o próximo passo (um link ou botão em "action"). */
const EmptyState = ({ title, children, action }) => (
  <div className="empty">
    <h2>{title}</h2>
    {children && <p>{children}</p>}
    {action}
  </div>
);

export default EmptyState;
```

`children` é especial: é tudo o que você escreve **entre** as tags `<EmptyState>...</EmptyState>`. E `{children && <p>...}` é o jeito React de fazer um "if" dentro do JSX. Crie o `EmptyState.css` (copie do repositório).

```jsx
// src/pages/NotFoundPage.jsx
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState/EmptyState";

const NotFoundPage = () => {
  const { t } = useTranslation();
  return (
    <div className="page">
      <EmptyState
        title={t("notFound.title")}
        action={<Link to="/" className="button button--primary">{t("notFound.back")}</Link>}
      >
        {t("notFound.text")}
      </EmptyState>
    </div>
  );
};

export default NotFoundPage;
```

> ⚠️ **Erro comum:** usar `<a href="/">` para navegar. Isso recarrega o site inteiro. Use sempre `<Link to="/">` do React Router.

### 7.4 `Icon`

Ícones SVG desenhados à mão, num objeto `PATHS`:

```jsx
const PATHS = {
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />,
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.4-4.4" /></>),
  // sun, moon, external, left, right, alert, database, shuffle, refresh, volume, volumeOff
};

const Icon = ({ name, filled = false, size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"
       fill={filled ? "currentColor" : "none"} stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
       aria-hidden="true" focusable="false" {...rest}>
    {PATHS[name]}
  </svg>
);

export default Icon;
```

- `currentColor`: o ícone pega a cor do texto ao redor. Muda com o tema sozinho.
- `...rest`: qualquer outra prop que você passar vai direto para o `<svg>`.
- `<>...</>` é um **Fragment**: agrupa elementos sem criar uma `<div>` extra.

Copie os demais caminhos do arquivo final.

### 7.5 `Header` (primeira versão) e `Footer`

```jsx
// src/components/Header/Header.jsx (versão inicial)
import { useTranslation } from "react-i18next";
import { NavLink, Link } from "react-router-dom";
import logo from "../../assets/images/logo-yugioh.webp";
import "./Header.css";

const Header = () => {
  const { t } = useTranslation();
  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__brand" aria-label={t("header.homeAria")}>
          <img src={logo} alt="" width="120" height="42" />
          <span>{t("header.brand")}</span>
        </Link>
        <nav className="header__nav" aria-label={t("header.navAria")}>
          <NavLink to="/" end>{t("header.home")}</NavLink>
          <NavLink to="/cartas">{t("header.cards")}</NavLink>
          <NavLink to="/favoritos">{t("header.favorites")}</NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;
```

- `import logo from "...webp"`: o Vite transforma a imagem numa URL. Assim ela entra no build com nome único.
- `NavLink` é um `Link` que ganha a classe `active` quando a rota é a atual (para destacar o menu). O `end` no `/` evita que "Início" fique ativo em todas as páginas.

O `Footer` mostra o friso de hieróglifos e os créditos. Ele usa o componente `<Trans>`, que permite pôr **links dentro de um texto traduzido**:

```jsx
const link = (href) => <a href={href} target="_blank" rel="noreferrer" />;

<Trans
  i18nKey="footer.credits"
  components={{
    api: link("https://ygoprodeck.com/api-guide/"),
    supabase: link("https://supabase.com/"),
    bits: link("https://reactbits.dev/animations/splash-cursor"),
  }}
/>
```

No JSON, o texto usa as "tags" com esses nomes: `"credits": "Dados da <api>YGOPRODeck</api> · favoritos no <supabase>Supabase</supabase> ..."`. Monte o resto do `Footer.jsx` (friso com `{FRISO}` e `footer.legal`) olhando o arquivo final. Copie `Header.css` e `Footer.css`.

### 7.6 `App.jsx` com as rotas

```jsx
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer/Footer";
import Header from "./components/Header/Header";
import CardPage from "./pages/CardPage";
import CardsPage from "./pages/CardsPage";
import FavoritesPage from "./pages/FavoritesPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

/** Volta ao topo ao trocar de página (mas não ao mudar só os filtros). */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
```

`ScrollToTop` é um componente que não desenha nada (`return null`): só reage à troca de `pathname`. Como os filtros ficam na *query string* (`?q=...`) e não no `pathname`, mudar filtro **não** rola para o topo.

```jsx
const App = () => {
  const { t } = useTranslation();
  return (
    <HashRouter>
      <ScrollToTop />
      <a href="#conteudo" className="skip-link"
         onClick={(e) => { e.preventDefault(); document.getElementById("conteudo")?.focus(); }}>
        {t("skipLink")}
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cartas" element={<CardsPage />} />
          <Route path="/cartas/:id" element={<CardPage />} />
          <Route path="/favoritos" element={<FavoritesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </HashRouter>
  );
};

export default App;
```

- `:id` é um **parâmetro de rota**: em `#/cartas/46986414`, `id` vale `"46986414"`.
- O **skip link** ("Pular para o conteúdo") aparece quando quem navega pelo teclado aperta `Tab`. O `preventDefault` é necessário porque, com `HashRouter`, um `href="#conteudo"` mudaria a rota!

✅ **Checkpoint:** `npm run dev` mostra o cabeçalho com o logo e o rodapé. Clicar em "Cartas" e "Favoritas" troca a página e a URL (`#/cartas`). Digite `#/qualquercoisa` na barra: aparece a página 404.

---

## Peça 8 — As peças visuais da carta

### 8.1 `CardImage` — imagem com plano B

```jsx
import { useState } from "react";
import "./CardImage.css";

const CardImage = ({ card, size = "small", ...rest }) => {
  const [falhou, setFalhou] = useState(false);

  if (falhou) {
    return (
      <div className="card-image card-image--fallback"
           style={{ "--frame": card.frame.color, "--frame-text": card.frame.text }}
           role="img" aria-label={card.name}>
        <span>{card.name}</span>
      </div>
    );
  }

  return (
    <img
      className="card-image"
      src={size === "large" ? card.image : card.imageSmall}
      alt={card.name}
      loading="lazy"
      decoding="async"
      width={size === "large" ? 421 : 168}
      height={size === "large" ? 614 : 246}
      onError={() => setFalhou(true)}
      {...rest}
    />
  );
};

export default CardImage;
```

- Este é seu primeiro **estado local**: `falhou` começa `false`; se a imagem der erro (`onError`), vira `true` e o componente se redesenha mostrando uma moldura colorida com o nome.
- `style={{ "--frame": ... }}`: passamos **variáveis CSS** pelo React. O CSS usa `var(--frame)`. Assim, uma única classe serve para todas as cores de moldura.
- `loading="lazy"`: a imagem só baixa quando chega perto da tela. `width`/`height` reservam o espaço e evitam a página "pular".

### 8.2 `CardTile` — uma carta na grade

```jsx
import { memo } from "react";
import { Link } from "react-router-dom";
import { useCardLabels } from "../../i18n/useCardLabels";
import { formatarStat } from "../../utils/format";
import CardImage from "../CardImage/CardImage";
import FavoriteButton from "../FavoriteButton/FavoriteButton";
import "./CardTile.css";

const CardTile = memo(({ card }) => {
  const labels = useCardLabels();

  return (
    <li className="tile" style={{ "--frame": card.frame.color, "--frame-text": card.frame.text }}>
      <Link to={`/cartas/${card.id}`} className="tile__link">
        <div className="tile__art"><CardImage card={card} /></div>
        <div className="tile__body">
          <h3 className="tile__name">{card.name}</h3>
          <p className="tile__meta">
            <span className="tile__frame" title={labels.frame(card)}>{labels.frameShort(card)}</span>
            {card.isMonster ? (
              <span className="tile__stats">
                {formatarStat(card.atk)}
                <span aria-hidden="true">/</span>
                {card.isLink ? `LINK-${card.linkval}` : formatarStat(card.def)}
              </span>
            ) : (
              <span className="tile__stats">{labels.race(card)}</span>
            )}
          </p>
        </div>
      </Link>
      <div className="tile__fav">
        <FavoriteButton card={card} />
      </div>
    </li>
  );
});

CardTile.displayName = "CardTile";
export default CardTile;
```

- `memo(...)`: o React **pula** redesenhar este componente se a prop `card` for a mesma. Numa grade com 24 cartas, isso economiza trabalho.
- `condição ? A : B` dentro do JSX: o "if/else" do React.

> ⚠️ **Ainda não existe `FavoriteButton`!** Por enquanto, **comente** o import e o `<div className="tile__fav">...</div>`. Vamos descomentar na Peça 13.

### 8.3 `CardGrid` — a grade com "cartas viradas" enquanto carrega

```jsx
import { useTranslation } from "react-i18next";
import CardTile from "../CardTile/CardTile";
import "./CardGrid.css";

const CardGrid = ({ cards, loading = false, placeholders = 12 }) => {
  const { t } = useTranslation();

  if (loading && !cards?.length) {
    return (
      <ul className="grid" aria-busy="true" aria-label={t("cards.loadingAria")}>
        {Array.from({ length: placeholders }, (_, i) => (
          <li key={i} className="grid__placeholder" />
        ))}
      </ul>
    );
  }

  return (
    <ul className={`grid${loading ? " grid--refreshing" : ""}`} aria-busy={loading}>
      {cards.map((card) => (
        <CardTile key={card.id} card={card} />
      ))}
    </ul>
  );
};

export default CardGrid;
```

> 🤔 **Por que a `key`?** Quando você desenha uma lista com `map`, o React precisa de uma `key` **única e estável** para saber qual item é qual entre uma renderização e outra. Use o id do dado, não o índice (o índice só é aceitável nos placeholders, que são todos iguais).

Copie `CardImage.css`, `CardTile.css` e `CardGrid.css` do repositório.

✅ **Checkpoint:** no `CardsPage.jsx` provisório, teste:

```jsx
import { useAsync } from "../hooks/useAsync";
import { searchCards } from "../services/ygoApiService";
import CardGrid from "../components/CardGrid/CardGrid";

const CardsPage = () => {
  const { data, loading } = useAsync(() => searchCards({ q: "dark magician" }), []);
  return <div className="page"><CardGrid cards={data?.cards ?? []} loading={loading} /></div>;
};
export default CardsPage;
```

Em `#/cartas` você deve ver as "cartas viradas" piscando e, em seguida, as cartas do Mago Negro. Clicar numa carta leva para `#/cartas/<id>`.

---

## Peça 9 — A página de lista: busca, filtros e paginação

Agora a página de verdade. A grande ideia aqui: **o estado da busca mora na URL** (`#/cartas?q=dark&type=Spell+Card&page=2`). Vantagens: o botão "voltar" funciona, dá para recarregar sem perder a busca e dá para **mandar o link** para um amigo.

### 9.1 `Pagination`

```jsx
import { Trans, useTranslation } from "react-i18next";
import Icon from "../Icon/Icon";
import "./Pagination.css";

const Pagination = ({ page, totalPages, onChange }) => {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label={t("pagination.aria")}>
      <button type="button" className="button button--ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <Icon name="left" size={18} /> {t("pagination.previous")}
      </button>
      <span className="pagination__label">
        <Trans i18nKey="pagination.label" values={{ page, total: totalPages }} components={{ strong: <strong /> }} />
      </span>
      <button type="button" className="button button--ghost" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        {t("pagination.next")} <Icon name="right" size={18} />
      </button>
    </nav>
  );
};

export default Pagination;
```

Repare no padrão: o componente **não decide** o que acontece ao trocar de página. Ele só **avisa o pai** chamando `onChange(novaPagina)`. Isso se chama "levantar o estado": quem manda é a página.

### 9.2 `FilterBar`

Um componente **controlado**: ele não tem estado próprio; recebe os valores por props e avisa as mudanças por callbacks.

```jsx
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { ATTRIBUTES, CARD_TYPES, SORT_OPTIONS } from "../../model/FrameType";
import Icon from "../Icon/Icon";
import "./FilterBar.css";

const FilterBar = ({ busca, onBusca, filtros, onFiltro, archetypes, onLimpar, temFiltro }) => {
  const { t } = useTranslation();
  const id = useId();
```

`useId()` gera um id único, para ligar `<label htmlFor>` ao `<input id>` sem risco de repetir.

O campo de busca:

```jsx
      <label className="filters__search" htmlFor={`${id}-q`}>
        <Icon name="search" />
        <span className="visually-hidden">{t("filters.searchLabel")}</span>
        <input
          id={`${id}-q`}
          type="search"
          placeholder={t("filters.searchPlaceholder")}
          value={busca}
          onChange={(e) => onBusca(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onBusca("")}
          autoComplete="off"
        />
      </label>
```

Um `select` de tipo (o de atributo e o de ordenação seguem o mesmo molde, usando `ATTRIBUTES` e `SORT_OPTIONS`):

```jsx
        <label className="field">
          <span>{t("filters.type")}</span>
          <select value={filtros.type} onChange={(e) => onFiltro("type", e.target.value)}>
            <option value="">{t("filters.all")}</option>
            {CARD_TYPES.map((tipo) => (
              <option key={tipo.value} value={tipo.value}>{t(`cardTypes.${tipo.value}`)}</option>
            ))}
          </select>
        </label>
```

E o arquétipo usa um `<input list>` + `<datalist>`: o navegador sugere as opções enquanto você digita, mas aceita texto livre.

```jsx
        <label className="field field--wide">
          <span>{t("filters.archetype")}</span>
          <input list={`${id}-arch`} value={filtros.archetype}
                 onChange={(e) => onFiltro("archetype", e.target.value)}
                 placeholder={t("filters.archetypePlaceholder")} />
          <datalist id={`${id}-arch`}>
            {archetypes.map((a) => <option key={a} value={a} />)}
          </datalist>
        </label>
```

Feche com o botão "Limpar" (só aparece se `temFiltro`). Monte a estrutura `div.filters > label.filters__search + div.filters__row` olhando o arquivo final e copie o `FilterBar.css`.

### 9.3 `CardsPage` — juntando tudo

Primeiro, **ler** os filtros da URL com `useSearchParams` (é como um `useState`, mas guardado na *query string*):

```jsx
const FILTROS = ["type", "attribute", "archetype"];

const CardsPage = () => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const { language, locale } = useLanguage();
  const [archetypes, setArchetypes] = useState([]);

  const q = params.get("q") ?? "";
  const filtros = {
    type: params.get("type") ?? "",
    attribute: params.get("attribute") ?? "",
    archetype: params.get("archetype") ?? "",
    sort: params.get("sort") ?? "name",
  };
  const page = Math.max(1, Number(params.get("page")) || 1);
```

Agora a busca digitada. Ela fica num estado **local** (`busca`) para o input responder na hora, e só vai para a URL depois do debounce:

```jsx
  const [busca, setBusca] = useState(q);
  const buscaAtrasada = useDebounce(busca, 450);
  const archetypeAtrasado = useDebounce(filtros.archetype, 450);

  // Se a URL mudar por fora (botão voltar), o input acompanha.
  useEffect(() => {
    setBusca(q);
  }, [q]);

  // Depois da pausa na digitação, grava na URL.
  useEffect(() => {
    if (buscaAtrasada.trim() === q.trim()) return;
    atualizar({ q: buscaAtrasada.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscaAtrasada]);

  // Lista de arquétipos: busca uma vez só (deps vazias).
  useEffect(() => {
    getArchetypes().then(setArchetypes).catch(() => setArchetypes([]));
  }, []);
```

A função que **escreve** na URL:

```jsx
  function atualizar(mudancas, { manterPagina = false } = {}) {
    setParams(
      (atual) => {
        const novo = new URLSearchParams(atual);
        for (const [chave, valor] of Object.entries(mudancas)) {
          if (valor === "" || valor === null || valor === undefined || (chave === "sort" && valor === "name")) novo.delete(chave);
          else novo.set(chave, String(valor));
        }
        if (!manterPagina) novo.delete("page");
        return novo;
      },
      { replace: true },
    );
  }
```

- Valores vazios (e o `sort=name`, que é o padrão) são **removidos**, para a URL ficar limpa.
- Mudou um filtro? Volta para a página 1 (`delete("page")`). Faz sentido: a página 7 de "todas" talvez nem exista em "Magias".
- `replace: true`: não cria uma entrada no histórico a cada tecla.

A busca em si, com o `useAsync`:

```jsx
  const { data, loading, error, tentarDeNovo } = useAsync(
    () => searchCards({ q, ...filtros, archetype: archetypeAtrasado, page, language }),
    [q, filtros.type, filtros.attribute, archetypeAtrasado, filtros.sort, page, language],
  );

  const temFiltro = Boolean(q || FILTROS.some((f) => filtros[f]) || filtros.sort !== "name");

  const mudarPagina = (nova) => {
    atualizar({ page: nova }, { manterPagina: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
```

> 🤔 **Por que listar `filtros.type` e não `filtros` nas dependências?** O objeto `filtros` é **recriado** a cada renderização. Para o React, um objeto novo é sempre "diferente", e o efeito rodaria em loop infinito. Por isso listamos os valores **primitivos** (strings, números).

O JSX: cabeçalho com a contagem, a `FilterBar` e três situações possíveis (erro, vazio, grade):

```jsx
  return (
    <div className="page">
      <header className="page-head">
        <h1>{t("cards.title")}</h1>
        <p>
          {data && !loading
            ? data.total
              ? t("cards.found", { count: data.total, formatted: formatarNumero(data.total, locale) })
              : t("cards.none")
            : t("cards.loading")}
        </p>
        <p className="page-head__hint">{t("cards.hint")}</p>
      </header>

      <FilterBar
        busca={busca}
        onBusca={setBusca}
        filtros={filtros}
        onFiltro={(chave, valor) => atualizar({ [chave]: valor })}
        archetypes={archetypes}
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(""); setParams({}, { replace: true }); }}
      />

      {error ? (
        /* div.cards-error com Icon "alert", a mensagem e botão tentarDeNovo */
      ) : data && !loading && data.cards.length === 0 ? (
        /* EmptyState "cards.emptyTitle" com botão "cards.clearAll" */
      ) : (
        <>
          <CardGrid cards={data?.cards ?? []} loading={loading} />
          {data && <Pagination page={page} totalPages={data.totalPages} onChange={mudarPagina} />}
        </>
      )}
    </div>
  );
```

Complete os dois blocos comentados olhando o arquivo final.

> 🤔 **Plurais no i18next:** `t("cards.found", { count })` escolhe sozinho entre `found_one` ("1 carta encontrada") e `found_other` ("{{formatted}} cartas encontradas") nos JSONs.

✅ **Checkpoint:** em `#/cartas`, digite "dragon": depois de meio segundo a URL muda para `?q=dragon` e a grade atualiza. Escolha "Magia" no tipo, avance de página, recarregue a página (`F5`): tudo continua igual. Use o botão "voltar" do navegador. Busque "xyzxyz": aparece o estado vazio.

---

## Peça 10 — A página de detalhes da carta

### 10.1 Ler o id e buscar a carta

```jsx
const CardPage = () => {
  const { t } = useTranslation();
  const labels = useCardLabels();
  const { id } = useParams();
  const { language, locale } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [todosSets, setTodosSets] = useState(false);

  const { data: card, loading, error, tentarDeNovo } = useAsync(() => getCardById(id, language), [id, language]);

  const voltar = () => (location.key !== "default" ? navigate(-1) : navigate("/cartas"));
```

- `useParams()` lê o `:id` da rota.
- `voltar`: se a pessoa veio de outra página do site, volta no histórico (`navigate(-1)`, mantendo os filtros!). Se abriu o link direto (`location.key === "default"`), vai para a lista.

### 10.2 Os três "retornos antecipados"

Antes do JSX principal, tratamos os casos especiais e **retornamos cedo**:

```jsx
  if (loading && !card) {
    return (
      <div className="page">
        <div className="card-page card-page--loading" aria-busy="true">
          <div className="grid__placeholder" />
          <p>{t("card.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) { /* EmptyState com "card.loadError" e botão tentarDeNovo */ }

  if (!card) { /* EmptyState "card.notFound" com Link para /cartas */ }
```

> ⚠️ **Erro comum:** colocar um `return` antecipado **antes** de chamar algum hook. Todos os hooks (`useState`, `useAsync`...) precisam ser chamados **sempre, na mesma ordem**, no topo do componente. Só depois vêm os `if (...) return`.

### 10.3 A carta inclinável (`TiltCard`)

No mesmo arquivo, acima de `CardPage`, um componente que inclina a carta seguindo o mouse. Ele usa **`useRef`**: uma "caixinha" que guarda uma referência ao elemento do DOM **sem causar nova renderização**.

```jsx
const TiltCard = ({ card }) => {
  const ref = useRef(null);

  const mover = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;   // 0 (esquerda) a 1 (direita)
    const y = (e.clientY - r.top) / r.height;   // 0 (topo) a 1 (base)
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
    el.style.setProperty("--shine", "1");
  };

  const sair = () => { /* zera --rx, --ry e --shine */ };

  return (
    <div className="tilt" ref={ref} onPointerMove={mover} onPointerLeave={sair}>
      <CardImage card={card} size="large" loading="eager" />
      <span className="tilt__shine" aria-hidden="true" />
    </div>
  );
};
```

> 🤔 **Por que não usar `useState` para a inclinação?** O mouse se move dezenas de vezes por segundo. Com estado, o React redesenharia o componente a cada movimento. Escrevendo variáveis CSS direto no elemento (via `ref`), o navegador só recalcula o `transform`, muito mais leve. O CSS (`CardPage.css`) faz `transform: rotateX(var(--rx)) rotateY(var(--ry))` e um brilho com `radial-gradient` em `var(--gx) var(--gy)`.

### 10.4 O conteúdo da carta

Constantes no topo do arquivo:

```jsx
const LOJAS = [
  { campo: "cardmarket_price", nome: "Cardmarket", formatar: formatarEuro },
  { campo: "tcgplayer_price", nome: "TCGplayer", formatar: formatarDolar },
  { campo: "ebay_price", nome: "eBay", formatar: formatarDolar },
  { campo: "amazon_price", nome: "Amazon", formatar: formatarDolar },
  { campo: "coolstuffinc_price", nome: "CoolStuffInc", formatar: formatarDolar },
];

const SETS_VISIVEIS = 8;
```

Antes do `return` principal, preparamos os dados:

```jsx
  const precos = LOJAS
    .map((l) => ({ ...l, valor: l.formatar(card.prices?.[l.campo], locale) }))
    .filter((l) => l.valor);
  const sets = todosSets ? card.sets : card.sets.slice(0, SETS_VISIVEIS);
```

O JSX é longo, mas é só HTML com condições. A estrutura:

```
div.page
├── button.back  (voltar)
├── <SupabaseNotice />          ← adicione na Peça 13
└── article.card-page  style={{ "--frame": ..., "--frame-text": ... }}
    ├── div.card-page__art → <TiltCard card={card} />
    └── div.card-page__info
        ├── p.card-page__frame  (tipo da moldura)
        ├── h1.card-page__name
        ├── dl.facts  (atributo, tipo/propriedade, nível★, escala, ATK, DEF, LINK)
        ├── p.card-page__typeline  [Spellcaster / Normal]
        ├── div.card-page__text  (efeito; cartas de Pêndulo mostram 2 textos)
        ├── div.card-page__actions  (FavoriteButton variant="full" ← Peça 13 + link "ver na YGOPRODeck")
        ├── dl.card-page__extra  (passcode, arquétipo como Link para a lista filtrada, setas Link)
        ├── section preços  (ul.prices)
        └── section coleções (table.sets + botão "ver todas"/"ver menos")
```

Dois trechos para você entender o padrão. Um item da lista de "fatos", que só aparece para monstros:

```jsx
{card.isMonster && (
  <div>
    <dt>ATK</dt>
    <dd className="facts__stat">{formatarStat(card.atk)}</dd>
  </div>
)}
```

E o botão que mostra todas as coleções, alternando um estado booleano:

```jsx
{card.sets.length > SETS_VISIVEIS && (
  <button type="button" className="button button--ghost sets__more" onClick={() => setTodosSets((v) => !v)}>
    {todosSets ? t("card.showLess") : t("card.showAllSets", { count: card.sets.length })}
  </button>
)}
```

> 🤔 **`setTodosSets((v) => !v)`** usa a forma de **função** do `set`: "pegue o valor atual e inverta". É o jeito seguro quando o novo estado depende do anterior.

Monte o restante consultando o arquivo final e copie o `CardPage.css`.

✅ **Checkpoint:** clique numa carta na lista. Você vê a imagem grande (que inclina com o mouse), atributos, efeito, preços e coleções. O link do arquétipo leva à lista filtrada. "Voltar" retorna à lista **com os filtros**. `#/cartas/1` mostra "carta não encontrada".

---

## Peça 11 — Tema claro/escuro e seletor de idioma

### 11.1 `src/hooks/useTheme.js`

```js
import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEYS } from "../config/appConfig";
import { gravarStorage } from "../utils/storage";

export function useTheme() {
  const [tema, setTema] = useState(() => document.documentElement.dataset.theme || "light");

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    document.documentElement.style.colorScheme = tema;
  }, [tema]);

  const alternar = useCallback(() => {
    setTema((atual) => {
      const novo = atual === "dark" ? "light" : "dark";
      gravarStorage(STORAGE_KEYS.theme, novo);
      return novo;
    });
  }, []);

  return { tema, alternar };
}
```

- `useState(() => ...)`: o estado inicial é **lido do `<html>`**, onde o script do `index.html` já colocou o tema certo. A forma com função (`() =>`) roda só uma vez.
- O `useEffect` sincroniza o React com o DOM sempre que `tema` muda.

### 11.2 Ferramentas no `Header`

Adicione ao `Header` os imports de `useTheme`, `useLanguage`, `IDIOMAS` e `Icon`, e logo após o `<nav>`:

```jsx
const { tema, alternar } = useTheme();
const { language, setLanguage } = useLanguage();
// ...
<div className="header__tools">
  <label className="header__lang">
    <span className="visually-hidden">{t("language.label")}</span>
    <select value={language} onChange={(e) => setLanguage(e.target.value)}>
      {IDIOMAS.map((id) => (
        <option key={id} value={id} lang={id}>{t(`language.${id}`)}</option>
      ))}
    </select>
  </label>

  <button
    type="button"
    className="icon-button"
    onClick={alternar}
    aria-label={tema === "dark" ? t("header.themeToLight") : t("header.themeToDark")}
    title={tema === "dark" ? t("header.themeToLight") : t("header.themeToDark")}
  >
    <Icon name={tema === "dark" ? "sun" : "moon"} />
  </button>
</div>
```

> 🤔 **`aria-label`**: um botão só com ícone não tem texto. Leitores de tela (usados por pessoas cegas) leem o `aria-label` em voz alta.

✅ **Checkpoint:** o botão sol/lua troca o tema e, ao recarregar, o tema escolhido continua. Troque para "English": a interface **e os nomes das cartas** mudam (a API é chamada de novo com o novo idioma, porque `language` está nas dependências do `useAsync`).

---

## Peça 12 — Supabase: o banco dos favoritos

Agora a parte de "back-end"... sem back-end! O **Supabase** é um PostgreSQL na nuvem que já vem com uma **API HTTP** (a *Data API*). O navegador fala com ela direto.

### 12.1 Criar o projeto no Supabase

1. Entre em [supabase.com](https://supabase.com/) e clique em **New project**.
2. **Name**: `yugioh` (por exemplo). **Database Password**: crie e guarde (ela **não** vai para o React). **Region**: *South America (São Paulo)*.
3. Clique em **Create new project** e espere ficar pronto.

### 12.2 A tabela e a segurança (`supabase_favorites.sql`)

Crie o arquivo `supabase_favorites.sql` na raiz do projeto. Vamos por partes.

**A tabela:**

```sql
create table if not exists public.favorite_cards (
    owner_token uuid        not null,
    card_id     integer     not null check (card_id > 0),
    created_at  timestamptz not null default now(),
    primary key (owner_token, card_id)
);
```

Um favorito = "o navegador X marcou a carta Y". A chave primária composta impede favoritar a mesma carta duas vezes.

**Trancar a tabela:**

```sql
alter table public.favorite_cards enable row level security;
revoke all on public.favorite_cards from anon, authenticated;
```

> 🤔 **O que é RLS?** *Row Level Security* = segurança por linha. Com o RLS ligado e **nenhuma** permissão direta, o visitante (papel `anon`) não consegue ler, inserir nem apagar **nada** na tabela. Mas então como ele favorita? Por **funções**.

**Função que lista os favoritos de UM navegador:**

```sql
create or replace function public.list_my_favorite_cards(p_owner_token uuid)
returns table (card_id integer, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
    select f.card_id, f.created_at
      from public.favorite_cards f
     where f.owner_token = p_owner_token
     order by f.created_at desc, f.card_id;
$$;
```

`security definer` faz a função rodar com as permissões de **quem a criou** (você, o dono), e não do visitante. Ela consegue ler a tabela, mas **só devolve** as linhas do `owner_token` informado. Ninguém consegue listar os favoritos dos outros sem saber o UUID deles.

**Função que alterna (liga/desliga) um favorito:**

```sql
create or replace function public.toggle_favorite_card(p_owner_token uuid, p_card_id integer)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
    if p_owner_token is null or p_card_id is null then
        raise exception 'owner_token e card_id são obrigatórios' using errcode = '22004';
    end if;

    delete from public.favorite_cards
     where owner_token = p_owner_token
       and card_id     = p_card_id;

    if found then
        return false;          -- existia: apagamos, não é mais favorita
    end if;

    insert into public.favorite_cards (owner_token, card_id)
    values (p_owner_token, p_card_id)
    on conflict do nothing;

    return true;               -- não existia: inserimos, agora é favorita
end;
$$;
```

> 🤔 **Por que "tenta apagar; se não apagou, insere" numa função só?** Tudo roda numa **transação**. Se fizéssemos "consultar → decidir → gravar" pelo navegador, dois cliques rápidos poderiam se atropelar.

**Liberar só as funções:**

```sql
revoke execute on function public.list_my_favorite_cards(uuid) from public;
revoke execute on function public.toggle_favorite_card(uuid, integer) from public;
grant execute on function public.list_my_favorite_cards(uuid) to anon, authenticated;
grant execute on function public.toggle_favorite_card(uuid, integer) to anon, authenticated;

notify pgrst, 'reload schema';
```

O `notify pgrst` avisa a Data API para "enxergar" as funções novas na hora.

No Supabase, abra **SQL Editor**, cole o arquivo inteiro e clique em **Run**.

✅ **Checkpoint:** em **Table Editor** aparece a tabela `favorite_cards` (vazia) e em **Database → Functions** as duas funções.

### 12.3 Variáveis de ambiente

Uma **variável de ambiente** é uma configuração que fica **fora do código** (num arquivo `.env`), para que cada pessoa use os seus próprios valores sem alterar o código.

Crie o `.env.example` (vai para o Git, como modelo):

```properties
# ---------- Supabase ----------
# Project Settings > Data API > Project URL
VITE_SUPABASE_URL=https://<project-ref>.supabase.co

# Project Settings > API Keys > Publishable key (sb_publishable_...)
# A chave "anon" (legacy) também funciona.
# NUNCA coloque aqui a secret key / service_role: tudo que começa com VITE_ vai para o navegador.
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxxxxxx
```

Copie para `.env.local` (este **não** vai para o Git; confira que o `.gitignore` do Vite já ignora `*.local`):

```bash
cp .env.example .env.local
```

Preencha com os **seus** valores:

- **Project Settings → Data API** → copie a *Project URL* para `VITE_SUPABASE_URL`.
- **Project Settings → API Keys** → copie a *Publishable key* (`sb_publishable_...`) para `VITE_SUPABASE_PUBLISHABLE_KEY`, no lugar de `SUA_CHAVE_AQUI`.

> ⚠️ **Erro comum (e perigoso):** usar a **secret key** (`sb_secret_...`) ou a `service_role`. Elas **ignoram o RLS**. E tudo que começa com `VITE_` é embutido no JavaScript que vai para o navegador: qualquer visitante consegue ler. A chave **publicável** foi feita para ficar pública; quem protege os dados é o RLS + as funções.

> ⚠️ **Erro comum:** alterar o `.env.local` e não ver diferença. O Vite só lê esse arquivo **quando inicia**: pare (`Ctrl+C`) e rode `npm run dev` de novo.

### 12.4 `src/config/supabaseClient.js`

```js
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
```

`import.meta.env` é como o Vite entrega as variáveis. **Só** as que começam com `VITE_` chegam ao navegador (é uma proteção).

Queremos que o site **funcione mesmo sem Supabase** (as cartas não dependem dele). Então verificamos se os valores são reais ou ainda os de exemplo:

```js
function urlValida(valor) {
  try {
    return Boolean(valor) && !valor.includes("<") && new URL(valor).protocol.startsWith("http");
  } catch {
    return false;
  }
}

function chaveValida(valor) {
  return Boolean(valor) && !/x{8,}/i.test(valor);
}

export const supabaseConfigurado = urlValida(url) && chaveValida(key);

export const supabase = supabaseConfigurado
  ? createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;
```

- Sem essa checagem, `createClient` com `<project-ref>` lançaria um erro e a página ficaria **em branco**.
- `persistSession: false`: não há login neste projeto, então não guardamos sessão.

### 12.5 Repository e service dos favoritos

Separamos em duas camadas:

- **repository** = *como* falar com o Supabase (detalhe técnico).
- **service** = *regras* do negócio (validar o id, usar o token deste navegador).

`src/repository/favoriteRepository.js`:

```js
import { supabase } from "../config/supabaseClient";
import i18n from "../i18n";

function verificar(error) {
  if (error) {
    throw new Error(`Supabase: ${error.message}`);
  }
}

function cliente() {
  if (!supabase) {
    throw new Error(i18n.t("errors.supabaseOff"));
  }
  return supabase;
}

export async function findAllByOwnerToken(ownerToken) {
  const { data, error } = await cliente().rpc("list_my_favorite_cards", {
    p_owner_token: ownerToken,
  });
  verificar(error);
  return (data ?? []).map((linha) => Number(linha.card_id));
}

export async function toggleByOwnerToken(ownerToken, cardId) {
  const { data, error } = await cliente().rpc("toggle_favorite_card", {
    p_owner_token: ownerToken,
    p_card_id: cardId,
  });
  verificar(error);
  return data === true;
}
```

`rpc("nome", { params })` chama uma **função SQL** pela Data API (RPC = *Remote Procedure Call*). Os nomes dos parâmetros precisam ser **iguais** aos da função (`p_owner_token`, `p_card_id`).

`src/services/favoriteService.js`:

```js
import { supabaseConfigurado } from "../config/supabaseClient";
import { findAllByOwnerToken, toggleByOwnerToken } from "../repository/favoriteRepository";
import i18n from "../i18n";
import { getOwnerToken } from "../utils/storage";

export const favoritosDisponiveis = supabaseConfigurado;

export async function getFavoriteIds() {
  return findAllByOwnerToken(getOwnerToken());
}

export async function toggle(cardId) {
  const id = Number(cardId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(i18n.t("errors.invalidId", { id: cardId }));
  }
  return toggleByOwnerToken(getOwnerToken(), id);
}
```

✅ **Checkpoint:** temporariamente, no `App.jsx`:

```jsx
import { toggle, getFavoriteIds } from "./services/favoriteService";
toggle(46986414).then(console.log).then(() => getFavoriteIds().then(console.log));
```

No console: `true` e depois `[46986414]`. No **Table Editor** do Supabase aparece a linha. (Recarregar alterna de novo: `false` e `[]`.) Apague as linhas de teste.

---

## Peça 13 — Favoritos na tela: Context, estrela, aviso e página

### 13.1 O problema: estado compartilhado

A **estrela** aparece em cada carta da grade, na página de detalhes, no contador do menu, na página de favoritas e na home. Todos precisam da **mesma** lista de ids. Passar isso por props de pai para filho para neto... seria um inferno (o famoso *prop drilling*).

A **Context API** resolve: um componente **Provider** no topo guarda o estado, e qualquer componente abaixo dele lê esse estado com `useContext`. Pense numa **rede Wi-Fi**: o roteador (Provider) fica num lugar, e qualquer aparelho da casa (componente) se conecta.

### 13.2 `src/hooks/useFavoritos.js`

```js
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { favoritosDisponiveis, getFavoriteIds, toggle } from "../services/favoriteService";

const FavoritosContext = createContext(null);
```

O provider tem 4 estados. O `status` é uma pequena "máquina de estados":

| status | significado |
|---|---|
| `"desativado"` | `.env.local` ausente → estrelas desabilitadas |
| `"carregando"` | buscando os favoritos |
| `"pronto"` | tudo certo, dá para favoritar |
| `"erro"` | a conexão falhou → estrelas desabilitadas + "Tentar de novo" |

```js
export function FavoritosProvider({ children }) {
  const [ids, setIds] = useState([]);
  const [status, setStatus] = useState(favoritosDisponiveis ? "carregando" : "desativado");
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(() => new Set());

  const buscar = useCallback(
    () =>
      getFavoriteIds()
        .then((lista) => { setIds(lista); setStatus("pronto"); })
        .catch((e) => { setErro(e.message); setStatus("erro"); }),
    [],
  );

  useEffect(() => {
    if (favoritosDisponiveis) buscar();
  }, [buscar]);

  const carregar = useCallback(() => {
    if (!favoritosDisponiveis) return;
    setStatus("carregando");
    setErro(null);
    buscar();
  }, [buscar]);
```

Agora a ação de alternar. `salvando` é um `Set` com os ids que estão sendo gravados naquele instante (para desabilitar só aquela estrela):

```js
  const alternar = useCallback(
    async (cardId) => {
      if (status !== "pronto") return;
      setSalvando((s) => new Set(s).add(cardId));
      try {
        const agoraFavorita = await toggle(cardId);
        setIds((atual) =>
          agoraFavorita ? [cardId, ...atual.filter((id) => id !== cardId)] : atual.filter((id) => id !== cardId),
        );
      } catch (e) {
        setErro(e.message);
        setStatus("erro");
      } finally {
        setSalvando((s) => {
          const novo = new Set(s);
          novo.delete(cardId);
          return novo;
        });
      }
    },
    [status],
  );
```

> ⚠️ **Erro comum:** fazer `salvando.add(cardId)` direto. O React só percebe mudança de estado se você entregar um **objeto novo**. Por isso sempre `new Set(s)`. O mesmo vale para arrays: use `filter`, `map`, `[...]` em vez de `push`/`splice`.

Por fim, o "pacote" entregue pelo Context e o hook de leitura:

```js
  const valor = useMemo(
    () => ({
      ids,
      idsSet: new Set(ids),
      status,
      erro,
      habilitado: status === "pronto",
      salvando,
      alternar,
      recarregar: carregar,
    }),
    [ids, status, erro, salvando, alternar, carregar],
  );

  return createElement(FavoritosContext.Provider, { value: valor }, children);
}

export function useFavoritos() {
  const ctx = useContext(FavoritosContext);
  if (!ctx) throw new Error("useFavoritos precisa estar dentro do <FavoritosProvider>.");
  return ctx;
}
```

> 🤔 **Por que `createElement` em vez de JSX?** O arquivo é `.js`, não `.jsx`. `createElement(Componente, props, filhos)` é exatamente o que o JSX vira por baixo dos panos: `<FavoritosContext.Provider value={valor}>{children}</FavoritosContext.Provider>`.

> 🤔 **Por que `useMemo` no valor?** Sem ele, um objeto novo seria criado a cada renderização do provider, e **todos** os componentes que usam o Context se redesenhariam à toa.

> 🤔 **`idsSet`**: verificar `set.has(id)` é instantâneo; `array.includes(id)` percorre a lista. Com 24 estrelas na tela, vale a pena.

Embrulhe o app no `App.jsx`:

```jsx
import { FavoritosProvider } from "./hooks/useFavoritos";
// ...
return (
  <FavoritosProvider>
    <HashRouter>
      {/* ...tudo igual... */}
    </HashRouter>
  </FavoritosProvider>
);
```

### 13.3 `FavoriteButton`

```jsx
import { useTranslation } from "react-i18next";
import { useFavoritos } from "../../hooks/useFavoritos";
import Icon from "../Icon/Icon";
import "./FavoriteButton.css";

const FavoriteButton = ({ card, variant = "icon" }) => {
  const { t } = useTranslation();
  const { idsSet, habilitado, status, salvando, alternar } = useFavoritos();
  const favorita = idsSet.has(card.id);
  const ocupado = salvando.has(card.id);
  const desabilitado = !habilitado || ocupado;

  const rotulo = !habilitado
    ? t(`favButton.${status}`)
    : favorita
      ? t("favButton.remove", { name: card.name })
      : t("favButton.add", { name: card.name });

  return (
    <button
      type="button"
      className={`fav fav--${variant}${favorita ? " fav--on" : ""}${ocupado ? " fav--busy" : ""}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        alternar(card.id);
      }}
      disabled={desabilitado}
      aria-pressed={favorita}
      aria-label={rotulo}
      title={rotulo}
    >
      <Icon name="star" filled={favorita} size={variant === "icon" ? 20 : 18} />
      {variant === "full" && <span>{favorita ? t("favButton.on") : t("favButton.off")}</span>}
    </button>
  );
};

export default FavoriteButton;
```

- `e.preventDefault()` + `e.stopPropagation()`: na grade, a estrela fica perto do `<Link>` da carta. Sem isso, clicar na estrela também abriria a página da carta.
- `aria-pressed`: diz ao leitor de tela que é um botão "liga/desliga".
- Duas variantes: `"icon"` (só a estrela, na grade) e `"full"` (estrela + texto, na página da carta).

Agora **descomente** o `FavoriteButton` no `CardTile` e adicione `<FavoriteButton card={card} variant="full" />` em `card-page__actions` no `CardPage`. Copie `FavoriteButton.css`.

### 13.4 `SupabaseNotice` — avisar sem quebrar

```jsx
const SupabaseNotice = () => {
  const { t } = useTranslation();
  const { status, erro, recarregar } = useFavoritos();

  if (status === "desativado") {
    return (
      <div className="notice notice--off" role="status">
        <Icon name="database" />
        <div>
          <strong>{t("notice.offTitle")}</strong>
          <p><Trans i18nKey="notice.offText" components={{ code: <code /> }} /></p>
        </div>
      </div>
    );
  }

  if (status === "erro") {
    /* div.notice.notice--error role="alert" com Icon "alert", título, texto,
       detalhe do erro (notice.detail) e botão "Tentar de novo" que chama recarregar */
  }

  return null;
};
```

Coloque `<SupabaseNotice />` no `CardsPage` (logo após o `<header>`) e no `CardPage` (logo após o botão voltar). Copie `SupabaseNotice.css`.

### 13.5 Status e contador no `Header`

```jsx
const { status, ids } = useFavoritos();
const textoStatus = t(`header.status.${status}`);
```

No `NavLink` de favoritos, um contador:

```jsx
<NavLink to="/favoritos">
  {t("header.favorites")}
  {status === "pronto" && ids.length > 0 && <span className="header__count">{ids.length}</span>}
</NavLink>
```

E, como primeiro item de `header__tools`, uma "luzinha" de status:

```jsx
<span className={`header__status header__status--${status}`} title={textoStatus}>
  <span className="header__dot" aria-hidden="true" />
  <span className="header__status-text">{textoStatus}</span>
</span>
```

### 13.6 `FavoritesPage`

Os ids vêm do Supabase; os **dados** das cartas, da YGOPRODeck:

```jsx
const FavoritesPage = () => {
  const { t } = useTranslation();
  const { ids, status } = useFavoritos();
  const { language } = useLanguage();
  const chave = ids.join(",");

  const { data: cards, loading, error, tentarDeNovo } = useAsync(
    () => (status === "pronto" ? getCardsByIds(ids, language) : Promise.resolve([])),
    [chave, status, language],
  );

  // Ao desfavoritar aqui, a carta some na hora (sem esperar a API).
  const visiveis = (cards ?? []).filter((c) => ids.includes(c.id));
```

> 🤔 **Por que `chave = ids.join(",")` nas dependências?** Arrays são comparados por **referência**, não por conteúdo. Transformar em string faz o efeito rodar só quando a lista **realmente** muda.

O JSX tem um cabeçalho (`favorites.title` + contagem) e uma cadeia de condições:

```jsx
{status === "desativado" || status === "erro" ? (
  /* EmptyState "favorites.unavailableTitle" com Link para /cartas */
) : status === "carregando" ? (
  <CardGrid cards={[]} loading placeholders={6} />
) : ids.length === 0 ? (
  /* EmptyState "favorites.emptyTitle" com Link "favorites.chooseCards" */
) : error ? (
  /* EmptyState "favorites.loadError" com botão tentarDeNovo */
) : (
  <CardGrid cards={visiveis} loading={loading} placeholders={Math.min(ids.length, 12)} />
)}
```

Complete olhando o arquivo final (não esqueça o `<SupabaseNotice />`).

✅ **Checkpoint:**
1. Com o `.env.local` preenchido, a luz do topo fica **verde** ("Supabase conectado").
2. Clique na ☆ de uma carta: ela vira ★ e o contador aparece em "Favoritas".
3. Recarregue: continua marcada. A carta aparece em `#/favoritos` e no **Table Editor**.
4. Renomeie o `.env.local` para `.env.local.off` e reinicie o `npm run dev`: as cartas continuam funcionando, as estrelas ficam desabilitadas e aparece o aviso. Volte o nome depois.

---

## Peça 14 — A home: deck do Yugi, atalhos, tipos e cofre

### 14.1 Busca e destaques sorteados

```jsx
const ATALHOS = [
  { label: "Dark Magician", archetype: "Dark Magician" },
  { label: "Blue-Eyes", archetype: "Blue-Eyes" },
  { label: "Red-Eyes", archetype: "Red-Eyes" },
  { label: "Kuriboh", archetype: "Kuriboh" },
  { label: "Exodia", archetype: "Forbidden One" },
];

const HomePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { status, ids } = useFavoritos();
  const [busca, setBusca] = useState("");
  const [rodada, setRodada] = useState(0);

  // As 25 cartas do deck numa única chamada (cardinfo.php?id=1,2,3...).
  const { data: deck, loading, error, tentarDeNovo } = useAsync(() => getCardsByIds(YUGI_DECK, language), [language]);

  // Sorteia FEATURED_COUNT cartas. Mudar "rodada" refaz o sorteio.
  const destaques = useMemo(() => (deck ? sortear(deck, FEATURED_COUNT) : []), [deck, rodada]); // eslint-disable-line react-hooks/exhaustive-deps

  const pesquisar = (e) => {
    e.preventDefault();
    const q = busca.trim();
    navigate(q ? `/cartas?q=${encodeURIComponent(q)}` : "/cartas");
  };
```

> 🤔 **`useMemo`** guarda o **resultado** de um cálculo e só refaz quando as dependências mudam. Sem ele, o sorteio aconteceria de novo a cada tecla digitada na busca (porque digitar muda o estado e redesenha a home). O truque do `rodada` é um contador que só existe para "forçar" um novo sorteio no botão "Sortear outras".

> 🤔 **`encodeURIComponent`** escapa espaços e acentos para colocar o texto na URL com segurança.

### 14.2 O JSX da home

Importe as imagens (`logo-yugioh.webp`, `yugi-corpo-inteiro.webp`, `templo-ruinas.webp`, `anel-do-milenio.webp`). A estrutura:

```
<>
├── section.hero  style={{ "--temple-img": `url(${templo})` }}
│   ├── div.hero__text
│   │   ├── h1 (img logo + span "home.title")
│   │   ├── p.hero__lead
│   │   ├── form.hero__search role="search" onSubmit={pesquisar}  (label oculto, Icon, input, botão)
│   │   └── div.hero__shortcuts  (ATALHOS → Link para /cartas?archetype=...)
│   └── div.hero__figure  (span.hero__sun + img do Yugi)
├── div.frieze {FRISO}
└── div.page
    ├── section.home-section  "O deck do Yugi"  (botão Sortear + CardGrid destaques)
    ├── section.home-section  "Explorar por tipo"  (ul.types com CARD_TYPES coloridos)
    └── section.banner "O cofre do Faraó"  (muda conforme o status dos favoritos)
```

O formulário de busca:

```jsx
<form className="hero__search" onSubmit={pesquisar} role="search">
  <label htmlFor="hero-q" className="visually-hidden">{t("home.searchLabel")}</label>
  <Icon name="search" />
  <input id="hero-q" type="search" placeholder={t("home.searchPlaceholder")}
         value={busca} onChange={(e) => setBusca(e.target.value)} autoComplete="off" />
  <button type="submit" className="button button--gold">{t("home.searchButton")}</button>
</form>
```

Este é um **input controlado**: o valor mostrado vem do estado (`value={busca}`) e cada tecla atualiza o estado (`onChange`). O React é a "fonte da verdade".

Os botões de tipo, cada um com a cor da sua moldura:

```jsx
<ul className="types">
  {CARD_TYPES.map((tipo) => {
    const frame = getFrame(tipo.frame);
    return (
      <li key={tipo.value}>
        <Link to={`/cartas?type=${encodeURIComponent(tipo.value)}`} className="types__item"
              style={{ "--frame": frame.color, "--frame-text": frame.text }}>
          {t(`cardTypes.${tipo.value}`)}
        </Link>
      </li>
    );
  })}
</ul>
```

E o "cofre", que reage aos 4 status do Context:

```jsx
{status === "pronto" && (
  <Link to="/favoritos" className="button button--gold">
    {ids.length ? t("home.vaultButtonCount", { count: ids.length }) : t("home.vaultButton")}
  </Link>
)}
{status === "carregando" && <p className="banner__status">{t("home.vaultConnecting")}</p>}
{status === "desativado" && (
  <p className="banner__status banner__status--off">
    <Trans i18nKey="home.vaultOff" components={{ code: <code /> }} />
  </p>
)}
{status === "erro" && <p className="banner__status banner__status--error">{t("home.vaultError")}</p>}
```

Monte o restante com o arquivo final e copie o `HomePage.css` (é o CSS mais caprichado do projeto: hero com o templo de fundo, sol, friso, cartuchos e banner com o Anel do Milênio).

✅ **Checkpoint:** a home mostra o hero, 6 cartas do deck do Yugi (o botão "Sortear outras" troca), os botões de tipo coloridos levam à lista filtrada, e o cofre mostra o botão de favoritas.

---

## Peça 15 — Efeitos: abertura, fumaça e música

Estas peças são "enfeites", mas ensinam coisas importantes: **acessibilidade de movimento**, **carregamento preguiçoso** e **limpeza de efeitos**.

### 15.1 `src/hooks/useReducedMotion.js`

Algumas pessoas sentem enjoo ou tontura com animações e ativam "reduzir movimento" no sistema. Respeitamos isso:

```js
import { useEffect, useState } from "react";

export function useReducedMotion() {
  const consulta = "(prefers-reduced-motion: reduce)";
  const [reduzir, setReduzir] = useState(() => window.matchMedia?.(consulta).matches ?? false);

  useEffect(() => {
    const mq = window.matchMedia?.(consulta);
    if (!mq) return undefined;
    const aoMudar = (e) => setReduzir(e.matches);
    mq.addEventListener("change", aoMudar);
    return () => mq.removeEventListener("change", aoMudar);
  }, []);

  return reduzir;
}
```

Repare no padrão clássico: **adiciona** o ouvinte no efeito e **remove** na limpeza. Sem a limpeza, cada vez que o componente montasse, um ouvinte a mais ficaria "pendurado" (vazamento de memória).

### 15.2 `IntroSplash` — a abertura com cartas

Uma vez por sessão (aba), a home abre com cartas caindo, abrindo em leque e revelando o logo. Os pontos-chave:

```jsx
const CHAVE = "yugioh:intro-seen";
const DURACAO_MS = 3400;
const CARTAS = 7;

function jaViu() {
  try { return window.sessionStorage.getItem(CHAVE) === "1"; } catch { return false; }
}
// marcarVisto(): sessionStorage.setItem(CHAVE, "1") dentro de try/catch
```

`sessionStorage` é como o `localStorage`, mas **some ao fechar a aba**. Perfeito para "mostrar uma vez por visita".

```jsx
const IntroSplash = () => {
  const { t } = useTranslation();
  const reduzir = useReducedMotion();
  const [visivel, setVisivel] = useState(() => !jaViu());
  const [saindo, setSaindo] = useState(false);

  const fechar = useCallback(() => {
    marcarVisto();
    setSaindo(true);
    window.setTimeout(() => setVisivel(false), 450);   // tempo da animação de saída
  }, []);

  useEffect(() => {
    if (!visivel || reduzir) return undefined;

    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";   // trava a rolagem

    const fim = window.setTimeout(() => { marcarVisto(); setVisivel(false); }, DURACAO_MS);
    const tecla = (e) => (e.key === "Escape" || e.key === "Enter" || e.key === " ") && fechar();
    window.addEventListener("keydown", tecla);

    return () => {
      window.clearTimeout(fim);
      window.removeEventListener("keydown", tecla);
      document.documentElement.style.overflow = overflow;  // devolve a rolagem
    };
  }, [visivel, reduzir, fechar]);

  if (!visivel || reduzir) return null;
```

O JSX desenha 7 imagens do verso da carta, cada uma com variáveis CSS `--i` (ordem) e `--offset` (de -3 a 3, posição no leque). Toda a coreografia está em **`@keyframes` no `IntroSplash.css`**: o React só posiciona as peças; o CSS anima. Há também um botão "Pular" (com `e.stopPropagation()`) e clicar em qualquer lugar fecha. Monte o JSX com o arquivo final e copie o CSS.

Adicione `<IntroSplash />` como primeiro elemento do fragmento da `HomePage`.

### 15.3 Fumaça com React Bits (`SplashCursor`) + `React.lazy`

O [React Bits](https://reactbits.dev/animations/splash-cursor) é uma coleção de componentes que você **copia para dentro do projeto** (não é um pacote npm). Copie o arquivo `SplashCursor.jsx` do site (ou do repositório) para `src/components/reactbits/SplashCursor/`, junto com a licença (`LICENSE-react-bits.md`, MIT + Commons Clause). É uma simulação de fluido em **WebGL** com ~1000 linhas: você **não** precisa entendê-la por dentro; use-a como uma peça pronta, configurando pelas props.

Crie o `src/components/SmokeEffect/SmokeEffect.jsx`:

```jsx
import { SMOKE_COLOR } from "../../config/appConfig";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import SplashCursor from "../reactbits/SplashCursor/SplashCursor";

const SmokeEffect = () => {
  const reduzir = useReducedMotion();
  if (reduzir) return null;

  return (
    <SplashCursor
      COLOR={SMOKE_COLOR}
      RAINBOW_MODE={false}
      DENSITY_DISSIPATION={3}
      VELOCITY_DISSIPATION={2.2}
      PRESSURE={0.12}
      CURL={4}
      SPLAT_RADIUS={0.22}
      SPLAT_FORCE={5000}
      SHADING={true}
    />
  );
};

export default SmokeEffect;
```

Na `HomePage`, carregue-o de forma **preguiçosa**:

```jsx
import { Suspense, lazy, useMemo, useState } from "react";

// A fumaça (WebGL) só é baixada quando a home abre.
const SmokeEffect = lazy(() => import("../components/SmokeEffect/SmokeEffect"));

// no JSX, logo após <IntroSplash />:
<Suspense fallback={null}>
  <SmokeEffect />
</Suspense>
```

> 🤔 **`lazy` + `Suspense`**: o `import()` dinâmico faz o Vite separar esse código num arquivo à parte. Quem abre direto `#/cartas/123` nunca baixa a simulação. O `Suspense` mostra o `fallback` (aqui, nada) enquanto o arquivo chega.

### 15.4 `BackgroundMusic` — áudio que respeita o navegador

Os navegadores **bloqueiam áudio com som** até a pessoa interagir com a página. O componente lida com isso. Ideias principais:

```jsx
const EVENTOS = ["pointerdown", "keydown", "touchstart"];

const BackgroundMusic = () => {
  const { t } = useTranslation();
  const audioRef = useRef(null);
  const botaoRef = useRef(null);
  const fadeRef = useRef(null);
  const [ligada, setLigada] = useState(() => lerStorage(STORAGE_KEYS.music) !== "off");
  const [tocando, setTocando] = useState(false);
  const [bloqueada, setBloqueada] = useState(false);
```

- `ligada`: a **preferência** da pessoa (salva no `localStorage`).
- `tocando`: se o `<audio>` está **realmente** tocando (vem dos eventos `onPlay`/`onPause`).
- `bloqueada`: o navegador recusou o autoplay.
- `fadeRef` guarda o id do `setInterval` do fade-in. É um `useRef` porque mudar esse id não deve redesenhar nada.

O efeito principal tenta tocar e, se for bloqueado, espera a primeira interação:

```jsx
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    if (!ligada) {
      window.clearInterval(fadeRef.current);
      audio.pause();
      return undefined;
    }

    let ativo = true;
    const tentarTocar = () => {
      if (!audio.paused) return;
      fadeIn(audio);
      audio.play()
        .then(() => ativo && setBloqueada(false))
        .catch(() => ativo && setBloqueada(true)); // autoplay bloqueado
    };

    tentarTocar();

    const aoInteragir = (e) => {
      if (botaoRef.current?.contains(e.target)) return;  // o botão tem o seu próprio onClick
      tentarTocar();
    };
    EVENTOS.forEach((ev) => window.addEventListener(ev, aoInteragir, { capture: true }));

    return () => {
      ativo = false;
      EVENTOS.forEach((ev) => window.removeEventListener(ev, aoInteragir, { capture: true }));
    };
  }, [ligada, fadeIn]);
```

O `fadeIn` (um `useCallback`) sobe o volume de 0 até `MUSIC_VOLUME` em 1,5 s, calculando pelo relógio (`performance.now()`), e a função `alternar` do botão liga/desliga e grava `"on"`/`"off"`. O JSX tem o `<audio ref={audioRef} src={tema} loop preload="auto" onPlay=... onPause=...>`, o botão (barrinhas animadas quando toca, ícone `volume`/`volumeOff` quando não) e uma dica quando está bloqueada. Monte tudo com o arquivo final e copie o `BackgroundMusic.css`.

Por fim, adicione `<BackgroundMusic />` no `App.jsx`, logo depois do `<Footer />` (dentro do `HashRouter`), para tocar em **todas** as páginas.

> 🤔 **`import tema from "../../assets/audio/yugioh-theme.mp3"`**: igual às imagens, o Vite transforma o arquivo numa URL e o inclui no build.

✅ **Checkpoint:** abra a home numa aba nova: a abertura com cartas aparece (e some com `Esc` ou "Pular"); mexa o mouse e veja a poeira dourada; clique em qualquer lugar e a música começa suavemente. O botão no canto liga/desliga, e a escolha persiste ao recarregar. Ative "reduzir movimento" no sistema e confira que abertura e fumaça não aparecem.

---

## Peça 16 — Lint, build e deploy na Vercel

### 16.1 Conferir o código

```bash
npm run lint
```

Corrija qualquer erro. Avisos de `exhaustive-deps` merecem atenção: os poucos casos intencionais do projeto têm o comentário `// eslint-disable-next-line react-hooks/exhaustive-deps` (o oxlint entende esse comentário).

### 16.2 Gerar o build

```bash
npm run build
npm run preview
```

O `build` cria a pasta `dist/` com HTML, JS e CSS otimizados. O `preview` serve essa pasta localmente (normalmente em `http://localhost:4173`) para você testar **exatamente** o que vai para o ar.

✅ **Checkpoint:** o site funciona no `preview` igualzinho ao `dev`, inclusive os favoritos.

### 16.3 Publicar na Vercel

1. Suba o projeto para um repositório no GitHub (confira que o `.env.local` **não** foi junto!).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. A Vercel detecta o preset **Vite** sozinha.
3. Em **Environment Variables**, cadastre:

   | Key | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | `https://SEU_PROJETO.supabase.co` |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | `SUA_CHAVE_PUBLICAVEL_AQUI` |

4. Clique em **Deploy**.

> ⚠️ **Erro comum:** trocar uma variável na Vercel e não ver diferença. As `VITE_*` entram no JavaScript **na hora do build**: depois de alterar, faça um **Redeploy**.

> 🤔 **E o `vercel.json`?** Não precisa! Como usamos `HashRouter` e `base: "./"`, não há rotas para o servidor resolver. A mesma pasta `dist/` funciona também no GitHub Pages.

> 💤 No plano gratuito do Supabase, projetos parados por cerca de uma semana são **pausados**. Se aparecer "A conexão com o Supabase falhou", entre no dashboard e clique em **Restore project**.

✅ **Checkpoint final:** abra a URL da Vercel no celular. Pesquise, filtre, favorite e troque o idioma. 🎉

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre sem erros no console do navegador.
- [ ] A abertura aparece uma vez por aba e pode ser pulada (clique, `Esc`, `Enter`).
- [ ] A home mostra 6 cartas do deck do Yugi e "Sortear outras" troca as cartas.
- [ ] A busca da home leva para `#/cartas?q=...`.
- [ ] Na lista, busca, tipo, atributo, arquétipo e ordenação funcionam, e a URL acompanha.
- [ ] Recarregar a página (`F5`) mantém os filtros e a página atual.
- [ ] Uma busca sem resultado mostra o estado vazio (e não um erro).
- [ ] A página da carta mostra efeito, ATK/DEF, preços e coleções; a imagem inclina com o mouse.
- [ ] "Voltar" retorna à lista com os filtros preservados.
- [ ] Tema claro/escuro alterna e persiste, sem "piscar" ao recarregar.
- [ ] Trocar para English traduz a interface **e** as cartas.
- [ ] Com Supabase configurado: luz verde, estrela favorita, contador no menu, página de favoritas, linha no Table Editor.
- [ ] Sem `.env.local`: o site funciona, as estrelas ficam desabilitadas e aparece o aviso.
- [ ] Com "reduzir movimento" ativado: sem abertura, sem fumaça, sem inclinação.
- [ ] A música começa na primeira interação e o botão liga/desliga persiste.
- [ ] Navegando só com `Tab`, o "Pular para o conteúdo" aparece e todos os botões são alcançáveis.
- [ ] `npm run lint` e `npm run build` passam.
- [ ] O deploy na Vercel funciona com as variáveis cadastradas.

---

## 🚀 Desafios para ir além

1. **Terceiro idioma:** adicione o espanhol (`es`). Crie `es.json`, inclua `"es"` em `IDIOMAS` e ajuste `localeDe` e o `index.html`. A API da YGOPRODeck também aceita `language=es`?
2. **Filtro por nível/ATK:** a API aceita `level`, `atk` e `def` (inclusive com `lt`/`gt`, como `atk=gte2500`). Adicione um campo na `FilterBar` e guarde o valor na URL.
3. **Ordenar favoritas:** na `FavoritesPage`, deixe escolher entre "mais recentes" (como hoje) e "ordem alfabética". Use `useMemo`.
4. **Exportar o deck:** crie um botão que baixa os ids das favoritas num arquivo `.ydk` (o formato de deck do jogo), usando `Blob` e `URL.createObjectURL`.
5. **Login de verdade:** troque o `owner_token` anônimo pelo **Supabase Auth** (login com GitHub). Dica: as funções SQL poderiam usar `auth.uid()` em vez de receber o token.
6. **Carta aleatória:** a API tem `randomcard.php`. Crie um botão "Me surpreenda" que abre uma carta aleatória.

---

## 📚 Glossário rápido

| Termo | Explicação curta |
|---|---|
| **Componente** | Função que devolve JSX; uma "peça" reutilizável da interface |
| **JSX** | Sintaxe parecida com HTML dentro do JavaScript |
| **Props** | Dados que o componente pai passa para o filho (como atributos HTML) |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **`useEffect`** | Roda código depois de desenhar (buscar dados, timers, eventos) e pode limpar depois |
| **`useMemo` / `useCallback`** | Guardam um valor / uma função entre renderizações para evitar trabalho repetido |
| **`useRef`** | Caixinha que guarda um valor ou um elemento do DOM sem redesenhar |
| **Hook próprio** | Função `useAlgo` que reaproveita lógica com hooks |
| **Context** | Estado compartilhado por vários componentes sem passar props manualmente |
| **Rota / SPA** | URL que mostra um componente; um site de página única que troca o conteúdo sem recarregar |
| **Query string** | A parte `?q=dark&page=2` da URL |
| **Debounce** | Esperar uma pausa antes de agir (ex.: parar de digitar) |
| **`fetch` / Promise / `async-await`** | Requisição HTTP / promessa de valor futuro / jeito legível de esperar promessas |
| **CORS** | Regra do navegador sobre quais sites podem ler respostas de outros domínios |
| **Variável de ambiente** | Configuração fora do código (`.env.local`); no Vite, só as `VITE_*` chegam ao navegador |
| **RLS** | *Row Level Security*: regras do PostgreSQL sobre quem pode ver/alterar cada linha |
| **RPC** | Chamar uma função do banco pela API (`supabase.rpc(...)`) |
| **`security definer`** | Função SQL que roda com as permissões do dono, não de quem chama |
| **i18n** | *Internationalization*: preparar o site para vários idiomas |
| **Lint / Build / Deploy** | Verificar o código / gerar a versão otimizada / publicar na internet |

### Referências oficiais

- React: <https://react.dev/learn>
- Vite: <https://vite.dev/guide/>
- React Router: <https://reactrouter.com/>
- i18next: <https://www.i18next.com/> e react-i18next: <https://react.i18next.com/>
- Supabase (JavaScript): <https://supabase.com/docs/reference/javascript/introduction>
- Supabase RLS: <https://supabase.com/docs/guides/database/postgres/row-level-security>
- API da YGOPRODeck: <https://ygoprodeck.com/api-guide/>
- React Bits (Splash Cursor): <https://reactbits.dev/animations/splash-cursor>
- MDN `fetch`: <https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API>
- MDN `Intl.NumberFormat`: <https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat>
- Vercel + Vite: <https://vercel.com/docs/frameworks/vite>

Bom duelo! 🃏
