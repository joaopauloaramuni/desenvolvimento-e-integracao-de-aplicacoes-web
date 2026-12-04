# 🧱 Tutorial: construindo o LocationIQAPI passo a passo

> Neste tutorial você vai construir, peça por peça, um explorador de mapas em React: busca de endereços com autocomplete, endereço de qualquer ponto clicado, fuso horário, lugares por perto e rotas de carro, a pé ou de bicicleta, tudo usando a API do **LocationIQ** sobre um mapa do **OpenStreetMap** desenhado pelo **MapLibre GL JS**.

Pense neste projeto como uma caixa de **LEGO**. Você não vai receber o castelo montado: vai pegar uma peça, entender para que ela serve, encaixar, conferir que ficou firme e só então pegar a próxima. No final, o seu projeto vai ser igualzinho ao que está nesta pasta.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e organizar as pastas como um projeto profissional.
- O que são **componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`) e **referências** (`useRef`).
- Guardar configurações em **variáveis de ambiente** (`.env.local`) e entender quando uma chave pode ou não ir para o navegador.
- Chamar uma **API REST** com `fetch` e `async/await`, tratar erros HTTP e cancelar requisições com `AbortController`.
- Respeitar o **limite de requisições** de uma API (2 por segundo) com uma fila de Promises.
- Fazer **debounce** (esperar a pessoa parar de digitar antes de buscar).
- Integrar uma biblioteca que **não é React** (o MapLibre) dentro de um componente React.
- Carregar uma parte pesada do site só quando ela é necessária, com `React.lazy` e `Suspense`.
- Publicar o projeto na **Vercel**.

---

## 🧰 Pré-requisitos

| Você precisa de | Como conseguir |
| --- | --- |
| **Node.js 20 ou mais novo** | Baixe a versão LTS em [nodejs.org](https://nodejs.org/). Confira com `node -v` no terminal. |
| **Um editor de código** | O [VS Code](https://code.visualstudio.com/) é ótimo. |
| **Conta gratuita no LocationIQ** | Em [my.locationiq.com](https://my.locationiq.com/). Não pede cartão de crédito. |
| **Token de acesso do LocationIQ** | Depois de confirmar o e-mail, abra **Access Tokens** no painel. Já existe um token que começa com `pk.`. Copie-o. |
| HTML, CSS e JavaScript básicos | Saber o que é uma função, um array, um objeto e um `import`. |

> 💡 **Dica de segurança (recomendado):** no painel do LocationIQ, clique em **Create Access Token**, dê o nome `portfolio` e, em **HTTP Referrers**, adicione `http://localhost:5173` (e depois o endereço do seu site na Vercel). Assim, mesmo que alguém copie o seu token, ele não funciona em outro site.

---

## 🗺️ Mapa das peças

Estas são as peças, na ordem em que você vai encaixá-las:

```text
Peça 1  → Projeto Vite do zero + dependências
Peça 2  → Estilo global (index.css) e a "moldura" da página (PageLayout + logo)
Peça 3  → Variável de ambiente e arquivo de configuração (locationIqConfig.js)
Peça 4  → Seus lugares (data/places.js)
Peça 5  → O mapa: componente LiqMap com MapLibre
Peça 6  → O serviço da API: requisição base, fila de 2/s e tratamento de erros
Peça 7  → Funções de formatação (utils/format.js)
Peça 8  → O "cérebro": LocationExplorer com as abas e o estado
Peça 9  → Aba Buscar (Autocomplete + Search, com debounce)
Peça 10 → Aba Ponto (Reverse + Timezone + Static Map)
Peça 11 → Aba Perto (Nearby)
Peça 12 → Aba Rota (Directions + linha no mapa)
Peça 13 → Painel de requisições + saldo do dia (RequestLog)
Peça 14 → Tela "falta o token" (TokenMissing)
Peça 15 → Carregamento sob demanda (React.lazy) e ajustes do Vite
Peça 16 → Deploy na Vercel
```

E esta é a árvore de pastas que você terá no final:

```text
LocationIQAPI/
├── public/
│   └── favicon.png
├── scripts/
│   └── capturar-telas.mjs          (opcional: tira prints com Playwright)
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/             PageLayout.jsx + PageLayout.css
│   │   ├── LocationIqLogo/         LocationIqLogo.jsx
│   │   ├── LiqMap/                 LiqMap.jsx + LiqMap.css
│   │   └── LocationExplorer/
│   │       ├── LocationExplorer.jsx
│   │       ├── SearchPanel.jsx
│   │       ├── PointPanel.jsx
│   │       ├── NearbyPanel.jsx
│   │       ├── RoutePanel.jsx
│   │       ├── RequestLog.jsx
│   │       ├── TokenMissing.jsx
│   │       └── LocationExplorer.css
│   ├── config/locationIqConfig.js
│   ├── data/places.js
│   ├── services/locationIqService.js
│   ├── utils/format.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local                     (só na sua máquina, nunca vai para o GitHub)
├── index.html
├── package.json
└── vite.config.js
```

> 🤔 **Por que tantas pastas?** Cada pasta tem uma responsabilidade: `components` desenha a tela, `services` conversa com a API, `config` guarda constantes, `utils` tem funções auxiliares, `data` tem dados fixos. Quando algo quebrar, você sabe exatamente onde procurar.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end muito rápido. Abra o terminal na pasta onde quer criar o projeto e rode:

```bash
npm create vite@latest LocationIQAPI -- --template react
cd LocationIQAPI
npm install
```

- `npm create vite@latest` baixa o criador de projetos do Vite.
- `--template react` diz que queremos React com JavaScript (sem TypeScript).
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

### 1.2 Limpando o template

O template vem com um contador de exemplo. Apague o que não vamos usar:

- Apague `src/App.css` e a pasta `src/assets` inteira (vamos recriá-la).
- Apague o conteúdo de `src/index.css` (vamos reescrevê-lo na Peça 2).

Deixe o `src/App.jsx` bem simples por enquanto:

```jsx
function App() {
  return <h1>LocationIQ API</h1>;
}

export default App;
```

E confira o `src/main.jsx` (ele já vem quase assim):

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

- `createRoot(...)` pega a `<div id="root">` do `index.html` e diz ao React: "a partir daqui, quem manda é você".
- `<StrictMode>` é um "modo rigoroso" que só funciona em desenvolvimento: ele roda alguns efeitos **duas vezes** de propósito, para revelar bugs. Guarde isso, vai ser importante no mapa.

> 🧩 **Conceito: componente.** Um componente React é uma **função que devolve HTML** (na verdade JSX, um HTML dentro do JavaScript). `App` é um componente. Componentes são as peças de LEGO da interface: você monta componentes grandes encaixando componentes menores.

### 1.3 Instalando as dependências do projeto

```bash
npm install maplibre-gl react-icons
npm install -D playwright@1.64.1
```

| Pacote | Para que serve |
| --- | --- |
| `react` e `react-dom` | Já vieram com o template. O React cria a interface; o React DOM a coloca no navegador. |
| `maplibre-gl` | Biblioteca de código aberto que **desenha mapas vetoriais** no navegador usando WebGL. É ela que mostra os "blocos" (tiles) do LocationIQ. |
| `react-icons` | Milhares de ícones prontos como componentes React (vamos usar os da família `fi`, Feather Icons). |
| `playwright` (dev, opcional) | Abre um navegador automático para tirar prints da tela. Só é usado pelo script `scripts/capturar-telas.mjs`. Pode pular se quiser. |

O template atual do Vite já traz o **oxlint** (um verificador de código) e o `@vitejs/plugin-react`. No final, a parte importante do seu `package.json` deve ficar parecida com esta:

```json
{
  "name": "locationiq-api",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview",
    "capturas:instalar": "playwright install chromium",
    "capturas": "node scripts/capturar-telas.mjs"
  },
  "dependencies": {
    "maplibre-gl": "^6.11.2",
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-icons": "^5.7.0"
  }
}
```

> 🤔 **Por que `dependencies` e `devDependencies`?** `dependencies` vão para o site final (o navegador do usuário precisa delas). `devDependencies` (`-D`) só ajudam você enquanto programa: Vite, linter, Playwright.

### 1.4 Ajustando o `index.html`

Troque o idioma, o título e adicione a fonte Montserrat do Google Fonts:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>LocationIQ API - React</title>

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

Coloque um `favicon.png` na pasta `public/`. Tudo que está em `public/` é servido na raiz do site (por isso o caminho é `/favicon.png`).

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver apenas o título **LocationIQ API** numa página em branco. A primeira peça encaixou!

---

## Peça 2 — Estilo global e a moldura da página

### 2.1 O `index.css` com variáveis CSS

Em `src/index.css`, comece com um reset e as **variáveis CSS** (cores reutilizáveis):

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

> 🤔 **Por que variáveis?** Se um dia o azul da marca mudar, você troca **uma linha** em `:root` e o site inteiro muda junto. Em qualquer CSS você usa assim: `color: var(--brand);`.

Depois adicione o `body` centralizado com a fonte Montserrat e um fundo com gradientes suaves, o `#root` ocupando a largura toda, `input, button, select, textarea { font-family: inherit; }` (para os campos herdarem a fonte) e a classe `.map-fallback` (texto cinza centralizado que aparece enquanto o mapa carrega). Consulte o `src/index.css` final no repositório para os detalhes visuais.

### 2.2 A logo da PUC e o componente `PageLayout`

Crie `src/assets/images/` e coloque lá o arquivo `pucminas-logo.png`.

Agora crie `src/components/PageLayout/PageLayout.jsx`. Este componente é a **moldura** do site: uma faixa azul no topo, um título, e um espaço para o conteúdo.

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

> 🧩 **Conceito: props.** Props são os **parâmetros** de um componente, como os atributos de uma tag HTML. Quando alguém escreve `<PageLayout brand="LocationIQ API" />`, a função recebe `{ brand: "LocationIQ API" }`. Aqui usamos **desestruturação** (`{ icon: Icon, brand, ... }`) para pegar cada prop direto numa variável.

> 🤔 **Por que `icon: Icon` com letra maiúscula?** No JSX, `<icon />` minúsculo seria tratado como uma tag HTML desconhecida. Renomeando para `Icon`, o React entende que é um **componente** e o desenha.

Continue o componente com o título e o conteúdo:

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

- `{description && <p>...}`: se `description` existir, desenha o parágrafo; se não, não desenha nada. É o jeito React de fazer um `if` dentro do HTML.
- `children` é uma prop especial: é **tudo que você coloca entre a tag de abertura e a de fechamento** (`<PageLayout> aqui dentro </PageLayout>`).

