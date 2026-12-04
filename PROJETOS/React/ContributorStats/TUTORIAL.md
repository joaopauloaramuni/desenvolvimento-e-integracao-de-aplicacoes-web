# 🧱 Tutorial: construindo o ContributorStats passo a passo

> Neste tutorial você vai construir, do zero, um painel em **React + Vite** que analisa um repositório do GitHub e mostra **quem mais contribuiu**: commits, linhas inseridas e deletadas, impacto líquido, branches não mergeadas, produtividade do grupo e tipos de arquivo. Tudo isso protegendo o token do GitHub em um pequeno servidor.

Pense neste projeto como uma caixa de **peças de LEGO**. Você não vai receber o castelo pronto: vai encaixar **uma peça de cada vez**, conferindo a cada passo se ela ficou firme (os **✅ Checkpoints**). No final, você terá exatamente o projeto que está nesta pasta.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar. Errar um nome e descobrir o porquê ensina mais do que dez trechos colados.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e organizar as pastas como um projeto profissional.
- Escrever **componentes**, passar **props** e usar `children`.
- Guardar dados na tela com **estado** (`useState`) e reagir a mudanças com **efeitos** (`useEffect`).
- Criar seu próprio **hook** (`useContributorStats`) para tirar a lógica de dentro do componente.
- Separar a **regra de negócio** (pasta `src/core`, sem React) da **interface** (pasta `src/components`).
- Chamar APIs com `fetch` + `async/await`, inclusive a **API REST** e a **API GraphQL** do GitHub.
- Proteger um **token secreto** com uma **função serverless** (Vercel Function) e um middleware no Vite.
- **Cancelar** operações longas com `AbortController` e mostrar **progresso**.
- Gerar **CSV** e **PDF** só com recursos do navegador.
- Publicar na **Vercel** com variáveis de ambiente.

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
| --- | --- | --- |
| **Node.js 20 ou superior** | Rodar o Vite e o npm | [nodejs.org](https://nodejs.org/) (versão LTS). Confira com `node -v` |
| **Editor de código** | Escrever o projeto | [VS Code](https://code.visualstudio.com/) é uma ótima opção |
| **Conta no GitHub** | Gerar o token e ter repositórios para analisar | [github.com](https://github.com/) |
| **Token do GitHub (PAT)** | Ler todas as branches e repositórios privados | Veja abaixo |
| **Conta na Vercel** (opcional) | Publicar o site no final | [vercel.com](https://vercel.com/) (entre com o GitHub) |

### 🔑 Como criar o seu token do GitHub

1. Abra [github.com/settings/personal-access-tokens](https://github.com/settings/personal-access-tokens) e clique em **Generate new token** (tipo *fine-grained*).
2. **Repository access**: escolha os repositórios que você quer analisar (ou **All repositories**).
3. **Permissions → Repository permissions → Contents: Read-only**.
4. Clique em **Generate token** e **copie agora** (ele começa com `github_pat_` e não aparece de novo).

> ⚠️ **Erro comum:** colocar o token direto no código ou subir para o GitHub. O token é como a senha da sua conta. O GitHub detecta tokens publicados e os revoga na hora. Neste tutorial ele vai ficar num arquivo `.env.local`, que **nunca** vai para o repositório.

---

## 🗺️ Mapa das peças

Estas são as peças, na ordem em que você vai encaixá-las:

```text
Peça 1  ─ Projeto do zero (Vite + React + react-icons)
Peça 2  ─ Visual base: index.html, index.css e o componente PageLayout
Peça 3  ─ Configuração central (contributorStatsConfig.js)
Peça 4  ─ O "porteiro" do token: api/_github.js + vite.config.js
Peça 5  ─ Regra de negócio I: exceções e interpretação da URL
Peça 6  ─ Regra de negócio II: modelos (Contributor, AnalysisResult)
Peça 7  ─ Cliente do navegador: services/githubClient.js
Peça 8  ─ Ranking: ranking.js
Peça 9  ─ O caso de uso: service.js (analyzeRepository)
Peça 10 ─ O hook useContributorStats (estado, progresso, cancelamento)
Peça 11 ─ Formulário e barra de status (AnalysisForm + ContributorStats)
Peça 12 ─ Indicadores (format.js + ContributorStatCards)
Peça 13 ─ Tabela do ranking (RankingTable)
Peça 14 ─ Exportar CSV (exporter.js + atalho Ctrl+E)
Peça 15 ─ Gráfico Top 10 só com CSS (TopContributorsChart)
Peça 16 ─ Abas e log de execução (ExecutionLog)
Peça 17 ─ Título do trabalho e Exportar PDF (AnalysisHeader)
Peça 18 ─ Aba Produtividade (productivity.js + painéis)
Peça 19 ─ Abas Tipos de arquivo (fileTypes.js + FileTypesPanel)
Peça 20 ─ Deploy na Vercel
```

E esta é a árvore de pastas que você terá no final:

```text
ContributorStats/
├── api/
│   ├── _github.js          ← fala com o GitHub usando o token (servidor)
│   └── github.js           ← Vercel Function: GET /api/github
├── public/
│   └── pucminas-logo.png   ← favicon
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/     ← PageLayout.jsx + PageLayout.css
│   │   └── ContributorStats/
│   │       ├── ContributorStats.jsx  ← painel completo (junta tudo)
│   │       ├── useContributorStats.js← hook: análise, progresso, cancelamento
│   │       ├── AnalysisForm.jsx · AnalysisHeader.jsx · ContributorStatCards.jsx
│   │       ├── RankingTable.jsx · TopContributorsChart.jsx · ExecutionLog.jsx
│   │       ├── ProductivityPanel.jsx · AttentionList.jsx · ParticipationChart.jsx
│   │       ├── WeeklyHeatmap.jsx · WorkHoursHeatmap.jsx · ProductivityTable.jsx
│   │       ├── FileTypesPanel.jsx · format.js · ContributorStats.css
│   ├── core/               ← regra de negócio (NÃO usa React)
│   │   ├── exceptions.js · repoUrl.js · models.js · ranking.js
│   │   ├── service.js · exporter.js · productivity.js · fileTypes.js
│   │   └── index.js
│   ├── config/contributorStatsConfig.js
│   ├── services/githubClient.js
│   ├── App.jsx · main.jsx · index.css
├── .env.example · .env.local (só na sua máquina) · .gitignore
├── index.html · package.json · vite.config.js
```

E como as peças conversam entre si:

```text
 Navegador (React)                          Servidor (Vite no dev / Vercel em produção)
 ─────────────────                          ───────────────────────────────────────────
 Componentes  ──usa──▶  hook  ──chama──▶  core/service.js
                                             │
                                             ▼
                                   services/githubClient.js
                                             │  fetch("/api/github?resource=...")
                                             ▼
                                   api/_github.js  ── + GITHUB_TOKEN ──▶ api.github.com
```

---

## Peça 1 — Criando o projeto do zero

Abra o terminal na pasta onde você guarda seus projetos e rode:

```bash
npm create vite@latest ContributorStats -- --template react
cd ContributorStats
npm install
```

O que aconteceu:

- `npm create vite@latest` baixa o **criador de projetos do Vite**. O **Vite** é a ferramenta que roda seu projeto em desenvolvimento (com recarregamento instantâneo) e gera a versão final otimizada.
- `--template react` pede o modelo com **React** em JavaScript.
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

Agora instale a única biblioteca extra do projeto:

```bash
npm install react-icons
```

| Dependência | Para que serve |
| --- | --- |
| `react` | A biblioteca que monta a interface em **componentes** |
| `react-dom` | Coloca os componentes React dentro da página HTML |
| `react-icons` | Milhares de ícones (Feather, Simple Icons...) como componentes React |
| `vite` + `@vitejs/plugin-react` | Servidor de desenvolvimento e build (dependências de desenvolvimento) |
| `oxlint` | Verifica erros comuns no código (`npm run lint`) |

> 🤔 **Por que assim?** Este projeto **não usa** biblioteca de gráficos nem de requisições (como axios). Os gráficos e mapas de calor são feitos com CSS, e as chamadas com o `fetch` nativo. Menos dependências = menos coisas para quebrar e mais coisas que você entende de verdade.

Confira se o seu `package.json` ficou parecido com este (as versões podem variar um pouco):

```json
{
  "name": "contributor-stats",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-icons": "^5.7.0"
  }
}
```

### Limpando o template

O Vite cria uma página de demonstração (o contador com o logo girando). Vamos limpar:

1. Apague `src/App.css` e o conteúdo da pasta `src/assets` (vamos colocar a nossa imagem lá).
2. Crie as pastas que vamos usar:

```bash
mkdir -p api src/components src/core src/config src/services src/assets/images
```

3. Coloque a logo da PUC Minas (`pucminas-logo.png`) em `public/` **e** em `src/assets/images/`.

Abra o `.gitignore` criado pelo Vite e confira se ele já ignora `node_modules`, `dist` e arquivos `*.local` (é aí que o `.env.local` fica protegido). Se não tiver, acrescente:

```text
node_modules
dist
*.local
```

### ✅ Checkpoint

```bash
npm run dev
```

Abra `http://localhost:5173`. Ainda aparece a página do Vite (ou um erro porque apagamos o `App.css`, tudo bem). O importante é o servidor subir. Pare com `Ctrl+C` quando quiser.

---

## Peça 2 — O visual base: `index.html`, `index.css` e o `PageLayout`

### 2.1 O `index.html`

O `index.html` é a única página HTML do projeto. O React desenha tudo dentro da `<div id="root">`. Substitua o conteúdo por:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>GitHub Contributor Stats - React</title>
```

- `lang="pt-BR"` ajuda leitores de tela e o corretor do navegador.
- O ícone vem de `/pucminas-logo.png`: tudo que está em `public/` é servido na raiz do site.

Logo abaixo, ainda no `<head>`, carregue a fonte **Montserrat** do Google Fonts e feche o documento:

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

O `<script type="module" src="/src/main.jsx">` é a porta de entrada do JavaScript.

### 2.2 O `main.jsx`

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

- `createRoot(...)` diz ao React: "desenhe dentro da div `root`".
- `<StrictMode>` é um modo de desenvolvimento que faz verificações extras. Ele executa alguns efeitos **duas vezes** de propósito, para revelar bugs. Não se assuste se vir um log repetido no console.

### 2.3 O `index.css` (variáveis de cor)

Em vez de espalhar `#005380` pelo CSS inteiro, criamos **variáveis CSS** no `:root`. Comece assim:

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
  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --surface: #ffffff;
  --error-background: #fef2f2;
  --error-text: #b91c1c;
  --success-text: #2e7d32;
}
```

Depois, defina o `body` com a fonte Montserrat, o fundo `var(--background)` e o texto `var(--foreground)`. O arquivo final tem também cores de aviso (`--warning-*`) e alguns estilos de foco; consulte `src/index.css` no repositório para os detalhes.

> 🤔 **Por que assim?** Se um dia a cor da marca mudar, você troca **uma linha**. E qualquer componente pode usar `var(--brand)`.

### 2.4 Seu primeiro componente: `PageLayout`

Um **componente** é uma função JavaScript que devolve um pedaço de tela (escrito em **JSX**, uma mistura de HTML com JS). Pense nele como uma peça de LEGO reaproveitável.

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
```

Vamos destrinchar:

- **Props** são os "parâmetros" de um componente. Quem usa o `PageLayout` escreve `<PageLayout brand="..." title="...">`, e a função recebe um objeto `{ brand, title, ... }`.
- `icon: Icon` renomeia a prop `icon` para `Icon` com letra maiúscula. No JSX, **tag com maiúscula = componente**; com minúscula = tag HTML. Por isso precisamos do `I` maiúsculo para escrever `<Icon />`.
- `{Icon && <Icon ... />}` só desenha o ícone se ele foi passado (o `&&` funciona como um "se").
- `className` em vez de `class`: no JSX, `class` é palavra reservada do JavaScript.

Complete o componente com o título, o conteúdo e o rodapé:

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

- `children` é uma prop especial: é **tudo que fica entre** `<PageLayout>` e `</PageLayout>`. É assim que o layout "embrulha" qualquer conteúdo.

Crie `PageLayout.css` ao lado com as classes `.page-container` (card centralizado, `max-width`, sombra), `.page-hero` (faixa azul em gradiente com `var(--brand)`), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. O visual exato está em `src/components/PageLayout/PageLayout.css` no repositório; o importante aqui é entender que **cada componente tem seu próprio CSS**, importado no topo do `.jsx`.

### 2.5 O `App.jsx`

```jsx
import { SiGithub } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiGithub}
      brand="Contributor Stats"
      title="Ranking de colaboradores"
      description="Quem mais contribuiu para um repositório do GitHub: commits, linhas inseridas e deletadas e impacto líquido, considerando todas as branches (não só a main)."
    >
      <p>Em breve: o painel de análise.</p>
    </PageLayout>
  );
}

export default App;
```

Repare: passamos o **componente** `SiGithub` (sem `< />`) para a prop `icon`. Quem desenha é o `PageLayout`.

### ✅ Checkpoint

`npm run dev` → você deve ver o card com a faixa azul, a logo da PUC, o ícone do GitHub com "Contributor Stats", o título e o texto "Em breve: o painel de análise.".

---

## Peça 3 — A configuração central

Números "mágicos" espalhados pelo código são difíceis de achar e mudar. Vamos juntar todos num lugar só. Crie `src/config/contributorStatsConfig.js`:

```js
const CONTRIBUTOR_STATS_CONFIG = {
  // Rota do próprio site que fala com o GitHub (ver api/_github.js)
  API_PATH: "/api/github",

  // Repositório usado como exemplo quando a página abre
  DEFAULT_REPO_URL: "https://github.com/dono/repositorio",

  // Commits por página no GraphQL (máx. 100)
  GRAPHQL_PAGE_SIZE: 100,

  // Polling do /stats/contributors (a API responde 202 enquanto calcula)
  MAX_TRIES: 6,
  WAIT_TIME: 10, // segundos entre tentativas

  // Nº de requisições simultâneas
  MAX_WORKERS: 8,
```

Troque `DEFAULT_REPO_URL` por um repositório seu (no projeto original é o repositório de um grupo de alunos da disciplina).

Continue com as opções que aparecem marcadas na tela e os limites das abas que virão depois:

```js
  FILE_TYPES_MAX_COMMITS: 3000,
  DEFAULT_IGNORE_GENERATED: true,

  DEFAULT_ALL_BRANCHES: true,
  DEFAULT_INCLUDE_MERGES: false,
  DEFAULT_EXACT_DATES: true,

  // Aba "Produtividade"
  DEFAULT_PERIOD_START: "", // "AAAA-MM-DD"
  DEFAULT_DEADLINE: "",
  DEFAULT_MEMBERS: "",
  DEFAULT_IGNORE_BOTS: true,
  LARGE_COMMIT_LINES: 1000,
  FINAL_STRETCH_DAYS: 3,
  INACTIVE_DAYS: 14,
  MIN_MESSAGE_LENGTH: 8,
};

export default CONTRIBUTOR_STATS_CONFIG;
```

> ⚠️ **Erro comum:** colocar o token aqui. Este arquivo vai para o navegador e para o GitHub. O token mora **só no servidor**, como você verá na próxima peça.

---

## Peça 4 — O "porteiro" do token: `api/_github.js` e `vite.config.js`

Esta é a peça mais importante para entender a arquitetura.

### 4.1 Por que não chamar o GitHub direto do navegador?

- Para analisar **todas as branches**, usamos a **API GraphQL** do GitHub, que **exige token**.
- Repositórios **privados** também exigem token.
- Tudo que vai para o navegador **qualquer visitante consegue ler** (é só abrir o DevTools). Se o token estiver no JavaScript da página, ele vazou.

A solução: o navegador chama uma rota do **próprio site**, `/api/github`. Quem recebe essa chamada é um pequeno código que roda **no servidor**, acrescenta o token e repassa ao GitHub. É como um **porteiro**: você pede ao porteiro, e só ele tem a chave.

> 📘 **Função serverless:** é uma função que roda no servidor da Vercel só quando alguém a chama. Você não precisa manter um servidor ligado. Na Vercel, todo arquivo dentro de `api/` vira uma rota (`api/github.js` → `/api/github`).

> 📘 **CORS:** o navegador, por segurança, restringe chamadas a outros domínios. Como o navegador chama `/api/github` do **mesmo** site, não há problema de CORS: quem fala com `api.github.com` é o servidor.

### 4.2 Variáveis de ambiente: `.env.example` e `.env.local`

Uma **variável de ambiente** é um valor que o programa lê do "ambiente" onde roda, e não do código. É o lugar certo para segredos.

Crie `.env.example` (este **vai** para o GitHub, como modelo, sem o valor real):

```properties
# Copie este arquivo para .env.local e preencha (o .env.local NÃO vai para o GitHub)
GITHUB_TOKEN=github_pat_xxxxxxxxxxxxxxxxxxxxxx

# Opcional: donos permitidos (usuários/organizações), separados por vírgula
GITHUB_ALLOWED_OWNERS=
```

Agora crie o seu `.env.local` a partir dele e cole **o seu** token:

```bash
cp .env.example .env.local
```

```properties
GITHUB_TOKEN=SEU_TOKEN_AQUI
GITHUB_ALLOWED_OWNERS=
```

> 🤔 **Por que não `VITE_GITHUB_TOKEN`?** No Vite, toda variável que começa com `VITE_` é **embutida no JavaScript do navegador**. Sem o prefixo, ela fica disponível só para o código do servidor. É exatamente o que queremos.

> 🛡️ `GITHUB_ALLOWED_OWNERS` limita quais donos de repositório o servidor aceita. Se o site for público e o seu token enxergar repositórios privados, sem esse filtro **qualquer visitante** poderia analisá-los.

### 4.3 O esqueleto do `api/_github.js`

O nome começa com `_` de propósito: a Vercel **não** transforma arquivos com `_` em rota. Ele é só um módulo com a lógica, reaproveitado por dois "atendentes" (o Vite no dev e a Vercel em produção).

Crie `api/_github.js` e comece pelas constantes:

```js
export const GITHUB_PATH = "/api/github";

const API = "https://api.github.com";
const GRAPHQL_URL = "https://api.github.com/graphql";
const API_VERSION = "2022-11-28";
const TIMEOUT_MS = 30_000;

// Nomes válidos de usuário/organização e de repositório no GitHub
const NAME_RE = /^[A-Za-z0-9_.-]+$/;
const AUTHOR_RE = /^[A-Za-z0-9_.-]+(\[bot\])?$/;
const OID_RE = /^[0-9a-f]{40}$/i;

const RESOURCES = ["status", "stats", "last-commit", "branches", "history", "commits", "commit", "readme"];
```

- `RESOURCES` é a **lista fechada** do que a rota aceita. A rota não é uma "porta aberta" para qualquer consulta com o seu token.
- As expressões regulares (`RE`) validam os parâmetros: nome de repositório, login de autor e SHA de commit (40 caracteres hexadecimais).

Agora, uma função para responder em JSON (funciona igual na Vercel e no Vite, porque os dois usam o mesmo objeto `res` do Node):

```js
function send(res, status, body, cache = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
}
```

E o **coração** da rota, o `handleGitHub`. Por enquanto, só com o recurso `status`:

```js
export async function handleGitHub(req, res, env = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "method_not_allowed", message: "Use GET." });
  }

  const url = new URL(req.url, "http://localhost");
  const resource = url.searchParams.get("resource");
  if (!RESOURCES.includes(resource)) {
    return send(res, 400, { error: "bad_request", message: `resource deve ser: ${RESOURCES.join(", ")}.` });
  }

  const token = String(env.GITHUB_TOKEN ?? "").trim();
  const allowedOwners = String(env.GITHUB_ALLOWED_OWNERS ?? "")
    .split(",")
    .map((o) => o.trim().toLowerCase())
    .filter(Boolean);

  // O navegador pergunta SE há token (sem nunca recebê-lo)
  if (resource === "status") {
    return send(res, 200, { hasToken: Boolean(token), restrictedOwners: allowedOwners.length > 0 });
  }
  // (os outros recursos entram aqui nas próximas etapas)
}
```

Repare no `env`: a função **recebe** as variáveis de ambiente como parâmetro. Assim o mesmo código funciona com `process.env` (Vercel) ou com o objeto que o Vite carrega do `.env.local`.

### 4.4 Ligando o porteiro no `npm run dev`: `vite.config.js`

No desenvolvimento não existe Vercel. Então ensinamos o próprio servidor do Vite a atender `/api/github`, criando um **plugin** com um **middleware** (um "desvio" que intercepta certas requisições):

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

- Se o caminho **não** é `/api/github`, `next()` deixa o Vite seguir normalmente (servir a página, os arquivos...).
- `configureServer` vale para `npm run dev`; `configurePreviewServer`, para `npm run preview`.

E a exportação da configuração:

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

### 4.5 O atendente da Vercel: `api/github.js`

```js
import { handleGitHub } from "./_github.js";

export default function handler(req, res) {
  return handleGitHub(req, res, process.env);
}
```

Só isso. Na Vercel, `process.env` contém as variáveis cadastradas no painel.

### ✅ Checkpoint

Reinicie o `npm run dev` (o `.env.local` só é lido na inicialização) e abra no navegador:

`http://localhost:5173/api/github?resource=status`

Você deve ver `{"hasToken":true,"restrictedOwners":false}`. Teste também `?resource=xyz`: deve vir o erro `400` com a lista de recursos válidos.

> ⚠️ **Erro comum:** `hasToken: false` mesmo com o `.env.local` preenchido. Confira se o arquivo está **na raiz do projeto** (ao lado do `package.json`), se o nome da variável é exatamente `GITHUB_TOKEN` e se você reiniciou o servidor.

### 4.6 Falando com o GitHub: cabeçalhos, REST e erros amigáveis

Agora vamos dar ao porteiro a capacidade de chamar o GitHub. Primeiro, os cabeçalhos:

```js
function githubHeaders(token, accept = "application/vnd.github+json") {
  const headers = {
    Accept: accept,
    "X-GitHub-Api-Version": API_VERSION,
    "User-Agent": "GitHubAPI-ContributorStats",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
```

O token vai no cabeçalho `Authorization: Bearer ...`. **Só aqui, no servidor.**

Uma classe de erro que carrega o status HTTP:

```js
class GitHubAPIError extends Error {
  constructor(message, statusCode = null, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.extra = extra;
  }
}
```

A função genérica para chamadas REST (GET), com tempo limite:

```js
const isTimeout = (error) => error?.name === "TimeoutError" || error?.name === "AbortError";

async function restGet(path, params, token, accept) {
  const url = new URL(`${API}${path}`);
  Object.entries(params ?? {}).forEach(([k, v]) => url.searchParams.set(k, v));
  try {
    return await fetch(url, {
      headers: githubHeaders(token, accept),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    if (isTimeout(error)) throw new GitHubAPIError("Tempo limite excedido ao acessar a API do GitHub.");
    throw new GitHubAPIError(`Falha de conexão com a API do GitHub: ${error?.message ?? error}`);
  }
}
```

> 📘 **`fetch` + `async/await`:** `fetch` faz uma requisição HTTP e devolve uma **Promise** (uma "promessa" de resposta futura). `await` pausa a função até a promessa se cumprir, sem travar o resto do programa. Só dá para usar `await` dentro de funções `async`.

Por fim, uma função que transforma respostas de erro do GitHub em mensagens em português. Escreva `errorFromResponse(response)` tratando estes casos:

| Situação | Mensagem |
| --- | --- |
| `403`/`429` com `X-RateLimit-Remaining: 0` | "Limite de requisições atingido" + `resetAt` (hora de renovação) |
| `401` | "Token inválido ou expirado" |
| `404` | "Repositório não encontrado... verifique a URL ou o escopo do token" |
| `403` | "Acesso negado" + mensagem do GitHub |
| outros | "Erro N da API do GitHub" |

```js
async function errorFromResponse(response) {
  const status = response.status;
  const remaining = response.headers.get("X-RateLimit-Remaining");
  if ((status === 403 || status === 429) && remaining === "0") {
    const reset = Number(response.headers.get("X-RateLimit-Reset")) || null;
    return new GitHubAPIError("Limite de requisições da API do GitHub atingido.", status, {
      error: "rate_limited",
      resetAt: reset,
    });
  }
  if (status === 401) return new GitHubAPIError("Token inválido ou expirado (401). Gere um novo PAT no GitHub.", 401);
  // ... 404, 403 e o caso genérico (veja o arquivo final)
}
```

### 4.7 Recurso `stats`: só a branch padrão (REST)

O endpoint `GET /repos/{owner}/{repo}/stats/contributors` devolve, para cada colaborador, o total de commits e uma lista de **semanas** (`w` = início da semana, `a` = adições, `d` = deleções, `c` = commits). Detalhe curioso: na primeira vez, o GitHub responde **202 Accepted** ("estou calculando, volte depois").

```js
async function getStats({ owner, repo }, token) {
  const response = await restGet(`/repos/${owner}/${repo}/stats/contributors`, null, token);
  if (response.status === 200) {
    const data = (await response.json()) ?? [];
    return {
      state: "ready",
      data: data.map((item) => ({
        author: item.author ? { login: item.author.login, html_url: item.author.html_url } : null,
        total: item.total,
        weeks: (item.weeks ?? []).map(({ w, a, d, c }) => ({ w, a, d, c })),
      })),
    };
  }
  if (response.status === 204) return { state: "empty", data: [] }; // repositório vazio
  if (response.status === 202) return { state: "computing", data: null }; // calculando
  throw await errorFromResponse(response);
}
```

> 🤔 **Por que assim?** O servidor faz **uma** tentativa e devolve um `state`. Quem repete (o *polling*) é o navegador. Assim a função serverless nunca fica 60 segundos esperando (a Vercel cortaria antes).

Também devolvemos só os campos que usamos (`login`, `html_url`...). Resposta menor = página mais rápida.

Na mesma linha, crie `getLastCommit({ owner, repo, author })`: chama `/repos/:owner/:repo/commits?author=...&per_page=1` e devolve `{ date: "AAAA-MM-DD" }` (ou `{ date: null }`).

### 4.8 Validação dos parâmetros e o despachante

Antes de chamar o GitHub, validamos tudo que veio na URL. Crie `readParams(resource, searchParams, allowedOwners)`:

```js
function badRequest(message) {
  return { status: 400, body: { error: "bad_request", message } };
}

function readParams(resource, searchParams, allowedOwners) {
  const get = (name) => String(searchParams.get(name) ?? "").trim();
  if (resource === "status") return { params: {} };

  const owner = get("owner");
  const repo = get("repo");
  if (!NAME_RE.test(owner) || !NAME_RE.test(repo) || owner.length > 100 || repo.length > 100) {
    return badRequest(`Nome de repositório inválido: ${owner}/${repo}`);
  }
  if (allowedOwners.length && !allowedOwners.includes(owner.toLowerCase())) {
    return { status: 403, body: { error: "forbidden_owner", message: `Este servidor não permite analisar repositórios de '${owner}' (GITHUB_ALLOWED_OWNERS).`, statusCode: 403 } };
  }
  const params = { owner, repo };
  // + validações específicas: author (last-commit), cursor (branches/history),
  //   page 1..1000 (commits), oid (commit/history), n 1..100 (history)
  return { params };
}
```

Agora um "mapa" de recurso → função, e o final do `handleGitHub`:

```js
const HANDLERS = {
  stats: getStats,
  "last-commit": getLastCommit,
  // branches, history, commits, commit, readme entram nas próximas etapas
};
```

```js
  // ... (continuação do handleGitHub, depois do "status")
  const parsed = readParams(resource, url.searchParams, allowedOwners);
  if (!parsed.params) return send(res, parsed.status, parsed.body);

  try {
    const data = await HANDLERS[resource](parsed.params, token);
    return send(res, 200, data);
  } catch (error) {
    if (error instanceof GitHubAPIError) {
      return send(res, error.statusCode ?? 502, {
        error: error.extra.error ?? "github_error",
        message: error.message,
        statusCode: error.statusCode,
        ...(error.extra.resetAt ? { resetAt: error.extra.resetAt } : {}),
      });
    }
    return send(res, 500, { error: "internal_error", message: `Erro inesperado: ${error?.message ?? error}`, statusCode: null });
  }
```

### ✅ Checkpoint

Abra `http://localhost:5173/api/github?resource=stats&owner=SEU_USUARIO&repo=SEU_REPOSITORIO`. Na primeira vez provavelmente vem `{"state":"computing"}`. Espere alguns segundos e recarregue: deve vir `{"state":"ready","data":[...]}`. Teste também `owner=a b` (com espaço): deve vir `400`.

### 4.9 GraphQL: branches e histórico

A REST só enxerga a branch padrão. Para ler **todas as branches**, usamos o **GraphQL**: em vez de vários endpoints, existe **um só** (`POST /graphql`) e você descreve exatamente os campos que quer.

Primeiro, a consulta que lista as branches (100 por página):

```js
const BRANCHES_QUERY = `
query($owner: String!, $name: String!, $cursor: String) {
  repository(owner: $owner, name: $name) {
    defaultBranchRef { name target { oid } }
    refs(refPrefix: "refs/heads/", first: 100, after: $cursor) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes { name target { oid } }
    }
  }
}`;
```

- `$owner`, `$name`, `$cursor` são **variáveis** da consulta.
- `pageInfo { hasNextPage endCursor }` é a **paginação por cursor**: "tem mais? então peça de novo a partir deste cursor".
- `target { oid }` é o SHA do último commit (a "ponta") de cada branch.

Depois, a consulta do histórico a partir de um commit:

```js
const HISTORY_QUERY = `
query($owner: String!, $name: String!, $oid: GitObjectID!, $cursor: String, $n: Int!) {
  repository(owner: $owner, name: $name) {
    object(oid: $oid) {
      ... on Commit {
        history(first: $n, after: $cursor) {
          totalCount
          pageInfo { hasNextPage endCursor }
          nodes {
            oid additions deletions authoredDate committedDate messageHeadline
            parents { totalCount }
            author { name email user { login url } }
          }
        }
      }
    }
  }
}`;
```

`parents { totalCount }` serve para detectar **commits de merge** (têm 2 pais ou mais).

A função que executa uma consulta GraphQL segue a mesma ideia do `restGet`, mas com `POST` e um corpo JSON `{ query, variables }`. Um detalhe importante: o GraphQL pode responder **200 com erros dentro** (`payload.errors`). Trate `RATE_LIMITED` e `NOT_FOUND` e devolva `payload.data`:

```js
async function graphql(query, variables, token) {
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { ...githubHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status !== 200) throw await errorFromResponse(response);
  const payload = await response.json();
  // ... se payload.errors tiver itens, lance GitHubAPIError
  return payload.data ?? {};
}
```

(O arquivo final também converte timeout em `GitHubAPIError(..., 504)`: o navegador usa esse 504 para diminuir a página e tentar de novo.)

Com isso, `getBranches` e `getHistory` só chamam `graphql(...)` e "achatam" o resultado: `{ defaultBranch, totalCount, hasNextPage, endCursor, branches: [{ name, oid }] }` e `{ history: { totalCount, hasNextPage, endCursor, nodes } }`.

Adicione os dois ao `HANDLERS` e, no `handleGitHub`, **antes** do `try`, barre o GraphQL sem token:

```js
  if ((resource === "branches" || resource === "history") && !token) {
    return send(res, 401, {
      error: "token_required",
      message: 'A análise de todas as branches usa a API GraphQL do GitHub, que exige um token. Configure o GITHUB_TOKEN no .env.local ou desative a opção "todas as branches".',
      statusCode: 401,
    });
  }
```

E um bônus de desempenho: o histórico a partir de um SHA **nunca muda**, então pode ficar no cache da CDN:

```js
const CACHE_HISTORY = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";
// no try: const cache = resource === "history" || resource === "commit" ? CACHE_HISTORY : "no-store";
//         return send(res, 200, data, cache);
```

### 4.10 Os três recursos restantes (`commits`, `commit`, `readme`)

Eles serão usados nas Peças 17 e 19, mas já que estamos no servidor, vamos deixá-los prontos:

- **`commits`**: uma página (100) de `/repos/:owner/:repo/commits?page=N`, devolvendo `{ hasNextPage, commits: [{ sha, login, isMerge }] }`. Status `409` = repositório vazio.
- **`commit`**: os arquivos de um commit (`/repos/:owner/:repo/commits/:sha`), em formato compacto `[[caminho, inseridas, deletadas], ...]`, paginando de 300 em 300 arquivos (no máximo 10 páginas).
- **`readme`**: busca o README em texto puro (cabeçalho `Accept: application/vnd.github.raw+json`) e devolve **só** o título.

O título é extraído pela função `readmeTitle`, que limpa a primeira linha com texto usando expressões regulares:

```js
export function readmeTitle(markdown) {
  for (const raw of String(markdown ?? "").split(/\r?\n/)) {
    const line = raw
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")   // imagens e badges
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links -> texto
      .replace(/<[^>]+>/g, "")                 // tags HTML
      .replace(/^\s{0,3}#{1,6}\s*/, "")        // "# Título"
      .replace(/(\*\*|__|`)/g, "")             // negrito e código
      .replace(/\s+/g, " ")
      .trim();
    if (line && !/^[=\-*_\s]+$/.test(line)) return line.slice(0, 200);
  }
  return null;
}
```

Exemplo: `# 📚 BiblioTech [![badge](...)](...)` vira `📚 BiblioTech`.

