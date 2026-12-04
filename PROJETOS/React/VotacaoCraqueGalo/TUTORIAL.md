# 🧱 Tutorial: construindo o VotacaoCraqueGalo passo a passo

> Você vai construir, do zero, uma aplicação React de **votação do Craque do Jogo** do Atlético Mineiro: uma página inicial com o placar, uma página de votação com os jogadores indicados e uma página de resultado com o placar dos votos, tudo navegando por **rotas** e com os votos salvos no **`localStorage`** do navegador.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você vai encaixar **uma peça de cada vez**, conferir se ela ficou firme (✅ **Checkpoint**) e só então pegar a próxima. No final, o seu projeto será igual ao que está neste repositório.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar, e leia as explicações. É assim que se aprende de verdade.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero.
- O que são **componentes** e **props**, e como reaproveitar um mesmo componente em situações diferentes.
- Guardar dados que mudam com **estado** (`useState`).
- Separar **dados** (`data/`), **regras** (`services/`), **peças visuais** (`components/`) e **telas** (`pages/`).
- Salvar informações no navegador com **`localStorage`** e `JSON`.
- Criar várias "páginas" numa aplicação de página única com o **React Router** (`BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `Navigate`).
- Renderizar listas com `.map()` e `key`, e mostrar coisas **condicionalmente**.
- Calcular **valores derivados** do estado (total, percentual, líder, vantagem).
- CSS com **variáveis**, **fontes locais**, **grid responsivo** e `position: sticky`.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como obter |
| --- | --- | --- |
| **Node.js 20+** | Roda o Vite e o npm | [nodejs.org](https://nodejs.org/) → confira com `node -v` |
| **Editor de código** (VS Code) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| **Navegador moderno** | Ver o resultado e usar o F12 | Chrome, Edge ou Firefox |
| **Imagens e fontes do projeto** | Escudo, fotos e fontes | Copie da pasta `public/` deste repositório |

Este projeto **não** precisa de chave de API nem de conta em serviço nenhum: tudo roda no seu navegador.

---

## 🗺️ Mapa das peças

### Como as peças conversam

```text
               data/jogadores.js        (a lista de jogadores: só dados)
                       │
                       ▼
           services/votacaoService.js   (as regras: votar, desfazer, contar, salvar no localStorage)
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   pages/Home     pages/Votacao   pages/Resultado     (as telas)
                       │
                       ▼
             components/JogadorCard   (peça reaproveitada)

   App.jsx = BrowserRouter + Header (menu) + Routes (qual tela mostrar em cada endereço)
```

### Ordem de montagem

| Peça | O que você constrói | Arquivos |
| --- | --- | --- |
| 1 | Projeto do zero e dependências | `package.json`, `index.html`, `public/` |
| 2 | O visual global (cores, fontes, botões) | `src/index.css` |
| 3 | Os dados dos jogadores | `src/data/jogadores.js` |
| 4 | As regras da votação | `src/services/votacaoService.js` |
| 5 | As rotas e o cabeçalho | `src/App.jsx`, `src/components/Header.jsx` |
| 6 | A página inicial | `src/pages/Home.jsx` |
| 7 | O card do jogador | `src/components/JogadorCard.jsx` |
| 8 | A página de votação | `src/pages/Votacao.jsx` |
| 9 | A página de resultado | `src/pages/Resultado.jsx` |
| 10 | O CSS das páginas e a responsividade | `src/App.css` |

### Árvore de pastas final

```text
VotacaoCraqueGalo/
├── public/
│   ├── escudo-galo.svg          ← escudo (cabeçalho e Home)
│   ├── fonts/                   ← Saira e Saira Condensed (.woff2)
│   └── jogadores/               ← fotos .webp de cada jogador
├── src/
│   ├── data/
│   │   └── jogadores.js
│   ├── services/
│   │   └── votacaoService.js
│   ├── components/
│   │   ├── Header.jsx
│   │   └── JogadorCard.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Votacao.jsx
│   │   └── Resultado.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

> 🤔 **Por que separar em pastas?** Cada pasta tem **uma** responsabilidade. Se a regra de contagem de votos estiver errada, você sabe que o problema está em `services/`, e não espalhado pelas telas.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto com o Vite

O **Vite** cria o projeto, sobe um servidor de desenvolvimento rápido e empacota tudo para produção. No terminal:

```bash
npm create vite@latest VotacaoCraqueGalo -- --template react
cd VotacaoCraqueGalo
npm install
```

- `--template react` escolhe o modelo **React com JavaScript**.
- `npm install` baixa as dependências para a pasta `node_modules`.

### 1.2 Instalar as bibliotecas do projeto

```bash
npm install react-router-dom react-icons
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | Já vieram no template (versão 19). O React monta a interface; o `react-dom` a desenha no navegador. |
| `react-router-dom` (v7) | Cria **rotas**: endereços como `/votacao` e `/resultado` que mostram telas diferentes sem recarregar a página. |
| `react-icons` | Ícones prontos como componentes. Está instalado no projeto, mas é **opcional** (nenhuma tela usa ainda; fica para os desafios). |

O template já traz o `vite`, o `@vitejs/plugin-react` e o **oxlint** (verificador de código, script `npm run lint`). O `vite.config.js` fica como veio:

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
```

### 1.3 Limpar o template

Apague o que não vamos usar: `src/assets/` (com o `react.svg`) e `public/vite.svg`. Esvazie `src/App.css` e `src/index.css` (deixe os arquivos, mas sem conteúdo).

### 1.4 Colocar os arquivos estáticos em `public/`

Copie do repositório para a sua pasta `public/`:

- `escudo-galo.svg`
- a pasta `fonts/` (`saira-400.woff2`, `saira-700.woff2`, `saira-800.woff2`, `saira-condensed-700.woff2`, `saira-condensed-800.woff2`)
- a pasta `jogadores/` (uma foto `.webp` por jogador, com o nome igual ao `id`: `everson.webp`, `gustavo-scarpa.webp`...)

> 🤔 **Por que em `public/`?** Tudo que está em `public/` é servido "do jeito que está", na **raiz** do site. Ou seja, `public/escudo-galo.svg` fica disponível em `/escudo-galo.svg`. Por isso, mais adiante, os caminhos das fotos começam com `/`.

### 1.5 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐓</text></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Craque do Jogo | Galo 2026</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- O ícone da aba é um **SVG embutido** com o emoji 🐓: um truque para ter favicon sem arquivo de imagem.
- `<div id="root">` é a "tomada" onde o React liga a aplicação.

### 1.6 Um `App.jsx` provisório

Para testar, substitua o conteúdo do `src/App.jsx` por:

```jsx
function App() {
  return <h1>Craque do Jogo</h1>;
}

export default App;
```

O `src/main.jsx` do template já está certo: ele importa o `index.css` e desenha o `<App />` dentro de `<StrictMode>` (um modo de desenvolvimento que ajuda a achar bugs).

### ✅ Checkpoint 1

Rode `npm run dev` e abra `http://localhost:5173`. Você deve ver "Craque do Jogo" num fundo branco. Abra também `http://localhost:5173/escudo-galo.svg`: o escudo deve aparecer (prova de que o `public/` está certo).

---

## Peça 2 — O visual global (`src/index.css`)

Vamos dar a cara alvinegra ao projeto antes de construir as telas.

### 2.1 Fontes locais

No topo do `index.css`, registre as fontes que estão em `public/fonts` com `@font-face`:

```css
@font-face { font-family: 'Saira Condensed'; src: url('/fonts/saira-condensed-700.woff2') format('woff2'); font-weight: 700; font-display: swap; }
@font-face { font-family: 'Saira Condensed'; src: url('/fonts/saira-condensed-800.woff2') format('woff2'); font-weight: 800; font-display: swap; }
@font-face { font-family: 'Saira'; src: url('/fonts/saira-400.woff2') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Saira'; src: url('/fonts/saira-700.woff2') format('woff2'); font-weight: 700; font-display: swap; }
@font-face { font-family: 'Saira'; src: url('/fonts/saira-800.woff2') format('woff2'); font-weight: 800; font-display: swap; }
```

> 🤔 **Por que fontes locais e não o Google Fonts?** Funcionam **sem internet** (ótimo para apresentar em sala) e não dependem de um serviço externo. `font-display: swap` mostra o texto com uma fonte reserva enquanto a fonte carrega.

### 2.2 Variáveis CSS

```css
:root {
  --preto: #0a0a0a;
  --grafite: #1a1a1a;
  --grafite-claro: #2e2e2e;
  --branco: #f5f5f5;
  --cinza: #a6a6a6;
  --ouro: #d4af37;
  --prata: #b8bcc4;
  --gramado: #2f9e44;
  --amarelo: #facc15;

  --fonte-titulo: 'Saira Condensed', 'Arial Narrow', sans-serif;
  --fonte-texto: 'Saira', 'Segoe UI', system-ui, sans-serif;

  color-scheme: dark;
}
```

**Variáveis CSS** (`--nome`) guardam valores reutilizáveis. Depois você escreve `color: var(--ouro)`. Se a cor mudar, muda num lugar só.

### 2.3 O fundo listrado

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: var(--fonte-texto);
  color: var(--branco);
  background-color: var(--preto);
  /* listras verticais bem discretas, como a camisa alvinegra */
  background-image:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.035) 0 70px, transparent 70px 140px),
    radial-gradient(ellipse at top, rgba(212, 175, 55, 0.12), transparent 60%);
}
```

`repeating-linear-gradient` repete uma faixa de 70 px clarinha e 70 px transparente: são as listras da camisa, sem nenhuma imagem.

### 2.4 Títulos, imagens e botões

```css
h1, h2, h3 {
  font-family: var(--fonte-titulo);
  font-weight: 800;
  line-height: 1.1;
  text-transform: uppercase;
  margin: 0;
}

