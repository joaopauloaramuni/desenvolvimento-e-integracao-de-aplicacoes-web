# 🧱 Tutorial: construindo o Ônibus BH passo a passo

> Você vai construir, do zero, um site para **consultar as linhas de ônibus de Belo Horizonte**: busca por número ou nome, o **trajeto no mapa**, o **quadro de horários** da BHTrans (dias úteis, sábado, domingo/feriado), a **posição dos ônibus em tempo real** e as **linhas que passam perto dos campi da PUC Minas**.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você vai encaixar uma peça de cada vez, conferir que ela ficou firme (✅ Checkpoint) e só então passar para a próxima. No final, o que estiver na sua tela será exatamente o projeto `OnibusBH` do repositório.

> 💡 **Combinado:** digite o código. Copiar e colar (ou pedir para uma IA gerar) faz funcionar, mas não faz aprender. Quando travar, releia a explicação e compare com o arquivo final no repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** organizado em camadas (`config`, `core`, `services`, `hooks`, `components`, `api`, `scripts`).
- Usar **componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`), **referências** (`useRef`) e **memorização** (`useMemo`).
- Criar **hooks personalizados** (`useCarregar`, `useRota`, `useAgora`, `useOnibusAoVivo`).
- Fazer **rotas sem biblioteca**, usando o `#` da URL.
- Escrever um **script Node** que baixa e processa dados abertos (**GTFS**) e gera JSONs estáticos.
- Lidar com **datas, fuso horário e feriados** (inclusive a Páscoa!).
- Integrar o **MapLibre GL JS** (biblioteca de mapas que não é React) num componente React.
- Proteger uma **chave de API** com uma **função serverless** (Vercel Function) e um **middleware do Vite**.
- Ler um formato binário (**Protocol Buffers**) byte a byte.
- Fazer **polling** (perguntar ao servidor de tempos em tempos) e pausar quando a aba está escondida.
- Publicar na **Vercel** com variáveis de ambiente.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
| --- | --- | --- |
| **Node.js 22+** | Vite, script de dados e a flag `--env-file-if-exists` | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **Editor** (VS Code) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Git + GitHub** | Versionar e fazer deploy | [github.com](https://github.com) |
| **Conta na Vercel** | Publicar o site e a função serverless | [vercel.com](https://vercel.com) — entre com o GitHub |
| **URL do GTFS-RT da PBH** *(opcional)* | Ver os ônibus ao vivo | Veja abaixo |

### 🔑 Como obter a URL do tempo real (opcional)

1. Abra [dados.pbh.gov.br/dataset/gtfs-rt](https://dados.pbh.gov.br/dataset/gtfs-rt) (Portal de Dados Abertos da PBH).
2. Entre no recurso **`vehicle-positions`** (posição dos veículos).
3. Copie a **URL completa** do recurso, **com a chave** que vem nela. Você vai colá-la no `.env.local` na Peça 12, no lugar de `SUA_URL_COM_CHAVE_AQUI`.

> ⚠️ Essa URL contém uma **chave pessoal**. Nunca a coloque no código, num print ou no GitHub. A PBH pode trocá-la sem aviso: se o site disser "chave inválida", pegue a URL atual no portal.

**Sem essa URL, tudo funciona** (busca, mapa, horários, linhas perto da PUC), só sem os ônibus ao vivo.

---

## 🗺️ Mapa das peças

```
Peça 1  Projeto Vite do zero ................ create vite, dependências, limpeza
Peça 2  Moldura da página ................... index.html, index.css, PageLayout
Peça 3  Configuração ........................ src/config/appConfig.js
Peça 4  Ferramentas puras ................... core/texto.js, core/geometria.js
Peça 5  O script que fabrica os dados ....... scripts/dados.mjs (GTFS → JSON)
Peça 6  Lendo os dados no navegador ......... services/dadosService.js + hooks/useCarregar.js
Peça 7  Rotas com # e a busca ............... hooks/useRota.js + Letreiro + BuscaLinhas + App
Peça 8  Horários, fuso e feriados ........... core/horarios.js + hooks/useAgora.js
Peça 9  O mapa .............................. Mapa.jsx + MapaLazy.jsx
Peça 10 A página de uma linha ............... LinhaDetalhe + QuadroHorarios
Peça 11 Linhas perto da PUC ................. CampusProximos
Peça 12 Tempo real no servidor .............. api/_gtfsrt.js, api/_pbh.js, api/pbh.js, vite.config.js
Peça 13 Tempo real no navegador ............. tempoRealService + useOnibusAoVivo + StatusAoVivo
Peça 14 Deploy na Vercel
```

Árvore de pastas final (sem `node_modules`):

```text
OnibusBH/
├── .env.example            ← modelo das variáveis (sem valores)
├── .gitignore
├── index.html
├── package.json
├── vite.config.js          ← plugin que atende /api/pbh no npm run dev
├── api/
│   ├── pbh.js              ← Vercel Function (rota /api/pbh em produção)
│   ├── _pbh.js             ← lógica da rota (compartilhada com o Vite)
│   └── _gtfsrt.js          ← leitor de Protocol Buffers
├── scripts/
│   ├── dados.mjs           ← baixa o GTFS e gera public/data
│   └── screenshots.mjs     ← (extra) capturas de tela com Playwright
├── public/
│   ├── data/linhas.json, campus.json, linhas/<id>.json   ← gerados
│   ├── favicon.png
│   └── pucminas-logo.png
└── src/
    ├── main.jsx, App.jsx, index.css
    ├── assets/images/pucminas-logo.png
    ├── config/appConfig.js
    ├── core/      texto.js, geometria.js, horarios.js
    ├── services/  dadosService.js, tempoRealService.js
    ├── hooks/     useCarregar.js, useRota.js, useAgora.js, useOnibusAoVivo.js
    └── components/
        ├── PageLayout/   ├── Letreiro/      ├── BuscaLinhas/
        ├── CampusProximos/ ├── LinhaDetalhe/ ├── QuadroHorarios/
        ├── StatusAoVivo/ └── Mapa/ (Mapa.jsx, MapaLazy.jsx, Mapa.css)
```

🤔 **Por que separar assim?**

| Pasta | Responsabilidade | Roda onde? |
| --- | --- | --- |
| `config/` | Constantes (campi, URLs, mapa) | Navegador **e** Node |
| `core/` | Regras puras: texto, geometria, horários | Navegador **e** Node |
| `scripts/` | Preparar os dados antes do site rodar | Node (sua máquina / build) |
| `services/` | Conversar com arquivos e com a API | Navegador |
| `hooks/` | Ligar serviços ao estado do React | Navegador |
| `components/` | O que aparece na tela | Navegador |
| `api/` | Código de **servidor** (guarda a chave) | Vercel / Vite |

Como `config` e `core` não dependem do React, o script Node reaproveita os mesmos arquivos.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Esqueleto com o Vite

O **Vite** cria e roda projetos front-end: sobe um servidor de desenvolvimento rápido e, no fim, gera os arquivos otimizados (*build*).

```bash
npm create vite@latest OnibusBH -- --template react
cd OnibusBH
npm install
```

### 1.2 Dependências

```bash
npm install maplibre-gl react-icons
npm install -D oxlint yauzl playwright
```

| Pacote | Para que serve |
| --- | --- |
| `react`, `react-dom` (19) | React e a ponte com o navegador (vieram com o template) |
| `maplibre-gl` (6) | Mapas vetoriais com WebGL, grátis e sem token |
| `react-icons` | Ícones como componentes (`FiSearch`, `FaBusSimple`...) |
| `vite`, `@vitejs/plugin-react` | Servidor e build |
| `oxlint` | *Linter*: aponta erros no código |
| `yauzl` | Ler arquivos `.zip` no Node (o GTFS vem zipado) |
| `playwright` | (extra) Navegador automatizado para tirar prints |

Versões principais do projeto final: `react ^19.2`, `maplibre-gl ^6.11`, `vite ^8.3`, `yauzl ^3.2`. Se algo quebrar com versões mais novas, use as do `package.json` do repositório.

### 1.3 Scripts do `package.json`

```json
"scripts": {
  "predev": "node --env-file-if-exists=.env.local scripts/dados.mjs --se-faltar",
  "dev": "vite",
  "prebuild": "node --env-file-if-exists=.env.local scripts/dados.mjs --se-faltar",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "dados": "node --env-file-if-exists=.env.local scripts/dados.mjs",
  "screenshots": "node scripts/screenshots.mjs"
}
```

🤔 **O que são `predev` e `prebuild`?** O `npm` roda automaticamente um script chamado `pre<nome>` **antes** de `<nome>`. Assim, `npm run dev` primeiro garante que os dados existem (Peça 5). A flag `--env-file-if-exists=.env.local` faz o Node ler o `.env.local` se ele existir (recurso do Node 22).

### 1.4 Limpeza e pastas

Apague `src/App.css`, `src/assets/react.svg`, `public/vite.svg` e, se existir, o `eslint.config.js`. Crie as pastas:

```bash
mkdir -p src/config src/core src/services src/hooks src/components scripts api public/data
```

Copie do repositório `src/assets/images/pucminas-logo.png`, `public/favicon.png` e `public/pucminas-logo.png`.

### 1.5 `.gitignore` e `.env.example`

Garanta que o `.gitignore` tenha:

```
node_modules
dist
.cache
.env.local
.env.*.local
.vercel
```

`.cache` vai guardar o `.zip` do GTFS e `.env.local` vai guardar sua chave: **nenhum dos dois pode ir para o GitHub**.

Crie o `.env.example` (este **vai** para o GitHub, mas **sem valores**):

```properties
# Feed GTFS-Realtime da PBH (posição dos ônibus em tempo real).
# Copie a URL COMPLETA, com a chave, do recurso "vehicle-positions" em:
# https://dados.pbh.gov.br/dataset/gtfs-rt
PBH_GTFS_RT_URL=

# Opcional: outra URL para o GTFS estático, usada pelo npm run dados.
PBH_GTFS_URL=
```

> 📘 **Conceito: variável de ambiente.** É um valor que fica **fora do código** (num arquivo `.env.local` ou no painel da hospedagem) e é lido quando o programa roda. Serve para segredos e para coisas que mudam entre ambientes. O `.env.example` documenta **quais** variáveis existem, sem revelar os valores.

### ✅ Checkpoint

`npx vite` (ainda sem os dados, por isso não use `npm run dev` agora) abre a página padrão do Vite em `http://localhost:5173`, talvez sem estilo. Normal.

---

## Peça 2 — A moldura da página

### 2.1 `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Ônibus BH - React</title>

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Doto:wght@800&family=Montserrat:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

Duas fontes: **Montserrat** para o texto e **Doto**, uma fonte de "matriz de pontos" que imita o letreiro eletrônico dos ônibus. 🚌

### 2.2 `src/main.jsx`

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

- `createRoot` entrega a `div#root` para o React.
- `<StrictMode>` é um "fiscal" de desenvolvimento: monta, desmonta e monta de novo os componentes para revelar efeitos sem limpeza. Lembre disso nas Peças 6 e 9.

> 📘 **Conceito: componente.** Uma **função que devolve o que deve aparecer na tela**, em **JSX** (HTML dentro do JS). Nome com letra maiúscula. É a peça de LEGO do React.

### 2.3 `src/index.css`

Comece com o reset e as variáveis de cor da PUC Minas:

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

Mais abaixo, as variáveis próprias deste projeto, as cores do letreiro:

```css
:root {
  --letreiro-fundo: #00283d;
  --letreiro-led: #ffb21a;
}
```

Complete com o `body` (fonte Montserrat, fundo), as cores de mensagens (`--error-*`, `--success-*`, `--warning-*`) e as classes compartilhadas: `.estado` e `.estado-erro` (mensagens de carregando/erro), `.fonte-dados` (rodapé sobre a origem dos dados) e `.visualmente-oculto` (texto só para leitores de tela). Consulte o `src/index.css` do repositório para os detalhes visuais.

### 2.4 `PageLayout`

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

> 📘 **Conceito: props.** São os "parâmetros" do componente, passados como atributos: `<PageLayout brand="Ônibus BH" />`. `children` é especial: tudo o que vai **entre** a abertura e o fechamento da tag. `icon: Icon` renomeia a prop para maiúscula, porque em JSX componentes precisam começar com maiúscula.

Continue:

```jsx
    {title && (
      <section className="page-intro">
        <span className="page-label">PUC MINAS</span>
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
        <div className="page-divider" />
      </section>
    )}

    <main className="page-content">{children}</main>

    <footer className="page-footer">Projeto didático · PUC Minas · React + Vite</footer>
  </div>
);

export default PageLayout;
```

`{title && (...)}` é **renderização condicional**: sem `title`, o bloco do título não aparece. Isso vai ser útil na página de uma linha, que tem seu próprio cabeçalho.

Crie `PageLayout.css` com `.page-container`, `.page-hero` (faixa azul em gradiente), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer` (consulte o arquivo final).

### 2.5 `App.jsx` provisório

```jsx
import { FaBusSimple } from "react-icons/fa6";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={FaBusSimple}
      brand="Ônibus BH"
      title="Horários e ônibus ao vivo em BH"
      description="Procure uma linha pelo número ou pelo nome, veja o trajeto no mapa, o quadro de horários da BHTrans e onde os ônibus estão agora."
    >
      <p>Em construção...</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint

`npx vite` → o card com a faixa azul, logo da PUC, ícone de ônibus, título e "Em construção...".

---

## Peça 3 — A configuração

Crie `src/config/appConfig.js`. Ele será importado **pelo navegador e pelo script Node**.

```js
const BASE_URL = import.meta.env?.BASE_URL ?? "/";
```

`import.meta.env` só existe dentro do Vite. No Node ele é `undefined`: o `?.` evita o erro e o `??` usa `"/"`.

### 3.1 Os campi

```js
export const CAMPI = [
  {
    id: "coracao-eucaristico",
    nome: "Coração Eucarístico",
    endereco: "Av. Dom José Gaspar, 500 - Coração Eucarístico",
    coords: [-43.9925, -19.9221],
  },
  {
    id: "lourdes",
    nome: "Lourdes",
    endereco: "Bairro de Lourdes, região Centro-Sul",
    coords: [-43.9445, -19.9335],
  },
];
```

> ⚠️ **Erro comum:** a ordem das coordenadas. No **GeoJSON** e no MapLibre é **`[longitude, latitude]`** (BH: ≈ -43,9 e -19,9). No Google Maps aparece ao contrário. Mapa no meio do oceano = ordem trocada.

### 3.2 Dados, mapa e tempo real

```js
export const DADOS = {
  GTFS_URL: "https://s3.amazonaws.com/mobilibus-uploads/gtfs/GTFSBHTRANS.zip",
  PASTA: `${BASE_URL}data`,
  RAIO_CAMPUS_M: 500,
  TOLERANCIA_TRACADO: 0.00004,
};

export const MAPA = {
  ESTILO_URL: "https://tiles.openfreemap.org/styles/positron",
  RASTER_TILES: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
  RASTER_ATRIBUICAO: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  GLYPHS_URL: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  CENTRO: [-43.9386, -19.9191],
  ZOOM: 12,
  MIN_ZOOM: 9,
  MAX_ZOOM: 19,
};

export const TEMPO_REAL = {
  PATH: "/api/pbh",
  INTERVALO_MS: 20_000,
};
```

- `GTFS_URL`: o arquivo público com **todas** as linhas, pontos e horários da BHTrans (sem chave).
- `RAIO_CAMPUS_M`: um ponto a até 500 m conta como "perto do campus".
- `ESTILO_URL`: o fundo do mapa vem do **OpenFreeMap**, gratuito e sem cadastro. Se ele falhar, usamos os blocos do OpenStreetMap (`RASTER_TILES`).
- `TEMPO_REAL.PATH`: a rota do **nosso** servidor (nunca a URL da PBH, que tem chave!).
- `20_000`: o `_` é só um separador visual de milhar; vale 20000 ms.

### ✅ Checkpoint

`npm run lint` sem erros.

---

## Peça 4 — Ferramentas puras: texto e geometria

### 4.1 `src/core/texto.js`

Busca sem acento:

```js
export const normalizar = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
```

`"Coração"` → `"coracao"`. O `normalize("NFD")` separa letra e acento; a regex remove os acentos.

Os nomes do GTFS vêm em CAIXA ALTA (`"CAETANO FURQUIM/NOVA CINTRA"`). A função `titulo` deixa bonito (`"Caetano Furquim / Nova Cintra"`):

```js
const MINUSCULAS = new Set(["a", "as", "o", "os", "e", "de", "da", "das", "do", "dos", "na", "no", "em", "via", "x"]);
const SIGLAS = new Set(["BH", "PUC", "UFMG", "MOVE", "BRT", "CEFET", "UPA", /* ... */]);

export function titulo(texto) {
  const limpo = String(texto ?? "")
    .replace(/\s*\/\s*/g, " / ")
    .replace(/\s+/g, " ")
    .trim();
  if (!limpo || limpo !== limpo.toUpperCase()) return limpo; // já está em formato misto
  return limpo
    .split(" ")
    .map((palavra, i) => {
      if (SIGLAS.has(palavra.replace(/[^A-Z]/g, ""))) return palavra;
      const minuscula = palavra.toLocaleLowerCase("pt-BR");
      if (i > 0 && MINUSCULAS.has(minuscula)) return minuscula;
      return minuscula.replace(/(^|[-(])(\p{L})/gu, (_, antes, letra) => antes + letra.toLocaleUpperCase("pt-BR"));
    })
    .join(" ");
}
```

Palavra por palavra: siglas ficam maiúsculas, preposições ("de", "da") ficam minúsculas (exceto a primeira palavra), o resto ganha inicial maiúscula (também depois de hífen ou parêntese). A lista completa de siglas está no repositório. Um `Set` é usado porque `has()` é instantâneo.

E a ordenação "natural" dos números de linha:

```js
export const compararCodigo = (a, b) => a.localeCompare(b, "pt-BR", { numeric: true, sensitivity: "base" });
```

Sem `numeric: true`, "101" viria antes de "30" (compara caractere a caractere).

### 4.2 `src/core/geometria.js`

Distância em metros entre dois pontos na Terra (**fórmula de Haversine**):

```js
const RAIO_TERRA_M = 6_371_000;
const rad = (graus) => (graus * Math.PI) / 180;

export function distanciaM([lon1, lat1], [lon2, lat2]) {
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA_M * Math.asin(Math.sqrt(a));
}

export const minutosAPe = (metros) => Math.max(1, Math.ceil(metros / 1.3 / 60));
```

Não precisa decorar a fórmula: entra dois pontos, sai metros. `minutosAPe` considera 1,3 m/s e arredonda para cima (no mínimo 1 min).

Complete o arquivo com:

- `limites(pontos)`: o retângulo `[[oeste, sul], [leste, norte]]` que envolve todos os pontos (usado para enquadrar o mapa).
- `simplificar(pontos, tolerancia)`: o algoritmo de **Douglas-Peucker**, que remove pontos quase alinhados de um traçado. Ele liga o primeiro ao último ponto, acha o ponto mais distante dessa reta; se a distância passar da tolerância, mantém esse ponto e repete nas duas metades. O projeto usa uma **pilha** em vez de recursão, porque um traçado pode ter milhares de pontos. Leia a implementação no repositório com um desenho no papel.

🤔 **Por que simplificar?** Um trajeto do GTFS pode ter 3.000 pontos. Com tolerância de ~4 m, sobram algumas centenas, e o desenho fica idêntico a olho nu. Os arquivos ficam muito menores.

### ✅ Checkpoint

No console do navegador (importando os módulos num teste rápido):

```js
titulo("CAETANO FURQUIM/NOVA CINTRA"); // "Caetano Furquim / Nova Cintra"
["9250", "30", "101"].sort(compararCodigo); // ["30", "101", "9250"]
distanciaM([-43.9925, -19.9221], [-43.9445, -19.9335]); // ≈ 5.200 m (Coração Eucarístico → Lourdes)
```

---

## Peça 5 — O script que fabrica os dados

### 5.1 O que é GTFS

O **GTFS** (*General Transit Feed Specification*) é o formato padrão mundial para dados de transporte público. É um `.zip` com vários arquivos `.txt` em formato CSV:

| Arquivo | O que tem |
| --- | --- |
| `routes.txt` | As linhas (número, nome, cor) |
| `trips.txt` | Cada viagem de cada linha (sentido, destino, traçado, calendário) |
| `stops.txt` | Os pontos de ônibus (nome, lat, lon) |
| `stop_times.txt` | Em que horário cada viagem passa em cada ponto (**milhões de linhas!**) |
| `shapes.txt` | O desenho do trajeto pelas ruas |
| `calendar.txt` / `calendar_dates.txt` | Em que dias cada serviço roda |
| `frequencies.txt` | Viagens "a cada N minutos" (opcional) |

O `.zip` da BHTrans tem dezenas de MB. Seria impossível o navegador baixar e processar isso a cada visita. Por isso, um **script Node** faz o trabalho pesado **uma vez** e gera JSONs pequenos que o site lê direto:

```
GTFS (.zip, ~50 MB) ──[scripts/dados.mjs]──▶ public/data/linhas.json         (índice para a busca)
                                            public/data/linhas/<id>.json    (uma linha completa)
                                            public/data/campus.json         (linhas perto da PUC)
```

🤔 **Por que assim?** É a ideia de **dados pré-processados**: o site fica estático, rápido e sem banco de dados. O custo de processar acontece no seu computador ou no build da Vercel, não no celular do usuário.

### 5.2 Imports e caminhos

Crie `scripts/dados.mjs`:

```js
import { createWriteStream, existsSync } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import readline from "node:readline";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import yauzl from "yauzl";
import { CAMPI, DADOS } from "../src/config/appConfig.js";
import { distanciaM, simplificar } from "../src/core/geometria.js";
import { compararCodigo, titulo } from "../src/core/texto.js";

const raiz = (caminho) => fileURLToPath(new URL(`../${caminho}`, import.meta.url));
const SAIDA = raiz("public/data");
const SAIDA_LINHAS = raiz("public/data/linhas");
const CACHE = raiz(".cache");
const ZIP_PADRAO = raiz(".cache/gtfs.zip");
```

Veja como o script reaproveita `config` e `core`: mesma distância, mesma simplificação, mesmos nomes bonitos.

Para ler opções da linha de comando (`--arquivo gtfs.zip`, `--se-faltar`):

```js
const args = process.argv.slice(2);
const opcao = (nome) => {
  const i = args.indexOf(nome);
  return i === -1 ? null : (args[i + 1] ?? "");
};
```

### 5.3 Download em *streaming*

```js
async function baixarGtfs() {
  const local = opcao("--arquivo");
  if (local) return local;

  const url = process.env.PBH_GTFS_URL || DADOS.GTFS_URL;
  console.log(`⬇️  Baixando o GTFS: ${url}`);
  await mkdir(CACHE, { recursive: true });
  const resposta = await fetch(url, {
    headers: { "User-Agent": "OnibusBH-React (projeto didatico PUC Minas)" },
    signal: AbortSignal.timeout(180_000),
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status} ao baixar o GTFS`);
  await pipeline(Readable.fromWeb(resposta.body), createWriteStream(ZIP_PADRAO));
  // ... mostra o tamanho com stat()
  return ZIP_PADRAO;
}
```

> 📘 **Conceito: `async/await` e `fetch`.** `fetch` faz uma requisição HTTP e devolve uma **Promise** (promessa de resposta futura). Numa função `async`, `await` espera a promessa sem travar o programa. `res.ok` é falso para erros HTTP (4xx/5xx) — o `fetch` não lança erro sozinho nesses casos.

🤔 **Por que `pipeline` em vez de `await resposta.arrayBuffer()`?** *Streaming* grava o arquivo **aos pedaços**, conforme chega, sem carregar 50 MB na memória de uma vez. `AbortSignal.timeout(180_000)` desiste depois de 3 minutos.

### 5.4 Lendo o `.zip` e os CSVs linha a linha

`abrirZip(caminho)` usa o `yauzl` para listar os arquivos `.txt` do zip num `Map` (nome → entrada). É uma função de *callback* embrulhada numa `Promise` (leia no repositório).

`dividirCsv(linha)` divide uma linha de CSV respeitando aspas (`"Av. Amazonas, 100"` não pode virar dois campos). Se não houver aspas, usa um `split(",")` simples e rápido.

A função mais importante é `lerCsv`:

```js
async function lerCsv({ zip, arquivos }, nome, aoLer) {
  const entrada = arquivos.get(nome);
  if (!entrada) return false;
  const fluxo = await new Promise((resolve, reject) =>
    zip.openReadStream(entrada, (erro, s) => (erro ? reject(erro) : resolve(s)))
  );
  const leitor = readline.createInterface({ input: fluxo, crlfDelay: Infinity });
  let indice = null;
  let valores = [];
  const campo = (coluna) => {
    const i = indice.get(coluna);
    return i === undefined ? "" : (valores[i] ?? "").trim();
  };
  for await (const linha of leitor) {
    if (!linha.trim()) continue;
    if (!indice) {
      const cabecalho = dividirCsv(linha.replace(/^﻿/, "")).map((c) => c.trim().toLowerCase());
      indice = new Map(cabecalho.map((c, i) => [c, i]));
      continue;
    }
    valores = dividirCsv(linha);
    aoLer(campo);
  }
  return true;
}
```

- `for await ... of leitor` lê o arquivo **uma linha por vez**, direto do zip. Essencial para o `stop_times.txt`, com milhões de linhas.
- A primeira linha é o cabeçalho: criamos um `Map` "nome da coluna → posição".
- Para cada linha, chamamos `aoLer(campo)`, e quem usa escreve `campo("route_id")` sem se preocupar com a posição da coluna.
- `﻿` é o *BOM*, um caractere invisível que alguns CSVs trazem no começo.

Funções auxiliares (todas no repositório):

| Função | O que faz |
| --- | --- |
| `minutos("05:10:00")` | → `310`. Aceita horas acima de 24 (`"25:05:00"`) |
| `maisFrequente(contagem)` | A **moda** de um `Map` valor → contagem |
| `minutosDesdeAPartida(horarios)` | Minutos de cada ponto depois do primeiro, **interpolando** horários em branco |
| `contar`, `arredondar`, `idDeArquivo` | Contador, 5 casas decimais (~1 m), nome de arquivo seguro |

🤔 **Horas acima de 24?** No GTFS, uma viagem que sai às 0h30 da madrugada de sábado ainda pertence ao "dia de operação" de sexta: ela aparece como `24:30:00`. Guardamos assim (1470 minutos) e tratamos na Peça 8.

### 5.5 O calendário

Cada viagem tem um `service_id`. A função `lerCalendario(gtfs)` descobre, para cada serviço, em quais **tipos de dia** ele roda (`util`, `sabado`, `domingo`):

- Lê `calendar.txt` (colunas `monday`...`sunday`), descartando calendários vencidos (`end_date` < hoje).
- Lê `calendar_dates.txt` para serviços que só existem como lista de datas, e classifica cada data com `tipoDaData`.
- Em último caso, `tipoPeloNome` adivinha pelo nome ("SAB", "DOM").

### 5.6 O processamento, em etapas

A função `processar(caminhoZip)` é longa, mas segue uma receita clara. Leia-a no repositório acompanhando esta tabela:

| Etapa | Lê | Guarda |
| --- | --- | --- |
| 1 | `routes.txt` | `rotas`: id → { codigo, nome (com `titulo`), cor } |
| 2 | calendário | `servicos`: id → Set de tipos de dia |
| 3 | `trips.txt` | `viagens`: id → { rota, servico, sentido (`d0`/`d1`), destino, tracado } |
| 4 | `frequencies.txt` | viagens "a cada N min" |
| 5 | `stops.txt` | `pontos`: id → { nome, lon, lat } |
| 6 | `stop_times.txt` (1ª passada) | horário de **partida** de cada viagem |
| 7 | — | agrupa por **linha → sentido**: destinos, traçados e a tabela de horários por tipo de dia |
| 8 | — | escolhe uma viagem **representante** por sentido (traçado mais comum, mais paradas) |
| 9 | `stop_times.txt` (2ª passada) | a sequência de pontos **só** das representantes |
| 10 | `shapes.txt` | o desenho do traçado |
| 11 | `feed_info.txt` | a vigência dos dados |

🤔 **Por que ler o `stop_times.txt` duas vezes?** Guardar milhões de linhas na memória estouraria. Na 1ª passada guardamos só um número por viagem (a partida). Depois escolhemos as representantes e, na 2ª passada, guardamos só as paradas delas. Ler duas vezes é mais barato que guardar tudo.

### 5.7 Escrevendo os arquivos

Para cada linha (em ordem de `compararCodigo`), monte os sentidos. Cada parada vira um **array compacto**:

```js
// Cada ponto: [id, nome, lon, lat, minutos depois da saída do ponto inicial]
return p ? [stopId, p.nome, p.lon, p.lat, apos[i]] : null;
```

🤔 **Array em vez de objeto?** `["123","Praça Sete",-43.93,-19.91,12]` é bem menor que `{"id":"123","nome":"Praça Sete",...}` repetido em milhares de pontos. O navegador converte de volta (Peça 10).

O traçado é simplificado e arredondado:

```js
linha = simplificar(linha, DADOS.TOLERANCIA_TRACADO).map(([lon, lat]) => [arredondar(lon), arredondar(lat)]);
```

Cada linha vira `public/data/linhas/<arquivo>.json` com `{ id, codigo, nome, cor, sentidos: [{ id, destino, tracado, paradas, horarios: { util, sabado, domingo } }] }`, e entra no índice com só o necessário para a busca: `{ id, codigo, nome, cor, arquivo, sentidos: [destinos] }`.

Por fim, para cada campus de `CAMPI`, o script percorre todas as paradas, guarda as que estão a até `RAIO_CAMPUS_M` (usando `distanciaM`) e, para cada linha, o **ponto mais próximo** (com os horários, para a página inicial mostrar "próximo ônibus em X min"). Grava `linhas.json` e `campus.json` com um bloco `meta` (`geradoEm`, `fonte`, `vigencia`, `totais`).

### 5.8 Execução

```js
async function main() {
  if (args.includes("--se-faltar") && existsSync(`${SAIDA}/linhas.json`)) {
    console.log("ℹ️  public/data/linhas.json já existe (rode `npm run dados` para atualizar).");
    return;
  }
  await mkdir(SAIDA, { recursive: true });
  const zip = await baixarGtfs();
  await processar(zip);
}

main().catch((erro) => {
  console.error(`❌ Não foi possível gerar os dados: ${erro.message}`);
  process.exit(1);
});
```

`--se-faltar` é o que torna o `predev` rápido: se os dados já existem, não faz nada.

### ✅ Checkpoint

```bash
npm run dados
```

Depois de alguns segundos (o `stop_times.txt` é enorme), algo como:

```text
🚌 3xx linhas em routes.txt
...
✅ 326 linhas salvas em public/data (xx s)
   🎓 Coração Eucarístico: xx linhas a até 500 m
   🎓 Lourdes: xx linhas a até 500 m
```

Abra `public/data/linhas.json` no editor e passeie pelo JSON. A partir de agora, `npm run dev` funciona normalmente.

> ⚠️ **Erro comum:** sem internet ou com o servidor do GTFS fora do ar, o download falha. Tente de novo mais tarde ou baixe o `.zip` manualmente e use `npm run dados -- --arquivo caminho/do/gtfs.zip`.

---

## Peça 6 — Lendo os dados no navegador

### 6.1 `src/services/dadosService.js`

```js
import { DADOS } from "../config/appConfig";

const cache = new Map();

async function baixarJson(caminho) {
  const resposta = await fetch(`${DADOS.PASTA}/${caminho}`);
  const tipo = resposta.headers.get("Content-Type") ?? "";
  if (!resposta.ok || !tipo.includes("json")) {
    throw new Error(
      resposta.status === 404 || tipo.includes("html")
        ? "Os dados das linhas ainda não foram gerados. Rode `npm run dados` e recarregue a página."
        : `Erro ${resposta.status} ao ler ${caminho}.`
    );
  }
  return resposta.json();
}
```

> ⚠️ **Pegadinha do Vite:** se o arquivo não existe, o servidor do Vite devolve o `index.html` com status **200**! Por isso conferimos o `Content-Type`: se veio HTML, os dados não foram gerados.

Cada arquivo é baixado **uma vez só**: guardamos a **Promise** num `Map`:

```js
function carregar(caminho) {
  if (!cache.has(caminho)) {
    const promessa = baixarJson(caminho).catch((erro) => {
      cache.delete(caminho); // deixa tentar de novo
      throw erro;
    });
    cache.set(caminho, promessa);
  }
  return cache.get(caminho);
}

export const carregarIndice = () => carregar("linhas.json");
export const carregarLinha = (arquivo) => carregar(`linhas/${encodeURIComponent(arquivo)}.json`);
export const carregarCampus = () => carregar("campus.json");
```

🤔 **Por que guardar a Promise e não o resultado?** Se dois componentes pedirem o mesmo arquivo ao mesmo tempo, os dois recebem a **mesma** Promise: uma requisição só. Se der erro, apagamos do cache para permitir nova tentativa.

### 6.2 `src/hooks/useCarregar.js`

> 📘 **Conceito: estado (`useState`).** `const [x, setX] = useState(inicial)` cria um valor que, ao mudar com `setX`, faz o componente ser desenhado de novo.

> 📘 **Conceito: `useEffect`.** Roda código **depois** da renderização, para lidar com o "mundo externo" (requisições, timers, eventos). O array de dependências diz quando rodar de novo. A função devolvida é a **limpeza**.

> 📘 **Conceito: hook personalizado.** Uma função `useAlgo` que usa outros hooks. Tira a lógica repetitiva dos componentes.

```js
import { useEffect, useState } from "react";

export default function useCarregar(funcao, chave) {
  const [estado, setEstado] = useState({ chave: undefined, dados: null, erro: null });

  useEffect(() => {
    let ativo = true;
    funcao()
      .then((dados) => ativo && setEstado({ chave, dados, erro: null }))
      .catch((erro) => ativo && setEstado({ chave, dados: null, erro }));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  const atual = estado.chave === chave;
  return { dados: atual ? estado.dados : null, erro: atual ? estado.erro : null, carregando: !atual };
}
```

Dois truques importantes:

1. **`ativo`**: se a chave mudar (o usuário trocou de linha) antes da resposta chegar, a limpeza põe `ativo = false` e a resposta velha é ignorada. Sem isso, uma resposta lenta poderia sobrescrever uma mais nova (*race condition*).
2. **Guardar a `chave` junto dos dados**: `carregando` é **derivado** (`estado.chave !== chave`), não um estado à parte. Assim, ao trocar de chave, o hook já devolve `carregando: true` na mesma renderização, sem mostrar por um instante os dados da linha anterior.

Uso: `const { dados, erro, carregando } = useCarregar(carregarIndice, "indice");`

### ✅ Checkpoint

No `App.jsx` provisório:

```jsx
const indice = useCarregar(carregarIndice, "indice");
// no JSX:
<p>{indice.carregando ? "Carregando..." : `${indice.dados?.linhas.length} linhas`}</p>
```

`npm run dev` → "326 linhas" (ou o total atual). Renomeie temporariamente `public/data/linhas.json` e recarregue: aparece a mensagem pedindo `npm run dados` (mostre `indice.erro?.message`). Desfaça a renomeação.

---

## Peça 7 — Rotas com `#`, o letreiro e a busca

### 7.1 `src/hooks/useRota.js`

O site tem duas "páginas": o início e a página de uma linha. Em vez de instalar uma biblioteca de rotas, usamos o **`#` da URL** (*hash*):

```
#/                                   → início
#/linha/<arquivo>                    → uma linha
#/linha/<arquivo>/<sentido>/<ponto>  → uma linha, com sentido e ponto escolhidos
```

🤔 **Por que o `#`?** Tudo depois do `#` **não vai para o servidor**. Então `site.com/#/linha/561787` sempre carrega o mesmo `index.html`, e funciona em qualquer hospedagem estática, sem configuração extra. E o botão "voltar" do navegador funciona de graça.

```js
import { useEffect, useState } from "react";

function ler() {
  const partes = window.location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  if (partes[0] === "linha" && partes[1]) {
    return { pagina: "linha", arquivo: partes[1], sentido: partes[2] || null, ponto: partes[3] || null };
  }
  return { pagina: "inicio" };
}

export function irPara(...partes) {
  window.location.hash = partes.length ? `/${partes.filter(Boolean).map(encodeURIComponent).join("/")}` : "/";
}
```

`irPara("linha", "561787")` muda a URL para `#/linha/561787`; `irPara()` volta ao início. `encodeURIComponent` protege caracteres especiais.

O hook escuta o evento `hashchange`:

```js
export default function useRota() {
  const [rota, setRota] = useState(ler);
  useEffect(() => {
    const aoMudar = () => {
      setRota(ler());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);
  return rota;
}
```

Repare em `useState(ler)` (sem parênteses): passar a **função** faz o React chamá-la só na primeira renderização (*inicialização preguiçosa*). E a limpeza remove o ouvinte quando o componente sai da tela.

### 7.2 `Letreiro` — o número da linha

Crie `src/components/Letreiro/Letreiro.jsx`:

```jsx
import "./Letreiro.css";

const Letreiro = ({ codigo, tamanho = "medio" }) => (
  <span className={`letreiro letreiro-${tamanho}`} aria-label={`Linha ${codigo}`}>
    {codigo}
  </span>
);

export default Letreiro;
```

`tamanho = "medio"` é um **valor padrão** de prop. A classe muda conforme o tamanho (`letreiro-pequeno`, `-medio`, `-grande`).

No `Letreiro.css`, o visual de LED âmbar:

```css
.letreiro {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  min-width: 4.2em;
  padding: 0.35em 0.55em 0.3em;
  color: var(--letreiro-led);
  background:
    radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.05) 1px, transparent 1.2px) 0 0 / 4px 4px,
    var(--letreiro-fundo);
  border-radius: 6px;
  font-family: "Doto", "Montserrat", monospace;
  font-weight: 800;
  text-shadow: 0 0 6px rgba(255, 178, 26, 0.55);
}
```

O `radial-gradient` repetido a cada 4 px desenha a "grade de pontos" do painel; o `text-shadow` âmbar faz o brilho do LED. Complete com os tamanhos (`.letreiro-pequeno` 1rem, `.letreiro-medio` 1.3rem, `.letreiro-grande` 3rem) e um `@media` para telas pequenas.

### 7.3 `BuscaLinhas`

Crie `src/components/BuscaLinhas/BuscaLinhas.jsx`. Primeiro, a função de busca com **pontuação**:

```jsx
const LIMITE = 12;

function buscar(linhas, consulta) {
  const q = normalizar(consulta);
  if (!q) return [];
  const pontuadas = [];
  for (const l of linhas) {
    const codigo = normalizar(l.codigo);
    const texto = normalizar(`${l.nome} ${l.sentidos.join(" ")}`);
    let nota = 0;
    if (codigo === q) nota = 3;
    else if (codigo.startsWith(q)) nota = 2;
    else if (q.split(/\s+/).every((parte) => texto.includes(parte))) nota = 1;
    if (nota) pontuadas.push([nota, l]);
  }
  return pontuadas.sort((a, b) => b[0] - a[0]).map(([, l]) => l);
}
```

Número exato vale mais que número que começa com o texto, que vale mais que nome contendo **todas** as palavras digitadas. Assim "9206" mostra a 9206 primeiro, e "savassi barreiro" acha linhas que tenham as duas palavras.

O componente:

```jsx
export default function BuscaLinhas({ linhas }) {
  const [consulta, setConsulta] = useState("");
  const resultados = useMemo(() => buscar(linhas, consulta), [linhas, consulta]);

  const abrirPrimeira = (e) => {
    e.preventDefault();
    if (resultados[0]) irPara("linha", resultados[0].arquivo);
  };
```

> 📘 **Conceito: `useMemo`.** Guarda o resultado de uma conta e só refaz quando as dependências mudam. Aqui, a busca em 300+ linhas só roda quando `consulta` muda.

O formulário com **input controlado**:

```jsx
  return (
    <section className="busca" aria-labelledby="busca-titulo">
      <h2 id="busca-titulo">Buscar linha</h2>
      <form className="busca-campo" role="search" onSubmit={abrirPrimeira}>
        <FiSearch aria-hidden="true" />
        <input
          type="search"
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          placeholder="Número ou nome: 9206, Savassi, Barreiro..."
          aria-label="Número ou nome da linha"
          autoComplete="off"
        />
        {consulta && (
          <button type="button" className="busca-limpar" onClick={() => setConsulta("")} aria-label="Limpar busca">
            <FiX aria-hidden="true" />
          </button>
        )}
      </form>
```

> 📘 **Conceito: input controlado.** O valor vem do estado (`value={consulta}`) e cada tecla atualiza o estado (`onChange`). O React vira a "fonte da verdade".

`e.preventDefault()` impede o formulário de recarregar a página ao apertar Enter; em vez disso, abrimos a primeira linha.

Os resultados (dentro de uma `div` com `aria-live="polite"`, para leitores de tela anunciarem a mudança):

```jsx
              <ul>
                {resultados.slice(0, LIMITE).map((l) => (
                  <li key={l.id}>
                    <button type="button" onClick={() => irPara("linha", l.arquivo)}>
                      <Letreiro codigo={l.codigo} tamanho="pequeno" />
                      <span className="busca-texto">
                        <strong>{l.nome || l.sentidos.join(" / ")}</strong>
                        <small>{l.sentidos.map((s) => `Para ${s}`).join(" e ")}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
```

> 📘 **Conceito: `key`.** Ao desenhar listas com `.map()`, cada item precisa de uma `key` única e estável, para o React saber quem é quem quando a lista muda.

Complete com: a mensagem de "Nenhuma linha com ..." quando não houver resultados; "Mostrando 12 de N linhas" quando passar do limite; e, sem consulta, a dica "São N linhas do sistema municipal. Digite e aperte Enter para abrir a primeira." Estilos em `BuscaLinhas.css` (consulte o arquivo final).

### 7.4 O `App.jsx` com duas páginas

```jsx
import { FaBusSimple } from "react-icons/fa6";
import BuscaLinhas from "./components/BuscaLinhas/BuscaLinhas";
import PageLayout from "./components/PageLayout/PageLayout";
import useCarregar from "./hooks/useCarregar";
import useRota from "./hooks/useRota";
import { carregarIndice } from "./services/dadosService";

function Inicio() {
  const indice = useCarregar(carregarIndice, "indice");
  if (indice.erro) {
    return (
      <div className="estado estado-erro">
        <p>{indice.erro.message}</p>
      </div>
    );
  }
  if (indice.carregando) return <p className="estado">Carregando as linhas de BH...</p>;
  return <BuscaLinhas linhas={indice.dados.linhas} />;
}

function App() {
  const rota = useRota();
  const naLinha = rota.pagina === "linha";
  return (
    <PageLayout
      icon={FaBusSimple}
      brand="Ônibus BH"
      title={naLinha ? null : "Horários e ônibus ao vivo em BH"}
      description="Procure uma linha pelo número ou pelo nome, ..."
    >
      {naLinha ? <p>Linha {rota.arquivo} (em construção)</p> : <Inicio />}
    </PageLayout>
  );
}
```

Repare que um arquivo pode ter **vários componentes**: `Inicio` é um componente "de apoio" usado só pelo `App`.

### ✅ Checkpoint

- Digite "9206": a linha aparece com o letreiro âmbar.
- Digite "savassi": várias linhas.
- Clique numa linha (ou aperte Enter): a URL vira `#/linha/...`, o título some e aparece "Linha ... (em construção)".
- O botão "voltar" do navegador volta para a busca.

---

## Peça 8 — Horários, fuso e feriados

O quadro da BHTrans tem três tabelas: **dias úteis**, **sábado** e **domingo/feriado**. Para mostrar "próximo ônibus em 7 min", precisamos saber: que horas são **em BH**, que tipo de dia é hoje e quais partidas ainda vão acontecer.

Crie `src/core/horarios.js`.

### 8.1 Que horas são em BH?

```js
export const TIPOS_DE_DIA = [
  { id: "util", nome: "Dias úteis" },
  { id: "sabado", nome: "Sábado" },
  { id: "domingo", nome: "Domingo e feriado" },
];

const FUSO_BH = "America/Sao_Paulo";

export function agoraEmBH(data = new Date()) {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: FUSO_BH,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    })
      .formatToParts(data)
      .map((p) => [p.type, p.value])
  );
  const ano = Number(partes.year);
  const mes = Number(partes.month);
  const dia = Number(partes.day);
  return {
    ano, mes, dia,
    diaDaSemana: new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay(), // 0 = domingo
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
  };
}
```

🤔 **Por que não `new Date().getHours()`?** Isso devolve a hora do **computador** do usuário. Um intercambista com o notebook no fuso de Lisboa veria horários errados. `Intl.DateTimeFormat` com `timeZone` converte para o horário de BH, onde quer que o usuário esteja. `formatToParts` devolve as partes separadas (`year`, `month`...) e `Object.fromEntries` vira um objeto.

### 8.2 Feriados (e a Páscoa!)

Feriados usam a tabela de domingo. Alguns são fixos; outros dependem da **Páscoa**, que muda todo ano. O algoritmo de **Meeus/Jones/Butcher** calcula a data da Páscoa só com aritmética:

```js
function pascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  // ... (mais algumas contas, copie do repositório)
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(ano, mes - 1, dia);
}
```

Não precisa entender cada conta: é uma fórmula histórica. Use-a para os feriados móveis:

```js
const DIA_MS = 86_400_000;
const chave = (mes, dia) => `${mes}-${dia}`;

export function feriados(ano) {
  const fixos = [
    [1, 1], [4, 21], [5, 1], [8, 15], [9, 7], [10, 12],
    [11, 2], [11, 15], [11, 20], [12, 8], [12, 25],
  ].map(([m, d]) => chave(m, d));

  const p = pascoa(ano);
  const moveis = [p - 2 * DIA_MS, p + 60 * DIA_MS] // Sexta-feira Santa e Corpus Christi
    .map((ms) => new Date(ms))
    .map((d) => chave(d.getUTCMonth() + 1, d.getUTCDate()));

  return new Set([...fixos, ...moveis]);
}

export function tipoDoDia(agora = agoraEmBH()) {
  if (agora.diaDaSemana === 0 || feriados(agora.ano).has(chave(agora.mes, agora.dia))) return "domingo";
  if (agora.diaDaSemana === 6) return "sabado";
  return "util";
}
```

Inclui feriados municipais de BH (15/8 Assunção, 8/12 Imaculada Conceição). Comente cada data no seu código, como no repositório.

### 8.3 Formatação

```js
export function formatarHora(minutos) {
  const m = ((minutos % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
```

`1505` (25h05) → `"01:05"`. O `% 1440` "dá a volta" no dia. Crie também `formatarEspera(minutos)`: `"agora"`, `"em 7 min"`, `"em 1 h 05"`.

### 8.4 Próximas partidas

```js
export function proximasPartidas(horarios, { agora = agoraEmBH(), quantidade = 3, apos = 0 } = {}) {
  if (!horarios) return [];
  const resultado = [];

  if (agora.minutos < 4 * 60) {
    const ontem = agoraEmBH(new Date(Date.now() - DIA_MS));
    const alvo = agora.minutos + 1440;
    for (const h of horarios[tipoDoDia(ontem)] ?? []) {
      if (h + apos >= alvo) resultado.push({ minutos: h + apos, espera: h + apos - alvo });
    }
  }

  for (const h of horarios[tipoDoDia(agora)] ?? []) {
    if (h + apos >= agora.minutos) resultado.push({ minutos: h + apos, espera: h + apos - agora.minutos });
  }

  return resultado.slice(0, quantidade);
}
```

- `apos`: minutos entre o ponto inicial e o ponto escolhido. A tabela traz as **saídas**; se o seu ponto fica 12 min depois, somamos 12.
- **A madrugada:** até as 4h, ainda estamos no "dia de operação" anterior. À 0h30 de sábado, procuramos 24h30 na tabela de **sexta**.
- O parâmetro com `= {}` e desestruturação permite chamar `proximasPartidas(h)` ou `proximasPartidas(h, { apos: 12 })`.

Por fim, `agruparPorHora(horarios)` agrupa `[310, 325, 370]` em `[[5, [310, 325]], [6, [370]]]`, como no quadro impresso.

### 8.5 `src/hooks/useAgora.js`

```js
import { useEffect, useState } from "react";
import { agoraEmBH } from "../core/horarios";

export default function useAgora() {
  const [agora, setAgora] = useState(() => agoraEmBH());
  useEffect(() => {
    const id = setInterval(() => setAgora(agoraEmBH()), 30_000);
    return () => clearInterval(id);
  }, []);
  return agora;
}
```

A cada 30 s o relógio é atualizado e quem usa o hook é redesenhado ("em 7 min" vira "em 6 min"). A limpeza `clearInterval` é obrigatória: sem ela, o timer continuaria rodando depois que o componente sumisse.

### ✅ Checkpoint

```js
tipoDoDia({ ano: 2026, mes: 4, dia: 3, diaDaSemana: 5 }); // "domingo" (Sexta-feira Santa de 2026)
formatarHora(1505);  // "01:05"
formatarEspera(65);  // "em 1 h 05"
```

---

## Peça 9 — O mapa

### 9.1 React × MapLibre

O React descreve **como a tela deve ficar**. O MapLibre é **imperativo**: você cria um objeto `Map` e chama métodos nele. A receita para os dois conviverem:

1. Renderizar uma `div` vazia e guardar uma referência a ela (`useRef`).
2. Criar o mapa **uma vez** num `useEffect(..., [])` e guardá-lo noutra referência.
3. Sincronizar dados com outros `useEffect`s, chamando métodos do mapa.
4. Destruir o mapa na limpeza.

> 📘 **Conceito: `useRef`.** Uma "caixinha" que guarda um valor entre renderizações **sem** provocar nova renderização. Serve para elementos do DOM e objetos externos.

### 9.2 Imports e worker

Crie `src/components/Mapa/Mapa.jsx`:

```jsx
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef } from "react";
import pucLogo from "../../assets/images/pucminas-logo.png";
import { MAPA } from "../../config/appConfig";
import { limites } from "../../core/geometria";
import "./Mapa.css";

maplibregl.setWorkerUrl(workerUrl);
```

O MapLibre processa dados num **Web Worker** (outra *thread*). Na versão 6, ele procura o worker "ao lado" do próprio código, o que quebra depois do build. `?worker&url` pede ao Vite para empacotar o worker num arquivo próprio e devolver a URL; `setWorkerUrl` informa o MapLibre.

Como esse worker usa `import`, o `vite.config.js` precisa de `worker: { format: "es" }`. Você vai escrever o `vite.config.js` completo na Peça 12; por enquanto, deixe-o assim:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  worker: { format: "es" },
  build: { chunkSizeWarningLimit: 1200 },
});
```

### 9.3 Dados → GeoJSON

> 📘 **Conceito: GeoJSON.** Formato JSON para geografia: uma `FeatureCollection` com `Feature`s, cada uma com `geometry` (`Point`, `LineString`, `Polygon`) e `properties`. O MapLibre desenha GeoJSON direto.

Crie funções puras que transformam os dados do app em GeoJSON:

```jsx
const VAZIO = { type: "FeatureCollection", features: [] };

const geoTracado = (tracado) =>
  tracado?.length > 1
    ? { type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: tracado } }] }
    : VAZIO;

