# 🧱 Tutorial: construindo o CoachGalo passo a passo

> Você vai construir, do zero, uma **prancheta tática estilo FIFA** para escalar o **Atlético Mineiro**: cartas com foto e overall, **arrastar e soltar** jogadores no campo e no banco, **8 esquemas táticos** e um **gráfico** que mostra na hora se o time ficou melhor ou pior no ataque, no meio, na defesa e no gol. Tudo sem back-end e sem biblioteca de arrastar.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a mesa vazia e encaixa **uma peça de cada vez**. A cada peça, você confere se ela ficou firme (✅ **Checkpoint**) antes de seguir. No final, a sua construção vai ser igual ao projeto que está no repositório.

> 💡 **Combinado:** digite o código você mesmo, trecho por trecho. Se travar, compare com o arquivo final do repositório, mas só depois de tentar.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender cada arquivo.
- Pensar a tela em **componentes** pequenos e reaproveitáveis que recebem **props**.
- Separar o projeto em camadas: **dados** (JSON), **configuração**, **serviços** (regras do jogo), **hooks** e **componentes**.
- Guardar estado com **`useState`** e, quando ele fica complexo, com **`useReducer`** (ações, reducer, histórico para o **Desfazer**).
- Usar **`useEffect`**, **`useMemo`**, **`useCallback`**, **`useRef`** e **`useId`**, sabendo **por que** cada um existe.
- Criar **hooks personalizados** (`useEscalacao`, `useArrastar`).
- Fazer **arrastar e soltar com Pointer Events** (mouse, caneta e dedo) sem biblioteca, com `document.elementFromPoint` e atributos `data-*`.
- Posicionar elementos em **porcentagem** sobre um campo desenhado em **SVG**.
- Salvar dados no **`localStorage`** com segurança (`try/catch`).
- Escrever um algoritmo **guloso** simples para escalar o melhor time.
- Publicar o site na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20.19+** (ou 22.12+) | o Vite 8 exige essa versão | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **VS Code** (ou outro editor) | escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Um navegador moderno** | ver o resultado e usar o DevTools (F12) | — |
| **Conta na Vercel** (opcional) | publicar na internet | [vercel.com](https://vercel.com), entre com o GitHub |

🔑 **Boa notícia:** este projeto **não usa API, chave nem variável de ambiente**. O elenco fica num arquivo JSON dentro do projeto e a escalação fica salva no navegador.

Você precisa saber HTML, CSS e JavaScript básico (variáveis, funções, arrays, objetos, `map`/`filter`/`find`, spread `...`). React a gente aprende juntos. Saber o que é um 4-3-3 ajuda, mas o código ensina.

> ⚖️ **Sobre direitos:** o nome, as cores, o escudo e as fotos do Clube Atlético Mineiro pertencem ao clube e aos seus titulares. Overall e atributos são **estimativas** feitas para o jogo. É um projeto acadêmico, sem fins comerciais.

---

## 🗺️ Mapa das peças

```text
Peça 1  — Projeto Vite + React do zero (fontes, favicon, base "./")
Peça 2  — Estilos globais: o tema alvinegro (index.css)
Peça 3  — PageLayout: a moldura com o escudo
Peça 4  — Os dados: elenco.json e as fotos em public/jogadores
Peça 5  — Configuração: posições, pesos e esquemas táticos
Peça 6  — Utilitários: texto.js e storage.js
Peça 7  — elencoService: preparar jogadores, pesquisar e achar a foto
Peça 8  — FotoJogador: foto local → foto do site → silhueta
Peça 9  — Encaixe na posição + CartaJogador (a carta FIFA)
Peça 10 — Elenco: a lista com pesquisa e filtros
Peça 11 — Distribuir e "Escalar melhores" (algoritmo guloso)
Peça 12 — useEscalacao: o cérebro da prancheta (useReducer)
Peça 13 — Campo e Banco: as vagas
Peça 14 — Modo clique + FichaJogador
Peça 15 — useArrastar: arrastar e soltar com Pointer Events
Peça 16 — SeletorEsquema: trocar o esquema tático
Peça 17 — Força do time: calcularForca, ForcaTime e as faixas do campo
Peça 18 — Barra de ações: Escalar melhores, Desfazer, Copiar, Limpar
Peça 19 — Layout final e responsivo (App.css)
Peça 20 — Os scripts opcionais (npm run fotos e screenshots)
Peça 21 — Deploy na Vercel
```

E esta é a **árvore de pastas final**:

```text
CoachGalo/
├── public/
│   ├── favicon.svg                ← bola de futebol
│   └── jogadores/                 ← fotos {id}.webp + LEIA-ME.md
├── scripts/
│   ├── fotos.mjs                  ← npm run fotos (opcional)
│   └── screenshots.mjs            ← npm run screenshots (opcional)
├── src/
│   ├── assets/images/atletico.svg ← escudo
│   ├── components/
│   │   ├── Banco/          Campo/          CartaJogador/
│   │   ├── Elenco/         FichaJogador/   ForcaTime/
│   │   ├── FotoJogador/    PageLayout/     SeletorEsquema/
│   │   (cada pasta tem Nome.jsx + Nome.css)
│   ├── config/
│   │   ├── appConfig.js           ← números gerais, cores por nível
│   │   ├── formacoes.js           ← os 8 esquemas táticos
│   │   └── posicoes.js            ← posições, vizinhas, perdas e pesos
│   ├── data/elenco.json           ← o elenco 2026
│   ├── hooks/
│   │   ├── useArrastar.js         ← arrastar e soltar
│   │   └── useEscalacao.js        ← estado da prancheta
│   ├── services/
│   │   ├── elencoService.js       ← jogadores prontos para a tela
│   │   └── escalacaoService.js    ← regras: encaixe, força, distribuir
│   ├── utils/
│   │   ├── storage.js             ← localStorage seguro
│   │   └── texto.js               ← tirar acentos, sinal +/−
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

> 🤔 **Por que tantas camadas?** Pense num time de futebol: o **elenco** (dados) não muda durante o jogo; o **regulamento** (config) diz quantos jogadores e em que posições; o **técnico** (services + hooks) toma as decisões; e o **placar** (componentes) só mostra o resultado. Cada camada tem uma responsabilidade, e você sabe exatamente onde mexer quando algo precisa mudar.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto

O **Vite** cria e roda projetos web modernos, recarregando a página sozinho quando você salva.

```bash
npm create vite@latest CoachGalo -- --template react
cd CoachGalo
npm install
```

Instale as dependências do projeto:

```bash
npm install react-icons @fontsource/saira @fontsource/saira-condensed
```

As dependências principais devem ficar assim (as versões podem ser um pouco mais novas):

```json
"dependencies": {
  "@fontsource/saira": "^5.3.0",
  "@fontsource/saira-condensed": "^5.3.0",
  "react": "^19.3.1",
  "react-dom": "^19.3.1",
  "react-icons": "^5.7.0"
}
```

| Pacote | Para quê |
| --- | --- |
| `react` / `react-dom` | componentes e ligação com o navegador |
| `react-icons` | ícones prontos como componentes (usaremos a família **Feather**, `react-icons/fi`) |
| `@fontsource/saira-condensed` | fonte estreita, estilo placar, para números e títulos |
| `@fontsource/saira` | fonte dos textos |

> 🤔 **Por que Fontsource e não o link do Google Fonts?** O Fontsource coloca os arquivos da fonte **dentro do projeto**: o Vite empacota tudo e o site funciona **sem internet**. (Na Peça 20 há um pacote extra, `playwright`, mas ele é opcional e só serve para os scripts.)

Repare no que **não** está aí: nenhuma biblioteca de arrastar e soltar, nenhuma de gráficos. Vamos fazer tudo com React, SVG e CSS.

### 1.2 `vite.config.js`

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // base "./": o dist/ funciona na Vercel e numa subpasta do GitHub Pages
  base: "./",
});
```

A opção nova é **`base: "./"`**. Por padrão, o Vite gera caminhos absolutos (`/assets/...`), que só funcionam na raiz de um domínio. Com `"./"`, os caminhos ficam relativos, e o site funciona também em `https://usuario.github.io/coachgalo/`.

### 1.3 Limpando o template

1. Apague `src/App.css`, os arquivos de exemplo de `src/assets/` e de `public/`.
2. Crie `src/assets/images/` e coloque nela o `atletico.svg` (o escudo, pegue no repositório do professor).
3. Coloque em `public/` o `favicon.svg` (uma bola de futebol: é o ícone `IoFootball` do react-icons convertido em arquivo SVG).

### 1.4 `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#000000" />
    <title>CoachGalo - React</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- `<div id="root">` é a "caixa vazia" onde o React monta a página.
- `theme-color` pinta de preto a barra do navegador no celular (alvinegro desde o começo!).
- O favicon usa `./` pelo mesmo motivo do `base: "./"`.

### 1.5 `main.jsx`

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Fontes empacotadas pelo Vite (funcionam sem internet)
import "@fontsource/saira-condensed/600.css";
import "@fontsource/saira-condensed/700.css";
import "@fontsource/saira-condensed/800.css";
import "@fontsource/saira/400.css";
import "@fontsource/saira/500.css";
import "@fontsource/saira/600.css";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- Cada import de fonte traz **um peso** (400 = normal, 700 = negrito, 800 = extra). Importe só os que vai usar: cada um é um arquivo a mais para baixar.
- `createRoot(...)` entrega a `<div id="root">` ao React.
- `<App />` é o **componente** principal: uma função que devolve um pedaço de tela em **JSX** (HTML dentro do JavaScript).
- `<StrictMode>` é um modo exigente de desenvolvimento que roda alguns trechos **duas vezes** para revelar bugs.

Crie um `src/App.jsx` provisório:

```jsx
function App() {
  return <h1>CoachGalo</h1>;
}

export default App;
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece "CoachGalo" e a bolinha de futebol na aba.

> ⚠️ **Erro comum:** `Failed to resolve import "./index.css"`. Crie um `src/index.css` vazio por enquanto.

---

## Peça 2 — Estilos globais: o tema alvinegro

O `src/index.css` vale para a página inteira. Comece pelas **variáveis CSS** (os "tokens" do tema):

```css
:root {
  --preto: #000;
  --branco: #fff;
  --ouro: #d4af37;

  --fundo: #050505;
  --painel: #151515;
  --painel-2: #222;
  --linha: #2b2b2b;
  --linha-forte: #4a4a4a;

  --texto: #f4f4f4;
  --texto-2: #a6a6a6;
  --texto-3: #777;

  --grama-1: #2f7a3b;
  --grama-2: #2a6e35;

  --sobe: #4ade80;   /* verde: melhorou */
  --desce: #f87171;  /* vermelho: piorou */
  --aviso: #facc15;  /* amarelo */

  --fonte-titulo: "Saira Condensed", "Arial Narrow", sans-serif;
  --fonte-texto: "Saira", system-ui, sans-serif;

  color-scheme: dark;
  font-family: var(--fonte-texto);
  font-size: 15px;
  line-height: 1.5;
  color: var(--texto);
  background: var(--fundo);
}
```

- `--algo: valor` define uma **variável CSS**. Você usa com `var(--algo)` em qualquer arquivo. Para mudar o tema, muda num lugar só.
- `color-scheme: dark` avisa o navegador que o site é escuro: as barras de rolagem e os campos de formulário ficam escuros também.
- As cores `--sobe`, `--desce` e `--aviso` vão dar vida ao gráfico de força.

Depois, complete com:

- o reset `*, *::before, *::after { box-sizing: border-box; }` e `body { margin: 0; min-width: 320px; }`;
- `button { font: inherit; color: inherit; cursor: pointer; }`;
- as classes reaproveitadas em todo o projeto: `.secao-titulo` (título de seção em Saira Condensed, maiúsculas, com um `<small>` cinza ao lado), `.botao` (+ `:hover`, `:disabled`, `--claro`, `--perigo`), `.botao-icone` (botão redondo só com ícone), `.chip` e `.chip.is-ativo` (os filtros), e `:focus-visible` (contorno ao navegar pelo teclado);
- um `@media (prefers-reduced-motion: reduce)` que desliga transições para quem pediu menos animação no sistema.

Os detalhes visuais estão no `src/index.css` do repositório.

> 🤔 **Por que nomes como `botao--perigo`?** É a convenção **BEM** (bloco, elemento, modificador): `.botao` é o bloco, `--perigo` é uma variação. Ajuda a ler o CSS e a evitar conflito de nomes.

### ✅ Checkpoint 2

A página fica preta com o texto claro em Saira.

---

## Peça 3 — `PageLayout`: a moldura com o escudo

Crie `src/components/PageLayout/PageLayout.jsx`:

```jsx
import escudo from "../../assets/images/atletico.svg";
import "./PageLayout.css";

const PageLayout = ({ titulo, descricao, children }) => (
  <div className="page">
    <header className="page-hero">
      <div className="page-marca">
        <img src={escudo} alt="Escudo do Clube Atlético Mineiro" className="page-escudo" />
        <span>CoachGalo</span>
      </div>
    </header>

    <section className="page-intro">
      <h1>{titulo}</h1>
      {descricao && <p>{descricao}</p>}
    </section>

    <main className="page-conteudo">{children}</main>

    <footer className="page-rodape">
      Projeto didático, sem fins comerciais · React + Vite · Fotos e nomes pertencem aos seus titulares
    </footer>
  </div>
);

export default PageLayout;
```

Conceitos novos:

- **Props** são os "parâmetros" do componente. Quem usa escreve `<PageLayout titulo="Escale o Galo">` e o componente recebe `{ titulo: "Escale o Galo" }`. A **desestruturação** `({ titulo, descricao, children })` tira cada prop do objeto.
- **`children`** é especial: é tudo o que fica **entre** `<PageLayout>` e `</PageLayout>`. É o "encaixe" do LEGO onde qualquer conteúdo cabe.
- `{descricao && <p>...}` é **renderização condicional**: só desenha o parágrafo se houver descrição.
- `import escudo from "...svg"`: o Vite transforma a imagem num endereço que podemos usar no `src`.

No `PageLayout.css`, o destaque é a faixa listrada da camisa do Galo, feita só com CSS:

```css
.page-hero {
  background: repeating-linear-gradient(90deg, var(--preto) 0 26px, var(--branco) 26px 52px);
}
```

`repeating-linear-gradient` repete o padrão: preto de 0 a 26 px, branco de 26 a 52 px, e de novo. No celular, um `@media` deixa as listras mais finas (18 px). Sobre a faixa fica a "placa" `.page-marca` (escudo e nome). Copie os demais detalhes do repositório.

Use a moldura no `App.jsx`:

```jsx
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      titulo="Escale o Galo"
      descricao="Arraste os jogadores do elenco para o campo e para o banco, troque o esquema e veja na hora se o time ficou mais forte no ataque, no meio ou na defesa."
    >
      <p>A prancheta vem aqui.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 3

Faixa listrada em preto e branco no topo, a placa com o escudo e "CoachGalo", o título "Escale o Galo" e a descrição.

---

## Peça 4 — Os dados: `elenco.json` e as fotos

### 4.1 O formato do elenco

Crie `src/data/elenco.json`. Ele tem uma parte `meta` (informações gerais) e a lista `jogadores`:

```json
{
  "meta": {
    "clube": "Atlético Mineiro",
    "temporada": 2026,
    "fonte": "Site oficial do Atlético",
    "url": "https://atletico.com.br/futebol/masculino/elenco/",
    "atualizadoEm": "2026-11-09"
  },
  "jogadores": [
    {
      "id": "fred",
      "nome": "Fred",
      "nomeCompleto": "Frederico Rodrigues de Paula Santos",
      "numero": 7,
      "posicao": "VOL",
      "secundarias": ["MC"],
      "nacionalidade": "Brasil",
      "nascimento": 1993,
      "overall": 78,
      "atributos": { "ritmo": 66, "finalizacao": 63, "passe": 83, "drible": 73, "defesa": 79, "fisico": 80 },
      "foto": "https://atletico.com.br/wp-content/uploads/2026/08/Fred_Site.png"
    }
  ]
}
```

| Campo | Para quê |
| --- | --- |
| `id` | identificador único, sem acento nem espaço. Também é o **nome do arquivo da foto** (`public/jogadores/fred.webp`) |
| `posicao` | a posição natural: `GOL`, `LD`, `LE`, `ZAG`, `ALD`, `ALE`, `VOL`, `MC`, `MD`, `ME`, `MEI`, `PD`, `PE`, `ATA` |
| `secundarias` | posições onde ele também joga bem |
| `overall` | nota geral estilo FIFA (1 a 99) |
| `atributos` | RIT, FIN, PAS, DRI, DEF, FIS. Goleiros têm outros: `elasticidade`, `manejo`, `chute`, `reflexos`, `velocidade`, `posicionamento` |
| `foto` | endereço da foto oficial no site do clube (ou `null`) |
| `nascimento` | ano de nascimento (ou `null` quando não há dado público) |

Não precisa digitar os 32 jogadores: **copie o `elenco.json` do repositório**. O importante é entender o formato. Para os primeiros testes, você pode até começar com 3 ou 4 jogadores.

> 🤔 **Por que JSON e não um banco de dados?** O elenco muda poucas vezes por ano. Um arquivo JSON importado no código vai **dentro** do build: o site abre instantâneo, funciona offline e não precisa de servidor.

### 4.2 As fotos

Copie a pasta `public/jogadores/` do repositório: são as fotos oficiais convertidas para **WebP** (formato leve, cerca de 30 KB cada), com o nome `{id}.webp`. O `LEIA-ME.md` dessa pasta explica a regra: o app usa a foto local primeiro; se não existir, a do site do clube; e, sem internet, uma silhueta.

### ✅ Checkpoint 4

Nada visível ainda. Confira que `src/data/elenco.json` é um JSON válido (o VS Code sublinha erros de vírgula em vermelho).

---

## Peça 5 — Configuração: posições, pesos e esquemas

As "regras do jogo" ficam em `src/config/`. Separar isso do código deixa fácil ajustar o equilíbrio sem caçar números espalhados.

### 5.1 `posicoes.js`

```js
export const POSICOES = {
  GOL: { nome: "Goleiro", setor: "goleiro", vizinhas: [] },
  LD: { nome: "Lateral-direito", setor: "defesa", vizinhas: ["ALD", "ZAG", "MD"] },
  LE: { nome: "Lateral-esquerdo", setor: "defesa", vizinhas: ["ALE", "ZAG", "ME"] },
  ZAG: { nome: "Zagueiro", setor: "defesa", vizinhas: ["VOL", "LD", "LE"] },
  ALD: { nome: "Ala direito", setor: "defesa", vizinhas: ["LD", "MD"] },
  ALE: { nome: "Ala esquerdo", setor: "defesa", vizinhas: ["LE", "ME"] },
  VOL: { nome: "Volante", setor: "meio", vizinhas: ["MC", "ZAG"] },
  MC: { nome: "Meio-campista", setor: "meio", vizinhas: ["VOL", "MEI", "MD", "ME"] },
  MD: { nome: "Meia direita", setor: "meio", vizinhas: ["PD", "ALD", "MC"] },
  ME: { nome: "Meia esquerda", setor: "meio", vizinhas: ["PE", "ALE", "MC"] },
  MEI: { nome: "Meia ofensivo", setor: "meio", vizinhas: ["MC", "PD", "PE", "ATA"] },
  PD: { nome: "Ponta direita", setor: "ataque", vizinhas: ["PE", "MD", "ATA", "MEI"] },
  PE: { nome: "Ponta esquerda", setor: "ataque", vizinhas: ["PD", "ME", "ATA", "MEI"] },
  ATA: { nome: "Centroavante", setor: "ataque", vizinhas: ["PD", "PE", "MEI"] },
};
```

Cada posição tem o nome por extenso, o **setor** a que pertence e as **vizinhas**: posições parecidas, onde o jogador ainda rende (um zagueiro quebra um galho de volante, mas não de centroavante).

No mesmo arquivo:

```js
// Filtros do elenco
export const SETORES = [
  { id: "todos", nome: "Todos" },
  { id: "goleiro", nome: "Goleiros" },
  { id: "defesa", nome: "Defensores" },
  { id: "meio", nome: "Meio-campo" },
  { id: "ataque", nome: "Atacantes" },
];

// Perda de overall fora da posição natural
export const PENALIDADE = {
  natural: 0,
  secundaria: 2,
  vizinha: 6,
  improvisado: 15,
  goleiro: 45, // goleiro na linha ou jogador de linha no gol
};
```

E os **pesos**: quanto cada posição contribui para cada setor. Um lateral defende, mas também ajuda o meio e um pouquinho o ataque:

```js
export const PESOS = {
  GOL: { goleiro: 1, defesa: 0.2 },
  ZAG: { defesa: 1 },
  LD: { defesa: 0.8, meio: 0.2, ataque: 0.1 },
  LE: { defesa: 0.8, meio: 0.2, ataque: 0.1 },
  ALD: { defesa: 0.55, meio: 0.4, ataque: 0.3 },
  ALE: { defesa: 0.55, meio: 0.4, ataque: 0.3 },
  VOL: { defesa: 0.45, meio: 1 },
  MC: { meio: 1, defesa: 0.2, ataque: 0.2 },
  MD: { meio: 0.8, ataque: 0.4, defesa: 0.2 },
  ME: { meio: 0.8, ataque: 0.4, defesa: 0.2 },
  MEI: { meio: 0.7, ataque: 0.6 },
  PD: { ataque: 1, meio: 0.3 },
  PE: { ataque: 1, meio: 0.3 },
  ATA: { ataque: 1 },
};
```

Por fim, as listas `ATRIBUTOS_LINHA` (`{ id: "ritmo", sigla: "RIT", nome: "Ritmo" }`, e assim por diante para finalização, passe, drible, defesa e físico) e `ATRIBUTOS_GOLEIRO` (ELA, MAN, CHU, REF, VEL, POS). Elas serão usadas na ficha do jogador.

### 5.2 `formacoes.js`

Cada esquema tem um `id` e **11 vagas**. Cada vaga tem a posição e as **coordenadas em porcentagem** do campo:

```js
// x = 0 (lado esquerdo) a 100 (lado direito); y = 0 (gol adversário) a 100 (nosso gol).

const GOL = { pos: "GOL", x: 50, y: 89 };
const LINHA_4 = [
  { pos: "LE", x: 14, y: 68 },
  { pos: "ZAG", x: 37, y: 73 },
  { pos: "ZAG", x: 63, y: 73 },
  { pos: "LD", x: 86, y: 68 },
];
const LINHA_3 = [
  { pos: "ZAG", x: 25, y: 72 },
  { pos: "ZAG", x: 50, y: 75 },
  { pos: "ZAG", x: 75, y: 72 },
];
```

Partes repetidas (o goleiro, a linha de 4, a linha de 3) viram constantes e são reaproveitadas com o **spread** (`...`):

```js
export const FORMACOES = [
  {
    id: "4-4-2",
    vagas: [GOL, ...LINHA_4,
      { pos: "ME", x: 14, y: 43 }, { pos: "MC", x: 38, y: 49 }, { pos: "MC", x: 62, y: 49 }, { pos: "MD", x: 86, y: 43 },
      { pos: "ATA", x: 37, y: 17 }, { pos: "ATA", x: 63, y: 17 }],
  },
  {
    id: "4-3-3",
    vagas: [GOL, ...LINHA_4,
      { pos: "MC", x: 28, y: 47 }, { pos: "VOL", x: 50, y: 54 }, { pos: "MC", x: 72, y: 47 },
      { pos: "PE", x: 16, y: 21 }, { pos: "ATA", x: 50, y: 14 }, { pos: "PD", x: 84, y: 21 }],
  },
  // ...4-2-3-1, 4-3-1-2, 4-1-4-1, 3-5-2, 3-4-3 e 5-3-2 (copie do repositório)
];

export const FORMACAO_PADRAO = "4-3-3";

export const getFormacao = (id) => FORMACOES.find((f) => f.id === id) ?? FORMACOES[0];
```

`getFormacao` procura o esquema pelo id; se não achar (`??`), devolve o primeiro. Isso protege o app de um id inválido salvo no navegador.

> 🤔 **Por que porcentagem e não pixels?** O campo muda de tamanho (computador, tablet, celular). Com `x: 50` (meio do campo), a vaga fica no lugar certo em qualquer largura.

### 5.3 `appConfig.js`

```js
export const APP = {
  NOME: "CoachGalo",
  TITULARES: 11,
  RESERVAS: 12, // vagas no banco
  CHAVE_STORAGE: "coachgalo:escalacao",
  HISTORICO_MAX: 40, // passos guardados para o "Desfazer"
};

// Escala do gráfico de força (overall de 40 a 95)
export const ESCALA = { MIN: 40, MAX: 95 };

// Cor da carta, como no FIFA: ouro, prata e bronze
export const nivelDaCarta = (overall) => (overall >= 75 ? "ouro" : overall >= 65 ? "prata" : "bronze");

// Cor da força de cada setor no gráfico
export const NIVEIS_FORCA = [
  { id: "forte", nome: "Forte", min: 75 },
  { id: "regular", nome: "Regular", min: 70 },
  { id: "fraco", nome: "Fraco", min: 0 },
];
export const nivelDaForca = (valor) => NIVEIS_FORCA.find((n) => valor >= n.min).id;

// Setores mostrados no gráfico e no campo
export const SETORES_FORCA = [
  { id: "ataque", nome: "Ataque" },
  { id: "meio", nome: "Meio-campo" },
  { id: "defesa", nome: "Defesa" },
  { id: "goleiro", nome: "Goleiro" },
];
```

Repare no truque do `nivelDaForca`: a lista está em ordem decrescente de `min`, então o `find` devolve o **primeiro** nível que o valor alcança.

### ✅ Checkpoint 5

Sem resultado visual. Confira que não há erros no terminal.

---

## Peça 6 — Utilitários: `texto.js` e `storage.js`

Funções pequenas, sem React, que vários arquivos usam.

`src/utils/texto.js`:

```js
// Tira acentos e deixa minúsculo, para a pesquisa ("ivan" encontra "Iván")
export const normalizar = (texto = "") =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export const sinal = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
```

- `normalize("NFD")` separa cada letra do seu acento ("á" vira "a" + "´"). A expressão regular `[̀-ͯ]` apaga os acentos soltos. Resultado: "Iván" → "ivan".
- `sinal` formata diferenças: `+3` ou `−2` (com o sinal de menos tipográfico, mais bonito que o hífen).

`src/utils/storage.js`:

```js
// localStorage com try/catch: em aba anônima ou sem permissão, o app segue sem salvar

export const lerJSON = (chave) => {
  try {
    const valor = localStorage.getItem(chave);
    return valor ? JSON.parse(valor) : null;
  } catch {
    return null;
  }
};

export const gravarJSON = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento: ignora */
  }
};
```

O **`localStorage`** é uma "gaveta" do navegador que guarda **textos** mesmo depois de fechar a aba. Para guardar objetos, convertemos com `JSON.stringify` e, na leitura, de volta com `JSON.parse`.

> ⚠️ **Erro comum:** acessar o `localStorage` sem `try/catch`. Em alguns modos privados ele **lança um erro**, e um erro não tratado derruba a página inteira. Com o `try`, o app só deixa de salvar.

---

## Peça 7 — `elencoService`: jogadores prontos para a tela

Um **serviço** é um arquivo com funções que preparam e entregam dados. Os componentes não leem o JSON direto: pedem ao serviço. Crie `src/services/elencoService.js`:

```js
import dados from "../data/elenco.json";
import { POSICOES } from "../config/posicoes";
import { normalizar } from "../utils/texto";

const ANO = dados.meta.temporada;

const JOGADORES = dados.jogadores
  .map((j) => ({
    ...j,
    secundarias: j.secundarias ?? [],
    setor: POSICOES[j.posicao]?.setor ?? "meio",
    idade: j.idade ?? (j.nascimento ? ANO - j.nascimento : null),
    busca: normalizar(`${j.nome} ${j.nomeCompleto ?? ""} ${j.numero ?? ""}`),
  }))
  .sort((a, b) => b.overall - a.overall);
```

Este código roda **uma vez só**, quando o arquivo é importado. Para cada jogador:

- `...j` copia todos os campos originais;
- garante que `secundarias` é sempre um array (mesmo se faltar no JSON);
- calcula o **setor** a partir da posição e a **idade** a partir do ano de nascimento;
- monta um texto `busca` já sem acento, com nome, nome completo e número, para a pesquisa ficar rápida.

Depois ordena do maior overall para o menor.

```js
const POR_ID = new Map(JOGADORES.map((j) => [j.id, j]));

export const getMeta = () => dados.meta;
export const getJogadores = () => JOGADORES;
export const getJogador = (id) => POR_ID.get(id) ?? null;
```

Um **`Map`** é um "dicionário": dado o id, devolve o jogador na hora, sem percorrer a lista. `getJogador` vai ser chamado o tempo todo (cada vaga, cada carta), então vale a pena.

A pesquisa com filtro:

```js
export const filtrarJogadores = (lista, { busca = "", setor = "todos" }) => {
  const termo = normalizar(busca);
  return lista.filter((j) => (setor === "todos" || j.setor === setor) && (!termo || j.busca.includes(termo)));
};
```

E a lista de fotos, em ordem de preferência:

```js
export const fotosDe = (jogador) => {
  if (!jogador) return [];
  const pasta = `${import.meta.env.BASE_URL}jogadores/${jogador.id}`;
  const remota = jogador.foto
    ? /^https?:\/\//.test(jogador.foto) ? jogador.foto : `${import.meta.env.BASE_URL}${jogador.foto}`
    : null;
  return [`${pasta}.webp`, `${pasta}.png`, remota].filter((url, i, lista) => url && lista.indexOf(url) === i);
};
```

- `import.meta.env.BASE_URL` é o valor do `base` do `vite.config.js` (`"./"`). Usá-lo garante que o caminho funcione em qualquer hospedagem.
- A ordem é: `fred.webp` local → `fred.png` local → foto do site do clube.
- O `filter` final remove valores vazios e repetidos.

### ✅ Checkpoint 7

Teste no `App.jsx` (depois apague):

```js
import { getJogadores, filtrarJogadores } from "./services/elencoService";
console.log(getJogadores().length, filtrarJogadores(getJogadores(), { busca: "FRED" }));
```

No console (F12): o número de jogadores e uma lista com o Fred, mesmo digitando em maiúsculas.

---

## Peça 8 — `FotoJogador`: foto, plano B e silhueta

E se a foto não carregar (sem internet, arquivo faltando)? Este componente tenta as fotos em ordem e, se todas falharem, desenha uma silhueta com a camisa listrada.

Crie `src/components/FotoJogador/FotoJogador.jsx`. Primeiro a silhueta:

```jsx
import { useId, useState } from "react";
import { fotosDe } from "../../services/elencoService";
import "./FotoJogador.css";

function Silhueta({ numero }) {
  const id = useId();
  return (
    <svg className="foto-silhueta" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <pattern id={`listras${id}`} width="16" height="10" patternUnits="userSpaceOnUse">
          <rect width="8" height="10" fill="#000" />
          <rect x="8" width="8" height="10" fill="#fff" />
        </pattern>
      </defs>
      <circle cx="50" cy="34" r="17" fill="#3a3a3a" />
      <path d="M14 100 C16 72 30 60 50 60 C70 60 84 72 86 100 Z" fill={`url(#listras${id})`} stroke="#000" strokeWidth="2" />
      {numero != null && (
        <text x="50" y="90" textAnchor="middle" className="foto-silhueta-num">
          {numero}
        </text>
      )}
    </svg>
  );
}
```

- Em SVG, um `<pattern>` é uma "estampa" que pode preencher formas: aqui, listras pretas e brancas.
- A estampa precisa de um `id` para ser usada (`fill="url(#listras...)"`). Mas haverá **dezenas** de silhuetas na tela; se todas usassem o mesmo id, elas brigariam entre si.
- **`useId()`** é um hook do React que gera um id **único e estável** para cada componente. Problema resolvido.

Agora a foto:

```jsx
export default function FotoJogador({ jogador, className = "" }) {
  const fotos = fotosDe(jogador);
  const [falhas, setFalhas] = useState(() => new Set());
  const url = fotos.find((f) => !falhas.has(f));

  return (
    <div className={`foto ${className}`}>
      {url ? (
        <img
          key={url}
          src={url}
          alt=""
          loading="lazy"
          draggable="false"
          onError={() => setFalhas((atual) => new Set(atual).add(url))}
        />
      ) : (
        <Silhueta numero={jogador?.numero} />
      )}
    </div>
  );
}
```

- **`useState`** guarda um valor que, quando muda, faz o React redesenhar o componente. Aqui guardamos um **`Set`** (conjunto) com as URLs que falharam.
- `url` é a primeira foto que **ainda não** falhou.
- `onError` dispara quando a imagem não carrega: adicionamos a URL às falhas. O componente redesenha e tenta a próxima. Se acabarem, aparece a silhueta.
- `new Set(atual).add(url)`: criamos um Set **novo**. O React só percebe a mudança se a referência mudar (nunca altere o estado "no lugar").
- `key={url}`: troca de URL = `<img>` novo, sem resto da tentativa anterior.
- `loading="lazy"`: só baixa a foto quando ela está perto de aparecer na tela.
- `draggable="false"`: impede o "arrastar imagem" nativo do navegador, que atrapalharia o nosso arrastar (Peça 15).
- `alt=""`: a foto é decorativa (o nome do jogador já aparece em texto), então leitores de tela a ignoram.

No `FotoJogador.css`, faça a `<img>` ocupar a caixa com `object-fit: cover`.

### ✅ Checkpoint 8

Ainda sem uso na tela; vem na próxima peça.

---

## Peça 9 — Encaixe na posição + `CartaJogador`

### 9.1 As primeiras regras: `escalacaoService.js`

Crie `src/services/escalacaoService.js` com as duas regras mais básicas:

```js
import { PENALIDADE, POSICOES } from "../config/posicoes";