Crie `PageLayout.css` com as classes `.page-container` (o cartão branco central, com borda arredondada e sombra), `.page-hero` (faixa com gradiente azul), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. Consulte o arquivo final para os detalhes.

### 2.3 A logo do projeto em SVG

Crie `src/components/LocationIqLogo/LocationIqLogo.jsx`. É um pino de localização desenhado em SVG:

```jsx
const LocationIqLogo = ({ className, ...props }) => (
  <svg viewBox="0 0 64 64" className={className} role="img" aria-label="LocationIQ" fill="currentColor" {...props}>
    <ellipse cx="32" cy="57" rx="15" ry="4.2" fill="none" stroke="currentColor" strokeWidth="2.2" opacity="0.55" />
    <path
      fillRule="evenodd"
      d="M32 57C24.5 47.5 13 37.5 13 25.5a19 19 0 0 1 38 0C51 37.5 39.5 47.5 32 57Z
         M32 15a10.5 10.5 0 1 0 0 21a10.5 10.5 0 1 0 0-21Z
         M32 21a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9Z"
    />
    {/* + quatro <rect> pequenos fazendo a "mira" (veja o arquivo final) */}
  </svg>
);

export default LocationIqLogo;
```

> 🤔 **Por que `currentColor`?** O SVG pinta com a **cor do texto** de onde ele está. Na faixa azul o texto é branco, então a logo fica branca sem precisar de nenhum CSS extra. E como ele recebe `className` igual aos ícones do `react-icons`, encaixa direto na prop `icon` do `PageLayout`.

> ⚠️ **Erro comum:** em JSX os atributos SVG com hífen viram camelCase: `stroke-width` vira `strokeWidth`, `fill-rule` vira `fillRule`.

### 2.4 Usando a moldura no `App.jsx`

```jsx
import LocationIqLogo from "./components/LocationIqLogo/LocationIqLogo";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={LocationIqLogo}
      brand="LocationIQ API"
      title="Endereços, lugares e rotas"
      description="Busca com autocomplete, endereço de qualquer ponto do mapa, fuso horário, lugares por perto e rotas, tudo com a API do LocationIQ sobre o mapa do OpenStreetMap."
    >
      <p>O mapa vai aparecer aqui.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 2

Com `npm run dev` rodando, a página agora tem um cartão com a faixa azul, a logo da PUC, o pino do LocationIQ, o título e o texto "O mapa vai aparecer aqui.".

---

## Peça 3 — Variável de ambiente e configuração

### 3.1 O que é uma variável de ambiente?

É um valor que **fica fora do código**, num arquivo que não vai para o GitHub. Serve para guardar coisas que mudam de máquina para máquina ou que não devem ficar públicas no repositório, como tokens.

Crie o arquivo **`.env.example`** (este vai para o GitHub, como modelo):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# Aqui o prefixo VITE_ é necessário: o token público (pk.) é usado pelo mapa e pelas buscas no navegador.
VITE_LOCATIONIQ_TOKEN=
```

Agora copie para o arquivo real e cole o **seu** token:

```bash
cp .env.example .env.local
```

```properties
VITE_LOCATIONIQ_TOKEN=SUA_CHAVE_AQUI
```

(troque `SUA_CHAVE_AQUI` pelo token `pk.` que você copiou do painel do LocationIQ).

Confira que o `.gitignore` criado pelo template do Vite tem a linha `*.local` (se não tiver, adicione). Ela garante que o `.env.local` nunca seja enviado ao GitHub.

> 🤔 **Por que o prefixo `VITE_`?** O Vite só deixa o navegador enxergar variáveis que começam com `VITE_`. Ele **copia o valor para dentro do JavaScript final**. Em outros projetos da disciplina (WakaTime, GitHub, Gemini) as chaves são **secretas** e ficam só no servidor, sem `VITE_`. Aqui é diferente: o próprio mapa, rodando no navegador, precisa do token para baixar os blocos. Por isso o token do LocationIQ é "público" (`pk.` = *public key*) e a proteção é a **restrição por HTTP Referrer** que você configurou no painel.

> ⚠️ **Erro comum:** mudar o `.env.local` e não reiniciar o `npm run dev`. O Vite só lê esse arquivo quando inicia. Pare (Ctrl+C) e rode de novo.

### 3.2 O arquivo de configuração

Crie `src/config/locationIqConfig.js`. Ele junta **todas as constantes** do projeto num só lugar:

```js
const LOCATIONIQ_CONFIG = {
  TOKEN: import.meta.env.VITE_LOCATIONIQ_TOKEN,

  // Região dos servidores: "us1" (EUA) ou "eu1" (Europa)
  API_URL: "https://us1.locationiq.com/v1",
  AUTOCOMPLETE_URL: "https://api.locationiq.com/v1/autocomplete",
  STATIC_MAP_URL: "https://maps.locationiq.com/v3/staticmap",
  TILES_URL: "https://tiles.locationiq.com/v3",
```

- `import.meta.env.VITE_LOCATIONIQ_TOKEN` é como você lê a variável de ambiente no Vite.
- Repare que o autocomplete, o mapa estático e os blocos do mapa ficam em **endereços diferentes** da API principal.

Continue com a posição inicial do mapa e o idioma:

```js
  // Posição inicial: [longitude, latitude] (o MapLibre usa lng antes de lat!)
  CENTER: [-44.06, -19.93],
  ZOOM: 10.2,

  LANGUAGE: "pt-BR",
  COUNTRY: "br",

  // Plano gratuito: 2 requisições por segundo
  MIN_INTERVAL_MS: 550,
```

> ⚠️ **Erro comum (e muito comum!):** o Google Maps mostra `latitude, longitude`. O MapLibre (e o padrão GeoJSON) usa **`[longitude, latitude]`**. Se o seu ponto aparecer no meio do oceano, provavelmente você inverteu.

Por fim, as listas de opções que a interface vai mostrar:

```js
  STYLES: [
    { id: "streets", label: "Ruas" },
    { id: "light", label: "Claro" },
    { id: "dark", label: "Escuro" },
  ],

  PROFILES: [
    { id: "driving", label: "Carro" },
    { id: "walking", label: "A pé" },
    { id: "cycling", label: "Bicicleta" },
  ],

  NEARBY_TAGS: [
    { id: "restaurant", label: "Restaurantes" },
    { id: "cafe", label: "Cafés" },
    { id: "pharmacy", label: "Farmácias" },
    { id: "hospital", label: "Hospitais" },
    { id: "atm", label: "Caixas eletrônicos" },
    { id: "fuel", label: "Postos" },
    { id: "parking", label: "Estacionamentos" },
    { id: "school", label: "Escolas" },
  ],
  NEARBY_RADIUS: [500, 1000, 2000, 5000],
};

export const styleUrl = (id) => `${LOCATIONIQ_CONFIG.TILES_URL}/${id}/vector.json?key=${LOCATIONIQ_CONFIG.TOKEN}`;

export default LOCATIONIQ_CONFIG;
```

- `styleUrl("dark")` monta a URL do "estilo" do mapa escuro. O estilo é um JSON que diz ao MapLibre de onde baixar os blocos e com que cores pintar ruas, rios, parques...
- O `id` de cada opção é o valor que a **API** entende; o `label` é o texto que o **usuário** vê.

> 🤔 **Por que um arquivo de config?** Se você quiser usar o servidor europeu, mudar o centro do mapa para a sua cidade ou adicionar a categoria "bares", muda **só aqui**, sem caçar valores espalhados pelos componentes.

### ✅ Checkpoint 3

Para testar se o Vite está lendo a variável, coloque temporariamente no `App.jsx`:

```jsx
import LOCATIONIQ_CONFIG from "./config/locationIqConfig";
console.log("Token carregado?", Boolean(LOCATIONIQ_CONFIG.TOKEN));
```

Abra o console do navegador (F12). Deve aparecer `Token carregado? true`. Depois **apague** esse `console.log`.

---

## Peça 4 — Os seus lugares

Crie `src/data/places.js`. São os pontos fixos que aparecem numerados no mapa (as unidades da PUC Minas, mas você pode trocar pelos seus):

```js
// coordinates → [longitude, latitude] (o MapLibre usa lng ANTES de lat!)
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
  // ...São Gabriel, Barreiro, Contagem, Betim e Poços de Caldas
];

export default PLACES;
```

Cada lugar tem um `id` único (o React vai precisar dele para listas), um nome, cidade, endereço e coordenadas. Consulte o arquivo final para os sete lugares completos.

> 🤔 **Por que separar os dados?** O componente que desenha o mapa não precisa saber *quais* lugares existem; ele só recebe uma lista. Assim você reaproveita o mesmo mapa com outros dados.

### ✅ Checkpoint 4

Ainda não há nada novo na tela, mas `npm run dev` deve continuar rodando sem erros no terminal.

---

## Peça 5 — O mapa: componente `LiqMap`

Esta é a peça mais interessante do ponto de vista de React. O **MapLibre não é um componente React**: é uma biblioteca JavaScript "comum" que desenha dentro de um `<div>` que você entrega a ela. O nosso trabalho é fazer a ponte entre os dois mundos.

### 5.1 Importações e o Web Worker

Crie `src/components/LiqMap/LiqMap.jsx`:

```jsx
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef } from "react";
import LOCATIONIQ_CONFIG, { styleUrl } from "../../config/locationIqConfig";
import "./LiqMap.css";

maplibregl.setWorkerUrl(workerUrl);
```

- O CSS do MapLibre estiliza os botões de zoom, popups e a atribuição.
- O MapLibre 6 faz o trabalho pesado num **Web Worker** (um "ajudante" que roda em paralelo, sem travar a página). O sufixo `?worker&url` pede ao Vite: "empacote esse arquivo como worker e me dê a URL dele".

### 5.2 Criando o mapa uma única vez

```jsx
export default function LiqMap({
  styleId = LOCATIONIQ_CONFIG.STYLES[0].id,
  places = [],
  selectedPlaceId = null,
  onSelectPlace,
  point = null,
  pois = [],
  route = null,
  routeEnds = [],
  focus = null,
  onMapClick,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const styleRef = useRef(styleId);
  const routeRef = useRef(route);
  const placeMarkersRef = useRef(new Map());
  const callbacksRef = useRef({ onSelectPlace, onMapClick });
```

> 🧩 **Conceito: `useRef`.** Um *ref* é uma "caixinha" que guarda um valor entre uma renderização e outra **sem fazer a tela redesenhar** quando ele muda. Serve para dois usos aqui:
> 1. `containerRef` aponta para o `<div>` real do HTML (via `ref={containerRef}`).
> 2. `mapRef` guarda o objeto do mapa, que precisa sobreviver às renderizações.

