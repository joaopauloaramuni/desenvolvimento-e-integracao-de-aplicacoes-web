# 🧱 Tutorial: construindo o PucMaps passo a passo

> Você vai construir, do zero, um **mapa interativo do Campus Coração Eucarístico da PUC Minas**: prédios, cantinas, portarias e estacionamentos com ícones, busca, um **grafo de caminhos a pé** desenhado sobre o mapa e **rotas entre prédios** calculadas no navegador com o **algoritmo de Dijkstra**, inclusive uma **rota acessível** que evita escadas.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você não vai receber o castelo montado: vai encaixar uma peça de cada vez, conferir se ela ficou firme (✅ Checkpoint) e só então partir para a próxima. No final, o que estiver na sua tela será exatamente o projeto `PucMaps` do repositório.

> 💡 **Combinado importante:** digite o código. Copiar e colar (ou pedir para uma IA gerar) faz o projeto funcionar, mas não faz você aprender. Quando travar, leia de novo a explicação, compare com o arquivo final no repositório e tente entender a diferença.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** e organizar as pastas por responsabilidade (`config`, `services`, `core`, `hooks`, `components`).
- Usar **componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`), **referências** (`useRef`) e **memorização** (`useMemo`, `useCallback`).
- Integrar uma biblioteca que **não é React** (o **MapLibre GL JS**) dentro de um componente React.
- Buscar dados públicos do **OpenStreetMap** pela **API Overpass** com `fetch`, `async/await`, `AbortController` e *timeout*.
- Implementar a estratégia **"mostra já, atualiza depois"** (*stale-while-revalidate*) com `localStorage`.
- Trabalhar com **GeoJSON**, coordenadas e um pouco de geometria (distância de Haversine, ponto dentro de polígono).
- Montar um **grafo** (nós e arestas) e calcular o **caminho mínimo com Dijkstra** usando uma fila de prioridade (*min-heap*).
- Carregar partes pesadas sob demanda com **`React.lazy` + `Suspense`**.
- Publicar o site na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | Rodar o Vite e o script de snapshot | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **Editor de código** (VS Code) | Escrever o projeto | [code.visualstudio.com](https://code.visualstudio.com) |
| **Git + conta no GitHub** | Guardar o código e fazer deploy | [github.com](https://github.com) |
| **Conta na Vercel** (opcional) | Publicar o site | [vercel.com](https://vercel.com) — entre com o GitHub |

🎉 **Boa notícia:** este projeto **não precisa de chave de API, token nem `.env`**. O OpenStreetMap é aberto, a API Overpass é pública e libera **CORS** (explicado na Peça 5), e o mapa é desenhado pelo próprio MapLibre no navegador.

Você precisa saber HTML, CSS e JavaScript básico (funções, arrays, objetos, `map`/`filter`). React você aprende aqui.

---

## 🗺️ Mapa das peças

Esta é a ordem em que você vai encaixar as peças:

```
Peça 1  Projeto Vite do zero ............ npm create vite, limpeza, dependências
Peça 2  Moldura da página ............... index.html, index.css, PageLayout, App
Peça 3  Configuração do campus .......... src/config/mapConfig.js
Peça 4  O primeiro mapa ................. CampusMap.jsx (MapLibre + useRef/useEffect)
Peça 5  Buscando os dados do OSM ........ src/services/overpassService.js + scripts/snapshot.mjs
Peça 6  O hook que carrega tudo ......... src/hooks/useCampusData.js
Peça 7  Caixa de ferramentas geométrica . src/core/geometry.js
Peça 8  Classificando os locais ......... src/core/classify.js + src/core/placeTypes.js
Peça 9  De dados crus a locais .......... src/core/campus.js
Peça 10 Desenhando o campus no mapa ..... camadas, setData, ícones
Peça 11 Lateral com abas e busca ........ MapExplorer.jsx + PlaceList.jsx + seleção/popup
Peça 12 O grafo de caminhos ............. src/core/graph.js (buildGraph)
Peça 13 Rotas com Dijkstra .............. findRoute + RoutePanel.jsx
Peça 14 Painel do grafo e fonte de dados  GraphPanel.jsx + DataSource.jsx + fundo raster
Peça 15 Carregamento sob demanda ........ React.lazy + Suspense
Peça 16 Deploy na Vercel
```

E esta é a **árvore de pastas final** (sem `node_modules`):

```text
PucMaps/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── data/campus-overpass.json     ← cópia local dos dados (gerada pelo snapshot)
│   ├── fonts/Noto Sans Regular/*.pbf ← fontes dos rótulos do mapa
│   ├── fonts/Noto Sans Medium/*.pbf
│   ├── favicon.png
│   └── pucminas-logo.png
├── scripts/
│   └── snapshot.mjs
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── assets/
    │   ├── icons/   building-*.svg, area-park.svg, area-parking_lot.svg
    │   └── images/  pucminas-logo.png
    ├── config/mapConfig.js
    ├── services/overpassService.js
    ├── hooks/useCampusData.js
    ├── core/
    │   ├── geometry.js
    │   ├── classify.js
    │   ├── placeTypes.js
    │   ├── campus.js
    │   └── graph.js
    └── components/
        ├── PageLayout/   PageLayout.jsx, PageLayout.css
        ├── CampusMap/    CampusMap.jsx, CampusMap.css
        └── MapExplorer/  MapExplorer.jsx, MapExplorer.css, PlaceList.jsx,
                          RoutePanel.jsx, GraphPanel.jsx, DataSource.jsx
```

🤔 **Por que tantas pastas?** Cada pasta tem um "trabalho" só:

| Pasta | Responsabilidade | Sabe que existe React? |
| --- | --- | --- |
| `config/` | Constantes: onde fica o campus, URLs, cores | Não |
| `services/` | Conversar com o mundo externo (Overpass, cache) | Não |
| `core/` | Regras de negócio puras: geometria, classificação, grafo, Dijkstra | Não |
| `hooks/` | Ligar os serviços e o core ao estado do React | Sim |
| `components/` | O que aparece na tela | Sim |

Separar assim deixa o `core` testável e reaproveitável (o script `snapshot.mjs`, que roda no Node, reaproveita `config` e `services`).

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end. Ele sobe um servidor de desenvolvimento rapidíssimo e, no final, empacota tudo (*build*) para publicar.

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest PucMaps -- --template react
cd PucMaps
npm install
```

- `--template react` → projeto React com JavaScript (arquivos `.jsx`).
- `npm install` → baixa as dependências listadas no `package.json` para a pasta `node_modules`.

### 1.2 Instalar as dependências do projeto

```bash
npm install maplibre-gl react-icons
npm install -D oxlint
```

| Pacote | Para que serve |
| --- | --- |
| `react`, `react-dom` | A biblioteca React (versão 19) e a ponte dela com o navegador (já vieram com o template) |
| `maplibre-gl` | Biblioteca de mapas (versão 6). Desenha mapas vetoriais com WebGL, de graça e sem token |
| `react-icons` | Milhares de ícones (Feather, Font Awesome, Tabler...) como componentes React |
| `vite`, `@vitejs/plugin-react` | Servidor de desenvolvimento e build (dependências de desenvolvimento) |
| `oxlint` | *Linter*: aponta erros e más práticas no código |

Abra o `package.json` e deixe os **scripts** assim:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "snapshot": "node scripts/snapshot.mjs"
}
```

O script `snapshot` vai ser criado na Peça 5. As versões principais do projeto final são: `react ^19.2`, `maplibre-gl ^6.11`, `react-icons ^5.7`, `vite ^8.3`, `@vitejs/plugin-react ^6.1`. Se o `npm` instalar versões mais novas, tudo bem; se algo quebrar, use as mesmas versões do `package.json` do repositório.

> ⚠️ **Erro comum:** se o template criou um `eslint.config.js`, você pode apagá-lo: este projeto usa o `oxlint` no lugar do ESLint.

### 1.3 Limpar o template

O Vite cria uns arquivos de demonstração. Apague:

- `src/App.css`
- `src/assets/react.svg`
- `public/vite.svg`

E crie as pastas vazias que você vai preencher:

```bash
mkdir -p src/config src/services src/hooks src/core src/components scripts public/data
```

### 1.4 Copiar os arquivos "de arte"

Alguns arquivos não são código, são recursos visuais. Copie-os do repositório original para o seu projeto, nos mesmos caminhos:

| Copie | Para |
| --- | --- |
| `src/assets/icons/*.svg` (14 ícones, um por tipo de local) | `src/assets/icons/` |
| `src/assets/images/pucminas-logo.png` | `src/assets/images/` |
| `public/favicon.png` e `public/pucminas-logo.png` | `public/` |
| `public/fonts/Noto Sans Regular/` e `public/fonts/Noto Sans Medium/` (arquivos `.pbf`) | `public/fonts/` |

🤔 **Por que fontes `.pbf`?** O MapLibre desenha os nomes dos prédios com WebGL, não com o CSS do navegador. Para isso ele precisa das letras num formato especial (*glyphs* em Protocol Buffers). Guardar esses arquivos em `public/` faz o mapa não depender de nenhum servidor de fontes externo.

### ✅ Checkpoint

```bash
npm run dev
```

Abra `http://localhost:5173`. Ainda aparece a página padrão do Vite (talvez quebrada, porque você apagou o `App.css`). Normal: na próxima peça você reescreve o `App.jsx`.

---

## Peça 2 — A moldura da página

Antes do mapa, você monta o "porta-retrato": a página com a faixa azul da PUC Minas, título e rodapé.

### 2.1 `index.html`

É o único HTML do projeto. O React vai "injetar" tudo dentro da `<div id="root">`.

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PUCMaps - React</title>
```

Repare em `lang="pt-BR"` (leitores de tela pronunciam certo) e no favicon apontando para `/favicon.png` (tudo que está em `public/` é servido na raiz do site).

Logo abaixo, ainda no `<head>`, carregue a fonte **Montserrat** do Google Fonts:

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

O `preconnect` abre a conexão com o Google antes de precisar da fonte, deixando o carregamento mais rápido.

### 2.2 `src/main.jsx` — o ponto de partida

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

- `createRoot(...)` pega a `div#root` e diz ao React: "a partir daqui, quem manda é você".
- `<App />` é o **componente** principal.
- `<StrictMode>` é um "modo fiscal" de desenvolvimento: ele roda alguns efeitos **duas vezes** de propósito para revelar bugs. Guarde essa informação, ela vai importar na Peça 4.

> 📘 **Conceito: componente.** Um componente React é uma **função que devolve o que deve aparecer na tela**, escrito em **JSX** (um HTML dentro do JavaScript). É como uma peça de LEGO: você cria uma vez e encaixa onde quiser, quantas vezes quiser. O nome começa com letra maiúscula (`App`, `PageLayout`).

### 2.3 `src/index.css` — variáveis e base

Comece com um *reset* e as **variáveis CSS** (cores da identidade visual da PUC Minas):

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

🤔 **Por que variáveis?** Se um dia a cor da marca mudar, você troca em **um** lugar e o site inteiro acompanha.

Depois, defina o `body` (fonte Montserrat, fundo `var(--background)`, conteúdo centralizado com `display: flex`) e uma classe utilitária `.sr-only` (texto que só leitores de tela "veem", usada em botões que só têm ícone). Inclua também as cores de mensagens (`--error-*`, `--success-*`, `--warning-*`). Consulte o `src/index.css` do repositório para os detalhes visuais restantes, como `.credits` e `.map-fallback`.

### 2.4 `PageLayout` — seu primeiro componente com props

Crie `src/components/PageLayout/PageLayout.jsx`:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import "./PageLayout.css";

const PageLayout = ({ icon: Icon, brand, title, description, children }) => (
  <div className="page-container">
    {/* conteúdo vem a seguir */}
  </div>
);

export default PageLayout;
```

> 📘 **Conceito: props.** *Props* são os "parâmetros" de um componente, como os atributos de uma tag HTML. Quem usa escreve `<PageLayout brand="PUCMaps" title="..." />` e o componente recebe um objeto `{ brand, title, ... }`. Aqui usamos **desestruturação** para pegar cada prop pelo nome.

Dois detalhes:

- `icon: Icon` renomeia a prop `icon` para `Icon` (com maiúscula). Em JSX, **componentes precisam começar com maiúscula**, então só assim dá para escrever `<Icon />`.
- `children` é uma prop especial: tudo o que você colocar **entre** `<PageLayout>` e `</PageLayout>`.
- `import pucLogo from "...png"`: o Vite transforma a imagem em uma URL que você usa no `src`.

Agora preencha o miolo, em três blocos. A faixa azul:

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

`{Icon && <Icon />}` é **renderização condicional**: se `Icon` existir, desenha; senão, não desenha nada.

O título e o conteúdo:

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

Crie também `PageLayout.css` com as classes `.page-container` (card branco, largura máxima, sombra), `.page-hero` (faixa com gradiente azul), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. Consulte o arquivo final no repositório para os detalhes visuais.

### 2.5 Um `App.jsx` provisório

```jsx
import { FaMapLocationDot } from "react-icons/fa6";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={FaMapLocationDot}
      brand="PUCMaps"
      title="Mapa do Campus Coração Eucarístico"
      description="Prédios, cantinas, portarias e estacionamentos do campus, com o grafo de caminhos a pé e rotas calculadas no navegador com o algoritmo de Dijkstra."
    >
      <p>Aqui vai entrar o mapa.</p>
    </PageLayout>
  );
}