const geoPontos = (paradas, selecionada) => ({
  type: "FeatureCollection",
  features: (paradas ?? []).map((p) => ({
    type: "Feature",
    properties: { id: p.id, nome: p.nome, detalhe: p.detalhe ?? "", selecionada: p.id === selecionada },
    geometry: { type: "Point", coordinates: [p.lon, p.lat] },
  })),
});
```

Crie também `geoOnibus(onibus)` (pontos com `rotulo`, `kmh`, `timestamp`, `rumo` e `temRumo`) e `geoRaios(campi, raioM)`, que desenha um **círculo de 64 lados** em volta de cada campus (1 grau de latitude ≈ 111.320 m; a longitude é corrigida pelo cosseno da latitude).

### 9.4 Um ícone desenhado em `<canvas>`

O ícone do ônibus não é um arquivo de imagem: é desenhado com a **Canvas API**:

```jsx
const COR = { rota: "#0a6ea6", rotaBorda: "#ffffff", ponto: "#005380", destaque: "#ffb21a", marinho: "#00334f", raio: "#4fa8d8" };

function iconeOnibus(comSeta) {
  const lado = 64;
  const canvas = document.createElement("canvas");
  canvas.width = lado;
  canvas.height = lado;
  const ctx = canvas.getContext("2d");
  const c = lado / 2;
  if (comSeta) {
    ctx.fillStyle = COR.marinho;
    ctx.beginPath();
    ctx.moveTo(c, 2);
    ctx.lineTo(c + 11, 17);
    ctx.lineTo(c - 11, 17);
    ctx.closePath();
    ctx.fill();
  }
  // círculo marinho, círculo âmbar e a "janela" do ônibus (veja o repositório)
  return ctx.getImageData(0, 0, lado, lado);
}
```

A seta aponta o **rumo** do ônibus; o MapLibre gira o ícone conforme o dado do GTFS-RT.

### 9.5 As camadas

O fundo vem do OpenFreeMap (`MAPA.ESTILO_URL`), um estilo pronto. As **nossas** camadas são adicionadas por cima, pela função `adicionarCamadas(map)`:

```jsx
function adicionarCamadas(map) {
  if (!map.hasImage("onibus-seta")) map.addImage("onibus-seta", iconeOnibus(true), { pixelRatio: 2 });
  if (!map.hasImage("onibus")) map.addImage("onibus", iconeOnibus(false), { pixelRatio: 2 });

  for (const id of ["raios", "tracado", "pontos", "onibus"]) {
    if (!map.getSource(id)) map.addSource(id, { type: "geojson", data: VAZIO });
  }
  // ... camadas
  for (const camada of camadas) if (!map.getLayer(camada.id)) map.addLayer(camada);
}
```

As camadas, de baixo para cima:

| Camada | Tipo | O que desenha |
| --- | --- | --- |
| `raio-fill` / `raio-line` | fill / line | Círculo tracejado em volta do campus |
| `tracado-borda` / `tracado-linha` | line | Trajeto azul com borda branca |
| `pontos-circulo` | circle | Pontos de ônibus (o selecionado em âmbar, maior) |
| `onibus-icone` | symbol | Ônibus ao vivo, girados pelo rumo |

Os valores usam **expressões** do MapLibre, listas em que o 1º item é o operador:

```jsx
"circle-color": ["case", ["get", "selecionada"], COR.destaque, "#ffffff"],
"line-width": ["interpolate", ["linear"], ["zoom"], 11, 3, 16, 7],
"icon-image": ["case", ["get", "temRumo"], "onibus-seta", "onibus"],
"icon-rotate": ["get", "rumo"],
```

Leia: "se `selecionada`, âmbar; senão, branco", "no zoom 11 a linha tem 3 px, no 16, 7 px".

> ⚠️ **Erro comum:** `["zoom"]` só pode aparecer no `interpolate` **mais externo**. Para o raio do ponto variar com zoom **e** seleção, o `case` vai **dentro** de cada parada do `interpolate`. Veja `pontos-circulo` no repositório.

🤔 **Por que os `if (!map.getSource(...))`?** Se o fundo for trocado (próxima seção), o MapLibre apaga tudo e precisamos adicionar as camadas de novo, sem duplicar.

Crie também `estiloRaster()` (um estilo mínimo com os blocos do OSM, usado como reserva), `popupTexto(map, coords, titulo, detalhe)` e `tempoDesde(timestamp)`.

> ⚠️ **Segurança (XSS):** no `popupTexto`, monte o conteúdo com `document.createElement` e **`textContent`**, nunca `innerHTML`. Nomes de pontos vêm de dados externos; com `innerHTML`, um texto malicioso viraria código rodando na página.

### 9.6 O componente

```jsx
export default function Mapa({ tracado, paradas, paradaSelecionada, onibus, campi, raioCampus, enquadrar, onSelecionarParada, rotulo }) {
  const container = useRef(null);
  const mapa = useRef(null);
  const props = useRef({});
  const marcadores = useRef([]);
  props.current = { tracado, paradas, paradaSelecionada, onibus, campi, raioCampus, onSelecionarParada };
```

🤔 **Por que `props.current`?** Os eventos do mapa (cliques, `style.load`) são registrados **uma vez**, na criação. Se usassem as props direto, ficariam "presos" aos valores da primeira renderização (*closure* desatualizado). Atualizando `props.current` a cada renderização, os eventos sempre leem os valores mais novos.

Duas funções que leem `props.current`:

```jsx
  const aplicar = () => {
    const map = mapa.current;
    if (!map?.getSource("pontos")) return;
    const p = props.current;
    map.getSource("tracado").setData(geoTracado(p.tracado));
    map.getSource("pontos").setData(geoPontos(p.paradas, p.paradaSelecionada));
    map.getSource("onibus").setData(geoOnibus(p.onibus));
    map.getSource("raios").setData(geoRaios(p.campi, p.raioCampus));
  };
```

E `enquadrarDados(animar)`, que junta traçado, paradas e campi e chama `map.fitBounds(limites(pontos), { padding: 48, maxZoom: 16, duration: animar ? 700 : 0 })`.

A criação do mapa:

```jsx
  useEffect(() => {
    const map = new maplibregl.Map({
      container: container.current,
      style: MAPA.ESTILO_URL,
      center: MAPA.CENTRO,
      zoom: MAPA.ZOOM,
      minZoom: MAPA.MIN_ZOOM,
      maxZoom: MAPA.MAX_ZOOM,
      attributionControl: { compact: true },
      cooperativeGestures: false,
    });
    mapa.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
```

O **plano B** se o OpenFreeMap não responder:

```jsx
    let trocou = false;
    const reserva = () => {
      if (trocou || map.isStyleLoaded()) return;
      trocou = true;
      map.setStyle(estiloRaster());
    };
    const timer = setTimeout(reserva, 8000);
    map.on("error", (e) => {
      if (!map.isStyleLoaded() && String(e?.error?.message ?? "").match(/style|fetch|Failed/i)) reserva();
    });

    map.on("style.load", () => {
      clearTimeout(timer);
      adicionarCamadas(map);
      aplicar();
    });
    map.once("load", () => enquadrarDados(false));
```

`style.load` dispara sempre que um estilo termina de carregar, inclusive o reserva: é ali que (re)adicionamos nossas camadas.

Os cliques:

```jsx
    map.on("click", "pontos-circulo", (e) => {
      const f = e.features?.[0];
      if (!f) return;
      props.current.onSelecionarParada?.(f.properties.id);
      popupTexto(map, f.geometry.coordinates, f.properties.nome, f.properties.detalhe);
    });
```

Faça o mesmo para `onibus-icone` (popup "Ônibus {rotulo}" com velocidade e "posição de X s atrás") e troque o cursor para `pointer` no `mouseenter` das duas camadas. Na limpeza: `clearTimeout(timer); map.remove(); mapa.current = null;`.

Os outros efeitos, cada um com **um** assunto:

```jsx
  useEffect(aplicar, [tracado, paradas, paradaSelecionada, onibus, campi, raioCampus]);

  useEffect(() => {
    if (mapa.current) enquadrarDados(true);
  }, [enquadrar]);

  useEffect(() => {
    const map = mapa.current;
    const p = (paradas ?? []).find((x) => x.id === paradaSelecionada);
    if (map && p) map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 15.5), duration: 600 });
  }, [paradaSelecionada, paradas]);