### ✅ Checkpoint

Teste no navegador:

- `/api/github?resource=branches&owner=SEU_USUARIO&repo=SEU_REPOSITORIO` → lista de branches.
- `/api/github?resource=readme&owner=SEU_USUARIO&repo=SEU_REPOSITORIO` → `{"title":"..."}`.

Seu porteiro está completo. 🎉 Daqui em diante, tudo roda no navegador.

---

## Peça 5 — Regra de negócio I: exceções e interpretação da URL

A pasta `src/core` guarda a **regra de negócio**: o que o sistema faz, independente de como a tela é desenhada. Ela **não importa React**. Isso tem uma vantagem enorme: você poderia trocar a interface (por um app de terminal, por exemplo) sem reescrever a lógica. Este projeto, aliás, é a versão React de um projeto Python, e cada arquivo de `core` corresponde a um arquivo do original.

### 5.1 `src/core/exceptions.js`

Erros com nome próprio deixam a interface decidir o que mostrar:

```js
export class ContributorStatsError extends Error {
  constructor(message) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidRepoURLError extends ContributorStatsError {}

export class GitHubAPIError extends ContributorStatsError {
  constructor(message, statusCode = null) {
    super(message);
    this.statusCode = statusCode;
  }
}

export class StatsNotReadyError extends ContributorStatsError {}
export class OperationCancelledError extends ContributorStatsError {}
```