img {
  max-width: 100%;
  display: block;
}

.botao {
  display: inline-block;
  border: 0;
  border-radius: 8px;
  padding: 0.75rem 1.4rem;
  font: 800 1rem var(--fonte-texto);
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.1s ease, filter 0.15s ease;
}

.botao:hover { filter: brightness(1.08); }
.botao:active { transform: translateY(2px); }
```

O arquivo final também tem `.botao-principal` (dourado), `.botao-secundario`, o foco visível (`:focus-visible`), o cabeçalho (`.topo`, `.topo-marca`, `.topo-escudo`, `.topo-titulo`, `.topo-menu`), a Home (`.home`, `.home-hero`, `.escudo`, `.balao`, `.placar-jogo`, `.home-acoes`, `.home-indicados`, `.home-indicados-lista`, `.home-numero`, `.home-suspenso`), o `.rodape`, uma media query para telas até 720 px e o respeito a `prefers-reduced-motion`. Consulte `src/index.css` no repositório para os detalhes visuais; você vai usar essas classes nas próximas peças.

### ✅ Checkpoint 2

Recarregue a página: o fundo ficou preto com listras discretas e o título "CRAQUE DO JOGO" aparece em maiúsculas com a fonte condensada.

> ⚠️ **Erro comum:** a fonte não muda. Confira se os arquivos estão em `public/fonts/` e se o caminho no `url()` começa com `/fonts/`.

---

## Peça 3 — Os dados dos jogadores (`src/data/jogadores.js`)

Antes de qualquer tela, precisamos dos **dados**. Crie a pasta `src/data/` e o arquivo `jogadores.js`. Cada jogador é um **objeto** com os mesmos campos:

```js
// O campo "situacao" indica a situação do jogador NESTE jogo:
//   'indicado' -> foi indicado ao prêmio de Craque do Jogo e pode receber votos
//   'suspenso' -> cumpriu suspensão e não entrou em campo (não pode receber votos)
//   'elenco'   -> demais jogadores do elenco (não podem receber votos)
// Atenção: o id de cada jogador é um TEXTO (ex.: 'fred'), e não um número.

const jogadores = [
  { id: 'gabriel-delfim', nome: 'Gabriel Delfim', numero: 1, posicao: 'GOL', foto: '/jogadores/gabriel-delfim.webp', situacao: 'elenco' },
  { id: 'everson', nome: 'Everson', numero: 22, posicao: 'GOL', foto: '/jogadores/everson.webp', situacao: 'indicado' },
  { id: 'lyanco', nome: 'Lyanco', numero: 13, posicao: 'ZAG', foto: '/jogadores/lyanco.webp', situacao: 'suspenso' },
  { id: 'renan-lodi', nome: 'Renan Lodi', numero: 6, posicao: 'LE', foto: '/jogadores/renan-lodi.webp', situacao: 'indicado' },
  { id: 'gustavo-scarpa', nome: 'Gustavo Scarpa', numero: 10, posicao: 'MEI', foto: '/jogadores/gustavo-scarpa.webp', situacao: 'indicado' },
  { id: 'mateo-cassierra', nome: 'Mateo Cassierra', numero: 9, posicao: 'ATA', foto: '/jogadores/mateo-cassierra.webp', situacao: 'indicado' },
  // ...demais jogadores do elenco, todos com situacao: 'elenco'
];