export default App;
```

Repare: `icon={FaMapLocationDot}` passa o **componente** do ícone (sem `< />`), e o `PageLayout` decide onde desenhá-lo.

### ✅ Checkpoint

`npm run dev` → você vê o card com a faixa azul, a logo da PUC Minas, o ícone de mapa + "PUCMaps", o título e o texto "Aqui vai entrar o mapa."

---

## Peça 3 — A configuração do campus

Tudo que define **qual campus** e **como o mapa se comporta** fica num arquivo só: `src/config/mapConfig.js`.

### 3.1 O contorno do campus

```js
// Formato GeoJSON: [longitude, latitude].
export const CAMPUS_POLYGON = [
  [-43.9931561, -19.9265094], [-43.9935349, -19.9261996], [-43.994691, -19.9252537],
  // ... (cerca de 60 pontos)
  [-43.9931561, -19.9265094],
];
```

É uma lista de pontos que, ligados em ordem, desenham o contorno do campus. Copie a lista completa do arquivo do repositório (ela veio do projeto original): digitar 60 coordenadas não ensina nada. 😉

> ⚠️ **Erro comum:** trocar a ordem. No **GeoJSON** (e no MapLibre) a ordem é **`[longitude, latitude]`**, ao contrário do que o Google Maps mostra (`latitude, longitude`). BH fica em longitude ≈ -43,9 e latitude ≈ -19,9. Se o seu mapa aparecer no meio do oceano, desconfie disso.

Note também que o primeiro e o último ponto são iguais: é assim que se "fecha" um polígono.

### 3.2 O retângulo de busca (bbox)

A API Overpass busca dados dentro de um **retângulo** (*bounding box*). Calcule-o a partir do contorno:

```js
const lons = CAMPUS_POLYGON.map((p) => p[0]);
const lats = CAMPUS_POLYGON.map((p) => p[1]);
const MARGIN = 0.0015; // ~160 m

export const CAMPUS_BBOX = {
  west: Math.min(...lons) - MARGIN,
  south: Math.min(...lats) - MARGIN,
  east: Math.max(...lons) + MARGIN,
  north: Math.max(...lats) + MARGIN,
};
```

A margem faz o entorno do campus (ruas vizinhas) aparecer também.

### 3.3 O objeto `MAP_CONFIG`

```js
const BASE_URL = import.meta.env?.BASE_URL ?? "/";

const MAP_CONFIG = {
  CENTER: [-43.9925, -19.9221],
  ZOOM: 16.4,
  MIN_ZOOM: 14.5,
  MAX_ZOOM: 20,

  MAX_BOUNDS: [
    [CAMPUS_BBOX.west - 0.01, CAMPUS_BBOX.south - 0.01],
    [CAMPUS_BBOX.east + 0.01, CAMPUS_BBOX.north + 0.01],
  ],
```

- `import.meta.env` é onde o Vite guarda variáveis de ambiente. `BASE_URL` é o caminho base do site (normalmente `/`).
- 🤔 **Por que o `?.` e o `??`?** Este arquivo também vai ser importado pelo script `snapshot.mjs`, que roda no **Node**, fora do Vite. Lá `import.meta.env` não existe; o `?.` evita o erro e o `??` usa `"/"` como valor padrão.
- `MAX_BOUNDS` impede o usuário de arrastar o mapa para longe do campus.

Continue o objeto com as fontes e os fundos de mapa:

```js
  GLYPHS_URL: `${BASE_URL}fonts/{fontstack}/{range}.pbf`,
  FONT_REGULAR: ["Noto Sans Regular"],
  FONT_MEDIUM: ["Noto Sans Medium"],

  BASES: [
    { id: "vector", label: "Vetorial" },
    { id: "raster", label: "Raster (OSM)" },
  ],
  RASTER_TILES: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
  RASTER_ATTRIBUTION:
    '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
```

`{fontstack}` e `{range}` são "buracos" que o MapLibre preenche sozinho (ex.: `fonts/Noto Sans Medium/0-255.pbf`).

E termine com os dados:

```js
  OVERPASS_URLS: [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  ],
  OVERPASS_TIMEOUT_MS: 30000,

  SNAPSHOT_URL: `${BASE_URL}data/campus-overpass.json`,

  CACHE_KEY: "pucmaps:overpass:v1",
  CACHE_TTL_MS: 7 * 24 * 60 * 60 * 1000, // 7 dias

  WALKING_SPEED_MPS: 1.4,
};

export default MAP_CONFIG;
```

- Três servidores Overpass: se um falhar, tentamos o próximo.
- `CACHE_TTL_MS` é o "prazo de validade" do cache (7 dias em milissegundos).
- `WALKING_SPEED_MPS`: velocidade média de caminhada (1,4 m/s ≈ 5 km/h), a mesma do projeto original.

### ✅ Checkpoint

Nada muda na tela ainda (é só configuração). Rode `npm run lint` para conferir que não há erros de sintaxe.

---

## Peça 4 — O primeiro mapa

Agora o momento mais esperado: um mapa na tela.

### 4.1 O problema: o MapLibre não é React

O React funciona assim: você descreve **como a tela deve ficar** e ele atualiza o HTML. O MapLibre funciona de outro jeito: você cria um objeto `Map` dentro de uma `div` e depois **chama métodos** nele (`flyTo`, `setData`...). Os dois precisam conviver.

A receita é:

1. Renderizar uma `div` vazia e guardar uma **referência** a ela (`useRef`).
2. Depois que a `div` aparecer na tela, **criar o mapa uma única vez** (`useEffect` com `[]`).
3. Guardar o objeto do mapa em outra referência, para usar depois.
4. Quando o componente sair da tela, **destruir o mapa** (função de limpeza).

> 📘 **Conceito: `useRef`.** É uma "caixinha" que guarda um valor entre uma renderização e outra **sem** provocar nova renderização quando muda. Serve para guardar elementos do DOM (`ref={containerRef}`) e objetos externos (o mapa).

> 📘 **Conceito: `useEffect`.** Executa código **depois** que o componente aparece na tela, para lidar com o "mundo externo" (APIs, bibliotecas, timers). O segundo argumento (a lista de dependências) diz **quando** rodar de novo: `[]` = só uma vez; `[a, b]` = sempre que `a` ou `b` mudarem. Se a função devolver outra função, essa é a **limpeza**, executada antes de rodar de novo ou quando o componente sai da tela.

### 4.2 Os imports e o worker

Crie `src/components/CampusMap/CampusMap.jsx`:

```jsx
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef, useState } from "react";
import MAP_CONFIG from "../../config/mapConfig";
import "./CampusMap.css";

maplibregl.setWorkerUrl(workerUrl);
```

Linha por linha:

- `import * as maplibregl`: o MapLibre 6 só tem *exports* nomeados (não tem `default`), então importamos tudo como um objeto.
- O CSS do MapLibre estiliza os botões de zoom, o popup, a atribuição.
- O MapLibre processa os dados num **Web Worker** (uma segunda *thread*, para não travar a página). Na versão 6, ele procura o arquivo do worker "ao lado" do próprio código, o que **não funciona depois do build**. O sufixo `?worker&url` pede ao Vite: "empacote esse worker num arquivo próprio e me devolva a URL dele". Depois, `setWorkerUrl` avisa o MapLibre onde encontrá-lo.

Esse worker usa `import`, então ele precisa ser empacotado como **módulo ES**. Abra o `vite.config.js` e deixe assim:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  worker: {
    format: "es",
  },
  build: {
    chunkSizeWarningLimit: 1200,
  },
});
```

O `chunkSizeWarningLimit` só silencia o aviso de "arquivo grande": o `maplibre-gl` sozinho tem ~800 KB (na Peça 15 você vai fazer ele carregar só quando necessário).

> ⚠️ **Erro comum:** esquecer o `worker.format: "es"`. Em `npm run dev` tudo funciona, mas o `npm run build` falha ou o mapa fica em branco no site publicado.

### 4.3 Um estilo mínimo e o componente

Todo mapa MapLibre precisa de um **estilo**: um objeto que lista as **fontes de dados** (`sources`) e as **camadas** (`layers`) que desenham essas fontes. Comece com só uma camada de fundo:

```jsx
const COLORS = { background: "#f2efe9" };

function initialStyle() {
  return {
    version: 8,
    glyphs: MAP_CONFIG.GLYPHS_URL,
    sources: {},
    layers: [
      { id: "background", type: "background", paint: { "background-color": COLORS.background } },
    ],
  };
}
```

Agora o componente:

```jsx
export default function CampusMap() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: initialStyle(),
      center: MAP_CONFIG.CENTER,
      zoom: MAP_CONFIG.ZOOM,
      minZoom: MAP_CONFIG.MIN_ZOOM,
      maxZoom: MAP_CONFIG.MAX_ZOOM,
      maxBounds: MAP_CONFIG.MAX_BOUNDS,
      attributionControl: { compact: true, customAttribution: "Dados © colaboradores do OpenStreetMap" },
    });
    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new maplibregl.FullscreenControl(), "top-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

    map.on("load", () => setReady(true));

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="campus-map" />;
}
```

> 📘 **Conceito: estado (`useState`).** `const [ready, setReady] = useState(false)` cria uma variável que o React "vigia". Quando você chama `setReady(true)`, o React **renderiza o componente de novo** com o novo valor. Use estado para tudo o que, ao mudar, deve mudar a tela. Aqui, `ready` diz "o mapa terminou de carregar e já aceita comandos".

🤔 **Por que a limpeza `map.remove()`?** Lembra do `StrictMode` (Peça 2)? Em desenvolvimento ele monta, desmonta e monta o componente de novo. Sem a limpeza, você teria **dois mapas** empilhados e vazando memória.

No `CampusMap.css`, o mapa precisa de tamanho (uma `div` vazia tem altura zero!):

```css
.campus-map {
  position: absolute;
  inset: 0;
}
```

`inset: 0` estica o mapa para ocupar todo o pai (que terá `position: relative` e altura definida). Adicione também os estilos do popup (`.campus-popup`, `.campus-popup strong`, `.campus-popup span`) e os ajustes de `.maplibregl-popup-content` e `.maplibregl-ctrl-group`, que vão ser usados na Peça 11.

### 4.4 Testando no App

Provisoriamente, no `App.jsx`, troque o parágrafo por:

```jsx
<div style={{ position: "relative", height: 500 }}>
  <CampusMap />
</div>
```

(e importe `CampusMap` de `./components/CampusMap/CampusMap`).

### ✅ Checkpoint

Você vê um retângulo bege com botões de zoom e tela cheia no canto superior direito e uma escala embaixo à esquerda. Dá para arrastar e dar zoom, mas não há nada desenhado ainda: o mapa existe, falta dado. Esse é o trabalho das próximas peças.

---

## Peça 5 — Buscando os dados do OpenStreetMap

### 5.1 O que é o OpenStreetMap e a API Overpass

O **OpenStreetMap (OSM)** é um "Wikipédia dos mapas": voluntários desenham ruas, prédios e caminhos. Os dados têm três tipos de elemento:

| Elemento | O que é | Exemplo |
| --- | --- | --- |
| `node` | Um ponto (lon, lat) | Uma portaria, uma entrada de prédio |
| `way` | Uma lista ordenada de nós | Uma calçada (aberta) ou o contorno de um prédio (fechado) |
| `relation` | Um grupo de ways/nodes | Um prédio com pátio interno (*multipolygon*) |

Cada elemento tem **tags** (pares chave=valor), como `building=university`, `highway=steps`, `name=Prédio 34`.

A **API Overpass** é um serviço público que responde perguntas sobre esses dados numa linguagem própria, a **Overpass QL**.

> 📘 **Conceito: CORS.** Por segurança, o navegador só deixa uma página chamar APIs de **outro domínio** se essa API disser "pode" (cabeçalho `Access-Control-Allow-Origin`). Isso se chama **CORS**. A Overpass libera CORS, por isso o navegador pode chamá-la direto, **sem back-end** intermediário.

### 5.2 Montando a consulta

Crie `src/services/overpassService.js`:

```js
import MAP_CONFIG, { CAMPUS_BBOX } from "../config/mapConfig.js";

export function buildQuery(bbox = CAMPUS_BBOX) {
  const b = `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`;
  return `[out:json][timeout:60];
(
  node["barrier"="gate"](${b});
  way["barrier"="gate"](${b});
  way["building"](${b});
  relation["building"](${b});
  way["amenity"="parking"](${b});
  relation["amenity"="parking"](${b});
  way["leisure"](${b});
  relation["leisure"="park"](${b});
  way["landuse"](${b});
  way["natural"~"wood|scrub|grassland|water"](${b});
  way["highway"~"footway|path|pedestrian|steps|service|residential|living_street|tertiary|secondary|primary|unclassified"](${b});
  node["entrance"](${b});
);
(._; >;);
out body;`;
}
```