`new.target.name` pega o nome da classe que foi instanciada (ex.: `"InvalidRepoURLError"`), sem precisar repetir em cada uma.

### 5.2 `src/core/repoUrl.js`

O usuário pode colar a URL de vários jeitos: `https://github.com/dono/repo`, com `.git`, com `/tree/main/pasta`, no formato SSH `git@github.com:dono/repo.git` ou só `dono/repo`. A função `parseRepoUrl` aceita todos e devolve `{ owner, repo }`:

```js
import { InvalidRepoURLError } from "./exceptions";

const NAME_RE = /^[A-Za-z0-9_.-]+$/;

export function parseRepoUrl(repoUrl) {
  let text = String(repoUrl ?? "").trim();
  if (!text) throw new InvalidRepoURLError("Informe a URL do repositório.");

  let path;
  if (text.startsWith("git@")) {
    // Formato SSH: git@github.com:owner/repo.git
    const index = text.indexOf(":");
    path = index >= 0 ? text.slice(index + 1) : "";
  } else {
    // ... (próximo trecho)
  }
```

No `else`, completamos `github.com/...` com `https://`, separamos protocolo, host e caminho com uma regex e conferimos se o host é `github.com`. Se não houver protocolo, tratamos como `dono/repo`:

```js
    if (!text.includes("://") && text.toLowerCase().startsWith("github.com")) {
      text = `https://${text}`;
    }
    const match = text.match(/^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)/i);
    if (match && match[2]) {
      const host = match[2].toLowerCase();
      if (host !== "github.com" && host !== "www.github.com") {
        throw new InvalidRepoURLError(`O host '${match[2]}' não é github.com.`);
      }
      path = match[3];
    } else {
      path = text; // formato curto owner/repo
    }
```

Por fim, pegamos as duas primeiras partes do caminho, tiramos o `.git` e validamos:

```js
  const parts = path.split("/").filter(Boolean);
  if (parts.length < 2) {
    throw new InvalidRepoURLError("URL inválida. Use o formato https://github.com/<dono>/<repositório>.");
  }
  const owner = parts[0];
  let repo = parts[1];
  if (repo.endsWith(".git")) repo = repo.slice(0, -4);
  if (!(NAME_RE.test(owner) && NAME_RE.test(repo))) {
    throw new InvalidRepoURLError(`Nome de repositório inválido: ${owner}/${repo}`);
  }
  return { owner, repo };
}
```

### ✅ Checkpoint

Temporariamente, no `App.jsx`, acrescente:

```jsx
import { parseRepoUrl } from "./core/repoUrl";
console.log(parseRepoUrl("git@github.com:facebook/react.git"));
```

Abra o console do navegador (F12): deve aparecer `{ owner: "facebook", repo: "react" }`. Teste `"https://gitlab.com/a/b"` e veja o erro. Depois **apague** essas linhas.

---

## Peça 6 — Regra de negócio II: os modelos

Os **modelos** são as estruturas de dados do sistema. Crie `src/core/models.js`.

### 6.1 Funções de data

Datas são guardadas como texto `"AAAA-MM-DD"`. Truque esperto: nesse formato, **ordem alfabética = ordem cronológica**, e não há problema de fuso horário.

```js
export function formatDateBR(isoDay) {
  if (!isoDay) return "";
  const [y, m, d] = isoDay.split("-");
  return `${d}/${m}/${y}`;
}

const DAY_MS = 86_400_000;

export function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function daysBetween(fromIsoDay, toIsoDay) {
  if (!fromIsoDay || !toIsoDay) return null;
  const diff = Date.parse(`${toIsoDay}T00:00:00Z`) - Date.parse(`${fromIsoDay}T00:00:00Z`);
  return Number.isFinite(diff) ? Math.max(0, Math.round(diff / DAY_MS)) : null;
}
```

Escreva também `formatDays(days)`: `null` → `"N/A"`, `0` → `"hoje"`, `1` → `"1 dia"`, `5` → `"5 dias"`.

### 6.2 A classe `Contributor`

Cada colaborador do ranking:

```js
export class Contributor {
  constructor({
    username, key = null, profileUrl, commits, additions, deletions,
    lastCommit = null, lastCommitIsEstimate = false, rank = 0,
    unmergedCommits = null, branches = [], weeks = null,
  }) {
    Object.assign(this, {
      username, key: key ?? username.toLowerCase(), profileUrl, commits, additions, deletions,
      lastCommit, lastCommitIsEstimate, rank, unmergedCommits, branches, weeks,
    });
  }

  get netImpact() {
    return this.additions - this.deletions;
  }
```

- **Impacto líquido** = linhas inseridas − linhas deletadas. Um `get` é uma propriedade calculada: você escreve `c.netImpact` (sem parênteses).
- `unmergedCommits` começa `null` porque só é calculado no modo "todas as branches". `null` significa "não sei"; `0` significaria "nenhum".

Continue com os métodos de exibição:

```js
  daysWithoutCommit(today = todayISO()) {
    return daysBetween(this.lastCommit, today);
  }

  daysWithoutCommitDisplay(today = todayISO()) {
    const days = this.daysWithoutCommit(today);
    if (days === null) return "N/A";
    return this.lastCommitIsEstimate ? `~${formatDays(days)}` : formatDays(days);
  }

  get lastCommitDisplay() {
    if (!this.lastCommit) return "N/A";
    const text = formatDateBR(this.lastCommit);
    return this.lastCommitIsEstimate ? `~${text}` : text;
  }
```

O `~` avisa que a data é **aproximada** (veio da semana de atividade, não do commit exato).

Por último, o método `toRow()`, que devolve um objeto com as colunas do CSV (`"Posição"`, `"Nome de Usuário"`, `"URL Perfil"`, `"Commits Totais"`... veja a lista completa em `CSV_FIELDS` na Peça 14). Feche a classe.

### 6.3 A classe `AnalysisResult`

O resultado completo de uma análise:

```js
export class AnalysisResult {
  constructor({
    owner, repo, contributors = [], allBranches = false, defaultBranch = null,
    branchNames = [], includeMerges = false, commitRefs = null, commitRecords = null, title = null,
  }) {
    Object.assign(this, { owner, repo, contributors, allBranches, defaultBranch, branchNames, includeMerges, commitRefs, commitRecords, title });
  }

  get fullName() {
    return `${this.owner}/${this.repo}`;
  }

  get totalCommits() {
    return this.contributors.reduce((sum, c) => sum + c.commits, 0);
  }

  withContributors(contributors) {
    return new AnalysisResult({ ...this, contributors });
  }
}
```

Acrescente também `scopeLabel` (`"todas as branches (5)"` ou `"branch padrão (main)"`), `totalAdditions`, `totalDeletions` e `totalNetImpact`, no mesmo estilo do `totalCommits`.

> 🤔 **Por que `withContributors` cria um objeto novo?** No React, para a tela atualizar, o estado precisa ser um **objeto novo**, não o mesmo objeto modificado. O React compara "é o mesmo objeto?"; se for, ele acha que nada mudou.

### 6.4 Eventos de progresso

A regra de negócio precisa avisar a tela do andamento ("listando branches...", "3 de 10..."), mas **sem conhecer React**. A solução é um formato simples de mensagem:

```js
export function progressEvent(message, level = "info", current = null, total = null) {
  return { message, level, current, total };
}
```

`level` pode ser `info`, `success`, `warning` ou `error`.

---

## Peça 7 — O cliente do navegador: `services/githubClient.js`

Esta classe é o "telefone" do navegador para o porteiro. Crie `src/services/githubClient.js`.

### 7.1 Uma espera que pode ser cancelada

```js
import CONFIG from "../config/contributorStatsConfig";
import { ContributorStatsError, GitHubAPIError, OperationCancelledError, StatsNotReadyError } from "../core/exceptions";
import { progressEvent } from "../core/models";
import { compareLower } from "../core/ranking";

const noop = () => {};
const cancelled = () => new OperationCancelledError("Operação cancelada.");

function wait(seconds, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(cancelled());
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, seconds * 1000);
    function onAbort() {
      clearTimeout(timer);
      reject(cancelled());
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
```

> 📘 **`AbortController` e `signal`:** um `AbortController` é um "botão de parar". Você entrega o `controller.signal` para quem está trabalhando; quando chama `controller.abort()`, o sinal dispara o evento `abort`, e quem está ouvindo para. O próprio `fetch` aceita `signal` e cancela a requisição.

(`compareLower` ainda não existe; você vai criá-lo na Peça 8. Se o Vite reclamar agora, tudo bem.)

### 7.2 O método `request`

Todos os métodos passam por aqui:

```js
export class GitHubClient {
  constructor({ apiPath = CONFIG.API_PATH } = {}) {
    this.apiPath = apiPath;
    this.historyPageSize = CONFIG.GRAPHQL_PAGE_SIZE;
  }

  async request(resource, params = {}, signal) {
    if (signal?.aborted) throw cancelled();
    const query = new URLSearchParams({ resource });
    Object.entries(params).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== "") query.set(k, v);
    });

    let response;
    try {
      response = await fetch(`${this.apiPath}?${query}`, { signal });
    } catch (error) {
      if (signal?.aborted || error?.name === "AbortError") throw cancelled();
      throw new GitHubAPIError("Sem conexão com o servidor.");
    }
```

- `URLSearchParams` monta a query string com a codificação correta (`?resource=stats&owner=...`).

Continue tratando a resposta:

```js
    const isJson = response.headers.get("content-type")?.includes("application/json");
    if (!isJson) {
      if ([502, 503, 504].includes(response.status)) {
        throw new GitHubAPIError("Tempo limite excedido ao acessar a API do GitHub.", response.status);
      }
      throw new ContributorStatsError("A rota /api/github não existe aqui. Rode com npm run dev ou publique na Vercel.");
    }

    const body = await response.json();
    if (!response.ok) {
      const message = body.error === "rate_limited" ? rateLimitMessage(body) : body.message;
      const error = new GitHubAPIError(message ?? `HTTP ${response.status}`, body.statusCode ?? null);
      error.code = body.error ?? null;
      throw error;
    }
    return body;
  }

  async fetchStatus(signal) {
    return this.request("status", {}, signal);
  }
```

> ⚠️ **Erro comum:** abrir o `index.html` direto no navegador ou publicar o site num servidor que não tem `/api`. Nesses casos, a rota devolve o próprio `index.html` (não JSON), e é por isso que checamos o `content-type` e mostramos uma mensagem clara.

Escreva também a função `rateLimitMessage(body)`, que converte `body.resetAt` (segundos desde 1970) em horário (`new Date(body.resetAt * 1000).toLocaleTimeString("pt-BR")`) e acrescenta a dica de que usar um token aumenta o limite de 60 para 5.000 requisições por hora.

### 7.3 Polling do `202`

```js
  async fetchContributorsStats(owner, repo, { maxTries = CONFIG.MAX_TRIES, waitTime = CONFIG.WAIT_TIME, onProgress = noop, signal } = {}) {
    for (let attempt = 1; attempt <= maxTries; attempt += 1) {
      if (signal?.aborted) throw cancelled();
      onProgress(progressEvent(`Buscando estatísticas (tentativa ${attempt}/${maxTries}) de ${owner}/${repo}…`));
      const { state, data } = await this.request("stats", { owner, repo }, signal);

      if (state === "ready") {
        onProgress(progressEvent("Estatísticas recebidas com sucesso.", "success"));
        return data ?? [];
      }
      if (state === "empty") {
        onProgress(progressEvent("O repositório não possui commits.", "warning"));
        return [];
      }
      if (attempt === maxTries) break;
      onProgress(progressEvent(`O GitHub está calculando as estatísticas. Aguardando ${waitTime} s…`, "warning"));
      await wait(waitTime, signal);
    }
    throw new StatsNotReadyError("O GitHub ainda está processando as estatísticas e o tempo limite foi atingido. Tente novamente em alguns instantes.");
  }
