# 🧱 Tutorial: construindo o WakaTimeAPI passo a passo

> Você vai construir, do zero, um painel em React que mostra **quanto tempo você passou programando**: em quais linguagens, editores, sistemas, projetos e bibliotecas, com botões de período e um cartão **🟢 Codando agora**, que diz em qual projeto você está mexendo no editor **neste exato momento**. Os dados vêm da API do **WakaTime**, chamada por um pequeno **servidor** (funções serverless) que guarda o seu token em segredo.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você vai encaixar uma peça por vez, testar se ela encaixou (✅ Checkpoint) e só então pegar a próxima. No final, o seu projeto vai ser igual ao desta pasta.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e organizar pastas (`components`, `config`, `services`, `api`, `scripts`).
- Entender **variáveis de ambiente** (`.env.local`) e por que um segredo **nunca** pode ir para o navegador.
- Entender o que é **OAuth**, **token**, **escopo** e gerar o seu token com um script Node.
- Escrever **funções serverless** (pasta `api/`) que funcionam igual no `npm run dev` e na **Vercel**.
- Entender **CORS** e por que precisamos de um servidor intermediário.
- Usar `fetch` com **async/await**, tratar erros e guardar respostas em **cache**.
- Usar **useState**, **useEffect** (com limpeza), **hooks personalizados**, `setInterval` e o evento `visibilitychange`.
- Montar uma interface com **props**, listas (`.map()`), renderização condicional e estados de **carregando / erro / pronto**.
- Publicar na **Vercel** com variáveis de ambiente.

## 🧰 Pré-requisitos