Agora o efeito que cria o mapa:

```jsx
  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl(styleRef.current),
      center: LOCATIONIQ_CONFIG.CENTER,
      zoom: LOCATIONIQ_CONFIG.ZOOM,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    map.addControl(new maplibregl.FullscreenControl(), "top-right");
    map.addControl(
      new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }),
      "top-right"
    );
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

    map.on("click", (event) => callbacksRef.current.onMapClick?.([event.lngLat.lng, event.lngLat.lat]));
    map.on("style.load", () => drawRoute(map, routeRef.current));

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="liq-map" />;
}
```

> 🧩 **Conceito: `useEffect`.** É o lugar para código que tem **efeitos colaterais**: falar com o mundo fora do React (APIs, bibliotecas, timers). Ele roda **depois** que o componente aparece na tela. O array no final (`[]`) é a lista de dependências: vazio significa "rode só uma vez, quando o componente nascer". A função devolvida (`return () => {...}`) é a **limpeza**: roda quando o componente sai da tela.

> 🤔 **Por que a limpeza `map.remove()` é tão importante?** Lembra do `StrictMode` que roda efeitos duas vezes? Sem a limpeza, você criaria **dois mapas** no mesmo `<div>`. E cada mapa ocupa memória de vídeo (WebGL). A limpeza garante que só sobra um.

> 🤔 **Por que `callbacksRef`?** O mapa é criado uma vez só, mas as funções `onMapClick` e `onSelectPlace` que o pai envia podem mudar a cada renderização. Se o listener de clique guardasse a função antiga, ele leria um estado velho. Por isso guardamos sempre a versão mais nova num ref:

```jsx
  useEffect(() => {
    callbacksRef.current = { onSelectPlace, onMapClick };
  }, [onSelectPlace, onMapClick]);
```

### 5.3 O CSS do mapa

Em `LiqMap.css`, o essencial é dar **altura** ao container:

```css
.liq-map {
  width: 100%;
  height: 100%;
  min-height: 420px;
}
```

> ⚠️ **Erro comum:** esquecer a altura. Um `<div>` vazio tem altura zero, e o mapa "some". O MapLibre desenha no tamanho do container.

No mesmo arquivo crie também as classes dos marcadores: `.liq-marker`, `.liq-marker-pin` (uma gota girada 45°), `.liq-marker.active`, `.liq-marker-point` (vermelho), `.liq-marker-origin` e `.liq-marker-destination` (A e B), `.liq-poi` (bolinha azul) e `.liq-popup`. Consulte o arquivo final para os detalhes visuais.

### 5.4 Teste rápido do mapa

Mostre o mapa no `App.jsx` no lugar do parágrafo provisório:

```jsx
import LiqMap from "./components/LiqMap/LiqMap";
// ...
<LiqMap />
```

### ✅ Checkpoint 5

Você deve ver um mapa da região de Belo Horizonte, com botões de zoom, tela cheia e "minha localização" à direita, e uma escala embaixo à esquerda. Arraste e dê zoom com a rodinha do mouse. Se aparecer um retângulo cinza, confira o token e a restrição de HTTP Referrer.

### 5.5 Marcadores e popups

Os marcadores do MapLibre são elementos HTML criados **à mão** (fora do React). Crie, no topo do arquivo, uma função auxiliar para montar o conteúdo do popup:

```jsx
function popupContent(title, subtitle) {
  const box = document.createElement("div");
  box.className = "liq-popup";
  const strong = document.createElement("strong");
  strong.textContent = title;
  box.append(strong);
  if (subtitle) {
    const span = document.createElement("span");
    span.textContent = subtitle;
    box.append(span);
  }
  return box;
}

const popup = (title, subtitle, offset = 22) =>
  new maplibregl.Popup({ offset, closeButton: false, maxWidth: "260px" }).setDOMContent(popupContent(title, subtitle));
```

> 🤔 **Por que `textContent` e não `innerHTML`?** O nome de um lugar vem da API. Se alguém cadastrasse um lugar chamado `<img src=x onerror=alert(1)>` no OpenStreetMap e você usasse `innerHTML`, esse código rodaria no seu site (isso se chama **XSS**). Com `textContent`, tudo vira texto puro.

E a função que cria o elemento do pino (`pinElement`): um `<button>` com um `<span class="liq-marker-pin">` dentro, e outro `<span>` com o número ou a letra. O pino girado fica num `<span>` interno porque o MapLibre usa a propriedade `transform` do próprio elemento para posicioná-lo. Veja a função `pinElement(className, label, text)` no arquivo final.

Agora, um efeito para os lugares numerados:

```jsx
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const markers = placeMarkersRef.current;

    places.forEach((place, index) => {
      const element = pinElement("liq-marker", place.name, String(index + 1));
      element.addEventListener("click", (event) => {
        event.stopPropagation(); // não conta como clique no mapa
        callbacksRef.current.onSelectPlace?.(place.id);
      });
      const marker = new maplibregl.Marker({ element, anchor: "bottom" })
        .setLngLat(place.coordinates)
        .setPopup(popup(place.name, `${place.address} · ${place.city}`))
        .addTo(map);
      markers.set(place.id, { marker, element });
    });

    return () => {
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
    };
  }, [places]);
```

- `anchor: "bottom"` faz a **ponta** do pino ficar exatamente sobre a coordenada.
- `event.stopPropagation()` impede que o clique no pino "vaze" para o mapa (senão também dispararia o clique no mapa).
- Guardamos cada marcador num `Map` (estrutura chave → valor do JavaScript) para conseguir destacá-lo depois pelo `id`.

Um segundo efeito destaca o lugar selecionado e abre seu popup sempre que `selectedPlaceId` muda:

```jsx
  useEffect(() => {
    placeMarkersRef.current.forEach(({ marker, element }, id) => {
      const active = id === selectedPlaceId;
      element.classList.toggle("active", active);
      const placePopup = marker.getPopup();
      if (active && !placePopup.isOpen()) marker.togglePopup();
      if (!active && placePopup.isOpen()) placePopup.remove();
    });
  }, [selectedPlaceId]);
```

Seguindo o mesmo padrão, crie os efeitos para:

- **`point`** (pino vermelho, classe `liq-marker liq-marker-point`, popup aberto com `.togglePopup()`), dependência `[point]`;
- **`pois`** (bolinhas `liq-poi` com popup de `offset` 12), dependência `[pois]`;
- **`routeEnds`** (pinos A e B, classe `liq-marker liq-marker-${end.role}`), dependência `[routeEnds]`.

Todos seguem a mesma receita: **criar os marcadores no efeito e removê-los na limpeza**. Quando a prop muda, o React roda a limpeza (apaga os antigos) e o efeito de novo (cria os novos).

> 🧩 **O padrão "prop vira chamada de método":** essa é a ideia central para usar qualquer biblioteca não-React. O React guarda o estado; cada `useEffect` observa uma prop e traduz a mudança numa chamada da biblioteca.

### 5.6 Estilo do mapa e câmera

Trocar o estilo (ruas, claro, escuro):

```jsx
  useEffect(() => {
    const map = mapRef.current;
    if (!map || styleRef.current === styleId) return;
    styleRef.current = styleId;
    map.setStyle(styleUrl(styleId), { diff: false });
  }, [styleId]);
```

Mover a câmera: a prop `focus` pode ser `{ center, zoom }` (voar até um ponto) ou `{ bounds: [...] }` (enquadrar vários pontos):

```jsx
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focus) return;
    if (focus.bounds?.length) {
      const bounds = new maplibregl.LngLatBounds();
      focus.bounds.forEach((coordinates) => bounds.extend(coordinates));
      map.fitBounds(bounds, { padding: 60, maxZoom: focus.maxZoom ?? 15 });
    } else if (focus.center) {
      map.flyTo({ center: focus.center, zoom: focus.zoom ?? 15, essential: true });
    }
  }, [focus]);
```

### 5.7 A linha da rota

A rota é desenhada como uma **camada** (layer) do mapa, a partir de uma **fonte** (source) GeoJSON. Crie a função `drawRoute` fora do componente:

```jsx
const ROUTE_SOURCE = "liq-route";

function drawRoute(map, route) {
  if (!map.isStyleLoaded()) return;
  if (map.getLayer(`${ROUTE_SOURCE}-line`)) map.removeLayer(`${ROUTE_SOURCE}-line`);
  if (map.getLayer(`${ROUTE_SOURCE}-casing`)) map.removeLayer(`${ROUTE_SOURCE}-casing`);
  if (map.getSource(ROUTE_SOURCE)) map.removeSource(ROUTE_SOURCE);
  if (!route) return;

  map.addSource(ROUTE_SOURCE, { type: "geojson", data: { type: "Feature", geometry: route.geometry } });
  const layout = { "line-join": "round", "line-cap": "round" };
  map.addLayer({ id: `${ROUTE_SOURCE}-casing`, type: "line", source: ROUTE_SOURCE, layout,
    paint: { "line-color": "#00334f", "line-width": 9, "line-opacity": 0.35 } });
  map.addLayer({ id: `${ROUTE_SOURCE}-line`, type: "line", source: ROUTE_SOURCE, layout,
    paint: { "line-color": "#0a6ea6", "line-width": 5 } });
}
```

E o efeito que a chama:

```jsx
  useEffect(() => {
    const map = mapRef.current;
    routeRef.current = route;
    if (map) drawRoute(map, route);
  }, [route]);
```

> 🤔 **Por que duas camadas?** A primeira (`casing`) é uma linha grossa e escura semitransparente; a segunda, mais fina e azul, fica por cima. O resultado é uma linha com "contorno", que se destaca em qualquer estilo de mapa.

> ⚠️ **Erro comum:** trocar o estilo e a rota sumir. O `setStyle` apaga todas as camadas que você adicionou. Por isso, na criação do mapa, registramos `map.on("style.load", () => drawRoute(map, routeRef.current))`: sempre que um estilo termina de carregar, a rota é redesenhada a partir do `routeRef`.

### ✅ Checkpoint 5b

Passe os lugares para o mapa no `App.jsx`:

```jsx
import PLACES from "./data/places";
// ...
<LiqMap places={PLACES} />
```

Os sete pinos numerados devem aparecer. Clicar num pino abre um popup com nome e endereço.

---

## Peça 6 — O serviço da API

Agora vamos criar o arquivo que **conversa com o LocationIQ**: `src/services/locationIqService.js`. Os componentes nunca chamam `fetch` diretamente; eles chamam funções daqui, como `search("Praça da Liberdade")`.