```

> 📘 **Polling:** é perguntar repetidamente "já está pronto?" com um intervalo entre as perguntas. Aqui: até 6 vezes, com 10 segundos entre elas.

Na sequência, métodos curtos que só chamam `request`: `fetchLastCommitDate`, `fetchReadmeTitle`, `fetchCommitFiles` e `fetchCommitList` (este último percorre as páginas de `commits` até `hasNextPage` ser `false`).

### 7.4 Branches e histórico (todas as branches)

`fetchBranches` pede páginas até acabar e ordena com a **branch padrão em primeiro lugar**:

```js
  async fetchBranches(owner, repo, signal) {
    const branches = [];
    let defaultName = null;
    let cursor = null;
    for (;;) {
      const page = await this.request("branches", { owner, repo, cursor }, signal);
      defaultName = page.defaultBranch || defaultName;
      branches.push(...page.branches);
      if (!page.hasNextPage) break;
      cursor = page.endCursor;
    }
    branches.sort((a, b) => {
      const aNotDefault = a.name !== defaultName ? 1 : 0;
      const bNotDefault = b.name !== defaultName ? 1 : 0;
      return aNotDefault - bNotDefault || compareLower(a.name, b.name);
    });
    return { defaultBranch: defaultName, branches };
  }
```

> 🤔 **Por que a padrão primeiro?** Porque, ao percorrer a padrão antes, todo commit que também está nela é marcado como "na padrão". Os que aparecerem só depois, em outras branches, são os **não mergeados**.

Para o histórico, usamos um **gerador assíncrono** (`async *`). Ele entrega os commits **um por um** à medida que as páginas chegam, e quem usa escreve `for await (const node of ...)`:

```js
  async *iterBranchHistory(owner, repo, tipOid, { signal, pageSize } = {}) {
    let cursor = null;
    let n = pageSize || this.historyPageSize;
    for (;;) {
      if (signal?.aborted) throw cancelled();
      let page;
      try {
        page = await this.request("history", { owner, repo, oid: tipOid, cursor, n }, signal);
      } catch (error) {
        const isTimeout = error instanceof GitHubAPIError &&
          ([502, 503, 504].includes(error.statusCode) || error.message.toLowerCase().includes("timeout"));
        if (isTimeout && n > 10) {
          n = this.historyPageSize = Math.max(10, Math.floor(n / 2));
          continue; // tenta de novo com página menor
        }
        throw error;
      }
      const history = page.history;
      if (!history) return;
      yield* history.nodes;
      if (!history.hasNextPage) return;
      cursor = history.endCursor;
    }
  }
```

Se o GitHub der *timeout* (commits enormes), a página cai pela metade (100 → 50 → 25...) e o tamanho reduzido é **reaproveitado** nas próximas branches.

### 7.5 Convertendo um commit do GraphQL

O método estático `toCommitRecord(node, branch, inDefault)` transforma o nó do GraphQL num objeto simples (`CommitRecord`). A parte interessante é **identificar o autor**:

```js
  static toCommitRecord(node, branch, inDefault) {
    const author = node.author ?? {};
    const user = author.user ?? {};
    const name = author.name || "";
    const email = (author.email || "").toLowerCase();
    const login = user.login;

    let key, display, url;
    if (login) {
      key = login.toLowerCase(); display = login; url = user.url || `https://github.com/${login}`;
    } else if (name.endsWith("[bot]")) {
      key = name.toLowerCase(); display = name; url = `https://github.com/apps/${name.slice(0, -5)}`;
    } else {
      key = email || name.toLowerCase() || "(usuário desconhecido)";
      display = email ? `${name || "desconhecido"} <${email}>` : name || "(usuário desconhecido)";
      url = "";
    }
    return {
      oid: node.oid, authorKey: key, authorName: display, profileUrl: url,
      additions: Number(node.additions || 0), deletions: Number(node.deletions || 0),
      authoredDate: node.authoredDate || "", committedDate: node.committedDate || "",
      messageHeadline: node.messageHeadline || "",
      isMerge: (node.parents?.totalCount || 0) > 1,
      branch, inDefaultBranch: inDefault,
    };
  }
}
```

Três casos: usuário com conta no GitHub (usa o login), conta **bot** (ex.: `github-classroom[bot]`) e e-mail que não está ligado a nenhuma conta (aparece como `Nome <email>`, sem link).

---

## Peça 8 — O ranking: `src/core/ranking.js`

### 8.1 Critérios de ordenação

```js
import { Contributor } from "./models";

function compareTuples(a, b) {
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return 0;
}

export const compareLower = (a, b) => {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  return x < y ? -1 : x > y ? 1 : 0;
};

export const SortCriterion = Object.freeze({
  COMMITS: "commits",
  NET_IMPACT: "impacto",
  ADDITIONS: "insercoes",
});
```

Cada critério tem um **desempate**. A `key` devolve uma "tupla" `[principal, desempate]`, e `compareTuples` compara posição por posição:

```js
export const SORT_CRITERIA = [
  { value: SortCriterion.COMMITS, label: "Commits (desempate: impacto líquido)", key: (c) => [c.commits, c.netImpact] },
  { value: SortCriterion.NET_IMPACT, label: "Impacto líquido (desempate: commits)", key: (c) => [c.netImpact, c.commits] },
  { value: SortCriterion.ADDITIONS, label: "Linhas inseridas (desempate: commits)", key: (c) => [c.additions, c.commits] },
];

const criterionKey = (criterion) => (SORT_CRITERIA.find((c) => c.value === criterion) ?? SORT_CRITERIA[0]).key;
```

`Object.freeze` impede que alguém altere o objeto sem querer: é a forma do JavaScript de criar um "enum".

### 8.2 De dados brutos a colaboradores

Para o modo **só a branch padrão**, `buildContributors(contributorsData)` converte o JSON do `/stats/contributors`: soma `w.a` (adições) e `w.d` (deleções) de todas as semanas e estima o último commit pela **última semana com commits**:

```js
function lastActiveWeek(weeks) {
  const active = weeks.filter((w) => (w.c ?? 0) > 0 && "w" in w).map((w) => w.w);
  if (!active.length) return null;
  return new Date(Math.max(...active) * 1000).toISOString().slice(0, 10);
}

export function buildContributors(contributorsData) {
  return contributorsData.map((item) => {
    const author = item.author ?? {};
    const weeks = item.weeks ?? [];
    return new Contributor({
      username: author.login || "(usuário desconhecido)",
      profileUrl: author.html_url || "",
      commits: Number(item.total ?? 0),
      additions: weeks.reduce((sum, w) => sum + Number(w.a ?? 0), 0),
      deletions: weeks.reduce((sum, w) => sum + Number(w.d ?? 0), 0),
      lastCommit: lastActiveWeek(weeks),
      lastCommitIsEstimate: true,
      weeks,
    });
  });
}
```

Para o modo **todas as branches**, `buildContributorsFromCommits(commits)` agrupa os commits por autor usando um `Map`:

```js
export function buildContributorsFromCommits(commits) {
  const byAuthor = new Map();
  for (const c of commits) {
    let contrib = byAuthor.get(c.authorKey);
    if (!contrib) {
      contrib = new Contributor({ username: c.authorName, key: c.authorKey, profileUrl: c.profileUrl, commits: 0, additions: 0, deletions: 0, unmergedCommits: 0 });
      byAuthor.set(c.authorKey, contrib);
    }
    contrib.commits += 1;
    contrib.additions += c.additions;
    contrib.deletions += c.deletions;
    if (!c.inDefaultBranch) {
      contrib.unmergedCommits += 1;
      if (!contrib.branches.includes(c.branch)) contrib.branches.push(c.branch);
    }
    // + atualiza contrib.lastCommit com a data mais recente (committedDate)
  }
  for (const contrib of byAuthor.values()) contrib.branches.sort(compareLower);
  return [...byAuthor.values()];
}
```

(A atualização da data usa uma pequena função `parseIsoDate` que transforma `"2025-09-30T15:23:45Z"` em `"2025-09-30"`; compare com `>` como texto, lembra do truque da Peça 6?)

### 8.3 Ordenar e numerar

```js
export function rankContributors(contributors, criterion = SortCriterion.COMMITS) {
  const key = criterionKey(criterion);
  return [...contributors]
    .sort((a, b) => compareTuples(key(b), key(a)))
    .map((c, index) => {
      const copy = new Contributor({ ...c, branches: [...c.branches] });
      copy.rank = index + 1;
      return copy;
    });
}
```

- `[...contributors]` cria uma **cópia** antes de ordenar (o `sort` modifica o array original).
- `key(b), key(a)` invertido = ordem **decrescente**.
- Cada colaborador também é copiado: de novo, objetos novos para o React perceber a mudança.

---

## Peça 9 — O caso de uso: `src/core/service.js`

Esta é a **única função que a tela precisa chamar**: `analyzeRepository(url, opções)`. Ela orquestra todas as peças anteriores.

### 9.1 Modo "só a branch padrão"

```js
import CONFIG from "../config/contributorStatsConfig";
import { GitHubClient } from "../services/githubClient";
import { ContributorStatsError, OperationCancelledError } from "./exceptions";
import { AnalysisResult, progressEvent } from "./models";
import { SortCriterion, buildContributors, buildContributorsFromCommits, rankContributors } from "./ranking";
import { parseRepoUrl } from "./repoUrl";

const noop = () => {};
const cancelled = () => new OperationCancelledError("Operação cancelada.");

async function analyzeRanking(repoUrl, {
  criterion = SortCriterion.COMMITS, fetchExactDates = true, allBranches = true,
  includeMerges = false, onProgress = noop, signal, client = new GitHubClient(),
} = {}) {
  const { owner, repo } = parseRepoUrl(repoUrl);
  const { hasToken } = await client.fetchStatus(signal);

  if (allBranches) {
    if (!hasToken) {
      throw new ContributorStatsError('A análise de todas as branches usa a API GraphQL do GitHub, que exige um token. Configure o GITHUB_TOKEN no .env.local ou desative a opção "todas as branches".');
    }
    return analyzeAllBranches(client, owner, repo, criterion, includeMerges, onProgress, signal);
  }

  const raw = await client.fetchContributorsStats(owner, repo, { onProgress, signal });
  const contributors = buildContributors(raw);
  // (data exata do último commit: próximo trecho)
  const ranked = rankContributors(contributors, criterion);
  onProgress(progressEvent(`Ranking gerado com ${ranked.length} colaborador(es).`, "success"));
  return new AnalysisResult({ owner, repo, contributors: ranked, allBranches: false });
}
```

(No arquivo final, quando não há token, também é emitido um aviso de que só repositórios públicos funcionam.)

### 9.2 Requisições em paralelo, com limite

Para cada colaborador, buscamos a **data exata** do último commit. Fazer uma de cada vez é lento; fazer todas de uma vez pode estourar o limite da API. A solução: uma **fila** atendida por até 8 "trabalhadores" ao mesmo tempo:

```js
  if (fetchExactDates && contributors.length) {
    const total = contributors.length;
    const queue = contributors.filter((c) => c.profileUrl);
    let done = total - queue.length;

    const worker = async () => {
      while (queue.length) {
        const contributor = queue.shift();
        let exact = null;
        try {
          exact = await client.fetchLastCommitDate(owner, repo, contributor.username, signal);
        } catch {
          exact = null; // falha pontual não interrompe a análise
        }
        if (signal?.aborted) throw cancelled();
        if (exact !== null) {
          contributor.lastCommit = exact;
          contributor.lastCommitIsEstimate = false;
        }
        done += 1;
        onProgress(progressEvent(`Último commit de ${contributor.username}: ${contributor.lastCommitDisplay}`, "info", done, total));
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONFIG.MAX_WORKERS, queue.length) }, worker));
  }
```

`Promise.all` espera **todos** os trabalhadores terminarem. Cada um pega o próximo da fila (`queue.shift()`) até ela esvaziar.

### 9.3 Modo "todas as branches" com deduplicação

Um mesmo commit pode estar em várias branches. E um *rebase* ou *cherry-pick* cria uma **cópia** do commit com **outro SHA**. Se contássemos tudo, alguns alunos teriam o trabalho contado em dobro. Por isso deduplicamos de **dois** jeitos:

```js
async function analyzeAllBranches(client, owner, repo, criterion, includeMerges, onProgress, signal) {
  onProgress(progressEvent(`Listando as branches de ${owner}/${repo}…`));
  const { defaultBranch, branches } = await client.fetchBranches(owner, repo, signal);
  if (!branches.length) {
    onProgress(progressEvent("O repositório não possui branches/commits.", "warning"));
    return new AnalysisResult({ owner, repo, allBranches: true, defaultBranch });
  }

  const seenOids = new Set();          // 1) mesmo SHA
  const seenFingerprints = new Set();  // 2) mesma "impressão digital"
  const walkedTips = new Set();
  const commits = [];
  let skippedMerges = 0, skippedCopies = 0;
  const total = branches.length;
```

> 📘 **`Set`:** uma coleção sem repetições, com busca muito rápida (`set.has(x)`). Perfeito para "já vi isso?".

Agora o laço principal:

```js
  for (const [i, { name: branch, oid: tip }] of branches.entries()) {
    if (signal?.aborted) throw cancelled();
    const inDefault = branch === defaultBranch;
    if (walkedTips.has(tip) || seenOids.has(tip)) continue; // branch sem commits próprios
    walkedTips.add(tip);

    let newHere = 0;
    for await (const node of client.iterBranchHistory(owner, repo, tip, { signal })) {
      if (seenOids.has(node.oid)) continue;
      seenOids.add(node.oid);
      const record = GitHubClient.toCommitRecord(node, branch, inDefault);
      if (record.isMerge && !includeMerges) { skippedMerges += 1; continue; }
      const fingerprint = JSON.stringify([record.authorKey, record.authoredDate, record.messageHeadline, record.additions, record.deletions]);
      if (seenFingerprints.has(fingerprint)) { skippedCopies += 1; continue; }
      seenFingerprints.add(fingerprint);
      commits.push(record);
      newHere += 1;
    }
    onProgress(progressEvent(`Branch ${branch}: ${newHere} commit(s) ${inDefault ? "padrão" : "novos (fora da padrão)"}.`, "info", i + 1, total));
  }
```

- A **impressão digital** junta autor + data de autoria + mensagem + linhas. Uma cópia por *rebase* tem SHA diferente, mas a mesma impressão digital.
- *Merges* são ignorados por padrão porque as alterações já foram contadas nos commits originais.

Finalize montando e ordenando os colaboradores, e devolva um `AnalysisResult` completo, guardando também os commits (vão servir para as abas de Produtividade e Tipos de arquivo):

```js
  const contributors = buildContributorsFromCommits(commits);
  const ranked = rankContributors(contributors, criterion);
  return new AnalysisResult({
    owner, repo, contributors: ranked, allBranches: true, defaultBranch,
    branchNames: branches.map((b) => b.name), includeMerges,
    commitRefs: commits.map((c) => ({ oid: c.oid, authorKey: c.authorKey, isMerge: c.isMerge })),
    commitRecords: commits,
  });
}
```

(O arquivo final também emite mensagens de progresso com o total de merges e cópias ignoradas.)

### 9.4 A função pública: `analyzeRepository`

```js
export async function analyzeRepository(repoUrl, options = {}) {
  const { client = new GitHubClient(), onProgress = noop, signal } = options;
  const result = await analyzeRanking(repoUrl, { ...options, client });
  try {
    result.title = await client.fetchReadmeTitle(result.owner, result.repo, signal);
  } catch (error) {
    if (signal?.aborted) throw cancelled();
    onProgress(progressEvent(`Não foi possível ler o README.md: ${error.message}`, "warning"));
  }
  return result;
}
```

O título não é essencial: se falhar, a análise segue sem ele.

### 9.5 O "índice" do core: `src/core/index.js`

Para os componentes importarem tudo de um lugar só (`from "../../core"`), crie um arquivo que **reexporta** os módulos:

```js
export { ContributorStatsError, GitHubAPIError, InvalidRepoURLError, OperationCancelledError, StatsNotReadyError } from "./exceptions";
export { AnalysisResult, Contributor, daysBetween, formatDateBR, formatDays, progressEvent, todayISO } from "./models";
export { SORT_CRITERIA, SortCriterion, buildContributors, buildContributorsFromCommits, rankContributors } from "./ranking";
export { parseRepoUrl } from "./repoUrl";
export { analyzeRepository } from "./service";
```

Você vai acrescentar linhas aqui conforme criar `exporter.js`, `productivity.js` e `fileTypes.js`.

### ✅ Checkpoint

Temporariamente, no `App.jsx`:

```jsx
import { analyzeRepository } from "./core";
analyzeRepository("SEU_USUARIO/SEU_REPOSITORIO", { onProgress: (e) => console.log(e.message) })
  .then((r) => console.table(r.contributors.map((c) => ({ rank: c.rank, user: c.username, commits: c.commits }))));
