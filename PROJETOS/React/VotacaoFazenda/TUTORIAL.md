# 🧱 Tutorial: construindo a Votação A Fazenda passo a passo

> Neste tutorial você vai construir, do zero, um site em **React + Vite** com **três páginas** (Início, Votar e Resultado) para a votação de eliminação de *A Fazenda 2026*: o visitante vê quem está na roça, vota em quem deve sair e acompanha a parcial com barras de porcentagem. Os votos ficam guardados no próprio navegador.

Pense neste projeto como uma caixa de **peças de LEGO**. Você vai começar com a base vazia e encaixar **uma peça de cada vez**, conferindo a cada passo (**✅ Checkpoint**) se ela ficou firme. No final, você terá exatamente o projeto desta pasta.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar. Errar um nome e descobrir o porquê é a melhor aula.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e organizar as pastas por responsabilidade (`data`, `services`, `components`, `pages`).
- Criar **componentes** e passar **props**, inclusive **funções** como props.
- Usar **renderização condicional** (mostrar ou esconder partes da tela) e **listas** com `map` e `key`.
- Guardar dados na tela com **estado** (`useState`) e entender a forma funcional do setter.
- Criar um site com **várias páginas** usando **rotas** (React Router: `BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`).
- Salvar dados no navegador com **`localStorage`** e **JSON**.
- Separar a **regra de negócio** (o serviço de votação) da **interface**.
- Usar fontes locais, variáveis CSS, CSS Grid e alguns truques visuais (balão de fala, cartaz de "procurado", fundo de madeira).

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
| --- | --- | --- |
| **Node.js 20 ou superior** | Rodar o Vite e o npm | [nodejs.org](https://nodejs.org/) (versão LTS). Confira com `node -v` |
| **Editor de código** | Escrever o projeto | [VS Code](https://code.visualstudio.com/) |
| **Imagens** | Logo, fazendeiro e fotos dos participantes | Use as da pasta `public/` deste repositório (ou imagens suas) |
| **Fontes Rye e Nunito** (`.woff2`) | O visual de "faroeste" | Estão em `public/fonts/` deste repositório, ou baixe no [Google Fonts](https://fonts.google.com/) |

> ✅ Este projeto **não usa API, servidor nem chave secreta**. Tudo roda no navegador.

---

## 🗺️ Mapa das peças

```text
Peça 1 ─ Projeto do zero (Vite + React + react-router-dom + react-icons)
Peça 2 ─ Imagens, fontes e o estilo global (index.css)
Peça 3 ─ Os dados: data/participantes.js
Peça 4 ─ A regra de negócio: services/votacaoService.js
Peça 5 ─ Rotas: App.jsx com BrowserRouter, Routes e Route
Peça 6 ─ O cabeçalho com menu: components/Header.jsx (NavLink)
Peça 7 ─ A página inicial: pages/Home.jsx
Peça 8 ─ O card reaproveitável: components/ParticipanteCard.jsx
Peça 9 ─ A página de votação: pages/Votacao.jsx (estado + função como prop)
Peça 10 ─ A página de resultado: pages/Resultado.jsx (placar e barras)
Peça 11 ─ Os estilos das páginas (App.css) e responsividade
```

Como as peças conversam:

```text
 data/participantes.js  ──▶  services/votacaoService.js  ◀──▶  localStorage
                                       ▲
                     ┌─────────────────┼──────────────────┐
                 pages/Home      pages/Votacao      pages/Resultado
                                       │
                          components/ParticipanteCard
 App.jsx ─▶ <BrowserRouter> <Header/> <Routes> ... </Routes> <footer/>
```

A árvore final de pastas:

```text
VotacaoFazenda/
├── public/
│   ├── logo-fazenda.jpg
│   ├── fazendeiro.jpg
│   ├── fonts/            ← rye.woff2, nunito-400/700/800.woff2
│   └── participantes/    ← 26 fotos (ex.: daniel-erthal.jpg)
├── src/
│   ├── data/participantes.js
│   ├── services/votacaoService.js
│   ├── components/
│   │   ├── Header.jsx
│   │   └── ParticipanteCard.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Votacao.jsx
│   │   └── Resultado.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .oxlintrc.json
├── index.html
├── package.json
└── vite.config.js
```

---

## Peça 1 — Criando o projeto do zero

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest VotacaoFazenda -- --template react
cd VotacaoFazenda
npm install
npm install react-router-dom react-icons
```

- **Vite** é a ferramenta que roda o projeto em desenvolvimento (atualiza a tela assim que você salva) e gera a versão final.
- `--template react` escolhe o modelo React em JavaScript.
- `npm install` baixa as dependências para a pasta `node_modules`.

| Dependência | Para que serve |
| --- | --- |
| `react` / `react-dom` | Montar a interface em componentes e colocá-la na página |
| `react-router-dom` | Criar **rotas**: várias "páginas" num único site React |
| `react-icons` | Ícones prontos (opcional neste projeto, fica disponível para os desafios) |
| `vite`, `@vitejs/plugin-react`, `oxlint` | Servidor de desenvolvimento, build e verificação de código |

O `vite.config.js` gerado já está certo e não precisa de mudança:

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
```

### Regras do lint (`.oxlintrc.json`)

O comando `npm run lint` usa o **oxlint**, que procura erros comuns. Crie (ou confira) o `.oxlintrc.json` na raiz:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "oxc"],
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

A regra `rules-of-hooks` acusa erro se você usar um hook (como `useState`) no lugar errado, por exemplo dentro de um `if`. Você vai agradecer por ela.

### Limpando o template

1. Apague o conteúdo da pasta `src/assets/` e da pasta `public/` (o template traz logos do Vite e do React).
2. Crie as pastas do projeto:

```bash
mkdir -p src/data src/services src/components src/pages public/fonts public/participantes
```

3. Substitua o `src/App.jsx` por uma versão mínima, só para a tela não quebrar:

```jsx
function App() {
  return <h1>Votação A Fazenda</h1>;
}

export default App;
```

4. Esvazie o `src/App.css` e o `src/index.css` (vamos reescrevê-los).

O `main.jsx` do template já está certo. Repare no que ele faz:

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`createRoot` liga o React à `<div id="root">` do `index.html`, e `render(<App />)` desenha o componente principal ali dentro.

### O `index.html`

Ajuste o idioma, o título e use um emoji de galo 🐓 como ícone da aba (um truque com SVG, sem precisar de arquivo de imagem):

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐓</text></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>A Fazenda 2026 | Votação</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### ✅ Checkpoint

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver só o título "Votação A Fazenda" e o galo na aba do navegador.

---

## Peça 2 — Imagens, fontes e estilo global

### 2.1 Os arquivos da pasta `public/`

Copie para a pasta `public/` do seu projeto:

- `logo-fazenda.jpg` e `fazendeiro.jpg`;
- a pasta `fonts/` com `rye.woff2`, `nunito-400.woff2`, `nunito-700.woff2` e `nunito-800.woff2`;
- a pasta `participantes/` com as fotos (os nomes dos arquivos são o nome do participante em minúsculas, sem acento, com hífen: `daniel-erthal.jpg`).

> 📘 **A pasta `public/`:** tudo que está nela é servido **na raiz do site**, do jeito que está. `public/fazendeiro.jpg` vira `http://localhost:5173/fazendeiro.jpg`. Por isso, no código, os caminhos das imagens começam com `/`.

Teste: abra `http://localhost:5173/fazendeiro.jpg`. A foto deve aparecer.

### 2.2 Fontes locais com `@font-face`

Em vez de buscar as fontes no Google a cada visita, servimos os arquivos nós mesmos. Assim o site funciona até **sem internet** (ótimo para apresentar em sala!). No topo do `src/index.css`:

```css
/* Fontes locais (pasta public/fonts), funcionam mesmo sem internet */
@font-face { font-family: 'Rye'; src: url('/fonts/rye.woff2') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Nunito'; src: url('/fonts/nunito-400.woff2') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Nunito'; src: url('/fonts/nunito-700.woff2') format('woff2'); font-weight: 700; font-display: swap; }
@font-face { font-family: 'Nunito'; src: url('/fonts/nunito-800.woff2') format('woff2'); font-weight: 800; font-display: swap; }
```

- Cada `@font-face` "apresenta" um arquivo de fonte ao navegador, com um nome e um peso.
- `font-display: swap` mostra o texto com uma fonte reserva enquanto a fonte de verdade carrega (o texto nunca fica invisível).

### 2.3 A paleta da fazenda (variáveis CSS)

```css
:root {
  --madeira-escura: #3a2211;
  --madeira: #6b4423;
  --madeira-clara: #9a6a3c;
  --palha: #f2cf73;
  --papel: #f4e6c4;
  --tinta: #2b1a0c;
  --celeiro: #b5332a;
  --pasto: #4f7f3a;

  --fonte-titulo: 'Rye', 'Georgia', serif;
  --fonte-texto: 'Nunito', 'Segoe UI', system-ui, sans-serif;

  color-scheme: light;
}
```

> 🤔 **Por que nomes como "palha" e "celeiro" em vez de "amarelo" e "vermelho"?** Porque eles dizem **para que** a cor serve no tema. Se um dia o vermelho virar laranja, `--celeiro` continua fazendo sentido.

### 2.4 O fundo de madeira (só com CSS!)

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: var(--fonte-texto);
  color: var(--papel);
  background-color: #4a2d16;
  /* tábuas de madeira: emendas escuras a cada 120px + veios finos */
  background-image:
    repeating-linear-gradient(180deg, rgba(0, 0, 0, 0.28) 0 3px, transparent 3px 120px),
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 9px),
    linear-gradient(180deg, #5a3719, #432812);
}
```

Três camadas de gradiente, uma em cima da outra:

1. Uma faixa escura de 3 px a cada 120 px na vertical: as **emendas** entre as tábuas.
2. Linhas claríssimas a cada 9 px na horizontal: os **veios** da madeira.
3. Um degradê marrom de fundo.

Complete o estilo global:

```css
h1, h2, h3 {
  font-family: var(--fonte-titulo);
  font-weight: 400;
  line-height: 1.15;
  margin: 0;
}

img {
  max-width: 100%;
  display: block;
}

a {
  color: inherit;
}
```

### 2.5 Botões reutilizáveis

Uma classe base `.botao` e variações. Funciona tanto em `<button>` quanto em `<a>`:

```css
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

.botao:focus-visible,
a:focus-visible {
  outline: 3px solid var(--palha);
  outline-offset: 3px;
}

.botao-principal {
  background: var(--celeiro);
  color: #fff;
  box-shadow: 0 4px 0 #7c1f19;
}

.botao-secundario {
  background: transparent;
  color: var(--tinta);
  box-shadow: inset 0 0 0 2px var(--tinta);
}
```

- A sombra sólida `0 4px 0` embaixo, junto com o `translateY(2px)` no `:active`, dá a sensação de um botão **apertado de verdade**.
- `:focus-visible` mostra um contorno amarelo **só** quando o foco vem do teclado (`Tab`), sem atrapalhar quem usa mouse.

Deixe para o final deste arquivo o rodapé (`.rodape`, texto centralizado e discreto), um `@media (max-width: 720px)` (que você vai preencher na Peça 7) e um `@media (prefers-reduced-motion: reduce)` que desliga as transições para quem pediu menos animação no sistema. Os estilos do cabeçalho e da Home também ficam neste arquivo, e você vai escrevê-los nas Peças 6 e 7.

### ✅ Checkpoint

A página agora tem o fundo de tábuas de madeira, e o título "Votação A Fazenda" aparece na fonte Rye, com cara de faroeste. 🤠

---

## Peça 3 — Os dados: `src/data/participantes.js`

Antes de pensar em telas, pense nos **dados**. Cada participante tem:

| Campo | Exemplo | Para quê |
| --- | --- | --- |
| `id` | `6` | Identificar o participante de forma única (é a chave dos votos) |
| `nome` | `'Daniel Erthal'` | Mostrar na tela |
| `foto` | `'/participantes/daniel-erthal.jpg'` | Caminho da imagem (a partir de `public/`) |
| `naRoca` | `true` | Só quem está na roça pode receber votos |

Crie `src/data/participantes.js`:

```js
// Lista oficial de participantes de A Fazenda 2026 (temporada 18).
// As fotos ficam em public/participantes/.
// O campo "naRoca" indica quem está na roça desta semana (apenas esses podem receber votos).

const participantes = [
  { id: 1, nome: 'Adryana Ribeiro', foto: '/participantes/adryana-ribeiro.jpg', naRoca: false },
  { id: 2, nome: 'Alfredo Amaral', foto: '/participantes/alfredo-amaral.jpg', naRoca: false },
  // ...
  { id: 6, nome: 'Daniel Erthal', foto: '/participantes/daniel-erthal.jpg', naRoca: true },
  // ...
  { id: 11, nome: 'Giovanna Gold', foto: '/participantes/giovanna-gold.jpg', naRoca: true },
  // ...
  { id: 25, nome: 'Thaíde', foto: '/participantes/thaide.jpg', naRoca: true },
  { id: 26, nome: 'Tina Calamba', foto: '/participantes/tina-calamba.jpg', naRoca: false },
];

export default participantes;
```

Complete a lista com os 26 participantes (os nomes batem com os arquivos da pasta `public/participantes/`; veja o arquivo final do repositório). Exatamente **três** estão com `naRoca: true`.

> 🤔 **Por que os dados ficam num arquivo separado?** Na semana que vem, a roça muda. Você só troca três `true`/`false` aqui, sem tocar em nenhum componente. E, num projeto real, esta lista viria de uma API; trocar a fonte dos dados vai afetar só este arquivo e o serviço.

---

## Peça 4 — A regra de negócio: `src/services/votacaoService.js`

Agora o "cérebro" da votação. O **serviço** concentra tudo o que a aplicação **faz** (listar, votar, contar), e as páginas só o chamam. Assim, nenhuma página precisa saber **onde** os votos estão guardados.

### 4.1 Listando participantes

```js
import participantes from '../data/participantes';

// Chave usada para guardar os votos no localStorage do navegador.
const CHAVE_VOTOS = 'fazenda2026:votos';

// Retorna todos os participantes da temporada.
export function listarParticipantes() {
  return participantes;
}

// Retorna apenas os participantes que estão na roça (podem receber votos).
export function listarNaRoca() {
  return participantes.filter((p) => p.naRoca);
}

// Retorna os participantes que não estão na roça.
export function listarForaDaRoca() {
  return participantes.filter((p) => !p.naRoca);
}
```

`filter` devolve um **novo** array só com os itens para os quais a função devolveu `true`.

### 4.2 Lendo os votos do `localStorage`

> 📘 **`localStorage`:** um "armário" do navegador onde o site guarda textos que **continuam lá** mesmo depois de fechar a aba ou reiniciar o computador. Cada site tem o seu armário. Ele só guarda **texto**, por isso convertemos objetos com **JSON**.

> 📘 **JSON:** um formato de texto para representar objetos. `JSON.stringify({ 6: 3 })` vira o texto `'{"6":3}'`, e `JSON.parse('{"6":3}')` volta a ser o objeto.

Os votos ficam num objeto no formato `{ [idDoParticipante]: quantidade }`, por exemplo `{ 6: 12, 11: 30, 25: 7 }`:

```js
// Lê os votos salvos no localStorage. Formato: { [idDoParticipante]: quantidade }
export function obterVotos() {
  try {
    const salvo = localStorage.getItem(CHAVE_VOTOS);
    return salvo ? JSON.parse(salvo) : {};
  } catch {
    return {};
  }
}
```

- Se não há nada salvo, `getItem` devolve `null`, e então devolvemos `{}` (nenhum voto).
- O `try/catch` protege contra dois problemas: um texto corrompido no armário (o `JSON.parse` lançaria erro) e navegadores em modo privado que bloqueiam o `localStorage`.

> 🤔 **Por que a chave `fazenda2026:votos`?** O `localStorage` é compartilhado por **todo** o site (todo o `localhost:5173`, no desenvolvimento). Um prefixo com o nome do projeto evita conflito com outros projetos que você rodar na mesma porta.

### 4.3 Registrando um voto

```js
// Registra 1 voto para eliminar o participante informado e devolve o placar atualizado.
// Lança um erro se o participante não estiver na roça.
export function registrarVoto(idParticipante) {
  const participante = participantes.find((p) => p.id === idParticipante);
  if (!participante || !participante.naRoca) {
    throw new Error('Só é possível votar em participantes que estão na roça.');
  }
  const votos = obterVotos();
  votos[idParticipante] = (votos[idParticipante] || 0) + 1;
  localStorage.setItem(CHAVE_VOTOS, JSON.stringify(votos));
  return votos;
}
```

- `find` devolve o **primeiro** item que satisfaz a condição (ou `undefined`).
- A validação garante a regra do jogo **no serviço**, e não só na tela. Mesmo que alguém chame `registrarVoto(1)` pelo console, o voto é recusado.
- `(votos[id] || 0) + 1`: se ainda não há votos para esse id, começa do zero.

### 4.4 Calculando o resultado

```js
// Soma todos os votos registrados.
export function calcularTotalVotos(votos) {
  return Object.values(votos).reduce((soma, qtd) => soma + qtd, 0);
}
```

- `Object.values({ 6: 12, 11: 30 })` devolve `[12, 30]`.
- `reduce` "reduz" o array a um único valor: começa com `0` e vai somando cada quantidade.

```js
// Monta o resultado da votação: cada participante da roça com seus votos e percentual,
// ordenado do mais votado para o menos votado.
export function calcularResultado(votos) {
  const total = calcularTotalVotos(votos);
  return listarNaRoca()
    .map((p) => {
      const qtd = votos[p.id] || 0;
      return {
        ...p,
        votos: qtd,
        percentual: total === 0 ? 0 : (qtd / total) * 100,
      };
    })
    .sort((a, b) => b.votos - a.votos);
}
```

- `{ ...p, votos, percentual }` usa o **spread** (`...`): copia todos os campos do participante e acrescenta dois novos. O participante original não é modificado.
- `total === 0 ? 0 : ...` evita a divisão por zero (que daria `NaN`).
- `sort((a, b) => b.votos - a.votos)`: ordem **decrescente** (o mais votado primeiro).

Por fim, zerar:

```js
// Apaga todos os votos (reinicia a votação).
export function zerarVotos() {
  localStorage.removeItem(CHAVE_VOTOS);
}
```

### ✅ Checkpoint

Teste o serviço **antes** de criar qualquer tela. No `App.jsx`, temporariamente:

```jsx
import { registrarVoto, calcularResultado, obterVotos } from './services/votacaoService';

registrarVoto(6);
registrarVoto(11);
registrarVoto(11);
console.log(calcularResultado(obterVotos()));
```

No console (F12), você deve ver os 3 participantes da roça, com Giovanna Gold em primeiro (66,7%). Abra também DevTools → **Application** → **Local Storage** → `http://localhost:5173`: lá está a chave `fazenda2026:votos`. Depois, **apague** essas linhas do `App.jsx` e apague a chave no DevTools (botão direito → Delete).

---

## Peça 5 — Rotas: `App.jsx` com o React Router

Um site React é, na verdade, **uma única página HTML**. Mas queremos três "páginas", cada uma com seu endereço (`/`, `/votacao`, `/resultado`), e o botão Voltar do navegador funcionando.

> 📘 **Rota:** a ligação entre um **endereço** (URL) e um **componente**. O React Router observa a URL e desenha o componente certo, **sem recarregar a página**. Isso é o que chamamos de SPA (*Single Page Application*).

Primeiro, crie três páginas provisórias, só para testar a navegação:

```jsx
// src/pages/Home.jsx
function Home() {
  return <main><h1>Início</h1></main>;
}

export default Home;
```

Faça o mesmo em `src/pages/Votacao.jsx` (`<h1>Votação</h1>`) e `src/pages/Resultado.jsx` (`<h1>Resultado</h1>`).

Agora o `App.jsx`:

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Votacao from './pages/Votacao';
import Resultado from './pages/Resultado';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/votacao" element={<Votacao />} />
        <Route path="/resultado" element={<Resultado />} />
      </Routes>
      <footer className="rodape">DIAW 2026, PUC Minas</footer>
    </BrowserRouter>
  );
}