Lendo a consulta:

- `[out:json]` → resposta em JSON.
- Cada linha dentro de `( ... );` pede um tipo de coisa dentro do retângulo `b` (repare que a Overpass usa a ordem **sul, oeste, norte, leste**): portarias, prédios, estacionamentos, áreas verdes, água, caminhos (`highway=...`) e entradas (`entrance`).
- `(._; >;);` → "e também os nós que formam esses ways". Sem isso você receberia os ways sem as coordenadas!
- `export` porque o script de snapshot vai reaproveitar a mesma consulta.

### 5.3 Cache no `localStorage`

> 📘 **Conceito: `localStorage`.** Um armazenamento chave/valor do navegador que **sobrevive** a recarregar a página. Só guarda texto, por isso usamos `JSON.stringify`/`JSON.parse`.

```js
export function readCache() {
  try {
    const raw = localStorage.getItem(MAP_CONFIG.CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (Date.now() - cached.fetchedAt > MAP_CONFIG.CACHE_TTL_MS) return null;
    return cached;
  } catch {
    return null;
  }
}
```

Se o cache tiver mais de 7 dias, devolvemos `null` (vencido). Crie também `writeCache(data)` (com `setItem`) e `clearCache()` (com `removeItem`), ambas dentro de `try/catch`.

🤔 **Por que tanto `try/catch`?** O `localStorage` pode estar **cheio**, **bloqueado** (aba anônima, configuração do navegador) ou conter lixo. O site deve continuar funcionando sem cache em vez de quebrar.

### 5.4 `fetch` com tempo limite

> 📘 **Conceito: `fetch` e `async/await`.** `fetch(url)` faz uma requisição HTTP e devolve uma **Promise** (uma "promessa" de resposta futura). Dentro de uma função `async`, `await` "espera" a promessa sem travar a página. Erros viram exceções, tratadas com `try/catch`.

Servidores públicos às vezes ficam pendurados. Para não esperar para sempre, use um **`AbortController`** (um "botão de cancelar" requisições):

```js
async function fetchWithTimeout(url, options, ms, outerSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException("timeout", "TimeoutError")), ms);
  const onAbort = () => controller.abort(outerSignal.reason);
  outerSignal?.addEventListener("abort", onAbort);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    outerSignal?.removeEventListener("abort", onAbort);
  }
}
```

Dois motivos podem cancelar: o **tempo** (30 s) ou um **sinal de fora** (`outerSignal`, que o hook vai usar quando o componente sair da tela). O `finally` sempre limpa o timer e o ouvinte.

### 5.5 Tentando um servidor depois do outro

```js
export async function fromOverpass(signal) {
  const body = new URLSearchParams({ data: buildQuery() });
  const errors = [];

  for (const url of MAP_CONFIG.OVERPASS_URLS) {
    const started = performance.now();
    try {
      const res = await fetchWithTimeout(url, { method: "POST", body }, MAP_CONFIG.OVERPASS_TIMEOUT_MS, signal);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.elements?.length) throw new Error("resposta vazia");
      return {
        elements: json.elements,
        source: "overpass",
        url,
        fetchedAt: Date.now(),
        ms: Math.round(performance.now() - started),
      };
    } catch (error) {
      if (signal?.aborted) throw error;
      errors.push(`${new URL(url).host}: ${error.name === "TimeoutError" ? "tempo esgotado" : error.message}`);
    }
  }
  throw new Error(errors.join(" · "));
}
```

- A consulta vai num `POST` como formulário (`data=...`), porque ela é grande demais para caber na URL.
- `res.ok` é `false` para respostas 4xx/5xx: o `fetch` **não** lança erro sozinho nesses casos.
- Se o erro foi um cancelamento vindo de fora, paramos tudo (`throw`). Senão, anotamos o erro e tentamos o próximo servidor.
- O objeto devolvido carrega, além dos `elements`, **metadados** (`source`, `fetchedAt`, `ms`) que o rodapé vai mostrar na Peça 14.

### 5.6 A cópia local e o "buscar ao vivo"

```js
export async function fromSnapshot(signal) {
  const res = await fetch(MAP_CONFIG.SNAPSHOT_URL, { signal });
  if (!res.ok) throw new Error(`cópia local: HTTP ${res.status}`);
  const json = await res.json();
  return {
    elements: json.elements,
    source: "snapshot",
    url: MAP_CONFIG.SNAPSHOT_URL,
    fetchedAt: json.fetchedAt ?? null,
    note: json.generator ?? null,
  };
}

export async function fetchLive(signal) {
  const data = await fromOverpass(signal);
  writeCache(data);
  return data;
}
```

### 5.7 O script `scripts/snapshot.mjs`

A cópia local (`public/data/campus-overpass.json`) é a **reserva** para quando o Overpass estiver fora do ar. Quem gera essa cópia é um script Node que reaproveita a mesma configuração e a mesma consulta:

```js
import { writeFile } from "node:fs/promises";
import MAP_CONFIG from "../src/config/mapConfig.js";
import { buildQuery } from "../src/services/overpassService.js";

const OUTPUT = new URL("../public/data/campus-overpass.json", import.meta.url);
```

A função `run()` percorre `MAP_CONFIG.OVERPASS_URLS` como o `fromOverpass`, mas com algumas diferenças:

```js
      const res = await fetch(url, {
        method: "POST",
        body,
        headers: { "User-Agent": "PucMaps-React (projeto didatico PUC Minas)" },
        signal: AbortSignal.timeout(90_000),
      });
```

- No Node podemos enviar um `User-Agent` identificando o programa (boa educação com servidores públicos).
- `AbortSignal.timeout(90_000)` é o atalho moderno para "cancele após 90 s".

Quando dá certo, monte um objeto `snapshot` com `version`, `generator` (ex.: `` `PucMaps snapshot (campus completo via ${new URL(url).host})` ``), `osm3s`, `fetchedAt: Date.now()` e `elements`, grave com `writeFile(OUTPUT, JSON.stringify(snapshot))` e dê `return`. Se nenhum servidor responder, mostre um erro e encerre com `process.exit(1)`. Não esqueça de chamar `run()` no final do arquivo.

Agora gere a cópia:

```bash
npm run snapshot
```

### ✅ Checkpoint

O terminal mostra algo como `OK: 4563 elementos salvos em public/data/campus-overpass.json` e o arquivo aparece em `public/data/`. Abra `http://localhost:5173/data/campus-overpass.json` no navegador: você vê o JSON servido pelo Vite.

> ⚠️ **Erro comum:** se todos os servidores falharem (eles ficam sobrecarregados às vezes), espere alguns minutos e tente de novo. Em último caso, copie o `campus-overpass.json` do repositório.

---

## Peça 6 — O hook que carrega tudo

> 📘 **Conceito: hook personalizado.** Um *hook* é uma função que começa com `use` e usa outros hooks (`useState`, `useEffect`...). Criar o seu próprio hook é uma forma de **tirar a lógica de dentro do componente**: o componente só pergunta "me dá os dados" e o hook cuida de buscar, cachear e tratar erros.

Crie `src/hooks/useCampusData.js`. Comece com o estado:

```js
import { useCallback, useEffect, useMemo, useState } from "react";
import { clearCache, fetchLive, fromSnapshot, readCache } from "../services/overpassService.js";

export default function useCampusData() {
  const [state, setState] = useState({ status: "loading", error: null, meta: null, elements: null });
  const [updating, setUpdating] = useState(false);
  const [reloadKey, setReloadKey] = useState({ n: 0, force: false });
```

- `state.status` é `"loading"`, `"ready"` ou `"error"`.
- `updating` indica que a versão ao vivo está sendo buscada **em segundo plano**.
- `reloadKey` é um truque: quando o usuário clicar em "recarregar", mudamos esse objeto e o efeito roda de novo.

### 6.1 A estratégia "mostra já, atualiza depois"

```js
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const show = ({ elements, ...meta }) => setState({ status: "ready", error: null, meta, elements });

    async function load() {
      // 1. Cache válido: abre na hora e pronto
      const cached = reloadKey.force ? null : readCache();
      if (cached) {
        show({ ...cached, source: "cache" });
        return;
      }
```

O `show` separa os `elements` do resto (`...meta`, o operador *rest*) e marca o estado como pronto.

```js
      // 2. Cópia local: abre na hora
      let hasData = false;
      try {
        show(await fromSnapshot(signal));
        hasData = true;
      } catch (error) {
        if (signal.aborted) return;
        console.warn("Cópia local indisponível:", error.message);
      }
```

```js
      // 3. Versão ao vivo em segundo plano
      setUpdating(true);
      try {
        show(await fetchLive(signal));
      } catch (error) {
        if (signal.aborted) return;
        if (hasData) {
          setState((s) => ({ ...s, meta: { ...s.meta, fallbackReason: error.message } }));
        } else {
          setState({ status: "error", error: error.message, meta: null, elements: null });
        }
      } finally {
        if (!signal.aborted) setUpdating(false);
      }
    }

    load();
    return () => controller.abort();
  }, [reloadKey]);
```

🤔 **Por que assim?** O Overpass pode levar 10, 20, 30 segundos. Em vez de deixar o aluno olhando um "carregando...", o mapa **abre na hora** com a cópia local e, quando a versão ao vivo chega, troca sem ninguém perceber. Se o Overpass falhar mas já houver dados, só anotamos o motivo (`fallbackReason`); erro de verdade só se **nada** funcionou.

Repare em `setState((s) => ...)`: é a forma **funcional** do `setState`, que recebe o valor mais recente. Use-a sempre que o novo estado depender do anterior.

E a limpeza `controller.abort()` cancela as requisições se o componente sair da tela (ou no "monta-desmonta" do `StrictMode`), evitando atualizar estado de um componente que não existe mais.

### 6.2 Recarregar e devolver

Por enquanto, devolva os dados crus:

```js
  const reload = useCallback(() => {
    clearCache();
    setReloadKey((k) => ({ n: k.n + 1, force: true }));
  }, []);

  return { status: state.status, error: state.error, meta: state.meta, elements: state.elements, updating, reload };
}
```

> 📘 **Conceito: `useCallback`.** Guarda a **mesma** função entre renderizações (em vez de criar uma nova a cada vez). Útil quando a função é passada como prop para outros componentes.

### ✅ Checkpoint

No `App.jsx`, provisoriamente:

```jsx
const { status, elements, meta } = useCampusData();
// ... dentro do JSX:
<p>{status}: {elements?.length ?? 0} elementos (fonte: {meta?.source})</p>
```

Você deve ver primeiro `ready: 4563 elementos (fonte: snapshot)` e, alguns segundos depois, `fonte: overpass`. Recarregue a página: agora aparece `fonte: cache` imediatamente. Para "zerar", abra o DevTools → Application → Local Storage e apague a chave `pucmaps:overpass:v1`.

---

## Peça 7 — A caixa de ferramentas geométrica

Os dados chegaram, mas são "crus": milhares de pontos e listas de IDs. Para transformá-los em prédios e caminhos, você precisa de algumas contas. Crie `src/core/geometry.js`. Lembre: coordenadas sempre `[longitude, latitude]`.

### 7.1 Distância entre dois pontos (Haversine)

A Terra é (quase) uma esfera, então a distância entre dois pontos não é uma reta simples. A **fórmula de Haversine** resolve isso:

```js
const EARTH_RADIUS_M = 6371008.8;
const toRad = (deg) => (deg * Math.PI) / 180;

export function distanceMeters([lon1, lat1], [lon2, lat2]) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}
```

Você não precisa decorar a fórmula; entenda que ela recebe dois pontos e devolve **metros**. Repare na desestruturação direto nos parâmetros: `[lon1, lat1]`.

### 7.2 O ponto está dentro do polígono? (*ray casting*)

Imagine traçar uma linha do ponto até o infinito para a direita. Se ela cruzar a borda do polígono um número **ímpar** de vezes, o ponto está dentro.

```js
export function isPointInPolygon([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}
```

Vamos usar isso para descartar tudo o que está **fora** do campus.

### 7.3 As outras ferramentas

Complete o arquivo com estas funções (o código está no repositório; leia cada uma com calma):

| Função | O que faz | Onde vai ser usada |
| --- | --- | --- |
| `ringCentroid(ring)` | Centro de "massa" de um polígono | Posição de cada prédio |
| `labelPoint(ring)` | Um ponto garantidamente **dentro** do polígono (o centroide de um prédio em "L" pode cair fora!) | Onde desenhar o ícone |
| `closestPointOnSegment(p, a, b)` | Ponto do segmento AB mais perto de P | Ligar prédios aos caminhos |
| `closestPointOnRing(p, ring)` | Ponto do contorno mais perto de P | Idem |
| `joinRings(segments)` | Junta pedaços de contorno de uma `relation` em anéis fechados | Prédios *multipolygon* |
| `boundsOf(coords)` | Retângulo `[[oeste, sul], [leste, norte]]` que envolve os pontos | Enquadrar o mapa (`fitBounds`) |