```

No console você deve ver as mensagens de progresso e, no fim, uma tabela com o ranking. **A lógica inteira já funciona, sem nenhuma tela!** Apague o teste antes de seguir.

---

## Peça 10 — O hook `useContributorStats`

Agora entramos no React de verdade.

> 📘 **Estado (`useState`):** é uma "memória" do componente. `const [status, setStatus] = useState("idle")` cria a variável `status` e a função `setStatus`. Quando você chama `setStatus("running")`, o React **redesenha** o componente com o novo valor.

> 📘 **Hook personalizado:** uma função que começa com `use` e usa outros hooks dentro. Serve para tirar a lógica de dentro do componente e deixá-lo só com a parte visual.

Crie `src/components/ContributorStats/useContributorStats.js`:

```js
import { useCallback, useEffect, useRef, useState } from "react";
import { analyzeFileTypes, analyzeRepository, OperationCancelledError, rankContributors } from "../../core";
import { GitHubClient } from "../../services/githubClient";
import { formatTime } from "./format";

export default function useContributorStats() {
  const [status, setStatus] = useState("idle"); // idle | running | done | error | cancelled
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [log, setLog] = useState([]);
  const [message, setMessage] = useState("Pronto. Informe a URL do repositório e clique em Analisar.");
  const [progress, setProgress] = useState(null); // { current, total } | null
  const [hasToken, setHasToken] = useState(null);

  const controllerRef = useRef(null);
  const logId = useRef(0);
```

> 📘 **`useRef`:** guarda um valor que **sobrevive** aos redesenhos, mas **não** provoca redesenho quando muda. Ótimo para o `AbortController` em andamento e para um contador de IDs.

(`analyzeFileTypes` e `formatTime` ainda não existem: deixe esses dois imports para quando chegar às Peças 12 e 19, ou crie já o `format.js` da Peça 12.)

### 10.1 O log

```js
  const addLog = useCallback((text, level = "info") => {
    logId.current += 1;
    const entry = { id: logId.current, time: formatTime(), message: text, level };
    setLog((current) => [...current, entry]);
  }, []);
```

- `setLog((current) => [...current, entry])` é a **forma funcional** do setter: recebe o valor mais atual. Use-a sempre que o novo estado depende do anterior.
- `useCallback` guarda a mesma função entre redesenhos (evita recriar efeitos que dependem dela).

### 10.2 Efeitos: perguntar se há token

> 📘 **`useEffect`:** executa um código **depois** que o componente aparece na tela (ou quando alguma dependência muda). É o lugar de buscar dados, ouvir eventos do teclado etc. A função que você **devolve** é a "faxina", executada quando o componente sai da tela.

```js
  useEffect(() => {
    const controller = new AbortController();
    new GitHubClient()
      .fetchStatus(controller.signal)
      .then((s) => setHasToken(s.hasToken))
      .catch(() => setHasToken(null));
    return () => controller.abort();
  }, []);

  // Cancela a análise se o componente sair da tela
  useEffect(() => () => controllerRef.current?.abort(), []);
```

O `[]` no final significa "execute **uma vez**, quando o componente aparecer".

### 10.3 Iniciar, terminar e cancelar

```js
  const finish = useCallback((text, level, nextStatus) => {
    addLog(text, level);
    setMessage(text);
    setProgress(level === "success" ? { current: 1, total: 1 } : { current: 0, total: 1 });
    setStatus(nextStatus);
    controllerRef.current = null;
  }, [addLog]);

  const start = useCallback(async ({ url, criterion, fetchExactDates, allBranches, includeMerges }) => {
    if (controllerRef.current) return; // já está rodando
    const controller = new AbortController();
    controllerRef.current = controller;
    setStatus("running");
    setError(null);
    setProgress(null);
    addLog(`Iniciando análise de ${url.trim()}`);

    const onProgress = (event) => {
      addLog(event.message, event.level);
      setMessage(event.message);
      if (event.total) setProgress({ current: event.current ?? 0, total: event.total });
    };

    try {
      const analysis = await analyzeRepository(url, { criterion, fetchExactDates, allBranches, includeMerges, onProgress, signal: controller.signal });
      setResult(analysis);
      finish(`Análise de ${analysis.fullName} concluída às ${formatTime()} · ${analysis.contributors.length} colaborador(es).`, "success", "done");
    } catch (err) {
      if (err instanceof OperationCancelledError || controller.signal.aborted) {
        finish("Análise cancelada.", "warning", "cancelled");
      } else {
        setError(err);
        finish(`Erro: ${err.message}`, "error", "error");
      }
    }
  }, [addLog, finish]);
```

Repare como o `onProgress` é a **ponte** entre o `core` (que não conhece React) e o estado da tela.

```js
  const cancel = useCallback(() => {
    if (controllerRef.current && !controllerRef.current.signal.aborted) {
      controllerRef.current.abort();
      setMessage("Cancelando…");
    }
  }, []);

  // Reordena localmente: não precisa consultar a API de novo
  const resort = useCallback((criterion) => {
    setResult((current) => current ? current.withContributors(rankContributors(current.contributors, criterion)) : current);
  }, []);

  return {
    status, running: status === "running", analyzing: status === "running",
    result, error, log, message, setMessage, progress, hasToken, addLog, start, cancel, resort,
  };
}
```

> 🤔 **Por que o `resort` não chama a API?** Os dados já estão na memória. Trocar o critério é só reordenar: instantâneo e sem gastar o limite do GitHub.

Na Peça 19 você vai acrescentar aqui o estado `fileTypes`, `fileTypesStatus`, `fileTypesError` e a função `startFileTypes` (mesmo padrão do `start`), e `running` passará a considerar os dois.

---

## Peça 11 — Formulário e barra de status

### 11.1 `AnalysisForm.jsx` (um formulário "controlado")

Num **formulário controlado**, o valor de cada campo vem do **estado** e cada digitação atualiza o estado. O React vira a "fonte da verdade".

```jsx
import { FiGithub, FiKey, FiPlay, FiSquare } from "react-icons/fi";
import { SORT_CRITERIA } from "../../core";
import "./ContributorStats.css";

export default function AnalysisForm({ values, onChange, onSubmit, onCancel, running, hasToken }) {
  const set = (field) => (event) =>
    onChange({
      ...values,
      [field]: event.target.type === "checkbox" ? event.target.checked : event.target.value,
    });

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };
```

- `set("url")` devolve uma **função** pronta para o `onChange` daquele campo. Um único ajudante serve para todos os campos.
- `{ ...values, [field]: ... }` copia os valores e troca só o campo alterado.
- `event.preventDefault()` impede o navegador de recarregar a página ao enviar o formulário.

O campo de URL e o seletor de critério:

```jsx
  return (
    <form className="cs-card cs-form" onSubmit={handleSubmit}>
      <div className="cs-form-grid">
        <label className="cs-field cs-field-url">
          <span>Repositório</span>
          <div className="cs-input-icon">
            <FiGithub aria-hidden="true" />
            <input value={values.url} onChange={set("url")} placeholder="https://github.com/dono/repositorio ou dono/repositorio" autoComplete="off" spellCheck="false" disabled={running} />
          </div>
        </label>
        <label className="cs-field">
          <span>Ordenar ranking por</span>
          <select value={values.criterion} onChange={set("criterion")}>
            {SORT_CRITERIA.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>
      </div>
```

> 📘 **Listas e `key`:** ao gerar elementos com `.map()`, cada um precisa de uma `key` única. É como a etiqueta que o React usa para saber qual item é qual quando a lista muda.

Repare que o `select` **não** fica desabilitado durante a análise: trocar o critério só reordena.

Depois, os três checkboxes (todas as branches, contar merges, data exata), os botões e a dica do token:

```jsx
      <div className="cs-form-bottom">
        <div className="cs-checks">
          <label className="cs-check">
            <input type="checkbox" checked={values.allBranches} onChange={set("allBranches")} disabled={running} />
            Considerar todas as branches (não só a padrão)
          </label>
          {/* "Contar commits de merge": disabled={running || !values.allBranches} */}
          {/* "Buscar data exata do último commit": disabled={running || values.allBranches} */}
        </div>
        <div className="cs-actions">
          <button type="button" className="cs-button cs-button-ghost" onClick={onCancel} disabled={!running} title="Cancelar (Esc)">
            <FiSquare aria-hidden="true" /> Cancelar
          </button>
          <button type="submit" className="cs-button" disabled={running}>
            <FiPlay aria-hidden="true" /> {running ? "Analisando…" : "Analisar repositório"}
          </button>
        </div>
      </div>
      <p className={`cs-token-hint${hasToken === false ? " is-warning" : ""}`}>
        <FiKey aria-hidden="true" /> {tokenHint}
      </p>
    </form>
  );
}
```

Calcule `tokenHint` antes do `return` com um ternário de três casos: `null` → "Verificando o token do servidor…", `true` → "Token carregado do .env.local (fica só no servidor).", `false` → "Sem GITHUB_TOKEN: só a branch padrão de repositórios públicos (60 req/h).".

> 🤔 **Por que desabilitar opções?** "Contar merges" só faz sentido em todas as branches; "data exata" só faz sentido na branch padrão (em todas as branches a data já é exata). A interface evita combinações sem sentido.

### 11.2 `ContributorStats.jsx` (primeira versão)

Este é o componente que **junta todas as peças**. Comece simples:

```jsx
import { useEffect, useState } from "react";
import CONFIG from "../../config/contributorStatsConfig";
import { SortCriterion } from "../../core";
import AnalysisForm from "./AnalysisForm";
import useContributorStats from "./useContributorStats";
import "./ContributorStats.css";

