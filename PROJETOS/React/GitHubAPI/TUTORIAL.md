# 🧱 Tutorial: construindo o GitHubAPI passo a passo

> Neste tutorial você vai construir, do zero, um **painel do seu perfil no GitHub**: foto e bio, indicadores (repositórios, estrelas, forks, seguidores), o calendário de contribuições com os "quadradinhos verdes", um gráfico das linguagens mais usadas e a lista de repositórios com filtro e ordenação. Tudo lido ao vivo da **GitHub API**, com uma caixa de busca para ver o perfil de qualquer pessoa.

Pense neste projeto como **peças de LEGO**: você começa com a base vazia e encaixa **uma peça de cada vez**. Ao fim de cada peça há um **✅ Checkpoint** para conferir que ela encaixou antes de seguir.

> 💡 **Combinado:** digite o código você mesmo. Cada trecho vem com o *porquê*. Leia, digite, rode, confira. Copiar e colar (ou pedir a uma IA) até funciona, mas você não aprende.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender cada arquivo.
- **Componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`), **`useMemo`** e como criar um **hook personalizado** reaproveitável (`useGitHub`).
- Por que **não chamar a GitHub API direto do navegador** (limite de requisições e segurança do token).
- O que é uma **variável de ambiente** e por que o `GITHUB_TOKEN` **não** pode ter o prefixo `VITE_`.
- Escrever um **mini back-end** que roda dentro do `npm run dev` (plugin do Vite) e, em produção, como **função serverless** na Vercel.
- Consumir uma **API REST** e uma **API GraphQL** com `fetch` e `async/await`, com timeout, tratamento de erros e cache.
- Transformar dados: contar linguagens, somar estrelas, montar um calendário em semanas, calcular sequências de dias.
- Filtrar, ordenar e paginar uma lista no front-end.
- Publicar o projeto na **Vercel**.

---

## 🧰 Pré-requisitos

| O que | Para quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20 ou mais novo** | Rodar o Vite e o npm | [nodejs.org](https://nodejs.org) (LTS). Confira com `node -v`. |
| **Editor de código** | Escrever o código | [VS Code](https://code.visualstudio.com). |
| **Conta no GitHub** | Ter um perfil para mostrar e criar o token | [github.com/signup](https://github.com/signup). |
| **Conhecimento básico** | — | HTML, CSS e JavaScript (funções, objetos, arrays, `import/export`). React você aprende aqui. |

O token do GitHub é **opcional, mas recomendado**. Vamos criá-lo na **Peça 3**, depois de entender por que ele existe.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Criar o projeto Vite + React e limpar o template
Peça 2  → Estilos globais e o "molde" da página (PageLayout)
Peça 3  → Por que um servidor? Token do GitHub e .env.local
Peça 4  → O servidor: api/_github.js (perfil e repositórios) + plugin no vite.config.js
Peça 5  → O servidor: contribuições (GraphQL com token, API pública sem token)
Peça 6  → Configuração, serviço com cache e o hook useGitHub
Peça 7  → O painel com busca + cartão de perfil (GitHubDashboard + GitHubProfileCard)
Peça 8  → Indicadores (GitHubStats)
Peça 9  → Gráfico de linguagens (languageColors + GitHubLanguages)
Peça 10 → Calendário de contribuições (GitHubContributions)
Peça 11 → Repositórios com filtro, ordenação e "Ver mais" (GitHubRepos)
Peça 12 → Deploy na Vercel (api/github.js)
```

Árvore de pastas final (a mesma do projeto pronto):

```text
GitHubAPI/
├── api/
│   ├── _github.js          ← lógica do servidor (fala com o GitHub)
│   └── github.js           ← Vercel Function (produção)
├── public/
│   └── pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/
│   │   │   ├── PageLayout.jsx
│   │   │   └── PageLayout.css
│   │   └── GitHub/
│   │       ├── GitHubDashboard.jsx
│   │       ├── GitHubProfileCard.jsx
│   │       ├── GitHubStats.jsx
│   │       ├── GitHubContributions.jsx
│   │       ├── GitHubLanguages.jsx
│   │       ├── GitHubRepos.jsx
│   │       ├── useGitHub.js
│   │       ├── languageColors.js
│   │       └── GitHub.css
│   ├── config/githubConfig.js
│   ├── services/githubService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local              ← seu token (NÃO vai para o GitHub)
├── index.html
├── package.json
└── vite.config.js
```

O caminho dos dados (volte aqui quando se perder):

```text
 Navegador (React)                     Servidor (/api/github)                GitHub
 ─────────────────                     ──────────────────────                ──────
 GET /api/github?resource=profile ───▶ valida resource e username
     &username=fulano                  GET api.github.com/users/fulano ────▶ (com token, se houver)
                   ◀── JSON resumido ◀──────────────────────────────────────
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto

O **Vite** cria e roda projetos front-end rapidamente, recarregando a página a cada alteração:

```bash
npm create vite@latest GitHubAPI -- --template react
cd GitHubAPI
npm install
npm install react-icons
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | A biblioteca React e a parte que desenha no navegador (já vêm no template). |
| `react-icons` | Ícones como componentes React (inclusive o logo do GitHub, `SiGithub`). |

> 🤔 **Por que nenhuma biblioteca do GitHub (como o Octokit)?** A GitHub API é REST/GraphQL comum. Com `fetch` você enxerga cada pedido, o que é ótimo para aprender.

Confira os scripts do `package.json`:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

### 1.2 Limpando o template

Apague `src/App.css`, `src/assets/react.svg` e `public/vite.svg`. Coloque a logo da PUC Minas (`pucminas-logo.png`) em:

- `public/pucminas-logo.png` → **favicon** (servido como está, em `/pucminas-logo.png`);
- `src/assets/images/pucminas-logo.png` → **importada** pelo React no cabeçalho.

### 1.3 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>GitHub API - React</title>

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

- `<div id="root">` é a caixa vazia onde **o React desenha o app inteiro**.
- O `<script type="module">` carrega o `main.jsx`.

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

`createRoot` transforma a `div#root` na raiz do React e `.render` desenha o `App`. O `<StrictMode>` faz verificações extras em desenvolvimento (e roda efeitos **duas vezes** no `npm run dev`; não se assuste com pedidos duplicados na aba Rede).

### 1.5 Um `App.jsx` provisório

```jsx
function App() {
  return <h1>Olá, GitHub!</h1>;
}

export default App;
```

> 📘 **Conceito: componente.** Um componente React é **uma função que devolve o que aparece na tela**, escrito em **JSX** (um "HTML dentro do JavaScript"). É uma peça de LEGO: você cria peças pequenas e as encaixa. O nome começa com **maiúscula**.

Crie também um `src/index.css` vazio.

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece **"Olá, GitHub!"** e a logo da PUC na aba. Mude o texto, salve e veja a página atualizar sozinha.

---

## Peça 2 — Estilos globais e o molde da página (PageLayout)

### 2.1 O `index.css`

Comece com um **reset** e a paleta da PUC em **variáveis CSS**:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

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

  --radius: 12px;
}
```

(O arquivo final também tem variáveis de sucesso e aviso.) Depois estilize o `body`: centralizado com `display: flex`, fonte Montserrat, fundo `var(--background)`. **Consulte o `src/index.css` do repositório** para o restante (~110 linhas).

### 2.2 O componente `PageLayout`

Todos os projetos desta série usam o mesmo "card" de página. Crie `src/components/PageLayout/PageLayout.jsx`:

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
```

> 📘 **Conceito: props.** São os **parâmetros** de um componente, passados como atributos (`<PageLayout brand="GitHub API" />`) e recebidos num objeto, que desestruturamos.
> - `icon: Icon` renomeia a prop para `Icon`, com maiúscula, porque vamos receber um **componente** e em JSX componentes precisam de maiúscula.
> - `children` é **tudo o que estiver entre a abertura e o fechamento** da tag.
> - `{ }` no JSX = "aqui é JavaScript". `{Icon && <Icon />}` só desenha se `Icon` existir (**renderização condicional**).
> - Em JSX usa-se `className` no lugar de `class`.

Continue com título, conteúdo e rodapé:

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
  </div>
);

export default PageLayout;
```

Crie o `PageLayout.css` com as classes `.page-container`, `.page-hero` (degradê de `--brand-deep` para `--brand`), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. **Consulte o arquivo final no repositório** para os detalhes visuais (~275 linhas).

### 2.3 Usando no App

```jsx
import { SiGithub } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiGithub}
      brand="GitHub API"
      title="Meu perfil no GitHub"
      description="Perfil, contribuições, linguagens e repositórios lidos ao vivo da GitHub API. Busque qualquer usuário para comparar."
    >
      <p>O painel vai aparecer aqui.</p>
    </PageLayout>
  );
}

export default App;
```

`icon={SiGithub}` vai **sem** `< />`: entregamos o componente em si, e o `PageLayout` decide quando desenhá-lo.

### ✅ Checkpoint 2

Você deve ver o card com a faixa azul, a logo da PUC, o logo do GitHub com "GitHub API", o título, a descrição e o parágrafo provisório.

---

## Peça 3 — Por que um servidor? Token e `.env.local`

### 3.1 O problema do limite de requisições

A GitHub API é pública: qualquer um pode pedir `https://api.github.com/users/fulano`. Mas há um **limite**:

| Situação | Limite |
| --- | --- |
| **Sem token** | **60 chamadas por hora, por IP** |
| **Com token** | **5.000 chamadas por hora** |

Numa sala de aula, todo mundo sai pela **mesma internet** (mesmo IP). Com 30 alunos abrindo o painel, as 60 chamadas acabam em segundos. A solução é usar um **token**... mas aí surge outro problema:

> 🤔 **Por que não colocar o token no React?** Tudo o que roda no navegador é **visível** para quem visita: basta abrir o DevTools. Qualquer pessoa copiaria seu token e gastaria sua cota.

**Solução:** o navegador chama uma rota do **próprio site** (`/api/github`), e um pequeno **servidor** fala com o GitHub usando o token, que fica só lá. É o que vamos construir.

### 3.2 Criando o token (fine-grained, só leitura)

1. Abra [github.com/settings/personal-access-tokens](https://github.com/settings/personal-access-tokens) (**Settings → Developer settings → Personal access tokens → Fine-grained tokens**).
2. Clique em **Generate new token** e preencha:
   - **Token name**: `portfolio-github-api`
   - **Expiration**: 90 dias (anote a data para renovar)
   - **Resource owner**: seu usuário
   - **Repository access**: **Public repositories** (só leitura de repositórios públicos)
3. Não marque nenhuma permissão extra. Clique em **Generate token**.
4. **Copie o token agora** (começa com `github_pat_`): o GitHub não mostra de novo.

> ⚠️ **Mesmo só de leitura, o token é secreto**: ele gasta a sua cota da API. Nunca coloque no código nem no GitHub.

### 3.3 Variáveis de ambiente

> 📘 **Conceito: variável de ambiente.** Uma configuração que fica **fora do código** (num arquivo `.env` ou no painel do servidor). Serve para segredos que **não podem ir para o GitHub**.

A regra do Vite:

| Variável | Vai para o navegador? |
| --- | --- |
| Começa com `VITE_` | **Sim**: é escrita dentro do JavaScript que o visitante baixa. |
| Não começa com `VITE_` | **Não**: só o servidor lê. |

Por isso o nome será `GITHUB_TOKEN`, **sem** `VITE_`.

Crie na raiz o `.env.example` (modelo vazio, que **vai** para o GitHub):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# NÃO use o prefixo VITE_: o token é secreto e é lido só no servidor
# (vite.config.js no npm run dev e api/github.js na Vercel).

# Opcional, mas recomendado (aumenta o limite de requisições da API do GitHub).
# Fine-grained token: https://github.com/settings/personal-access-tokens
GITHUB_TOKEN=
```

Copie e preencha com o **seu** token:

```bash
cp .env.example .env.local
```

```properties
GITHUB_TOKEN=github_pat_SEU_TOKEN_AQUI
```

> ⚠️ **Erro comum:** subir o `.env.local`. Confira no `.gitignore` a linha `*.local` (o template do Vite já traz).
>
> ⚠️ **Erro comum 2:** editar o `.env.local` com o servidor ligado. O Vite só o lê **ao iniciar**: `Ctrl+C` e `npm run dev` de novo.

### ✅ Checkpoint 3

Você tem um `.env.example` sem valores e um `.env.local` com o seu `GITHUB_TOKEN`. (Se preferir não criar o token agora, deixe vazio: o projeto funciona, só com o limite menor.)

---

## Peça 4 — O servidor: perfil e repositórios

Toda a lógica do servidor vai num arquivo, `api/_github.js`, usado em dois lugares:
- no `npm run dev`, por um **plugin do Vite** (ainda nesta peça);
- em produção, por uma **função serverless** da Vercel (Peça 12).

> 🤔 **Por que o `_` no nome?** Na Vercel, cada arquivo em `api/` vira uma rota. Arquivos com `_` na frente são **ignorados** como rota: `_github.js` é só uma biblioteca.

Crie a pasta `api/` na **raiz** (fora do `src`) e o arquivo `api/_github.js`.

### 4.1 Constantes

```js
export const GITHUB_PATH = "/api/github";

const API = "https://api.github.com";
const CONTRIBUTIONS_API = "https://github-contributions-api.jogruber.de/v4";
const TIMEOUT_MS = 10_000;

// Usuário do GitHub: letras, números e hífen, até 39 caracteres
const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

const RESOURCES = ["profile", "repos", "contributions"];
```

- `USERNAME_RE` é uma **expressão regular** com as regras de nome de usuário do GitHub: começa com letra ou número, pode ter hífens (mas não dois seguidos nem no fim), até 39 caracteres. O `i` no final ignora maiúsculas/minúsculas.
- `RESOURCES` lista os três "recursos" que a nossa rota vai oferecer.

> 🤔 **Por que validar o nome de usuário?** Ele vai entrar na URL de uma API externa. Se viesse algo como `../../algo`, poderíamos acabar chamando um endereço que não queríamos. **Nunca** coloque dados do usuário numa URL sem validar.

### 4.2 Resposta JSON e erros

```js
const CACHE_OK = "public, max-age=0, s-maxage=600, stale-while-revalidate=3600";

function send(res, status, body, cache = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
}
```

- `req` (*request*) é o pedido que chegou; `res` (*response*) é a resposta que montamos.
- `CACHE_OK` vai para respostas de sucesso: a **CDN da Vercel** (rede de servidores que guarda cópias) mantém a resposta por **10 minutos** (`s-maxage=600`). Assim, cada usuário/recurso gasta no máximo **1 chamada ao GitHub a cada 10 min**, não importa quantas pessoas visitem. `max-age=0` faz o navegador sempre perguntar à CDN; `stale-while-revalidate` deixa a CDN entregar a cópia antiga enquanto busca uma nova.
- Erros usam `no-store` (não queremos guardar um erro em cache).

Um tipo de erro com status HTTP e código curto:

```js
class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
```

> 🤔 **Por que uma classe de erro?** Em vários pontos algo pode falhar. Em vez de responder em cada lugar, **lançamos** um `HttpError` e tratamos tudo **num lugar só**, no fim.

### 4.3 Falando com a GitHub REST API

Os cabeçalhos que o GitHub recomenda:

```js
function githubHeaders(token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "puc-minas-github-api-react",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
```

- `X-GitHub-Api-Version` fixa a versão da API: se o GitHub lançar uma nova, seu código não quebra.
- O GitHub **exige** um `User-Agent` identificando o app.
- O token só entra se existir. É **aqui**, no servidor, que ele é usado.

Agora a função que chama a API e traduz erros:

```js
async function githubRest(path, token) {
  const response = await fetch(`${API}${path}`, {
    headers: githubHeaders(token),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
```

> 📘 **Conceito: `fetch` e `async/await`.** `fetch` faz um pedido HTTP e devolve uma **Promise** (promessa de resposta futura). Numa função `async`, o `await` **espera** a resposta sem travar o resto do programa. `AbortSignal.timeout(10000)` cancela o pedido se o GitHub demorar mais de 10 s.

```js
  if (response.status === 404) {
    throw new HttpError(404, "not_found", "Usuário do GitHub não encontrado.");
  }
  if (response.status === 401) {
    throw new HttpError(401, "invalid_token", "GITHUB_TOKEN inválido ou expirado.");
  }
  if (response.status === 403 || response.status === 429) {
    throw new HttpError(
      429,
      "rate_limited",
      token
        ? "Limite da GitHub API atingido. Tente de novo mais tarde."
        : "Limite de 60 chamadas/hora da GitHub API atingido. Configure o GITHUB_TOKEN."
    );
  }
  if (!response.ok) {
    throw new HttpError(502, "upstream_error", `GitHub respondeu HTTP ${response.status}.`);
  }
  return response.json();
}
```

Repare na mensagem de limite: ela muda conforme existe token ou não, já indicando a solução.

### 4.4 Perfil e repositórios: devolvendo só o necessário

A resposta do GitHub tem dezenas de campos. Vamos **resumir** (normalizar) para o navegador receber só o que a tela usa, já com nomes em *camelCase*:

```js
async function getProfile(username, token) {
  const u = await githubRest(`/users/${username}`, token);
  return {
    login: u.login,
    name: u.name,
    avatarUrl: u.avatar_url,
    htmlUrl: u.html_url,
    bio: u.bio,
    company: u.company,
    location: u.location,
    blog: u.blog,
    publicRepos: u.public_repos,
    followers: u.followers,
    following: u.following,
    createdAt: u.created_at,
  };
}
```

E os repositórios (até 100, do dono, ordenados pelo último *push*):

```js
async function getRepos(username, token) {
  const repos = await githubRest(
    `/users/${username}/repos?per_page=100&sort=pushed&type=owner`,
    token
  );
  return repos.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    htmlUrl: r.html_url,
    homepage: r.homepage || null,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    topics: r.topics ?? [],
    fork: r.fork,
    archived: r.archived,
    pushedAt: r.pushed_at,
  }));
}
```

- `r.homepage || null`: o GitHub às vezes devolve `""`; o `||` transforma em `null`.
- `r.topics ?? []`: o `??` usa `[]` se vier `null`/`undefined`.

> 🤔 **Por que normalizar?** (1) O navegador baixa menos dados. (2) A tela não depende do formato do GitHub: se a API mudar, só este arquivo muda.

### 4.5 O "porteiro": `handleGitHub`

Por enquanto, só perfil e repositórios (a contribuição vem na próxima peça):

```js
const HANDLERS = { profile: getProfile, repos: getRepos };
```

Um "mapa" de recurso → função. Na Peça 5 adicionaremos `contributions`.

```js
export async function handleGitHub(req, res, env = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "method_not_allowed", message: "Use GET." });
  }

  const url = new URL(req.url, "http://localhost");
  const resource = url.searchParams.get("resource");
  const username = String(url.searchParams.get("username") ?? "").trim();

  if (!RESOURCES.includes(resource)) {
    return send(res, 400, { error: "bad_request", message: `resource deve ser: ${RESOURCES.join(", ")}.` });
  }
  if (!USERNAME_RE.test(username)) {
    return send(res, 400, { error: "bad_request", message: "Usuário do GitHub inválido." });
  }
