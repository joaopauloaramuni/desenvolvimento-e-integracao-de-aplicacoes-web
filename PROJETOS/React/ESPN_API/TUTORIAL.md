# 🧱 Tutorial: construindo o ESPN_API passo a passo

> Neste tutorial você vai construir, peça por peça, um painel de **futebol** e **basquete** em React que lê ao vivo a **API pública da ESPN**: próximos jogos com **contagem regressiva**, **placar ao vivo**, últimos resultados (V/E/D) e a **classificação** do Brasileirão e da NBA.

Pense neste projeto como uma caixa de **LEGO**. Você começa com uma base vazia, encaixa a peça que busca os dados, depois a peça que traduz os dados para um formato simples, depois as peças pequenas de interface (escudo, card, placar) e, por fim, monta as duas telas grandes. A cada peça você confere se encaixou. No final, o seu projeto vai ser igual ao que está nesta pasta.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero.
- O que são **componentes**, **props**, **estado** (`useState`) e **efeitos** (`useEffect`).
- Criar os seus próprios **hooks** (`useEspn` e `useNow`) para reaproveitar lógica.
- Chamar uma **API REST** com `fetch` e `async/await`, entender o que é **CORS** e por que aqui não precisamos de servidor.
- **Normalizar** respostas grandes e confusas num formato pequeno e previsível.
- Fazer um **cache** simples em memória e buscar dados em paralelo com `Promise.allSettled`.
- Formatar datas e horas num fuso específico com `Intl.DateTimeFormat`.
- Fazer uma **contagem regressiva** que anda sozinha.
- Usar **variáveis de ambiente** (`VITE_`) para configurações que **não são segredo**.

---

## 🧰 Pré-requisitos

| Você precisa de | Como conseguir |
| --- | --- |
| **Node.js 20 ou mais novo** | Versão LTS em [nodejs.org](https://nodejs.org/). Confira com `node -v`. |
| **Editor de código** | [VS Code](https://code.visualstudio.com/), por exemplo. |
| HTML, CSS e JavaScript básicos | Funções, objetos, arrays, `map`/`filter`, `import`/`export`. |
| **Conta ou chave de API** | **Nenhuma!** A API pública da ESPN não pede chave nem cadastro. |

> ⚠️ **Importante:** a API da ESPN **não é documentada oficialmente**. São os mesmos endereços que o site e o app da ESPN usam. Funcionam muito bem para estudar, mas podem mudar sem aviso. Por isso vamos concentrar toda a leitura das respostas num arquivo só.

### Experimente antes de programar

Cole estes endereços no navegador e veja o JSON "cru" que vamos usar:

- Jogos do Atlético-MG: `https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/7632/schedule?fixture=true`
- Tabela do Brasileirão: `https://site.api.espn.com/apis/v2/sports/soccer/bra.1/standings`
- Jogos da NBA hoje: `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard`

Assustador, né? Muita coisa. Nossa missão é transformar isso em telas bonitas.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Projeto Vite do zero + dependências
Peça 2  → Estilo global e a moldura da página (PageLayout)
Peça 3  → Configuração (espnConfig.js) e variáveis de ambiente opcionais
Peça 4  → O serviço: fetch com cache e tratamento de erro
Peça 5  → Normalização: times e jogos num formato único
Peça 6  → Funções de busca do futebol
Peça 7  → Hooks próprios: useEspn (carregar dados) e useNow (relógio)
Peça 8  → Formatação de datas (format.js) e tradução (translate.js)
Peça 9  → Peças compartilhadas da interface (Shared.jsx)
Peça 10 → Os jogos: card, placar, próximo jogo com contagem regressiva (Games.jsx)
Peça 11 → A tela de Futebol (Futebol.jsx)
Peça 12 → A tabela do Brasileirão (Standings.jsx, parte 1)
Peça 13 → Funções de busca da NBA
Peça 14 → A tela de Basquete e a classificação da NBA
Peça 15 → O painel com abas (EspnDashboard.jsx)
Peça 16 → Build e deploy na Vercel
```

Árvore final:

```text
ESPN_API/
├── public/                    favicon.png, pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/        PageLayout.jsx + PageLayout.css
│   │   └── ESPN/
│   │       ├── EspnDashboard.jsx   abas Futebol | Basquete
│   │       ├── Futebol.jsx         time, jogos, resultados, tabela
│   │       ├── Basquete.jsx        NBA: liga ou time, jogos, conferências
│   │       ├── Games.jsx           card do jogo, próximo jogo, resultados
│   │       ├── Standings.jsx       tabela do Brasileirão e da NBA
│   │       ├── Shared.jsx          escudo, indicadores, erro, carregando, card
│   │       ├── useEspn.js          hooks useEspn e useNow
│   │       ├── format.js           datas, horas, "em 3 dias e 5 h"
│   │       ├── translate.js        inglês da ESPN → português
│   │       └── ESPN.css
│   ├── config/espnConfig.js
│   ├── services/espnService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example               (opcional: time, liga, fuso)
├── index.html
├── package.json
└── vite.config.js
```

> 🤔 **Por que separar `services` dos componentes?** Os componentes só sabem **desenhar**. Quem sabe **onde** buscar os dados e **como** a ESPN os entrega é o serviço. Se a ESPN mudar um campo amanhã, você corrige **um arquivo** e todas as telas continuam funcionando.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Esqueleto com o Vite

```bash
npm create vite@latest ESPN_API -- --template react
cd ESPN_API
npm install
```

- `npm create vite@latest` gera um projeto novo; `--template react` escolhe React com JavaScript.
- `npm install` baixa as dependências.

### 1.2 Limpando o template

Apague `src/App.css`, o conteúdo de `src/assets/` e de `src/index.css`. Deixe o `App.jsx` assim por enquanto:

```jsx
function App() {
  return <h1>ESPN API</h1>;
}

export default App;
```

O `src/main.jsx` já vem quase pronto:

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

> 🧩 **Conceito: componente.** Um componente React é uma **função que devolve JSX** (um HTML escrito dentro do JavaScript). `App` é um componente. Telas grandes são feitas encaixando componentes pequenos, como peças de LEGO.

> 🧩 **`<StrictMode>`** é um modo rigoroso só de desenvolvimento: ele roda certos códigos **duas vezes** de propósito, para revelar bugs. Por isso, às vezes você vai ver uma chamada à API duplicada no DevTools durante o `npm run dev`. É normal.

### 1.3 Dependências

Este projeto é enxuto: além do React, só precisamos de ícones.

```bash
npm install react-icons
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | Já vêm no template: criam a interface e a colocam no navegador. |
| `react-icons` | Ícones prontos como componentes React. Usaremos a família `fi` (Feather) e a `io5` (bolas de futebol e basquete). |

O `package.json` fica assim (o template atual do Vite já traz o `oxlint` como verificador de código):

```json
{
  "name": "espn-api",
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

### 1.4 `vite.config.js`

O padrão do template serve. Só vale um comentário explicando a escolha:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// A API pública da ESPN não pede chave e libera CORS: o navegador chama a ESPN
// direto, sem servidor no meio (não há pasta api/ neste projeto).
export default defineConfig({
  plugins: [react()],
});
```

> 🧩 **Conceito: CORS.** Por segurança, o navegador **bloqueia** uma página de ler respostas de outro domínio, a não ser que esse domínio diga "pode ler" (com o cabeçalho `Access-Control-Allow-Origin`). Isso é o CORS. A ESPN libera, então nosso site em `localhost` pode chamar `site.api.espn.com` direto. Em outros projetos da disciplina (Spotify, Canvas...), a API exige chave secreta ou não libera CORS, e aí precisamos de um servidor no meio.

### 1.5 `index.html`

Troque `lang` para `pt-BR`, o título para `ESPN API - React`, o ícone para `/favicon.png` (coloque `favicon.png` em `public/`) e adicione a fonte **Montserrat** do Google Fonts (dois `<link rel="preconnect">` e o `<link>` da fonte com pesos 400;500;600;700).

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece o título "ESPN API".

---

## Peça 2 — Estilo global e a moldura da página

### 2.1 `index.css`

Em `src/index.css`, crie o reset e as **variáveis CSS**:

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

  --radius: 12px;
}
```

Complete com as cores de mensagens (`--error-*`, `--success-*`, `--warning-*`), o `body` centralizado com `font-family: "Montserrat", sans-serif` e um fundo com gradientes suaves, e `input, button, select, textarea { font-family: inherit; }`. Consulte o arquivo final.

> 🤔 **Por que variáveis CSS?** Você escreve `var(--brand)` em vez de repetir `#005380` em vinte lugares. Mudou a cor? Muda uma linha.

### 2.2 `PageLayout`

Coloque `pucminas-logo.png` em `src/assets/images/` e crie `src/components/PageLayout/PageLayout.jsx`:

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

> 🧩 **Conceito: props.** São os parâmetros de um componente, escritos como atributos: `<PageLayout brand="ESPN API" />`. A prop especial **`children`** é tudo que você coloca **entre** a abertura e o fechamento da tag.

> 🤔 **Por que `icon: Icon`?** No JSX, um nome com letra minúscula vira tag HTML. Renomeando para `Icon`, o React entende que é um componente.

> 🧩 **`{description && <p>...}`** é o "if" do JSX: se `description` existir, desenha o parágrafo.

Crie o `PageLayout.css` com as classes `.page-container`, `.page-hero`, `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer` (consulte o arquivo final).

Use no `App.jsx`, por enquanto com o ícone de futebol:

```jsx
import { IoFootball } from "react-icons/io5";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={IoFootball}
      brand="ESPN API"
      title="Futebol e basquete ao vivo"
      description="Próximos jogos, resultados e classificação lidos da API pública da ESPN: o Brasileirão (com o Galo em destaque) e a NBA, com contagem regressiva e placar ao vivo."
    >
      <p>O painel vai aparecer aqui.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 2

A página mostra o cartão com a faixa azul, a logo da PUC, a bola e o título.

---

## Peça 3 — Configuração e variáveis de ambiente

### 3.1 `src/config/espnConfig.js`

Todas as constantes ficam num só lugar. Comece com as gerais:

```js
const env = import.meta.env;

const LEAGUE = env.VITE_SOCCER_LEAGUE || "bra.1";

const ESPN_CONFIG = {
  // Fuso usado para mostrar dia e hora dos jogos
  TIMEZONE: env.VITE_TIMEZONE || "America/Sao_Paulo",
  LOCALE: "pt-BR",

  // Quanto tempo (ms) cada resposta fica guardada no navegador
  CACHE_MS: 60 * 1000,

  // Aba aberta ao carregar a página: "futebol" ou "basquete"
  DEFAULT_SPORT: "futebol",
```

> 🧩 **Conceito: variável de ambiente.** `import.meta.env.VITE_TIMEZONE` lê um valor do arquivo `.env.local`. Se ele não existir, o `||` usa o valor padrão. Assim dá para trocar o time ou o fuso **sem mexer no código**.

Depois, o bloco do futebol:

```js
  SOCCER: {
    SITE_API: "https://site.api.espn.com/apis/site/v2/sports/soccer",
    STANDINGS_API: "https://site.api.espn.com/apis/v2/sports/soccer",

    LEAGUE,
    LEAGUE_NAME: env.VITE_SOCCER_LEAGUE_NAME || "Brasileirão Série A",

    // Time aberto ao carregar a página (id da ESPN). 7632 = Atlético-MG
    // O id está na URL do time: espn.com.br/futebol/time/_/id/7632/atletico-mg
    DEFAULT_TEAM_ID: env.VITE_SOCCER_TEAM_ID || "7632",

    TEAM_PAGE: "https://www.espn.com.br/futebol/time/calendario/_/id/",
    STANDINGS_PAGE: `https://www.espn.com.br/futebol/classificacao/_/liga/${LEAGUE}`,

    NEXT_GAMES: 5,
    LAST_RESULTS: 5,

    // Faixas da tabela (posição inicial e final de cada uma)
    ZONES: [
      { from: 1, to: 4, key: "libertadores", label: "Libertadores" },
      { from: 5, to: 6, key: "pre-libertadores", label: "Pré-Libertadores" },
      { from: 7, to: 12, key: "sudamericana", label: "Sul-Americana" },
      { from: 17, to: 20, key: "rebaixamento", label: "Rebaixamento" },
    ],
  },
```

E o do basquete:

```js
  BASKETBALL: {
    SITE_API: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba",
    STANDINGS_API: "https://site.api.espn.com/apis/v2/sports/basketball/nba/standings",
    LEAGUE_LOGO: "https://a.espncdn.com/i/teamlogos/leagues/500/nba.png",
    SCHEDULE_PAGE: "https://www.espn.com.br/nba/calendario",
    TEAM_PAGE: "https://www.espn.com.br/nba/time/calendario/_/sigla/",

    // "" = a liga toda, ou a sigla ("lal", "gs"...)
    DEFAULT_TEAM: (env.VITE_NBA_TEAM || "").toLowerCase(),

    NEXT_GAMES: 6,
    // A ESPN não aceita intervalo de datas no placar da liga: o painel busca
    // dia a dia, até juntar NEXT_GAMES jogos ou olhar DAYS_MAX dias.
    DAYS_MAX: 6,
  },
};

export default ESPN_CONFIG;
```

### 3.2 O `.env.example` (opcional)

Crie na raiz:

```properties
# Opcional: copie para .env.local (cp .env.example .env.local) para trocar
# o time, a liga ou o fuso sem mexer no código.
#
# A API pública da ESPN NÃO pede chave: nada aqui é segredo. Por isso as
# variáveis usam o prefixo VITE_ (o Vite as coloca no JavaScript do navegador).

VITE_SOCCER_TEAM_ID=7632
VITE_SOCCER_LEAGUE=bra.1
VITE_SOCCER_LEAGUE_NAME=Brasileirão Série A
VITE_NBA_TEAM=
VITE_TIMEZONE=America/Sao_Paulo
```

Para personalizar, copie para `.env.local` e mude o que quiser (por exemplo `VITE_SOCCER_TEAM_ID=2022` para o Cruzeiro, ou `VITE_NBA_TEAM=lal` para os Lakers):

```bash
cp .env.example .env.local
```

> 🤔 **Por que `VITE_` aqui pode?** Tudo que começa com `VITE_` é **copiado para o JavaScript do navegador**, onde qualquer pessoa pode ver. Isso é ótimo para configurações públicas como o id de um time. **Nunca** use `VITE_` para chaves secretas e tokens.

> ⚠️ **Erro comum:** alterar o `.env.local` e não ver diferença. O Vite só lê esse arquivo quando inicia: pare (Ctrl+C) e rode `npm run dev` de novo.

---

## Peça 4 — O serviço: fetch com cache

Crie `src/services/espnService.js`. Esta é a **única** parte do projeto que conversa com a ESPN.

### 4.1 Um erro próprio

```js
import ESPN_CONFIG from "../config/espnConfig";

const { SOCCER, BASKETBALL, CACHE_MS } = ESPN_CONFIG;

const ESPN_CDN = "https://a.espncdn.com/i";

export class EspnError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
```

> 🤔 **Por que uma classe de erro?** Ela carrega um `code` ("network" ou "http") além da mensagem. Assim a tela pode tratar "sem internet" diferente de "a ESPN respondeu 500".

### 4.2 Buscar JSON

```js
async function getJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new EspnError("network", "Sem conexão com a ESPN.");
  }
  if (!response.ok) {
    throw new EspnError("http", `A ESPN respondeu ${response.status}.`);
  }
  return response.json();
}
```

> 🧩 **Conceito: `fetch` e `async/await`.** `fetch(url)` faz uma requisição HTTP e devolve uma *Promise* (uma "promessa de resposta"). `await` espera a promessa terminar. Uma função marcada com `async` pode usar `await` e sempre devolve uma Promise.

- O `fetch` só **lança erro** quando não há conexão. Se a ESPN responder 404 ou 500, ele **não** lança: por isso checamos `response.ok` (verdadeiro para status 200 a 299).

### 4.3 Cache de 1 minuto

```js
const cache = new Map();

