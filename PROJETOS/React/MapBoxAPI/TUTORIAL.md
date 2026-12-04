# 🧱 Tutorial: construindo o MapBoxAPI passo a passo

> Você vai construir, do zero, um **mapa interativo** com **React + Vite** e o **Mapbox GL JS**: as unidades da PUC Minas aparecem com marcadores numerados e popups, uma lista lateral faz o mapa "voar" até cada lugar, há **busca de endereços** enquanto você digita e botões para trocar o **estilo do mapa** (ruas, relevo, claro, escuro e satélite).

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a mesa vazia e encaixa **uma peça de cada vez**. Ao final de cada peça há um **✅ Checkpoint** para conferir se ela encaixou antes de seguir. No fim, o seu projeto vai ser igual ao que está no repositório.

> 💡 **Digite** o código em vez de copiar e colar, e leia a explicação de cada trecho. É assim que você aprende de verdade.

---

## 🎯 O que você vai aprender

- Criar um projeto **React** com **Vite** e organizar as pastas (`components`, `config`, `data`, `services`).
- **Componentes**, **props**, `children` e como passar um **componente como prop**.
- **Estado** com `useState` e **efeitos** com `useEffect` (incluindo a função de limpeza).
- Usar `useRef` para integrar uma **biblioteca que não é React** (o Mapbox GL JS) dentro de um componente React.
- O que é um **token público** e por que, neste projeto, a variável de ambiente **leva** o prefixo `VITE_`.
- Coordenadas **[longitude, latitude]** e os métodos do mapa: `flyTo`, `fitBounds`, `setStyle`, marcadores e popups.
- Consumir uma API REST (**Mapbox Geocoding API v6**) com `fetch`, `async/await` e `URLSearchParams`.
- Fazer **busca enquanto digita** com **debounce** e cancelar buscas antigas com **`AbortController`**.
- Carregar uma biblioteca pesada **sob demanda** com `React.lazy` e `Suspense`.
- Publicar na **Vercel** com variáveis de ambiente.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20+** (de preferência o LTS mais recente) | Rodar o Vite e o `npm` | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Conta no Mapbox** com o e-mail **@pucminas.edu.br** | Obter o token do mapa | Veja abaixo |
| **Conta no GitHub e na Vercel** (só na última peça) | Publicar o site | [github.com](https://github.com) e [vercel.com](https://vercel.com) |

### 🔑 Como obter o seu token do Mapbox

> **Importante:** crie a conta com o seu e-mail institucional **@pucminas.edu.br**. É com ele que você tem o **acesso de estudante** ao Mapbox.

1. Acesse [account.mapbox.com/auth/signup](https://account.mapbox.com/auth/signup/) e crie a conta.
2. Confirme o e-mail (o Mapbox manda um link) e entre na conta.
3. Abra a página de tokens: [account.mapbox.com/access-tokens](https://account.mapbox.com/access-tokens/).
4. Copie o **Default public token** (começa com `pk.`). Você vai usá-lo na **Peça 4**.
5. **Recomendado:** crie um token só para este projeto, com **restrição de URL**:
   1. Clique em **Create a token** e dê um nome (ex.: `portfolio`).
   2. Mantenha os **Public scopes** que já vêm marcados.
   3. Em **URL restrictions**, adicione `http://localhost:5173` (e, depois do deploy, o endereço do seu site na Vercel).
   4. Clique em **Create token** e copie o token `pk.`.

O plano gratuito tem uma cota mensal de carregamentos de mapa e de buscas ([veja os valores](https://www.mapbox.com/pricing)). Para um projeto de estudos, sobra.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Projeto Vite do zero + mapbox-gl + react-icons
Peça 2  → index.html (fonte Montserrat) e index.css (cores e reset)
Peça 3  → PageLayout: o "cartão" da página com a faixa azul
Peça 4  → Token no .env.local + mapboxConfig.js
Peça 5  → data/places.js: os lugares do mapa
Peça 6  → MapboxMap: o mapa aparecendo na tela (useRef + useEffect)
Peça 7  → Controles: zoom, tela cheia, localização e escala
Peça 8  → Marcadores numerados e popups
Peça 9  → MapExplorer: a lista lateral e o "voar até o lugar"
Peça 10 → TokenMissing: o passo a passo quando falta o token
Peça 11 → Trocando o estilo do mapa
Peça 12 → "Ver todas": enquadrando todos os lugares
Peça 13 → geocodingService.js: a busca de endereços na API
Peça 14 → Busca enquanto digita (debounce) + marcador vermelho
Peça 15 → React.lazy + Suspense: carregando o mapa sob demanda
Peça 16 → Deploy na Vercel
```

Árvore de pastas final:

```text
MapBoxAPI/
├── public/
│   └── pucminas-logo.png          ← favicon
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/
│   │   │   ├── PageLayout.jsx
│   │   │   └── PageLayout.css
│   │   ├── MapboxMap/
│   │   │   ├── MapboxMap.jsx      ← mapa, controles, marcadores, popups
│   │   │   └── MapboxMap.css
│   │   └── MapExplorer/
│   │       ├── MapExplorer.jsx    ← lista + busca + estilos + mapa
│   │       ├── TokenMissing.jsx   ← aviso quando falta o token
│   │       └── MapExplorer.css
│   ├── config/mapboxConfig.js     ← token, centro, zoom, idioma, estilos
│   ├── data/places.js             ← SEUS lugares
│   ├── services/geocodingService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local                     ← criado por você, NUNCA vai para o GitHub
├── index.html
├── package.json
└── vite.config.js
```

Como as peças conversam:

```text
App (lazy) ─▶ MapExplorer ──props──▶ MapboxMap ──métodos──▶ mapbox-gl (desenha no <div>)
                 │                                              ▲
                 └─▶ geocodingService ──fetch──▶ Geocoding API  │ blocos do mapa
                                                                └── api.mapbox.com (com o token pk.)
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto com o Vite

O **Vite** cria e roda projetos front-end muito rápido. No terminal:

```bash
npm create vite@latest MapBoxAPI -- --template react
cd MapBoxAPI
npm install
```

- `--template react` escolhe React com JavaScript.
- `npm install` baixa as dependências para a pasta `node_modules`.

> Se o assistente fizer perguntas, escolha **React** e **JavaScript**.

### 1.2 Instalando as bibliotecas do projeto

```bash
npm install mapbox-gl react-icons
```

- [`mapbox-gl`](https://docs.mapbox.com/mapbox-gl-js/guides/) é o SDK oficial do Mapbox para mapas na web. Ele desenha o mapa com **WebGL** (a placa de vídeo), por isso é tão fluido.
- [`react-icons`](https://react-icons.github.io/react-icons/) traz ícones prontos como componentes: o logo do Mapbox (`SiMapbox`) e ícones de busca, pino, alerta etc. (coleção Feather, `Fi...`).

Confira o `package.json` (as versões podem ser um pouco mais novas):

```json
{
  "name": "mapbox-api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "mapbox-gl": "^3.32.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-icons": "^5.7.0"
  },
  "devDependencies": {
    "@types/react": "^19.2.18",
    "@types/react-dom": "^19.2.7",
    "@vitejs/plugin-react": "^6.1.1",
    "oxlint": "^1.81.0",
    "vite": "^8.3.0"
  }
}
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | Criar a interface com componentes e desenhá-la no navegador |
| `mapbox-gl` | O mapa em si (WebGL, marcadores, popups, controles) |
| `react-icons` | Ícones prontos |
| `vite` + `@vitejs/plugin-react` | Servidor de desenvolvimento, JSX e build |
| `oxlint` | Procura erros comuns no código (`npm run lint`) |

### 1.3 Limpando o template

1. Apague `src/App.css`, `src/assets/react.svg` e `public/vite.svg`.
2. Crie as pastas:

```bash
mkdir -p src/components/PageLayout src/components/MapboxMap src/components/MapExplorer src/config src/data src/services src/assets/images
```

3. Coloque `pucminas-logo.png` em `public/` (favicon) e em `src/assets/images/` (usada no layout). Pegue a imagem no repositório da disciplina.

Deixe o `src/main.jsx` assim:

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

- `createRoot` pega a `<div id="root">` do `index.html` e entrega o controle dela ao React.
- `<StrictMode>` ajuda a achar problemas no desenvolvimento. Atenção: ele **monta, desmonta e monta de novo** os componentes uma vez, de propósito. Isso vai ser importante na Peça 6.

E um `src/App.jsx` provisório:

```jsx
function App() {
  return <h1>Olá, Mapbox!</h1>;
}

export default App;
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece só **"Olá, Mapbox!"**.

---

## Peça 2 — `index.html` e `index.css`

### 2.1 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MapBox API - React</title>

    <!-- Fonte Montserrat - Google Fonts -->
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

Tudo que está em `public/` é servido na raiz do site; por isso o favicon é `/pucminas-logo.png`.

### 2.2 O `src/index.css`

Comece pelo reset e pelas **variáveis de cor** (CSS custom properties):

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

> 🤔 **Por que variáveis?** Você define o azul da PUC **uma vez** e usa `var(--brand)` em todo lugar, até nos marcadores do mapa.

Depois o `body`, o `#root`, a fonte nos campos e o texto de "carregando" que usaremos na Peça 15:

```css
body {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem;
  font-family: "Montserrat", sans-serif;
  color: var(--foreground);
  background:
    radial-gradient(circle at 10% 10%, rgba(0, 83, 128, 0.08), transparent 30%),
    radial-gradient(circle at 90% 90%, rgba(79, 168, 216, 0.1), transparent 30%),
    var(--background);
}

#root {
  display: flex;
  justify-content: center;
  width: 100%;
}

input,
button,
select,
textarea {
  font-family: inherit;
}

/* Texto enquanto o mapa (carregado sob demanda) não chega */
.map-fallback {
  padding: 3rem 1rem;
  color: var(--muted);
  text-align: center;
}
```

> ⚠️ **Erro comum:** esquecer o `font-family: inherit`. Botões e campos não herdam a fonte da página por padrão.

O arquivo final também tem variáveis `--success-*`/`--warning-*` e media queries para 700px e 400px. Consulte-o no repositório.

### ✅ Checkpoint 2

O texto aparece em Montserrat, sobre um fundo cinza-claro com manchas azuladas, e a aba mostra o logo da PUC.

---

## Peça 3 — `PageLayout`: o cartão da página

### 3.1 Componente, props e children

Um **componente** é uma função que devolve um pedaço de tela (JSX): a peça de LEGO do React. **Props** são as configurações que você passa para ela, como atributos de HTML. `children` é tudo o que você coloca **entre** a abertura e o fechamento da tag do componente.

### 3.2 O componente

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

    <footer className="page-footer">
      Projeto didático · PUC Minas · React + Vite
    </footer>
  </div>
);

export default PageLayout;
```

- `({ icon: Icon, ... })` é **desestruturação**: pega as props pelo nome e **renomeia** `icon` para `Icon`.
- `{Icon && <Icon />}` desenha o ícone só se ele foi passado.
- `{children}` é o "buraco" onde o mapa vai entrar.

> 🤔 **Por que `Icon` com maiúscula?** No JSX, tags minúsculas (`<icon>`) são HTML; para o React tratar como **componente**, o nome precisa começar com **maiúscula**.

### 3.3 O CSS do layout

Crie `src/components/PageLayout/PageLayout.css`. O essencial:

```css
.page-container {
  position: relative;
  width: min(1080px, 94vw);
  overflow: hidden;
  background: #ffffff;
  border: 1px solid rgba(0, 51, 79, 0.09);
  border-radius: 20px;
  box-shadow:
    0 2px 4px rgba(0, 51, 79, 0.08),
    0 24px 56px -12px rgba(0, 51, 79, 0.25);
}

.page-hero {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2.5rem;
  height: 220px;
  padding: 2rem;
  overflow: hidden;
  color: #ffffff;
  background: linear-gradient(145deg, var(--brand-deep), var(--brand));
}
```

Complete com `.page-hero::before`/`::after` (círculos decorativos), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content`, `.page-footer` e as media queries. Consulte o arquivo final para os detalhes visuais.

### 3.4 Usando no `App.jsx`

```jsx
import { SiMapbox } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiMapbox}
      brand="Mapbox API"
      title="Onde estou no mapa"
      description="Mapa interativo com o Mapbox GL JS: as unidades da PUC Minas com marcadores e popups, busca de endereços e troca de estilo."
    >
      <p>O mapa vai aparecer aqui.</p>
    </PageLayout>
  );
}

export default App;
```

`icon={SiMapbox}` passa o **componente** (sem `< />`); o `PageLayout` decide onde desenhá-lo.

### ✅ Checkpoint 3

Um cartão branco com a faixa azul (logo da PUC + logo do Mapbox), o título **"Onde estou no mapa"**, a descrição e o texto provisório.

---

## Peça 4 — O token e o `mapboxConfig.js`

### 4.1 Variáveis de ambiente e o prefixo `VITE_`

Uma **variável de ambiente** é uma configuração que fica **fora do código**. Assim o token não vai para o GitHub e cada máquina pode ter o seu.

No Vite, só as variáveis que começam com **`VITE_`** ficam disponíveis no código do navegador, através de `import.meta.env.VITE_ALGUMA_COISA`. O Vite **cola o valor dentro do JavaScript** na hora do build.

> 🤔 **Mas colocar o token no navegador não é perigoso?** Para chaves **secretas**, sim (nunca faça isso!). Mas o token **público** do Mapbox (`pk.`) foi **feito** para ficar no navegador: o próprio mapa precisa dele para baixar as imagens do mapa direto dos servidores do Mapbox. A proteção dele é outra: a **restrição de URL** no painel do Mapbox. Mesmo que alguém copie o token, ele só funciona nos endereços que você autorizou. Já um token **secreto** (`sk.`) **nunca** pode ir para o front-end.

Crie na raiz o `.env.example` (vai para o GitHub como modelo, **sem valor**):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# Aqui o prefixo VITE_ é necessário: o token público (pk.) é usado pelo mapa no navegador.
# Restrinja o token por URL no painel do Mapbox: https://console.mapbox.com/account/access-tokens/
# Na Vercel, depois de alterar a variável, faça o Redeploy (variáveis VITE_ entram no build).

VITE_MAPBOX_TOKEN=
```

Copie e preencha:

```bash
cp .env.example .env.local
```

```properties
VITE_MAPBOX_TOKEN=pk.SEU_TOKEN_AQUI
```

> ⚠️ **Erro comum:** esquecer de **reiniciar** o `npm run dev` depois de criar ou mudar o `.env.local`. O Vite só lê esse arquivo quando inicia.

> ⚠️ Confira se o `.gitignore` tem a linha `*.local`. É ela que impede o `.env.local` de ir para o GitHub.

### 4.2 O arquivo de configuração

Crie `src/config/mapboxConfig.js`:

```js
// Nunca use aqui um token SECRETO ("sk.").
const MAPBOX_CONFIG = {
  TOKEN: import.meta.env.VITE_MAPBOX_TOKEN,

  // Posição inicial: [longitude, latitude] (atenção: o Mapbox usa lng antes de lat!)
  CENTER: [-44.06, -19.93],
  ZOOM: 10.2,

  // Idioma dos nomes no mapa
  LANGUAGE: "pt",
```

- `import.meta.env.VITE_MAPBOX_TOKEN` lê a variável do `.env.local`. Se ela não existir, o valor é `undefined`.
- `CENTER` é a região metropolitana de Belo Horizonte.
- `ZOOM` vai de 0 (planeta inteiro) a uns 22 (detalhe de uma casa). 10 mostra uma cidade inteira.

> ⚠️ **Erro comum (o mais comum deste projeto!):** inverter latitude e longitude. O Google Maps mostra `latitude, longitude`; o Mapbox usa **`[longitude, latitude]`**. Se o seu marcador aparecer no meio do oceano, é isso. Dica: em Minas Gerais, a longitude é por volta de **-44** e a latitude por volta de **-20**.

Continue com os estilos e a configuração da busca:

```js
  // Estilos de mapa oferecidos nos botões
  STYLES: [
    { id: "streets", label: "Ruas", url: "mapbox://styles/mapbox/streets-v12" },
    { id: "outdoors", label: "Relevo", url: "mapbox://styles/mapbox/outdoors-v12" },
    { id: "light", label: "Claro", url: "mapbox://styles/mapbox/light-v11" },
    { id: "dark", label: "Escuro", url: "mapbox://styles/mapbox/dark-v11" },
    { id: "satellite", label: "Satélite", url: "mapbox://styles/mapbox/satellite-streets-v12" },
  ],

  // Busca de endereços (Geocoding API v6), limitada ao Brasil
  GEOCODING_URL: "https://api.mapbox.com/search/geocode/v6/forward",
  GEOCODING_COUNTRY: "br",
};

export default MAPBOX_CONFIG;
```

Um **estilo** é a "roupa" do mapa: cores, fontes, o que aparece. O Mapbox oferece estilos prontos com endereços `mapbox://styles/...`.

### ✅ Checkpoint 4

Para conferir se o token está sendo lido, coloque temporariamente no `App.jsx`, antes do `return`:

```jsx
console.log("Token começa com:", import.meta.env.VITE_MAPBOX_TOKEN?.slice(0, 3));
```

Reinicie o `npm run dev` e abra o console (F12): deve aparecer `pk.`. Se aparecer `undefined`, confira o nome do arquivo e da variável. **Apague a linha** depois de testar.

---

## Peça 5 — `data/places.js`: os lugares do mapa

Separamos os **dados** do código. Crie `src/data/places.js`:

```js
// Lugares que aparecem no mapa. Troque pelos seus!
//   coordinates → [longitude, latitude] (o Mapbox usa lng ANTES de lat!)
// Dica: no Google Maps, clique com o botão direito num ponto para copiar
// "latitude, longitude" e inverta a ordem aqui.

const PLACES = [
  {
    id: "coreu",
    name: "PUC Minas Coração Eucarístico",
    city: "Belo Horizonte",
    address: "Av. Dom José Gaspar, 500 - Coração Eucarístico",
    coordinates: [-43.9917, -19.9221],
  },
  {
    id: "praca",
    name: "PUC Minas Praça da Liberdade",
    city: "Belo Horizonte",
    address: "Av. Brasil, 2023 - Savassi",
    coordinates: [-43.9372, -19.9334],
  },
```

Cada lugar tem um `id` **único** (usado como `key` e para saber qual está selecionado), nome, cidade, endereço e coordenadas.

Complete a lista com as outras unidades do arquivo final:

| id | name | city | coordinates |
| --- | --- | --- | --- |
| `sao-gabriel` | PUC Minas São Gabriel | Belo Horizonte | `[-43.9187, -19.8596]` |
| `barreiro` | PUC Minas Barreiro | Belo Horizonte | `[-44.0264, -19.9773]` |
| `contagem` | PUC Minas Contagem | Contagem | `[-44.0761, -19.9416]` |
| `betim` | PUC Minas Betim | Betim | `[-44.1984, -19.9551]` |
| `pocos` | PUC Minas Poços de Caldas | Poços de Caldas | `[-46.5995, -21.7999]` |

(Os endereços estão no arquivo do repositório.) E feche:

```js
];

export default PLACES;
```

> 🤔 **Por que um arquivo separado?** Para você trocar os lugares pelos **seus** (onde estudou, trabalhou, viajou) sem mexer em nenhum componente.

### ✅ Checkpoint 5

Nada muda na tela. Garanta só que o `npm run dev` continua sem erros.

---

## Peça 6 — `MapboxMap`: o mapa na tela

Esta é a peça conceitualmente mais importante. Leia com calma.

### 6.1 O problema: o Mapbox não é React

O React funciona assim: você descreve **o que** quer na tela (JSX) e ele cuida de atualizar o DOM. Já o `mapbox-gl` é uma biblioteca "à moda antiga": você entrega a ele **uma `<div>` vazia** e ele desenha o mapa lá dentro, sozinho, e você controla o mapa chamando **métodos** (`map.flyTo(...)`, `map.setStyle(...)`).

Precisamos de uma "ponte" entre os dois mundos:

1. Um elemento `<div>` que o React cria e **não mexe mais**.
2. Criar o mapa **uma única vez**, depois que essa `<div>` existir.
3. Guardar o objeto `map` em algum lugar que **sobreviva** aos redesenhos do React.
4. Quando as props mudarem, traduzir a mudança em **chamadas de método**.
5. Destruir o mapa quando o componente sair da tela.

As ferramentas para isso são `useRef` e `useEffect`.

### 6.2 Conceitos: `useRef` e `useEffect`

- **`useRef(valorInicial)`** devolve uma "caixinha" `{ current: valor }` que **mantém o valor entre os desenhos** e **não provoca redesenho** quando muda. Serve para guardar um elemento do DOM (via `ref={...}`) ou qualquer objeto "de bastidor", como o nosso `map`.
- **`useEffect(função, [dependências])`** roda a função **depois** que o componente aparece na tela, e de novo sempre que alguma dependência mudar. Com `[]`, roda só **uma vez**. Se a função devolver **outra função**, essa é a **limpeza**, chamada quando o componente sai da tela (ou antes de o efeito rodar de novo).

### 6.3 Criando o mapa uma vez

Crie `src/components/MapboxMap/MapboxMap.jsx`:

```jsx
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef } from "react";
import MAPBOX_CONFIG from "../../config/mapboxConfig";
import "./MapboxMap.css";

export default function MapboxMap({
  places = [],
  selectedId = null,
  onSelect,
  styleUrl = MAPBOX_CONFIG.STYLES[0].url,
  searchResult = null,
  fitKey = 0,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const styleRef = useRef(styleUrl);
```

- `import "mapbox-gl/dist/mapbox-gl.css"` traz o CSS da própria biblioteca (controles, popups, logotipo). Sem ele, os controles aparecem desmontados.
- As props têm **valores padrão** (`places = []` etc.), para o componente funcionar mesmo que alguém passe só uma parte delas. Já declaramos todas, mas vamos usá-las aos poucos.
- `containerRef` vai apontar para a `<div>`; `mapRef` vai guardar o objeto do mapa; `styleRef` lembra qual estilo está aplicado (usaremos na Peça 11).

Agora o efeito que cria o mapa:

```jsx
  /* ---------- Cria o mapa uma única vez ---------- */
  useEffect(() => {
    mapboxgl.accessToken = MAPBOX_CONFIG.TOKEN;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: styleRef.current,
      center: MAPBOX_CONFIG.CENTER,
      zoom: MAPBOX_CONFIG.ZOOM,
      language: MAPBOX_CONFIG.LANGUAGE,
    });

    mapRef.current = map;
    return () => {
      // Libera o WebGL quando o componente sai da tela
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="mapbox-map" />;
}
```

- `mapboxgl.accessToken = ...` informa o token à biblioteca.
- `container: containerRef.current` é a `<div>` real do DOM. Quando o efeito roda, o React já a criou.
- `language: "pt"` mostra os nomes das ruas e cidades em português.
- `[]` no final: o efeito roda **uma vez só**.
- A limpeza chama `map.remove()`, que libera a memória e o contexto WebGL.

> 🤔 **Por que `style: styleRef.current` e não `style: styleUrl`?** Se usássemos `styleUrl` direto, o linter pediria para colocá-lo nas dependências, e o mapa seria **destruído e recriado** a cada troca de estilo. Lendo do `ref`, o efeito continua rodando uma vez só, e a troca de estilo fica a cargo de outro efeito.

> ⚠️ **Por que a limpeza é obrigatória?** Lembra do `<StrictMode>`? No desenvolvimento ele monta, **desmonta** e monta de novo o componente. Sem o `map.remove()`, você teria **dois mapas** empilhados na mesma `<div>`. Com a limpeza, o primeiro é destruído e tudo fica certo.

### 6.4 O CSS do mapa

Crie `src/components/MapboxMap/MapboxMap.css`:

```css
.mapbox-map {
  width: 100%;
  height: 100%;
  min-height: 420px;
}
```

> ⚠️ **Erro comum:** o mapa não aparece, mas não há erro nenhum. Quase sempre é **altura zero**: a `<div>` está vazia para o navegador, então tem 0px de altura. O mapa precisa de uma altura definida. Aqui garantimos pelo menos 420px.

### 6.5 Testando provisoriamente

No `App.jsx`, troque o parágrafo provisório por:

```jsx
<div style={{ height: 500 }}>
  <MapboxMap />
</div>
```

e importe `import MapboxMap from "./components/MapboxMap/MapboxMap";`.

### ✅ Checkpoint 6

Aparece um mapa de **Belo Horizonte e região**, com nomes em português. Você consegue arrastar e dar zoom com a rodinha do mouse. Se aparecer um mapa cinza e um erro **401** no console, o token está errado (ou a restrição de URL não inclui `http://localhost:5173`).

---

## Peça 7 — Controles do mapa

O Mapbox tem controles prontos. Dentro do efeito de criação, logo depois do `new mapboxgl.Map(...)` e antes de `mapRef.current = map`:

```jsx
    map.addControl(new mapboxgl.NavigationControl(), "top-right");
    map.addControl(new mapboxgl.FullscreenControl(), "top-right");
    map.addControl(
      new mapboxgl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }),
      "top-right"
    );
    map.addControl(new mapboxgl.ScaleControl({ unit: "metric" }), "bottom-left");
```

| Controle | O que faz |
| --- | --- |
| `NavigationControl` | Botões de **+** / **−** e a **bússola** (clique para voltar ao norte) |
| `FullscreenControl` | Coloca o mapa em **tela cheia** |
| `GeolocateControl` | Botão **"minha localização"** (usa o GPS/Wi-Fi do navegador) |
| `ScaleControl` | Régua de **escala** em metros/quilômetros |

O segundo argumento é o canto onde o controle aparece.

> O navegador pede permissão antes de revelar a sua localização. Ela só funciona em `localhost` ou em sites **HTTPS**.

### ✅ Checkpoint 7

No canto superior direito aparecem os botões de zoom, bússola, tela cheia e localização; no canto inferior esquerdo, a escala. Clique em "minha localização" e permita: o mapa vai até você.

---

## Peça 8 — Marcadores numerados e popups

### 8.1 Um popup seguro

Um **popup** é o balãozinho que aparece sobre um marcador. Poderíamos montar o conteúdo com HTML em texto (`setHTML("<strong>" + nome + "</strong>")`), mas, se um nome trouxesse um `<script>`, ele seria executado (ataque **XSS**). Vamos montar com elementos do DOM e `textContent`, que **sempre** trata o valor como texto.

No `MapboxMap.jsx`, **fora** do componente (acima do `export default`):

```jsx
// Popup montado com elementos do DOM (textContent): nada vira HTML de verdade
function popupContent(title, subtitle) {
  const box = document.createElement("div");
  box.className = "map-popup";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const span = document.createElement("span");
  span.textContent = subtitle;
  box.append(strong, span);
  return box;
}
```

### 8.2 Guardando os marcadores e o `onSelect`

Junto dos outros refs, adicione:

```jsx
  const markersRef = useRef(new Map()); // id → { marker, element }
  const onSelectRef = useRef(onSelect);

  // Sempre a versão mais nova do onSelect, sem recriar os marcadores
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);
```

- `markersRef` guarda um `Map` (dicionário do JavaScript) de `id do lugar → { marker, element }`, para encontrarmos cada marcador depois (Peça 9).
- `onSelect` é uma função que o componente pai vai passar ("o que fazer quando clicarem num marcador").

> 🤔 **Por que guardar `onSelect` num ref?** O componente pai cria uma **nova** função `onSelect` a cada desenho. Se o efeito dos marcadores dependesse de `onSelect`, ele **apagaria e recriaria todos os marcadores** a cada desenho do pai. Com o ref, os marcadores são criados uma vez e sempre chamam a versão mais nova da função.

Atualize também a limpeza do efeito de criação para esvaziar o dicionário:

```jsx
    mapRef.current = map;
    const markers = markersRef.current;
    return () => {
      // Libera o WebGL quando o componente sai da tela
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
```

### 8.3 O efeito dos marcadores

Logo depois do efeito de criação, adicione:

```jsx
  /* ---------- Marcadores dos lugares ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const markers = markersRef.current;

    places.forEach((place, index) => {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "map-marker";
      // O Mapbox posiciona o marcador com "transform" no próprio elemento,
      // então o pino girado fica num <span> de dentro
      const pin = document.createElement("span");
      pin.className = "map-marker-pin";
      const number = document.createElement("span");
      number.textContent = String(index + 1);
      pin.append(number);
      element.append(pin);
      element.setAttribute("aria-label", place.name);
      element.addEventListener("click", (event) => {
        event.stopPropagation();
        onSelectRef.current?.(place.id);
      });
```

Para cada lugar, criamos um **botão** com um pino e o número (1, 2, 3...). Ser um `<button>` com `aria-label` deixa o marcador acessível pelo teclado e por leitores de tela. O `stopPropagation()` impede que o clique "vaze" para o mapa.

> 🤔 **Por que um `span` dentro do botão?** O Mapbox posiciona o marcador mudando o `transform` do elemento principal. Se girássemos o próprio botão com `transform: rotate(...)`, os dois brigariam. Por isso o giro fica no `span` de dentro.

Agora o popup e o marcador em si:

```jsx
      const popup = new mapboxgl.Popup({ offset: 22, closeButton: false, maxWidth: "260px" }).setDOMContent(
        popupContent(place.name, place.address ? `${place.address} · ${place.city}` : place.city)
      );

      const marker = new mapboxgl.Marker({ element, anchor: "bottom" })
        .setLngLat(place.coordinates)
        .setPopup(popup)
        .addTo(map);

      markers.set(place.id, { marker, element });
    });

    return () => {
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
    };
  }, [places]);
```

- `new mapboxgl.Marker({ element })` usa o **nosso** botão como marcador. `anchor: "bottom"` faz a ponta de baixo apontar para a coordenada.
- `.setLngLat(...)` (repare: **Lng** antes de **Lat**), `.setPopup(popup)` liga o popup ao marcador (clicar abre) e `.addTo(map)` coloca no mapa.
- A limpeza remove os marcadores se a lista de lugares mudar.

> Os marcadores são **elementos HTML** por cima do mapa, e não parte do desenho WebGL. Por isso eles continuam no lugar quando trocamos o estilo do mapa.

### 8.4 Estilo do pino e do popup

Acrescente ao `MapboxMap.css`. O pino é um quadrado com três cantos redondos, girado 45°:

```css
.map-marker {
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
}

.map-marker-pin {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 34px;
  height: 34px;
  color: #ffffff;
  background: var(--brand, #005380);
  border: 3px solid #ffffff;
  border-radius: 50% 50% 50% 4px;
  box-shadow: 0 6px 14px rgba(0, 51, 79, 0.35);
  font-family: "Montserrat", sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  transform: rotate(-45deg);
  transition: background-color 0.2s ease, transform 0.2s ease;
}

/* O número volta a ficar "em pé" dentro do pino girado */
.map-marker-pin span {
  transform: rotate(45deg);
}

.map-marker:hover .map-marker-pin,
.map-marker.active .map-marker-pin {
  background: var(--brand-deep, #00334f);
  transform: rotate(-45deg) scale(1.18);
}

.map-marker.active {
  z-index: 2;
}
```

Complete com a sombra extra de `.map-marker.active .map-marker-pin`, o `.mapboxgl-popup-content` (sobrescreve o visual padrão do popup do Mapbox: padding, borda arredondada, fonte) e as classes `.map-popup`, `.map-popup strong`, `.map-popup span`. Consulte o arquivo final.

### 8.5 Testando

No `App.jsx` provisório, passe os lugares:

```jsx
import PLACES from "./data/places";
// ...
<div style={{ height: 500 }}>
  <MapboxMap places={PLACES} />
</div>
```

### ✅ Checkpoint 8

Aparecem pinos azuis numerados de **1 a 6** em BH e região (o 7, Poços de Caldas, está mais longe: dê zoom para fora). Clique num pino: abre o popup com o nome e o endereço.

---

## Peça 9 — `MapExplorer`: a lista lateral

Agora criamos o componente "chefe", que junta a lista de lugares, a busca, os estilos e o mapa. Ele **guarda o estado** e passa tudo para o `MapboxMap` por props.

### 9.1 Conceito: estado (`useState`)

O **estado** é uma variável que, quando muda pela função certa, faz o React **redesenhar** o componente:

```js
const [valor, setValor] = useState(valorInicial);
```

### 9.2 A estrutura e a lista

Crie `src/components/MapExplorer/MapExplorer.jsx`:

```jsx
import { useState } from "react";
import { FiMapPin } from "react-icons/fi";
import MAPBOX_CONFIG from "../../config/mapboxConfig";
import MapboxMap from "../MapboxMap/MapboxMap";
import "./MapExplorer.css";

export default function MapExplorer({ places }) {
  const [selectedId, setSelectedId] = useState(null);

  const choosePlace = (id) => {
    setSelectedId(id);
  };
```

`selectedId` guarda **qual lugar está escolhido** (ou `null`, nenhum). Este é um exemplo de **"levantar o estado"**: a lista e o mapa precisam saber qual lugar está escolhido, então o estado mora no componente **pai** dos dois.

Agora o JSX:

```jsx
  return (
    <div className="map-explorer">
      {/* ---------- Lateral: lugares ---------- */}
      <aside className="map-sidebar">
        <div className="map-places-head">
          <h3>Unidades PUC Minas</h3>
        </div>

        <ol className="map-places">
          {places.map((place, index) => (
            <li key={place.id}>
              <button
                type="button"
                className={place.id === selectedId ? "active" : ""}
                aria-pressed={place.id === selectedId}
                onClick={() => choosePlace(place.id)}
              >
                <span className="map-places-number">{index + 1}</span>
                <span className="map-places-text">
                  <strong>{place.name}</strong>
                  <span>
                    <FiMapPin aria-hidden="true" /> {place.city}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </aside>

      {/* ---------- Mapa ---------- */}
      <div className="map-stage">
        <MapboxMap places={places} selectedId={selectedId} onSelect={choosePlace} />
      </div>
    </div>
  );
}
```

- `places.map(...)` gera um item por lugar. A `key={place.id}` ajuda o React a identificar cada item.
- `className={... ? "active" : ""}` destaca o lugar escolhido.
- `aria-pressed` avisa leitores de tela que o botão está "ligado".
- `onClick={() => choosePlace(place.id)}`: passamos uma **função**. Escrever `onClick={choosePlace(place.id)}` chamaria a função na hora do desenho!
- O número da lista (`index + 1`) bate com o número do pino no mapa.
- Passamos `onSelect={choosePlace}`: clicar num **pino** também escolhe o lugar.

### 9.3 Voando até o lugar escolhido

De volta ao `MapboxMap.jsx`, depois do efeito dos marcadores:

```jsx
  /* ---------- Lugar escolhido: voa até ele e abre o popup ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach(({ marker, element }, id) => {
      const active = id === selectedId;
      element.classList.toggle("active", active);
      const popup = marker.getPopup();
      if (active && !popup.isOpen()) marker.togglePopup();
      if (!active && popup.isOpen()) popup.remove();
    });

    const place = places.find((p) => p.id === selectedId);
    if (place) map.flyTo({ center: place.coordinates, zoom: 15, essential: true });
  }, [selectedId, places]);
```

Esse é o padrão "**prop muda → método do mapa**":

- Percorremos os marcadores: o escolhido ganha a classe `active` e o popup aberto; os outros, popup fechado.
- `map.flyTo(...)` faz a animação de "voo" até o lugar com zoom 15. `essential: true` mantém a animação mesmo para quem pediu "menos movimento" no sistema (ela é essencial para entender para onde o mapa foi).

### 9.4 O CSS do explorador

Crie `src/components/MapExplorer/MapExplorer.css`. O coração é uma **grade** de duas colunas: lateral de 320px e mapa ocupando o resto.

```css
.map-explorer,
.map-token-missing {
  --mx-brand: var(--brand, #005380);
  --mx-brand-deep: var(--brand-deep, #00334f);
  --mx-text: var(--foreground, #171717);
  --mx-muted: var(--muted, #64748b);
  --mx-border: var(--border, #e2e8f0);
  --mx-surface: var(--surface-muted, #f1f5f9);
}

.map-explorer {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  height: 600px;
  overflow: hidden;
  color: var(--mx-text);
  background: #ffffff;
  border: 1px solid var(--mx-border);
  border-radius: 16px;
}

.map-sidebar {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--mx-border);
}

.map-stage {
  position: relative;
  min-height: 0;
}
```

> 🤔 **`var(--brand, #005380)`?** O segundo valor é um **reserva**: se você copiar o componente para um projeto sem `--brand`, ele continua azul.

> 🤔 **Por que `minmax(0, 1fr)` e `min-height: 0`?** Por padrão, itens de grid/flex não encolhem menos que o próprio conteúdo. Sem esses zeros, a lista comprida "estouraria" o cartão em vez de ganhar barra de rolagem.

No celular, a grade vira uma coluna só, e a lista vira uma fileira com rolagem lateral:

```css
@media (max-width: 800px) {
  .map-explorer {
    grid-template-columns: 1fr;
    grid-template-rows: auto 440px;
    height: auto;
  }

  .map-places {
    display: flex;
    gap: 0.4rem;
    padding: 0 1rem 1rem;
    overflow-x: auto;
  }
}
```

Complete com `.map-places-head` (+ botão), `.map-places` (lista com rolagem), `.map-places button` (+ `:hover`, `.active`), `.map-places-number` (círculo com o número), `.map-places-text` e o `@media (prefers-reduced-motion: reduce)`. As classes da busca (`.map-search*`, `.map-results*`), dos estilos (`.map-styles*`) e do aviso de token (`.map-token-*`) você pode criar agora ou nas próximas peças. Consulte o arquivo final para os detalhes visuais.

### 9.5 Encaixando no App

No `App.jsx`, troque a `<div style=...>` provisória por:

```jsx
import MapExplorer from "./components/MapExplorer/MapExplorer";
import PLACES from "./data/places";
// ...
<MapExplorer places={PLACES} />
```

(E remova o import do `MapboxMap`, que agora é usado pelo `MapExplorer`.)

### ✅ Checkpoint 9

À esquerda, a lista "Unidades PUC Minas" com 7 itens numerados; à direita, o mapa. Clique em **"PUC Minas Praça da Liberdade"**: o item fica destacado, o mapa voa até lá, o pino 2 cresce e o popup abre. Clique no pino de outra unidade: a lista acompanha.

---

## Peça 10 — `TokenMissing`: quando falta o token

Se alguém baixar o projeto e rodar sem configurar o token, o mapa fica cinza e cheio de erros. Vamos mostrar um passo a passo amigável no lugar.

Crie `src/components/MapExplorer/TokenMissing.jsx`:

```jsx
import { FiAlertTriangle, FiExternalLink } from "react-icons/fi";

// Aparece no lugar do mapa enquanto o VITE_MAPBOX_TOKEN não estiver configurado
export default function TokenMissing() {
  return (
    <div className="map-token-missing" role="alert">
      <FiAlertTriangle className="map-token-icon" aria-hidden="true" />
      <h3>Configure o token do Mapbox</h3>
      <p>O mapa precisa de um token público do Mapbox para carregar.</p>

      <ol>
        <li>
          Crie sua conta em{" "}
          <a href="https://account.mapbox.com/auth/signup/" target="_blank" rel="noopener noreferrer">
            mapbox.com <FiExternalLink aria-hidden="true" />
          </a>{" "}
          usando o seu e-mail <strong>@pucminas.edu.br</strong> (acesso de estudante).
        </li>
        <li>
          Em <strong>Tokens</strong>, copie o <em>Default public token</em> (começa com <code>pk.</code>).
        </li>
        <li>
          Crie o arquivo <code>.env.local</code> na raiz do projeto com:
          <pre>VITE_MAPBOX_TOKEN=pk.seu_token_aqui</pre>
        </li>
        <li>
          Pare e rode de novo o <code>npm run dev</code>.
        </li>
      </ol>
    </div>
  );
}
```

- `role="alert"` faz leitores de tela anunciarem o aviso.
- `target="_blank"` abre em nova aba; `rel="noopener noreferrer"` impede que a nova aba controle a sua página (boa prática de segurança).
- `{" "}` força um espaço entre o texto e o link (o JSX remove espaços nas quebras de linha).

No `MapExplorer.jsx`, importe e use. Coloque o `if` **depois de todos os hooks** do componente (por enquanto, depois do `useState`):

```jsx
import TokenMissing from "./TokenMissing";
// ...
  const [selectedId, setSelectedId] = useState(null);

  if (!MAPBOX_CONFIG.TOKEN) return <TokenMissing />;
```

> ⚠️ **Regra dos hooks:** `useState`, `useEffect` e companhia devem ser chamados **sempre, na mesma ordem**, em todo desenho. Por isso o `return` antecipado vem **depois** de todos eles. Se o `if` viesse antes de um `useEffect`, em um desenho o hook seria chamado e no outro não, e o React se perderia. Quando adicionarmos mais hooks nas próximas peças, mantenha o `if` abaixo deles.

Acrescente ao `MapExplorer.css` as classes `.map-token-missing` (caixa centralizada com fundo claro), `.map-token-icon`, `h3`, `p`, `ol`, `a`, `code` e `pre` (consulte o arquivo final).

### ✅ Checkpoint 10

Renomeie temporariamente o `.env.local` para `.env.local.bak` e reinicie o `npm run dev`: no lugar do mapa aparece o aviso com o passo a passo. Volte o nome do arquivo e reinicie: o mapa retorna.

---

## Peça 11 — Trocando o estilo do mapa

### 11.1 O estado e os botões

No `MapExplorer.jsx`, adicione o estado (junto do `selectedId`, **antes** do `if` do token):

```jsx
  const [styleId, setStyleId] = useState(MAPBOX_CONFIG.STYLES[0].id);
```

Depois do `if` do token, descubra o estilo escolhido:

```jsx
  const style = MAPBOX_CONFIG.STYLES.find((s) => s.id === styleId);
```

Dentro de `.map-stage`, **antes** do `<MapboxMap>`, crie os botões, e passe a URL para o mapa:

```jsx
      <div className="map-stage">
        <div className="map-styles" role="group" aria-label="Estilo do mapa">
          {MAPBOX_CONFIG.STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={s.id === styleId ? "active" : ""}
              aria-pressed={s.id === styleId}
              onClick={() => setStyleId(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <MapboxMap
          places={places}
          selectedId={selectedId}
          onSelect={choosePlace}
          styleUrl={style.url}
        />
      </div>
```

A barra de estilos fica **por cima** do mapa: no CSS, `.map-styles` tem `position: absolute; top: 10px; left: 10px; z-index: 2` (e o `.map-stage` é `position: relative`). Crie também `.map-styles button`, `:hover` e `.active` (consulte o arquivo final).

### 11.2 O efeito de troca

No `MapboxMap.jsx`, depois do efeito de criação:

```jsx
  /* ---------- Troca de estilo (ruas, satélite...) ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || styleRef.current === styleUrl) return;
    styleRef.current = styleUrl;
    map.setStyle(styleUrl); // os marcadores são HTML e continuam no lugar
  }, [styleUrl]);
```

- Se o estilo pedido já é o atual, não faz nada (evita recarregar à toa na primeira vez).
- `map.setStyle(url)` troca a "roupa" do mapa **sem destruí-lo**: posição e zoom são mantidos.

### ✅ Checkpoint 11

No canto superior esquerdo do mapa aparecem os botões **Ruas, Relevo, Claro, Escuro, Satélite**. Clique em **Satélite**: o mapa vira imagem de satélite com os nomes das ruas por cima, e os pinos continuam onde estavam.

---

## Peça 12 — "Ver todas": enquadrando os lugares

Queremos um botão que mostre **todos** os lugares de uma vez. Mas como um botão no `MapExplorer` "manda" o `MapboxMap` executar uma ação? Props descrevem **estados**, não **ações**...

O truque é um **contador**: cada clique aumenta um número; o `MapboxMap` tem um efeito que roda **sempre que o número muda**.

No `MapExplorer.jsx`, adicione o estado (antes do `if` do token):

```jsx
  const [fitKey, setFitKey] = useState(0);
```

E a função (depois do `if`):

```jsx
  const showAll = () => {
    setSelectedId(null);
    setFitKey((k) => k + 1);
  };
```

`setFitKey((k) => k + 1)` usa a forma com **função**: recebe o valor atual e devolve o próximo. É o jeito seguro de atualizar um estado baseado nele mesmo.

Acrescente o botão no cabeçalho da lista:

```jsx
        <div className="map-places-head">
          <h3>Unidades PUC Minas</h3>
          <button type="button" onClick={showAll}>
            <FiMaximize aria-hidden="true" /> Ver todas
          </button>
        </div>
```

(importe `FiMaximize` de `react-icons/fi`) e passe `fitKey={fitKey}` para o `<MapboxMap>`.

No `MapboxMap.jsx`:

```jsx
  /* ---------- "Ver todos": enquadra todos os lugares ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitKey === 0 || places.length === 0) return;
    const bounds = new mapboxgl.LngLatBounds();
    places.forEach((p) => bounds.extend(p.coordinates));
    map.fitBounds(bounds, { padding: 60, maxZoom: 14 });
  }, [fitKey, places]);
```

- `fitKey === 0`: na primeira vez (ninguém clicou ainda), não faz nada.
- `LngLatBounds` é um "retângulo" que vai crescendo com `extend(...)` até conter todos os pontos.
- `map.fitBounds(...)` ajusta posição e zoom para o retângulo caber na tela, com 60px de margem.

### ✅ Checkpoint 12

Clique numa unidade (o mapa aproxima) e depois em **Ver todas**: o mapa se afasta até mostrar os 7 pinos, inclusive Poços de Caldas, e a seleção é desfeita.

---

## Peça 13 — `geocodingService.js`: buscando endereços

**Geocoding** (geocodificação) é transformar um **texto** ("Mineirão") em **coordenadas**. O Mapbox tem uma API REST para isso, e ela aceita o mesmo token público do mapa.

### 13.1 Conceito: `fetch` e `async/await`

`fetch(url)` faz uma requisição HTTP e devolve uma **Promise** (uma promessa de resultado futuro). Com `await`, o código espera a resposta **sem travar a página**. `await` só pode ser usado dentro de funções `async`.

### 13.2 O serviço

Crie `src/services/geocodingService.js`:

```js
import MAPBOX_CONFIG from "../config/mapboxConfig";

/**
 * Busca endereços e lugares com a Mapbox Geocoding API v6 (forward geocoding).
 * Devolve até 5 resultados: [{ id, name, address, coordinates: [lng, lat] }]
 * proximity: [lng, lat] para dar preferência a resultados perto do centro do mapa
 */
export async function searchPlaces(query, { proximity, signal } = {}) {
  const params = new URLSearchParams({
    q: query,
    access_token: MAPBOX_CONFIG.TOKEN,
    language: MAPBOX_CONFIG.LANGUAGE,
    country: MAPBOX_CONFIG.GEOCODING_COUNTRY,
    limit: "5",
  });
  if (proximity) params.set("proximity", proximity.map((n) => n.toFixed(4)).join(","));
```

- `URLSearchParams` monta a parte `?q=...&language=pt...` da URL e **codifica** caracteres especiais (espaços, acentos) automaticamente.
- `country: "br"` limita a busca ao Brasil; `limit: "5"`, a cinco resultados.
- `proximity` dá preferência a resultados perto de um ponto (vamos passar o centro do mapa). Assim "Praça Sete" encontra a de BH primeiro.
- `signal` permite **cancelar** a requisição (Peça 14).

> 🤔 **Por que o token na URL não é problema aqui?** Porque é o token **público**, que já está no navegador de qualquer forma. A proteção continua sendo a restrição de URL.

Agora a requisição e a conversão do resultado:

```js
  const response = await fetch(`${MAPBOX_CONFIG.GEOCODING_URL}?${params}`, { signal });
  if (response.status === 401) throw new Error("Token do Mapbox inválido.");
  if (!response.ok) throw new Error(`Geocoding: HTTP ${response.status}`);

  const { features = [] } = await response.json();
  return features.map((f) => ({
    id: f.id ?? f.properties?.mapbox_id,
    name: f.properties?.name ?? f.properties?.full_address,
    address: f.properties?.place_formatted ?? f.properties?.full_address ?? "",
    coordinates: f.geometry.coordinates,
  }));
}
```

- `response.ok` é `true` para status 200 a 299. O 401 significa token inválido.
- A API devolve um **GeoJSON** com uma lista `features`. Convertemos cada item para um objeto **simples**, só com o que a tela precisa. Assim o resto do app não depende do formato da API.
- `?.` (optional chaining) evita erro quando um campo não existe; `??` escolhe um valor alternativo quando o primeiro é `null`/`undefined`.

### ✅ Checkpoint 13

Teste no console do navegador (F12), com a página aberta:

```js
const { searchPlaces } = await import("/src/services/geocodingService.js");
await searchPlaces("Mineirão");
```

Deve aparecer uma lista de objetos com `name`, `address` e `coordinates`.

---

## Peça 14 — Busca enquanto digita (debounce) + marcador vermelho

### 14.1 Conceito: debounce

Se buscássemos a cada tecla, "Mineirão" geraria 8 requisições (e gastaria a sua cota). **Debounce** é esperar a pessoa **parar de digitar** por um tempinho (350 ms) antes de buscar. É como o elevador que espera alguns segundos sem ninguém entrar antes de fechar a porta.

### 14.2 Os estados da busca

No `MapExplorer.jsx`, atualize os imports:

```jsx
import { useEffect, useRef, useState } from "react";
import { FiMapPin, FiMaximize, FiSearch, FiX } from "react-icons/fi";
import MAPBOX_CONFIG from "../../config/mapboxConfig";
import { searchPlaces } from "../../services/geocodingService";
import MapboxMap from "../MapboxMap/MapboxMap";
import TokenMissing from "./TokenMissing";
import "./MapExplorer.css";
```

E, junto dos outros estados (sempre **antes** do `if` do token):

```jsx
  // Busca
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [searchResult, setSearchResult] = useState(null);
  const abortRef = useRef(null);
```

| Estado | Guarda |
| --- | --- |
| `query` | O texto digitado |
| `results` | A lista de sugestões |
| `searching` | Se uma busca está em andamento ("Buscando...") |
| `searchError` | Mensagem de erro, se houver |
| `searchResult` | O resultado **escolhido** (vira o marcador vermelho) |
| `abortRef` | O `AbortController` da busca atual, para cancelá-la |

### 14.3 O efeito com debounce

```jsx
  // Busca enquanto digita, esperando 350 ms sem teclar (debounce)
  useEffect(() => {
    const text = query.trim();
    if (text.length < 3) {
      setResults([]);
      setSearchError(null);
      return;
    }
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setSearching(true);
      try {
        setResults(await searchPlaces(text, { proximity: MAPBOX_CONFIG.CENTER, signal: controller.signal }));
        setSearchError(null);
      } catch (error) {
        if (error.name !== "AbortError") setSearchError(error.message);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);
```

Veja a mágica do debounce acontecendo:

1. A cada tecla, `query` muda e o efeito roda de novo.
2. **Antes** de rodar de novo, o React chama a **limpeza** do efeito anterior: `clearTimeout(timer)` cancela o cronômetro que ainda não disparou.
3. Só quando a pessoa fica 350 ms sem digitar o cronômetro dispara e a busca acontece.
4. Com menos de 3 letras, nem busca: limpa as sugestões.

E o `AbortController`? Ele resolve outro problema: se uma busca antiga demorar e chegar **depois** de uma nova, ela sobrescreveria os resultados certos. Por isso, antes de cada busca, cancelamos a anterior (`abortRef.current?.abort()`). O cancelamento gera um erro `AbortError`, que ignoramos de propósito.

> ⚠️ **Erro comum:** colocar esse `useEffect` **abaixo** do `if (!MAPBOX_CONFIG.TOKEN) return ...`. Lembre-se da regra dos hooks (Peça 10)!

### 14.4 Escolhendo um resultado

Depois do `if` do token, atualize as funções:

```jsx
  const choosePlace = (id) => {
    setSearchResult(null);
    setSelectedId(id);
  };

  const chooseResult = (result) => {
    setSelectedId(null);
    setSearchResult(result);
    setResults([]);
    setQuery(result.name);
  };

  const showAll = () => {
    setSelectedId(null);
    setSearchResult(null);
    setFitKey((k) => k + 1);
  };
```

Escolher uma unidade limpa o resultado da busca, e vice-versa. "Ver todas" limpa os dois.

### 14.5 O campo de busca e as sugestões

No topo da `<aside className="map-sidebar">`, **antes** do `map-places-head`:

```jsx
        <div className="map-search">
          <FiSearch className="map-search-icon" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar endereço ou lugar"
            aria-label="Buscar endereço ou lugar"
            autoComplete="off"
          />
          {query && (
            <button type="button" className="map-search-clear" onClick={() => setQuery("")} aria-label="Limpar busca">
              <FiX aria-hidden="true" />
            </button>
          )}
```

- É um **input controlado**: o valor vem do estado (`value={query}`) e cada tecla atualiza o estado (`onChange`).
- `autoComplete="off"` evita que o navegador mostre as sugestões dele por cima das nossas.
- O **X** só aparece quando há texto.

Logo abaixo, a lista de sugestões, que aparece enquanto houver resultados, busca em andamento ou erro:

```jsx
          {(results.length > 0 || searching || searchError) && (
            <ul className="map-results" role="listbox">
              {searching && <li className="map-results-info">Buscando...</li>}
              {searchError && <li className="map-results-info error">{searchError}</li>}
              {results.map((result) => (
                <li key={result.id}>
                  <button type="button" onClick={() => chooseResult(result)}>
                    <strong>{result.name}</strong>
                    <span>{result.address}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
```

No CSS, a `.map-results` é uma caixa **flutuante** sob o campo: `position: absolute; top: calc(100% - 0.6rem); left: 1rem; right: 1rem; z-index: 10; max-height: 280px; overflow-y: auto` (e o `.map-search` é `position: relative`). Crie também `.map-search input` (com espaço à esquerda para a lupa), `.map-search-icon`, `.map-search-clear`, `.map-results button`, `strong`, `span` e `.map-results-info` (+ `.error`). Consulte o arquivo final.

Por fim, passe `searchResult={searchResult}` para o `<MapboxMap>`. Ele fica completo assim:

```jsx
        <MapboxMap
          places={places}
          selectedId={selectedId}
          onSelect={choosePlace}
          styleUrl={style.url}
          searchResult={searchResult}
          fitKey={fitKey}
        />
```

### 14.6 O marcador vermelho no mapa

No `MapboxMap.jsx`, adicione mais um ref junto dos outros:

```jsx
  const searchMarkerRef = useRef(null);
```

E o último efeito:

```jsx
  /* ---------- Resultado da busca: marcador diferente ---------- */
  useEffect(() => {
    const map = mapRef.current;
    searchMarkerRef.current?.remove();
    searchMarkerRef.current = null;
    if (!map || !searchResult) return;

    const popup = new mapboxgl.Popup({ offset: 30, closeButton: false, maxWidth: "260px" }).setDOMContent(
      popupContent(searchResult.name, searchResult.address)
    );
    searchMarkerRef.current = new mapboxgl.Marker({ color: "#e11d48" })
      .setLngLat(searchResult.coordinates)
      .setPopup(popup)
      .addTo(map)
      .togglePopup();
    map.flyTo({ center: searchResult.coordinates, zoom: 15, essential: true });
  }, [searchResult]);
```

- Primeiro remove o marcador vermelho anterior (se houver).
- `new mapboxgl.Marker({ color })`, **sem** `element`, usa o pino padrão do Mapbox, só que vermelho, para diferenciar das unidades.
- `.togglePopup()` já abre o popup, e `flyTo` voa até lá.

### ✅ Checkpoint 14

Digite **"Mineirão"** devagar: as sugestões só aparecem depois que você para de digitar (abra o DevTools → **Network** e veja que sai **uma** requisição, não oito). Clique na primeira sugestão: o mapa voa até o estádio e aparece um pino **vermelho** com o popup. Clique numa unidade da lista: o pino vermelho some. Clique no **X**: o campo é limpo.

---

## Peça 15 — `React.lazy` e `Suspense`: carregando sob demanda

O `mapbox-gl` sozinho tem cerca de **1,7 MB**. Do jeito que está, ele é baixado junto com o resto do site, e a página demora a aparecer. Vamos fazer o navegador baixar o mapa **só quando ele for aparecer**, em um arquivo separado.

### 15.1 Conceito

- `lazy(() => import("..."))` cria um componente "preguiçoso": o código dele só é baixado na primeira vez que ele for desenhado. O `import()` com parênteses é o **import dinâmico**, que o Vite transforma em um arquivo separado (*chunk*).
- `<Suspense fallback={...}>` mostra o `fallback` (ex.: "Carregando mapa...") enquanto o código preguiçoso está sendo baixado.

### 15.2 O `App.jsx` final

```jsx
import { lazy, Suspense } from "react";
import { SiMapbox } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";
import PLACES from "./data/places";

// lazy(): o mapbox-gl (~1,7 MB) só é baixado quando o mapa aparece na tela,
// e não junto com o resto do site
const MapExplorer = lazy(() => import("./components/MapExplorer/MapExplorer"));

function App() {
  return (
    <PageLayout
      icon={SiMapbox}
      brand="Mapbox API"
      title="Onde estou no mapa"
      description="Mapa interativo com o Mapbox GL JS: as unidades da PUC Minas com marcadores e popups, busca de endereços e troca de estilo."
    >
      <Suspense fallback={<p className="map-fallback">Carregando mapa...</p>}>
        <MapExplorer places={PLACES} />
      </Suspense>
    </PageLayout>
  );
}

export default App;
```

O `.map-fallback` é a classe que você criou no `index.css` na Peça 2.

> ⚠️ **Erro comum:** deixar também um `import MapExplorer from ...` normal no topo. Aí o Vite coloca o mapa no arquivo principal e o `lazy` não adianta nada.

### 15.3 O `vite.config.js`

Ao rodar `npm run build`, o Vite avisa quando algum arquivo passa de 500 KB. Como o chunk do mapa já está separado (e é grande por natureza), aumentamos o limite do aviso:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // O mapbox-gl sozinho tem ~1,7 MB. Ele já fica num arquivo separado (lazy
    // no App.jsx), então o aviso de "chunk grande" pode subir.
    chunkSizeWarningLimit: 2000,
  },
});
```

### ✅ Checkpoint 15

1. Rode `npm run build`: na lista de arquivos gerados em `dist/assets/`, aparece um `.js` **grande** separado (o do mapa) e um `index-....js` bem menor, sem o aviso de chunk grande.
2. Rode `npm run preview`, abra o DevTools → **Network** com a opção de rede lenta (*Slow 4G*) e recarregue: o cartão aparece primeiro, com **"Carregando mapa..."**, e o mapa chega logo depois.

---

## Peça 16 — Deploy na Vercel

Este projeto não tem servidor nem pasta `api/`: é um site **estático**. Qualquer hospedagem serviria, mas vamos usar a Vercel.

1. Suba o projeto para um repositório no GitHub (confira que o `.env.local` **não** foi junto).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. A Vercel detecta o preset **Vite**.
3. Abra **Environment Variables** e cadastre:

   | Key | Value |
   | --- | --- |
   | `VITE_MAPBOX_TOKEN` | `pk.SEU_TOKEN_AQUI` |

4. Clique em **Deploy**.
5. Copie o endereço do site (ex.: `https://seu-projeto.vercel.app`) e adicione-o às **URL restrictions** do token no painel do Mapbox.

Se o projeto já estava publicado: **Settings** → **Environment Variables** → adicione `VITE_MAPBOX_TOKEN` (marque **Production**, **Preview** e **Development**) → **Save** → **Deployments** → três pontinhos do último deploy → **Redeploy**.

> ⚠️ **Erro comum:** mudar o token na Vercel e não fazer **Redeploy**. Variáveis `VITE_` são **coladas no JavaScript durante o build**; mudar a variável não altera um build que já foi feito.

> ⚠️ **Erro comum:** o mapa funciona no `localhost` mas fica cinza na Vercel, com erro 401/403. Você restringiu o token por URL e esqueceu de adicionar o endereço da Vercel.

### ✅ Checkpoint 16

Abra `https://seu-projeto.vercel.app`: o mapa carrega, a lista, a busca e os estilos funcionam. 🎉

---

## 🧪 Teste final / checklist

- [ ] O cartão abre com a faixa azul e, por um instante, "Carregando mapa...".
- [ ] O mapa mostra BH e região com nomes em português.
- [ ] Há controles de zoom, bússola, tela cheia, localização e escala.
- [ ] Os 7 pinos azuis estão numerados na mesma ordem da lista.
- [ ] Clicar num item da lista voa até o lugar, destaca o pino e abre o popup.
- [ ] Clicar num pino destaca o item na lista.
- [ ] "Ver todas" enquadra todos os pinos e desfaz a seleção.
- [ ] Os 5 estilos funcionam e os pinos não somem ao trocar.
- [ ] A busca só dispara depois de parar de digitar (uma requisição no Network).
- [ ] Escolher um resultado mostra o pino vermelho com popup.
- [ ] Sem o `.env.local`, aparece o passo a passo "Configure o token do Mapbox".
- [ ] No celular (DevTools → modo responsivo), a lista vira uma fileira acima do mapa.
- [ ] `npm run build` termina sem avisos e com o mapa num arquivo separado.
- [ ] O token está restrito por URL e o site publicado funciona.

---

## 🚀 Desafios para ir além

1. **Seu mapa pessoal:** troque `places.js` pelos lugares da **sua** história (escola, estágio, viagens) e mude o título "Unidades PUC Minas".
2. **Filtro por cidade:** adicione botões "Todas / Belo Horizonte / Contagem / ..." que filtram a lista e os pinos (dica: filtre o array antes de passar como `places`, e use `useMemo` para não recriar os marcadores à toa).
3. **Navegação por teclado na busca:** use as setas ↑/↓ para percorrer as sugestões e **Enter** para escolher.
4. **Rota até a unidade:** com a [Directions API](https://docs.mapbox.com/api/navigation/directions/), desenhe uma linha da sua localização até o lugar escolhido (`map.addSource` + `map.addLayer`). Lembre que trocar o estilo apaga camadas: será preciso redesenhá-la no evento `style.load`.
5. **Lembrar o estilo:** salve o `styleId` no `localStorage` para o mapa abrir com o último estilo usado.
6. **Fotos no popup:** acrescente um campo `photo` aos lugares e mostre a imagem no popup (crie o `<img>` com `document.createElement`, mantendo a abordagem sem HTML em texto).

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela (JSX); a peça de LEGO do React. |
| **Props** | Dados que um componente recebe de quem o usa. |
| **children** | O que foi colocado entre as tags do componente. |
| **Estado (`useState`)** | Valor que, ao mudar, faz o React redesenhar o componente. |
| **Levantar o estado** | Colocar o estado no pai comum de dois componentes que precisam dele. |
| **`useEffect`** | Roda código depois do desenho e quando as dependências mudam; pode devolver uma limpeza. |
| **`useRef`** | Caixinha que guarda um valor ou elemento entre desenhos, sem redesenhar. |
| **Regra dos hooks** | Hooks sempre no topo do componente, na mesma ordem, nunca depois de um `return` condicional. |
| **Variável de ambiente** | Configuração fora do código; no Vite, só as `VITE_*` chegam ao navegador. |
| **Token público (`pk.`)** | Chave feita para o navegador, protegida por restrição de URL. |
| **Token secreto (`sk.`)** | Chave que nunca pode ir para o front-end. |
| **WebGL** | Tecnologia que desenha gráficos usando a placa de vídeo. |
| **[lng, lat]** | Ordem das coordenadas no Mapbox: longitude primeiro. |
| **Geocoding** | Transformar texto (endereço, nome) em coordenadas. |
| **Debounce** | Esperar a pessoa parar de digitar antes de agir. |
| **`AbortController`** | "Botão de cancelar" para um `fetch`. |
| **`React.lazy` / `Suspense`** | Baixar um componente só quando ele for aparecer, mostrando um aviso enquanto isso. |
| **XSS** | Ataque em que um texto malicioso vira código na página; evitado com `textContent`. |

Documentação oficial:

- React: [react.dev/learn](https://react.dev/learn) · [useEffect](https://react.dev/reference/react/useEffect) · [useRef](https://react.dev/reference/react/useRef) · [lazy](https://react.dev/reference/react/lazy) · [Regras dos hooks](https://react.dev/reference/rules/rules-of-hooks)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · [Variáveis de ambiente](https://vite.dev/guide/env-and-mode)
- Mapbox GL JS: [docs.mapbox.com/mapbox-gl-js](https://docs.mapbox.com/mapbox-gl-js/guides/) · [Referência da API](https://docs.mapbox.com/mapbox-gl-js/api/) · [Estilos prontos](https://docs.mapbox.com/api/maps/styles/)
- Geocoding API v6: [docs.mapbox.com/api/search/geocoding](https://docs.mapbox.com/api/search/geocoding/)
- Tokens do Mapbox: [docs.mapbox.com/help/glossary/access-token](https://docs.mapbox.com/help/glossary/access-token/)
- Vercel: [Variáveis de ambiente](https://vercel.com/docs/environment-variables)
- MDN: [Fetch API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API) · [URLSearchParams](https://developer.mozilla.org/pt-BR/docs/Web/API/URLSearchParams) · [AbortController](https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController)
- react-icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
