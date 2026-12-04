# 🧱 Tutorial: construindo o SpotifyAPI passo a passo

> Neste tutorial você vai construir, do zero, um **painel com a sua música no Spotify**: o que está tocando agora (com a barra de progresso andando), suas músicas e artistas mais ouvidos em três períodos, as tocadas recentemente e o player oficial embutido. Tudo lido ao vivo da **Web API do Spotify**, com as chaves guardadas num pequeno servidor, nunca no navegador.

Pense neste projeto como um conjunto de **peças de LEGO**. Você começa com a base vazia e encaixa **uma peça de cada vez**. Ao fim de cada peça há um **✅ Checkpoint** para conferir se ela encaixou antes de seguir.

> 💡 **Combinado:** digite o código você mesmo. Cada trecho vem com a explicação do *porquê*. Leia, digite, rode, confira. Copiar e colar (ou pedir para uma IA) até funciona, mas você não aprende.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender a função de cada arquivo.
- **Componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`) e como criar seus próprios **hooks** (`useStats`, `useNowPlaying`).
- Como funciona o **OAuth 2.0** na prática: *Client ID*, *Client Secret*, *authorization code*, *access token* e *refresh token*.
- O que é uma **variável de ambiente** e por que, neste projeto, **nenhuma** delas tem o prefixo `VITE_`.
- Escrever um **mini back-end** que roda dentro do `npm run dev` (um plugin do Vite) e, em produção, como **função serverless** da Vercel.
- Chamar uma API REST com `fetch`, `async/await` e `Promise.all`, com **timeout**, **tratamento de erros** e **cache**.
- Atualizar dados periodicamente (*polling*) com `setInterval`, e limpar tudo direito quando o componente sai da tela.
- Embutir o **player oficial** do Spotify com um `<iframe>`.
- Publicar o projeto na **Vercel**.

---

## 🧰 Pré-requisitos

| O que | Para quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20 ou mais novo** | Rodar o Vite e o npm | [nodejs.org](https://nodejs.org) (versão LTS). Confira com `node -v`. |
| **Editor de código** | Escrever o código | [VS Code](https://code.visualstudio.com). |
| **Conta no Spotify Premium** | Criar o app de desenvolvedor | Desde 2026, o Spotify exige que o **dono** de um app em *Development Mode* tenha **Premium**. |
| **Conhecimento básico** | — | HTML, CSS e JavaScript (funções, objetos, arrays, `import/export`). React você aprende aqui. |

Vamos criar o app no painel de desenvolvedor do Spotify na **Peça 3**, quando você já entender para que servem as chaves.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Criar o projeto Vite + React e limpar o template
Peça 2  → Estilos globais e o "molde" da página (PageLayout)
Peça 3  → Entendendo o OAuth, criando o app no Spotify e o .env.local
Peça 4  → O servidor, parte 1: login para gerar o refresh token (api/_spotify.js + vite.config.js)
Peça 5  → O servidor, parte 2: access token, chamadas à Web API e a rota /api/spotify
Peça 6  → Configuração e serviço do front-end (spotifyConfig.js + spotifyService.js)
Peça 7  → O painel, parte 1: hook useStats, perfil, erro e "esqueleto" de carregamento
Peça 8  → O painel, parte 2: listas de músicas, artistas, recentes e troca de período
Peça 9  → O player embutido
Peça 10 → "Tocando agora" (NowPlaying.jsx) com atualização automática
Peça 11 → Abas e os cards prontos (SpotifyCards.jsx)
Peça 12 → Deploy na Vercel (api/spotify.js)
```

A árvore de pastas final (a mesma do projeto pronto):

```text
SpotifyAPI/
├── api/
│   ├── _spotify.js         ← lógica do servidor (token, Web API, login)
│   └── spotify.js          ← Vercel Function (produção)
├── public/
│   └── pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/
│   │   │   ├── PageLayout.jsx
│   │   │   └── PageLayout.css
│   │   └── Spotify/
│   │       ├── SpotifyDashboard.jsx
│   │       ├── NowPlaying.jsx
│   │       ├── SpotifyCards.jsx
│   │       ├── format.js
│   │       └── Spotify.css
│   ├── config/spotifyConfig.js
│   ├── services/spotifyService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local              ← suas chaves (NÃO vai para o GitHub)
├── index.html
├── package.json
└── vite.config.js
```

E o caminho que os dados percorrem (volte aqui sempre que se perder):

```text
 Navegador (React)              Servidor (/api/spotify)                 Spotify
 ─────────────────              ───────────────────────                 ───────
 GET /api/spotify?resource=stats ──▶ tenho access token válido?
                                     não → POST accounts.spotify.com/api/token
                                           (refresh token → access token) ───▶ ✔ (vale 1 h)
                                     GET /v1/me, /v1/me/top/tracks, ... ─────▶
                 ◀── JSON resumido ◀─────────────────────────────────────────
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto

O **Vite** cria e roda projetos front-end muito rápido, recarregando a página sozinho a cada alteração. No terminal:

```bash
npm create vite@latest SpotifyAPI -- --template react
cd SpotifyAPI
npm install
```

- `--template react` escolhe **React com JavaScript**.
- `npm install` baixa as dependências para a pasta `node_modules`.

### 1.2 A única dependência extra

```bash
npm install react-icons
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | A biblioteca React e a parte que desenha no navegador (já vêm no template). |
| `react-icons` | Ícones como componentes React (inclusive o logo do Spotify, `SiSpotify`). |

> 🤔 **Por que nenhuma biblioteca do Spotify?** A Web API do Spotify é uma API REST comum. Com `fetch` você fala com ela diretamente e enxerga cada pedido. É o melhor jeito de aprender.

Confira os scripts no `package.json`:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

### 1.3 Limpando o template

Apague `src/App.css`, `src/assets/react.svg` e `public/vite.svg`. Coloque a logo da PUC Minas (`pucminas-logo.png`) em:

- `public/pucminas-logo.png` → **favicon** (servido "como está" em `/pucminas-logo.png`);
- `src/assets/images/pucminas-logo.png` → **importada** pelo React no cabeçalho (o Vite otimiza no build).

### 1.4 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Spotify API - React</title>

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

- `<div id="root">` é a caixa vazia onde **o React vai desenhar o app inteiro**.
- O `<script type="module">` carrega o `main.jsx`, ponto de partida do React.

### 1.5 O `main.jsx`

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

- `createRoot(...)` transforma a `div#root` na raiz do React; `.render(<App />)` desenha o `App` lá dentro.
- `<StrictMode>` faz verificações extras em desenvolvimento (e roda os efeitos **duas vezes** no `npm run dev`: se vir um pedido duplicado na aba Rede, é isso).

### 1.6 Um `App.jsx` provisório

```jsx
function App() {
  return <h1>Olá, Spotify!</h1>;
}

export default App;
```

> 📘 **Conceito: componente.** Um componente React é **uma função que devolve o que deve aparecer na tela**, escrito em **JSX** (um "HTML dentro do JavaScript"). Componentes são peças de LEGO: você cria peças pequenas e as encaixa. O nome começa com **maiúscula**.

Crie um `src/index.css` vazio por enquanto.

### 1.7 Um detalhe do Spotify: `127.0.0.1` em vez de `localhost`

O Spotify **não aceita** `localhost` no endereço de retorno do login (vamos usar isso na Peça 4). Ele exige o IP `127.0.0.1`. Por isso, já vamos fazer o Vite escutar nesse endereço. Abra `vite.config.js` e deixe assim por enquanto:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
});
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra **`http://127.0.0.1:5173`**. Você deve ver **"Olá, Spotify!"** e a logo da PUC na aba. Altere o texto, salve e veja a página atualizar sozinha.

---

## Peça 2 — Estilos globais e o molde da página (PageLayout)

### 2.1 O `index.css`

Comece com um **reset**:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
```

E a paleta da PUC em **variáveis CSS**, para trocar cores num lugar só:

```css
:root {
  --brand: #005380;
  --brand-deep: #00334f;
  --brand-mid: #0a6ea6;
  --brand-soft: #4fa8d8;

  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --surface: #ffffff;
  --surface-muted: #f1f5f9;

  --error-background: #fef2f2;
  --error-border: #fecaca;
  --error-text: #b91c1c;

  --warning-background: #fffbeb;
  --warning-border: #fde68a;
  --warning-text: #92400e;

  --success-background: #e8f5e9;
  --success-border: #a5d6a7;
  --success-text: #2e7d32;

  --radius: 12px;
}
```

Depois, estilize o `body` (centralizado com `display: flex`, fonte Montserrat, fundo `var(--background)`). **Consulte o `src/index.css` do repositório** para os detalhes visuais restantes (~110 linhas).

### 2.2 O componente `PageLayout`

Todos os projetos desta série usam o mesmo "card" de página: faixa azul com a logo da PUC e a da API, título, conteúdo e rodapé. Criamos **um componente reaproveitável**. Crie `src/components/PageLayout/PageLayout.jsx`:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import "./PageLayout.css";

const PageLayout = ({ icon: Icon, brand, title, description, children }) => (
  <div className="page-container">
    {/* conteúdo virá aqui */}
  </div>
);

export default PageLayout;
```

> 📘 **Conceito: props.** Props são os **parâmetros** de um componente, passados como atributos: `<PageLayout brand="Spotify API" />`. A desestruturação `{ brand, title }` tira cada uma para uma variável.
> - `icon: Icon` **renomeia** a prop para `Icon`, com maiúscula, porque vamos receber um **componente** e, em JSX, componentes precisam de maiúscula.
> - `children` é especial: é **tudo o que estiver entre a abertura e o fechamento** da tag.
>
> Em JSX usa-se `className` no lugar de `class`.

Preencha o miolo, começando pela faixa azul:

```jsx
    <header className="page-hero">
      <img src={pucLogo} alt="Logo PUC Minas" className="page-hero-puc" />
      <span className="page-hero-divider" aria-hidden="true" />
      <div className="page-hero-brand">
        {Icon && <Icon className="page-hero-icon" aria-hidden="true" />}
        <span>{brand}</span>
      </div>
    </header>
```

- `{ }` no JSX = "aqui dentro é JavaScript".
- `{Icon && <Icon />}` é **renderização condicional**: só desenha se `Icon` existir.

E o título, o conteúdo e o rodapé:

```jsx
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
```