export default jogadores;
```

Complete a lista com os demais jogadores (o arquivo final tem 32, na ordem goleiros, zagueiros, laterais, meio-campistas e atacantes). As regras importantes:

- **4 indicados**: Everson, Renan Lodi, Gustavo Scarpa e Mateo Cassierra.
- **1 suspenso**: Lyanco.
- Todos os outros: `'elenco'`.
- O `foto` aponta para `public/jogadores/<id>.webp`.

> 🤔 **Por que o `id` é um texto como `'gustavo-scarpa'`?** Um id legível facilita a vida: no `localStorage` você vai ver `['everson', 'gustavo-scarpa']` em vez de `[2, 17]`, e o nome da foto é o próprio id.

> 🤔 **Por que um campo `situacao` em vez de três listas separadas?** Assim existe **uma única fonte de verdade**. Se o Lyanco voltar no próximo jogo, você muda uma palavra e todas as telas se ajustam.

### ✅ Checkpoint 3

Temporariamente, no `App.jsx`, importe `import jogadores from './data/jogadores';` e coloque `console.log(jogadores);` antes do `return`. No console do navegador (F12) deve aparecer um array com 32 objetos. Depois apague o teste.

---

## Peça 4 — As regras da votação (`src/services/votacaoService.js`)

Esta peça é o "cérebro" da aplicação. São funções JavaScript **puras de React**: nenhuma delas sabe o que é um componente. As telas só vão **chamar** essas funções.

### 4.1 O que é o `localStorage`?

O **`localStorage`** é uma pequena "gaveta" do navegador que guarda textos por site e **sobrevive** a recarregar a página e até a fechar o navegador. Ele só guarda **texto**, então usamos `JSON.stringify` para transformar um array em texto ao salvar e `JSON.parse` para voltar a array ao ler.

### 4.2 Listar jogadores

Crie `src/services/votacaoService.js`:

```js
import jogadores from '../data/jogadores';

// Chave usada para guardar os votos no localStorage do navegador.
const CHAVE_VOTOS = 'galo2026:craque-do-jogo';

export function listarJogadores() {
  return jogadores;
}

export function listarPorSituacao(situacao) {
  return jogadores.filter((j) => j.situacao === situacao);
}

export function obterSuspenso() {
  return jogadores.find((j) => j.situacao === 'suspenso') ?? null;
}
```

- `filter` devolve **todos** os que passam no teste (um array).
- `find` devolve **o primeiro** que passa (um objeto) ou `undefined`.
- `?? null` troca `undefined` por `null` ("não há suspenso").
- A chave tem um "prefixo" (`galo2026:`) para não colidir com outros projetos que rodem no mesmo `localhost:5173`.

### 4.3 Ler e salvar os votos

Os votos são guardados como um **array de ids**, na ordem em que foram dados. Exemplo: `['everson', 'gustavo-scarpa', 'everson']`. O total de votos é simplesmente `votos.length`.

```js
export function obterVotos() {
  try {
    const salvo = localStorage.getItem(CHAVE_VOTOS);
    return salvo ? JSON.parse(salvo) : [];
  } catch {
    return [];
  }
}

function salvarVotos(votos) {
  localStorage.setItem(CHAVE_VOTOS, JSON.stringify(votos));
}
```

- Se não houver nada salvo, `getItem` devolve `null` e começamos com `[]`.
- O `try/catch` protege contra um texto corrompido (ou um navegador que bloqueia o `localStorage`): em vez de quebrar a página, começamos do zero.
- `salvarVotos` **não** tem `export`: é um detalhe interno do serviço. As telas não precisam saber como os votos são salvos.

> 🤔 **Por que guardar um array de ids, e não um objeto com a contagem?** Porque assim dá para **desfazer o último voto** (basta tirar o último item) e saber a ordem dos votos. A contagem a gente calcula quando precisa.

### 4.4 Votar e desfazer

```js
export function registrarVoto(idJogador) {
  const jogador = jogadores.find((j) => j.id === idJogador);
  if (!jogador || jogador.situacao !== 'indicado') {
    throw new Error('Só é possível votar em jogadores indicados ao Craque do Jogo.');
  }
  const votos = [...obterVotos(), idJogador];
  salvarVotos(votos);
  return votos;
}

export function desfazerUltimoVoto() {
  const votos = obterVotos().slice(0, -1);
  salvarVotos(votos);
  return votos;
}
```

- `registrarVoto` **valida** antes de votar: a regra "só indicados recebem voto" mora aqui, e não na tela. Mesmo que alguém burle a interface, o serviço recusa.
- `[...obterVotos(), idJogador]` usa o **operador spread** (`...`) para criar um **novo** array com tudo o que havia mais o novo voto.
- `slice(0, -1)` devolve uma cópia sem o último elemento (num array vazio, devolve `[]`).
- As duas devolvem o array atualizado: isso vai facilitar a vida da tela de resultado.

### 4.5 Contar e calcular o resultado

Contar quantos votos cada um recebeu, com `reduce`:

```js
export function contarVotos(votos) {
  return votos.reduce((contagem, id) => {
    contagem[id] = (contagem[id] || 0) + 1;
    return contagem;
  }, {});
}
```

`reduce` percorre o array "acumulando" um resultado. Começamos com `{}` e, para cada id, somamos 1. `['everson', 'fred', 'everson']` vira `{ everson: 2, fred: 1 }`.

Agora o resultado completo: os indicados com `votos` e `percentual`, do mais votado ao menos votado:

```js
export function calcularResultado(votos) {
  const total = votos.length;
  const contagem = contarVotos(votos);
  return listarPorSituacao('indicado')
    .map((j) => {
      const qtd = contagem[j.id] || 0;
      return {
        ...j,
        votos: qtd,
        percentual: total === 0 ? 0 : (qtd / total) * 100,
      };
    })
    .sort((a, b) => b.votos - a.votos);
}
```

- Partimos dos **indicados** (e não dos votos): assim quem tem 0 votos também aparece no placar.
- `{ ...j, votos: qtd, ... }` copia todos os campos do jogador e acrescenta dois novos.
- `total === 0 ? 0 : ...` evita dividir por zero.
- `sort((a, b) => b.votos - a.votos)` ordena do **maior** para o **menor**. O primeiro da lista é o **Craque do Jogo**; o segundo, o **vice**.

Por último, zerar tudo:

```js
export function zerarVotos() {
  localStorage.removeItem(CHAVE_VOTOS);
}
```

### ✅ Checkpoint 4

Teste o serviço no `App.jsx`, temporariamente:

```jsx
import { registrarVoto, calcularResultado, obterVotos } from './services/votacaoService';