```

- Dados mudaram → `aplicar`.
- A prop `enquadrar` é uma **chave** (ex.: `"561787-d0"`): quando muda (trocou de linha/sentido/campus), o mapa reenquadra. Mudanças de ônibus ao vivo **não** reenquadram, senão o mapa pularia a cada 20 s.
- Ponto escolhido na lista → o mapa desliza até ele.

Por fim, os **marcadores HTML** da PUC Minas (com a logo): um efeito que depende de `campi`, cria um `div.mapa-campus` com `<img src={pucLogo}>` e o nome, e adiciona com `new maplibregl.Marker({ element: el, anchor: "bottom" })`. A limpeza remove os marcadores antigos.

```jsx
  return <div ref={container} className="mapa" role="region" aria-label={rotulo ?? "Mapa"} />;
}
```

No `Mapa.css`: `.mapa` com altura definida (um mapa sem altura não aparece!), `.mapa-carregando`, `.mapa-popup` e `.mapa-campus` (consulte o arquivo final).

### 9.7 `MapaLazy.jsx` — carregar só quando precisar

O `maplibre-gl` tem ~800 KB. A página inicial não deveria esperar por ele para mostrar a busca.

```jsx
import { lazy, Suspense } from "react";

const Mapa = lazy(() => import("./Mapa"));