Crie `PageLayout.css` com as classes `.page-container`, `.page-hero` (degradê azul de `--brand-deep` para `--brand`), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. **Consulte o arquivo final no repositório** para os detalhes (~275 linhas, com ajustes para celular).

### 2.3 Usando no App

```jsx
import { SiSpotify } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiSpotify}
      brand="Spotify API"
      title="O que eu ando ouvindo"
      description="Lido da Web API do Spotify: a música que está tocando agora, as mais ouvidas, os artistas favoritos e as tocadas recentemente, com o player oficial embutido."
    >
      <p>O painel vai aparecer aqui.</p>
    </PageLayout>
  );
}

export default App;
```

Repare em `icon={SiSpotify}` **sem** `< />`: entregamos o componente em si, e o `PageLayout` decide quando desenhá-lo.

### ✅ Checkpoint 2

Você deve ver o card com a faixa azul, a logo da PUC, o logo do Spotify com "Spotify API", o título, a descrição e o parágrafo provisório.

---

## Peça 3 — OAuth, o app no Spotify e o `.env.local`

### 3.1 Entendendo o OAuth (sem complicar)

Queremos ler dados **da sua conta**: o que você está ouvindo, seus tops. O Spotify não entrega isso para qualquer um; ele usa o **OAuth 2.0**, um protocolo de autorização. Pense num **hotel**:

| No hotel | No OAuth | Neste projeto |
| --- | --- | --- |
| O hotel sabe quem é a agência de turismo | **Client ID** (público) e **Client Secret** (senha do app) | Identificam o **seu app** no Spotify |
| Você, o hóspede, autoriza na recepção | **Login + "Concordo"** | Você faz login **uma vez** |
| A recepção dá um voucher de uso único | **Authorization code** | Vem na URL de retorno |
| O voucher é trocado por um cartão-chave que vale 1 dia | **Access token** (vale **1 hora**) | Usado em cada chamada à Web API |
| Um cartão de "renovação" que gera cartões-chave novos | **Refresh token** (não expira) | Guardado no servidor; gera access tokens novos sozinho |

> 🤔 **Por que fazer login uma vez só?** Porque o painel mostra a **sua** música para qualquer visitante (como num portfólio). Quem visita não precisa logar. Você faz o login uma vez, guarda o **refresh token** como variável de ambiente, e o servidor usa esse token para sempre.

As permissões que vamos pedir (*scopes*) são só de **leitura**: `user-read-currently-playing`, `user-read-recently-played` e `user-top-read`.

### 3.2 Criando o app no Spotify

1. Entre em [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) com sua conta e aceite os termos.
2. Clique em **Create app** e preencha:
   - **App name**: `Painel React PUC`
   - **App description**: `Projeto didático com a Web API`
   - **Redirect URIs**: `http://127.0.0.1:5173/api/spotify/callback` (clique em **Add**)
   - **Which API/SDKs...?**: marque **Web API**
3. Aceite os termos e clique em **Save**.
4. Abra **Settings**: copie o **Client ID** e clique em **View client secret** para copiar o **Client secret**.

> ⚠️ **Erro comum:** cadastrar `http://localhost:5173/...` no Redirect URI. O Spotify só aceita o IP `127.0.0.1`. Ele também precisa ser **exatamente igual** (mesma porta, mesmo caminho, sem barra no final) ao que o servidor vai enviar.
>
> ⚠️ **Development Mode (regras de 2026):** todo app novo nasce em *Development Mode*: o dono precisa ter **Premium**, o app aceita até **5 usuários** (em **Settings → User Management**) e cada desenvolvedor pode ter **1 Client ID** nesse modo. Como só você vai logar, basta.

### 3.3 Variáveis de ambiente

> 📘 **Conceito: variável de ambiente.** É uma configuração que fica **fora do código** (num arquivo `.env` ou no painel do servidor). Serve para segredos que **não podem ir para o GitHub**, como chaves de API.

No Vite existe uma regra fundamental:

| Variável | Vai para o navegador? |
| --- | --- |
| Começa com `VITE_` | **Sim**: é escrita dentro do JavaScript que o visitante baixa. Qualquer um consegue ler. |
| Não começa com `VITE_` | **Não**: só o servidor lê. |

Neste projeto **as três** variáveis são secretas, então **nenhuma** terá `VITE_`.

Crie na raiz o `.env.example` (modelo sem valores, que **vai** para o GitHub):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# NÃO use o prefixo VITE_: as chaves são secretas e são lidas só no servidor
# (vite.config.js no npm run dev e api/spotify.js na Vercel).

# Do app criado em https://developer.spotify.com/dashboard (Settings → Basic Information)
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=

# Gerado UMA vez pelo próprio projeto: rode npm run dev, abra
# http://127.0.0.1:5173/api/spotify/login, autorize e copie o token da tela.
SPOTIFY_REFRESH_TOKEN=
```

Copie e preencha com as **suas** chaves (o refresh token fica vazio por enquanto):

```bash
cp .env.example .env.local
```

```properties
SPOTIFY_CLIENT_ID=SEU_CLIENT_ID_AQUI
SPOTIFY_CLIENT_SECRET=SEU_CLIENT_SECRET_AQUI
SPOTIFY_REFRESH_TOKEN=
```

> ⚠️ **Erro comum:** subir o `.env.local` para o GitHub. Abra o `.gitignore` e confirme que existe a linha `*.local` (o template do Vite já traz).
>
> ⚠️ **Erro comum 2:** editar o `.env.local` com o servidor rodando. O Vite só lê esse arquivo **ao iniciar**: pare (`Ctrl+C`) e rode `npm run dev` de novo.

### ✅ Checkpoint 3

Você tem um app no painel do Spotify com o Redirect URI `http://127.0.0.1:5173/api/spotify/callback`, e um `.env.local` com `SPOTIFY_CLIENT_ID` e `SPOTIFY_CLIENT_SECRET` preenchidos. Confira com `git status` (se já iniciou um repositório) que o `.env.local` **não** aparece.

---

## Peça 4 — O servidor, parte 1: gerando o refresh token

> 🤔 **Por que precisamos de servidor se é "só React"?** O React roda **no computador do visitante**; tudo ali é visível. O Client Secret e o refresh token dão acesso à sua conta, então só podem viver num lugar que o visitante não enxerga: um servidor.

Vamos escrever toda a lógica num arquivo, `api/_spotify.js`, usado em dois lugares:
- no `npm run dev`, por um **plugin do Vite**;
- em produção, por uma **função serverless** da Vercel (Peça 12).

> 🤔 **Por que o `_` no nome?** Na Vercel, cada arquivo em `api/` vira uma rota. Arquivos com `_` na frente são **ignorados** como rota: `_spotify.js` é só uma biblioteca.

Crie a pasta `api/` na **raiz** (fora do `src`) e o arquivo `api/_spotify.js`.

### 4.1 Constantes

```js
import { randomBytes } from "node:crypto";

export const SPOTIFY_PATH = "/api/spotify";
export const LOGIN_PATH = "/api/spotify/login";
export const CALLBACK_PATH = "/api/spotify/callback";

const ACCOUNTS = "https://accounts.spotify.com";
const API = "https://api.spotify.com/v1";
const TIMEOUT_MS = 10_000;

// Permissões pedidas no login (só leitura)
const SCOPES = ["user-read-currently-playing", "user-read-recently-played", "user-top-read"];
```

- `node:crypto` é um módulo nativo do Node (servidor) para gerar números aleatórios seguros.
- Exportamos os três caminhos porque o `vite.config.js` vai precisar deles.

### 4.2 Autenticação do app: Basic Auth

Para trocar códigos e tokens, o Spotify pede que o app se identifique com `Client ID:Client Secret` codificados em Base64:

```js
const basicAuth = (env) =>
  `Basic ${Buffer.from(`${env.SPOTIFY_CLIENT_ID.trim()}:${env.SPOTIFY_CLIENT_SECRET.trim()}`).toString("base64")}`;
```

- `env` é o objeto com as variáveis de ambiente, recebido por **parâmetro** (já já você entende por quê).
- `.trim()` remove espaços acidentais copiados junto com a chave.

### 4.3 Páginas HTML simples para o login

O login acontece no navegador, então as respostas dele serão **páginas HTML** (não JSON). Três auxiliares:

```js
function sendHtml(res, status, html) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(html);
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
```

- `req` (*request*) é o pedido que chegou; `res` (*response*) é a resposta que montamos.
- `escapeHtml` troca `<`, `>`, aspas etc. por códigos seguros.

> ⚠️ **Erro comum (de segurança):** colocar na página um texto que veio da URL sem escapar. Se a URL tiver `?error=<script>...`, o script rodaria na sua página (ataque chamado **XSS**). Sempre escape o que veio de fora.

E um molde de página com título e conteúdo:

```js
const page = (title, content) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Spotify API</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1.5rem;font-family:Montserrat,system-ui,sans-serif;background:#f8fafc;color:#171717}
  /* ...estilos de main, header, section, textarea, code, .warn e a */
</style></head>
<body><main><header>${title}</header><section>${content}</section></main></body></html>`;
```

Os estilos completos estão no arquivo final do repositório; são só para a página ficar bonita.

### 4.4 A rota de login

```js
// O Spotify não aceita "localhost" no Redirect URI: tem que ser 127.0.0.1
const redirectUriFor = (req) => {
  const port = (req.headers.host ?? "").split(":")[1] ?? "5173";
  return `http://127.0.0.1:${port}${CALLBACK_PATH}`;
};