export default App;
```

- **`BrowserRouter`** envolve toda a aplicação e "liga" o roteamento usando a URL do navegador.
- **`Routes`** escolhe **uma** das `Route` de dentro, a que combina com a URL atual.
- **`Route`** liga um `path` a um `element` (o componente a desenhar).
- O `<footer>` fica **fora** do `Routes`: ele aparece em todas as páginas.

### ✅ Checkpoint

Digite na barra de endereço `http://localhost:5173/votacao` e depois `/resultado`. O título muda conforme o endereço. Use o botão Voltar do navegador: funciona!

---

## Peça 6 — O cabeçalho com menu: `components/Header.jsx`

Para navegar sem digitar URLs, precisamos de links. Mas **não** use `<a href="/votacao">`: um `<a>` comum recarregaria o site inteiro. O React Router tem seus próprios links.

Crie `src/components/Header.jsx`:

```jsx
import { NavLink } from 'react-router-dom';

function Header() {
  return (
    <header className="topo">
      <NavLink to="/" className="topo-marca">
        <img src="/logo-fazenda.jpg" alt="A Fazenda" className="topo-logo" />
        <span className="topo-titulo">Votação 2026</span>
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

- **`NavLink`** navega sem recarregar a página **e** coloca automaticamente a classe `active` no link da página atual. É perfeito para menus.
- **`end`** no link de Início: sem ele, `/` seria considerado "ativo" em **todas** as páginas (porque toda URL começa com `/`). Com `end`, só fica ativo quando a URL é exatamente `/`.
- `alt="A Fazenda"` descreve a imagem para leitores de tela (e aparece se a imagem não carregar).

> ⚠️ **Erro comum:** usar `<NavLink>` (ou `<Link>`) **fora** do `<BrowserRouter>`. O React mostra um erro dizendo que o componente precisa estar dentro de um *Router*. Por isso o `Header` vai **dentro** do `BrowserRouter`.

No `App.jsx`, importe e coloque o cabeçalho logo no início do `BrowserRouter`, antes do `Routes`:

```jsx
import Header from './components/Header';
// ...
<BrowserRouter>
  <Header />
  <Routes>
    {/* ... */}
  </Routes>
  <footer className="rodape">DIAW 2026, PUC Minas</footer>