> 🧩 **Conceito: API REST.** É um servidor que responde a URLs. Você pede `GET https://us1.locationiq.com/v1/reverse?lat=...&lon=...&key=...` e ele responde com um **JSON** (texto em formato de objeto JavaScript) contendo o endereço.

### 6.1 A fila: no máximo 2 requisições por segundo

O plano gratuito aceita 2 requisições por segundo. Se você mandar mais, recebe o erro **429 (Too Many Requests)**. Vamos criar uma fila:

```js
import LOCATIONIQ_CONFIG from "../config/locationIqConfig";

const { TOKEN, API_URL, AUTOCOMPLETE_URL, STATIC_MAP_URL, LANGUAGE, COUNTRY, MIN_INTERVAL_MS } = LOCATIONIQ_CONFIG;

let queue = Promise.resolve();
let lastCall = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function waitTurn() {
  const turn = queue.then(async () => {
    const wait = lastCall + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
  });
  queue = turn;
  return turn;
}
```

> 🧩 **Conceito: Promise e `async/await`.** Uma *Promise* é uma "promessa de um valor futuro" (como a senha de uma fila de padaria). `await` significa "espere essa promessa terminar antes de continuar". Uma função `async` pode usar `await` e sempre devolve uma Promise.

> 🤔 **Como a fila funciona?** `queue` é sempre a "última senha" distribuída. Cada nova chamada se encaixa **depois** dela (`queue.then(...)`), calcula quanto falta para completar 550 ms desde a última requisição e dorme esse tempo. Assim as requisições saem em fila indiana, com pelo menos 550 ms entre elas.

### 6.2 Mensagens de erro em português

```js
const ERRORS = {
  400: "Parâmetros inválidos na requisição.",
  401: "Token do LocationIQ inválido. Confira o VITE_LOCATIONIQ_TOKEN.",
  403: "Acesso negado: confira a restrição por HTTP Referrer do token ou se o serviço está no seu plano.",
  429: "Limite atingido (2 por segundo ou o limite diário do plano). Espere um pouco e tente de novo.",
  500: "Erro no servidor do LocationIQ. Tente de novo em instantes.",
};
```

### 6.3 A requisição base

Uma única função faz todas as chamadas. As outras só preparam os parâmetros:

```js
async function request(name, baseUrl, params = {}, { signal } = {}) {
  const url = `${baseUrl}?${new URLSearchParams({ key: TOKEN, ...params })}`;

  await waitTurn();
  if (signal?.aborted) throw new DOMException("Cancelada", "AbortError");

  const started = performance.now();
  let status = 0;
  try {
    const response = await fetch(url, { signal });
    status = response.status;
    if (status === 404) return null;
    if (!response.ok) throw new Error(ERRORS[status] ?? `LocationIQ: HTTP ${status}`);
    return await response.json();
  } catch (error) {
    if (error.name === "TypeError") throw new Error("Sem conexão com o LocationIQ.", { cause: error });
    throw error;
  } finally {
    if (!signal?.aborted) logRequest({ name, url, status, ms: Math.round(performance.now() - started) });
  }
}
```

Vamos por partes:

- `new URLSearchParams({...})` monta a *query string* (`?key=...&q=...`) e já codifica acentos e espaços.
- `fetch(url)` faz a requisição HTTP. `response.ok` é `true` para status 200 a 299.
- **404 no LocationIQ significa "nada encontrado"**, não "erro". Devolvemos `null` e a tela mostra uma mensagem amigável.
- `TypeError` é o que o `fetch` lança quando não há internet.
- `signal` vem de um **`AbortController`**: permite **cancelar** uma requisição que ficou velha (ex.: a pessoa continuou digitando).
- `finally` sempre roda, dando certo ou errado. Usamos para registrar a chamada no painel (Peça 13).

> 🤔 **Por que centralizar numa função `request`?** Fila, tratamento de erros e registro ficam escritos **uma vez só**. Cada endpoint novo vira uma função de 5 linhas.

### 6.4 Convertendo o formato do LocationIQ

O LocationIQ devolve `lat` e `lon` como **texto**, na ordem latitude/longitude. Duas funções pequenas padronizam isso:

```js
const toCoordinates = (item) => [Number(item.lon), Number(item.lat)];

// "Rua X, 123, Bairro, Cidade, ..." → primeira parte como nome, o resto como endereço
function splitDisplayName(displayName = "") {
  const [first, ...rest] = displayName.split(", ");
  return { name: first, address: rest.join(", ") };
}
```

### 6.5 Uma função por endpoint

**Autocomplete** (sugestões enquanto digita):

```js
export async function autocomplete(query, { signal } = {}) {
  const data = await request(
    "Autocomplete",
    AUTOCOMPLETE_URL,
    { q: query, limit: "6", countrycodes: COUNTRY, "accept-language": LANGUAGE, dedupe: "1" },
    { signal }
  );
  return (data ?? []).map((item) => ({
    id: item.place_id,
    name: item.display_place ?? splitDisplayName(item.display_name).name,
    address: item.display_address ?? splitDisplayName(item.display_name).address,
    type: item.type,
    coordinates: toCoordinates(item),
  }));
}
```

Repare no padrão: chama `request`, depois **transforma** a resposta num formato limpo `{ id, name, address, coordinates }`. Os componentes nunca precisam conhecer os nomes estranhos da API (`display_place`, `lon`...).

Seguindo o mesmo padrão, escreva:

| Função | Endpoint | Parâmetros principais | Devolve |
| --- | --- | --- | --- |
| `search(query)` | `${API_URL}/search` | `q`, `format: "json"`, `limit: "6"`, `addressdetails: "1"`, `normalizeaddress: "1"`, `countrycodes`, `accept-language` | lista de `{ id, name, address, type, coordinates }` |
| `reverse([lng, lat])` | `${API_URL}/reverse` | `lat`, `lon: lng`, `format`, `addressdetails`, `normalizeaddress`, `accept-language` | `{ name, address, displayName, details, coordinates }` ou `null` |
| `timezone([lng, lat])` | `${API_URL}/timezone` | `lat`, `lon`, `format` | `{ name, shortName, offsetSec, nowInDst }` ou `null` |
| `nearby([lng, lat], { tag, radius })` | `${API_URL}/nearby` | `lat`, `lon`, `tag`, `radius`, `limit: "30"`, `format`, `accept-language` | lista de `{ id, name, address, distance, coordinates }` |
| `balance()` | `${API_URL}/balance` | `format` | `data?.balance` (`{ day, bonus }`) |

Exemplo do `timezone`, que mostra como renomear campos com desestruturação:

```js
export async function timezone([lng, lat], { signal } = {}) {
  const data = await request("Timezone", `${API_URL}/timezone`, { lat, lon: lng, format: "json" }, { signal });
  if (!data?.timezone) return null;
  const { name, short_name: shortName, offset_sec: offsetSec, now_in_dst: nowInDst } = data.timezone;
  return { name, shortName, offsetSec, nowInDst: Boolean(nowInDst) };
}
```

A **Directions** é um pouco diferente, porque as coordenadas vão **no caminho** da URL:

```js
export async function directions(profile, from, to, { signal } = {}) {
  const coords = [from, to].map(([lng, lat]) => `${lng.toFixed(6)},${lat.toFixed(6)}`).join(";");
  const data = await request(
    "Directions",
    `${API_URL}/directions/${profile}/${coords}`,
    { steps: "true", alternatives: "false", geometries: "geojson", overview: "full" },
    { signal }
  );
  const route = data?.routes?.[0];
  if (!route) return null;
  return {
    distance: route.distance, // metros
    duration: route.duration, // segundos
    geometry: route.geometry, // GeoJSON LineString
    steps: route.legs.flatMap((leg) =>
      leg.steps.map((step) => ({ name: step.name, distance: step.distance, duration: step.duration, maneuver: step.maneuver }))
    ),
  };
}
```

- `geometries: "geojson"` pede a linha da rota no formato GeoJSON, que o MapLibre desenha direto (Peça 5.7).
- `flatMap` junta os passos de todos os "trechos" (legs) numa única lista.

Por fim, o **Static Map** nem faz `fetch`: é só uma URL que vai num `<img>`:

```js
export function staticMapUrl([lng, lat], { zoom = 16, size = "600x300" } = {}) {
  const params = new URLSearchParams({
    key: TOKEN,
    center: `${lat},${lng}`,
    zoom: String(zoom),
    size,
    format: "png",
    markers: `icon:large-red-cutout|${lat},${lng}`,
  });
  return `${STATIC_MAP_URL}?${params}`;
}
```

### 6.6 Registro das requisições (para o painel)

No topo do serviço, um pequeno sistema de "assinatura" avisa quem estiver interessado a cada requisição:

```js
const listeners = new Set();
let requestId = 0;

export function onRequest(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Troca o token por SEU_TOKEN antes de mostrar a URL na tela
export const maskToken = (url) => url.replace(/([?&]key=)[^&]+/, "$1SEU_TOKEN");

function logRequest(entry) {
  const item = { id: ++requestId, at: new Date(), ...entry, url: maskToken(entry.url) };
  listeners.forEach((listener) => listener(item));
}
```

> 🤔 **Por que esconder o token?** O painel vai mostrar as URLs na tela. Mesmo sendo um token público, não há motivo para exibi-lo em prints ou apresentações.

### ✅ Checkpoint 6

Teste o serviço sem nenhuma tela. No `App.jsx`, adicione temporariamente:

```jsx
import { search } from "./services/locationIqService";
search("Praça da Liberdade, Belo Horizonte").then(console.log);
```

No console (F12) deve aparecer uma lista de objetos com `name`, `address` e `coordinates`. Apague o teste depois.

---

## Peça 7 — Funções de formatação

Crie `src/utils/format.js`. São funções **puras** (recebem um valor, devolvem texto, sem efeitos colaterais):

```js
const number = (value, digits = 0) =>
  value.toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function formatDistance(meters) {
  if (!Number.isFinite(meters)) return "";
  if (meters < 1000) return `${number(Math.round(meters / 10) * 10)} m`;
  return `${number(meters / 1000, meters < 10000 ? 1 : 0)} km`;
}
```

- `toLocaleString("pt-BR")` usa vírgula decimal: `1,5 km` em vez de `1.5 km`.

Escreva também:

- `formatDuration(seconds)`: `"12 min"`, `"1 h 5 min"`, `"2 h"`.
- `formatCoordinates([lng, lat])`: `"-19.92210, -43.99170"` (repare: mostra lat primeiro, como as pessoas estão acostumadas).
- `formatOffset(offsetSec)`: `-10800` → `"UTC−03:00"`.
- `localTime(timeZone)`: a hora atual num fuso como `"America/Sao_Paulo"`, usando `toLocaleTimeString` com a opção `timeZone` (dentro de `try/catch`, caso o fuso seja inválido).

E a função mais divertida: **`maneuverText`**. A Directions API devolve as manobras em códigos (`type: "turn"`, `modifier: "left"`, `exit: 2`). Vamos traduzir:

```js
const MODIFIERS = {
  uturn: "faça o retorno",
  "sharp right": "vire bem à direita",
  right: "vire à direita",
  "slight right": "mantenha-se à direita",
  straight: "siga em frente",
  "slight left": "mantenha-se à esquerda",
  left: "vire à esquerda",
  "sharp left": "vire bem à esquerda",
};

const on = (name) => (name ? ` na ${name}` : "");
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function maneuverText({ maneuver = {}, name }) {
  const { type, modifier, exit } = maneuver;
  const turn = MODIFIERS[modifier] ?? "siga";

  switch (type) {
    case "depart":
      return `Saia${on(name)}`;
    case "arrive":
      return "Você chegou ao destino";
    case "roundabout":
    case "rotary":
    case "roundabout turn":
      return exit ? `Na rotatória, pegue a ${exit}ª saída${on(name)}` : `Entre na rotatória${on(name)}`;
    // ... "exit roundabout", "merge", "on ramp", "off ramp", "fork", "end of road", "new name"/"continue"
    default:
      return `${capitalize(turn)}${on(name)}`;
  }
}
```

Consulte o arquivo final para todos os `case`.

### ✅ Checkpoint 7

No console do navegador não dá para importar facilmente, então teste com um `console.log` temporário no `App.jsx`: `formatDistance(1500)` deve dar `"1,5 km"`, e `maneuverText({ maneuver: { type: "turn", modifier: "left" }, name: "Rua X" })` deve dar `"Vire à esquerda na Rua X"`.

---

## Peça 8 — O cérebro: `LocationExplorer`

Agora vamos montar o componente que **guarda o estado de tudo** e distribui para as abas e o mapa. Crie `src/components/LocationExplorer/LocationExplorer.jsx`.

> 🧩 **Conceito: estado (`useState`).** Estado é a **memória** de um componente. `const [tab, setTab] = useState("buscar")` cria uma variável `tab` que começa com `"buscar"` e uma função `setTab` para mudá-la. **Toda vez que você chama o `set...`, o React redesenha o componente** com o novo valor. Variáveis comuns (`let x = 1`) não fazem isso.

### 8.1 As abas

```jsx
import { useCallback, useMemo, useRef, useState } from "react";
import { FiCompass, FiCrosshair, FiExternalLink, FiNavigation, FiSearch } from "react-icons/fi";
import LOCATIONIQ_CONFIG from "../../config/locationIqConfig";
import { directions, nearby, reverse, timezone } from "../../services/locationIqService";
import { formatCoordinates } from "../../utils/format";
import LiqMap from "../LiqMap/LiqMap";
import "./LocationExplorer.css";

const TABS = [
  { id: "buscar", label: "Buscar", icon: FiSearch },
  { id: "ponto", label: "Ponto", icon: FiCrosshair },
  { id: "perto", label: "Perto", icon: FiCompass },
  { id: "rota", label: "Rota", icon: FiNavigation },
];

const IDLE = { loading: false, error: null, done: false };
const NO_POIS = []; // array fixo: um [] novo a cada render recriaria os marcadores
```

> 🤔 **Por que `NO_POIS` fora do componente?** Para o React, `[] !== []` (são dois arrays diferentes na memória). Se passássemos `pois={[]}` a cada renderização, o efeito `[pois]` do mapa acharia que a lista mudou e recriaria os marcadores toda vez. Uma constante fixa evita isso.

> 🤔 **E o `IDLE`?** Cada operação assíncrona tem três situações: carregando, deu erro, terminou. Guardar isso num objeto `{ loading, error, done }` deixa os componentes simples: `state.loading ? "Buscando..." : "Buscar"`.

### 8.2 O estado

```jsx
export default function LocationExplorer({ places }) {
  const [tab, setTab] = useState("buscar");
  const [styleId, setStyleId] = useState(LOCATIONIQ_CONFIG.STYLES[0].id);
  const [focus, setFocus] = useState(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);

  // Ponto escolhido (busca ou clique) + o que a API disse sobre ele
  const [point, setPoint] = useState(null);
  const [pointInfo, setPointInfo] = useState({ ...IDLE, key: null, reverse: null, timezone: null });
  const keyRef = useRef(0);
  const pointAbortRef = useRef(null);
```

Mais adiante você vai adicionar o estado do Nearby e da Rota. Por enquanto, calcule o "centro de atenção":

```jsx
  const selectedPlace = places.find((p) => p.id === selectedPlaceId) ?? null;
  // "Onde estou olhando": o ponto escolhido ou, se não houver, a unidade selecionada
  const center = point ?? selectedPlace;
```

> 🤔 **Por que `center` não é um estado?** Porque ele pode ser **calculado** a partir de outros estados. Regra de ouro do React: não guarde em estado o que você consegue calcular.

### 8.3 O JSX: lateral com abas + mapa

```jsx
  return (
    <div className="liq-explorer">
      <div className="liq-grid">
        <aside className="liq-sidebar">
          <nav className="liq-tabs" role="tablist" aria-label="Recursos do LocationIQ">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={tab === id ? "active" : ""}
                onClick={() => goTo(id)}
              >
                <Icon aria-hidden="true" /> {label}
              </button>
            ))}
          </nav>

          <div className="liq-tab-body" role="tabpanel">
            {/* os painéis entram aqui nas próximas peças */}
          </div>

          <a className="liq-attribution" href="https://locationiq.com/" target="_blank" rel="noopener noreferrer">
            Search by LocationIQ.com <FiExternalLink aria-hidden="true" />
          </a>
        </aside>
```

> 🧩 **Conceito: listas e `key`.** `TABS.map(...)` transforma cada item do array num botão. O React exige uma prop `key` única em cada item de lista, para saber qual elemento é qual quando a lista muda.

> ⚠️ **Importante:** no plano gratuito, a página que mostra resultados de busca precisa exibir o crédito **"Search by LocationIQ.com"** com link. Por isso ele fica fixo no rodapé da lateral.

Do lado direito, os botões de estilo e o mapa:

```jsx
        <div className="liq-stage">
          <div className="liq-styles" role="group" aria-label="Estilo do mapa">
            {LOCATIONIQ_CONFIG.STYLES.map((s) => (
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

          <LiqMap
            styleId={styleId}
            places={places}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={choosePlace}
            point={point}
            pois={tab === "perto" ? pois : NO_POIS}
            route={route}
            routeEnds={routeEnds}
            focus={focus}
            onMapClick={handleMapClick}
          />

          <p className="liq-map-hint">
            {tab === "rota" ? "Clique no mapa para marcar a origem e o destino" : "Clique no mapa para ver o endereço"}
          </p>
        </div>
      </div>
    </div>
  );
}
```

> 🧩 **Conceito: "estado sobe, dados descem".** O `LocationExplorer` é o **dono** do estado. Ele passa valores para baixo como props (`point={point}`) e passa **funções** para os filhos avisarem quando algo acontece (`onMapClick={handleMapClick}`). Os filhos nunca mudam o estado do pai diretamente: eles chamam a função que receberam.

### 8.4 Escolher lugares e pontos

```jsx
  const choosePoint = (item, { fly = true, fromClick = false } = {}) => {
    const next = { name: item.name, address: item.address, coordinates: item.coordinates, key: ++keyRef.current, fromClick };
    setPoint(next);
    setSelectedPlaceId(null);
    if (fly) setFocus({ center: item.coordinates, zoom: 16 });
    return next;
  };

  const choosePlace = (id) => {
    const place = places.find((p) => p.id === id);
    setPoint(null);
    setSelectedPlaceId(id);
    if (place) setFocus({ center: place.coordinates, zoom: 15 });
  };

  const showAll = () => {
    setSelectedPlaceId(null);
    setPoint(null);
    setFocus({ bounds: places.map((p) => p.coordinates), maxZoom: 13 });
  };
```

- Cada ponto ganha uma `key` crescente (`++keyRef.current`). Ela serve para saber se as informações carregadas (`pointInfo`) são **deste** ponto ou de um anterior.

Crie também, por enquanto, uma versão simples de `goTo` (`const goTo = (id) => setTab(id);`) e de `handleMapClick`. Você vai completá-las nas Peças 10 e 12. Para o código compilar agora, declare provisoriamente `const pois = []; const route = null; const routeEnds = [];`.

Ligue o CSS: em `LocationExplorer.css`, crie o layout `.liq-grid` (grade com a lateral de ~340px à esquerda e o mapa ocupando o resto), `.liq-sidebar`, `.liq-tabs` (botões lado a lado, o `.active` com fundo azul), `.liq-tab-body`, `.liq-stage`, `.liq-styles` (botões flutuando sobre o mapa), `.liq-map-hint` e `.liq-attribution`. Na `@media (max-width: 800px)` a grade vira uma coluna só. Este é o maior CSS do projeto: consulte o arquivo final para os detalhes visuais (as demais classes `liq-*` aparecem nas próximas peças).

Por fim, use o explorer no `App.jsx`:

```jsx
import LocationExplorer from "./components/LocationExplorer/LocationExplorer";
import PLACES from "./data/places";
// ...
<LocationExplorer places={PLACES} />
```

### ✅ Checkpoint 8

Você deve ver a lateral com as quatro abas (Buscar, Ponto, Perto, Rota), o crédito do LocationIQ embaixo, e o mapa à direita com os botões **Ruas / Claro / Escuro**. Clique em **Escuro**: o mapa troca de visual.

---

## Peça 9 — Aba Buscar (Autocomplete + Search)

Crie `src/components/LocationExplorer/SearchPanel.jsx`. Esta aba faz duas coisas:

- **enquanto você digita** → Autocomplete (rápido, só sugestões);
- **quando você aperta Enter** → Search (busca completa).

### 9.1 Estado e o debounce

```jsx
import { useEffect, useRef, useState } from "react";
import { FiCompass, FiInfo, FiMapPin, FiMaximize, FiNavigation, FiSearch, FiX } from "react-icons/fi";
import { autocomplete, search } from "../../services/locationIqService";
import { formatCoordinates } from "../../utils/format";

export default function SearchPanel({ places, selectedPlaceId, point, onChoosePlace, onShowAll, onChoosePoint, onGo }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [results, setResults] = useState(null); // null = ainda não buscou
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);
  const skipNextRef = useRef(false);
```