🤔 **Por que funções puras?** Nenhuma delas sabe que React ou MapLibre existem: recebem números, devolvem números. Isso facilita testar e entender.

### ✅ Checkpoint

No console do navegador (ou num teste rápido no `App.jsx`), importe e experimente:

```js
distanceMeters([-43.9925, -19.9221], [-43.9935, -19.9221]); // ≈ 105 (metros)
isPointInPolygon([-43.9925, -19.9221], CAMPUS_POLYGON);    // true
```

---

## Peça 8 — Classificando os locais

Como saber se um prédio é uma cantina, uma biblioteca ou um laboratório? Pelas **tags** do OSM e pelo **nome**. As regras são as mesmas do back-end do projeto original, traduzidas para JavaScript.

### 8.1 `src/core/classify.js` — normalizar texto

```js
export const normalizeText = (text = "") =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
```

`"Prédio 34"` vira `"predio 34"`. O `normalize("NFD")` separa as letras dos acentos e a expressão regular remove os acentos. Assim, quem busca "predio" acha "Prédio".

### 8.2 A lista de regras

As regras ficam numa lista; **vale a primeira que bater** (a ordem importa!):

```js
const includesAny = (text, words) => words.some((w) => text.includes(w));

const RULES = [
  {
    type: "BANK",
    test: (name, _b, amenity) =>
      includesAny(name, ["banco", "agencia bancaria", "caixa", "itau", "bradesco", "santander",
        "caixa economica", "banco do brasil"]) || amenity === "bank",
  },
  { type: "GATE", test: (_n, _b, _a, barrier) => barrier === "gate" },
  {
    type: "LIBRARY",
    test: (name, _b, amenity) => name.includes("biblioteca") || amenity === "library",
  },
  { type: "LAB", test: (name) => includesAny(name, ["laboratorio", "lab."]) },
  // ... CAFETERIA, SPORTS, SERVICE, ACADEMIC, CONSTRUCTION
];
```

Cada regra tem um `test(name, building, amenity, barrier)`. Parâmetros que a regra não usa começam com `_` (convenção para "ignorado").

Complete as regras `CAFETERIA` ("cantina", "lanche", "restaurante"... ou `amenity` de comida), `SPORTS` ("quadra", "ginasio"...), `SERVICE` ("clinica", "secretaria", "capela"...), `ACADEMIC` ("predio", "instituto", "faculdade", "auditorio"... ou `building=university`) e `CONSTRUCTION` ("obra", "reforma"... ou `building=construction`). As listas completas de palavras estão no arquivo do repositório.

🤔 **Por que uma lista de objetos em vez de vários `if`?** Fica fácil ler, reordenar e acrescentar regras sem mexer na lógica. Esse estilo é uma versão simples do padrão *Specification* usado no back-end original.

### 8.3 Usando as regras

```js
export function classifyDestination(name, tags = {}) {
  const clean = normalizeText(name);
  const rule = RULES.find((r) => r.test(clean, tags.building || "", tags.amenity, tags.barrier));
  return rule ? rule.type : "UNKNOWN";
}
```

Complete o arquivo com:

- `extractCode(name, fallback)`: extrai `"34"` de `"Prédio 34 - ICEI"` com expressões regulares (`/Prédio\s+(\d+)/i`, `/P\.\s*(\d+)/i`, `/Predio\s+(\d+)/i`).
- `MINOR_STRUCTURES`: tipos pequenos demais para serem destino (`roof`, `shed`, `garage`...).
- `isNavigableDestination(element)`: o elemento pode virar um local? Nós só se forem portaria (`barrier=gate`); salas internas (`indoor=room`) ficam de fora; precisa ser prédio, estacionamento, parque ou banco, e não ser uma estrutura menor.
- `isPublicEntrance(tags)`: `entrance` é `yes`, `main`, `secondary` ou `service`?

### 8.4 As regras dos caminhos

No mesmo arquivo, as regras que vão dar **peso** às arestas do grafo (Peça 12):

```js
export const WALKABLE_HIGHWAYS = [
  "footway", "path", "pedestrian", "steps", "service",
  "residential", "living_street", "tertiary", "secondary", "unclassified",
];

const ROUGH_SURFACES = ["ground", "grass", "gravel", "unpaved", "sand", "mud", "earth", "dirt"];

export function edgeAttributes(tags = {}) {
  let multiplier = 1;
  let accessible = true;
  if (tags.highway === "steps") {
    multiplier *= 3;
    accessible = false;
  }
  if (ROUGH_SURFACES.includes(tags.surface)) multiplier *= 1.5;
  if (tags.wheelchair === "no") accessible = false;
  return { multiplier, accessible };
}
```

| Trecho | Tempo | Acessível? |
| --- | --- | --- |
| Escada (`highway=steps`) | × 3 | ❌ |
| Piso irregular | × 1,5 | ✅ |
| `wheelchair=no` | × 1 | ❌ |

### 8.5 `src/core/placeTypes.js` — nome, cor e ícone de cada tipo

```js
import iconAcademic from "../assets/icons/building-academic.svg";
import iconCafeteria from "../assets/icons/building-cafeteria.svg";
// ... um import por ícone (14 no total)

export const PLACE_TYPES = {
  ACADEMIC: { label: "Acadêmico", color: "#00bcd4", icon: iconAcademic },
  CLASSROOM: { label: "Salas de aula", color: "#2196f3", icon: iconClassroom },
  LAB: { label: "Laboratório", color: "#9c27b0", icon: iconLab },
  LIBRARY: { label: "Biblioteca", color: "#3f51b5", icon: iconLibrary },
  CAFETERIA: { label: "Alimentação", color: "#e91e63", icon: iconCafeteria },
  // ... ADMIN, SPORTS, SERVICE, BANK, CONSTRUCTION, GATE, PARKING_LOT, PARK, UNKNOWN
};

export const typeInfo = (type) => PLACE_TYPES[type] ?? PLACE_TYPES.UNKNOWN;

export const iconId = (type) => `icon-${type}`;
```

O Vite transforma cada `import` de SVG em uma URL. `typeInfo` sempre devolve algo (cai em `UNKNOWN`). `iconId` gera o nome com que cada ícone será registrado no mapa (`"icon-ACADEMIC"`). Complete os 14 tipos olhando o arquivo do repositório.

### ✅ Checkpoint

```js
classifyDestination("Cantina do Prédio 16");      // "CAFETERIA" (vem antes de ACADEMIC!)
classifyDestination("Portão", { barrier: "gate" }); // "GATE"
extractCode("Prédio 34 - ICEI", "x");              // "34"
```

---

## Peça 9 — De dados crus a locais

Crie `src/core/campus.js`, a "fábrica" que transforma os `elements` do OSM em dados prontos para o mapa.

### 9.1 Índices para achar rápido

```js
import { CAMPUS_POLYGON } from "../config/mapConfig.js";
import { classifyDestination, extractCode, isNavigableDestination, isPublicEntrance, normalizeText } from "./classify.js";
import { isPointInPolygon, joinRings, labelPoint, ringCentroid } from "./geometry.js";

export const insideCampus = (coord) => isPointInPolygon(coord, CAMPUS_POLYGON);

export function indexElements(elements) {
  const nodes = new Map(); // id -> { coord: [lon, lat], tags }
  const ways = new Map(); // id -> { nodes: [ids], tags }
  for (const el of elements) {
    if (el.type === "node") nodes.set(el.id, { coord: [el.lon, el.lat], tags: el.tags });
    else if (el.type === "way") ways.set(el.id, { nodes: el.nodes, tags: el.tags });
  }
  return { nodes, ways };
}
```

🤔 **Por que `Map`?** Um way traz só os **IDs** dos seus nós. Para achar as coordenadas, procurar num array de 4.500 elementos para cada nó seria lentíssimo. Um `Map` encontra pelo ID instantaneamente.

### 9.2 Coordenadas e anéis

Crie as funções auxiliares (privadas, sem `export`):

- `wayCoords(nodeIds, nodes)`: troca a lista de IDs pela lista de coordenadas (`.map(...).filter(Boolean)` descarta nós que não vieram).
- `isClosed(coords)`: o primeiro ponto é igual ao último (e tem pelo menos 4 pontos)?
- `outerRings(el, index)`: para um `way` fechado, devolve `[coords]`; para uma `relation`, pega os membros `outer` e junta com `joinRings`.
- `outlineNodeIds(el, index)`: IDs dos nós do contorno (para achar as entradas).

### 9.3 Um elemento → um local

A função `toPlace(el, index)` é o coração deste arquivo. Primeiro, descarta o que não tem nome nem é portaria/estacionamento/parque:

```js
function toPlace(el, index) {
  const tags = el.tags || {};
  const isGate = tags.barrier === "gate";
  const isParking = tags.amenity === "parking";
  const isPark = tags.leisure === "park";
  const ref = tags.ref;
  const rawName = tags.name || tags.description;

  if (!ref && !rawName && !isParking && !isPark && !isGate) return null;

  let name = rawName || (ref ? `Prédio ${ref}` : null);
  if (!name) name = isParking ? "Estacionamento" : isPark ? "Parque" : "Portão";
```

Depois, calcula a posição e confere se está **dentro do campus**:

```js
  const rings = outerRings(el, index);
  const ring = rings[0] ?? null;
  const centroid = el.type === "node" ? [el.lon, el.lat] : ring ? ringCentroid(ring) : null;
  if (!centroid || !insideCampus(centroid)) return null;

  const kind = isParking || isPark ? "area" : "building";
  const type = isParking ? "PARKING_LOT" : isPark ? "PARK" : classifyDestination(name, tags);
```

Em seguida, procura as **entradas** (nós do contorno com `entrance=...` público), montando objetos `{ osmId, coord, name, level }`. Por fim, devolve o local:

```js
  return {
    id: `${el.type}/${el.id}`,
    osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    code: ref || extractCode(name, String(el.id)),
    name,
    search: normalizeText(`${name} ${ref ?? ""}`),
    type,
    kind,
    center: ring ? labelPoint(ring) : centroid,
    centroid,
    rings,
    entrances,
    level: tags.level || "0",
    tags,
  };
}
```

Repare no campo `search`: já guardamos o texto normalizado para a busca ficar rápida.

### 9.4 A lista ordenada

```js
const collator = new Intl.Collator("pt-BR", { numeric: true, sensitivity: "base" });

export function extractPlaces(elements, index) {
  const places = [];
  const seen = new Set();
  for (const el of elements) {
    if (!isNavigableDestination(el)) continue;
    const place = toPlace(el, index);
    if (place && !seen.has(place.id)) {
      seen.add(place.id);
      places.push(place);
    }
  }
  return places.sort((a, b) => collator.compare(a.name, b.name));
}
```

🤔 **Por que `Intl.Collator` com `numeric: true`?** Uma ordenação comum colocaria "Prédio 10" antes de "Prédio 2" (compara letra a letra). O *collator* numérico ordena como um humano: 2, 3, ..., 10.

### 9.5 O fundo do mapa e o GeoJSON dos locais

> 📘 **Conceito: GeoJSON.** Um formato JSON padrão para geografia. Uma `FeatureCollection` é uma lista de `Feature`s; cada uma tem uma `geometry` (`Point`, `LineString` ou `Polygon`) e `properties` (dados livres). O MapLibre desenha GeoJSON diretamente.

Crie `extractBase(elements, index)`, que monta uma `FeatureCollection` com:

- áreas (`properties: { layer: "land", kind }`, onde `kind` é `water`, `green` ou `parking`, decidido por uma função `landKind(tags)`);
- todos os prédios (`layer: "building"`), mesmo sem nome, para o desenho ficar completo;
- ruas e caminhos (`layer: "street"`, `kind: tags.highway`, como `LineString`); calçadões fechados com `area=yes` viram polígonos `kind: "pedestrian"`.

E `placesToGeoJSON(places)`, que gera, para cada local, os **polígonos** (para pintar o prédio) e um **ponto** em `p.center` com `point: true` e o `name` (para o ícone e o rótulo):

```js
    features.push({
      type: "Feature",
      properties: { id: p.id, kind: p.kind, type: p.type, name: p.name, point: true },
      geometry: { type: "Point", coordinates: p.center },
    });
```

### 9.6 Ligando ao hook

Volte ao `useCampusData.js` e acrescente o **processamento** com `useMemo`:

```js
import { extractBase, extractPlaces, indexElements, placesToGeoJSON } from "../core/campus.js";

  const campus = useMemo(() => {
    if (!state.elements) return null;
    const started = performance.now();
    const index = indexElements(state.elements);
    const places = extractPlaces(state.elements, index);
    const base = extractBase(state.elements, index);
    return {
      places,
      placesById: new Map(places.map((p) => [p.id, p])),
      base,
      placesGeoJSON: placesToGeoJSON(places),
      elementCount: state.elements.length,
      processMs: Math.round(performance.now() - started),
    };
  }, [state.elements]);
```

E troque o `return` para devolver `campus` em vez de `elements`:

```js
  return { status: state.status, error: state.error, meta: state.meta, campus, updating, reload };
```