const states = new Set(); // proteção contra CSRF no callback
```

O `redirectUriFor` monta o endereço de retorno usando a mesma porta do servidor. O `states` vai guardar códigos aleatórios para a proteção que explicamos abaixo.

Agora a função que inicia o login:

```js
export function handleLogin(req, res, env = {}) {
  const host = req.headers.host ?? "";
  // Aberto em localhost: manda para 127.0.0.1 (o estado tem que ser do mesmo endereço)
  if (host.startsWith("localhost")) {
    res.statusCode = 302;
    res.setHeader("Location", `http://127.0.0.1:${host.split(":")[1] ?? "5173"}${LOGIN_PATH}`);
    return res.end();
  }
  if (!env.SPOTIFY_CLIENT_ID?.trim() || !env.SPOTIFY_CLIENT_SECRET?.trim()) {
    return sendHtml(res, 503, page("Faltam as chaves", "<p>Preencha <code>SPOTIFY_CLIENT_ID</code> e <code>SPOTIFY_CLIENT_SECRET</code> no <code>.env.local</code> e reinicie o <code>npm run dev</code>.</p>"));
  }
```

- Status `302` + cabeçalho `Location` = **redirecionamento**: o navegador vai sozinho para outro endereço.
- `?.` (encadeamento opcional) não quebra se a variável não existir.

Continue montando o endereço de autorização do Spotify:

```js
  const state = randomBytes(16).toString("hex");
  states.add(state);
  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.SPOTIFY_CLIENT_ID.trim(),
    scope: SCOPES.join(" "),
    redirect_uri: redirectUriFor(req),
    state,
  });
  res.statusCode = 302;
  res.setHeader("Location", `${ACCOUNTS}/authorize?${params}`);
  res.end();
}
```

> 🤔 **Para que serve o `state`?** É um código aleatório que enviamos e que o Spotify **devolve** no retorno. Se voltar um `state` que não geramos, alguém está tentando enganar o seu servidor com um link forjado (ataque **CSRF**). Só aceitamos o retorno se o `state` estiver no nosso `Set`.

### 4.5 A rota de callback: trocando o código pelo refresh token

Depois que você clica em "Concordo", o Spotify redireciona para `/api/spotify/callback?code=...&state=...`:

```js
export async function handleCallback(req, res, env = {}) {
  const url = new URL(req.url, "http://127.0.0.1");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) return sendHtml(res, 400, page("Login cancelado", `<p>O Spotify respondeu: <code>${escapeHtml(error)}</code>.</p>`));
  if (!code || !states.has(state)) {
    return sendHtml(res, 400, page("Link inválido", `<p>Comece de novo em <a href="${LOGIN_PATH}">${LOGIN_PATH}</a>.</p>`));
  }
  states.delete(state);
```

Repare que o `state` é **apagado** depois de usado: cada um vale uma vez só.

Agora a troca do código pelo token:

```js
  const response = await fetch(`${ACCOUNTS}/api/token`, {
    method: "POST",
    headers: { Authorization: basicAuth(env), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUriFor(req) }),
  });
  const body = await response.json().catch(() => ({}));
```

> 📘 **Conceito: `fetch` e `async/await`.** `fetch` faz um pedido HTTP e devolve uma **Promise** (uma "promessa" de resposta futura). Dentro de uma função `async`, o `await` **espera** a promessa se resolver sem travar o resto do programa, e o código fica legível de cima para baixo.
>
> O endpoint de token do Spotify recebe **formulário** (`x-www-form-urlencoded`), e não JSON. O `URLSearchParams` monta esse formato (`grant_type=...&code=...`).

Por fim, mostre o resultado:

```js
  if (!response.ok || !body.refresh_token) {
    return sendHtml(res, 400, page("Não deu certo", `<p>O Spotify respondeu: <code>${escapeHtml(body.error_description ?? body.error ?? response.status)}</code>.</p><p>Confira se o Redirect URI do app é exatamente <code>${escapeHtml(redirectUriFor(req))}</code>.</p>`));
  }

  return sendHtml(
    res,
    200,
    page(
      "Pronto! Copie o seu refresh token",
      `<p>Cole a linha abaixo no <code>.env.local</code> (e nas Environment Variables da Vercel) e reinicie o <code>npm run dev</code>:</p>
       <textarea readonly rows="4" onclick="this.select()">SPOTIFY_REFRESH_TOKEN=${escapeHtml(body.refresh_token)}</textarea>
       <p class="warn">⚠️ Ele é secreto: dá acesso à sua conta (só leitura). Nunca coloque no código nem no GitHub.</p>
       <p><a href="/">Voltar para o painel</a></p>`
    )
  );
}
```

### 4.6 Ligando as rotas no Vite (plugin)

O `npm run dev` só serve arquivos do front-end. Para atender as rotas `/api/...` localmente, vamos criar um **plugin**.

> 📘 **Conceito: middleware.** Uma função que fica "no meio do caminho" de cada pedido HTTP: ela olha o endereço e decide "esse é comigo, eu respondo" ou "não é comigo, passa adiante" (`next()`).

Substitua o `vite.config.js`. Imports:

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { CALLBACK_PATH, LOGIN_PATH, handleCallback, handleLogin } from "./api/_spotify.js";
```

As rotas de login (por enquanto, só elas):

```js
// Login para gerar o SPOTIFY_REFRESH_TOKEN: só no npm run dev (nunca na Vercel)
const DEV_ROUTES = { [LOGIN_PATH]: handleLogin, [CALLBACK_PATH]: handleCallback };
```

`[LOGIN_PATH]: ...` é uma **chave computada**: o nome da chave é o valor da constante (`"/api/spotify/login"`).

O plugin:

```js
function spotifyApi(env) {
  const middleware = (routes) => (req, res, next) => {
    const handler = routes[new URL(req.url, "http://localhost").pathname];
    if (!handler) return next();
    Promise.resolve(handler(req, res, env)).catch(next);
  };

  return {
    name: "spotify-api",
    configureServer(server) {
      server.middlewares.use(middleware(DEV_ROUTES));
    },
  };
}
```

- `routes[caminho]` procura uma função para aquele caminho. Não achou → `next()`.
- `Promise.resolve(...)` funciona tanto para funções normais (`handleLogin`) quanto `async` (`handleCallback`); se der erro, o `.catch(next)` entrega ao Vite.

> ⚠️ **Erro comum:** escrever `configureServer: (server) => server.middlewares.use(...)` (arrow sem chaves). Ela **devolve** um valor, e o Vite trata uma função devolvida como "rode depois". Use chaves `{ }`.

A configuração:

```js
export default defineConfig(({ mode }) => {
  // Prefixo "" lê TODAS as variáveis do .env.local, inclusive as sem VITE_.
  // Isso não as expõe: para o navegador continuam indo só as VITE_*.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), spotifyApi(env)],
    server: { host: "127.0.0.1" },
    preview: { host: "127.0.0.1" },
  };
});
```

> 🤔 **Por que `loadEnv(..., "")`?** O `vite.config.js` roda **no Node**, não no navegador. Por padrão, o `loadEnv` só lê variáveis `VITE_*`; com o prefixo `""` ele lê todas e entrega ao nosso servidor. O navegador continua sem ver nenhuma.

### ✅ Checkpoint 4

Reinicie o `npm run dev` e abra **`http://127.0.0.1:5173/api/spotify/login`**.

1. Você é levado para a tela de login do Spotify, que lista as permissões de leitura.
2. Clique em **Concordo**.
3. Aparece a página **"Pronto! Copie o seu refresh token"**.

Copie a linha `SPOTIFY_REFRESH_TOKEN=...` para o seu `.env.local` e reinicie o `npm run dev`.

> ⚠️ Se aparecer "INVALID_CLIENT: Invalid redirect URI", o Redirect URI cadastrado no painel não é **idêntico** a `http://127.0.0.1:5173/api/spotify/callback`.

---

## Peça 5 — O servidor, parte 2: a rota `/api/spotify`

Agora que temos o refresh token, vamos buscar os dados de verdade. Continue no `api/_spotify.js`.

### 5.1 Mais constantes, resposta JSON e erros

Adicione, junto às constantes do topo:

```js
// Períodos aceitos pelo /me/top: ~4 semanas, ~6 meses, ~1 ano
const RANGES = ["short_term", "medium_term", "long_term"];
const TOP_LIMIT = 10;
const RECENT_LIMIT = 10;
```

Uma função para responder em JSON, com o cabeçalho de cache como parâmetro:

```js
function send(res, status, body, cache = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
}
```

E um tipo de erro próprio, que carrega o **status HTTP** e um **código** curto:

```js
class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
```

> 🤔 **Por que uma classe de erro?** Em vários pontos (token, rede, Spotify) algo pode dar errado. Em vez de responder em cada lugar, **lançamos** (`throw`) um `HttpError` e tratamos tudo **num lugar só**, no fim. O código fica mais limpo.

### 5.2 Access token com "memória"

```js
let accessToken = null; // { value, expiresAt }

async function getAccessToken(env) {
  if (accessToken && Date.now() < accessToken.expiresAt) return accessToken.value;
```

Se já temos um token válido guardado, devolvemos na hora, sem chamar o Spotify. Se não, pedimos um novo com o refresh token:

```js
  let response;
  try {
    response = await fetch(`${ACCOUNTS}/api/token`, {
      method: "POST",
      headers: {
        Authorization: basicAuth(env),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: env.SPOTIFY_REFRESH_TOKEN.trim(),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new HttpError(502, "network", "Sem resposta do Spotify.");
  }
```

- `grant_type: "refresh_token"`: desta vez trocamos o **refresh token** (e não um código) por um access token.
- `AbortSignal.timeout(10000)` cancela o pedido se o Spotify demorar mais de 10 s. Sem isso, um servidor lento deixaria seu site "pendurado".
- O `fetch` só cai no `catch` quando **a rede** falha.

Trate as respostas de erro e guarde o token:

```js
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (body.error === "invalid_client") {
      throw new HttpError(401, "invalid_client", "SPOTIFY_CLIENT_ID ou SPOTIFY_CLIENT_SECRET incorretos.");
    }
    throw new HttpError(
      401,
      "invalid_refresh_token",
      "O Spotify recusou o SPOTIFY_REFRESH_TOKEN. Gere outro em /api/spotify/login."
    );
  }

  // Um minuto de folga antes de vencer
  accessToken = { value: body.access_token, expiresAt: Date.now() + (body.expires_in - 60) * 1000 };
  return accessToken.value;
}
```

`expires_in` vem em **segundos** (3600). Multiplicamos por 1000 porque `Date.now()` está em **milissegundos**, e tiramos 60 s de folga para nunca usar um token "no limite".

### 5.3 Chamando a Web API

```js
async function callSpotify(path, env) {
  const token = await getAccessToken(env);
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new HttpError(502, "network", "Sem resposta do Spotify.");
  }

  if (response.status === 204) return null; // nada tocando
  if (response.ok) return response.json();
```

- `Authorization: Bearer <token>` é como cada chamada prova que tem permissão.
- **`204 No Content`** é o jeito do Spotify dizer "não tem nada tocando agora". Não é erro: devolvemos `null`.

Traduza os erros mais comuns:

```js
  if (response.status === 401) {
    accessToken = null;
    throw new HttpError(401, "expired", "Access token vencido. Tente de novo.");
  }
  if (response.status === 403) {
    throw new HttpError(
      403,
      "forbidden",
      "O Spotify recusou o acesso (403). Em Development Mode, o dono do app precisa de conta Premium e a sua conta precisa estar em Settings → User Management."
    );
  }
  if (response.status === 429) {
    throw new HttpError(429, "rate_limit", "Limite de chamadas do Spotify. Tente de novo em instantes.");
  }
  throw new HttpError(502, "spotify_error", `O Spotify respondeu ${response.status}.`);
}
```

Repare no `401`: zeramos o `accessToken` guardado, para o próximo pedido gerar um novo.

### 5.4 Normalização: devolva só o que a tela usa

A resposta do Spotify é **enorme** (dezenas de campos por música). Vamos "resumir" para o navegador receber só o necessário. Primeiro, escolher a capa de tamanho certo:

```js
// A capa vem em 3 tamanhos (640, 300, 64): fica a de ~300 px
const pickImage = (images = [], target = 300) =>
  [...images].sort((a, b) => Math.abs((a.width ?? 0) - target) - Math.abs((b.width ?? 0) - target))[0]?.url ?? null;
```

Ordena as imagens pela distância até 300 px e pega a primeira. O `[...images]` cria uma **cópia** antes de ordenar (o `sort` altera o array original).

Uma música resumida:

```js
function normalizeTrack(track) {
  if (!track) return null;
  return {
    id: track.id,
    name: track.name,
    url: track.external_urls?.spotify ?? null,
    durationMs: track.duration_ms ?? 0,
    explicit: Boolean(track.explicit),
    artists: (track.artists ?? []).map((a) => ({ name: a.name, url: a.external_urls?.spotify ?? null })),
    album: {
      name: track.album?.name ?? "",
      image: pickImage(track.album?.images),
      url: track.album?.external_urls?.spotify ?? null,
      year: track.album?.release_date?.slice(0, 4) ?? null,
    },
  };
}
```

E um artista resumido:

```js
function normalizeArtist(artist) {
  return {
    id: artist.id,
    name: artist.name,
    url: artist.external_urls?.spotify ?? null,
    image: pickImage(artist.images),
    // "genres" ainda vem, mas pode sumir como "popularity" e "followers" (fev/2026)
    genres: (artist.genres ?? []).slice(0, 2),
  };
}
```

> 🤔 **Por que normalizar?** (1) O navegador baixa menos dados. (2) A tela fica protegida de mudanças da API: em fevereiro de 2026 o Spotify **removeu** campos como `popularity` e `followers` para apps em Development Mode. Se a tela dependesse deles, quebraria. Com a normalização, só esse arquivo precisa se adaptar. O operador `??` ("se for null/undefined, use isto") garante valores padrão.

### 5.5 Os dois recursos: "now" e "stats"

**"now"**: o que está tocando, ou a última música:

```js
async function loadNow(env) {
  const current = await callSpotify("/me/player/currently-playing", env);

  if (current?.item && current.currently_playing_type === "track") {
    return {
      playing: Boolean(current.is_playing),
      progressMs: current.progress_ms ?? 0,
      track: normalizeTrack(current.item),
      playedAt: null,
      fetchedAt: Date.now(),
    };
  }
```

Se tiver algo tocando (e for música, não podcast), devolvemos com o progresso. O `fetchedAt` vai permitir que o navegador faça a barra **andar sozinha** (Peça 10). Senão, buscamos a última tocada:

```js
  const recent = await callSpotify("/me/player/recently-played?limit=1", env);
  const last = recent?.items?.[0];
  return {
    playing: false,
    progressMs: 0,
    track: normalizeTrack(last?.track),
    playedAt: last?.played_at ?? null,
    fetchedAt: Date.now(),
  };
}
```

**"stats"**: perfil, tops e recentes, **tudo ao mesmo tempo**:

```js
async function loadStats(env, range) {
  const [me, tracks, artists, recent] = await Promise.all([
    callSpotify("/me", env),
    callSpotify(`/me/top/tracks?time_range=${range}&limit=${TOP_LIMIT}`, env),
    callSpotify(`/me/top/artists?time_range=${range}&limit=${TOP_LIMIT}`, env),
    callSpotify(`/me/player/recently-played?limit=${RECENT_LIMIT}`, env),
  ]);
```

> 📘 **Conceito: `Promise.all`.** Dispara várias promessas **em paralelo** e espera **todas** terminarem, devolvendo os resultados na mesma ordem. Quatro chamadas de 300 ms levam ~300 ms no total, e não 1200 ms. Se uma falhar, o `Promise.all` inteiro falha (e o nosso `HttpError` sobe).

Monte a resposta:

```js
  return {
    range,
    profile: {
      name: me?.display_name ?? me?.id ?? "",
      image: pickImage(me?.images, 120),
      url: me?.external_urls?.spotify ?? null,
    },
    topTracks: (tracks?.items ?? []).map(normalizeTrack),
    topArtists: (artists?.items ?? []).map(normalizeArtist),
    recent: (recent?.items ?? []).map((item) => ({
      playedAt: item.played_at,
      track: normalizeTrack(item.track),
    })),
  };
}
```

### 5.6 Cache: não gastar o limite do Spotify

Se 100 pessoas abrirem seu portfólio no mesmo minuto, não queremos 400 chamadas ao Spotify. Vamos guardar respostas por um tempo:

```js
const memory = new Map(); // chave → { at, body }
const MEMORY_MS = { now: 15_000, stats: 300_000 };
const CDN_CACHE = {
  now: "public, max-age=0, s-maxage=15, stale-while-revalidate=30",
  stats: "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
};
```

- `memory`: cache **na memória do servidor**: "tocando agora" por 15 s; estatísticas por 5 min.
- `CDN_CACHE`: cabeçalhos para a **CDN da Vercel** (servidores espalhados pelo mundo que guardam cópias). `s-maxage` vale para a CDN; `max-age=0` faz o navegador sempre perguntar; `stale-while-revalidate` deixa a CDN entregar a cópia antiga enquanto busca uma nova em segundo plano.

E uma função que diz quais variáveis faltam:

```js
const missingConfig = (env) =>
  ["SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET", "SPOTIFY_REFRESH_TOKEN"].filter((key) => !env[key]?.trim());
```

### 5.7 O "porteiro": `handleSpotify`

```js
export async function handleSpotify(req, res, env = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "method_not_allowed", message: "Use GET." });
  }

  const missing = missingConfig(env);
  if (missing.length) {
    return send(res, 503, {
      error: "missing_config",
      message: `Configure ${missing.join(", ")} no .env.local (npm run dev) ou nas Environment Variables da Vercel.`,
      missing,
    });
  }
```

Leia e **valide** os parâmetros da URL (nunca confie no que vem de fora):

```js
  const url = new URL(req.url, "http://localhost");
  const resource = url.searchParams.get("resource") ?? "stats";
  const range = url.searchParams.get("range") ?? "short_term";

  if (!["now", "stats"].includes(resource)) {
    return send(res, 400, { error: "invalid_resource", message: "Use resource=now ou resource=stats." });
  }
  if (!RANGES.includes(range)) {
    return send(res, 400, { error: "invalid_range", message: `Use range=${RANGES.join(" | ")}.` });
  }
```

Por fim, usa o cache ou busca de novo, e trata **todos** os erros num lugar só:

```js
  const key = resource === "now" ? "now" : `stats:${range}`;
  try {
    const hit = memory.get(key);
    if (!hit || Date.now() - hit.at > MEMORY_MS[resource]) {
      const body = resource === "now" ? await loadNow(env) : await loadStats(env, range);
      memory.set(key, { at: Date.now(), body });
    }
    return send(res, 200, memory.get(key).body, CDN_CACHE[resource]);
  } catch (error) {
    if (error instanceof HttpError) {
      return send(res, error.status, { error: error.code, message: error.message });
    }
    console.error("[spotify]", error);
    return send(res, 500, { error: "server_error", message: "Erro inesperado ao falar com o Spotify." });
  }
}
```

### 5.8 Registrando a rota no Vite

No `vite.config.js`, importe também `SPOTIFY_PATH` e `handleSpotify`, e separe as rotas em dois grupos:

```js
import {
  CALLBACK_PATH,
  LOGIN_PATH,
  SPOTIFY_PATH,
  handleCallback,
  handleLogin,
  handleSpotify,
} from "./api/_spotify.js";

// Rotas da API atendidas pelo próprio Vite. Em produção, quem atende /api/spotify
// é a Vercel Function api/spotify.js.
const API_ROUTES = { [SPOTIFY_PATH]: handleSpotify };

// Login para gerar o SPOTIFY_REFRESH_TOKEN: só no npm run dev (nunca na Vercel)
const DEV_ROUTES = { [LOGIN_PATH]: handleLogin, [CALLBACK_PATH]: handleCallback };
```

E no plugin, o `dev` atende tudo, o `preview` só a API:

```js
    configureServer(server) {
      server.middlewares.use(middleware({ ...API_ROUTES, ...DEV_ROUTES }));
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware(API_ROUTES));
    },
```

> 🤔 **Por que o login não vai para produção?** Ele só serve para **você** gerar o token uma vez. Se ficasse publicado, qualquer pessoa poderia tentar usá-lo. Menos rotas expostas = menos superfície de ataque.
>
> 📘 **Conceito: CORS.** O navegador bloqueia, por segurança, chamadas de um site para **outro domínio** sem permissão (política de mesma origem; a permissão se chama CORS). Como o React chama `/api/spotify` no **mesmo endereço** do site, não há problema de CORS. E o navegador **nunca** fala direto com `api.spotify.com`: quem fala é o servidor.

### ✅ Checkpoint 5

Reinicie o `npm run dev` e abra no navegador:

- `http://127.0.0.1:5173/api/spotify?resource=stats` → um JSON com `profile`, `topTracks`, `topArtists` e `recent`. 🎉
- `http://127.0.0.1:5173/api/spotify?resource=now` → `playing`, `track`... Dê play numa música no celular e recarregue depois de 15 s.
- `http://127.0.0.1:5173/api/spotify?range=xyz` → erro `invalid_range`.

Apague temporariamente o refresh token do `.env.local`, reinicie e veja o erro `missing_config`. Depois devolva.

