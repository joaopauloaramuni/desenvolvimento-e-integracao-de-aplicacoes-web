# 🧱 Tutorial: construindo o RadioBrowserAPI_2_React passo a passo

> Você vai construir, do zero, o **AraDio**: uma aplicação React que busca estações de rádio na **Radio Browser API**, filtra por **país** e **estado**, toca as rádios direto no navegador com a tag `<audio>` e guarda as estações **favoritas** num banco **PostgreSQL** no **Supabase**.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você vai encaixar **uma peça de cada vez**, conferir se ela ficou firme (✅ **Checkpoint**) e só então pegar a próxima. No final, o seu projeto será igual ao que está neste repositório.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar, e leia as explicações. É assim que se aprende de verdade.

> ℹ️ Este projeto é a versão React do projeto **RadioBrowserAPI_2 (Spring Boot)** da disciplina. Se você já fez o projeto Spring, vai reconhecer os nomes (`apiConfig`, `RadioStation`, `favoriteRepository`, `favoriteService`...). Se não fez, não tem problema: este tutorial é completo sozinho.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e organizá-lo em camadas (`config`, `model`, `services`, `repository`, `hooks`, `components`).
- **Componentes**, **props**, **estado** (`useState`) e **efeitos** (`useEffect`).
- Consumir uma **API REST pública** com `fetch` e `async/await`, tratando carregamento e erros.
- Criar **hooks personalizados** para separar a lógica da interface.
- Guardar os filtros na **URL** (`URLSearchParams`, `history.pushState`, evento `popstate`).
- Usar **variáveis de ambiente** no Vite (`import.meta.env`) e entender o que **pode** e o que **não pode** ir para o navegador.
- Criar uma tabela no **Supabase**, protegê-la com **RLS** (Row Level Security) e acessá-la com o **`@supabase/supabase-js`**.
- Trabalhar com **`Set`** no estado do React sem alterá-lo diretamente.
- Otimizações simples: `useMemo`, `memo`, `preload="none"` e `loading="lazy"`.
- Publicar na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como obter |
| --- | --- | --- |
| **Node.js 20+** | Roda o Vite e o npm | [nodejs.org](https://nodejs.org/) → confira com `node -v` |
| **Editor de código** (VS Code) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| **Navegador moderno** | Ver o resultado e usar o F12 | Chrome, Edge ou Firefox |
| **Conta no Supabase** (a partir da Peça 7) | Banco de dados dos favoritos | [supabase.com](https://supabase.com/) (dá para entrar com o GitHub; plano gratuito) |
| **Conta na Vercel + GitHub** (só na última peça) | Deploy | [vercel.com](https://vercel.com/) |

A **Radio Browser API** é gratuita e **não precisa de chave**.

---

## 🗺️ Mapa das peças

### Como as peças conversam

```text
                    ┌──fetch──▶ de1.api.radio-browser.info/json   (sem chave, CORS liberado)
                    │            /stations/search · /countries · /states
Navegador (React) ──┤
                    │
                    └──supabase-js──▶ <seu-projeto>.supabase.co   (tabela favorites)
                                       chave publicável + RLS (select / insert / delete)
```

Não existe servidor próprio neste projeto: o navegador fala direto com as duas APIs.

### As camadas dentro do `src/`

```text
App.jsx ──usa──▶ hooks/ ──chamam──▶ services/ ──chamam──▶ repository/ ──usa──▶ config/supabaseClient
   │                                   │
   └──desenha──▶ components/           └──usa──▶ config/apiConfig + model/RadioStation
```

### Ordem de montagem

| Peça | O que você constrói | Arquivos |
| --- | --- | --- |
| 1 | Projeto do zero e dependências | `package.json`, `index.html`, `public/imgs/` |
| 2 | Visual global e o cabeçalho | `index.css`, `components/TunerHeader/` |
| 3 | Configuração da API | `config/apiConfig.js`, `.env.example` |
| 4 | O modelo e o serviço da Radio Browser | `model/RadioStation.js`, `services/radioBrowserApiService.js` |
| 5 | Hooks de busca e a tabela de estações | `hooks/useRadioBrowser.js`, `components/StationsTable/` |
| 6 | O formulário de busca e os filtros na URL | `components/SearchForm/`, `hooks/useFiltrosDaUrl.js` |
| 7 | O banco no Supabase | `supabase_favorites.sql`, `.env.local` |
| 8 | Cliente, repositório e serviço dos favoritos | `config/supabaseClient.js`, `repository/favoriteRepository.js`, `services/favoriteService.js` |
| 9 | O hook dos favoritos e a estrela na tela | `hooks/useFavoritos.js`, `StationRow.jsx`, `App.jsx` |
| 10 | Desempenho | `StationRow.jsx` |
| 11 | Deploy na Vercel | — |

### Árvore de pastas final

```text
RadioBrowserAPI_2_React/
├── public/
│   └── imgs/aradio.webp            ← favicon da aba e imagem padrão das rádios
├── src/
│   ├── components/
│   │   ├── TunerHeader/
│   │   │   ├── TunerHeader.jsx
│   │   │   └── TunerHeader.css
│   │   ├── SearchForm/
│   │   │   ├── SearchForm.jsx
│   │   │   └── SearchForm.css
│   │   └── StationsTable/
│   │       ├── StationsTable.jsx
│   │       ├── StationRow.jsx
│   │       └── StationsTable.css
│   ├── config/
│   │   ├── apiConfig.js
│   │   └── supabaseClient.js
│   ├── hooks/
│   │   ├── useFavoritos.js
│   │   ├── useFiltrosDaUrl.js
│   │   └── useRadioBrowser.js
│   ├── model/
│   │   └── RadioStation.js
│   ├── repository/
│   │   └── favoriteRepository.js
│   ├── services/
│   │   ├── favoriteService.js
│   │   └── radioBrowserApiService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local                      ← SÓ na sua máquina (nunca no GitHub)
├── index.html
├── package.json
├── supabase_favorites.sql
└── vite.config.js
```

> 🤔 **Por que tantas camadas para uma tela só?** Cada camada tem **uma** responsabilidade: o `repository` só sabe falar com a tabela; o `service`, a regra de negócio; o `hook`, o estado da tela; o `component`, o visual. Se um dia você trocar o Supabase por outro banco, só o `repository` muda.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto com o Vite

O **Vite** cria o projeto, sobe um servidor de desenvolvimento rápido e empacota tudo para produção:

```bash
npm create vite@latest RadioBrowserAPI_2_React -- --template react
cd RadioBrowserAPI_2_React
npm install
npm install @supabase/supabase-js
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | Já vieram no template (versão 19). O React monta a interface; o `react-dom` a desenha no navegador. |
| `@supabase/supabase-js` | SDK oficial do Supabase: fala com o banco pela internet (HTTPS) com funções como `.from("favorites").select()`. Só vamos usá-lo na Peça 8. |

O template já traz o `vite`, o `@vitejs/plugin-react` e o **oxlint** (verificador de código, `npm run lint`). O `vite.config.js` fica praticamente como veio:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// O navegador chama a Radio Browser API (CORS liberado) e o Supabase (Data API)
// direto, sem servidor no meio: não há pasta api/ neste projeto.
export default defineConfig({
  plugins: [react()],
});
```

### 1.2 Limpar o template

Apague `src/App.css`, `src/assets/` e `public/vite.svg`. Esvazie o `src/index.css`. Crie `public/imgs/` e coloque lá a imagem `aradio.webp` (copie do repositório).

> 🤔 **Por que em `public/`?** O que está em `public/` é servido "do jeito que está" na raiz do site: `public/imgs/aradio.webp` fica em `/imgs/aradio.webp`. Vamos usar essa imagem como ícone da aba **e** como imagem reserva quando uma rádio não tiver logo.

### 1.3 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/webp" href="/imgs/aradio.webp" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Estações de Rádio</title>

    <!-- Space Grotesk para títulos e Inter para conteúdo/dados - Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

`<div id="root">` é a "tomada" onde o React liga a aplicação. O `main.jsx` do template já está certo: ele importa o `index.css` e desenha o `<App />` dentro de `<StrictMode>`.

### 1.4 Um `App.jsx` provisório

```jsx
function App() {
  return (
    <div className="container">
      <h1>AraDio</h1>
    </div>
  );
}

export default App;
```

### ✅ Checkpoint 1

`npm run dev` → abra `http://localhost:5173`. Você deve ver "AraDio" e, na aba do navegador, o ícone do rádio.

---

## Peça 2 — Visual global e o cabeçalho

### 2.1 O que é um componente?

Um **componente** é uma função JavaScript que devolve um pedaço de interface escrito em **JSX** (um "HTML dentro do JavaScript"). Como uma peça de LEGO, ele pode ser encaixado dentro de outros. Por convenção, o nome começa com **letra maiúscula**.

### 2.2 Os "tokens" de design (`src/index.css`)

O conceito visual é um **sintonizador de rádio**: painel escuro e um acento âmbar (a luz "no ar"). Defina as cores como **variáveis CSS**:

```css
:root {
    --ink: #1c1a17;              /* fundo escuro do cabeçalho/painel */
    --panel: #24211d;            /* fundo do painel de busca */
    --panel-line: #3a352e;       /* bordas sobre fundo escuro */
    --amber: #f2a33c;            /* acento principal (luz de sintonia) */
    --amber-deep: #d9841f;       /* acento em hover */
    --amber-glow: rgba(242, 163, 60, 0.35);
    --paper: #faf8f4;            /* fundo da tabela */
    --paper-line: #e6dfd2;
    --text: #2a2620;
    --text-muted: #7a7266;
    --green: #1a7a34;            /* status online */
    --red: #b91c1c;              /* status offline */
    --radius: 10px;
}

* {
    box-sizing: border-box;
}
```

Uma classe utilitária importante para **acessibilidade**: esconder um texto da tela, mas **não** dos leitores de tela:

```css
.visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}
```

O arquivo final também estiliza `html`, `body` (fontes Inter/Space Grotesk), `.container`, os links (`a`, `a:hover`), a faixa de aviso `.aviso` (que você vai usar na Peça 9) e uma media query para telas até 768 px. Consulte `src/index.css` no repositório para os detalhes visuais.

### 2.3 O componente `TunerHeader`

Crie `src/components/TunerHeader/TunerHeader.jsx`:

```jsx
import "./TunerHeader.css";

/** Cabeçalho: painel do sintonizador com o nome, o "Ao vivo" e o trilho do dial. */
function TunerHeader() {
  return (
    <header className="tuner-header">
      <div className="tuner-brand">
        <div>
          <h1>📻 AraDio</h1>
          <p className="tagline">Sintonize estações de rádio de todo o Brasil</p>
        </div>
        <span className="on-air">
          <span className="dot"></span>Ao vivo
        </span>
      </div>
      <div className="dial-ticks"></div>
    </header>
  );
}

export default TunerHeader;
```

- No JSX usamos **`className`** em vez de `class` (palavra reservada do JavaScript).
- Cada componente importa **o próprio CSS** (`./TunerHeader.css`): fica fácil achar o estilo de cada peça.

No `TunerHeader.css`, crie `.tuner-header`, `.tuner-brand`, `.tagline`, `.on-air` e o `.dot` que pisca com uma animação:

```css
@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
}
```

E o "trilho do dial", feito só com CSS (um gradiente repetido de tracinhos de 1 px a cada 10 px):

```css
.dial-ticks {
    height: 14px;
    background-image: repeating-linear-gradient(
        90deg,
        var(--panel-line) 0,
        var(--panel-line) 1px,
        transparent 1px,
        transparent 10px
    );
    background-position: bottom;
    background-repeat: repeat-x;
}
```

O arquivo final também desliga a animação para quem prefere menos movimento (`@media (prefers-reduced-motion: reduce)`). Consulte-o para os detalhes.

No `App.jsx`, troque o `<h1>` por `<TunerHeader />` (e importe-o de `./components/TunerHeader/TunerHeader`).

### ✅ Checkpoint 2

Você deve ver o painel escuro com "📻 AraDio", o subtítulo, o selo **Ao vivo** com a bolinha piscando e o trilho de tracinhos embaixo.

---

## Peça 3 — Configuração da API (`src/config/apiConfig.js`)

### 3.1 Variáveis de ambiente no Vite

Uma **variável de ambiente** é uma configuração que fica **fora do código**, num arquivo `.env`. No Vite:

- você lê com **`import.meta.env.NOME`**;
- **só** as variáveis que começam com **`VITE_`** chegam ao código do navegador;
- o Vite **embute** o valor no JavaScript na hora do build. Ou seja: tudo que é `VITE_` fica **visível** para qualquer visitante.

> ⚠️ **Regra de ouro:** `VITE_` é para coisas **públicas** (endereços, chaves feitas para serem públicas). Senhas e chaves secretas **nunca** vão com `VITE_`.

O endereço da Radio Browser API é público, então pode ser `VITE_`.

### 3.2 O `apiConfig.js`

```js
/**
 * Monta as URLs da Radio Browser API a partir de VITE_RADIO_API_BASE_URL.
 */
const baseUrl = (
  import.meta.env.VITE_RADIO_API_BASE_URL || "https://de1.api.radio-browser.info/json"
).replace(/\/+$/, "");

const apiConfig = {
  getSearchUrl: () => `${baseUrl}/stations/search`,
  getCountriesUrl: () => `${baseUrl}/countries`,
  getStatesUrl: () => `${baseUrl}/states`,
};

export default apiConfig;
```

- `||` usa um **valor padrão** se a variável não existir. Assim o projeto funciona mesmo sem `.env`.
- `.replace(/\/+$/, "")` remove barras no fim (`.../json/` vira `.../json`), evitando URLs com `//`.
- As URLs ficam num lugar só: se a API mudar de endereço, você mexe aqui e em mais nada.

### 3.3 O `.env.example`

Crie na raiz um arquivo-modelo (este **vai** para o GitHub, sem valores secretos). Por enquanto, só a parte da rádio:

```properties
# ---------- Radio Browser API (opcional) ----------
# Outros espelhos: de2, fi1...
VITE_RADIO_API_BASE_URL=https://de1.api.radio-browser.info/json
```

Na Peça 7 você vai acrescentar as variáveis do Supabase.

> 🤔 **Por que "espelhos"?** A Radio Browser API é mantida por voluntários e tem vários servidores (`de1`, `de2`, `fi1`...). Se um cair, basta trocar a variável.

### ✅ Checkpoint 3

Abra no navegador `https://de1.api.radio-browser.info/json/countries`. Você deve ver um JSON enorme com países e `stationcount`. É esse JSON que o React vai buscar.

---

## Peça 4 — O modelo e o serviço da Radio Browser

### 4.1 O modelo `RadioStation` (`src/model/RadioStation.js`)

A API devolve cada estação com nomes em `snake_case` (`url_resolved`, `geo_lat`...). Vamos criar uma **classe** que define, num lugar só, os campos que usamos, já em `camelCase`:

```js
/**
 * Representa uma estação de rádio vinda da Radio Browser API.
 */
export default class RadioStation {
  changeuuid = "";
  stationuuid = "";
  serveruuid = "";
  name = "";
  url = "";
  urlResolved = "";
  homepage = "";
  favicon = "";
  tags = "";
  country = "";
  // ...continua
```

Complete com os demais campos, cada um com um valor padrão: textos com `""` (`countrycode`, `iso3166_2`, `state`, `language`, `languagecodes`, `lastchangetime`, `lastchangetimeIso8601`, `codec`, `lastchecktime`, `lastchecktimeIso8601`, `lastcheckoktime`, `lastcheckoktimeIso8601`, `lastlocalchecktime`, `lastlocalchecktimeIso8601`, `clicktimestamp`, `clicktimestampIso8601`), números com `0` (`votes`, `bitrate`, `hls`, `lastcheckok`, `clickcount`, `clicktrend`, `sslError`, `geoLat`, `geoLong`) e `hasExtendedInfo = false`.

> 🤔 **Por que não guardar aqui se a estação é favorita?** Porque os favoritos vêm de **outro lugar** (o Supabase). Guardaremos os favoritos num `Set` separado. Assim, favoritar uma rádio não obriga a recriar a lista inteira de estações.

### 4.2 O serviço (`src/services/radioBrowserApiService.js`)

Este arquivo é o único que faz `fetch` para a Radio Browser.

```js
import apiConfig from "../config/apiConfig";
import RadioStation from "../model/RadioStation";

/** Ordem alfabética do português do Brasil. */
const PT_BR_COLLATOR = new Intl.Collator("pt-BR");

/** Favicon padrão quando a estação não tem um (public/imgs/aradio.webp). */
export const FAVICON_PADRAO = `${import.meta.env.BASE_URL}imgs/aradio.webp`;
```

- **`Intl.Collator("pt-BR")`** compara textos como um brasileiro: "Ávila" vem perto de "Avenida", e não depois do "Z" (o que aconteceria com uma comparação simples de caracteres).
- **`import.meta.env.BASE_URL`** é uma variável que o próprio Vite fornece (normalmente `/`). Usá-la deixa o caminho certo mesmo se o site for publicado numa subpasta.

### 4.3 Buscar as estações com `fetch` e `async/await`

```js
export async function listRadioStations(country, state) {
  const url = new URL(apiConfig.getSearchUrl());
  url.searchParams.set("limit", "100000");
  url.searchParams.set("order", "name");

  if (country) {
    url.searchParams.set("country", country);
  }
  if (state) {
    url.searchParams.set("state", state);
  }

  const resposta = await fetch(url);
```

- **`fetch(url)`** faz a requisição HTTP e devolve uma **Promise** (uma "promessa" de resposta futura).
- **`await`** espera a promessa sem travar a página. Só funciona dentro de funções **`async`**.
- **`new URL(...)` + `searchParams.set(...)`** monta a *query string* (`?limit=100000&country=Brazil...`) e cuida de codificar espaços e acentos (`Minas Gerais` → `Minas+Gerais`). Nunca concatene isso "na mão".

Trate os erros e converta a resposta:

```js
  if (!resposta.ok) {
    if (resposta.status === 502) {
      throw new Error("Serviço indisponível. Por favor, tente novamente mais tarde.");
    }
    throw new Error("Não foi possível obter as estações de rádio devido a um problema no servidor.");
  }

  const radioStations = extractRadioStations(await resposta.json());
  radioStations.sort((a, b) => b.votes - a.votes);
  return radioStations;
}
```

- `resposta.ok` é `true` para os códigos 200 a 299. O `fetch` **não** lança erro sozinho num 404 ou 500: você precisa conferir.
- No fim, ordenamos pelos **mais votados** primeiro.

> 🤔 **E o CORS?** CORS é a regra do navegador que bloqueia uma página de chamar **outro domínio**, a menos que esse domínio autorize. A Radio Browser API autoriza qualquer site, então o navegador pode chamá-la diretamente. Se ela não autorizasse, precisaríamos de um servidor intermediário.

### 4.4 Países e estados

```js
export function listCountries() {
  return fetchList(new URL(apiConfig.getCountriesUrl()));
}

export function listStates() {
  // Lista mundial completa de estados, sem depender do país selecionado.
  const url = new URL(apiConfig.getStatesUrl());
  url.searchParams.set("limit", "100000");
  url.searchParams.set("order", "name");
  return fetchList(url);
}
```

As duas usam uma função auxiliar que **nunca quebra a página**: se der erro, devolve uma lista vazia (os dropdowns ficam vazios, mas a tabela continua funcionando):

```js
async function fetchList(url) {
  try {
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

    const items = await resposta.json();
    if (!Array.isArray(items)) return [];

    items.sort((a, b) => PT_BR_COLLATOR.compare(String(a.name), String(b.name)));
    return items;
  } catch (e) {
    console.error("Erro ao buscar lista:", e.message);
    return [];
  }
}
```

### 4.5 Converter o JSON da API em `RadioStation`

Três pequenas funções que tratam valores ausentes (`null`/`undefined`) com segurança:

```js
const texto = (v) => (v == null ? "" : String(v));
const inteiro = (v) => (v == null ? 0 : Math.trunc(Number(v)) || 0);
const decimal = (v) => (v == null ? 0 : Number(v) || 0);
```

E a conversão, campo a campo:

```js
function extractRadioStations(stationsData) {
  const radioStations = [];

  for (const m of stationsData ?? []) {
    const station = new RadioStation();

    station.changeuuid = texto(m.changeuuid);
    station.stationuuid = texto(m.stationuuid);
    station.name = texto(m.name);
    station.url = texto(m.url);
    station.urlResolved = texto(m.url_resolved);
    station.homepage = texto(m.homepage);
    station.favicon = m.favicon ? m.favicon : FAVICON_PADRAO;
    station.tags = texto(m.tags);
    station.votes = inteiro(m.votes);
    station.lastcheckok = inteiro(m.lastcheckok);
    station.geoLat = decimal(m.geo_lat);
    station.geoLong = decimal(m.geo_long);
    station.hasExtendedInfo = Boolean(m.has_extended_info);
    // ...os demais campos seguem o mesmo padrão

    radioStations.push(station);
  }

  return radioStations;
}
```

Complete com todos os campos da classe, usando `texto`, `inteiro` ou `decimal` conforme o tipo. Repare na conversão de nomes: `m.url_resolved` → `station.urlResolved`, `m.iso_3166_2` → `station.iso3166_2`, `m.ssl_error` → `station.sslError`, `m.lastchangetime_iso8601` → `station.lastchangetimeIso8601`, e assim por diante. E repare no `favicon`: sem logo, usamos o `FAVICON_PADRAO`.

> 🤔 **Por que converter, em vez de usar o JSON direto?** Porque a API pode mandar `null`, número como texto ou faltar campos. Convertendo **uma vez**, aqui, o resto do projeto pode confiar que `votes` é sempre número e `name` é sempre texto.

### ✅ Checkpoint 4

Teste o serviço temporariamente no `App.jsx` (antes do `return`):

```js
import { listRadioStations } from "./services/radioBrowserApiService";
listRadioStations("Brazil", "Minas Gerais").then((lista) => console.log(lista.length, lista[0]));
```

No console (F12) deve aparecer a quantidade de rádios e o primeiro objeto `RadioStation`. Depois **apague** o teste.

---

## Peça 5 — Hooks de busca e a tabela de estações

### 5.1 Estado e efeito: os conceitos

- **Estado (`useState`)**: a "memória" do componente. `const [valor, setValor] = useState(inicial)`. Chamar `setValor(novo)` faz o React **redesenhar** a tela.
- **Efeito (`useEffect`)**: código que roda **depois** de desenhar, para falar com o "mundo de fora" (como buscar dados). Recebe uma **lista de dependências**: o efeito roda de novo quando algo nela muda. Pode devolver uma função de **"faxina"**, executada antes da próxima execução ou quando o componente sai da tela.
- **Hook personalizado**: uma função cujo nome começa com `use` e que usa outros hooks. Serve para tirar a lógica do componente.

### 5.2 Países e estados (`src/hooks/useRadioBrowser.js`)

```js
import { useEffect, useState } from "react";
import {
  listCountries,
  listRadioStations,
  listStates,
} from "../services/radioBrowserApiService";

/** Países e estados: carregados uma vez, independentes do filtro escolhido. */
export function usePaisesEEstados() {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);

  useEffect(() => {
    let ativo = true;
    Promise.all([listCountries(), listStates()]).then(([c, s]) => {
      if (!ativo) return;
      setCountries(c);
      setStates(s);
    });
    return () => {
      ativo = false;
    };
  }, []);

  return { countries, states };
}
```

- **`Promise.all([...])`** dispara as duas buscas **ao mesmo tempo** e espera as duas terminarem.
- **`[]`** como dependência: o efeito roda **uma vez só**, quando o componente aparece.
- **`let ativo = true` + faxina `ativo = false`**: se o componente sair da tela antes da resposta chegar, ignoramos a resposta. (No modo `StrictMode` do desenvolvimento, o React monta, desmonta e monta de novo de propósito; essa proteção evita atualizar estado "fantasma".)

### 5.3 As estações do filtro escolhido

No mesmo arquivo:

```js
/** Estações do país/estado escolhido: busca de novo sempre que o filtro muda. */
export function useEstacoes(country, state) {
  const [stations, setStations] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    let ativo = true; // ignora respostas antigas se o filtro mudar no meio da busca
    setCarregando(true);
    setErro(null);

    listRadioStations(country, state)
      .then((lista) => ativo && setStations(lista))
      .catch((e) => {
        if (!ativo) return;
        setStations([]);
        setErro(e.message);
      })
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [country, state]);

  return { stations, carregando, erro };
}
```

- Três estados clássicos de toda busca: **dados**, **carregando** e **erro**.
- **`[country, state]`**: sempre que o filtro mudar, o efeito roda de novo e busca outra lista.

> 🤔 **Para que o `ativo` aqui?** Imagine: você busca "Minas Gerais" (lenta) e logo depois "Bahia" (rápida). Se a resposta de Minas chegasse **depois**, ela sobrescreveria a da Bahia! A faxina marca a busca antiga como inativa, e sua resposta é ignorada. Isso se chama evitar uma **condição de corrida**.

### 5.4 Uma linha da tabela (`StationRow.jsx`)

Crie `src/components/StationsTable/StationRow.jsx`. Primeiro, dois ajudantes. Quando o logo de uma rádio não carrega, trocamos pela imagem padrão:

```jsx
import { FAVICON_PADRAO } from "../../services/radioBrowserApiService";

/** Troca o favicon quebrado pelo aradio.webp. */
function usarFaviconPadrao(e) {
  const img = e.currentTarget;
  if (!img.src.endsWith(FAVICON_PADRAO)) {
    img.src = FAVICON_PADRAO; // só uma vez, para não entrar em loop
  }
}
```

> ⚠️ **Por que o `if`?** Se a própria imagem padrão falhasse, o `onError` dispararia de novo, trocaria de novo... para sempre. O `if` garante que trocamos **uma** vez só.

Um mini componente para a tendência de cliques:

```jsx
function Tendencia({ valor }) {
  if (valor > 0) return <span className="trend up">▲ {valor}</span>;
  if (valor < 0) return <span className="trend down">▼ {valor}</span>;
  return <span className="trend flat">–</span>;
}
```

Repare: `{ valor }` é a **desestruturação das props**. Quem usa escreve `<Tendencia valor={10} />`. **Props** são os "parâmetros" de um componente, como atributos de uma tag HTML.

Agora a linha. Por enquanto, **sem** a coluna da estrela (ela chega na Peça 9):

```jsx
function StationRow({ station, index }) {
  const online = station.lastcheckok === 1;
  const temLocal = station.geoLat != null && station.geoLat !== 0;

  return (
    <tr>
      <td>{index + 1}</td>
      <td>
        <img
          className="favicon"
          src={station.favicon}
          alt="Favicon"
          loading="lazy"
          onError={usarFaviconPadrao}
        />
      </td>
      <td className="break-word">
        <a href={station.homepage}>{station.name}</a>
      </td>
      <td className="break-word">
        <a href={station.url}>{station.url}</a>
      </td>
      <td className="break-word">{station.tags}</td>
```

A coluna de status usa a classe `visually-hidden` da Peça 2: a bolinha colorida é para quem vê; o texto escondido, para quem usa leitor de tela:

```jsx
      <td>
        <span
          className={`status-dot ${online ? "online" : "offline"}`}
          title={online ? "Online" : "Offline"}
        >
          <span className="visually-hidden">{online ? "Online" : "Offline"}</span>
        </span>
      </td>
      <td className="break-word">{station.language}</td>
      <td>{station.votes}</td>
      <td>{station.clickcount}</td>
      <td>
        <Tendencia valor={station.clicktrend} />
      </td>
```

O link para o mapa, só se a rádio tiver coordenadas (operador ternário `condição ? A : B`):

```jsx
      <td>
        {temLocal ? (
          <a
            href={`https://www.google.com/maps?q=${station.geoLat},${station.geoLong}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Ver no mapa"
          >
            📍
          </a>
        ) : (
          <span className="no-data">—</span>
        )}
      </td>
      <td>{station.bitrate}</td>
      <td>{station.codec}</td>
```

E o player:

```jsx
      <td>
        <div className="audio-container">
          {/* preload="none": o stream só é baixado ao clicar em play */}
          <audio controls preload="none">
            <source src={station.url} type="audio/mpeg" />
            Seu navegador não suporta o elemento audio.
          </audio>
        </div>
      </td>
    </tr>
  );
}