/** Como o jogador se encaixa numa posição: natural, secundaria, vizinha, improvisado ou goleiro */
export function encaixe(jogador, pos) {
  if (!jogador) return null;
  if (jogador.posicao === pos) return "natural";
  if ((jogador.posicao === "GOL") !== (pos === "GOL")) return "goleiro";
  if (jogador.secundarias.includes(pos)) return "secundaria";
  if (POSICOES[jogador.posicao]?.vizinhas.includes(pos)) return "vizinha";
  return "improvisado";
}

/** Overall do jogador naquela posição (com a perda por jogar fora de posição) */
export const overallNaPosicao = (jogador, pos) =>
  jogador ? Math.max(20, jogador.overall - PENALIDADE[encaixe(jogador, pos)]) : 0;
```

A ordem dos `if` importa:

1. Mesma posição? **Natural**.
2. `(é goleiro) !== (vaga é de goleiro)`: um é goleiro e o outro não. Goleiro na linha ou atacante no gol: **goleiro** (perde 45!).
3. Está nas secundárias? **Secundária** (−2).
4. É vizinha da posição dele? **Vizinha** (−6).
5. Senão: **improvisado** (−15).

`Math.max(20, ...)` garante que ninguém fique com overall abaixo de 20.

> 🤔 **Por que no service e não no componente?** Porque é uma **regra do jogo**, não um detalhe de tela. A carta, o cálculo de força e a escalação automática vão usar a mesma regra. Escrita num lugar só, ela nunca fica diferente em partes diferentes do app.

### 9.2 A carta FIFA

Crie `src/components/CartaJogador/CartaJogador.jsx`:

```jsx
import { nivelDaCarta } from "../../config/appConfig";
import { POSICOES } from "../../config/posicoes";
import { encaixe, overallNaPosicao } from "../../services/escalacaoService";
import FotoJogador from "../FotoJogador/FotoJogador";
import "./CartaJogador.css";