function cached(key, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.request;

  const request = load().catch((error) => {
    cache.delete(key); // deu erro: a próxima chamada tenta de novo
    throw error;
  });
  cache.set(key, { request, at: Date.now() });
  return request;
}
```

> 🤔 **Como funciona?** O `Map` guarda, para cada chave (ex.: `"soccer:team:7632"`), a **Promise** da requisição e a hora em que ela foi feita. Se alguém pedir a mesma coisa em menos de um minuto, devolvemos a mesma Promise: nada de nova chamada. Repare que guardamos a Promise, não o resultado: se duas telas pedirem ao mesmo tempo, as duas esperam **a mesma** requisição.

> 🤔 **E se der erro?** Apagamos do cache. Senão, um erro ficaria "guardado" por um minuto inteiro.

### ✅ Checkpoint 4

Teste o `getJson` sem tela. Exporte-o temporariamente (`export async function getJson...`) e, no `App.jsx`:

```jsx
import { getJson } from "./services/espnService";
getJson("https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/teams").then(console.log);
```

Abra o console (F12): aparece um objeto enorme com os times. Depois apague o teste e tire o `export`.

---

## Peça 5 — Normalização: um formato só para tudo

A ESPN manda **muito** mais do que precisamos (links, odds, estatísticas...), e o mesmo dado aparece com nomes diferentes dependendo do endereço. Vamos transformar cada resposta num objeto pequeno, **igual para futebol e basquete**.

> 🧩 **Conceito: normalização.** É converter dados de formatos variados num formato único e previsível. Os componentes nunca vão ver o JSON da ESPN: eles só conhecem o nosso formato.

### 5.1 Números e escudos

```js
// O placar vem como texto ("2"), número ou objeto ({ value: 2, displayValue: "2" })
function toNumber(value) {
  const raw = typeof value === "object" && value !== null ? value.value : value;
  if (raw === undefined || raw === null || raw === "") return null;
  const number = Number(raw);
  return Number.isFinite(number) ? number : null;
}
```

> 🤔 **Por que devolver `null` em vez de `0`?** Porque "ainda não tem placar" é diferente de "zero gols". Com `null`, a tela sabe mostrar "x" em vez de "0 x 0".

A função `teamLogo(team, sport)` procura o escudo na lista `team.logos` (o de `rel` "default", ignorando o "scoreboard"); se não achar, monta a URL pelo CDN: `${ESPN_CDN}/teamlogos/nba/500/${sigla}.png` na NBA ou `${ESPN_CDN}/teamlogos/soccer/500/${id}.png` no futebol. Consulte o arquivo final.

### 5.2 O time

```js
export function normalizeTeam(team, sport) {
  if (!team) return null;
  return {
    id: String(team.id),
    name: team.displayName ?? team.name ?? "?",
    short: team.shortDisplayName ?? team.name ?? team.displayName ?? "?",
    abbr: team.abbreviation ?? "",
    logo: teamLogo(team, sport),
    color: team.color ? `#${team.color}` : null,
    // "12-8-9" (futebol: V-E-D) ou "2-1" (NBA: V-D)
    record: team.recordSummary ?? null,
    // "7th in Brazilian Serie A" (traduzido na tela)
    standing: team.standingSummary ?? null,
  };
}
```

> 🧩 **`??` (nullish coalescing)** usa o valor da direita só se o da esquerda for `null` ou `undefined`. É ótimo para "tente este campo, senão aquele".

> 🤔 **Por que `String(team.id)`?** A ESPN às vezes manda o id como número, às vezes como texto. Comparar `7632 === "7632"` dá `false`. Padronizando para texto, evitamos esse bug.

### 5.3 O participante do jogo (competitor)

Num jogo, cada time vem como um *competitor*, com informações extras:

```js
function normalizeCompetitor(competitor = {}, sport) {
  const team = normalizeTeam({ id: competitor.id, ...competitor.team }, sport);
  return {
    ...team,
    home: competitor.homeAway === "home",
    winner: competitor.winner === true,
    score: toNumber(competitor.score),
    aggregate: toNumber(competitor.score?.aggregateScore),
    shootout: toNumber(competitor.shootoutScore ?? competitor.score?.shootoutScore),
    record: competitorRecord(competitor),
  };
}
```

`competitorRecord` pega a campanha (`records[].summary` no placar ou `record[].displayValue` no calendário) e ignora `"0-0"`. `broadcastNames(competition)` junta os nomes das transmissões sem repetir (com `new Set`). `phaseName(seasonType)` devolve a fase do campeonato ("Semifinals"), mas ignora nomes de temporada como "2026 Brasileiro Serie A". Veja o arquivo final.

### 5.4 O jogo

Esta é a função mais importante do serviço:

```js
export function normalizeEvent(event, sport) {
  const competition = event.competitions?.[0] ?? {};
  const status = competition.status ?? event.status ?? {};
  const competitors = (competition.competitors ?? []).map((c) => normalizeCompetitor(c, sport));
  const home = competitors.find((c) => c.home) ?? competitors[0] ?? null;
  const away = competitors.find((c) => c !== home) ?? null;
  const venue = competition.venue ?? {};

  return {
    id: String(event.id),
    sport,
    date: Date.parse(competition.date ?? event.date),
    // Sem horário confirmado a ESPN manda uma hora qualquer: só vale o dia
    timeValid: event.timeValid !== false && competition.timeValid !== false,
    state: status.type?.state ?? "pre", // pre | in | post
    statusName: status.type?.name ?? "",
    statusDetail: status.type?.shortDetail ?? "",
    clock: status.displayClock ?? "",
    period: status.period ?? 0,
    // league, seasonType, phase, leg, note, link → veja o arquivo final
    venue: venue.fullName ?? null,
    city: venue.address?.city ?? null,
    tv: broadcastNames(competition),
    home,
    away,
  };
}
```

- **`state`** é a peça-chave: `"pre"` (não começou), `"in"` (ao vivo) ou `"post"` (terminou). Quase toda a interface decide o que mostrar olhando para ele.
- `?.` (*optional chaining*) evita erro se algum campo não existir: `event.competitions?.[0]` devolve `undefined` em vez de quebrar.
- `Date.parse(...)` transforma a data em **milissegundos**, o que facilita ordenar e calcular a contagem regressiva.

Complete o objeto com `league` (na NBA, fixo `{ name: "NBA", slug: "nba", logo: BASKETBALL.LEAGUE_LOGO }`; no futebol, nome, slug e logo montado pelo `alternateId` da liga), `seasonType`, `phase`, `leg` (1 = ida, 2 = volta), `note` e `link` (o link "desktop" de "summary" ou "live").

### 5.5 O ponto de vista de um time

Para mostrar "V", "E" ou "D", precisamos saber **qual** dos dois times é o "nosso":

```js
function fromTeamSide(game, teamId) {
  const us = [game.home, game.away].find((side) => side?.id === teamId) ?? null;
  const them = [game.home, game.away].find((side) => side && side.id !== teamId) ?? null;
  let result = null;
  if (game.state === "post" && us && them && us.score !== null && them.score !== null) {
    if (us.winner || us.score > them.score) result = "W";
    else if (them.winner || them.score > us.score) result = "L";
    else result = "D";
    // Empate no tempo normal decidido nos pênaltis: vale o "winner" da ESPN
    if (us.score === them.score && (us.winner || them.winner)) result = us.winner ? "W" : "L";
  }
  return { ...game, us, them, result };
}

