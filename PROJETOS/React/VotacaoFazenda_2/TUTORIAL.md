# 🧱 Tutorial: construindo a Votação A Fazenda 2026 (Voto para Ficar) passo a passo

> Você vai construir, do zero, um site de votação com três páginas: uma **Home** com o fazendeiro e quem está na roça, uma página de **Votação** onde você escolhe quem quer **salvar** e confirma o voto, e uma página de **Resultado** com placar, percentuais e a "zona de eliminação". Os votos ficam guardados no próprio navegador (`localStorage`).

Este tutorial funciona como uma caixa de LEGO: cada **Peça** é um bloquinho pequeno. Você encaixa um, confere no **✅ Checkpoint** se ficou firme e só então passa para o próximo. Ao final, você terá exatamente o projeto que está nesta pasta.

> 💡 **Dica:** digite o código em vez de copiar e colar. É mais lento, mas é assim que se aprende de verdade. Se algo não funcionar, compare com o arquivo final no repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender seus arquivos.
- Separar o código em **dados**, **serviço**, **componentes** e **páginas**.
- Criar um site com várias páginas usando **React Router** (`BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `Navigate`).
- Criar um **componente reutilizável** (`ParticipanteCard`) controlado por **props**.
- Guardar informações que mudam com **estado** (`useState`).
- Salvar e ler dados no navegador com **`localStorage`** e **JSON**.
- Calcular **valores derivados** (total, percentual, ranking) com `filter`, `map`, `reduce` e `sort`.
- Montar um layout responsivo com **CSS Grid**, `position: sticky` e media queries.

## 🧰 Pré-requisitos

| O quê | Por quê | Como obter |
|---|---|---|
| **Node.js 20.19+** (ou 22.12+) | O Vite 8 exige essa versão | [nodejs.org](https://nodejs.org/) (versão LTS). Confira com `node -v` |
| Editor de código (VS Code) | Para escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| HTML, CSS e JavaScript básicos | O tutorial parte daí | — |
| As imagens e fontes do projeto | Fotos dos participantes, logo, fazendeiro, fontes | Pasta `public/` deste repositório |

> ✅ Este projeto **não usa API, banco de dados nem chave secreta**. Tudo roda no navegador.

---

## 🗺️ Mapa das peças

```
Peça 1  – Projeto Vite do zero + React Router
Peça 2  – Arquivos públicos (fotos, logo, fontes) e o visual de madeira (index.css)
Peça 3  – Os dados: src/data/participantes.js
Peça 4  – O serviço (parte 1): listar participantes
Peça 5  – As rotas: App.jsx + Header.jsx + páginas vazias
Peça 6  – A página Home
Peça 7  – O componente ParticipanteCard
Peça 8  – O serviço (parte 2): guardar votos no localStorage
Peça 9  – A página Votação: selecionar, confirmar e histórico
Peça 10 – O serviço (parte 3): contar votos e montar o resultado
Peça 11 – A página Resultado: placar, zona de eliminação, desfazer e zerar
Peça 12 – Acabamento: CSS das páginas e responsividade
```

A árvore final (sem `node_modules`):

```
VotacaoFazenda_2/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── logo-fazenda.jpg
│   ├── fazendeiro.jpg
│   ├── fonts/            rye.woff2, nunito-400.woff2, nunito-700.woff2, nunito-800.woff2
│   └── participantes/    26 fotos (fran-almeida.jpg, igor-monteiro.jpg, ...)
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    ├── data/participantes.js
    ├── services/votacaoService.js
    ├── components/
    │   ├── Header.jsx
    │   └── ParticipanteCard.jsx
    └── pages/
        ├── Home.jsx
        ├── Votacao.jsx
        └── Resultado.jsx
```

> 🤔 **Por que separar em `data`, `services`, `components` e `pages`?** Cada pasta tem um papel: `data` guarda **o que** existe, `services` sabe **as regras** (como votar, como contar), `components` são **peças reutilizáveis** da tela e `pages` são **telas inteiras**. Quando algo dá errado na contagem, você já sabe que o problema está no serviço, e não espalhado por todo o projeto.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto

No terminal, na pasta onde quer criar o projeto:

```bash
npm create vite@latest VotacaoFazenda_2 -- --template react
cd VotacaoFazenda_2
npm install
npm install react-router-dom react-icons
npm run dev
```

- `npm create vite@latest ... --template react` cria um projeto React com JavaScript.
- `npm install` baixa as dependências para a pasta `node_modules`.
- `react-router-dom` permite ter várias "páginas" no mesmo site React.
- `react-icons` é uma biblioteca de ícones. Ela está no projeto como **opcional** (para você usar nos desafios) – o código atual não a utiliza.

✅ **Checkpoint:** `http://localhost:5173` mostra a página padrão do Vite + React.

### 1.2 Conferindo o `package.json`

```json
"dependencies": {
  "react": "^19.3.1",
  "react-dom": "^19.3.1",
  "react-icons": "^5.7.0",
  "react-router-dom": "^7.18.4"
},
"devDependencies": {
  "@types/react": "^19.3.0",
  "@types/react-dom": "^19.3.0",
  "@vitejs/plugin-react": "^6.1.2",
  "oxlint": "^1.88.0",
  "vite": "^8.3.4"
}
```

| Pacote | Para que serve |
|---|---|
| `react` / `react-dom` | Criar componentes e ligá-los ao navegador |
| `react-router-dom` | Rotas: cada endereço (`/`, `/votacao`, `/resultado`) mostra uma página |
| `react-icons` | Ícones prontos (opcional) |
| `vite` + `@vitejs/plugin-react` | Servidor de desenvolvimento e build; entende JSX |
| `oxlint` | Revisor automático de código (`npm run lint`) |

Se o seu template veio com ESLint, troque pelo oxlint (`npm install -D oxlint`) e deixe o script `"lint": "oxlint"`. O `vite.config.js` fica como o template gerou:

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
```

### 1.3 Limpando o template

Apague `src/assets/` e `public/vite.svg`. Esvazie o `src/App.css` e o `src/index.css`.

O `src/main.jsx` continua como veio:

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

- `createRoot` pega a `<div id="root">` do `index.html` e entrega o controle ao React.
- `<StrictMode>` é um modo de desenvolvimento que ajuda a encontrar bugs (não aparece no site publicado).

E um `src/App.jsx` provisório:

```jsx
function App() {
  return <h1>A Fazenda 2026</h1>;
}

export default App;
```

> 📘 **Conceito: componente.** Um componente React é uma **função que devolve o que deve aparecer na tela**, escrito em **JSX** (parece HTML, mas está dentro do JavaScript). O nome começa com maiúscula, e você o usa como uma tag: `<App />`.

### 1.4 O `index.html`

Troque o idioma, o título e use um emoji de galo como favicon (sem precisar de arquivo de imagem!):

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

> 🤔 **Que link estranho é esse no favicon?** É uma **data URL**: em vez de apontar para um arquivo, o próprio endereço contém um pequeno SVG com o emoji 🐓. Truque útil para protótipos.

✅ **Checkpoint:** a página mostra "A Fazenda 2026" e a aba do navegador tem o galo e o título novo.

---

## Peça 2 — Arquivos públicos e o visual de madeira

### 2.1 A pasta `public/`

Copie do repositório para a sua pasta `public/`:

- `logo-fazenda.jpg` (cabeçalho)
- `fazendeiro.jpg` (Home)
- `fonts/` com `rye.woff2`, `nunito-400.woff2`, `nunito-700.woff2` e `nunito-800.woff2`
- `participantes/` com as 26 fotos

> 📘 **Conceito: pasta `public/`.** Tudo o que está em `public/` é servido pelo Vite **na raiz do site**, do jeito que está. O arquivo `public/fazendeiro.jpg` fica disponível em `http://localhost:5173/fazendeiro.jpg`. Por isso, no código, os caminhos começam com `/`: `"/fazendeiro.jpg"`, `"/participantes/fran-almeida.jpg"`.

### 2.2 `src/index.css` – fontes, cores e fundo

Comece com as **fontes locais** (funcionam até sem internet):

```css
/* Fontes locais (pasta public/fonts), funcionam mesmo sem internet */
@font-face { font-family: 'Rye'; src: url('/fonts/rye.woff2') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Nunito'; src: url('/fonts/nunito-400.woff2') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Nunito'; src: url('/fonts/nunito-700.woff2') format('woff2'); font-weight: 700; font-display: swap; }
@font-face { font-family: 'Nunito'; src: url('/fonts/nunito-800.woff2') format('woff2'); font-weight: 800; font-display: swap; }
```

- `@font-face` ensina o navegador a usar um arquivo de fonte com um nome.
- **Rye** tem cara de faroeste (títulos); **Nunito** é arredondada e legível (textos).
- `font-display: swap` mostra o texto com uma fonte reserva enquanto a fonte carrega.

Depois, as **variáveis de cor** com nomes temáticos:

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

> 🤔 **Por que nomes como `--celeiro` e `--pasto`?** Porque eles contam **para que** a cor serve no tema. `--celeiro` (vermelho) marca a roça e o eliminado; `--pasto` (verde) marca o salvo. Fica muito mais fácil de ler do que `#b5332a`.

E o fundo de **tábuas de madeira**, feito só com gradientes:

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
```

`repeating-linear-gradient` repete uma faixa: 3px escuros, depois 117px transparentes – vira a "emenda" entre as tábuas.

### 2.3 Os botões

Ainda no `index.css`, os botões que o site inteiro usa:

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

O `box-shadow: 0 4px 0` sem desfoque cria uma "base" sólida embaixo do botão; no `:active`, o botão desce 2px e parece apertado de verdade.

O `index.css` final também tem os estilos do cabeçalho (`.topo...`), da Home (`.home...`, `.fazendeiro`, `.balao`), do rodapé e o foco visível (`:focus-visible`). Vamos vê-los quando chegarmos nesses componentes.

✅ **Checkpoint:** o fundo vira madeira e o título "A Fazenda 2026" aparece na fonte Rye, cor de papel.

---

## Peça 3 — Os dados: `src/data/participantes.js`

Crie `src/data/participantes.js`:

```js
// Lista oficial de participantes de A Fazenda 2026 (temporada 18).
// As fotos ficam em public/participantes/.
// O campo "situacao" indica a situação do peão nesta semana:
//   'roca'       -> está na roça e pode receber votos para FICAR na fazenda
//   'fazendeiro' -> é o Fazendeiro da semana (está imune, não pode receber votos)
//   'peao'       -> está fora da roça (não pode receber votos)

const participantes = [
  { id: 1, nome: 'Adryana Ribeiro', foto: '/participantes/adryana-ribeiro.jpg', situacao: 'peao' },
  { id: 2, nome: 'Alfredo Amaral', foto: '/participantes/alfredo-amaral.jpg', situacao: 'peao' },
  // ...
  { id: 9, nome: 'Fran Almeida', foto: '/participantes/fran-almeida.jpg', situacao: 'roca' },
  { id: 12, nome: 'Igor Monteiro', foto: '/participantes/igor-monteiro.jpg', situacao: 'roca' },
  { id: 15, nome: 'Lucas Bissoli', foto: '/participantes/lucas-bissoli.jpg', situacao: 'fazendeiro' },
  { id: 18, nome: 'Mônica Fonseca', foto: '/participantes/monica-fonseca.jpg', situacao: 'roca' },
  { id: 22, nome: 'Ricardo Negro', foto: '/participantes/ricardo-negro.jpg', situacao: 'roca' },
  // ... até o id 26 (veja a lista completa no arquivo final)
];

export default participantes;
```

São **26 participantes**: 4 na roça, 1 fazendeiro e 21 peões. Cada um é um objeto com quatro campos:

| Campo | Exemplo | Para que serve |
|---|---|---|
| `id` | `9` | Identificador único (usado nos votos e nas `key` das listas) |
| `nome` | `'Fran Almeida'` | Texto exibido |
| `foto` | `'/participantes/fran-almeida.jpg'` | Caminho da imagem em `public/` |
| `situacao` | `'roca'` | Define se pode receber voto e qual selo aparece |

> 🤔 **Por que um campo `situacao` em vez de três listas separadas?** Com um campo só, para mudar a roça da próxima semana basta trocar a situação de alguns participantes. Ninguém precisa mover objetos de uma lista para outra.

✅ **Checkpoint:** no `App.jsx`, teste:

```jsx
import participantes from './data/participantes';
console.log(participantes.length); // 26
```

Abra o console do navegador (F12) e confira. Depois apague o teste.

---

## Peça 4 — O serviço (parte 1): listar participantes

O **serviço** é o lugar das regras. As páginas não mexem direto nos dados: elas **pedem** ao serviço.

Crie `src/services/votacaoService.js` com as funções de leitura:

```js
import participantes from '../data/participantes';

// Retorna todos os participantes da temporada.
export function listarParticipantes() {
  return participantes;
}

// Retorna os participantes com a situação informada: 'roca', 'fazendeiro' ou 'peao'.
export function listarPorSituacao(situacao) {
  return participantes.filter((p) => p.situacao === situacao);
}

// Retorna o Fazendeiro da semana (um único objeto) ou null, se não houver.
export function obterFazendeiro() {
  return participantes.find((p) => p.situacao === 'fazendeiro') ?? null;
}
```

- `filter` devolve um **novo array** só com os itens que passam no teste.
- `find` devolve o **primeiro** item que passa no teste (ou `undefined`).
- `?? null` troca `undefined` por `null`: "se não achou, devolva `null`". Assim quem usa sabe que precisa testar.
- `export function` (sem `default`) permite importar várias funções do mesmo arquivo: `import { listarPorSituacao, obterFazendeiro } from '...'`.

✅ **Checkpoint:** teste no `App.jsx`:

```jsx
import { listarPorSituacao, obterFazendeiro } from './services/votacaoService';
console.log(listarPorSituacao('roca').map((p) => p.nome));
// ['Fran Almeida', 'Igor Monteiro', 'Mônica Fonseca', 'Ricardo Negro']
console.log(obterFazendeiro().nome); // 'Lucas Bissoli'
```

---

## Peça 5 — As rotas: `App.jsx`, `Header.jsx` e páginas vazias

### 5.1 O que é uma rota?

> 📘 **Conceito: rota.** Num site React, existe **um único** `index.html`. Mesmo assim, queremos endereços diferentes (`/`, `/votacao`, `/resultado`) mostrando telas diferentes. O **React Router** observa o endereço do navegador e decide qual componente desenhar – **sem recarregar a página**. É como trocar o canal da TV sem desligar o aparelho.

### 5.2 Páginas provisórias

Crie as três páginas em `src/pages/`, só com um título por enquanto:

```jsx
// src/pages/Home.jsx
function Home() {
  return <main className="home"><h1>Home</h1></main>;
}

export default Home;
```

Faça o mesmo para `Votacao.jsx` e `Resultado.jsx` (com `className="pagina"`).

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

| Peça do Router | O que faz |
|---|---|
| `<BrowserRouter>` | Liga o React Router ao endereço do navegador. Tudo que usa rotas precisa estar **dentro** dele |
| `<Routes>` | Olha o endereço atual e escolhe **uma** `<Route>` |
| `<Route path="..." element={...} />` | "Quando o endereço for `path`, desenhe `element`" |
| `path="*"` | Coringa: qualquer endereço que não bateu com os anteriores |
| `<Navigate to="/" replace />` | Redireciona para `/`. O `replace` substitui o endereço errado no histórico (o botão Voltar não volta para ele) |

Repare: o `<Header />` e o `<footer>` ficam **fora** do `<Routes>`, então aparecem em **todas** as páginas.

### 5.4 O cabeçalho com `NavLink`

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

> 🤔 **Por que `NavLink` e não `<a href>`?** Um `<a href="/votacao">` faria o navegador **recarregar** o site inteiro. O `NavLink` (e o `Link`) troca a página por dentro do React, instantaneamente. Bônus do `NavLink`: ele coloca sozinho a classe **`active`** no link da página atual.

> ⚠️ **Erro comum:** esquecer o `end` no link de "Início". Sem ele, o link `/` fica "ativo" em **todas** as páginas, porque todo endereço começa com `/`. O `end` diz: "só fique ativo se o endereço for exatamente `/`".

No `index.css`, os estilos do cabeçalho usam essa classe `active`:

```css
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

.topo-menu a.active {
  background: var(--palha);
  color: var(--tinta);
}
```

Complete com `.topo-marca`, `.topo-logo` (64×86px, `object-fit: cover`), `.topo-titulo` (fonte Rye, cor `--palha`) e o `.rodape` (centralizado, `opacity: 0.7`). Consulte o arquivo final.

> 💡 `clamp(1rem, 4vw, 3rem)` significa "4% da largura da tela, mas nunca menos que 1rem nem mais que 3rem". Ótimo para espaçamentos que acompanham o tamanho da tela.

✅ **Checkpoint:** o cabeçalho de madeira aparece com a logo e o menu. Clique em "Votar" e "Resultado": o título muda, o endereço muda e **a página não recarrega**. O link da página atual fica amarelo-palha. Digite `http://localhost:5173/qualquercoisa`: você volta para a Home.

---

## Peça 6 — A página Home

### 6.1 O componente

```jsx
import { Link } from 'react-router-dom';
import { listarPorSituacao, obterFazendeiro } from '../services/votacaoService';

function Home() {
  const naRoca = listarPorSituacao('roca');
  const fazendeiroDaSemana = obterFazendeiro();

  return (
    <main className="home">
      <section className="home-hero">
        <figure className="fazendeiro">
          <img src="/fazendeiro.jpg" alt="Fazendeiro João Paulo Aramuni de chapéu" />
          <figcaption>Fazendeiro João Paulo</figcaption>
        </figure>

        <div className="balao">
          <h1>Ô de casa! Esta semana a roça tá lotada.</h1>
          <p>
            Quatro peões foram parar na roça e agora o voto é para <strong>salvar</strong>:
            escolha quem você quer que <strong>fique</strong> na fazenda. O menos votado
            arruma a mala e volta pra casa. Pode votar quantas vezes quiser.
          </p>
          <div className="home-acoes">
            <Link to="/votacao" className="botao botao-principal">Salvar um peão</Link>
            <Link to="/resultado" className="botao botao-secundario">Ver parcial</Link>
          </div>
        </div>
      </section>

      {/* faixa "Na roça desta semana" logo abaixo */}
    </main>
  );
}

export default Home;
```

- `Link` funciona como o `NavLink`, mas sem a classe `active` – ideal para botões que levam a outra página.
- Um `Link` pode receber `className="botao ..."` e ficar com cara de botão.

### 6.2 A faixa da roça

Logo abaixo da `section.home-hero`, ainda dentro do `<main>`:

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

  {fazendeiroDaSemana && (
    <p className="home-imune">
      Imune nesta semana: <strong>{fazendeiroDaSemana.nome}</strong>, o Fazendeiro da semana.
    </p>
  )}
</section>
```

> 📘 **Conceito: listas e `key`.** Para desenhar uma lista em React, usamos `array.map(...)`, devolvendo um elemento por item. Cada elemento precisa de uma **`key`** única – o "RG" do item, para o React saber quem é quem entre um desenho e outro. Aqui usamos o `id` do participante.

> 📘 **Renderização condicional com `&&`.** `{condicao && <Elemento />}` só desenha o elemento se a condição for verdadeira. Se `obterFazendeiro()` devolver `null`, o parágrafo simplesmente não aparece – sem erro.

### 6.3 O CSS da Home

No `index.css`, os pontos mais interessantes:

```css
.home-hero {
  display: grid;
  grid-template-columns: minmax(240px, 380px) 1fr;
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: center;
}

.fazendeiro img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 50%;
  border: 12px solid var(--madeira-clara);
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

- `aspect-ratio: 1` + `border-radius: 50%` deixa a foto redonda e quadrada em qualquer tamanho.
- A "pontinha" do balão é um **triângulo feito com bordas**: um elemento sem tamanho, com bordas transparentes e só uma borda colorida.

Complete com `.home`, `.fazendeiro figcaption` (plaquinha inclinada com `transform: rotate(-2deg)`), `.balao`, `.home-acoes`, `.home-roca`, `.home-roca-lista` (pílulas com borda `--celeiro`), `.home-imune` e a media query de `max-width: 720px`, que empilha o fazendeiro sobre o balão e vira a pontinha para cima. Consulte o arquivo final para os detalhes.

✅ **Checkpoint:** a Home mostra o fazendeiro numa moldura redonda, o balão de fala com os dois botões, os 4 peões da roça em pílulas e "Imune nesta semana: Lucas Bissoli". Os botões levam às outras páginas.

---

## Peça 7 — O componente `ParticipanteCard`

A página de votação mostra **três tipos** de card: os da roça (com botão), o do fazendeiro (com selo amarelo) e os dos peões (simples). Em vez de três componentes, vamos criar **um só**, que muda conforme as props.

Crie `src/components/ParticipanteCard.jsx`:

```jsx
// Texto do selo exibido de acordo com a situação do participante.
// Peões fora da roça ('peao') não têm selo.
const SELOS = {
  roca: 'Na roça',
  fazendeiro: 'Fazendeiro',
};

function ParticipanteCard({ participante, selecionado = false, onSelecionar }) {
  const { nome, foto, situacao } = participante;
  const selo = SELOS[situacao];

  return (
    <article className={`card card-${situacao}${selecionado ? ' card-selecionado' : ''}`}>
      {selo && <span className={`selo selo-${situacao}`}>{selo}</span>}

      <img src={foto} alt={nome} className="card-foto" />

      <div className="card-corpo">
        <h3 className="card-nome">{nome}</h3>

        {onSelecionar && (
          <button
            type="button"
            className="botao botao-selecionar"
            aria-pressed={selecionado}
            onClick={() => onSelecionar(participante)}
          >
            {selecionado ? '✓ Selecionado' : 'Selecionar'}
          </button>
        )}
      </div>
    </article>
  );
}

export default ParticipanteCard;
```

Vamos por partes:

> 📘 **Conceito: props.** As props são os "parâmetros" de um componente. `<ParticipanteCard participante={p} selecionado={true} />` faz o React chamar `ParticipanteCard({ participante: p, selecionado: true })`. A sintaxe `({ participante, selecionado = false, onSelecionar })` desembrulha o objeto e dá um **valor padrão** para `selecionado`.

- **Objeto de mapeamento `SELOS`:** em vez de um `if/else` para cada situação, procuramos o texto no objeto. `SELOS['peao']` é `undefined`, então o selo não aparece.
- **Classe montada com template string:** para a Fran, selecionada, vira `"card card-roca card-selecionado"`. O CSS decide a aparência de cada combinação.
- **Botão opcional:** `{onSelecionar && <button>}` – o botão só existe se quem usa o card passar a função. Os cards do fazendeiro e dos peões não recebem `onSelecionar`, então não têm botão. A **mesma peça** serve para os três casos.
- **Função por prop:** o card não sabe o que acontece ao selecionar. Ele apenas **avisa** o pai, chamando `onSelecionar(participante)`. Quem decide é a página. Isso deixa o componente reutilizável.
- `aria-pressed` diz aos leitores de tela que o botão está "ligado" ou "desligado".

> ⚠️ **Erro comum:** escrever `onClick={onSelecionar(participante)}` (sem a arrow function). Assim a função é **executada na hora de desenhar**, e não no clique! O certo é `onClick={() => onSelecionar(participante)}`.

✅ **Checkpoint:** na página `Votacao.jsx` provisória, teste:

```jsx
import ParticipanteCard from '../components/ParticipanteCard';
import { listarPorSituacao } from '../services/votacaoService';

function Votacao() {
  const naRoca = listarPorSituacao('roca');
  return (
    <main className="pagina">
      {naRoca.map((p) => (
        <ParticipanteCard key={p.id} participante={p} onSelecionar={(x) => console.log(x.nome)} />
      ))}
    </main>
  );
}
```

Aparecem os 4 cards (ainda sem estilo) com o texto "Na roça" e o botão "Selecionar". Clicar escreve o nome no console.

---

## Peça 8 — O serviço (parte 2): guardar votos no `localStorage`

### 8.1 Como guardar os votos?

> 📘 **Conceito: `localStorage`.** É uma "gaveta" do navegador onde o site guarda **textos** que continuam lá mesmo depois de fechar a aba ou desligar o computador. Funciona com pares chave → valor: `localStorage.setItem('chave', 'texto')` e `localStorage.getItem('chave')`. Cada navegador tem a sua gaveta – os votos não são compartilhados entre pessoas.

Os votos são guardados como um **array de ids**, na ordem em que foram dados:

```js
[9, 12, 9, 22]   // 2 votos para a Fran (9), 1 para o Igor (12), 1 para o Ricardo (22)
```

> 🤔 **Por que um array de ids, e não um objeto `{ 9: 2, 12: 1 }`?** Por três motivos:
> 1. O **total** é simplesmente `votos.length`.
> 2. Dá para **desfazer o último voto**: basta tirar o último item. Com um objeto de contagem, você não saberia qual foi o último.
> 3. A contagem por participante pode ser **calculada** quando precisar (Peça 10).

### 8.2 Ler e salvar

Acrescente ao `votacaoService.js`:

```js
// Chave usada para guardar os votos no localStorage do navegador.
const CHAVE_VOTOS = 'fazenda2026:votos-ficar';

// Lê os votos salvos no localStorage.
// Formato: um ARRAY com o id de cada voto, na ordem em que foram dados. Ex.: [9, 12, 9, 22]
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

- O `localStorage` só guarda **texto**. `JSON.stringify([9, 12])` vira `"[9,12]"`, e `JSON.parse("[9,12]")` volta a ser o array.
- Se não houver nada salvo, `getItem` devolve `null`, e devolvemos `[]`.
- O `try/catch` protege contra um texto corrompido (o `JSON.parse` lançaria erro) ou um navegador com armazenamento bloqueado.
- `salvarVotos` **não** tem `export`: é uma função interna do serviço. As páginas não precisam (nem devem) chamá-la direto.
- O prefixo `fazenda2026:` na chave evita conflito com outros projetos rodando no mesmo `localhost:5173`.

### 8.3 Registrar um voto (com regra!)

```js
// Registra 1 voto para o participante FICAR na fazenda e devolve o array de votos atualizado.
// Lança um erro se o participante não estiver na roça.
export function registrarVoto(idParticipante) {
  const participante = participantes.find((p) => p.id === idParticipante);
  if (!participante || participante.situacao !== 'roca') {
    throw new Error('Só é possível votar em participantes que estão na roça.');
  }
  const votos = [...obterVotos(), idParticipante];
  salvarVotos(votos);
  return votos;
}
```

> 🤔 **Mas a tela já só mostra o botão para quem está na roça. Por que validar de novo?** Porque a **regra de negócio** pertence ao serviço. Se amanhã alguém criar outra tela e esquecer esse detalhe, o serviço continua protegendo a votação. Nunca confie só na interface.

`[...obterVotos(), idParticipante]` cria um **novo array** com os votos antigos e o novo no final (o `...` é o operador *spread*).

✅ **Checkpoint:** teste no console do navegador, a partir de um componente qualquer:

```jsx
import { registrarVoto, obterVotos } from '../services/votacaoService';
registrarVoto(9);
console.log(obterVotos()); // [9]
```

Depois abra **F12 → Application (Aplicativo) → Local Storage → http://localhost:5173**: a chave `fazenda2026:votos-ficar` está lá com `[9]`. Tente `registrarVoto(1)` e veja o erro no console. Apague o teste (e a chave, se quiser começar do zero).

---

## Peça 9 — A página Votação

### 9.1 Os dois estados da página

> 📘 **Conceito: estado (`useState`).** Estado é a **memória** de um componente. `const [valor, setValor] = useState(inicial)` devolve o valor atual e a função para trocá-lo. Quando você chama `setValor(...)`, o React **redesenha** o componente com o valor novo. Uma variável comum (`let x = ...`) não faria a tela atualizar.

A página de votação precisa lembrar duas coisas:

```jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ParticipanteCard from '../components/ParticipanteCard';
import {
  listarPorSituacao,
  obterFazendeiro,
  registrarVoto,
} from '../services/votacaoService';

function Votacao() {
  const naRoca = listarPorSituacao('roca');
  const peoes = listarPorSituacao('peao');
  const fazendeiroDaSemana = obterFazendeiro();

  // Participante escolhido, mas que ainda não teve o voto confirmado
  const [selecionado, setSelecionado] = useState(null);
  // Nomes de quem o usuário salvou desde que abriu a página (na ordem dos votos)
  const [historico, setHistorico] = useState([]);
```

- `selecionado` começa `null` (ninguém escolhido) e vira o **objeto** do participante.
- `historico` começa vazio e acumula os **nomes** votados nesta visita à página.

> 🤔 **Por que `naRoca` e `peoes` não são estado?** Porque eles nunca mudam enquanto a página está aberta – são só dados lidos do serviço. Só vira estado o que **muda por causa do usuário**.

### 9.2 Selecionar e confirmar

A grade da roça:

```jsx
  return (
    <main className="pagina">
      <header className="pagina-cabecalho">
        <h1>Quem você quer salvar?</h1>
        <p>Selecione um peão da roça e confirme o voto para ele ficar na fazenda.</p>
      </header>

      <section className="grade-roca">
        {naRoca.map((p) => (
          <ParticipanteCard
            key={p.id}
            participante={p}
            selecionado={selecionado?.id === p.id}
            onSelecionar={setSelecionado}
          />
        ))}
      </section>
```

- `selecionado?.id === p.id` – o `?.` (encadeamento opcional) evita erro quando `selecionado` é `null`: em vez de quebrar, devolve `undefined`.
- `onSelecionar={setSelecionado}` – passamos a própria função do estado! Quando o card chama `onSelecionar(participante)`, é o mesmo que `setSelecionado(participante)`.

> 📘 **Conceito: "levantar o estado".** Nenhum card sabe se ele mesmo está selecionado: quem guarda essa informação é a **página**, que passa `selecionado={true/false}` para cada card. Assim, selecionar a Fran automaticamente "desseleciona" o Igor – porque só existe **um** `selecionado`.

A barra de confirmação e a função que registra o voto:

```jsx
  function handleConfirmar() {
    registrarVoto(selecionado.id);
    setHistorico([...historico, selecionado.nome]);
    setSelecionado(null);
  }
```

```jsx
      <div className="confirmacao">
        <p>
          {selecionado
            ? <>Seu voto vai para <strong>{selecionado.nome}</strong> ficar.</>
            : 'Nenhum peão selecionado.'}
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

- O ternário `condição ? A : B` é o "if/else" dentro do JSX.
- `<>...</>` é um **Fragment**: agrupa texto e elementos sem criar uma tag extra.
- `disabled={!selecionado}` desabilita o botão enquanto ninguém foi escolhido – impossível confirmar um voto vazio.
- Depois de confirmar: grava no `localStorage` (serviço), acrescenta ao histórico (novo array com `...`) e limpa a seleção.

> ⚠️ **Erro comum:** fazer `historico.push(selecionado.nome)`. O `push` altera o **mesmo** array, e o React compara "é o mesmo array de antes?" – como é, ele **não redesenha**. Sempre crie um array novo: `[...historico, novoItem]`.

> 🤔 **Por que dois passos (selecionar e depois confirmar)?** É como numa urna eletrônica: evita votos por clique acidental e deixa claro **para quem** vai o voto antes de registrar.

### 9.3 O histórico da sessão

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

- `aria-live="polite"` faz leitores de tela anunciarem o novo voto quando a seção muda.
- `{historico.length === 1 ? 'voto' : 'votos'}` cuida do plural.

> 🤔 **`key={indice}` não era proibido?** Usar o índice como `key` é ruim quando a lista pode ser **reordenada** ou ter itens **removidos do meio**. Aqui o histórico só cresce no final e os nomes se repetem (você pode votar na Fran várias vezes), então o índice é a identidade certa.

> 💡 Repare que o histórico é **estado da página**, não do `localStorage`: se você sair da página e voltar, ele começa vazio de novo. Os votos, esses sim, continuam salvos.

### 9.4 Fazendeiro e demais peões

Por fim, os cards **sem botão** (sem `onSelecionar`):

```jsx
      {fazendeiroDaSemana && (
        <section className="demais">
          <h2>Fazendeiro da semana</h2>
          <p className="demais-legenda">Está imune e não pode receber votos.</p>
          <div className="grade-participantes">
            <ParticipanteCard participante={fazendeiroDaSemana} />
          </div>
        </section>
      )}

      <section className="demais">
        <h2>Demais peões</h2>
        <p className="demais-legenda">Fora da roça nesta semana, não podem receber votos.</p>
        <div className="grade-participantes">
          {peoes.map((p) => (
            <ParticipanteCard key={p.id} participante={p} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Votacao;
```

### 9.5 O CSS da votação (`App.css`)

Os trechos conceitualmente importantes:

```css
/* 4 peões na roça: 4 colunas fixas no desktop */
.grade-roca {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.2rem;
}

/* demais peões: quantas colunas couberem, cada uma com no mínimo 160px */
.grade-participantes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.9rem;
}

/* Peões na roça: borda vermelha de celeiro */
.card-roca {
  padding: 0.7rem;
  border: 4px solid var(--celeiro);
}

/* Fazendeiro da semana: borda cor de palha */
.card-fazendeiro {
  border: 4px solid var(--palha);
}

/* barra de confirmação "gruda" no rodapé da tela enquanto você rola */
.confirmacao {
  position: sticky;
  bottom: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* ... */
}

.botao:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
```

- `repeat(auto-fill, minmax(160px, 1fr))` cria uma grade que se adapta sozinha à largura da tela, sem media query.
- `position: sticky; bottom: 0` mantém a barra de confirmação visível no pé da tela enquanto você rola a lista de peões.

Complete com `.pagina`, `.pagina-cabecalho`, `.card`, `.card-foto` (`aspect-ratio: 16 / 9`), `.card-corpo`, `.card-nome`, `.card-selecionado` (contorno verde `--pasto` e `transform: translateY(...)` para "subir"), `.selo`, `.selo-roca`, `.selo-fazendeiro`, `.card-peao`, `.botao-selecionar`, `.historico` (fundo `--pasto`), `.historico-lista` e `.demais`. Consulte o `App.css` final para os detalhes visuais.

✅ **Checkpoint:**
1. Os 4 cards da roça aparecem lado a lado com borda vermelha e selo "Na roça".
2. "Confirmar voto" começa desabilitado e a barra diz "Nenhum peão selecionado."
3. Clique em "Selecionar" na Fran: o card fica com contorno verde e o botão diz "✓ Selecionado"; a barra diz "Seu voto vai para **Fran Almeida** ficar."
4. Clique no Igor: a Fran perde a seleção, o Igor ganha.
5. Confirme: aparece o histórico com "1 voto" e a seleção é limpa.
6. Abaixo aparecem o Fazendeiro (borda amarela, sem botão) e os 21 demais peões.

---

## Peça 10 — O serviço (parte 3): contar votos e montar o resultado

### 10.1 Contando com `reduce`

```js
// Conta quantos votos cada participante recebeu. Formato: { [idDoParticipante]: quantidade }
export function contarVotos(votos) {
  return votos.reduce((contagem, id) => {
    contagem[id] = (contagem[id] || 0) + 1;
    return contagem;
  }, {});
}
```

> 📘 **Conceito: `reduce`.** O `reduce` percorre o array "acumulando" um resultado. Começa com o valor inicial (`{}`) e, para cada item, devolve o acumulador atualizado. Para `[9, 12, 9]`:
>
> | Passo | `id` | `contagem` depois |
> |---|---|---|
> | início | — | `{}` |
> | 1 | 9 | `{ 9: 1 }` |
> | 2 | 12 | `{ 9: 1, 12: 1 }` |
> | 3 | 9 | `{ 9: 2, 12: 1 }` |

`contagem[id] || 0` significa "o valor atual, ou 0 se ainda não existir".

### 10.2 Montando o ranking

```js
// Monta o resultado da votação: cada participante da roça com seus votos e percentual,
// ordenado do MAIS votado (mais salvo) para o MENOS votado.
// Atenção: nesta votação o público vota para FICAR, então quem sai é o ÚLTIMO da lista.
export function calcularResultado(votos) {
  const total = votos.length;
  const contagem = contarVotos(votos);
  return listarPorSituacao('roca')
    .map((p) => {
      const qtd = contagem[p.id] || 0;
      return {
        ...p,
        votos: qtd,
        percentual: total === 0 ? 0 : (qtd / total) * 100,
      };
    })
    .sort((a, b) => b.votos - a.votos);
}
```

Passo a passo:

1. Pega **só** os participantes da roça (quem não recebeu voto também aparece, com 0).
2. `map` cria, para cada um, um **novo objeto** com tudo do participante (`...p`) mais `votos` e `percentual`.
3. `total === 0 ? 0 : ...` evita a divisão por zero (que daria `NaN`).
4. `sort((a, b) => b.votos - a.votos)` ordena do **maior para o menor**. (Se fosse `a.votos - b.votos`, seria do menor para o maior.)

> 🤔 **Por que não alteramos o objeto original do participante (`p.votos = qtd`)?** Porque `p` é o objeto da lista de dados. Se o alterássemos, os dados "oficiais" ficariam sujos com números de votos. O `{ ...p, votos }` cria uma **cópia** enriquecida.

> 🤔 **Por que o `sort` aqui não "estraga" a lista?** O `sort` altera o array em que é chamado – mas aqui ele é chamado no array **novo** que o `map` acabou de criar, e não na lista de participantes.

### 10.3 Desfazer e zerar

```js
// Remove o último voto registrado e devolve o array de votos atualizado.
// Se não houver votos, devolve um array vazio.
export function desfazerUltimoVoto() {
  const votos = obterVotos().slice(0, -1);
  salvarVotos(votos);
  return votos;
}

// Apaga todos os votos (reinicia a votação).
export function zerarVotos() {
  localStorage.removeItem(CHAVE_VOTOS);
}
```

- `slice(0, -1)` devolve uma cópia sem o último item. Num array vazio, devolve `[]` (sem erro).
- `removeItem` apaga a chave inteira do `localStorage`.

✅ **Checkpoint:** depois de votar algumas vezes na página de votação, teste no console:

```jsx
import { obterVotos, calcularResultado } from '../services/votacaoService';
console.table(calcularResultado(obterVotos()));
```

O `console.table` mostra uma tabela bonita com nome, votos e percentual, ordenada do mais votado para o menos votado.

---

## Peça 11 — A página Resultado

### 11.1 Estado inicial vindo do `localStorage`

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
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
}

function Resultado() {
  const [votos, setVotos] = useState(() => obterVotos());
```

- `useState(() => obterVotos())` – passando uma **função**, o React só lê o `localStorage` na **primeira** vez que desenha a página (inicialização preguiçosa). Sem a arrow function, leria a cada redesenho, à toa.
- `toLocaleString('pt-BR', ...)` formata no padrão brasileiro: `33.333` vira `"33,3"`.

### 11.2 Valores derivados

```jsx
  // Valores derivados do estado: recalculados a cada renderização
  const total = votos.length;
  const resultado = calcularResultado(votos);
  const ultimo = resultado.length - 1;
  const eliminado = resultado[ultimo];
  const penultimo = resultado[ultimo - 1];
  const diferenca = penultimo.votos - eliminado.votos;
```

> 📘 **Conceito: estado derivado.** Só `votos` é estado. `total`, `resultado`, `eliminado` e `diferenca` são **calculados** a partir dele em toda renderização. Regra de bolso: *se dá para calcular a partir de outro estado, não crie um `useState` para isso.* Assim nunca acontece de o total dizer 5 e o placar somar 4.

- `eliminado` é o **último** da lista (o menos votado para ficar).
- `diferenca` é quantos votos o último precisa para alcançar o penúltimo.

A função que escolhe a classe de cada linha do placar:

```jsx
  function classeDoItem(indice) {
    if (indice === ultimo) return 'placar-item placar-eliminado';
    if (indice === 0) return 'placar-item placar-salvo';
    return 'placar-item';
  }
```

### 11.3 Desfazer e zerar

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

Repare no padrão: o **serviço** atualiza o `localStorage` e devolve os votos novos; a **página** guarda esse valor no estado para a tela atualizar.

> ⚠️ **Erro comum:** chamar só `desfazerUltimoVoto()` sem o `setVotos(...)`. O `localStorage` muda, mas o React não fica sabendo – a tela continua mostrando o número antigo até você recarregar.

`window.confirm(...)` abre a caixinha nativa "OK / Cancelar" do navegador e devolve `true` ou `false`. Ação destrutiva sempre pede confirmação!

### 11.4 O JSX: vazio ou placar

```jsx
  return (
    <main className="pagina">
      <header className="pagina-cabecalho">
        <h1>Parcial: voto para ficar</h1>
        <p className="total-votos">
          <strong>{total.toLocaleString('pt-BR')}</strong> {total === 1 ? 'voto computado' : 'votos computados'}
        </p>
      </header>

      {total === 0 ? (
        <div className="vazio">
          <p>Nenhum voto ainda. Escolha quem você quer salvar para ver a parcial.</p>
          <Link to="/votacao" className="botao botao-principal">Ir para a votação</Link>
        </div>
      ) : (
        <>
          {/* zona de eliminação, placar e botões */}
        </>
      )}
    </main>
  );
```

Uma tela vazia boa explica **o que aconteceu** e oferece **o próximo passo** (o botão "Ir para a votação").

A faixa da zona de eliminação:

```jsx
<p className="zona-eliminacao">
  {diferenca === 0
    ? `Empate na zona de eliminação entre ${penultimo.nome} e ${eliminado.nome}!`
    : `${eliminado.nome} precisa de ${diferenca} ${diferenca === 1 ? 'voto' : 'votos'} para escapar.`}
</p>
```

O placar, como lista ordenada:

```jsx
<ol className="placar">
  {resultado.map((p, indice) => (
    <li key={p.id} className={classeDoItem(indice)}>
      <span className="placar-posicao">{indice + 1}º</span>
      <img src={p.foto} alt={p.nome} className="placar-foto" />
      <div className="placar-info">
        <div className="placar-linha">
          <span className="placar-nome">{p.nome}</span>
          {indice === 0 && <span className="selo-placar selo-salvo">Mais salvo</span>}
          {indice === ultimo && <span className="selo-placar selo-eliminado">Sairia hoje</span>}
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
</ol>
```

- `style={{ width: ... }}` – em JSX, o `style` recebe um **objeto** (por isso as chaves duplas: uma do JSX, outra do objeto). A largura da barra vem direto do percentual.
- A barra tem `transition: width 0.4s ease` no CSS: ao desfazer um voto, ela **anima** até o novo tamanho.

E os botões de ação:

```jsx
<div className="resultado-acoes">
  <button type="button" className="botao botao-desfazer" onClick={handleDesfazer}>
    Desfazer último voto
  </button>
  <button type="button" className="botao botao-zerar" onClick={handleZerar}>
    Zerar votação
  </button>
</div>
```

### 11.5 O CSS do placar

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

.placar-salvo .barra-preenchida { background: var(--pasto); }
.placar-eliminado .barra-preenchida { background: var(--celeiro); }
```

A **mesma** barra muda de cor só pela classe do "pai" (`.placar-salvo` ou `.placar-eliminado`). Complete com `.total-votos`, `.zona-eliminacao`, `.placar`, `.placar-item`, `.placar-posicao`, `.placar-foto`, `.placar-info`, `.placar-linha`, `.placar-nome`, `.selo-placar`, `.selo-salvo`, `.selo-eliminado`, `.placar-numeros`, `.vazio`, `.resultado-acoes`, `.botao-desfazer` e `.botao-zerar`. Consulte o `App.css` final.

✅ **Checkpoint:**
1. Zere os votos (ou apague a chave no F12) e abra "Resultado": aparece "0 votos computados" e o convite para votar.
2. Vote algumas vezes em pessoas diferentes e volte: o placar mostra os 4 da roça, do mais para o menos votado, com barras, percentuais (ex.: "33,3%") e os selos "Mais salvo" (verde) e "Sairia hoje" (vermelho).
3. A faixa diz quantos votos faltam para o último escapar (ou avisa o empate).
4. "Desfazer último voto" reduz o total em 1 e a barra anima.
5. "Zerar votação" pede confirmação e volta para a tela vazia.
6. Recarregue a página (F5): os votos continuam lá.

---

## Peça 12 — Acabamento: responsividade

No fim do `App.css`, as media queries que adaptam a grade da roça:

```css
@media (max-width: 900px) {
  .grade-roca {
    grid-template-columns: repeat(2, 1fr);
  }
  /* ... */
}

@media (max-width: 520px) {
  .grade-roca {
    grid-template-columns: 1fr;
  }
  /* ... */
}
```

> 📘 **Conceito: media query.** `@media (max-width: 900px) { ... }` aplica as regras de dentro **só** quando a tela tem até 900px de largura. É assim que o mesmo site se adapta a computador, tablet e celular.

No `index.css`, já existe a media query de 720px para a Home e um bloco que respeita quem pediu menos animação no sistema:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
```

E o foco visível para quem navega pelo teclado:

```css
.botao:focus-visible,
a:focus-visible {
  outline: 3px solid var(--palha);
  outline-offset: 3px;
}
```

✅ **Checkpoint:** abra o DevTools (F12) e ative o modo de dispositivo (ícone de celular). Em ~800px a roça fica em **2 colunas**; em ~400px, em **1 coluna**, e a Home empilha o fazendeiro em cima do balão. Navegue com **Tab**: todo botão e link focado ganha um contorno amarelo.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre a Home com o fazendeiro, o balão, os 4 da roça e o Fazendeiro da semana.
- [ ] O menu troca de página sem recarregar, e o link ativo fica destacado ("Início" **não** fica ativo nas outras páginas).
- [ ] Um endereço inexistente (`/xyz`) volta para a Home.
- [ ] Na Votação, só os 4 da roça têm botão; o Fazendeiro e os peões não.
- [ ] Só é possível ter **um** selecionado por vez; "Confirmar voto" fica desabilitado sem seleção.
- [ ] Confirmar registra o voto, limpa a seleção e atualiza o histórico com o plural certo.
- [ ] O `localStorage` tem a chave `fazenda2026:votos-ficar` com um array de ids.
- [ ] O Resultado mostra total, zona de eliminação, placar ordenado, barras, percentuais com vírgula e os selos.
- [ ] Desfazer e Zerar funcionam; Zerar pede confirmação.
- [ ] Os votos sobrevivem ao F5.
- [ ] A grade da roça vai para 2 colunas (≤ 900px) e 1 coluna (≤ 520px).
- [ ] O console (F12) não mostra avisos de `key` nem erros.
- [ ] `npm run lint` e `npm run build` terminam sem erros.

## 🚀 Desafios para ir além

1. **Ícones:** o `react-icons` já está instalado. Use-o para colocar ícones nos links do menu (casa, urna, gráfico) e nos botões "Desfazer" e "Zerar".
2. **Nova semana:** crie uma página `/admin` onde dá para mudar a `situacao` dos participantes (quem vai para a roça, quem é o fazendeiro). Dica: os dados precisarão virar estado e ser salvos no `localStorage` também.
3. **Limite de votos:** limite a 10 votos por sessão e mostre um aviso quando o limite for atingido.
4. **Atualização automática:** abra o Resultado numa aba e a Votação em outra. Use o evento `window.addEventListener('storage', ...)` dentro de um `useEffect` para o placar atualizar sozinho quando chegar um voto da outra aba (não esqueça da função de limpeza!).
5. **Gráfico de pizza:** mostre a distribuição dos votos num gráfico de pizza feito com `conic-gradient` no CSS.
6. **Publicar na Vercel:** suba o projeto e publique. ⚠️ Com `BrowserRouter`, ao recarregar `/votacao` a Vercel pode responder 404. Pesquise como criar um `vercel.json` com `rewrites` para mandar todas as rotas para o `index.html`.

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve JSX; uma peça reutilizável da tela |
| **JSX** | Sintaxe parecida com HTML dentro do JavaScript |
| **Props** | Informações que o componente pai passa para o filho |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **Estado derivado** | Valor calculado a partir de outro estado (não precisa de `useState`) |
| **`key`** | Identidade de cada item numa lista desenhada com `map` |
| **Rota** | Associação entre um endereço (`/votacao`) e uma página |
| **`Link` / `NavLink`** | Links que trocam de página sem recarregar; o `NavLink` marca o ativo |
| **`Navigate`** | Componente que redireciona para outra rota |
| **`localStorage`** | Gaveta do navegador que guarda textos de forma permanente |
| **JSON** | Formato de texto para guardar arrays e objetos (`stringify` / `parse`) |
| **`reduce`** | Percorre um array acumulando um resultado |
| **Spread (`...`)** | Copia os itens de um array ou as chaves de um objeto |

Documentação oficial:

- React: <https://react.dev/learn>
- `useState`: <https://react.dev/reference/react/useState>
- Vite: <https://vite.dev/guide/>
- React Router: <https://reactrouter.com/home>
- MDN – localStorage: <https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage>
- MDN – Array.reduce: <https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce>
- MDN – position sticky: <https://developer.mozilla.org/pt-BR/docs/Web/CSS/position>
- MDN – CSS Grid: <https://developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout>

Bom trabalho, peão! 🐓