const MapaLazy = (props) => (
  <Suspense fallback={<div className="mapa-carregando">Carregando mapa...</div>}>
    <Mapa {...props} />
  </Suspense>
);

export default MapaLazy;
```

> 📘 **Conceito: `React.lazy` + `Suspense`.** `lazy` transforma o componente num arquivo JS separado, baixado só quando for desenhado. `Suspense` mostra o `fallback` enquanto isso. `{...props}` repassa todas as props recebidas.

Os outros componentes sempre importam `MapaLazy`, nunca o `Mapa` direto.

### ✅ Checkpoint

Provisoriamente, na página de linha do `App`, desenhe `<MapaLazy campi={CAMPI} raioCampus={500} enquadrar="teste" />` dentro de uma `div` com altura. Você vê o mapa claro de BH com as duas logos da PUC e os círculos tracejados de 500 m. Desconecte a internet do fundo (DevTools → Network → bloqueie `tiles.openfreemap.org`): depois de 8 s, o fundo troca para o raster do OSM.

---

## Peça 10 — A página de uma linha

### 10.1 `LinhaDetalhe` — carregar e validar

Crie `src/components/LinhaDetalhe/LinhaDetalhe.jsx`. O componente exportado só carrega o JSON da linha:

```jsx
export default function LinhaDetalhe({ rota }) {
  const { dados: linha, erro, carregando } = useCarregar(() => carregarLinha(rota.arquivo), rota.arquivo);

  if (carregando) return <p className="estado">Carregando a linha...</p>;
  if (erro || !linha?.sentidos?.length) {
    return (
      <div className="estado estado-erro">
        <p>{erro?.message ?? "Linha não encontrada nos dados atuais."}</p>
        <button type="button" onClick={() => irPara()}>
          <FiArrowLeft aria-hidden="true" /> Voltar para a busca
        </button>
      </div>
    );
  }
  return <Conteudo key={linha.id} linha={linha} rota={rota} />;
}
```

🤔 **Por que `key={linha.id}` no `Conteudo`?** Uma `key` diferente faz o React **jogar fora** o componente antigo e criar um novo, com o estado zerado. Ao trocar de linha, sentido, ponto e aba voltam ao início, sem precisar de efeitos para "resetar" estado.

### 10.2 `Conteudo` — estado da página

```jsx
const comoObjeto = ([id, nome, lon, lat, apos]) => ({ id, nome, lon, lat, apos: apos ?? 0 });