> 🧩 **Conceito: debounce.** Se você chamasse a API a cada tecla, "Praça da Liberdade" geraria 18 requisições (e erro 429!). O *debounce* espera a pessoa **parar de digitar** por um tempo (400 ms) e só então busca.

```jsx
  useEffect(() => {
    const text = query.trim();
    if (skipNextRef.current || text.length < 3) {
      skipNextRef.current = false;
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      try {
        setSuggestions(await autocomplete(text, { signal: controller.signal }));
        setError(null);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);
```

> 🤔 **Como esse debounce funciona?** A cada tecla, `query` muda e o efeito roda de novo. Mas **antes** de rodar de novo, o React executa a limpeza do efeito anterior: `clearTimeout(timer)`. Ou seja, o timer antigo é cancelado e um novo começa. A busca só acontece quando passam 400 ms sem nenhuma tecla.

> 🤔 **E o `AbortController`?** Se uma busca lenta ainda estiver no ar quando outra começar, cancelamos a velha (`abort()`). Sem isso, a resposta antiga poderia chegar **depois** da nova e sobrescrever as sugestões certas. Quando cancelada, o `fetch` lança um erro com `name === "AbortError"`, que ignoramos.

### 9.2 Enter, escolher e limpar

```jsx
  const runSearch = async (event) => {
    event.preventDefault();
    const text = query.trim();
    if (!text) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setSuggestions([]);
    setLoading(true);
    try {
      setResults(await search(text, { signal: controller.signal }));
      setError(null);
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const choose = (item) => {
    skipNextRef.current = true; // escrever o nome no campo não dispara outro autocomplete
    setQuery(item.name);
    setSuggestions([]);
    onChoosePoint(item);
  };
```

- `event.preventDefault()` impede o formulário de recarregar a página (o comportamento padrão do HTML).
- `skipNextRef`: ao escolher uma sugestão, escrevemos o nome dela no campo. Isso mudaria `query` e dispararia **outro** autocomplete à toa. O ref avisa o efeito para pular essa vez.

Crie também `clear()`, que aborta, zera `query`, `results`, `suggestions` e `error`.

### 9.3 O formulário (componente controlado)

```jsx
  return (
    <div className="liq-panel">
      <form className="liq-search" onSubmit={runSearch} role="search">
        <FiSearch className="liq-search-icon" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Endereço, lugar ou CEP"
          aria-label="Buscar endereço, lugar ou CEP"
          autoComplete="off"
        />
        {query && (
          <button type="button" className="liq-search-clear" onClick={clear} aria-label="Limpar busca">
            <FiX aria-hidden="true" />
          </button>
        )}

        {(suggestions.length > 0 || loading || error) && (
          <ul className="liq-dropdown" role="listbox" aria-label="Sugestões">
            {loading && <li className="liq-info">Buscando...</li>}
            {error && <li className="liq-info error">{error}</li>}
            {suggestions.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => choose(item)}>
                  <strong>{item.name}</strong>
                  <span>{item.address}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>
      <p className="liq-hint">Digite para ver sugestões (Autocomplete). Aperte Enter para a busca completa (Search).</p>
```

> 🧩 **Conceito: componente controlado.** O `<input>` mostra **exatamente** o que está no estado (`value={query}`) e cada tecla atualiza o estado (`onChange`). O React vira a "fonte da verdade" do campo.

### 9.4 Cartão do ponto, resultados e unidades

Abaixo do formulário, monte três blocos (veja o arquivo final):

1. **Se houver `point`**: um `.liq-point-card` com nome, endereço (ou `formatCoordinates`) e três atalhos que chamam `onGo("ponto")`, `onGo("perto")` e `onGo("rota")` ("Endereço", "Perto", "Rota até aqui").
2. **Se `results` não for `null`**: o título "Resultados da busca" com a contagem, uma mensagem "Nada encontrado para “{query}”. Tente incluir a cidade." quando a lista estiver vazia, ou a lista `.liq-list` em que cada item chama `choose(item)`.
3. **Sempre**: "Unidades PUC Minas" com o botão "Ver todas" (`onShowAll`) e uma `<ol>` dos `places` numerados; o item ativo recebe `className="active"` e chama `onChoosePlace(place.id)`.

### 9.5 Ligando no `LocationExplorer`

Dentro do `.liq-tab-body`:

```jsx
{tab === "buscar" && (
  <SearchPanel
    places={places}
    selectedPlaceId={selectedPlaceId}
    point={point}
    onChoosePlace={choosePlace}
    onShowAll={showAll}
    onChoosePoint={(item) => choosePoint(item)}
    onGo={goTo}
  />
)}
```

Adicione no CSS as classes `.liq-panel`, `.liq-search`, `.liq-search-icon`, `.liq-search-clear`, `.liq-dropdown`, `.liq-hint`, `.liq-info` (e `.liq-info.error`), `.liq-point-card`, `.liq-point-actions`, `.liq-section-head`, `.liq-list`, `.liq-list-icon`, `.liq-list-text`, `.liq-number` e `.liq-empty`.

### ✅ Checkpoint 9

Digite "Praça da Liberdade" devagar. Depois de uma pausa, aparece a lista de sugestões. Clique numa: o mapa voa até lá e surge o pino vermelho. Aperte Enter com outro texto: aparece "Resultados da busca". Clique numa unidade da PUC: o pino numerado fica destacado e o popup abre.

---

## Peça 10 — Aba Ponto (Reverse + Timezone + Static Map)

### 10.1 Carregando as informações do ponto

No `LocationExplorer`, crie a função que busca endereço e fuso:

```jsx
  const loadPointInfo = useCallback(async (target) => {
    pointAbortRef.current?.abort();
    const controller = new AbortController();
    pointAbortRef.current = controller;
    setPointInfo({ ...IDLE, loading: true, key: target.key, reverse: null, timezone: null });
    try {
      // Uma depois da outra: o serviço respeita o limite de 2 por segundo
      const address = await reverse(target.coordinates, { signal: controller.signal });
      const zone = await timezone(target.coordinates, { signal: controller.signal });
      setPointInfo({ ...IDLE, done: true, key: target.key, reverse: address, timezone: zone });
      // Ponto vindo de um clique: troca "Ponto no mapa" pelo endereço de verdade
      if (target.fromClick && address) {
        setPoint((current) =>
          current?.key === target.key ? { ...current, name: address.name, address: address.address } : current
        );
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setPointInfo({ ...IDLE, error: error.message, key: target.key, reverse: null, timezone: null });
      }
    }
  }, []);
```

> 🤔 **Por que não `Promise.all`?** `Promise.all` dispararia as duas ao mesmo tempo. Como a nossa fila já espaça as chamadas, fazê-las em sequência deixa o código mais claro e o comportamento previsível.

> 🧩 **Conceito: atualização funcional.** `setPoint((current) => ...)` recebe o valor **mais atual** do estado. Usamos isso porque, enquanto a API respondia, a pessoa pode ter clicado em outro ponto. Só trocamos o nome se a `key` ainda for a mesma.

> 🧩 **`useCallback`** guarda a mesma função entre renderizações. Aqui ela não depende de nada (`[]`), então é criada uma única vez.

### 10.2 Clique no mapa e troca de aba

Agora complete `handleMapClick` (a parte da rota entra na Peça 12):

```jsx
  const handleMapClick = (coordinates) => {
    const clicked = { name: "Ponto no mapa", address: formatCoordinates(coordinates), coordinates };
    const next = choosePoint(clicked, { fly: false, fromClick: true });
    setTab("ponto");
    loadPointInfo(next);
  };
```

E o `goTo`, para que abrir a aba Ponto com uma unidade selecionada também carregue as informações:

```jsx
  const goTo = (id) => {
    setTab(id);
    if (id === "ponto") {
      // Sem ponto mas com unidade selecionada: usa a unidade
      const target = point ?? (selectedPlace && choosePoint(selectedPlace, { fly: false }));
      if (target && pointInfo.key !== target.key) loadPointInfo(target);
    }
  };
```

### 10.3 O painel `PointPanel`

Crie `PointPanel.jsx`. Ele só **mostra** dados (não tem estado próprio):

```jsx
import { FiClock, FiCrosshair } from "react-icons/fi";
import { staticMapUrl } from "../../services/locationIqService";
import { formatCoordinates, formatOffset, localTime } from "../../utils/format";

const FIELDS = [
  ["road", "Rua"],
  ["house_number", "Número"],
  ["neighbourhood", "Vizinhança"],
  ["suburb", "Bairro"],
  ["city", "Cidade"],
  ["state", "Estado"],
  ["postcode", "CEP"],
  ["country", "País"],
];

export default function PointPanel({ point, info }) {
  if (!point) {
    return (
      <div className="liq-panel">
        <div className="liq-empty-state">
          <FiCrosshair aria-hidden="true" />
          <p>Clique em qualquer lugar do mapa para descobrir o endereço daquele ponto.</p>
        </div>
      </div>
    );
  }

  const { loading, error, reverse, timezone } = info;
  const fields = reverse ? FIELDS.filter(([key]) => reverse.details[key]) : [];
```

- O `return` antecipado mostra um "estado vazio" quando ainda não há ponto.
- `FIELDS.filter(...)` mantém só os campos que a API realmente devolveu.

Em seguida, renderize:

1. A seção "Reverse geocoding" com as coordenadas, as mensagens de `loading`/`error`/"Nenhum endereço encontrado neste ponto." e, se houver `reverse`, o nome, o `displayName` e uma lista `<dl className="liq-fields">` com `<dt>{label}</dt><dd>{reverse.details[key]}</dd>`.
2. Se houver `timezone`: a hora local em destaque (`localTime(timezone.name)`) e embaixo `{timezone.name} · {formatOffset(timezone.offsetSec)}`, mais " · horário de verão" se `nowInDst`.
3. O mapa estático:

```jsx
      <img
        className="liq-static-map"
        src={staticMapUrl(point.coordinates)}
        alt={`Mapa estático de ${reverse?.name ?? "ponto escolhido"}`}
        loading="lazy"
      />
      <p className="liq-hint">Uma imagem PNG pronta, gerada só com a URL. Boa para e-mails e PDFs.</p>
```

Ligue no explorer: `{tab === "ponto" && <PointPanel point={point} info={pointInfo} />}`. Adicione as classes `.liq-empty-state`, `.liq-detail`, `.liq-coords`, `.liq-detail-title`, `.liq-detail-address`, `.liq-fields`, `.liq-timezone` e `.liq-static-map`.