```

Lemos e validamos os parâmetros da URL (`?resource=...&username=...`). Agora o token e a chamada, com **todos** os erros tratados num lugar só:

```js
  const token = String(env.GITHUB_TOKEN ?? "").trim();

  try {
    const data = await HANDLERS[resource](username, token);
    // 10 min no cache da CDN da Vercel: cada usuário/recurso gasta 1 chamada a cada 10 min
    return send(res, 200, data, CACHE_OK);
  } catch (error) {
    if (error instanceof HttpError) {
      return send(res, error.status, { error: error.code, message: error.message });
    }
    console.error("GitHub:", error?.message ?? error);
    return send(res, 504, { error: "timeout", message: "Não foi possível falar com o GitHub agora." });
  }
}
```

- `env` são as variáveis de ambiente, recebidas como **parâmetro**. Isso deixa a função reaproveitável: o Vite passa as do `.env.local`, a Vercel passa `process.env`.
- `HANDLERS[resource](username, token)` escolhe a função pelo nome do recurso e já a chama.
- Um erro que não é `HttpError` geralmente é timeout ou falha de rede: respondemos `504`.

### 4.6 Ligando no Vite com um plugin

O `npm run dev` só serve arquivos do front-end. Para atender `/api/github` localmente, criamos um **plugin**.

> 📘 **Conceito: middleware.** Uma função "no meio do caminho" de cada pedido HTTP: ela olha o endereço e decide responder ou passar adiante (`next()`).

Substitua o `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { GITHUB_PATH, handleGitHub } from "./api/_github.js";

function githubApi(env) {
  const middleware = (req, res, next) => {
    if (new URL(req.url, "http://localhost").pathname !== GITHUB_PATH) return next();
    handleGitHub(req, res, env).catch(next);
  };

  return {
    name: "github-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
```

`configureServer` vale para o `npm run dev`; `configurePreviewServer`, para o `npm run preview`.

> ⚠️ **Erro comum:** escrever `configureServer: (server) => server.middlewares.use(middleware)` (arrow sem chaves). Ela **devolve** um valor, e o Vite interpreta uma função devolvida como "rode depois". Use chaves `{ }`.

```js
export default defineConfig(({ mode }) => {
  // Prefixo "" lê TODAS as variáveis do .env.local, inclusive as sem VITE_.
  // Isso não as expõe: para o navegador continuam indo só as VITE_*.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), githubApi(env)],
  };
});
```

> 🤔 **Por que `loadEnv(..., "")`?** O `vite.config.js` roda **no Node**, não no navegador. Por padrão o `loadEnv` só lê `VITE_*`; com o prefixo `""` lê todas, e entregamos o `GITHUB_TOKEN` ao nosso servidor. O navegador continua sem vê-lo.
>
> ⚠️ **Erro comum:** esquecer o `.js` no import `./api/_github.js`. No Node, a extensão é obrigatória.
>
> 📘 **Conceito: CORS.** O navegador bloqueia, por segurança, que um site chame **outro domínio** sem permissão (a permissão se chama CORS). Como o React chama `/api/github` no **mesmo endereço** do site, não há problema de CORS. E o navegador **nunca** fala com `api.github.com`: quem fala é o servidor.

### ✅ Checkpoint 4

Reinicie o `npm run dev` e abra no navegador (troque pelo seu usuário):

- `http://localhost:5173/api/github?resource=profile&username=SEU_USUARIO` → JSON com seu nome, foto, seguidores...
- `http://localhost:5173/api/github?resource=repos&username=SEU_USUARIO` → lista dos seus repositórios.
- `...?resource=profile&username=-invalido-` → `bad_request`.
- `...?resource=profile&username=um-usuario-que-nao-existe-123456` → `not_found`.

---

## Peça 5 — O servidor: contribuições

O calendário de contribuições (os "quadradinhos verdes") **não existe na API REST**. Há dois caminhos:

| Com token | Sem token |
| --- | --- |
| **GraphQL oficial** do GitHub (`api.github.com/graphql`), que exige autenticação. | Uma **API pública da comunidade** (`github-contributions-api.jogruber.de`), que lê o perfil público. |

> 📘 **Conceito: GraphQL.** Em vez de vários endereços (como na REST), existe **um único endereço** e você envia uma **consulta** dizendo exatamente quais campos quer. Vem só o que você pediu, nem mais nem menos.

No `api/_github.js`, adicione a função (antes do `HANDLERS`):

```js
async function getContributions(username, token) {
  if (token) {
    const query = `
      query ($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks { contributionDays { date contributionCount } }
            }
          }
        }
      }`;
```

A consulta pede: do usuário `$login`, o calendário de contribuições com o total e, para cada semana, os dias (data e quantidade). `$login` é uma **variável** da consulta, enviada separadamente (assim nunca "colamos" texto do usuário dentro da consulta).

```js
    const response = await fetch(`${API}/graphql`, {
      method: "POST",
      headers: { ...githubHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: username } }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 401) {
      throw new HttpError(401, "invalid_token", "GITHUB_TOKEN inválido ou expirado.");
    }
```

GraphQL usa sempre **POST** com um JSON `{ query, variables }`. O `...githubHeaders(token)` copia os cabeçalhos de antes e acrescenta o `Content-Type`.

```js
    const { data } = await response.json();
    const calendar = data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) throw new HttpError(404, "not_found", "Usuário do GitHub não encontrado.");
    return {
      source: "graphql",
      total: calendar.totalContributions,
      days: calendar.weeks.flatMap((w) =>
        w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))
      ),
    };
  }
```

O `flatMap` "achata" a lista de semanas numa lista simples de dias: `[[d1, d2], [d3]]` vira `[d1, d2, d3]`.

E o caminho sem token:

```js
  const response = await fetch(`${CONTRIBUTIONS_API}/${username}?y=last`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new HttpError(502, "upstream_error", "Não foi possível ler as contribuições.");
  }
  const json = await response.json();
  return {
    source: "public",
    total: json.total?.lastYear ?? 0,
    days: (json.contributions ?? []).map((d) => ({ date: d.date, count: d.count })),
  };
}
```

> 🤔 **Por que assim?** Os dois caminhos devolvem **o mesmo formato** (`{ source, total, days: [{ date, count }] }`). Para o front-end, tanto faz de onde vieram os dados. Isso é **normalização** de novo, e é o que permite trocar a fonte sem mexer na tela.

Atualize o mapa de recursos:

```js
const HANDLERS = { profile: getProfile, repos: getRepos, contributions: getContributions };
```

### ✅ Checkpoint 5

Abra `http://localhost:5173/api/github?resource=contributions&username=SEU_USUARIO`. Deve aparecer `source` (`"graphql"` com token ou `"public"` sem), `total` e uma lista `days` com ~365 dias.

---

## Peça 6 — Configuração, serviço com cache e o hook `useGitHub`

### 6.1 `src/config/githubConfig.js`

```js
const GITHUB_CONFIG = {
  // Seu usuário do GitHub (troque pelo seu!)
  USERNAME: "SEU_USUARIO_DO_GITHUB",

  API_PATH: "/api/github",

  // Quantos repositórios aparecem antes do botão "Ver mais"
  REPOS_PER_PAGE: 6,

  // Esconde forks e repositórios arquivados da lista e das estatísticas
  HIDE_FORKS: true,
  HIDE_ARCHIVED: false,

  // Quantas linguagens aparecem no gráfico
  MAX_LANGUAGES: 8,

  // Mostra a caixa de busca para ver outro usuário
  ALLOW_SEARCH: true,
};

export default GITHUB_CONFIG;
```

Repare: **nenhum token aqui**. Este arquivo vai para o navegador.

### 6.2 `src/services/githubService.js`

Componentes cuidam da **tela**; a conversa com o servidor fica no **serviço**.

```js
import GITHUB_CONFIG from "../config/githubConfig";

export class GitHubError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

// Cache por usuário + recurso: trocar de usuário e voltar não repete a chamada
const cache = new Map();
```

A função de requisição começa olhando o cache:

```js
async function request(resource, username) {
  const key = `${resource}:${username.toLowerCase()}`;
  if (cache.has(key)) return cache.get(key);
```

E então cria uma **promessa** com o pedido de verdade, usando uma função `async` que é chamada na hora (`(async () => { ... })()`):