---

## Peça 6 — Configuração e serviço do front-end

### 6.1 `src/config/spotifyConfig.js`

Centralizamos as opções do painel num objeto. Repare que **não há chave nenhuma aqui**:

```js
const SPOTIFY_CONFIG = {
  API_PATH: "/api/spotify",
  LOCALE: "pt-BR",

  // Período do "mais ouvidas" ao abrir (value = time_range da API do Spotify)
  DEFAULT_RANGE: "short_term",
  RANGES: [
    { value: "short_term", label: "4 semanas" },
    { value: "medium_term", label: "6 meses" },
    { value: "long_term", label: "1 ano" },
  ],

  // De quanto em quanto tempo o "tocando agora" pergunta de novo (segundos)
  NOW_REFRESH_SECONDS: 30,

  // Aba aberta ao carregar: "api" (Web API) ou "cards" (cards prontos)
  DEFAULT_TAB: "api",
```

E os dados da aba **Cards prontos** (Peça 11). Eles **não** são segredos: são identificadores públicos do seu perfil.

```js
  CARDS: {
    // Seu id de usuário do Spotify: abra o seu perfil no app → "..." →
    // Compartilhar → Copiar link: open.spotify.com/user/<ID>
    SPOTIFY_USER_ID: "SEU_ID_DE_USUARIO_DO_SPOTIFY",
    // Seu usuário no Last.fm (opcional: "" esconde o card)
    LASTFM_USER: "",
    // Música do player embutido (o id está no link da música)
    EMBED_TRACK_ID: "ID_DE_UMA_MUSICA",
  },
};

export default SPOTIFY_CONFIG;
```

> 💡 Para pegar o id de uma música: no Spotify, clique em **⋯ → Compartilhar → Copiar link da música**. O link é `open.spotify.com/track/<ID>?si=...`; o id é o trecho entre `/track/` e `?`.

### 6.2 `src/services/spotifyService.js`

Componentes cuidam da **tela**; a conversa com o servidor fica numa camada separada, o **serviço**:

```js
import SPOTIFY_CONFIG from "../config/spotifyConfig";

export class SpotifyError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
```

O erro carrega o `code` que o servidor mandou (`missing_config`, `invalid_refresh_token`...), para a tela mostrar dicas específicas.

A função genérica:

```js
async function getJson(params) {
  let response;
  try {
    response = await fetch(`${SPOTIFY_CONFIG.API_PATH}?${new URLSearchParams(params)}`, {
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new SpotifyError("network", "Sem conexão com o servidor.");
  }

  // Sem a função (ex.: site estático sem /api), a rota devolve o index.html
  const isJson = response.headers.get("content-type")?.includes("application/json");
  if (!isJson) {
    throw new SpotifyError(
      "no_api",
      "A rota /api/spotify não existe aqui. Rode com npm run dev ou publique na Vercel."
    );
  }

  const body = await response.json();
  if (!response.ok) throw new SpotifyError(body.error ?? "error", body.message ?? `HTTP ${response.status}`);
  return body;
}
```

> ⚠️ **Erro comum:** publicar num hospedeiro **estático** (GitHub Pages, por exemplo). Lá não existe servidor: `/api/spotify` devolve a página HTML e o `response.json()` explodiria com uma mensagem confusa. Por isso conferimos o `content-type` antes.
>
> ⚠️ **Lembre:** o `fetch` **não** cai no `catch` com respostas 400/500. Por isso checamos `response.ok`.

Agora, um cache **no navegador** para as estatísticas:

```js
// Guarda cada período já buscado: trocar 4 semanas → 6 meses → 4 semanas não repete a chamada
const statsCache = new Map();

export function fetchSpotifyStats(range = SPOTIFY_CONFIG.DEFAULT_RANGE) {
  if (!statsCache.has(range)) {
    statsCache.set(
      range,
      getJson({ resource: "stats", range }).catch((error) => {
        statsCache.delete(range);
        throw error;
      })
    );
  }
  return statsCache.get(range);
}
```

> 🤔 **Por que guardar a *Promise* e não o resultado?** Se dois componentes pedirem o mesmo período ao mesmo tempo, os dois recebem **a mesma promessa** e só um pedido sai. E se der erro, apagamos do cache para que a próxima tentativa busque de novo, em vez de ficar presa no erro.

E o "tocando agora", sem cache (ele precisa estar sempre fresco):

```js
export const fetchNowPlaying = () => getJson({ resource: "now" });
```

### ✅ Checkpoint 6

No console do navegador (F12), com o site aberto:

```js
const m = await import("/src/services/spotifyService.js");
await m.fetchSpotifyStats("long_term");
```

Deve aparecer o objeto com seus tops do último ano. Rode a segunda linha de novo e veja na aba **Rede** que nenhum pedido novo saiu.

---

## Peça 7 — O painel, parte 1: hook, perfil, erro e carregamento

### 7.1 `format.js`: pequenas funções de formatação

Crie `src/components/Spotify/format.js`:

```js
// 215000 → "3:35"
export function formatDuration(ms = 0) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}
```

`padStart(2, "0")` garante dois dígitos (`3:05` e não `3:5`).

```js
// Quanto tempo atrás: "agora há pouco" | "há 3 min" | "há 2 h" | "ontem" | "há 4 dias"
export function formatAgo(iso, now = Date.now()) {
  if (!iso) return "";
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "agora há pouco";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "ontem" : `há ${days} dias`;
}

// [{ name: "Milton Nascimento" }, { name: "Lô Borges" }] → "Milton Nascimento, Lô Borges"
export const artistNames = (track) => (track?.artists ?? []).map((a) => a.name).join(", ");
```

### 7.2 O começo do `SpotifyDashboard.jsx`

Crie `src/components/Spotify/SpotifyDashboard.jsx`:

```jsx
import { useEffect, useState } from "react";
import { FiClock, FiExternalLink, FiMusic, FiPlay, FiUsers } from "react-icons/fi";
import SPOTIFY_CONFIG from "../../config/spotifyConfig";
import { fetchSpotifyStats } from "../../services/spotifyService";
import { artistNames, formatAgo, formatDuration } from "./format";
import "./Spotify.css";

const { RANGES, DEFAULT_RANGE, DEFAULT_TAB } = SPOTIFY_CONFIG;
```

(Vamos importar `NowPlaying` e `SpotifyCards` nas próximas peças.)

### 7.3 Seu primeiro hook personalizado: `useStats`

> 📘 **Conceito: estado (`useState`).** Variáveis comuns "esquecem" o valor toda vez que o componente é redesenhado. O **estado** é uma memória que o React guarda. `useState(inicial)` devolve `[valor, setValor]`; ao chamar `setValor`, o React **redesenha** o componente.
>
> 📘 **Conceito: `useEffect`.** Serve para **efeitos colaterais**: coisas que não são "desenhar", como buscar dados ou usar `setInterval`. Ele roda **depois** de desenhar. O segundo argumento é a **lista de dependências**: o efeito roda de novo sempre que algo dela mudar. A função que o efeito **devolve** é a **limpeza**, executada antes do próximo efeito ou quando o componente sai da tela.
>
> 📘 **Conceito: hook personalizado.** Uma função cujo nome começa com `use` e que usa outros hooks. Serve para **reaproveitar lógica** e deixar o componente principal mais limpo.

```jsx
function useStats(range) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });

  useEffect(() => {
    let active = true;
    // Mantém os dados antigos na tela enquanto o novo período carrega
    setState((old) => ({ ...old, status: "loading", error: null }));
    fetchSpotifyStats(range)
      .then((data) => active && setState({ status: "ready", data, error: null }))
      .catch((error) => active && setState((old) => ({ status: "error", data: old.data, error })));
    return () => {
      active = false;
    };
  }, [range]);

  return state;
}
```

Leia com calma:

- O estado tem três partes: `status` (`"loading"`, `"ready"` ou `"error"`), `data` e `error`.
- `[range]`: toda vez que o período muda, o efeito roda de novo e busca os dados daquele período.
- `setState((old) => ...)` é a **forma funcional**: recebe o valor atual. Usamos para **manter os dados antigos** na tela enquanto os novos carregam (nada de tela piscando em branco).
- `{ ...old, status: "loading" }` copia o objeto antigo trocando só o `status`. Em React **nunca alteramos o estado diretamente**; sempre criamos um objeto novo, porque é comparando "objeto novo x antigo" que o React sabe que precisa redesenhar.

> ⚠️ **Erro comum (condição de corrida):** o usuário clica em "4 semanas" e logo em "1 ano". Se a resposta de "4 semanas" chegar **depois**, ela sobrescreveria a de "1 ano". A variável `active` resolve: quando o `range` muda, a limpeza marca o efeito antigo como inativo e a resposta atrasada é ignorada.

### 7.4 Pedaços pequenos: `ErrorBox` e `Skeleton`

Componentes pequenos deixam o principal legível. No mesmo arquivo:

```jsx
function ErrorBox({ error }) {
  const hint = {
    missing_config: "Siga o passo a passo do README: crie o app no Spotify, preencha o .env.local e gere o refresh token em /api/spotify/login.",
    invalid_refresh_token: "Abra http://127.0.0.1:5173/api/spotify/login no npm run dev e gere um token novo.",
    invalid_client: "Confira as chaves em developer.spotify.com/dashboard → seu app → Settings.",
  }[error?.code];

  return (
    <div className={`spt-message ${error?.code === "missing_config" ? "warning" : "error"}`} role="alert">
      <strong>{error?.message ?? "Não foi possível carregar o Spotify."}</strong>
      {hint && <span>{hint}</span>}
    </div>
  );
}
```

O truque `{ ... }[error?.code]` cria um objeto e já pega a chave do código: um "dicionário de dicas". Códigos sem dica dão `undefined` e o `{hint && ...}` não desenha nada.

O "esqueleto" (blocos cinza animados enquanto carrega):

```jsx
function Skeleton() {
  return (
    <div className="spt-skeleton" aria-hidden="true">
      <span style={{ height: 180 }} />
      <span style={{ height: 420 }} />
    </div>
  );
}
```

Em JSX, `style` recebe um **objeto** JavaScript (por isso as chaves duplas `{{ }}`), e números viram pixels.

E a capa (imagem ou um ícone de nota musical quando não houver imagem):