</BrowserRouter>
```

No `index.css`, estilize o cabeçalho:

```css
/* ---------- Cabeçalho ---------- */
.topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.6rem clamp(1rem, 4vw, 3rem);
  background: var(--madeira-escura);
  border-bottom: 4px solid var(--madeira-clara);
}

.topo-menu a {
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  font-weight: 800;
  text-decoration: none;
  color: var(--papel);
}

.topo-menu a:hover { background: rgba(255, 255, 255, 0.08); }

.topo-menu a.active {
  background: var(--palha);
  color: var(--tinta);
}
```

- `clamp(1rem, 4vw, 3rem)`: o espaçamento lateral acompanha a largura da tela, mas nunca fica menor que `1rem` nem maior que `3rem`.
- `.topo-menu a.active` usa justamente a classe que o `NavLink` coloca sozinho.

Complete com `.topo-marca` (flex, alinhado, sem sublinhado), `.topo-logo` (64 × 86 px, `object-fit: cover`, cantos arredondados), `.topo-titulo` (fonte Rye, cor palha) e `.topo-menu` (flex com espaço entre os links).

### ✅ Checkpoint

O cabeçalho marrom aparece com a logo e o menu. Clique em **Votar** e **Resultado**: a página troca **instantaneamente** (sem o "piscar" de recarregamento) e o link da página atual fica amarelo.

---

## Peça 7 — A página inicial: `pages/Home.jsx`

A Home tem o fazendeiro com um **balão de fala**, dois botões e uma faixa com quem está na roça.

### 7.1 O componente

```jsx
import { Link } from 'react-router-dom';
import { listarNaRoca } from '../services/votacaoService';