function Conteudo({ linha, rota }) {
  const agora = useAgora();
  const [sentidoId, setSentidoId] = useState(
    linha.sentidos.some((s) => s.id === rota.sentido) ? rota.sentido : linha.sentidos[0]?.id
  );
  const [pontoId, setPontoId] = useState(rota.ponto);
  const [aba, setAba] = useState("horarios");

  const sentido = linha.sentidos.find((s) => s.id === sentidoId) ?? linha.sentidos[0];
  const paradas = useMemo(
    () => sentido.paradas.map(comoObjeto).map((p) => ({ ...p, detalhe: `${p.apos} min depois da saída` })),
    [sentido]
  );
  const ponto = paradas.find((p) => p.id === pontoId) ?? null;
```

- `comoObjeto` desfaz a compactação do script (Peça 5.7): array → objeto, com desestruturação nos parâmetros.
- O sentido e o ponto iniciais podem vir da URL (`#/linha/<id>/<sentido>/<ponto>`), validados.
- Guardamos só **IDs** no estado; `sentido` e `ponto` são **derivados**. Regra de ouro: guarde o mínimo, calcule o resto.

Campi perto do trajeto (para aparecerem no mapa):

```jsx
  const campi = useMemo(
    () => CAMPI.filter((c) => paradas.some((p) => distanciaM(c.coords, [p.lon, p.lat]) <= DADOS.RAIO_CAMPUS_M)),
    [paradas]
  );
```

Ações:

```jsx
  const escolherSentido = (id) => {
    setSentidoId(id);
    setPontoId(null);
  };
  const escolherPonto = (id) => {
    setPontoId(id);
    setAba("horarios");
  };
```

(O tempo real entra na Peça 13; por enquanto, passe `onibus={[]}` para o mapa.)

### 10.3 O JSX da página

Em ordem:

1. Botão **Todas as linhas** (`onClick={() => irPara()}`).
2. Cabeçalho: `<Letreiro codigo={linha.codigo} tamanho="grande" />`, o nome e "N sentidos, X pontos neste sentido".
3. Se houver mais de um sentido, abas (`role="tablist"`) com "Para {destino}" e o ícone `FiRepeat`, chamando `escolherSentido`.
4. Uma grade com o mapa e uma lateral:

```jsx
      <div className="linha-grade">
        <div className="linha-mapa">
          <MapaLazy
            rotulo={`Trajeto da linha ${linha.codigo} para ${sentido.destino}`}
            tracado={sentido.tracado}
            paradas={paradas}
            paradaSelecionada={pontoId}
            onSelecionarParada={escolherPonto}
            onibus={[]}
            campi={campi}
            enquadrar={`${linha.id}-${sentido.id}`}
          />
        </div>
```

5. Na lateral, duas abas, **Horários** e **Pontos (N)**. A aba Pontos é uma lista ordenada (`<ol className="linha-pontos">`) com um botão por parada mostrando o nome e `+{p.apos} min`, destacado se for o `pontoId`. Use `key={`${p.id}-${p.apos}`}`: uma linha circular pode passar duas vezes no mesmo ponto!

Estilos em `LinhaDetalhe.css` (grade de duas colunas que empilha no celular; consulte o arquivo final).

### 10.4 `QuadroHorarios`

Crie `src/components/QuadroHorarios/QuadroHorarios.jsx`:

```jsx
export default function QuadroHorarios({ horarios, agora, ponto, primeiroPonto, onLimparPonto }) {
  const hoje = tipoDoDia(agora);
  const [tipo, setTipo] = useState(hoje);
  const apos = ponto?.apos ?? 0;
  const corpo = useRef(null);

  const tabela = useMemo(() => (horarios[tipo] ?? []).map((h) => h + apos), [horarios, tipo, apos]);
  const grupos = useMemo(() => agruparPorHora(tabela), [tabela]);
  const proximas = tipo === hoje ? proximasPartidas(horarios, { agora, apos, quantidade: 3 }) : [];
  const proxima = proximas[0]?.minutos ?? null;
  const ehHoje = tipo === hoje;
```

A aba começa no tipo de dia de **hoje**. Com um ponto escolhido, todos os horários são somados ao `apos`.

Rolar até a hora atual quando o quadro aparece:

```jsx
  useEffect(() => {
    const caixa = corpo.current;
    const alvo = caixa?.querySelector("[data-agora='true']");
    if (!caixa) return;
    caixa.scrollTop = alvo
      ? caixa.scrollTop + alvo.getBoundingClientRect().top - caixa.getBoundingClientRect().top - 4
      : 0;
  }, [tipo, apos, horarios]);
```

Aqui o `useRef` aponta para um elemento do DOM (`ref={corpo}`) para controlar a rolagem.

O JSX, em ordem:

1. Faixa `.quadro-ponto`: "Previsto no ponto **X** (N min depois da saída)" com botão para limpar, ou "Saídas de **{primeiroPonto}**. Escolha um ponto no mapa ou na lista...".
2. Se for hoje, as **3 próximas** partidas (`formatarHora` + `formatarEspera`), a primeira destacada; ou "Não há mais partidas hoje neste sentido."
3. Abas dos tipos de dia (`TIPOS_DE_DIA`), com um `<small>hoje</small>` na de hoje.
4. A tabela, uma linha por hora:

```jsx
              {grupos.map(([horaDoDia, lista]) => {
                const atual = ehHoje && Math.floor(agora.minutos / 60) === horaDoDia % 24 && horaDoDia < 24;
                return (
                  <tr key={horaDoDia} data-agora={atual}>
                    <th scope="row">{String(horaDoDia % 24).padStart(2, "0")}</th>
                    <td>
                      {lista.map((h) => {
                        const passou = ehHoje && h < agora.minutos;
                        const classe = h === proxima ? "proxima" : passou ? "passou" : "";
                        return (
                          <span key={h} className={classe} title={formatarHora(h)}>
                            {String(h % 60).padStart(2, "0")}
                          </span>
                        );
                      })}
                    </td>
                  </tr>
                );
              })}
```

Igual ao quadro impresso: a hora à esquerda, os minutos ao lado. Partidas que já passaram ficam apagadas (`.passou`) e a próxima, destacada (`.proxima`). Inclua um `<caption className="visualmente-oculto">` para acessibilidade e a nota final com o total de partidas e o aviso de que é o horário **programado**.

### 10.5 Ligando ao App

No `App.jsx`, troque o "em construção" por `<LinhaDetalhe rota={rota} />`.

### ✅ Checkpoint

- Busque "4110" e abra: letreiro grande, abas de sentido, mapa com o trajeto azul e os pontos.
- A aba Horários abre no tipo de dia de hoje, já rolada até a hora atual, com as 3 próximas partidas.
- Clique num ponto no mapa (ou na aba Pontos): o mapa desliza até ele, o popup abre e os horários passam a ser "previstos no ponto".
- Troque o sentido: o mapa reenquadra e o ponto escolhido é limpo.
- Copie a URL, abra numa nova aba: a mesma linha aparece.

---

## Peça 11 — Linhas perto da PUC Minas

Crie `src/components/CampusProximos/CampusProximos.jsx`. Ele usa os dados do `campus.json` que o script gerou.

Um subcomponente para as próximas partidas de uma linha:

```jsx
function Proximas({ linha, agora }) {
  const proximas = proximasPartidas(linha.horarios, { agora, apos: linha.apos, quantidade: 3 });
  if (!proximas.length) return <span className="campus-sem">Sem mais partidas hoje</span>;
  return (
    <span className="campus-proximas">
      <strong>{formatarEspera(proximas[0].espera)}</strong>
      <span>{proximas.map((p) => formatarHora(p.minutos)).join("  ")}</span>
    </span>
  );
}
```

Repare: `linha.apos` é o tempo até o **ponto perto do campus**, então a previsão já é "no ponto", não na saída.

O componente principal:

```jsx
export default function CampusProximos({ dados }) {
  const [campusId, setCampusId] = useState(dados.campus[0]?.id);
  const [pontoId, setPontoId] = useState(null);
  const agora = useAgora();

  const campus = dados.campus.find((c) => c.id === campusId) ?? dados.campus[0];
  const ponto = campus.pontos.find((p) => p.id === pontoId) ?? null;

  const linhas = useMemo(
    () => (ponto ? campus.linhas.filter((l) => ponto.linhas.includes(l.codigo)) : campus.linhas),
    [campus, ponto]
  );
```

Clicar num ponto do mapa **filtra** a lista para as linhas daquele ponto.

```jsx
  const paradas = useMemo(
    () =>
      campus.pontos.map((p) => ({
        ...p,
        detalhe: `${p.dist} m do campus, ${p.linhas.length} ${p.linhas.length === 1 ? "linha" : "linhas"}: ${p.linhas.join(", ")}`,
      })),
    [campus]
  );
  const campi = useMemo(() => [campus], [campus]);
```

🤔 **Por que `useMemo` até para `[campus]`?** O `Mapa` tem um efeito que depende de `campi`. Um array novo a cada renderização (`[campus]` cria um array novo toda vez!) faria os marcadores serem recriados a cada 30 s, quando o `useAgora` atualiza. Com `useMemo`, o array só muda quando o campus muda.

O JSX:

1. Título "Linhas perto da PUC Minas" e abas dos campi (nome + "N linhas"); trocar de campus limpa o ponto.
2. Endereço e "Pontos a até {dados.raio} m".
3. Se houver ponto escolhido, a faixa "Só as linhas do ponto **X**" com botão **Ver todas**.
4. A lista: cada linha é um botão que leva **direto** para a linha, já com sentido e ponto:

```jsx
<button type="button" onClick={() => irPara("linha", l.arquivo, l.sentido, l.pontoId)}>
  <Letreiro codigo={l.codigo} tamanho="pequeno" />
  <span className="campus-texto">
    <strong>Para {l.destino}</strong>
    <small>
      <FaPersonWalking aria-hidden="true" /> {l.ponto}, {l.dist} m ({minutosAPe(l.dist)} min a pé)
    </small>
  </span>
  <Proximas linha={l} agora={agora} />
</button>
```

5. Ao lado, o mapa:

```jsx
<MapaLazy
  rotulo={`Pontos de ônibus perto do campus ${campus.nome}`}
  paradas={paradas}
  paradaSelecionada={pontoId}
  onSelecionarParada={setPontoId}
  campi={campi}
  raioCampus={dados.raio}
  enquadrar={campus.id}
/>
```

O **mesmo** componente `Mapa` serve às duas páginas, só com props diferentes. Isso é reaproveitar peças de LEGO. 🧱

### 11.1 O `Inicio` completo

No `App.jsx`, carregue os dois arquivos e acrescente o rodapé `FonteDados`:

```jsx
const PORTAL = "https://dados.pbh.gov.br/dataset/gtfs-rt";
const dataBR = (iso) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "");

function FonteDados({ meta }) {
  return (
    <section className="fonte-dados">
      <p>
        Linhas, pontos, trajetos e horários do <strong>GTFS da BHTrans</strong>
        {meta?.geradoEm && `, baixado em ${dataBR(meta.geradoEm)}`}
        {meta?.totais && ` (${meta.totais.linhas.toLocaleString("pt-BR")} linhas)`}. Posição dos ônibus pelo{" "}
        <strong>GTFS-Realtime da Prefeitura de Belo Horizonte</strong>, atualizado a cada 20 segundos.
      </p>
      <a href={PORTAL} target="_blank" rel="noreferrer">
        <FiExternalLink aria-hidden="true" /> Dados abertos PBH
      </a>
    </section>
  );
}

function Inicio() {
  const indice = useCarregar(carregarIndice, "indice");
  const campus = useCarregar(carregarCampus, "campus");
  const erro = indice.erro ?? campus.erro;
  if (erro) return <div className="estado estado-erro"><p>{erro.message}</p></div>;
  if (indice.carregando || campus.carregando) return <p className="estado">Carregando as linhas de BH...</p>;
  return (
    <>
      <BuscaLinhas linhas={indice.dados.linhas} />
      <CampusProximos dados={campus.dados} />
      <FonteDados meta={indice.dados.meta} />
    </>
  );
}
```

`<> ... </>` é um **Fragment**: agrupa elementos sem criar uma tag extra. `rel="noreferrer"` em links externos com `target="_blank"` é uma boa prática de segurança.

### ✅ Checkpoint

Na página inicial, abaixo da busca: abas "Coração Eucarístico" e "Lourdes", lista de linhas com distância, tempo a pé e "em X min", e o mapa com o círculo de 500 m, a logo da PUC e os pontos. Clique num ponto: a lista filtra. Clique numa linha: abre a página dela já no sentido e no ponto certos.

---

## Peça 12 — Tempo real: o lado do servidor

### 12.1 O problema da chave

A URL do feed GTFS-RT da PBH tem uma **chave**. Se o navegador chamasse a PBH direto:

- a chave iria **dentro do JavaScript** e qualquer visitante poderia copiá-la;
- o feed não libera **CORS**, então o navegador nem conseguiria;
- o feed vem em **Protocol Buffers** (binário), com os ~1.500 ônibus da cidade.

> 📘 **Conceito: CORS.** O navegador só deixa uma página chamar APIs de **outro domínio** se a API autorizar (cabeçalho `Access-Control-Allow-Origin`). Servidores não têm essa restrição.

A solução é um **intermediário no servidor**:

```
Navegador ──GET /api/pbh?recurso=onibus&rotas=561787──▶ Nosso servidor ──(URL com chave)──▶ PBH
          ◀──────────── JSON pequeno (só a linha pedida) ─────────────  decodifica e filtra
```

> 📘 **Conceito: função serverless.** Um pedaço de código de servidor que a hospedagem (aqui, a **Vercel**) executa sob demanda quando alguém chama uma URL. Você não mantém um servidor ligado: na Vercel, cada arquivo em `api/` vira uma rota (`api/pbh.js` → `/api/pbh`).

E durante o desenvolvimento? O `npm run dev` não roda Vercel Functions. Por isso, a lógica fica num arquivo compartilhado (`api/_pbh.js`) usado por **dois** "porteiros":

| Ambiente | Quem atende `/api/pbh` |
| --- | --- |
| `npm run dev` / `npm run preview` | Um **middleware** no `vite.config.js` |
| Produção (Vercel) | A Vercel Function `api/pbh.js` |

Arquivos que começam com `_` **não** viram rota na Vercel.

### 12.2 `api/_gtfsrt.js` — lendo Protocol Buffers

**Protocol Buffers** é um formato binário do Google. Cada campo é uma **etiqueta** (número do campo + tipo) seguida do valor. Em vez de instalar uma biblioteca pesada para ler 10 campos, você vai escrever um leitor pequeno. O esquema que nos interessa (do padrão GTFS-Realtime):

```
FeedMessage { header = 1 { timestamp = 3 }, entity = 2 (repetido) }
FeedEntity  { id = 1, vehicle = 4 }
VehiclePosition {
  trip = 1     { trip_id = 1, route_id = 5, direction_id = 6 }
  position = 2 { latitude = 1, longitude = 2, bearing = 3, speed = 5 }   (floats)
  timestamp = 5
  vehicle = 8  { id = 1, label = 2 }
}
```

Os quatro **tipos de fio**:

```js
const VARINT = 0;   // inteiro de tamanho variável
const FIXED64 = 1;  // 8 bytes
const LEN = 2;      // tamanho + conteúdo (texto ou sub-mensagem)
const FIXED32 = 5;  // 4 bytes (float)
```

A classe `Leitor` anda pelos bytes com uma posição (`pos`):

```js
class Leitor {
  constructor(bytes, inicio = 0, fim = bytes.length) {
    this.bytes = bytes;
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    this.pos = inicio;
    this.fim = fim;
  }

  get acabou() {
    return this.pos >= this.fim;
  }

  varint() {
    let valor = 0;
    let fator = 1;
    for (let i = 0; i < 10; i += 1) {
      if (this.pos >= this.fim) throw new Error("Protobuf truncado (varint)");
      const byte = this.bytes[this.pos];
      this.pos += 1;
      valor += (byte & 0x7f) * fator;
      if (byte < 0x80) return valor;
      fator *= 128;
    }
    throw new Error("Varint inválido");
  }
```

Um **varint** usa 7 bits de cada byte para o número; o 8º bit diz "continua no próximo byte". Usamos multiplicação em vez de `<<` porque os operadores de bit do JS trabalham com 32 bits e estourariam com timestamps.

Complete a classe com:

- `float()`: lê 4 bytes como float (`this.view.getFloat32(this.pos, true)`, *little-endian*) e avança 4.
- `bloco()`: lê o tamanho (varint) e devolve um **sub-leitor** só com aquele trecho.
- `texto()`: um bloco decodificado com `TextDecoder`.
- `pular(tipo)`: pula um campo que não interessa.
- `campos(aoCampo)`: o laço principal: lê a etiqueta, separa `numero = Math.floor(etiqueta / 8)` e `tipo = etiqueta % 8`, chama `aoCampo(numero, tipo)` e, se ela devolver `false`, pula o campo.

> ⚠️ **Pegadinha real (está comentada no código):** no `pular`, para o tipo `LEN`, escreva em **duas linhas**: `const tamanho = this.varint(); this.pos += tamanho;`. Em `this.pos += this.varint()`, o JavaScript lê `this.pos` **antes** de o `varint()` avançar a posição, e o salto sai errado.

Com o leitor pronto, cada mensagem vira uma função curta:

```js
function lerViagem(l) {
  const viagem = {};
  l.campos((n, t) => {
    if (n === 1 && t === LEN) viagem.tripId = l.texto();
    else if (n === 5 && t === LEN) viagem.routeId = l.texto();
    else if (n === 6 && t === VARINT) viagem.directionId = l.varint();
    else return false;
  });
  return viagem;
}
```

Crie do mesmo jeito `lerPosicao` (floats 1, 2, 3, 5 → `lat`, `lon`, `rumo`, `velocidade`), `lerVeiculoDescritor` (1 → `id`, 2 → `rotulo`) e `lerVehiclePosition` (1 → viagem, 2 → posição, 5 → timestamp, 8 → veículo). Por fim, a função exportada `decodificarFeed(bytes)` lê o cabeçalho (timestamp) e cada entidade, guardando só as que têm latitude e longitude válidas. Devolve `{ timestamp, veiculos }`.

### 12.3 `api/_pbh.js` — a rota

```js
import { decodificarFeed } from "./_gtfsrt.js";

export const PBH_PATH = "/api/pbh";

const TIMEOUT_MS = 15_000;
const CACHE_MS = 15_000;
const MAX_ROTAS = 12;
const ROTA_RE = /^[A-Za-z0-9_.:-]{1,64}$/;

let cache = { em: 0, url: null, feed: null };
let emAndamento = null;
```

Funções auxiliares:

```js
function send(res, status, body, cacheControl = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cacheControl);
  res.end(JSON.stringify(body));
}

class PbhError extends Error {
  constructor(message, statusCode = 502, codigo = "pbh_error") {
    super(message);
    this.statusCode = statusCode;
    this.codigo = codigo;
  }
}
```

`PbhError` é um erro "com etiqueta": carrega o status HTTP e um código que o navegador vai entender.

`baixarFeed(url)` faz o `fetch` com timeout e traduz cada problema em uma mensagem clara: tempo esgotado (504, `timeout`), 401/403 (`chave_invalida`, explicando onde pegar a URL nova), outro erro HTTP, ou uma página HTML no lugar dos dados (manutenção). Se der tudo certo, lê os bytes (`new Uint8Array(await resposta.arrayBuffer())`) e chama `decodificarFeed`.

Um **cache de 15 s** compartilhado por todos os visitantes:

```js
async function feedAtual(url) {
  if (cache.feed && cache.url === url && Date.now() - cache.em < CACHE_MS) return cache.feed;
  if (!emAndamento) {
    emAndamento = baixarFeed(url)
      .then((feed) => {
        cache = { em: Date.now(), url, feed };
        return feed;
      })
      .finally(() => {
        emAndamento = null;
      });
  }
  return emAndamento;
}
```

🤔 **Por que `emAndamento`?** Se 30 alunos abrirem o site ao mesmo tempo, sem isso seriam 30 downloads simultâneos do feed. Com a Promise compartilhada, é **um** download, e todos esperam o mesmo resultado. É educação com o servidor da Prefeitura.

`resumir(v)` reduz cada veículo ao que o mapa usa: `id`, `rotulo`, `rota`, `viagem`, `sentido`, `lon`/`lat` arredondados (~1 m), `rumo`, `kmh` (o GTFS-RT manda m/s: `× 3.6`) e `timestamp`.

O *handler*:

```js
export async function handlePbh(req, res, env = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "method_not_allowed", message: "Use GET." });
  }

  const url = new URL(req.url, "http://localhost");
  const recurso = url.searchParams.get("recurso");
  const feedUrl = String(env.PBH_GTFS_RT_URL ?? "").trim();

  if (recurso === "status") return send(res, 200, { tempoReal: Boolean(feedUrl) });
```

O recurso `status` responde só **se** o tempo real está configurado, sem nunca revelar a URL.

Depois, valide o recurso (`onibus`), as rotas (de 1 a 12, todas casando com `ROTA_RE`) e a existência da URL (senão, 503 `sem_url`). Então:

```js
  try {
    const feed = await feedAtual(feedUrl);
    const procuradas = new Set(rotas);
    const veiculos = feed.veiculos.filter((v) => procuradas.has(v.viagem.routeId)).map(resumir);
    return send(
      res,
      200,
      { atualizadoEm: feed.timestamp, totalNaCidade: feed.veiculos.length, veiculos },
      "public, max-age=0, s-maxage=15, stale-while-revalidate=15"
    );
  } catch (error) {
    if (error instanceof PbhError) {
      return send(res, error.statusCode, { error: error.codigo, message: error.message });
    }
    return send(res, 500, { error: "internal_error", message: `Erro inesperado: ${error?.message ?? error}` });
  }
}
```

🤔 **Por que validar com regex?** Tudo que vem da URL é **entrada do usuário**, e pode ser qualquer coisa. Validar tamanho e caracteres evita abusos. O `s-maxage=15` deixa a **CDN da Vercel** guardar a resposta por 15 s.

### 12.4 `api/pbh.js` — a Vercel Function

```js
import { handlePbh } from "./_pbh.js";

export default function handler(req, res) {
  return handlePbh(req, res, process.env);
}
```

Só isso! Em produção, `process.env` traz as variáveis cadastradas no painel da Vercel.

### 12.5 `vite.config.js` — a mesma rota no `npm run dev`

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { handlePbh, PBH_PATH } from "./api/_pbh.js";

function pbhApi(env) {
  const middleware = (req, res, next) => {
    if (new URL(req.url, "http://localhost").pathname !== PBH_PATH) return next();
    handlePbh(req, res, env).catch(next);
  };

  return {
    name: "pbh-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
```

> 📘 **Conceito: middleware.** Uma função que fica "no meio do caminho" das requisições: olha cada uma e decide se responde ou passa adiante (`next()`). Aqui: se o caminho for `/api/pbh`, nós respondemos; senão, o Vite segue normalmente.

> ⚠️ **Detalhe sutil:** `configureServer(server) { ... }` com **chaves**. Se você escrevesse `configureServer: (server) => server.middlewares.use(...)` (arrow sem chaves), a função **devolveria** algo, e o Vite executaria esse retorno depois, como se fosse outro hook.

```js
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), pbhApi(env)],
    worker: { format: "es" },
    build: { chunkSizeWarningLimit: 1200 },
  };
});
```

`loadEnv(mode, process.cwd(), "")` lê **todas** as variáveis do `.env.local`, inclusive as sem prefixo. Isso **não** as expõe ao navegador.

> 🔐 **Por que `PBH_GTFS_RT_URL` e não `VITE_PBH_GTFS_RT_URL`?** No Vite, toda variável que começa com `VITE_` é **embutida no JavaScript** que vai para o navegador, e qualquer visitante pode ler. Sem o prefixo, ela só existe no servidor (no `vite.config.js` e na Vercel Function). Regra: **segredo nunca tem `VITE_`**.

### 12.6 O `.env.local`

```bash
cp .env.example .env.local
```

Preencha com a URL que você copiou do portal da PBH:

```properties
PBH_GTFS_RT_URL=SUA_URL_COM_CHAVE_AQUI
```

**Reinicie** o `npm run dev` (variáveis só são lidas na inicialização).

### ✅ Checkpoint

Com o `npm run dev` rodando, abra no navegador:

- `http://localhost:5173/api/pbh?recurso=status` → `{"tempoReal":true}` (ou `false` sem a variável).
- `http://localhost:5173/api/pbh?recurso=onibus&rotas=561915` → `{"atualizadoEm":...,"totalNaCidade":1500,"veiculos":[...]}` (o `561915` é o `id` da linha 4110 nos dados atuais; use o `id` de qualquer linha do `linhas.json`).
- `http://localhost:5173/api/pbh?recurso=onibus&rotas=<script>` → 400, rota inválida. 🛡️