```jsx
function Cover({ src, round = false, size = 48 }) {
  return src ? (
    <img className={`spt-cover ${round ? "round" : ""}`} src={src} alt="" width={size} height={size} loading="lazy" />
  ) : (
    <span className={`spt-cover spt-cover-empty ${round ? "round" : ""}`} style={{ width: size, height: size }}>
      <FiMusic aria-hidden="true" />
    </span>
  );
}
```

- `round = false` e `size = 48` são **valores padrão** de props.
- `loading="lazy"` só baixa a imagem quando ela estiver perto de aparecer na tela.

### 7.5 O componente principal (1ª versão)

```jsx
export default function SpotifyDashboard({ initialRange = DEFAULT_RANGE }) {
  const [range, setRange] = useState(initialRange);
  const { status, data, error } = useStats(range);

  return (
    <div className="spt">
      {status === "error" && <ErrorBox error={error} />}
      {status === "loading" && !data && <Skeleton />}

      {data && (
        <>
          <header className="spt-profile">
            <Cover src={data.profile.image} round size={56} />
            <div>
              <h2>{data.profile.name}</h2>
              <p>Minha música no Spotify</p>
            </div>
            {data.profile.url && (
              <a className="spt-link" href={data.profile.url} target="_blank" rel="noopener noreferrer">
                Ver perfil <FiExternalLink aria-hidden="true" />
              </a>
            )}
          </header>
        </>
      )}
    </div>
  );
}
```

- `<> ... </>` é um **Fragment**: agrupa elementos sem criar tag extra.
- `rel="noopener noreferrer"` é uma boa prática de segurança em links `target="_blank"`.

### 7.6 O CSS

Crie `src/components/Spotify/Spotify.css`. É grande (~900 linhas, quase todo visual). Vá adicionando as classes conforme aparecem: `.spt`, `.spt-message` (com `.warning` / `.error`), `.spt-skeleton` (com uma animação `@keyframes` de brilho), `.spt-cover` (`.round`, `.spt-cover-empty`), `.spt-profile`, `.spt-link`, `.spt-toolbar`, `.spt-section-title`, `.spt-ranges`, `.spt-body` (`.updating` deixa semitransparente), `.spt-grid`, `.spt-top-grid`, `.spt-card`, `.spt-tracks`, `.spt-rank`, `.spt-play`, `.spt-play-icon`, `.spt-track-info`, `.spt-explicit`, `.spt-duration`, `.is-selected`, `.spt-artists`, `.spt-rank-inline`, `.spt-recent`, `.spt-ago`, `.spt-empty`, `.spt-player`, `.spt-embed`, `.spt-hint`, `.spt-source`, `.spt-now` (e o resto `.spt-now-*`), `.spt-eq` (barrinhas de equalizador animadas), `.spt-progress`, `.spt-progress-bar`, `.spt-btn` (`.ghost`), `.spt-tabs`, `.spt-cards`, `.spt-cards-intro`, `.spt-cards-grid` e `.spt-card-img` (`.wide`). **Consulte o arquivo final no repositório** para os detalhes visuais.

No `App.jsx`, troque o parágrafo provisório:

```jsx
import SpotifyDashboard from "./components/Spotify/SpotifyDashboard";
// ...
      <SpotifyDashboard />
```

### ✅ Checkpoint 7

Recarregue `http://127.0.0.1:5173`. Por um instante aparecem os blocos do esqueleto e depois **sua foto e seu nome** do Spotify, com o link "Ver perfil". Renomeie o `.env.local` temporariamente, reinicie e veja a caixa amarela de configuração com a dica. Volte o nome e reinicie.

---

## Peça 8 — O painel, parte 2: listas e troca de período

### 8.1 `TrackList`: as mais ouvidas

```jsx
function TrackList({ tracks, selectedId, onPlay }) {
  if (!tracks.length) return <p className="spt-empty">Nenhuma música neste período.</p>;
  return (
    <ol className="spt-tracks">
      {tracks.map((track, i) => (
        <li key={track.id} className={track.id === selectedId ? "is-selected" : ""}>
          <span className="spt-rank">{i + 1}</span>
          {/* botão da capa: próximo trecho */}
          <span className="spt-track-info">
            <a href={track.url} target="_blank" rel="noopener noreferrer" title={track.name}>
              {track.name}
              {track.explicit && <span className="spt-explicit">E</span>}
            </a>
            <span title={artistNames(track)}>{artistNames(track)}</span>
          </span>
          <span className="spt-duration">{formatDuration(track.durationMs)}</span>
        </li>
      ))}
    </ol>
  );
}
```

> ⚠️ **Erro comum:** esquecer o `key` no `.map`. O React precisa de uma chave **única e estável** por item para saber qual mudou. Use o `id`.

No lugar do comentário, a capa vira um **botão** que, clicado, avisa o pai para tocar a música:

```jsx
          <button
            type="button"
            className="spt-play"
            onClick={() => onPlay(track)}
            title={`Ouvir "${track.name}" no player`}
            aria-label={`Ouvir ${track.name}`}
          >
            <Cover src={track.album.image} />
            <FiPlay className="spt-play-icon" aria-hidden="true" />
          </button>
```

`onClick={() => onPlay(track)}`: passamos uma **função**. Se escrevesse `onClick={onPlay(track)}`, ela rodaria na hora de desenhar, não no clique.

### 8.2 `RecentList` e `ArtistGrid`

Seguindo o mesmo padrão, escreva:

```jsx
function RecentList({ items }) {
  if (!items.length) return <p className="spt-empty">Nada tocado recentemente.</p>;
  return (
    <ul className="spt-recent">
      {items.map(({ track, playedAt }) => (
        <li key={`${track.id}-${playedAt}`}>
          <Cover src={track.album.image} size={40} />
          <span className="spt-track-info">
            <a href={track.url} target="_blank" rel="noopener noreferrer" title={track.name}>
              {track.name}
            </a>
            <span>{artistNames(track)}</span>
          </span>
          <span className="spt-ago">{formatAgo(playedAt)}</span>
        </li>
      ))}
    </ul>
  );
}
```

> 🤔 **Por que a `key` é `id-playedAt`?** Você pode ter ouvido a mesma música duas vezes: o `id` sozinho se repetiria. Somando o horário, a chave fica única.

```jsx
function ArtistGrid({ artists }) {
  if (!artists.length) return <p className="spt-empty">Nenhum artista neste período.</p>;
  return (
    <ol className="spt-artists">
      {artists.map((artist, i) => (
        <li key={artist.id}>
          <a href={artist.url} target="_blank" rel="noopener noreferrer" title={artist.name}>
            <Cover src={artist.image} round size={84} />
            <strong>
              <span className="spt-rank-inline">{i + 1}.</span> {artist.name}
            </strong>
            {artist.genres.length > 0 && <small>{artist.genres.join(" · ")}</small>}
          </a>
        </li>
      ))}
    </ol>
  );
}
```

> ⚠️ **Erro comum:** escrever `{artist.genres.length && <small>...}`. Quando o tamanho é `0`, o React **desenha o número 0** na tela. Por isso comparamos explicitamente: `length > 0`.

### 8.3 Botões de período e as seções

No componente principal, adicione um estado `selected` (a música escolhida para tocar) e, depois do `<header>` do perfil, a barra de períodos:

```jsx
  const [selected, setSelected] = useState(null);
```

```jsx
          <div className="spt-toolbar">
            <h3 className="spt-section-title">Mais ouvidas</h3>
            <div className="spt-ranges" role="group" aria-label="Período">
              {RANGES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={option.value === range ? "active" : ""}
                  aria-pressed={option.value === range}
                  onClick={() => setRange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
```

Clicar chama `setRange`, o componente redesenha com o novo `range`, o `useStats` percebe a mudança (está na lista de dependências) e busca o novo período. Esse é o **fluxo de dados do React**: o estado muda e a tela acompanha.

E as três seções:

```jsx
          <div className={status === "loading" ? "spt-body updating" : "spt-body"}>
            <div className="spt-grid">
              <section className="spt-card">
                <h3>
                  <FiMusic aria-hidden="true" /> Top músicas
                </h3>
                <TrackList tracks={data.topTracks} selectedId={selected?.id} onPlay={setSelected} />
              </section>

              <section className="spt-card">
                <h3>
                  <FiClock aria-hidden="true" /> Tocadas recentemente
                </h3>
                <RecentList items={data.recent} />
              </section>
            </div>

            <section className="spt-card">
              <h3>
                <FiUsers aria-hidden="true" /> Top artistas
              </h3>
              <ArtistGrid artists={data.topArtists} />
            </section>
          </div>

          <p className="spt-source">Dados da Web API do Spotify · lidos no servidor com o seu refresh token</p>
```

A classe `updating` deixa a área levemente apagada enquanto o novo período carrega, mas **mantendo** os dados antigos visíveis (lembra do `useStats`?).

### ✅ Checkpoint 8

Você deve ver **Top músicas** (numeradas, com capa, artista e duração), **Tocadas recentemente** ("há 12 min", "ontem") e **Top artistas** com fotos redondas. Clique em **6 meses** e **1 ano**: as listas mudam. Volte para **4 semanas**: a troca é instantânea (cache do serviço).

---

## Peça 9 — O player embutido

O Spotify oferece um **player oficial** via `<iframe>` (uma "janela" que mostra outra página dentro da sua). Ele toca 30 s para quem não está logado e a música inteira para quem está.

```jsx
// Player oficial do Spotify (iframe): toca 30 s sem login, a música inteira logado
function Player({ track }) {
  if (!track) return null;
  return (
    <iframe
      key={track.id}
      className="spt-embed"
      title={`Spotify: ${track.name}`}
      src={`https://open.spotify.com/embed/track/${track.id}?utm_source=generator&theme=0`}
      height="152"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  );
}
```

> 🤔 **Por que `key={track.id}` num elemento que não está numa lista?** Quando a `key` muda, o React **descarta** o elemento antigo e cria um novo. Assim, ao trocar de música, o iframe é recriado do zero, em vez de reaproveitar o antigo (o que às vezes deixaria o player confuso).

No componente principal, calcule qual música o player deve mostrar:

```jsx
  // Sem música escolhida, o player abre na mais ouvida do período
  const playerTrack = selected ?? data?.topTracks[0] ?? data?.recent[0]?.track ?? null;