function Home() {
  const naRoca = listarNaRoca();

  return (
    <main className="home">
      <section className="home-hero">
        <figure className="fazendeiro">
          <img src="/fazendeiro.jpg" alt="Fazendeiro de chapéu" />
          <figcaption>Fazendeiro João Paulo</figcaption>
        </figure>

        <div className="balao">
          <h1>Ô de casa! Aqui quem manda é o fazendeiro.</h1>
          <p>
            Três peões foram parar na roça esta semana. Só um volta pra casa,
            e quem decide é você. Pode votar quantas vezes quiser.
          </p>
          <div className="home-acoes">
            <Link to="/votacao" className="botao botao-principal">Votar agora</Link>
            <Link to="/resultado" className="botao botao-secundario">Ver parcial</Link>
          </div>
        </div>
      </section>
```

- **`Link`** é o "irmão simples" do `NavLink`: navega sem recarregar, mas não marca a página ativa. Ideal para botões dentro do conteúdo.
- Os links usam as classes `.botao` da Peça 2. Um `<a>` com cara de botão!
- `<figure>` + `<figcaption>` é o jeito semântico de colocar uma imagem com legenda.

Agora a faixa da roça, que **lista** os participantes com `map`:

```jsx
      <section className="home-roca">
        <h2>Na roça desta semana</h2>
        <ul className="home-roca-lista">
          {naRoca.map((p) => (
            <li key={p.id}>
              <img src={p.foto} alt={p.nome} />
              <span>{p.nome}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default Home;
```

> 📘 **Listas e `key`:** `map` transforma cada participante num `<li>`. O React exige uma `key` única em cada item da lista: é a "etiqueta" que ele usa para saber qual item é qual quando a lista muda. Use um id estável, como `p.id` (evite o índice do array).

### 7.2 O balão de fala (CSS)

No `index.css`, a seção da Home. O layout em duas colunas usa **CSS Grid**:

```css
.home {
  max-width: 1080px;
  margin: 0 auto;
  padding: clamp(1.5rem, 4vw, 3rem) 1.25rem 3rem;
}

.home-hero {
  display: grid;
  grid-template-columns: minmax(240px, 380px) 1fr;
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: center;
}
```

A coluna da foto tem entre 240 e 380 px; o balão ocupa o resto (`1fr` = "uma fração do espaço que sobrar").

O balão é um cartão cor de papel, e a "pontinha" apontando para o fazendeiro é um **triângulo feito com bordas**:

```css
.balao {
  position: relative;
  background: var(--papel);
  color: var(--tinta);
  padding: clamp(1.4rem, 3vw, 2.2rem);
  border-radius: 18px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
}

/* pontinha do balão apontando para o fazendeiro */
.balao::before {
  content: '';
  position: absolute;
  left: -22px;
  top: 40%;
  border: 14px solid transparent;
  border-right: 22px solid var(--papel);
  border-left: 0;
}
```

> 🤔 **Como um triângulo sai de bordas?** Um elemento de tamanho zero com bordas grossas: as bordas se encontram em diagonal. Deixando todas transparentes menos a da direita, sobra um triângulo apontando para a esquerda. O `::before` cria esse elemento "fantasma" sem precisar de HTML extra.

Complete com:

- `.fazendeiro img` (moldura, sombra) e `.fazendeiro figcaption` (uma plaquinha cor de palha, levemente girada com `transform: rotate(-2deg)`);
- `.balao h1` (tamanho com `clamp`), `.balao p` (`max-width: 60ch`, linhas confortáveis de ler) e `.home-acoes` (flex com `wrap`);
- `.home-roca`, `.home-roca h2`, `.home-roca-lista` (grade de 3 colunas sem marcadores) e seus `li`/`img`.

E no `@media (max-width: 720px)`, faça a Home virar **uma coluna só** (`grid-template-columns: 1fr` no `.home-hero`) e esconda a pontinha do balão (`.balao::before { display: none; }`), que não faz sentido quando o balão fica embaixo da foto.

### ✅ Checkpoint

A Home mostra o fazendeiro, o balão com a pontinha, os dois botões e os três participantes da roça. Clique em **Votar agora**: você vai para `/votacao`. No modo celular do DevTools (`Ctrl+Shift+M`), o balão desce para baixo da foto.

---

## Peça 8 — O card reaproveitável: `components/ParticipanteCard.jsx`

Na página de votação, vamos mostrar **dois tipos** de cartão: os da roça (grandes, com selo e botão de voto) e os demais (pequenos, sem botão). Em vez de dois componentes, criamos **um só**, que se adapta pelas **props**.

```jsx
function ParticipanteCard({ participante, onVotar }) {
  const { nome, foto, naRoca } = participante;

  return (
    <article className={naRoca ? 'card card-roca' : 'card'}>
      {naRoca && <span className="selo-roca">Na roça</span>}

      <img src={foto} alt={nome} className="card-foto" />

      <div className="card-corpo">
        <h3 className="card-nome">{nome}</h3>

        {onVotar && (
          <button type="button" className="botao botao-votar" onClick={() => onVotar(participante)}>
            Votar para eliminar
          </button>
        )}
      </div>
    </article>
  );
}

export default ParticipanteCard;
```

Vamos destrinchar:

- `{ participante, onVotar }`: as **props** chegam num objeto, e já "desmontamos" (desestruturação) as duas que usamos.
- `const { nome, foto, naRoca } = participante;`: mais uma desestruturação, para não escrever `participante.nome` toda hora.
- `className={naRoca ? 'card card-roca' : 'card'}`: a classe depende de um dado. É a **renderização condicional** aplicada ao estilo.
- `{naRoca && <span>...}`: o selo só aparece para quem está na roça.
- **`onVotar` é uma função recebida por prop.** O card não sabe **o que** acontece num voto; ele só **avisa** o pai: "clicaram em mim!". Quem decide é a página.
- `{onVotar && <button>}`: se ninguém passar `onVotar`, o botão nem existe. É assim que o mesmo card serve para os dois casos.
- `onClick={() => onVotar(participante)}`: uma **função seta**, porque precisamos passar o participante. Se escrevêssemos `onClick={onVotar(participante)}`, a função seria chamada **na hora de desenhar** (e votaria sozinha, sem ninguém clicar!).

> 🤔 **Por que o card não chama o `registrarVoto` direto?** Porque aí ele ficaria "preso" à votação. Recebendo a função por prop, o mesmo card poderia ser usado, por exemplo, numa tela de "favoritos" que faz outra coisa ao clicar. Componentes que só **mostram** e **avisam** são mais fáceis de reaproveitar.

---

## Peça 9 — A página de votação: `pages/Votacao.jsx`

### 9.1 Estado

Queremos mostrar uma mensagem a cada voto: "Voto registrado para eliminar **Fulano**. Você já votou **3 vezes**." Isso é informação que **muda** com o uso, então é **estado**.

> 📘 **Estado (`useState`):** a "memória" de um componente. `const [ultimoVoto, setUltimoVoto] = useState(null)` cria a variável `ultimoVoto` (começa em `null`) e a função `setUltimoVoto`. Quando você chama `setUltimoVoto(algo)`, o React **redesenha** o componente com o novo valor. Variáveis comuns (`let x = ...`) **não** fazem a tela atualizar.

```jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ParticipanteCard from '../components/ParticipanteCard';
import {
  listarNaRoca,
  listarForaDaRoca,
  registrarVoto,
} from '../services/votacaoService';

function Votacao() {
  const naRoca = listarNaRoca();
  const foraDaRoca = listarForaDaRoca();

  // Último participante que recebeu voto (para a mensagem de confirmação)
  const [ultimoVoto, setUltimoVoto] = useState(null);
  // Quantos votos este usuário deu desde que abriu a página
  const [votosNaSessao, setVotosNaSessao] = useState(0);

  function handleVotar(participante) {
    registrarVoto(participante.id);
    setUltimoVoto(participante);
    setVotosNaSessao((qtd) => qtd + 1);
  }
```

- `handleVotar` é a função que vamos **entregar** aos cards pela prop `onVotar`.
- `setVotosNaSessao((qtd) => qtd + 1)` é a **forma funcional** do setter: recebe o valor atual e devolve o novo. Use-a sempre que o novo valor depende do anterior; ela é segura mesmo com cliques muito rápidos.

> ⚠️ **Erro comum:** colocar o `useState` dentro de um `if` ou de um laço. Hooks devem ficar sempre **no topo** do componente, na mesma ordem em todo desenho. O lint (`npm run lint`) acusa esse erro.

### 9.2 O JSX

```jsx
  return (
    <main className="pagina">
      <header className="pagina-cabecalho">
        <h1>Quem você quer eliminar?</h1>
        <p>Cada clique conta um voto para tirar o peão da fazenda.</p>
      </header>

      {ultimoVoto && (
        <div className="aviso" role="status">
          <p>
            Voto registrado para eliminar <strong>{ultimoVoto.nome}</strong>.
            Você já votou {votosNaSessao} {votosNaSessao === 1 ? 'vez' : 'vezes'}.
          </p>
          <Link to="/resultado">Ver resultado</Link>
        </div>
      )}
```

- A mensagem só aparece depois do primeiro voto (`ultimoVoto` deixa de ser `null`).
- `{votosNaSessao === 1 ? 'vez' : 'vezes'}`: singular ou plural. Detalhes assim deixam a interface caprichada.
- `role="status"` faz leitores de tela anunciarem a mensagem quando ela muda.

Agora as duas grades. Na primeira, passamos `onVotar`; na segunda, **não**:

```jsx
      <section className="grade-roca">
        {naRoca.map((p) => (
          <ParticipanteCard key={p.id} participante={p} onVotar={handleVotar} />
        ))}
      </section>

      <section className="demais">
        <h2>Demais peões</h2>
        <p className="demais-legenda">Fora da roça nesta semana, não podem receber votos.</p>
        <div className="grade-participantes">
          {foraDaRoca.map((p) => (
            <ParticipanteCard key={p.id} participante={p} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Votacao;
```

Repare: `onVotar={handleVotar}` **sem parênteses**. Estamos entregando a **função** ao card, não chamando-a.

### 9.3 Estilos mínimos para enxergar

Para já ver algo organizado, comece o `App.css` com as grades:

```css
.pagina {
  max-width: 1080px;
  margin: 0 auto;
  padding: clamp(1.5rem, 4vw, 3rem) 1.25rem 3rem;
}

.grade-roca {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.grade-participantes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 0.9rem;
}
```

> 📘 **`repeat(auto-fit, minmax(280px, 1fr))`:** "crie quantas colunas couberem, cada uma com pelo menos 280 px, dividindo o espaço que sobrar". A grade se reorganiza sozinha no celular, sem nenhum `@media`!

### ✅ Checkpoint

Em `/votacao`, os três da roça aparecem com o botão **Votar para eliminar**, e os outros 23 aparecem embaixo, sem botão. Clique em votar algumas vezes: a mensagem muda com o nome e o contador. Confira no DevTools → Application → Local Storage: os números da chave `fazenda2026:votos` sobem a cada clique.

Agora recarregue a página (F5): a mensagem some (o **estado** do React é zerado ao recarregar), mas os votos continuam no `localStorage`. Essa é a diferença entre a memória do componente e a memória do navegador.

---

## Peça 10 — A página de resultado: `pages/Resultado.jsx`

### 10.1 Estado inicial com função

```jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  obterVotos,
  calcularResultado,
  calcularTotalVotos,
  zerarVotos,
} from '../services/votacaoService';

function formatarPercentual(valor) {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
}

function Resultado() {
  const [votos, setVotos] = useState(() => obterVotos());

  const total = calcularTotalVotos(votos);
  const resultado = calcularResultado(votos);
```

- `useState(() => obterVotos())` recebe uma **função** como valor inicial (*inicialização preguiçosa*). O React a executa **só no primeiro desenho**. Se escrevêssemos `useState(obterVotos())`, o `localStorage` seria lido a cada redesenho, à toa.
- `total` e `resultado` **não** são estado: são **calculados** a partir de `votos`. Se dá para calcular, não precisa guardar.
- `toLocaleString('pt-BR', ...)` formata `66.6666` como `"66,7"` (vírgula decimal, uma casa).

> 🤔 **Por que guardar `votos` no estado, se eles já estão no `localStorage`?** Porque o React **não percebe** quando o `localStorage` muda. Quando zerarmos a votação, precisamos avisar o React com um `setVotos`, e aí a tela se redesenha.

### 10.2 Zerando com confirmação

```jsx
  function handleZerar() {
    if (window.confirm('Apagar todos os votos e reiniciar a votação?')) {
      zerarVotos();
      setVotos({});
    }
  }
```

`window.confirm` abre a caixinha "OK / Cancelar" do navegador e devolve `true` se o usuário confirmar. Para uma ação que apaga dados, sempre peça confirmação.

### 10.3 O JSX: vazio ou placar

```jsx
  return (
    <main className="pagina">
      <header className="pagina-cabecalho">
        <h1>Parcial da eliminação</h1>
        <p className="total-votos">
          <strong>{total.toLocaleString('pt-BR')}</strong> {total === 1 ? 'voto computado' : 'votos computados'}
        </p>
      </header>

      {total === 0 ? (
        <div className="vazio">
          <p>Nenhum voto ainda. Escolha quem sai da roça para ver a parcial.</p>
          <Link to="/votacao" className="botao botao-principal">Ir para a votação</Link>
        </div>
      ) : (
        <ol className="placar">
          {/* itens do placar (próximo trecho) */}
        </ol>
      )}
```

O ternário `condição ? A : B` escolhe entre **duas** telas: a de "nenhum voto ainda" (com um convite para votar) e o placar. Uma boa interface nunca mostra um placar vazio e sem explicação.

Cada item do placar tem foto, nome, uma barra e os números. O **primeiro** (índice 0, já que a lista vem ordenada) ganha destaque e o selo **Sairia hoje**:

```jsx
          {resultado.map((p, indice) => (
            <li key={p.id} className={indice === 0 ? 'placar-item placar-lider' : 'placar-item'}>
              <img src={p.foto} alt={p.nome} className="placar-foto" />
              <div className="placar-info">
                <div className="placar-linha">
                  <span className="placar-nome">{p.nome}</span>
                  {indice === 0 && <span className="selo-lider">Sairia hoje</span>}
                </div>
                <div className="barra">
                  <div className="barra-preenchida" style={{ width: `${p.percentual}%` }} />
                </div>
                <span className="placar-numeros">
                  {formatarPercentual(p.percentual)} ({p.votos} {p.votos === 1 ? 'voto' : 'votos'})
                </span>
              </div>
            </li>
          ))}
```

- O `map` também entrega o **índice** como segundo parâmetro.
- A barra é só uma `div` cinza (`.barra`) com outra `div` dentro, cuja **largura** é o percentual. No JSX, `style` recebe um **objeto** JavaScript: as chaves duplas `{{ }}` são "JavaScript dentro do JSX" + "objeto".
- `<ol>` (lista **ordenada**) é a tag certa para um placar: a ordem importa.

Feche com o botão de zerar, que só aparece quando há votos:

```jsx
      {total > 0 && (
        <button type="button" className="botao botao-zerar" onClick={handleZerar}>
          Zerar votação
        </button>
      )}
    </main>
  );
}

export default Resultado;
```

### ✅ Checkpoint

Vá em `/resultado`: com votos, aparece o placar ordenado, a barra de cada um e o selo **Sairia hoje** no primeiro. Clique em **Zerar votação**, confirme: aparece a mensagem "Nenhum voto ainda" com o botão para votar. Vote de novo e volte: o placar reaparece.

---

## Peça 11 — Os estilos das páginas (`App.css`)

O `App.css` cuida das páginas de votação e resultado. Vamos aos trechos conceitualmente mais interessantes.

### 11.1 O card e o cartaz de "procurado"

```css
.card {
  position: relative;
  background: var(--papel);
  color: var(--tinta);
  border-radius: 6px;
  padding: 0.5rem;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.card-foto {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 3px;
}
```

- `aspect-ratio: 16 / 9` + `object-fit: cover`: todas as fotos ficam com o **mesmo formato**, recortadas sem distorcer, mesmo que os arquivos tenham tamanhos diferentes.

Quem está na roça vira um cartaz de "procurado" do faroeste, levemente torto:

```css
/* Destaque de quem está na roça: cartaz de "procurado" com borda vermelha e selo */
.card-roca {
  padding: 0.8rem;
  border: 4px solid var(--celeiro);
  box-shadow: 0 0 0 4px var(--papel), 0 14px 30px rgba(0, 0, 0, 0.45);
  transform: rotate(-1deg);
}

.card-roca:nth-child(2) {
  transform: rotate(1deg);
}

.selo-roca {
  position: absolute;
  top: 1.2rem;
  right: -0.6rem;
  z-index: 1;
  padding: 0.35rem 0.9rem;
  background: var(--celeiro);
  color: #fff;
  font-family: var(--fonte-titulo);
  font-size: 1.05rem;
  transform: rotate(6deg);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.35);
}
```

- `box-shadow: 0 0 0 4px var(--papel)` cria uma "segunda borda" cor de papel por fora da vermelha.
- `:nth-child(2)` gira o cartaz do meio para o **outro** lado: parecem cartazes pregados à mão.
- O selo usa `position: absolute` em relação ao card (que tem `position: relative`) e "escapa" um pouco para fora (`right: -0.6rem`).

Os demais peões ficam mais apagados, para o destaque ir para a roça:

```css
/* Participantes fora da roça ficam mais apagados */
.grade-participantes .card {
  filter: saturate(0.55);
  opacity: 0.9;
}
```

### 11.2 A barra do placar

```css
.barra {
  height: 22px;
  background: rgba(43, 26, 12, 0.15);
  border-radius: 999px;
  overflow: hidden;
}

.barra-preenchida {
  height: 100%;
  background: var(--madeira);
  border-radius: 999px;
  transition: width 0.4s ease;
}

.placar-lider .barra-preenchida {
  background: var(--celeiro);
}
```

- `border-radius: 999px` deixa as pontas totalmente arredondadas (formato de pílula).
- `transition: width 0.4s` faz a barra **deslizar** quando a largura muda.

### 11.3 O restante

Complete o `App.css` com (os valores exatos estão no arquivo final do repositório):

- `.pagina-cabecalho`, `.pagina-cabecalho h1` e `p` (título grande em cor palha);
- `.card-corpo`, `.card-nome`, `.card-roca .card-nome` (nome maior no cartaz) e `.grade-participantes .card-nome` (nome menor, em Nunito);
- `.botao-votar` (largura total, vermelho celeiro);
- `.aviso` (faixa verde-pasto com a mensagem do voto e o link) e `.aviso p`, `.aviso a`;
- `.demais`, `.demais h2` e `.demais-legenda`;
- `.total-votos strong` (o número em destaque);
- `.placar` (lista sem marcadores em grade), `.placar-item` (flex), `.placar-lider` (borda vermelha), `.placar-foto` (160 × 90 px), `.placar-info`, `.placar-linha`, `.placar-nome`, `.selo-lider`, `.placar-numeros`;
- `.vazio`, `.vazio p` e `.botao-zerar` (botão "fantasma", só com contorno);
- `@media (max-width: 520px)`: fotos do placar menores (96 × 54 px).

### ✅ Checkpoint

Navegue pelas três páginas. A votação tem os cartazes tortos com o selo **Na roça**, os demais peões ficam desbotados, e o placar tem barras que deslizam ao zerar e votar de novo. Teste no modo celular do DevTools: tudo se reorganiza sem rolagem horizontal.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sobe sem erros no terminal e no console do navegador.
- [ ] `npm run lint` não acusa erros.
- [ ] O menu navega entre as três páginas sem recarregar, e o link da página atual fica destacado.
- [ ] O botão Voltar do navegador funciona entre as páginas.
- [ ] A Home mostra o fazendeiro, o balão e os 3 participantes da roça.
- [ ] Só os 3 da roça têm o botão **Votar para eliminar**.
- [ ] A cada voto, a mensagem mostra o nome e o contador correto ("1 vez", "2 vezes").
- [ ] Os votos sobrevivem a um F5 (estão no `localStorage`).
- [ ] O placar está ordenado do mais para o menos votado, e as porcentagens somam 100%.
- [ ] Sem votos, aparece a mensagem convidando a votar.
- [ ] **Zerar votação** pede confirmação e limpa o placar.
- [ ] Mudar quem está na roça em `participantes.js` muda as três páginas sem mexer em nenhum componente.
- [ ] No celular (DevTools), nada fica cortado.
- [ ] `npm run build` termina sem erros.

## 🚀 Desafios para ir além

1. **Um voto a cada 10 segundos:** guarde no `localStorage` o horário do último voto e desabilite os botões por 10 segundos, mostrando uma contagem regressiva.
2. **Atualização em tempo real entre abas:** abra o Resultado em uma aba e a Votação em outra. Use o evento `storage` do `window` (com `useEffect` e faxina) para o placar se atualizar sozinho quando um voto for registrado na outra aba.
3. **Ícones:** a dependência `react-icons` já está instalada. Use-a no menu (por exemplo `GiBarn`, `FaVoteYea`, `FaChartBar`) e no selo do líder.
4. **Página 404:** crie uma rota `path="*"` com uma página "Esse pasto não existe" e um `Link` para a Home.
5. **Busca nos demais peões:** acrescente um campo de texto que filtra a grade dos peões pelo nome (dica: um `useState` para o texto e um `filter` antes do `map`).
6. **Publicar na Vercel:** suba o projeto e faça o deploy com o preset Vite. Depois, abra direto `https://seu-site.vercel.app/votacao` e veja o erro 404! Pesquise por *"rewrites"* no `vercel.json` para que todas as URLs entreguem o `index.html` (é o que o `BrowserRouter` precisa).

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela em JSX; a "peça de LEGO" do React |
| **Props** | Parâmetros que um componente recebe de quem o usa (podem ser dados ou funções) |
| **Desestruturação** | Tirar campos de um objeto direto para variáveis: `const { nome } = participante` |
| **Renderização condicional** | Mostrar ou não um trecho com `&&` ou escolher entre dois com `? :` |
| **`key`** | Etiqueta única de cada item de uma lista gerada com `map` |
| **Estado (`useState`)** | A memória do componente; mudar o estado redesenha a tela |
| **Forma funcional do setter** | `setX((anterior) => novo)`, para quando o novo valor depende do anterior |
| **Valor derivado** | Algo calculado a partir do estado (como `total`), sem precisar de `useState` |
| **Rota** | Ligação entre um endereço (URL) e um componente |
| **SPA** | *Single Page Application*: um único HTML, com o JavaScript trocando as "páginas" |
| **`Link` / `NavLink`** | Links do React Router que navegam sem recarregar (o `NavLink` marca o ativo) |
| **Serviço** | Módulo com a regra de negócio, separado da interface |
| **`localStorage`** | Armário de textos do navegador que persiste entre visitas |
| **JSON** | Formato de texto para objetos (`JSON.stringify` / `JSON.parse`) |

### Referências oficiais

- React: [react.dev/learn](https://react.dev/learn) · [`useState`](https://react.dev/reference/react/useState) · [Renderização condicional](https://react.dev/learn/conditional-rendering) · [Listas e keys](https://react.dev/learn/rendering-lists)
- React Router: [reactrouter.com](https://reactrouter.com/home)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · [Pasta `public`](https://vite.dev/guide/assets#the-public-directory)
- MDN: [localStorage](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage) · [JSON](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON) · [CSS Grid](https://developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout) · [@font-face](https://developer.mozilla.org/pt-BR/docs/Web/CSS/@font-face) · [Array.prototype.reduce](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce)
- Google Fonts: [Rye](https://fonts.google.com/specimen/Rye) · [Nunito](https://fonts.google.com/specimen/Nunito)

Parabéns! 🎉 Você encaixou todas as peças e construiu um site com várias páginas, estado e dados que sobrevivem ao F5. Agora é com você: a roça desta semana está esperando o seu voto. 🐓