> 📘 **Conceito: `useMemo`.** Guarda o **resultado** de uma conta pesada e só refaz quando as dependências mudam. Sem ele, o processamento de milhares de elementos rodaria a cada clique em qualquer botão.

### ✅ Checkpoint

No `App.jsx` provisório, mostre `campus?.places.length` e os 5 primeiros nomes. Você deve ver por volta de **105 locais** em ordem "humana" (o número exato depende dos dados atuais do OSM).

---

## Peça 10 — Desenhando o campus no mapa

### 10.1 Todas as fontes e camadas desde o começo

A técnica deste projeto: **o estilo já nasce com todas as camadas**, apontando para fontes GeoJSON **vazias**. Depois, o React só troca dados (`setData`), filtros e visibilidade. Nada de adicionar/remover camadas o tempo todo.

No `CampusMap.jsx`, amplie o `initialStyle()`:

```jsx
const EMPTY = { type: "FeatureCollection", features: [] };

// dentro de initialStyle():
    sources: {
      osm: {
        type: "raster",
        tiles: MAP_CONFIG.RASTER_TILES,
        tileSize: 256,
        maxzoom: 19,
        attribution: MAP_CONFIG.RASTER_ATTRIBUTION,
      },
      base: { type: "geojson", data: EMPTY },
      places: { type: "geojson", data: EMPTY },
      graph: { type: "geojson", data: EMPTY },
      route: { type: "geojson", data: EMPTY },
    },
```

Amplie `COLORS` com as cores do estilo do projeto original: `green: "#c8facc"`, `water: "#aad3df"`, `parking: "#e9e5df"`, `pedestrian: "#e7e3dc"`, `building: "#d9d0c9"`, `buildingLine: "#c4bab2"`, `campus: "#3388ff"`.

### 10.2 Expressões do MapLibre

Uma camada escolhe **o que** desenhar com `filter` e **como** com `paint`/`layout`. Os valores podem ser **expressões**: listas em que o primeiro item é um operador.

```jsx
      {
        id: "base-land",
        type: "fill",
        source: "base",
        filter: ["==", ["get", "layer"], "land"],
        paint: {
          "fill-color": [
            "match", ["get", "kind"],
            "green", COLORS.green,
            "water", COLORS.water,
            "parking", COLORS.parking,
            COLORS.pedestrian,
          ],
        },
      },
```

Lê-se: "pegue as features cuja propriedade `layer` é `land`; pinte de acordo com `kind`: verde se `green`, azul se `water`... senão (último valor), cor de calçadão".

Outra expressão muito usada é a que varia com o zoom:

```jsx
"line-width": ["interpolate", ["linear"], ["zoom"], 15, 4, 19, 16],
```

"No zoom 15 a linha tem 4 px; no 19, 16 px; entre eles, interpole".

> ⚠️ **Erro comum:** colocar um `interpolate` de zoom **dentro** de um `match`. O MapLibre exige que o `["zoom"]` fique na expressão **mais externa**. Por isso, na camada `base-street`, o `match` fica dentro de cada parada do `interpolate`, e não o contrário.

Crie as camadas na ordem em que devem ser empilhadas (a primeira fica embaixo):

| Camada | Tipo | Fonte | O que desenha |
| --- | --- | --- | --- |
| `background` | background | — | Fundo bege |
| `osm-raster` | raster | `osm` | Blocos do OSM (começa com `visibility: "none"`) |
| `base-land` | fill | `base` | Verde, água, estacionamentos |
| `base-street-casing` | line | `base` | "Borda" das ruas maiores |
| `base-street` | line | `base` | Ruas e calçadas; escadas tracejadas (`line-dasharray`) |
| `base-building` / `base-building-line` | fill / line | `base` | Prédios |
| `campus-fill` | fill | `places` | Locais do campus em azul translúcido (áreas em verde-água) |
| `campus-selected-fill` / `-line` | fill / line | `places` | Destaque do local escolhido (filtro começa com `id == ""`, ou seja, nada) |
| `graph-edges` / `graph-nodes` | line / circle | `graph` | Grafo (começa oculto) |
| `route-casing` / `route-line` / `route-ends` | line / line / circle | `route` | Rota e seus pontos de início/fim |
| `campus-symbol` | symbol | `places` | Ícone + nome de cada local |

A última camada é a dos ícones e nomes:

```jsx
      {
        id: "campus-symbol",
        type: "symbol",
        source: "places",
        filter: ["==", ["get", "point"], true],
        layout: {
          "icon-image": ["concat", "icon-", ["get", "type"]],
          "icon-size": ["interpolate", ["linear"], ["zoom"], 15, 0.55, 18, 0.85, 21, 1.2],
          "icon-allow-overlap": true,
          "icon-anchor": "bottom",
          "text-field": ["get", "name"],
          "text-font": MAP_CONFIG.FONT_MEDIUM,
          "text-size": ["interpolate", ["linear"], ["zoom"], 15, 10, 18, 12, 21, 15],
          "text-max-width": 9,
          "text-offset": [0, 0.35],
          "text-anchor": "top",
          "text-optional": true,
        },
        paint: { "text-color": "#1f2937", "text-halo-color": "#ffffff", "text-halo-width": 1.4 },
      },
```

`["concat", "icon-", ["get", "type"]]` monta `"icon-CAFETERIA"`, o mesmo nome que `iconId()` gera. `text-optional: true` esconde o texto (mas mantém o ícone) quando não há espaço.

Consulte o `CampusMap.jsx` do repositório para os valores exatos de cada camada; o importante é entender o padrão.

### 10.3 Registrando os ícones

O MapLibre só desenha imagens que foram **registradas** com `map.addImage`:

```jsx
import { iconId, PLACE_TYPES } from "../../core/placeTypes";

async function loadIcons(map) {
  await Promise.all(
    Object.entries(PLACE_TYPES).map(async ([type, info]) => {
      if (map.hasImage(iconId(type))) return;
      const img = new Image(48, 48);
      img.src = info.icon;
      await img.decode();
      if (!map.hasImage(iconId(type))) map.addImage(iconId(type), img, { pixelRatio: 2 });
    }),
  );
}
```

`Promise.all` carrega os 14 ícones **em paralelo**. `pixelRatio: 2` desenha a imagem de 48 px como se fosse de 24 px, ficando nítida em telas de alta resolução.

No efeito de criação, troque o `load`:

```jsx
    map.on("load", async () => {
      await loadIcons(map);
      setReady(true);
    });
```

### 10.4 Recebendo os dados por props

Agora o `CampusMap` recebe o `campus` de fora. Mude a assinatura:

```jsx
export default function CampusMap({ campus }) {
```

e acrescente um **segundo** `useEffect`, que roda sempre que `ready` ou `campus` mudarem:

```jsx
  const fittedRef = useRef(false);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !campus) return;
    map.getSource("base").setData(campus.base);
    map.getSource("places").setData(campus.placesGeoJSON);

    if (!fittedRef.current && campus.places.length) {
      fittedRef.current = true;
      map.fitBounds(boundsOf(campus.places.map((p) => p.center)), { padding: 50, duration: 0 });
    }
  }, [ready, campus]);
```

(importe `boundsOf` de `../../core/geometry`).

🤔 **Por que um efeito separado?** Cada `useEffect` deve cuidar de **um assunto**. O primeiro cria o mapa (uma vez); este sincroniza os dados (sempre que mudarem). O `fittedRef` garante que o enquadramento automático só aconteça na **primeira** carga: quando a versão ao vivo chegar, o mapa não pula de lugar.

No `App.jsx` provisório: `const { campus } = useCampusData();` e `<CampusMap campus={campus} />`.

### ✅ Checkpoint

O mapa agora mostra o campus desenhado: áreas verdes, ruas, calçadas cinza, prédios bege, os locais pintados de azul com **ícones coloridos e nomes**. Dê zoom: os ícones e textos crescem. 🎉

> ⚠️ **Erro comum:** nomes não aparecem e o console reclama de *glyphs*. Confira se as pastas `public/fonts/Noto Sans Medium/` e `Noto Sans Regular/` existem com os `.pbf` e se o nome bate exatamente (com espaço).

---

## Peça 11 — Lateral com abas, busca e seleção

### 11.1 O componente que junta tudo: `MapExplorer`

Crie `src/components/MapExplorer/MapExplorer.jsx`. Ele vai ter uma lateral com três abas (Locais, Rotas, Grafo) e o mapa ao lado.

```jsx
import { useMemo, useState } from "react";
import { FiAlertTriangle, FiGitBranch, FiList, FiNavigation, FiRefreshCw } from "react-icons/fi";
import MAP_CONFIG from "../../config/mapConfig";
import useCampusData from "../../hooks/useCampusData";
import CampusMap from "../CampusMap/CampusMap";
import PlaceList from "./PlaceList";
import "./MapExplorer.css";

const TABS = [
  { id: "places", label: "Locais", icon: FiList },
  { id: "routes", label: "Rotas", icon: FiNavigation },
  { id: "graph", label: "Grafo", icon: FiGitBranch },
];
```

O estado inicial:

```jsx
export default function MapExplorer() {
  const { status, error, meta, campus, updating, reload } = useCampusData();

  const [tab, setTab] = useState("places");
  const [baseId, setBaseId] = useState(MAP_CONFIG.BASES[0].id);
  const [selectedId, setSelectedId] = useState(null);
  const [fitKey, setFitKey] = useState(0);

  const selected = campus?.placesById.get(selectedId) ?? null;
```

🤔 **Por que guardar só o `selectedId`, e não o objeto inteiro?** Quando a versão ao vivo chega, os objetos dos locais são recriados. Guardando só o ID, o `selected` é **derivado** dos dados atuais e nunca fica desatualizado. Regra de ouro: **guarde no estado o mínimo; calcule o resto**.

As abas, com acessibilidade (`role="tab"`, `aria-selected`):

```jsx
  return (
    <div className="map-explorer">
      <aside className="map-sidebar">
        <div className="map-tabs" role="tablist" aria-label="Painéis">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? "active" : ""}
              onClick={() => setTab(id)}
            >
              <Icon aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
```

> 📘 **Conceito: listas e `key`.** Para desenhar uma lista, use `.map()` devolvendo JSX. Cada item precisa de uma prop `key` **única e estável** (aqui, o `id` da aba), para o React saber qual item é qual quando a lista muda.

O painel mostra carregando, erro ou o conteúdo da aba:

```jsx
        <div className="map-panel" role="tabpanel">
          {status === "loading" && !campus && <p className="map-panel-info">Carregando os locais do campus...</p>}

          {status === "error" && (
            <div className="map-panel-error">
              <FiAlertTriangle aria-hidden="true" />
              <p>Não foi possível carregar os dados do campus: {error}</p>
              <button type="button" onClick={reload}>
                <FiRefreshCw aria-hidden="true" /> Tentar de novo
              </button>
            </div>
          )}

          {campus && tab === "places" && (
            <PlaceList
              places={campus.places}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onShowAll={showAll}
              onRouteTo={(id) => { /* Peça 13 */ }}
            />
          )}
        </div>
      </aside>
```

E o palco do mapa, com os botões de fundo (por enquanto só visuais):

```jsx
      <div className="map-stage">
        <div className="map-bases" role="group" aria-label="Fundo do mapa">
          {MAP_CONFIG.BASES.map((b) => (
            <button key={b.id} type="button" className={b.id === baseId ? "active" : ""}
              aria-pressed={b.id === baseId} onClick={() => setBaseId(b.id)}>
              {b.label}
            </button>
          ))}
        </div>

        {!campus && status !== "error" && (
          <div className="map-loading" role="status">
            <span className="map-spinner" aria-hidden="true" />
            Carregando os prédios e caminhos do campus...
          </div>
        )}

        <CampusMap campus={campus} baseId={baseId} selected={selected} onSelect={setSelectedId} fitKey={fitKey} />
      </div>
    </div>
  );
}
```

E a função "ver o campus todo":

```jsx
  const showAll = () => {
    setSelectedId(null);
    setFitKey((k) => k + 1);
  };
```

🤔 **Por que `fitKey` é um número que só cresce?** O mapa precisa de um "aperte este botão" e o React só fala por props. Um contador que muda a cada clique funciona como esse botão: o efeito do mapa reage à mudança.

> 📘 **Conceito: "levantar o estado".** O `selectedId` mora no `MapExplorer` (o pai) e não na lista nem no mapa, porque **os dois** precisam dele: a lista para destacar o item, o mapa para voar até o prédio. Quando dois irmãos compartilham um dado, ele sobe para o pai mais próximo, que o distribui por props (para baixo) e recebe mudanças por funções `on...` (para cima).

O `MapExplorer.css` é grande (~1.000 linhas). O essencial é: `.map-explorer` como **grid** de duas colunas (`340px` e o resto) com `height: 680px`; `.map-stage` com `position: relative` (para o mapa absoluto preencher); e um `@media` que empilha lateral e mapa em telas pequenas. Crie também as classes `.map-tabs`, `.map-panel`, `.map-panel-info`, `.map-panel-hint`, `.map-panel-error`, `.map-bases`, `.map-loading` e `.map-spinner`, e as das peças seguintes (`.map-search`, `.map-chips`, `.map-places`, `.route-*`, `.graph-*`, `.data-source`). Consulte o arquivo final no repositório para os detalhes visuais.