// Jogo ao vivo primeiro; depois por horário
const sortGames = (games) =>
  [...games].sort((a, b) => (b.state === "in") - (a.state === "in") || a.date - b.date);
```

> 🤔 **Que truque é esse no `sort`?** `(b.state === "in") - (a.state === "in")` converte `true`/`false` em `1`/`0`. Se só `b` estiver ao vivo, o resultado é `1` e `b` vem antes. Se os dois estiverem iguais, dá `0` e o `||` desempata pela data.

> 🤔 **Por que `[...games].sort`?** O `sort` **altera** o array original. Copiando antes (`[...games]`), não mexemos em dados que podem estar guardados no cache.

---

## Peça 6 — Funções de busca do futebol

### 6.1 Lista de times da liga

```js
export function fetchSoccerTeams() {
  return cached("soccer:teams", async () => {
    const body = await getJson(`${SOCCER.SITE_API}/${SOCCER.LEAGUE}/teams`);
    const teams = body.sports?.[0]?.leagues?.[0]?.teams ?? [];
    return teams
      .map(({ team }) => normalizeTeam(team, "soccer"))
      .sort((a, b) => a.short.localeCompare(b.short, "pt-BR"));
  });
}
```

- `localeCompare(..., "pt-BR")` ordena respeitando acentos ("Atlético" antes de "Bahia").

### 6.2 Jogos de um time: dois endereços em paralelo

O calendário (próximos jogos) e os resultados vêm de **endereços diferentes**:

```js
export function fetchSoccerTeam(teamId) {
  return cached(`soccer:team:${teamId}`, async () => {
    const base = `${SOCCER.SITE_API}/all/teams/${teamId}/schedule`;
    const [fixtures, results] = await Promise.allSettled([
      getJson(`${base}?fixture=true`),
      getJson(base),
    ]);
    if (fixtures.status === "rejected" && results.status === "rejected") throw fixtures.reason;

    const bodies = [fixtures, results].filter((r) => r.status === "fulfilled").map((r) => r.value);
    const games = new Map();
    for (const body of bodies) {
      for (const event of body.events ?? []) {
        const game = normalizeEvent(event, "soccer");
        // Jogo em andamento pode estar nas duas listas: fica o mais novo
        games.set(game.id, fromTeamSide(game, String(teamId)));
      }
    }
    const all = [...games.values()];

    return {
      team: normalizeTeam(bodies[0]?.team, "soccer"),
      next: sortGames(all.filter((g) => g.state !== "post")),
      results: all.filter((g) => g.state === "post").sort((a, b) => b.date - a.date),
    };
  });
}
```

> 🧩 **Conceito: `Promise.allSettled`.** Dispara as duas requisições **ao mesmo tempo** e espera as duas terminarem, **dando certo ou não**. Cada resultado vem como `{ status: "fulfilled", value }` ou `{ status: "rejected", reason }`. Diferente do `Promise.all`, que desiste no primeiro erro: aqui, se só um endereço falhar, ainda mostramos o outro.

> 🤔 **Por que um `Map` por id?** Um jogo ao vivo pode aparecer nas duas listas. Usando o id como chave, ele entra uma vez só.

> 🤔 **Por que `all/teams`?** O "all" pede os jogos do time em **todas** as competições (Brasileirão, Copa do Brasil, Libertadores, estaduais...), não só na liga configurada.

### 6.3 Classificação

```js
// "entries[].stats" é uma lista de { name, value, displayValue }
const stat = (entry, name) => entry.stats?.find((s) => s.name === name);

export function fetchSoccerStandings() {
  return cached("soccer:standings", async () => {
    const body = await getJson(`${SOCCER.STANDINGS_API}/${SOCCER.LEAGUE}/standings`);
    const group = body.children?.[0]?.standings ?? body.standings ?? {};
    const rows = (group.entries ?? [])
      .map((entry) => ({
        rank: stat(entry, "rank")?.value ?? null,
        team: normalizeTeam(entry.team, "soccer"),
        played: stat(entry, "gamesPlayed")?.value ?? 0,
        wins: stat(entry, "wins")?.value ?? 0,
        draws: stat(entry, "ties")?.value ?? 0,
        losses: stat(entry, "losses")?.value ?? 0,
        goalsFor: stat(entry, "pointsFor")?.value ?? 0,
        goalsAgainst: stat(entry, "pointsAgainst")?.value ?? 0,
        goalDiff: stat(entry, "pointDifferential")?.value ?? 0,
        points: stat(entry, "points")?.value ?? 0,
      }))
      .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))
      .map((row, i) => ({ ...row, rank: row.rank ?? i + 1 }));

    return { season: group.seasonDisplayName ?? body.name ?? "", rows };
  });
}
```

> 🤔 **"ties" e "pointsFor" no futebol?** A ESPN usa nomes genéricos de esporte americano: empate é *tie* e gols marcados são *points for*. A normalização esconde essa estranheza dos componentes.

### ✅ Checkpoint 6

No `App.jsx`, teste temporariamente:

```jsx
import { fetchSoccerTeam } from "./services/espnService";
fetchSoccerTeam("7632").then(console.log);
```

No console aparece `{ team, next, results }`, com objetos pequenos e limpos. Compare com o JSON cru do começo do tutorial: que diferença! Apague o teste.

---

## Peça 7 — Hooks próprios: `useEspn` e `useNow`

> 🧩 **Conceito: hook.** Funções que começam com `use` e podem usar outros hooks (`useState`, `useEffect`...). Criar seus próprios hooks é o jeito React de **reaproveitar lógica** entre componentes.

Crie `src/components/ESPN/useEspn.js`.

### 7.1 `useEspn`: carregar dados com estado

```js
import { useCallback, useEffect, useState } from "react";

