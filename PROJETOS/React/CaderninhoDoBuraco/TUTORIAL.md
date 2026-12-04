# 🧱 Tutorial: construindo o Caderninho do Buraco passo a passo

> Você vai construir, do zero, o **placar das partidas de buraco** da turma: cadastro de jogadores, partidas, lançamento de rodadas **digitando as cartas** ("Ás, 2, 3") com a conta feita na hora, placar por período e um painel de **gráficos**. Tudo em **React + Vite**, com os dados guardados num banco **Postgres na nuvem (Supabase)**.

Pense neste projeto como uma caixa de **peças de LEGO**. Você vai encaixar **uma peça de cada vez** e, a cada encaixe, conferir se ela ficou firme (os ✅ Checkpoints). No final, você terá exatamente o projeto desta pasta e vai saber explicar cada parte dele.

> 💡 **Digite o código** em vez de copiar e colar. É digitando que se aprende. Quando travar, compare com o arquivo final do repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e organizar o código em **camadas** (páginas → hooks → services → repositories → banco).
- **Componentes**, **props**, **estado (`useState`)**, **efeitos (`useEffect`)**, `useMemo`, `useCallback`, `useRef` e `useId`.
- Escrever **lógica pura** em JavaScript (a contagem dos pontos), separada da interface e testável no Node.
- Criar um banco no **Supabase**: tabelas, chaves estrangeiras, `check`, view, **RLS** e **funções SQL** chamadas pelo React.
- Usar **variáveis de ambiente** do Vite (`VITE_...`) sem vazar segredos.
- Criar **hooks personalizados** para carregar dados (`useCarregar`) e guardar filtros na URL (`usePeriodo`).
- **Rotas** com parâmetros (`/partidas/:id/rodadas/:rodadaId`) e **carregamento preguiçoso** (`lazy` + `Suspense`).
- Desenhar **gráficos** com **Recharts**.
- Publicar na **Vercel** com variáveis de ambiente.

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | Rodar o Vite e o npm | <https://nodejs.org> — confira com `node -v` |
| **VS Code** | Editor | <https://code.visualstudio.com> |
| Conta no **Supabase** (grátis) | O banco de dados | <https://supabase.com> — dá para entrar com o GitHub |
| Conta no **GitHub** e na **Vercel** (opcional) | Publicar no final | <https://github.com>, <https://vercel.com> |

Você vai precisar de **duas informações do seu projeto Supabase** (a Peça 5 mostra onde pegar):

- a **Project URL** → vai na variável `VITE_SUPABASE_URL`;
- a **Publishable key** (`sb_publishable_...`) → vai em `VITE_SUPABASE_PUBLISHABLE_KEY`.

Conhecimentos esperados: HTML, CSS e JavaScript básico (funções, arrays, objetos, `map`/`filter`/`reduce`, classes). React e SQL você aprende aqui. E, claro, saber as regras do buraco ajuda! 🃏

---

## 🗺️ Mapa das peças

```
Peça 1  ── Projeto Vite, dependências e fontes
Peça 2  ── O visual: feltro, cartas e caderninho (index.css)
Peça 3  ── As regras da mesa (appConfig.js)
Peça 4  ── O cérebro: a contagem dos pontos (contagemService.js)
Peça 5  ── O banco no Supabase (SQL, RLS, funções) + .env.local + supabaseClient
Peça 6  ── Exceções, modelos e repositories (a ponte com o banco)
Peça 7  ── Services e utilitários de data/número/período
Peça 8  ── O hook useCarregar e seus filhos
Peça 9  ── Layout, rotas, Aviso, EstadoVazio e 404
Peça 10 ── As peças visuais: Carta e JogadorAvatar
Peça 11 ── Página Jogadores
Peça 12 ── Páginas Partidas e Nova/Editar partida
Peça 13 ── Detalhe da partida e a folha de cada rodada
Peça 14 ── Lançar a rodada: MaoEditor, PontuacaoForm e RodadaEditor
Peça 15 ── Placar com filtro de período na URL
Peça 16 ── Estatísticas com Recharts (carregamento preguiçoso)
Peça 17 ── A Home: a canastra real que se abre em leque
Peça 18 ── Build otimizado e deploy na Vercel
```

Como as camadas conversam (de cima para baixo):

```
 Página (pages/*.jsx)          ← o que a pessoa vê
   └─ Hook (hooks/use*.js)     ← carrega dados, guarda estado
        └─ Service (services/) ← regras do negócio (validar, contar pontos)
             └─ Repository     ← fala com o Supabase (select, insert, rpc)
                  └─ Supabase  ← Postgres + RLS + funções SQL
```

Árvore final (sem `node_modules`):

```
CaderninhoDoBuraco/
├── public/favicon.svg
├── src/
│   ├── assets/images/        ← figuras das cartas (.webp), mesa, ases
│   ├── components/
│   │   ├── Aviso/  CanastraLeque/  Carta/  EstadoVazio/  FiltroPeriodo/
│   │   ├── Graficos/  (tema.js, GraficoPainel, BarrasPorJogador, ...)
│   │   ├── JogadorAvatar/ (imagens.js)  Layout/  LegendaPontos/
│   │   ├── MaoEditor/ (tiposDeJogo.js)  PontuacaoForm/  RankingTabela/  RodadaFolha/
│   ├── config/      appConfig.js  supabaseClient.js
│   ├── core/        exceptions.js
│   ├── hooks/       useCarregar.js  useEstatisticas.js  useJogadores.js
│   │                usePartida.js  usePartidas.js  usePeriodo.js
│   ├── model/       Jogador.js  Partida.js  Pontuacao.js  Rodada.js
│   ├── pages/       Home  Jogadores  Partidas  PartidaForm  PartidaDetalhe
│   │                RodadaEditor  Placar  Estatisticas  NotFound  (.jsx + .css)
│   ├── repository/  base.js  jogadorRepository.js  partidaRepository.js
│   │                rodadaRepository.js  estatisticaRepository.js
│   ├── services/    contagemService.js  jogadorService.js  partidaService.js
│   │                rodadaService.js  estatisticaService.js
│   ├── utils/       format.js  periodo.js
│   ├── App.jsx  index.css  main.jsx
├── .env.example
├── index.html
├── supabase_buraco.sql      ← cria o banco (obrigatório)
├── supabase_exemplo.sql     ← dados de mentira (opcional)
├── vercel.json
└── vite.config.js
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o projeto

```bash
npm create vite@latest CaderninhoDoBuraco -- --template react
cd CaderninhoDoBuraco
npm install
```

O **Vite** cria a estrutura e oferece um servidor de desenvolvimento que recarrega a página a cada vez que você salva.

### 1.2 Instalar as dependências

```bash
npm install react-router-dom react-icons @supabase/supabase-js recharts
npm install @fontsource/cinzel-decorative @fontsource-variable/cinzel @fontsource-variable/figtree @fontsource-variable/caveat
```

| Pacote | Para que serve |
| --- | --- |
| `react`, `react-dom` | O React (já vêm no template) |
| `react-router-dom` | Rotas: várias "páginas" sem recarregar o site |
| `react-icons` | Ícones como componentes. Vamos usar a família **Lucide** (`react-icons/lu`) |
| `@supabase/supabase-js` | Cliente que conversa com o banco do Supabase pela internet |
| `recharts` | Gráficos (barras, pizza, linhas) feitos com componentes React |
| `@fontsource...` | As fontes **dentro do projeto**, sem depender do Google Fonts: Cinzel Decorative (letreiro), Cinzel (títulos e índices das cartas), Figtree (textos) e Caveat (letra "escrita à mão") |
| `vite`, `@vitejs/plugin-react`, `oxlint` | Build, servidor e lint (já vêm no template) |

O `package.json` final fica parecido com isto (versões podem ser um pouco mais novas):

```json
"dependencies": {
  "@fontsource-variable/caveat": "^5.3.0",
  "@fontsource-variable/cinzel": "^5.3.0",
  "@fontsource-variable/figtree": "^5.3.0",
  "@fontsource/cinzel-decorative": "^5.3.0",
  "@supabase/supabase-js": "^2.118.0",
  "react": "^19.3.1",
  "react-dom": "^19.3.1",
  "react-icons": "^5.7.0",
  "react-router-dom": "^7.18.5",
  "recharts": "^3.10.1"
}
```

### 1.3 Limpar o template

Apague `src/App.css`, `src/assets/react.svg`, `public/vite.svg` e esvazie o `src/index.css`. Crie as pastas: `src/components`, `src/config`, `src/core`, `src/hooks`, `src/model`, `src/pages`, `src/repository`, `src/services`, `src/utils` e `src/assets/images`.

Copie para `src/assets/images/` as ilustrações do repositório (damas, valetes, coringas, `mesa-buraco*.webp`, `ases-leque.webp`) e o `favicon.svg` para `public/`. (As ilustrações das cartas são do Freepik — dê os créditos se usar as mesmas.)

### 1.4 `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#1b421c" />
    <meta name="description" content="Caderninho do Buraco: o placar das partidas de buraco..." />
    <title>Caderninho do Buraco</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

`lang="pt-BR"` faz o leitor de tela pronunciar em português; `theme-color` pinta a barra do navegador do celular de verde-feltro.

### 1.5 `main.jsx`: fontes e roteador

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/cinzel-decorative/700.css";
import "@fontsource/cinzel-decorative/900.css";
import "@fontsource-variable/cinzel";
import "@fontsource-variable/figtree";
import "@fontsource-variable/caveat";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
```

- Importar um CSS do Fontsource faz o Vite empacotar o arquivo da fonte junto com o site. Funciona até offline.
- `BrowserRouter` "abraça" o app para que qualquer componente possa usar rotas.
- `StrictMode` roda alguns códigos duas vezes em desenvolvimento, de propósito, para revelar bugs.

Por enquanto, deixe um `App.jsx` mínimo:

```jsx
export default function App() {
  return <h1>Caderninho do Buraco</h1>;
}
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece o título. Peça encaixada!

---

## Peça 2 — O visual: feltro, cartas e caderninho

O tema visual tem três "materiais": o **feltro verde** da mesa (fundo), as **cartas** de marfim e o **caderninho** de papel pautado (onde se anotam os pontos). Todos viram **variáveis CSS** em `src/index.css`.

> **Variável CSS** (`--feltro: #2d5a29`) é um valor com nome. Você usa com `var(--feltro)`. Mudou a cor? Muda num lugar só.

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  color-scheme: dark;

  /* Feltro (cores tiradas da foto da mesa) */
  --feltro-claro: #4a7636;
  --feltro: #2d5a29;
  --feltro-escuro: #1b421c;
  --feltro-fundo: #112d14;
  --feltro-painel: rgba(8, 30, 11, 0.42);
  --feltro-borda: rgba(243, 234, 211, 0.14);

  /* Cartas */
  --marfim: #fbf7ec;
  --naipe-vermelho: #c42a2f;
  --naipe-preto: #1f2229;

  /* Caderninho */
  --papel: #f7f0dc;
  --papel-linha: rgba(70, 112, 160, 0.2);
  --papel-margem: rgba(208, 87, 79, 0.55);
  --tinta: #22252d;
  --tinta-azul: #23468a;

  /* Destaques e mensagens */
  --latao: #e2b544;
  --texto: #f3ead3;
  --texto-suave: rgba(243, 234, 211, 0.72);
  --erro: #ffb4ab;
  --sucesso: #b9e7a6;
  --aviso: #ffd98a;

  --fonte-letreiro: "Cinzel Decorative", "Cinzel Variable", Georgia, serif;
  --fonte-titulo: "Cinzel Variable", "Cinzel", Georgia, serif;
  --fonte-texto: "Figtree Variable", "Figtree", system-ui, sans-serif;
  --fonte-mao: "Caveat Variable", "Caveat", cursive;

  --raio: 10px;
  --largura-max: 1180px;
  /* ...e as sombras --sombra-papel e --sombra-carta (veja o arquivo final) */
}
```

O `body` usa `--fonte-texto`, cor `--texto` e um fundo de feltro feito com `radial-gradient` (a "luz do lustre" no meio da mesa) e um ruído SVG bem suave (as fibras). Consulte o arquivo final para o fundo completo.

### As classes reutilizáveis

Estas classes globais aparecem em todo o projeto. Crie-as no `index.css` (os detalhes visuais estão no arquivo final):

| Classe | O que é |
| --- | --- |
| `.visualmente-oculto` | Esconde da tela, mas o leitor de tela lê (para rótulos acessíveis) |
| `.conteudo`, `.conteudo--estreito` | A coluna central das páginas (`max-width: var(--largura-max)`) |
| `.cabecalho-pagina`, `__acoes` | O topo de cada página: título + botões |
| `.folha` | O **papel do caderninho**: fundo `--papel`, pauta azul e margem vermelha |
| `.manuscrito` | Texto "escrito à mão" (`--fonte-mao`, tinta azul) |
| `.painel` | Caixa escura de feltro (formulários e gráficos) |
| `.botao` + `--fantasma`, `--tinta`, `--perigo`, `--pequeno`, `--icone` | Os botões |
| `.campo`, `.entrada` | Rótulo + campo de formulário |
| `.selo` + `--venceu`, `--bateu`, `--limpa`, `--suja`, `--real` | Etiquetas pequenas ("ganhou a rodada", "Canastra limpa +200") |
| `.carregando` | O texto "Embaralhando..." |

O truque da `.folha` é desenhar a pauta só com CSS, empilhando dois gradientes:

```css
.folha {
  --pauta: 2rem;
  color: var(--tinta);
  background-color: var(--papel);
  background-image:
    /* a margem vermelha vertical */
    linear-gradient(90deg, transparent 2.6rem, var(--papel-margem) 2.6rem,
      var(--papel-margem) calc(2.6rem + 1.5px), transparent calc(2.6rem + 1.5px)),
    /* as linhas azuis, repetidas a cada 2rem */
    repeating-linear-gradient(180deg, transparent 0, transparent calc(var(--pauta) - 1px),
      var(--papel-linha) calc(var(--pauta) - 1px), var(--papel-linha) var(--pauta));
  border-radius: 6px;
  padding: 1.25rem 1.25rem 1.5rem 3.4rem;
}
```

### ✅ Checkpoint 2

Coloque `<div className="conteudo"><div className="folha"><h2 className="manuscrito">Rodada 1</h2></div></div>` no `App.jsx`: você deve ver uma folha pautada, com margem vermelha e o título em letra cursiva azul, sobre o feltro verde.

---

## Peça 3 — As regras da mesa (`config/appConfig.js`)

Cada mesa de buraco tem suas regras. Elas ficam **num lugar só**: mudou a regra, a legenda da Home e a contagem mudam juntas.

```js
const APP_CONFIG = {
  REGRAS: {
    // Quanto vale cada carta baixada (e quanto custa se sobrar na mão)
    VALOR_CARTA: {
      A: 15, 2: 10, 3: 5, 4: 5, 5: 5, 6: 5, 7: 5,
      8: 10, 9: 10, 10: 10, J: 10, Q: 10, K: 10, JOKER: 20,
    },
    BATIDA: 100,
    CANASTRA_LIMPA: 200,
    CANASTRA_SUJA: 100,
    // Canastra limpa de Ás a Ás do mesmo naipe: vale isto NO LUGAR dos 200
    CANASTRA_REAL: 1000,
    TAMANHO_CANASTRA: 7,
    TAMANHO_MINIMO_JOGO: 3,
  },
```

Mais três configurações:

```js
  // Figuras que podem ser o "avatar" do jogador (arquivos em src/assets/images)
  CARTAS_AVATAR: [
    { id: "dama-copas", nome: "Dama de copas" },
    // ...dama-ouros, dama-espadas, dama-paus, valete-copas, valete-ouros,
    //    valete-espadas, valete-paus, joker-carta (Coringa), joker-bobo (Bobo da corte)
  ],

  // Cores dos jogadores nos gráficos (contrastam com o feltro verde)
  CORES_JOGADOR: ["#e2b544", "#ef6b5e", "#7cc3ef", "#f3ead3", "#b9a2ee", "#f39a4a", "#6fd3b8", "#f29bc0"],

  // A Data API do Supabase devolve no máximo 1000 linhas por chamada
  TAMANHO_PAGINA: 1000,
};

export default APP_CONFIG;
```

### ✅ Checkpoint 3

Sem mudança visual. No `App.jsx`, importe `APP_CONFIG` e mostre `{APP_CONFIG.REGRAS.CANASTRA_REAL}`: aparece `1000`.

---

## Peça 4 — O cérebro: a contagem dos pontos

Esta é a peça mais interessante do projeto: o jogador digita os jogos que baixou na mesa **do jeito que fala**:

```
2, 3, 4
7, 8, 9, 10
Ás, 2, 3
8, coringa joker, 10
```

e o código lê as cartas, soma os pontos, descobre as canastras e desconta a mão. Tudo em `src/services/contagemService.js`.

🤔 **Por que separar isso da interface?** Este arquivo **não importa React nem Supabase**: é JavaScript puro. Assim você testa a lógica no terminal, sem abrir o navegador, e a interface só "pergunta" o resultado. Separar **regra** de **tela** é uma das ideias mais importantes deste projeto.

### 4.1 Constantes: valores e naipes

```js
import APP_CONFIG from "../config/appConfig.js";