### 11.2 `PlaceList` — busca e filtro

Crie `src/components/MapExplorer/PlaceList.jsx`:

```jsx
import { useMemo, useState } from "react";
import { FiExternalLink, FiMaximize, FiNavigation, FiSearch, FiX } from "react-icons/fi";
import { normalizeText } from "../../core/classify";
import { typeInfo } from "../../core/placeTypes";

export default function PlaceList({ places, selectedId, onSelect, onShowAll, onRouteTo }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("ALL");
```

O texto da busca e o filtro são estado **local** (só a lista se importa com eles).

Conte quantos locais existem de cada tipo:

```jsx
  const types = useMemo(() => {
    const count = new Map();
    for (const p of places) count.set(p.type, (count.get(p.type) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [places]);
```

E filtre:

```jsx
  const visible = useMemo(() => {
    const q = normalizeText(query.trim());
    return places.filter((p) => (type === "ALL" || p.type === type) && (!q || p.search.includes(q)));
  }, [places, query, type]);
```

O campo de busca é um **input controlado**:

```jsx
      <div className="map-search">
        <FiSearch className="map-search-icon" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar prédio, cantina, portaria..."
          aria-label="Buscar local do campus"
          autoComplete="off"
        />
        {query && (
          <button type="button" className="map-search-clear" onClick={() => setQuery("")} aria-label="Limpar busca">
            <FiX aria-hidden="true" />
          </button>
        )}
      </div>
```

> 📘 **Conceito: input controlado.** O valor do `<input>` vem do estado (`value={query}`) e cada tecla atualiza o estado (`onChange`). Assim o React é a "fonte da verdade": limpar a busca é só `setQuery("")`.

Depois, os **chips** de filtro: um botão "Todos" e um por tipo (com uma bolinha da cor do tipo, `style={{ background: typeInfo(t).color }}`, e a contagem). Em seguida, um cabeçalho com `"N locais"` e o botão **Ver o campus todo** (`onClick={onShowAll}`), e a mensagem "Nenhum local com esse nome. Tente o número do prédio, ex.: 34." quando `visible` estiver vazio.

Por fim, a lista:

```jsx
      <ul className="map-places">
        {visible.map((p) => {
          const info = typeInfo(p.type);
          const active = p.id === selectedId;
          return (
            <li key={p.id}>
              <button type="button" className={active ? "active" : ""} aria-pressed={active} onClick={() => onSelect(p.id)}>
                <img src={info.icon} alt="" width="26" height="26" />
                <span className="map-places-text">
                  <strong>{p.name}</strong>
                  <span>{info.label}</span>
                </span>
              </button>
              {active && ( /* detalhes */ )}
            </li>
          );
        })}
      </ul>
```

Quando o item está ativo, mostre os detalhes (`.map-place-details`): o **Código** (`p.code`), as **Entradas mapeadas** (`p.entrances.length || "nenhuma (usa o contorno)"`), um botão **Rota até aqui** (`onClick={() => onRouteTo(p.id)}`) e um link **Ver no OSM** (`href={p.osmUrl}`, `target="_blank" rel="noreferrer"`).

### 11.3 Destaque, voo e popup no mapa

No `CampusMap`, receba as novas props e acrescente o efeito da seleção:

```jsx
export default function CampusMap({ campus, baseId, showGraph, selected, onSelect, route, fitKey }) {
  // ...
  const popupRef = useRef(null);
```

```jsx
  useEffect(() => {
    const map = mapRef.current;
    if (!ready) return;
    const filter = ["==", ["get", "id"], selected?.id ?? ""];
    map.setFilter("campus-selected-fill", ["all", ["==", ["geometry-type"], "Polygon"], filter]);
    map.setFilter("campus-selected-line", ["all", ["==", ["geometry-type"], "Polygon"], filter]);

    popupRef.current?.remove();
    if (!selected) return;

    map.flyTo({ center: selected.center, zoom: Math.max(map.getZoom(), 17.6), duration: 900 });
```

O destaque é só **trocar o filtro** das camadas de seleção. O `flyTo` faz a animação de "voar" até o prédio.

O popup:

```jsx
    const box = document.createElement("div");
    box.className = "campus-popup";
    const title = document.createElement("strong");
    title.textContent = selected.name;
    const type = document.createElement("span");
    type.textContent = PLACE_TYPES[selected.type]?.label ?? "";
    box.append(title, type);
    popupRef.current = new maplibregl.Popup({ offset: 22, closeButton: false, maxWidth: "240px" })
      .setLngLat(selected.center)
      .setDOMContent(box)
      .addTo(map);
  }, [ready, selected]);
```

> ⚠️ **Por que `textContent` e não `innerHTML`?** Os nomes vêm do OpenStreetMap, que **qualquer pessoa** pode editar. Se alguém colocar `<img src=x onerror=...>` no nome de um prédio e você usar `innerHTML`, esse código roda no navegador dos seus usuários (ataque **XSS**). `textContent` trata tudo como texto puro.

Lembre de também remover o popup na limpeza do primeiro efeito (`popupRef.current?.remove()`).

### 11.4 Clique no mapa

No efeito de criação do mapa, registre os cliques nas camadas dos locais:

```jsx
    const pick = (e) => {
      const id = e.features?.[0]?.properties?.id;
      if (id) onSelectRef.current?.(id);
    };
    for (const layer of ["campus-fill", "campus-symbol"]) {
      map.on("click", layer, pick);
      map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
    }
```

E, fora do efeito:

```jsx
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
```

🤔 **Por que um `ref` para o `onSelect`?** O efeito que registra o clique roda **uma vez só**. Se ele usasse `onSelect` direto, ficaria preso para sempre à **primeira versão** da função (com o estado daquela época: o famoso problema do *closure* desatualizado). Guardando a função num `ref` atualizado a cada renderização, o clique sempre chama a versão mais nova.

Acrescente ainda o efeito do `fitKey` (se `fitKey` for diferente de zero, fecha o popup e faz `fitBounds` em todos os `campus.places`).

### 11.5 Usando no App

No `App.jsx`, remova os testes provisórios e coloque `<MapExplorer />` dentro do `PageLayout`.

### ✅ Checkpoint

- A lateral mostra as abas e a lista de ~105 locais com ícones.
- Digite "cantina": a lista filtra. Digite "34": aparece o Prédio 34.
- Clique num chip (ex.: "Alimentação"): só os locais daquele tipo.
- Clique num item: o mapa voa até o prédio, pinta o contorno de azul e abre um popup com nome e tipo.
- Clique num prédio **no mapa**: ele também é selecionado na lista.
- "Ver o campus todo" volta para a visão geral.

---

## Peça 12 — O grafo de caminhos

GPS não funciona bem entre prédios. Por isso o PucMaps transforma calçadas, escadas e entradas em um **grafo**:

- **nós** (vértices) = cruzamentos, pontas de escada, entradas dos prédios;
- **arestas** = trechos de caminho entre dois nós, com **metros**, **segundos** e se são **acessíveis**.

```
   [Prédio A]●──────●──────●[Prédio B]
                    │
                    │ (escada: ×3, não acessível)
                    │
                    ●[Portaria]
```

Crie `src/core/graph.js`.

### 12.1 Constantes e estrutura

```js
import MAP_CONFIG from "../config/mapConfig.js";
import { edgeAttributes, WALKABLE_HIGHWAYS } from "./classify.js";
import { insideCampus } from "./campus.js";
import { closestPointOnRing, distanceMeters } from "./geometry.js";

const SNAP_EXACT_M = 0.1;
const SNAP_RADIUS_M = 15;
const SNAP_MAX_LINKS = 2;
const LEVEL_CHANGE = { meters: 3, seconds: 10 };
```

A função principal começa com dois `Map`s e duas funções auxiliares:

```js
export function buildGraph(elements, index, places) {
  const nodes = new Map(); // id -> { id, coord, level, placeId? }
  const edges = new Map(); // id -> { id, a, b, meters, seconds, accessible, generated, kind, coords }
  let edgeSeq = 0;

  const addNode = (id, coord, level, placeId) => {
    const existing = nodes.get(id);
    if (existing) {
      if (placeId && !existing.placeId) existing.placeId = placeId;
      return existing;
    }
    const node = { id, coord, level, placeId };
    nodes.set(id, node);
    return node;
  };

  const addEdge = (a, b, data) => {
    if (a === b) return;
    const id = `e${edgeSeq++}`;
    edges.set(id, { id, a, b, ...data });
  };
```

`addNode` nunca duplica: se o nó já existe, devolve o existente. É isso que faz dois caminhos que se cruzam no mesmo nó do OSM ficarem **conectados**.

### 12.2 Passo 1: caminhos viram arestas

Para cada `way` com `highway` em `WALKABLE_HIGHWAYS`:

```js
    const levels = String(tags.level ?? "0").split(";").map((l) => l.trim() || "0");
    const level = levels[0];
    const { multiplier, accessible } = edgeAttributes(tags);
```

Os IDs dos nós ficam no formato `` `${osmId}@${level}` `` (ex.: `123@0`): o mesmo ponto em andares diferentes vira nós diferentes.

Percorra os nós do way, **cortando** em trechos sempre que um nó cair fora do campus (`insideCampus`). Para cada par consecutivo de nós de um trecho:

```js
        const meters = distanceMeters(a.coord, b.coord);
        addEdge(a.id, b.id, {
          meters,
          seconds: (meters / MAP_CONFIG.WALKING_SPEED_MPS) * multiplier,
          accessible,
          generated: false,
          kind: tags.highway,
          coords: [a.coord, b.coord],
        });
```

**Tempo = distância ÷ velocidade × multiplicador.** Uma escada de 10 m vale como 30 m de calçada.

Se o caminho tiver vários andares (`level=0;1`), ligue o mesmo ponto entre andares com arestas `kind: "level"` de `LEVEL_CHANGE` (3 m, 10 s). Guarde a lista de nós de caminho:

```js
  const pathNodes = [...nodes.values()];
  const pathNodeIds = new Set(nodes.keys());
```

### 12.3 Passo 2: cada local ganha nós de entrada

```js
  const placeNodes = new Map(); // placeId -> [nodeIds]
  for (const place of places) {
    const ids = [];
    if (place.entrances.length) {
      for (const ent of place.entrances) {
        ids.push(addNode(`${ent.osmId}@${ent.level}`, ent.coord, ent.level, place.id).id);
      }
    } else {
      let coord = place.centroid;
      if (place.rings[0] && pathNodes.length) {
        const nearest = nearestNodes(coord, pathNodes, 1)[0];
        if (nearest) coord = closestPointOnRing(nearest.node.coord, place.rings[0]);
      }
      ids.push(addNode(`place:${place.id}`, coord, place.level, place.id).id);
    }
    placeNodes.set(place.id, ids);
  }
```

Se o prédio tem entradas marcadas no OSM, elas viram nós. Se não tem, inventamos uma: o ponto do **contorno** do prédio mais perto do caminho mais próximo (assim a rota "chega na parede certa").

A função auxiliar `nearestNodes(coord, candidates, k, maxMeters = Infinity)` calcula a distância até cada candidato, descarta os mais longe que `maxMeters`, ordena e devolve os `k` primeiros como `{ node, meters }`.

### 12.4 Passo 3: ligar as entradas aos caminhos

Uma entrada pode não estar exatamente em cima de uma calçada. Então criamos **arestas geradas** (que vão aparecer tracejadas em laranja):

```js
        let near = nearestNodes(node.coord, pathNodes, SNAP_MAX_LINKS, SNAP_EXACT_M);
        if (!near.length) near = nearestNodes(node.coord, pathNodes, SNAP_MAX_LINKS, SNAP_RADIUS_M);
        if (!near.length) near = nearestNodes(node.coord, pathNodes, 1);
        for (const { node: target, meters } of near) {
          addEdge(node.id, target.id, {
            meters,
            seconds: meters / MAP_CONFIG.WALKING_SPEED_MPS,
            accessible: true,
            generated: true,
            kind: "link",
            coords: [node.coord, target.coord],
          });
        }
```

Três tentativas, da mais exigente para a mais tolerante: "em cima" de um nó (0,1 m), até 15 m (no máximo 2 ligações, para não virar um "leque"), e, em último caso, o nó mais próximo, onde quer que esteja. Pule entradas que já são nós de caminho (`pathNodeIds.has(id)`).

### 12.5 Passo 4: simplificar

Uma calçada curva tem dezenas de nós só para desenhar a curva. Para o Dijkstra, um nó com **exatamente 2 vizinhos** é só "passagem": `A—N—B` pode virar `A——B`, somando metros, segundos e juntando a geometria (`coords`).

```js
  const protectedIds = new Set([...placeNodes.values()].flat());
  simplify(nodes, edges, protectedIds);
```