---

## Peça 13 — Tempo real: o lado do navegador

### 13.1 `src/services/tempoRealService.js`

```js
import { TEMPO_REAL } from "../config/appConfig";

async function getJson(params) {
  const url = `${TEMPO_REAL.PATH}?${new URLSearchParams(params)}`;
  let resposta;
  try {
    resposta = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  } catch {
    throw Object.assign(new Error("Sem conexão com o servidor do site."), { codigo: "rede" });
  }
  const tipo = resposta.headers.get("Content-Type") ?? "";
  if (!tipo.includes("json")) {
    throw Object.assign(new Error("A rota /api/pbh não está disponível neste servidor."), { codigo: "sem_api" });
  }
  const corpo = await resposta.json();
  if (!resposta.ok) throw Object.assign(new Error(corpo.message ?? `Erro ${resposta.status}`), { codigo: corpo.error });
  return corpo;
}

export const statusTempoReal = () => getJson({ recurso: "status" });
export const buscarOnibus = (rotas) => getJson({ recurso: "onibus", rotas: rotas.join(",") });
```

- `URLSearchParams` monta a query string com segurança.
- `Object.assign(new Error(...), { codigo })` cria um erro com um campo extra, que o hook usa para decidir o que fazer.
- Se a resposta não for JSON (ex.: site estático sem a função), o código é `sem_api`.