```

Uma cadeia de `??`: a escolhida; se não houver, a primeira do top; se não houver, a última tocada; senão, nada.

Depois do perfil, antes da barra de períodos, adicione o bloco do player:

```jsx
          <div className="spt-top-grid">
            <section className="spt-card spt-player">
              <h3>
                <FiPlay aria-hidden="true" /> Player
              </h3>
              <Player track={playerTrack} />
              <p className="spt-hint">Clique na capa de uma música para tocar aqui.</p>
            </section>
          </div>
```

E troque `selectedId={selected?.id}` por `selectedId={playerTrack?.id}` no `TrackList`, para a música em destaque no player também ficar destacada na lista.

### ✅ Checkpoint 9

O player aparece com sua música mais ouvida. Clique na capa de outra música do top: o player troca e a linha fica destacada. Dê play.

---

## Peça 10 — "Tocando agora" com atualização automática

Agora o cartão mais legal: a música que está tocando **neste momento** em qualquer aparelho seu, com a barra de progresso andando.

Crie `src/components/Spotify/NowPlaying.jsx`:

```jsx
import { useEffect, useState } from "react";
import { FiExternalLink, FiPlayCircle } from "react-icons/fi";
import SPOTIFY_CONFIG from "../../config/spotifyConfig";
import { fetchNowPlaying } from "../../services/spotifyService";
import { artistNames, formatAgo, formatDuration } from "./format";