A função `simplify` monta um mapa de arestas incidentes em cada nó e, para cada nó não protegido com grau 2 (e que não seja um laço nem tenha arestas `link`), cria a aresta combinada e apaga as duas antigas e o nó. Os nós de entrada são **protegidos**: nunca podem sumir. Leia a implementação no repositório com atenção à orientação das coordenadas (`A → N → B`).

> ⚠️ **Erro comum:** apagar itens de um `Map` enquanto percorre o próprio `Map`. Por isso o código faz `for (const node of Array.from(nodes.values()))`: percorre uma **cópia**.

### 12.6 Finalizando

```js
  const adjacency = buildAdjacency(edges);
  const islands = countIslands(nodes, adjacency);

  return {
    nodes, edges, adjacency, placeNodes,
    stats: {
      nodes: nodes.size,
      edges: edges.size,
      islands,
      generated: [...edges.values()].filter((e) => e.generated).length,
      steps: [...edges.values()].filter((e) => e.kind === "steps").length,
    },
  };
}
```

- `buildAdjacency(edges)`: para cada nó, a lista de arestas que tocam nele. É o que o Dijkstra vai consultar ("de onde posso ir a partir daqui?").
- `countIslands(nodes, adjacency)`: quantos pedaços **desconectados** o grafo tem (uma busca em profundidade com pilha). Ilhas indicam calçadas que ninguém ligou no OSM.

Crie também `graphToGeoJSON(graph)`: uma `LineString` por aresta (com `generated`, `steps`, `accessible` nas propriedades) e um `Point` por nó (com `destination: !!n.placeId`).

### 12.7 Ligando ao hook e ao mapa

No `useCampusData`, dentro do `useMemo`:

```js
import { buildGraph, graphToGeoJSON } from "../core/graph.js";
// ...
    const graph = buildGraph(state.elements, index, places);
    return {
      // ...o que já existia
      graph,
      graphGeoJSON: graphToGeoJSON(graph),
    };
```

No `CampusMap`, no efeito de dados, acrescente `map.getSource("graph").setData(campus.graphGeoJSON);`. E crie o efeito que mostra/oculta o grafo:

```jsx
  useEffect(() => {
    const map = mapRef.current;
    if (!ready) return;
    for (const id of ["graph-edges", "graph-nodes"]) {
      map.setLayoutProperty(id, "visibility", showGraph ? "visible" : "none");
    }
  }, [ready, showGraph]);
```

### ✅ Checkpoint

Provisoriamente, deixe `showGraph` como `true` no `MapExplorer` (`useState(true)`). O mapa mostra linhas azuis (caminhos), vermelhas (escadas), tracejadas laranja (ligações geradas), nós brancos (cruzamentos) e laranja (entradas). No console, `campus.graph.stats` mostra algo como centenas de nós e arestas e poucas ilhas. Depois volte para `useState(false)`.

---

## Peça 13 — Rotas com Dijkstra

### 13.1 A ideia do Dijkstra

Imagine jogar uma pedra num lago a partir da origem: a "onda" se espalha pelos caminhos, sempre avançando primeiro pelo ponto **mais perto** (em segundos) ainda não visitado. A primeira vez que a onda tocar uma entrada do destino, esse é o caminho mais rápido.

Para achar rapidamente "o ponto mais perto ainda não visitado", usamos uma **fila de prioridade** (*min-heap*): uma estrutura em que tirar o menor elemento custa pouquíssimo.

### 13.2 O `MinHeap`

No `graph.js`:

```js
class MinHeap {
  constructor() {
    this.items = [];
  }
  get size() {
    return this.items.length;
  }
  push(item) { /* sobe o item até a posição certa */ }
  pop() { /* tira o topo e desce o último até a posição certa */ }
}
```

O heap é um array em que o "pai" do índice `i` está em `(i - 1) >> 1` e os filhos em `2i + 1` e `2i + 2`. `push` coloca no fim e **sobe** trocando com o pai enquanto for menor; `pop` tira o topo, põe o último no lugar e **desce** trocando com o menor filho. Copie a implementação do repositório e acompanhe com um desenho no papel: é um ótimo exercício de estrutura de dados.

### 13.3 `findRoute`

```js
export function findRoute(graph, fromPlaceId, toPlaceId, { accessibleOnly = false } = {}) {
  const sources = graph.placeNodes.get(fromPlaceId) ?? [];
  const targets = new Set(graph.placeNodes.get(toPlaceId) ?? []);
  if (!sources.length || !targets.size) return null;

  const cost = new Map();
  const prev = new Map(); // nodeId -> { from, edge }
  const heap = new MinHeap();
  for (const s of sources) {
    cost.set(s, 0);
    heap.push({ id: s, cost: 0 });
  }
```

🤔 **Por que várias origens?** Um prédio pode ter várias entradas. Colocamos **todas** na fila com custo 0: o algoritmo descobre sozinho por qual porta sair. Do mesmo jeito, para na **primeira** entrada do destino que alcançar.

O laço principal:

```js
  let reached = null;
  while (heap.size) {
    const { id, cost: c } = heap.pop();
    if (c > (cost.get(id) ?? Infinity)) continue;
    if (targets.has(id)) {
      reached = id;
      break;
    }
    for (const e of graph.adjacency.get(id) ?? []) {
      if (accessibleOnly && !e.accessible) continue;
      const next = e.a === id ? e.b : e.a;
      const nc = c + e.seconds;
      if (nc < (cost.get(next) ?? Infinity)) {
        cost.set(next, nc);
        prev.set(next, { from: id, edge: e });
        heap.push({ id: next, cost: nc });
      }
    }
  }
  if (!reached) return null;
```

- `if (c > cost.get(id)) continue;` ignora entradas "velhas" da fila (já achamos caminho melhor para esse nó).
- `accessibleOnly`: a **rota acessível** é só pular arestas não acessíveis. Simples assim!
- `prev` guarda "cheguei em `next` vindo de `id` pela aresta `e`": é o "rastro de migalhas" para refazer o caminho.

Refazendo o caminho de trás para frente:

```js
  const steps = [];
  for (let cur = reached; prev.has(cur); cur = prev.get(cur).from) steps.unshift(prev.get(cur));
```

Depois, percorra `steps` juntando as coordenadas de cada aresta (invertendo quando a aresta foi percorrida "ao contrário": `edge.a === from ? edge.coords : [...edge.coords].reverse()`), somando `meters`, `seconds` e contando escadas (`edge.kind === "steps"`). Devolva:

```js
  return { coords, meters, seconds, stairs, hops: steps.length };
```

### 13.4 Estado das rotas no `MapExplorer`

```jsx
import { findRoute } from "../../core/graph";
import RoutePanel from "./RoutePanel";

  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [showGraph, setShowGraph] = useState(false);

  const route = useMemo(() => {
    if (!campus || !fromId || !toId || fromId === toId) return null;
    const result = findRoute(campus.graph, fromId, toId, { accessibleOnly });
    return result ? { ...result, fromId, toId } : { notFound: true, fromId, toId };
  }, [campus, fromId, toId, accessibleOnly]);
```

🤔 **Por que `useMemo` e não um botão "Calcular"?** A rota é **derivada** de origem, destino e "acessível". O Dijkstra roda em milissegundos, então recalcular sempre que algum deles mudar dá uma experiência instantânea, e não há estado duplicado para sincronizar.

O clique no mapa agora depende da aba:

```jsx
  const handleMapSelect = (id) => {
    if (tab === "routes") {
      if (!fromId || (fromId && toId)) {
        setFromId(id);
        setToId("");
      } else if (id !== fromId) {
        setToId(id);
      }
      return;
    }
    setSelectedId(id);
  };
```

Na aba Rotas: 1º clique = origem, 2º = destino, 3º recomeça. Passe `onSelect={handleMapSelect}` para o `CampusMap`, além de `showGraph={showGraph}` e `route={route && !route.notFound ? route : null}`.

Complete o `onRouteTo` do `PlaceList`:

```jsx
              onRouteTo={(id) => {
                setToId(id);
                if (fromId === id) setFromId("");
                setTab("routes");
              }}
```

E renderize o painel na aba certa:

```jsx
          {campus && tab === "routes" && (
            <RoutePanel
              places={campus.places}
              placesById={campus.placesById}
              fromId={fromId}
              toId={toId}
              onFrom={setFromId}
              onTo={setToId}
              accessibleOnly={accessibleOnly}
              onAccessibleOnly={setAccessibleOnly}
              route={route}
            />
          )}
```

### 13.5 `RoutePanel`

Crie `src/components/MapExplorer/RoutePanel.jsx`. Comece com dois formatadores:

```jsx
const formatMeters = (m) => (m >= 1000 ? `${(m / 1000).toFixed(2).replace(".", ",")} km` : `${Math.round(m)} m`);
const formatTime = (s) => {
  const min = Math.floor(s / 60);
  const sec = Math.round(s % 60);
  return min ? `${min} min ${sec.toString().padStart(2, "0")} s` : `${sec} s`;
};
```

Agrupe os locais por tipo para usar `<optgroup>` nos `<select>`:

```jsx
  const groups = useMemo(() => {
    const map = new Map();
    for (const p of places) {
      const label = typeInfo(p.type).label;
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(p);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [places]);
```

Monte as opções **uma vez** numa variável JSX e reutilize nos dois `<select>`:

```jsx
  const options = (
    <>
      <option value="">Escolha um local</option>
      {groups.map(([label, list]) => (
        <optgroup key={label} label={label}>
          {list.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </optgroup>
      ))}
    </>
  );
```

`<> ... </>` é um **Fragment**: agrupa elementos sem criar uma tag extra no HTML.

A interface do painel, em ordem:

1. Uma dica (`.map-panel-hint`): "Escolha nas listas ou clique no mapa: o 1º clique é a origem, o 2º o destino."
2. `<select value={fromId} onChange={(e) => onFrom(e.target.value)}>{options}</select>` dentro de um `label.route-field` com bolinha verde (`.route-dot.start`).
3. Botões **Inverter** (`onFrom(toId); onTo(fromId);`) e **Limpar** (`onFrom(""); onTo("");`), desabilitados se nada estiver escolhido.
4. O `<select>` de destino (`.route-dot.end`).
5. O checkbox **Rota acessível (evita escadas)** com o ícone `TbWheelchair` (de `react-icons/tb`): `checked={accessibleOnly}` e `onChange={(e) => onAccessibleOnly(e.target.checked)}`.
6. Mensagens: "Origem e destino são o mesmo local." e, se `route?.notFound`, o aviso de que não há caminho (sugerindo desmarcar "Rota acessível" quando ela estiver ligada).
7. O cartão do resultado (`.route-card`): origem e destino (`placesById.get(route.fromId)?.name`), **Distância** (`formatMeters`), **Tempo a pé** (`formatTime`), **Escadas** (`TbStairs`: "nenhuma" ou "N trecho(s)") e a nota "Tempo estimado a 1,4 m/s; escadas contam 3× e piso irregular 1,5×, como no projeto original."

### 13.6 Desenhando a rota

No `CampusMap`:

```jsx
  useEffect(() => {
    const map = mapRef.current;
    if (!ready) return;
    if (!route) {
      map.getSource("route").setData(EMPTY);
      return;
    }
    popupRef.current?.remove();
    const { coords } = route;
    map.getSource("route").setData({
      type: "FeatureCollection",
      features: [
        { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } },
        { type: "Feature", properties: { end: "start" }, geometry: { type: "Point", coordinates: coords[0] } },
        { type: "Feature", properties: { end: "end" }, geometry: { type: "Point", coordinates: coords.at(-1) } },
      ],
    });
    map.fitBounds(boundsOf(coords), { padding: 70, maxZoom: 18.5, duration: 900 });
  }, [ready, route]);
```

A linha da rota, um ponto verde no início e um azul-escuro no fim (a camada `route-ends` usa `["match", ["get", "end"], "start", "#2e7d32", ROUTE]`). `coords.at(-1)` pega o último elemento do array.

### ✅ Checkpoint

- Na aba **Rotas**, escolha "Portaria 3" como origem e a cantina do Prédio 16 como destino: uma linha azul-escura aparece e o mapa enquadra o trajeto. O cartão mostra distância, tempo e escadas.
- Marque **Rota acessível**: se o caminho mais rápido tinha escadas, a linha muda para um trajeto sem escadas (geralmente mais longo).
- Clique em dois prédios no mapa com a aba Rotas aberta: origem e destino são preenchidos.
- Na aba Locais, "Rota até aqui" leva para a aba Rotas com o destino preenchido.

---

## Peça 14 — Painel do grafo, fonte dos dados e fundo raster

### 14.1 `GraphPanel`

Crie `src/components/MapExplorer/GraphPanel.jsx`, um componente simples, só com props:

```jsx
export default function GraphPanel({ stats, showGraph, onShowGraph }) {
  return (
    <div className="graph-panel">
      <p className="map-panel-hint">
        O GPS não funciona bem entre prédios. Por isso o PUCMaps transforma as calçadas, escadas e entradas do
        campus em um <strong>grafo</strong>: ...
      </p>

      <button
        type="button"
        className={`graph-toggle ${showGraph ? "active" : ""}`}
        aria-pressed={showGraph}
        onClick={() => onShowGraph(!showGraph)}
      >
        {showGraph ? "Ocultar grafo" : "Mostrar grafo no mapa"}
      </button>
```