export function useEspn(load, deps) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState((old) => ({ ...old, status: "loading", error: null }));

    load()
      .then((data) => active && setState({ status: "ready", data, error: null }))
      .catch((error) => active && setState((old) => ({ status: "error", data: old.data, error })));

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
```

Vamos por partes:

> 🧩 **Conceito: estado (`useState`).** É a memória do componente. `setState(...)` guarda um valor novo **e faz o React redesenhar** a tela.

> 🧩 **Conceito: `useEffect`.** Roda código **depois** que o componente aparece na tela, para falar com o mundo de fora (aqui, a ESPN). O array no final é a lista de **dependências**: o efeito roda de novo sempre que alguma delas muda. A função devolvida (`return () => {...}`) é a **limpeza**, que roda antes da próxima execução ou quando o componente some.

- **`status`** pode ser `"loading"`, `"ready"` ou `"error"`. A tela decide o que mostrar com base nele.
- **Os dados antigos ficam na tela** enquanto os novos carregam (`...old`). Quando você troca de time, a página não "pisca" em branco.
- **`active`** resolve uma corrida: se você trocar do Galo para o Cruzeiro rapidinho, a resposta do Galo pode chegar **depois**. A limpeza põe `active = false` no efeito antigo, e a resposta atrasada é ignorada.
- **`reload`** incrementa `attempt`, que está nas dependências: o efeito roda de novo. É o botão "Tentar de novo".

Uso:

```jsx
const schedule = useEspn(() => fetchSoccerTeam(teamId), [teamId]);
// schedule.status, schedule.data, schedule.error, schedule.reload
```

> 🧩 **`useCallback`** guarda a mesma função entre renderizações. Assim, `reload` não muda à toa.

### 7.2 `useNow`: um relógio para a contagem regressiva

```js
export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => document.visibilityState !== "hidden" && setNow(Date.now());
    const id = setInterval(tick, interval);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [interval]);

  return now;
}
```

- `setInterval` atualiza a hora a cada `interval` milissegundos, e cada atualização redesenha quem usa o hook.
- Quando a aba do navegador está escondida, o relógio para (economiza bateria); ao voltar, o evento `visibilitychange` atualiza na hora.
- `useState(() => Date.now())` é a forma "preguiçosa": a função só roda na primeira vez.

> ⚠️ **Erro comum:** esquecer o `clearInterval` na limpeza. Cada vez que o componente montasse, um novo timer seria criado e os antigos continuariam rodando para sempre.

---

## Peça 8 — Formatação e tradução

### 8.1 `format.js`: datas no fuso certo

Crie `src/components/ESPN/format.js`:

```js
import ESPN_CONFIG from "../../config/espnConfig";

const { TIMEZONE, LOCALE } = ESPN_CONFIG;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const formatter = (options) => new Intl.DateTimeFormat(LOCALE, { timeZone: TIMEZONE, ...options });

const weekdayFmt = formatter({ weekday: "short" });
const dayMonthFmt = formatter({ day: "2-digit", month: "2-digit" });
const timeFmt = formatter({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const longFmt = formatter({ weekday: "long", day: "numeric", month: "long" });
const isoDayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }); // 2026-10-11

export const formatTime = (ms) => timeFmt.format(ms);
export const formatLongDate = (ms) => longFmt.format(ms);
export const formatWeekday = (ms) => weekdayFmt.format(ms).replace(".", "");
export const formatDayMonth = (ms) => dayMonthFmt.format(ms);
```

> 🧩 **Conceito: `Intl.DateTimeFormat`.** É a ferramenta nativa do JavaScript para formatar datas em qualquer idioma e fuso. Com `timeZone: "America/Sao_Paulo"`, um jogo às 22h UTC aparece como 19:00, não importa o fuso do computador de quem abre o site.

> 🤔 **Por que criar os formatadores fora das funções?** Criar um `Intl.DateTimeFormat` é relativamente caro. Criamos uma vez e reusamos.

> 🤔 **E o `"en-CA"`?** O formato canadense escreve as datas como `2026-10-11`, fácil de quebrar em ano, mês e dia. É um truque para descobrir "que dia é" num fuso específico.

Agora as funções de "quando":

```js
// Quantos dias do calendário (no fuso configurado) separam hoje do jogo
export function daysUntil(ms, now = Date.now()) {
  const utc = (value) => {
    const [y, m, d] = isoDayFmt.format(value).split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(ms) - utc(now)) / DAY);
}

// "hoje", "amanhã", "ontem" ou "qua · 14/10"
export function formatDay(ms, now = Date.now()) {
  const days = daysUntil(ms, now);
  if (days === 0) return "hoje";
  if (days === 1) return "amanhã";
  if (days === -1) return "ontem";
  return `${formatWeekday(ms)} · ${formatDayMonth(ms)}`;
}

export const timeParts = (ms) => ({
  days: Math.floor(ms / DAY),
  hours: Math.floor((ms % DAY) / HOUR),
  minutes: Math.floor((ms % HOUR) / MINUTE),
  seconds: Math.floor((ms % MINUTE) / 1000),
});
```

> 🤔 **Por que `daysUntil` não é simplesmente `(jogo - agora) / 1 dia`?** Um jogo amanhã às 10h, olhado hoje às 23h, está a só 11 horas, mas é **amanhã**. Comparamos as datas do **calendário**, não as horas.

Complete o arquivo com:

- `formatUntil(game, now)`: `"ao vivo"`, `"começando"`, `"em 5 dias"`, `"em 1 dia e 4 h"`, `"em 3 h e 12 min"`, `"em 12 min"` ou, sem horário confirmado, `"hoje, horário a definir"`;
- `formatNumber`, `formatPercent` (com `style: "percent"`) e `formatSigned` (`+5`, `0`, `-3`).

### 8.2 `translate.js`: inglês da ESPN → português

A ESPN manda nomes em inglês. Crie `src/components/ESPN/translate.js` com pequenos "dicionários":

```js
const LEAGUES = {
  "Brazilian Serie A": "Brasileirão Série A",
  "Brazilian Serie B": "Brasileirão Série B",
  "Copa do Brasil": "Copa do Brasil",
  "CONMEBOL Libertadores": "Libertadores",
  "CONMEBOL Sudamericana": "Copa Sul-Americana",
  "Brazilian Campeonato Mineiro": "Campeonato Mineiro",
  // ...outros estaduais, Recopa, Mundial, "Club Friendly": "Amistoso"
};

export const leagueName = (name) => LEAGUES[name?.trim()] ?? name ?? "";
```

> 🤔 **E se aparecer um campeonato que não está na lista?** O `?? name` devolve o nome original. A tela nunca fica em branco.

Para fases, usamos **expressões regulares** (padrões de texto):

```js
const PHASES = [
  [/^final$/i, "Final"],
  [/semi-?finals?/i, "Semifinal"],
  [/quarter-?finals?/i, "Quartas de final"],
  [/round of 16/i, "Oitavas de final"],
  [/(\d)(st|nd|rd|th) round/i, (m) => `${m[1]}ª fase`],
  // ...
];

export function phaseName(phase) {
  if (!phase) return null;
  for (const [regex, label] of PHASES) {
    const match = regex.exec(phase);
    if (match) return typeof label === "function" ? label(match) : label;
  }
  return phase;
}
```

> 🧩 **Regex rápida:** `/semi-?finals?/i` aceita "semifinal", "semi-final", "Semifinals"... (`-?` = hífen opcional, `s?` = "s" opcional, `i` = ignora maiúsculas).

Complete com (veja o arquivo final para todos os casos):

- `legName(leg)`: `1` → "Jogo de ida", `2` → "Jogo de volta";
- `noteText(note)`: "Atlético-MG win 3-2 on aggregate" → "Atlético-MG avançou no agregado (3 x 2)", e as notas de playoffs da NBA;
- `standingText(summary)`: "7th in Brazilian Serie A" → "7º no Brasileirão Série A"; "1st in Pacific Division" → "1º na Divisão do Pacífico";
- `nbaSeasonType(type)`: 1 Pré-temporada, 2 Temporada regular, 3 Playoffs, 5 Play-in;
- `conferenceName(name)`: "Conferência Leste" / "Conferência Oeste";
- `liveStatus(game)`: "Intervalo", "Fim do 2º quarto", "Adiado", "Cancelado", e para jogos ao vivo o relógio (`45'` no futebol; `5:32 · 3º quarto` na NBA);
- `resultLabel` (`W` → "V", `D` → "E", `L` → "D") e `resultTitle` ("Vitória", "Empate", "Derrota").

### ✅ Checkpoint 8

Teste no `App.jsx` com `console.log`: `formatDay(Date.now())` deve dar `"hoje"`; `standingText("7th in Brazilian Serie A")` deve dar `"7º no Brasileirão Série A"`. Apague os testes.

---

## Peça 9 — Peças compartilhadas da interface

Crie `src/components/ESPN/Shared.jsx`. São componentes pequenos que futebol e basquete usam.

### 9.1 `TeamLogo`: escudo com plano B