- **Node.js 20+** ([nodejs.org](https://nodejs.org/)). Confira com `node -v`.
- Editor de código (recomendado **VS Code**).
- HTML, CSS e JavaScript básicos.
- **Conta gratuita no WakaTime**: [wakatime.com/signup](https://wakatime.com/signup) (dá para entrar com o GitHub).
- **Plugin do WakaTime no seu editor**: no VS Code, aba **Extensions** → procure **WakaTime** → **Install**. Na primeira vez ele pede a **API key**, que fica em [wakatime.com/settings/api-key](https://wakatime.com/settings/api-key). Programe uns minutos para o WakaTime ter dados.
- Para o deploy: conta na [Vercel](https://vercel.com/) e no GitHub.

> 💡 A **API key** é só do **plugin** (para **enviar** sua atividade). Desde 1º de novembro de 2026, ela **não serve mais para ler** dados pela API. Para o nosso painel **ler**, você vai gerar um **token OAuth** na Peça 4. Não coloque a API key no projeto.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Projeto Vite do zero + limpeza + dependências
Peça 2  → Estilos globais e a moldura da página (PageLayout)
Peça 3  → Variáveis de ambiente: .env.example e .env.local
Peça 4  → O token OAuth: app no WakaTime + scripts/wakatime-oauth.mjs
Peça 5  → Servidor I: falar com o WakaTime com o token (api/_oauth.js)
Peça 6  → Servidor II: a rota das estatísticas (api/_wakatime.js)
Peça 7  → Ligando a rota no npm run dev (plugin no vite.config.js)
Peça 8  → A mesma rota na Vercel (api/wakatime.js)
Peça 9  → Configurações e o serviço do navegador (wakatimeConfig.js + wakatimeService.js)
Peça 10 → Ferramentas de formatação e cores (format.js + languageColors.js)
Peça 11 → O componente principal: buscar dados, carregando e erro (WakaTimeStats.jsx)
Peça 12 → Indicadores, linguagens, listas, projetos e bibliotecas
Peça 13 → Servidor III: "Codando agora" (api/_codando.js + api/codando.js)
Peça 14 → O cartão "Codando agora" no navegador (CodingNow.jsx)
Peça 15 → Deploy na Vercel
```

O caminho dos dados, que vamos construir de trás para frente:

```text
Navegador ──GET /api/wakatime?range=last_7_days──▶ vite.config.js (npm run dev)
                                                   ou api/wakatime.js (Vercel)
                                                          │ + Bearer WAKATIME_ACCESS_TOKEN
                                                          ▼
                                     https://wakatime.com/api/v1/users/current/stats/last_7_days

Navegador ──GET /api/codando (a cada 1 min)──────▶ vite.config.js / api/codando.js
                                                          │ + Bearer WAKATIME_ACCESS_TOKEN
                                                          ▼
                                     https://wakatime.com/api/v1/users/current/heartbeats?date=hoje
```

Árvore final:

```text
WakaTimeAPI/
├── api/
│   ├── _oauth.js          ← token no cabeçalho + renovação automática
│   ├── _wakatime.js       ← lógica das estatísticas
│   ├── wakatime.js        ← Vercel Function GET /api/wakatime
│   ├── _codando.js        ← lógica do "codando agora"
│   └── codando.js         ← Vercel Function GET /api/codando
├── public/ (favicon.png, pucminas-logo.png)
├── scripts/
│   └── wakatime-oauth.mjs ← gera os tokens (npm run wakatime:oauth)
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/ (PageLayout.jsx, PageLayout.css)
│   │   └── WakaTimeStats/
│   │       ├── WakaTimeStats.jsx
│   │       ├── WakaTimeStats.css
│   │       ├── CodingNow.jsx
│   │       ├── format.js
│   │       └── languageColors.js
│   ├── config/wakatimeConfig.js
│   ├── services/wakatimeService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── vite.config.js
└── package.json
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto

```bash
npm create vite@latest WakaTimeAPI -- --template react
cd WakaTimeAPI
npm install
npm install react-icons
```

- **Vite** cria e roda o projeto, recarregando a página a cada vez que você salva.
- `--template react` = React com JavaScript.
- `react-icons` dá ícones prontos como componentes (inclusive o logo do WakaTime, `SiWakatime`, e os ícones `Fi...` do Feather).

No `package.json`, troque o `"name"` para `"wakatime-api"`. As dependências devem ficar assim:

```json
"dependencies": {
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-icons": "^5.7.0"
}
```

| Pacote | Para que serve |
| --- | --- |
| `react`, `react-dom` | O React 19. |
| `react-icons` | Ícones. |
| `vite`, `@vitejs/plugin-react` (dev) | Servidor de desenvolvimento e build; o plugin entende JSX. |
| `oxlint` (dev) | Verificador de código (`npm run lint`), já vem no template. |

🤔 **Repare:** não instalamos nenhuma biblioteca para chamar APIs (como axios) nem para o servidor. Vamos usar o `fetch` nativo do navegador e do Node.

### 1.2 Limpando o template

1. Apague `src/App.css`, a pasta `src/assets/` e `public/vite.svg`.
2. Crie `src/assets/images/` e coloque `pucminas-logo.png` (copie do projeto final). Coloque também `favicon.png` em `public/`.
3. Esvazie `src/index.css`.
4. Deixe o `src/App.jsx` assim:

```jsx
function App() {
  return <h1>Olá, WakaTime!</h1>;
}

export default App;
```

O `src/main.jsx` gerado já serve: ele pega a `<div id="root">` do HTML com `createRoot(...)` e desenha o `<App />` dentro de `<StrictMode>` (um modo que, só em desenvolvimento, roda algumas coisas duas vezes para revelar bugs).

### 1.3 O `index.html`

Troque `lang="pt-BR"`, o favicon (`/favicon.png`), o título (`WakaTime API - React`) e carregue a fonte **Montserrat** do Google Fonts (pesos 400, 500, 600 e 700), igual ao arquivo final.

### ✅ Checkpoint 1

```bash
npm run dev
```

Em `http://localhost:5173` aparece **"Olá, WakaTime!"**.

---

## Peça 2 — Estilos globais e a moldura da página

### 2.1 Componentes e props, em 30 segundos

Um **componente** é uma função que devolve um pedaço de tela em **JSX** (HTML dentro do JavaScript). Ele recebe dados por **props**, como uma tag recebe atributos. A prop especial **`children`** é tudo o que você coloca entre a abertura e o fechamento da tag.

### 2.2 `index.css`

Escreva um reset (`* { margin: 0; padding: 0; box-sizing: border-box; }`), as **variáveis CSS** da paleta da PUC (`--brand: #005380`, `--brand-deep`, `--brand-mid`, `--brand-soft`, `--background`, `--foreground`, `--muted`, `--border`, `--surface`, as cores de erro/sucesso/aviso e `--radius`), o `body` centralizado com a Montserrat e um fundo com dois `radial-gradient`, e `input, button, select, textarea { font-family: inherit; }`. Consulte o `src/index.css` final para os valores exatos.

🤔 **Por que variáveis CSS?** Você define a cor uma vez (`--brand`) e usa em todo lugar com `var(--brand)`. Trocou ali, trocou no site todo.

### 2.3 `PageLayout`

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

Pontos importantes:

- `icon: Icon` **renomeia** a prop para começar com maiúscula: o JSX só trata `<Icon />` como componente se o nome começar com letra maiúscula.
- `{Icon && <Icon />}` é **renderização condicional**: só desenha se existir.
- `className` substitui `class` (palavra reservada do JS).

O `PageLayout.css` é só visual (card branco com sombra, faixa azul com gradiente e círculos decorativos, título, rodapé e regras responsivas). Copie a ideia do arquivo final.

### 2.4 Usando no `App.jsx`

```jsx
import { SiWakatime } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiWakatime}
      brand="WakaTime API"
      title="Meu tempo programando"
      description="Estatísticas lidas da API do WakaTime: quanto tempo passei programando, em quais linguagens, editores e projetos."
    >
      <p>O painel vem aqui.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 2

Aparece o card com a faixa azul, a logo da PUC, o logo do WakaTime, o título "Meu tempo programando" e o texto "O painel vem aqui.".

---

## Peça 3 — Variáveis de ambiente

### 3.1 O que é uma variável de ambiente?

É um valor de **configuração** que fica **fora do código**: senhas, tokens, endereços. O código lê o valor pelo nome (`env.WAKATIME_ACCESS_TOKEN`), e cada máquina (a sua, a do colega, a Vercel) fornece o seu próprio valor.

🤔 **Analogia:** o código é a receita do bolo; a variável de ambiente é a chave da despensa. Você publica a receita no GitHub, mas guarda a chave no bolso.

### 3.2 `.env.example` e `.env.local`

Crie na raiz o arquivo **`.env.example`**. Ele **vai** para o GitHub e serve de modelo (sem valores!):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# NÃO use o prefixo VITE_: tudo aqui é secreto e é lido só no servidor.

# Token OAuth (gerado pelo npm run wakatime:oauth)
WAKATIME_ACCESS_TOKEN=

# Opcionais: renovação automática do token
WAKATIME_APP_ID=
WAKATIME_APP_SECRET=
WAKATIME_REFRESH_TOKEN=

# Opcional (só é usado quando NÃO há token): usuário com perfil público
# WAKATIME_USERNAME=

# Opcional: projetos que podem aparecer pelo nome no "Codando agora"
# WAKATIME_PUBLIC_PROJECTS=meu-portfolio,WakaTimeAPI
```

Agora crie a sua cópia local:

```bash
cp .env.example .env.local
```

O **`.env.local`** é o arquivo **de verdade**, com os seus segredos. Abra o `.gitignore` que o Vite criou e confirme que existe a linha `*.local`: assim o `.env.local` **nunca** vai para o GitHub.

### 3.3 Por que SEM o prefixo `VITE_`?

O Vite tem uma regra: toda variável que começa com `VITE_` é **copiada para dentro do JavaScript** que vai para o navegador. Qualquer visitante pode abrir o DevTools e ler. Por isso:

- `VITE_ALGUMA_COISA` → pública (serve para coisas não secretas).
- `WAKATIME_ACCESS_TOKEN` (sem prefixo) → fica **só no servidor**.

⚠️ **Erro comum:** chamar a variável de `VITE_WAKATIME_TOKEN` "para funcionar mais fácil". Funciona, mas você acabou de publicar o seu token para o mundo.

### ✅ Checkpoint 3

`git status` (se você usa Git) **não** lista o `.env.local`. O `.env.example` aparece normalmente.

---

## Peça 4 — O token OAuth

### 4.1 OAuth, token e escopo

- 🔑 **API key** é como a chave da sua casa: abre tudo, e se vazar você precisa trocar a fechadura.
- 🪪 **Token OAuth** é um crachá de visitante que você emite: só abre as portas que você autorizou (os **escopos**) e pode ser revogado a qualquer momento.

Vamos pedir só escopos de **leitura**:

| Escopo | Endpoint do WakaTime | Onde aparece |
| --- | --- | --- |
| `read_stats` | `GET /users/current/stats/:range` | Indicadores, linguagens, editores, projetos, bibliotecas |
| `read_summaries` | `GET /users/current/status_bar/today` | Indicador **Hoje** |
| `read_heartbeats` | `GET /users/current/heartbeats` e `/user_agents` | Cartão **Codando agora** |

O fluxo que vamos usar se chama *authorization code*:

```text
1. Script abre no navegador: wakatime.com/oauth/authorize?client_id=...&scope=...
2. Você faz login e clica "Authorize"
3. WakaTime redireciona para http://localhost:8787/callback?code=XYZ
4. Script (escutando nessa porta) troca o code + App Secret por tokens
5. Script imprime WAKATIME_ACCESS_TOKEN e WAKATIME_REFRESH_TOKEN no terminal
```

### 4.2 Criando o app no WakaTime

Em [wakatime.com/apps](https://wakatime.com/apps), crie um app:

| Campo | O que colocar |
| --- | --- |
| **Name** | `wakatime-api` (qualquer nome) |
| **Redirect URI** | exatamente `http://localhost:8787/callback` |
| **Install URL** / **Publisher Website** | o endereço do seu projeto (se ainda não tiver, `https://seu-projeto.vercel.app`) |

Ao salvar, a página mostra o **App ID** e o **App Secret**. Cole no `.env.local`:

```properties
WAKATIME_APP_ID=SEU_APP_ID_AQUI
WAKATIME_APP_SECRET=SEU_APP_SECRET_AQUI
```

### 4.3 O script `scripts/wakatime-oauth.mjs`

Este script roda **no Node**, não no navegador (por isso a extensão `.mjs`: módulo JavaScript para o Node). Crie a pasta `scripts/` e o arquivo. Primeiro os imports, todos nativos do Node:

```js
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { exec } from "node:child_process";
```

Ler o `.env.local` sem nenhuma biblioteca, linha a linha, com uma expressão regular `NOME=valor`:

```js
const env = {};
try {
  for (const linha of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {
  console.error("Não achei o .env.local. Rode na raiz do projeto (cp .env.example .env.local).");
  process.exit(1);
}

const CLIENT_ID = env.WAKATIME_APP_ID;
const CLIENT_SECRET = env.WAKATIME_APP_SECRET;
if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("Preencha WAKATIME_APP_ID e WAKATIME_APP_SECRET no .env.local.");
  process.exit(1);
}
```

Montar o endereço de autorização:

```js
const PORTA = 8787;
const REDIRECT_URI = `http://localhost:${PORTA}/callback`;
const SCOPE = "read_stats,read_summaries,read_heartbeats";
const state = randomBytes(16).toString("hex");

const url = new URL("https://wakatime.com/oauth/authorize");
url.search = new URLSearchParams({
  client_id: CLIENT_ID,
  response_type: "code",
  redirect_uri: REDIRECT_URI,
  scope: SCOPE,
  state,
}).toString();
```

🤔 **Para que serve o `state`?** É um número aleatório que vai na ida e precisa voltar igual. Se outro site tentar mandar um `code` falso para o seu `localhost`, o `state` não vai bater. É uma proteção padrão do OAuth.

Agora um **mini servidor HTTP** que espera o WakaTime chamar o `/callback`:

```js
const server = createServer(async (req, res) => {
  const recebida = new URL(req.url, REDIRECT_URI);
  if (recebida.pathname !== "/callback") {
    res.writeHead(404).end();
    return;
  }

  const fim = (status, msg) => {
    res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" }).end(msg);
    server.close();
    server.closeAllConnections?.();
  };

  if (recebida.searchParams.get("state") !== state) {
    return fim(400, "State inválido. Rode o script de novo.");
  }
  const code = recebida.searchParams.get("code");
  if (!code) {
    return fim(400, `Autorização negada: ${recebida.searchParams.get("error") ?? "sem code"}`);
  }
```

Com o `code` em mãos, trocamos por tokens com um `POST`. Repare no corpo em formato de formulário (`URLSearchParams`):

```js
  try {
    const resp = await fetch("https://wakatime.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
        code,
      }),
    });
    const texto = await resp.text();
    if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${texto}`);

    // O WakaTime pode responder em JSON ou em form-urlencoded
    let dados;
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = Object.fromEntries(new URLSearchParams(texto));
    }

    console.log("\nCole no .env.local (e nas variáveis da Vercel):\n");
    console.log(`WAKATIME_ACCESS_TOKEN=${dados.access_token}`);
    console.log(`WAKATIME_REFRESH_TOKEN=${dados.refresh_token}`);
    console.log(`\nEscopo: ${dados.scope ?? "?"}  |  expira em: ${dados.expires_at ?? dados.expires_in ?? "?"}\n`);
    fim(200, "Pronto! Os tokens estão no terminal. Pode fechar esta aba.");
  } catch (erro) {
    console.error("Erro ao trocar o code pelo token:", erro.message);
    process.exitCode = 1;
    fim(500, "Deu erro. Veja o terminal.");
  }
});
```

Por fim, tratar a porta ocupada, ligar o servidor e abrir o navegador conforme o sistema operacional:

```js
server.on("error", (erro) => {
  console.error(
    erro.code === "EADDRINUSE"
      ? `A porta ${PORTA} está em uso. Feche o que estiver usando e rode de novo.`
      : erro.message
  );
  process.exit(1);
});

server.listen(PORTA, () => {
  console.log(`Abrindo a autorização no navegador...\nSe não abrir, acesse:\n${url}\n`);
  const abrir =
    process.platform === "win32" ? `start "" "${url}"` :
    process.platform === "darwin" ? `open "${url}"` :
    `xdg-open "${url}"`;
  exec(abrir);
});
```

Registre o atalho nos `scripts` do `package.json`:

```json
"wakatime:oauth": "node scripts/wakatime-oauth.mjs"
```

### ✅ Checkpoint 4

```bash
npm run wakatime:oauth
```

O navegador abre a tela do WakaTime. Clique **Authorize**. A aba mostra "Pronto!" e o terminal imprime duas linhas `WAKATIME_ACCESS_TOKEN=...` e `WAKATIME_REFRESH_TOKEN=...`. **Cole as duas no seu `.env.local`** (nunca em outro lugar do código).

⚠️ **Erro comum (laboratório da PUC):** `Erro ao trocar o code pelo token: fetch failed` ou `self-signed certificate`. A rede tem um proxy com certificado próprio. Rode com os certificados do sistema (Node 22.15+):

```bash
NODE_OPTIONS=--use-system-ca npm run wakatime:oauth          # Bash
$env:NODE_OPTIONS="--use-system-ca"; npm run wakatime:oauth  # PowerShell
```

Se o seu Node for mais antigo, o README explica uma alternativa (que desliga a verificação do certificado: use **apenas** na rede do laboratório, nunca em produção).

⚠️ **Erro comum:** `redirect_uri` inválido. A URI do app precisa ser **exatamente** `http://localhost:8787/callback` (http, sem barra no fim).

---

## Peça 5 — Servidor I: falar com o WakaTime com o token

### 5.1 Por que um servidor?

Duas razões:

1. **Segredo:** o token não pode ir para o navegador (Peça 3).
2. **CORS:** por segurança, o navegador só deixa uma página chamar outro domínio se esse domínio **autorizar** (com cabeçalhos CORS). O WakaTime não autoriza chamadas vindas de páginas. Mas **servidores** não têm essa restrição.

Então o navegador chama o **nosso** endereço (`/api/wakatime`, mesmo domínio, sem CORS), e o nosso servidor chama o WakaTime com o token.

🤔 **Analogia:** você (navegador) não pode entrar no cofre do banco (WakaTime). Mas pode pedir ao gerente (nosso servidor), que tem o crachá, para buscar o extrato para você.

### 5.2 O que é uma função serverless?

Na Vercel, cada arquivo da pasta `api/` vira uma **função** que acorda quando alguém chama a URL, responde e "dorme" de novo. Você não administra servidor nenhum: daí o nome *serverless*. A função recebe `req` (o pedido) e `res` (a resposta).

**Regra da Vercel:** arquivos que começam com `_` (como `_oauth.js`) **não** viram rota. Usaremos isso para separar a lógica (`_wakatime.js`) do ponto de entrada (`wakatime.js`).

### 5.3 `api/_oauth.js`

Crie a pasta `api/` e o arquivo `_oauth.js`:

```js
export const WAKATIME_API = "https://wakatime.com/api/v1";
const OAUTH_TOKEN_URL = "https://wakatime.com/oauth/token";
const REFRESH_TIMEOUT_MS = 8_000;

const clean = (value) => String(value ?? "").trim();

// Token renovado nesta instância da função (null = usar o do env)
let renewedToken = null;
let renewing = null;

export const hasAccessToken = (env) => Boolean(clean(env.WAKATIME_ACCESS_TOKEN));

const currentToken = (env) => renewedToken ?? clean(env.WAKATIME_ACCESS_TOKEN);

const canRenew = (env) =>
  Boolean(
    clean(env.WAKATIME_APP_ID) &&
      clean(env.WAKATIME_APP_SECRET) &&
      clean(env.WAKATIME_REFRESH_TOKEN)
  );
```

Repare que nenhuma função lê `process.env` diretamente: todas recebem `env` como parâmetro. 🤔 **Por quê?** Porque no `npm run dev` as variáveis vêm do Vite, e na Vercel vêm de `process.env`. Recebendo por parâmetro, o mesmo código serve aos dois.

A função principal: um `GET` na API com o cabeçalho `Authorization: Bearer <token>`:

```js
export async function fetchWakaTime(path, env, { auth = true, timeout = 10_000 } = {}) {
  const request = () => {
    const headers = { Accept: "application/json" };
    if (auth) headers.Authorization = `Bearer ${currentToken(env)}`;
    return fetch(`${WAKATIME_API}${path}`, { headers, signal: AbortSignal.timeout(timeout) });
  };

  const response = await request();

  // Token expirado ou revogado: renova uma vez e tenta de novo
  if (auth && response.status === 401 && canRenew(env)) {
    try {
      await renewToken(env);
    } catch (error) {
      console.error("WakaTime:", error?.message ?? error);
      return response;
    }
    return request();
  }

  return response;
}
```

- `AbortSignal.timeout(timeout)` cancela o pedido se o WakaTime demorar demais.
- **401** significa "não autorizado". Se tivermos o refresh token, pedimos um token novo e tentamos **uma** vez de novo.

A renovação. O truque `renewing` garante que, se dez pedidos tomarem 401 ao mesmo tempo, só **um** pedido de renovação seja feito:

```js
function parseTokenResponse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return Object.fromEntries(new URLSearchParams(text));
  }
}

function renewToken(env) {
  if (!renewing) {
    renewing = (async () => {
      const response = await fetch(OAUTH_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
        body: new URLSearchParams({
          client_id: clean(env.WAKATIME_APP_ID),
          client_secret: clean(env.WAKATIME_APP_SECRET),
          grant_type: "refresh_token",
          refresh_token: clean(env.WAKATIME_REFRESH_TOKEN),
        }),
        signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
      });
      const text = await response.text();
      if (!response.ok) throw new Error(`WakaTime OAuth HTTP ${response.status} ao renovar o token`);

      const data = parseTokenResponse(text);
      if (!data.access_token) throw new Error("WakaTime OAuth: resposta sem access_token");

      renewedToken = data.access_token;
      console.warn("WakaTime: token OAuth renovado. Rode npm run wakatime:oauth para atualizar o .env.local e a Vercel.");
    })().finally(() => {
      renewing = null;
    });
  }
  return renewing;
}
```

> 💡 O access token do WakaTime vale muitos anos, então a renovação raramente acontece. Ela é uma rede de segurança.

### ✅ Checkpoint 5

Nada visível ainda. O arquivo só será usado na próxima peça.

---

## Peça 6 — Servidor II: a rota das estatísticas (`api/_wakatime.js`)

Esta é a lógica de `GET /api/wakatime?range=last_7_days`. Ela é **pura**: recebe `req`, `res` e `env`, e não sabe se está rodando no Vite ou na Vercel.

Comece pelos imports e constantes:

```js
import WAKATIME_CONFIG from "../src/config/wakatimeConfig.js";
import { fetchWakaTime, hasAccessToken } from "./_oauth.js";

const { MAX_LIBRARIES = 10, HIDDEN_DEPENDENCIES = [] } = WAKATIME_CONFIG;

export const WAKATIME_PATH = "/api/wakatime";

// Períodos aceitos pela API do WakaTime (o navegador só pode pedir um destes)
export const RANGES = ["last_7_days", "last_30_days", "last_6_months", "last_year", "all_time"];

// Menos de 1 minuto não aparece na tela
const MIN_SECONDS = 60;
```

> ⚠️ Este arquivo importa `src/config/wakatimeConfig.js`, que só vamos escrever na Peça 9. Por enquanto, crie esse arquivo com o mínimo: `export default { MAX_LIBRARIES: 10, HIDDEN_DEPENDENCIES: [] };`. Na Peça 9 você o completa.

Repare no `.js` no fim do import: no Node (servidor), a extensão é **obrigatória**.

Uma função para responder em JSON, igual nos dois ambientes:

```js
function send(res, status, body, cache = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
}

const sendError = (res, status, error, message) => send(res, status, { error, message });
```

### 6.1 Normalizar: devolver só o que a tela usa

A resposta do WakaTime é enorme. Vamos enxugar. Para listas simples (linguagens, editores...):

```js
const toItems = (list = [], limit = 20) =>
  list
    .filter((item) => item.total_seconds >= MIN_SECONDS)
    .slice(0, limit)
    .map(({ name, total_seconds, percent }) => ({
      name,
      seconds: Math.round(total_seconds),
      percent,
    }));
```

Cadeia clássica de arrays: `filter` (tira o que tem menos de 1 min) → `slice` (corta no limite) → `map` (transforma cada item no formato que queremos).

Para as **bibliotecas** (os `import` dos seus arquivos), escondemos algumas com regras do tipo `"os"` (nome exato) ou `"@cliente-x/*"` (prefixo):

```js
const hiddenRules = HIDDEN_DEPENDENCIES.map((name) => String(name).toLowerCase());
function isHiddenDependency(name) {
  const lower = String(name ?? "").toLowerCase();
  return hiddenRules.some((rule) =>
    rule.endsWith("*") ? lower.startsWith(rule.slice(0, -1)) : lower === rule
  );
}

function toLibraries(list = []) {
  const visible = list
    .filter((item) => item.name && item.total_seconds >= MIN_SECONDS)
    .filter((item) => !isHiddenDependency(item.name))
    .sort((a, b) => b.total_seconds - a.total_seconds);
  const sum = visible.reduce((total, item) => total + item.total_seconds, 0);
  return visible.slice(0, MAX_LIBRARIES).map(({ name, total_seconds }) => ({
    name,
    seconds: Math.round(total_seconds),
    percent: sum ? (total_seconds / sum) * 100 : 0,
  }));
}
```

🤔 **Por que recalcular a porcentagem?** Um arquivo importa várias bibliotecas ao mesmo tempo, então os tempos se sobrepõem (a soma passa do tempo total). A porcentagem vira "fatia entre as bibliotecas". E o filtro roda **no servidor**: o nome escondido nem chega ao navegador.

Agora a função que monta o objeto final:

```js
function normalize(data, today, mode) {
  return {
    mode, // "oauth" ou "public"
    username: data.username ?? null,
    range: data.range,
    humanRange: data.human_readable_range ?? null,
    start: data.start ?? null,
    totalSeconds: Math.round(data.total_seconds_including_other_language ?? data.total_seconds ?? 0),
    dailyAverage: Math.round(data.daily_average_including_other_language ?? data.daily_average ?? 0),
    activeDays: data.days_minus_holidays ?? null,
    bestDay: data.best_day?.date
      ? { date: data.best_day.date, seconds: Math.round(data.best_day.total_seconds) }
      : null,
    languages: toItems(data.languages),
    editors: toItems(data.editors, 6),
    operatingSystems: toItems(data.operating_systems, 5),
    categories: toItems(data.categories, 6),
    projects: toItems(data.projects, 10),
    libraries: toLibraries(data.dependencies),
    today,
  };
}
```

`??` escolhe o primeiro valor que não é `null`/`undefined`; `?.` evita erro quando `best_day` não existe.

E o tempo de **hoje** (outro endpoint, só com token). Se falhar, devolve `null` e a tela mostra outro indicador no lugar:

```js
async function fetchToday(env) {
  try {
    const response = await fetchWakaTime("/users/current/status_bar/today", env);
    if (!response.ok) return null;
    const { data } = await response.json();
    const seconds = data?.grand_total?.total_seconds;
    return typeof seconds === "number" ? { seconds: Math.round(seconds) } : null;
  } catch {
    return null;
  }
}
```

### 6.2 O handler

```js
export async function handleWakaTime(req, res, env = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendError(res, 405, "method_not_allowed", "Use GET.");
  }

  const url = new URL(req.url, "http://localhost");
  const askedRange = url.searchParams.get("range");
  const range = RANGES.includes(askedRange) ? askedRange : "last_7_days";
```

🤔 **Por que `RANGES.includes(...)`?** Nunca confie no que vem do navegador. Se alguém pedir `?range=../../algo`, caímos no padrão. Isso se chama **validar a entrada**.

Decidir o modo: com token, lemos a **própria** conta (`current`); sem token, o **perfil público** do `WAKATIME_USERNAME`:

```js
  const hasToken = hasAccessToken(env);
  const username = String(env.WAKATIME_USERNAME ?? "").trim();

  if (!hasToken && !username) {
    return sendError(res, 503, "missing_config",
      "Configure WAKATIME_ACCESS_TOKEN (ou WAKATIME_USERNAME) no .env.local ou na Vercel.");
  }

  const mode = hasToken ? "oauth" : "public";
  const user = hasToken ? "current" : encodeURIComponent(username);
```

Buscar as estatísticas e o "hoje" **em paralelo** com `Promise.all` (as duas chamadas saem juntas, em vez de uma esperar a outra):

```js
  try {
    const [response, today] = await Promise.all([
      fetchWakaTime(`/users/${user}/stats/${range}`, env, { auth: hasToken }),
      hasToken ? fetchToday(env) : Promise.resolve(null),
    ]);
```

Traduzir cada **código HTTP** do WakaTime numa mensagem clara:

```js
    if (response.status === 202) {
      return sendError(res, 202, "pending", "O WakaTime ainda está calculando as estatísticas.");
    }
    if (response.status === 401) {
      return sendError(res, 401, "invalid_token", "Token OAuth do WakaTime inválido ou revogado.");
    }
    if (response.status === 402 || response.status === 403) {
      return sendError(res, 403, "forbidden",
        mode === "public"
          ? "Perfil privado: deixe as estatísticas públicas no WakaTime ou use o WAKATIME_ACCESS_TOKEN."
          : "Sem permissão: o token precisa do escopo read_stats (ou este período não está disponível na sua conta).");
    }
    if (response.status === 404) {
      return sendError(res, 404, "not_found", "Usuário do WakaTime não encontrado.");
    }
    if (!response.ok) {
      return sendError(res, 502, "upstream_error", `WakaTime respondeu HTTP ${response.status}.`);
    }
```

E, finalmente, a resposta de sucesso, com **cache na CDN** da Vercel por 10 minutos:

```js
    const { data } = await response.json();
    if (data?.status === "pending_update" || !Array.isArray(data?.languages)) {
      return sendError(res, 202, "pending", "O WakaTime ainda está calculando as estatísticas.");
    }

    return send(res, 200, normalize(data, today, mode),
      "public, max-age=0, s-maxage=600, stale-while-revalidate=3600");
  } catch (error) {
    console.error("WakaTime:", error?.message ?? error);
    return sendError(res, 504, "timeout", "Não foi possível falar com o WakaTime agora.");
  }
}
```

🤔 **O que significa esse `Cache-Control`?** `s-maxage=600` diz à CDN da Vercel: "guarde esta resposta por 600 s". Se 100 pessoas abrirem a página nesse intervalo, o WakaTime é chamado **uma** vez só. `max-age=0` diz ao navegador para sempre perguntar de novo (à CDN, que é rapidíssima).

---

## Peça 7 — Ligando a rota no `npm run dev`

No `npm run dev` não existe Vercel. Mas o Vite permite **plugins** que adicionam **middlewares** ao servidor de desenvolvimento: funções que olham cada pedido e decidem se respondem ou passam adiante.

Substitua o `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { handleWakaTime, WAKATIME_PATH } from "./api/_wakatime.js";

const ROUTES = {
  [WAKATIME_PATH]: handleWakaTime, // GET /api/wakatime → estatísticas
};
```

O plugin:

```js
function wakatimeApi(env) {
  const middleware = (req, res, next) => {
    const handler = ROUTES[new URL(req.url, "http://localhost").pathname];
    if (!handler) return next();
    handler(req, res, env).catch(next);
  };

  return {
    name: "wakatime-api",
    // Chaves { } de propósito: se a função devolver algo, o Vite o executa depois
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
```

- Se o caminho for `/api/wakatime`, chamamos o handler. Senão, `next()` deixa o Vite servir a página normalmente.
- `configureServer` vale para o `npm run dev`; `configurePreviewServer`, para o `npm run preview`.

E a configuração, lendo o `.env.local`:

```js
export default defineConfig(({ mode }) => {
  // Prefixo "" lê TODAS as variáveis do .env.local, inclusive as sem VITE_.
  // Isso não as expõe: para o navegador continuam indo só as VITE_*.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), wakatimeApi(env)],
  };
});
```

`loadEnv(mode, pasta, "")` lê o `.env.local`. O terceiro argumento `""` significa "todas as variáveis, sem filtro de prefixo". Como esse código roda **no Node** (não no navegador), o token continua seguro.

### ✅ Checkpoint 7

**Reinicie** o `npm run dev` (o Vite só lê o `.env.local` ao iniciar) e abra `http://localhost:5173/api/wakatime?range=last_7_days`. Você deve ver um **JSON** com `"mode": "oauth"`, `totalSeconds`, `languages`... 🎉

- Se aparecer `"error": "missing_config"`: o `.env.local` está vazio ou você não reiniciou.
- Se aparecer `"error": "pending"`: o WakaTime ainda está calculando; espere uns segundos e recarregue.

---

## Peça 8 — A mesma rota na Vercel

Na Vercel, cada arquivo de `api/` sem `_` vira uma rota. Crie `api/wakatime.js`:

```js
// Vercel Function: GET /api/wakatime?range=last_7_days
import { handleWakaTime } from "./_wakatime.js";

export default function handler(req, res) {
  return handleWakaTime(req, res, process.env);
}
```

Só isso! Aqui o `env` vem de `process.env`, onde a Vercel coloca as variáveis cadastradas no painel.

🤔 **Por que separar em dois arquivos?** A lógica fica num lugar só (`_wakatime.js`), usada pelo Vite (Peça 7) e pela Vercel (aqui). Se você corrigir um bug, corrige uma vez.

---

## Peça 9 — Configurações e o serviço do navegador

### 9.1 `src/config/wakatimeConfig.js`

Agora complete o arquivo que você criou provisoriamente:

```js
const WAKATIME_CONFIG = {
  API_PATH: "/api/wakatime",

  DEFAULT_RANGE: "last_7_days",

  RANGES: [
    { value: "last_7_days", label: "7 dias" },
    { value: "last_30_days", label: "30 dias" },
    { value: "last_6_months", label: "6 meses" },
    { value: "last_year", label: "1 ano" },
    { value: "all_time", label: "Desde sempre" },
  ],

  // Link do seu perfil público (deixe "" para esconder o botão)
  PROFILE_URL: "https://wakatime.com/@SEU_USUARIO",

  MAX_LANGUAGES: 10,
  HIDDEN_LANGUAGES: [],   // ex.: ["Text", "Other"]

  MAX_LIBRARIES: 10,
  HIDDEN_DEPENDENCIES: [], // ex.: ["os", "sys", "@cliente-x/*", "java.*"]
```

Troque `SEU_USUARIO` pelo seu usuário do WakaTime. E o bloco do "Codando agora" (que usaremos nas Peças 13 e 14, e que o **servidor** também lê):

```js
  CODING_NOW: {
    API_PATH: "/api/codando",
    TIMEZONE: "America/Sao_Paulo", // fuso da sua conta no WakaTime
    ACTIVE_MINUTES: 10,            // último sinal há até 10 min = "codando agora"
    BREAK_MINUTES: 15,             // pausa maior encerra a sessão
    REFRESH_SECONDS: 60,           // de quanto em quanto tempo a página pergunta
    PUBLIC_PROJECTS: ["*"],        // "*" = todos aparecem pelo nome
    SHOW_PRIVATE: true,            // projeto fora da lista vira "projeto privado"
  },
};

export default WAKATIME_CONFIG;
```

⚠️ **Nada secreto aqui!** Este arquivo vai para o navegador. O token mora só no `.env.local`.

### 9.2 `src/services/wakatimeService.js`

Um **serviço** é um arquivo que só cuida de buscar dados. Os componentes pedem ao serviço e não precisam saber de URLs nem de status HTTP.

Primeiro, um erro com **código**, para a tela mostrar uma dica diferente para cada problema:

```js
import WAKATIME_CONFIG from "../config/wakatimeConfig";

export class WakaTimeError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

// Guarda cada período já buscado: trocar 7 dias → 30 dias → 7 dias não repete a chamada
const cache = new Map();
```

Agora a busca, com **`fetch`** e **`async/await`**:

```js
export async function fetchWakaTimeStats(range = WAKATIME_CONFIG.DEFAULT_RANGE) {
  if (cache.has(range)) return cache.get(range);

  let response;
  try {
    response = await fetch(`${WAKATIME_CONFIG.API_PATH}?range=${range}`);
  } catch {
    throw new WakaTimeError("network", "Sem conexão com o servidor.");
  }
```

- `fetch(url)` faz um pedido HTTP e devolve uma **Promise** (uma "promessa de resposta").
- `await` espera a promessa ser cumprida. Só funciona dentro de uma função `async`.
- O `fetch` só lança erro se a **rede** falhar. Um 404 ou 500 **não** é erro para ele: temos que conferir `response.ok` nós mesmos.

```js
  // Sem a função (ex.: site estático sem /api), a rota devolve o index.html
  const isJson = response.headers.get("content-type")?.includes("application/json");
  if (!isJson) {
    throw new WakaTimeError("no_api",
      "A rota /api/wakatime não existe aqui. Rode com npm run dev ou publique na Vercel.");
  }

  const body = await response.json();

  if (response.status === 202 || body.error === "pending") {
    throw new WakaTimeError("pending", body.message);
  }
  if (!response.ok) {
    throw new WakaTimeError(body.error ?? "error", body.message ?? `HTTP ${response.status}`);
  }

  cache.set(range, body);
  return body;
}
```

🤔 **Por que conferir se é JSON?** Se alguém publicar o site num lugar sem funções (GitHub Pages, por exemplo), `/api/wakatime` devolveria o `index.html`. Sem esse teste, o `response.json()` explodiria com uma mensagem confusa.

### ✅ Checkpoint 9

No `App.jsx`, teste temporariamente: importe `fetchWakaTimeStats` e coloque `fetchWakaTimeStats().then(console.log);` antes do `return`. No **Console** (F12), aparece o objeto com `languages`, `editors`... Apague o teste.

---

## Peça 10 — Formatação e cores

### 10.1 `src/components/WakaTimeStats/format.js`

O navegador já sabe formatar números, datas e porcentagens em português com a API **`Intl`**. Crie o arquivo com estas funções:

```js
// 457722 s → "127 h 8 min"
export function formatDuration(seconds = 0) {
  const minutes = Math.floor(seconds / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// 31.76 → "31,8%"
export function formatPercent(percent = 0) {
  if (percent > 0 && percent < 0.1) return "<0,1%";
  return new Intl.NumberFormat("pt-BR", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(percent / 100);
}
```

(O `style: "percent"` espera 0,318 para mostrar 31,8%; por isso dividimos por 100.)

```js
// "2025-09-01" → "1 de set. de 2025"
export function formatDate(value) {
  if (!value) return null;
  // Meio-dia: a data não "volta" um dia em nenhum fuso
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export const formatNumber = (value) => new Intl.NumberFormat("pt-BR").format(value);

// timestamp em ms → "14:32"
export const formatTime = (ms) =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(ms);

// "agora há pouco" | "há 3 min" | "há 2 h"
export function formatAgo(ms, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((now - ms) / 60000));
  if (minutes < 1) return "agora há pouco";
  if (minutes < 60) return `há ${minutes} min`;
  return `há ${Math.floor(minutes / 60)} h`;
}
```

⚠️ **Erro comum:** `new Date("2025-09-01")` é interpretado como **meia-noite em UTC**. No Brasil (UTC−3), isso vira 31/08 às 21h, e a data aparece um dia antes! Por isso montamos com `T12:00:00`.

### 10.2 `languageColors.js`

Cada linguagem tem uma cor (as mesmas do GitHub):

```js
const LANGUAGE_COLORS = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#663399",
  // ...continue com as do arquivo final (C, C++, Go, Rust, JSON, Markdown, SQL...)
  Text: "#94a3b8",
  Other: "#cbd5e1",
};
```

E para linguagens que não estão na lista, uma cor **gerada a partir do nome** (sempre a mesma para o mesmo nome):

```js
function colorFromName(name) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `hsl(${Math.abs(hash) % 360}, 55%, 50%)`;
}

export const languageColor = (name) => LANGUAGE_COLORS[name] ?? colorFromName(name);
```

O "hash" transforma o texto num número; `% 360` vira um ângulo de matiz (hue) no círculo de cores.

---

## Peça 11 — O componente principal: buscar, carregar e errar

### 11.1 `useEffect`: fazer algo "depois de desenhar"

Componentes devem só **desenhar**. Ações com efeito colateral (buscar dados, ligar um timer, ouvir eventos) vão dentro de **`useEffect`**:

```js
useEffect(() => {
  // roda depois que o componente aparece na tela
  return () => {
    // "limpeza": roda antes de rodar de novo ou quando o componente sai da tela
  };
}, [dependencias]); // roda de novo só quando estas mudarem
```

🤔 **Analogia:** o `useEffect` é o "faça depois" de um garçom. Ele primeiro serve a mesa (desenha), depois vai à cozinha buscar o pedido (fetch). A função de limpeza é ele cancelar o pedido se o cliente for embora antes.

### 11.2 O hook `useWakaTime`

Crie `src/components/WakaTimeStats/WakaTimeStats.jsx`:

```jsx
import { useEffect, useState } from "react";
import { FiActivity, FiAward, FiClock, FiExternalLink, FiSun, FiCode } from "react-icons/fi";
import WAKATIME_CONFIG from "../../config/wakatimeConfig";
import { fetchWakaTimeStats } from "../../services/wakatimeService";
import { formatDate, formatDuration, formatNumber, formatPercent } from "./format";
import { languageColor } from "./languageColors";
import "./WakaTimeStats.css";

const { RANGES, DEFAULT_RANGE, PROFILE_URL, MAX_LANGUAGES, HIDDEN_LANGUAGES } = WAKATIME_CONFIG;
```

O hook guarda um único estado com três partes (`status`, `data`, `error`) e busca de novo sempre que o `range` muda:

```jsx
function useWakaTime(range) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });

  useEffect(() => {
    let active = true;
    // Mantém os dados antigos na tela enquanto o novo período carrega
    setState((old) => ({ ...old, status: "loading", error: null }));

    fetchWakaTimeStats(range)
      .then((data) => active && setState({ status: "ready", data, error: null }))
      .catch((error) => active && setState((old) => ({ status: "error", data: old.data, error })));

    return () => {
      active = false;
    };
  }, [range]);

  return state;
}
```

🤔 **Para que serve o `active`?** Imagine: você clica "1 ano" (demora) e logo depois "7 dias" (do cache, instantâneo). A resposta de "1 ano" chega **depois** e sobrescreveria a tela com o período errado. A limpeza marca `active = false` no efeito antigo, e a resposta atrasada é ignorada. Isso evita uma **condição de corrida** (*race condition*).

### 11.3 Peças de "carregando" e "erro"

Um esqueleto cinza enquanto carrega (fica muito melhor que um "Carregando..."):

```jsx
function Skeleton() {
  return (
    <div className="waka-skeleton" aria-hidden="true">
      <div className="waka-skeleton-kpis">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} />
        ))}
      </div>
      <span className="waka-skeleton-bar" />
      <span className="waka-skeleton-block" />
    </div>
  );
}
```

Uma caixa de erro que usa o `code` do `WakaTimeError` para escolher uma dica:

```jsx
function ErrorBox({ error }) {
  const hint = {
    missing_config: "Crie o .env.local com o WAKATIME_ACCESS_TOKEN (npm run wakatime:oauth) e reinicie o npm run dev.",
    invalid_token: "Gere um token novo com npm run wakatime:oauth (ou configure o refresh token para a renovação automática).",
    pending: "O WakaTime está calculando este período. Tente de novo em alguns segundos.",
  }[error?.code];

  return (
    <div className={`waka-message ${error?.code === "pending" ? "warning" : "error"}`} role="alert">
      <strong>{error?.message ?? "Não foi possível carregar o WakaTime."}</strong>
      {hint && <span>{hint}</span>}
    </div>
  );
}
```

Repare no truque `{ ... }[error?.code]`: um objeto usado como "tabela de consulta" no lugar de vários `if`.

### 11.4 O esqueleto do componente principal

```jsx
export default function WakaTimeStats({
  initialRange = DEFAULT_RANGE,
  showRangePicker = true,
  showProjects = true,
  showCodingNow = true,
  showLibraries = true,
}) {
  const [range, setRange] = useState(initialRange);
  const { status, data, error } = useWakaTime(range);
```

Props com **valor padrão**: quem usa pode escrever só `<WakaTimeStats />`, ou personalizar com `<WakaTimeStats showProjects={false} />`.

A barra de ferramentas com os botões de período e o link do perfil:

```jsx
  return (
    <div className="waka" aria-busy={status === "loading"}>
      <div className="waka-toolbar">
        {showRangePicker && (
          <div className="waka-ranges" role="group" aria-label="Período">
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
        )}

        {PROFILE_URL && (
          <a className="waka-profile" href={PROFILE_URL} target="_blank" rel="noopener noreferrer">
            Ver perfil no WakaTime <FiExternalLink aria-hidden="true" />
          </a>
        )}
      </div>

      {status === "error" && <ErrorBox error={error} />}
      {status === "loading" && !data && <Skeleton />}

      {data && (
        <div className={status === "loading" ? "waka-body updating" : "waka-body"}>
          {/* Peça 12 entra aqui */}
          <pre>{formatDuration(data.totalSeconds)}</pre>
        </div>
      )}
    </div>
  );
}
```

O fluxo: clicar num botão → `setRange` → o componente redesenha → o `useEffect` percebe que `range` mudou → busca de novo. A classe `updating` deixa os dados antigos levemente apagados enquanto o novo período carrega.

⚠️ **Erro comum:** esquecer a `key` nas listas geradas com `.map()`. O React avisa no console. A `key` precisa ser única entre irmãos (aqui, `option.value`).

No `App.jsx`, troque o parágrafo provisório por:

```jsx
{/* showProjects={false} esconde os nomes dos projetos (ex.: projetos de cliente) */}
<WakaTimeStats initialRange="last_7_days" showProjects />
```

(importando de `./components/WakaTimeStats/WakaTimeStats`).

Crie também o `WakaTimeStats.css`. Ele é grande e puramente visual; as classes principais são: `.waka`, `.waka-toolbar`, `.waka-ranges` (+ `button.active`), `.waka-profile`, `.waka-message` (+ `.error`/`.warning`), `.waka-skeleton*` (com animação de brilho), `.waka-body` (+ `.updating`), `.waka-kpis`, `.waka-kpi*`, `.waka-stack`, `.waka-stack-seg`, `.waka-grid`, `.waka-card`, `.waka-list`, `.waka-row*`, `.waka-dot`, `.waka-bar`, `.waka-mini*`, `.waka-projects`, `.waka-libs*`, `.waka-source`, `.waka-empty` e as do cartão `.waka-now*`. Consulte o arquivo final no repositório.

### ✅ Checkpoint 11

A página mostra os botões **7 dias · 30 dias · 6 meses · 1 ano · Desde sempre**, o link do perfil e, embaixo, o tempo total (ex.: `12 h 40 min`). Clique nos períodos: o número muda. Clique de novo num período já visto: a troca é instantânea (cache!). Para testar o erro, renomeie temporariamente o `.env.local`, reinicie o servidor: aparece a caixa vermelha com a dica.

---

## Peça 12 — Indicadores, linguagens, listas, projetos e bibliotecas

### 12.1 Indicadores (KPIs)

Um componente pequeno e reutilizável. O ícone chega como prop (de novo o truque `icon: Icon`):

```jsx
function Kpi({ icon: Icon, label, value, note }) {
  return (
    <li className="waka-kpi">
      <span className="waka-kpi-label">
        <Icon aria-hidden="true" />
        {label}
      </span>
      <span className="waka-kpi-value">{value}</span>
      {note && <span className="waka-kpi-note">{note}</span>}
    </li>
  );
}
```

### 12.2 Preparando as linguagens

Dentro do `WakaTimeStats`, **antes** do `return`, calcule as listas derivadas dos dados:

```jsx
  const hidden = new Set(HIDDEN_LANGUAGES);
  const languages = (data?.languages ?? [])
    .filter((lang) => !hidden.has(lang.name))
    .map((lang) => ({ ...lang, color: languageColor(lang.name) }));
  const top = languages.slice(0, MAX_LANGUAGES);
  const others = languages.slice(MAX_LANGUAGES);
  const rest = others.length
    ? {
        count: others.length,
        seconds: others.reduce((sum, l) => sum + l.seconds, 0),
        percent: others.reduce((sum, l) => sum + l.percent, 0),
      }
    : null;

  const topEditor = data?.editors?.[0];
```

🤔 **Por que isso não está num estado?** Porque é **derivado** de `data`. Tudo o que dá para calcular a partir de outro estado deve ser calculado durante o desenho, não guardado num `useState` separado (senão os dois podem ficar dessincronizados).

### 12.3 Os quatro indicadores

Troque o `<pre>` provisório por:

```jsx
          <ul className="waka-kpis">
            <Kpi
              icon={FiClock}
              label="Tempo total"
              value={formatDuration(data.totalSeconds)}
              note={
                data.range === "all_time" && data.start
                  ? `desde ${formatDate(data.start)}`
                  : `${formatNumber(languages.length)} linguagens`
              }
            />
            <Kpi
              icon={FiActivity}
              label="Média diária"
              value={formatDuration(data.dailyAverage)}
              note={data.activeDays != null ? `${formatNumber(data.activeDays)} dias ativos` : null}
            />
            {data.today ? (
              <Kpi icon={FiSun} label="Hoje" value={formatDuration(data.today.seconds)} note="até agora" />
            ) : (
              <Kpi
                icon={FiCode}
                label="Editor principal"
                value={topEditor?.name ?? "—"}
                note={topEditor ? `${formatPercent(topEditor.percent)} do tempo` : null}
              />
            )}
            <Kpi
              icon={FiAward}
              label="Melhor dia"
              value={data.bestDay ? formatDuration(data.bestDay.seconds) : "—"}
              note={data.bestDay ? formatDate(data.bestDay.date) : "sem dados no período"}
            />
          </ul>
```

O terceiro indicador é "Hoje" quando há token, ou "Editor principal" no modo perfil público.

### 12.4 A barra de linguagens (parte do todo)

Uma barra única, dividida em pedaços proporcionais ao tempo. O segredo é `flexGrow: lang.seconds`: num container `display: flex`, cada pedaço cresce na proporção do seu número.

```jsx
function LanguageStack({ languages }) {
  return (
    <div className="waka-stack" aria-hidden="true">
      {languages.map((lang) => (
        <span
          key={lang.name}
          className="waka-stack-seg"
          style={{ flexGrow: lang.seconds, background: lang.color }}
          title={`${lang.name} · ${formatDuration(lang.seconds)} · ${formatPercent(lang.percent)}`}
        />
      ))}
    </div>
  );
}
```

Em JSX, `style` recebe um **objeto** (por isso as chaves duplas `{{ }}`) com nomes em camelCase (`flexGrow`, não `flex-grow`).

### 12.5 O ranking de linguagens

```jsx
function LanguageList({ languages, rest }) {
  const max = languages[0]?.seconds || 1;
  return (
    <ul className="waka-list">
      {languages.map((lang) => (
        <li key={lang.name} className="waka-row" style={{ "--lang": lang.color }}>
          <div className="waka-row-head">
            <span className="waka-dot" aria-hidden="true" />
            <span className="waka-name">{lang.name}</span>
            <span className="waka-time">{formatDuration(lang.seconds)}</span>
            <span className="waka-pct">{formatPercent(lang.percent)}</span>
          </div>
          <div className="waka-bar" aria-hidden="true">
            <span style={{ width: `${(lang.seconds / max) * 100}%` }} />
          </div>
        </li>
      ))}
      {rest && (
        <li className="waka-row waka-row-rest">
          + {rest.count} {rest.count === 1 ? "outra" : "outras"} · {formatDuration(rest.seconds)} · {formatPercent(rest.percent)}
        </li>
      )}
    </ul>
  );
}
```

Dois truques:

- `style={{ "--lang": lang.color }}` define uma **variável CSS** só naquele `<li>`. No CSS, `.waka-dot` e a barra usam `background: var(--lang)`. Assim, um único CSS serve para todas as cores.
- A largura da barra é relativa à **maior** linguagem (`max`): a primeira sempre ocupa 100%.

### 12.6 Listas pequenas (editores, sistemas, categorias)

```jsx
function MiniList({ title, items, rename = {} }) {
  if (!items?.length) return null;
  return (
    <section className="waka-mini">
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            <span className="waka-mini-name">{rename[item.name] ?? item.name}</span>
            <span className="waka-mini-bar" aria-hidden="true">
              <span style={{ width: `${Math.max(item.percent, 2)}%` }} />
            </span>
            <span className="waka-mini-pct">{formatPercent(item.percent)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

`return null` faz o componente não desenhar nada. A prop `rename` traduz nomes. Defina, no topo do arquivo, as "traduções":

```jsx
const CATEGORY_NAMES = {
  Coding: "Programando",
  "AI Coding": "Programando com IA",
  "Writing Docs": "Escrevendo documentação",
  "Writing Tests": "Escrevendo testes",
  Debugging: "Depurando",
  // ...Building, Browsing, Code Reviewing, Designing, Meeting, Researching, Learning, Planning
};
const OS_NAMES = { Mac: "macOS" };
```

Agora, logo depois dos KPIs, encaixe a barra, o ranking e a coluna lateral:

```jsx
          {languages.length > 0 ? (
            <>
              <LanguageStack languages={languages} />
              <div className="waka-grid">
                <section className="waka-card">
                  <h3>Linguagens</h3>
                  <LanguageList languages={top} rest={rest} />
                </section>

                <aside className="waka-card waka-side">
                  <MiniList title="Editores" items={data.editors} />
                  <MiniList title="Sistemas operacionais" items={data.operatingSystems} rename={OS_NAMES} />
                  <MiniList title="Categorias" items={data.categories} rename={CATEGORY_NAMES} />
                </aside>
              </div>
            </>
          ) : (
            <p className="waka-empty">Nenhuma atividade registrada neste período.</p>
          )}
```

### 12.7 Projetos e bibliotecas

Projetos: uma lista simples, que só aparece se `showProjects` for verdadeiro:

```jsx
          {showProjects && data.projects?.length > 0 && (
            <section className="waka-card waka-projects">
              <h3>Projetos</h3>
              <ul>
                {data.projects.map((project) => (
                  <li key={project.name}>
                    <span>{project.name}</span>
                    <strong>{formatDuration(project.seconds)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          )}
```

Bibliotecas: crie o componente `LibraryList`, parecido com a `MiniList`, mas com a posição no ranking (`index + 1`), o nome, uma barra relativa à maior (`Math.max((lib.seconds / max) * 100, 2)`), o tempo e a porcentagem (classes `waka-libs`, `waka-libs-rank`, `waka-libs-name`, `waka-mini-bar`, `waka-libs-time`, `waka-mini-pct`). Depois encaixe:

```jsx
          {showLibraries && data.libraries?.length > 0 && (
            <section className="waka-card waka-libraries">
              <h3>Bibliotecas</h3>
              <LibraryList libraries={data.libraries} />
              <p className="waka-libs-note">
                Pacotes importados nos arquivos que você editou no período. Um arquivo
                importa várias bibliotecas ao mesmo tempo, então a porcentagem é a fatia
                entre as bibliotecas, não do tempo total.
              </p>
            </section>
          )}

          <p className="waka-source">
            Dados do WakaTime · {data.mode === "oauth" ? "lidos com o seu token OAuth" : "perfil público"}
          </p>
```

### ✅ Checkpoint 12

O painel completo aparece: 4 indicadores, a barra colorida, o ranking de linguagens, editores/sistemas/categorias à direita, projetos e bibliotecas. Passe o mouse num pedaço da barra colorida: aparece o nome, o tempo e a porcentagem. Mude `MAX_LANGUAGES` para `3` no config: aparece a linha "+ N outras".

> 💡 Antes de publicar, abra `/api/wakatime?range=all_time` e olhe o campo `libraries`. Se aparecer algo que você não quer mostrar (pacote de cliente, biblioteca padrão), coloque em `HIDDEN_DEPENDENCIES`.

---

## Peça 13 — Servidor III: "Codando agora"

### 13.1 De onde vem a informação

A extensão do WakaTime manda um **heartbeat** ("sinal de vida") a cada ~2 minutos enquanto você digita, com projeto, branch, linguagem, editor e arquivo. A nossa rota vai:

1. Buscar os heartbeats de hoje (`/users/current/heartbeats?date=AAAA-MM-DD`).
2. Ficar só com os de arquivo.
3. Olhar o **último**: se chegou há até 10 min, você está **codando agora**.
4. Voltar até achar uma pausa de mais de 15 min: ali começou a **sessão**.
5. Somar os intervalos para calcular o tempo de hoje.

### 13.2 `api/_codando.js` — preparação

```js
import WAKATIME_CONFIG from "../src/config/wakatimeConfig.js";
import { fetchWakaTime, hasAccessToken } from "./_oauth.js";

const { CODING_NOW } = WAKATIME_CONFIG;
export const CODANDO_PATH = CODING_NOW.API_PATH;

const API_USER = "/users/current";
const TIMEOUT_MS = 8_000;
const CACHE_MS = 60 * 1000;
const EDITORS_CACHE_MS = 60 * 60 * 1000;

const ACTIVE_S = CODING_NOW.ACTIVE_MINUTES * 60;
const BREAK_S = CODING_NOW.BREAK_MINUTES * 60;
```

Copie a mesma função `send(res, status, body, cache)` da Peça 6.

Uma tabela para mostrar nomes bonitos de editores (`vscode` → `VS Code`):

```js
const EDITOR_NAMES = {
  vscode: "VS Code",
  cursor: "Cursor",
  // ...windsurf, vscodium, zed, vim, neovim, emacs, sublime, intellij, pycharm, webstorm...
};

function editorName(editor) {
  if (!editor) return null;
  const text = String(editor);
  const key = text.toLowerCase().replace(/[\s_-]/g, "");
  return EDITOR_NAMES[key] ?? text.charAt(0).toUpperCase() + text.slice(1);
}
```

Datas no **fuso da sua conta** (é por ele que o WakaTime separa os dias). O truque `"en-CA"` formata a data como `AAAA-MM-DD`, exatamente o que a API quer:

```js
const dayInTimezone = (ms) =>
  new Date(ms).toLocaleDateString("en-CA", { timeZone: CODING_NOW.TIMEZONE });

function minutesSinceMidnight(ms) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: CODING_NOW.TIMEZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(ms));
  const value = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return value("hour") * 60 + value("minute");
}
```

A lista de projetos que podem aparecer pelo nome (do config + da variável `WAKATIME_PUBLIC_PROJECTS`):

```js
function publicProjects(env) {
  const extra = String(env.WAKATIME_PUBLIC_PROJECTS ?? "")
    .split(",").map((name) => name.trim()).filter(Boolean);
  return new Set([...CODING_NOW.PUBLIC_PROJECTS, ...extra].map((n) => n.toLowerCase()));
}
```

### 13.3 Chamadas à API

```js
async function callWakaTime(path, env) {
  const response = await fetchWakaTime(`${API_USER}${path}`, env, { timeout: TIMEOUT_MS });
  if (!response.ok) {
    const error = new Error(`WakaTime HTTP ${response.status} em ${path.split("?")[0]}`);
    error.status = response.status;
    throw error;
  }
  const json = await response.json();
  return Array.isArray(json?.data) ? json.data : [];
}

const heartbeatsOfDay = async (day, env) =>
  (await callWakaTime(`/heartbeats?date=${day}`, env))
    .filter((hb) => hb.type === "file" && Number.isFinite(hb.time))
    .sort((a, b) => a.time - b.time);
```

E o mapa "id do editor → nome", guardado por 1 hora (muda pouco). Se falhar, o cartão só fica sem o nome do editor:

```js
let editors = { at: 0, map: new Map() };
async function editorsMap(env) {
  if (Date.now() - editors.at < EDITORS_CACHE_MS) return editors.map;
  try {
    const list = await callWakaTime("/user_agents", env);
    editors = { at: Date.now(), map: new Map(list.map((ua) => [ua.id, editorName(ua.editor)])) };
  } catch (error) {
    console.error("Codando agora (editores):", error?.message ?? error);
  }
  return editors.map;
}
```

### 13.4 As contas

Somar o tempo como o WakaTime faz: um intervalo entre dois heartbeats só conta se for menor que a pausa:

```js
function sumSeconds(heartbeats) {
  let total = 0;
  for (let i = 1; i < heartbeats.length; i += 1) {
    const gap = heartbeats[i].time - heartbeats[i - 1].time;
    if (gap < BREAK_S) total += gap;
  }
  return Math.round(total);
}

function sessionStart(heartbeats) {
  let i = heartbeats.length - 1;
  while (i > 0 && heartbeats[i].time - heartbeats[i - 1].time < BREAK_S) i -= 1;
  return heartbeats[i].time;
}
```

A função `build` junta tudo. Logo depois da meia-noite, a sessão pode ter começado **ontem**, então nesse caso buscamos os dois dias:

```js
async function build(env) {
  const now = Date.now();
  const today = dayInTimezone(now);

  const [ofToday, editorById] = await Promise.all([heartbeatsOfDay(today, env), editorsMap(env)]);

  let heartbeats = ofToday;
  if (minutesSinceMidnight(now) < CODING_NOW.BREAK_MINUTES + CODING_NOW.ACTIVE_MINUTES) {
    const yesterday = dayInTimezone(now - 24 * 60 * 60 * 1000);
    heartbeats = [...(await heartbeatsOfDay(yesterday, env)), ...ofToday];
  }

  const todaySeconds = sumSeconds(ofToday);
  const last = heartbeats.at(-1);
  if (!last) return { active: false, todaySeconds, last: null };
```

Agora a **privacidade**: projeto fora da lista vira "privado" (sem nome nem branch). E o caminho do arquivo **nunca** sai do servidor:

```js
  const allowed = publicProjects(env);
  const isPublic = Boolean(last.project) && (allowed.has("*") || allowed.has(last.project.toLowerCase()));
  if (!isPublic && !CODING_NOW.SHOW_PRIVATE) {
    return { active: false, todaySeconds, last: null };
  }

  return {
    active: now / 1000 - last.time <= ACTIVE_S,
    todaySeconds,
    last: {
      isPublic,
      project: isPublic ? last.project : null,
      branch: isPublic ? last.branch || null : null,
      language: last.language || null,
      editor: editorById.get(last.user_agent_id) ?? null,
      at: Math.round(last.time * 1000), // ms
      sessionStart: Math.round(sessionStart(heartbeats) * 1000), // ms
      projectTodaySeconds: sumSeconds(ofToday.filter((hb) => hb.project === last.project)),
    },
  };
}
```

(O WakaTime manda `time` em **segundos**; o JavaScript trabalha em **milissegundos**, daí o `* 1000`.)

### 13.5 Cache e handler

Vários visitantes no mesmo instante → uma chamada só. Guardamos o resultado por 60 s e, enquanto uma busca está em andamento, os outros pedidos esperam a **mesma** promessa:

```js
let cache = { at: 0, data: null, promise: null };

async function getCodingNow(env) {
  if (cache.data && Date.now() - cache.at < CACHE_MS) return cache.data;
  if (!cache.promise) {
    cache.promise = build(env)
      .then((data) => {
        cache = { at: Date.now(), data, promise: null };
        return data;
      })
      .catch((error) => {
        cache.promise = null;
        throw error;
      });
  }
  return cache.promise;
}
```

O handler segue a receita da Peça 6: só `GET`; sem token responde **503** (o cartão some); sucesso com 60 s de cache na CDN; erros 401/403/502 com mensagens claras:

```js
export async function handleCodando(req, res, env = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "method_not_allowed", message: "Use GET." });
  }

  if (!hasAccessToken(env)) {
    return send(res, 503, {
      error: "missing_token",
      message: "O \"codando agora\" precisa do WAKATIME_ACCESS_TOKEN (heartbeats são privados).",
    });
  }

  try {
    const data = await getCodingNow(env);
    return send(res, 200, data, "public, max-age=0, s-maxage=60, stale-while-revalidate=60");
  } catch (error) {
    console.error("Codando agora:", error?.message ?? error);
    if (error?.status === 401) {
      return send(res, 401, { error: "invalid_token", message: "Token OAuth do WakaTime inválido ou revogado." });
    }
    if (error?.status === 403) {
      return send(res, 403, { error: "forbidden", message: "O token precisa do escopo read_heartbeats." });
    }
    return send(res, 502, { error: "upstream_error", message: "Não foi possível falar com o WakaTime agora." });
  }
}
```

### 13.6 Registrando a rota nos dois ambientes

No `vite.config.js`, importe e acrescente ao `ROUTES`:

```js
import { handleCodando, CODANDO_PATH } from "./api/_codando.js";

const ROUTES = {
  [WAKATIME_PATH]: handleWakaTime, // GET /api/wakatime → estatísticas
  [CODANDO_PATH]: handleCodando,   // GET /api/codando  → "codando agora"
};
```

E crie `api/codando.js` para a Vercel:

```js
import { handleCodando } from "./_codando.js";

export default function handler(req, res) {
  return handleCodando(req, res, process.env);
}
```

### ✅ Checkpoint 13

Reinicie o `npm run dev`. Abra qualquer projeto no VS Code, digite por 1 ou 2 minutos e acesse `http://localhost:5173/api/codando`. Deve aparecer algo como:

```json
{ "active": true, "todaySeconds": 15600, "last": { "isPublic": true, "project": "WakaTimeAPI", "branch": "main", "language": "JavaScript", "editor": "VS Code", "...": "..." } }
```

Se der **403**, o token não tem o escopo `read_heartbeats`: rode `npm run wakatime:oauth` de novo.

---

## Peça 14 — O cartão "Codando agora" no navegador

### 14.1 O serviço `fetchCodingNow`

No final do `wakatimeService.js`. Desta vez **não lançamos erro**: devolvemos um objeto com `status`, porque o cartão simplesmente some quando algo dá errado:

```js
let codingNowRequest = null;

export function fetchCodingNow() {
  // Duas partes da tela pedindo junto: uma chamada só
  if (codingNowRequest) return codingNowRequest;

  codingNowRequest = (async () => {
    try {
      const response = await fetch(WAKATIME_CONFIG.CODING_NOW.API_PATH, {
        headers: { Accept: "application/json" },
      });
      const isJson = response.headers.get("content-type")?.includes("application/json");
      if (!isJson || response.status === 503) return { status: "unavailable" };
      if (!response.ok) return { status: "error" };

      const data = await response.json();
      return typeof data?.active === "boolean" ? { status: "ok", data } : { status: "error" };
    } catch {
      return { status: "error" }; // rede fora
    } finally {
      codingNowRequest = null;
    }
  })();

  return codingNowRequest;
}
```

`finally` roda **sempre**, dando certo ou errado: liberamos a "trava" para a próxima busca.

### 14.2 Dois hooks com timers

Crie `src/components/WakaTimeStats/CodingNow.jsx`:

```jsx
import { useEffect, useState } from "react";
import { FiClock, FiFolder, FiGitBranch, FiLock, FiMonitor, FiSun } from "react-icons/fi";
import WAKATIME_CONFIG from "../../config/wakatimeConfig";
import { fetchCodingNow } from "../../services/wakatimeService";
import { formatAgo, formatDuration, formatTime } from "./format";
import { languageColor } from "./languageColors";

const REFRESH_MS = WAKATIME_CONFIG.CODING_NOW.REFRESH_SECONDS * 1000;
```

O hook `useCodingNow` busca agora, repete a cada minuto e para de perguntar se não houver token:

```jsx
function useCodingNow() {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let alive = true;
    let timer = null;

    const refresh = () => {
      if (document.visibilityState === "hidden") return;
      fetchCodingNow().then((result) => {
        if (!alive) return;
        setState(result);
        if (result.status === "unavailable" && timer) {
          clearInterval(timer);
          timer = null;
        }
      });
    };

    refresh();
    timer = setInterval(refresh, REFRESH_MS);
    // Voltou para a aba: atualiza na hora
    document.addEventListener("visibilitychange", refresh);

    return () => {
      alive = false;
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return state;
}
```

- `setInterval(fn, ms)` chama a função repetidamente.
- `document.visibilityState === "hidden"`: a aba está em segundo plano. Não gastamos chamadas à toa.
- O evento `visibilitychange` dispara quando você volta para a aba: atualizamos na hora.
- O array vazio `[]` significa "rode só uma vez, quando o componente aparecer".

⚠️ **Erro comum:** esquecer a limpeza. Sem `clearInterval` e `removeEventListener`, se o componente sair da tela, o timer continua rodando para sempre (vazamento de memória). No `StrictMode` você veria **duas** buscas a cada minuto.

Um segundo hook, um "relógio" que avança a cada 30 s, para o texto "há 2 min" não ficar parado entre as buscas:

```jsx
function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
```

(`useState(() => Date.now())` é a **inicialização preguiçosa**: a função só roda na primeira vez.)

### 14.3 O componente

```jsx
export default function CodingNow({ showProject = true }) {
  const state = useCodingNow();
  const now = useNow();

  // Carregando, sem token ou erro: o cartão simplesmente não aparece
  if (state.status !== "ok") return null;

  const { active, last, todaySeconds } = state.data;
  const named = showProject && last?.isPublic;
  const projectName = named ? last.project : "projeto privado";
```

Parado: uma linha discreta:

```jsx
  if (!active) {
    return (
      <section className="waka-now idle" aria-label="Codando agora">
        <span className="waka-now-status">
          <span className="waka-now-dot" aria-hidden="true" />
          Parado agora
        </span>
        <span className="waka-now-idle-text">
          {last ? (
            <>
              Última atividade {formatAgo(last.at, now)} em <strong>{projectName}</strong>
              {last.language && ` · ${last.language}`}
            </>
          ) : (
            "Nenhuma atividade no editor hoje"
          )}
          {todaySeconds >= 60 && ` · ${formatDuration(todaySeconds)} hoje`}
        </span>
      </section>
    );
  }
```

Codando: o cartão completo. Cabeçalho com a bolinha verde e "último sinal há X", o nome do projeto (ícone de pasta, ou cadeado se privado) e a branch:

```jsx
  const sessionSeconds = (last.at - last.sessionStart) / 1000;

  return (
    <section className="waka-now active" aria-label="Codando agora" aria-live="polite">
      <div className="waka-now-head">
        <span className="waka-now-status">
          <span className="waka-now-dot" aria-hidden="true" />
          Codando agora
        </span>
        <span className="waka-now-ago">último sinal {formatAgo(last.at, now)}</span>
      </div>

      <p className="waka-now-project">
        <span className="waka-now-name">
          {named ? <FiFolder aria-hidden="true" /> : <FiLock aria-hidden="true" />}
          <strong title={projectName}>{projectName}</strong>
        </span>
        {named && last.branch && (
          <span className="waka-now-branch">
            <FiGitBranch aria-hidden="true" />
            {last.branch}
          </span>
        )}
      </p>
```

E uma lista `<ul className="waka-now-meta">` com até quatro itens, cada um condicional: a **linguagem** (com `<span className="waka-dot" style={{ "--lang": languageColor(last.language) }} />`), o **editor** (`FiMonitor`), a **sessão** (`FiClock`, "sessão de {formatDuration(sessionSeconds)} (desde {formatTime(last.sessionStart)})", só se ≥ 60 s) e o **tempo hoje neste projeto** (`FiSun`, só se ≥ 60 s). Feche a `</section>`.

`aria-live="polite"` faz leitores de tela anunciarem as mudanças do cartão sem interromper o usuário.

### 14.4 Encaixando no painel

No `WakaTimeStats.jsx`, importe `CodingNow` e coloque **antes** da barra de ferramentas (ele não depende do período):

```jsx
      {showCodingNow && <CodingNow showProject={showProjects} />}
```

### ✅ Checkpoint 14

Com o VS Code aberto e você digitando, o cartão verde aparece no topo com o projeto, a branch, a linguagem, o editor e a duração da sessão. Pare de digitar por mais de 10 min: ele vira a linha "Parado agora · Última atividade há 12 min em ...". Troque `PUBLIC_PROJECTS` para `["outro-projeto"]`: o seu projeto aparece como "projeto privado", com cadeado.

---

## Peça 15 — Deploy na Vercel

1. Teste o build: `npm run build` e `npm run preview` (o plugin também atende o preview, em `http://localhost:4173`).
2. Suba o projeto para o GitHub. Confira que o `.env.local` **não** foi junto.
3. Em [vercel.com/new](https://vercel.com/new), importe o repositório (preset **Vite**, detectado sozinho).
4. **Antes** de clicar em Deploy, abra **Environment Variables** e cadastre:

| Variável | Obrigatória? | Marcar *Sensitive* |
| --- | :---: | :---: |
| `WAKATIME_ACCESS_TOKEN` | ✅ | ✅ |
| `WAKATIME_REFRESH_TOKEN` | opcional | ✅ |
| `WAKATIME_APP_ID` | opcional | — |
| `WAKATIME_APP_SECRET` | opcional | ✅ |
| `WAKATIME_PUBLIC_PROJECTS` | opcional | — |
| `WAKATIME_USERNAME` | opcional (só sem token) | — |

5. Clique em **Deploy**. A pasta `api/` vira funções automaticamente: `api/wakatime.js` responde em `https://seu-projeto.vercel.app/api/wakatime` e `api/codando.js` em `/api/codando`. Os arquivos com `_` não viram rota.

⚠️ **Erro comum:** cadastrar as variáveis **depois** do deploy e achar que não funcionou. Elas só valem para deploys feitos depois. Vá em **Deployments → ⋯ → Redeploy**.

### ✅ Checkpoint 15

Abra `https://seu-projeto.vercel.app/api/wakatime` (JSON com `"mode": "oauth"`) e `https://seu-projeto.vercel.app/api/codando` (JSON com `active`). Depois abra a página principal no celular: o painel completo aparece.

---

## 🧪 Teste final / checklist

- [ ] `.env.local` existe, está no `.gitignore` e **nenhuma** variável tem prefixo `VITE_`.
- [ ] Procurando por "token" no DevTools → **Sources**, o seu token **não** aparece em lugar nenhum.
- [ ] `/api/wakatime?range=last_7_days` devolve JSON com `mode: "oauth"`.
- [ ] `/api/wakatime?range=qualquer-coisa` cai em `last_7_days` (entrada validada).
- [ ] Os cinco botões de período funcionam; voltar a um período já visto é instantâneo.
- [ ] Sem o `.env.local`, aparece a caixa de erro com a dica de configuração.
- [ ] Barra colorida, ranking, editores/sistemas/categorias, projetos e bibliotecas aparecem.
- [ ] `<WakaTimeStats showProjects={false} />` esconde os projetos **e** o nome no "Codando agora".
- [ ] O cartão "Codando agora" fica verde quando você digita e vira "Parado agora" depois de 10 min.
- [ ] Com a aba em segundo plano, a aba **Network** do DevTools não mostra chamadas a `/api/codando`.
- [ ] O site publicado na Vercel funciona igual ao local.

---

## 🚀 Desafios para ir além

1. **Gráfico por dia:** use o endpoint `GET /users/current/summaries?range=last_7_days` (escopo `read_summaries`) numa nova rota `/api/resumo` e desenhe um gráfico de barras com o tempo de cada dia.
2. **Modo escuro:** crie variáveis CSS alternativas dentro de `@media (prefers-color-scheme: dark)` e um botão para alternar.
3. **Meta diária:** adicione `DAILY_GOAL_HOURS` no config e uma barra de progresso "Hoje: 2 h 10 min de 4 h".
4. **Comparação de períodos:** mostre "+15% em relação aos 7 dias anteriores" no indicador de tempo total.
5. **Só o cartão:** use `<CodingNow />` sozinho no topo de outro projeto seu (um portfólio, por exemplo).
6. **Testes:** escreva testes com **Vitest** para `formatDuration`, `formatPercent`, `sumSeconds` e `sessionStart`.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente / props / children** | Função que desenha um pedaço de tela; dados que ela recebe; o conteúdo entre as tags. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **`useEffect`** | Roda um efeito (buscar dados, timer) depois de desenhar, com limpeza opcional. |
| **Hook personalizado** | Função `useAlgo` que agrupa estado e efeitos para reaproveitar (`useWakaTime`, `useCodingNow`). |
| **fetch / Promise / async-await** | Pedido HTTP; promessa de resultado futuro; jeito legível de esperar essa promessa. |
| **Variável de ambiente** | Configuração (às vezes secreta) fora do código, lida pelo nome. |
| **Prefixo `VITE_`** | Faz a variável ir para o navegador: **nunca** use em segredos. |
| **OAuth / token / escopo** | Protocolo de autorização; o "crachá" emitido; as portas que o crachá abre. |
| **Função serverless** | Código de servidor que roda sob demanda (pasta `api/` na Vercel). |
| **Middleware** | Função que intercepta pedidos no servidor e decide responder ou passar adiante. |
| **CORS** | Regra do navegador que bloqueia chamadas a outros domínios sem autorização. |
| **CDN / `s-maxage`** | Rede de cache da Vercel; por quantos segundos ela guarda a resposta. |
| **Heartbeat** | Sinal que a extensão do WakaTime manda a cada ~2 min enquanto você digita. |
| **Race condition** | Respostas chegando fora de ordem e sobrescrevendo dados mais novos. |

### Referências oficiais

- React: [react.dev](https://react.dev/) (veja "Synchronizing with Effects" e "You Might Not Need an Effect")
- Vite: [vite.dev](https://vite.dev/) · variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode) · plugins: [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- WakaTime, API e autenticação: [wakatime.com/developers](https://wakatime.com/developers)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions) · variáveis: [vercel.com/docs/environment-variables](https://vercel.com/docs/environment-variables)
- MDN, Fetch API: [developer.mozilla.org/docs/Web/API/Fetch_API](https://developer.mozilla.org/docs/Web/API/Fetch_API)
- MDN, CORS: [developer.mozilla.org/docs/Web/HTTP/CORS](https://developer.mozilla.org/docs/Web/HTTP/CORS)
- MDN, Intl: [developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl)
- react-icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)

Bom trabalho! Se todos os checkpoints passaram, você tem um painel igual ao desta pasta e entende cada peça dele, do token guardado no servidor até a bolinha verde do "Codando agora". 🧱⏱️