Abaixo, uma lista de definições (`<dl className="graph-stats">`) com **Nós**, **Arestas**, **Trechos de escada** e **Ilhas (partes soltas)**, formatados com `toLocaleString("pt-BR")` (1.234 em vez de 1234). E uma legenda (`.graph-legend`) explicando cada cor: caminho azul, escada vermelha, ligação gerada laranja tracejada, nó branco, entrada laranja.

No `MapExplorer`:

```jsx
          {campus && tab === "graph" && (
            <GraphPanel stats={campus.graph.stats} showGraph={showGraph} onShowGraph={setShowGraph} />
          )}
```

### 14.2 `DataSource` — de onde vieram os dados

Crie `src/components/MapExplorer/DataSource.jsx`:

```jsx
import { FiDatabase, FiRefreshCw } from "react-icons/fi";

const LABELS = {
  overpass: "OpenStreetMap, ao vivo (API Overpass)",
  cache: "OpenStreetMap, do cache deste navegador",
  snapshot: "cópia local (public/data)",
};

function timeAgo(ts) {
  if (!ts) return null;
  const min = Math.round((Date.now() - ts) / 60000);
  if (min < 1) return "agora há pouco";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `há ${h} h`;
  return `há ${Math.round(h / 24)} dias`;
}
```

O componente recebe `{ meta, campus, updating, onReload }`, devolve `null` se não houver `meta` (um componente pode não desenhar nada!) e mostra num `<footer className="data-source">`:

- "Dados: **{LABELS[meta.source]}**" + há quanto tempo (ou a data de geração, se for a cópia local);
- "{elementCount} elementos OSM → {places.length} locais, processados em {processMs} ms";
- se `updating`: um *spinner* + "Buscando a versão ao vivo no OpenStreetMap...";
- se não está atualizando e há `meta.fallbackReason`: "O Overpass não respondeu; seguindo com a cópia local.";
- um botão com `FiRefreshCw` que chama `onReload`, desabilitado enquanto `updating`, com um `<span className="sr-only">` para leitores de tela.

No `MapExplorer`, logo após o `.map-panel` e ainda dentro do `<aside>`:

```jsx
        <DataSource meta={meta} campus={campus} updating={updating} onReload={reload} />
```

### 14.3 Trocando o fundo (vetorial × raster)

No `CampusMap`:

```jsx
const VECTOR_LAYERS = ["base-land", "base-street-casing", "base-street", "base-building", "base-building-line"];

  useEffect(() => {
    const map = mapRef.current;
    if (!ready) return;
    const raster = baseId === "raster";
    map.setLayoutProperty("osm-raster", "visibility", raster ? "visible" : "none");
    for (const id of VECTOR_LAYERS) map.setLayoutProperty(id, "visibility", raster ? "none" : "visible");
  }, [ready, baseId]);
```

O fundo **Vetorial** é desenhado com os próprios dados do campus; o **Raster** usa as imagens prontas (*tiles*) do OpenStreetMap. Os locais, o grafo e a rota continuam por cima nos dois casos.

### 14.4 Resumo: React ↔ MapLibre

Agora o `CampusMap` está completo. Repare no padrão que você seguiu:

| Mudança no React | Chamada no MapLibre |
| --- | --- |
| Chegaram os dados | `source.setData(geojson)` |
| Trocou o fundo / mostrou o grafo | `map.setLayoutProperty(id, "visibility", ...)` |
| Escolheu um local | `map.setFilter(...)` + `map.flyTo(...)` + popup |
| Calculou uma rota | `source.setData(rota)` + `map.fitBounds(...)` |
| Clicou "Ver o campus todo" (`fitKey`) | `map.fitBounds(...)` |

Cada linha é um `useEffect` com suas próprias dependências.

### ✅ Checkpoint

- Aba **Grafo**: os números aparecem; "Mostrar grafo no mapa" desenha o grafo.
- O rodapé da lateral mostra a fonte dos dados. Clique no 🔄: aparece "Buscando a versão ao vivo..." e depois "ao vivo (API Overpass), agora há pouco".
- Os botões **Vetorial / Raster (OSM)** no canto do mapa trocam o fundo.

---

## Peça 15 — Carregamento sob demanda e créditos

O `maplibre-gl` tem ~800 KB. Não faz sentido o navegador baixar isso antes de mostrar até o título da página.

> 📘 **Conceito: `React.lazy` + `Suspense`.** `lazy(() => import("..."))` transforma um componente num "pacote separado", baixado só quando for desenhado pela primeira vez. `<Suspense fallback={...}>` mostra algo (o *fallback*) enquanto esse pacote chega.

O `App.jsx` final:

```jsx
import { lazy, Suspense } from "react";
import { FaMapLocationDot } from "react-icons/fa6";
import { FiExternalLink } from "react-icons/fi";
import PageLayout from "./components/PageLayout/PageLayout";

const MapExplorer = lazy(() => import("./components/MapExplorer/MapExplorer"));

const ORIGINAL_REPO = "https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2026-1-ti5-6904100-pucmaps";
```

```jsx
function App() {
  return (
    <PageLayout icon={FaMapLocationDot} brand="PUCMaps" title="..." description="...">
      <Suspense fallback={<p className="map-fallback">Carregando mapa...</p>}>
        <MapExplorer />
      </Suspense>

      <section className="credits">
        <p>
          Versão simplificada do <strong>PUCMaps</strong>, projeto vencedor do melhor trabalho interdisciplinar de{" "}
          <strong>TI5</strong> da Engenharia de Software da PUC Minas ...
        </p>
        <a href={ORIGINAL_REPO} target="_blank" rel="noreferrer">
          <FiExternalLink aria-hidden="true" /> Repositório original
        </a>
      </section>
    </PageLayout>
  );
}
```

Copie o texto completo dos créditos (com os nomes dos autores do projeto original) do `App.jsx` do repositório. Dar crédito a quem fez o trabalho original é parte do trabalho bem feito. 🙌

🤔 **Por que o `{" "}`?** O JSX remove espaços em quebras de linha. `{" "}` força um espaço entre "de" e "TI5".

### ✅ Checkpoint

```bash
npm run build
npm run preview
```

O build termina sem erros e a pasta `dist/assets` tem um arquivo JS separado e grande (o MapLibre). Em `http://localhost:4173`, o título aparece primeiro e "Carregando mapa..." pisca rapidamente antes do mapa. No DevTools → Network, você vê o arquivo do MapLibre sendo baixado **depois** do principal.

---

## Peça 16 — Deploy na Vercel

Como o projeto não tem back-end nem variáveis de ambiente, publicar é simples:

1. Crie um repositório no GitHub e envie o projeto (`git init`, `git add .`, `git commit`, `git push`). Confira que `node_modules` e `dist` estão no `.gitignore` (o template do Vite já faz isso) e que `public/data/campus-overpass.json` **foi** enviado.
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no seu repositório. A Vercel detecta o preset **Vite** sozinha (comando `npm run build`, pasta `dist`).
3. Clique em **Deploy**.

Não há variáveis de ambiente para cadastrar.

💡 De tempos em tempos, rode `npm run snapshot` de novo e faça commit do JSON atualizado: o OpenStreetMap é colaborativo e o mapa do campus vai melhorando.

### ✅ Checkpoint

Abra a URL que a Vercel gerou (ex.: `seu-projeto.vercel.app`) no computador e no celular. O mapa abre, os ícones e nomes aparecem e as rotas funcionam.

> ⚠️ **Erro comum:** o mapa fica em branco só no site publicado. Quase sempre é o worker: confira o `?worker&url` no `CampusMap.jsx`, o `setWorkerUrl` e o `worker.format: "es"` no `vite.config.js`.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre a página com a faixa azul, título e o mapa.
- [ ] Na primeira visita, os dados vêm da **cópia local** e, em segundo plano, do **Overpass**; na segunda, do **cache**.
- [ ] A lista mostra ~105 locais em ordem "humana" (Prédio 2 antes do Prédio 10).
- [ ] A busca ignora acentos ("predio" acha "Prédio") e aceita números ("34").
- [ ] Os chips filtram por tipo e mostram a quantidade.
- [ ] Clicar na lista ou no mapa voa até o local, destaca o contorno e abre o popup.
- [ ] A aba Rotas calcula distância, tempo e escadas; "Inverter" e "Limpar" funcionam.
- [ ] A rota acessível evita escadas (ou avisa que não há caminho sem elas).
- [ ] A aba Grafo mostra os números e desenha o grafo no mapa com as cores da legenda.
- [ ] O botão 🔄 apaga o cache e busca ao vivo de novo.
- [ ] Vetorial/Raster trocam o fundo.
- [ ] `npm run lint` não acusa erros; `npm run build` funciona.
- [ ] O site publicado na Vercel funciona no celular.

---

## 🚀 Desafios para ir além

1. **Rota a partir da minha localização:** use `navigator.geolocation.getCurrentPosition` para criar um nó temporário na posição do usuário, ligá-lo ao nó de caminho mais próximo (reaproveite a lógica de `nearestNodes`) e calcular a rota até um prédio.
2. **Lista de instruções passo a passo:** a partir das arestas da rota, gere textos como "siga 40 m pela calçada", "suba a escada" (use `edge.kind`).
3. **Link compartilhável:** guarde `fromId`, `toId` e `accessibleOnly` na URL (`URLSearchParams` + `history.replaceState`) para alguém abrir a mesma rota.
4. **Favoritos:** permita marcar locais com uma estrela e salve a lista no `localStorage`, mostrando os favoritos no topo da lista.
5. **Testes automatizados:** instale o Vitest e escreva testes para `distanceMeters`, `isPointInPolygon`, `classifyDestination` e `findRoute` (com um grafo pequeno montado à mão). Como o `core` não depende do React, isso é fácil!
6. **Outro campus:** troque o `CAMPUS_POLYGON` e o `CENTER` pelo contorno de outro campus da PUC Minas (desenhe-o em [geojson.io](https://geojson.io)), rode `npm run snapshot` e veja o projeto funcionar com outro lugar.

---

## 📚 Glossário rápido / referências

| Termo | Significado |
| --- | --- |
| **Componente** | Função que devolve JSX; uma peça reutilizável da interface |
| **Props** | Dados que o componente pai passa para o filho |
| **Estado (`useState`)** | Valor que, ao mudar, faz o componente ser desenhado de novo |
| **`useEffect`** | Código que roda depois da renderização para lidar com o "mundo externo" |
| **`useRef`** | Caixinha que guarda um valor entre renderizações sem redesenhar |
| **`useMemo` / `useCallback`** | Guardam um resultado / uma função para não refazer à toa |
| **Hook personalizado** | Função `useAlgo` que agrupa lógica com hooks e pode ser reutilizada |
| **`React.lazy` / `Suspense`** | Carregar um componente sob demanda e mostrar algo enquanto chega |
| **CORS** | Regra do navegador que só permite chamar APIs de outro domínio se elas autorizarem |
| **Stale-while-revalidate** | Mostrar o dado guardado na hora e atualizar em segundo plano |
| **GeoJSON** | Formato JSON para dados geográficos (`Point`, `LineString`, `Polygon`) |
| **OSM / Overpass QL** | OpenStreetMap e a linguagem de consulta da API Overpass |
| **Grafo** | Conjunto de nós ligados por arestas |
| **Dijkstra** | Algoritmo que acha o caminho de menor custo num grafo com pesos positivos |
| **Min-heap** | Fila de prioridade que entrega sempre o menor elemento rapidamente |
| **XSS** | Ataque em que um texto malicioso vira código executado na página |

Documentação oficial:

- React: [react.dev/learn](https://react.dev/learn)
- Vite: [vite.dev/guide](https://vite.dev/guide/)
- MapLibre GL JS: [maplibre.org/maplibre-gl-js/docs](https://maplibre.org/maplibre-gl-js/docs/) e a [especificação de estilos](https://maplibre.org/maplibre-style-spec/)
- OpenStreetMap: [wiki.openstreetmap.org](https://wiki.openstreetmap.org/wiki/Main_Page) · Overpass API: [wiki.openstreetmap.org/wiki/Overpass_API](https://wiki.openstreetmap.org/wiki/Overpass_API) · teste consultas em [overpass-turbo.eu](https://overpass-turbo.eu)
- GeoJSON: [geojson.org](https://geojson.org)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- MDN — fetch: [developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API) · AbortController: [developer.mozilla.org/pt-BR/docs/Web/API/AbortController](https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController)
- Algoritmo de Dijkstra (visualização): [visualgo.net/en/sssp](https://visualgo.net/en/sssp)
- Projeto original PUCMaps: [github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2026-1-ti5-6904100-pucmaps](https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2026-1-ti5-6904100-pucmaps)

Bom trabalho! Agora que você montou o castelo inteiro, desmonte uma peça, mude algo e veja o que acontece: é assim que se aprende de verdade. 🧱🗺️