export default StationRow;
```

- `target="_blank"` abre o mapa numa nova aba; `rel="noopener noreferrer"` é a proteção recomendada para isso.
- **`preload="none"`** é essencial: a tabela pode ter **centenas** de players. Sem isso, o navegador tentaria abrir centenas de streams de áudio ao mesmo tempo!

### 5.5 A tabela (`StationsTable.jsx`)

```jsx
import StationRow from "./StationRow";
import "./StationsTable.css";

const TOTAL_COLUNAS = 15;

function StationsTable({ stations, carregando, erro }) {
  let mensagem = null;
  if (carregando) mensagem = "Sintonizando estações...";
  else if (erro) mensagem = erro;
  else if (stations.length === 0) mensagem = "Nenhuma rádio encontrada para esses filtros.";
```

Uma única variável `mensagem` decide o que mostrar no lugar das linhas: carregando, erro ou lista vazia. (`TOTAL_COLUNAS` já é 15 porque a coluna da estrela entra na Peça 9.)

As larguras das colunas em **percentual** (somam 100%), para a tabela caber na tela sem rolagem horizontal:

```jsx
  return (
    <div className="table-wrapper">
      <table>
        <colgroup>
          <col style={{ width: "3%" }} /> {/* ★ */}
          <col style={{ width: "3%" }} /> {/* # */}
          <col style={{ width: "8%" }} /> {/* Favicon */}
          <col style={{ width: "11%" }} /> {/* Nome */}
          <col style={{ width: "13%" }} /> {/* URL */}
          {/* ...Tags 10%, Status 4%, Idioma 9%, Votos 4%, Cliques 4%,
                 Tendência 5%, Local 4%, Bitrate 4%, Codec 4%, Player 12% */}
        </colgroup>
```

No JSX, `style` recebe um **objeto** JavaScript (por isso as chaves duplas). Complete as 15 `<col>`. Depois o cabeçalho, com as 15 colunas na ordem: `★`, `#`, `Favicon`, `Nome`, `URL`, `Tags`, `Status`, `Idioma`, `Votos`, `Cliques`, `Tendência`, `Local`, `Bitrate`, `Codec`, `Player`:

```jsx
        <thead>
          <tr>
            <th>★</th>
            <th>#</th>
            <th>Favicon</th>
            {/* ...as demais colunas */}
          </tr>
        </thead>
```

E o corpo, com **renderização condicional**: a mensagem **ou** a lista:

```jsx
        <tbody>
          {mensagem ? (
            <tr>
              <td colSpan={TOTAL_COLUNAS} className="table-message">
                {mensagem}
              </td>
            </tr>
          ) : (
            stations.map((station, index) => (
              <StationRow key={station.stationuuid} station={station} index={index} />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default StationsTable;
```

- **`.map()`** transforma cada estação em uma `<StationRow>`.
- **`key={station.stationuuid}`**: cada item de uma lista precisa de uma chave **única e estável**, para o React saber quem é quem ao redesenhar. O `stationuuid` é perfeito.

> ⚠️ **Erro comum:** usar o `index` como `key` aqui. Quando as favoritas subirem para o topo (Peça 9), as posições mudam, e o React confundiria as linhas (por exemplo, um player tocando "pularia" para outra rádio).

No `StationsTable.css`: `.table-wrapper`, `table` (com `table-layout: fixed` para respeitar as larguras), `th, td`, `td.break-word` (quebra textos longos), listras em `tbody tr:nth-child(even)`, `td.table-message`, `.favicon`, `.status-dot` (`.online` verde, `.offline` vermelho), `.trend` (`.up`, `.down`, `.flat`), `.no-data`, `.fav-btn` (para a Peça 9) e `.audio-container`. Consulte o arquivo final para os detalhes visuais.

### 5.6 Ligar no `App.jsx`

```jsx
import StationsTable from "./components/StationsTable/StationsTable";
import TunerHeader from "./components/TunerHeader/TunerHeader";
import { useEstacoes } from "./hooks/useRadioBrowser";

function App() {
  const { stations, carregando, erro } = useEstacoes("Brazil", "Minas Gerais");

  return (
    <div className="container">
      <TunerHeader />
      <StationsTable stations={stations} carregando={carregando} erro={erro} />
    </div>
  );
}

export default App;
```

Por enquanto o filtro está fixo. Na próxima peça ele vem da URL.

> ⚠️ Como a linha ainda não tem a coluna da estrela, os títulos estarão deslocados em uma coluna. Normal: isso se resolve na Peça 9.

### ✅ Checkpoint 5

Você deve ver "Sintonizando estações..." por um instante e, depois, a tabela com as rádios de Minas Gerais, ordenadas por votos. Dê play em uma: ela toca! Rádios sem logo mostram a imagem do rádio.

---

## Peça 6 — O formulário de busca e os filtros na URL

### 6.1 Por que guardar os filtros na URL?

Se o filtro estiver só no estado do React, ao recarregar a página ele se perde, e você não consegue mandar o link "das rádios de São Paulo" para um amigo. Com o filtro na URL (`/?country=Brazil&state=S%C3%A3o+Paulo`), dá para **compartilhar** e o botão **Voltar** do navegador funciona.

### 6.2 O hook `useFiltrosDaUrl` (`src/hooks/useFiltrosDaUrl.js`)

Os valores padrão e a leitura da URL:

```js
import { useCallback, useEffect, useState } from "react";

export const COUNTRY_PADRAO = "Brazil";
export const STATE_PADRAO = "Minas Gerais";

/**
 * - parâmetro AUSENTE  → valor padrão (Brazil / Minas Gerais)
 * - state PRESENTE e vazio (?state=) → "Todos os estados"
 */
function lerDaUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    country: params.get("country") || COUNTRY_PADRAO,
    state: params.has("state") ? params.get("state") : STATE_PADRAO,
  };
}
```

- **`URLSearchParams`** lê a *query string* (`?country=...&state=...`) de forma segura.
- Repare na diferença sutil: `params.has("state")` distingue "não veio" (usa Minas Gerais) de "veio vazio" (quer **todos** os estados).

O hook:

```js
export default function useFiltrosDaUrl() {
  const [filtros, setFiltros] = useState(lerDaUrl);

  // botão voltar / avançar do navegador
  useEffect(() => {
    const aoNavegar = () => setFiltros(lerDaUrl());
    window.addEventListener("popstate", aoNavegar);
    return () => window.removeEventListener("popstate", aoNavegar);
  }, []);
```

- **`useState(lerDaUrl)`** (sem os parênteses!) é a **inicialização preguiçosa**: o React chama `lerDaUrl` só na primeira renderização.
- O evento **`popstate`** dispara quando o usuário clica em Voltar/Avançar. Relemos a URL e atualizamos o estado.
- A faxina **remove** o ouvinte. Sem ela, ouvintes se acumulariam.

Aplicar novos filtros: escrevemos na URL **sem recarregar** a página:

```js
  /** Escreve os dois parâmetros na URL, inclusive o state vazio, como um formulário GET. */
  const aplicarFiltros = useCallback(({ country, state }) => {
    const params = new URLSearchParams({ country: country || COUNTRY_PADRAO, state: state ?? "" });
    window.history.pushState(null, "", `?${params}`);
    setFiltros(lerDaUrl());
  }, []);

  return { filtros, aplicarFiltros };
}
```

- **`history.pushState`** muda o endereço e cria uma entrada no histórico, sem recarregar.
- **`useCallback`** mantém a **mesma** função entre os redesenhos (útil para passá-la como prop).

### 6.3 O formulário (`src/components/SearchForm/SearchForm.jsx`)

O formulário guarda a escolha **provisória** do usuário e só aplica ao clicar em **Buscar**:

```jsx
import { useEffect, useState } from "react";
import "./SearchForm.css";

function SearchForm({ countries, states, selectedCountry, selectedState, onBuscar }) {
  const [country, setCountry] = useState(selectedCountry);
  const [state, setState] = useState(selectedState);

  // mantém o filtro marcado na tela (inclusive ao usar o "voltar" do navegador)
  useEffect(() => {
    setCountry(selectedCountry);
    setState(selectedState);
  }, [selectedCountry, selectedState]);

  const enviar = (e) => {
    e.preventDefault();
    onBuscar({ country, state });
  };
```

- `e.preventDefault()` impede o comportamento padrão do `<form>` (recarregar a página).
- `onBuscar` é uma **função recebida por prop**: o formulário não sabe o que acontece depois, só "avisa" o pai. Isso é **comunicação filho → pai**.
- O efeito sincroniza a seleção quando o filtro muda "por fora" (por exemplo, pelo botão Voltar).

Enquanto a lista de países ainda não chegou, mostramos ao menos o país selecionado:

```jsx
  const opcoesPais = countries.length > 0 ? countries : [{ name: selectedCountry }];
```

O JSX. Os `<select>` são **controlados**: o valor vem do estado, e cada mudança passa pelo `onChange`:

```jsx
  return (
    <form method="get" action="/" className="search-form" onSubmit={enviar}>
      <div className="select-wrap">
        <select
          name="country"
          aria-label="País"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          {opcoesPais.map((c) => (
            <option key={c.name} value={c.name}>
              {c.stationcount != null ? `${c.name} (${c.stationcount})` : c.name}
            </option>
          ))}
        </select>
      </div>
```

O select de estado tem a opção "Todos os estados" (valor vazio) e uma `key` composta, porque a API repete nomes de estado em países diferentes:

```jsx
      <div className="select-wrap">
        <select
          name="state"
          aria-label="Estado"
          value={state}
          onChange={(e) => setState(e.target.value)}
        >
          <option value="">Todos os estados</option>
          {/* Enquanto a lista de estados não chega, mostra só o selecionado */}
          {states.length === 0 && selectedState && <option value={selectedState}>{selectedState}</option>}
          {states.map((s, i) => (
            <option key={`${s.name}-${s.country}-${i}`} value={s.name}>
              {`${s.name} (${s.stationcount})`}
            </option>
          ))}
        </select>
      </div>

      <button type="submit">Buscar</button>
    </form>
  );
}

export default SearchForm;
```

No `SearchForm.css`: `.search-form` (painel escuro em linha), `.select-wrap` com uma setinha em `::after`, os estilos de `select` e `button` (âmbar) com `:hover` e `:focus-visible`, e uma media query para empilhar no celular.

### 6.4 Ligar tudo no `App.jsx`

```jsx
import SearchForm from "./components/SearchForm/SearchForm";
import StationsTable from "./components/StationsTable/StationsTable";
import TunerHeader from "./components/TunerHeader/TunerHeader";
import useFiltrosDaUrl from "./hooks/useFiltrosDaUrl";
import { useEstacoes, usePaisesEEstados } from "./hooks/useRadioBrowser";

function App() {
  const { filtros, aplicarFiltros } = useFiltrosDaUrl();
  const { countries, states } = usePaisesEEstados();
  const { stations, carregando, erro } = useEstacoes(filtros.country, filtros.state);

  return (
    <div className="container">
      <TunerHeader />

      <SearchForm
        countries={countries}
        states={states}
        selectedCountry={filtros.country}
        selectedState={filtros.state}
        onBuscar={aplicarFiltros}
      />

      <StationsTable stations={stations} carregando={carregando} erro={erro} />
    </div>
  );
}
```

Repare como as peças se encaixam: `useFiltrosDaUrl` dá os filtros → `useEstacoes` busca de acordo com eles → o `SearchForm` chama `aplicarFiltros` → a URL muda → `filtros` muda → `useEstacoes` busca de novo.

### ✅ Checkpoint 6

- Os dropdowns mostram países e estados com a contagem de rádios, em ordem alfabética brasileira.
- Escolha **São Paulo** e clique em **Buscar**: a URL vira `?country=Brazil&state=S%C3%A3o+Paulo` e a tabela muda.
- Escolha **Todos os estados**: a URL fica com `state=` vazio.
- Clique em **Voltar** no navegador: o filtro e a tabela voltam para Minas Gerais.
- Recarregue a página (F5): o filtro continua o mesmo.

---

## Peça 7 — O banco no Supabase

Agora os **favoritos**. Eles precisam ficar guardados num **banco de dados**, para sobreviverem a recarregar a página e aparecerem em qualquer computador.

### 7.1 O que é o Supabase?

O **Supabase** é um serviço que oferece um banco **PostgreSQL** pronto na nuvem, com uma **Data API**: um endereço HTTPS que permite ler e gravar nas tabelas direto do navegador, usando o SDK `supabase-js`.

> 🤔 **Por que não conectar direto no Postgres, como um back-end faria?** O navegador não consegue abrir uma conexão de banco (TCP) com o Postgres, e colocar a senha do banco no navegador seria um desastre. A Data API resolve as duas coisas: fala HTTPS e usa uma chave **pública**, enquanto quem protege os dados são as regras de **RLS** no banco.

### 7.2 Criar a conta e o projeto

1. Acesse [supabase.com](https://supabase.com/) e crie uma conta (dá para entrar com o GitHub).
2. No dashboard, clique em **New project**.
3. Preencha **Name** (ex.: `radio-browser`), uma **Database Password** (guarde-a; ela **não** vai para o projeto React) e a **Region** mais próxima (no Brasil, **South America (São Paulo)**; ela não pode ser trocada depois).
4. Clique em **Create new project** e aguarde.

> 💡 Se você já fez o projeto Spring Boot, pode usar o **mesmo** projeto Supabase: a tabela `favorites` é a mesma. Só rode o script abaixo para criar as policies.

### 7.3 Criar a tabela (`supabase_favorites.sql`)

Crie na raiz do projeto o arquivo `supabase_favorites.sql` (para documentar) e rode o conteúdo dele no **SQL Editor** do Supabase. Primeiro, a tabela:

```sql
create table if not exists public.favorites (
    station_uuid varchar(64) primary key,
    created_at   timestamptz not null default now()
);
```

- Guardamos só o **UUID** da estação: os outros dados vêm da Radio Browser API.
- `primary key` impede o mesmo favorito duas vezes.
- `default now()` faz o **banco** preencher a data de criação.

### 7.4 Proteger com RLS (Row Level Security)

A chave que o navegador vai usar é **pública**: qualquer pessoa pode copiá-la do F12. Então quem decide o que pode ser feito é o **banco**, com **RLS** (segurança por linha) e **policies** (regras):

```sql
alter table public.favorites enable row level security;

grant select, insert, delete on public.favorites to anon, authenticated;
```

- `enable row level security`: a partir daqui, **nada** passa, a menos que uma policy permita.
- `grant`: dá aos papéis da Data API (`anon` = visitante sem login) permissão de usar a tabela.

Agora as três policies, uma por operação:

```sql
-- Ler os favoritos
drop policy if exists "favorites_select" on public.favorites;
create policy "favorites_select" on public.favorites
    for select to anon, authenticated
    using (true);

-- Favoritar
drop policy if exists "favorites_insert" on public.favorites;
create policy "favorites_insert" on public.favorites
    for insert to anon, authenticated
    with check (true);

-- Desfavoritar
drop policy if exists "favorites_delete" on public.favorites;
create policy "favorites_delete" on public.favorites
    for delete to anon, authenticated
    using (true);

-- Sem policy de UPDATE: ninguém consegue alterar uma linha, só inserir ou apagar.
```

- `using (true)` / `with check (true)` = "qualquer linha". Ou seja: qualquer visitante pode ler, inserir e apagar favoritos. Os favoritos são **uma lista única e compartilhada**, o esperado para um projeto didático.
- `drop policy if exists` antes de cada `create` permite rodar o script mais de uma vez sem erro.
- **Não** há policy de `update`: ninguém altera uma linha existente.

> ⚠️ **Erro comum (e silencioso!):** esquecer a policy de `select`. A estrela marca, mas some ao recarregar. Para o Postgres, uma linha que você não pode ver é igual a uma linha que não existe: o `select` devolve `[]` **sem erro**. O mesmo vale para o `delete` sem policy (apaga 0 linhas, sem erro). Na dúvida, rode o script inteiro de novo.

### 7.5 Pegar a URL e a chave publicável

1. **Project Settings → Data API**: copie a **Project URL** (`https://<project-ref>.supabase.co`).
2. **Project Settings → API Keys**: copie a **Publishable key** (`sb_publishable_...`). A chave **`anon`** (legacy) também funciona.

> ⛔ **Nunca use a `secret key` (`sb_secret_...`) nem a `service_role`** no React. Elas **ignoram o RLS** e dão acesso total ao banco, e tudo que começa com `VITE_` vai para o navegador.

### 7.6 O `.env.example` e o `.env.local`

Acrescente ao topo do `.env.example` (com valores de exemplo, nunca os reais):

```properties
# ---------- Supabase ----------
# Project Settings > Data API > Project URL
VITE_SUPABASE_URL=https://<project-ref>.supabase.co

# Project Settings > API Keys > Publishable key (sb_publishable_...)
# A chave "anon" (legacy) também funciona.
# NUNCA coloque aqui a secret key / service_role: tudo que começa com VITE_ vai para o navegador.
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxxxxxx
```

Depois crie a sua cópia local e preencha com os **seus** valores:

```bash
cp .env.example .env.local
```

```properties
VITE_SUPABASE_URL=https://SEU_PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL_AQUI
VITE_RADIO_API_BASE_URL=https://de1.api.radio-browser.info/json
```

> ⚠️ Confira se o `.gitignore` tem `*.local` (o template do Vite já traz). O `.env.local` fica **só na sua máquina**.

> ⚠️ **Erro comum:** esquecer de **reiniciar** o `npm run dev`. O Vite só lê o `.env.local` quando inicia.

> 🤔 **Mas a chave não deveria ser secreta?** A **publishable key** foi feita para ser pública: ela só **identifica** o projeto. Quem decide o que cada visitante pode fazer são as **policies** que você criou. Compare com o projeto de legendas da disciplina, cuja chave do Gemini é secreta e por isso fica num servidor.

### ✅ Checkpoint 7

No Supabase, abra o **Table Editor**: a tabela `favorites` existe, vazia, com o selo de RLS ativado. Em **Authentication → Policies** (ou na aba da tabela), aparecem as três policies.

---

## Peça 8 — Cliente, repositório e serviço dos favoritos

### 8.1 O cliente do Supabase (`src/config/supabaseClient.js`)

Criado **uma vez só** e compartilhado pelo projeto:

```js
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

/** false quando o .env.local não foi preenchido: a lista funciona, os favoritos não. */
export const supabaseConfigurado = Boolean(url && key);

export const supabase = supabaseConfigurado
  ? createClient(url, key, {
      // Não há login neste projeto: nada de sessão no localStorage.
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;
```

- Aceitamos a chave nova (`PUBLISHABLE_KEY`) ou a antiga (`ANON_KEY`).
- **`supabaseConfigurado`** permite que o projeto **funcione sem o Supabase**: a lista e o player continuam, só as estrelas ficam desativadas. Degradar com elegância é melhor que quebrar.
- `auth: { persistSession: false, ... }`: como não há login, não guardamos sessão.

### 8.2 O repositório (`src/repository/favoriteRepository.js`)

O **repositório** é a única camada que conhece a tabela. Cada função corresponde a um comando SQL. Primeiro, ajudantes:

```js
import { supabase } from "../config/supabaseClient";

const TABELA = "favorites";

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

O `supabase-js` **não lança** erros: ele devolve `{ data, error }`. A função `verificar` transforma o `error` numa exceção, para tratarmos com `try/catch` lá na frente.

As quatro operações:

```js
/** select station_uuid from favorites */
export async function findAllStationUuids() {
  const { data, error } = await cliente().from(TABELA).select("station_uuid");
  verificar(error);
  return data.map((linha) => linha.station_uuid);
}

/** select station_uuid from favorites where station_uuid = ? (existe ou não) */
export async function existsById(stationUuid) {
  const { data, error } = await cliente()
    .from(TABELA)
    .select("station_uuid")
    .eq("station_uuid", stationUuid)
    .maybeSingle();
  verificar(error);
  return data !== null;
}
```

- `.from(TABELA).select("coluna")` é o `select coluna from tabela`.
- `.eq("coluna", valor)` é o `where coluna = valor`.
- `.maybeSingle()` devolve **um** objeto ou `null` (em vez de um array).

```js
/** delete from favorites where station_uuid = ? */
export async function deleteById(stationUuid) {
  const { error } = await cliente().from(TABELA).delete().eq("station_uuid", stationUuid);
  verificar(error);
}

/** insert into favorites (station_uuid) values (?) */
export async function save(stationUuid) {
  const { error } = await cliente().from(TABELA).insert({ station_uuid: stationUuid });
  verificar(error);
}
```

O `created_at` não é enviado: o banco preenche com o `default now()`.

### 8.3 O serviço (`src/services/favoriteService.js`)

O **serviço** contém a **regra**: "se já é favorita, remove; senão, insere".

```js
import * as favoriteRepository from "../repository/favoriteRepository";

/** Verifica uma estação específica (faz uma consulta por chamada). */
export async function isFavorite(stationUuid) {
  return stationUuid != null && favoriteRepository.existsById(stationUuid);
}

/** Busca todos os favoritos numa única consulta. */
export async function getFavoriteUuids() {
  return new Set(await favoriteRepository.findAllStationUuids());
}
```

- `import * as favoriteRepository` importa todas as funções do arquivo como um objeto.
- **`Set`** é uma coleção **sem repetições** com busca instantânea: `set.has(uuid)` é muito mais rápido que procurar num array. Perfeito para perguntar "esta rádio é favorita?" centenas de vezes.

> 🤔 **Por que `getFavoriteUuids` e não chamar `isFavorite` para cada rádio?** Com 300 rádios na tela, seriam **300 requisições** ao banco! Buscando todos de uma vez, é **uma** só.

```js
/**
 * Se a estação já é favorita, remove; senão, insere.
 * Devolve o novo estado (true = agora é favorita).
 */
export async function toggle(stationUuid) {
  if (stationUuid == null) return false;

  if (await favoriteRepository.existsById(stationUuid)) {
    await favoriteRepository.deleteById(stationUuid);
    return false;
  }
  await favoriteRepository.save(stationUuid);
  return true;
}
```

### ✅ Checkpoint 8

Teste no console do navegador... ou melhor, temporariamente no `App.jsx`:

```js
import { toggle, getFavoriteUuids } from "./services/favoriteService";
toggle("teste-123").then(console.log).then(() => getFavoriteUuids()).then(console.log);
```

Deve aparecer `true` e um `Set` com `"teste-123"`. Confira no **Table Editor** do Supabase: a linha está lá! Rode de novo: `false`, e a linha some. **Apague** o teste.

> ⚠️ Se aparecer `permission denied` ou `violates row-level security policy`, reveja a Peça 7.4. Se aparecer "Supabase não configurado", reveja o `.env.local` e reinicie o servidor.

---

## Peça 9 — O hook dos favoritos e a estrela na tela

### 9.1 O hook `useFavoritos` (`src/hooks/useFavoritos.js`)

O estado dos favoritos, a lista de estrelas "aguardando o banco" e a mensagem de erro:

```js
import { useCallback, useEffect, useState } from "react";
import { supabaseConfigurado } from "../config/supabaseClient";
import { getFavoriteUuids, toggle } from "../services/favoriteService";

export default function useFavoritos() {
  const [favoriteUuids, setFavoriteUuids] = useState(() => new Set());
  const [salvando, setSalvando] = useState(() => new Set()); // estrelas aguardando o banco
  const [erro, setErro] = useState(
    supabaseConfigurado
      ? null
      : "Favoritos desativados: preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no .env.local."
  );
```

Carregar todos os favoritos **uma vez**, ao abrir a página:

```js
  useEffect(() => {
    if (!supabaseConfigurado) return;
    let ativo = true;

    getFavoriteUuids()
      .then((uuids) => ativo && setFavoriteUuids(uuids))
      .catch((e) => ativo && setErro(`Não foi possível carregar os favoritos. ${e.message}`));

    return () => {
      ativo = false;
    };
  }, []);
```

### 9.2 Alternar um favorito sem alterar o `Set` diretamente

```js
  const alternarFavorito = useCallback(async (stationUuid) => {
    setSalvando((atual) => new Set(atual).add(stationUuid));
    try {
      const agoraEFavorita = await toggle(stationUuid);
      setFavoriteUuids((atual) => {
        const novo = new Set(atual);
        if (agoraEFavorita) novo.add(stationUuid);
        else novo.delete(stationUuid);
        return novo;
      });
      setErro(null);
    } catch (e) {
      setErro(`Não foi possível salvar o favorito. ${e.message}`);
    } finally {
      setSalvando((atual) => {
        const novo = new Set(atual);
        novo.delete(stationUuid);
        return novo;
      });
    }
  }, []);

  return {
    favoriteUuids,
    salvando,
    erro,
    habilitado: supabaseConfigurado,
    alternarFavorito,
  };
}
```

- **`setX((atual) => ...)`** é a **forma funcional** do `set`: recebe o valor mais recente. Importante aqui, porque o usuário pode clicar em várias estrelas antes de o banco responder.
- **`new Set(atual)`** cria uma **cópia**. Nunca faça `atual.add(...)` direto no estado: o React compara **por referência** e, se for o mesmo `Set`, ele acha que nada mudou e **não redesenha**.
- O `finally` roda dando certo ou errado: a estrela sempre sai do estado "salvando".

> ⚠️ **Erro comum:** `favoriteUuids.add(uuid); setFavoriteUuids(favoriteUuids);`. A tela não atualiza! É o mesmo objeto. Sempre crie um novo `Set`.

### 9.3 A estrela no `StationRow`

Acrescente as novas props e o título do botão:

```jsx
function StationRow({ station, index, favorite, favoritosHabilitados, salvando, onToggleFavorite }) {
  const online = station.lastcheckok === 1;
  const temLocal = station.geoLat != null && station.geoLat !== 0;

  let tituloFavorito = favorite ? "Remover dos favoritos" : "Adicionar aos favoritos";
  if (!favoritosHabilitados) tituloFavorito = "Configure o Supabase para usar os favoritos";
```

E a primeira coluna, **antes** do `<td>{index + 1}</td>`:

```jsx
      <td>
        <button
          type="button"
          className={`fav-btn${favorite ? " active" : ""}`}
          onClick={() => onToggleFavorite(station.stationuuid)}
          disabled={!favoritosHabilitados || salvando}
          aria-pressed={favorite}
          aria-label={tituloFavorito}
          title={tituloFavorito}
        >
          {favorite ? "★" : "☆"}
        </button>
      </td>
```

- `onClick={() => onToggleFavorite(...)}`: passamos uma **função** (a seta). Escrever `onClick={onToggleFavorite(...)}` executaria na hora de desenhar!
- `disabled` enquanto salva: evita clique duplo.
- `aria-pressed` diz ao leitor de tela se o botão está "ligado".

### 9.4 Passar as props pela `StationsTable`

Atualize a assinatura e o `.map()`:

```jsx
function StationsTable({
  stations,
  carregando,
  erro,
  favoriteUuids,
  favoritosHabilitados,
  salvando,
  onToggleFavorite,
}) {
```

```jsx
            stations.map((station, index) => (
              <StationRow
                key={station.stationuuid}
                station={station}
                index={index}
                favorite={favoriteUuids.has(station.stationuuid)}
                favoritosHabilitados={favoritosHabilitados}
                salvando={salvando.has(station.stationuuid)}
                onToggleFavorite={onToggleFavorite}
              />
            ))
```

Cada linha recebe só um **booleano** (`favorite`, `salvando`), e não o `Set` inteiro. Isso será importante na Peça 10.

### 9.5 Favoritas no topo (`App.jsx` final)

```jsx
import { useMemo } from "react";
import SearchForm from "./components/SearchForm/SearchForm";
import StationsTable from "./components/StationsTable/StationsTable";
import TunerHeader from "./components/TunerHeader/TunerHeader";
import useFavoritos from "./hooks/useFavoritos";
import useFiltrosDaUrl from "./hooks/useFiltrosDaUrl";
import { useEstacoes, usePaisesEEstados } from "./hooks/useRadioBrowser";

function App() {
  const { filtros, aplicarFiltros } = useFiltrosDaUrl();
  const { countries, states } = usePaisesEEstados();
  const { stations, carregando, erro } = useEstacoes(filtros.country, filtros.state);
  const favoritos = useFavoritos();

  // Favoritas no topo, mantendo a ordem por votos dentro de cada grupo
  const { favoriteUuids } = favoritos;
  const estacoesOrdenadas = useMemo(() => {
    const favorita = (station) => (favoriteUuids.has(station.stationuuid) ? 1 : 0);
    return [...stations].sort((a, b) => favorita(b) - favorita(a));
  }, [stations, favoriteUuids]);
```

- **`[...stations]`** copia o array antes de ordenar: `sort` altera o array original, e `stations` é estado (não se mexe!).
- O `sort` do JavaScript é **estável**: itens "empatados" mantêm a ordem anterior. Então, dentro das favoritas e dentro das demais, a ordem por votos continua.
- **`useMemo`** guarda o resultado e só reordena quando `stations` ou `favoriteUuids` mudam (e não a cada redesenho qualquer).

O JSX final, com o aviso de erro dos favoritos:

```jsx
  return (
    <div className="container">
      <TunerHeader />

      <SearchForm
        countries={countries}
        states={states}
        selectedCountry={filtros.country}
        selectedState={filtros.state}
        onBuscar={aplicarFiltros}
      />

      {favoritos.erro && (
        <p className="aviso" role="status">
          {favoritos.erro}
        </p>
      )}

      <StationsTable
        stations={estacoesOrdenadas}
        carregando={carregando}
        erro={erro}
        favoriteUuids={favoriteUuids}
        favoritosHabilitados={favoritos.habilitado}
        salvando={favoritos.salvando}
        onToggleFavorite={favoritos.alternarFavorito}
      />
    </div>
  );
}

export default App;
```

`{condição && <elemento>}` mostra o aviso **só se** houver erro.

### ✅ Checkpoint 9

- Clique na estrela ☆ de uma rádio: ela vira ★ e a rádio **sobe para o topo**.
- No **Table Editor** do Supabase, o `station_uuid` aparece.
- Recarregue a página: a rádio continua ★ e no topo.
- Clique de novo: ela volta a ☆ e desce para o lugar dela.
- Teste sem Supabase: renomeie o `.env.local`, reinicie o servidor. A lista e o player funcionam, as estrelas ficam desativadas e aparece o aviso "Favoritos desativados...". (Depois desfaça.)

---

## Peça 10 — Desempenho

A tabela pode ter **centenas** de linhas, cada uma com um `<audio>`. Três cuidados já estão no código e um falta:

| Técnica | Onde | O que evita |
| --- | --- | --- |
| `preload="none"` | `<audio>` | Abrir centenas de streams de uma vez |
| `loading="lazy"` | `<img className="favicon">` | Baixar logos que ainda não apareceram na tela |
| Uma consulta só | `getFavoriteUuids()` | Centenas de requisições ao banco |
| **`memo`** | `StationRow` | Redesenhar todas as linhas ao clicar numa estrela |

### 10.1 O que é `memo`?

Quando o estado do `App` muda (por exemplo, ao favoritar uma rádio), o React redesenha o `App` e, por padrão, **todos** os filhos, inclusive as centenas de linhas. O **`memo`** "embrulha" um componente e diz: "só me redesenhe se as **minhas props** mudarem".

No `StationRow.jsx`, importe e embrulhe:

```jsx
import { memo } from "react";
```

```jsx
/** Uma linha da tabela. memo: só redesenha quando as props dela mudam (ex.: a estrela). */
export default memo(StationRow);
```

> 🤔 **Agora você entende os detalhes anteriores:**
> - A linha recebe `favorite` (booleano), e não o `Set` inteiro. Se recebesse o `Set`, que muda a cada clique, **todas** as linhas teriam props novas.
> - `alternarFavorito` usa `useCallback`: é sempre a **mesma** função, então `onToggleFavorite` não "muda" a cada redesenho.
>
> Resultado: ao clicar numa estrela, só redesenham a linha clicada e as que mudaram de posição.

### ✅ Checkpoint 10

Funcionalmente nada muda (é otimização). Se quiser ver a diferença, instale a extensão **React Developer Tools**, ative "Highlight updates when components render" e clique numa estrela: só algumas linhas piscam.

---

## Peça 11 — Deploy na Vercel

Este projeto não tem servidor próprio: o build gera só arquivos estáticos (HTML, CSS, JS) em `dist/`.

1. Confira que o `.env.local` **não** será enviado (`git status` não deve listá-lo).
2. Suba o projeto para um repositório no GitHub.
3. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório (o preset **Vite** é detectado sozinho).
4. Em **Environment Variables**, cadastre:

   | Key | Value |
   | --- | --- |
   | `VITE_SUPABASE_URL` | a URL do seu projeto Supabase |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | a sua chave publicável (`sb_publishable_...`) |

5. Clique em **Deploy**.

> ⚠️ As variáveis `VITE_*` entram no JavaScript **na hora do build**. Se trocar alguma na Vercel, faça um **Redeploy** (**Deployments** → três pontinhos → **Redeploy**).

> 🔊 **Rádio que tocava no localhost não toca na Vercel?** O site publicado é `https://`, e muitas rádios antigas transmitem em `http://`. O navegador bloqueia (*mixed content*) por segurança. Não é erro do seu código.

> 💤 No plano gratuito do Supabase, projetos sem uso por cerca de uma semana são **pausados**. Se os favoritos pararem de carregar, entre no dashboard e clique em **Restore project**.

### ✅ Checkpoint 11

Abra a URL da Vercel: a lista carrega, os filtros funcionam pela URL e as estrelas gravam no Supabase.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sobe sem erros; `npm run build` gera a pasta `dist/`.
- [ ] O cabeçalho mostra o AraDio com o "Ao vivo" piscando e o trilho do dial.
- [ ] Ao abrir, a busca padrão é **Brazil / Minas Gerais**, ordenada por votos.
- [ ] "Sintonizando estações..." aparece durante o carregamento; "Nenhuma rádio encontrada..." quando a lista vem vazia.
- [ ] Os dropdowns estão em ordem alfabética brasileira, com a contagem de rádios.
- [ ] **Buscar** atualiza a URL; **Voltar** do navegador restaura o filtro anterior; F5 mantém o filtro.
- [ ] `?state=` (vazio) mostra todos os estados.
- [ ] Rádios sem logo (ou com logo quebrado) mostram a imagem padrão.
- [ ] Status online/offline, tendência ▲/▼, link 📍 do mapa (quando há coordenadas).
- [ ] O player toca a rádio e só baixa o stream ao dar play.
- [ ] A estrela grava/apaga no Supabase, a rádio sobe/desce e o estado sobrevive ao F5.
- [ ] Sem `.env.local`, a página funciona com as estrelas desativadas e o aviso no topo.
- [ ] Nenhuma chave **secreta** foi usada; o `.env.local` não está no GitHub.
- [ ] O site publicado na Vercel funciona.

---

## 🚀 Desafios para ir além

1. **Busca por nome**: um campo de texto que filtra as estações já carregadas pelo nome (dica: um estado para o texto e um `filter` dentro do `useMemo`).
2. **Botão "Só favoritas"**: um checkbox que mostra apenas as estações cujo UUID está no `favoriteUuids`.
3. **Atualização otimista**: hoje a estrela espera o banco responder. Faça ela mudar **na hora** e, se o Supabase der erro, desfaça a mudança.
4. **Paginação**: mostre 50 rádios por vez com botões "Anterior" e "Próxima" (ou "Carregar mais").
5. **Favoritos por usuário**: com o **Supabase Auth**, acrescente uma coluna `user_id uuid default auth.uid()`, troque a chave primária para `(user_id, station_uuid)` e mude as policies para `using (user_id = auth.uid())`. Cada pessoa passa a ter as próprias estrelas.
6. **Trocar de espelho automaticamente**: se o `de1` falhar, tente o `de2` e depois o `fi1` (a API tem um endpoint `/servers` que lista os espelhos).

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de interface (JSX); a "peça de LEGO" do React. |
| **JSX** | HTML dentro do JavaScript; use `className` e `{ }` para JavaScript. |
| **Props** | Dados (e funções) que o pai passa para o filho. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **Efeito (`useEffect`)** | Código que roda depois de desenhar, para falar com o mundo de fora; pode ter "faxina". |
| **Hook personalizado** | Função `useAlgo` que agrupa estado e lógica reutilizáveis. |
| **`useMemo` / `useCallback`** | Guardam um valor / uma função entre redesenhos. |
| **`memo`** | Embrulha um componente para ele só redesenhar quando as props mudarem. |
| **Componente controlado** | Campo cujo valor vem do estado e cada mudança passa pelo `onChange`. |
| **Condição de corrida** | Quando uma resposta antiga chega depois de uma nova e a sobrescreve. |
| **`fetch` / `async`-`await`** | Fazer requisições HTTP e esperar a resposta sem travar a página. |
| **API REST** | Serviço acessado por URLs que devolvem dados (geralmente JSON). |
| **CORS** | Regra do navegador que restringe chamadas a outros domínios sem autorização. |
| **Variável de ambiente** | Configuração fora do código; no Vite, só as `VITE_*` chegam ao navegador (e ficam visíveis). |
| **`URLSearchParams`** | Lê e monta a *query string* (`?a=1&b=2`) com segurança. |
| **`history.pushState` / `popstate`** | Mudar a URL sem recarregar / saber quando o usuário clicou em Voltar. |
| **`Set`** | Coleção sem repetições e com busca rápida (`has`). |
| **Supabase** | Postgres na nuvem com uma Data API acessível pelo navegador. |
| **RLS / policy** | Segurança por linha no Postgres: regras que dizem quem pode ler, inserir, alterar ou apagar. |
| **Chave publicável** | Chave feita para ser pública; só identifica o projeto. A proteção vem das policies. |

**Documentação oficial**

- React: [react.dev/learn](https://react.dev/learn) · [Sincronizando com efeitos](https://pt-br.react.dev/learn/synchronizing-with-effects) · [Hooks personalizados](https://pt-br.react.dev/learn/reusing-logic-with-custom-hooks) · [memo](https://pt-br.react.dev/reference/react/memo)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · [Variáveis de ambiente](https://vite.dev/guide/env-and-mode)
- Radio Browser API: [api.radio-browser.info](https://api.radio-browser.info/)
- Supabase: [Docs](https://supabase.com/docs) · [supabase-js](https://supabase.com/docs/reference/javascript/introduction) · [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Chaves de API](https://supabase.com/docs/guides/api/api-keys)
- MDN: [Fetch API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API) · [URLSearchParams](https://developer.mozilla.org/pt-BR/docs/Web/API/URLSearchParams) · [History API](https://developer.mozilla.org/pt-BR/docs/Web/API/History_API) · [Set](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Set) · [Intl.Collator](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator) · [`<audio>`](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/audio) · [CORS](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/CORS)
- Vercel: [Deploy de projetos Vite](https://vercel.com/docs/frameworks/vite)

Parabéns! 📻 Você encaixou todas as peças: uma API pública, filtros na URL, um banco na nuvem protegido por RLS e uma tabela otimizada. Agora escolha um desafio e continue sintonizando.