```js
  const promise = (async () => {
    let response;
    try {
      const params = new URLSearchParams({ resource, username });
      response = await fetch(`${GITHUB_CONFIG.API_PATH}?${params}`);
    } catch {
      throw new GitHubError("network", "Sem conexão com o servidor.");
    }

    // Sem a função (ex.: site estático sem /api), a rota devolve o index.html
    if (!response.headers.get("content-type")?.includes("application/json")) {
      throw new GitHubError(
        "no_api",
        "A rota /api/github não existe aqui. Rode com npm run dev ou publique na Vercel."
      );
    }

    const body = await response.json();
    if (!response.ok) {
      throw new GitHubError(body.error ?? "error", body.message ?? `HTTP ${response.status}`);
    }
    return body;
  })();
```

- `URLSearchParams` monta `resource=profile&username=fulano`, cuidando de caracteres especiais.
- O `fetch` só cai no `catch` quando **a rede** falha; respostas 400/500 são checadas com `response.ok`.

> ⚠️ **Erro comum:** publicar num hospedeiro estático (como GitHub Pages). Lá não existe servidor, e `/api/github` devolve a página HTML. Por isso checamos o `content-type` antes de ler JSON.

Guarde a promessa no cache e, se ela falhar, apague:

```js
  cache.set(key, promise);
  // Se der erro, limpa o cache para a próxima tentativa
  promise.catch(() => cache.delete(key));
  return promise;
}

export const fetchProfile = (username) => request("profile", username);
export const fetchRepos = (username) => request("repos", username);
export const fetchContributions = (username) => request("contributions", username);
```

> 🤔 **Por que guardar a *promessa* e não o resultado?** Vários componentes vão pedir os repositórios do mesmo usuário **ao mesmo tempo** (estatísticas, linguagens e lista). Como todos recebem **a mesma promessa**, sai **um único pedido**. E, se der erro, apagamos para a próxima tentativa buscar de novo.

### 6.3 O hook personalizado `useGitHub`

> 📘 **Conceito: estado (`useState`).** Memória que o React guarda para o componente. `useState(inicial)` devolve `[valor, setValor]`; chamar `setValor` faz o React **redesenhar** o componente.
>
> 📘 **Conceito: `useEffect`.** Roda **efeitos colaterais** (como buscar dados) **depois** de desenhar. O segundo argumento é a **lista de dependências**: o efeito roda de novo quando algo dela muda. A função que o efeito devolve é a **limpeza**.
>
> 📘 **Conceito: hook personalizado.** Uma função `useAlgo` que usa outros hooks, para **reaproveitar lógica** entre componentes.

Todos os nossos componentes fazem a mesma coisa: "chame esta função de busca para este usuário e me diga se está carregando, pronto ou com erro". Vamos escrever isso **uma vez só**. Crie `src/components/GitHub/useGitHub.js`:

```js
import { useEffect, useState } from "react";
import GITHUB_CONFIG from "../../config/githubConfig";

export default function useGitHub(fetcher, username) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });

  useEffect(() => {
    if (!username) return;
    let active = true;
    setState({ status: "loading", data: null, error: null });

    fetcher(username)
      .then((data) => active && setState({ status: "ready", data, error: null }))
      .catch((error) => active && setState({ status: "error", data: null, error }));

    return () => {
      active = false;
    };
  }, [fetcher, username]);

  return state;
}
```

- O hook recebe **qual função** usar (`fetchProfile`, `fetchRepos`...) e **qual usuário**. Uso: `useGitHub(fetchProfile, "fulano")`.
- `[fetcher, username]`: se o usuário mudar, busca de novo.
- `active` evita uma **condição de corrida**: se o efeito antigo for "limpo" (o componente saiu da tela ou o usuário mudou), uma resposta atrasada é ignorada em vez de sobrescrever o estado.

> ⚠️ **Erro comum:** passar uma função criada na hora, como `useGitHub((u) => fetchRepos(u), user)`. Ela seria uma função **nova** a cada desenho, e o efeito rodaria **sem parar** (está na lista de dependências). Passe sempre a função importada, que é sempre a mesma.

No mesmo arquivo, adicione funções de formatação compartilhadas:

```js
// Formatação compartilhada pelos componentes (pt-BR)
export const formatNumber = (value = 0) => new Intl.NumberFormat("pt-BR").format(value);

export const formatCompact = (value = 0) =>
  new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(value);

export function formatDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return new Intl.DateTimeFormat("pt-BR", options).format(date);
}
```

- `Intl.NumberFormat("pt-BR")` escreve `1.234` (ponto no milhar). O `formatCompact` escreve `1,2 mil`.

> ⚠️ **Erro comum (fuso horário):** `new Date("2026-03-10")` é interpretado como **meia-noite em UTC**, que no Brasil (UTC-3) é **21h do dia 9**! Por isso, quando a data tem só 10 caracteres (`AAAA-MM-DD`), acrescentamos `T12:00:00` (meio-dia no horário local), e ela nunca "volta" um dia.

E o filtro de repositórios visíveis, usado em várias contas:

```js
// Repositórios que entram nas contas e na lista (sem forks/arquivados, se configurado)
export const visibleRepos = (repos = []) =>
  repos.filter(
    (repo) =>
      !(GITHUB_CONFIG.HIDE_FORKS && repo.fork) &&
      !(GITHUB_CONFIG.HIDE_ARCHIVED && repo.archived)
  );
```

### ✅ Checkpoint 6

No console do navegador (F12), com o site aberto:

```js
const s = await import("/src/services/githubService.js");
await Promise.all([s.fetchRepos("SEU_USUARIO"), s.fetchRepos("SEU_USUARIO")]);
```

Os dois resultados aparecem, mas na aba **Rede** só **um** pedido a `/api/github` saiu. É o cache de promessas funcionando.

---

## Peça 7 — O painel com busca e o cartão de perfil

### 7.1 `GitHubProfileCard.jsx`

Crie `src/components/GitHub/GitHubProfileCard.jsx`:

```jsx
import { FiCalendar, FiExternalLink, FiLink, FiMapPin, FiUsers } from "react-icons/fi";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { fetchProfile } from "../../services/githubService";
import useGitHub, { formatDate, formatNumber } from "./useGitHub";
import "./GitHub.css";

// Garante o https:// no link do site (o GitHub devolve "meusite.dev" às vezes)
const toUrl = (blog) => (/^https?:\/\//i.test(blog) ? blog : `https://${blog}`);
```

O começo do componente mostra o poder do hook: **uma linha** para buscar os dados, e três estados possíveis:

```jsx
export default function GitHubProfileCard({ username }) {
  const { status, data: profile, error } = useGitHub(fetchProfile, username);

  if (status === "loading") return <div className="gh-card gh-skeleton gh-skeleton-profile" />;
  if (status === "error") return <GitHubMessage error={error} />;
```

- `data: profile` **renomeia** `data` para `profile` na desestruturação.
- Enquanto carrega, desenhamos um **esqueleto** (um bloco cinza animado com o tamanho do cartão), que evita a página "pular" quando os dados chegam.

O cabeçalho com foto, nome e botão:

```jsx
  return (
    <section className="gh-card gh-profile">
      <img
        className="gh-avatar"
        src={profile.avatarUrl}
        alt={`Foto de ${profile.name ?? profile.login}`}
        width="112"
        height="112"
      />

      <div className="gh-profile-body">
        <div className="gh-profile-head">
          <div>
            <h2>{profile.name ?? profile.login}</h2>
            <span className="gh-login">@{profile.login}</span>
          </div>
          <a className="gh-button" href={profile.htmlUrl} target="_blank" rel="noopener noreferrer">
            Ver no GitHub <FiExternalLink aria-hidden="true" />
          </a>
        </div>

        {profile.bio && <p className="gh-bio">{profile.bio}</p>}
```

- `profile.name ?? profile.login`: nem todo mundo preenche o nome; nesse caso, mostramos o login.
- `rel="noopener noreferrer"` é boa prática de segurança em links `target="_blank"`.

A lista de informações, cada uma só aparecendo se existir:

```jsx
        <ul className="gh-meta">
          {profile.company && (
            <li>
              <HiOutlineBuildingOffice2 aria-hidden="true" /> {profile.company}
            </li>
          )}
          {profile.location && (
            <li>
              <FiMapPin aria-hidden="true" /> {profile.location}
            </li>
          )}
          {profile.blog && (
            <li>
              <FiLink aria-hidden="true" />
              <a href={toUrl(profile.blog)} target="_blank" rel="noopener noreferrer">
                {profile.blog.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </a>
            </li>
          )}
          <li>
            <FiUsers aria-hidden="true" />
            <strong>{formatNumber(profile.followers)}</strong> seguidores ·{" "}
            <strong>{formatNumber(profile.following)}</strong> seguindo
          </li>
          <li>
            <FiCalendar aria-hidden="true" /> No GitHub desde{" "}
            {formatDate(profile.createdAt, { month: "long", year: "numeric" })}
          </li>
        </ul>
      </div>
    </section>
  );
}
```

`{" "}` força um espaço em JSX, que costuma "comer" espaços em quebras de linha.

### 7.2 A caixa de erro compartilhada

No mesmo arquivo, **exporte** um componente de erro que outros componentes também poderão usar:

```jsx
export function GitHubMessage({ error }) {
  const hint = {
    rate_limited: "Crie o GITHUB_TOKEN no .env.local (veja o README) e reinicie o npm run dev.",
    invalid_token: "Gere um novo token em github.com/settings/personal-access-tokens.",
    no_api: "As funções da pasta api/ só rodam no npm run dev ou na Vercel.",
  }[error?.code];

  return (
    <div className="gh-message" role="alert">
      <strong>{error?.message ?? "Não foi possível carregar os dados do GitHub."}</strong>
      {hint && <span>{hint}</span>}
    </div>
  );
}
```

O truque `{ ... }[error?.code]` funciona como um dicionário: pega a dica correspondente ao código do erro (ou `undefined`, e aí nada aparece).

> 💡 Um arquivo pode ter **um** `export default` e **vários** exports com nome. Importa-se assim: `import GitHubProfileCard, { GitHubMessage } from "./GitHubProfileCard"`.

### 7.3 O `GitHubDashboard.jsx` com busca

Crie `src/components/GitHub/GitHubDashboard.jsx`:

```jsx
import { useState } from "react";
import { FiSearch } from "react-icons/fi";
import GITHUB_CONFIG from "../../config/githubConfig";
import GitHubProfileCard from "./GitHubProfileCard";
import "./GitHub.css";

export default function GitHubDashboard({ username: initial = GITHUB_CONFIG.USERNAME }) {
  const [username, setUsername] = useState(initial);
  const [input, setInput] = useState(initial);
```

Dois estados diferentes, por quê?
- `input` é o que está **sendo digitado** (muda a cada tecla).
- `username` é o usuário **buscado** (só muda ao clicar em Buscar).

Se usássemos um só, o painel faria uma busca a cada letra digitada!

```jsx
  const handleSubmit = (event) => {
    event.preventDefault();
    const value = input.trim().replace(/^@/, "");
    if (value) setUsername(value);
  };
```

`event.preventDefault()` impede o `<form>` de recarregar a página. O `replace(/^@/, "")` aceita que a pessoa digite `@fulano`.

O formulário de busca, com um **input controlado**:

```jsx
  return (
    <div className="gh">
      {GITHUB_CONFIG.ALLOW_SEARCH && (
        <form className="gh-search" onSubmit={handleSubmit} role="search">
          <FiSearch className="gh-search-icon" aria-hidden="true" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Usuário do GitHub"
            aria-label="Usuário do GitHub"
            autoComplete="off"
            spellCheck="false"
          />
          <button type="submit">Buscar</button>
        </form>
      )}
```

> 📘 **Conceito: input controlado.** O valor do campo vem do **estado** (`value={input}`) e cada tecla atualiza o estado (`onChange`). Assim o React é "dono" do que está digitado.

E as seções (por enquanto, só o perfil):

```jsx
      {/* key={username}: ao trocar de usuário, tudo recomeça do zero */}
      <div key={username} className="gh-sections">
        <GitHubProfileCard username={username} />
      </div>
    </div>
  );
}
```

> 🤔 **O truque do `key={username}`:** quando a `key` de um elemento muda, o React **descarta** tudo o que estava dentro dele (inclusive os estados dos filhos) e cria do zero. Assim, ao buscar outro usuário, filtros, ordenação e "Ver mais" da lista de repositórios voltam ao padrão automaticamente, sem precisarmos "resetar" cada estado à mão.

### 7.4 O CSS

Crie `src/components/GitHub/GitHub.css` (~860 linhas, quase todo visual). As classes que você vai usar ao longo do tutorial: `.gh`, `.gh-search`, `.gh-search-icon`, `.gh-sections`, `.gh-card`, `.gh-card-head`, `.gh-card-note`, `.gh-light`, `.gh-skeleton` (com animação `@keyframes` de brilho), `.gh-skeleton-profile`, `.gh-skeleton-block`, `.gh-message`, `.gh-profile`, `.gh-avatar`, `.gh-profile-body`, `.gh-profile-head`, `.gh-login`, `.gh-button`, `.gh-bio`, `.gh-meta`, `.gh-kpis`, `.gh-kpi`, `.gh-kpi-label`, `.gh-kpi-value`, `.gh-kpi-note`, `.gh-stack`, `.gh-legend`, `.gh-legend-name`, `.gh-legend-value`, `.gh-dot`, `.gh-empty`, `.gh-heatmap-scroll`, `.gh-heatmap`, `.gh-heatmap-month`, `.gh-heatmap-weekdays`, `.gh-heatmap-week`, `.gh-cell` (com `.empty`, `.l0` a `.l4`), `.gh-heatmap-footer`, `.gh-streaks`, `.gh-scale`, `.gh-repos`, `.gh-repos-head`, `.gh-filters`, `.gh-repo-grid`, `.gh-repo`, `.gh-repo-title`, `.gh-repo-home`, `.gh-repo-desc`, `.gh-topics`, `.gh-repo-footer`, `.gh-repo-date`, `.gh-repos-actions` e `.gh-link`. **Consulte o arquivo final no repositório** e vá adicionando conforme os componentes aparecem; nas próximas peças destacamos as partes conceitualmente importantes.

No `App.jsx`, troque o parágrafo provisório:

```jsx
import GitHubDashboard from "./components/GitHub/GitHubDashboard";
// ...
      <GitHubDashboard />
```

### ✅ Checkpoint 7

Aparece a caixa de busca e o **cartão do seu perfil** (foto, nome, @login, bio, empresa, local, site, seguidores, "No GitHub desde..."). Busque `torvalds` e veja o perfil trocar. Busque `um-usuario-que-nao-existe-123456` e veja a caixa de erro.

---

## Peça 8 — Indicadores (GitHubStats)

Quatro "cartõezinhos" com números: repositórios, estrelas, forks e seguidores. Crie `src/components/GitHub/GitHubStats.jsx`:

```jsx
import { FiBookOpen, FiGitBranch, FiStar, FiUsers } from "react-icons/fi";
import { fetchProfile, fetchRepos } from "../../services/githubService";
import useGitHub, { formatNumber, visibleRepos } from "./useGitHub";
import "./GitHub.css";

export default function GitHubStats({ username }) {
  const profile = useGitHub(fetchProfile, username);
  const repos = useGitHub(fetchRepos, username);
```

Este componente usa o hook **duas vezes**, com fontes diferentes. Graças ao cache do serviço, o perfil **não** é buscado de novo (o `GitHubProfileCard` já pediu).

Enquanto qualquer um carrega, quatro esqueletos; se algum falhar, não mostra nada (o cartão de perfil já mostra o erro):

```jsx
  if (profile.status === "loading" || repos.status === "loading") {
    return (
      <ul className="gh-kpis">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="gh-kpi gh-skeleton" />
        ))}
      </ul>
    );
  }
  if (profile.status === "error" || repos.status === "error") return null;
```

> ⚠️ **Erro comum:** esquecer o `key` ao usar `.map` em JSX. O React precisa de uma chave **única e estável** por item. Aqui, numa lista fixa de 4 esqueletos, o índice serve; em listas que mudam, use um `id`.

As contas, com `reduce` (que "acumula" um valor percorrendo a lista):

```jsx
  const list = visibleRepos(repos.data);
  const stars = list.reduce((sum, repo) => sum + repo.stars, 0);
  const forks = list.reduce((sum, repo) => sum + repo.forks, 0);
  const mostStarred = [...list].sort((a, b) => b.stars - a.stars)[0];
```

`[...list]` cria uma **cópia** antes do `sort` (que altera o array original). Nunca altere dados que vieram de outro lugar (aqui, do cache!).

Os indicadores como **dados**, não como JSX repetido:

```jsx
  const items = [
    {
      icon: FiBookOpen,
      label: "Repositórios",
      value: formatNumber(profile.data.publicRepos),
      note: "públicos",
    },
    {
      icon: FiStar,
      label: "Estrelas",
      value: formatNumber(stars),
      note: mostStarred ? `mais estrelado: ${mostStarred.name}` : null,
    },
    { icon: FiGitBranch, label: "Forks", value: formatNumber(forks), note: "dos seus repositórios" },
    {
      icon: FiUsers,
      label: "Seguidores",
      value: formatNumber(profile.data.followers),
      note: `seguindo ${formatNumber(profile.data.following)}`,
    },
  ];