### ✅ Checkpoint 10

Clique em qualquer lugar do mapa. A aba muda para **Ponto**, aparece "Buscando endereço..." e, em seguida, o endereço com rua, bairro, cidade e CEP, a hora local com `UTC−03:00` e a imagem do mapa estático. O popup do pino vermelho troca "Ponto no mapa" pelo nome da rua.

---

## Peça 11 — Aba Perto (Nearby)

### 11.1 Estado e busca no explorer

Substitua o `const pois = []` provisório pelo estado de verdade:

```jsx
  const [tag, setTag] = useState(LOCATIONIQ_CONFIG.NEARBY_TAGS[0].id);
  const [radius, setRadius] = useState(LOCATIONIQ_CONFIG.NEARBY_RADIUS[1]);
  const [pois, setPois] = useState([]);
  const [nearbyState, setNearbyState] = useState(IDLE);
```

E a busca:

```jsx
  const searchNearby = async () => {
    if (!center) return;
    setNearbyState({ ...IDLE, loading: true });
    try {
      const found = (await nearby(center.coordinates, { tag, radius })).sort((a, b) => a.distance - b.distance);
      setPois(found);
      setNearbyState({ ...IDLE, done: true });
      setFocus({ bounds: [center.coordinates, ...found.map((poi) => poi.coordinates)], maxZoom: 16 });
    } catch (error) {
      setPois([]);
      setNearbyState({ ...IDLE, error: error.message });
    }
  };
```

- Ordenamos do mais perto para o mais longe.
- `setFocus({ bounds })` enquadra o centro e todos os resultados na tela.

### 11.2 O painel `NearbyPanel`

Crie `NearbyPanel.jsx`. Ele recebe tudo por props: `center, tag, radius, onTag, onRadius, state, pois, onSearch, onFocusPoi`. Monte:

1. "Ao redor de" com `center.name` (ou uma instrução se não houver centro).
2. "O que procurar": os chips das categorias.

```jsx
      <div className="liq-chips" role="group" aria-label="Categoria">
        {LOCATIONIQ_CONFIG.NEARBY_TAGS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === tag ? "active" : ""}
            aria-pressed={item.id === tag}
            onClick={() => onTag(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
```

3. "Raio": a mesma ideia com `NEARBY_RADIUS` dentro de `.liq-segmented`, mostrando `formatDistance(value)`.
4. O botão principal:

```jsx
      <button type="button" className="liq-primary" onClick={onSearch} disabled={!center || state.loading}>
        <FiCompass aria-hidden="true" /> {state.loading ? "Buscando..." : "Buscar ao redor"}
      </button>
```

5. Erro, a mensagem "Nada dessa categoria neste raio..." (quando `state.done` e a lista está vazia) e a lista "Encontrados" com `.liq-dot`, nome, endereço e `.liq-distance`. Clicar num item chama `onFocusPoi(poi)`.

> 🤔 **Por que a busca só roda no botão?** Para não gastar a cota diária a cada clique num chip. A pessoa escolhe categoria e raio com calma e só então busca.

Ligue no explorer:

```jsx
{tab === "perto" && (
  <NearbyPanel
    center={center}
    tag={tag}
    radius={radius}
    onTag={setTag}
    onRadius={setRadius}
    state={nearbyState}
    pois={pois}
    onSearch={searchNearby}
    onFocusPoi={(poi) => setFocus({ center: poi.coordinates, zoom: 17 })}
  />
)}
```

Lembre que o mapa recebe `pois={tab === "perto" ? pois : NO_POIS}`: as bolinhas só aparecem nesta aba. Adicione as classes `.liq-center`, `.liq-chips`, `.liq-segmented`, `.liq-primary`, `.liq-dot` e `.liq-distance`.

### ✅ Checkpoint 11

Clique numa unidade da PUC, vá à aba **Perto**, escolha "Farmácias" e "1 km" e clique em **Buscar ao redor**. Bolinhas azuis aparecem no mapa e a lista mostra as farmácias da mais próxima para a mais distante.

---

## Peça 12 — Aba Rota (Directions)

### 12.1 Estado da rota

Substitua os provisórios `route` e `routeEnds`:

```jsx
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [profile, setProfile] = useState(LOCATIONIQ_CONFIG.PROFILES[0].id);
  const [route, setRoute] = useState(null);
  const [routeState, setRouteState] = useState(IDLE);

  const routeEnds = useMemo(
    () => [origin && { ...origin, role: "origin" }, destination && { ...destination, role: "destination" }],
    [origin, destination]
  );
```

> 🧩 **Conceito: `useMemo`.** Guarda o **resultado** de um cálculo e só recalcula quando as dependências mudam. Sem ele, `routeEnds` seria um array novo a cada renderização e o mapa recriaria os pinos A e B o tempo todo (o mesmo problema do `NO_POIS`).

### 12.2 As ações

```jsx
  const traceRoute = async (profileId = profile) => {
    if (!origin || !destination) return;
    setRouteState({ ...IDLE, loading: true });
    try {
      const result = await directions(profileId, origin.coordinates, destination.coordinates);
      setRoute(result);
      setRouteState({ ...IDLE, done: true });
      if (result) setFocus({ bounds: result.geometry.coordinates, maxZoom: 16 });
    } catch (error) {
      setRoute(null);
      setRouteState({ ...IDLE, error: error.message });
    }
  };

  const changeEnd = (setter) => (value) => {
    setter(value);
    setRoute(null);
    setRouteState(IDLE);
  };

  const changeProfile = (id) => {
    setProfile(id);
    if (route) traceRoute(id); // já tinha rota: recalcula com o novo meio
  };
```

> 🤔 **Por que `traceRoute(id)` recebe o perfil como parâmetro?** Porque `setProfile(id)` não muda `profile` **imediatamente**: o novo valor só existe na próxima renderização. Se `traceRoute` lesse `profile`, pegaria o valor antigo.

> 🤔 **E `changeEnd`?** É uma função que **devolve outra função**. `changeEnd(setOrigin)` cria um "trocador de origem" que também apaga a rota velha (se a origem mudou, a rota antiga não vale mais).

Crie também `swapEnds` (troca origem e destino e limpa a rota) e `clearRoute` (zera rota, origem, destino e `routeState`).

### 12.3 Clique no mapa e atalho "Rota até aqui"

Complete o `handleMapClick` com o caso da aba Rota, **antes** do código do ponto:

```jsx
    if (tab === "rota") {
      // Na aba Rota, o clique preenche a origem e depois o destino
      const end = { ...clicked };
      if (!origin) setOrigin(end);
      else setDestination(end);
      setRoute(null);
      setRouteState(IDLE);
      return;
    }
```

E no `goTo`, ao abrir a aba Rota, use o centro atual como destino:

```jsx
    if (id === "rota" && center && !destination) setDestination({ name: center.name, address: center.address, coordinates: center.coordinates });
```

### 12.4 O painel `RoutePanel`

Crie `RoutePanel.jsx` com dois componentes no mesmo arquivo. Primeiro, `RouteEnd`, que representa uma ponta da rota (A ou B):

```jsx
function RouteEnd({ role, label, value, places, point, onChange }) {
  const usePlace = (event) => {
    const place = places.find((p) => p.id === event.target.value);
    if (place) onChange({ name: place.name, address: place.address, coordinates: place.coordinates });
    event.target.value = "";
  };
```

Ele mostra a letra (`role === "origin" ? "A" : "B"`), o rótulo, o nome escolhido (ou "Clique no mapa ou escolha abaixo"), um `<select defaultValue="">` com as unidades da PUC, um botão "Ponto escolhido" (se houver `point`) e um botão `FiX` para limpar.

> 🤔 **Por que `defaultValue` e `event.target.value = ""`?** O `<select>` aqui é só um "atalho": escolhida a unidade, ele volta para "Unidade PUC Minas". Por isso ele é **não controlado** (o React não guarda o valor dele em estado).

Depois, o componente principal `RoutePanel`, que recebe `places, point, origin, destination, onOrigin, onDestination, onSwap, profile, onProfile, state, route, onRoute, onClear` e monta:

1. Os dois `RouteEnd` com um botão de inverter (`FiRepeat`) entre eles.
2. O seletor de meio de transporte (`.liq-segmented` com `PROFILES`).
3. O botão "Traçar rota", desabilitado se faltar origem ou destino. Repare em `onClick={() => onRoute()}`: a seta evita que o evento de clique seja passado como `profileId`!
4. O resumo com `formatDuration(route.duration)` e `formatDistance(route.distance)` e o botão "Limpar".
5. O passo a passo:

```jsx
          <ol className="liq-steps">
            {route.steps.map((step, index) => (
              <li key={index}>
                <span>{maneuverText(step)}</span>
                {step.distance > 0 && <small>{formatDistance(step.distance)}</small>}
              </li>
            ))}
          </ol>
```

> ⚠️ **Erro comum:** escrever `onClick={onRoute}`. O React chamaria `onRoute(evento)`, e `traceRoute` receberia o objeto do evento como perfil. Resultado: uma URL `.../directions/[object Object]/...` e erro 400.

Ligue no explorer com todas as props (`onOrigin={changeEnd(setOrigin)}`, `onDestination={changeEnd(setDestination)}`, `onSwap={swapEnds}`, `onProfile={changeProfile}`, `onRoute={traceRoute}`, `onClear={clearRoute}` etc.). Adicione as classes `.liq-route-ends`, `.liq-route-end`, `.liq-route-badge`, `.liq-route-end-body`, `.liq-route-label`, `.liq-route-placeholder`, `.liq-route-end-actions`, `.liq-route-clear`, `.liq-swap`, `.liq-route-summary` e `.liq-steps`.

### ✅ Checkpoint 12

Na aba **Rota**, escolha "PUC Minas Coração Eucarístico" como origem e "PUC Minas Praça da Liberdade" como destino. Clique em **Traçar rota**: uma linha azul com contorno aparece, o mapa enquadra o trajeto e a lateral mostra o tempo, a distância e o passo a passo ("Saia na...", "Vire à direita na..."). Troque para **A pé**: a rota é recalculada. Troque o estilo para **Escuro**: a linha continua lá.

---

## Peça 13 — Painel de requisições + saldo do dia

Crie `RequestLog.jsx`. Ele "assina" o serviço para ser avisado a cada chamada:

```jsx
import { useEffect, useState } from "react";
import { FiActivity, FiRefreshCw } from "react-icons/fi";
import { balance, onRequest } from "../../services/locationIqService";

export default function RequestLog() {
  const [items, setItems] = useState([]);
  const [credits, setCredits] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => onRequest((item) => setItems((list) => [item, ...list].slice(0, 8))), []);
```