const TEXTO_ENCAIXE = {
  natural: "na posição dele",
  secundaria: "em posição que ele também faz",
  vizinha: "adaptado",
  improvisado: "improvisado",
  goleiro: "totalmente fora de posição",
};

export default function CartaJogador({ jogador, pos, tamanho = "campo", selecionada = false, className = "" }) {
  const naPosicao = pos ?? jogador.posicao;
  const overall = overallNaPosicao(jogador, naPosicao);
  const tipo = encaixe(jogador, naPosicao);
  const titulo = pos
    ? `${jogador.nome}: ${overall} como ${POSICOES[pos].nome.toLowerCase()} (${TEXTO_ENCAIXE[tipo]})`
    : `${jogador.nome}, ${POSICOES[jogador.posicao].nome.toLowerCase()}, overall ${jogador.overall}`;
```

- A prop `pos` é **opcional**. No campo, passamos a posição da vaga, e a carta mostra o overall **naquela posição**. Sem `pos` (no banco, na ficha), ela usa a posição natural.
- `tamanho` escolhe a variação visual: `campo`, `banco`, `ficha` ou `fantasma`.
- `titulo` vira a dica ao passar o mouse.

O JSX:

```jsx
  return (
    <div
      className={`carta carta--${tamanho} carta--${nivelDaCarta(jogador.overall)} ${selecionada ? "is-selecionada" : ""} ${className}`}
      title={titulo}
    >
      <div className="carta-topo">
        <span className="carta-ovr">{overall}</span>
        <span className="carta-pos">{naPosicao}</span>
      </div>
      <FotoJogador jogador={jogador} className="carta-foto" />
      <div className="carta-nome">{jogador.nome}</div>
      {pos && <span className={`carta-encaixe encaixe--${tipo}`} aria-hidden="true" />}
    </div>
  );
}
```

As classes montadas com template string fazem a mágica visual: `carta--ouro`, `carta--prata`, `carta--bronze` mudam as cores; `encaixe--natural`, `--vizinha`, `--improvisado` mudam a cor da bolinha.

### 9.3 O CSS da carta (o que importa)

```css
.carta {
  --c1: #f3dd8a;
  --c2: #b88e2b;
  --tinta: #2a1f05;

  position: relative;
  width: var(--w);
  height: calc(var(--w) * 1.36);
  color: var(--tinta);
  background:
    repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.07) 0 6px, transparent 6px 12px),
    linear-gradient(160deg, var(--c1), var(--c2));
  clip-path: polygon(50% 0, 100% 6%, 100% 92%, 50% 100%, 0 92%, 0 6%);
}