registrarVoto('everson');
registrarVoto('gustavo-scarpa');
console.log(obterVotos());
console.log(calcularResultado(obterVotos()));
```

No console: um array de ids e a lista dos 4 indicados com `votos` e `percentual`. Agora tente `registrarVoto('fred')`: deve aparecer o erro "Só é possível votar em jogadores indicados...". No F12, aba **Application** (ou **Armazenamento**) → **Local Storage**, você verá a chave `galo2026:craque-do-jogo`. Apague o teste e, para limpar, rode `localStorage.clear()` no console.

> ⚠️ **Erro comum:** colocar esse teste no `App.jsx` e esquecer lá. Com o `StrictMode`, ele pode até rodar duas vezes e registrar votos em dobro. Apague depois de testar!

---

## Peça 5 — As rotas e o cabeçalho

### 5.1 O que são rotas?

Nossa aplicação é uma **SPA** (*Single Page Application*): só existe **um** `index.html`. Mesmo assim, queremos endereços diferentes (`/`, `/votacao`, `/resultado`) mostrando telas diferentes, **sem recarregar** a página. O **React Router** faz isso: ele observa o endereço do navegador e decide qual componente mostrar.

### 5.2 Páginas provisórias

Crie a pasta `src/pages/` com três arquivos simples, só para testar as rotas. Por exemplo, `src/pages/Home.jsx`:

```jsx
function Home() {
  return <main className="home"><h1>Início</h1></main>;
}

export default Home;
```

Faça o mesmo para `Votacao.jsx` (`<main className="pagina"><h1>Votação</h1></main>`) e `Resultado.jsx`.

### 5.3 O `App.jsx` com as rotas

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Votacao from './pages/Votacao';
import Resultado from './pages/Resultado';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/votacao" element={<Votacao />} />
        <Route path="/resultado" element={<Resultado />} />
        {/* Qualquer outro endereço volta para a Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="rodape">DIAW 2026, PUC Minas</footer>
    </BrowserRouter>
  );
}

export default App;
```

- **`<BrowserRouter>`** liga o React Router ao endereço do navegador. Tudo que usa rotas precisa estar **dentro** dele.
- **`<Routes>`** escolhe **uma** das `<Route>` de acordo com o endereço.
- **`<Route path="..." element={...} />`**: "quando o endereço for `path`, mostre `element`".
- **`path="*"`** pega qualquer endereço que não casou com os anteriores. **`<Navigate to="/" replace />`** redireciona para a Home; o `replace` troca o endereço errado no histórico (o botão Voltar não fica preso nele).
- O `<Header />` e o rodapé ficam **fora** do `<Routes>`: aparecem em todas as páginas.

### 5.4 O cabeçalho (`src/components/Header.jsx`)

Crie a pasta `src/components/` e o `Header.jsx`:

```jsx
import { NavLink } from 'react-router-dom';

function Header() {
  return (
    <header className="topo">
      <NavLink to="/" className="topo-marca">
        <img src="/escudo-galo.svg" alt="Escudo do Atlético Mineiro" className="topo-escudo" />
        <span className="topo-titulo">
          Craque do Jogo
          <small>Galo 2026</small>
        </span>
      </NavLink>

      <nav className="topo-menu">
        <NavLink to="/" end>Início</NavLink>
        <NavLink to="/votacao">Votar</NavLink>
        <NavLink to="/resultado">Resultado</NavLink>
      </nav>
    </header>
  );
}

export default Header;
```

- **`<NavLink>`** é um link do React Router: troca de página **sem recarregar**. Diferente do `<a href>`, que recarregaria tudo do zero.
- O `NavLink` ganha automaticamente a classe **`active`** quando o endereço é o dele. O CSS `.topo-menu a.active` (fundo branco, texto preto) usa isso para destacar a página atual.
- **`end`** no "Início": sem ele, `/` estaria "ativo" em **todas** as páginas (porque todo endereço começa com `/`).

> 🤔 **`Link` ou `NavLink`?** Os dois navegam sem recarregar. Use `NavLink` em **menus** (precisa saber se está ativo) e `Link` no resto (botões, links no meio do texto).

### ✅ Checkpoint 5

Com `npm run dev`, clique em **Início**, **Votar** e **Resultado**: o título muda, o endereço muda, o item do menu fica destacado e a página **não** pisca (não recarrega). Digite `http://localhost:5173/qualquercoisa`: você volta para a Home.

> ⚠️ **Erro comum:** `useHref() may be used only in the context of a <Router> component`. Significa que algum `Link`/`NavLink` ficou **fora** do `<BrowserRouter>`.

---

## Peça 6 — A página inicial (`src/pages/Home.jsx`)

### 6.1 Buscar os dados no serviço

```jsx
import { Link } from 'react-router-dom';
import { listarPorSituacao, obterSuspenso } from '../services/votacaoService';

function Home() {
  const indicados = listarPorSituacao('indicado');
  const suspenso = obterSuspenso();
```

Repare: a tela **não** sabe filtrar jogadores. Ela pede ao serviço.

### 6.2 O "hero": escudo e balão com o placar

```jsx
  return (
    <main className="home">
      <section className="home-hero">
        <figure className="escudo">
          <img src="/escudo-galo.svg" alt="Escudo do Atlético Mineiro" />
          <figcaption>Arena MRV</figcaption>
        </figure>

        <div className="balao">
          <p className="placar-jogo" aria-label="Placar final: Atlético 3, Cruzeiro 1">
            <span>Atlético</span>
            <strong>3 x 1</strong>
            <span>Cruzeiro</span>
          </p>
          <h1>Fim de jogo! Quem foi o craque?</h1>
          <p>
            O Galo venceu o clássico e quatro jogadores foram <strong>indicados</strong> ao prêmio de
            <strong> Craque do Jogo</strong>. Agora é com você, Massa: escolha quem jogou mais. O mais
            votado leva o troféu. Pode votar quantas vezes quiser.
          </p>
          <div className="home-acoes">
            <Link to="/votacao" className="botao botao-principal">Votar no craque</Link>
            <Link to="/resultado" className="botao botao-secundario">Ver parcial</Link>
          </div>
        </div>
      </section>
```

- No JSX usamos **`className`** em vez de `class` (porque `class` é palavra reservada do JavaScript).
- `aria-label` dá aos leitores de tela uma frase clara ("Atlético 3, Cruzeiro 1") em vez de "Atlético 3 x 1 Cruzeiro" lido em pedaços.
- Os botões são `<Link>` com a classe `botao`: parecem botões, mas navegam.