### 13.2 `src/hooks/useOnibusAoVivo.js` — *polling*

> 📘 **Conceito: polling.** Perguntar ao servidor "tem novidade?" a cada X segundos. O feed da PBH gera uma foto nova a cada ~20 s, então perguntamos nesse ritmo.

```js
export default function useOnibusAoVivo(rotas) {
  const chave = rotas.join(",");
  const [estado, setEstado] = useState({ chave: null, situacao: "carregando", veiculos: [], atualizadoEm: null, erro: null });
  const temporizador = useRef(null);
```

`situacao` pode ser `"carregando"`, `"ao-vivo"`, `"desligado"` ou `"erro"`. Usamos a `chave` (string) como dependência, e não o array `rotas`, porque um array novo a cada renderização faria o efeito rodar sem parar.

Dentro do `useEffect(..., [chave])`:

```js
    let ativo = true;

    const agendar = () => {
      clearTimeout(temporizador.current);
      temporizador.current = setTimeout(atualizar, TEMPO_REAL.INTERVALO_MS);
    };

    async function atualizar() {
      if (document.hidden) return; // volta quando a aba aparecer
      try {
        const dados = await buscarOnibus(chave.split(","));
        if (!ativo) return;
        setEstado({ chave, situacao: "ao-vivo", veiculos: dados.veiculos, atualizadoEm: dados.atualizadoEm, erro: null });
        agendar();
      } catch (erro) {
        if (!ativo) return;
        const desligado = erro.codigo === "sem_url" || erro.codigo === "sem_api";
        setEstado((anterior) => ({
          ...anterior,
          chave,
          situacao: desligado ? "desligado" : "erro",
          erro: erro.message,
          veiculos: desligado ? [] : anterior.chave === chave ? anterior.veiculos : [],
        }));
        if (!desligado) agendar();
      }
    }
```