```jsx
import { useState } from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import { resultLabel, resultTitle } from "./translate";

export function TeamLogo({ team, size = 32 }) {
  const [failed, setFailed] = useState(false);
  if (!team) return null;

  if (!team.logo || failed) {
    return (
      <span
        className="espn-logo espn-logo-fallback"
        style={{ width: size, height: size, "--team": team.color ?? "var(--brand)" }}
        aria-hidden="true"
      >
        {team.abbr?.slice(0, 3)}
      </span>
    );
  }

  return (
    <img className="espn-logo" src={team.logo} alt="" width={size} height={size}
         loading="lazy" onError={() => setFailed(true)} />
  );
}
```

> 🤔 **O que acontece se a imagem não carregar?** O evento `onError` muda o estado `failed` para `true`, o componente redesenha e mostra um círculo com a sigla do time, pintado com a cor do clube (passada como variável CSS `--team`).

> 🧩 **`loading="lazy"`** faz o navegador só baixar a imagem quando ela estiver perto de aparecer na tela. Ótimo para tabelas com 20 escudos.

### 9.2 As outras peças

No mesmo arquivo, crie (consulte o arquivo final):

- `LeagueLogo({ league })`: logo pequeno (18 px) do campeonato, que simplesmente some se não carregar.
- `ResultBadge({ result })`: a bolinha "V/E/D" com a classe `espn-result-${result ?? "none"}` e o `title` "Vitória/Empate/Derrota".
- `Kpis({ items })`: a fileira de indicadores. Recebe uma lista de `{ icon, label, value, note }` e ignora itens vazios com `items.filter(Boolean)`.
- `ErrorBox({ error, onRetry })`: caixa vermelha com a mensagem e o botão "Tentar de novo".
- `Skeleton({ blocks })`: retângulos cinzas pulsando enquanto carrega.
- `Card({ title, icon, action, className, children })`: o "cartão" com cabeçalho (título + ação à direita) usado em todas as seções.

Exemplo, o `Card`:

```jsx
export function Card({ title, icon: Icon, action, className = "", children }) {
  return (
    <section className={`espn-card ${className}`}>
      {(title || action) && (
        <header className="espn-card-head">
          {title && (
            <h3>
              {Icon && <Icon aria-hidden="true" />}
              {title}
            </h3>
          )}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
```

> 🤔 **Por que componentes tão pequenos?** Cada um é uma peça de LEGO reutilizável. O `Card` aparece seis vezes no projeto: se você quiser mudar o visual de todos os cartões, muda um lugar.

### 9.3 O CSS

Crie `src/components/ESPN/ESPN.css` (é o maior arquivo do projeto, ~1400 linhas). Não precisa escrever tudo de uma vez: vá adicionando as classes conforme as peças aparecem. As principais famílias são:

- base e abas: `.espn`, `.espn-tabs`, `.espn-tabs-small`, `.espn-sport`, `.espn-toolbar`, `.espn-select`, `.espn-link`, `.espn-body` (e `.espn-body.updating`, meio transparente enquanto troca de time);
- time e indicadores: `.espn-team`, `.espn-team-info`, `.espn-kpis`, `.espn-kpi`, `.espn-kpi-label`, `.espn-kpi-value`, `.espn-kpi-note`, `.espn-form`;
- peças: `.espn-logo`, `.espn-logo-fallback`, `.espn-league-logo`, `.espn-result` (+ `-W`, `-D`, `-L`, `-none`), `.espn-card`, `.espn-card-head`, `.espn-message.error`, `.espn-retry`, `.espn-skeleton`, `.espn-empty`, `.espn-more`, `.espn-grid`;
- jogos (Peça 10): `.espn-games`, `.espn-game`, `.espn-game-head`, `.espn-match`, `.espn-side`, `.espn-score`, `.espn-live`, `.espn-live-dot`, `.espn-game-meta`, `.espn-next...`, `.espn-countdown`, `.espn-results...`;
- tabelas (Peça 12): `.espn-table-wrap`, `.espn-table`, `.espn-rank`, `.espn-team-btn`, `.espn-legend`, `.zone-libertadores`, `.zone-pre-libertadores`, `.zone-sudamericana`, `.zone-rebaixamento`, `.zone-playoffs`, `.zone-playin`, `.is-mine`, `.hide-sm`, `.streak`;
- o ícone duplo da faixa azul: `.espn-hero-icons`.

Consulte o `ESPN.css` final para os detalhes visuais.

---

## Peça 10 — Os jogos (`Games.jsx`)

Crie `src/components/ESPN/Games.jsx`. Ele monta os jogos a partir de peças menores.

### 10.1 Texto da competição e placar

```jsx
import { FiClock, FiExternalLink, FiMapPin, FiTv } from "react-icons/fi";
import { formatDay, formatDayMonth, formatLongDate, formatTime, formatUntil, timeParts } from "./format";
import { LeagueLogo, ResultBadge, TeamLogo } from "./Shared";
import { legName, liveStatus, leagueName, nbaSeasonType, noteText, phaseName } from "./translate";
import { useNow } from "./useEspn";

// "Brasileirão Série A · Semifinal · Jogo de ida"
function competitionText(game) {
  if (game.sport === "nba") {
    return [nbaSeasonType(game.seasonType), noteText(game.note)].filter(Boolean).join(" · ");
  }
  return [leagueName(game.league.name), phaseName(game.phase), legName(game.leg)]
    .filter(Boolean)
    .join(" · ");
}
```

> 🤔 **O truque `[...].filter(Boolean).join(" · ")`:** monta uma lista com as partes que podem existir ou não, joga fora as vazias (`null`, `""`) e junta com " · ". Assim nunca aparece "Brasileirão ·  · ".

```jsx
function Score({ game }) {
  const { home, away, state } = game;
  if (state === "pre" || home?.score === null || away?.score === null) {
    return <span className="espn-score espn-score-vs">x</span>;
  }
  const shootout = home.shootout !== null && away.shootout !== null;
  return (
    <span className={`espn-score ${state === "in" ? "live" : ""}`}>
      <b className={home.winner ? "won" : ""}>{home.score}</b>
      <i>x</i>
      <b className={away.winner ? "won" : ""}>{away.score}</b>
      {shootout && <small>({home.shootout} x {away.shootout} pên.)</small>}
    </span>
  );
}
```

Crie também (veja o arquivo final):

- `Side({ team, align })`: escudo + nome curto + campanha de um dos lados;
- `LiveTag({ game })`: a etiqueta "Ao vivo · 45'" com a bolinha piscando (`.espn-live-dot`), ou "Adiado"/"Intervalo";
- `Meta({ game, now })`: estádio e cidade (`FiMapPin`), transmissão (`FiTv`), "em 3 dias" (`FiClock`, só se `state === "pre"`) e o link para a ESPN.

### 10.2 Card e lista de jogos

```jsx
export function GameCard({ game, now }) {
  const note = game.sport === "soccer" ? noteText(game.note) : null;
  return (
    <li className={`espn-game ${game.state === "in" ? "is-live" : ""}`}>
      <div className="espn-game-head">
        <span className="espn-game-league">
          <LeagueLogo league={game.league} />
          {competitionText(game)}
        </span>
        <span className="espn-game-when">
          {formatDay(game.date, now)}
          {game.timeValid ? ` · ${formatTime(game.date)}` : " · a definir"}
        </span>
      </div>

      <div className="espn-match">
        <Side team={game.home} align="home" />
        <Score game={game} />
        <Side team={game.away} align="away" />
      </div>

      <LiveTag game={game} />
      {note && game.state === "post" && <p className="espn-game-note">{note}</p>}
      <Meta game={game} now={now} />
    </li>
  );
}

export function GameList({ games, now, empty = "Nenhum jogo marcado." }) {
  if (!games.length) return <p className="espn-empty">{empty}</p>;
  return (
    <ul className="espn-games">
      {games.map((game) => (
        <GameCard key={game.id} game={game} now={now} />
      ))}
    </ul>
  );
}
```

> 🧩 **Conceito: listas e `key`.** O `map` transforma cada jogo num `<GameCard>`. O React exige uma `key` única em cada item para saber qual é qual quando a lista muda. O id do jogo é perfeito.

> 🤔 **Por que `now` vem como prop?** Para que todos os cards da lista usem **o mesmo relógio**, criado uma vez só na tela de cima (com `useNow(30_000)`, a cada 30 segundos). Seria desperdício cada card ter seu próprio timer.

### 10.3 Próximo jogo com contagem regressiva

```jsx
function Countdown({ ms }) {
  const { days, hours, minutes, seconds } = timeParts(Math.max(0, ms));
  const parts = [
    [days, days === 1 ? "dia" : "dias"],
    [hours, "horas"],
    [minutes, "min"],
    [seconds, "seg"],
  ];
  return (
    <ol className="espn-countdown" aria-label="Contagem regressiva">
      {parts.map(([value, label]) => (
        <li key={label}>
          <b>{String(value).padStart(2, "0")}</b>
          <span>{label}</span>
        </li>
      ))}
    </ol>
  );
}
```

E o destaque:

```jsx
export function NextGame({ game, title = "Próximo jogo" }) {
  const now = useNow(1000);
  if (!game) return null;
  const live = game.state === "in";

  return (
    <section className={`espn-next ${live ? "is-live" : ""}`} aria-live={live ? "polite" : undefined}>
      <header className="espn-next-head">
        <span className="espn-next-title">{live ? "Acontecendo agora" : title}</span>
        {/* logo + competitionText(game) */}
      </header>

      <div className="espn-next-match">
        {/* time da casa (escudo 72 px) */}
        <div className="espn-next-center">
          {live ? (
            <>
              <Score game={game} />
              <LiveTag game={game} />
            </>
          ) : (
            <>
              <span className="espn-next-date">
                {formatLongDate(game.date)}
                {game.timeValid ? ` · ${formatTime(game.date)}` : " · horário a definir"}
              </span>
              {game.timeValid ? <Countdown ms={game.date - now} /> : <span className="espn-until">{formatUntil(game, now)}</span>}
            </>
          )}
        </div>
        {/* time visitante */}
      </div>

      <Meta game={{ ...game, state: "post" }} now={now} />
    </section>
  );
}
```