### 6.3 A faixa dos indicados: listas com `.map()`

```jsx
      <section className="home-indicados">
        <h2>Indicados ao Craque do Jogo</h2>
        <ul className="home-indicados-lista">
          {indicados.map((j) => (
            <li key={j.id}>
              <img src={j.foto} alt={j.nome} />
              <span className="home-numero">{j.numero}</span>
              <span>{j.nome}</span>
            </li>
          ))}
        </ul>
```

- **`{ }` no JSX** abre uma "janela" para JavaScript. Dentro dela, `indicados.map(...)` transforma cada jogador em um `<li>`.
- **`key={j.id}`**: cada item de uma lista precisa de uma chave **única e estável**. É como o React sabe quem é quem quando a lista muda. Por isso o `id` é ótimo para isso.

### 6.4 Renderização condicional: o suspenso

```jsx
        {suspenso && (
          <p className="home-suspenso">
            Fora deste jogo: <strong>{suspenso.nome}</strong>, que cumpriu suspensão pelo terceiro cartão amarelo.
          </p>
        )}
      </section>
    </main>
  );
}

export default Home;
```

`{condição && <elemento>}` é o jeito mais comum de dizer "mostre isso **só se**...". Se `suspenso` for `null`, nada aparece.

### ✅ Checkpoint 6

A Home deve mostrar o escudo no círculo listrado, o balão com **3 x 1**, os botões **Votar no craque** e **Ver parcial** (que levam às outras páginas) e a faixa com os **4 indicados** (foto, número, nome) e o aviso sobre o **Lyanco**.

> ⚠️ **Erro comum:** fotos quebradas. Confira se o arquivo existe em `public/jogadores/` com o **mesmo nome** do campo `foto` (maiúsculas, hífens e extensão `.webp`).

---

## Peça 7 — O card do jogador (`src/components/JogadorCard.jsx`)

Na votação, vamos mostrar jogadores em três situações: **indicados** (com botão), **suspenso** e **elenco** (sem botão). Em vez de três componentes, criamos **um** card flexível, controlado por **props**.

### 7.1 Props

**Props** são as "configurações" que o componente pai passa ao filho, como atributos de uma tag: `<JogadorCard jogador={j} selecionado={true} />`. Dentro do componente, elas chegam como um objeto.

### 7.2 O selo de cada situação

```jsx
// Texto do selo exibido de acordo com a situação do jogador.
// Jogadores do elenco ('elenco') não têm selo.
const SELOS = {
  indicado: 'Indicado',
  suspenso: 'Suspenso',
};
```

Um **objeto de mapeamento**: `SELOS['indicado']` dá `'Indicado'`; `SELOS['elenco']` dá `undefined` (sem selo). É bem mais limpo que uma sequência de `if`.

### 7.3 O componente

```jsx
function JogadorCard({ jogador, selecionado = false, onSelecionar }) {
  const { nome, numero, posicao, foto, situacao } = jogador;
  const selo = SELOS[situacao];
```

- `{ jogador, selecionado = false, onSelecionar }` é **desestruturação** das props, com **valor padrão** para `selecionado`.
- A segunda linha desestrutura o próprio jogador, para escrever `nome` em vez de `jogador.nome`.

O JSX. A classe do card é montada com uma **template string** de acordo com a situação e a seleção:

```jsx
  return (
    <article className={`card card-${situacao}${selecionado ? ' card-selecionado' : ''}`}>
      {selo && <span className={`selo selo-${situacao}`}>{selo}</span>}

      <img src={foto} alt={nome} className="card-foto" />

      <div className="card-corpo">
        <h3 className="card-nome">
          <span className="card-numero">{numero}</span> {nome}
        </h3>
        <p className="card-posicao">{posicao}</p>
```

Um Everson selecionado fica com `className="card card-indicado card-selecionado"`. O CSS cuida do resto (borda dourada para indicado, preto e branco para elenco, contorno verde para selecionado).

E o botão, que **só aparece se** o pai passar a função `onSelecionar`:

```jsx
        {onSelecionar && (
          <button
            type="button"
            className="botao botao-selecionar"
            aria-pressed={selecionado}
            onClick={() => onSelecionar(jogador)}
          >
            {selecionado ? '✓ Selecionado' : 'Selecionar'}
          </button>
        )}
      </div>
    </article>
  );
}

export default JogadorCard;
```

- **Funções como props**: o card **não decide** o que acontece ao clicar. Ele só "avisa" o pai, chamando `onSelecionar(jogador)`. Quem decide é a página. Isso deixa o card reutilizável.
- `onClick={() => onSelecionar(jogador)}`: passamos uma **função** (a seta). Se escrevêssemos `onClick={onSelecionar(jogador)}`, ela seria **executada na hora** de desenhar, e não no clique!
- `aria-pressed` diz ao leitor de tela que o botão está "ligado" ou "desligado".

> 🤔 **Por que o card não guarda se está selecionado?** Porque só pode haver **um** selecionado por vez. Se cada card tivesse sua própria memória, dois poderiam ficar selecionados. Quem sabe "qual é o escolhido" é o pai (a página), e ele avisa cada card pela prop `selecionado`.

### ✅ Checkpoint 7

Ainda não aparece nada novo (o card será usado na próxima peça), mas o projeto deve continuar rodando sem erros no terminal.

---

## Peça 8 — A página de votação (`src/pages/Votacao.jsx`)

Aqui entra o **estado**: dados que mudam enquanto o usuário usa a página.

### 8.1 O que é estado (`useState`)?

`const [valor, setValor] = useState(valorInicial)` cria uma "memória" do componente:
- `valor` é o valor atual;
- `setValor(novo)` troca o valor **e faz o React redesenhar** o componente.

Uma variável comum (`let x = 1`) não serve: ela é recriada a cada redesenho e mudá-la não atualiza a tela.

### 8.2 Dados e estados

```jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import JogadorCard from '../components/JogadorCard';
import {
  listarPorSituacao,
  obterSuspenso,
  registrarVoto,
} from '../services/votacaoService';

function Votacao() {
  const indicados = listarPorSituacao('indicado');
  const elenco = listarPorSituacao('elenco');
  const suspenso = obterSuspenso();

  // Jogador escolhido, mas que ainda não teve o voto confirmado
  const [selecionado, setSelecionado] = useState(null);
  // Nomes dos jogadores votados desde que o usuário abriu a página
  const [historico, setHistorico] = useState([]);
```

Dois estados:
- `selecionado`: o jogador escolhido (um objeto) ou `null`.
- `historico`: os nomes votados **nesta visita** à página (some ao sair; os votos de verdade ficam no `localStorage`).