const REFRESH_MS = SPOTIFY_CONFIG.NOW_REFRESH_SECONDS * 1000;
```

### 10.1 Hook `useNowPlaying`: perguntar de tempos em tempos (polling)

```jsx
function useNowPlaying() {
  const [state, setState] = useState({ status: "loading", data: null });

  useEffect(() => {
    let alive = true;
    const refresh = () => {
      if (document.visibilityState === "hidden") return;
      fetchNowPlaying()
        .then((data) => alive && setState({ status: "ok", data }))
        .catch(() => alive && setState((old) => ({ status: old.data ? "ok" : "error", data: old.data })));
    };
```

- Se a aba estiver **escondida** (você mudou de aba), não pergunta nada: economiza chamadas.
- Se der erro, mas já tínhamos dados, mantemos os antigos (melhor do que sumir com o cartão por uma falha momentânea).

Continue, ligando o cronômetro e o "ouvinte" de visibilidade:

```jsx
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return state;
}
```

- `refresh()` busca já; o `setInterval` repete a cada 30 s.
- `visibilitychange` dispara quando você volta para a aba: busca na hora, sem esperar o próximo ciclo.
- A **limpeza** é essencial: desliga o cronômetro e o ouvinte quando o componente sai da tela.

> ⚠️ **Erro comum:** esquecer a limpeza de um `setInterval`. O cronômetro continuaria rodando para sempre, mesmo sem o componente na tela, e no `StrictMode` você teria **dois** cronômetros duplicando as chamadas. Toda vez que um efeito "liga" algo, ele deve devolver uma função que "desliga".

### 10.2 Hook `useNow`: um relógio de 1 em 1 segundo

Buscamos o Spotify a cada 30 s, mas a barra precisa andar **todo segundo**. A solução: um relógio local.

```jsx
// Relógio de 1 em 1 s: a barra anda entre uma busca e outra
function useNow(active) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}
```

- `useState(() => Date.now())`: passar uma **função** faz o React calculá-la só na primeira vez (inicialização preguiçosa).
- O relógio só roda quando `active` é `true` (música tocando). Parado, não gasta nada.

### 10.3 O componente

```jsx
export default function NowPlaying({ onPlay }) {
  const { status, data } = useNowPlaying();
  const now = useNow(Boolean(data?.playing));

  // Carregando, sem chave ou erro: o cartão simplesmente não aparece
  if (status !== "ok" || !data?.track) return null;

  const { track, playing } = data;
  const progress = playing
    ? Math.min(track.durationMs, data.progressMs + (now - data.fetchedAt))
    : 0;
```

> 🤔 **A conta do progresso:** o servidor disse "estava em `progressMs` no instante `fetchedAt`". Desde então passaram `now - fetchedAt` milissegundos. Somando, temos a posição atual, sem perguntar ao Spotify. O `Math.min` impede passar do fim da música.
>
> ⚠️ Repare que os **hooks vêm antes** do `return null`. As **regras dos hooks** exigem que eles sejam chamados sempre, na mesma ordem, em todo redesenho. Nunca coloque um hook depois de um `return` condicional.

O JSX, começando pela capa e o status (com o equalizador animado quando está tocando):

```jsx
  return (
    <section className={`spt-now ${playing ? "is-playing" : "is-idle"}`} aria-live="polite">
      {track.album.image && <img className="spt-now-cover" src={track.album.image} alt="" />}

      <div className="spt-now-info">
        <span className="spt-now-status">
          {playing ? (
            <span className="spt-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <span className="spt-now-dot" aria-hidden="true" />
          )}
          {playing ? "Tocando agora" : `Tocou por último ${formatAgo(data.playedAt, now)}`}
        </span>

        <a className="spt-now-title" href={track.url} target="_blank" rel="noopener noreferrer">
          {track.name}
        </a>
        <span className="spt-now-artist">{artistNames(track)}</span>
        <span className="spt-now-album">{track.album.name}</span>
```

Os três `<i />` viram barrinhas que sobem e descem com uma animação CSS (`.spt-eq i` + `@keyframes` no `Spotify.css`).

A barra de progresso, cuja largura é calculada em porcentagem:

```jsx
        {playing && (
          <div className="spt-progress">
            <span>{formatDuration(progress)}</span>
            <span className="spt-progress-bar" aria-hidden="true">
              <span style={{ width: `${(progress / track.durationMs) * 100}%` }} />
            </span>
            <span>{formatDuration(track.durationMs)}</span>
          </div>
        )}
```

E os botões:

```jsx
        <div className="spt-now-actions">
          {onPlay && (
            <button type="button" className="spt-btn" onClick={() => onPlay(track)}>
              <FiPlayCircle aria-hidden="true" /> Ouvir aqui
            </button>
          )}
          <a className="spt-btn ghost" href={track.url} target="_blank" rel="noopener noreferrer">
            Abrir no Spotify <FiExternalLink aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
```

O botão **Ouvir aqui** só aparece se o pai passar `onPlay`. Assim o componente funciona sozinho (`<NowPlaying />`) ou integrado ao player.

### 10.4 Encaixando no painel

No `SpotifyDashboard.jsx`, importe e coloque o cartão **antes** do player, dentro do `spt-top-grid`:

```jsx
import NowPlaying from "./NowPlaying";
// ...
          <div className="spt-top-grid">
            <NowPlaying onPlay={setSelected} />
            <section className="spt-card spt-player">
```

Repare: entregamos o mesmo `setSelected` que as listas usam. Clicar em "Ouvir aqui" coloca a música no player.

### ✅ Checkpoint 10

Dê play em alguma música no Spotify (celular ou computador). Em até 30 s o cartão mostra **"Tocando agora"** com o equalizador animado e a barra andando a cada segundo. Pause: depois de um ciclo aparece **"Tocou por último há X min"**. Clique em **Ouvir aqui** e a música vai para o player. Mude de aba por um minuto, volte, e veja na aba **Rede** do DevTools que nenhum pedido saiu enquanto você estava fora.

---

## Peça 11 — Abas e os cards prontos

### 11.1 `SpotifyCards.jsx`

Existem serviços da comunidade que geram **imagens** com seus dados do Spotify a partir do seu id de usuário: basta um `<img>`. É um ótimo contraste com a nossa Web API: zero código de servidor, mas também zero controle.

Crie `src/components/Spotify/SpotifyCards.jsx`:

```jsx
import SPOTIFY_CONFIG from "../../config/spotifyConfig";

const { SPOTIFY_USER_ID, LASTFM_USER, EMBED_TRACK_ID } = SPOTIFY_CONFIG.CARDS;
```

A lista de cards como **dados** (e não JSX repetido):

```jsx
const CARDS = [
  {
    key: "datacard",
    title: "Data Card for Spotify",
    note: "resumo do seu perfil",
    src: `https://data-card-for-spotify.herokuapp.com/api/card?user_id=${SPOTIFY_USER_ID}`,
    wide: true,
  },
  {
    key: "profile",
    title: "Spotify GitHub Profile",
    note: "tocando agora (ou a última)",
    src: `https://spotify-github-profile.kittinanx.com/api/view?uid=${SPOTIFY_USER_ID}&cover_image=true&theme=default&show_offline=false&background_color=121212&interchange=false`,
  },
  {
    key: "recent",
    title: "Spotify Recently Played",
    note: "as 10 últimas",
    src: `https://spotify-recently-played.jeffreyca.workers.dev/svg?user=${SPOTIFY_USER_ID}&count=10&width=540&radius=40&unique=1&duration=1&album=1&footer=wave`,
  },
  LASTFM_USER && {
    key: "lastfm",
    title: "Last.fm Recently Played",
    note: "histórico do Last.fm",
    src: `https://lastfm-recently-played.jeffreyca.workers.dev/svg?user=${LASTFM_USER}&count=10&radius=40&stats=compact&footer=wave&loved=off`,
    href: `https://www.last.fm/pt/user/${LASTFM_USER}`,
  },
].filter(Boolean);
```

> 🤔 **O truque `LASTFM_USER && {...}` + `.filter(Boolean)`:** se `LASTFM_USER` for `""`, o item vira `""` (falso) e o `filter(Boolean)` o remove. Assim o card do Last.fm só existe se você configurar um usuário.
>
> 💡 Alguns desses serviços pedem um cadastro rápido (autorizar o app deles na sua conta) antes de a imagem funcionar. Veja os links na seção "Cards prontos" do README.

O componente percorre a lista; se o card tiver `href`, a imagem vira um link:

```jsx
export default function SpotifyCards() {
  return (
    <div className="spt-cards">
      <p className="spt-cards-intro">
        Estes cards são <strong>imagens</strong> geradas por serviços da comunidade: basta um{" "}
        <code>&lt;img&gt;</code> com o seu id do Spotify. Não usam a Web API deste projeto.
      </p>

      <div className="spt-cards-grid">
        {CARDS.map((card) => {
          const img = <img src={card.src} alt={card.title} loading="lazy" />;
          return (
            <figure key={card.key} className={`spt-card-img ${card.wide ? "wide" : ""}`}>
              <figcaption>
                <strong>{card.title}</strong> · {card.note}
              </figcaption>
              {card.href ? (
                <a href={card.href} target="_blank" rel="noopener noreferrer">
                  {img}
                </a>
              ) : (
                img
              )}
            </figure>
          );
        })}
      </div>
```

Repare que JSX pode ser guardado numa variável (`const img = <img ... />`) e reaproveitado.

Feche com o player grande de uma música fixa:

```jsx
      <figure className="spt-card-img wide">
        <figcaption>
          <strong>Player oficial do Spotify</strong> · iframe de open.spotify.com/embed
        </figcaption>
        <iframe
          className="spt-embed"
          title="Spotify"
          src={`https://open.spotify.com/embed/track/${EMBED_TRACK_ID}?utm_source=generator&theme=0`}
          height="352"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </figure>
    </div>
  );
}
```

### 11.2 As abas no `SpotifyDashboard`

Importe o `SpotifyCards`, adicione a prop `initialTab` e um estado `tab`:

```jsx
import SpotifyCards from "./SpotifyCards";
// ...
export default function SpotifyDashboard({ initialRange = DEFAULT_RANGE, initialTab = DEFAULT_TAB }) {
  const [tab, setTab] = useState(initialTab);
  const [range, setRange] = useState(initialRange);
  const [selected, setSelected] = useState(null);
  const { status, data, error } = useStats(range);
```

Logo no início do `<div className="spt">`, os botões das abas:

```jsx
      <div className="spt-tabs" role="tablist" aria-label="Aba">
        <button type="button" role="tab" aria-selected={tab === "api"} className={tab === "api" ? "active" : ""} onClick={() => setTab("api")}>
          Web API
        </button>
        <button type="button" role="tab" aria-selected={tab === "cards"} className={tab === "cards" ? "active" : ""} onClick={() => setTab("cards")}>
          Cards prontos
        </button>
      </div>

      {tab === "cards" && <SpotifyCards />}
```

E **envolva todo o conteúdo que já existia** (erro, esqueleto e `data && ...`) num bloco que só aparece na aba "api":

```jsx
      {tab === "api" && (
        <>
          {status === "error" && <ErrorBox error={error} />}
          {status === "loading" && !data && <Skeleton />}
          {data && (
            <>
              {/* perfil, top-grid, toolbar, body e source: tudo o que você já fez */}
            </>
          )}
        </>
      )}
```

`role="tablist"`, `role="tab"` e `aria-selected` contam aos leitores de tela que aqueles botões são abas, e qual está ativa.

> 🤔 **Repare:** o `useStats` continua sendo chamado mesmo na aba "cards". Isso é bom: os dados já estão prontos quando você volta. E é obrigatório: hooks não podem ficar dentro de condições.

### ✅ Checkpoint 11

As abas **Web API** e **Cards prontos** aparecem no topo. Na aba de cards, você vê as imagens geradas a partir do seu id (algumas podem pedir o cadastro no serviço) e o player grande. Volte para **Web API**: tudo continua lá, sem recarregar.

---

## Peça 12 — Deploy na Vercel

### 12.1 A função serverless `api/spotify.js`

> 📘 **Conceito: função serverless.** Em vez de manter um servidor ligado 24 h, você escreve **uma função** e a plataforma a executa **só quando chega um pedido**. Na Vercel, cada arquivo em `api/` vira uma rota: `api/spotify.js` responde em `/api/spotify`.

Crie `api/spotify.js`, minúsculo, porque a lógica toda já está no `_spotify.js`:

```js
// Vercel Function: GET /api/spotify?resource=now|stats&range=short_term
// O login (/api/spotify/login e /api/spotify/callback) NÃO existe na Vercel:
// ele só serve para gerar o refresh token uma vez, no npm run dev.
import { handleSpotify } from "./_spotify.js";

export default function handler(req, res) {
  return handleSpotify(req, res, process.env);
}
```

> 🤔 **Por que assim?** Agora fica claro por que `env` era um **parâmetro**: no `npm run dev` o Vite passa as variáveis do `.env.local`; na Vercel, passamos `process.env`, preenchido pelo painel. **O mesmo código** roda nos dois lugares: você testa localmente exatamente o que vai para produção.

### 12.2 Publicando

1. Suba o projeto para o GitHub (confira com `git status` que o `.env.local` **não** está na lista).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. O preset **Vite** é detectado.
3. Antes de **Deploy**, abra **Environment Variables** e cadastre:

   | Key | Value |
   | --- | --- |
   | `SPOTIFY_CLIENT_ID` | seu Client ID |
   | `SPOTIFY_CLIENT_SECRET` | seu Client secret |
   | `SPOTIFY_REFRESH_TOKEN` | o refresh token da Peça 4 |

4. Clique em **Deploy**.

> 💡 O refresh token foi gerado **no seu computador** e só é copiado para a Vercel. **Não** precisa cadastrar o endereço da Vercel como Redirect URI.
>
> ⚠️ **Erro comum:** adicionar as variáveis **depois** do primeiro deploy e não ver efeito. Vá em **Deployments → ⋯ → Redeploy** para a função passar a enxergá-las.

### ✅ Checkpoint 12

Abra `https://seu-projeto.vercel.app`: o painel carrega com seus dados. Confira que `https://seu-projeto.vercel.app/api/spotify/login` **não** existe em produção (é exatamente o que queremos).

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre em `http://127.0.0.1:5173` com a faixa azul, logo da PUC e logo do Spotify.
- [ ] `/api/spotify/login` leva ao Spotify e devolve a página com o refresh token.
- [ ] `/api/spotify?resource=stats` e `?resource=now` devolvem JSON resumido.
- [ ] `?range=xyz` devolve `invalid_range`; sem as variáveis, `missing_config`.
- [ ] O perfil (foto e nome) aparece; o esqueleto aparece só no primeiro carregamento.
- [ ] Top músicas, tocadas recentemente e top artistas aparecem; os três períodos funcionam.
- [ ] Voltar a um período já visto é instantâneo (sem novo pedido na aba Rede).
- [ ] Clicar numa capa troca a música do player e destaca a linha.
- [ ] "Tocando agora" mostra a música atual com a barra andando; parado, mostra "Tocou por último".
- [ ] Com a aba escondida, nenhum pedido de "now" sai.
- [ ] A aba "Cards prontos" mostra as imagens e o player grande.
- [ ] Nenhuma variável tem `VITE_`, e o `.env.local` **não** está no GitHub.
- [ ] O deploy na Vercel funciona e `/api/spotify/login` não existe lá.

---

## 🚀 Desafios para ir além

1. **Mais períodos visíveis:** mostre os três períodos lado a lado (dica: chame `fetchSpotifyStats` para cada um; o cache do serviço evita chamadas repetidas).
2. **Gráfico de gêneros:** some os `genres` dos top artistas e mostre os 5 mais frequentes numa barra horizontal feita só com CSS.
3. **Só o "Tocando agora" no seu portfólio:** copie `NowPlaying.jsx`, o serviço, o `format.js`, o `api/` e o plugin do Vite para outro projeto e use `<NowPlaying />` sozinho no rodapé.
4. **Botão "Atualizar":** adicione um botão que apaga o cache do serviço (`statsCache.delete(range)`) e busca de novo. Pense: o cache de 5 min do servidor ainda vai valer?
5. **Tema "Spotify":** crie um modo escuro com o verde `#1db954`, usando `@media (prefers-color-scheme: dark)` e variáveis CSS.
6. **Pausar o polling na aba "cards":** passe para o `NowPlaying` uma prop que desliga o `setInterval` quando ele não estiver visível.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve JSX; uma peça de LEGO da interface. |
| **Props** | Parâmetros passados do componente pai para o filho. |
| **Estado (`useState`)** | Memória do componente; ao mudar, a tela é redesenhada. |
| **`useEffect`** | Roda efeitos colaterais depois de desenhar; a função devolvida faz a limpeza. |
| **Hook personalizado** | Função `useAlgo` que agrupa hooks para reaproveitar lógica. |
| **Polling** | Perguntar ao servidor de tempos em tempos se algo mudou. |
| **Variável de ambiente** | Configuração fora do código; `VITE_*` vai para o navegador, o resto não. |
| **OAuth 2.0** | Protocolo em que você autoriza um app a acessar sua conta sem entregar a senha. |
| **Access token** | "Cartão-chave" de curta duração (1 h) usado em cada chamada à API. |
| **Refresh token** | Credencial de longa duração que gera access tokens novos. |
| **`Promise.all`** | Espera várias promessas em paralelo. |
| **Middleware** | Função no meio do caminho de um pedido HTTP, que responde ou passa adiante. |
| **Função serverless** | Função executada sob demanda pela plataforma, sem servidor ligado o tempo todo. |
| **CORS** | Regra do navegador que controla chamadas entre domínios diferentes. |
| **CDN** | Rede de servidores que guarda cópias das respostas perto dos visitantes. |

**Documentação oficial:**

- React: [react.dev/learn](https://react.dev/learn) · hooks personalizados: [react.dev/learn/reusing-logic-with-custom-hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode) · API de plugins: [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- Spotify Web API: [developer.spotify.com/documentation/web-api](https://developer.spotify.com/documentation/web-api) · Authorization Code Flow: [developer.spotify.com/documentation/web-api/tutorials/code-flow](https://developer.spotify.com/documentation/web-api/tutorials/code-flow) · Redirect URIs: [developer.spotify.com/documentation/web-api/concepts/redirect_uri](https://developer.spotify.com/documentation/web-api/concepts/redirect_uri) · mudanças de fevereiro de 2026: [developer.spotify.com/documentation/web-api/references/changes/february-2026](https://developer.spotify.com/documentation/web-api/references/changes/february-2026) · Embeds: [developer.spotify.com/documentation/embeds](https://developer.spotify.com/documentation/embeds)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions) · cache na CDN: [vercel.com/docs/edge-network/caching](https://vercel.com/docs/edge-network/caching)
- MDN: [Fetch API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API) · [Promise.all](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Promise/all) · [Page Visibility API](https://developer.mozilla.org/pt-BR/docs/Web/API/Page_Visibility_API)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)

Parabéns! 🎉 Você encaixou todas as peças e construiu um painel musical completo, com OAuth, servidor, cache e atualização ao vivo, pronto para ir para o seu portfólio.
