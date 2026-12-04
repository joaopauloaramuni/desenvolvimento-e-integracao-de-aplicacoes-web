# 🧱 Tutorial: construindo o AraUrlShortener passo a passo

> Neste tutorial você vai construir, peça por peça, um **encurtador de URL** completo: você cola um link enorme, recebe algo como `araurl.vercel.app/Ab3xYz`, escolhe um apelido (alias) se quiser, define uma data de validade e acompanha quantos cliques cada link recebeu. Tudo com **React + Vite** no navegador e **Supabase** (um banco PostgreSQL na nuvem) guardando os dados, **sem escrever nenhum servidor**.

Pense no projeto como uma caixa de **LEGO**. Você não vai receber o castelo montado: vai abrir a caixa vazia e encaixar uma peça de cada vez. Ao final de cada peça há um **✅ Checkpoint** para você conferir se ela encaixou antes de seguir. Não pule checkpoints. Eles são o que transforma "copiei um código" em "eu sei construir isso".

---

## 🎯 O que você vai aprender

- Criar um projeto React do zero com o **Vite** e entender cada arquivo que ele gera.
- Pensar em **componentes**, **props**, **estado** (`useState`) e **efeitos** (`useEffect`).
- Criar seus próprios **hooks** (`useTheme`, `useMyUrls`) para reaproveitar lógica.
- Fazer **rotas** com o React Router (`/` e `/:shortUrl`).
- Ler **variáveis de ambiente** com `import.meta.env`.
- Usar o **Supabase**: criar tabela, ligar **RLS** (Row Level Security), criar **funções SQL** e chamá-las do React com `supabase.rpc()`.
- Organizar o código em **camadas** (config → model → repository → service → hooks → componentes), igual a um back-end Spring Boot, só que tudo em JavaScript.
- Tratar erros com **classes de exceção** próprias e `instanceof`.
- Fazer **tema claro/escuro** sem "piscar" a tela.
- Publicar na **Vercel** e entender por que o `vercel.json` é indispensável em uma SPA.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
|---|---|---|
| **Node.js 20+** (recomendado 22 LTS) | Rodar o Vite e o `npm` | [nodejs.org](https://nodejs.org/) → baixe a versão LTS. Confira com `node -v` |
| **Editor de código** | Escrever o projeto | [VS Code](https://code.visualstudio.com/) |
| **Conta no Supabase** (grátis) | Banco de dados na nuvem | [supabase.com](https://supabase.com/) → *Start your project* (pode entrar com o GitHub) |
| **Conta no GitHub + Vercel** (grátis) | Publicar o site no final | [github.com](https://github.com/) e [vercel.com](https://vercel.com/) |
| Conhecimento básico | HTML, CSS e JavaScript (funções, `const`/`let`, arrays, objetos, `async/await` ajuda) | — |

> 💡 Você **não** precisa saber SQL a fundo. Vamos explicar cada bloco do script do banco.

---

## 🗺️ Mapa das peças

Esta é a ordem em que vamos encaixar as peças. Cada uma depende só das anteriores:

```text
Peça 1  Criar o projeto com Vite e instalar dependências
Peça 2  index.html (fonte + tema sem piscar) e index.css (cores e botões)
Peça 3  Configuração (appConfig) e localStorage seguro (storage)
Peça 4  Tema claro/escuro: hook useTheme + ThemeToggle + PageLayout
Peça 5  Rotas: main.jsx, App.jsx, páginas Home / Redirect / NotFound (rascunho)
Peça 6  Supabase: projeto, script SQL, .env.local e supabaseClient
Peça 7  Exceções (core/exceptions.js) e modelo (model/Url.js)
Peça 8  Repository: falar com o banco (urlRepository.js)
Peça 9  Service: as regras do encurtador (urlService.js)
Peça 10 Formulário de encurtar (ShortenForm)
Peça 11 Resultado + botão copiar (format, clipboard, CopyButton, ShortUrlResult)
Peça 12 Histórico "Seus links" (useMyUrls, UrlHistory, UrlHistoryItem)
Peça 13 Redirecionamento e telas de erro (Redirect, LinkError, NotFound)
Peça 14 Deploy na Vercel (vercel.json)
```

E esta é a **árvore final** de pastas que você terá ao terminar:

```text
AraUrlShortener/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/images/aramuni-logo.svg
│   ├── config/
│   │   ├── appConfig.js
│   │   └── supabaseClient.js
│   ├── core/exceptions.js
│   ├── model/Url.js
│   ├── repository/urlRepository.js
│   ├── services/urlService.js
│   ├── hooks/
│   │   ├── useMyUrls.js
│   │   └── useTheme.js
│   ├── utils/
│   │   ├── clipboard.js
│   │   ├── format.js
│   │   └── storage.js
│   ├── components/
│   │   ├── CopyButton/CopyButton.jsx
│   │   ├── LinkError/LinkError.jsx + .css
│   │   ├── PageLayout/PageLayout.jsx + .css
│   │   ├── ShortenForm/ShortenForm.jsx + .css
│   │   ├── ShortUrlResult/ShortUrlResult.jsx + .css
│   │   ├── ThemeToggle/ThemeToggle.jsx + .css
│   │   └── UrlHistory/UrlHistory.jsx + UrlHistoryItem.jsx + .css
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Redirect.jsx + Redirect.css
│   │   └── NotFound.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── supabase_urls.sql
├── vercel.json
├── .env.example
├── index.html
├── vite.config.js
└── package.json
```

> 🤔 **Por que tantas pastas?** Cada pasta tem **uma responsabilidade**. Quem já viu Spring Boot vai reconhecer: `model`, `repository`, `service`, `exceptions`. Quando algo der errado no banco, você sabe que o problema está no `repository`; se a regra de negócio estiver errada, está no `service`; se o botão estiver feio, está no `components`. Separar responsabilidades é o que deixa um projeto fácil de manter.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end. Ele sobe um servidor de desenvolvimento muito rápido e, na hora de publicar, empacota tudo em arquivos otimizados.

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest AraUrlShortener -- --template react
cd AraUrlShortener
npm install
```

- `npm create vite@latest` baixa o criador de projetos do Vite.
- `--template react` escolhe o modelo **React com JavaScript** (sem TypeScript).
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

### 1.2 Limpar o template

O Vite cria um app de exemplo (um contador com logos). Vamos começar limpo:

1. Apague `src/App.css` e a pasta `src/assets/react.svg` (e `public/vite.svg`).
2. Deixe o `src/index.css` **vazio** por enquanto.
3. Substitua o `src/App.jsx` por:

```jsx
function App() {
  return <h1>AraUrl</h1>;
}

export default App;
```

### 1.3 Instalar as dependências do projeto

```bash
npm install @supabase/supabase-js react-router-dom react-icons
```

| Pacote | Para que serve |
|---|---|
| `react` / `react-dom` | Já vieram com o template. O React desenha a interface; o `react-dom` coloca essa interface dentro da página HTML |
| `@supabase/supabase-js` | Cliente oficial do Supabase: transforma chamadas como `supabase.from("urls").insert(...)` em requisições HTTPS para o banco |
| `react-router-dom` | Rotas: decide qual "página" mostrar conforme o endereço (`/` ou `/Ab3xYz`) |
| `react-icons` | Milhares de ícones como componentes React. Vamos usar o pacote **Lucide** (`react-icons/lu`) |

O projeto final usa estas versões principais (o `npm install` vai trazer as mais recentes compatíveis):

```json
"dependencies": {
  "@supabase/supabase-js": "^2.117.3",
  "react": "^19.3.0",
  "react-dom": "^19.3.0",
  "react-icons": "^5.7.0",
  "react-router-dom": "^7.18.4"
}
```

Abra o `package.json` e confira também o nome e os scripts:

```json
{
  "name": "ara-url-shortener",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  }
}
```

> 💡 O template atual do Vite usa o **oxlint** como verificador de código (`npm run lint`). Se o seu template trouxe o ESLint, tudo bem: não muda nada no app.

### 1.4 O `vite.config.js`

Ele já vem pronto. Só deixe assim:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// O navegador fala direto com o Supabase (Data API), sem servidor no meio:
// não há pasta api/ neste projeto.
export default defineConfig({
  plugins: [react()],
});
```

O plugin `@vitejs/plugin-react` ensina o Vite a entender **JSX** (aquele "HTML dentro do JavaScript") e liga o recarregamento instantâneo.

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver apenas o título **AraUrl** numa página branca. Peça encaixada! 🧱

---

## Peça 2 — A base visual: `index.html` e `index.css`

### 2.1 O `index.html`

Este é o **único** arquivo HTML do projeto. O React vai "morar" dentro da `<div id="root">`. Substitua o conteúdo por partes.

Primeiro o `<head>` básico, em português:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="AraUrl: encurtador de URL pessoal, feito com React, Vite e Supabase." />
    <title>AraUrl - Encurtador de URL</title>
```

- `color-scheme: light dark` avisa o navegador que a página tem os dois temas (barras de rolagem e campos nativos acompanham).
- O `favicon.svg` fica na pasta `public/`. Tudo que está em `public/` é servido na raiz do site (`/favicon.svg`). Coloque ali qualquer ícone SVG seu.

Agora um pequeno script que **escolhe o tema antes do React carregar**:

```html
    <script>
      (function () {
        var tema = null;
        try {
          tema = localStorage.getItem("araurl:theme");
        } catch (e) {}
        if (tema !== "light" && tema !== "dark") {
          tema = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        document.documentElement.dataset.theme = tema;
      })();
    </script>
```

Ele lê o tema salvo; se não houver, usa o tema do sistema operacional; e grava em `<html data-theme="dark">` (ou `light`).

> 🤔 **Por que assim?** O React só roda depois que o JavaScript do app é baixado. Se o tema fosse aplicado só pelo React, quem usa tema escuro veria um "flash" branco por uma fração de segundo. Esse script minúsculo roda **antes** de qualquer coisa ser desenhada.
>
> ⚠️ **Erro comum:** o nome da chave (`"araurl:theme"`) tem que ser **exatamente** o mesmo que vamos usar no `appConfig.js` na Peça 3. Se divergir, o tema escolhido não "pega" ao recarregar.

Por fim, a fonte Montserrat do Google Fonts e o corpo:

```html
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

### 2.2 O `src/index.css`: cores como variáveis

Em vez de espalhar `#005380` pelo CSS inteiro, guardamos as cores em **variáveis CSS** (custom properties) no `:root`. Para o tema escuro, basta redefinir as mesmas variáveis.

Comece com o reset e as variáveis do tema claro:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  color-scheme: light;

  --brand: #005380;
  --brand-deep: #00334f;
  --primary: var(--brand);
  --primary-hover: var(--brand-deep);
  --on-primary: #ffffff;

  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --surface: #ffffff;

  --error-background: #fef2f2;
  --error-text: #b91c1c;
  --warning-background: #fffbeb;
  --warning-text: #92400e;

  --radius: 12px;
}
```

Agora o tema escuro, ativado pelo atributo que o script do `index.html` colocou:

```css
:root[data-theme="dark"] {
  color-scheme: dark;

  --brand: #6cbbe6;
  --primary: #4fa8d8;
  --background: #0b1220;
  --foreground: #e5edf5;
  --surface: #101a2a;
  /* ...redefina aqui as demais variáveis... */
}
```

> 🤔 **Por que assim?** Os componentes só usam `var(--surface)`, `var(--primary)` etc. Eles **nem sabem** qual tema está ativo. Trocar o tema vira trocar um atributo no `<html>`. É a forma mais simples e barata de ter dark mode.

Complete o `index.css` com as **classes globais** que vários componentes vão reutilizar:

- `body` usando `font-family: "Montserrat"`, `background: var(--background)` e `color: var(--foreground)`;
- `.sr-only` — texto invisível na tela, mas lido por leitores de tela (acessibilidade);
- `.btn`, `.btn-primary`, `.btn-sm`, `.btn-icon`, `.btn-icon.danger` — os botões;
- `.is-copied` — estado verde do botão "Copiado!";
- `.form-message`, `.form-message.error`, `.form-message.warning` — caixas de aviso;
- `.spin` — animação de girar (para o ícone de carregando).

Exemplo do botão principal, para você pegar o espírito:

```css
.btn-primary {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
}

.spin {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

> 📌 O CSS visual do projeto é grande (~1.500 linhas somando todos os arquivos). Aqui focamos no que é **conceito**. Para os detalhes de espaçamento, sombras e brilhos, consulte o `src/index.css` final no repositório e adapte ao seu gosto.

### ✅ Checkpoint 2

Rode `npm run dev`. O título deve aparecer com a fonte Montserrat e o fundo `--background`. Mude o tema do seu sistema operacional para escuro e recarregue: o fundo deve ficar escuro.

---

## Peça 3 — Configuração e `localStorage` seguro

### 3.1 `src/config/appConfig.js`

Um objeto com as "constantes" do app, num lugar só. Crie a pasta `src/config` e o arquivo:

```js
/** Endereço base dos links curtos, sem "/" no final. */
function shortUrlBase() {
  const base = import.meta.env.VITE_SHORT_URL_BASE || window.location.origin;
  return base.replace(/\/+$/, "");
}
```

**Variável de ambiente** é uma configuração que fica **fora do código** (num arquivo `.env.local`), para que você possa mudar o comportamento sem editar o JavaScript. No Vite, você as lê com `import.meta.env.NOME`, e **só** as que começam com `VITE_` chegam ao navegador.

Aqui, se `VITE_SHORT_URL_BASE` não existir, usamos `window.location.origin` (o endereço em que o site está aberto: `http://localhost:5173` no seu PC, `https://araurl.vercel.app` em produção).

Agora o objeto de configuração:

```js
const APP_CONFIG = {
  // Alfabeto e tamanho do código aleatório
  CHARACTERS: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
  SHORT_URL_LENGTH: 6,

  // Quantas vezes tentar um novo código se o sorteado já existir
  MAX_ATTEMPTS: 5,

  // Alias personalizado: letras, números, "-" e "_" (a mesma regra do banco)
  ALIAS_PATTERN: /^[A-Za-z0-9_-]{3,32}$/,

  MAX_URL_LENGTH: 4096,

  SHORT_URL_BASE: shortUrlBase(),

  STORAGE_KEYS: {
    OWNER_TOKEN: "araurl:owner-token",
    THEME: "araurl:theme",
  },
};

export default APP_CONFIG;
```

> 🤔 **Por que 6 caracteres de 62 possíveis?** 62⁶ ≈ 56 bilhões de combinações. A chance de sortear um código repetido é minúscula, e mesmo assim vamos tratar esse caso (Peça 9).

### 3.2 `src/utils/storage.js`

O `localStorage` é uma "gavetinha" do navegador onde guardamos textos que sobrevivem ao recarregar a página. Mas em aba anônima, ou com cookies bloqueados, **acessar o `localStorage` pode lançar erro**. Por isso embrulhamos tudo em `try/catch`:

```js
import APP_CONFIG from "../config/appConfig";

const { OWNER_TOKEN, THEME } = APP_CONFIG.STORAGE_KEYS;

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
```

Agora o **`owner_token`**: como não há login, cada navegador recebe um identificador aleatório (UUID). Ele vai junto em cada link criado e serve para listar "os meus links" e para só deixar apagar quem criou.

```js
let ownerTokenEmMemoria = null;

export function getOwnerToken() {
  if (ownerTokenEmMemoria) return ownerTokenEmMemoria;

  let token = ler(OWNER_TOKEN);
  if (!token) {
    token = crypto.randomUUID();
    gravar(OWNER_TOKEN, token);
  }
  ownerTokenEmMemoria = token;
  return token;
}
```

- `crypto.randomUUID()` é nativo do navegador e gera algo como `3f2a...-...`.
- A variável `ownerTokenEmMemoria` garante que, mesmo sem `localStorage`, a aba use sempre o mesmo token enquanto estiver aberta.

E as funções do tema:

```js
/** "light", "dark" ou null (nunca escolheu: segue o sistema). */
export function getSavedTheme() {
  const tema = ler(THEME);
  return tema === "light" || tema === "dark" ? tema : null;
}

export function saveTheme(tema) {
  gravar(THEME, tema);
}
```

### ✅ Checkpoint 3

Ainda não há nada novo na tela, e tudo bem. Confira só que o `npm run dev` continua rodando **sem erros** no terminal e no console do navegador (F12 → Console).

---

## Peça 4 — Tema claro/escuro e o layout da página

### 4.1 Conceito: componente, props e estado

- **Componente** é uma função que devolve JSX (a "cara" de um pedaço da tela). Como uma peça de LEGO: você cria uma vez e encaixa onde quiser.
- **Props** são os parâmetros que você passa para o componente: `<PageLayout title="Olá" />`. O componente recebe `{ title }`.
- **Estado** (`useState`) é a "memória" do componente. Quando o estado muda, o React redesenha o componente sozinho.
- **Efeito** (`useEffect`) é código que roda **depois** de desenhar, para conversar com o mundo fora do React (DOM, timers, rede, eventos do sistema).
- **Hook** é qualquer função que começa com `use` e usa outros hooks. Criar o seu próprio hook é a forma de **reaproveitar lógica com estado**.

### 4.2 `src/hooks/useTheme.js`

```js
import { useCallback, useEffect, useState } from "react";
import { getSavedTheme, saveTheme } from "../utils/storage";

export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  );
```

O valor inicial vem do atributo que o script do `index.html` já colocou. Passar uma **função** para o `useState` faz esse cálculo rodar só na primeira vez.

Sempre que `theme` mudar, aplicamos no `<html>`:

```js
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
```

O `[theme]` no final é a **lista de dependências**: o efeito roda de novo só quando `theme` muda.

Se o usuário nunca escolheu um tema, acompanhamos o sistema operacional em tempo real:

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

> 🤔 **Por que o `return` no efeito?** A função devolvida é a **limpeza**: o React a chama quando o componente sai da tela. Sem ela, o "ouvinte" ficaria pendurado para sempre (vazamento de memória).

Por fim, a função que alterna e salva a escolha:

```js
  const toggleTheme = useCallback(() => {
    const proximo = theme === "dark" ? "light" : "dark";
    saveTheme(proximo);
    setTheme(proximo);
  }, [theme]);

  return { theme, toggleTheme };
}
```

`useCallback` "memoriza" a função para que ela não seja recriada a cada desenho (só quando `theme` muda).

### 4.3 `src/components/ThemeToggle/ThemeToggle.jsx`

```jsx
import { LuMoon, LuSun } from "react-icons/lu";
import useTheme from "../../hooks/useTheme";
import "./ThemeToggle.css";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const escuro = theme === "dark";
  const rotulo = escuro ? "Usar tema claro" : "Usar tema escuro";

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme}
            aria-label={rotulo} title={rotulo}>
      {escuro ? <LuSun aria-hidden="true" /> : <LuMoon aria-hidden="true" />}
    </button>
  );
}

export default ThemeToggle;
```

- `{escuro ? A : B}` é **renderização condicional**: mostra o sol no tema escuro e a lua no claro.
- `aria-label` descreve o botão para leitores de tela (o botão só tem ícone).

No `ThemeToggle.css`, crie a classe `.theme-toggle`: um botão redondo, translúcido, posicionado no canto direito da faixa azul.

### 4.4 `src/components/PageLayout/PageLayout.jsx`

Todas as telas (Home, erros) têm a mesma "moldura": faixa azul no topo, título, conteúdo e rodapé. Em vez de repetir, criamos um componente de layout que recebe o conteúdo pela prop especial **`children`** (tudo que você coloca entre `<PageLayout>` e `</PageLayout>`).

```jsx
import { LuLink } from "react-icons/lu";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import "./PageLayout.css";

const PageLayout = ({ label = "ENCURTADOR DE URL", title, description, children }) => (
  <div className="page-container">
    <header className="page-hero">
      <span className="page-hero-logo" role="img" aria-label="Logo Aramuni" />
      <span className="page-hero-divider" aria-hidden="true" />
      <div className="page-hero-brand">
        <LuLink className="page-hero-icon" aria-hidden="true" />
        <span>AraUrl</span>
      </div>
      <ThemeToggle />
    </header>
```

Depois o título, o conteúdo e o rodapé:

```jsx
    <section className="page-intro">
      <span className="page-label">{label}</span>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">
      AraUrlShortener · João Paulo Aramuni · React + Vite + Supabase
    </footer>
  </div>
);

export default PageLayout;
```

- `label = "ENCURTADOR DE URL"` é um **valor padrão** de prop.
- `{description && <p>...}` só desenha o parágrafo se `description` existir.

### 4.5 A logo como máscara CSS

A logo é um SVG de uma cor só em `src/assets/images/aramuni-logo.svg` (use um SVG seu, de uma cor). No `PageLayout.css`, em vez de `<img>`, ela vira **máscara** pintada com a cor do texto, para funcionar igual nos dois temas:

```css
.page-hero-logo {
  display: block;
  width: 96px;
  height: 106px;
  background-color: currentColor;
  -webkit-mask: url("../../assets/images/aramuni-logo.svg") center / contain no-repeat;
  mask: url("../../assets/images/aramuni-logo.svg") center / contain no-repeat;
}
```

Complete o `PageLayout.css` com `.page-container` (o card centralizado), `.page-hero` (faixa com degradê azul, `display: flex`), `.page-intro`, `.page-label`, `.page-description`, `.page-content` e `.page-footer`. Consulte o arquivo final para os detalhes visuais.

### 4.6 Testando no `App.jsx`

Troque temporariamente o `App.jsx`:

```jsx
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout title="Encurte seus links" description="Em construção...">
      <p>Conteúdo aqui</p>
    </PageLayout>
  );
}

export default App;
```

E importe o CSS global no `src/main.jsx` (o Vite já gera algo assim):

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

### ✅ Checkpoint 4

Você deve ver o card com a faixa azul, a logo, "AraUrl" e o botão de lua/sol. Clique no botão: o tema troca. **Recarregue a página**: o tema escolhido continua (sem piscar). Abra o DevTools → Application → Local Storage e veja a chave `araurl:theme`.

---

## Peça 5 — Rotas com o React Router

### 5.1 Conceito: SPA e rotas

Nosso site é uma **SPA** (Single Page Application): existe um único `index.html` e o React troca o conteúdo conforme o endereço. Quem decide "qual tela mostrar para qual endereço" é o **React Router**.

Precisamos de três rotas:

| Endereço | Tela | O que faz |
|---|---|---|
| `/` | `Home` | Caixa para encurtar + histórico |
| `/:shortUrl` (ex.: `/Ab3xYz`) | `Redirect` | Busca a URL original e redireciona |
| qualquer outra coisa (`/a/b/c`) | `NotFound` | "Link não encontrado" |

O `:shortUrl` é um **parâmetro de rota**: uma parte variável do endereço que o componente consegue ler.

### 5.2 `main.jsx` com o `BrowserRouter`

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
```

O `BrowserRouter` "liga" o roteamento usando a barra de endereços do navegador.

> 🤔 **O que é o `StrictMode`?** Um modo de desenvolvimento que ajuda a achar bugs. Um efeito colateral importante: no `npm run dev` ele **executa cada efeito duas vezes** de propósito. Guarde isso, vamos precisar lidar com isso na Peça 13.

### 5.3 `App.jsx` com as rotas

```jsx
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Redirect from "./pages/Redirect";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/:shortUrl" element={<Redirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
```

### 5.4 Páginas provisórias

Crie a pasta `src/pages` com três rascunhos (vamos completá-los depois):

```jsx
// src/pages/Home.jsx
import PageLayout from "../components/PageLayout/PageLayout";

function Home() {
  return <PageLayout title="Encurte seus links" description="Em breve: a caixa de encurtar." />;
}

export default Home;
```

```jsx
// src/pages/Redirect.jsx
import { useParams } from "react-router-dom";

function Redirect() {
  const { shortUrl } = useParams();
  return <p>Vou redirecionar o código: {shortUrl}</p>;
}

export default Redirect;
```

```jsx
// src/pages/NotFound.jsx
const NotFound = () => <p>Link não encontrado</p>;
export default NotFound;
```

`useParams()` é um hook do React Router que devolve os parâmetros da rota atual.

### ✅ Checkpoint 5

- `http://localhost:5173/` → a Home com o layout.
- `http://localhost:5173/Ab3xYz` → "Vou redirecionar o código: Ab3xYz".
- `http://localhost:5173/a/b/c` → "Link não encontrado".

---

## Peça 6 — O banco de dados no Supabase

### 6.1 Conceito: por que Supabase e não um servidor?

Normalmente um encurtador teria um back-end (Spring Boot, Node...) conversando com o banco. O navegador **não consegue** abrir conexão direta com um PostgreSQL. O **Supabase** resolve isso oferecendo uma **Data API**: uma API HTTPS gerada automaticamente a partir das suas tabelas. O React fala com essa API usando o `supabase-js`.

Mas atenção: se o navegador fala direto com o banco, **qualquer visitante** pode abrir o DevTools e fazer as mesmas chamadas. Então a segurança tem que morar **no próprio banco**. É aí que entra o **RLS** (Row Level Security): regras no PostgreSQL que dizem quem pode ler/inserir/alterar o quê.

### 6.2 Criar o projeto no Supabase

1. Entre em [supabase.com](https://supabase.com/) → **New project**.
2. **Name**: `araurl`. **Database Password**: crie uma e guarde (ela **não** vai para o React).
3. **Region**: *South America (São Paulo)*. Ela não pode ser trocada depois.
4. **Create new project** e aguarde.

### 6.3 O script `supabase_urls.sql`

Crie o arquivo `supabase_urls.sql` na raiz do projeto. Vamos montá-lo por blocos. No final, você vai colar o arquivo inteiro no **SQL Editor** do Supabase e clicar em **Run**.

**Bloco 1 — a tabela:**

```sql
create table if not exists public.urls (
    id              bigint generated always as identity primary key,
    short_url       text        not null unique,
    original_url    text        not null,
    expiration_date timestamptz,
    clicks          bigint      not null default 0,
    owner_token     uuid        not null,
    created_at      timestamptz not null default now(),

    constraint urls_short_url_format
        check (short_url ~ '^[A-Za-z0-9_-]{3,32}$'),

    constraint urls_original_url_format
        check (original_url ~* '^https?://\S+$' and char_length(original_url) <= 4096)
);
```

- `short_url ... unique`: o banco **recusa** dois links com o mesmo código. Vamos usar isso a nosso favor.
- `expiration_date` pode ser `null` (nunca expira).
- Os dois `check` repetem no banco as mesmas regras do front-end. O segundo impede links `javascript:...`, que seriam uma brecha de segurança (XSS) no redirecionamento.

Um índice para o histórico ficar rápido:

```sql
create index if not exists urls_owner_token_idx
    on public.urls (owner_token, created_at desc);
```

**Bloco 2 — RLS e permissões:**

```sql
alter table public.urls enable row level security;

revoke all on table public.urls from anon, authenticated;

grant insert (short_url, original_url, expiration_date, owner_token)
    on table public.urls to anon, authenticated;

drop policy if exists "urls_insert" on public.urls;
create policy "urls_insert" on public.urls
    for insert to anon, authenticated
    with check (expiration_date is null or expiration_date > now());
```

Traduzindo: o visitante (papel `anon`) **não pode ler nem alterar nada** direto. Ele **só pode inserir**, e apenas nessas 4 colunas (não consegue inventar `clicks = 999`). A *policy* ainda recusa datas de expiração no passado.

> 🤔 **Mas então como o app lê o histórico e redireciona?** Por **funções SQL** com `security definer`: elas rodam com a permissão do dono do banco, mas só fazem exatamente o que está escrito nelas. O visitante pode chamar a função, mas não pode fazer um `select *` livre.

**Bloco 3 — `resolve_url` (redirecionar e contar clique):**

```sql
create or replace function public.resolve_url(p_short_url text)
returns table (original_url text, expired boolean)
language plpgsql
security definer
set search_path = ''
as $$
begin
    return query
        update public.urls as u
           set clicks = u.clicks + 1
         where u.short_url = p_short_url
           and (u.expiration_date is null or u.expiration_date > now())
     returning u.original_url, false;

    if found then
        return;
    end if;

    return query
        select null::text, true
          from public.urls as u
         where u.short_url = p_short_url;
end;
$$;
```

Três resultados possíveis:

| Retorno | Significado |
|---|---|
| nenhuma linha | o link não existe (equivale a um **404**) |
| `(null, true)` | existe, mas expirou (equivale a um **410 Gone**) |
| `(url, false)` | válido: devolve a URL e já soma +1 clique num único `UPDATE` |

**Bloco 4 — `list_my_urls` (histórico):**

```sql
create or replace function public.list_my_urls(p_owner_token uuid)
returns table (short_url text, original_url text, expiration_date timestamptz,
               clicks bigint, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
    select u.short_url, u.original_url, u.expiration_date, u.clicks, u.created_at
      from public.urls as u
     where u.owner_token = p_owner_token
     order by u.created_at desc
     limit 100;
$$;
```

**Bloco 5 — `delete_my_url` (só apaga se for o dono):**

```sql
create or replace function public.delete_my_url(p_short_url text, p_owner_token uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
    with apagados as (
        delete from public.urls as u
         where u.short_url = p_short_url
           and u.owner_token = p_owner_token
     returning 1
    )
    select exists (select 1 from apagados);
$$;
```

**Bloco 6 — quem pode chamar as funções:**

```sql
revoke execute on function public.resolve_url(text)         from public;
revoke execute on function public.list_my_urls(uuid)        from public;
revoke execute on function public.delete_my_url(text, uuid) from public;

grant execute on function public.resolve_url(text)         to anon, authenticated;
grant execute on function public.list_my_urls(uuid)        to anon, authenticated;
grant execute on function public.delete_my_url(text, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
```

A última linha avisa a Data API de que o esquema mudou (senão ela pode demorar a "enxergar" as funções novas).

Agora abra **SQL Editor** no Supabase, cole o arquivo inteiro e clique em **Run**. O script é **idempotente** (`if not exists`, `create or replace`): pode rodar de novo sem problema.

> ⚠️ **Erro comum:** rodar só um pedaço do script. Se aparecer `permission denied for table urls` ou `Could not find the function public.resolve_url`, rode o arquivo **inteiro** de novo.

### 6.4 Pegar a URL e a chave, e criar o `.env.local`

1. **Project Settings → Data API**: copie a **Project URL** (`https://SEU-PROJETO.supabase.co`).
2. **Project Settings → API Keys**: copie a **Publishable key** (começa com `sb_publishable_`). A antiga chave `anon` também funciona.

Crie na raiz o **modelo** `.env.example` (este pode ir para o Git, pois não tem valores reais):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.

# Project Settings > Data API > Project URL
VITE_SUPABASE_URL=https://<project-ref>.supabase.co

# Project Settings > API Keys > Publishable key (sb_publishable_...)
# NUNCA coloque aqui a secret key / service_role: tudo que começa com VITE_ vai para o navegador.
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL_AQUI

# Opcional: endereço usado para montar os links curtos.
# VITE_SHORT_URL_BASE=https://araurl.vercel.app
```

Depois copie para `.env.local` e preencha com os **seus** valores:

```bash
cp .env.example .env.local
```

> ⛔ **Nunca** use a `secret key` (`sb_secret_...`) nem a `service_role` aqui. Elas **ignoram o RLS** e dão acesso total ao banco. E tudo que começa com `VITE_` vai parar no JavaScript que qualquer visitante pode ler.
>
> ⚠️ **Erro comum:** o Vite só lê o `.env.local` quando inicia. Mudou o arquivo? **Pare e rode `npm run dev` de novo.**
>
> 🔒 Garanta que `.env.local` está no `.gitignore` (o template do Vite já ignora `*.local`).

### 6.5 `src/config/supabaseClient.js`

```js
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

/** false quando o .env.local não foi preenchido: a tela abre com um aviso. */
export const supabaseConfigurado = Boolean(url && key);

export const supabase = supabaseConfigurado
  ? createClient(url, key, {
      // Não há login neste projeto: nada de sessão no localStorage.
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;
```

- O cliente é criado **uma vez só** e compartilhado pelo projeto todo.
- `supabaseConfigurado` permite mostrar um aviso amigável em vez de quebrar a tela quando o aluno esquece o `.env.local`.

> 🤔 **A chave fica visível no navegador. Isso não é perigoso?** A *publishable key* foi feita para ser pública: ela só identifica o projeto. Quem protege os dados são o RLS e as funções que você criou. É por isso que o Bloco 2 do SQL é tão importante.

### ✅ Checkpoint 6

No Supabase, abra **Table Editor** e veja a tabela `urls` vazia. Em **Database → Functions**, as três funções aparecem. No seu projeto, adicione temporariamente `console.log(supabaseConfigurado)` em `Home.jsx` (importando de `../config/supabaseClient`) e confira `true` no console. Depois apague o `console.log`.

---

## Peça 7 — Exceções e modelo

### 7.1 `src/core/exceptions.js`

Em vez de devolver mensagens soltas, criamos **tipos de erro** próprios. Assim a tela pode perguntar "que tipo de erro foi esse?" com `instanceof` e mostrar a resposta certa.

```js
/** Link curto não existe (equivale a um 404). */
export class UrlNotFoundException extends Error {
  constructor(message = "Esse link curto não existe ou foi excluído.") {
    super(message);
    this.name = "UrlNotFoundException";
  }
}

/** Link curto existe, mas passou da data de expiração (equivale a um 410). */
export class UrlExpiredException extends Error {
  constructor(message = "Esse link curto expirou e não redireciona mais.") {
    super(message);
    this.name = "UrlExpiredException";
  }
}
```

Siga o mesmo padrão para mais três:

- `InvalidUrlException` — mensagem padrão: `"Cole uma URL válida, começando com http:// ou https://."`
- `InvalidOptionException` — recebe a mensagem no construtor (alias ou data inválidos).
- `AliasAlreadyExistsException` — recebe o `alias` e monta a mensagem:

```js
export class AliasAlreadyExistsException extends Error {
  constructor(alias) {
    super(`O alias "${alias}" já está em uso. Escolha outro.`);
    this.name = "AliasAlreadyExistsException";
  }
}
```

### 7.2 `src/model/Url.js`

O banco devolve colunas em `snake_case` (`short_url`); no JavaScript usamos `camelCase` (`shortUrl`). O modelo faz essa tradução e já converte textos em `Date`:

```js
export default class Url {
  constructor({ shortUrl, originalUrl, expirationDate = null, clicks = 0, createdAt = new Date() }) {
    this.shortUrl = shortUrl;
    this.originalUrl = originalUrl;
    this.expirationDate = expirationDate ? new Date(expirationDate) : null;
    this.clicks = Number(clicks);
    this.createdAt = new Date(createdAt);
  }

  /** Converte uma linha do banco ({ short_url, original_url, ... }) em Url. */
  static fromRow(row) {
    return new Url({
      shortUrl: row.short_url,
      originalUrl: row.original_url,
      expirationDate: row.expiration_date,
      clicks: row.clicks,
      createdAt: row.created_at,
    });
  }

  /** true se tem data de expiração e ela já passou. */
  get expired() {
    return this.expirationDate !== null && this.expirationDate <= new Date();
  }
}
```

- `static fromRow` é chamado na classe (`Url.fromRow(linha)`), não num objeto.
- `get expired()` é um **getter**: você usa como propriedade (`url.expired`), mas é calculado na hora.

### ✅ Checkpoint 7

Nada muda na tela, mas o app deve continuar sem erros. Se quiser testar, cole no `Home.jsx` (e depois apague):

```js
console.log(Url.fromRow({ short_url: "abc", original_url: "https://x.com", clicks: 3 }));
```

---

## Peça 8 — Repository: a única peça que fala com o banco

O **repository** é a camada que sabe *como* falar com o banco. Nenhum componente vai importar o `supabase` diretamente: todos passam por aqui. Se um dia você trocar de banco, só este arquivo muda.

Crie `src/repository/urlRepository.js`:

```js
import { supabase } from "../config/supabaseClient";
import Url from "../model/Url";

const TABELA = "urls";

// Código do Postgres para "valor duplicado em coluna unique"
const UNIQUE_VIOLATION = "23505";

function verificar(error) {
  if (error) {
    throw new Error(`Supabase: ${error.message}`);
  }
}

function cliente() {
  if (!supabase) {
    throw new Error("Supabase não configurado: preencha o .env.local (veja o README).");
  }
  return supabase;
}
```

O `supabase-js` **não lança erro**: ele devolve `{ data, error }`. A função `verificar` transforma o `error` em exceção, para o resto do código usar `try/catch` normalmente.

### 8.1 Conceito: `async/await`

Falar com o banco leva tempo (vai pela internet). Funções `async` devolvem uma **Promise** (uma "promessa" de resultado futuro), e `await` espera essa promessa sem travar a página.

### 8.2 Inserir um link

```js
export async function save({ shortUrl, originalUrl, expirationDate, ownerToken }) {
  const { error } = await cliente()
    .from(TABELA)
    .insert({
      short_url: shortUrl,
      original_url: originalUrl,
      expiration_date: expirationDate,
      owner_token: ownerToken,
    });

  if (error?.code === UNIQUE_VIOLATION) return false;
  verificar(error);
  return true;
}
```

> 🤔 **Por que não tem `.select()` depois do `insert`?** Porque o `anon` não tem permissão de leitura na tabela (Bloco 2). Pedir os dados de volta daria `permission denied`. E devolvemos `false` (em vez de erro) quando o código já existe, para o service decidir o que fazer.

### 8.3 Chamar as funções com `rpc()`

**RPC** (Remote Procedure Call) é "chamar uma função que está lá no servidor". No Supabase, `supabase.rpc("nome", { parametros })` executa a função SQL.

```js
export async function resolve(shortUrl) {
  const { data, error } = await cliente()
    .rpc("resolve_url", { p_short_url: shortUrl })
    .maybeSingle();
  verificar(error);
  return data ? { originalUrl: data.original_url, expired: data.expired } : null;
}
```

`.maybeSingle()` diz: "espero zero ou uma linha". Se vier zero, `data` é `null` (link não existe).

```js
export async function findAllByOwnerToken(ownerToken) {
  const { data, error } = await cliente().rpc("list_my_urls", { p_owner_token: ownerToken });
  verificar(error);
  return data.map(Url.fromRow);
}

export async function deleteByShortUrlAndOwnerToken(shortUrl, ownerToken) {
  const { data, error } = await cliente().rpc("delete_my_url", {
    p_short_url: shortUrl,
    p_owner_token: ownerToken,
  });
  verificar(error);
  return data === true;
}
```

> ⚠️ **Erro comum:** os nomes dos parâmetros (`p_short_url`, `p_owner_token`) têm que ser **idênticos** aos do SQL. Um typo dá `Could not find the function`.

### ✅ Checkpoint 8

Teste rápido no console do navegador? Não dá, pois os módulos não ficam globais. Em vez disso, cole temporariamente no `Home.jsx`:

```js
import { useEffect } from "react";
import * as repo from "../repository/urlRepository";
// dentro do componente:
useEffect(() => {
  repo.save({ shortUrl: "teste1", originalUrl: "https://example.com",
              expirationDate: null, ownerToken: crypto.randomUUID() }).then(console.log);
}, []);
```

O console deve mostrar `true` e a linha `teste1` deve aparecer no **Table Editor**. Recarregue: agora mostra `false` (código já existe). Apague o teste e a linha no Supabase.

---

## Peça 9 — Service: as regras do encurtador

O **service** guarda as **regras de negócio**: validar a URL, sortear o código, tentar de novo se repetir, decidir qual exceção lançar. Ele usa o repository, mas não sabe nada de Supabase.

Crie `src/services/urlService.js` com os imports:

```js
import APP_CONFIG from "../config/appConfig";
import {
  AliasAlreadyExistsException,
  InvalidOptionException,
  InvalidUrlException,
  UrlExpiredException,
  UrlNotFoundException,
} from "../core/exceptions";
import Url from "../model/Url";
import * as urlRepository from "../repository/urlRepository";
import { getOwnerToken } from "../utils/storage";

const { CHARACTERS, SHORT_URL_LENGTH, MAX_ATTEMPTS, ALIAS_PATTERN, MAX_URL_LENGTH, SHORT_URL_BASE } =
  APP_CONFIG;
```

### 9.1 Validar e normalizar a URL

Queremos aceitar `exemplo.com/abc` (completando com `https://`) mas recusar `javascript:alert(1)`:

```js
export function normalizeUrl(valor) {
  let texto = (valor ?? "").trim();
  if (!texto) throw new InvalidUrlException("Cole a URL que você quer encurtar.");

  // Sem esquema ("exemplo.com/abc", "site.com:8080/x"): completa com https://.
  if (!/^[a-z][a-z\d+.-]*:(?!\d)/i.test(texto)) {
    texto = `https://${texto}`;
  }

  let url;
  try {
    url = new URL(texto);
  } catch {
    throw new InvalidUrlException();
  }
```

A regex verifica se o texto já começa com um "esquema" (`https:`, `mailto:`, `javascript:`...). O `(?!\d)` evita confundir `site.com:8080` (porta) com um esquema. O construtor nativo `new URL()` faz a validação pesada e lança erro se o texto não for uma URL.

Depois, as regras extras:

```js
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new InvalidUrlException("Só dá para encurtar links http:// ou https://.");
  }
  if (!url.hostname.includes(".") && url.hostname !== "localhost") {
    throw new InvalidUrlException();
  }
  if (url.host === new URL(SHORT_URL_BASE).host) {
    throw new InvalidUrlException("Esse endereço já é um link do AraUrl.");
  }
  if (url.href.length > MAX_URL_LENGTH) {
    throw new InvalidUrlException(`A URL passa de ${MAX_URL_LENGTH} caracteres.`);
  }
  return url.href;
}
```

> 🤔 **Por que validar no front E no banco?** No front, para dar uma mensagem amigável na hora. No banco, porque o front pode ser burlado por qualquer um com o DevTools. **Nunca confie só no front-end.**

### 9.2 Alias e data de expiração

```js
export function normalizeAlias(valor) {
  const alias = (valor ?? "").trim();
  if (!alias) return null;
  if (!ALIAS_PATTERN.test(alias)) {
    throw new InvalidOptionException(
      'Alias inválido: use de 3 a 32 letras, números, "-" ou "_" (sem espaços nem acentos).'
    );
  }
  return alias;
}

export function normalizeExpirationDate(valor) {
  if (!valor) return null;
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) {
    throw new InvalidOptionException("Data de expiração inválida.");
  }
  if (data <= new Date()) {
    throw new InvalidOptionException("A data de expiração precisa estar no futuro.");
  }
  return data;
}
```

### 9.3 Sortear o código aleatório

```js
export function generateRandomString(length = SHORT_URL_LENGTH) {
  const limite = 256 - (256 % CHARACTERS.length);
  let resultado = "";

  while (resultado.length < length) {
    const bytes = crypto.getRandomValues(new Uint8Array(length * 2));
    for (const byte of bytes) {
      if (byte < limite && resultado.length < length) {
        resultado += CHARACTERS[byte % CHARACTERS.length];
      }
    }
  }
  return resultado;
}
```

- `crypto.getRandomValues` gera números aleatórios **criptograficamente seguros** (melhor que `Math.random()`, que é previsível).
- Cada byte vai de 0 a 255. Se fizéssemos só `byte % 62`, os primeiros caracteres sairiam um pouco mais vezes (o "viés do módulo"). Descartando bytes `>= 248` (o maior múltiplo de 62 abaixo de 256), todos têm a mesma chance.

### 9.4 Gerar e salvar o link curto

```js
export async function generateShortUrl(urlLonga, { alias, expirationDate } = {}) {
  const originalUrl = normalizeUrl(urlLonga);
  const aliasValido = normalizeAlias(alias);
  const expiracao = normalizeExpirationDate(expirationDate);
  const ownerToken = getOwnerToken();

  const salvar = async (shortUrl) => {
    const salvo = await urlRepository.save({
      shortUrl,
      originalUrl,
      expirationDate: expiracao ? expiracao.toISOString() : null,
      ownerToken,
    });
    return salvo ? new Url({ shortUrl, originalUrl, expirationDate: expiracao }) : null;
  };
```

Agora os dois caminhos: com alias (uma tentativa só) ou aleatório (até `MAX_ATTEMPTS`):

```js
  if (aliasValido) {
    const url = await salvar(aliasValido);
    if (!url) throw new AliasAlreadyExistsException(aliasValido);
    return url;
  }

  for (let tentativa = 1; tentativa <= MAX_ATTEMPTS; tentativa++) {
    const url = await salvar(generateRandomString(SHORT_URL_LENGTH));
    if (url) return url;
  }
  throw new Error("Não foi possível gerar um código livre. Tente de novo.");
}
```

> 🤔 **Por que não "consultar se existe e depois salvar"?** Primeiro porque o `anon` não pode ler a tabela. Segundo, e mais importante: entre "consultar" e "salvar", outra pessoa poderia pegar o mesmo código. **Tentar inserir e deixar o `unique` do banco recusar** é atômico e mais seguro.

### 9.5 Redirecionar, histórico e montar o link

```js
export async function getAndValidateOriginalUrl(shortUrl) {
  // Código fora do formato nem vai ao banco
  if (!ALIAS_PATTERN.test(shortUrl ?? "")) throw new UrlNotFoundException();

  const resultado = await urlRepository.resolve(shortUrl);
  if (!resultado) throw new UrlNotFoundException();
  if (resultado.expired) throw new UrlExpiredException();

  // Defesa extra (o banco já garante): só redireciona para http/https
  const { protocol } = new URL(resultado.originalUrl);
  if (protocol !== "http:" && protocol !== "https:") throw new UrlNotFoundException();

  return resultado.originalUrl;
}

export async function listMyUrls() {
  return urlRepository.findAllByOwnerToken(getOwnerToken());
}

export async function deleteMyUrl(shortUrl) {
  return urlRepository.deleteByShortUrlAndOwnerToken(shortUrl, getOwnerToken());
}

/** Monta o link completo: https://araurl.vercel.app/Ab3xYz */
export function buildShortLink(shortUrl) {
  return `${SHORT_URL_BASE}/${shortUrl}`;
}
```

### ✅ Checkpoint 9

Ainda sem interface, mas você já pode testar no `Home.jsx` (temporário):

```js
useEffect(() => {
  generateShortUrl("example.com/um/caminho/longo").then((u) => console.log(buildShortLink(u.shortUrl)));
}, []);
```

O console deve mostrar algo como `http://localhost:5173/Xy7Kq2` (talvez dois, por causa do StrictMode). Abra esse endereço: por enquanto aparece o rascunho "Vou redirecionar...". Apague o teste.

---

## Peça 10 — O formulário de encurtar (`ShortenForm`)

### 10.1 Conceito: formulário controlado

Em React, o valor de um `<input>` costuma ficar num **estado**. O input mostra `value={url}` e, a cada tecla, `onChange` atualiza o estado. Isso se chama **componente controlado**: o React é a "fonte da verdade" do que está digitado.

Crie `src/components/ShortenForm/ShortenForm.jsx`:

```jsx
import { useState } from "react";
import { LuCircleAlert, LuLink, LuLoaderCircle, LuScissors } from "react-icons/lu";
import APP_CONFIG from "../../config/appConfig";
import { generateShortUrl } from "../../services/urlService";
import { nowForDateTimeLocal, withoutProtocol } from "../../utils/format";
import "./ShortenForm.css";

const PREFIXO = `${withoutProtocol(APP_CONFIG.SHORT_URL_BASE)}/`;
```

Ele usa duas funções de formatação. Crie `src/utils/format.js` agora com estas duas (vamos completar o arquivo na próxima peça):

```js
/** Tira o protocolo para exibir: https://araurl.vercel.app/Ab3 -> araurl.vercel.app/Ab3 */
export function withoutProtocol(url) {
  return url.replace(/^https?:\/\//i, "");
}

/** Valor mínimo do <input type="datetime-local">: agora, no fuso do navegador. */
export function nowForDateTimeLocal() {
  const agora = new Date();
  agora.setSeconds(0, 0);
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}
```

> 🤔 O `<input type="datetime-local">` espera o formato `AAAA-MM-DDTHH:MM` **no horário local**. Como `toISOString()` devolve em UTC, compensamos o fuso antes.

### 10.2 Os estados do formulário

```jsx
function ShortenForm({ onCreated, disabled = false }) {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [expiracao, setExpiracao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const bloqueado = disabled || enviando;
```

- `onCreated` é uma **prop função**: o formulário avisa o "pai" (a Home) que um link foi criado. É assim que filhos conversam com pais em React.
- `bloqueado` é um valor **derivado**: não precisa de estado próprio, é calculado a cada desenho.

### 10.3 Enviar

```jsx
  const enviar = async (evento) => {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);

    try {
      const novo = await generateShortUrl(url, { alias, expirationDate: expiracao });
      onCreated(novo);
      setUrl("");
      setAlias("");
      setExpiracao("");
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  };
```

- `preventDefault()` impede o comportamento padrão do `<form>` (recarregar a página).
- Qualquer exceção do service (URL inválida, alias em uso...) cai no `catch` e vira mensagem na tela. Viu como as classes de exceção com mensagens prontas pagam a conta aqui?

### 10.4 O JSX: caixa principal

```jsx
  return (
    <form className="shorten-form" onSubmit={enviar} noValidate>
      <label htmlFor="url-longa" className="sr-only">URL longa</label>

      <div className="shorten-main">
        <LuLink className="shorten-main-icon" aria-hidden="true" />

        <input
          id="url-longa"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Cole aqui a sua URL longa"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={bloqueado}
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? "erro-encurtar" : undefined}
        />

        <button type="submit" className="btn btn-primary shorten-submit" disabled={bloqueado}>
          {enviando ? <LuLoaderCircle className="spin" aria-hidden="true" />
                    : <LuScissors aria-hidden="true" />}
          <span>{enviando ? "Encurtando..." : "Encurtar"}</span>
        </button>
      </div>
```

> 🤔 **Por que `type="text"` e `noValidate`, e não `type="url"`?** O `type="url"` do navegador recusaria `exemplo.com` (sem `https://`). Queremos aceitar e completar sozinhos, com nossas próprias mensagens em português. `inputMode="url"` ainda mostra o teclado de URL no celular.
>
> 💡 Em JSX, `for` vira `htmlFor` e `class` vira `className` (são palavras reservadas do JavaScript).

### 10.5 O JSX: opções e mensagem de erro

```jsx
      <div className="shorten-options">
        <div className="field">
          <label htmlFor="alias" className="field-label">
            Alias <small>(opcional)</small>
          </label>
          <div className="field-prefixed">
            <span className="field-prefix" aria-hidden="true">{PREFIXO}</span>
            <input id="alias" type="text" autoComplete="off" autoCapitalize="off"
                   spellCheck={false} maxLength={32} placeholder="meu-link"
                   value={alias} onChange={(e) => setAlias(e.target.value)}
                   disabled={bloqueado} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="expiracao" className="field-label">
            Expira em <small>(opcional)</small>
          </label>
          <input id="expiracao" className="field-input" type="datetime-local"
                 min={nowForDateTimeLocal()} value={expiracao}
                 onChange={(e) => setExpiracao(e.target.value)} disabled={bloqueado} />
        </div>
      </div>

      {erro && (
        <p id="erro-encurtar" className="form-message error" role="alert">
          <LuCircleAlert aria-hidden="true" />
          {erro}
        </p>
      )}
    </form>
  );
}

export default ShortenForm;
```

O `PREFIXO` mostra `localhost:5173/` (ou `araurl.vercel.app/`) antes do campo de alias, para o usuário visualizar como o link vai ficar.

No `ShortenForm.css`, crie: `.shorten-form`, `.shorten-main` (caixa grande com ícone, input e botão em linha), `.shorten-main-icon`, `.shorten-submit`, `.shorten-options` (grid de 2 colunas que vira 1 no celular), `.field`, `.field-label`, `.field-prefixed`, `.field-prefix`, `.field-input`.

### 10.6 Encaixando na Home

Atualize `src/pages/Home.jsx`:

```jsx
import { useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import PageLayout from "../components/PageLayout/PageLayout";
import ShortenForm from "../components/ShortenForm/ShortenForm";
import { supabaseConfigurado } from "../config/supabaseClient";

function Home() {
  const [ultimo, setUltimo] = useState(null);

  return (
    <PageLayout
      title="Encurte seus links"
      description="Cole uma URL longa e receba um link curto do AraUrl, pronto para compartilhar. Escolha um alias, defina uma validade e acompanhe os cliques."
    >
      <title>AraUrl - Encurtador de URL</title>

      {!supabaseConfigurado && (
        <p className="form-message warning" role="status">
          <LuTriangleAlert aria-hidden="true" />
          <span>
            Supabase não configurado: preencha <code>VITE_SUPABASE_URL</code> e{" "}
            <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> no <code>.env.local</code> e reinicie o{" "}
            <code>npm run dev</code>.
          </span>
        </p>
      )}

      <ShortenForm onCreated={setUltimo} disabled={!supabaseConfigurado} />

      {ultimo && <pre>{JSON.stringify(ultimo, null, 2)}</pre>}
    </PageLayout>
  );
}

export default Home;
```

> 💡 **Novidade do React 19:** a tag `<title>` pode ser escrita **dentro de qualquer componente**, e o React a "sobe" para o `<head>` sozinho. Por isso cada página define o próprio título da aba.

### ✅ Checkpoint 10

- Cole `google.com` e clique **Encurtar**: aparece o objeto do link criado (o `<pre>`) e a linha surge no Table Editor do Supabase.
- Digite `javascript:alert(1)`: mensagem "Só dá para encurtar links http:// ou https://.".
- Use o alias `meu-link` duas vezes: na segunda, "O alias "meu-link" já está em uso".
- Renomeie o `.env.local` e reinicie: aparece o aviso amarelo e o formulário fica desabilitado. (Depois desfaça.)

---

## Peça 11 — Cartão de resultado e botão copiar

### 11.1 Completar `src/utils/format.js`

Formatadores nativos do navegador (`Intl`) cuidam do padrão brasileiro:

```js
const dataHora = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit",
});

const numero = new Intl.NumberFormat("pt-BR");

/** 12/10/2026, 18:30 */
export function formatDateTime(data) {
  return dataHora.format(data);
}

/** "1 clique", "1.234 cliques" */
export function formatClicks(clicks) {
  return `${numero.format(clicks)} ${clicks === 1 ? "clique" : "cliques"}`;
}
```

Os formatadores são criados **uma vez** fora das funções (criar um `Intl` é relativamente caro).

### 11.2 `src/utils/clipboard.js`

A API moderna `navigator.clipboard` só funciona em HTTPS (ou `localhost`). Para outros casos, um "plano B" antigo:

```js
export async function copyToClipboard(texto) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // cai no plano B
    }
  }

  const campo = document.createElement("textarea");
  campo.value = texto;
  campo.setAttribute("readonly", "");
  campo.style.position = "fixed";
  campo.style.opacity = "0";
  document.body.appendChild(campo);
  campo.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(campo);
  return ok;
}
```

O `?.` (optional chaining) evita erro se `navigator.clipboard` não existir.

### 11.3 `src/components/CopyButton/CopyButton.jsx`

Um botão reutilizável que mostra "Copiado!" por 1,8 segundo:

```jsx
import { useEffect, useState } from "react";
import { LuCheck, LuCopy } from "react-icons/lu";
import { copyToClipboard } from "../../utils/clipboard";

function CopyButton({ text, label = "Copiar", className = "btn", iconOnly = false }) {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!copiado) return;
    const timer = setTimeout(() => setCopiado(false), 1800);
    return () => clearTimeout(timer);
  }, [copiado]);

  const copiar = async () => {
    if (await copyToClipboard(text)) setCopiado(true);
  };
```

> 🤔 **Por que o timer está num `useEffect` e não direto no `copiar`?** Porque o efeito tem **limpeza**: se o botão sumir da tela antes dos 1,8 s, o `clearTimeout` evita tentar atualizar um componente que já não existe.

O JSX:

```jsx
  const Icone = copiado ? LuCheck : LuCopy;
  const rotulo = copiado ? "Copiado!" : label;

  return (
    <button
      type="button"
      className={`${className}${copiado ? " is-copied" : ""}`}
      onClick={copiar}
      aria-label={iconOnly ? `${label}: ${text}` : undefined}
      title={iconOnly ? rotulo : undefined}
    >
      <Icone aria-hidden="true" />
      {!iconOnly && <span>{rotulo}</span>}
      <span className="sr-only" aria-live="polite">
        {copiado ? "Link copiado" : ""}
      </span>
    </button>
  );
}

export default CopyButton;
```

- `const Icone = ...` guarda um **componente** numa variável; usamos com letra maiúscula (`<Icone />`), senão o React acharia que é uma tag HTML.
- `aria-live="polite"` faz o leitor de tela anunciar "Link copiado".

### 11.4 `src/components/ShortUrlResult/ShortUrlResult.jsx`

```jsx
import { LuArrowRight, LuCalendarClock, LuCircleCheck, LuExternalLink, LuX } from "react-icons/lu";
import { buildShortLink } from "../../services/urlService";
import { formatDateTime, withoutProtocol } from "../../utils/format";
import CopyButton from "../CopyButton/CopyButton";
import "./ShortUrlResult.css";

function ShortUrlResult({ url, onClose }) {
  const link = buildShortLink(url.shortUrl);

  return (
    <section className="result" aria-live="polite" aria-label="Link criado">
      <div className="result-header">
        <span className="result-badge">
          <LuCircleCheck aria-hidden="true" />
          Link criado
        </span>
        <button type="button" className="btn-icon" onClick={onClose} aria-label="Fechar">
          <LuX aria-hidden="true" />
        </button>
      </div>
```

O corpo, com o link em destaque e as ações:

```jsx
      <div className="result-body">
        <a className="result-link" href={link} target="_blank" rel="noreferrer">
          {withoutProtocol(link)}
        </a>
        <div className="result-actions">
          <CopyButton text={link} className="btn btn-primary" />
          <a className="btn" href={link} target="_blank" rel="noreferrer">
            <LuExternalLink aria-hidden="true" />
            <span>Abrir</span>
          </a>
        </div>
      </div>

      <p className="result-original" title={url.originalUrl}>
        <LuArrowRight aria-hidden="true" />
        <span>{url.originalUrl}</span>
      </p>

      {url.expirationDate && (
        <p className="result-meta">
          <LuCalendarClock aria-hidden="true" />
          Expira em {formatDateTime(url.expirationDate)}
        </p>
      )}
    </section>
  );
}

export default ShortUrlResult;
```

`target="_blank"` abre em nova aba; `rel="noreferrer"` impede que a página aberta controle a sua (boa prática de segurança).

No `ShortUrlResult.css`: `.result`, `.result-header`, `.result-badge` (verde), `.result-body`, `.result-link` (fonte grande), `.result-actions`, `.result-original` (texto cortado com `text-overflow: ellipsis`), `.result-meta`.

Na Home, troque o `<pre>` por:

```jsx
{ultimo && <ShortUrlResult url={ultimo} onClose={() => setUltimo(null)} />}
```

### ✅ Checkpoint 11

Encurte um link: aparece o cartão "Link criado". Clique **Copiar**: vira "Copiado!" (verde) e volta sozinho. Cole (Ctrl+V) em algum lugar e confira o link. O **X** fecha o cartão.

---

## Peça 12 — O histórico "Seus links"

### 12.1 Um hook para o histórico: `src/hooks/useMyUrls.js`

Toda a lógica de "carregar, adicionar, recarregar e excluir" fica num hook. A Home só usa o resultado.

```js
import { useCallback, useEffect, useState } from "react";
import { supabaseConfigurado } from "../config/supabaseClient";
import { deleteMyUrl, listMyUrls } from "../services/urlService";

export default function useMyUrls() {
  const [urls, setUrls] = useState([]);
  const [carregando, setCarregando] = useState(supabaseConfigurado);
  const [excluindo, setExcluindo] = useState(null); // shortUrl aguardando o banco
  const [erro, setErro] = useState(null);
```

**Carregar ao abrir a tela:**

```js
  useEffect(() => {
    if (!supabaseConfigurado) return;
    let ativo = true;

    listMyUrls()
      .then((lista) => ativo && setUrls(lista))
      .catch((e) => ativo && setErro(`Não foi possível carregar o histórico. ${e.message}`))
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, []);
```

> 🤔 **Para que serve o `ativo`?** Se o componente sair da tela antes da resposta do banco chegar, a limpeza põe `ativo = false` e ignoramos a resposta. É o padrão clássico para evitar "atualizar estado de componente desmontado".

**Recarregar** (botão "Atualizar", para ver os cliques novos):

```js
  const recarregar = useCallback(async () => {
    if (!supabaseConfigurado) return;
    setCarregando(true);
    try {
      setUrls(await listMyUrls());
      setErro(null);
    } catch (e) {
      setErro(`Não foi possível carregar o histórico. ${e.message}`);
    } finally {
      setCarregando(false);
    }
  }, []);
```

**Adicionar** o link recém-criado no topo, **sem** ir ao banco:

```js
  const adicionar = useCallback((url) => {
    setUrls((atual) => [url, ...atual.filter((u) => u.shortUrl !== url.shortUrl)]);
  }, []);
```

> 🤔 **Por que `setUrls((atual) => ...)` e não `setUrls([url, ...urls])`?** Passando uma função, o React entrega o valor **mais recente** do estado. É a forma segura sempre que o novo estado depende do anterior. E nunca alteramos o array original (`push`): criamos um **novo** array, senão o React não percebe a mudança.

**Excluir:**

```js
  const excluir = useCallback(async (shortUrl) => {
    setExcluindo(shortUrl);
    try {
      await deleteMyUrl(shortUrl);
      setUrls((atual) => atual.filter((u) => u.shortUrl !== shortUrl));
      setErro(null);
    } catch (e) {
      setErro(`Não foi possível excluir o link. ${e.message}`);
    } finally {
      setExcluindo(null);
    }
  }, []);

  return { urls, carregando, excluindo, erro, recarregar, adicionar, excluir };
}
```

### 12.2 Um item da lista: `UrlHistoryItem.jsx`

Crie `src/components/UrlHistory/UrlHistoryItem.jsx`. Ele tem um detalhe legal: **excluir pede confirmação** (o 1º clique "arma" o botão, o 2º apaga, e ele desarma sozinho em 3 s).

```jsx
import { memo, useEffect, useState } from "react";
import { LuCalendarClock, LuExternalLink, LuLoaderCircle,
         LuMousePointerClick, LuTrash2 } from "react-icons/lu";
import { buildShortLink } from "../../services/urlService";
import { formatClicks, formatDateTime, withoutProtocol } from "../../utils/format";
import CopyButton from "../CopyButton/CopyButton";

function UrlHistoryItem({ url, excluindo, onDelete }) {
  const [confirmando, setConfirmando] = useState(false);
  const link = buildShortLink(url.shortUrl);
  const expirado = url.expired;

  useEffect(() => {
    if (!confirmando) return;
    const timer = setTimeout(() => setConfirmando(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmando]);

  const aoExcluir = () => {
    if (confirmando) onDelete(url.shortUrl);
    else setConfirmando(true);
  };
```

A parte de informações:

```jsx
  return (
    <li className={`history-item${expirado ? " is-expired" : ""}`}>
      <div className="history-info">
        <a className="history-link" href={link} target="_blank" rel="noreferrer">
          {withoutProtocol(link)}
        </a>
        <p className="history-original" title={url.originalUrl}>{url.originalUrl}</p>
        <p className="history-meta">
          <span>Criado em {formatDateTime(url.createdAt)}</span>
          {url.expirationDate && (
            <span className={`history-tag${expirado ? " expired" : ""}`}>
              <LuCalendarClock aria-hidden="true" />
              {expirado ? "Expirado" : `Expira em ${formatDateTime(url.expirationDate)}`}
            </span>
          )}
        </p>
      </div>
```

E o lado direito, com cliques e ações:

```jsx
      <div className="history-side">
        <span className="history-clicks" title="Cliques">
          <LuMousePointerClick aria-hidden="true" />
          {formatClicks(url.clicks)}
        </span>

        <div className="history-actions">
          <CopyButton text={link} label="Copiar" className="btn-icon" iconOnly />

          <a className="btn-icon" href={link} target="_blank" rel="noreferrer"
             aria-label={`Abrir ${link}`} title="Abrir">
            <LuExternalLink aria-hidden="true" />
          </a>

          <button
            type="button"
            className={confirmando ? "btn btn-sm history-confirm" : "btn-icon danger"}
            onClick={aoExcluir}
            disabled={excluindo}
            aria-label={confirmando ? `Confirmar exclusão de ${link}` : `Excluir ${link}`}
            title={confirmando ? undefined : "Excluir"}
          >
            {excluindo ? <LuLoaderCircle className="spin" aria-hidden="true" />
                       : <LuTrash2 aria-hidden="true" />}
            {confirmando && <span>Excluir?</span>}
          </button>
        </div>
      </div>
    </li>
  );
}

// memo: atualizar um item (ou copiar) não redesenha a lista inteira
export default memo(UrlHistoryItem);
```

> 🤔 **O que o `memo` faz?** Ele faz o React **pular** o redesenho do item se as props não mudaram. Com 100 links, clicar "Copiar" em um não redesenha os outros 99. Funciona bem porque o `onDelete` vem de um `useCallback` (sempre a mesma função).

### 12.3 A lista: `UrlHistory.jsx`

```jsx
import { LuCircleAlert, LuHistory, LuRefreshCw } from "react-icons/lu";
import UrlHistoryItem from "./UrlHistoryItem";
import "./UrlHistory.css";

function UrlHistory({ urls, carregando, excluindo, erro, habilitado, onRefresh, onDelete }) {
  const vazio = !carregando && urls.length === 0;

  return (
    <section className="history" aria-labelledby="history-title">
      <header className="history-header">
        <div>
          <h2 id="history-title">
            <LuHistory aria-hidden="true" />
            Seus links
            {urls.length > 0 && <span className="history-count">{urls.length}</span>}
          </h2>
          <p>Salvos neste navegador</p>
        </div>

        <button type="button" className="btn btn-sm" onClick={onRefresh}
                disabled={!habilitado || carregando}>
          <LuRefreshCw className={carregando ? "spin" : undefined} aria-hidden="true" />
          <span>Atualizar</span>
        </button>
      </header>
```

Os quatro estados possíveis da lista: erro, carregando (com "esqueleto"), vazia e com itens:

```jsx
      {erro && (
        <p className="form-message error" role="alert">
          <LuCircleAlert aria-hidden="true" />
          {erro}
        </p>
      )}

      {carregando && urls.length === 0 && (
        <ul className="history-list" aria-hidden="true">
          {[0, 1].map((i) => <li key={i} className="history-item history-skeleton" />)}
        </ul>
      )}

      {vazio && (
        <p className="history-empty">
          Os links que você encurtar aparecem aqui, com o número de cliques.
        </p>
      )}

      {urls.length > 0 && (
        <ul className="history-list">
          {urls.map((url) => (
            <UrlHistoryItem
              key={url.shortUrl}
              url={url}
              excluindo={excluindo === url.shortUrl}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export default UrlHistory;
```

> ⚠️ **Erro comum:** esquecer a prop `key` no `.map()`. O React usa a `key` para saber qual item é qual quando a lista muda. Use algo **único e estável** (o `shortUrl`), nunca o índice do array quando itens podem ser removidos.

No `UrlHistory.css`: `.history`, `.history-header`, `.history-count`, `.history-list`, `.history-item` (+ `.is-expired`), `.history-skeleton` (com animação de brilho), `.history-info`, `.history-link`, `.history-original`, `.history-meta`, `.history-tag` (+ `.expired`), `.history-side`, `.history-clicks`, `.history-actions`, `.history-confirm`, `.history-empty`.

### 12.4 A Home final

```jsx
import { useCallback, useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import PageLayout from "../components/PageLayout/PageLayout";
import ShortenForm from "../components/ShortenForm/ShortenForm";
import ShortUrlResult from "../components/ShortUrlResult/ShortUrlResult";
import UrlHistory from "../components/UrlHistory/UrlHistory";
import { supabaseConfigurado } from "../config/supabaseClient";
import useMyUrls from "../hooks/useMyUrls";

function Home() {
  const historico = useMyUrls();
  const { adicionar } = historico;
  const [ultimo, setUltimo] = useState(null);

  const aoCriar = useCallback(
    (url) => {
      setUltimo(url);
      adicionar(url);
    },
    [adicionar]
  );
```

E, no JSX, depois do `ShortUrlResult`:

```jsx
      <ShortenForm onCreated={aoCriar} disabled={!supabaseConfigurado} />

      {ultimo && <ShortUrlResult url={ultimo} onClose={() => setUltimo(null)} />}

      <UrlHistory
        urls={historico.urls}
        carregando={historico.carregando}
        excluindo={historico.excluindo}
        erro={historico.erro}
        habilitado={supabaseConfigurado}
        onRefresh={historico.recarregar}
        onDelete={historico.excluir}
      />
```

(O aviso de "Supabase não configurado" continua igual ao da Peça 10.)

### ✅ Checkpoint 12

- Recarregue a página: os links que você criou aparecem em "Seus links", do mais novo para o mais antigo.
- Crie um novo: ele entra no topo na hora.
- Clique na lixeira: vira "Excluir?". Espere 3 s: desarma. Clique duas vezes: o link some (e some também do Table Editor).
- Abra o site numa **aba anônima**: o histórico está vazio (outro `owner_token`), mas os links continuam funcionando.

---

## Peça 13 — Redirecionamento e telas de erro

### 13.1 `src/components/LinkError/LinkError.jsx`

Uma tela única para os três erros possíveis, escolhida por uma prop `tipo`. Os textos ficam num objeto de configuração:

```jsx
import { Link } from "react-router-dom";
import { LuHourglass, LuScissors, LuUnlink2 } from "react-icons/lu";
import PageLayout from "../PageLayout/PageLayout";
import "./LinkError.css";

const TIPOS = {
  "nao-encontrado": {
    codigo: "404",
    icone: LuUnlink2,
    titulo: "Link não encontrado",
    descricao: "Esse link curto não existe ou foi excluído. Confira se foi digitado certinho.",
  },
  expirado: {
    codigo: "410",
    icone: LuHourglass,
    titulo: "Link expirado",
    descricao: "Esse link curto tinha data de validade e não redireciona mais.",
  },
  erro: {
    codigo: "Ops",
    icone: LuUnlink2,
    titulo: "Não foi possível abrir o link",
    descricao: "Algo deu errado ao consultar o link. Tente de novo em instantes.",
  },
};
```

O componente reaproveita o `PageLayout`:

```jsx
function LinkError({ tipo = "nao-encontrado", shortUrl, detalhe }) {
  const { codigo, icone: Icone, titulo, descricao } = TIPOS[tipo] ?? TIPOS.erro;

  return (
    <PageLayout label={`ERRO ${codigo}`} title={titulo} description={descricao}>
      <title>{`${titulo} | AraUrl`}</title>

      <div className="link-error">
        <span className="link-error-icon" aria-hidden="true"><Icone /></span>

        {shortUrl && <code className="link-error-code">/{shortUrl}</code>}
        {detalhe && <p className="link-error-detail">{detalhe}</p>}

        <Link to="/" className="btn btn-primary">
          <LuScissors aria-hidden="true" />
          <span>Encurtar uma URL</span>
        </Link>
      </div>
    </PageLayout>
  );
}

export default LinkError;
```

- `icone: Icone` na desestruturação **renomeia** a propriedade para começar com maiúscula (componente).
- `<Link to="/">` é o link do React Router: troca de tela **sem recarregar** a página.

No `LinkError.css`: `.link-error` (coluna centralizada), `.link-error-icon` (círculo grande), `.link-error-code`, `.link-error-detail`.

### 13.2 `src/pages/NotFound.jsx` final

```jsx
import LinkError from "../components/LinkError/LinkError";

/** Qualquer caminho que não seja "/" nem "/:shortUrl" (ex.: /a/b/c). */
const NotFound = () => <LinkError tipo="nao-encontrado" />;

export default NotFound;
```

### 13.3 `src/pages/Redirect.jsx` final

Num servidor tradicional, abrir `/Ab3xYz` responderia `302 Location: https://site-original`. Aqui não há servidor: o React carrega, pergunta ao Supabase e troca de página com `window.location.replace`.

Primeiro, o problema do **StrictMode** (lembra da Peça 5?): em desenvolvimento ele roda o efeito **duas vezes**, e cada execução chamaria `resolve_url`, contando **2 cliques** por visita. A solução é guardar a **Promise** por código:

```jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LinkError from "../components/LinkError/LinkError";
import { supabaseConfigurado } from "../config/supabaseClient";
import { UrlExpiredException, UrlNotFoundException } from "../core/exceptions";
import { getAndValidateOriginalUrl } from "../services/urlService";
import "./Redirect.css";

const resolucoes = new Map();

function resolverUmaVez(shortUrl) {
  if (!resolucoes.has(shortUrl)) {
    resolucoes.set(shortUrl, getAndValidateOriginalUrl(shortUrl));
  }
  return resolucoes.get(shortUrl);
}
```

> 🤔 **Por que fora do componente?** Variáveis declaradas fora do componente sobrevivem entre os desenhos e entre as duas execuções do efeito. A segunda execução encontra a Promise já criada e só "pega carona" nela.

Agora o mapeamento de exceção para tipo de tela, usando `instanceof`:

```jsx
function tipoDoErro(erro) {
  if (erro instanceof UrlExpiredException) return "expirado";
  if (erro instanceof UrlNotFoundException) return "nao-encontrado";
  return "erro";
}
```

E o componente:

```jsx
function Redirect() {
  const { shortUrl } = useParams();
  const [erro, setErro] = useState(
    supabaseConfigurado ? null : { tipo: "erro", detalhe: "Supabase não configurado." }
  );

  useEffect(() => {
    if (!supabaseConfigurado) return;
    let ativo = true;

    resolverUmaVez(shortUrl)
      .then((originalUrl) => {
        if (ativo) window.location.replace(originalUrl);
      })
      .catch((e) => {
        if (!ativo) return;
        const tipo = tipoDoErro(e);
        setErro({ tipo, detalhe: tipo === "erro" ? e.message : null });
      });

    return () => {
      ativo = false;
    };
  }, [shortUrl]);
```

> 🤔 **Por que `replace` e não `window.location.href = ...`?** O `replace` **não** deixa o link curto no histórico do navegador. Se o usuário apertar "voltar" no site de destino, ele volta para onde estava antes, e não cai de novo no link curto (o que o mandaria para frente outra vez, num ciclo irritante).

Por fim, o que aparecer na tela:

```jsx
  if (erro) {
    return <LinkError tipo={erro.tipo} shortUrl={shortUrl} detalhe={erro.detalhe} />;
  }

  return (
    <div className="redirect-screen" role="status">
      <title>Redirecionando... | AraUrl</title>
      <span className="redirect-logo" aria-hidden="true" />
      <p>Redirecionando...</p>
      <code>/{shortUrl}</code>
    </div>
  );
}

export default Redirect;
```

No `Redirect.css`: `.redirect-screen` (coluna centralizada, altura quase total, com `animation: fade-in 0.3s ease 0.15s both` para só aparecer se demorar) e `.redirect-logo` (a mesma logo via `mask`, pintada com `var(--brand)` e pulsando).

### ✅ Checkpoint 13

- Abra um link curto que você criou (`http://localhost:5173/SeuCodigo`): você é levado ao site original. Clique **Atualizar** no histórico: o contador mostra **1 clique** (e não 2!).
- Abra `http://localhost:5173/naoexiste`: tela **ERRO 404**.
- Crie um link que expira daqui a 2 minutos, espere passar e abra: tela **ERRO 410**. No histórico, ele aparece como "Expirado".
- `http://localhost:5173/a/b/c`: tela 404 do `NotFound`.

---

## Peça 14 — Deploy na Vercel

### 14.1 O `vercel.json` (indispensável)

Na Vercel, quando alguém abre `https://araurl.vercel.app/Ab3xYz`, o servidor procura um **arquivo** chamado `Ab3xYz`. Não existe, então daria **404**, e o React nem chegaria a carregar. Precisamos dizer: "qualquer caminho que não seja um arquivo real, entregue o `index.html`". Crie `vercel.json` na raiz:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Arquivos que existem (`/assets/...`, `/favicon.svg`) continuam sendo entregues normalmente; o resto vai para o `index.html`, e o React Router decide a tela.

> ⚠️ **Erro comum:** esquecer o `vercel.json`. A Home funciona, mas todo link curto dá o 404 feio da Vercel.

### 14.2 Testar o build localmente

```bash
npm run build
npm run preview
```

O `build` gera a pasta `dist/` otimizada; o `preview` serve essa pasta (geralmente em `http://localhost:4173`).

### 14.3 Publicar

1. Suba o projeto para um repositório no GitHub (confira que o `.env.local` **não** foi junto).
2. Em [vercel.com/new](https://vercel.com/new), clique **Import** no repositório (preset **Vite**).
3. Em **Project Name**, use `araurl` (vira `https://araurl.vercel.app`, se estiver livre).
4. Em **Environment Variables**, cadastre:

   | Key | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | a sua Project URL |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | a sua chave `sb_publishable_...` |

5. **Deploy**.

> 🤔 **Por que cadastrar de novo as variáveis?** O `.env.local` só existe no seu computador. E as variáveis `VITE_*` são "carimbadas" no JavaScript **na hora do build**: se você trocar alguma na Vercel, precisa fazer **Redeploy**.
>
> 💡 Tem um domínio próprio? Ligue em **Settings → Domains** e cadastre também `VITE_SHORT_URL_BASE=https://seu-dominio` para os links já saírem com ele.

### ✅ Checkpoint 14

Abra `https://SEU-PROJETO.vercel.app`, encurte um link e veja que ele sai como `SEU-PROJETO.vercel.app/Xy7Kq2`. Abra no celular: redireciona. 🎉

> 💤 No plano gratuito do Supabase, projetos parados por cerca de uma semana são **pausados**. Se os links pararem de abrir, entre no dashboard e clique em **Restore project**.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sobe sem erros no terminal e no console.
- [ ] Tema claro/escuro alterna, é lembrado ao recarregar e não "pisca".
- [ ] Sem `.env.local`, aparece o aviso amarelo e o formulário fica desabilitado.
- [ ] `exemplo.com` é aceito (vira `https://exemplo.com/`); `javascript:alert(1)` é recusado.
- [ ] Um link do próprio AraUrl é recusado ("Esse endereço já é um link do AraUrl.").
- [ ] Alias válido funciona; alias repetido mostra "já está em uso"; alias com espaço/acento é recusado.
- [ ] Data de expiração no passado é recusada.
- [ ] Cartão "Link criado" aparece; **Copiar** mostra "Copiado!".
- [ ] Histórico carrega, recebe o link novo no topo e exclui com confirmação dupla.
- [ ] Abrir um link curto redireciona e conta **1** clique (não 2).
- [ ] Link inexistente → 404; link expirado → 410; caminho `/a/b/c` → 404.
- [ ] No Supabase, tentar um `select * from urls` com a chave publicável (por exemplo pelo `supabase.from("urls").select()` no código) dá `permission denied`.
- [ ] Na Vercel, links curtos funcionam (graças ao `vercel.json`).

---

## 🚀 Desafios para ir além

1. **QR Code:** no `ShortUrlResult`, mostre um QR Code do link curto (pesquise a biblioteca `qrcode.react`).
2. **Login de verdade:** troque o `owner_token` por **Supabase Auth** (e-mail + senha). A policy de `insert` passa a ser `to authenticated` e o histórico vira "por usuário", em qualquer dispositivo.
3. **Captcha:** adicione o Cloudflare Turnstile no formulário para impedir robôs de criar links.
4. **Estatísticas por dia:** crie uma tabela `clicks` (`short_url`, `clicked_at`) gravada pela `resolve_url` e mostre um gráfico simples de cliques por dia.
5. **Redirecionamento no servidor:** crie uma Vercel Function (pasta `api/`) que consulta o Supabase e responde `302`. Assim as prévias do WhatsApp mostram o site de destino.
6. **Editar a validade:** crie uma função SQL `update_my_url_expiration(p_short_url, p_owner_token, p_expiration)` e um botão no histórico para alterar a data.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve JSX; uma peça reutilizável da interface |
| **Props** | Parâmetros que o pai passa para o componente filho |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **Efeito (`useEffect`)** | Código que roda depois do desenho, para falar com o "mundo de fora"; pode ter limpeza |
| **Hook customizado** | Função `useAlgo` que agrupa estado + efeitos para reaproveitar |
| **`useCallback` / `memo`** | Otimizações: memorizar uma função / pular o redesenho quando as props não mudam |
| **SPA** | Site de uma página só, em que o JavaScript troca o conteúdo |
| **Rota / parâmetro de rota** | Associação endereço → tela; `:shortUrl` é a parte variável |
| **Variável de ambiente** | Configuração fora do código (`.env.local`); no Vite, só `VITE_*` chega ao navegador |
| **Promise / `async-await`** | Forma de esperar uma operação demorada (rede) sem travar a página |
| **Supabase / Data API** | PostgreSQL na nuvem com uma API HTTPS gerada automaticamente |
| **RLS** | Regras no próprio banco dizendo quem pode ler/escrever cada linha |
| **RPC / `security definer`** | Chamar uma função SQL; ela roda com a permissão do dono, mas só faz o que está escrito |
| **`unique` / código 23505** | Restrição que impede valores repetidos; o erro que o Postgres devolve quando ela é violada |
| **Rewrite (`vercel.json`)** | Regra que entrega o `index.html` para qualquer caminho, deixando o React decidir |

**Documentação oficial**

- React: <https://react.dev/learn>
- Vite: <https://vite.dev/guide/>
- React Router: <https://reactrouter.com/>
- React Icons (Lucide): <https://react-icons.github.io/react-icons/icons/lu/>
- Supabase JS: <https://supabase.com/docs/reference/javascript/introduction>
- Supabase RLS: <https://supabase.com/docs/guides/database/postgres/row-level-security>
- Supabase funções (RPC): <https://supabase.com/docs/guides/database/functions>
- Vercel + Vite: <https://vercel.com/docs/frameworks/frontend/vite>
- MDN `URL`: <https://developer.mozilla.org/pt-BR/docs/Web/API/URL>
- MDN `Crypto.getRandomValues`: <https://developer.mozilla.org/pt-BR/docs/Web/API/Crypto/getRandomValues>

Parabéns! Você encaixou a última peça. 🧱🎉 Agora releia o seu código final e compare com o do repositório: se você entende **por que** cada linha está ali, o projeto é seu.