> 🤔 **Por que este componente tem seu próprio `useNow(1000)`?** A contagem regressiva precisa atualizar **a cada segundo**. Colocando o relógio só aqui, só este pedaço redesenha a cada segundo, não a tela inteira.

> ⚠️ **Regra dos hooks:** repare que `useNow` vem **antes** do `if (!game) return null`. Hooks precisam ser chamados sempre, na mesma ordem, em toda renderização. Um `return` antes deles quebraria essa regra.

> 🤔 **E o `{ ...game, state: "post" }` no `Meta`?** É um truque para o `Meta` **não** mostrar o "em 3 dias", já que a contagem regressiva grande já está ali.

### 10.4 Últimos resultados e a "forma"

- `ResultList({ games })`: uma lista em que cada linha tem a `ResultBadge`, a data (`formatDayMonth`), "casa" ou "fora" (`game.us?.home`), o escudo e o nome do adversário (`game.them`), o placar do nosso ponto de vista (`game.us?.score x game.them?.score`, com pênaltis se houver) e o logo do campeonato.
- `Form({ games })`: a faixa de bolinhas V/E/D, do mais antigo para o mais recente:

```jsx
export function Form({ games }) {
  if (!games.length) return null;
  return (
    <span className="espn-form" aria-label="Últimos resultados">
      {[...games].reverse().map((game) => (
        <ResultBadge key={game.id} result={game.result} />
      ))}
    </span>
  );
}
```

---

## Peça 11 — A tela de Futebol

Crie `src/components/ESPN/Futebol.jsx`. Aqui todas as peças se encontram.

### 11.1 Estado e dados

```jsx
import { useState } from "react";
import { FiAward, FiBarChart2, FiCalendar, FiExternalLink, FiList, FiTarget, FiTrendingUp } from "react-icons/fi";
import ESPN_CONFIG from "../../config/espnConfig";
import { fetchSoccerStandings, fetchSoccerTeam, fetchSoccerTeams } from "../../services/espnService";
import { formatPercent, formatSigned } from "./format";
import { Form, GameList, NextGame, ResultList } from "./Games";
import { Card, ErrorBox, Kpis, Skeleton, TeamLogo } from "./Shared";
import { SoccerStandings } from "./Standings";
import { standingText } from "./translate";
import { useEspn, useNow } from "./useEspn";

const { SOCCER } = ESPN_CONFIG;

// "12-8-9" → "12V · 8E · 9D"
function recordText(record) {
  const [w, d, l] = (record ?? "").split("-");
  return record ? `${w}V · ${d}E · ${l}D` : "—";
}

export default function Futebol({ initialTeam = SOCCER.DEFAULT_TEAM_ID, showStandings = true }) {
  const [teamId, setTeamId] = useState(String(initialTeam));
  const [showAll, setShowAll] = useState(false);
  const now = useNow(30_000);

  const teams = useEspn(fetchSoccerTeams, []);
  const schedule = useEspn(() => fetchSoccerTeam(teamId), [teamId]);
  const table = useEspn(fetchSoccerStandings, []);
```

> 🤔 **Três `useEspn` independentes?** Sim! Cada um tem seu próprio carregando/erro. Se a tabela falhar, os jogos aparecem normalmente (e vice-versa). E repare: só `schedule` depende de `teamId`. Trocar de time **não** busca de novo a lista de times nem a tabela.

```jsx
  const selectTeam = (id) => {
    setTeamId(String(id));
    setShowAll(false);
  };

  const data = schedule.data;
  const team = data?.team;
  const row = table.data?.rows.find((r) => r.team.id === teamId);
  const [next, ...upcoming] = data?.next ?? [];
  const visible = showAll ? upcoming : upcoming.slice(0, SOCCER.NEXT_GAMES - 1);
```

> 🧩 **Desestruturação com resto:** `const [next, ...upcoming] = lista` pega o **primeiro** jogo (o destaque) e coloca **todos os outros** em `upcoming`.

> 🤔 **Por que `row` vem da tabela e não do time?** A tabela tem os números mais completos (pontos, jogos, saldo). Juntando os dois `useEspn`, montamos os indicadores.

### 11.2 Escolha do time

```jsx
  // Time fora da lista da liga (ex.: id trocado no config) também aparece no select
  const options = teams.data ?? [];
  const teamOptions = team && !options.some((t) => t.id === team.id) ? [team, ...options] : options;

  return (
    <div className="espn-sport">
      <div className="espn-toolbar">
        <label className="espn-select">
          <span>Time</span>
          <select value={teamId} onChange={(e) => selectTeam(e.target.value)}>
            {teamOptions.length === 0 && <option value={teamId}>Carregando times…</option>}
            {teamOptions.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </label>

        <a className="espn-link" href={`${SOCCER.TEAM_PAGE}${teamId}`} target="_blank" rel="noopener noreferrer">
          Calendário na ESPN <FiExternalLink aria-hidden="true" />
        </a>
      </div>
```

> 🧩 **Conceito: componente controlado.** O `<select>` mostra exatamente o que está no estado (`value={teamId}`) e cada mudança atualiza o estado (`onChange`). O React manda no valor.

### 11.3 Carregando, erro e conteúdo

```jsx
      {schedule.status === "error" && <ErrorBox error={schedule.error} onRetry={schedule.reload} />}
      {schedule.status === "loading" && !data && <Skeleton />}

      {data && (
        <div className={schedule.status === "loading" ? "espn-body updating" : "espn-body"}>
          <header className="espn-team">
            <TeamLogo team={team} size={64} />
            <div className="espn-team-info">
              <h2>{team?.name}</h2>
              <p>{standingText(team?.standing) ?? SOCCER.LEAGUE_NAME}</p>
            </div>
            <Form games={data.results.slice(0, SOCCER.LAST_RESULTS)} />
          </header>
```

> 🤔 **Por que `loading && !data`?** O esqueleto cinza só aparece na **primeira** carga. Quando você troca de time, os dados antigos continuam visíveis (meio transparentes, pela classe `updating`) até os novos chegarem.

Os indicadores:

```jsx
          <Kpis
            items={[
              { icon: FiAward, label: "Posição", value: row ? `${row.rank}º` : "—", note: SOCCER.LEAGUE_NAME },
              { icon: FiTarget, label: "Pontos", value: row ? row.points : "—", note: row ? `em ${row.played} jogos` : null },
              {
                icon: FiBarChart2,
                label: "Campanha",
                value: recordText(row ? `${row.wins}-${row.draws}-${row.losses}` : team?.record),
                note: row ? `saldo ${formatSigned(row.goalDiff)}` : null,
              },
              {
                icon: FiTrendingUp,
                label: "Aproveitamento",
                value: row?.played ? formatPercent(row.points / (row.played * 3)) : "—",
                note: "dos pontos disputados",
              },
            ]}
          />
```

> 🤔 **Aproveitamento:** pontos conquistados divididos pelos pontos possíveis (3 por jogo).

Depois, o próximo jogo (ou "Nenhum jogo marcado por enquanto.") e a grade com dois cards:

```jsx
          {next ? <NextGame game={next} /> : <p className="espn-empty">Nenhum jogo marcado por enquanto.</p>}

          <div className="espn-grid">
            <Card
              title="Próximos jogos"
              icon={FiCalendar}
              action={
                upcoming.length > SOCCER.NEXT_GAMES - 1 && (
                  <button type="button" className="espn-more" onClick={() => setShowAll((v) => !v)}>
                    {showAll ? "Ver menos" : `Ver todos (${upcoming.length})`}
                  </button>
                )
              }
            >
              <GameList games={visible} now={now} empty="Só o jogo em destaque está marcado." />
            </Card>

            <Card title="Últimos resultados" icon={FiList}>
              <ResultList games={data.results.slice(0, SOCCER.LAST_RESULTS)} />
            </Card>
          </div>
        </div>
      )}
```

> 🧩 **`setShowAll((v) => !v)`** é uma **atualização funcional**: recebe o valor atual e devolve o novo. É o jeito seguro de inverter um booleano.

Por fim, a classificação (a `SoccerStandings` vem na próxima peça):

```jsx
      {showStandings && (
        <Card
          title={`Classificação · ${SOCCER.LEAGUE_NAME}`}
          icon={FiBarChart2}
          action={<a className="espn-link" href={SOCCER.STANDINGS_PAGE} target="_blank" rel="noopener noreferrer">ESPN <FiExternalLink aria-hidden="true" /></a>}
        >
          {table.status === "error" && <ErrorBox error={table.error} onRetry={table.reload} />}
          {table.status === "loading" && !table.data && <Skeleton blocks={[420]} />}
          {table.data && <SoccerStandings rows={table.data.rows} highlight={teamId} onSelect={selectTeam} />}
        </Card>
      )}
    </div>
  );
}
```

> 🤔 **`onSelect={selectTeam}`:** passamos a função para a tabela. Quando você clica num time da tabela, ela chama `selectTeam(id)` e a tela inteira troca para aquele time. É o padrão **"estado sobe, dados descem"**: o `Futebol` é dono do `teamId`; os filhos só avisam quando algo acontece.

---

## Peça 12 — A tabela do Brasileirão

Crie `src/components/ESPN/Standings.jsx`, começando pelo futebol:

```jsx
import { useState } from "react";
import ESPN_CONFIG from "../../config/espnConfig";
import { formatSigned } from "./format";
import { TeamLogo } from "./Shared";
import { conferenceName } from "./translate";

const zoneOf = (rank) =>
  ESPN_CONFIG.SOCCER.ZONES.find((zone) => rank >= zone.from && rank <= zone.to) ?? null;

export function SoccerStandings({ rows, highlight, onSelect }) {
  if (!rows.length) return <p className="espn-empty">Classificação indisponível.</p>;
```

A tabela fica dentro de `<div className="espn-table-wrap">` (para rolar no celular), com o cabeçalho `# · Time · P · J · V · E · D · GP · GC · SG` (GP e GC com `className="hide-sm"` para sumirem em telas pequenas). Cada linha:

```jsx
            {rows.map((row) => {
              const zone = zoneOf(row.rank);
              const mine = row.team.id === highlight;
              return (
                <tr
                  key={row.team.id}
                  className={`${zone ? `zone-${zone.key}` : ""} ${mine ? "is-mine" : ""}`}
                  aria-current={mine ? "true" : undefined}
                >
                  <td className="num"><span className="espn-rank">{row.rank}</span></td>
                  <td className="team">
                    <button type="button" className="espn-team-btn"
                            onClick={() => onSelect?.(row.team.id)} title={`Ver jogos do ${row.team.name}`}>
                      <TeamLogo team={row.team} size={22} />
                      <span>{row.team.short}</span>
                    </button>
                  </td>
                  <td><strong>{row.points}</strong></td>
                  {/* J, V, E, D, GP, GC e formatSigned(row.goalDiff) */}
                </tr>
              );
            })}
```

- A classe `zone-libertadores`, `zone-rebaixamento`... pinta a faixa colorida à esquerda da posição.
- `is-mine` destaca a linha do time escolhido.
- O nome do time é um `<button>`, para ser clicável também pelo teclado.

Abaixo da tabela, a legenda `.espn-legend` gerada a partir de `ESPN_CONFIG.SOCCER.ZONES` ("Libertadores (1º–4º)", ...).

### Juntando tudo no `App.jsx`

```jsx
import Futebol from "./components/ESPN/Futebol";
import "./components/ESPN/ESPN.css";
// ...
<Futebol />
```

### ✅ Checkpoint 12

A tela mostra o Atlético-MG: escudo, posição, a faixa V/E/D, quatro indicadores, o **próximo jogo com a contagem regressiva andando segundo a segundo**, a lista de próximos jogos, os últimos resultados e a tabela com as faixas coloridas. Escolha "Cruzeiro" no `<select>` ou clique num time da tabela: tudo troca. Volte para o Atlético: aparece na hora (cache!). Desligue a internet e troque para um time novo: aparece a caixa de erro com "Tentar de novo".

---

## Peça 13 — Funções de busca da NBA

De volta ao `espnService.js`. A lista de times (`fetchNbaTeams`) é igual à do futebol, usando `${BASKETBALL.SITE_API}/teams`, `"nba"` no `normalizeTeam` e ordenando com `localeCompare(..., "en")`.

### 13.1 Dois ajudantes

```js
// { year: 2027 } → "2026-27" (a ESPN chama a temporada pelo ano em que acaba)
function seasonName(season) {
  if (!season) return "";
  if (/\d{4}-\d{2}/.test(season.displayName ?? "")) return season.displayName;
  const year = Number(season.year);
  return year ? `${year - 1}-${String(year).slice(2)}` : "";
}

// O calendário vem como lista de datas ("2026-10-09T07:00Z") ou de objetos
function calendarDays(league) {
  return (league?.calendar ?? [])
    .map((day) => (typeof day === "string" ? day : (day?.startDate ?? day?.value)))
    .filter(Boolean)
    .map((day) => day.slice(0, 10));
}
```

### 13.2 Próximos jogos da liga inteira

O placar da NBA **não aceita intervalo de datas**: só um dia por vez. Estratégia: buscar hoje, ler o calendário que vem na resposta e ir buscando os próximos dias com jogo, de 3 em 3:

```js
export function fetchNbaLeague() {
  return cached("nba:league", async () => {
    const scoreboard = `${BASKETBALL.SITE_API}/scoreboard`;
    const today = await getJson(scoreboard);
    const todayDate = today.day?.date ?? new Date().toISOString().slice(0, 10);
    const nextDays = calendarDays(today.leagues?.[0])
      .filter((day) => day > todayDate)
      .slice(0, BASKETBALL.DAYS_MAX);

    const games = new Map();
    const add = (events = []) =>
      events.forEach((event) => {
        const game = normalizeEvent(event, "nba");
        if (game.state !== "post") games.set(game.id, game);
      });
    add(today.events);

    // De 3 em 3 dias, até ter NEXT_GAMES jogos
    for (let i = 0; i < nextDays.length && games.size < BASKETBALL.NEXT_GAMES; i += 3) {
      const days = nextDays.slice(i, i + 3);
      const responses = await Promise.allSettled(
        days.map((day) => getJson(`${scoreboard}?dates=${day.replaceAll("-", "")}`))
      );
      responses.forEach((r) => r.status === "fulfilled" && add(r.value.events));
    }

    return {
      season: seasonName(today.season ?? today.leagues?.[0]?.season),
      seasonType: Number(today.season?.type) || null,
      games: sortGames([...games.values()]),
    };
  });
}
```

> 🤔 **Por que de 3 em 3 e não todos de uma vez?** Equilíbrio: buscar 3 dias em paralelo é rápido, e paramos assim que juntarmos jogos suficientes. Em dias normais da NBA, 1 ou 2 rodadas bastam, e não gastamos requisições à toa.

> 🤔 **`day > todayDate` com texto?** Datas no formato `AAAA-MM-DD` podem ser comparadas como texto: a ordem alfabética é a mesma ordem cronológica.

### 13.3 Jogos de um time e classificação

- `fetchNbaTeam(abbr)`: igual ao `fetchSoccerTeam`, buscando em paralelo `/teams/${abbr}/schedule` (fase atual) e `/teams/${abbr}/schedule?seasontype=2` (temporada regular, para a pré-temporada não esconder os jogos de verdade). Devolve `{ team, season, next, results }`.
- `fetchNbaStandings()`: lê `body.children` (as duas conferências) e, para cada linha, os stats `playoffSeed`, `wins`, `losses`, `winPercent`, `gamesBehind`, `streak` e `"Last Ten Games"`. Devolve `{ season, conferences: [{ key, name, season, rows }] }`.

Consulte o arquivo final para o código dessas duas.

---

## Peça 14 — A tela de Basquete e a classificação da NBA

### 14.1 `Basquete.jsx`

A estrutura é a mesma do `Futebol.jsx`, com uma diferença: dá para ver **a liga toda** ou **um time**.

```jsx
const { BASKETBALL } = ESPN_CONFIG;

// Liga toda ou um time: dois endereços diferentes na ESPN
const loadSchedule = (abbr) => (abbr ? fetchNbaTeam(abbr) : fetchNbaLeague());

export default function Basquete({ initialTeam = BASKETBALL.DEFAULT_TEAM, showStandings = true }) {
  const [abbr, setAbbr] = useState(initialTeam);
  const [showAll, setShowAll] = useState(false);
  const now = useNow(30_000);

  const teams = useEspn(fetchNbaTeams, []);
  const schedule = useEspn(() => loadSchedule(abbr), [abbr]);
  const table = useEspn(fetchNbaStandings, []);

  const data = schedule.data;
  // Enquanto troca de "liga" para "time" (ou o contrário), os dados antigos
  // podem ser do outro formato: só usa o que combina com a escolha atual
  const isTeam = Boolean(abbr) && Boolean(data?.team);
  const games = (isTeam ? data?.next : data?.games) ?? [];
  const [next, ...upcoming] = games;
```

> ⚠️ **Cuidado com dados antigos de outro formato:** a liga devolve `{ games }` e um time devolve `{ team, next, results }`. Como o `useEspn` mantém os dados antigos durante a troca, por um instante você pode ter dados de "liga" com `abbr` de time. O `isTeam` evita ler o campo errado.

Diferenças em relação ao futebol (veja o arquivo final):

- o `<select>` tem uma primeira opção `<option value="">Toda a NBA</option>` e as demais usam `t.abbr.toLowerCase()` como valor;
- com time escolhido, o cabeçalho mostra o time, a temporada e os indicadores **Campanha** (`row.wins`V · `row.losses`D), **Posição** (seed na conferência), **Sequência** (com a função `streakText`: "W3" → "3 vitórias") e **Jogos atrás** do líder;
- sem time, o cabeçalho mostra o logo da NBA, o tipo da temporada (`nbaSeasonType`) e a temporada;
- o título do destaque é "Próximo jogo da liga" quando não há time, e o card de últimos resultados só aparece com time.

### 14.2 `NbaStandings` (no `Standings.jsx`)

```jsx
// Na NBA, 1º a 6º vão direto para os playoffs; 7º a 10º disputam o play-in
const nbaZone = (seed) => (seed <= 6 ? "playoffs" : seed <= 10 ? "playin" : null);

export function NbaStandings({ conferences, highlight, onSelect }) {
  // Abre na conferência do time escolhido
  const mine = conferences.findIndex((c) => c.rows.some((row) => row.team.id === highlight));
  const [picked, setPicked] = useState(null);
  const index = picked ?? (mine >= 0 ? mine : 0);
  const conference = conferences[index];
```

> 🤔 **`picked ?? mine`:** enquanto a pessoa não clicar numa aba (`picked === null`), mostramos a conferência do time escolhido. Depois que ela clica, vale a escolha dela.