🤔 **Decisões importantes:**

- **`setTimeout` encadeado, não `setInterval`:** a próxima pergunta só é agendada **depois** que a anterior responde. Se a rede estiver lenta, as requisições não se acumulam.
- **`document.hidden`:** se a aba está escondida, não pergunta nada (economiza bateria, dados e o servidor da PBH).
- **Erro passageiro:** os ônibus da última foto continuam no mapa (`anterior.veiculos`) e tentamos de novo. **Desligado:** limpamos e paramos de tentar.
- `setEstado((anterior) => ...)` é a forma **funcional**, que recebe o estado mais recente.

Antes de começar o polling, pergunte se o tempo real está ligado:

```js
    statusTempoReal()
      .then(({ tempoReal }) => {
        if (!ativo) return;
        if (tempoReal) atualizar();
        else setEstado({ chave, situacao: "desligado", veiculos: [], atualizadoEm: null, erro: null });
      })
      .catch((erro) => ativo && setEstado({ chave, situacao: "desligado", veiculos: [], atualizadoEm: null, erro: erro.message }));

    const aoVoltar = () => {
      if (!document.hidden) atualizar();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      ativo = false;
      clearTimeout(temporizador.current);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
```

Quando a aba volta a aparecer, atualizamos na hora. A limpeza cancela o timer e o ouvinte: sem ela, ao sair da página, o polling continuaria para sempre.

Fora do efeito, o mesmo truque do `useCarregar`:

```js
  if (estado.chave !== chave) return { situacao: "carregando", veiculos: [], atualizadoEm: null, erro: null };
  return estado;
}
```

### 13.3 `StatusAoVivo`

Crie `src/components/StatusAoVivo/StatusAoVivo.jsx`, uma faixa sobre o mapa que mostra uma mensagem para cada `situacao`:

| Situação | Mensagem |
| --- | --- |
| `carregando` | "Procurando os ônibus desta linha..." |
| `desligado` | Ícone `FiWifiOff` + "Posição ao vivo desligada neste servidor. Configure o `PBH_GTFS_RT_URL`..." |
| `erro` | Ícone `FiAlertTriangle` + a mensagem + "Tentando de novo em instantes." |
| `ao-vivo` | Um ponto pulsando + "**N ônibus** rodando agora · atualizado às HH:MM:SS" |

Use *early returns* (um `if (...) return ...` por situação) e, para a hora, converta o timestamp (em **segundos**) com `new Date(timestamp * 1000).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" })`. Use `role="status"` para leitores de tela. No CSS, a animação `.ao-vivo-pulso` é um `@keyframes` de escala/opacidade (consulte o arquivo final).

### 13.4 Ligando na página da linha

No `Conteudo` do `LinhaDetalhe`:

```jsx
  const aoVivo = useOnibusAoVivo([linha.id]);
  const veiculos = useMemo(() => {
    const direcao = sentido.id.startsWith("d") ? Number(sentido.id.slice(1)) : null;
    const comSentido = aoVivo.veiculos.filter((v) => v.sentido !== null && v.sentido !== undefined);
    if (direcao === null || comSentido.length === 0) return aoVivo.veiculos;
    return aoVivo.veiculos.filter((v) => v.sentido === direcao);
  }, [aoVivo.veiculos, sentido]);
```

Se o feed informar o sentido (`direction_id`), mostramos só os ônibus do sentido escolhido. Se não informar, mostramos todos (melhor do que nenhum).

E no JSX, acima do mapa e trocando `onibus={[]}`:

```jsx
          <StatusAoVivo {...aoVivo} veiculos={veiculos} />
          <MapaLazy ... onibus={veiculos} ... />
```

`{...aoVivo}` espalha todas as propriedades do objeto como props; `veiculos={veiculos}` depois sobrescreve com a lista filtrada.

### ✅ Checkpoint

- **Com** `PBH_GTFS_RT_URL`: abra uma linha movimentada em horário de pico. A faixa diz "N ônibus rodando agora" e os ícones aparecem no mapa, com a seta no rumo. Clique num ônibus: velocidade e "posição de X s atrás". Espere 20 s: eles se movem.
- Troque de aba do navegador por um minuto e volte: no DevTools → Network, as chamadas a `/api/pbh` param enquanto a aba está escondida.
- **Sem** a variável (comente no `.env.local` e reinicie): a faixa avisa que o tempo real está desligado, e todo o resto continua funcionando.

---

## Peça 14 — Deploy na Vercel

1. Confira que o `.env.local` **não** será enviado (`git status` não deve listá-lo).
2. Suba o projeto para um repositório no GitHub.
3. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. A Vercel detecta o preset **Vite** e a pasta `api/` (que vira Functions automaticamente).
4. Em **Environment Variables**, cadastre:

   | Key | Value |
   | --- | --- |
   | `PBH_GTFS_RT_URL` | A URL do recurso `vehicle-positions`, com a chave (a **sua**) |
   | `PBH_GTFS_URL` | (opcional) outra URL para o GTFS estático |

5. Clique em **Deploy**.

🤔 **E os dados de `public/data`?** O `prebuild` roda `scripts/dados.mjs --se-faltar` durante o build da Vercel. Se você **versionou** a pasta `public/data` (o `.gitignore` atual do projeto não a ignora), o build usa os arquivos do repositório. Se preferir que a Vercel baixe sempre o GTFS mais novo, acrescente `public/data/*.json` e `public/data/linhas/` ao `.gitignore`: o `prebuild` gera tudo no servidor de build.

Se o projeto já estiver publicado e você adicionar a variável depois: **Settings → Environment Variables → Save**, e depois **Deployments → ⋯ → Redeploy** (variáveis só valem para builds novos).

### ✅ Checkpoint

Abra a URL da Vercel no celular: busca, mapa, horários, linhas perto da PUC e ônibus ao vivo. Teste também `https://seu-projeto.vercel.app/api/pbh?recurso=status`.

> ⚠️ **Erro comum:** "chave inválida" só em produção. A variável foi cadastrada **depois** do deploy? Faça um Redeploy. A PBH trocou a chave? Pegue a URL nova no portal.

---

## 🧪 Teste final / checklist

- [ ] `npm run dados` gera `linhas.json`, `campus.json` e a pasta `linhas/`.
- [ ] `npm run dev` abre direto (o `predev` não baixa de novo se os dados existem).
- [ ] A busca acha por número exato, começo do número e partes do nome, sem diferenciar acentos.
- [ ] Enter abre a primeira linha; o "voltar" do navegador funciona.
- [ ] A página da linha mostra letreiro, sentidos, trajeto, pontos e quadro de horários.
- [ ] O quadro abre no tipo de dia certo (teste mudando a data do computador para um feriado: continua certo, pois usa o fuso de BH e a lista de feriados).
- [ ] Escolher um ponto soma o tempo até ele nos horários.
- [ ] "Linhas perto da PUC" mostra os dois campi, filtra por ponto e leva à linha já no ponto certo.
- [ ] Com a URL do GTFS-RT, os ônibus aparecem e se movem a cada ~20 s; sem ela, o site avisa e continua funcionando.
- [ ] A chave **não** aparece em nenhum arquivo JS do `dist/` (rode `npm run build` e procure: não deve haver ocorrências).
- [ ] `npm run lint` sem erros; deploy na Vercel funcionando.

---

## 🚀 Desafios para ir além

1. **Favoritos:** um botão ⭐ na página da linha que guarda o `arquivo` no `localStorage`, e uma seção "Minhas linhas" na página inicial com as próximas partidas de cada favorita.
2. **"Onde estou?":** use `navigator.geolocation` para achar os pontos a até 300 m da sua posição (reaproveite `distanciaM`) e liste as linhas deles.
3. **Previsão pelo tempo real:** usando a posição do ônibus ao vivo e as coordenadas das paradas, estime quanto falta para o ônibus chegar ao ponto escolhido.
4. **Mais campi:** acrescente outras unidades da PUC Minas em `CAMPI` (Praça da Liberdade, Barreiro, São Gabriel...), rode `npm run dados` e veja as abas aparecerem sozinhas.
5. **Testes automatizados:** instale o Vitest e teste `titulo`, `compararCodigo`, `tipoDoDia` (com feriados de vários anos), `proximasPartidas` (inclusive de madrugada) e o `decodificarFeed` com um pequeno buffer montado à mão.
6. **Modo escuro:** redefina as variáveis CSS num `@media (prefers-color-scheme: dark)` e troque o estilo do mapa para um tema escuro do OpenFreeMap.

---

## 📚 Glossário rápido / referências

| Termo | Significado |
| --- | --- |
| **Componente / props** | Função que devolve JSX / dados que o pai passa para o filho |
| **`useState`** | Valor que, ao mudar, redesenha o componente |
| **`useEffect`** | Código após a renderização para o "mundo externo"; devolve uma limpeza |
| **`useRef`** | Caixinha que guarda valores (ou elementos do DOM) sem redesenhar |
| **`useMemo`** | Guarda o resultado de uma conta até as dependências mudarem |
| **Hook personalizado** | Função `useAlgo` que agrupa lógica reutilizável com hooks |
| **`key`** | Identidade de um item de lista; mudar a `key` recria o componente |
| **`React.lazy` / `Suspense`** | Carregar um componente sob demanda, com algo na tela enquanto isso |
| **Hash routing** | Rotas no `#` da URL, que não vão ao servidor |
| **GTFS / GTFS-RT** | Padrão de dados de transporte: estático (horários) e tempo real (posições) |
| **Protocol Buffers** | Formato binário compacto de dados, do Google |
| **Variável de ambiente** | Configuração/segredo fora do código (`.env.local`, painel da Vercel) |
| **Função serverless** | Código de servidor executado sob demanda pela hospedagem |
| **Middleware** | Função no caminho das requisições que responde ou passa adiante |
| **CORS** | Regra do navegador para chamadas a outros domínios |
| **Polling** | Perguntar ao servidor periodicamente se há novidade |
| **XSS** | Ataque em que texto malicioso vira código executado na página |

Documentação oficial:

- React: [react.dev/learn](https://react.dev/learn)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · Variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode) · Plugins: [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- MapLibre GL JS: [maplibre.org/maplibre-gl-js/docs](https://maplibre.org/maplibre-gl-js/docs/) · Expressões: [maplibre.org/maplibre-style-spec/expressions](https://maplibre.org/maplibre-style-spec/expressions/)
- OpenFreeMap: [openfreemap.org](https://openfreemap.org)
- GTFS: [gtfs.org](https://gtfs.org) · GTFS-Realtime (proto): [gtfs.org/documentation/realtime/proto](https://gtfs.org/documentation/realtime/proto/)
- Protocol Buffers (codificação): [protobuf.dev/programming-guides/encoding](https://protobuf.dev/programming-guides/encoding/)
- Dados abertos PBH (GTFS-RT): [dados.pbh.gov.br/dataset/gtfs-rt](https://dados.pbh.gov.br/dataset/gtfs-rt)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions) · Variáveis: [vercel.com/docs/projects/environment-variables](https://vercel.com/docs/projects/environment-variables)
- MDN — Intl.DateTimeFormat: [developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat) · Canvas API: [developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API](https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API)

Boa viagem! 🚌 Agora que o projeto está montado, desmonte uma peça, mude algo e veja o que acontece: é assim que se aprende de verdade.