const { REGRAS } = APP_CONFIG;

/** A ordem de uma sequência (o Ás pode fechar depois do K). */
export const ORDEM_VALORES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

export const NAIPES = {
  copas: { simbolo: "♥", nome: "copas", vermelho: true },
  ouros: { simbolo: "♦", nome: "ouros", vermelho: true },
  espadas: { simbolo: "♠", nome: "espadas", vermelho: false },
  paus: { simbolo: "♣", nome: "paus", vermelho: false },
};
```

Dois "dicionários" traduzem o que a pessoa escreve. `PALAVRAS_NAIPE` mapeia `copas`, `copa`, `♥` → `"copas"` (e assim para os outros naipes). `PALAVRAS_CARTA` mapeia as formas de escrever cada carta:

```js
const PALAVRAS_CARTA = {
  a: "A", as: "A", ace: "A", 1: "A",
  j: "J", valete: "J",
  q: "Q", dama: "Q",
  k: "K", rei: "K",
  joker: "JOKER", coringa: "JOKER", jk: "JOKER",
};
for (const n of ["2", "3", "4", "5", "6", "7", "8", "9", "10"]) PALAVRAS_CARTA[n] = n;
```

Um erro com nome próprio, para a tela saber que foi um problema de leitura:

```js
export class ErroDeLeitura extends Error {
  constructor(message) {
    super(message);
    this.name = "ErroDeLeitura";
  }
}
```

E duas funções pequenas:

```js
/** "Ás" -> "as", "  JOKER " -> "joker" */
function normalizar(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function valorDaCarta(valor) {
  return REGRAS.VALOR_CARTA[valor] ?? 0;
}
```

`normalize("NFD")` separa a letra do acento ("á" vira "a" + "´") e o `replace` remove os acentos. Assim "Ás", "ás" e "AS" viram todos "as".

### 4.2 `lerCartas`: do texto para a lista de cartas

```js
export function lerCartas(texto) {
  const limpo = normalizar(texto)
    .replace(/[()[\]]/g, " ")
    .replace(/\b(coringa\s+joker|joker\s+coringa)\b/g, "joker")
    .replace(/\b2\s*(\*|curinga)/g, "2*")
    .replace(/\bcuringa\b/g, "2*");

  const tokens = limpo.split(/[,;\s]+/).filter(Boolean);

  return tokens.map((token) => {
    if (token === "2*") return { valor: "2", forcarCuringa: true };
    const valor = PALAVRAS_CARTA[token];
    if (!valor) {
      throw new ErroDeLeitura(`Não entendi a carta "${token}".`);
    }
    return { valor, forcarCuringa: false };
  });
}
```

Passo a passo:

1. Normaliza e "padroniza" o texto: "coringa joker" vira "joker"; "2 curinga" ou "2*" vira o marcador `2*` (um 2 que a pessoa disse que está como curinga).
2. `split(/[,;\s]+/)` quebra em vírgulas, ponto e vírgula ou espaços. Por isso aceita tanto "A, 2, 3" quanto "A 2 3".
3. Cada pedaço vira `{ valor, forcarCuringa }`. Se não reconhecer, **lança** um erro com uma mensagem clara.

### 4.3 `marcarCuringas`: o 2 é curinga ou não?

No buraco, o **Joker** é sempre curinga. O **2** é natural quando está "no lugar dele" (antes do 3, ou logo depois do Ás que abre a sequência); fora disso, está fazendo papel de outra carta.

```js
function marcarCuringas(cartas) {
  let temDoisNatural = false;

  return cartas.map((carta, i) => {
    if (carta.valor === "JOKER") return { valor: carta.valor, curinga: true };
    if (carta.valor !== "2") return { valor: carta.valor, curinga: false };
    if (carta.forcarCuringa) return { valor: "2", curinga: true };

    const anterior = cartas[i - 1]?.valor;
    const proxima = cartas[i + 1]?.valor;
    const noLugar = proxima === "3" || (anterior === "A" && i === 1);

    if (noLugar && !temDoisNatural) {
      temDoisNatural = true;
      return { valor: "2", curinga: false };
    }
    return { valor: "2", curinga: true };
  });
}
```

`cartas[i - 1]?.valor`: o `?.` evita erro quando não existe carta anterior (no começo da lista).

### 4.4 `classificarJogo`: jogo, canastra suja, limpa ou real

Primeiro, uma função que reconhece a **canastra real** (A, 2, 3 ... K, A — 14 cartas, sem curinga):

```js
function ehDeAsAAs(cartas) {
  if (cartas.length !== ORDEM_VALORES.length + 1) return false;
  if (cartas.some((c) => c.curinga)) return false;

  const contagem = {};
  for (const c of cartas) contagem[c.valor] = (contagem[c.valor] ?? 0) + 1;
  return ORDEM_VALORES.every((v) => contagem[v] === (v === "A" ? 2 : 1));
}
```

Agora a classificação:

```js
export function classificarJogo(cartasLidas, naipe = null) {
  const cartas = marcarCuringas(cartasLidas);
  const curingas = cartas.filter((c) => c.curinga).length;
  const pontos = cartas.reduce((soma, c) => soma + valorDaCarta(c.valor), 0);

  let tipo = "jogo";
  let bonus = 0;
  if (cartas.length >= REGRAS.TAMANHO_CANASTRA) {
    if (curingas > 0) {
      tipo = "suja";
      bonus = REGRAS.CANASTRA_SUJA;
    } else if (ehDeAsAAs(cartas)) {
      tipo = "real";
      bonus = REGRAS.CANASTRA_REAL;
    } else {
      tipo = "limpa";
      bonus = REGRAS.CANASTRA_LIMPA;
    }
  }

  const avisos = [];
  if (cartas.length < REGRAS.TAMANHO_MINIMO_JOGO) {
    avisos.push(`Jogo com ${cartas.length} carta${cartas.length === 1 ? "" : "s"}: no buraco o mínimo é ${REGRAS.TAMANHO_MINIMO_JOGO}.`);
  }
  if (curingas > 1) avisos.push("Mais de um curinga no mesmo jogo.");

  return { naipe, cartas, pontos, curingas, tipo, bonus, avisos };
}
```

`reduce` "acumula" um valor percorrendo a lista: começa em `0` e soma o valor de cada carta.

Repare na diferença entre **erros** (não dá para contar: carta desconhecida) e **avisos** (dá para contar, mas parece estranho: jogo de 2 cartas). Erros impedem salvar; avisos só alertam.

### 4.5 `lerJogos` e `lerMao`

`lerJogos` lê o texto inteiro, **um jogo por linha**. A linha pode começar com o naipe só para enfeitar ("copas: A, 2, 3"). Ela **não lança** erro: devolve `{ jogos, erros }`, para o formulário mostrar os erros enquanto a pessoa digita.

```js
export function lerJogos(texto) {
  const jogos = [];
  const erros = [];

  const linhas = (texto ?? "").split(/\r?\n|\|/);
  linhas.forEach((linhaOriginal, indice) => {
    let linha = linhaOriginal.trim();
    if (!linha) return;

    let naipe = null;
    const prefixo = normalizar(linha).match(/^(copas?|ouros?|espadas?|paus?|♥|♦|♠|♣)\s*[:\-–]?\s*/);
    if (prefixo) {
      naipe = PALAVRAS_NAIPE[prefixo[1]];
      linha = linha.slice(prefixo[0].length);
    }

    try {
      const cartas = lerCartas(linha);
      if (cartas.length > 0) jogos.push(classificarJogo(cartas, naipe));
    } catch (e) {
      erros.push(`Linha ${indice + 1}: ${e.message}`);
    }
  });

  return { jogos, erros };
}
```

`lerMao` lê as cartas que sobraram na mão. Aceita o **número** ("30") ou as **cartas** ("K, 7, coringa"):

```js
export function lerMao(texto) {
  const limpo = (texto ?? "").trim();
  if (!limpo) return { pontos: 0, cartas: [], erro: null };

  if (/^[-−]?\s*\d+$/.test(limpo)) {
    return { pontos: Math.abs(parseInt(limpo.replace(/[−\s]/g, ""), 10)), cartas: [], erro: null };
  }

  try {
    const cartas = lerCartas(limpo).map((c) => ({ valor: c.valor, curinga: c.valor === "JOKER" || c.forcarCuringa }));
    return { pontos: cartas.reduce((s, c) => s + valorDaCarta(c.valor), 0), cartas, erro: null };
  } catch (e) {
    return { pontos: 0, cartas: [], erro: `Cartas na mão: ${e.message}` };
  }
}
```

### 4.6 `contarPontuacao`: a conta de um jogador

Recebe tudo o que foi digitado no formulário e devolve **todas as parcelas**. Há dois modos: `"cartas"` (conta pelas cartas) e `"total"` (a pessoa só digita o total).

Uma função auxiliar transforma texto em inteiro com segurança (`""` vira 0):

```js
function inteiro(valor) {
  const n = parseInt(String(valor ?? "").replace("−", "-"), 10);
  return Number.isFinite(n) ? n : 0;
}
```

O modo "total" devolve um objeto com tudo zerado e `total: inteiro(totalManual)` (e um erro "Digite o total da rodada." se vier vazio) — veja o arquivo final. O modo "cartas":

```js
export function contarPontuacao({ modo = "cartas", jogosTexto = "", maoTexto = "", bateu = false, ajuste = 0, totalManual = "" }) {
  if (modo === "total") {
    /* ... */
  }

  const { jogos, erros } = lerJogos(jogosTexto);
  const mao = lerMao(maoTexto);
  if (mao.erro) erros.push(mao.erro);

  const pontosCartas = jogos.reduce((s, j) => s + j.pontos, 0);
  const contar = (tipo) => jogos.filter((j) => j.tipo === tipo).length;
  const pontosCanastras = jogos.reduce((s, j) => s + j.bonus, 0);
  const pontosBatida = bateu ? REGRAS.BATIDA : 0;
  const pontosMao = -mao.pontos;
  const ajusteNumero = inteiro(ajuste);

  return {
    modo,
    jogos,
    erros,
    avisos: jogos.flatMap((j, i) => j.avisos.map((a) => `Jogo ${i + 1}: ${a}`)),
    pontosCartas,
    canastrasLimpas: contar("limpa"),
    canastrasSujas: contar("suja"),
    canastrasReais: contar("real"),
    pontosCanastras,
    bateu,
    pontosBatida,
    maoCartas: mao.cartas,
    pontosMao,
    ajuste: ajusteNumero,
    total: pontosCartas + pontosCanastras + pontosBatida + pontosMao + ajusteNumero,
  };
}
```

O `ajuste` ("Outros acertos") cobre regras da casa, como "−100 do morto".

### 4.7 `definirVencedores`: quem ganhou a rodada

```js
/** Maior total ganha. Empate? Ganha quem bateu. Se nenhum dos empatados bateu, todos levam. */
export function definirVencedores(resultados) {
  if (resultados.length === 0) return new Set();
  const maior = Math.max(...resultados.map((r) => r.total));
  const empatados = resultados.filter((r) => r.total === maior);
  const quemBateu = empatados.filter((r) => r.bateu);
  return new Set((quemBateu.length ? quemBateu : empatados).map((r) => r.jogadorId));
}
```

Um **`Set`** é uma coleção sem repetições, com `.has(id)` rápido para perguntar "este jogador venceu?".

### ✅ Checkpoint 4 — testando no terminal

Como o arquivo é JavaScript puro, teste no Node. Na raiz do projeto, crie um arquivo temporário `teste.mjs`:

```js
import { contarPontuacao } from "./src/services/contagemService.js";

const r = contarPontuacao({
  jogosTexto: "Ás, 2, 3\n5, 6, 7, 8, 9, 10, J",
  maoTexto: "K, 7",
  bateu: true,
});
console.log(r.pontosCartas, r.canastrasLimpas, r.pontosMao, r.total);
```

```bash
node teste.mjs
```

Deve imprimir `105 1 -15 390` (30 + 75 nas cartas, +200 da canastra limpa, +100 da batida, −15 da mão). Experimente escrever uma carta inválida ("Ás, X, 3") e veja `r.erros`. Depois apague o `teste.mjs`.

> ⚠️ **Erro comum:** o import precisa terminar com `.js` (`"../config/appConfig.js"`) para o Node achar o arquivo. O Vite aceita sem extensão, o Node não — é por isso que só este arquivo usa a extensão no import.

---

## Peça 5 — O banco no Supabase

### 5.1 O que é o Supabase?

O **Supabase** é um serviço que entrega um banco **Postgres** pronto na nuvem e uma **Data API**: o navegador faz pedidos HTTPS (`select`, `insert`, chamar funções) e o Supabase executa no banco. Não precisamos escrever um servidor.

"Mas então qualquer um pode mexer no banco?" — quem decide o que pode ser lido ou gravado é o **RLS** (Row Level Security): regras escritas **no próprio banco**.

### 5.2 Criando o projeto

1. Em <https://supabase.com>, crie uma conta e clique **New project**.
2. Dê um nome (ex.: `caderninho-do-buraco`), crie uma **Database Password** (guarde-a; ela **não** vai para o React) e escolha a região **South America (São Paulo)**.
3. Aguarde o banco ficar pronto.

### 5.3 As tabelas (`supabase_buraco.sql`)

Abra o **SQL Editor** do Supabase, cole o conteúdo do `supabase_buraco.sql` do repositório e clique **Run**. Ele pode ser executado de novo sem problema. Vamos entender as partes principais — leia o arquivo junto.

**Jogadores:**

```sql
create table if not exists public.jogadores (
    id         uuid        primary key default gen_random_uuid(),
    nome       text        not null,
    carta      text        not null default 'dama-copas',
    cor        text        not null default '#e2b544',
    ativo      boolean     not null default true,
    created_at timestamptz not null default now(),
    constraint jogadores_nome_tamanho check (char_length(btrim(nome)) between 1 and 40),
    constraint jogadores_cor_formato  check (cor ~ '^#[0-9a-fA-F]{6}$')
    -- ...e um check que só aceita as 10 figuras do appConfig
);

-- "Mariana" e " mariana " são o mesmo jogador
create unique index if not exists jogadores_nome_unico on public.jogadores (lower(btrim(nome)));
```

- `uuid` com `gen_random_uuid()`: o id é gerado pelo banco.
- `check` são regras que o banco **recusa** quebrar, mesmo que o front tenha um bug.
- O índice único com `lower(btrim(nome))` impede nomes repetidos ignorando maiúsculas e espaços.

**Partidas** (um dia de jogo: `data`, `local`, `observacao`) e **partida_jogadores** (quem jogou em cada partida, com a `ordem` das folhas):

```sql
create table if not exists public.partida_jogadores (
    partida_id uuid not null references public.partidas (id)  on delete cascade,
    jogador_id uuid not null references public.jogadores (id) on delete restrict,
    ordem      int  not null default 0,
    primary key (partida_id, jogador_id)
);
```

- `references` cria uma **chave estrangeira**: a ligação entre tabelas.
- `on delete cascade`: apagou a partida, apaga junto quem jogou nela.
- `on delete restrict`: **não deixa** apagar um jogador que está numa partida. (O service vai traduzir esse erro em "desative o jogador em vez de excluir".)

**Rodadas** (`numero` da rodada dentro da partida, único por partida) e **pontuacoes** — uma linha por jogador por rodada, com todas as parcelas da Peça 4:

```sql
create table if not exists public.pontuacoes (
    id               uuid    primary key default gen_random_uuid(),
    rodada_id        uuid    not null references public.rodadas (id)   on delete cascade,
    jogador_id       uuid    not null references public.jogadores (id) on delete restrict,
    modo             text    not null default 'cartas' check (modo in ('cartas', 'total')),
    jogos_texto      text    not null default '',
    mao_texto        text    not null default '',
    jogos            jsonb   not null default '[]',
    pontos_cartas    int     not null default 0,
    -- canastras_limpas, canastras_sujas, canastras_reais, pontos_canastras,
    -- bateu, pontos_batida, pontos_mao (sempre <= 0), ajuste
    total            int     not null,
    venceu           boolean not null default false,
    constraint pontuacoes_soma_confere check (
        modo = 'total'
        or total = pontos_cartas + pontos_canastras + pontos_batida + pontos_mao + ajuste
    )
);

-- Só uma pessoa bate por rodada
create unique index if not exists pontuacoes_uma_batida_por_rodada
    on public.pontuacoes (rodada_id) where bateu;
```

🤔 **Por que o banco confere a soma, se o React já calcula?** Defesa em profundidade: se algum bug mandar um total errado, o banco recusa. E o **índice parcial** (`where bateu`) garante "só uma batida por rodada" mesmo que duas pessoas salvem ao mesmo tempo.

A coluna `jogos` é **jsonb**: guarda os jogos já lidos (cartas, curingas, tipo) como JSON, para a tela desenhar as cartinhas sem precisar ler o texto de novo.

**A view `v_pontuacoes`** junta cada pontuação com a data da partida, para o placar filtrar por período. `security_invoker = true` faz a view respeitar o RLS de quem consulta.

### 5.4 RLS: quem pode o quê

```sql
alter table public.jogadores enable row level security;
-- ...o mesmo para as outras 4 tabelas

create policy "jogadores_turma" on public.jogadores
  for all to anon, authenticated using (true) with check (true);
```

Com o RLS ligado, **nada** é permitido até existir uma policy. Aqui a policy libera tudo (`using (true)`) para qualquer visitante: o placar é "um caderninho em cima da mesa", qualquer um com o link pode anotar.

⚠️ **Atenção:** isso é uma escolha consciente para um projeto de turma. Num sistema real, você exigiria login (Supabase Auth) e escreveria policies como `using (auth.uid() = dono_id)`. O README tem uma seção "Segurança" sobre isso.

### 5.5 Funções SQL: várias operações numa transação só

Criar uma partida exige inserir em **duas** tabelas (`partidas` e `partida_jogadores`). Se a segunda falhar, ficaria uma partida "órfã". A solução é uma **função SQL**: tudo dentro dela é uma **transação** (ou dá tudo certo, ou nada acontece).

```sql
create or replace function public.criar_partida(
    p_data date, p_local text, p_observacao text, p_jogadores uuid[]
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
    v_id uuid;
begin
    if coalesce(array_length(p_jogadores, 1), 0) < 2 then
        raise exception 'Escolha pelo menos 2 jogadores.' using errcode = '22023';
    end if;

    insert into public.partidas (data, local, observacao)
    values (p_data, nullif(btrim(p_local), ''), nullif(btrim(p_observacao), ''))
    returning id into v_id;

    insert into public.partida_jogadores (partida_id, jogador_id, ordem)
    select v_id, j.id, j.ordem::int
      from unnest(p_jogadores) with ordinality as j(id, ordem);

    return v_id;
end;
$$;
```

O React chama com `supabase.rpc("criar_partida", {...})` (RPC = *remote procedure call*). O arquivo cria mais três funções no mesmo espírito:

| Função | O que faz |
| --- | --- |
| `atualizar_partida` | Muda data/local/jogadores; não deixa tirar quem já tem pontos (erro `23503`) |
| `salvar_rodada` | Cria (`p_rodada_id = null`) ou substitui uma rodada com as pontuações de todos. Trava a partida (`for update`) para duas pessoas não criarem a "rodada 3" ao mesmo tempo |
| `excluir_rodada` | Apaga e renumera as seguintes (a 3 vira 2), usando uma constraint `deferrable` |

No final, `grant execute ... to anon, authenticated` libera as funções para o site, e `notify pgrst, 'reload schema'` avisa a Data API que o esquema mudou.

**(Opcional)** Rode também o `supabase_exemplo.sql` para ter jogadores e partidas de mentira (Mariana, João Paulo e Lara).

### 5.6 Variáveis de ambiente: `.env.local`

O React precisa saber **onde** está o seu banco. Esses dados ficam em **variáveis de ambiente** — valores que mudam de máquina para máquina e que **não** vão para o Git.

1. No Supabase: **Project Settings → Data API** → copie a **Project URL**.
2. **Project Settings → API Keys** → copie a **Publishable key** (`sb_publishable_...`). A antiga chave `anon` também funciona.

Crie o `.env.example` (este **vai** para o Git, como modelo):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
VITE_SUPABASE_URL=https://SEU_PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL_AQUI
```

E copie para `.env.local`, preenchendo com os **seus** valores:

```bash
cp .env.example .env.local
```

Confira se o `.gitignore` tem `.env`, `.env.local` e `*.local`.

- No Vite, só variáveis que começam com **`VITE_`** chegam ao código, via `import.meta.env.VITE_...`.
- **Tudo que começa com `VITE_` vai parar no JavaScript do navegador**, onde qualquer visitante pode ler.

⛔ **Erro grave:** nunca coloque a `secret key` (`sb_secret_...`) ou a `service_role` aqui. Elas **ignoram o RLS** e dão acesso total ao banco. A chave publicável é feita para ser pública; quem protege é o RLS.

⚠️ **Erro comum:** mudar o `.env.local` com o `npm run dev` rodando e nada acontecer. O Vite só lê esse arquivo quando inicia — reinicie.

### 5.7 `config/supabaseClient.js`

```js
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

/** false quando o .env.local não foi preenchido: a tela abre com um aviso. */
export const supabaseConfigurado = Boolean(url && key);

export const supabase = supabaseConfigurado
  ? createClient(url, key, {
      // Não há login neste projeto: nada de sessão no localStorage.
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;
```

O cliente é criado **uma vez só** e compartilhado. Se o `.env.local` estiver vazio, em vez de quebrar, o app mostra um aviso amigável (Peça 9).

### ✅ Checkpoint 5

- No Supabase, **Table Editor** mostra as tabelas `jogadores`, `partidas`, `partida_jogadores`, `rodadas` e `pontuacoes`.
- No `App.jsx`, mostre `{String(supabaseConfigurado)}` (importado de `./config/supabaseClient`): deve aparecer `true`. Se aparecer `false`, confira os nomes das variáveis e reinicie o `npm run dev`.

---

## Peça 6 — Exceções, modelos e repositories

### 6.1 `core/exceptions.js`: erros com nome

Em vez de comparar textos de erro, criamos classes. A tela decide o que mostrar com `instanceof`:

```js
export class SupabaseNaoConfiguradoException extends Error {
  constructor() {
    super("Supabase não configurado: preencha o .env.local (veja o README).");
    this.name = "SupabaseNaoConfiguradoException";
  }
}

export class JogadorJaExisteException extends Error {
  constructor(nome) {
    super(`Já existe um jogador chamado "${nome}".`);
    this.name = "JogadorJaExisteException";
  }
}
```

Crie no mesmo molde: `JogadorComPontosException(nome)` ("... já tem pontos lançados. Em vez de excluir, desative o jogador."), `NaoEncontradoException(message)` (com uma mensagem padrão) e `DadosInvalidosException(message)`.

### 6.2 Os modelos (`model/`)

O banco devolve colunas em `snake_case` (`created_at`, `jogador_id`); o JavaScript prefere `camelCase`. Os modelos são classes que fazem essa tradução e oferecem **propriedades calculadas**.

`model/Jogador.js`:

```js
export default class Jogador {
  constructor({ id, nome, carta = "dama-copas", cor = "#e2b544", ativo = true, createdAt = new Date() }) {
    this.id = id;
    this.nome = nome;
    this.carta = carta;
    this.cor = cor;
    this.ativo = ativo;
    this.createdAt = new Date(createdAt);
  }

  static fromRow(row) {
    return new Jogador({
      id: row.id, nome: row.nome, carta: row.carta, cor: row.cor,
      ativo: row.ativo, createdAt: row.created_at,
    });
  }

  /** "João Paulo" -> "JP", "Lara" -> "LA" */
  get iniciais() {
    const partes = this.nome.trim().split(/\s+/);
    const texto = partes.length > 1 ? partes[0][0] + partes[1][0] : this.nome.slice(0, 2);
    return texto.toUpperCase();
  }
}
```

- `static fromRow(row)`: um "construtor alternativo" que recebe a linha do banco.
- `get iniciais()`: um **getter** — usa-se como propriedade (`jogador.iniciais`), mas é calculado na hora.

`model/Pontuacao.js` faz o mesmo para a linha de `pontuacoes`: o construtor recebe todos os campos em camelCase com valores padrão (`dados.modo ?? "cartas"`, `dados.total ?? 0`...), `fromRow(row)` traduz de snake_case e **`toRow()`** faz o caminho inverso (camelCase → snake_case), no formato que a função `salvar_rodada` espera. Escreva os 17 campos com calma, olhando a tabela da Peça 5.

`model/Rodada.js`:

```js
import Pontuacao from "./Pontuacao";

export default class Rodada {
  constructor({ id, numero, pontuacoes = [] }) {
    this.id = id;
    this.numero = numero;
    this.pontuacoes = pontuacoes;
  }

  static fromRow(row) {
    return new Rodada({ id: row.id, numero: row.numero, pontuacoes: (row.pontuacoes ?? []).map(Pontuacao.fromRow) });
  }

  de(jogadorId) {
    return this.pontuacoes.find((p) => p.jogadorId === jogadorId);
  }

  get vencedores() {
    return this.pontuacoes.filter((p) => p.venceu).map((p) => p.jogadorId);
  }
}
```

`model/Partida.js` monta a partida com os jogadores (ordenados por `ordem`) e as rodadas (ordenadas por `numero`), e oferece dois getters de resumo do dia:

```js
static fromRow(row) {
  const jogadores = [...(row.partida_jogadores ?? [])].sort((a, b) => a.ordem - b.ordem);
  const rodadas = (row.rodadas ?? []).map(Rodada.fromRow).sort((a, b) => a.numero - b.numero);
  return new Partida({
    id: row.id, data: row.data, local: row.local, observacao: row.observacao,
    jogadorIds: jogadores.map((j) => j.jogador_id),
    rodadas,
  });
}

/** Soma dos pontos de cada jogador no dia: { [jogadorId]: total } */
get totais() {
  const totais = Object.fromEntries(this.jogadorIds.map((id) => [id, 0]));
  for (const r of this.rodadas) {
    for (const p of r.pontuacoes) totais[p.jogadorId] = (totais[p.jogadorId] ?? 0) + p.total;
  }
  return totais;
}
```

O getter `vitorias` é igual, mas conta `r.vencedores` em vez de somar totais.

### 6.3 `repository/base.js`: ferramentas comuns

O **repository** é a única camada que conhece o Supabase. Comece pelas ferramentas que todos vão usar:

```js
import APP_CONFIG from "../config/appConfig";
import { supabase } from "../config/supabaseClient";
import { SupabaseNaoConfiguradoException } from "../core/exceptions";

/** Códigos do Postgres que as telas tratam. */
export const PG = {
  UNIQUE_VIOLATION: "23505",
  FOREIGN_KEY_VIOLATION: "23503",
  NO_DATA_FOUND: "P0002",
  INVALID_PARAMETER: "22023",
};

export function cliente() {
  if (!supabase) throw new SupabaseNaoConfiguradoException();
  return supabase;
}

export class ErroSupabase extends Error {
  constructor(error) {
    super(error.message);
    this.name = "ErroSupabase";
    this.code = error.code;
  }
}

export function verificar(error) {
  if (error) throw new ErroSupabase(error);
}
```

O supabase-js **não lança** erros: devolve `{ data, error }`. A função `verificar` transforma o `error` numa exceção de verdade, **preservando o código do Postgres** (`23505` = valor repetido, por exemplo).

A Data API devolve no máximo 1000 linhas por chamada. `buscarTudo` pede de 1000 em 1000 até acabar:

```js
export async function buscarTudo(montarConsulta) {
  const tamanho = APP_CONFIG.TAMANHO_PAGINA;
  const linhas = [];
  for (let inicio = 0; ; inicio += tamanho) {
    const { data, error } = await montarConsulta().range(inicio, inicio + tamanho - 1);
    verificar(error);
    linhas.push(...data);
    if (data.length < tamanho) return linhas;
  }
}
```

> **`async/await`**: uma função `async` pode "esperar" (`await`) uma operação demorada, como uma resposta da internet, sem travar a página. O código fica com cara de passo a passo.

🤔 **Por que receber uma *função* `montarConsulta`?** Uma consulta do supabase-js só pode ser executada uma vez. A cada página, precisamos de uma consulta nova.

### 6.4 `repository/jogadorRepository.js`

Repare no comentário com o SQL equivalente acima de cada função — o supabase-js é só outra forma de escrever SQL:

```js
import Jogador from "../model/Jogador";
import { buscarTudo, cliente, verificar } from "./base";

const TABELA = "jogadores";
const COLUNAS = "id, nome, carta, cor, ativo, created_at";

/** select * from jogadores order by nome */
export async function findAll() {
  const linhas = await buscarTudo(() =>
    cliente().from(TABELA).select(COLUNAS).order("nome", { ascending: true }).order("id")
  );
  return linhas.map(Jogador.fromRow);
}

/** insert into jogadores (nome, carta, cor) values (...) returning * */
export async function save({ nome, carta, cor }) {
  const { data, error } = await cliente().from(TABELA).insert({ nome, carta, cor }).select(COLUNAS).single();
  verificar(error);
  return Jogador.fromRow(data);
}
```

Complete com `update(id, campos)` (`.update(campos).eq("id", id).select(COLUNAS).single()`) e `deleteById(id)` (`.delete().eq("id", id)`).

### 6.5 `repository/partidaRepository.js`

O supabase-js consegue trazer **tabelas relacionadas** numa consulta só (como um `join`), seguindo as chaves estrangeiras:

```js
// Lista: só o necessário para o resumo
const COLUNAS_LISTA = `
  id, data, local, observacao,
  partida_jogadores ( jogador_id, ordem ),
  rodadas ( id, numero, pontuacoes ( jogador_id, total, venceu, bateu ) )
`;

// Detalhe: tudo de cada pontuação
const COLUNAS_DETALHE = `
  id, data, local, observacao,
  partida_jogadores ( jogador_id, ordem ),
  rodadas ( id, numero, pontuacoes ( * ) )
`;
```

- `findAll()`: `buscarTudo` com `COLUNAS_LISTA`, ordenando por `data` e `created_at` decrescentes, e `map(Partida.fromRow)`.
- `findById(id)`: `.select(COLUNAS_DETALHE).eq("id", id).maybeSingle()` — `maybeSingle` devolve `null` (em vez de erro) quando não encontra.
- `save(dados)` e `update(id, dados)` chamam as funções SQL:

```js
/** select criar_partida(...) -> id da partida nova */
export async function save({ data, local, observacao, jogadorIds }) {
  const { data: id, error } = await cliente().rpc("criar_partida", {
    p_data: data,
    p_local: local ?? "",
    p_observacao: observacao ?? "",
    p_jogadores: jogadorIds,
  });
  verificar(error);
  return id;
}
```

- `deleteById(id)`: `.from("partidas").delete().eq("id", id)` (rodadas e pontuações vão junto pelo `cascade`).

### 6.6 `rodadaRepository.js` e `estatisticaRepository.js`

```js
/** select salvar_rodada(partida, rodada ou null, '[{...}, {...}]') -> id da rodada */
export async function save(partidaId, rodadaId, pontuacoes) {
  const { data, error } = await cliente().rpc("salvar_rodada", {
    p_partida_id: partidaId,
    p_rodada_id: rodadaId,
    p_pontuacoes: pontuacoes.map((p) => p.toRow()),
  });
  verificar(error);
  return data;
}
```

E `deleteById(rodadaId)` chama `rpc("excluir_rodada", { p_rodada_id: rodadaId })`.

O `estatisticaRepository.js` tem uma função `findPontuacoes({ inicio, fim })` que lê a view `v_pontuacoes` com filtros opcionais:

```js
export async function findPontuacoes({ inicio = null, fim = null } = {}) {
  return buscarTudo(() => {
    let consulta = cliente().from("v_pontuacoes").select(COLUNAS);
    if (inicio) consulta = consulta.gte("data", inicio);
    if (fim) consulta = consulta.lte("data", fim);
    return consulta
      .order("data", { ascending: true })
      .order("partida_id", { ascending: true })
      .order("rodada_numero", { ascending: true })
      .order("id", { ascending: true });
  });
}
```

`gte` = *greater than or equal* (≥); `lte` = *less than or equal* (≤).

### ✅ Checkpoint 6

Teste rápido no `App.jsx` (depois apague):

```jsx
import { findAll } from "./repository/jogadorRepository";
findAll().then((lista) => console.log(lista));
```

No console (F12), aparece um array — vazio, ou com Mariana, João Paulo e Lara se você rodou o `supabase_exemplo.sql`. Cada item é um objeto `Jogador`.

---

## Peça 7 — Services e utilitários

### 7.1 Os services: as regras do negócio

O **service** fica entre a tela e o repository: valida, traduz erros do banco em mensagens humanas e aplica as regras.

`services/jogadorService.js`:

```js
function normalizarNome(nome) {
  const limpo = (nome ?? "").replace(/\s+/g, " ").trim();
  if (!limpo) throw new DadosInvalidosException("Digite o nome do jogador.");
  if (limpo.length > 40) throw new DadosInvalidosException("Use até 40 letras no nome.");
  return limpo;
}

export function listarJogadores() {
  return jogadorRepository.findAll();
}

export async function cadastrarJogador({ nome, carta, cor }) {
  const limpo = normalizarNome(nome);
  try {
    return await jogadorRepository.save({ nome: limpo, carta, cor });
  } catch (e) {
    if (e.code === PG.UNIQUE_VIOLATION) throw new JogadorJaExisteException(limpo);
    throw e;
  }
}
```

Viu como o código `23505` do Postgres vira "Já existe um jogador chamado Mariana"? Complete com:

- `atualizarJogador(id, { nome, carta, cor, ativo })` — mesmo tratamento de nome repetido;
- `excluirJogador(jogador)` — traduz `PG.FOREIGN_KEY_VIOLATION` em `JogadorComPontosException`;
- `proximaCor(jogadores)` — a cor da paleta menos usada;
- `proximaCarta(jogadores)` — a primeira figura que ninguém usa:

```js
export function proximaCarta(jogadores) {
  const usadas = new Set(jogadores.map((j) => j.carta));
  return (APP_CONFIG.CARTAS_AVATAR.find((c) => !usadas.has(c.id)) ?? APP_CONFIG.CARTAS_AVATAR[0]).id;
}
```

`services/partidaService.js` valida antes de salvar:

```js
function validar({ data, jogadorIds }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data ?? "")) throw new DadosInvalidosException("Escolha a data do jogo.");
  if (!jogadorIds || jogadorIds.length < 2) throw new DadosInvalidosException("Escolha pelo menos 2 jogadores.");
}

export async function buscarPartida(id) {
  const partida = await partidaRepository.findById(id);
  if (!partida) throw new NaoEncontradoException("Essa partida não existe ou foi excluída.");
  return partida;
}
```

Complete com `listarPartidas()`, `criarPartida(dados)` (valida + `save`), `atualizarPartida(id, dados)` (valida + `update`, traduzindo `FOREIGN_KEY_VIOLATION`/`NO_DATA_FOUND` em `DadosInvalidosException`) e `excluirPartida(id)`.

🤔 **Validar no front e no banco?** Sim. O front valida para dar uma resposta **rápida e amigável**; o banco valida porque é a **última linha de defesa**.

### 7.2 `services/rodadaService.js`: do formulário para as pontuações

```js
/** Estado inicial do formulário de um jogador (rodada nova ou edição). */
export function formularioInicial(pontuacao) {
  if (!pontuacao) {
    return { modo: "cartas", jogosTexto: "", maoTexto: "", bateu: false, ajuste: "", totalManual: "" };
  }
  return {
    modo: pontuacao.modo,
    jogosTexto: pontuacao.jogosTexto,
    maoTexto: pontuacao.maoTexto,
    bateu: pontuacao.bateu,
    ajuste: pontuacao.ajuste ? String(pontuacao.ajuste) : "",
    totalManual: pontuacao.modo === "total" ? String(pontuacao.total) : "",
  };
}

/** Conta todos os jogadores e decide quem está ganhando. */
export function contarRodada(jogadorIds, formularios) {
  const contagens = {};
  for (const id of jogadorIds) contagens[id] = contarPontuacao(formularios[id]);

  const vencedores = definirVencedores(
    jogadorIds.map((id) => ({ jogadorId: id, total: contagens[id].total, bateu: contagens[id].bateu }))
  );
  return { contagens, vencedores };
}
```

`salvarRodada({ partidaId, rodadaId, jogadores, formularios })`:

1. chama `contarRodada`;
2. se algum jogador tem erro, lança `DadosInvalidosException("Mariana: Linha 2: Não entendi a carta...")`;
3. se mais de um bateu, lança "Só uma pessoa bate por rodada.";
4. monta um `new Pontuacao({...})` por jogador com as parcelas da contagem, `venceu: vencedores.has(j.id)` e os `jogos` já lidos;
5. chama `rodadaRepository.save(partidaId, rodadaId, pontuacoes)`, traduzindo `UNIQUE_VIOLATION` em "Alguém lançou uma rodada ao mesmo tempo. Recarregue a partida e tente de novo."

E `excluirRodada(rodadaId)`. Escreva olhando o arquivo final.

### 7.3 `services/estatisticaService.js`: o placar a partir da view

```js
export async function buscarEstatisticas(periodo, jogadores) {
  const linhas = await estatisticaRepository.findPontuacoes(intervaloDoPeriodo(periodo));
  return calcularEstatisticas(linhas, jogadores);
}
```

`calcularEstatisticas(linhas, jogadores)` é uma **função pura** (sem banco): percorre as linhas uma vez e acumula, por jogador, rodadas, vitórias, pontos, batidas, canastras, pontos na mão e a maior rodada. No fim devolve:

```js
return {
  ranking,          // ordenado por vitórias, depois pontos, depois nome
  jogadores,        // só quem jogou no período
  totais: { partidas, rodadas, canastrasReais, canastras, maiorRodada },
  evolucao,         // [{ data, [jogadorId]: pontosAcumulados }] para o gráfico de linhas
  vitoriasPorMes,   // [{ mes, [jogadorId]: vitorias }] para o gráfico empilhado
};
```

A ordenação do ranking usa o operador `||` como desempate:

```js
.sort((a, b) => b.vitorias - a.vitorias || b.pontos - a.pontos || a.jogador.nome.localeCompare(b.jogador.nome))
```

Se a diferença de vitórias for `0` (empate), o `||` passa para a próxima comparação. Este é o arquivo com a lógica mais longa depois da contagem: leia-o com calma no repositório e reescreva-o entendendo cada acumulador (`Set` para contar partidas distintas, `Map` para o acumulado por dia).

### 7.4 `utils/format.js`: datas e números em pt-BR

```js
const numero = new Intl.NumberFormat("pt-BR");

/** "2026-11-02" -> Date ao meio-dia (evita voltar um dia por causa do fuso) */
export function dataLocal(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d, 12);
}

/** 1225 -> "+1.225", -30 -> "−30", 0 -> "0" */
export function formatPontos(n) {
  if (n > 0) return `+${numero.format(n)}`;
  if (n < 0) return `−${numero.format(Math.abs(n))}`;
  return "0";
}

/** "1 vitória", "2 vitórias" */
export function plural(n, singular, pluralTexto = `${singular}s`) {
  return `${numero.format(n)} ${n === 1 ? singular : pluralTexto}`;
}
```

⚠️ **Erro comum:** `new Date("2026-11-02")` é interpretado em UTC; no Brasil (UTC−3) vira **1º de novembro às 21h**! Por isso `dataLocal` monta a data pelas partes, ao meio-dia.

Complete com `MESES` (exportado), `hojeIso()`, `formatData` ("02/11/2026"), `formatDiaMes` ("02/11"), `formatDataExtensa` ("segunda, 2 de novembro de 2026"), `formatMesAno` ("novembro de 2026"), `formatMesCurto` ("nov/26"), `formatNumero` e `formatPercentual` (0.5 → "50%").

### 7.5 `utils/periodo.js`: o filtro de período

O placar pode ser filtrado por **Todo o tempo**, **Mês**, **Ano** ou **Entre datas**, e o filtro fica na URL (`?periodo=mes&mes=2026-11`):

```js
export const TIPOS_PERIODO = [
  { id: "tudo", nome: "Todo o tempo" },
  { id: "mes", nome: "Mês" },
  { id: "ano", nome: "Ano" },
  { id: "intervalo", nome: "Entre datas" },
];

export function periodoPadrao() {
  return { tipo: "mes", mes: hojeIso().slice(0, 7), ano: hojeIso().slice(0, 4), inicio: "", fim: "" };
}
```

As outras funções:

- `periodoDaUrl(params)`: lê os parâmetros da URL **validando** cada um com regex (um link malformado cai no padrão);
- `periodoParaUrl(periodo)`: o caminho inverso, só com o que importa para o tipo;
- `intervaloDoPeriodo(periodo)`: transforma em `{ inicio, fim }` no formato `AAAA-MM-DD` (para `mes`, calcula o último dia com `new Date(ano, mes, 0).getDate()`);
- `descreverPeriodo(periodo)`: "novembro de 2026", "2026", "de 01/11/2026 a 15/11/2026", "todo o tempo".

### ✅ Checkpoint 7

Teste no `App.jsx` (depois apague):

```jsx
import { listarJogadores, cadastrarJogador } from "./services/jogadorService";
cadastrarJogador({ nome: "Teste", carta: "dama-copas", cor: "#e2b544" })
  .then(() => cadastrarJogador({ nome: " teste ", carta: "dama-copas", cor: "#e2b544" }))
  .catch((e) => console.log(e.name, e.message));
```

O console mostra `JogadorJaExisteException Já existe um jogador chamado "teste".` — o índice único do banco funcionou e o service traduziu o erro. Apague o jogador "Teste" no Table Editor do Supabase.

---

## Peça 8 — O hook `useCarregar` e seus filhos

Toda página precisa carregar dados e lidar com três estados: **carregando**, **erro** e **pronto**. Em vez de repetir isso em cada página, criamos um **hook personalizado**.

> **Hook personalizado** é uma função `useAlgo` que usa outros hooks. Serve para reaproveitar lógica com estado entre componentes.

`hooks/useCarregar.js`:

```js
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseConfigurado } from "../config/supabaseClient";

export default function useCarregar(buscar, valorInicial) {
  const [estado, setEstado] = useState({
    dados: valorInicial,
    carregando: supabaseConfigurado,
    erro: null,
  });
  const contador = useRef(0);
```

- **`useState`** guarda um valor que, ao mudar (com o `set...`), faz a tela **redesenhar**.
- **`useRef`** guarda um valor que **não** redesenha ao mudar — perfeito para um contador interno.

```js
  const executar = useCallback(async () => {
    if (!supabaseConfigurado) return;
    const minha = ++contador.current;
    setEstado((e) => ({ ...e, carregando: true }));
    try {
      const dados = await buscar();
      if (minha === contador.current) setEstado({ dados, carregando: false, erro: null });
    } catch (erro) {
      if (minha === contador.current) setEstado((e) => ({ ...e, carregando: false, erro }));
    }
  }, [buscar]);
```

🤔 **Para que o `contador`?** Imagine: você escolhe "novembro", a busca começa; antes de responder, troca para "outubro". Se a resposta de novembro chegasse **depois**, ela sobrescreveria outubro! Cada busca pega um "número de senha" (`minha`); só a última senha pode atualizar a tela. Isso evita uma **condição de corrida**.

```js
  useEffect(() => {
    executar();
    return () => {
      contador.current++;
    };
  }, [executar]);

  const setDados = useCallback((atualizar) => {
    setEstado((e) => ({ ...e, dados: typeof atualizar === "function" ? atualizar(e.dados) : atualizar }));
  }, []);

  return { ...estado, recarregar: executar, setDados };
}
```

- **`useEffect`** roda depois de desenhar, e de novo quando `executar` muda. A função devolvida é a **limpeza**: ao sair da tela, incrementa o contador e invalida respostas atrasadas.
- **`useCallback`** guarda a mesma função entre renderizações. Isso importa porque `executar` está na lista de dependências do efeito: se fosse uma função nova a cada desenho, o efeito rodaria em loop infinito!

⚠️ **Erro comum:** passar para `useCarregar` uma função criada direto no componente (`useCarregar(() => buscarPartida(id))`). Ela é nova a cada render → busca infinita. Envolva-a em `useCallback`, como os hooks abaixo fazem.

### Os hooks "filhos"

```js
// hooks/usePartidas.js
export default function usePartidas() {
  const { dados: partidas, carregando, erro, recarregar } = useCarregar(listarPartidas, []);
  return { partidas, carregando, erro, recarregar };
}
```

```js
// hooks/usePartida.js
export default function usePartida(id) {
  const buscar = useCallback(() => (id ? buscarPartida(id) : Promise.resolve(null)), [id]);
  const { dados: partida, carregando, erro, recarregar } = useCarregar(buscar, null);
  return { partida, carregando, erro, recarregar };
}
```

`hooks/useJogadores.js` carrega a lista e oferece `cadastrar`, `atualizar` e `excluir` que **atualizam a lista na tela sem buscar tudo de novo**:

```js
export default function useJogadores() {
  const { dados: jogadores, carregando, erro, recarregar, setDados } = useCarregar(listarJogadores, []);

  const porId = useMemo(() => new Map(jogadores.map((j) => [j.id, j])), [jogadores]);
  const ordenar = (lista) => [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const cadastrar = useCallback(
    async (dados) => {
      const novo = await cadastrarJogador(dados);
      setDados((lista) => ordenar([...lista, novo]));
      return novo;
    },
    [setDados]
  );
  // atualizar: lista.map trocando o atualizado; excluir: lista.filter removendo

  return { jogadores, porId, carregando, erro, recarregar, cadastrar, atualizar, excluir };
}
```

`porId` é um **`Map`** de id → jogador: todas as telas que mostram pontuações (que só têm o `jogadorId`) usam `porId.get(id)` para achar nome, figura e cor.

`hooks/useEstatisticas.js` espera os jogadores carregarem antes de buscar:

```js
const VAZIO = calcularEstatisticas([], []);

export default function useEstatisticas(periodo, jogadores, jogadoresCarregando) {
  const { tipo, mes, ano, inicio, fim } = periodo;

  const buscar = useCallback(async () => {
    if (jogadoresCarregando) return VAZIO;
    return buscarEstatisticas({ tipo, mes, ano, inicio, fim }, jogadores);
  }, [tipo, mes, ano, inicio, fim, jogadores, jogadoresCarregando]);

  const { dados, carregando, erro, recarregar } = useCarregar(buscar, VAZIO);
  return { estatisticas: dados, carregando: carregando || jogadoresCarregando, erro, recarregar };
}
```

O `usePeriodo` fica para a Peça 15.

### ✅ Checkpoint 8

No `App.jsx` (provisório):

```jsx
import useJogadores from "./hooks/useJogadores";

export default function App() {
  const { jogadores, carregando } = useJogadores();
  if (carregando) return <p className="carregando">Embaralhando...</p>;
  return <ul>{jogadores.map((j) => <li key={j.id}>{j.nome}</li>)}</ul>;
}
```

Aparece "Embaralhando..." por um instante e depois os nomes dos jogadores do banco. (`key` é obrigatório em listas: é como o React sabe qual item é qual.)

---

## Peça 9 — Layout, rotas, Aviso, EstadoVazio e 404

### 9.1 `Aviso`: mensagens de erro, aviso e sucesso

```jsx
import { LuCircleCheck, LuCircleAlert, LuTriangleAlert } from "react-icons/lu";
import { supabaseConfigurado } from "../../config/supabaseClient";
import "./Aviso.css";

const ICONES = { erro: LuCircleAlert, aviso: LuTriangleAlert, sucesso: LuCircleCheck };

function Aviso({ tipo = "erro", children, acao = null }) {
  const Icone = ICONES[tipo];
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === "erro" ? "alert" : "status"}>
      <Icone aria-hidden="true" />
      <div className="aviso__texto">{children}</div>
      {acao}
    </div>
  );
}
```

- **Props** são os parâmetros do componente; `children` é o conteúdo entre as tags: `<Aviso>texto aqui</Aviso>`.
- `const Icone = ICONES[tipo]` guarda um **componente** numa variável; com letra maiúscula, o JSX o desenha como `<Icone />`.
- `role="alert"` faz o leitor de tela anunciar o erro na hora.

No mesmo arquivo, o aviso que aparece em todas as páginas quando o `.env.local` não foi preenchido:

```jsx
export function AvisoSupabase() {
  if (supabaseConfigurado) return null;
  return (
    <Aviso tipo="aviso">
      Supabase não configurado: preencha <code>VITE_SUPABASE_URL</code> e{" "}
      <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> no <code>.env.local</code>, rode o{" "}
      <code>supabase_buraco.sql</code> no SQL Editor e reinicie o <code>npm run dev</code> (veja o README).
    </Aviso>
  );
}

export default Aviso;
```

Um componente que devolve `null` não desenha nada.

### 9.2 `EstadoVazio`: a tela vazia com o Coringa

```jsx
import jokerSaltando from "../../assets/images/joker-saltando.webp";
import "./EstadoVazio.css";

function EstadoVazio({ titulo, children, acao = null, imagem = jokerSaltando }) {
  return (
    <div className="vazio">
      <img src={imagem} alt="" className="vazio__imagem" />
      <div className="vazio__texto">
        <h2>{titulo}</h2>
        {children && <p>{children}</p>}
        {acao && <div className="vazio__acao">{acao}</div>}
      </div>
    </div>
  );
}
```

Importar uma imagem (`import x from "...webp"`) faz o Vite cuidar do caminho final dela. `alt=""` marca a imagem como decorativa. `{children && <p>...</p>}` = "se houver children, desenhe o parágrafo".

### 9.3 `Layout`: topo, menu e rodapé

```jsx
import { NavLink, Link } from "react-router-dom";
import "./Layout.css";

const LINKS = [
  { to: "/", nome: "Início", fim: true },
  { to: "/partidas", nome: "Partidas" },
  { to: "/jogadores", nome: "Jogadores" },
  { to: "/placar", nome: "Placar" },
  { to: "/estatisticas", nome: "Estatísticas" },
];

function Layout({ children }) {
  return (
    <div className="layout">
      <a href="#conteudo" className="pular">Pular para o conteúdo</a>

      <header className="topo">
        <div className="topo__faixa">
          <Link to="/" className="marca" aria-label="Caderninho do Buraco: início">
            <span className="marca__naipes" aria-hidden="true">
              <span>♠</span><span className="vermelho">♥</span><span>♣</span><span className="vermelho">♦</span>
            </span>
            <span className="marca__nome">Caderninho do Buraco</span>
          </Link>

          <nav className="menu" aria-label="Principal">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.fim} className="menu__link">{l.nome}</NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="conteudo">{children}</main>

      <footer className="rodape">
        <p>Caderninho do Buraco, feito com React, Vite, Supabase e Recharts. Ilustrações das cartas: Freepik.</p>
      </footer>
    </div>
  );
}

export default Layout;
```

- `Link` troca de página **sem recarregar** o site (diferente de `<a href>`).
- `NavLink` sabe se está ativo e ganha a classe `active` + `aria-current="page"`. O `end` em "/" evita que "Início" fique ativo em todas as páginas.
- O link **"Pular para o conteúdo"** é escondido e aparece com Tab, para quem navega pelo teclado. No `Layout.css`, esconda-o com `transform: translateY(-200%)` e mostre em `.pular:focus`.
- A `.marca__nome` usa `--fonte-letreiro` (Cinzel Decorative) — o "letreiro de cassino".

### 9.4 `NotFound` e a novidade do React 19: `<title>` em qualquer lugar

```jsx
import { Link } from "react-router-dom";
import jokerBobo from "../assets/images/joker-bobo.webp";
import EstadoVazio from "../components/EstadoVazio/EstadoVazio";

function NotFound() {
  return (
    <div className="conteudo">
      <title>Página não encontrada - Caderninho do Buraco</title>
      <EstadoVazio
        imagem={jokerBobo}
        titulo="Essa carta não está no baralho"
        acao={<Link className="botao" to="/">Voltar para a mesa</Link>}
      >
        O endereço não existe. Confira o link ou volte para o início.
      </EstadoVazio>
    </div>
  );
}

export default NotFound;
```

🤔 **Um `<title>` dentro do componente?** No **React 19**, as tags `<title>` e `<meta>` escritas em qualquer componente são levadas automaticamente para o `<head>`. Cada página define o título da aba sem precisar de biblioteca extra. Todas as páginas deste projeto fazem isso.

### 9.5 `App.jsx`: as rotas

Crie páginas provisórias (`export default function Jogadores() { return <h1>Jogadores</h1>; }`) em `src/pages/` para `Home`, `Jogadores`, `Partidas`, `PartidaForm`, `PartidaDetalhe`, `RodadaEditor`, `Placar` e `Estatisticas`. Depois:

```jsx
import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import Home from "./pages/Home";
// ...importe as demais páginas (menos Estatisticas)

// O dashboard carrega o Recharts: fica num arquivo à parte, baixado só quando abre
const Estatisticas = lazy(() => import("./pages/Estatisticas"));

function VoltarAoTopo() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <Layout>
      <VoltarAoTopo />
      <Suspense fallback={<p className="conteudo carregando">Embaralhando...</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jogadores" element={<Jogadores />} />
          <Route path="/partidas" element={<Partidas />} />
          <Route path="/partidas/nova" element={<PartidaForm />} />
          <Route path="/partidas/:id" element={<PartidaDetalhe />} />
          <Route path="/partidas/:id/editar" element={<PartidaForm />} />
          <Route path="/partidas/:id/rodadas/nova" element={<RodadaEditor />} />
          <Route path="/partidas/:id/rodadas/:rodadaId" element={<RodadaEditor />} />
          <Route path="/placar" element={<Placar />} />
          <Route path="/estatisticas" element={<Estatisticas />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default App;
```

- Uma **rota** liga um endereço a um componente. `:id` e `:rodadaId` são **parâmetros** lidos com `useParams()`.
- O **mesmo componente** atende duas rotas: `PartidaForm` serve para nova e para editar; `RodadaEditor` para lançar e editar. Ele descobre o modo vendo se há `id`/`rodadaId`.
- `*` pega qualquer endereço desconhecido.
- **`lazy` + `Suspense`**: o Recharts é pesado. Com `lazy`, a página de Estatísticas vira um arquivo separado, baixado só quando alguém a abre. Enquanto baixa, o `Suspense` mostra o `fallback`.
- Aqui o `Layout` recebe as rotas como `children` (outra forma de fazer layout, sem `<Outlet>`).

### ✅ Checkpoint 9

O topo verde com "♠♥♣♦ Caderninho do Buraco" e o menu aparecem em todas as páginas. Clique nos itens: o título provisório muda e o item ativo fica destacado. `/qualquer-coisa` mostra o Bobo da corte e "Essa carta não está no baralho". A aba do navegador mostra o título da página.

---

## Peça 10 — As peças visuais: `Carta` e `JogadorAvatar`

### 10.1 `Carta`: um baralho desenhado em CSS

Só o Coringa usa ilustração; as outras cartas são feitas com HTML + CSS (índices nos cantos e o naipe no centro).

```jsx
import jokerImagem from "../../assets/images/joker-carta.webp";
import { NAIPES } from "../../services/contagemService";
import "./Carta.css";

const NOMES = { A: "Ás", J: "Valete", Q: "Dama", K: "Rei", JOKER: "Coringa" };

/** "Ás de copas", "7", "Coringa", "2 (curinga)" — para leitores de tela. */
export function nomeDaCarta(valor, naipe, curinga) {
  if (valor === "JOKER") return "Coringa";
  const base = NOMES[valor] ?? valor;
  const comNaipe = naipe ? `${base} de ${NAIPES[naipe].nome}` : base;
  return curinga ? `${comNaipe} (curinga)` : comNaipe;
}
```

O componente monta as classes e decide a acessibilidade:

```jsx
function Carta({ valor, naipe = null, curinga = false, tamanho = "media", className = "", style, decorativa = false }) {
  const n = naipe ? NAIPES[naipe] : null;
  const classes = [
    "carta",
    `carta--${tamanho}`,
    n?.vermelho ? "carta--vermelha" : "",
    valor === "JOKER" ? "carta--joker" : "",
    curinga ? "carta--curinga" : "",
    className,
  ].filter(Boolean).join(" ");

  const acessibilidade = decorativa
    ? { "aria-hidden": true }
    : { role: "img", "aria-label": nomeDaCarta(valor, naipe, curinga) };
```

🤔 **`decorativa`?** Quando a carta é só enfeite (o leque da Home), ela some para o leitor de tela. Quando carrega informação (as cartas lidas de um jogo), ela vira uma "imagem" com nome: "Ás de copas".

O desenho:

```jsx
  if (valor === "JOKER") {
    return (
      <span className={classes} style={style} {...acessibilidade}>
        <img src={jokerImagem} alt="" draggable="false" />
      </span>
    );
  }

  const figura = valor === "J" || valor === "Q" || valor === "K";
  const indice = (<><b>{valor}</b>{n && <i>{n.simbolo}</i>}</>);

  return (
    <span className={classes} style={style} {...acessibilidade}>
      <span className="carta__canto carta__canto--topo">{indice}</span>
      <span className={`carta__centro${figura || !n ? " carta__centro--letra" : ""}`}>
        {figura || !n ? valor : n.simbolo}
      </span>
      <span className="carta__canto carta__canto--base">{indice}</span>
      {curinga && <span className="carta__estrela">★</span>}
    </span>
  );
}

export default Carta;
```

`{...acessibilidade}` espalha os atributos do objeto no elemento. No `Carta.css`: `.carta` com fundo `--marfim`, `border-radius: var(--raio-carta)` e `font-size` diferente por tamanho (`--mini`, `--pequena`, `--media`, `--grande`) — como tudo dentro está em `em`, a carta inteira escala junto; `.carta--vermelha` pinta com `--naipe-vermelho`; `.carta__canto--base` gira 180°.

### 10.2 `JogadorAvatar`

Primeiro, `JogadorAvatar/imagens.js` importa as 10 figuras e as mapeia pelo id do `appConfig`:

```js
import damaCopas from "../../assets/images/dama-copas.webp";
// ...importe as outras 9

const IMAGENS = {
  "dama-copas": damaCopas,
  // ...
};

export function imagemDaCarta(id) {
  return IMAGENS[id] ?? damaCopas;
}
```

O componente usa uma **variável CSS inline** para a cor do jogador:

```jsx
function JogadorAvatar({ jogador, tamanho = "media", mostrarNome = false, className = "" }) {
  if (!jogador) return null;
  return (
    <span className={`avatar avatar--${tamanho} ${className}`} style={{ "--cor-jogador": jogador.cor }}>
      <span className="avatar__carta">
        <img src={imagemDaCarta(jogador.carta)} alt="" draggable="false" />
      </span>
      {mostrarNome && <span className="avatar__nome">{jogador.nome}</span>}
    </span>
  );
}
```

No CSS, `.avatar__carta { border: 2px solid var(--cor-jogador); }`. Passar dados para o CSS via variável é mais limpo do que montar estilos inteiros em JavaScript.

### ✅ Checkpoint 10

No `App.jsx` (provisório), desenhe `<Carta valor="A" naipe="copas" />`, `<Carta valor="K" naipe="espadas" />`, `<Carta valor="2" naipe="ouros" curinga />` e `<Carta valor="JOKER" />`: você vê um Ás de copas vermelho, um Rei preto, um 2 com estrela e o Coringa ilustrado.

---

## Peça 11 — Página Jogadores

A página tem três componentes no mesmo arquivo: `EscolhaVisual`, `LinhaJogador` e `Jogadores`.

### 11.1 `EscolhaVisual`: radios que são figuras

```jsx
function EscolhaVisual({ carta, cor, onChange, prefixo }) {
  return (
    <>
      <fieldset className="campo">
        <legend>Figura</legend>
        <div className="escolha-figura">
          {APP_CONFIG.CARTAS_AVATAR.map((c) => (
            <label key={c.id} className="escolha-figura__opcao" title={c.nome}>
              <input type="radio" name={`${prefixo}-carta`} value={c.id}
                checked={carta === c.id} onChange={() => onChange({ carta: c.id })} />
              <img src={imagemDaCarta(c.id)} alt={c.nome} />
            </label>
          ))}
        </div>
      </fieldset>
      {/* fieldset "Cor nos gráficos": um radio por cor de CORES_JOGADOR,
          com style={{ "--cor": c }} e o hex num <span className="visualmente-oculto"> */}
    </>
  );
}
```

O `<input type="radio">` fica visualmente escondido no CSS e a imagem ao lado ganha uma borda quando marcado (`input:checked + img`). Continua acessível pelo teclado (setas) porque é um radio de verdade. O `prefixo` garante que o `name` dos radios de cada formulário seja diferente.

Repare que `onChange` recebe só **o que mudou** (`{ carta }` ou `{ cor }`) — o pai mistura com o resto: `setForm({ ...form, ...m })`.

### 11.2 `LinhaJogador`: uma linha que vira formulário

Cada linha tem seu **próprio estado** (`editando`, `form`, `erro`, `salvando`):

```jsx
function LinhaJogador({ jogador, onAtualizar, onExcluir }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState(null);
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const abrir = () => {
    setForm({ nome: jogador.nome, carta: jogador.carta, cor: jogador.cor });
    setErro(null);
    setEditando(true);
  };

  const salvar = async (e) => {
    e.preventDefault();
    setSalvando(true);
    try {
      await onAtualizar(jogador.id, { ...form, ativo: jogador.ativo });
      setEditando(false);
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  };
```

- `e.preventDefault()` impede o navegador de recarregar a página ao enviar o form.
- `try / catch / finally`: o `finally` roda sempre, dando certo ou não — ideal para desligar o "salvando".
- As mensagens de erro vêm prontas das exceptions dos services ("Já existe um jogador chamado...").

Mais duas ações:

```jsx
  const alternarAtivo = async () => {
    setErro(null);
    try {
      await onAtualizar(jogador.id, { carta: jogador.carta, cor: jogador.cor, ativo: !jogador.ativo });
    } catch (err) {
      setErro(err.message);
    }
  };

  const excluir = async () => {
    if (!window.confirm(`Excluir ${jogador.nome}? Isso não pode ser desfeito.`)) return;
    setErro(null);
    try {
      await onExcluir(jogador);
    } catch (err) {
      setErro(err.message);   // ex.: "Mariana já tem pontos lançados. Em vez de excluir, desative o jogador."
    }
  };
```

Se `editando`, devolve um `<form onSubmit={salvar}>` com o campo Nome (`autoFocus`, `maxLength={40}`), a `EscolhaVisual` e os botões Salvar/Cancelar. Senão, devolve a linha:

```jsx
  return (
    <li className={`jogador${jogador.ativo ? "" : " jogador--inativo"}`}>
      <JogadorAvatar jogador={jogador} tamanho="grande" />
      <div className="jogador__dados">
        <span className="manuscrito jogador__nome">{jogador.nome}</span>
        {!jogador.ativo && <small>Desativado: não aparece nas partidas novas.</small>}
        {erro && <small className="jogador__erro">{erro}</small>}
      </div>
      <div className="jogador__acoes">
        <button type="button" className="botao botao--tinta botao--pequeno" onClick={abrir}>
          <LuPencil aria-hidden="true" /> Editar
        </button>
        <button type="button" className="botao botao--tinta botao--pequeno" onClick={alternarAtivo}>
          {jogador.ativo ? "Desativar" : "Ativar"}
        </button>
        <button type="button" className="botao botao--perigo botao--icone" onClick={excluir} aria-label={`Excluir ${jogador.nome}`}>
          <LuTrash2 aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
```

`aria-label` dá nome ao botão que só tem ícone (lixeira).

### 11.3 `Jogadores`: a página

```jsx
function Jogadores() {
  const { jogadores, carregando, erro, cadastrar, atualizar, excluir } = useJogadores();
  const [form, setForm] = useState({ nome: "", carta: null, cor: null });
  const [mensagem, setMensagem] = useState(null);
  const [salvando, setSalvando] = useState(false);

  // Enquanto a pessoa não escolhe, sugere uma figura e uma cor que ninguém usa
  const carta = form.carta ?? proximaCarta(jogadores);
  const cor = form.cor ?? proximaCor(jogadores);

  const enviar = async (e) => {
    e.preventDefault();
    setSalvando(true);
    setMensagem(null);
    try {
      const novo = await cadastrar({ nome: form.nome, carta, cor });
      setMensagem({ tipo: "sucesso", texto: `${novo.nome} entrou na mesa.` });
      setForm({ nome: "", carta: null, cor: null });
    } catch (err) {
      setMensagem({ tipo: "erro", texto: err.message });
    } finally {
      setSalvando(false);
    }
  };
```

🤔 **`form.carta ?? proximaCarta(...)`**: `null` no estado significa "a pessoa ainda não escolheu". Enquanto for `null`, a sugestão é calculada a cada render (e se adapta quando os jogadores carregam). É um **valor derivado**, não precisa de outro estado.

O JSX: `<title>`, `<AvisoSupabase />`, o `cabecalho-pagina`, e duas colunas: o `<form className="painel jogadores__novo">` (Nome `required`, `EscolhaVisual` com `prefixo="novo"`, `<Aviso tipo={mensagem.tipo}>`, botão desabilitado com `disabled={salvando || !supabaseConfigurado}`) e a lista:

```jsx
<section className="jogadores__lista" aria-label="Jogadores cadastrados">
  {erro && <Aviso>Não foi possível carregar os jogadores. {erro.message}</Aviso>}
  {carregando && <p className="carregando">Embaralhando...</p>}
  {!carregando && jogadores.length === 0 && !erro && (
    <EstadoVazio titulo="Mesa vazia">Cadastre quem joga com vocês. Com dois jogadores já dá para começar.</EstadoVazio>
  )}
  {jogadores.length > 0 && (
    <ul className="folha jogadores__folha">
      {jogadores.map((j) => (
        <LinhaJogador key={j.id} jogador={j} onAtualizar={atualizar} onExcluir={excluir} />
      ))}
    </ul>
  )}
</section>
```

### ✅ Checkpoint 11

Em `/jogadores`: cadastre "Ana" — ela aparece na folha com uma figura e cor sugeridas. Cadastre " ana " — aparece o erro de nome repetido. Edite, desative e reative. Confira no Table Editor do Supabase que os dados estão lá.

---

## Peça 12 — Partidas e Nova/Editar partida

### 12.1 `Partidas`: os dias de jogo, mês a mês

Uma função agrupa as partidas por mês mantendo a ordem:

```jsx
function porMes(partidas) {
  const grupos = new Map();
  for (const p of partidas) {
    const mes = p.data.slice(0, 7);
    if (!grupos.has(mes)) grupos.set(mes, []);
    grupos.get(mes).push(p);
  }
  return [...grupos.entries()];
}
```

Um `Map` lembra a ordem de inserção — por isso os meses saem do mais novo para o mais antigo, como as partidas.

```jsx
const DIA_SEMANA = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });

function Partidas() {
  const { partidas, carregando, erro } = usePartidas();
  const { porId } = useJogadores();
```

O JSX: cabeçalho com o botão "Nova partida" (`<Link className="botao" to="/partidas/nova">`), `Aviso` de erro, "Embaralhando...", `EstadoVazio` quando não há partidas, e:

```jsx
{porMes(partidas).map(([mes, lista]) => (
  <section key={mes} className="partidas-mes" aria-labelledby={`mes-${mes}`}>
    <h2 id={`mes-${mes}`}>{formatMesAno(mes)}</h2>
    <ul className="partidas-lista">
      {lista.map((p) => {
        const d = dataLocal(p.data);
        const vitorias = p.vitorias;
        const totais = p.totais;
        const ordem = [...p.jogadorIds].sort((a, b) => vitorias[b] - vitorias[a] || totais[b] - totais[a]);
        return (
          <li key={p.id}>
            <Link to={`/partidas/${p.id}`} className="partida-item">
              <span className="partida-item__dia" aria-hidden="true">
                <b>{d.getDate()}</b>
                <span>{DIA_SEMANA.format(d).replace(".", "")}</span>
              </span>
              {/* corpo: plural(p.rodadas.length, "rodada"), local, e cada jogador em `ordem`
                  com <JogadorAvatar ... mostrarNome /> e "2 vitórias, 450 pts" */}
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
))}
```

Os getters `vitorias` e `totais` do modelo `Partida` (Peça 6) trabalham aqui. `[...p.jogadorIds].sort(...)` copia antes de ordenar — `sort` altera o array original, e nunca devemos alterar dados que vieram de props ou estado.

### 12.2 `PartidaForm`: um formulário, dois modos

```jsx
function PartidaForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const { jogadores, carregando, erro: erroJogadores } = useJogadores();
  const { partida } = usePartida(editando ? id : null);

  const [form, setForm] = useState({ data: hojeIso(), local: "", observacao: "", jogadorIds: [] });
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);

  // Na edição, preenche com a partida carregada
  useEffect(() => {
    if (editando && partida) {
      setForm({ data: partida.data, local: partida.local ?? "", observacao: partida.observacao ?? "", jogadorIds: partida.jogadorIds });
    }
  }, [editando, partida]);
```

Na criação, `usePartida(null)` não busca nada. Na edição, quando a partida chega, o efeito preenche o formulário.

A escolha dos jogadores guarda a **ordem** em que foram tocados (vira a ordem das folhas na rodada):

```jsx
  const disponiveis = jogadores.filter((j) => j.ativo || form.jogadorIds.includes(j.id));

  const alternar = (jogadorId) =>
    setForm((f) => ({
      ...f,
      jogadorIds: f.jogadorIds.includes(jogadorId)
        ? f.jogadorIds.filter((x) => x !== jogadorId)
        : [...f.jogadorIds, jogadorId],
    }));
```

O envio navega para a partida passando uma **mensagem pelo estado da navegação**:

```jsx
  const enviar = async (e) => {
    e.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      if (editando) {
        await atualizarPartida(id, form);
        navigate(`/partidas/${id}`, { state: { mensagem: "Partida atualizada." } });
      } else {
        const novoId = await criarPartida(form);
        navigate(`/partidas/${novoId}`, { state: { mensagem: "Partida criada. Agora é só lançar a primeira rodada." } });
      }
    } catch (err) {
      setErro(err.message);
      setSalvando(false);
    }
  };
```

Se ainda não há 2 jogadores, a página mostra um `EstadoVazio` "Faltam jogadores na mesa" com link para `/jogadores`. Senão, o formulário (`conteudo conteudo--estreito`): campos **Data do jogo** (`type="date"`), **Local (opcional)** (`maxLength={80}`), o `fieldset` "Quem está na mesa" e **Observação** (`maxLength={500}`). Cada jogador é um checkbox com avatar e, se escolhido, a posição:

```jsx
{disponiveis.map((j) => {
  const posicao = form.jogadorIds.indexOf(j.id);
  return (
    <label key={j.id} className="partida-form__jogador">
      <input type="checkbox" checked={posicao >= 0} onChange={() => alternar(j.id)} />
      <JogadorAvatar jogador={j} mostrarNome />
      {posicao >= 0 && <span className="partida-form__ordem">{posicao + 1}</span>}
    </label>
  );
})}
```

O botão fica desabilitado com menos de 2 jogadores: `disabled={salvando || form.jogadorIds.length < 2 || !supabaseConfigurado}`.

### ✅ Checkpoint 12

Em `/partidas/nova`, escolha 2 jogadores (os números 1 e 2 aparecem na ordem dos toques) e crie. Você é levado para `/partidas/<id>` (ainda a página provisória). Volte a `/partidas`: a partida aparece agrupada no mês, com "0 rodadas".

---

## Peça 13 — Detalhe da partida e a folha de cada rodada

### 13.1 `RodadaFolha`: a rodada como uma folha do caderninho

Uma função escreve a conta por extenso:

```jsx
/** "mesa 125 + canastras 200 + batida 100 − mão 30 = 395" */
function contaEscrita(p) {
  const partes = [`mesa ${formatNumero(p.pontosCartas)}`];
  const somar = (nome, valor) => {
    if (valor > 0) partes.push(`+ ${nome} ${formatNumero(valor)}`);
    if (valor < 0) partes.push(`− ${nome} ${formatNumero(Math.abs(valor))}`);
  };
  somar("canastras", p.pontosCanastras);
  somar("batida", p.pontosBatida);
  const maoEmCartas = p.maoTexto && !/^\s*[-−]?\d+\s*$/.test(p.maoTexto);
  somar(maoEmCartas ? `mão (${p.maoTexto})` : "mão", p.pontosMao);
  somar("acertos", p.ajuste);
  return `${partes.join(" ")} = ${formatNumero(p.total)}`;
}
```

Um componente interno `DetalheDaMesa({ p })` desenha os jogos lidos — lembra da coluna `jogos` em JSON? Ela já tem as cartas e os curingas, então basta desenhar:

```jsx
{p.jogos.map((jogo, i) => (
  <div key={i} className="rodada__jogo">
    <span className="rodada__cartas">
      {jogo.cartas.map((c, j) => (
        <Carta key={j} valor={c.valor} naipe={jogo.naipe} curinga={c.curinga && c.valor !== "JOKER"} tamanho="mini" />
      ))}
    </span>
    {jogo.tipo !== "jogo" && <span className={`selo selo--${jogo.tipo}`}>{textoDoSelo(jogo.tipo)}</span>}
    <b>{jogo.pontos}</b>
  </div>
))}
<p className="rodada__conta">{contaEscrita(p)}</p>
```

(Se `p.modo === "total"`, mostra só "Lançado só o total.")

`textoDoSelo` vem de `MaoEditor/tiposDeJogo.js`:

```js
export const TIPOS_DE_JOGO = {
  jogo: { nome: "Jogo", bonus: 0 },
  limpa: { nome: "Canastra limpa", bonus: REGRAS.CANASTRA_LIMPA },
  suja: { nome: "Canastra suja", bonus: REGRAS.CANASTRA_SUJA },
  real: { nome: "Canastra real", bonus: REGRAS.CANASTRA_REAL },
};

export function textoDoSelo(tipo) {
  const t = TIPOS_DE_JOGO[tipo];
  return t.bonus ? `${t.nome} +${formatNumero(t.bonus)}` : t.nome;
}
```

A folha em si ordena os jogadores por total e usa **`<details>`/`<summary>`** — um "acordeão" nativo do HTML, acessível e sem JavaScript:

```jsx
function RodadaFolha({ rodada, partidaId, jogadoresPorId, onExcluir, excluindo = false }) {
  const linhas = [...rodada.pontuacoes].sort((a, b) => b.total - a.total);

  return (
    <article className="folha folha--espiral rodada" aria-labelledby={`rodada-${rodada.id}`}>
      <header className="rodada__topo">
        <h3 id={`rodada-${rodada.id}`} className="manuscrito">Rodada {rodada.numero}</h3>
        <div className="rodada__acoes">
          <Link className="botao botao--tinta botao--pequeno" to={`/partidas/${partidaId}/rodadas/${rodada.id}`}>
            <LuPencil aria-hidden="true" /> Editar
          </Link>
          <button type="button" className="botao botao--perigo botao--icone" onClick={() => onExcluir(rodada)}
            disabled={excluindo} aria-label={`Excluir a rodada ${rodada.numero}`}>
            <LuTrash2 aria-hidden="true" />
          </button>
        </div>
      </header>

      <ol className="rodada__linhas">
        {linhas.map((p) => (
          <li key={p.jogadorId} className={p.venceu ? "rodada__linha--venceu" : ""}>
            <details>
              <summary>
                <JogadorAvatar jogador={jogadoresPorId.get(p.jogadorId)} tamanho="pequena" mostrarNome />
                <span className="rodada__pontos"><b>{formatNumero(p.total)}</b> pontos</span>
                <span className="rodada__selos">
                  {p.bateu && <span className="selo selo--bateu">bateu</span>}
                  {p.venceu && <span className="selo selo--venceu">ganhou a rodada</span>}
                </span>
              </summary>
              <DetalheDaMesa p={p} />
            </details>
          </li>
        ))}
      </ol>
    </article>
  );
}
```

O componente não sabe excluir: recebe `onExcluir` do pai. É o padrão "**dados descem por props, eventos sobem por callbacks**".

### 13.2 `PartidaDetalhe`

```jsx
function PartidaDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { partida, carregando, erro, recarregar } = usePartida(id);
  const { porId } = useJogadores();
  const [mensagem, setMensagem] = useState(location.state?.mensagem ?? null);
  const [erroAcao, setErroAcao] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
```

`location.state?.mensagem` lê a mensagem que o `PartidaForm` mandou pelo `navigate` (Peça 12).

Os estados especiais vêm primeiro:

```jsx
  if (erro instanceof NaoEncontradoException) {
    return (
      <div className="conteudo">
        <EstadoVazio titulo="Partida não encontrada" acao={<Link className="botao" to="/partidas">Ver as partidas</Link>}>
          {erro.message}
        </EstadoVazio>
      </div>
    );
  }

  if (!partida) {
    return (
      <div className="conteudo">
        <AvisoSupabase />
        {erro && <Aviso>Não foi possível carregar a partida. {erro.message}</Aviso>}
        {carregando && <p className="carregando">Embaralhando...</p>}
      </div>
    );
  }
```

Aqui o `instanceof` da Peça 6 faz sentido: "não existe" e "a internet caiu" são erros diferentes, com telas diferentes.

⚠️ **Erro comum:** chamar hooks **depois** de um `return` condicional. Todos os `useState`/`usePartida` vêm **antes** dos `if (...) return`. Hooks precisam ser chamados sempre, na mesma ordem.

Depois, os valores derivados e as ações:

```jsx
  const totais = partida.totais;
  const vitorias = partida.vitorias;
  const placar = [...partida.jogadorIds].sort((a, b) => vitorias[b] - vitorias[a] || totais[b] - totais[a]);
  const proxima = partida.rodadas.length + 1;

  const apagarRodada = async (rodada) => {
    if (!window.confirm(`Excluir a rodada ${rodada.numero}? As rodadas seguintes são renumeradas.`)) return;
    setExcluindo(rodada.id);
    setErroAcao(null);
    try {
      await excluirRodada(rodada.id);
      setMensagem(`Rodada ${rodada.numero} excluída.`);
      await recarregar();
    } catch (e) {
      setErroAcao(`Não foi possível excluir a rodada. ${e.message}`);
    } finally {
      setExcluindo(null);
    }
  };
```

`apagarPartida` confirma (mencionando quantas rodadas serão apagadas), chama `excluirPartida(partida.id)` e faz `navigate("/partidas", { replace: true })` — o `replace` tira a página excluída do histórico, para o botão Voltar não levar a uma partida que não existe mais.

O JSX:

- `<title>{`Partida de ${formatData(partida.data)} - Caderninho do Buraco`}</title>`;
- cabeçalho com `formatDataExtensa(partida.data)`, "3 rodadas, em Casa da vó" e as ações: **Lançar rodada {proxima}**, **Editar** e a lixeira;
- `Aviso` de sucesso (`mensagem`) e de erro (`erroAcao`);
- o **placar do dia** (`section.painel.placar-dia`): cada jogador de `placar` com avatar, vitórias e "450 pontos no dia", destacando o líder;
- `EstadoVazio` "Nenhuma rodada ainda" ou a lista de `<RodadaFolha ... onExcluir={apagarRodada} excluindo={excluindo === r.id} />`.

### ✅ Checkpoint 13

Abra a partida criada na Peça 12: aparece o título com a data por extenso, a mensagem verde "Partida criada...", o placar do dia zerado e "Nenhuma rodada ainda". Se você rodou o `supabase_exemplo.sql`, abra uma das partidas de exemplo: as folhas das rodadas aparecem; clique num jogador para abrir os detalhes com as cartinhas e a conta por extenso.

---

## Peça 14 — Lançar a rodada

A tela mais rica: uma folha por jogador, onde se digitam os jogos, com a conta e o "quem está ganhando" atualizando **a cada tecla**.

### 14.1 `LegendaPontos`: quanto vale cada coisa

Uma tabela gerada a partir do `appConfig` (se a regra mudar, a legenda muda sozinha):

```jsx
const { REGRAS } = APP_CONFIG;
const V = REGRAS.VALOR_CARTA;

const CARTAS = [
  { nome: "Ás (A)", pontos: V.A, cartas: [["A", "espadas"]] },
  { nome: "2 (curinga)", pontos: V[2], cartas: [["2", "copas"]] },
  { nome: "3 a 7", pontos: V[3], cartas: [["3", "paus"], ["7", "ouros"]] },
  { nome: "8 a Rei (K)", pontos: V[8], cartas: [["8", "espadas"], ["K", "copas"]] },
  { nome: "Coringa (Joker)", pontos: V.JOKER, cartas: [["JOKER", null]] },
];
```

E `JOGADAS` com Batida (+100), Canastra limpa, suja, real (`destaque: true`) e "Cartas na mão" (`negativo: true`), com textos montados a partir de `REGRAS`. O componente aceita `compacta` (cartas `mini` e sem os detalhes) e desenha uma `<table>` para as cartas (com `<Carta ... decorativa />`) e uma `<ul>` para as jogadas.

### 14.2 `MaoEditor`: digitar ou tocar nas cartas

No celular, digitar "Ás, 2, 3" é chato. O `MaoEditor` tem uma caixa de texto **e** um teclado de cartas. Duas funções puras manipulam o texto:

```jsx
/** Junta uma carta no fim do texto: na mesma linha com ", " ou começando a linha. */
function juntar(texto, carta) {
  if (!texto || texto.endsWith("\n")) return texto + carta;
  return `${texto.replace(/[,\s]+$/, "")}, ${carta}`;
}
```

E `apagarUltima(texto)`, que tira a última carta (ou a última quebra de linha) — veja o arquivo final.

```jsx
const TECLAS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function MaoEditor({ valor, onChange, jogos, erros, rotulo = "Jogos baixados na mesa" }) {
  const id = useId();
  const caixa = useRef(null);

  const aplicar = (novo) => {
    onChange(novo);
    // devolve o foco para a caixa e o cursor para o fim (no celular não abre o teclado)
    requestAnimationFrame(() => {
      const el = caixa.current;
      if (el && window.matchMedia("(pointer: fine)").matches) {
        el.focus();
        el.setSelectionRange(novo.length, novo.length);
      }
    });
  };
```

- **`useId`** gera um id único para ligar `<label htmlFor>` ao `<textarea id>` (cada jogador tem seu editor, então ids fixos colidiriam).
- **`useRef`** aqui guarda o elemento `<textarea>` real, para dar foco por código.
- `(pointer: fine)` = tem mouse. No celular não damos foco, senão o teclado do sistema pularia na tela.

O componente é **controlado**: não guarda o texto; recebe `valor` e avisa mudanças por `onChange`. Quem guarda é o pai.

```jsx
  return (
    <div className="mao">
      <label className="campo" htmlFor={id}>
        <span>{rotulo}</span>
        <small>Um jogo por linha. Escreva “Ás, 2, 3” e “8, coringa, 10”; o 2 fora do lugar vira curinga sozinho (ou escreva “2*”).</small>
      </label>
      <textarea
        id={id}
        ref={caixa}
        className="entrada mao__texto"
        rows={4}
        value={valor}
        spellCheck="false"
        autoCapitalize="characters"
        placeholder={"2, 3, 4\n7, 8, 9, 10\nÁs, 2, 3\n8, coringa, 10"}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={erros.length ? `${id}-erros` : undefined}
      />

      <div className="mao__teclado" role="group" aria-label="Teclado de cartas">
        {TECLAS.map((t) => (
          <button key={t} type="button" className="mao__tecla" onClick={() => aplicar(juntar(valor, t === "A" ? "Ás" : t))}>
            {t}
          </button>
        ))}
        {/* teclas "Coringa" (juntar "coringa"), "2 curinga" (juntar "2*"),
            "Novo jogo" (acrescenta "\n") e apagar (apagarUltima, com aria-label) */}
      </div>
```

Embaixo, a lista de erros (com o `id` usado no `aria-describedby`) e a **prévia** dos jogos lidos com as cartinhas, o selo da canastra e os pontos (mesmo desenho da `RodadaFolha`).

⚠️ **Erro comum:** esquecer `type="button"` nas teclas. Dentro de um `<form>`, um `<button>` sem tipo é `submit` — cada toque numa carta tentaria salvar a rodada!

### 14.3 `PontuacaoForm`: a folha de um jogador

```jsx
function PontuacaoForm({ jogador, formulario, contagem, lider, onChange }) {
  const id = useId();
  const f = formulario;
  const c = contagem;
```

Ele também é **controlado**: recebe o `formulario` (o que foi digitado) e a `contagem` (o resultado do `contarPontuacao`), e devolve mudanças parciais com `onChange({ campo: valor })`.

O topo mostra o total com `aria-live="polite"` (o leitor de tela anuncia o novo total) e a coroa "na frente" se for o `lider`:

```jsx
<header className="pontuacao__topo">
  <JogadorAvatar jogador={jogador} tamanho="grande" />
  <h3 id={`${id}-nome`} className="manuscrito pontuacao__nome">{jogador.nome}</h3>
  <div className="pontuacao__total" aria-live="polite">
    {lider && <span className="pontuacao__coroa"><LuCrown aria-hidden="true" /> na frente</span>}
    <strong>{formatNumero(c.total)}</strong>
    <span>pontos</span>
  </div>
</header>
```

Depois, dois radios para o modo ("Contar pelas cartas" / "Só o total") e:

- no modo **cartas**: o `MaoEditor` (com `erros` sem os da mão), o campo "Cartas que sobraram na mão" (com a dica "Desconta −30 pontos." ou o erro) e "Outros acertos" (`inputMode="numeric"`, aceitando só dígitos e sinal de menos);
- no modo **total**: um único campo "Total da rodada (já com tudo)".

Por fim, o checkbox "Bateu nesta rodada" e a **conta** numa `<dl>`:

```jsx
{f.modo === "cartas" && (
  <dl className="pontuacao__conta">
    {parcelas(c).map((p) => (
      <div key={p.nome}>
        <dt>{p.nome}</dt>
        <dd>{p.nome === "Cartas na mesa" ? formatNumero(p.valor) : formatPontos(p.valor)}</dd>
      </div>
    ))}
    <div className="pontuacao__conta-total"><dt>Total</dt><dd>{formatNumero(c.total)}</dd></div>
  </dl>
)}
```

`parcelas(c)` monta a lista "Cartas na mesa / Canastras (1 limpa) / Batida / Cartas na mão / Outros acertos" — veja o arquivo final.

### 14.4 `RodadaEditor`: juntando tudo

```jsx
function RodadaEditor() {
  const { id: partidaId, rodadaId } = useParams();
  const navigate = useNavigate();
  const { partida, erro: erroPartida } = usePartida(partidaId);
  const { porId, carregando: carregandoJogadores } = useJogadores();
  const [formularios, setFormularios] = useState(null);
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const rodada = rodadaId ? partida?.rodadas.find((r) => r.id === rodadaId) : null;
  const numero = rodada ? rodada.numero : (partida?.rodadas.length ?? 0) + 1;
  const jogadores = useMemo(
    () => (partida ? partida.jogadorIds.map((id) => porId.get(id)).filter(Boolean) : []),
    [partida, porId]
  );
```

O estado `formularios` é um objeto `{ [jogadorId]: formulario }`. Ele é montado **uma vez**, quando a partida chega:

```jsx
  useEffect(() => {
    if (!partida || formularios) return;
    const r = rodadaId ? partida.rodadas.find((x) => x.id === rodadaId) : null;
    setFormularios(Object.fromEntries(partida.jogadorIds.map((id) => [id, formularioInicial(r?.de(id))])));
  }, [partida, rodadaId, formularios]);
```

Na edição, `r?.de(id)` traz a pontuação salva e `formularioInicial` a transforma de volta em texto do formulário.

A **conta de todos** é recalculada sempre que um formulário muda — mas só nessa hora, graças ao `useMemo`:

```jsx
  const conta = useMemo(
    () => (formularios && jogadores.length ? contarRodada(jogadores.map((j) => j.id), formularios) : null),
    [formularios, jogadores]
  );
```

> **`useMemo`** guarda o resultado de um cálculo e só refaz quando as dependências mudam.

🤔 **Por que a contagem não fica num estado?** Porque ela é **derivada** dos formulários. Guardar em estado separado abriria espaço para os dois ficarem diferentes. Regra de ouro do React: **não guarde no estado o que dá para calcular**.

Mudar um campo, com a regra "só uma pessoa bate":

```jsx
  const mudar = (jogadorId, patch) =>
    setFormularios((atual) => {
      const novo = { ...atual, [jogadorId]: { ...atual[jogadorId], ...patch } };
      // Só uma pessoa bate: marcar uma desmarca as outras
      if (patch.bateu) {
        for (const id of Object.keys(novo)) if (id !== jogadorId) novo[id] = { ...novo[id], bateu: false };
      }
      return novo;
    });
```

Repare na forma **imutável**: nunca alteramos `atual`; criamos objetos novos com spread (`...`). O React só percebe mudanças quando recebe um objeto **novo**.

Salvar:

```jsx
  const salvar = async (e) => {
    e.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      await salvarRodada({ partidaId, rodadaId: rodada?.id ?? null, jogadores, formularios });
      navigate(`/partidas/${partidaId}`, { state: { mensagem: `Rodada ${numero} salva.` } });
    } catch (err) {
      setErro(err.message);
      setSalvando(false);
    }
  };
```

Depois dos hooks, os estados especiais: `erroPartida` → `EstadoVazio` "Partida não encontrada"; rodada editada que não existe → "Rodada não encontrada"; ainda carregando → "Embaralhando...".

Por fim, o formulário inteiro:

```jsx
  const temErro = jogadores.some((j) => conta.contagens[j.id].erros.length > 0);

  return (
    <form className="conteudo rodada-editor" onSubmit={salvar}>
      <title>{`Rodada ${numero} - Caderninho do Buraco`}</title>
      {/* cabeçalho "Lançar rodada 3" / "Editar rodada 3" */}

      <details className="painel rodada-editor__ajuda">
        <summary>Quanto vale cada coisa</summary>
        <div className="folha rodada-editor__legenda"><LegendaPontos compacta /></div>
      </details>

      <div className="rodada-editor__folhas">
        {jogadores.map((j) => (
          <PontuacaoForm
            key={j.id}
            jogador={j}
            formulario={formularios[j.id]}
            contagem={conta.contagens[j.id]}
            lider={conta.vencedores.has(j.id) && conta.contagens[j.id].total > 0}
            onChange={(patch) => mudar(j.id, patch)}
          />
        ))}
      </div>

      {/* Barra fixa embaixo: o placar da rodada e o botão de salvar */}
      <div className="rodada-editor__barra">
        {/* <ol> com os jogadores ordenados pelo total, avatar, nome, total e coroa */}
        <div className="rodada-editor__acoes">
          {erro && <Aviso>{erro}</Aviso>}
          <Link className="botao botao--fantasma rodada-editor__cancelar" to={`/partidas/${partidaId}`}>Cancelar</Link>
          <button className="botao" disabled={salvando || temErro || !supabaseConfigurado}>
            <LuCheck aria-hidden="true" /> Salvar<span className="rodada-editor__so-largo"> rodada {numero}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
```

No `RodadaEditor.css`, a `.rodada-editor__barra` é `position: sticky; bottom: 0;` — o placar da rodada e o botão Salvar ficam sempre visíveis enquanto se rola entre as folhas.

### ✅ Checkpoint 14

Abra uma partida e clique **Lançar rodada 1**:

1. Na folha do primeiro jogador, digite `Ás, 2, 3` → a prévia mostra três cartas e 30 pontos.
2. Toque em **Novo jogo** e nas teclas 5, 6, 7, 8, 9, 10, J → aparece o selo "Canastra limpa +200".
3. Digite `K, 7` na mão → "Desconta −15 pontos.".
4. Marque **Bateu** → total 390; marque Bateu em outro jogador → o primeiro desmarca sozinho.
5. Digite uma carta inválida (`X`) → aparece "Linha 1: Não entendi a carta "x"." e o botão Salvar fica desabilitado.
6. Corrija e salve → volta para a partida com "Rodada 1 salva." e a folha da rodada. Clique em **Editar** na folha: tudo vem preenchido.

---

## Peça 15 — Placar com filtro de período na URL

### 15.1 `usePeriodo`: estado guardado na URL

```js
import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { periodoDaUrl, periodoParaUrl } from "../utils/periodo";

export default function usePeriodo() {
  const [params, setParams] = useSearchParams();
  const periodo = useMemo(() => periodoDaUrl(params), [params]);

  const setPeriodo = useCallback(
    (novo) => setParams(periodoParaUrl({ ...periodo, ...novo }), { replace: true }),
    [periodo, setParams]
  );

  return [periodo, setPeriodo];
}
```

Ele imita o formato do `useState` (`[valor, setValor]`), mas o valor mora na URL (`?periodo=ano&ano=2026`). Assim dá para **salvar o link** do placar de 2026 e mandar no grupo da família. O `replace: true` evita encher o histórico a cada troca de mês.

### 15.2 `FiltroPeriodo`

Quatro botões de tipo com `aria-pressed` (botões que funcionam como interruptores) e, conforme o tipo, os campos:

```jsx
function FiltroPeriodo({ periodo, onChange, anoMaisAntigo }) {
  const anos = anosDisponiveis(anoMaisAntigo);
  const [anoDoMes, mesDoMes] = periodo.mes.split("-");

  return (
    <div className="filtro" role="group" aria-label="Período">
      <div className="filtro__tipos">
        {TIPOS_PERIODO.map((t) => (
          <button key={t.id} type="button" className="filtro__tipo"
            aria-pressed={periodo.tipo === t.id} onClick={() => onChange({ tipo: t.id })}>
            {t.nome}
          </button>
        ))}
      </div>

      {periodo.tipo === "mes" && (
        <div className="filtro__campos">
          <label className="filtro__campo">
            <span className="visualmente-oculto">Mês</span>
            <select className="entrada" value={mesDoMes}
              onChange={(e) => onChange({ mes: `${anoDoMes}-${e.target.value}` })}>
              {MESES.map((nome, i) => (
                <option key={nome} value={String(i + 1).padStart(2, "0")}>{nome}</option>
              ))}
            </select>
          </label>
          {/* select "Ano do mês" com os anos */}
        </div>
      )}
      {/* tipo "ano": um select de ano; tipo "intervalo": dois <input type="date"> "De" e "Até",
          com min/max cruzados para "Até" não ficar antes de "De" */}
    </div>
  );
}
```

`anosDisponiveis(desde)` gera a lista do ano atual até 4 anos atrás (veja o arquivo final). O componente **não guarda estado**: só desenha o `periodo` que recebe e avisa mudanças.

### 15.3 `RankingTabela`

Uma tabela que tem versão **completa** (Placar) e **compacta** (Home):

```jsx
function RankingTabela({ ranking, compacta = false }) {
  return (
    <div className="ranking-rolagem">
      <table className={`ranking${compacta ? " ranking--compacta" : ""}`}>
        <thead>
          <tr>
            <th scope="col" className="ranking__posicao"><span className="visualmente-oculto">Posição</span></th>
            <th scope="col">Jogador</th>
            <th scope="col">Vitórias</th>
            {!compacta && <th scope="col">Rodadas</th>}
            {/* Aproveit., Pontos, Média, Batidas, Canastras L/S/R (<abbr>), Na mão */}
          </tr>
        </thead>
        <tbody>
          {ranking.map((r, i) => (
            <tr key={r.jogador.id} className={i === 0 && r.vitorias > 0 ? "ranking__primeiro" : ""}>
              <td className="ranking__posicao">{i + 1}º</td>
              <th scope="row"><JogadorAvatar jogador={r.jogador} tamanho="pequena" mostrarNome /></th>
              <td className="ranking__vitorias">
                <b>{r.vitorias}</b> <span>{r.vitorias === 1 ? "vitória" : "vitórias"}</span>
              </td>
              {/* demais colunas, só quando !compacta (exceto Pontos) */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

`<th scope="row">` no nome faz o leitor de tela dizer "Mariana, Vitórias: 5". A `div.ranking-rolagem` com `overflow-x: auto` deixa a tabela larga rolar de lado no celular, sem quebrar a página.

### 15.4 A página `Placar`

```jsx
function Placar() {
  const [periodo, setPeriodo] = usePeriodo();
  const { jogadores, carregando: carregandoJogadores } = useJogadores();
  const { estatisticas, carregando, erro } = useEstatisticas(periodo, jogadores, carregandoJogadores);
  const { ranking, totais } = estatisticas;
  const descricao = descreverPeriodo(periodo);

  return (
    <div className="conteudo">
      <title>Placar - Caderninho do Buraco</title>
      <AvisoSupabase />
      {/* cabeçalho "Placar geral" */}
      <FiltroPeriodo periodo={periodo} onChange={setPeriodo} />
      {erro && <Aviso>Não foi possível carregar o placar. {erro.message}</Aviso>}

      <section className="folha folha--espiral placar" aria-labelledby="titulo-placar" aria-busy={carregando}>
        <header className="placar__topo">
          <h2 id="titulo-placar" className="manuscrito">Total geral, {descricao}</h2>
          {ranking.length > 0 && <p>{plural(totais.partidas, "partida")}, {plural(totais.rodadas, "rodada")}</p>}
        </header>
        {!carregando && ranking.length === 0 ? (
          <EstadoVazio titulo="Nenhuma rodada nesse período">Escolha outro período ou lance as rodadas de hoje.</EstadoVazio>
        ) : (
          <RankingTabela ranking={ranking} />
        )}
      </section>
    </div>
  );
}
```

Veja como a página ficou curta: o trabalho pesado está no hook, no service e nos componentes. `aria-busy` avisa o leitor de tela que a região está atualizando.

### ✅ Checkpoint 15

Em `/placar` aparece o total do mês atual. Troque para **Ano** e **Todo o tempo**: a URL muda (`?periodo=ano&ano=2026`) e o ranking acompanha. Copie a URL, abra numa nova aba: o mesmo filtro aparece.

---

## Peça 16 — Estatísticas com Recharts

### 16.1 Recharts em 1 minuto

O **Recharts** monta gráficos com componentes:

```jsx
<ResponsiveContainer width="100%" height={260}>
  <BarChart data={[{ nome: "Ana", valor: 5 }, { nome: "Beto", valor: 3 }]}>
    <XAxis dataKey="nome" />
    <YAxis />
    <Tooltip />
    <Bar dataKey="valor" />
  </BarChart>
</ResponsiveContainer>
```

`data` é uma lista de objetos; `dataKey` diz qual campo cada parte usa. `ResponsiveContainer` faz o gráfico ocupar a largura disponível.

### 16.2 `Graficos/tema.js`: cores sobre o feltro

```js
export const TEMA = {
  eixo: "rgba(243, 234, 211, 0.7)",
  grade: "rgba(243, 234, 211, 0.1)",
  fonte: 12,
  limpa: "#6fd38a",
  suja: "#c9a27a",
  real: "#ef5a5f",
};

/** O tooltip é uma cartinha de marfim. */
export const TOOLTIP = {
  contentStyle: { background: "#fbf7ec", border: "0", borderRadius: 8, color: "#22252d", fontSize: 13 /* ... */ },
  labelStyle: { color: "#22252d", fontWeight: 700, marginBottom: 4 },
  itemStyle: { color: "#22252d", padding: 0 },
  cursor: { fill: "rgba(243, 234, 211, 0.06)" },
};

export const EIXO = {
  stroke: TEMA.grade,
  tick: { fill: TEMA.eixo, fontSize: TEMA.fonte },
  tickLine: false,
};
```

Os componentes usam `{...EIXO}` e `{...TOOLTIP}` para aplicar o mesmo estilo em todos os gráficos.

### 16.3 Os gráficos

`GraficoPainel` é a moldura comum (título, frase e área):

```jsx
function GraficoPainel({ titulo, descricao, children, largo = false }) {
  return (
    <section className={`painel grafico${largo ? " grafico--largo" : ""}`}>
      <h3>{titulo}</h3>
      {descricao && <p>{descricao}</p>}
      <div className="grafico__area">{children}</div>
    </section>
  );
}
```

`BarrasPorJogador` — uma barra por jogador, **na cor dele** (`<Cell>` pinta cada barra):

```jsx
function BarrasPorJogador({ dados, nomeValor, formatar = formatNumero, altura = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={dados} margin={{ top: 24, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={TEMA.grade} vertical={false} />
        <XAxis dataKey="nome" {...EIXO} interval={0} />
        <YAxis {...EIXO} allowDecimals={false} tickFormatter={formatar} />
        <Tooltip {...TOOLTIP} formatter={(v) => [formatar(v), nomeValor]} />
        <Bar dataKey="valor" name={nomeValor} radius={[6, 6, 0, 0]} maxBarSize={64}>
          {dados.map((d) => <Cell key={d.nome} fill={d.cor} />)}
          <LabelList dataKey="valor" position="top" fill="#f3ead3" fontSize={13} fontWeight={700} formatter={formatar} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
```

Os outros, no mesmo estilo (consulte os arquivos finais):

| Componente | Tipo | Dados |
| --- | --- | --- |
| `DivisaoVitoriasGrafico` | Rosca (`PieChart` + `Pie` com `innerRadius`) | vitórias de cada jogador, com rótulo "Ana 40%" |
| `EvolucaoGrafico` | Linhas (`LineChart`), uma `<Line dataKey={j.id}>` por jogador | `evolucao` (pontos acumulados por dia) |
| `CanastrasGrafico` | Barras **empilhadas** (`stackId="c"`) limpas/sujas/reais | o `ranking` |
| `VitoriasPorMesGrafico` | Barras empilhadas por jogador (`stackId="v"`) | `vitoriasPorMes` |

O truque dos gráficos por jogador: o `dataKey` é o **id do jogador**, porque o service montou linhas como `{ data: "2026-11-02", "uuid-da-ana": 450, "uuid-do-beto": 320 }`.

### 16.4 A página `Estatisticas`

```jsx
/** Dados para BarrasPorJogador a partir do ranking. */
const barras = (ranking, campo) => ranking.map((r) => ({ nome: r.jogador.nome, cor: r.jogador.cor, valor: r[campo] }));
```

Um componente interno `Numeros({ totais })` mostra "cartinhas de marfim" com partidas, rodadas, canastras, quantas foram "de Ás a Ás" e a maior rodada do período.

```jsx
function Estatisticas() {
  const [periodo, setPeriodo] = usePeriodo();
  const { jogadores, carregando: carregandoJogadores } = useJogadores();
  const { estatisticas, carregando, erro } = useEstatisticas(periodo, jogadores, carregandoJogadores);
  const { ranking, totais, evolucao, vitoriasPorMes } = estatisticas;
```

O JSX reaproveita o `FiltroPeriodo` (o mesmo do Placar!) e monta a grade de painéis:

```jsx
<div className="graficos">
  <GraficoPainel titulo="Vitórias" descricao="Rodadas ganhas por cada jogador.">
    <BarrasPorJogador dados={barras(ranking, "vitorias")} nomeValor="Vitórias" />
  </GraficoPainel>
  <GraficoPainel titulo="Divisão das vitórias" descricao="A fatia de cada um nas rodadas ganhas.">
    <DivisaoVitoriasGrafico ranking={ranking} />
  </GraficoPainel>
  <GraficoPainel largo titulo="Pontos acumulados" descricao="A soma dos pontos de cada jogador, dia de jogo a dia de jogo.">
    <EvolucaoGrafico evolucao={evolucao} jogadores={estatisticas.jogadores} />
  </GraficoPainel>
  {/* Média por rodada, Batidas, Canastras, Pontos perdidos na mão,
      e "Vitórias por mês" só se vitoriasPorMes.length > 1 */}
</div>
```

Para os "pontos perdidos na mão" (que são negativos), o gráfico mostra o valor absoluto e formata de volta com sinal: `formatar={(v) => formatPontos(-v)}`.

Lembra do `lazy` da Peça 9? Esta página (e o Recharts inteiro) só é baixada quando alguém abre `/estatisticas`.

### ✅ Checkpoint 16

Em `/estatisticas` (com algumas rodadas lançadas ou os dados de exemplo), aparecem os números e os gráficos com as cores dos jogadores. Passe o mouse: o tooltip é uma "cartinha" de marfim. Na aba **Network** do DevTools, repare que um arquivo novo (com o Recharts) só é baixado quando você entra nesta página.

---

## Peça 17 — A Home: a canastra real que se abre em leque

### 17.1 `CanastraLeque`: animação só com CSS

```jsx
import { useState } from "react";
import { LuRotateCcw } from "react-icons/lu";
import APP_CONFIG from "../../config/appConfig";
import { ORDEM_VALORES } from "../../services/contagemService";
import { formatNumero } from "../../utils/format";
import Carta from "../Carta/Carta";
import "./CanastraLeque.css";

const CARTAS = [...ORDEM_VALORES, "A"];  // Ás, 2, 3 ... K, Ás
const ABERTURA = 112;                    // graus entre a primeira e a última carta

function CanastraLeque({ naipe = "copas" }) {
  const [rodada, setRodada] = useState(0);
  const passo = ABERTURA / (CARTAS.length - 1);

  return (
    <figure className="leque" aria-label="Canastra real: Ás, 2, 3, 4, 5, 6, 7, 8, 9, 10, Valete, Dama, Rei e Ás de copas">
      <div className="leque__mesa" key={rodada}>
        {CARTAS.map((valor, i) => (
          <Carta
            key={`${valor}-${i}`}
            valor={valor}
            naipe={naipe}
            tamanho="grande"
            decorativa
            className="leque__carta"
            style={{ "--i": i, "--angulo": `${-ABERTURA / 2 + i * passo}deg` }}
          />
        ))}
      </div>

      <figcaption className="leque__legenda" key={`legenda-${rodada}`}>
        <span className="leque__nome">Canastra real, de Ás a Ás</span>
        <strong className="leque__pontos">{formatNumero(APP_CONFIG.REGRAS.CANASTRA_REAL)} pontos</strong>
        <button type="button" className="leque__repetir" onClick={() => setRodada((r) => r + 1)}>
          <LuRotateCcw aria-hidden="true" /> Abrir de novo
        </button>
      </figcaption>
    </figure>
  );
}
```

Dois truques:

1. **O React passa números para o CSS**: cada carta recebe `--i` (posição) e `--angulo` (de −56° a +56°). O CSS faz o resto.
2. **`key={rodada}` reinicia a animação**: quando a `key` de um elemento muda, o React o **destrói e cria de novo**. "Abrir de novo" só incrementa `rodada` — as cartas renascem e a animação recomeça.

No `CanastraLeque.css`, cada carta gira em torno de um ponto **abaixo** dela (como cartas na mão) e cada uma começa um pouquinho depois da anterior:

```css
.leque__carta {
  position: absolute;
  left: calc(50% - 3rem);
  top: 2rem;
  transform-origin: 50% calc(100% + var(--raio-leque));
  transform: rotate(var(--angulo));
  animation:
    leque-chegar 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both,
    leque-abrir 760ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: 0ms, calc(520ms + var(--i) * 55ms);
}

@keyframes leque-abrir {
  from { transform: rotate(0deg); }
  to   { transform: rotate(var(--angulo)); }
}
```

(`leque-chegar` faz o monte deslizar para a mesa com `opacity` e `translate`.) Acrescente um `@media (prefers-reduced-motion: reduce)` que desliga a animação para quem pede menos movimento.

### 17.2 A página `Home`

```jsx
function Home() {
  const { jogadores, porId, carregando: carregandoJogadores } = useJogadores();
  const periodo = useMemo(() => periodoPadrao(), []);
  const { estatisticas, erro } = useEstatisticas(periodo, jogadores, carregandoJogadores);
  const { partidas } = usePartidas();
  const ultimas = partidas.slice(0, 3);
```

⚠️ **Por que `useMemo(() => periodoPadrao(), [])`?** `periodoPadrao()` cria um objeto **novo** a cada chamada. Sem o `useMemo`, a cada render o `useEstatisticas` receberia um período "diferente" e buscaria de novo... para sempre. (Ele desmonta o período em `tipo`, `mes`... justamente para se proteger disso, mas memorizar aqui é o hábito certo.)

A Home tem quatro blocos:

1. **Abertura**: a foto da mesa com `srcSet` (o navegador escolhe a versão de 1200px ou 2400px conforme a tela) e `fetchPriority="high"` (é a imagem mais importante), o título, os botões "Nova partida" e "Ver o placar", e o `<CanastraLeque />`.

```jsx
<img
  className="abertura__mesa"
  src={mesa}
  srcSet={`${mesa1200} 1200w, ${mesa} 2400w`}
  sizes="100vw"
  alt="Mesa de feltro verde com o Coringa saltando da carta e um Ás de espadas"
  fetchPriority="high"
/>
```

2. **"Quanto vale cada coisa"**: uma `.folha` com a imagem `ases-leque.webp` e a `<LegendaPontos />`.
3. **Placar do mês**: `<RankingTabela ranking={estatisticas.ranking} compacta />` (ou "Ninguém jogou este mês ainda...") e link "Placar completo".
4. **Últimas partidas**: as 3 mais recentes com data por extenso, número de rodadas, quem está na frente e os avatares:

```jsx
{ultimas.map((p) => {
  const vitorias = p.vitorias;
  const melhor = Math.max(0, ...Object.values(vitorias));
  const lideres = p.jogadorIds.filter((id) => melhor > 0 && vitorias[id] === melhor);
  return (
    <li key={p.id}>
      <Link to={`/partidas/${p.id}`}>
        <span className="home-ultimas__data">{formatDataExtensa(p.data)}</span>
        <span className="home-ultimas__info">
          {plural(p.rodadas.length, "rodada")}
          {lideres.length > 0 && <>{", "}{lideres.map((id) => porId.get(id)?.nome).join(" e ")} na frente</>}
        </span>
        {/* avatares */}
      </Link>
    </li>
  );
})}
```

### ✅ Checkpoint 17

Abra `/`: a mesa aparece, o monte desliza e as 14 cartas se abrem em leque, de Ás a Ás. Clique em "Abrir de novo": a animação recomeça. Abaixo, a legenda de pontos, o placar do mês e as últimas partidas.

---

## Peça 18 — Build otimizado e deploy na Vercel

### 18.1 Separando as bibliotecas no build

No `vite.config.js`, o projeto pede ao empacotador para colocar o Supabase e o React em arquivos próprios:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Bibliotecas em arquivos separados: mudam pouco e ficam no cache do navegador
        codeSplitting: {
          groups: [
            { name: "supabase", test: /node_modules[\\/]@supabase[\\/]/ },
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});
```

🤔 **Por quê?** Quando você muda o seu código e publica de novo, só o arquivo do **seu** código muda. Os arquivos do React e do Supabase continuam iguais e o navegador do visitante reaproveita o que já tem em cache. (O Vite 8 usa o empacotador **Rolldown**, por isso a chave `rolldownOptions`.)

Rode:

```bash
npm run lint
npm run build
npm run preview
```

O `build` lista os arquivos gerados em `dist/`: você verá `supabase-...js`, `react-...js` e um separado para as Estatísticas (do `lazy`).

### 18.2 `vercel.json`: as rotas no servidor

Abrir `/partidas/abc` direto (ou dar F5 nele) faria o servidor procurar um **arquivo** com esse nome → 404. A regra abaixo entrega o `index.html` para qualquer caminho, e o React Router decide o resto:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### 18.3 Publicando

1. Suba o projeto para o GitHub. Confira que o **`.env.local` não foi junto** (`git status` não deve listá-lo).
2. Em <https://vercel.com/new>, importe o repositório (preset **Vite**).
3. Em **Environment Variables**, cadastre:

   | Key | Value |
   | --- | --- |
   | `VITE_SUPABASE_URL` | a Project URL do seu Supabase |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | a sua chave publicável (`sb_publishable_...`) |

4. Clique **Deploy**.

⚠️ **Erro comum:** trocar uma variável na Vercel e nada mudar. As variáveis `VITE_*` são "carimbadas" no JavaScript **na hora do build**: depois de mudar, faça um **Redeploy**.

💤 No plano gratuito do Supabase, projetos sem uso por cerca de uma semana são **pausados**. Se o placar parar de carregar, entre no dashboard e clique em **Restore project**.

### ✅ Checkpoint 18

Abra a URL da Vercel, navegue até uma partida e aperte **F5**: a página carrega normalmente. Lance uma rodada pelo celular: ela aparece no computador ao recarregar.

---

## 🧪 Teste final / checklist

- [ ] Sem `.env.local`, todas as páginas mostram o aviso "Supabase não configurado" (e nada quebra).
- [ ] Cadastrar, editar, desativar e excluir jogadores; nome repetido e jogador com pontos dão mensagens claras.
- [ ] Criar e editar uma partida; tentar com 1 jogador não é possível.
- [ ] Lançar uma rodada pelas cartas (com canastra limpa, suja e mão) e outra "só o total".
- [ ] Só uma pessoa consegue marcar "Bateu".
- [ ] Carta inválida bloqueia o salvar e mostra a linha com problema.
- [ ] Editar e excluir uma rodada (as seguintes são renumeradas).
- [ ] Placar e Estatísticas respondem ao filtro de período, e o filtro fica na URL.
- [ ] A Home mostra o leque animado, o placar do mês e as últimas partidas.
- [ ] Navegar só com o teclado: o primeiro Tab mostra "Pular para o conteúdo"; o teclado de cartas é usável.
- [ ] No celular (DevTools, 390px), a barra com o placar da rodada e o botão Salvar fica fixa embaixo.
- [ ] `npm run lint` e `npm run build` sem erros; o site publicado funciona com F5 em qualquer rota.

---

## 🚀 Desafios para ir além

1. **Testes automatizados:** instale o **Vitest** e escreva testes para `contagemService.js` (canastra real, 2 natural × 2 curinga, mão em número e em cartas, empate decidido por quem bateu).
2. **Login:** use o **Supabase Auth** para que só membros da família lancem pontos. Troque as policies `using (true)` por regras que exijam `auth.uid()` (veja a seção "Segurança" do README).
3. **Regras configuráveis pela tela:** uma página "Regras da mesa" que salva os valores de `REGRAS` numa tabela do banco, em vez do `appConfig.js`.
4. **Dupla contra dupla:** no buraco em duplas, os pontos são da dupla. Adapte o modelo (`partida_jogadores` com um campo `dupla`) e o placar.
5. **Tempo real:** use o **Supabase Realtime** para a página da partida atualizar sozinha quando alguém lançar uma rodada em outro celular.
6. **Exportar o placar:** um botão que gera um CSV (ou uma imagem para mandar no WhatsApp) do placar do período.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de interface (JSX); a "peça de LEGO" do React. |
| **Props / children** | Parâmetros do componente / o conteúdo entre as tags. |
| **Componente controlado** | Não guarda o próprio valor: recebe `valor` e avisa mudanças por `onChange`. |
| **`useState`** | Memória do componente; mudar redesenha a tela. |
| **`useEffect`** | Roda depois de desenhar (buscar dados, rolar a página); pode devolver uma limpeza. |
| **`useMemo` / `useCallback`** | Guardam um cálculo / uma função entre renderizações. |
| **`useRef`** | Guarda um valor ou um elemento do DOM sem redesenhar. |
| **`useId`** | Gera ids únicos para ligar `label` e campo. |
| **Hook personalizado** | Função `useAlgo` que reúne lógica reutilizável com outros hooks. |
| **Rota / parâmetro** | Endereço → componente; `:id` é a parte variável, lida com `useParams`. |
| **`lazy` / `Suspense`** | Carrega um componente só quando é usado / mostra algo enquanto carrega. |
| **async/await** | Escrever código que espera respostas da internet como se fosse passo a passo. |
| **Variável de ambiente** | Configuração fora do código (`.env.local`); no Vite, só `VITE_*` chega ao navegador. |
| **Supabase / Data API** | Postgres na nuvem + uma API HTTPS para o navegador ler e gravar. |
| **RLS / policy** | Regras no banco que decidem quem pode ler ou gravar cada linha. |
| **Chave estrangeira** | Coluna que aponta para o id de outra tabela (`references`). |
| **Transação** | Grupo de operações que acontece por inteiro ou não acontece. |
| **RPC** | Chamar uma função SQL do banco pelo cliente (`supabase.rpc(...)`). |
| **Repository / Service** | Camada que fala com o banco / camada com as regras do negócio. |
| **Função pura** | Mesmo resultado para a mesma entrada, sem efeitos colaterais — fácil de testar. |
| **Rewrite** | Regra do servidor que entrega o `index.html` para qualquer caminho (SPA). |

### Referências oficiais

- React — <https://react.dev/learn>
- Vite — <https://vite.dev/guide/> e variáveis de ambiente: <https://vite.dev/guide/env-and-mode>
- React Router — <https://reactrouter.com>
- Supabase (JavaScript) — <https://supabase.com/docs/reference/javascript>
- Supabase RLS — <https://supabase.com/docs/guides/database/postgres/row-level-security>
- Funções no Postgres (PL/pgSQL) — <https://www.postgresql.org/docs/current/plpgsql.html>
- Recharts — <https://recharts.org>
- React Icons (Lucide) — <https://react-icons.github.io/react-icons/icons/lu/>
- Fontsource — <https://fontsource.org>
- MDN (HTML, CSS, JS, `<details>`, `Intl`) — <https://developer.mozilla.org/pt-BR/>
- Vercel + Vite — <https://vercel.com/docs/frameworks/vite>

Bom jogo! Agora o caderninho é seu — e você sabe montar cada folha dele. 🃏🧱