Monte as abas pequenas (`.espn-tabs.espn-tabs-small`) com `conferenceName(c.name)`, a tabela com `# · Time · V · D · % · JA · Seq. · Últ. 10` (sequência com classe `streak up/down` e "W"/"L" trocados por "V"/"D") e a legenda "Playoffs (1º–6º)" e "Play-in (7º–10º)". O clique no time chama `onSelect?.(row.team.abbr.toLowerCase())`.

No `Basquete.jsx`, a tabela é usada assim:

```jsx
<NbaStandings
  key={team?.id ?? "liga"}
  conferences={table.data.conferences}
  highlight={team?.id}
  onSelect={selectTeam}
/>
```

> 🧩 **Conceito: `key` para "reiniciar" um componente.** Quando a `key` muda, o React descarta o componente antigo e cria um novo, **zerando o estado** dele. Assim, ao escolher outro time, o `picked` volta para `null` e a tabela abre na conferência do novo time.

### ✅ Checkpoint 14

Troque o `<Futebol />` do `App.jsx` por `<Basquete />` temporariamente. Aparecem os próximos jogos da NBA (com quarto e relógio se houver jogo ao vivo) e a classificação Leste/Oeste. Escolha "Los Angeles Lakers": aparecem os indicadores do time e a tabela abre na Conferência Oeste.

---

## Peça 15 — O painel com abas (`EspnDashboard.jsx`)

Crie `src/components/ESPN/EspnDashboard.jsx`:

```jsx
import { useState } from "react";
import { IoBasketball, IoFootball } from "react-icons/io5";
import ESPN_CONFIG from "../../config/espnConfig";
import Basquete from "./Basquete";
import Futebol from "./Futebol";
import "./ESPN.css";

const SPORTS = [
  { key: "futebol", label: "Futebol", icon: IoFootball },
  { key: "basquete", label: "Basquete", icon: IoBasketball },
];

export default function EspnDashboard({ initialSport = ESPN_CONFIG.DEFAULT_SPORT }) {
  const [sport, setSport] = useState(initialSport);
  // Uma aba só começa a buscar dados quando é aberta pela primeira vez
  const [opened, setOpened] = useState(() => new Set([initialSport]));

  const open = (key) => {
    setSport(key);
    setOpened((old) => new Set(old).add(key));
  };
```

> 🤔 **Por que `new Set(old).add(key)` e não `old.add(key)`?** O React só percebe que o estado mudou se você entregar um **objeto novo**. Modificar o `Set` antigo não redesenharia nada. Por isso copiamos (`new Set(old)`) e adicionamos na cópia.

```jsx
  return (
    <div className="espn">
      <div className="espn-tabs" role="tablist" aria-label="Esporte">
        {SPORTS.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" role="tab" aria-selected={sport === key}
                  className={sport === key ? "active" : ""} onClick={() => open(key)}>
            <Icon aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Depois de aberta, a aba fica montada: voltar para ela não busca tudo de novo */}
      {opened.has("futebol") && (
        <div hidden={sport !== "futebol"}>
          <Futebol />
        </div>
      )}
      {opened.has("basquete") && (
        <div hidden={sport !== "basquete"}>
          <Basquete />
        </div>
      )}
    </div>
  );
}
```

> 🤔 **Por que `hidden` em vez de `{sport === "futebol" && <Futebol />}`?** Com `&&`, trocar de aba **desmontaria** o componente: o estado (time escolhido, "Ver todos") seria perdido. Com `hidden`, a aba só fica invisível e mantém tudo. E o `opened` garante que a aba de basquete **não busque nada** até alguém clicar nela pela primeira vez.

No mesmo arquivo, o ícone duplo da faixa azul:

```jsx
export function EspnIcon({ className }) {
  return (
    <span className={`${className ?? ""} espn-hero-icons`} aria-hidden="true">
      <IoFootball />
      <IoBasketball />
    </span>
  );
}
```

E o `App.jsx` final:

```jsx
import PageLayout from "./components/PageLayout/PageLayout";
import EspnDashboard, { EspnIcon } from "./components/ESPN/EspnDashboard";

function App() {
  return (
    <PageLayout
      icon={EspnIcon}
      brand="ESPN API"
      title="Futebol e basquete ao vivo"
      description="Próximos jogos, resultados e classificação lidos da API pública da ESPN: o Brasileirão (com o Galo em destaque) e a NBA, com contagem regressiva e placar ao vivo."
    >
      <EspnDashboard />
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 15

A faixa azul mostra as duas bolas. As abas **Futebol** e **Basquete** funcionam. Abra o DevTools na aba **Network**: ao carregar, só aparecem chamadas de futebol. Clique em Basquete: aparecem as da NBA. Volte para Futebol e de novo para Basquete: nenhuma chamada nova (as abas ficaram montadas e o cache segura o resto).

---

## Peça 16 — Build e deploy na Vercel

### 16.1 Build local

```bash
npm run build
npm run preview
```

O build cria a pasta `dist/` com o site pronto. O `preview` serve essa pasta para você conferir.

### 16.2 Vercel

1. Suba o projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório (preset **Vite**).
3. **(Opcional)** Em **Environment Variables**, cadastre `VITE_SOCCER_TEAM_ID`, `VITE_SOCCER_LEAGUE`, `VITE_SOCCER_LEAGUE_NAME`, `VITE_NBA_TEAM` ou `VITE_TIMEZONE` se quiser outro time/liga/fuso.
4. Clique em **Deploy**.

> 🤔 **Não precisa de `vercel.json` nem de pasta `api/`?** Não. O site é estático: o navegador chama a ESPN direto (CORS liberado, sem chave). É o deploy mais simples possível.

> ⚠️ Variáveis `VITE_` entram no JavaScript **na hora do build**. Mudou alguma na Vercel? Vá em **Deployments** → três pontinhos → **Redeploy**.

### ✅ Checkpoint 16

Abra o endereço da Vercel no celular: o painel funciona igual ao `localhost`.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre a página com a faixa azul e as duas bolas.
- [ ] O futebol abre no Atlético-MG (ou no time do seu `.env.local`).
- [ ] A contagem regressiva do próximo jogo anda segundo a segundo.
- [ ] "Ver todos" / "Ver menos" funciona nos próximos jogos.
- [ ] Os últimos resultados mostram V/E/D, "casa"/"fora" e o placar.
- [ ] A tabela tem as faixas coloridas e destaca o time escolhido; clicar num time troca a tela.
- [ ] Trocar de time não deixa a tela em branco (dados antigos ficam até os novos chegarem).
- [ ] Sem internet, aparece a caixa de erro com "Tentar de novo".
- [ ] A aba Basquete mostra a NBA toda e, escolhendo um time, os indicadores e a conferência dele.
- [ ] A aba de basquete só faz chamadas depois de aberta.
- [ ] Nomes de campeonatos e fases aparecem em português.
- [ ] `npm run build` termina sem erros e o site funciona na Vercel.

---

## 🚀 Desafios para ir além

1. **Seu time do coração:** mude o time padrão pelo `.env.local` e adicione uma cor de destaque usando `team.color` no cabeçalho.
2. **Série B:** troque `VITE_SOCCER_LEAGUE` para `bra.2` e ajuste as `ZONES` (acesso e rebaixamento são diferentes).
3. **Atualização automática:** quando houver jogo ao vivo, chame `schedule.reload()` a cada 60 segundos para o placar se atualizar sozinho (lembre de limpar o timer).
4. **Mais um esporte:** a ESPN também tem NFL (`football/nfl`) e outras ligas. Crie uma terceira aba reaproveitando `normalizeEvent`, `GameList` e `NextGame`.
5. **Notificação:** use a [Notification API](https://developer.mozilla.org/pt-BR/docs/Web/API/Notifications_API) para avisar 10 minutos antes do próximo jogo.
6. **Mais traduções:** encontre um campeonato que aparece em inglês e adicione-o ao `LEAGUES` do `translate.js`.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente / props / children** | Função que devolve JSX / seus parâmetros / o que vai entre as tags. |
| **Estado (`useState`)** | Memória do componente; mudar redesenha a tela. |
| **`useEffect`** | Código que roda depois de renderizar, para falar com o mundo de fora; pode ter limpeza. |
| **Hook próprio** | Função `useAlgo` que junta hooks para reaproveitar lógica (`useEspn`, `useNow`). |
| **`useCallback`** | Guarda a mesma função entre renderizações. |
| **`key`** | Identifica itens de lista; trocar a `key` recria o componente. |
| **API REST** | Servidor que responde a URLs com dados (geralmente JSON). |
| **CORS** | Regra do navegador que só deixa ler respostas de outro domínio se ele permitir. |
| **Normalização** | Converter dados variados num formato único e simples. |
| **Cache** | Guardar uma resposta por um tempo para não buscar de novo. |
| **`Promise.allSettled`** | Espera várias Promises terminarem, dando certo ou não. |
| **`Intl.DateTimeFormat`** | Formata datas em qualquer idioma e fuso. |
| **Variável de ambiente (`VITE_`)** | Configuração fora do código que o Vite coloca no navegador (só para o que não é segredo). |

### Referências oficiais

- React: [react.dev/learn](https://react.dev/learn) · Hooks próprios: [react.dev/learn/reusing-logic-with-custom-hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · Variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode)
- `fetch`: [developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API)
- CORS: [developer.mozilla.org/pt-BR/docs/Web/HTTP/CORS](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/CORS)
- `Promise.allSettled`: [developer.mozilla.org/.../Promise/allSettled](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- `Intl.DateTimeFormat`: [developer.mozilla.org/.../Intl/DateTimeFormat](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- Vercel: [vercel.com/docs](https://vercel.com/docs)