### 8.3 Confirmar o voto

```jsx
  function handleConfirmar() {
    registrarVoto(selecionado.id);
    setHistorico([...historico, selecionado.nome]);
    setSelecionado(null);
  }
```

1. O serviço registra o voto (e salva no `localStorage`).
2. Criamos um **novo** array de histórico com o nome no fim.
3. Limpamos a seleção para o próximo voto.

> ⚠️ **Erro comum:** fazer `historico.push(nome)`. Isso altera o array **existente**, e o React não percebe a mudança (ele compara se é o **mesmo** array). Sempre crie um novo: `[...historico, nome]`.

### 8.4 A grade dos indicados

```jsx
  return (
    <main className="pagina">
      <header className="pagina-cabecalho">
        <h1>Quem foi o craque do jogo?</h1>
        <p>Selecione um dos indicados e confirme o seu voto.</p>
      </header>

      <section className="grade-indicados">
        {indicados.map((j) => (
          <JogadorCard
            key={j.id}
            jogador={j}
            selecionado={selecionado?.id === j.id}
            onSelecionar={setSelecionado}
          />
        ))}
      </section>
```

- `selecionado?.id === j.id`: o card está selecionado se o id bater. O `?.` (**encadeamento opcional**) evita erro quando `selecionado` é `null`.
- `onSelecionar={setSelecionado}`: passamos **a própria função de estado**! Quando o card chamar `onSelecionar(jogador)`, na prática estará chamando `setSelecionado(jogador)`.

### 8.5 A barra de confirmação

```jsx
      <div className="confirmacao">
        <p>
          {selecionado
            ? <>Seu voto vai para <strong>{selecionado.nome}</strong>.</>
            : 'Nenhum jogador selecionado.'}
        </p>
        <button
          type="button"
          className="botao botao-principal"
          disabled={!selecionado}
          onClick={handleConfirmar}
        >
          Confirmar voto
        </button>
      </div>
```

- O **operador ternário** `condição ? A : B` escolhe entre dois conteúdos.
- `<>...</>` é um **Fragment**: agrupa elementos sem criar uma tag extra.
- `disabled={!selecionado}`: o botão só fica clicável quando há alguém selecionado. Isso também impede `handleConfirmar` de rodar com `selecionado` nulo.

No CSS, a `.confirmacao` usa `position: sticky; bottom: 0;`: ela "gruda" no rodapé da tela enquanto você rola a página, sempre à mão.

### 8.6 O histórico da sessão

```jsx
      {historico.length > 0 && (
        <section className="historico" aria-live="polite">
          <h2>
            Seus votos nesta sessão: {historico.length} {historico.length === 1 ? 'voto' : 'votos'}
          </h2>
          <ol className="historico-lista">
            {historico.map((nome, indice) => (
              <li key={indice}>{nome}</li>
            ))}
          </ol>
          <Link to="/resultado">Ver parcial</Link>
        </section>
      )}
```

- `aria-live="polite"` faz leitores de tela anunciarem quando a lista muda.
- Aqui a `key` é o **índice**. Normalmente evitamos isso, mas neste caso a lista só **cresce no fim** e os nomes se repetem (não servem de chave), então o índice é seguro.
- Repare no plural: `historico.length === 1 ? 'voto' : 'votos'`. Detalhes assim deixam a interface caprichada.

### 8.7 Suspenso e demais jogadores

O **mesmo** `JogadorCard`, agora **sem** `onSelecionar` (logo, sem botão):

```jsx
      {suspenso && (
        <section className="demais">
          <h2>Suspenso</h2>
          <p className="demais-legenda">Não entrou em campo e não pode receber votos.</p>
          <div className="grade-elenco">
            <JogadorCard jogador={suspenso} />
          </div>
        </section>
      )}

      <section className="demais">
        <h2>Demais jogadores do elenco</h2>
        <p className="demais-legenda">Não foram indicados ao prêmio neste jogo.</p>
        <div className="grade-elenco">
          {elenco.map((j) => (
            <JogadorCard key={j.id} jogador={j} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Votacao;
```

> 🤔 **Viu o poder do componente reutilizável?** Um único `JogadorCard` serve para os três casos. A diferença está só nas props que você passa.

### ✅ Checkpoint 8

Na página **Votar**:
- clique em **Selecionar** num indicado: o texto vira **✓ Selecionado** e a barra diz "Seu voto vai para ...";
- clique em outro: a seleção **muda** (só um por vez);
- **Confirmar voto**: a seleção é limpa e o nome aparece no histórico;
- vote várias vezes e veja a contagem "Seus votos nesta sessão: N votos";
- abaixo, o Lyanco (suspenso) e o elenco aparecem **sem botão**.

Ainda sem o `App.css` completo o visual estará simples; isso fica para a Peça 10.

---

## Peça 9 — A página de resultado (`src/pages/Resultado.jsx`)

### 9.1 Estado inicial vindo do `localStorage`

```jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  obterVotos,
  calcularResultado,
  desfazerUltimoVoto,
  zerarVotos,
} from '../services/votacaoService';

function formatarPercentual(valor) {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
}

function Resultado() {
  const [votos, setVotos] = useState(() => obterVotos());
```

- `toLocaleString('pt-BR', ...)` formata no padrão brasileiro: `33.333` vira `"33,3"`.
- **`useState(() => obterVotos())`**: passamos uma **função** em vez do valor. Isso é a **inicialização preguiçosa**: o React chama `obterVotos()` só **uma vez**, na primeira renderização, e não a cada redesenho (ler e converter o JSON toda hora seria desperdício).

### 9.2 Valores derivados

Tudo o que dá para **calcular** a partir de `votos` **não** vira estado:

```jsx
  // Valores derivados do estado: recalculados a cada renderização
  const total = votos.length;
  const resultado = calcularResultado(votos);
  const craque = resultado[0];
  const vice = resultado[1];
  const vantagem = craque.votos - vice.votos;
```

> 🤔 **Por que não criar um estado para `total` ou `resultado`?** Porque eles **dependem** de `votos`. Se fossem estados separados, você teria que lembrar de atualizar todos juntos, e um dia esqueceria. Calculando a cada renderização, eles estão **sempre certos**. Regra prática: guarde no estado o **mínimo**; o resto, calcule.

Uma função auxiliar para a classe de cada linha do placar:

```jsx
  function classeDoItem(indice) {
    if (indice === 0) return 'placar-item placar-craque';
    if (indice === 1) return 'placar-item placar-vice';
    return 'placar-item';
  }
```

### 9.3 Desfazer e zerar