.carta--prata  { --c1: #eef1f4; --c2: #97a1aa; --tinta: #1b2228; }
.carta--bronze { --c1: #e7b88c; --c2: #8a5631; --tinta: #2b1606; }

.carta--campo { --w: 78px; }
.carta--banco { --w: 62px; }
.carta--ficha { --w: 132px; }
```

Três ideias poderosas:

- **Variáveis CSS locais**: a carta define `--c1`, `--c2`, `--tinta`, e as variações (`--prata`, `--bronze`) só trocam essas variáveis. O resto do CSS continua igual.
- **`--w` + `calc`**: o tamanho de cada variação muda só a largura; a altura é sempre `largura × 1,36` (proporção de carta).
- **`clip-path: polygon(...)`** recorta o retângulo no formato de escudo da carta FIFA. As listras sutis da camisa vêm do `repeating-linear-gradient` por cima do degradê.

Complete com `.carta-topo` (overall e posição no canto, em Saira Condensed), `.carta-foto` (com `mix-blend-mode: multiply`, que "mistura" o fundo cinza da foto com a cor da carta), `.carta-nome`, `.carta-encaixe` (bolinha) e as cores `.encaixe--natural, .encaixe--secundaria` (verde), `.encaixe--vizinha` (amarelo), `.encaixe--improvisado, .encaixe--goleiro` (vermelho). Detalhes no repositório.

### ✅ Checkpoint 9

Teste no `App.jsx`, dentro do `PageLayout`:

```jsx
import CartaJogador from "./components/CartaJogador/CartaJogador";
import { getJogador } from "./services/elencoService";
// ...
<div style={{ display: "flex", gap: 12 }}>
  <CartaJogador jogador={getJogador("fred")} pos="VOL" />
  <CartaJogador jogador={getJogador("fred")} pos="ATA" />
  <CartaJogador jogador={getJogador("everson")} pos="ATA" />
</div>
```

Três cartas: Fred de volante (bolinha verde, 78), Fred de centroavante (bolinha vermelha, 63) e Everson de centroavante (vermelha, 32). Apague o teste depois.

---

## Peça 10 — `Elenco`: a lista com pesquisa e filtros

Crie `src/components/Elenco/Elenco.jsx`:

```jsx
import { useId, useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { nivelDaCarta } from "../../config/appConfig";
import { POSICOES, SETORES } from "../../config/posicoes";
import { filtrarJogadores, getJogadores, getMeta } from "../../services/elencoService";
import FotoJogador from "../FotoJogador/FotoJogador";
import "./Elenco.css";

const STATUS = { titular: "Titular", reserva: "Banco" };

export default function Elenco({ ondeEsta, selecionado, arrasto, onIniciar, onSelecionar }) {
  const [busca, setBusca] = useState("");
  const [setor, setSetor] = useState("todos");
  const idBusca = useId();
  const meta = getMeta();
  const todos = getJogadores();

  const lista = useMemo(() => filtrarJogadores(todos, { busca, setor }), [todos, busca, setor]);
```

- Dois estados **locais**: o texto da pesquisa e o setor escolhido. Só a lista precisa deles, então ficam aqui dentro (e não no `App`).
- **`useMemo`** guarda o resultado de uma conta e só refaz quando algo da **lista de dependências** (`[todos, busca, setor]`) muda. Durante um arrasto, o componente redesenha muitas vezes por segundo; sem o `useMemo`, filtraríamos a lista a cada movimento do mouse.
- `useId()` gera o id que liga o `<label>` ao `<input>`.
- As props `ondeEsta`, `selecionado`, `arrasto`, `onIniciar` e `onSelecionar` vêm do `App` e serão usadas nas próximas peças.

O topo, com pesquisa e filtros:

```jsx
  return (
    <aside className={`elenco ${arrasto?.alvo?.chave === "elenco" ? "is-alvo" : ""}`} data-alvo="elenco" aria-labelledby="elenco-titulo">
      <header className="elenco-topo">
        <h2 id="elenco-titulo" className="secao-titulo">
          Elenco {meta.temporada} <small>{todos.length} jogadores</small>
        </h2>

        <label htmlFor={idBusca} className="elenco-busca">
          <FiSearch aria-hidden="true" />
          <input
            id={idBusca}
            type="search"
            placeholder="Nome ou número"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setBusca("")}
          />
        </label>

        <div className="elenco-setores" role="group" aria-label="Filtrar por setor">
          {SETORES.map((s) => (
            <button
              type="button"
              key={s.id}
              className={`chip ${setor === s.id ? "is-ativo" : ""}`}
              aria-pressed={setor === s.id}
              onClick={() => setSetor(s.id)}
            >
              {s.nome}
            </button>
          ))}
        </div>
      </header>
```

- `value={busca}` + `onChange`: **input controlado**. O React manda no valor; a cada tecla, o estado muda e a lista se refiltra.
- `Escape` limpa a pesquisa.
- `SETORES.map(...)` cria um botão por setor. **`key`** é obrigatório em listas: ajuda o React a identificar cada item.
- `data-alvo="elenco"`: **guarde essa linha**. Na Peça 15 ela vai permitir soltar um jogador de volta na lista.

A lista:

```jsx
      {lista.length === 0 ? (
        <p className="elenco-vazio">Nenhum jogador com “{busca}”. Confira o nome ou limpe a pesquisa.</p>
      ) : (
        <ul className="elenco-lista">
          {lista.map((j) => {
            const onde = ondeEsta(j.id);
            return (
              <li key={j.id}>
                <button
                  type="button"
                  className={`elenco-item nivel--${nivelDaCarta(j.overall)} ${selecionado === j.id ? "is-selecionado" : ""} ${arrasto?.id === j.id ? "is-origem" : ""}`}
                  onPointerDown={(e) => onIniciar(e, j.id)}
                  onClick={() => onSelecionar(j.id)}
                  aria-pressed={selecionado === j.id}
                >
                  <FotoJogador jogador={j} className="elenco-foto" />
                  <span className="elenco-nome">
                    {j.nome}
                    <small>
                      {POSICOES[j.posicao].nome}
                      {j.numero != null && ` · ${j.numero}`}
                    </small>
                  </span>
                  {STATUS[onde.tipo] && <span className={`elenco-status status--${onde.tipo}`}>{STATUS[onde.tipo]}</span>}
                  <span className="elenco-ovr">
                    {j.overall}
                    <small>{j.posicao}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="elenco-fonte">
        Fonte: {meta.fonte}, {new Date(`${meta.atualizadoEm}T12:00`).toLocaleDateString("pt-BR")}
      </p>
    </aside>
  );
}
```

- O operador ternário `condição ? A : B` mostra a mensagem de "nada encontrado" ou a lista.
- `ondeEsta(j.id)` diz se o jogador é titular, reserva ou está fora: aparece a etiqueta "Titular" ou "Banco".
- `T12:00` na data: sem hora, `new Date("2026-11-09")` é meia-noite **UTC**, que no Brasil ainda é dia 8! Meio-dia evita o problema de fuso.

No `Elenco.css`, destaque para:

```css
.elenco-lista {
  overflow-y: auto;
  touch-action: pan-y;
}
```

`touch-action: pan-y` diz ao navegador: "nesta área, o dedo **rola** a lista na vertical". Na Peça 15 você vai entender por que isso importa. Complete com `.elenco-item` (linha com foto redonda, nome e overall), `.nivel--ouro/.prata/.bronze` (cor do overall), `.is-selecionado`, `.is-alvo` e `.is-origem`.

Coloque no `App.jsx`, provisoriamente:

```jsx
import Elenco from "./components/Elenco/Elenco";
// ...
<Elenco ondeEsta={() => ({ tipo: "elenco" })} selecionado={null} arrasto={null} onIniciar={() => {}} onSelecionar={() => {}} />
```

### ✅ Checkpoint 10

A lista do elenco aparece com fotos, nomes, posições e overall, do maior para o menor. Digite "fred" ou "7": a lista filtra. Clique em "Defensores": só zagueiros e laterais. Digite "xyz": aparece a mensagem de vazio.

---

## Peça 11 — Distribuir e "Escalar melhores"

Antes de criar o estado da escalação, precisamos de um jeito de **montar um time automaticamente** (para a primeira visita e para o botão "Escalar melhores"). Adicione ao `escalacaoService.js`:

```js
import { APP } from "../config/appConfig";
import { getFormacao } from "../config/formacoes";
import { getJogador, getJogadores } from "./elencoService";

/**
 * Põe os jogadores nas vagas maximizando o overall na posição.
 * Guloso: ordena todos os pares (jogador, vaga) pela nota e vai preenchendo.
 */
export function distribuir(vagas, ids) {
  const pares = [];
  ids.forEach((id) => {
    const j = getJogador(id);
    if (!j) return;
    vagas.forEach((v, i) => pares.push({ id, i, nota: overallNaPosicao(j, v.pos), natural: j.posicao === v.pos }));
  });
  pares.sort((a, b) => b.nota - a.nota || Number(b.natural) - Number(a.natural));

  const resultado = Array(vagas.length).fill(null);
  const usados = new Set();
  pares.forEach(({ id, i }) => {
    if (resultado[i] || usados.has(id)) return;
    resultado[i] = id;
    usados.add(id);
  });
  return { titulares: resultado, sobra: ids.filter((id) => !usados.has(id)) };
}
```

Como funciona o **algoritmo guloso**:

1. Monta **todos os pares** possíveis "jogador × vaga", com a nota daquele jogador naquela vaga. (32 jogadores × 11 vagas = 352 pares.)
2. Ordena do par de **maior nota** para o menor. Em empate, quem está na posição natural vem antes.
3. Percorre a lista e vai preenchendo: se a vaga ainda está livre **e** o jogador ainda não foi usado, encaixa.

> 🤔 **"Guloso"?** Porque a cada passo ele pega a melhor opção **naquele momento**, sem voltar atrás. Não garante o melhor time matematicamente perfeito, mas é simples, rápido e dá resultados muito bons. (O algoritmo perfeito existe, chama-se "algoritmo húngaro", e é um ótimo desafio!)

Agora o melhor time + banco:

```js
export function escalarMelhores(formacaoId) {
  const { vagas } = getFormacao(formacaoId);
  const todos = getJogadores().map((j) => j.id);
  const { titulares, sobra } = distribuir(vagas, todos);

  const restantes = sobra.map(getJogador).sort((a, b) => b.overall - a.overall);
  const goleiro = restantes.find((j) => j.posicao === "GOL");
  const banco = [goleiro, ...restantes.filter((j) => j !== goleiro)]
    .filter(Boolean)
    .slice(0, APP.RESERVAS)
    .map((j) => j.id);

  return { titulares, reservas: [...banco, ...Array(APP.RESERVAS - banco.length).fill(null)] };
}
```

- O banco recebe **primeiro um goleiro reserva** (todo técnico sabe que é obrigatório) e depois os melhores que sobraram.
- `slice(0, APP.RESERVAS)` corta em 12.
- Se faltarem jogadores, completa com `null` (vaga vazia). Os arrays têm **sempre** o mesmo tamanho: 11 titulares e 12 reservas. Isso simplifica muito o resto do código.

> 💡 **Formato da escalação:** `titulares` é um array de 11 ids, na **mesma ordem das vagas** do esquema (`titulares[0]` é o goleiro, porque `vagas[0]` é o `GOL`). `reservas` é um array de 12. `null` = vaga livre.

### ✅ Checkpoint 11

Teste no console (pelo `App.jsx`, depois apague):

```js
import { escalarMelhores } from "./services/escalacaoService";
console.log(escalarMelhores("4-3-3"));
```

Aparece `{ titulares: [11 ids], reservas: [12 ids] }`. O primeiro titular é um goleiro, e o primeiro reserva também.

---

## Peça 12 — `useEscalacao`: o cérebro da prancheta

O estado da prancheta é rico: esquema, 11 titulares, 12 reservas, histórico para desfazer, frase da última mudança. E há **cinco** jeitos de mudá-lo: mover um jogador, trocar o esquema, escalar os melhores, limpar e desfazer. Com vários `useState`, a lógica ficaria espalhada. É hora do **`useReducer`**.

### O que é `useReducer`?

Pense numa súmula de jogo:

- o **estado** é o placar atual;
- uma **ação** é um evento ("gol do Galo", "cartão amarelo"): um objeto `{ tipo: "mover", id, destino }`;
- o **reducer** é o árbitro: uma função `(estado, ação) → novo estado`. Ele recebe o placar e o evento, e devolve o placar novo.

Os componentes só **despacham** ações ("aconteceu isso"); toda a lógica de "como o estado muda" fica num lugar só.

Crie `src/hooks/useEscalacao.js`.

### 12.1 Estado inicial

```js
import { useEffect, useReducer } from "react";
import { APP } from "../config/appConfig";
import { FORMACAO_PADRAO, getFormacao } from "../config/formacoes";
import { POSICOES } from "../config/posicoes";
import { getJogador } from "../services/elencoService";
import { distribuir, escalarMelhores } from "../services/escalacaoService";
import { gravarJSON, lerJSON } from "../utils/storage";

const vazio = (n) => Array(n).fill(null);

function inicial() {
  const salvo = lerJSON(APP.CHAVE_STORAGE);
  const valido = (id) => (getJogador(id) ? id : null);
  if (salvo?.titulares?.length === APP.TITULARES) {
    return {
      formacao: getFormacao(salvo.formacao).id,
      titulares: salvo.titulares.map(valido),
      reservas: [...(salvo.reservas ?? []).map(valido), ...vazio(APP.RESERVAS)].slice(0, APP.RESERVAS),
      historico: [],
      ultima: null,
    };
  }
  return { formacao: FORMACAO_PADRAO, ...escalarMelhores(FORMACAO_PADRAO), historico: [], ultima: null };
}
```

- Se há uma escalação **salva** e válida, começa com ela. Senão, com o melhor time no 4-3-3.
- `valido(id)`: se um jogador saiu do elenco (foi vendido!), o id salvo não existe mais e vira `null`. **Nunca confie cegamente em dados salvos**: eles podem ser de uma versão antiga do app.

### 12.2 Onde está o jogador?

```js
export function localizar(estado, id) {
  const t = estado.titulares.indexOf(id);
  if (t >= 0) return { tipo: "titular", i: t };
  const r = estado.reservas.indexOf(id);
  if (r >= 0) return { tipo: "reserva", i: r };
  return { tipo: "elenco" };
}
```

Um "lugar" é sempre um objeto `{ tipo, i }`: `{ tipo: "titular", i: 3 }` é a vaga 3 do campo; `{ tipo: "reserva", i: 0 }` é o primeiro lugar do banco; `{ tipo: "elenco" }` é fora da escalação. Esse formato vai ser usado como **origem** e **destino** de todo movimento.

### 12.3 O histórico (para o Desfazer)

```js
const foto = ({ formacao, titulares, reservas }) => ({ formacao, titulares, reservas });

function guardar(estado, novo, ultima) {
  return {
    ...novo,
    historico: [...estado.historico, foto(estado)].slice(-APP.HISTORICO_MAX),
    ultima,
  };
}
```

Toda mudança passa por `guardar`: ela tira uma "foto" do estado **atual** (só o que importa: esquema, titulares, reservas), empilha no histórico e guarda a frase da última mudança. `slice(-40)` mantém só as 40 fotos mais recentes.

### 12.4 Mover um jogador

```js
function mover(estado, id, destino) {
  const origem = localizar(estado, id);
  if (origem.tipo === destino.tipo && origem.i === destino.i) return estado;

  const titulares = [...estado.titulares];
  const reservas = [...estado.reservas];
  const lista = (tipo) => (tipo === "titular" ? titulares : reservas);

  const ocupante = destino.tipo === "elenco" ? null : lista(destino.tipo)[destino.i];
  if (origem.tipo !== "elenco") lista(origem.tipo)[origem.i] = null;
  if (destino.tipo !== "elenco") lista(destino.tipo)[destino.i] = id;
  // Troca: quem estava na vaga vai para o lugar de onde o outro saiu
  if (ocupante && origem.tipo !== "elenco") lista(origem.tipo)[origem.i] = ocupante;
```

Passo a passo:

1. Soltou no mesmo lugar? Não muda nada (devolver o **mesmo** estado avisa o React que não precisa redesenhar).
2. Faz **cópias** dos arrays (`[...]`). O reducer **nunca** altera o estado antigo: ele cria um novo. Isso é essencial para o React perceber a mudança, e para o histórico guardar as versões antigas intactas.
3. Guarda quem estava no destino (`ocupante`).
4. Esvazia a origem e coloca o jogador no destino.
5. **Troca:** se havia alguém no destino e o jogador veio do campo/banco, o ocupante vai para o lugar que ficou vazio. Se veio do elenco, o ocupante simplesmente sai (volta para o elenco).

Termine com a frase da mudança:

```js
  const jogador = getJogador(id);
  const vagas = getFormacao(estado.formacao).vagas;
  const texto =
    destino.tipo === "titular"
      ? `${jogador.nome} entrou de ${POSICOES[vagas[destino.i].pos].nome.toLowerCase()}`
      : destino.tipo === "reserva"
        ? `${jogador.nome} foi para o banco`
        : `${jogador.nome} saiu da escalação`;

  return guardar(estado, { formacao: estado.formacao, titulares, reservas }, texto);
}
```

### 12.5 O reducer

```js
function reducer(estado, acao) {
  switch (acao.tipo) {
    case "mover":
      return mover(estado, acao.id, acao.destino);

    case "formacao": {
      if (acao.id === estado.formacao) return estado;
      // Os mesmos 11 são redistribuídos nas vagas do esquema novo
      const { vagas } = getFormacao(acao.id);
      const { titulares } = distribuir(vagas, estado.titulares.filter(Boolean));
      return guardar(estado, { ...estado, formacao: acao.id, titulares }, `Esquema trocado para ${acao.id}`);
    }

    case "melhores":
      return guardar(estado, { formacao: estado.formacao, ...escalarMelhores(estado.formacao) }, "Escalados os melhores do elenco");

    case "limpar":
      return guardar(
        estado,
        { formacao: estado.formacao, titulares: vazio(APP.TITULARES), reservas: vazio(APP.RESERVAS) },
        "Escalação zerada"
      );

    case "desfazer": {
      const anterior = estado.historico.at(-1);
      if (!anterior) return estado;
      return { ...anterior, historico: estado.historico.slice(0, -1), ultima: "Última mudança desfeita" };
    }

    default:
      return estado;
  }
}
```

- **Trocar esquema** reaproveita o `distribuir` da Peça 11, só com os **mesmos 11** titulares: cada um vai para onde rende mais no desenho novo.
- **Desfazer** pega a última foto (`at(-1)` = último item), a transforma no estado atual e a tira da pilha. Repare que o desfazer **não** chama `guardar` (senão desfazer viraria uma mudança a ser desfeita!).
- As chaves `{ }` em volta de `case "formacao": { ... }` criam um bloco para podermos declarar `const` dentro do `case`.

### 12.6 O hook

```js
export default function useEscalacao() {
  const [estado, despachar] = useReducer(reducer, undefined, inicial);

  useEffect(() => {
    gravarJSON(APP.CHAVE_STORAGE, foto(estado));
  }, [estado]);

  return {
    estado,
    anterior: estado.historico.at(-1) ?? null,
    mover: (id, destino) => despachar({ tipo: "mover", id, destino }),
    trocarFormacao: (id) => despachar({ tipo: "formacao", id }),
    escalarMelhores: () => despachar({ tipo: "melhores" }),
    limpar: () => despachar({ tipo: "limpar" }),
    desfazer: () => despachar({ tipo: "desfazer" }),
  };
}
```

- `useReducer(reducer, undefined, inicial)`: o terceiro argumento é uma função que cria o estado inicial **só uma vez** (ler o `localStorage` a cada redesenho seria desperdício).
- **`useEffect`** roda um código **depois** que a tela é desenhada, e de novo sempre que algo da lista de dependências (`[estado]`) muda. Aqui: a cada mudança, salva no `localStorage`.
- Um **hook personalizado** é uma função que começa com `use` e usa outros hooks. Ele devolve um "controle remoto" com o estado e funções de nome claro. Quem usa nem precisa saber que existe um reducer por baixo.
- `anterior` é o estado antes da última mudança: vamos usá-lo para comparar a força do time.

### ✅ Checkpoint 12

Ainda nada novo na tela. A prova vem na próxima peça.

---

## Peça 13 — `Campo` e `Banco`: as vagas

### 13.1 O campo

Crie `src/components/Campo/Campo.jsx`. Primeiro o desenho das linhas em SVG:

```jsx
import { getFormacao } from "../../config/formacoes";
import { POSICOES } from "../../config/posicoes";
import { getJogador } from "../../services/elencoService";
import CartaJogador from "../CartaJogador/CartaJogador";
import "./Campo.css";

export default function Campo({ formacao, titulares, selecionado, arrasto, onIniciar, onClicarVaga }) {
  const { vagas } = getFormacao(formacao);

  return (
    <div className="campo" aria-label={`Campo no ${formacao}`}>
      <svg className="campo-linhas" viewBox="0 0 68 80" preserveAspectRatio="none" aria-hidden="true">
        <rect x="2" y="2" width="64" height="76" />
        <line x1="2" y1="40" x2="66" y2="40" />
        <ellipse cx="34" cy="40" rx="8" ry="7" />
        <rect x="15" y="2" width="38" height="13" />
        <rect x="25" y="2" width="18" height="5" />
        <path d="M28 15 A7 6 0 0 0 40 15" />
        <rect x="15" y="65" width="38" height="13" />
        <rect x="25" y="73" width="18" height="5" />
        <path d="M28 65 A7 6 0 0 1 40 65" />
      </svg>
```

- O `viewBox="0 0 68 80"` cria um "papel quadriculado" de 68 × 80 unidades (metade de um campo de 68 m de largura, aproximadamente).
- `<rect>` são as linhas laterais, as grandes áreas e as pequenas áreas; `<line>` é a linha do meio; `<ellipse>` é o círculo central; os `<path>` com `A` (arco) são as meias-luas.
- `preserveAspectRatio="none"` deixa o desenho esticar para preencher a caixa.

Agora as vagas:

```jsx
      {vagas.map((vaga, i) => {
        const jogador = getJogador(titulares[i]);
        const chave = `titular:${i}`;
        const emArrasto = arrasto?.id && jogador?.id === arrasto.id;
        return (
          <button
            type="button"
            key={`${formacao}-${i}`}
            className={`vaga ${arrasto?.alvo?.chave === chave ? "is-alvo" : ""} ${emArrasto ? "is-origem" : ""}`}
            style={{ left: `${vaga.x}%`, top: `${vaga.y}%` }}
            data-alvo={chave}
            aria-label={jogador ? `${POSICOES[vaga.pos].nome}: ${jogador.nome}` : `${POSICOES[vaga.pos].nome}: vaga livre`}
            onPointerDown={jogador ? (e) => onIniciar(e, jogador.id) : undefined}
            onClick={() => onClicarVaga({ tipo: "titular", i }, jogador?.id ?? null)}
          >
            {jogador ? (
              <CartaJogador jogador={jogador} pos={vaga.pos} selecionada={selecionado === jogador.id} />
            ) : (
              <span className="vaga-livre">{vaga.pos}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
```

- Para cada vaga do esquema, pegamos o jogador na **mesma posição** do array `titulares`.
- `style={{ left: "50%", top: "89%" }}`: a vaga é posicionada com as coordenadas em porcentagem da Peça 5.
- **`data-alvo="titular:3"`**: um atributo `data-*` é um "crachá" personalizado no HTML. Na Peça 15, o arrastar vai ler esse crachá para saber onde o jogador foi solto.
- A carta recebe `pos={vaga.pos}`: mostra o overall naquela posição e a bolinha de encaixe.
- Vaga vazia mostra só a sigla da posição num círculo tracejado.
- Cada vaga é um `<button>`: dá para focar com `Tab` e "clicar" com `Enter` (acessibilidade de graça).

O essencial do `Campo.css`:

```css
.campo {
  position: relative;
  width: 100%;
  aspect-ratio: 68 / 80;
  background: repeating-linear-gradient(180deg, var(--grama-1) 0 10%, var(--grama-2) 10% 20%);
}

.campo-linhas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: rgba(255, 255, 255, 0.55);
}

.vaga {
  position: absolute;
  translate: -50% -50%;
  touch-action: none;
  cursor: grab;
}
```

- `aspect-ratio: 68 / 80`: o campo mantém a proporção em qualquer largura.
- As faixas de grama claras e escuras vêm de um `repeating-linear-gradient` na vertical.
- `position: relative` no campo + `position: absolute` na vaga: as coordenadas `left/top` são relativas ao **campo**.
- **`translate: -50% -50%`** centraliza a carta **no** ponto (sem isso, o canto superior esquerdo da carta ficaria no ponto).
- `touch-action: none`: no celular, o dedo vai **arrastar a carta** em vez de rolar a página (Peça 15).

Complete com `.vaga-livre`, `.vaga.is-alvo` (a vaga embaixo do ponteiro brilha) e `.vaga.is-origem` (a vaga de onde o jogador saiu fica meio transparente).

### 13.2 O banco

Crie `src/components/Banco/Banco.jsx`, com a mesma ideia, só que em fila:

```jsx
import { getJogador } from "../../services/elencoService";
import CartaJogador from "../CartaJogador/CartaJogador";
import "./Banco.css";

export default function Banco({ reservas, selecionado, arrasto, onIniciar, onClicarVaga }) {
  const ocupadas = reservas.filter(Boolean).length;

  return (
    <section className="banco" aria-labelledby="banco-titulo">
      <h2 id="banco-titulo" className="secao-titulo">
        Banco <small>{ocupadas} de {reservas.length}</small>
      </h2>
      <div className="banco-vagas">
        {reservas.map((id, i) => {
          const jogador = getJogador(id);
          const chave = `reserva:${i}`;
          return (
            <button
              type="button"
              key={chave}
              className={`banco-vaga ${arrasto?.alvo?.chave === chave ? "is-alvo" : ""} ${arrasto?.id && arrasto.id === id ? "is-origem" : ""}`}
              data-alvo={chave}
              aria-label={jogador ? `Reserva: ${jogador.nome}` : "Vaga livre no banco"}
              onPointerDown={jogador ? (e) => onIniciar(e, jogador.id) : undefined}
              onClick={() => onClicarVaga({ tipo: "reserva", i }, id)}
            >
              {jogador ? (
                <CartaJogador jogador={jogador} tamanho="banco" selecionada={selecionado === id} />
              ) : (
                <span className="banco-livre" aria-hidden="true">+</span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
```

`filter(Boolean)` remove os `null` e sobra só quem está sentado: "Banco 12 de 12". No `Banco.css`, `.banco-vagas` é uma grade de 6 colunas (4 no celular) e `.banco-vaga` também tem `touch-action: none`.

### 13.3 Ligando no `App`

Reescreva o `App.jsx`:

```jsx
import Banco from "./components/Banco/Banco";
import Campo from "./components/Campo/Campo";
import Elenco from "./components/Elenco/Elenco";
import PageLayout from "./components/PageLayout/PageLayout";
import useEscalacao, { localizar } from "./hooks/useEscalacao";

function App() {
  const { estado } = useEscalacao();
  const ondeEsta = (id) => localizar(estado, id);
  const nada = () => {};

  return (
    <PageLayout titulo="Escale o Galo" descricao="...">
      <div className="prancheta">
        <Elenco ondeEsta={ondeEsta} selecionado={null} arrasto={null} onIniciar={nada} onSelecionar={nada} />

        <section className="prancheta-campo" aria-label="Escalação">
          <Campo formacao={estado.formacao} titulares={estado.titulares} selecionado={null} arrasto={null} onIniciar={nada} onClicarVaga={nada} />
          <Banco reservas={estado.reservas} selecionado={null} arrasto={null} onIniciar={nada} onClicarVaga={nada} />
        </section>
      </div>
    </PageLayout>
  );
}

export default App;
```

(Mantenha a descrição da Peça 3.) As funções vazias (`nada`) são "peças provisórias"; vamos trocá-las uma a uma.

### ✅ Checkpoint 13

🎉 O campo verde aparece com as linhas brancas e **11 cartas no 4-3-3**, com as bolinhas verdes. Embaixo, o banco com 12 reservas. Na lista do elenco, os escalados ganham as etiquetas "Titular" e "Banco".

Abra o DevTools → **Application** → **Local Storage**: há uma chave `coachgalo:escalacao` com a escalação em JSON.

---

## Peça 14 — Modo clique + `FichaJogador`

Antes do arrastar (que é mais complexo), vamos permitir escalar **clicando**: clique num jogador para selecioná-lo, depois clique na vaga. Isso funciona no celular e no teclado, e é a base de acessibilidade do app.

### 14.1 A lógica no `App`

```jsx
import { useState } from "react";
// ...
const { estado, mover } = useEscalacao();
const [selecionado, setSelecionado] = useState(null);

const clicarVaga = (destino, ocupante) => {
  if (selecionado && selecionado !== ocupante) {
    mover(selecionado, destino);
    setSelecionado(null);
  } else if (ocupante) {
    setSelecionado(selecionado === ocupante ? null : ocupante);
  }
};

const selecionarDoElenco = (id) => {
  setSelecionado((atual) => (atual === id ? null : id));
};
```

As regras do clique numa vaga:

- **Há alguém selecionado** (e não é quem está na vaga)? Move o selecionado para a vaga e limpa a seleção. (Se a vaga estiver ocupada, o reducer faz a troca.)
- **Não há ninguém selecionado**, mas a vaga tem jogador? Seleciona-o. Clicou de novo no mesmo? Desseleciona.

> 🤔 **Por que `setSelecionado((atual) => ...)`?** Quando o novo valor depende do anterior, passe uma **função**: o React garante que `atual` é o valor mais recente.

Passe para os componentes: `selecionado={selecionado}`, `onClicarVaga={clicarVaga}` (Campo e Banco) e `onSelecionar={selecionarDoElenco}` (Elenco). A carta selecionada ganha a classe `is-selecionada` (um brilho dourado e um leve "pulo" para cima no CSS).

### 14.2 A ficha do jogador

Crie `src/components/FichaJogador/FichaJogador.jsx`:

```jsx
import { FiX } from "react-icons/fi";
import { ATRIBUTOS_GOLEIRO, ATRIBUTOS_LINHA, POSICOES } from "../../config/posicoes";
import CartaJogador from "../CartaJogador/CartaJogador";
import "./FichaJogador.css";

export default function FichaJogador({ jogador, onde, onBanco, onTirar, onFechar }) {
  const atributos = jogador.posicao === "GOL" ? ATRIBUTOS_GOLEIRO : ATRIBUTOS_LINHA;
  const situacao =
    onde.tipo === "titular" ? "Titular" : onde.tipo === "reserva" ? "No banco" : "Fora da escalação";
```

Goleiros têm atributos diferentes: escolhemos a lista certa. O JSX tem quatro partes:

```jsx
  return (
    <section className="ficha" aria-labelledby="ficha-titulo">
      <div className="ficha-cabeca">
        <h2 id="ficha-titulo" className="secao-titulo">{jogador.nome}</h2>
        <button type="button" className="botao-icone" onClick={onFechar} aria-label="Fechar ficha">
          <FiX />
        </button>
      </div>

      <div className="ficha-corpo">
        <CartaJogador jogador={jogador} tamanho="ficha" />
        <div className="ficha-info">
          <p className="ficha-linha">
            {POSICOES[jogador.posicao].nome}
            {jogador.secundarias.length > 0 && <small> · também {jogador.secundarias.join(", ")}</small>}
          </p>
          <p className="ficha-linha ficha-meta">
            {[jogador.nacionalidade, jogador.idade && `${jogador.idade} anos`, jogador.numero != null && `camisa ${jogador.numero}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <dl className="ficha-atributos">
            {atributos.map((a) => (
              <div key={a.id} title={a.nome}>
                <dt>{a.sigla}</dt>
                <dd>{jogador.atributos[a.id] ?? "-"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
```

- O truque `[a, b, c].filter(Boolean).join(" · ")` monta "Brasil · 33 anos · camisa 7" e **pula** o que estiver vazio (jogadores jovens sem idade pública, por exemplo).
- `<dl>/<dt>/<dd>` é a "lista de definições" do HTML: sigla e valor.

Por fim, a situação e as ações rápidas:

```jsx
      <p className="ficha-situacao">
        <strong>{situacao}.</strong>{" "}
        {onde.tipo === "titular" ? "Clique em outro jogador ou vaga para trocar." : "Clique numa vaga do campo ou do banco para escalar."}
      </p>

      <div className="ficha-acoes">
        {onde.tipo !== "reserva" && (
          <button type="button" className="botao" onClick={onBanco}>Mandar para o banco</button>
        )}
        {onde.tipo !== "elenco" && (
          <button type="button" className="botao botao--perigo" onClick={onTirar}>Tirar da escalação</button>
        )}
      </div>
      {jogador.revisar && <p className="ficha-revisar">Jogador novo no elenco: confira posição e overall no elenco.json.</p>}
    </section>
  );
}
```

Os botões só aparecem quando fazem sentido (não há "Mandar para o banco" para quem já está no banco).

### 14.3 Ligando a ficha no `App`

```jsx
import FichaJogador from "./components/FichaJogador/FichaJogador";
import { getJogador } from "./services/elencoService";
// ...
const jogadorSelecionado = getJogador(selecionado);

const mandarParaBanco = () => {
  const livre = estado.reservas.indexOf(null);
  mover(selecionado, { tipo: "reserva", i: livre >= 0 ? livre : estado.reservas.length - 1 });
  setSelecionado(null);
};
```

`mandarParaBanco` procura o primeiro lugar livre no banco; se estiver cheio, usa o último (e o reducer faz a troca).

Crie uma terceira coluna na prancheta, depois da `<section className="prancheta-campo">`:

```jsx
<div className="prancheta-painel">
  {jogadorSelecionado ? (
    <div className="painel">
      <FichaJogador
        jogador={jogadorSelecionado}
        onde={ondeEsta(selecionado)}
        onBanco={mandarParaBanco}
        onTirar={() => {
          mover(selecionado, { tipo: "elenco" });
          setSelecionado(null);
        }}
        onFechar={() => setSelecionado(null)}
      />
    </div>
  ) : (
    <p className="dica">
      Clique num jogador para ver a ficha. A bolinha na carta mostra o encaixe: verde na posição, amarela adaptado,
      vermelha improvisado.
    </p>
  )}
</div>
```

### ✅ Checkpoint 14

- Clique no Fred na lista: a ficha abre com a carta grande e os seis atributos.
- Com o Fred selecionado, clique numa vaga de ponta: ele entra lá com a bolinha vermelha ou amarela.
- Clique num titular e depois num reserva: eles **trocam** de lugar.
- "Tirar da escalação" esvazia a vaga. Recarregue a página: a escalação continua como você deixou.

---

## Peça 15 — `useArrastar`: arrastar e soltar com Pointer Events

Agora a parte mais divertida. Vamos fazer arrastar e soltar **sem biblioteca**, funcionando com mouse, caneta e dedo.

### Como vai funcionar

```text
pointerdown na carta  →  anota "começou aqui" (ainda não é arrasto)
pointermove na janela →  andou mais de 6 px? agora é arrasto!
                         mostra um "fantasma" da carta seguindo o ponteiro
                         descobre o alvo embaixo do ponteiro (data-alvo) e acende
pointerup na janela   →  achou um alvo? chama onSoltar(id, alvo)
```

> 🤔 **O que são Pointer Events?** São eventos (`pointerdown`, `pointermove`, `pointerup`) que funcionam igual para **mouse, dedo e caneta**. Antes deles, era preciso escrever tudo duas vezes (`mousedown` e `touchstart`...).

> 🤔 **E o "drag and drop" nativo do HTML (`draggable`)?** Ele **não funciona com toque** na maioria dos celulares e é difícil de estilizar. Por isso fazemos o nosso.

Crie `src/hooks/useArrastar.js`.

### 15.1 Quem está embaixo do ponteiro?

```js
import { useCallback, useEffect, useRef, useState } from "react";

const DISTANCIA_MIN = 6; // px antes de virar "arrasto" (abaixo disso é clique)

function alvoEm(x, y) {
  const el = document.elementFromPoint(x, y)?.closest("[data-alvo]");
  if (!el) return null;
  const [tipo, i] = el.dataset.alvo.split(":");
  return { tipo, i: i === undefined ? undefined : Number(i), chave: el.dataset.alvo };
}
```

- **`document.elementFromPoint(x, y)`** devolve o elemento HTML que está naquele ponto da tela.
- Ele pode ser a foto dentro da carta dentro da vaga. **`.closest("[data-alvo]")`** sobe pela árvore até achar o primeiro ancestral com o crachá `data-alvo`.
- `el.dataset.alvo` lê o atributo `data-alvo`. `"titular:3".split(":")` dá `["titular", "3"]`. Para o elenco (`"elenco"`), o `i` fica `undefined`.

### 15.2 O estado do arrasto

```js
export default function useArrastar(onSoltar) {
  const [arrasto, setArrasto] = useState(null);
  const inicio = useRef(null);
  const soltar = useRef(onSoltar);
  const acabouDeArrastar = useRef(false);

  useEffect(() => {
    soltar.current = onSoltar;
  }, [onSoltar]);
```

Dois "armários" diferentes do React:

- **`useState`** (`arrasto`) guarda o que **aparece na tela**: a posição do fantasma e o alvo aceso. Mudou → redesenha.
- **`useRef`** guarda coisas que **não precisam redesenhar**: o ponto de início, a função de soltar, uma "bandeirinha". Você lê e escreve em `ref.current` e o React nem fica sabendo.

O `soltar` é um ref que sempre guarda a versão **mais nova** da função `onSoltar`. Você vai entender o porquê no 15.4.

### 15.3 Começar

```js
  const iniciar = useCallback((evento, id) => {
    if (evento.button !== 0) return;
    inicio.current = { id, x: evento.clientX, y: evento.clientY, ativo: false, ponteiro: evento.pointerId };
  }, []);
```

- `evento.button !== 0`: ignora o botão direito e o do meio.
- Só **anota** onde começou. Ainda não é arrasto (`ativo: false`): pode ser só um clique.
- `pointerId` identifica o dedo/mouse: num celular com dois dedos na tela, só seguimos o que começou.
- **`useCallback`** guarda a mesma função entre redesenhos (é o "`useMemo` das funções"). Com `[]`, `iniciar` nunca muda.

### 15.4 Ouvindo a janela inteira

```js
  useEffect(() => {
    const mover = (e) => {
      const ini = inicio.current;
      if (!ini || e.pointerId !== ini.ponteiro) return;
      if (!ini.ativo && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < DISTANCIA_MIN) return;
      ini.ativo = true;
      e.preventDefault();
      setArrasto({ id: ini.id, x: e.clientX, y: e.clientY, alvo: alvoEm(e.clientX, e.clientY) });
    };
```

- Escutamos o movimento na **janela inteira** (não na carta): o ponteiro sai da carta logo no primeiro movimento.
- `Math.hypot` é Pitágoras: a distância entre o início e agora. Menos de 6 px ainda é **clique** (a mão sempre treme um pouquinho).
- Passou de 6 px: vira arrasto (`ativo = true`) e, a cada movimento, atualizamos o estado com a posição e o alvo atual.

```js
    const terminar = (e) => {
      const ini = inicio.current;
      inicio.current = null;
      if (!ini?.ativo) return;
      const alvo = e.type === "pointerup" ? alvoEm(e.clientX, e.clientY) : null;
      setArrasto(null);
      acabouDeArrastar.current = true;
      setTimeout(() => (acabouDeArrastar.current = false), 0);
      if (alvo) soltar.current(ini.id, alvo);
    };
```

- Se não chegou a ser arrasto, não faz nada (o `onClick` normal cuida do clique).
- `pointercancel` (o sistema cancelou, por exemplo, uma ligação no celular) também termina, mas sem alvo.
- **A bandeirinha `acabouDeArrastar`:** depois de um `pointerup`, o navegador **também** dispara um `click`. Sem cuidado, soltar um jogador numa vaga também o "selecionaria". A bandeira fica `true` só até o fim desta rodada de eventos (`setTimeout(..., 0)`), e o `App` ignora cliques nesse instante.
- `soltar.current(...)` chama a versão mais nova do `onSoltar`.

> 🤔 **Por que o `soltar` precisa ser um ref?** Este `useEffect` tem `[]` como dependências: roda **uma vez** e registra os ouvintes para sempre. As funções `mover` e `terminar` "lembram" das variáveis do momento em que foram criadas (isso se chama **closure**). Se usássemos `onSoltar` direto, ficaríamos presos à versão do primeiro desenho. O ref é uma "caixinha" que sempre aponta para a versão atual.

Cancelar com `Esc` e registrar os ouvintes:

```js
    const cancelarComEsc = (e) => {
      if (e.key === "Escape" && inicio.current?.ativo) {
        inicio.current = null;
        setArrasto(null);
      }
    };

    window.addEventListener("pointermove", mover, { passive: false });
    window.addEventListener("pointerup", terminar);
    window.addEventListener("pointercancel", terminar);
    window.addEventListener("keydown", cancelarComEsc);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", terminar);
      window.removeEventListener("pointercancel", terminar);
      window.removeEventListener("keydown", cancelarComEsc);
    };
  }, []);

  const foiArrasto = useCallback(() => acabouDeArrastar.current, []);

  return { iniciar, arrasto, foiArrasto };
}
```

- `{ passive: false }` permite chamar `e.preventDefault()` no `pointermove` (para o navegador não selecionar texto nem rolar durante o arrasto).
- A função devolvida pelo `useEffect` é a **limpeza**: remove os ouvintes quando o componente sai da tela. Sem ela, os ouvintes ficariam vivos para sempre.

### 15.5 Ligando no `App`

```jsx
import { useCallback, useState } from "react";
import CartaJogador from "./components/CartaJogador/CartaJogador";
import useArrastar from "./hooks/useArrastar";
// ...
const aoSoltar = useCallback(
  (id, alvo) => {
    mover(id, alvo.tipo === "elenco" ? { tipo: "elenco" } : { tipo: alvo.tipo, i: alvo.i });
    setSelecionado(null);
  },
  [mover]
);
const { iniciar, arrasto, foiArrasto } = useArrastar(aoSoltar);
```

O alvo (`{ tipo: "titular", i: 3 }`) já tem o mesmo formato de destino que o reducer espera. É por isso que padronizamos o formato `{ tipo, i }` na Peça 12!

Ignore o clique que vem logo depois de soltar, nas duas funções de clique:

```jsx
const clicarVaga = (destino, ocupante) => {
  if (foiArrasto()) return;
  // ...o resto igual
};

const selecionarDoElenco = (id) => {
  if (foiArrasto()) return;
  setSelecionado((atual) => (atual === id ? null : id));
};
```

Troque as peças provisórias: `arrasto={arrasto}` e `onIniciar={iniciar}` no Elenco, no Campo e no Banco. Na `<div className="prancheta">`, adicione a classe durante o arrasto:

```jsx
<div className={`prancheta ${arrasto ? "is-arrastando" : ""}`}>
```

### 15.6 O fantasma

No fim do `PageLayout` (depois da `prancheta`):

```jsx
const fantasma = getJogador(arrasto?.id);
// ...
{fantasma && (
  <div className="fantasma" style={{ left: arrasto.x, top: arrasto.y }} aria-hidden="true">
    <CartaJogador jogador={fantasma} tamanho="fantasma" />
  </div>
)}
```

E crie o `src/App.css` (importe-o no `App.jsx` com `import "./App.css";`):

```css
.prancheta.is-arrastando {
  cursor: grabbing;
  user-select: none;
}

/* Carta que segue o ponteiro durante o arrasto */
.fantasma {
  position: fixed;
  z-index: 50;
  translate: -50% -55%;
  pointer-events: none;
}
```

- `position: fixed` + `left/top` com as coordenadas do ponteiro: a carta segue o mouse.
- **`pointer-events: none`** é o detalhe mais importante: o fantasma fica "invisível" para o mouse. Sem isso, o `elementFromPoint` acharia **o próprio fantasma** embaixo do ponteiro, e nunca a vaga!
- `user-select: none` evita que o texto da página fique selecionado (azul) durante o arrasto.

### 15.7 O toque no celular

Lembra dos `touch-action`?

| Onde | Valor | Efeito |
| --- | --- | --- |
| Vagas do campo e do banco | `none` | o dedo **arrasta a carta** (a página não rola) |
| Lista do elenco | `pan-y` | o dedo **rola a lista**; para escalar, use o modo clique |

Sem o `touch-action: none` nas vagas, o navegador do celular "roubaria" o gesto para rolar a página e mandaria um `pointercancel` no meio do arrasto.

### ✅ Checkpoint 15

- Arraste um jogador da lista para uma vaga: a carta segue o ponteiro, a vaga embaixo acende e, ao soltar, ele entra.
- Arraste um titular para cima de outro: eles **trocam**.
- Arraste um titular para o banco, e de volta.
- Arraste um titular para a **lista do elenco**: ele sai da escalação.
- Comece um arrasto e aperte `Esc`: cancela.
- Um clique rápido (sem mover) ainda seleciona e abre a ficha.
- No DevTools, ative o modo celular (ícone de celular, `Ctrl+Shift+M`) e arraste com o "dedo" no campo.

---

## Peça 16 — `SeletorEsquema`: trocar o esquema tático

Crie `src/components/SeletorEsquema/SeletorEsquema.jsx`:

```jsx
import { FORMACOES } from "../../config/formacoes";
import "./SeletorEsquema.css";

// Mini campo com os pontinhos do esquema, dentro de cada botão
const Miniatura = ({ vagas }) => (
  <svg viewBox="0 0 68 80" className="esquema-mini" aria-hidden="true">
    {vagas.map((v, i) => (
      <circle key={i} cx={(v.x / 100) * 68} cy={(v.y / 100) * 80} r="5" />
    ))}
  </svg>
);
```

A miniatura reaproveita **as mesmas coordenadas** do campo grande: converte a porcentagem para o `viewBox` de 68 × 80. Você nunca precisa desenhar as miniaturas à mão.

```jsx
export default function SeletorEsquema({ atual, onTrocar }) {
  return (
    <section aria-labelledby="esquema-titulo">
      <h2 id="esquema-titulo" className="secao-titulo">Esquema tático</h2>
      <div className="esquemas" role="radiogroup" aria-labelledby="esquema-titulo">
        {FORMACOES.map((f) => (
          <button
            type="button"
            role="radio"
            aria-checked={atual === f.id}
            key={f.id}
            className={`esquema ${atual === f.id ? "is-ativo" : ""}`}
            onClick={() => onTrocar(f.id)}
          >
            <Miniatura vagas={f.vagas} />
            <span>{f.id}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
```

`role="radiogroup"` / `role="radio"` / `aria-checked` contam ao leitor de tela que é um "escolha um entre vários". No CSS, `.esquemas` é uma grade de 4 colunas e os círculos da miniatura são brancos (`fill`).

No `App`, pegue `trocarFormacao` do `useEscalacao` e coloque no topo do painel lateral:

```jsx
<div className="prancheta-painel">
  <div className="painel">
    <SeletorEsquema atual={estado.formacao} onTrocar={trocarFormacao} />
  </div>
  {/* ...a ficha ou a dica */}
</div>
```

### ✅ Checkpoint 16

Oito botões com miniaturas. Clique em 3-5-2: as cartas **deslizam** para o desenho novo, e cada um dos mesmos 11 vai para onde rende mais. Repare que agora há alas (`ALE`, `ALD`): os laterais ocupam essas vagas. Clique em 5-3-2 e veja a linha de 5 atrás.

---

## Peça 17 — Força do time

A parte que transforma a prancheta num **jogo**: ver se cada mudança deixou o time melhor ou pior.

### 17.1 A fórmula: `calcularForca`

No `escalacaoService.js`, adicione (e inclua `FORMACOES`, `PESOS` e `ESCALA` nos imports):

```js
const REFERENCIA = (() => {
  const soma = { ataque: 0, meio: 0, defesa: 0, goleiro: 0 };
  FORMACOES.forEach((f) =>
    f.vagas.forEach((v) => Object.entries(PESOS[v.pos]).forEach(([s, p]) => (soma[s] += p)))
  );
  return Object.fromEntries(Object.entries(soma).map(([s, v]) => [s, v / FORMACOES.length]));
})();

const VAGA_VAZIA = 35; // vaga sem ninguém conta como um jogador muito fraco
const BONUS_QUANTIDADE = 3; // pontos por "jogador a mais" no setor

const limitar = (n) => Math.round(Math.max(0, Math.min(99, n)));
```

`REFERENCIA` é o **peso médio** de cada setor nos 8 esquemas: "quanta gente, em média, um esquema põe no ataque". É calculado **uma vez**, numa função que se executa sozinha (`(() => { ... })()`).

A fórmula da força de um setor tem duas partes:

```text
força do setor = média ponderada do overall (na posição) de quem joga no setor     ← QUALIDADE
               + 3 × (peso do setor neste esquema − peso médio do setor nos 8)     ← QUANTIDADE
```

A primeira mede **quão bons** são os jogadores do setor. A segunda mede **quantos** há: o 5-3-2 tem mais gente atrás que a média, então ganha pontos na defesa e perde no ataque, **mesmo com os mesmos jogadores**. Faz sentido no futebol!

```js
export function calcularForca(formacaoId, titulares) {
  const { vagas } = getFormacao(formacaoId);
  const soma = { ataque: 0, meio: 0, defesa: 0, goleiro: 0 };
  const peso = { ataque: 0, meio: 0, defesa: 0, goleiro: 0 };
  let somaOverall = 0;
  let entrosamento = 0;
  let escalados = 0;

  vagas.forEach((vaga, i) => {
    const jogador = getJogador(titulares[i]);
    const nota = jogador ? overallNaPosicao(jogador, vaga.pos) : VAGA_VAZIA;
    Object.entries(PESOS[vaga.pos]).forEach(([setor, p]) => {
      soma[setor] += nota * p;
      peso[setor] += p;
    });
    somaOverall += nota;
    if (jogador) {
      escalados += 1;
      entrosamento += { natural: 100, secundaria: 85, vizinha: 60, improvisado: 25, goleiro: 0 }[
        encaixe(jogador, vaga.pos)
      ];
    }
  });
```

Para cada vaga: a nota do jogador naquela posição (ou 35 se vazia) é somada em cada setor **multiplicada pelo peso** daquela posição. Um lateral de 80 soma `80 × 0,8` na defesa, `80 × 0,2` no meio e `80 × 0,1` no ataque. Isso é uma **média ponderada**.

```js
  const setor = (s) => limitar(soma[s] / peso[s] + (peso[s] - REFERENCIA[s]) * BONUS_QUANTIDADE);

  return {
    ataque: setor("ataque"),
    meio: setor("meio"),
    defesa: setor("defesa"),
    goleiro: limitar(soma.goleiro / peso.goleiro),
    geral: limitar(somaOverall / vagas.length),
    entrosamento: Math.round((entrosamento / vagas.length)),
    escalados,
  };
}
```

E um ajudante para desenhar barras (converte a escala 40–95 em 0–100%):

```js
export const percentual = (valor) => ((valor - ESCALA.MIN) / (ESCALA.MAX - ESCALA.MIN)) * 100;
```

> 🤔 **Por que a barra começa em 40, e não em 0?** Porque times reais variam entre 60 e 85. Numa escala de 0 a 99, todas as barras pareceriam iguais. "Dar zoom" na faixa que interessa deixa as diferenças visíveis.

### 17.2 Agora e antes, com `useMemo`

No `App.jsx`:

```jsx
import { useCallback, useMemo, useState } from "react";
import { calcularForca } from "./services/escalacaoService";
// ...
const { estado, anterior, mover, trocarFormacao } = useEscalacao();
// ...
const forca = useMemo(() => calcularForca(estado.formacao, estado.titulares), [estado.formacao, estado.titulares]);
const forcaAntes = useMemo(
  () => (anterior ? calcularForca(anterior.formacao, anterior.titulares) : null),
  [anterior]
);
```

- A força **atual** só é recalculada quando o esquema ou os titulares mudam. Durante um arrasto (que redesenha o `App` a cada movimento), ela **não** é recalculada à toa.
- A força **antes** vem do último item do histórico (`anterior`). Comparando as duas, sabemos o que melhorou ou piorou.

### 17.3 O gráfico: `ForcaTime`

Crie `src/components/ForcaTime/ForcaTime.jsx`:

```jsx
import { NIVEIS_FORCA, SETORES_FORCA, nivelDaForca } from "../../config/appConfig";
import { percentual } from "../../services/escalacaoService";
import { sinal } from "../../utils/texto";
import "./ForcaTime.css";

const tendencia = (d) => (d > 0 ? "sobe" : d < 0 ? "desce" : "igual");

const Delta = ({ valor }) =>
  valor ? (
    <span className={`delta delta--${tendencia(valor)}`}>
      <span aria-hidden="true">{valor > 0 ? "▲" : "▼"}</span> {sinal(valor)}
    </span>
  ) : null;
```

`Delta` é um mini componente: mostra "▲ +3" em verde ou "▼ −2" em vermelho, ou nada se não mudou. As setas são `aria-hidden` porque o leitor de tela já lê o sinal `+`/`−`.

```jsx
export default function ForcaTime({ forca, antes, ultima }) {
  const mudancas = antes
    ? SETORES_FORCA.map((s) => ({ ...s, d: forca[s.id] - antes[s.id] })).filter((s) => s.d)
    : [];
  const melhorou = mudancas.filter((s) => s.d > 0).sort((a, b) => b.d - a.d);
  const piorou = mudancas.filter((s) => s.d < 0).sort((a, b) => a.d - b.d);
```

Para cada setor, calculamos a diferença `d` (agora − antes) e separamos os que melhoraram e os que pioraram, do maior impacto para o menor.

O JSX tem quatro blocos. Os destaques (Geral e Entrosamento):

```jsx
  return (
    <section className="forca" aria-labelledby="forca-titulo">
      <h2 id="forca-titulo" className="secao-titulo">Força do time</h2>

      <div className="forca-destaques">
        <div className="forca-numero">
          <strong className={`nivel-texto--${nivelDaForca(forca.geral)}`}>{forca.geral}</strong>
          <span>Geral <Delta valor={antes && forca.geral - antes.geral} /></span>
        </div>
        <div className="forca-numero">
          <strong>{forca.entrosamento}%</strong>
          <span>Entrosamento <Delta valor={antes && forca.entrosamento - antes.entrosamento} /></span>
        </div>
      </div>
```

As barras:

```jsx
      <ul className="forca-barras">
        {SETORES_FORCA.map(({ id, nome }) => {
          const d = antes ? forca[id] - antes[id] : 0;
          return (
            <li key={id} className={`forca-barra mudou--${tendencia(d)}`}>
              <span className="forca-nome">{nome}</span>
              <span className="forca-trilho">
                <span
                  className={`forca-valor nivel--${nivelDaForca(forca[id])}`}
                  style={{ width: `${percentual(forca[id])}%` }}
                />
                {d !== 0 && (
                  <span className="forca-antes" style={{ left: `${percentual(antes[id])}%` }} title={`Antes: ${antes[id]}`} />
                )}
              </span>
              <span className="forca-num">{forca[id]}</span>
              <span className="forca-delta"><Delta valor={d} /></span>
            </li>
          );
        })}
      </ul>
```

Duas camadas de cor, com significados diferentes:

- a **cor da barra** (`nivel--forte/regular/fraco`) diz o **nível** do setor: verde (75+), amarelo (70–74), vermelho (até 69);
- a **cor da linha** (`mudou--sobe/desce`) diz se o setor **melhorou ou piorou** na última mudança.

A marca `forca-antes` é um tracinho branco mostrando onde a barra estava antes. É um gráfico de barras inteiro feito com `<span>` e `width` em porcentagem, sem biblioteca!

A legenda e o veredito:

```jsx
      <ul className="forca-legenda" aria-label="Legenda das cores">
        {NIVEIS_FORCA.map((n) => (
          <li key={n.id}>
            <span className={`legenda-cor nivel--${n.id}`} aria-hidden="true" />
            {n.nome}
            {n.min ? ` (${n.min}+)` : ` (até ${NIVEIS_FORCA[1].min - 1})`}
          </li>
        ))}
      </ul>

      <div className="forca-veredito" aria-live="polite">
        {ultima ? (
          <>
            <p className="forca-ultima">{ultima}.</p>
            {mudancas.length === 0 && <p className="forca-ultima">Nenhum setor mudou.</p>}
            {melhorou.length > 0 && (
              <p className="veredito veredito--sobe">
                <span aria-hidden="true">▲</span> Melhorou: {melhorou.map((s) => `${s.nome.toLowerCase()} ${sinal(s.d)}`).join(", ")}
              </p>
            )}
            {piorou.length > 0 && (
              <p className="veredito veredito--desce">
                <span aria-hidden="true">▼</span> Piorou: {piorou.map((s) => `${s.nome.toLowerCase()} ${sinal(s.d)}`).join(", ")}
              </p>
            )}
          </>
        ) : (
          <p className="forca-ultima">Mexa no time: o setor que melhorar fica verde, o que piorar fica vermelho.</p>
        )}
      </div>
      {forca.escalados < 11 && <p className="forca-aviso">Faltam {11 - forca.escalados} titulares: vaga vazia derruba a nota.</p>}
    </section>
  );
}
```

- `<>...</>` é um **Fragment**: agrupa elementos sem criar uma `<div>` extra.
- **`aria-live="polite"`**: quando o veredito muda, o leitor de tela o anuncia. Quem não enxerga a cor também fica sabendo que "melhorou: ataque +11".

No `ForcaTime.css`: `.forca-trilho` (a calha cinza, `position: relative`), `.forca-valor` (a barra colorida, com `transition: width` para animar), `.nivel--forte/regular/fraco` (cores `--sobe`, `--aviso`, `--desce`), `.mudou--sobe/desce` (fundo esverdeado/avermelhado na linha), `.forca-antes` (tracinho branco `position: absolute`).

Coloque no painel, entre o seletor e a ficha:

```jsx
<div className="painel">
  <ForcaTime forca={forca} antes={forcaAntes} ultima={estado.ultima} />
</div>
```

### 17.4 As faixas no próprio campo

Para o efeito ficar visível **onde a mudança acontece**, o campo também se pinta. No `Campo.jsx`, adicione (importando `sinal` de `../../utils/texto`):

```jsx
// Faixas do campo (y em %), de cima para baixo
const ZONAS = [
  { id: "ataque", nome: "Ataque", topo: 0, altura: 30 },
  { id: "meio", nome: "Meio-campo", topo: 30, altura: 30 },
  { id: "defesa", nome: "Defesa", topo: 60, altura: 40 },
];

const tendencia = (d) => (d > 0 ? "sobe" : d < 0 ? "desce" : "igual");
```

Receba as props novas `forca` e `antes` e, logo depois do `<svg>` das linhas:

```jsx
{forca && (
  <div className="zonas" aria-hidden="true">
    {ZONAS.map((z) => {
      const d = antes ? forca[z.id] - antes[z.id] : 0;
      return (
        <div key={z.id} className={`zona zona--${tendencia(d)}`} style={{ top: `${z.topo}%`, height: `${z.altura}%` }}>
          <span className="zona-rotulo">
            {z.nome} {forca[z.id]}
            {d !== 0 && ` (${sinal(d)})`}
          </span>
        </div>
      );
    })}
  </div>
)}
```

No `Campo.css`, `.zona--sobe` e `.zona--desce` ganham um fundo verde ou vermelho translúcido, e `.zona-rotulo` fica escrito na lateral. Passe `forca={forca}` e `antes={forcaAntes}` para o `<Campo>` no `App`.

### ✅ Checkpoint 17

Faça o "teste do goleiro artilheiro": arraste o **goleiro titular** para a vaga de **centroavante**.

- No gráfico, Ataque e Goleiro despencam em **vermelho**, com ▼ e o valor.
- O veredito diz "▼ Piorou: ...".
- No campo, a faixa do ataque fica vermelha.

Agora arraste o centroavante de volta: tudo fica **verde** ("▲ Melhorou: ataque +..."). Troque para o 5-3-2: a defesa sobe e o ataque cai, mesmo sem trocar ninguém.

---

## Peça 18 — Barra de ações

Quatro botões em cima do campo. Primeiro, o texto para "Copiar escalação", no `escalacaoService.js`:

```js
export function escalacaoEmTexto({ formacao, titulares, reservas }) {
  const { vagas } = getFormacao(formacao);
  const forca = calcularForca(formacao, titulares);
  const linhas = vagas.map((v, i) => `${v.pos.padEnd(3)}  ${getJogador(titulares[i])?.nome ?? "-"}`);
  const banco = reservas.map(getJogador).filter(Boolean).map((j) => j.nome);
  return [
    `Galo no ${formacao} (CoachGalo)`,
    "",
    ...linhas,
    "",
    `Banco: ${banco.join(", ") || "-"}`,
    "",
    `Geral ${forca.geral} | Ataque ${forca.ataque} | Meio ${forca.meio} | Defesa ${forca.defesa} | Goleiro ${forca.goleiro}`,
  ].join("\n");
}
```

`padEnd(3)` completa a sigla com espaços (`"GOL"`, `"LE "`), para os nomes ficarem alinhados. Montar um array de linhas e juntar com `"\n"` é bem mais legível que concatenar strings.

No `App.jsx`:

```jsx
import { FiCheck, FiCopy, FiRotateCcw, FiTrash2, FiZap } from "react-icons/fi";
import { calcularForca, escalacaoEmTexto } from "./services/escalacaoService";
// ...
const { estado, anterior, mover, trocarFormacao, escalarMelhores, limpar, desfazer } = useEscalacao();
const [copiado, setCopiado] = useState(false);

const copiar = async () => {
  try {
    await navigator.clipboard.writeText(escalacaoEmTexto(estado));
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1800);
  } catch {
    /* sem permissão para a área de transferência */
  }
};
```

`navigator.clipboard.writeText` copia texto para a área de transferência. Ela é **assíncrona** (devolve uma Promise), por isso o `async/await`. Pode falhar (permissão negada), por isso o `try/catch`. O botão vira "Copiada" por 1,8 s.

Dentro da `<section className="prancheta-campo">`, antes do `<Campo>`:

```jsx
<div className="barra-acoes">
  <button type="button" className="botao botao--claro" onClick={escalarMelhores}>
    <FiZap aria-hidden="true" /> Escalar melhores
  </button>
  <button type="button" className="botao" onClick={desfazer} disabled={!anterior}>
    <FiRotateCcw aria-hidden="true" /> Desfazer
  </button>
  <button type="button" className="botao" onClick={copiar}>
    {copiado ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />} {copiado ? "Copiada" : "Copiar escalação"}
  </button>
  <button type="button" className="botao botao--perigo" onClick={limpar}>
    <FiTrash2 aria-hidden="true" /> Limpar
  </button>
</div>
```

`disabled={!anterior}`: sem histórico, não há o que desfazer.

### ✅ Checkpoint 18

- **Limpar**: o campo fica vazio, as barras despencam e aparece "Faltam 11 titulares".
- **Desfazer**: o time volta. Desfaça várias vezes seguidas.
- **Escalar melhores**: monta o melhor 11 no esquema atual.
- **Copiar escalação**: cole num bloco de notas e veja o time formatado.

---

## Peça 19 — Layout final e responsivo

Complete o `App.css` com a grade de três colunas da prancheta:

```css
.prancheta {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr) 330px;
  align-items: start;
  gap: 20px;
  width: min(1440px, 100%);
  margin: 0 auto;
  padding: 18px 20px 0;
}
```

- **CSS Grid** com três colunas: elenco (300 px fixos), campo (o que sobrar) e painel (330 px).
- `minmax(0, 1fr)` em vez de só `1fr`: impede que um conteúdo largo "estoure" a coluna do meio.

E os pontos de quebra:

```css
@media (max-width: 1179px) {
  .prancheta {
    grid-template-columns: minmax(0, 1fr) 320px;
  }
  .prancheta .elenco {
    grid-column: 1 / -1;
    order: 3;
  }
}

@media (max-width: 760px) {
  .prancheta {
    grid-template-columns: minmax(0, 1fr);
    padding: 12px 12px 0;
  }
}
```

- **Tablet:** duas colunas (campo e painel); o elenco desce e ocupa a largura toda (`grid-column: 1 / -1`), indo para o fim (`order: 3`).
- **Celular:** uma coluna só.

Complete com `.prancheta-campo` (centralizado, `max-width: 640px`), `.barra-acoes` (`display: flex; flex-wrap: wrap`), `.prancheta-painel`, `.painel` (fundo `var(--painel)`, borda, cantos arredondados) e `.dica`.

Confira o `App.jsx` final com o do repositório: os componentes ficam na ordem `Elenco` → `section.prancheta-campo` (barra de ações, `Campo`, `Banco`) → `div.prancheta-painel` (`SeletorEsquema`, `ForcaTime`, ficha ou dica) → fantasma.

### ✅ Checkpoint 19

Redimensione a janela: em tela grande, três colunas; em tablet, campo e painel lado a lado com o elenco embaixo; no celular, tudo empilhado. 🎉 **O projeto está completo!**

---

## Peça 20 — Os scripts opcionais

O repositório traz dois scripts em `scripts/` que rodam com **Node** (fora do navegador). Eles são **opcionais**: o app funciona sem eles. Não precisa escrevê-los, mas vale entender a ideia.

Ambos usam o **Playwright**, uma ferramenta que controla um navegador Chromium "sem janela". Para usá-los:

```bash
npm install -D playwright
npx playwright install chromium
```

E no `package.json`:

```json
"scripts": {
  "screenshots": "node scripts/screenshots.mjs",
  "fotos": "node scripts/fotos.mjs"
}
```

| Comando | O que faz |
| --- | --- |
| `npm run fotos` | lê a página oficial do elenco no site do clube, atualiza número e foto de quem já existe no `elenco.json`, adiciona jogadores novos com `"revisar": true` (overall 70, para você ajustar) e baixa as fotos que faltam em `public/jogadores/` |
| `npm run fotos -- --offline` | não acessa a internet, só lista quem está sem foto |
| `npm run screenshots` | sobe o Vite, abre o app no Chromium, faz jogadas (arrastar, trocar esquema...) e salva as capturas do README em `imgs/` |

> ⚠️ O `npm run fotos` depende do HTML do site do clube, que pode mudar sem aviso. Se ele não encontrar jogadores, **não altera nada**. Leia o comentário no topo do `scripts/fotos.mjs` para entender como ele funciona.

> 💡 **Para treinar:** abra o `scripts/screenshots.mjs` e repare que ele "joga" o app como um usuário: é a mesma ideia dos **testes automatizados de interface**.

---

## Peça 21 — Deploy na Vercel

1. Teste o build:

   ```bash
   npm run build
   npm run preview
   ```

   O `build` gera a pasta `dist/` (com o `elenco.json` dentro do JavaScript e as fotos de `public/jogadores/` copiadas). O `preview` serve em `http://localhost:4173`.

2. Suba o projeto para o GitHub.
3. Em [vercel.com/new](https://vercel.com/new), importe o repositório. O **Framework Preset** deve ser **Vite**.
4. Clique em **Deploy**. **Não há variáveis de ambiente.**

> 💡 **GitHub Pages também funciona:** graças ao `base: "./"` da Peça 1, a pasta `dist/` funciona numa subpasta como `https://seu-usuario.github.io/coachgalo/`.

### ✅ Checkpoint 21

Abra o endereço da Vercel no celular. Toque num jogador da lista e depois numa vaga; arraste as cartas do campo com o dedo. Recarregue: sua escalação continua lá.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre sem erros no terminal nem no console.
- [ ] A lista do elenco mostra os jogadores com foto, ordenados por overall; a pesquisa ignora acentos e maiúsculas; os filtros por setor funcionam.
- [ ] Cartas ouro (75+), prata (65–74) e bronze (até 64).
- [ ] Bolinha verde/amarela/vermelha conforme o encaixe, e o overall da carta muda com a posição.
- [ ] Arrastar: elenco → campo, campo → banco, campo ↔ campo (troca), campo → elenco (sai). A vaga embaixo do ponteiro acende.
- [ ] `Esc` cancela um arrasto; um clique rápido continua selecionando.
- [ ] Modo clique: selecionar e clicar na vaga funciona (inclusive no modo celular do DevTools).
- [ ] A ficha mostra os atributos certos (goleiros com ELA, MAN...) e os botões "Mandar para o banco" e "Tirar da escalação".
- [ ] Os 8 esquemas funcionam e os mesmos 11 são redistribuídos.
- [ ] Gráfico: cores por nível, linha verde/vermelha por mudança, marca do "antes", veredito em texto, faixas do campo.
- [ ] Escalar melhores, Desfazer (até 40 passos), Copiar e Limpar.
- [ ] Sem internet e sem a foto local, aparece a silhueta listrada com o número.
- [ ] Recarregar mantém a escalação (`coachgalo:escalacao` no `localStorage`).
- [ ] Layout em 3, 2 e 1 coluna conforme a largura.
- [ ] `npm run lint` e `npm run build` terminam sem erros.

---

## 🚀 Desafios para ir além

1. **Um esquema novo.** Adicione o 4-5-1 ou o 3-4-2-1 em `formacoes.js`: um objeto com 11 vagas. O seletor, a miniatura e o cálculo de força se ajustam sozinhos. (Repare que a `REFERENCIA` também muda!)
2. **Escalação perfeita.** Troque o algoritmo guloso do `distribuir` pelo **algoritmo húngaro** (atribuição ótima) e compare: em algum esquema o "Escalar melhores" dá um time mais forte?
3. **Capitão.** Adicione um botão na ficha para escolher o capitão (guarde o id no estado do reducer com uma nova ação `"capitao"`) e mostre uma braçadeira "C" na carta.
4. **Várias escalações salvas.** Permita salvar escalações com nome ("Contra o Cruzeiro", "Time reserva") no `localStorage` e alternar entre elas.
5. **Compartilhar por link.** Codifique a escalação no endereço (`#4-3-3:everson,lyanco,...`) e leia de volta ao abrir, para mandar o time para um amigo.
6. **Seu time do coração.** Troque o `elenco.json`, o escudo e as cores do `index.css` para escalar outro clube. Quantos arquivos você precisou mexer? (Se a arquitetura estiver boa, poucos!)

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela em JSX. |
| **Props / `children`** | Parâmetros de um componente / o conteúdo entre as tags. |
| **`useState`** | Guarda um valor que, quando muda, redesenha o componente. |
| **`useReducer`** | Guarda um estado complexo; mudanças acontecem despachando **ações** para uma função **reducer**. |
| **Reducer** | Função pura `(estado, ação) → novo estado`, que nunca altera o estado antigo. |
| **`useEffect`** | Código que roda depois de desenhar e quando as dependências mudam; pode devolver uma limpeza. |
| **`useMemo` / `useCallback`** | Guardam um valor / uma função e só recriam quando as dependências mudam. |
| **`useRef`** | "Caixinha" que guarda um valor entre desenhos sem redesenhar a tela. |
| **`useId`** | Gera um id único e estável por componente (para `<label>` e SVG). |
| **Hook personalizado** | Função `useAlgo` que empacota estado e lógica para reaproveitar. |
| **Closure** | Uma função "lembra" das variáveis do lugar onde foi criada. |
| **Service** | Arquivo com funções de regra de negócio, sem nada de tela. |
| **Pointer Events** | Eventos únicos para mouse, dedo e caneta (`pointerdown`, `pointermove`, `pointerup`). |
| **`elementFromPoint`** | Diz qual elemento está num ponto (x, y) da tela. |
| **`data-*`** | Atributos personalizados no HTML, lidos com `elemento.dataset`. |
| **`touch-action`** | Diz ao navegador o que o dedo faz numa área (rolar ou não). |
| **`pointer-events: none`** | Torna um elemento "invisível" para o mouse. |
| **Algoritmo guloso** | Escolhe sempre a melhor opção do momento, sem voltar atrás. |
| **Média ponderada** | Média em que cada valor tem um peso diferente. |
| **`localStorage`** | "Gaveta" do navegador que guarda textos mesmo depois de fechar a aba. |
| **Overall** | Nota geral do jogador, estilo FIFA. |

### Referências oficiais

- React: [react.dev](https://react.dev) (em especial [useReducer](https://react.dev/reference/react/useReducer), [useRef](https://react.dev/reference/react/useRef), [useMemo](https://react.dev/reference/react/useMemo) e [useId](https://react.dev/reference/react/useId))
- Vite: [vite.dev](https://vite.dev) (opção [`base`](https://vite.dev/config/shared-options.html#base))
- MDN: [Pointer Events](https://developer.mozilla.org/pt-BR/docs/Web/API/Pointer_events), [`document.elementFromPoint`](https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint), [`touch-action`](https://developer.mozilla.org/pt-BR/docs/Web/CSS/touch-action), [`clip-path`](https://developer.mozilla.org/pt-BR/docs/Web/CSS/clip-path), [CSS Grid](https://developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout), [`localStorage`](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage), [SVG `<pattern>`](https://developer.mozilla.org/pt-BR/docs/Web/SVG/Element/pattern)
- react-icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/) · Fontsource: [fontsource.org](https://fontsource.org/) · Playwright: [playwright.dev](https://playwright.dev/)
- Vercel: [vercel.com/docs](https://vercel.com/docs)

Bom trabalho, professor! Agora é só escalar o Galo e ver se o seu 11 é melhor que o do técnico. 🐓⚽