export default function ContributorStats({ repoUrl = CONFIG.DEFAULT_REPO_URL }) {
  const stats = useContributorStats();
  const { result, running, start, cancel, resort } = stats;
  const [form, setForm] = useState({
    url: repoUrl,
    criterion: SortCriterion.COMMITS,
    allBranches: CONFIG.DEFAULT_ALL_BRANCHES,
    includeMerges: CONFIG.DEFAULT_INCLUDE_MERGES,
    fetchExactDates: CONFIG.DEFAULT_EXACT_DATES,
  });

  const handleChange = (next) => {
    if (next.criterion !== form.criterion) resort(next.criterion);
    setForm(next);
  };
```

A barra de status com a barra de progresso:

```jsx
  const { progress } = stats;
  const percent = progress ? Math.round((progress.current / progress.total) * 100) : null;

  return (
    <div className="cs">
      <AnalysisForm values={form} onChange={handleChange} onSubmit={() => start(form)} onCancel={cancel} running={running} hasToken={stats.hasToken} />

      <div className={`cs-status is-${stats.status}`} role="status">
        <span className="cs-status-text" title={stats.message}>{stats.message}</span>
        <span className={`cs-progress${running && percent === null ? " is-indeterminate" : ""}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent ?? undefined}>
          <span style={{ width: percent === null ? undefined : `${percent}%` }} />
        </span>
      </div>

      {stats.status === "error" && stats.error && (
        <div className="cs-message" role="alert">
          <strong>Não foi possível analisar o repositório</strong>
          <span>{stats.error.message}</span>
        </div>
      )}
    </div>
  );
}
```

- Quando não sabemos o total (`percent === null`), a barra fica **indeterminada** (uma faixa que corre de um lado para o outro, com `@keyframes` no CSS).
- `style={{ width: ... }}`: no JSX, `style` recebe um **objeto** JavaScript (as chaves duplas são "JS dentro do JSX" + "objeto").
- `role="status"` e `role="alert"` fazem leitores de tela anunciarem as mudanças.

Crie `ContributorStats.css` com as classes `.cs`, `.cs-card`, `.cs-form`, `.cs-form-grid`, `.cs-field`, `.cs-input-icon`, `.cs-checks`, `.cs-check`, `.cs-actions`, `.cs-button`, `.cs-button-ghost`, `.cs-token-hint`, `.cs-status` (com variações `.is-running`, `.is-done`, `.is-error`, `.is-cancelled`), `.cs-progress` (e `.is-indeterminate` com a animação `cs-indeterminate`) e `.cs-message`. Este é o maior arquivo do projeto (mais de 2.000 linhas, porque cobre todas as abas e a impressão); use o arquivo final como referência visual e vá acrescentando as classes de cada peça conforme avança.

Por fim, no `App.jsx`, troque o `<p>Em breve...</p>` por `<ContributorStats />` (e importe-o).

Uma última coisa: quando a análise termina, queremos aplicar o critério atual (caso o usuário o tenha trocado durante a análise):

```jsx
  const { status } = stats;
  const { criterion } = form;
  useEffect(() => {
    if (status === "done") resort(criterion);
  }, [status]);
```

### ✅ Checkpoint

`npm run dev` → cole a URL de um repositório seu e clique em **Analisar repositório**. A barra de status deve mostrar as etapas ("Listando as branches…", "Branch main: 12 commit(s) padrão.") e terminar em verde com "Análise de ... concluída". Clique em **Cancelar** no meio de uma análise: deve aparecer "Análise cancelada.". Teste uma URL inválida (`gitlab.com/a/b`): deve aparecer a caixa vermelha de erro.

> ⚠️ **Erro comum:** "A rota /api/github não existe aqui". Você provavelmente abriu o projeto por outro servidor (como o Live Server do VS Code). Use sempre `npm run dev`.

---

## Peça 12 — Os indicadores: `format.js` e `ContributorStatCards`

### 12.1 `format.js` (números no padrão brasileiro)

`Intl.NumberFormat` formata números conforme o idioma: `1234` vira `"1.234"` em pt-BR.

```js
export function formatInt(value = 0, signed = false) {
  const text = new Intl.NumberFormat("pt-BR").format(Math.abs(value));
  if (value < 0) return `-${text}`;
  return signed ? `+${text}` : text;
}

export const formatDecimal = (value = 0, digits = 1) =>
  new Intl.NumberFormat("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

export const formatTime = (date = new Date()) => date.toLocaleTimeString("pt-BR");
```

Acrescente também `formatPercent(share)` (`0.425` → `"42,5%"`), `formatDayMonth("2026-10-16")` → `"16/10"` e `heatLevel(value, max)`, que devolve um nível de 0 a 4 para os mapas de calor (Peça 18):

```js
export function heatLevel(value, max) {
  if (!value) return 0;
  return Math.min(4, Math.max(1, Math.ceil((value / max) * 4)));
}
```

### 12.2 `ContributorStatCards.jsx`

Quatro cartões: colaboradores, commits, linhas inseridas e linhas deletadas. Em vez de repetir o JSX quatro vezes, descrevemos os cartões como **dados** e usamos um `.map()`:

```jsx
import { FiGitCommit, FiMinusCircle, FiPlusCircle, FiUsers } from "react-icons/fi";
import { formatDecimal, formatInt } from "./format";

export default function ContributorStatCards({ result }) {
  const n = result?.contributors.length ?? 0;
  const net = result?.totalNetImpact ?? 0;

  const items = [
    { icon: FiUsers, label: "Colaboradores", value: result ? formatInt(n) : "—", note: result ? "com ao menos um commit" : null },
    { icon: FiGitCommit, label: "Commits", value: result ? formatInt(result.totalCommits) : "—",
      note: result ? `média de ${formatDecimal(n ? result.totalCommits / n : 0)} por colaborador` : null },
    { icon: FiPlusCircle, label: "Linhas inseridas", value: result ? formatInt(result.totalAdditions) : "—", note: result ? "linhas adicionadas" : null, tone: "success" },
    { icon: FiMinusCircle, label: "Linhas deletadas", value: result ? formatInt(result.totalDeletions) : "—",
      note: result ? `impacto líquido ${formatInt(net, true)}` : null, noteTone: net >= 0 ? "success" : "danger", tone: "danger" },
  ];

  return (
    <ul className="cs-kpis">
      {items.map(({ icon: Icon, label, value, note, tone, noteTone }) => (
        <li key={label} className={`cs-kpi${tone ? ` is-${tone}` : ""}`}>
          <span className="cs-kpi-label"><Icon aria-hidden="true" /> {label}</span>
          <span className="cs-kpi-value">{value}</span>
          <span className={`cs-kpi-note${noteTone ? ` is-${noteTone}` : ""}`}>{note ?? " "}</span>
        </li>
      ))}
    </ul>
  );
}
```

- `result?.contributors` usa o **encadeamento opcional** (`?.`): se `result` for `null`, o resultado é `undefined` em vez de erro.
- `?? 0` (**coalescência nula**) usa `0` quando o valor da esquerda é `null` ou `undefined`.
- Antes da análise, os cartões mostram `—`: a tela nunca fica "quebrada".

Coloque `<ContributorStatCards result={result} />` logo depois da caixa de erro no `ContributorStats.jsx` e crie as classes `.cs-kpis` (grade de 4 colunas que vira 2 e depois 1 no celular), `.cs-kpi`, `.cs-kpi-label`, `.cs-kpi-value` e `.cs-kpi-note`.

### ✅ Checkpoint

Os quatro cartões aparecem com `—` e, após a análise, com os totais. Troque o critério de ordenação: os totais **não** mudam (só a ordem, que você verá na próxima peça).

---

## Peça 13 — A tabela do ranking: `RankingTable.jsx`

Esta é a peça mais "interativa": filtro, ordenação por coluna, Top 3 em destaque, linha expansível com as branches, copiar usuário e abrir perfil.

### 13.1 As colunas como dados

```jsx
import { Fragment, useMemo, useState } from "react";
import { FiChevronDown, FiChevronUp, FiCopy, FiDownload, FiExternalLink, FiGitBranch, FiHelpCircle, FiSearch } from "react-icons/fi";
import CONFIG from "../../config/contributorStatsConfig";
import { todayISO } from "../../core";
import { formatInt } from "./format";

const COLUMNS = [
  { id: "rank", title: "#", align: "center", value: (c) => c.rank },
  { id: "user", title: "Usuário", align: "left", value: (c) => c.username.toLowerCase() },
  { id: "commits", title: "Commits", align: "right", value: (c) => c.commits },
  { id: "add", title: "Inseridas", align: "right", value: (c) => c.additions },
  { id: "del", title: "Deletadas", align: "right", value: (c) => c.deletions },
  { id: "net", title: "Impacto líquido", align: "right", value: (c) => c.netImpact },
  { id: "last", title: "Último commit", align: "center", value: (c) => c.lastCommit ?? "" },
  { id: "idle", title: "Dias sem commit", align: "right", value: (c) => c.daysWithoutCommit() ?? Number.MAX_SAFE_INTEGER, help: "Dias corridos desde o último commit..." },
  { id: "unmerged", title: "Fora da padrão", align: "right", value: (c) => c.unmergedCommits ?? 0, help: "Commits da pessoa que estão só em outras branches..." },
];
```

Cada coluna sabe **como extrair seu valor** para ordenar. Assim, uma única função de ordenação serve para todas. (Escreva o texto completo dos `help`, explicando cada coluna; veja o arquivo final.)

### 13.2 Um mini componente: a interrogação de ajuda

```jsx
function HelpTip({ id, text }) {
  return (
    <span className="cs-help" tabIndex={0} aria-describedby={id} onClick={(e) => e.stopPropagation()}>
      <FiHelpCircle aria-hidden="true" />
      <span className="cs-help-text" role="tooltip" id={id}>{text}</span>
    </span>
  );
}
```

O texto aparece no `:hover` **e** no `:focus` (CSS), então quem navega com `Tab` também consegue ler. `tabIndex={0}` torna o `span` focável.

### 13.3 Estado da tabela e `useMemo`

```jsx
export default function RankingTable({ result, onExport, onCopied }) {
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState(null); // { col, desc }
  const [openRow, setOpenRow] = useState(null);
  const [lastResult, setLastResult] = useState(result);

  // Novo resultado (nova análise ou novo critério): volta para a ordem do ranking
  if (result !== lastResult) {
    setLastResult(result);
    setSort(null);
    setOpenRow(null);
  }
```

> 🤔 **Por que esse `if` fora de um efeito?** É o jeito recomendado pelo React de "reiniciar" um estado quando uma prop muda: comparar com o valor anterior **durante** a renderização. É mais simples (e evita um redesenho a mais) do que usar `useEffect`.

```jsx
  const rows = useMemo(() => {
    let items = [...(result?.contributors ?? [])];
    const term = filter.trim().toLowerCase();
    if (term) items = items.filter((c) => c.username.toLowerCase().includes(term));
    if (sort) {
      const { value } = COLUMNS.find((col) => col.id === sort.col);
      items.sort((a, b) => {
        const x = value(a), y = value(b);
        const cmp = x < y ? -1 : x > y ? 1 : 0;
        return sort.desc ? -cmp : cmp;
      });
    }
    return items;
  }, [result, filter, sort]);
```

> 📘 **`useMemo`:** guarda o resultado de um cálculo e só refaz quando as dependências (`[result, filter, sort]`) mudam. Evita refiltrar e reordenar a cada redesenho.

Clicar no mesmo cabeçalho inverte a ordem; texto começa crescente, números decrescente:

```jsx
  const sortBy = (col) =>
    setSort((current) =>
      current?.col === col ? { col, desc: !current.desc } : { col, desc: !["user", "rank"].includes(col) }
    );
```

Copiar o nome de usuário usa a API da área de transferência:

```jsx
  const copyUsername = async (c) => {
    try {
      await navigator.clipboard.writeText(c.username);
      onCopied?.(`'${c.username}' copiado para a área de transferência.`);
    } catch {
      onCopied?.("Não foi possível copiar (permissão da área de transferência).");
    }
  };
```

### 13.4 O JSX da tabela

O cabeçalho do cartão tem o título, o campo de filtro e o botão **Exportar CSV** (`onClick={onExport}`, desabilitado sem dados). Na tabela, o cabeçalho é gerado a partir de `COLUMNS`:

```jsx
<thead>
  <tr>
    {COLUMNS.map((col) => (
      <th key={col.id} className={`is-${col.align}`} aria-sort={sort?.col === col.id ? (sort.desc ? "descending" : "ascending") : undefined}>
        <span className="cs-th-inner">
          <button type="button" onClick={() => sortBy(col.id)}>
            {col.title}
            {sort?.col === col.id && (sort.desc ? <FiChevronDown /> : <FiChevronUp />)}
          </button>
          {col.help && <HelpTip id={`cs-help-${col.id}`} text={col.help} />}
        </span>
      </th>
    ))}
    <th className="is-center cs-th-actions">Ações</th>
  </tr>
</thead>
```

Cada colaborador pode ocupar **duas** linhas (a normal e a das branches, se aberta). Como um `.map()` precisa devolver **um** elemento, usamos `Fragment`, um "embrulho invisível":

```jsx
{rows.map((c) => {
  const open = openRow === c.rank;
  return (
    <Fragment key={c.rank}>
      <tr className={c.rank <= 3 ? `is-top is-top-${c.rank}` : undefined} onDoubleClick={() => openProfile(c)}>
        <td className="is-center"><span className="cs-rank">{c.rank}º</span></td>
        <td className="cs-user">{/* link para c.profileUrl ou só o nome */}</td>
        <td className="is-right">{formatInt(c.commits)}</td>
        {/* ... inseridas, deletadas, impacto (com sinal), último commit,
             dias sem commit (classe cs-idle-warn se >= CONFIG.INACTIVE_DAYS),
             fora da padrão ("–" quando null) */}
        <td className="is-center cs-row-actions">
          <button type="button" onClick={() => setOpenRow(open ? null : c.rank)} aria-expanded={open}><FiGitBranch /></button>
          <button type="button" onClick={() => copyUsername(c)}><FiCopy /></button>
          <button type="button" onClick={() => openProfile(c)} disabled={!c.profileUrl}><FiExternalLink /></button>
        </td>
      </tr>
      {open && (
        <tr className="cs-branches-row">
          <td colSpan={COLUMNS.length + 1}>{/* lista de c.branches */}</td>
        </tr>
      )}
    </Fragment>
  );
})}
```

Não esqueça da linha de "vazio" quando `rows.length === 0`, com três mensagens possíveis (sem análise, sem colaboradores, filtro sem resultado). As classes `.is-top-1`, `.is-top-2` e `.is-top-3` dão as cores de ouro, prata e bronze.

Coloque `<RankingTable result={result} onCopied={stats.setMessage} />` no `ContributorStats.jsx`, depois dos cartões.

### ✅ Checkpoint

Analise um repositório. A tabela aparece com o Top 3 colorido. Clique em "Commits" duas vezes e veja a ordem inverter. Digite parte de um nome no filtro. Clique no ícone de branch de alguém com commits fora da padrão e veja a lista. Passe o mouse no **?** de "Fora da padrão".

---

## Peça 14 — Exportar CSV: `exporter.js` e o atalho `Ctrl+E`

### 14.1 Montando o CSV

Crie `src/core/exporter.js`:

```js
export const CSV_FIELDS = [
  "Posição", "Nome de Usuário", "URL Perfil", "Commits Totais", "Linhas Inseridas",
  "Linhas Deletadas", "Impacto Líquido (Ins - Del)", "Último Commit",
  "Dias sem Commit (até hoje)", "Commits Fora da Branch Padrão", "Branches (não mergeadas)",
];

export const defaultCsvFilename = (repoName) => `ranking_contribuicao_${repoName}.csv`;

export function csvCell(value, delimiter = ";") {
  const text = String(value ?? "");
  if (text.includes(delimiter) || /["\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}
```

- Usamos `;` como separador porque é o padrão do Excel em português (a vírgula é o separador decimal).
- `csvCell` só coloca aspas quando necessário e "escapa" aspas internas duplicando-as.

```js
export function buildCsv(contributors, delimiter = ";") {
  if (!contributors?.length) throw new Error("Não há dados de ranking para exportar.");
  const lines = [CSV_FIELDS.map((f) => csvCell(f, delimiter)).join(delimiter)];
  for (const c of contributors) {
    const row = c.toRow();
    lines.push(CSV_FIELDS.map((f) => csvCell(row[f], delimiter)).join(delimiter));
  }
  return `${lines.join("\r\n")}\r\n`;
}
```

Lembra do `toRow()` da Peça 6? É aqui que ele é usado.

### 14.2 Baixando um arquivo sem servidor

```js
export function downloadCsv(csvText, filename) {
  const blob = new Blob(["﻿", csvText], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export function exportToCsv(contributors, filename) {
  return downloadCsv(buildCsv(contributors), filename);
}
```

- Um **Blob** é um "arquivo na memória". `URL.createObjectURL` gera um endereço temporário para ele.
- Criamos um link invisível com o atributo `download` e "clicamos" nele por código.
- O `"﻿"` no início é o **BOM do UTF-8**: sem ele, o Excel mostra "ConstruÃ§Ã£o" em vez de "Construção".

> ⚠️ **Erro comum:** esquecer o `revokeObjectURL`. O arquivo ficaria ocupando memória até a página fechar.

Acrescente a linha correspondente no `core/index.js`:

```js
export { CSV_FIELDS, buildCsv, defaultCsvFilename, exportToCsv } from "./exporter";
```

### 14.3 Ligando o botão e o atalho

No `ContributorStats.jsx`:

```jsx
  const { addLog, setMessage } = stats;

  const handleExport = useCallback(() => {
    if (!result?.contributors.length) return;
    try {
      const file = exportToCsv(result.contributors, defaultCsvFilename(result.repo));
      addLog(`Ranking exportado para ${file}`, "success");
      setMessage(`CSV salvo como ${file}`);
    } catch (error) {
      addLog(`Erro ao exportar: ${error.message}`, "error");
    }
  }, [result, addLog, setMessage]);

  // Atalhos: Esc cancela · Ctrl+E / Cmd+E exporta o CSV
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") cancel();
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "e") {
        event.preventDefault();
        handleExport();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancel, handleExport]);
```

Passe `onExport={handleExport}` para a `RankingTable`.

> 🤔 **Por que a "faxina" no `return` do efeito?** Sem o `removeEventListener`, cada redesenho adicionaria **mais um** ouvinte, e um `Ctrl+E` baixaria vários arquivos. `metaKey` é a tecla `Cmd` do Mac.

### ✅ Checkpoint

Após uma análise, aperte `Ctrl+E` (ou clique em **Exportar CSV**). Um arquivo `ranking_contribuicao_<repo>.csv` é baixado. Abra no Excel ou LibreOffice: colunas separadas e acentos corretos.

---

## Peça 15 — Gráfico Top 10 só com CSS: `TopContributorsChart.jsx`

Um gráfico de barras é, no fundo, uma lista de retângulos com larguras proporcionais. Não precisamos de biblioteca!

```jsx
import { useState } from "react";
import { formatInt } from "./format";

const CHART_METRICS = {
  Commits: (c) => c.commits,
  "Linhas inseridas": (c) => c.additions,
  "Linhas deletadas": (c) => c.deletions,
  "Impacto líquido": (c) => c.netImpact,
};

const short = (name, limit = 22) => (name.length <= limit ? name : `${name.slice(0, limit - 1)}…`);

export default function TopContributorsChart({ result }) {
  const [metric, setMetric] = useState("Commits");
  const value = CHART_METRICS[metric];

  const top = result ? [...result.contributors].sort((a, b) => value(b) - value(a)).slice(0, 10) : [];
  const max = Math.max(1, ...top.map((c) => Math.abs(value(c))));
```

- O estado `metric` é **local** deste componente: o gráfico escolhe sua métrica sem afetar a tabela.
- `max` é o maior valor; cada barra terá largura `valor / max × 100%`. O `Math.max(1, ...)` evita divisão por zero.

```jsx
  return (
    <section className="cs-card">
      <div className="cs-card-head">
        <div><h3>Top 10</h3><p className="cs-card-note">Comparativo por métrica</p></div>
        <select className="cs-select" value={metric} onChange={(e) => setMetric(e.target.value)} aria-label="Métrica do gráfico">
          {Object.keys(CHART_METRICS).map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      {!top.length ? (
        <p className="cs-empty">Os dados aparecerão aqui após a análise.</p>
      ) : (
        <ol className="cs-chart">
          {top.map((c, i) => {
            const v = value(c);
            return (
              <li key={c.rank}>
                <span className="cs-chart-label" title={c.username}>{short(c.username)}</span>
                <span className="cs-chart-track">
                  <span className={`cs-chart-bar${v < 0 ? " is-negative" : ""}`} style={{ width: `${Math.max(2, (Math.abs(v) / max) * 100)}%`, "--i": i }} />
                </span>
                <span className="cs-chart-value">{formatInt(v)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
```

O `"--i": i` cria uma **variável CSS** por barra. No CSS, use `animation-delay: calc(var(--i) * 40ms)` para as barras "crescerem" uma após a outra. Impacto negativo fica vermelho (`.is-negative`).

No `ContributorStats.jsx`, agrupe a tabela e o gráfico:

```jsx
<div className="cs-sections">
  <RankingTable result={result} onExport={handleExport} onCopied={setMessage} />
  <TopContributorsChart result={result} />
</div>
```

### ✅ Checkpoint

Abaixo da tabela, o gráfico Top 10 aparece. Troque para "Impacto líquido": quem deletou mais do que inseriu aparece em vermelho.

---

## Peça 16 — Abas e log de execução

### 16.1 `ExecutionLog.jsx`

```jsx
import { useEffect, useRef } from "react";

export default function ExecutionLog({ entries }) {
  const boxRef = useRef(null);

  // Rola (só a caixa do log) para o fim a cada nova linha
  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [entries.length]);

  return (
    <section className="cs-card">
      <div ref={boxRef} className="cs-log" role="log" aria-live="polite">
        {!entries.length && <p className="cs-empty">Nenhuma análise executada ainda.</p>}
        {entries.map((e) => (
          <p key={e.id} className={`cs-log-line is-${e.level}`}>
            <time>{e.time}</time> {e.message}
          </p>
        ))}
      </div>
    </section>
  );
}
```

Aqui o `useRef` tem seu **segundo uso**: `ref={boxRef}` dá acesso direto ao elemento do DOM, para mexer no `scrollTop`.

### 16.2 As abas no `ContributorStats.jsx`

Abas são só um estado dizendo qual está ativa:

```jsx
const [tab, setTab] = useState("ranking");
```

E uma função que devolve o conteúdo de cada aba (vamos reaproveitá-la no PDF):

```jsx
const renderPanel = (id) => {
  if (id === "ranking") {
    return (
      <div className="cs-sections">
        <RankingTable result={result} onExport={handleExport} onCopied={setMessage} />
        <TopContributorsChart result={result} />
      </div>
    );
  }
  return null; // produtividade e tipos de arquivo entram nas Peças 18 e 19
};
```

Os botões das abas (repita o padrão para cada uma, com ícones `FiBarChart2`, `FiActivity`, `FiFileText`, `FiUsers` e `FiTerminal`):

```jsx
<div className="cs-tabs" role="tablist">
  <button type="button" role="tab" aria-selected={tab === "ranking"} className={tab === "ranking" ? "is-active" : undefined} onClick={() => setTab("ranking")}>
    <FiBarChart2 aria-hidden="true" /> Ranking
  </button>
  {/* Produtividade · Tipos de arquivo por aluno · Tipos de arquivo por grupo */}
  <button type="button" role="tab" aria-selected={tab === "log"} className={tab === "log" ? "is-active" : undefined} onClick={() => setTab("log")}>
    <FiTerminal aria-hidden="true" /> Log de execução
    {stats.log.length > 0 && <span className="cs-badge">{stats.log.length}</span>}
  </button>
</div>

{tab !== "log" && renderPanel(tab)}
{tab === "log" && <ExecutionLog entries={stats.log} />}
```

E, no efeito que roda quando `status === "done"`, acrescente `setTab("ranking")` para voltar ao ranking após cada análise.

### ✅ Checkpoint

Clique em **Log de execução**: todas as etapas aparecem com horário e cor por nível, e o contador na aba mostra quantas linhas há.

---

## Peça 17 — Título do trabalho e Exportar PDF

### 17.1 `AnalysisHeader.jsx`

```jsx
import { FiBookOpen, FiExternalLink, FiPrinter } from "react-icons/fi";

export default function AnalysisHeader({ result, onExportPdf, pdfState, disabled }) {
  if (!result) return null;
  const repoUrl = `https://github.com/${result.fullName}`;
  const generatedAt = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

  return (
    <section className="cs-card cs-work">
      <FiBookOpen className="cs-work-icon" aria-hidden="true" />
      <div className="cs-work-main">
        <h2 className="cs-work-title">{result.title ?? result.repo}</h2>
        <p className="cs-work-repo">
          <a href={repoUrl} target="_blank" rel="noreferrer">{result.fullName} <FiExternalLink aria-hidden="true" /></a>
          <span> · {result.scopeLabel}</span>
          {!result.title && <span> · sem título no README.md</span>}
          <span className="cs-print-only"> · relatório gerado em {generatedAt}</span>
        </p>
      </div>
      <button type="button" className="cs-button cs-button-small cs-work-pdf" onClick={onExportPdf} disabled={disabled || pdfState !== null}>
        <FiPrinter aria-hidden="true" />
        {pdfState === "preparing" ? "Preparando PDF…" : "Exportar PDF"}
      </button>
    </section>
  );
}
```

- `return null` = "não desenhe nada". Antes da análise, o cabeçalho simplesmente não existe.
- `rel="noreferrer"` em links com `target="_blank"` é uma boa prática de segurança.
- `.cs-print-only` fica escondido na tela e aparece só na impressão.

Coloque `<AnalysisHeader ... />` entre a caixa de erro e os cartões.

### 17.2 PDF sem biblioteca: `window.print()` + `@media print`

A ideia: quando o usuário clica em **Exportar PDF**, mostramos **todas** as abas (menos o log) uma embaixo da outra e abrimos a janela de impressão do navegador, onde ele escolhe **Salvar como PDF**. O texto continua selecionável e não precisamos de nenhuma biblioteca.

No `ContributorStats.jsx`, um estado com três valores: `null` (nada), `"preparing"` (buscando dados que faltam) e `"printing"`:

```jsx
const REPORT_SECTIONS = [
  { id: "ranking", title: "Ranking" },
  { id: "productivity", title: "Produtividade" },
  { id: "files-student", title: "Tipos de arquivo por aluno" },
  { id: "files-group", title: "Tipos de arquivo por grupo" },
];

const [pdfState, setPdfState] = useState(null);
```

Um efeito reage quando o estado vira `"printing"`:

```jsx
useEffect(() => {
  if (pdfState !== "printing") return undefined;
  const previousTitle = document.title;
  document.title = `analise_completa_${result.repo}`; // vira o nome sugerido do PDF
  const finish = () => {
    document.title = previousTitle;
    setPdfState(null);
  };
  window.addEventListener("afterprint", finish, { once: true });
  const timer = setTimeout(() => {
    addLog("Relatório completo aberto para impressão (Salvar como PDF)", "success");
    window.print();
  }, 400);
  return () => {
    clearTimeout(timer);
    window.removeEventListener("afterprint", finish);
    document.title = previousTitle;
  };
}, [pdfState]);
```

- Os 400 ms dão tempo para o React desenhar o relatório completo antes de imprimir.
- `afterprint` dispara quando a janela de impressão fecha: voltamos ao normal.

E no JSX, troque a renderização das abas:

```jsx
{pdfState === "printing" ? (
  <div className="cs-report">
    {REPORT_SECTIONS.map(({ id, title }) => (
      <section key={id} className="cs-report-section">
        <h2 className="cs-report-title">{title}</h2>
        {renderPanel(id)}
      </section>
    ))}
  </div>
) : (
  tab !== "log" && renderPanel(tab)
)}
{tab === "log" && pdfState !== "printing" && <ExecutionLog entries={stats.log} />}
```

No CSS, o bloco `@media print` faz a mágica: página A4 em paisagem, esconde formulário, abas, botões e filtros, e força cada seção a começar numa página nova:

```css
@media print {
  @page {
    size: A4 landscape;
    margin: 10mm;
  }
  .cs-form, .cs-tabs, .cs-status, .cs-button { display: none !important; }
  .cs-print-only { display: inline !important; }
  .cs-report-section + .cs-report-section { break-before: page; }
}
```

(O arquivo final tem um bloco `@media print` bem mais completo, ajustando cores, tabelas e mapas de calor para o papel.)

Por enquanto, `handleExportPdf` pode ser simplesmente `() => setPdfState("printing")`. Na Peça 19 ele vai ganhar a etapa `"preparing"`, que busca os tipos de arquivo antes de imprimir, e um efeito que passa de `"preparing"` para `"printing"` quando a busca termina.

### ✅ Checkpoint

Após uma análise, o título do README aparece no topo. Clique em **Exportar PDF**: a janela de impressão abre só com os resultados. Escolha "Salvar como PDF" e confira o nome sugerido `analise_completa_<repo>.pdf`.

---

## Peça 18 — A aba Produtividade

Esta aba foi pensada para o **professor avaliar um trabalho em grupo**. A boa notícia: **tudo é calculado no navegador**, a partir dos commits que a análise já trouxe. Trocar período, prazo ou integrantes **não gasta chamadas à API**.

Por ser grande (o `productivity.js` tem quase 700 linhas), aqui vamos focar nas **ideias** e nos trechos-chave. Use o arquivo final como referência para os detalhes.

### 18.1 A regra: `src/core/productivity.js`

A função principal é:

```js
export function computeProductivity(result, {
  start = "", deadline = "", members = [], ignoreBots = true,
  largeCommitLines = CONFIG.LARGE_COMMIT_LINES,
  finalStretchDays = CONFIG.FINAL_STRETCH_DAYS,
  inactiveDays = CONFIG.INACTIVE_DAYS,
} = {}) {
  const detailed = Array.isArray(result?.commitRecords);
  // ...
}
```

- Se `detailed` for `true` (modo todas as branches), ela percorre cada commit e calcula: dias ativos, horário (dia da semana × hora), commits grandes, mensagens genéricas, reta final, após o prazo...
- No modo só a branch padrão, ela usa as **semanas** (`weeks`) do `/stats/contributors`, e algumas métricas ficam indisponíveis.

Algumas peças conceituais que valem a pena você escrever com calma:

**Equilíbrio do grupo com o coeficiente de Gini.** O Gini mede desigualdade: 0 = todos fizeram igual, 1 = uma pessoa fez tudo. O "equilíbrio" mostrado é `1 − Gini`:

```js
export function gini(values) {
  const xs = values.filter((v) => v >= 0);
  const n = xs.length;
  const sum = xs.reduce((s, v) => s + v, 0);
  if (n < 2 || sum === 0) return 0;
  const sorted = [...xs].sort((a, b) => a - b);
  const weighted = sorted.reduce((s, v, i) => s + (i + 1) * v, 0);
  return (2 * weighted) / (n * sum) - (n + 1) / n;
}

export function balanceLabel(balance) {
  if (balance >= 0.75) return { label: "Equilibrado", tone: "success" };
  if (balance >= 0.55) return { label: "Moderado", tone: "warning" };
  return { label: "Concentrado", tone: "danger" };
}
```

**Mensagens genéricas.** `classifyMessage(headline)` usa expressões regulares para reconhecer mensagens como "update", "fix", "Add files via upload" (arquivo enviado pelo navegador, sem git) ou mensagens curtas demais (`MIN_MESSAGE_LENGTH`).

**Integrantes.** `parseMembers("aluno1, aluno2")` transforma o texto digitado numa lista. Com a lista, quem **não fez nenhum commit** também aparece, com alerta crítico.

**Pontos de atenção.** `buildAlerts(...)` gera alertas em três níveis (crítico, verificar, contexto): sem commits, participação baixa, concentração, inatividade, reta final, commits enormes, após o prazo, não mergeados etc.

**CSV.** `buildProductivityCsv` e `exportProductivityToCsv` reaproveitam o `csvCell` e o `downloadCsv` da Peça 14.

Exporte as funções públicas no `core/index.js` (`WEEKDAYS`, `balanceLabel`, `buildProductivityCsv`, `classifyMessage`, `computeProductivity`, `defaultProductivityCsvFilename`, `exportProductivityToCsv`, `gini`, `parseMembers`).

### 18.2 O painel: `ProductivityPanel.jsx`

O padrão é o mesmo de antes: os filtros chegam por props (`options`) e o cálculo fica num `useMemo`:

```jsx
export default function ProductivityPanel({ result, options, onOptionsChange, addLog, setMessage }) {
  const set = (field) => (event) =>
    onOptionsChange({ ...options, [field]: event.target.type === "checkbox" ? event.target.checked : event.target.value });

  const analysis = useMemo(
    () => result ? computeProductivity(result, {
      start: options.start, deadline: options.deadline,
      members: parseMembers(options.members), ignoreBots: options.ignoreBots,
    }) : null,
    [result, options]
  );

  if (!result) {
    return <section className="cs-card"><p className="cs-empty">Analise um repositório para ver os indicadores de produtividade do grupo.</p></section>;
  }
  // ... formulário (início, prazo, integrantes, ignorar bots), indicadores do grupo e:
  // <AttentionList /> <ParticipationChart /> <WorkHoursHeatmap /> <WeeklyHeatmap /> <ProductivityTable />
}
```

> 🤔 **Por que os filtros ficam no `ContributorStats` e não aqui dentro?** Quando você troca de aba, o `ProductivityPanel` **sai da tela** e seu estado interno se perde. Guardando os filtros no componente pai, eles sobrevivem à troca de abas. Isso se chama **"elevar o estado"**.

No `ContributorStats.jsx`:

```jsx
const [productivity, setProductivity] = useState({
  start: CONFIG.DEFAULT_PERIOD_START,
  deadline: CONFIG.DEFAULT_DEADLINE,
  members: CONFIG.DEFAULT_MEMBERS,
  ignoreBots: CONFIG.DEFAULT_IGNORE_BOTS,
});
```

E no `renderPanel`:

```jsx
if (id === "productivity") {
  return <ProductivityPanel result={result} options={productivity} onOptionsChange={setProductivity} addLog={addLog} setMessage={setMessage} />;
}
```

### 18.3 Os subcomponentes

Cada bloco da aba é um componente que recebe `analysis` e só desenha:

| Componente | O que desenha | Truque principal |
| --- | --- | --- |
| `AttentionList.jsx` | Lista de alertas por nível | Agrupa por `alert.level` e usa ícones/cores por nível |
| `ParticipationChart.jsx` | % de commits e de linhas de cada integrante | Barras CSS como no Top 10 + uma linha tracejada na "parte esperada" (100% ÷ nº de integrantes) |
| `WeeklyHeatmap.jsx` | Integrante × semana | CSS Grid com `--weeks` colunas; cor de cada célula por `heatLevel` |
| `WorkHoursHeatmap.jsx` | Dia da semana × hora | Grade 7 × 24, do grupo ou de um aluno escolhido num `select` |
| `ProductivityTable.jsx` | Indicadores por integrante + "ficha do aluno" | Linha expansível (como as branches da Peça 13) |

Veja como o mapa de calor semanal usa o `heatLevel` da Peça 12 para escolher a classe de cor de cada célula:

```jsx
const cell = (w, n, m, key) => (
  <span
    key={key}
    className={`cs-heat is-l${heatLevel(n, m)}${w === deadlineWeek ? " is-deadline" : ""}`}
    title={`Semana de ${formatDateBR(w)}: ${formatInt(n)} commit(s)`}
  />
);
```

E no CSS, `.cs-heat.is-l0` a `.is-l4` vão do cinza ao verde-escuro, como o gráfico de contribuições do GitHub. A grade é montada com `grid-template-columns: ... repeat(var(--weeks), ...)`, usando a variável CSS passada pelo `style={{ "--weeks": weeks.length }}`.

> 💡 Os indicadores servem para **direcionar a conversa** com o grupo, não para substituir a avaliação: quantidade de commits e de linhas não mede qualidade, e programação em par não aparece aqui.

### ✅ Checkpoint

Analise um repositório de grupo com **todas as branches**. Abra a aba **Produtividade**, informe o início, o prazo e os logins dos integrantes. Os indicadores, alertas e mapas de calor mudam na hora, sem nova requisição (confira na aba Network do DevTools).

---

## Peça 19 — As abas Tipos de arquivo

Duas abas usam **a mesma busca** e mudam só a base do percentual:

| Aba | 100% é… | Exemplo |
| --- | --- | --- |
| **Por aluno** | o total do próprio aluno | fulano: *70% CSS · 30% JavaScript* |
| **Por grupo** | o total do grupo | o grupo alterou 1.000 linhas e fulano, 100 de JSON → *10% do código do grupo em JSON* |

### 19.1 Buscando os arquivos: `analyzeFileTypes` no `service.js`

Cada commit custa **1 requisição** (recurso `commit`, Peça 4.10). Por isso a busca é **sob demanda** (botão "Analisar tipos de arquivo") e limitada a `FILE_TYPES_MAX_COMMITS`.

```js
export async function analyzeFileTypes(result, { onProgress = noop, signal, client = new GitHubClient(), maxCommits = CONFIG.FILE_TYPES_MAX_COMMITS } = {}) {
  if (!result) throw new ContributorStatsError("Analise um repositório antes.");
  const { owner, repo } = result;

  let refs;
  if (result.commitRefs) {
    refs = result.commitRefs; // todas as branches: os mesmos commits do ranking
  } else {
    const list = await client.fetchCommitList(owner, repo, { signal }); // só a padrão: lista via REST
    refs = list.map((c) => ({ oid: c.sha, authorKey: c.login ? c.login.toLowerCase() : "(usuário desconhecido)", isMerge: c.isMerge }));
  }
  let candidates = refs.filter((r) => !r.isMerge).slice(0, maxCommits);
  // ... fila com até MAX_WORKERS trabalhadores (igual à Peça 9.2), chamando
  //     client.fetchCommitFiles(owner, repo, ref.oid, signal)
}
```

Dois detalhes importantes da fila nesta função:

- **Erros fatais** (limite da API, 401, 403) **param** a busca: não adianta tentar os outros commits. Se já houver commits lidos, devolvemos um resultado **parcial** (`partial: true`).
- Erros pontuais de um commit só são contados (`failed`) e a busca continua.

Merges nunca entram: o diff de um merge repete o que já foi contado.

No hook `useContributorStats`, crie os estados `fileTypes`, `fileTypesStatus`, `fileTypesError` e a função `startFileTypes`, seguindo **exatamente** o mesmo padrão do `start` (AbortController, `onProgress`, `try/catch`, cancelado vs. erro). Atualize `running` para `status === "running" || fileTypesStatus === "running"` e, no `start`, zere os tipos de arquivo (uma nova análise invalida os anteriores).

### 19.2 Classificando e agregando: `src/core/fileTypes.js`

Este módulo **não faz requisições**: só calcula. Ele começa com uma tabela de tipos (com as cores do GitHub):

```js
const TYPES = {
  JavaScript: { color: "#f1e05a", ext: ["js", "mjs", "cjs"] },
  "JavaScript (JSX)": { color: "#e0b100", ext: ["jsx"] },
  HTML: { color: "#e34c26", ext: ["html", "htm", "xhtml"] },
  CSS: { color: "#663399", ext: ["css"] },
  Java: { color: "#b07219", ext: ["java"] },
  Python: { color: "#3572a5", ext: ["py", "pyw", "ipynb"] },
  SQL: { color: "#e38c00", ext: ["sql"] },
  Markdown: { color: "#083fa1", ext: ["md", "mdx", "markdown"] },
  // ... TypeScript, C#, JSON, YAML, Imagens, Configuração e muitos outros
  Outros: { color: "#c3ccd6", ext: [] },
};

const EXT_TO_TYPE = new Map(Object.entries(TYPES).flatMap(([type, { ext }]) => ext.map((e) => [e, type])));
```

`EXT_TO_TYPE` "inverte" a tabela: em vez de tipo → extensões, vira extensão → tipo, para buscar rápido.

A função `classifyFile(path)` devolve o tipo **e** se o arquivo é **gerado** (não escrito pelo aluno): `package-lock.json`, `yarn.lock`, pastas `node_modules/`, `dist/`, `build/`, arquivos `*.min.js`, `*.map`...

```js
export function classifyFile(path) {
  const parts = String(path).toLowerCase().split("/");
  const name = parts[parts.length - 1];
  const dirs = parts.slice(0, -1);
  const generated = GENERATED_NAMES.has(name) || GENERATED_RE.test(name) || dirs.some((d) => GENERATED_DIRS.includes(d));
  let type = NAME_TO_TYPE[name];                 // 1) nome exato (Dockerfile, .gitignore...)
  if (!type && name.startsWith(".env")) type = "Configuração";
  if (!type) {
    const dot = name.lastIndexOf(".");           // 2) extensão
    if (dot >= 0 && dot < name.length - 1) type = EXT_TO_TYPE.get(name.slice(dot + 1));
  }
  if (!type) type = NAME_TO_TYPE[name.split(".")[0]]; // 3) nome-base
  return { type: type ?? "Outros", generated };
}
```

> 🤔 **Por que ignorar arquivos gerados?** Um único `npm install` pode adicionar 10.000 linhas no `package-lock.json`. Sem esse filtro, quem rodou o `npm install` pareceria o maior programador do grupo.

Depois vêm:

- `aggregateFileTypes(analysis, contributors, { metric, ignoreGenerated })`: soma as linhas por colaborador e por tipo, e calcula o percentual **sobre o total do aluno**. A `metric` pode ser `"changes"` (inseridas + deletadas), `"additions"` ou `"deletions"` (`FILE_TYPE_METRICS`).
- `groupFileTypes(aggregate)`: recalcula os percentuais **sobre o total do grupo** e monta "quem fez cada tipo".
- `describeShares`, `describeTypeOwners`: textos como *"70% CSS · 30% JavaScript"*.
- `buildFileTypeCsv` / `buildGroupFileTypeCsv` e as funções `export...ToCsv`.

Exporte-os no `core/index.js` (veja a lista completa no arquivo final).

### 19.3 O painel: `FileTypesPanel.jsx`

Um **único** componente desenha as duas abas, escolhendo a visão pela prop `view` (`"student"` ou `"group"`):

```jsx
const aggregate = useMemo(
  () => analysis ? aggregateFileTypes(analysis, result.contributors, { metric, ignoreGenerated }) : null,
  [analysis, result, metric, ignoreGenerated]
);
const group = useMemo(() => (isGroup && aggregate ? groupFileTypes(aggregate) : null), [isGroup, aggregate]);
```

Trocar a métrica ou a opção "ignorar gerados" **não** faz nova busca: só refaz o `useMemo`. Cada colaborador ganha uma barra empilhada (um `span` por tipo, com `width` = percentual e `background` = cor do tipo); na aba por grupo, a parte vazia da barra é o que os outros fizeram.

No `ContributorStats.jsx`, guarde as opções compartilhadas e ligue no `renderPanel`:

```jsx
const [fileTypeOptions, setFileTypeOptions] = useState({ metric: "changes", ignoreGenerated: CONFIG.DEFAULT_IGNORE_GENERATED });

// no renderPanel:
if (id === "files-student" || id === "files-group") {
  return (
    <FileTypesPanel
      key={id}
      view={id === "files-group" ? "group" : "student"}
      options={fileTypeOptions} onOptionsChange={setFileTypeOptions}
      result={result} analysis={stats.fileTypes} status={stats.fileTypesStatus} error={stats.fileTypesError}
      busy={running} hasToken={stats.hasToken}
      onStart={stats.startFileTypes} onCancel={cancel}
      addLog={addLog} setMessage={setMessage}
    />
  );
}
```

> 🤔 **Por que `key={id}`?** As duas abas usam o **mesmo** componente. Sem uma `key` diferente, o React reaproveitaria a instância ao trocar de aba e manteria o estado interno (linha aberta, filtro...). Com `key` diferente, cada aba tem sua própria instância.

### 19.4 Completando o Exportar PDF

Agora que os tipos de arquivo existem, o PDF precisa buscá-los antes de imprimir, se ainda não foram buscados:

```jsx
const handleExportPdf = async () => {
  if (!result || pdfState) return;
  if (!stats.fileTypes && stats.fileTypesStatus !== "running") {
    setPdfState("preparing");
    addLog("Exportar PDF: buscando os tipos de arquivo antes de gerar o relatório");
    await stats.startFileTypes();
    setPdfState("printing");
  } else if (stats.fileTypesStatus === "running") {
    setPdfState("preparing"); // espera a busca em andamento
  } else {
    setPdfState("printing");
  }
};

const { fileTypesStatus } = stats;
useEffect(() => {
  if (pdfState === "preparing" && fileTypesStatus !== "running") setPdfState("printing");
}, [pdfState, fileTypesStatus]);
```

Ajuste também a cor da barra de status: `const statusClass = stats.fileTypesStatus === "running" ? "running" : stats.status;`, e use `is-${statusClass}`.

### ✅ Checkpoint

Abra **Tipos de arquivo por aluno** e clique em **Analisar tipos de arquivo**. A barra de progresso avança commit a commit. No fim, cada aluno tem sua barra colorida. Mude para **por grupo**: os dados aparecem na hora, sem nova busca. Desmarque "Ignorar arquivos gerados" e veja o `package-lock.json` distorcer tudo. 😉

---

## Peça 20 — Deploy na Vercel

Lembra que o `api/github.js` já é uma **Vercel Function**? Publicar é simples:

1. Suba o projeto para um repositório no GitHub (confira antes: o `.env.local` **não** pode aparecer no `git status`).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. A Vercel detecta o preset **Vite** sozinha.
3. Abra **Environment Variables** e cadastre:

   | Key | Value |
   | --- | --- |
   | `GITHUB_TOKEN` | o seu token (`github_pat_...`) |
   | `GITHUB_ALLOWED_OWNERS` | (opcional, mas recomendado) ex.: `sua-organizacao,seu-usuario` |

4. Clique em **Deploy**.

Em produção, a Vercel serve o `dist/` gerado pelo `npm run build` e transforma `api/github.js` na rota `/api/github`. O `api/_github.js` não vira rota (por causa do `_`), mas é importado pela função.

> ⚠️ **Erro comum:** adicionar a variável **depois** do deploy e não ver efeito. Variáveis novas só valem para deploys novos: vá em **Deployments** → três pontinhos do último deploy → **Redeploy**.

> 🛡️ Como o site é público, preencha `GITHUB_ALLOWED_OWNERS`. Sem ele, qualquer pessoa poderia usar o seu token para analisar repositórios privados que ele enxerga.

### ✅ Checkpoint

Abra a URL `https://seu-projeto.vercel.app/api/github?resource=status`: deve vir `{"hasToken":true,...}`. Depois, use a página normalmente.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sobe sem erros no terminal e no console do navegador.
- [ ] `/api/github?resource=status` responde `hasToken: true`, e o token **não** aparece em lugar nenhum do navegador (procure por `github_pat` na aba Sources do DevTools: nada).
- [ ] A URL aceita `https://github.com/dono/repo`, `dono/repo` e `git@github.com:dono/repo.git`.
- [ ] Análise com **todas as branches**: a coluna "Fora da padrão" aparece preenchida e o ícone de branch lista as branches não mergeadas.
- [ ] Análise **só da branch padrão**: aparece o polling ("O GitHub está calculando...") e datas com `~` quando a data exata está desmarcada.
- [ ] **Cancelar** e `Esc` interrompem a análise.
- [ ] Trocar o critério reordena **sem** novas requisições (aba Network).
- [ ] Filtro, ordenação por coluna e Top 3 colorido funcionam.
- [ ] **Exportar CSV** (e `Ctrl+E`) baixa um arquivo que abre certinho no Excel.
- [ ] Gráfico Top 10 troca de métrica.
- [ ] Log de execução registra todas as etapas.
- [ ] Título do README aparece no topo.
- [ ] Aba Produtividade recalcula ao mudar período/prazo/integrantes, sem novas requisições.
- [ ] Abas de tipos de arquivo funcionam e compartilham a mesma busca.
- [ ] **Exportar PDF** gera um relatório com as quatro seções, cada uma numa página.
- [ ] No celular (DevTools → modo responsivo), nada fica cortado.
- [ ] `npm run build` termina sem erros e `npm run preview` funciona (inclusive o `/api/github`).

## 🚀 Desafios para ir além

1. **Filtro por período no ranking**: adicione dois campos de data ao formulário e conte só os commits entre elas (dica: os `commitRecords` já têm `committedDate`).
2. **Gráfico de linha do tempo**: na aba Produtividade, desenhe com SVG puro a evolução de commits por semana do grupo.
3. **Comparar dois repositórios**: permita analisar dois repositórios e mostrar os rankings lado a lado.
4. **Guardar análises recentes**: salve no `localStorage` as últimas 5 URLs analisadas e mostre-as como sugestões no campo de repositório.
5. **Modo escuro**: redefina as variáveis do `:root` dentro de `@media (prefers-color-scheme: dark)`.
6. **Testes automatizados**: instale o Vitest e escreva testes para `parseRepoUrl`, `rankContributors`, `gini` e `classifyFile` (como eles não usam React, são fáceis de testar!).

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela (JSX); a "peça de LEGO" do React |
| **Props** | Parâmetros que um componente recebe de quem o usa |
| **`children`** | Prop especial com o conteúdo colocado entre a tag de abertura e a de fechamento |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **Efeito (`useEffect`)** | Código que roda depois de desenhar (buscar dados, ouvir eventos), com "faxina" opcional |
| **`useRef`** | Valor que sobrevive aos redesenhos sem provocá-los; também dá acesso a elementos do DOM |
| **`useMemo` / `useCallback`** | Guardam um valor / uma função entre redesenhos, até as dependências mudarem |
| **Hook personalizado** | Função `useAlgo` que reúne lógica com hooks para reaproveitar |
| **Formulário controlado** | Campos cujo valor vem do estado do React |
| **`fetch` / `async` / `await`** | Fazer requisições HTTP e esperar a resposta sem travar a página |
| **`AbortController`** | "Botão de parar" para requisições e esperas |
| **Polling** | Perguntar repetidamente "já está pronto?" com intervalos |
| **REST × GraphQL** | Vários endpoints fixos × um endpoint onde você descreve os campos que quer |
| **Paginação por cursor** | Pedir "a próxima página a partir deste marcador" |
| **Variável de ambiente** | Configuração (ou segredo) lida do ambiente, fora do código |
| **Função serverless** | Código de servidor que roda sob demanda (aqui, uma Vercel Function) |
| **Middleware** | Função que intercepta requisições no servidor antes de seguirem adiante |
| **CORS** | Regra do navegador que limita chamadas a outros domínios |
| **Blob** | Um arquivo criado na memória do navegador |

### Referências oficiais

- React: [react.dev/learn](https://react.dev/learn) · Hooks: [react.dev/reference/react/hooks](https://react.dev/reference/react/hooks)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · Variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode)
- Plugins do Vite (`configureServer`): [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- GitHub REST, estatísticas: [docs.github.com/rest/metrics/statistics](https://docs.github.com/en/rest/metrics/statistics)
- GitHub GraphQL: [docs.github.com/graphql](https://docs.github.com/en/graphql)
- Tokens do GitHub: [docs.github.com/.../managing-your-personal-access-tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions) · Variáveis: [vercel.com/docs/environment-variables](https://vercel.com/docs/environment-variables)
- MDN: [fetch](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API) · [AbortController](https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController) · [Intl.NumberFormat](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) · [@media print](https://developer.mozilla.org/pt-BR/docs/Web/CSS/@media)
- react-icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)

Parabéns! 🎉 Você encaixou todas as peças. Agora abra o código final desta pasta e compare com o que você construiu: as diferenças que encontrar são ótimas oportunidades de aprendizado.