```

E um único `.map` desenha os quatro:

```jsx
  return (
    <ul className="gh-kpis">
      {items.map(({ icon: Icon, label, value, note }) => (
        <li key={label} className="gh-kpi">
          <span className="gh-kpi-label">
            <Icon aria-hidden="true" /> {label}
          </span>
          <span className="gh-kpi-value">{value}</span>
          {note && (
            <span className="gh-kpi-note" title={note}>
              {note}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
```

> 🤔 **Por que dados + `.map`?** Para acrescentar um quinto indicador, basta uma linha no array. É o mesmo truque do `icon: Icon` do `PageLayout`: um componente guardado num objeto e desenhado depois.

No `GitHubDashboard`, importe e adicione `<GitHubStats username={username} />` logo abaixo do cartão de perfil.

### ✅ Checkpoint 8

Abaixo do perfil aparecem quatro cartões: **Repositórios**, **Estrelas** (com "mais estrelado: ..."), **Forks** e **Seguidores**. Na aba **Rede**, confira que o perfil foi pedido uma única vez.

---

## Peça 9 — Gráfico de linguagens

### 9.1 `languageColors.js`: uma cor para cada linguagem

Crie `src/components/GitHub/languageColors.js` com um objeto que mapeia o nome da linguagem para a cor oficial do GitHub (as do GitHub Linguist):

```js
const LANGUAGE_COLORS = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Java: "#b07219",
  "C++": "#f34b7d",
  "C#": "#178600",
  HTML: "#e34c26",
  CSS: "#663399",
  // ...
};
```

O arquivo final tem umas 50 linguagens (Kotlin, Go, Rust, PHP, Ruby, Swift, Dart, Vue, Shell, Jupyter Notebook etc.); **consulte o repositório** para a lista completa.

E se aparecer uma linguagem que não está na lista? Geramos uma cor **a partir do nome**:

```js
// Cor estável a partir do nome (a mesma linguagem sempre recebe a mesma cor)
function colorFromName(name) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `hsl(${Math.abs(hash) % 360}, 55%, 50%)`;
}

export const languageColor = (name) => LANGUAGE_COLORS[name] ?? colorFromName(name);
```

> 🤔 **O que é esse "hash"?** Uma conta que transforma o texto num número, sempre o **mesmo número para o mesmo texto**. Usamos esse número (entre 0 e 359) como o **matiz** de uma cor `hsl`. Resultado: "Zig" sempre terá a mesma cor, em qualquer visita, sem precisar cadastrá-la. O `| 0` mantém o número como inteiro de 32 bits (evita números gigantes).

### 9.2 `GitHubLanguages.jsx`

Crie o componente:

```jsx
import GITHUB_CONFIG from "../../config/githubConfig";
import { fetchRepos } from "../../services/githubService";
import { languageColor } from "./languageColors";
import useGitHub, { visibleRepos } from "./useGitHub";
import "./GitHub.css";

const percent = (value) =>
  new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 }).format(value);

export default function GitHubLanguages({ username }) {
  const { status, data } = useGitHub(fetchRepos, username);

  if (status === "loading") return <div className="gh-card gh-skeleton gh-skeleton-block" />;
  if (status === "error") return null;
```

Agora a transformação de dados. Primeiro, **contar** quantos repositórios usam cada linguagem:

```jsx
  // { Java: 9, Python: 3, ... }
  const counts = {};
  for (const repo of visibleRepos(data)) {
    if (repo.language) counts[repo.language] = (counts[repo.language] ?? 0) + 1;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
```

Depois, transformar o objeto numa **lista ordenada** com fatia e cor:

```jsx
  const languages = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count, share: count / total, color: languageColor(name) }));
```

`Object.entries` vira `[["Java", 9], ["Python", 3]]`; ordenamos pelo número (decrescente) e montamos objetos.

Mostramos as `MAX_LANGUAGES` primeiras e juntamos o resto em "Outras":

```jsx
  const top = languages.slice(0, GITHUB_CONFIG.MAX_LANGUAGES);
  const rest = languages.slice(GITHUB_CONFIG.MAX_LANGUAGES);
  if (rest.length) {
    const count = rest.reduce((sum, l) => sum + l.count, 0);
    top.push({ name: `Outras (${rest.length})`, count, share: count / total, color: "#cbd5e1" });
  }
```

> 🤔 **"Linguagem principal" e não bytes:** a API REST devolve **uma** linguagem por repositório. Para saber os bytes de cada linguagem, precisaríamos de uma chamada extra **por repositório** (dezenas de chamadas). Contar a principal é bom o suficiente e gasta zero chamadas extras.

O gráfico: uma **barra empilhada** feita só com CSS flexbox:

```jsx
  return (
    <section className="gh-card">
      <div className="gh-card-head">
        <h3>Linguagens</h3>
        <span className="gh-card-note">linguagem principal de {total} repositórios</span>
      </div>

      {total === 0 ? (
        <p className="gh-empty">Nenhum repositório com linguagem definida.</p>
      ) : (
        <>
          <div className="gh-stack" aria-hidden="true">
            {top.map((lang) => (
              <span
                key={lang.name}
                style={{ flexGrow: lang.count, background: lang.color }}
                title={`${lang.name}: ${lang.count}`}
              />
            ))}
          </div>
```

> 🤔 **O truque do `flexGrow`:** o `.gh-stack` é um `display: flex`. Cada pedaço recebe `flex-grow` igual à sua contagem: um pedaço com 9 cresce 3 vezes mais que um com 3. O navegador faz a proporção sozinho, sem calcularmos larguras. Em JSX, `style` recebe um **objeto** (chaves duplas) com nomes em camelCase.

E a legenda:

```jsx
          <ul className="gh-legend">
            {top.map((lang) => (
              <li key={lang.name}>
                <span className="gh-dot" style={{ background: lang.color }} aria-hidden="true" />
                <span className="gh-legend-name">{lang.name}</span>
                <span className="gh-legend-value">
                  {lang.count} · {percent(lang.share)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
```

`<> ... </>` é um **Fragment**: agrupa elementos sem criar tag extra.

Adicione `<GitHubLanguages username={username} />` no `GitHubDashboard` (o projeto final o coloca **depois** das contribuições; por enquanto, coloque após os indicadores e reordene na próxima peça).

### ✅ Checkpoint 9

Aparece o cartão **Linguagens** com a barra colorida proporcional e a legenda com contagens e porcentagens. Busque um usuário com muitas linguagens e veja o item "Outras (N)".

---

## Peça 10 — O calendário de contribuições

A peça mais interessante de lógica. Crie `src/components/GitHub/GitHubContributions.jsx`:

```jsx
import { fetchContributions } from "../../services/githubService";
import useGitHub, { formatDate, formatNumber } from "./useGitHub";
import "./GitHub.css";

const WEEKDAYS = ["", "seg", "", "qua", "", "sex", ""];
```

Os rótulos dos dias da semana (de domingo a sábado), mostrando só alguns, como no GitHub.

Vamos escrever quatro funções **puras** (recebem dados e devolvem dados, sem React), fora do componente.

### 10.1 Níveis de cor (0 a 4)

Os quadradinhos têm 5 tons de verde. Para decidir o tom, usamos **quartis**, como o GitHub:

```jsx
// Nível de cor (0 a 4) por quartis dos dias com contribuição, como no GitHub
function levelsFor(days) {
  const counts = days.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => counts[Math.floor((counts.length - 1) * p)] ?? 0;
  const [q1, q2, q3] = [q(0.25), q(0.5), q(0.75)];
  return (count) => {
    if (count === 0) return 0;
    if (count <= q1) return 1;
    if (count <= q2) return 2;
    if (count <= q3) return 3;
    return 4;
  };
}
```

> 🤔 **Por que quartis?** Se usássemos números fixos ("mais de 10 = verde escuro"), quem faz 2 commits por dia teria tudo clarinho, e quem faz 50 teria tudo escuro. Com quartis, a escala se **adapta** a cada pessoa: os 25% dias mais fracos ficam no nível 1, e assim por diante.
>
> 💡 Repare que `levelsFor` **devolve uma função**. Calculamos os quartis uma vez e depois perguntamos `level(5)`, `level(12)`... para cada dia.

### 10.2 Sequências de dias

```jsx
// Maior sequência de dias seguidos e sequência atual (até hoje ou ontem)
function streaks(days) {
  let longest = 0;
  let run = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
```

Percorremos os dias contando a sequência (`run`); um dia sem contribuição zera a contagem. Guardamos a maior.

```jsx
  let current = 0;
  let i = days.length - 1;
  if (days[i]?.count === 0) i -= 1; // hoje ainda sem contribuição não quebra a sequência
  for (; i >= 0 && days[i].count > 0; i -= 1) current += 1;
  return { longest, current };
}
```

A sequência **atual** é contada de trás para frente. Se hoje ainda não teve contribuição, começamos de ontem: o dia ainda não acabou!

### 10.3 Agrupando em semanas (colunas)

O calendário é uma grade: **cada coluna é uma semana**, de domingo (em cima) a sábado (embaixo).

```jsx
// Agrupa os dias em semanas (colunas), começando no domingo
function toWeeks(days) {
  const weeks = [];
  const firstWeekday = new Date(`${days[0].date}T12:00:00`).getDay();
  let week = Array(firstWeekday).fill(null);
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);
  return weeks;
}
```

> 🤔 Se o primeiro dia for uma quarta (`getDay()` = 3), a primeira coluna começa com **3 espaços vazios** (`null`) para domingo, segunda e terça. Assim cada dia cai na linha certa. Lembra do `T12:00:00`? Ele evita o problema de fuso horário.

### 10.4 Rótulos dos meses

```jsx
// Rótulo do mês na coluna em que o mês começa
function monthLabels(weeks) {
  let lastMonth = null;
  return weeks.map((week) => {
    const first = week.find(Boolean);
    const month = first ? new Date(`${first.date}T12:00:00`).getMonth() : null;
    if (month === null || month === lastMonth) return "";
    lastMonth = month;
    return new Intl.DateTimeFormat("pt-BR", { month: "short" })
      .format(new Date(`${first.date}T12:00:00`))
      .replace(".", "");
  });
}
```

Para cada semana, pegamos o primeiro dia real (`find(Boolean)` pula os `null`). Se o mês mudou em relação à coluna anterior, escrevemos o nome curto ("jan", "fev"...); senão, vazio.

### 10.5 O componente

```jsx
export default function GitHubContributions({ username }) {
  const { status, data } = useGitHub(fetchContributions, username);

  if (status === "loading") return <div className="gh-card gh-skeleton gh-skeleton-block" />;
  if (status === "error" || !data?.days?.length) return null;

  const days = data.days;
  const level = levelsFor(days);
  const weeks = toWeeks(days);
  const months = monthLabels(weeks);
  const { longest, current } = streaks(days);
  const best = days.reduce((a, b) => (b.count > a.count ? b : a), days[0]);
```

Repare como o componente ficou simples: toda a lógica difícil está nas funções puras, fáceis de testar separadamente.

O cabeçalho:

```jsx
  return (
    <section className="gh-card">
      <div className="gh-card-head">
        <h3>
          {formatNumber(data.total)} contribuições <span className="gh-light">no último ano</span>
        </h3>
        <span className="gh-card-note">
          {formatDate(days[0].date)} – {formatDate(days.at(-1).date)}
        </span>
      </div>
```

`days.at(-1)` pega o **último** elemento do array.

Agora a grade. Ela é um **CSS Grid** cujo número de colunas depende de quantas semanas existem. Passamos isso ao CSS por uma **variável CSS inline**:

```jsx
      <div className="gh-heatmap-scroll">
        <div className="gh-heatmap" style={{ "--weeks": weeks.length }}>
          <span />
          {months.map((label, i) => (
            <span key={`m${i}`} className="gh-heatmap-month">
              {label}
            </span>
          ))}
```

E no `GitHub.css`, a grade usa essa variável:

```css
.gh-heatmap {
  display: grid;
  grid-template-columns: 28px repeat(var(--weeks), 13px);
  grid-template-rows: auto auto;
  column-gap: 3px;
  row-gap: 4px;
  width: max-content;
  margin: 0 auto;
}
```

> 🤔 **Variável CSS vinda do React:** `style={{ "--weeks": 53 }}` cria a variável no elemento, e o CSS a usa em `repeat(var(--weeks), 13px)`. É uma ponte elegante entre JavaScript e CSS. A primeira coluna (28px) é para os rótulos dos dias; a primeira linha, para os meses (o `<span />` vazio ocupa o canto).

A coluna dos dias da semana e as semanas:

```jsx
          <div className="gh-heatmap-weekdays" aria-hidden="true">
            {WEEKDAYS.map((label, i) => (
              <span key={i}>{label}</span>
            ))}
          </div>

          {weeks.map((week, w) => (
            <div key={w} className="gh-heatmap-week">
              {Array.from({ length: 7 }, (_, d) => {
                const day = week[d];
                if (!day) return <span key={d} className="gh-cell empty" />;
                const label = `${day.count} ${day.count === 1 ? "contribuição" : "contribuições"} em ${formatDate(day.date)}`;
                return (
                  <span
                    key={d}
                    className={`gh-cell l${level(day.count)}`}
                    title={label}
                    aria-label={label}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
```

- `Array.from({ length: 7 }, (_, d) => ...)` cria sempre 7 células por coluna (a última semana pode estar incompleta).
- A classe `l0`...`l4` escolhe o tom de verde (no CSS: `.gh-cell.l1 { background: var(--gh-l1); }` etc.).
- `title` mostra a dica ao passar o mouse; `aria-label` lê a informação para leitores de tela.

Por fim, o rodapé com as sequências e a escala:

```jsx
      <div className="gh-heatmap-footer">
        <ul className="gh-streaks">
          <li>
            <strong>{current}</strong> {current === 1 ? "dia" : "dias"} seguidos agora
          </li>
          <li>
            <strong>{longest}</strong> dias na maior sequência
          </li>
          <li>
            <strong>{best.count}</strong> no melhor dia ({formatDate(best.date)})
          </li>
        </ul>

        <div className="gh-scale" aria-hidden="true">
          menos
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="gh-cell l${l}" />
          ))}
          mais
        </div>
      </div>
    </section>
  );
}
```

> ⚠️ **Pegadinha proposital!** Olhe a classe da escala: `className="gh-cell l${l}"` com **aspas comuns** não interpola nada (vira literalmente o texto `l${l}`). Corrija para uma **template string** com crases: ``className={`gh-cell l${l}`}``. Esse é um dos erros mais comuns em JSX.

No `GitHubDashboard`, importe e organize as seções na ordem final:

```jsx
      <div key={username} className="gh-sections">
        <GitHubProfileCard username={username} />
        <GitHubStats username={username} />
        <GitHubContributions username={username} />
        <GitHubLanguages username={username} />
        {/* GitHubRepos virá na próxima peça */}
      </div>
```

### ✅ Checkpoint 10

Aparece o calendário com ~53 colunas, os meses em cima, "seg/qua/sex" à esquerda e os quadradinhos em 5 tons. Passe o mouse num quadradinho: "3 contribuições em 10 de mar. de 2026". Embaixo: sequência atual, maior sequência e melhor dia. No celular, a grade rola na horizontal (`.gh-heatmap-scroll` tem `overflow-x: auto`).

---

## Peça 11 — Repositórios com filtro, ordenação e "Ver mais"

Crie `src/components/GitHub/GitHubRepos.jsx`:

```jsx
import { useMemo, useState } from "react";
import { FiExternalLink, FiGitBranch, FiGlobe, FiStar } from "react-icons/fi";
import GITHUB_CONFIG from "../../config/githubConfig";
import { fetchRepos } from "../../services/githubService";
import { languageColor } from "./languageColors";
import useGitHub, { formatDate, formatNumber, visibleRepos } from "./useGitHub";
import "./GitHub.css";
```

### 11.1 As ordenações como dados

```jsx
const SORTS = {
  pushed: { label: "Atualizados", compare: (a, b) => b.pushedAt.localeCompare(a.pushedAt) },
  stars: { label: "Mais estrelas", compare: (a, b) => b.stars - a.stars },
  name: { label: "Nome (A–Z)", compare: (a, b) => a.name.localeCompare(b.name) },
};
```

Cada opção tem um rótulo (para o `<select>`) e uma **função de comparação** (para o `sort`). As datas do GitHub vêm no formato ISO (`2026-03-10T14:00:00Z`), que pode ser comparado como texto.

### 11.2 Estados e valores derivados

```jsx
export default function GitHubRepos({ username }) {
  const { status, data } = useGitHub(fetchRepos, username);
  const [sort, setSort] = useState("pushed");
  const [language, setLanguage] = useState("");
  const [limit, setLimit] = useState(GITHUB_CONFIG.REPOS_PER_PAGE);

  const repos = useMemo(() => visibleRepos(data ?? []), [data]);
  const languages = useMemo(
    () => [...new Set(repos.map((r) => r.language).filter(Boolean))].sort(),
    [repos]
  );
```

> 📘 **Conceito: `useMemo`.** **Memoriza** o resultado de um cálculo e só refaz quando algo da lista de dependências muda. Aqui, a lista de linguagens só é recalculada quando os repositórios mudam, e não a cada clique num filtro.
>
> `new Set(...)` remove repetidos; `[...set]` volta a ser array; `.filter(Boolean)` tira os `null` (repositórios sem linguagem).
>
> ⚠️ Os hooks (`useState`, `useMemo`) vêm **antes** dos `return` antecipados abaixo. As **regras dos hooks** exigem que eles sejam chamados sempre, na mesma ordem, em todo desenho.

```jsx
  if (status === "loading") return <div className="gh-card gh-skeleton gh-skeleton-block" />;
  if (status === "error") return null;

  const filtered = repos
    .filter((repo) => !language || repo.language === language)
    .sort(SORTS[sort].compare);
  const shown = filtered.slice(0, limit);
```

Filtrar → ordenar → cortar. Um encadeamento simples que faz o filtro, a ordenação e a paginação.

> 💡 Aqui podemos usar `.sort()` direto porque o `.filter()` já criou um array **novo** (não estamos alterando os dados do cache).

### 11.3 Os filtros (selects controlados)

```jsx
  return (
    <section className="gh-repos">
      <div className="gh-repos-head">
        <h3>Repositórios</h3>

        <div className="gh-filters">
          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Linguagem">
            <option value="">Todas as linguagens</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar por">
            {Object.entries(SORTS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
```

Mudar um `<select>` chama o `set...`, o componente redesenha, e `filtered`/`shown` são recalculados. Sem nenhum código de "atualizar a lista": **a tela é uma função do estado**.

### 11.4 Os cards dos repositórios

```jsx
      {shown.length === 0 ? (
        <p className="gh-empty">Nenhum repositório encontrado.</p>
      ) : (
        <ul className="gh-repo-grid">
          {shown.map((repo) => (
            <li key={repo.id} className="gh-repo">
              <div className="gh-repo-title">
                <a href={repo.htmlUrl} target="_blank" rel="noopener noreferrer">
                  {repo.name}
                </a>
                {repo.homepage && (
                  <a
                    className="gh-repo-home"
                    href={repo.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Site do projeto ${repo.name}`}
                    title="Site do projeto"
                  >
                    <FiGlobe aria-hidden="true" />
                  </a>
                )}
              </div>

              <p className="gh-repo-desc">{repo.description ?? "Sem descrição."}</p>
```

Os tópicos (até 3):

```jsx
              {repo.topics.length > 0 && (
                <ul className="gh-topics">
                  {repo.topics.slice(0, 3).map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              )}
```

> ⚠️ **Erro comum:** escrever `{repo.topics.length && <ul>...}`. Quando o tamanho é `0`, o React **desenha o número 0** na tela. Compare explicitamente: `length > 0`.

O rodapé do card:

```jsx
              <div className="gh-repo-footer">
                {repo.language && (
                  <span>
                    <span className="gh-dot" style={{ background: languageColor(repo.language) }} />
                    {repo.language}
                  </span>
                )}
                <span title="Estrelas">
                  <FiStar aria-hidden="true" /> {formatNumber(repo.stars)}
                </span>
                <span title="Forks">
                  <FiGitBranch aria-hidden="true" /> {formatNumber(repo.forks)}
                </span>
                <span className="gh-repo-date">{formatDate(repo.pushedAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
```

### 11.5 "Ver mais"

```jsx
      <div className="gh-repos-actions">
        {limit < filtered.length && (
          <button type="button" className="gh-button" onClick={() => setLimit((n) => n + GITHUB_CONFIG.REPOS_PER_PAGE)}>
            Ver mais ({filtered.length - limit})
          </button>
        )}
        <a
          className="gh-link"
          href={`https://github.com/${username}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Todos no GitHub <FiExternalLink aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
```

- `setLimit((n) => n + 6)` é a **forma funcional** do setter: recebe o valor atual. É a forma segura quando o novo valor depende do anterior.
- `onClick={() => ...}`: passamos uma **função**. Escrever `onClick={setLimit(...)}` executaria na hora de desenhar.

Adicione `<GitHubRepos username={username} />` como última seção do `GitHubDashboard`.

### ✅ Checkpoint 11

Aparecem 6 cards de repositórios. Teste:
- filtrar por uma linguagem (a lista e o contador do "Ver mais" mudam);
- ordenar por **Mais estrelas** e **Nome (A–Z)**;
- clicar em **Ver mais (N)** até acabar;
- buscar outro usuário e ver os filtros **voltarem ao padrão** (é o `key={username}` do Dashboard em ação!).

---

## Peça 12 — Deploy na Vercel

### 12.1 A função serverless `api/github.js`

> 📘 **Conceito: função serverless.** Em vez de manter um servidor ligado 24 h, você escreve **uma função** que a plataforma executa **só quando chega um pedido**. Na Vercel, cada arquivo em `api/` vira uma rota: `api/github.js` responde em `/api/github`.

Crie `api/github.js`. Ele é minúsculo, porque toda a lógica já está no `_github.js`:

```js
// Vercel Function: GET /api/github?resource=profile|repos|contributions&username=...
// Lê GITHUB_TOKEN das Environment Variables da Vercel (opcional, mas recomendado).
import { handleGitHub } from "./_github.js";

export default function handler(req, res) {
  return handleGitHub(req, res, process.env);
}
```

> 🤔 **Por que assim?** Agora fica claro por que `env` era um **parâmetro** do `handleGitHub`: no `npm run dev`, o Vite passa as variáveis do `.env.local`; na Vercel, passamos `process.env`. **O mesmo código** roda nos dois lugares.

### 12.2 Publicando

1. Suba o projeto para o GitHub (confira com `git status` que o `.env.local` **não** está na lista).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório (preset **Vite**).
3. Abra **Environment Variables** e cadastre:

   | Key | Value |
   | --- | --- |
   | `GITHUB_TOKEN` | seu `github_pat_...` |

4. Clique em **Deploy**.

> ⚠️ **Na Vercel o token é ainda mais importante:** sem ele, todas as chamadas saem dos IPs da Vercel, compartilhados com milhares de outros sites, e o limite de 60/hora acaba quase na hora.
>
> ⚠️ **Erro comum:** cadastrar o token **depois** do deploy e não ver efeito. Vá em **Deployments → ⋯ → Redeploy**.
>
> 💡 Lembre de **renovar o token** antes da data de expiração que você escolheu, e atualizar a variável na Vercel.

### ✅ Checkpoint 12

Abra `https://seu-projeto.vercel.app`: o painel carrega com seu perfil. Recarregue algumas vezes: graças ao `s-maxage=600`, as respostas vêm da CDN (veja o cabeçalho `x-vercel-cache: HIT` na aba Rede).

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre o card com a faixa azul, logo da PUC e logo do GitHub.
- [ ] `/api/github?resource=profile&username=SEU_USUARIO` devolve JSON resumido.
- [ ] Usuário inválido → `bad_request`; inexistente → `not_found`.
- [ ] `resource=contributions` devolve `source`, `total` e `days`.
- [ ] Cartão de perfil com foto, nome, bio, seguidores e "No GitHub desde".
- [ ] Quatro indicadores com valores corretos (o perfil é buscado uma vez só).
- [ ] Calendário com meses, dias da semana, 5 tons, dicas no mouse e sequências.
- [ ] Gráfico de linguagens proporcional, com legenda e "Outras".
- [ ] Repositórios: filtro por linguagem, 3 ordenações e "Ver mais".
- [ ] A busca troca o usuário e reseta filtros e paginação.
- [ ] O `GITHUB_TOKEN` não tem `VITE_` e o `.env.local` **não** está no GitHub.
- [ ] O deploy na Vercel funciona com a variável cadastrada.

---

## 🚀 Desafios para ir além

1. **Comparar dois usuários:** coloque dois `GitHubDashboard` lado a lado, cada um com o seu `username`. O cache do serviço e o hook já cuidam do resto.
2. **Linguagens por bytes:** crie um recurso `languages` no servidor que chama `/repos/{dono}/{repo}/languages` para os 10 repositórios mais recentes e soma os bytes. Pense no custo em chamadas e no cache.
3. **Busca com sugestões:** use `GET /search/users?q=...` no servidor para sugerir usuários enquanto a pessoa digita (dica: espere 300 ms sem digitar antes de buscar, o famoso *debounce*).
4. **Filtro por tópico:** transforme os tópicos dos cards em botões que filtram a lista.
5. **Tema escuro:** use `@media (prefers-color-scheme: dark)` e redefina as variáveis CSS, inclusive os 5 tons do calendário (`--gh-l1` a `--gh-l4`).
6. **Testes das funções puras:** instale o [Vitest](https://vitest.dev) e escreva testes para `streaks`, `toWeeks` e `levelsFor` (exporte-as primeiro).

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve JSX; uma peça de LEGO da interface. |
| **Props** | Parâmetros passados do componente pai para o filho. |
| **Estado (`useState`)** | Memória do componente; ao mudar, a tela é redesenhada. |
| **`useEffect`** | Roda efeitos colaterais depois de desenhar; a função devolvida faz a limpeza. |
| **`useMemo`** | Memoriza um cálculo até suas dependências mudarem. |
| **Hook personalizado** | Função `useAlgo` que agrupa hooks para reaproveitar lógica. |
| **`key`** | Identidade de um elemento para o React; trocá-la recria o elemento do zero. |
| **Variável de ambiente** | Configuração fora do código; `VITE_*` vai para o navegador, o resto não. |
| **Rate limit** | Limite de chamadas que uma API aceita num período. |
| **REST x GraphQL** | Vários endereços fixos x um endereço com consultas que escolhem os campos. |
| **Middleware** | Função no meio do caminho de um pedido HTTP, que responde ou passa adiante. |
| **Função serverless** | Função executada sob demanda pela plataforma, sem servidor ligado o tempo todo. |
| **CORS** | Regra do navegador que controla chamadas entre domínios diferentes. |
| **CDN** | Rede de servidores que guarda cópias das respostas perto dos visitantes. |

**Documentação oficial:**

- React: [react.dev/learn](https://react.dev/learn) · hooks personalizados: [react.dev/learn/reusing-logic-with-custom-hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) · `key` para resetar estado: [react.dev/learn/preserving-and-resetting-state](https://react.dev/learn/preserving-and-resetting-state)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode) · API de plugins: [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- GitHub REST API: [docs.github.com/rest](https://docs.github.com/pt/rest) · usuários: [docs.github.com/rest/users/users](https://docs.github.com/pt/rest/users/users) · repositórios: [docs.github.com/rest/repos/repos](https://docs.github.com/pt/rest/repos/repos) · limites: [docs.github.com/rest/using-the-rest-api/rate-limits-for-the-rest-api](https://docs.github.com/pt/rest/using-the-rest-api/rate-limits-for-the-rest-api)
- GitHub GraphQL API: [docs.github.com/graphql](https://docs.github.com/pt/graphql) · tokens fine-grained: [docs.github.com/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- API pública de contribuições: [github.com/grubersjoe/github-contributions-api](https://github.com/grubersjoe/github-contributions-api)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions) · cache na CDN: [vercel.com/docs/edge-network/caching](https://vercel.com/docs/edge-network/caching)
- MDN: [Fetch API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API) · [Intl.NumberFormat](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) · [CSS Grid](https://developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)

Parabéns! 🎉 Você encaixou todas as peças e construiu um painel completo do GitHub, com servidor, cache, GraphQL e visualizações feitas à mão, pronto para o seu portfólio.