```jsx
  function handleDesfazer() {
    setVotos(desfazerUltimoVoto());
  }

  function handleZerar() {
    if (window.confirm('Apagar todos os votos e reiniciar a votação?')) {
      zerarVotos();
      setVotos([]);
    }
  }
```

- Lembra que `desfazerUltimoVoto()` **devolve** o array atualizado? Agora isso compensa: uma linha atualiza o `localStorage` **e** o estado.
- `window.confirm` mostra uma caixa "OK / Cancelar" nativa do navegador. Ação destrutiva sempre pede confirmação!

### 9.4 Cabeçalho e estado vazio

```jsx
  return (
    <main className="pagina">
      <header className="pagina-cabecalho">
        <h1>Parcial: Craque do Jogo</h1>
        <p className="total-votos">
          <strong>{total.toLocaleString('pt-BR')}</strong> {total === 1 ? 'voto computado' : 'votos computados'}
        </p>
      </header>

      {total === 0 ? (
        <div className="vazio">
          <p>Nenhum voto ainda. Escolha o craque do jogo para ver a parcial.</p>
          <Link to="/votacao" className="botao botao-principal">Ir para a votação</Link>
        </div>
      ) : (
        <>
```

Sempre pense no **estado vazio**: o que o usuário vê quando ainda não há dados? Uma mensagem amigável e um caminho para resolver é muito melhor que uma tela em branco.

### 9.5 A disputa pela liderança

```jsx
          <p className="disputa">
            {vantagem === 0
              ? `Empate na liderança entre ${craque.nome} e ${vice.nome}!`
              : `${craque.nome} lidera com ${vantagem} ${vantagem === 1 ? 'voto' : 'votos'} de vantagem sobre ${vice.nome}.`}
          </p>
```

### 9.6 O placar com barras

```jsx
          <ol className="placar">
            {resultado.map((j, indice) => (
              <li key={j.id} className={classeDoItem(indice)}>
                <span className="placar-posicao">{indice + 1}º</span>
                <img src={j.foto} alt={j.nome} className="placar-foto" />
                <div className="placar-info">
                  <div className="placar-linha">
                    <span className="placar-nome">{j.nome}</span>
                    {indice === 0 && <span className="selo-placar selo-craque">Craque do jogo</span>}
                    {indice === 1 && <span className="selo-placar selo-vice">Vice</span>}
                  </div>
                  <div className="barra">
                    <div className="barra-preenchida" style={{ width: `${j.percentual}%` }} />
                  </div>
                  <span className="placar-numeros">
                    {formatarPercentual(j.percentual)} ({j.votos} {j.votos === 1 ? 'voto' : 'votos'})
                  </span>
                </div>
              </li>
            ))}
          </ol>
```

- **`style={{ width: ... }}`**: no JSX, `style` recebe um **objeto** JavaScript (por isso as chaves duplas: uma para "abrir JavaScript", outra para o objeto). A largura da barra é o próprio percentual. Simples e eficaz!
- Como o resultado já vem **ordenado**, o índice 0 é o craque e o 1 é o vice.

### 9.7 Os botões

```jsx
          <div className="resultado-acoes">
            <button type="button" className="botao botao-desfazer" onClick={handleDesfazer}>
              Desfazer último voto
            </button>
            <button type="button" className="botao botao-zerar" onClick={handleZerar}>
              Zerar votação
            </button>
          </div>
        </>
      )}
    </main>
  );
}

export default Resultado;
```

### ✅ Checkpoint 9

- Sem votos: a página mostra "Nenhum voto ainda" e o botão **Ir para a votação**.
- Vote algumas vezes e volte: o total, a frase da disputa ("... lidera com N votos de vantagem..." ou "Empate...") e as barras aparecem; o 1º tem o selo **Craque do jogo** e o 2º, **Vice**.
- **Desfazer último voto** tira um voto; **Zerar votação** pede confirmação e apaga tudo.
- **Recarregue a página (F5)**: os votos continuam lá. É o `localStorage` funcionando!

---

## Peça 10 — O CSS das páginas e a responsividade (`src/App.css`)

O `App.css` (importado no `App.jsx`) estiliza as páginas de votação e resultado. Ele tem ~400 linhas; aqui estão as partes conceitualmente importantes. Consulte o arquivo final para os detalhes visuais.

### 10.1 Grades com CSS Grid

```css
/* 4 indicados: 4 colunas fixas no desktop (2 no tablet e 1 no celular) */
.grade-indicados {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.2rem;
}

.grade-elenco {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 0.9rem;
}
```

- `repeat(4, 1fr)`: quatro colunas de larguras iguais.
- `repeat(auto-fill, minmax(140px, 1fr))`: "coloque **quantas colunas couberem**, cada uma com no mínimo 140 px". A grade do elenco se ajusta sozinha a qualquer tela, sem media query.

### 10.2 O card e a foto vertical

```css
.card {
  position: relative; /* para o selo se posicionar dentro do card */
  background: var(--grafite);
  border: 2px solid var(--grafite-claro);
  border-radius: 10px;
  overflow: hidden;
  transition: transform 0.2s ease, outline-color 0.2s ease;
}

.card-foto {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  object-position: 50% 0;
  background: var(--branco);
}
```

- `aspect-ratio: 3 / 4` reserva o espaço da foto em formato **retrato**.
- `object-fit: cover` preenche o espaço recortando o excesso; `object-position: 50% 0` recorta **por baixo**, para não cortar o rosto.

### 10.3 Os estados do card

```css
/* Demais jogadores do elenco ficam em preto e branco */
.card-elenco {
  filter: grayscale(1);
  opacity: 0.85;
}

/* Card selecionado: contorno verde e o card "sobe" um pouco */
.card-selecionado {
  outline: 5px solid var(--gramado);
  outline-offset: 4px;
  transform: translateY(-8px);
}
```

Crie também `.card-indicado` (borda dourada), `.card-suspenso` (amarelo), `.selo` (com `position: absolute` no canto do card), `.selo-indicado`, `.selo-suspenso`, `.botao-selecionar` e `.card-selecionado .botao-selecionar` (verde).

> 🤔 **Viu a ligação com o JSX?** Lá na Peça 7, a classe `card-${situacao}` gera `card-indicado`, `card-suspenso` ou `card-elenco`. Aqui cada uma ganha seu visual. O React cuida da **lógica**; o CSS, da **aparência**.

### 10.4 A barra que gruda

```css
.confirmacao {
  position: sticky;
  bottom: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.9rem 1.2rem;
  background: var(--preto);
  border: 3px solid var(--ouro);
  border-radius: 10px;
}

.botao:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  filter: none;
  transform: none;
}
```