> 🤔 **Como esse efeito de uma linha funciona?** `onRequest(...)` registra a função e **devolve uma função que cancela o registro**. Como o efeito devolve exatamente o que `onRequest` devolveu, o React a usa como limpeza. A lista guarda as 8 chamadas mais recentes, com a mais nova primeiro.

Crie `checkBalance` (chama `balance()` com `try/catch/finally`, alternando `checking`) e o JSX: um cabeçalho com o título e um botão que mostra `Restam hoje: ${Number(credits.day).toLocaleString("pt-BR")}` ou "Ver saldo do dia"; e uma lista em que cada item tem um selo de status (`ok` se 2xx, `fail` caso contrário), o nome, a URL num `<code>` e o tempo em ms.

Coloque `<RequestLog />` no final do `LocationExplorer`, logo depois de `.liq-grid`. Classes: `.liq-log`, `.liq-log-head`, `.liq-log-empty`, `.liq-status`.

### ✅ Checkpoint 13

Faça uma busca ou clique no mapa. O painel embaixo mostra cada chamada, por exemplo `200 Reverse https://us1.locationiq.com/v1/reverse?key=SEU_TOKEN&... 312 ms`. O token aparece como `SEU_TOKEN`. Clique em **Ver saldo do dia** para ver quantas requisições restam.

---

## Peça 14 — Tela "falta o token"

E se alguém clonar o projeto e esquecer o `.env.local`? Em vez de um mapa quebrado, vamos mostrar instruções. Crie `TokenMissing.jsx`:

```jsx
import { FiAlertTriangle, FiExternalLink } from "react-icons/fi";

export default function TokenMissing() {
  return (
    <div className="liq-token-missing" role="alert">
      <FiAlertTriangle className="liq-token-icon" aria-hidden="true" />
      <h3>Configure o token do LocationIQ</h3>
      <p>O mapa e as buscas precisam de um token de acesso do LocationIQ para funcionar.</p>
      <ol>
        {/* 1. criar conta em my.locationiq.com  2. copiar o token pk.
            3. criar .env.local com VITE_LOCATIONIQ_TOKEN=pk.seu_token_aqui  4. reiniciar o npm run dev */}
      </ol>
    </div>
  );
}
```

No `LocationExplorer`, logo antes do `return` principal (depois de todos os hooks):

```jsx
  if (!LOCATIONIQ_CONFIG.TOKEN) return <TokenMissing />;
```

> ⚠️ **Erro comum:** colocar esse `if` **antes** dos `useState`. As **regras dos hooks** dizem que eles devem ser chamados sempre, na mesma ordem, em toda renderização. Um `return` antes deles quebra essa regra.

### ✅ Checkpoint 14

Renomeie temporariamente o `.env.local` para `.env.local.bak` e reinicie o `npm run dev`. Deve aparecer o aviso amarelo com o passo a passo. Volte o nome e reinicie.

---

## Peça 15 — Carregamento sob demanda e ajustes do Vite

### 15.1 `React.lazy` e `Suspense`

O `maplibre-gl` sozinho tem cerca de 800 KB. Não faz sentido o navegador baixar tudo isso antes de mostrar o título da página. Deixe o `App.jsx` final assim:

```jsx
import { lazy, Suspense } from "react";
import LocationIqLogo from "./components/LocationIqLogo/LocationIqLogo";
import PageLayout from "./components/PageLayout/PageLayout";
import PLACES from "./data/places";

// lazy(): o maplibre-gl (~800 KB) só é baixado quando o mapa aparece na tela
const LocationExplorer = lazy(() => import("./components/LocationExplorer/LocationExplorer"));

function App() {
  return (
    <PageLayout
      icon={LocationIqLogo}
      brand="LocationIQ API"
      title="Endereços, lugares e rotas"
      description="Busca com autocomplete, endereço de qualquer ponto do mapa, fuso horário, lugares por perto e rotas, tudo com a API do LocationIQ sobre o mapa do OpenStreetMap."
    >
      <Suspense fallback={<p className="map-fallback">Carregando mapa...</p>}>
        <LocationExplorer places={PLACES} />
      </Suspense>
    </PageLayout>
  );
}

export default App;
```

> 🧩 **Conceito: `lazy` + `Suspense`.** `lazy(() => import(...))` diz ao Vite: "coloque este componente (e tudo que ele importa) num arquivo separado e só baixe quando for usado". Enquanto o arquivo chega, o `<Suspense>` mostra o `fallback`.

### 15.2 O `vite.config.js`

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // O worker do MapLibre 6 usa "import": precisa ser empacotado como módulo ES
  worker: {
    format: "es",
  },
  build: {
    // O maplibre-gl já fica num arquivo separado (lazy), então o aviso de "chunk grande" pode subir
    chunkSizeWarningLimit: 1200,
  },
});
```

### ✅ Checkpoint 15

```bash
npm run build
npm run preview
```

O build termina sem erros e cria a pasta `dist/`. Em `npm run preview`, abra o DevTools na aba **Network**: primeiro carrega um JavaScript pequeno e, logo depois, um arquivo maior com o mapa.

### 15.3 (Opcional) Script de capturas de tela

O projeto original tem `scripts/capturar-telas.mjs`, que usa o Playwright para abrir o site, clicar nas abas e salvar prints em `imgs/`. Para usar: `npm run capturas:instalar` (uma vez), deixe o `npm run dev` rodando e rode `npm run capturas`. É um bom exemplo de automação de navegador, mas não é necessário para o app funcionar.

---

## Peça 16 — Deploy na Vercel

1. Suba o projeto para um repositório no GitHub (confira que o `.env.local` **não** foi junto).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. A Vercel detecta o preset **Vite** sozinha.
3. Abra **Environment Variables** e cadastre:

   | Key | Value |
   | --- | --- |
   | `VITE_LOCATIONIQ_TOKEN` | `SUA_CHAVE_AQUI` (o seu token `pk.`) |

4. Clique em **Deploy**.
5. Copie o endereço do site (ex.: `https://seu-projeto.vercel.app`) e adicione-o nos **HTTP Referrers** do token, no painel do LocationIQ.

> ⚠️ **Erro comum:** mudar a variável na Vercel e não ver diferença. Variáveis `VITE_` são copiadas para o JavaScript **no momento do build**. Depois de alterar, vá em **Deployments** → três pontinhos do último deploy → **Redeploy**.

> 🧩 **Por que não precisa de `vercel.json` nem pasta `api/`?** Este projeto não tem segredos: tudo roda no navegador. Por isso ele é só um site estático, sem funções serverless.

### ✅ Checkpoint 16

Abra o endereço da Vercel no celular. O mapa carrega, a busca funciona e as rotas aparecem.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre a página com a faixa azul, as logos e o título.
- [ ] Sem `.env.local`, aparece a tela "Configure o token do LocationIQ".
- [ ] O mapa mostra os 7 pinos numerados; clicar num pino abre o popup.
- [ ] Os botões Ruas / Claro / Escuro trocam o visual do mapa.
- [ ] Digitar 3 ou mais letras mostra sugestões só depois de uma pausa (debounce).
- [ ] Enter mostra "Resultados da busca".
- [ ] Clicar no mapa abre a aba Ponto com endereço, fuso horário e mapa estático.
- [ ] A aba Perto encontra lugares e mostra bolinhas azuis só nessa aba.
- [ ] A aba Rota desenha a linha, mostra o passo a passo em português e a linha sobrevive à troca de estilo.
- [ ] O painel de requisições mostra as chamadas com o token mascarado como `SEU_TOKEN`.
- [ ] Clicar rápido em várias coisas não gera erro 429 (a fila funciona).
- [ ] `npm run build` termina sem erros.
- [ ] O site publicado na Vercel funciona.

---

## 🚀 Desafios para ir além

1. **Sua cidade, seus lugares:** troque `CENTER` no config e a lista de `data/places.js` pelos lugares importantes da sua vida (onde estudou, trabalhou, viajou).
2. **Nova categoria:** adicione "Bares" (`bar`) ou "Supermercados" (`supermarket`) em `NEARBY_TAGS`. Funciona sem mexer em nenhum componente?
3. **Rota com parada:** a Directions API aceita mais de dois pontos separados por `;`. Adicione uma parada intermediária C.
4. **Histórico de buscas:** guarde as 5 últimas buscas no `localStorage` e mostre-as quando o campo estiver vazio.
5. **Botão "Copiar endereço":** na aba Ponto, use `navigator.clipboard.writeText(...)` para copiar o endereço completo.
6. **Servidor europeu:** troque `API_URL` para `https://eu1.locationiq.com/v1` e compare o tempo das respostas no painel de requisições.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de interface (JSX). |
| **Props** | Parâmetros que um componente recebe do pai. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **`useEffect`** | Código que roda depois de renderizar, para falar com o mundo de fora (APIs, bibliotecas, timers). |
| **`useRef`** | Caixinha que guarda um valor entre renderizações sem redesenhar a tela. |
| **`useMemo` / `useCallback`** | Guardam um valor / uma função para não recriá-los à toa. |
| **`lazy` / `Suspense`** | Carregam um componente só quando ele é necessário. |
| **Variável de ambiente** | Configuração guardada fora do código (`.env.local`). |
| **Geocoding** | Transformar texto em coordenadas (forward) ou coordenadas em endereço (reverse). |
| **GeoJSON** | Formato padrão para pontos, linhas e polígonos; usa `[longitude, latitude]`. |
| **Debounce** | Esperar uma pausa nas ações do usuário antes de executar algo. |
| **`AbortController`** | Permite cancelar um `fetch` que ficou desatualizado. |
| **Rate limit / 429** | Limite de requisições por tempo; ultrapassar gera o erro 429. |
| **XSS** | Ataque em que código malicioso é injetado como HTML na página. |

### Referências oficiais

- React: [react.dev/learn](https://react.dev/learn)
- Vite: [vite.dev/guide](https://vite.dev/guide/)
- Variáveis de ambiente no Vite: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode)
- MapLibre GL JS: [maplibre.org/maplibre-gl-js/docs](https://maplibre.org/maplibre-gl-js/docs/)
- Documentação da API do LocationIQ: [docs.locationiq.com](https://docs.locationiq.com/)
- Preços e limites do LocationIQ: [locationiq.com/pricing](https://locationiq.com/pricing)
- `fetch` e `AbortController`: [developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- Vercel: [vercel.com/docs](https://vercel.com/docs)