`position: sticky` com `bottom: 0` faz a barra se comportar normalmente até encostar no rodapé da janela; aí ela "gruda" enquanto você rola.

### 10.5 O resto das classes

Para o histórico e as seções: `.pagina`, `.pagina-cabecalho`, `.historico`, `.historico-lista`, `.demais`, `.demais-legenda`.

Para o resultado: `.total-votos`, `.disputa`, `.placar`, `.placar-item`, `.placar-craque` (dourado), `.placar-vice` (prata), `.placar-posicao`, `.placar-foto`, `.placar-info`, `.placar-linha`, `.placar-nome`, `.selo-placar`, `.selo-craque`, `.selo-vice`, `.barra`, `.barra-preenchida` (com cor diferente dentro de `.placar-craque` e `.placar-vice`), `.placar-numeros`, `.vazio`, `.resultado-acoes`, `.botao-desfazer`, `.botao-zerar`.

### 10.6 Responsividade com media queries

```css
@media (max-width: 900px) {
  .grade-indicados {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 520px) {
  .grade-indicados {
    grid-template-columns: 1fr;
  }

  .placar-foto {
    width: 60px;
    height: 80px;
  }
}
```

Uma **media query** aplica regras só quando a condição é verdadeira. Aqui: 4 colunas no desktop, 2 até 900 px e 1 até 520 px.

### ✅ Checkpoint 10

- Na votação: os indicados em 4 colunas com borda dourada e selo **Indicado**; o selecionado ganha contorno verde e "sobe"; o elenco aparece em preto e branco; a barra de confirmação gruda no rodapé ao rolar.
- No resultado: o craque em dourado, o vice em prata, barras proporcionais.
- Abra o F12 → modo responsivo (ícone de celular) e diminua a largura: 4 → 2 → 1 coluna.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sobe sem erros; `npm run build` gera a pasta `dist/` sem erros.
- [ ] O menu destaca a página atual; trocar de página não recarrega.
- [ ] Um endereço inexistente (`/abc`) volta para a Home.
- [ ] A Home mostra o placar 3 x 1, os 4 indicados e o suspenso.
- [ ] Só é possível selecionar **um** indicado por vez; **Confirmar voto** fica desabilitado sem seleção.
- [ ] Depois de confirmar, a seleção é limpa e o voto aparece no histórico da sessão.
- [ ] Suspenso e elenco aparecem sem botão.
- [ ] O resultado mostra total, disputa (ou empate), placar ordenado, percentuais e selos de craque e vice.
- [ ] Os plurais estão certos ("1 voto", "2 votos").
- [ ] **Desfazer** tira um voto; **Zerar** pede confirmação.
- [ ] Os votos sobrevivem a um F5 (veja a chave `galo2026:craque-do-jogo` no Local Storage).
- [ ] O layout se adapta a 900 px e 520 px.
- [ ] As fontes Saira aparecem mesmo sem internet.

---

## 🚀 Desafios para ir além

1. **Ícones**: o `react-icons` já está instalado. Coloque um troféu (`FaTrophy`) no selo do craque e um ícone de urna no botão **Confirmar voto**.
2. **Mensagem de sucesso**: depois de confirmar, mostre por 2 segundos "Voto registrado para X!" (dica: um estado para a mensagem e um `setTimeout` dentro de um `useEffect`, com faxina).
3. **Tratar o erro do serviço**: envolva o `registrarVoto` em `try/catch` e mostre a mensagem de erro na tela. Teste chamando-o com o id de um jogador do elenco.
4. **Empate com três ou mais**: hoje a frase de empate fala só de dois jogadores. Faça a mensagem listar todos os empatados na liderança.
5. **Novo jogo**: crie um arquivo `data/jogo.js` com adversário, placar e estádio, e faça a Home ler dele em vez de ter o texto fixo.
6. **Publicar**: faça deploy na Vercel ou Netlify. Atenção: com `BrowserRouter`, recarregar `/resultado` num servidor estático dá 404. Pesquise como configurar um *rewrite* para o `index.html` (ou experimente o `HashRouter` e compare).

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de interface (JSX); a "peça de LEGO" do React. |
| **JSX** | HTML dentro do JavaScript. Use `className` em vez de `class` e `{ }` para JavaScript. |
| **Props** | Dados (e funções) que o pai passa para o filho. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **Inicialização preguiçosa** | `useState(() => calculo())`: o cálculo roda só na primeira renderização. |
| **Valor derivado** | Algo calculado a partir do estado a cada renderização, sem ser estado. |
| **Renderização condicional** | Mostrar algo só se uma condição for verdadeira (`&&` ou `? :`). |
| **`key`** | Identificador único de cada item de uma lista renderizada. |
| **Spread (`...`)** | Copia os itens de um array ou os campos de um objeto para um novo. |
| **SPA** | Aplicação de página única: um só HTML, telas trocadas pelo JavaScript. |
| **Rota** | Associação entre um endereço (`/votacao`) e um componente. |
| **`Link` / `NavLink`** | Links do React Router que navegam sem recarregar; o `NavLink` sabe se está ativo. |
| **`Navigate`** | Componente que redireciona para outro endereço. |
| **`localStorage`** | Armazenamento de texto do navegador que sobrevive a recarregar a página. |
| **JSON** | Formato de texto para dados; `JSON.stringify` (objeto → texto) e `JSON.parse` (texto → objeto). |
| **Media query** | Regra CSS aplicada só em certas condições (ex.: largura da tela). |
| **`position: sticky`** | Elemento que rola normalmente até "grudar" numa borda da tela. |

**Documentação oficial**

- React: [react.dev/learn](https://react.dev/learn) · [Estado: a memória de um componente](https://pt-br.react.dev/learn/state-a-components-memory) · [Renderizando listas](https://pt-br.react.dev/learn/rendering-lists)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · [A pasta public](https://vite.dev/guide/assets#the-public-directory)
- React Router: [reactrouter.com](https://reactrouter.com/home)
- MDN: [localStorage](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage) · [JSON](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON) · [Array.reduce](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce) · [CSS Grid](https://developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout) · [position](https://developer.mozilla.org/pt-BR/docs/Web/CSS/position) · [object-position](https://developer.mozilla.org/pt-BR/docs/Web/CSS/object-position) · [@font-face](https://developer.mozilla.org/pt-BR/docs/Web/CSS/@font-face)

Parabéns! 🐓 Você montou peça por peça uma aplicação React com rotas, estado e armazenamento local. Agora escolha um desafio e continue construindo.
