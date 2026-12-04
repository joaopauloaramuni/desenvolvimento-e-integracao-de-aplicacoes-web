# 🧱 Tutorial: construindo a VitrinePortfolios passo a passo

> Neste tutorial você vai construir, do zero, uma **vitrine de portfólios** de uma turma: um cabeçalho com as logos e o professor orientador, uma grade de cards com a captura de tela de cada site, uma **busca por nome** que ignora acentos, um **preview** grande (site ao vivo num `iframe` ou a captura), **tema claro/escuro**, uma página de **tutoriais** e um script que **tira as fotos dos sites automaticamente** com o Playwright.

Pense no projeto como uma caixa de **LEGO**: você começa com a mesa vazia e encaixa uma peça por vez. Cada peça termina com um **✅ Checkpoint**: só siga para a próxima quando a atual estiver funcionando. O objetivo não é chegar rápido, é entender **por que** cada peça existe.

---

## 🎯 O que você vai aprender

- Criar um projeto React com o **Vite** e organizar componentes em pastas.
- Separar **dados** (`data/`), **configuração** (`config/`), **funções utilitárias** (`utils/`) e **componentes**.
- Usar **props**, **estado** (`useState`), **efeitos** (`useEffect`), **referências** (`useRef`, `forwardRef`), **memorização** (`useMemo`, `useCallback`).
- Renderizar listas com `.map()` e a prop `key`.
- Fazer uma **busca** que ignora acentos e maiúsculas.
- Construir um **modal acessível** (fecha com Esc, devolve o foco, trava a rolagem).
- Entender por que alguns sites **não aparecem dentro de um `iframe`**.
- Fazer **tema claro/escuro** com variáveis CSS, `prefers-color-scheme` e `localStorage`.
- Fazer **navegação por hash** (`#tutoriais`) com um hook próprio, sem biblioteca de rotas.
- Automatizar **capturas de tela** com Node.js + Playwright.
- Publicar na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
|---|---|---|
| **Node.js 20+** (recomendado 22 LTS) | Rodar o Vite, o `npm` e os scripts | [nodejs.org](https://nodejs.org/) → versão LTS. Confira com `node -v` |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| **Conta no GitHub + Vercel** (grátis) | Publicar no final | [github.com](https://github.com/) e [vercel.com](https://vercel.com/) |
| Conhecimento básico | HTML, CSS e JavaScript (arrays, objetos, funções de seta) | — |

> ✅ Este projeto **não usa nenhuma chave de API nem banco de dados**. Todos os dados ficam num arquivo JavaScript. Ótimo para focar no React.

---

## 🗺️ Mapa das peças

```text
Peça 1  Criar o projeto com Vite e instalar dependências
Peça 2  index.html (fonte + tema sem piscar) e index.css (cores e botões)
Peça 3  Os dados: vitrineConfig.js e portfolios.js
Peça 4  Funções utilitárias: utils/portfolio.js
Peça 5  O card: PreviewImage + PortfolioCard
Peça 6  A grade: PortfolioGrid + App em ordem alfabética
Peça 7  A busca: SearchBar, useMemo e o atalho "/"
Peça 8  Tema claro/escuro: ThemeToggle
Peça 9  O cabeçalho: Header + ProfessorCard
Peça 10 O preview: PreviewModal (iframe ou captura)
Peça 11 O rodapé: Footer
Peça 12 Navegação por hash: useRota + Navegacao + página Tutoriais
Peça 13 Capturas automáticas com Playwright (npm run previews / screenshots)
Peça 14 Deploy na Vercel
```

A árvore final:

```text
VitrinePortfolios/
├── public/
│   ├── favicon.png
│   └── previews/<id>.png          ← capturas geradas pelo script
├── scripts/
│   ├── previews.mjs               ← foto de todos os portfólios
│   └── screenshots.mjs            ← fotos do README
├── src/
│   ├── assets/images/             ← logos (PUC, cursos, professor)
│   ├── components/
│   │   ├── Footer/                ├── Header/
│   │   ├── Navegacao/             ├── PortfolioCard/
│   │   ├── PortfolioGrid/         ├── PreviewImage/
│   │   ├── PreviewModal/          ├── ProfessorCard/
│   │   ├── SearchBar/             └── ThemeToggle/
│   ├── config/vitrineConfig.js
│   ├── data/portfolios.js
│   ├── hooks/useRota.js
│   ├── pages/Tutoriais/
│   │   ├── Tutoriais.jsx + Tutoriais.css
│   │   ├── blocos.jsx
│   │   └── conteudo/ (StudentPack, Dominios, GithubPages, Vercel)
│   ├── utils/portfolio.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

Cada componente mora numa pasta com o seu `.jsx` e o seu `.css`. Assim, tudo que é do "card" está junto, como uma peça de LEGO que já vem com a cor certa.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto

```bash
npm create vite@latest VitrinePortfolios -- --template react
cd VitrinePortfolios
npm install
```

- `npm create vite@latest` cria o projeto usando o **Vite**, uma ferramenta que roda um servidor de desenvolvimento rápido e empacota o site para publicação.
- `--template react` escolhe React com JavaScript.
- `npm install` baixa as dependências para `node_modules`.

### 1.2 Limpar o template

1. Apague `src/App.css`, `src/assets/react.svg` e `public/vite.svg`.
2. Esvazie o `src/index.css`.
3. Deixe o `src/App.jsx` assim:

```jsx
export default function App() {
  return <h1>Vitrine de Portfólios</h1>;
}
```

O `src/main.jsx` gerado já está bom. Ele pega a `<div id="root">` do HTML e desenha o `App` dentro dela:

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

> 🤔 O `StrictMode` é um "modo rigoroso" que só existe em desenvolvimento e ajuda a achar bugs (por exemplo, roda os efeitos duas vezes para ver se você limpou tudo direitinho).

### 1.3 Instalar as dependências

```bash
npm install react-icons
npm install -D playwright
```

| Pacote | Tipo | Para que serve |
|---|---|---|
| `react` / `react-dom` | dependência | Já vieram com o template. O React monta a interface; o `react-dom` a coloca na página |
| `react-icons` | dependência | Ícones como componentes (`<FiSearch />`). Usaremos três famílias: **Feather** (`react-icons/fi`), **Font Awesome 6** (`react-icons/fa6`) e **GitHub Octicons** (`react-icons/go`) |
| `playwright` | **dev**dependência (`-D`) | Controla um navegador "sem janela" para tirar capturas dos sites. Só é usado nos scripts, nunca vai para o site publicado |

Versões principais do projeto final:

```json
"dependencies": {
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "react-icons": "^5.5.0"
},
"devDependencies": {
  "@vitejs/plugin-react": "^6.0.0",
  "oxlint": "^1.80.0",
  "playwright": "^1.55.0",
  "vite": "^8.0.0"
}
```

No `package.json`, dê o nome `vitrine-portfolios` e adicione dois scripts novos (vamos criá-los na Peça 13):

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "previews": "node scripts/previews.mjs",
  "screenshots": "node scripts/screenshots.mjs"
}
```

O `vite.config.js` fica como o template gerou:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
});
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece o título **Vitrine de Portfólios**. 🧱

---

## Peça 2 — A base visual: `index.html` e `index.css`

### 2.1 O `index.html`

Troque o conteúdo do `index.html` da raiz. Primeiro, o básico em português:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Vitrine dos portfólios desenvolvidos pelos alunos de DIW e DIAW da PUC Minas, 2º semestre de 2026." />
    <title>Vitrine de Portfólios - PUC Minas</title>
```

Coloque um `favicon.png` qualquer na pasta `public/` (tudo em `public/` é servido na raiz do site).

Agora um script minúsculo que aplica o tema salvo **antes** de a página aparecer:

```html
    <script>
      try {
        const tema = localStorage.getItem("vitrine-tema");
        if (tema === "light" || tema === "dark") document.documentElement.dataset.theme = tema;
      } catch {}
    </script>
```

> 🤔 **Por que no HTML e não no React?** O React só roda depois que o JavaScript do app é baixado. Se o tema fosse aplicado por ele, quem escolheu o tema escuro veria um "flash" claro ao abrir. Esse script roda antes de qualquer pixel ser desenhado.
>
> 🤔 **E o `try/catch`?** Em aba anônima ou com cookies bloqueados, acessar o `localStorage` pode lançar erro. Sem o `try`, a página inteira quebraria.

Por fim, a fonte **JetBrains Mono** (monoespaçada, com cara de código) e o corpo:

```html
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### 2.2 O `src/index.css`: as cores do brasão

As cores ficam em **variáveis CSS** no `:root`, inspiradas no brasão da PUC Minas (azul, dourado, vermelho, verde):

```css
:root {
  --azul: #005380;
  --azul-escuro: #003a5b;
  --ouro: #d9ac1e;
  --ouro-claro: #f4d36b;
  --vermelho: #b8202b;
  --verde: #1d6b3a;

  --tinta: #13212d;        /* texto */
  --texto-suave: #4f6171;
  --papel: #eef2f6;        /* fundo da página */
  --papel-2: #e3e9ef;
  --superficie: #ffffff;   /* fundo dos cards */
  --linha: #d3dce5;
  --linha-forte: #b7c4d1;

  --largura: 1240px;
  --botao-texto: #ffffff;
  --botao-hover: var(--azul-escuro);

  color-scheme: light;
  font-family: "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;
  font-size: 15px;
  color: var(--tinta);
  background: var(--papel);
}
```

### 2.3 O tema escuro em três situações

Este é um dos pontos mais interessantes do projeto. O tema escuro precisa funcionar em **três** situações:

| Situação | O que vale |
|---|---|
| O usuário nunca escolheu | Segue o sistema operacional (`prefers-color-scheme`) |
| Clicou em **Tema escuro** | `<html data-theme="dark">` |
| Clicou em **Tema claro** | `<html data-theme="light">`, **mesmo com o sistema escuro** |

Primeiro, a escolha explícita:

```css
:root[data-theme="dark"] {
  --azul: #6cb8e6;
  --verde: #59c084;
  --tinta: #e6edf3;
  --texto-suave: #9fb1c1;
  --papel: #0c1823;
  --papel-2: #13232f;
  --superficie: #10202c;
  --linha: #223646;
  --linha-forte: #34495b;
  --botao-texto: #04131d;
  --botao-hover: #9ad0f0;
  color-scheme: dark;
}
```

Depois, o sistema escuro **sem** escolha "clara" forçada:

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    /* as mesmas variáveis do bloco acima */
  }
}
```

> 🤔 **Por que o `:not([data-theme="light"])`?** Sem ele, quem tem o sistema escuro e clicou em "Tema claro" continuaria vendo o escuro, porque a media query ganharia. O `:not` diz: "siga o sistema, **a não ser** que o usuário tenha forçado o claro".

Complete o `index.css` com:

- `box-sizing: border-box` para tudo, `body { margin: 0; min-height: 100vh; background: var(--papel); }`, `img { max-width: 100% }`, `button, input { font: inherit; }`;
- foco visível dourado: `a:focus-visible, button:focus-visible { outline: 3px solid var(--ouro); }`;
- `.turma` (container central com `max-width: var(--largura)`) e `.turma-titulo`;
- botões `.botao`, `.botao-claro`, `.botao-ouro`;
- `.visualmente-oculto` (texto escondido da tela, mas lido por leitores de tela).

```css
.botao {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.65rem 1.05rem;
  border: 0;
  border-radius: 7px;
  background: var(--azul);
  color: var(--botao-texto);
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.botao:hover {
  background: var(--botao-hover);
}
```

> 📌 Para os detalhes visuais finos (sombras, espaçamentos, responsividade), consulte o `src/index.css` final no repositório.

### ✅ Checkpoint 2

O título aparece com a fonte JetBrains Mono e o fundo cinza-azulado. Troque o sistema operacional para tema escuro: o fundo fica azul-escuro sozinho.

---

## Peça 3 — Os dados

### 3.1 Conceito: dados separados da interface

Em vez de escrever 50 cards à mão no JSX, guardamos os alunos num **array de objetos** e deixamos o React desenhar um card para cada item. Quer adicionar um aluno? Edita **só** o arquivo de dados. É a ideia mais importante deste projeto.

### 3.2 `src/config/vitrineConfig.js`

Textos fixos da página (título, disciplinas, professor) num lugar só:

```js
const VITRINE_CONFIG = {
  TITULO: "Vitrine de Portfólios",
  SEMESTRE: "2º semestre de 2026",
  CAMPI: ["Lourdes", "Coração Eucarístico"],

  DISCIPLINAS: [
    { nome: "Desenvolvimento de Interfaces Web", sigla: "DIW", curso: "Ciência da Computação" },
    { nome: "Desenvolvimento e Integração de Aplicações Web", sigla: "DIAW", curso: "Engenharia de Software" },
  ],
```

O professor fica separado da turma porque aparece **em destaque no cabeçalho**, não na grade:

```js
  PROFESSOR: {
    id: "aramuni",
    nome: "Prof. Dr. João Paulo Aramuni",
    site: "https://aramuni.dev",
    github: "joaopauloaramuni",
    repo: "joaopauloaramuni-portfolio",
    embeddable: true,
  },
```

E os créditos do rodapé:

```js
  INSPIRACAO: {
    autor: "Ryan Ferreira",
    github: "ferreiraryan",
    repo: "portifolios-DIW",
    site: "https://portifolios-diw.vercel.app/",
  },

  REPO_VITRINE: "https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/tree/main/PROJETOS/React/VitrinePortfolios",
};

export default VITRINE_CONFIG;
```

> 💡 Ao montar a **sua** vitrine, troque esses valores pelos da sua turma.

### 3.3 `src/data/portfolios.js`

Cada aluno é um objeto com sempre os mesmos campos:

| Campo | Significado |
|---|---|
| `id` | Identificador único; também é o nome da captura: `public/previews/<id>.png` |
| `nome` | Nome do aluno (a busca usa este campo) |
| `site` | Endereço publicado do portfólio |
| `vercel` | Endereço `.vercel.app` (ou `""`) |
| `github` | Usuário do GitHub (ou `null`) |
| `repo` | Repositório do portfólio (ou `null`) |
| `embeddable` | `false` se o site bloqueia ser exibido num `iframe` |

Comece com três alunos **de mentira** para testar:

```js
const PORTFOLIOS = [
  { id: "fulano", nome: "Fulano de Tal", site: "https://fulano.dev", vercel: "", github: "fulano", repo: "portfolio", embeddable: true },
  { id: "beltrana", nome: "Beltrana César", site: "https://beltrana.dev", vercel: "", github: "beltrana", repo: null, embeddable: false },
  { id: "ciclano", nome: "Ciclano Ávila", site: "https://ciclano.dev", vercel: "", github: null, repo: null, embeddable: true },
];

export default PORTFOLIOS;
```

Repare que cada um testa um caso: com tudo, sem repositório e sem GitHub. Quando a vitrine estiver pronta, troque pelos alunos reais (o projeto final tem cerca de 50).

> ⚠️ **Erro comum:** dois alunos com o mesmo `id`. O React reclama de `key` duplicada e as capturas se sobrescrevem.

### ✅ Checkpoint 3

No `App.jsx`, teste temporariamente:

```jsx
import PORTFOLIOS from "./data/portfolios";

export default function App() {
  return <pre>{JSON.stringify(PORTFOLIOS, null, 2)}</pre>;
}
```

Você deve ver o array na tela. Peça encaixada.

---

## Peça 4 — Funções utilitárias (`src/utils/portfolio.js`)

Pequenas funções puras (recebem algo e devolvem algo, sem efeitos colaterais) que vários componentes vão usar.

**Mostrar só o domínio** de uma URL:

```js
/** "https://www.bicalho.dev/" -> "bicalho.dev" */
export function dominio(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0];
  }
}
```

`new URL()` é nativo do navegador e "desmonta" uma URL em partes (`hostname`, `pathname`...). Se a URL for inválida, ele lança erro, e o `catch` faz um plano B com texto simples.

**Montar links** do GitHub e o caminho da captura:

```js
export const githubUrl = (usuario) => `https://github.com/${usuario}`;
export const repoUrl = (usuario, repo) => `https://github.com/${usuario}/${repo}`;

/** Captura local (public/previews) gerada pelo npm run previews */
export const capturaLocal = (id) => `/previews/${id}.png`;
```

**Normalizar texto** para a busca ignorar acentos e maiúsculas:

```js
/** Tira acentos e caixa: "César" e "cesar" passam a ser iguais na busca */
export function normalizar(texto = "") {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
```

> 🤔 **Como isso tira acentos?** `normalize("NFD")` separa cada letra acentuada em "letra + acento" (`é` vira `e` + `´`). A regex `[̀-ͯ]` é a faixa Unicode dos acentos soltos; trocamos por nada. Sobra só a letra.

**Filtrar** a lista pelo nome:

```js
export function filtrarPorNome(lista, termo) {
  const t = normalizar(termo);
  if (!t) return lista;
  return lista.filter((p) => normalizar(p.nome).includes(t));
}
```

### ✅ Checkpoint 4

Teste no `App.jsx`:

```jsx
console.log(filtrarPorNome(PORTFOLIOS, "cesar")); // deve achar "Beltrana César"
console.log(dominio("https://www.exemplo.dev/sobre")); // "exemplo.dev"
```

Abra o console (F12) e confira. Depois apague os testes.

---

## Peça 5 — O card

### 5.1 Conceito: componente e props

Um **componente** é uma função que devolve JSX, a "cara" de um pedaço da tela. **Props** são os parâmetros que você passa para ele, como atributos HTML: `<PortfolioCard portfolio={aluno} />`. Dentro, ele recebe `{ portfolio }`.

### 5.2 `src/components/PreviewImage/PreviewImage.jsx`

Mostra a captura do site. Mas e se a captura ainda não existir? Mostramos um "cartão reserva" com o domínio. Para isso precisamos de **estado**.

**Estado** (`useState`) é a memória do componente. Quando ele muda, o React redesenha o componente.

```jsx
import { useState } from "react";
import { capturaLocal, dominio } from "../../utils/portfolio";
import "./PreviewImage.css";

export default function PreviewImage({ portfolio, eager = false }) {
  const [semCaptura, setSemCaptura] = useState(false);

  if (semCaptura) {
    return (
      <div className="preview-reserva" role="img" aria-label={`Sem captura de ${dominio(portfolio.site)}`}>
        <span className="preview-reserva-dominio">{dominio(portfolio.site)}</span>
        <span className="preview-reserva-dica">Abra o preview para ver o site ao vivo</span>
      </div>
    );
  }
```

E a imagem normal:

```jsx
  return (
    <img
      className="preview-img"
      src={capturaLocal(portfolio.id)}
      alt={`Página inicial do portfólio de ${portfolio.nome}`}
      loading={eager ? "eager" : "lazy"}
      width="1280"
      height="800"
      onError={() => setSemCaptura(true)}
    />
  );
}
```

- `onError` dispara quando o navegador não consegue carregar a imagem (arquivo inexistente). Mudamos o estado e o React desenha o cartão reserva.
- `loading="lazy"` só baixa a imagem quando ela está perto de aparecer na tela. Com 50 capturas, isso economiza muita banda. `eager` (imediato) é para imagens que já aparecem no topo.
- `width`/`height` reservam o espaço antes de a imagem carregar, evitando que a página "pule".

No `PreviewImage.css`: `.preview-img` com `width: 100%; height: 100%; object-fit: cover; object-position: top;` (preenche a área cortando o excesso, mostrando o topo do site), e `.preview-reserva` (fundo com hachuras, domínio centralizado).

### 5.3 `src/components/PortfolioCard/PortfolioCard.jsx`

O card imita uma **janela de navegador**: uma barra de endereço com cadeado, a captura e as informações.

```jsx
import { FaGithub, FaLock } from "react-icons/fa6";
import { GoRepo } from "react-icons/go";
import PreviewImage from "../PreviewImage/PreviewImage";
import { dominio, githubUrl, repoUrl } from "../../utils/portfolio";
import "./PortfolioCard.css";

export default function PortfolioCard({ portfolio, onAbrirPreview }) {
  const { nome, site, github, repo } = portfolio;
```

`const { nome, site } = portfolio` é **desestruturação**: tira as propriedades do objeto para variáveis com o mesmo nome.

A barra de endereço e a captura clicável:

```jsx
  return (
    <article className="card">
      <div className="card-barra">
        <FaLock aria-hidden="true" className="card-cadeado" />
        <a className="card-dominio" href={site} target="_blank" rel="noopener noreferrer">
          {dominio(site)}
        </a>
      </div>

      <button
        type="button"
        className="card-preview"
        onClick={() => onAbrirPreview(portfolio)}
        aria-label={`Abrir preview do portfólio de ${nome}`}
      >
        <PreviewImage portfolio={portfolio} />
        <span className="card-preview-acao" aria-hidden="true">Ver preview</span>
      </button>
```

- `onAbrirPreview` é uma **função recebida por prop**. O card não sabe abrir modal nenhum: ele só **avisa** o pai "clicaram em mim". É assim que um filho conversa com o pai em React.
- `target="_blank" rel="noopener noreferrer"` abre em nova aba sem dar à página aberta acesso à sua (segurança).
- A captura é um `<button>`, e não uma `<div onClick>`, para funcionar também com teclado (Tab + Enter).

As informações, com **renderização condicional** (o operador ternário `? :`):

```jsx
      <div className="card-info">
        <h3 className="card-nome">{nome}</h3>

        <ul className="card-links">
          <li>
            <FaGithub aria-hidden="true" />
            {github ? (
              <a href={githubUrl(github)} target="_blank" rel="noopener noreferrer">
                github.com/{github}
              </a>
            ) : (
              <span className="card-vazio">GitHub não informado</span>
            )}
          </li>
          <li>
            <GoRepo aria-hidden="true" />
            {github && repo ? (
              <a href={repoUrl(github, repo)} target="_blank" rel="noopener noreferrer">{repo}</a>
            ) : (
              <span className="card-vazio">Repositório não informado</span>
            )}
          </li>
        </ul>
      </div>
    </article>
  );
}
```

No `PortfolioCard.css`: `.card` (borda, raio, `var(--superficie)`), `.card-barra` (faixa estilo navegador), `.card-cadeado` (verde), `.card-dominio`, `.card-preview` (com `aspect-ratio: 16 / 10` e `overflow: hidden`), `.card-preview-acao` (rótulo "Ver preview" que aparece no `:hover`), `.card-info`, `.card-nome`, `.card-links`, `.card-vazio` (texto apagado).

### ✅ Checkpoint 5

```jsx
import PortfolioCard from "./components/PortfolioCard/PortfolioCard";
import PORTFOLIOS from "./data/portfolios";

export default function App() {
  return <PortfolioCard portfolio={PORTFOLIOS[0]} onAbrirPreview={(p) => alert(p.nome)} />;
}
```

Aparece um card. Como ainda não há captura, você vê o **cartão reserva** com `fulano.dev`. Clique nele: aparece o `alert` com o nome. 🎉

---

## Peça 6 — A grade e a turma em ordem alfabética

### 6.1 `src/components/PortfolioGrid/PortfolioGrid.jsx`

Para desenhar uma lista, usamos `.map()`: para cada aluno, devolvemos um `<li>` com um card.

```jsx
import PortfolioCard from "../PortfolioCard/PortfolioCard";
import "./PortfolioGrid.css";

export default function PortfolioGrid({ portfolios, termo, onLimpar, onAbrirPreview }) {
  if (portfolios.length === 0) {
    return (
      <div className="grid-vazia">
        <p>
          Nenhum aluno com <strong>“{termo}”</strong> no nome. Confira a grafia ou mostre a turma inteira.
        </p>
        <button type="button" className="botao" onClick={onLimpar}>Mostrar todos</button>
      </div>
    );
  }

  return (
    <ul className="grid">
      {portfolios.map((p) => (
        <li key={p.id}>
          <PortfolioCard portfolio={p} onAbrirPreview={onAbrirPreview} />
        </li>
      ))}
    </ul>
  );
}
```

> ⚠️ **Erro comum:** esquecer a `key`. O React usa a `key` para saber qual item é qual quando a lista muda (por exemplo, ao filtrar). Use algo **único e estável**, como o `id`.

O `PortfolioGrid.css` tem a "mágica" da grade responsiva:

```css
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 1.25rem;
  padding: 0;
  list-style: none;
}
```

> 🤔 **O que essa linha faz?** "Crie quantas colunas couberem, cada uma com pelo menos 300px, dividindo o espaço que sobrar". No celular, 1 coluna; no notebook, 3; num monitor largo, 4. **Sem nenhuma media query.** O `min(100%, 300px)` evita estourar em telas menores que 300px.

### 6.2 O `App.jsx` com a turma ordenada

```jsx
import { useState } from "react";
import PortfolioGrid from "./components/PortfolioGrid/PortfolioGrid";
import PORTFOLIOS from "./data/portfolios";

// Turma em ordem alfabética (o professor fica no destaque, fora da lista)
const TURMA = [...PORTFOLIOS].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

export default function App() {
  const [selecionado, setSelecionado] = useState(null);

  return (
    <main className="turma" aria-labelledby="turma-titulo">
      <h2 id="turma-titulo" className="turma-titulo">Portfólios dos alunos</h2>
      <PortfolioGrid portfolios={TURMA} termo="" onLimpar={() => {}} onAbrirPreview={setSelecionado} />
      {selecionado && <p>Selecionado: {selecionado.nome}</p>}
    </main>
  );
}
```

> 🤔 **Por que `[...PORTFOLIOS].sort(...)` e não `PORTFOLIOS.sort(...)`?** O `.sort()` **altera** o array original. Com `[...]` fazemos uma cópia antes. E o `localeCompare(..., "pt-BR")` ordena do jeito brasileiro: "Ávila" fica junto com os "A", e não no final.
>
> 🤔 **Por que `TURMA` está fora do componente?** Porque a lista nunca muda. Fora do componente, a ordenação roda **uma vez só**, e não a cada redesenho.

### ✅ Checkpoint 6

Os três cards aparecem em ordem alfabética, lado a lado. Diminua a janela: eles vão para 2 e depois 1 coluna. Clique num card: aparece "Selecionado: ...".

---

## Peça 7 — A busca

### 7.1 `src/components/SearchBar/SearchBar.jsx`

A busca é um **componente controlado**: o valor do `<input>` vem de um estado do pai (`valor`) e, a cada tecla, avisamos o pai (`onChange`). O React é a "fonte da verdade" do texto.

Também queremos que o pai consiga **focar** o campo (para o atalho "/"). Para isso, o pai precisa de uma **referência** ao `<input>` real do DOM. Um componente comum não repassa `ref`, então usamos `forwardRef`:

```jsx
import { forwardRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import "./SearchBar.css";

const SearchBar = forwardRef(function SearchBar({ valor, onChange, total, encontrados }, ref) {
  return (
    <div className="busca" role="search">
      <label className="busca-campo">
        <FiSearch aria-hidden="true" className="busca-icone" />
        <span className="visualmente-oculto">Buscar aluno pelo nome</span>
        <input
          ref={ref}
          type="search"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Buscar pelo nome do aluno"
          autoComplete="off"
          spellCheck="false"
        />
```

> 💡 No React 19 também dá para receber `ref` como uma prop comum, mas o `forwardRef` continua funcionando e deixa explícito que o componente "repassa" a referência.

Do lado direito do campo: um botão **X** para limpar quando há texto, ou a dica do atalho `/` quando está vazio:

```jsx
        {valor ? (
          <button type="button" className="busca-limpar" onClick={() => onChange("")} aria-label="Limpar busca">
            <FiX />
          </button>
        ) : (
          <kbd className="busca-atalho" aria-hidden="true">/</kbd>
        )}
      </label>
      <p className="busca-contagem" aria-live="polite">
        {valor ? `${encontrados} de ${total} portfólios` : `${total} portfólios`}
      </p>
      <ThemeToggle />
    </div>
  );
});

export default SearchBar;
```

- `aria-live="polite"` faz o leitor de tela anunciar "3 de 50 portfólios" sempre que o número muda.
- O `ThemeToggle` ainda não existe. **Por enquanto, comente** essa linha e o import; vamos criá-lo na Peça 8.

No `SearchBar.css`: `.busca` (linha flexível com campo, contagem e botão de tema), `.busca-campo`, `.busca-icone`, `.busca input`, `.busca-limpar`, `.busca-atalho` (tecla desenhada), `.busca-contagem`.

### 7.2 Ligando a busca no `App.jsx`

```jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SearchBar from "./components/SearchBar/SearchBar";
import PortfolioGrid from "./components/PortfolioGrid/PortfolioGrid";
import PORTFOLIOS from "./data/portfolios";
import { filtrarPorNome } from "./utils/portfolio";

const TURMA = [...PORTFOLIOS].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

export default function App() {
  const [termo, setTermo] = useState("");
  const [selecionado, setSelecionado] = useState(null);
  const campoBusca = useRef(null);

  const encontrados = useMemo(() => filtrarPorNome(TURMA, termo), [termo]);
```

- **`useRef`** cria uma "caixinha" (`campoBusca.current`) que guarda o elemento `<input>` do DOM, sem causar redesenho.
- **`useMemo`** memoriza um cálculo: o filtro só roda de novo quando `termo` muda. Com 50 alunos é rápido de qualquer jeito, mas é o hábito certo para listas grandes.

O **atalho "/"** (igual ao GitHub) para focar a busca:

```jsx
  useEffect(() => {
    const aoTeclar = (e) => {
      const digitando = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
      if (e.key === "/" && !digitando && !selecionado) {
        e.preventDefault();
        campoBusca.current?.focus();
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [selecionado]);
```

> 🤔 **Conceito: `useEffect`.** É o lugar para código que conversa com o "mundo fora do React" (aqui, eventos do `window`). A função devolvida no `return` é a **limpeza**: remove o ouvinte quando o componente sai da tela ou antes de o efeito rodar de novo. Sem ela, cada redesenho empilharia mais um ouvinte.
>
> 🤔 **Por que checar `digitando`?** Para não roubar a tecla "/" de quem está escrevendo num campo. E `e.preventDefault()` impede que o "/" seja digitado dentro da busca no momento em que ela recebe o foco.

O JSX:

```jsx
  return (
    <main className="turma" aria-labelledby="turma-titulo">
      <h2 id="turma-titulo" className="turma-titulo">Portfólios dos alunos</h2>
      <SearchBar
        ref={campoBusca}
        valor={termo}
        onChange={setTermo}
        total={TURMA.length}
        encontrados={encontrados.length}
      />
      <PortfolioGrid
        portfolios={encontrados}
        termo={termo}
        onLimpar={() => setTermo("")}
        onAbrirPreview={setSelecionado}
      />
    </main>
  );
}
```

> 🤔 **Onde mora o estado?** O `termo` fica no `App`, e não dentro da `SearchBar`, porque **dois** componentes precisam dele: a barra (para mostrar) e a grade (para filtrar). A regra é: o estado mora no **ancestral comum mais próximo** de quem o usa. Isso se chama "elevar o estado".

### ✅ Checkpoint 7

- Digite `cesar` (sem acento): aparece **Beltrana César** e a contagem "1 de 3 portfólios".
- Digite `zzz`: aparece "Nenhum aluno com “zzz” no nome" e o botão **Mostrar todos**.
- Clique fora do campo e aperte `/`: o cursor vai para a busca.

---

## Peça 8 — Tema claro/escuro (`ThemeToggle`)

Crie `src/components/ThemeToggle/ThemeToggle.jsx`:

```jsx
import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import "./ThemeToggle.css";

const CHAVE = "vitrine-tema";
const sistemaEscuro = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

function temaInicial() {
  const salvo = document.documentElement.dataset.theme; // aplicado pelo script do index.html
  if (salvo === "light" || salvo === "dark") return salvo;
  return sistemaEscuro() ? "dark" : "light";
}
```

- `window.matchMedia(...)` pergunta ao navegador se o sistema está no tema escuro.
- A chave `"vitrine-tema"` tem que ser **a mesma** do script do `index.html`.

O componente:

```jsx
export default function ThemeToggle() {
  const [tema, setTema] = useState(temaInicial);
  const escuro = tema === "dark";

  // Sem escolha salva, acompanha quando o sistema troca de tema
  useEffect(() => {
    const midia = window.matchMedia("(prefers-color-scheme: dark)");
    const aoMudar = (e) => {
      if (!document.documentElement.dataset.theme) setTema(e.matches ? "dark" : "light");
    };
    midia.addEventListener("change", aoMudar);
    return () => midia.removeEventListener("change", aoMudar);
  }, []);
```

> 💡 `useState(temaInicial)` (passando a **função**, sem parênteses) faz o cálculo rodar só na primeira vez.

Alternar e salvar:

```jsx
  function alternar() {
    const novo = escuro ? "light" : "dark";
    document.documentElement.dataset.theme = novo;
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      // navegação privada: o tema vale só nesta visita
    }
    setTema(novo);
  }

  return (
    <button
      type="button"
      className="tema"
      onClick={alternar}
      aria-label={escuro ? "Mudar para o tema claro" : "Mudar para o tema escuro"}
      title={escuro ? "Tema claro" : "Tema escuro"}
    >
      {escuro ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
      <span>{escuro ? "Tema claro" : "Tema escuro"}</span>
    </button>
  );
}
```

> 🤔 **Repare:** o componente só troca o atributo `data-theme` no `<html>`. Quem muda as cores de verdade é o CSS da Peça 2. Nenhum outro componente precisa saber qual tema está ativo.

No `ThemeToggle.css`, crie a classe `.tema` (botão com borda, ícone + texto). Agora **descomente** o `ThemeToggle` na `SearchBar`.

### ✅ Checkpoint 8

Clique em **Tema escuro**: a página inteira escurece. Recarregue: continua escura, **sem piscar**. No DevTools → Application → Local Storage, veja `vitrine-tema`. Clique em **Tema claro** com o sistema no escuro: a página fica clara (graças ao `:not([data-theme="light"])`).

---

## Peça 9 — O cabeçalho

### 9.1 As imagens

Coloque em `src/assets/images/`: o brasão (`pucminas-logo.png`), as logos dos cursos (`logo-ciencia-computacao.png`, `logo-engenharia-software.png`) e a logo do professor (`aramuni-logo.svg`). Use imagens suas ou de placeholder.

> 🤔 **`src/assets` ou `public`?** Imagens em `src/assets` são **importadas** no JavaScript (`import logo from "..."`): o Vite otimiza, coloca um código no nome do arquivo (cache) e avisa se o arquivo não existir. Imagens em `public/` são servidas como estão, pelo caminho (`/previews/x.png`). As capturas ficam em `public/` porque são muitas e o nome é montado dinamicamente pelo `id`.

### 9.2 `src/components/ProfessorCard/ProfessorCard.jsx`

Uma faixa compacta com a miniatura do site do professor, o nome, os links e a logo:

```jsx
import { FaGithub } from "react-icons/fa6";
import { GoRepo } from "react-icons/go";
import logoAramuni from "../../assets/images/aramuni-logo.svg";
import PreviewImage from "../PreviewImage/PreviewImage";
import VITRINE_CONFIG from "../../config/vitrineConfig";
import { dominio, githubUrl, repoUrl } from "../../utils/portfolio";
import "./ProfessorCard.css";

export default function ProfessorCard({ onAbrirPreview }) {
  const professor = VITRINE_CONFIG.PROFESSOR;

  return (
    <section className="professor" aria-label="Professor orientador">
      <button
        type="button"
        className="professor-miniatura"
        onClick={() => onAbrirPreview(professor)}
        aria-label={`Abrir preview do portfólio de ${professor.nome}`}
      >
        <PreviewImage portfolio={professor} eager />
      </button>
```

Repare como **reaproveitamos** o `PreviewImage`: o objeto do professor tem os mesmos campos de um aluno (`id`, `nome`, `site`, `embeddable`), então serve igualzinho. Mesmo formato de dado = mesmas peças de LEGO.

O resto:

```jsx
      <div className="professor-texto">
        <p className="professor-papel">Professor orientador</p>
        <p className="professor-nome">{professor.nome}</p>
        <ul className="professor-links">
          <li>
            <a className="professor-dominio" href={professor.site} target="_blank" rel="noopener noreferrer">
              {dominio(professor.site)}
            </a>
          </li>
          <li>
            <FaGithub aria-hidden="true" />
            <a href={githubUrl(professor.github)} target="_blank" rel="noopener noreferrer">{professor.github}</a>
          </li>
          <li>
            <GoRepo aria-hidden="true" />
            <a href={repoUrl(professor.github, professor.repo)} target="_blank" rel="noopener noreferrer">
              {professor.repo}
            </a>
          </li>
        </ul>
      </div>

      <a className="professor-logo" href={professor.site} target="_blank" rel="noopener noreferrer">
        <img src={logoAramuni} alt="Logo Aramuni" width="254" height="302" />
      </a>
    </section>
  );
}
```

### 9.3 `src/components/Header/Header.jsx`

```jsx
import logoPuc from "../../assets/images/pucminas-logo.png";
import logoCc from "../../assets/images/logo-ciencia-computacao.png";
import logoEs from "../../assets/images/logo-engenharia-software.png";
import VITRINE_CONFIG from "../../config/vitrineConfig";
import ProfessorCard from "../ProfessorCard/ProfessorCard";
import "./Header.css";

export default function Header({ onAbrirPreview }) {
  const { TITULO, DISCIPLINAS, SEMESTRE, CAMPI, PROFESSOR } = VITRINE_CONFIG;
  const [diw, diaw] = DISCIPLINAS;
```

`const [diw, diaw] = DISCIPLINAS` é desestruturação de **array**: pega o primeiro e o segundo item.

O texto é montado a partir da configuração (nada "chumbado" no JSX):

```jsx
  return (
    <header className="cabecalho">
      <div className="cabecalho-conteudo">
        <img className="cabecalho-logo" src={logoPuc} alt="Brasão da PUC Minas" width="660" height="900" />

        <div className="cabecalho-texto">
          <h1 className="cabecalho-titulo">{TITULO}</h1>
          <p className="cabecalho-descricao">
            Estes trabalhos foram realizados durante as disciplinas de <strong>{diw.nome}</strong> do curso de{" "}
            {diw.curso} e <strong>{diaw.nome}</strong> do curso de {diaw.curso} da PUC Minas, nos campi {CAMPI.join(" e ")}, no{" "}
            {SEMESTRE.replace("2º", "segundo")},
            sob orientação do {PROFESSOR.nome} (
            <a href={PROFESSOR.site} target="_blank" rel="noopener noreferrer">aramuni.dev</a>
            ).
          </p>
          <ProfessorCard onAbrirPreview={onAbrirPreview} />
        </div>

        <ul className="cabecalho-cursos" aria-label="Cursos">
          <li><img src={logoCc} alt={`Logo do curso de ${diw.curso}`} width="172" height="200" /></li>
          <li><img src={logoEs} alt={`Logo do curso de ${diaw.curso}`} width="348" height="400" /></li>
        </ul>
      </div>
    </header>
  );
}
```

> 💡 O `{" "}` força um espaço entre o texto e a próxima expressão. O JSX "come" espaços em quebras de linha.

No `Header.css`: `.cabecalho-conteudo` é um grid de 3 colunas (`auto minmax(0, 1fr) auto`: brasão, texto, logos) que vira 2 colunas em telas médias e reorganiza no celular. Crie também `.cabecalho-logo`, `.cabecalho-titulo`, `.cabecalho-descricao`, `.cabecalho-cursos` (com `object-fit: contain`). No `ProfessorCard.css`: `.professor` (faixa em linha), `.professor-miniatura` (`aspect-ratio: 16 / 10`), `.professor-texto`, `.professor-papel`, `.professor-nome`, `.professor-links`, `.professor-logo`.

Encaixe no `App.jsx`, envolvendo tudo num fragmento `<>...</>` (um "embrulho" invisível, porque um componente só pode devolver **um** elemento raiz):

```jsx
return (
  <>
    <Header onAbrirPreview={setSelecionado} />
    <main className="turma" aria-labelledby="turma-titulo">...</main>
  </>
);
```

### ✅ Checkpoint 9

O cabeçalho aparece com brasão, título, texto das disciplinas, faixa do professor e logos dos cursos. Diminua a janela até a largura de um celular: o layout se reorganiza sem rolagem horizontal.

---

## Peça 10 — O preview (`PreviewModal`)

Esta é a peça mais rica. Ao clicar num card, abre uma janela grande com duas abas:

- **Site ao vivo**: o site de verdade dentro de um `<iframe>`;
- **Captura**: a imagem grande, com rolagem.

### 10.1 Conceito: por que alguns sites não abrem num `iframe`?

Um `<iframe>` é "uma página dentro da página". Para evitar golpes (alguém exibir seu banco dentro de um site falso), muitos sites enviam o cabeçalho HTTP `X-Frame-Options: DENY` (ou uma CSP com `frame-ancestors`). O navegador então se recusa a mostrá-los e fica um **retângulo branco**. Não dá para detectar isso de forma confiável pelo JavaScript, então marcamos à mão no dado: `embeddable: false`. Para esses, a aba "Site ao vivo" fica desativada.

### 10.2 Estado e valor derivado

Crie `src/components/PreviewModal/PreviewModal.jsx`:

```jsx
import { useEffect, useRef, useState } from "react";
import { FaGithub } from "react-icons/fa6";
import { GoRepo } from "react-icons/go";
import { FiExternalLink, FiLock, FiX } from "react-icons/fi";
import PreviewImage from "../PreviewImage/PreviewImage";
import { dominio, githubUrl, repoUrl } from "../../utils/portfolio";
import "./PreviewModal.css";

export default function PreviewModal({ portfolio, onFechar }) {
  const [modoEscolhido, setModo] = useState(portfolio.embeddable ? "vivo" : "captura");
  const botaoFechar = useRef(null);
  const { nome, site, github, repo, embeddable } = portfolio;
  const modo = embeddable ? modoEscolhido : "captura";
  const avisoBloqueio = "Este site não permite ser exibido dentro de outras páginas";
```

> 🤔 **Por que `modo` não é um estado?** Porque ele pode ser **calculado** a partir de outras coisas. Se o site não é `embeddable`, o modo é sempre "captura", não importa o que esteja no estado. Calcular em vez de guardar evita estados contraditórios.

### 10.3 O efeito do modal: foco, rolagem e Esc

Um bom modal faz três coisas ao abrir, e desfaz ao fechar:

```jsx
  useEffect(() => {
    const anterior = document.activeElement;
    botaoFechar.current?.focus();
    document.body.style.overflow = "hidden";

    const aoTeclar = (e) => {
      if (e.key === "Escape") onFechar();
    };
    window.addEventListener("keydown", aoTeclar);

    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = "";
      anterior?.focus?.();
    };
  }, [onFechar]);
```

| Ao abrir | Ao fechar (limpeza) |
|---|---|
| Guarda quem estava focado (o card) e foca o botão **X** | Devolve o foco ao card |
| `overflow: hidden` no `body` (a página de trás não rola) | Libera a rolagem |
| Começa a ouvir a tecla **Esc** | Para de ouvir |

> 🤔 **Por que o `App` usa `useCallback` no `fecharPreview`?** O efeito depende de `onFechar`. Se o `App` criasse uma função nova a cada desenho, o efeito rodaria de novo, roubando o foco toda hora. O `useCallback` mantém **a mesma** função entre os desenhos.

### 10.4 O topo: título e abas

```jsx
  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
        <header className="modal-topo">
          <div className="modal-identidade">
            <h2 id="modal-titulo">{nome}</h2>
            <a href={site} target="_blank" rel="noopener noreferrer">{dominio(site)}</a>
          </div>
```

- `e.target === e.currentTarget` só é verdade quando o clique foi **no fundo escuro**, e não dentro da janela. Assim, clicar fora fecha; clicar dentro não.
- `role="dialog"` e `aria-modal="true"` avisam aos leitores de tela que é uma janela modal.

As abas:

```jsx
          <div className="modal-modos" role="tablist" aria-label="Como ver o portfólio">
            <button
              type="button"
              role="tab"
              aria-selected={modo === "vivo"}
              aria-disabled={!embeddable}
              disabled={!embeddable}
              title={embeddable ? undefined : `${avisoBloqueio}.`}
              className={modo === "vivo" ? "ativo" : ""}
              onClick={() => setModo("vivo")}
            >
              {!embeddable && <FiLock aria-hidden="true" />} Site ao vivo
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modo === "captura"}
              className={modo === "captura" ? "ativo" : ""}
              onClick={() => setModo("captura")}
            >
              Captura
            </button>
          </div>

          <button ref={botaoFechar} type="button" className="modal-fechar" onClick={onFechar} aria-label="Fechar preview">
            <FiX />
          </button>
        </header>
```

### 10.5 O corpo: `iframe` ou captura

```jsx
        <div className="modal-corpo">
          {modo === "vivo" ? (
            <iframe
              key={site}
              src={site}
              title={`Portfólio de ${nome}`}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="modal-captura">
              <PreviewImage portfolio={portfolio} eager />
            </div>
          )}
        </div>
```

- `sandbox` coloca o site numa "caixa de areia": só libera o que listamos (scripts, popups, formulários). É uma camada de segurança, porque estamos exibindo sites de terceiros.
- `referrerPolicy="no-referrer"` não conta ao site de onde o visitante veio.

### 10.6 O rodapé: aviso e ações

```jsx
        <footer className="modal-rodape">
          <p className="modal-aviso">
            {!embeddable
              ? `${avisoBloqueio}, por isso mostramos a captura da página inicial. Para navegar, abra o site.`
              : modo === "vivo"
                ? "Página em branco? Alguns sites bloqueiam a exibição embutida: use a captura ou abra o site."
                : "Captura da página inicial."}
          </p>
          <div className="modal-acoes">
            {github && (
              <a className="botao botao-claro" href={githubUrl(github)} target="_blank" rel="noopener noreferrer">
                <FaGithub aria-hidden="true" /> GitHub
              </a>
            )}
            {github && repo && (
              <a className="botao botao-claro" href={repoUrl(github, repo)} target="_blank" rel="noopener noreferrer">
                <GoRepo aria-hidden="true" /> Repositório
              </a>
            )}
            <a className="botao" href={site} target="_blank" rel="noopener noreferrer">
              <FiExternalLink aria-hidden="true" /> Abrir site
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
```

No `PreviewModal.css`: `.modal-fundo` (`position: fixed; inset: 0;` fundo semitransparente), `.modal` (janela grande com `display: flex; flex-direction: column`), `.modal-topo`, `.modal-identidade`, `.modal-modos` + `button.ativo`, `.modal-fechar`, `.modal-corpo` + `iframe` (100% de largura e altura, fundo branco), `.modal-captura` (com `overflow: auto` para rolar a imagem inteira), `.modal-rodape`, `.modal-aviso`, `.modal-acoes`.

### 10.7 Encaixando no `App.jsx`

```jsx
const fecharPreview = useCallback(() => setSelecionado(null), []);
// ...no final do JSX, depois do <main>:
{selecionado && <PreviewModal key={selecionado.id} portfolio={selecionado} onFechar={fecharPreview} />}
```

> 🤔 **Para que a `key` aqui, se não é uma lista?** Trocar a `key` faz o React **descartar** o componente e criar um novo do zero. Assim, ao abrir o preview de outro aluno, o estado `modoEscolhido` recomeça do valor inicial certo, em vez de herdar a aba do aluno anterior.

### ✅ Checkpoint 10

- Clique num card com `embeddable: true`: abre na aba **Site ao vivo** (se o domínio de exemplo não existir, você verá um erro do navegador dentro do `iframe`, o que é esperado; troque por um site real, como `https://example.com`, para testar).
- Clique em **Captura**: mostra a imagem (ou o cartão reserva).
- Abra a "Beltrana" (`embeddable: false`): a aba "Site ao vivo" aparece com cadeado e desativada.
- Feche com **Esc**, com o **X** e clicando fora. Use só o teclado (Tab + Enter): ao fechar, o foco volta para o card.

---

## Peça 11 — O rodapé (`Footer`)

```jsx
import { FaGithub } from "react-icons/fa6";
import VITRINE_CONFIG from "../../config/vitrineConfig";
import { githubUrl, repoUrl } from "../../utils/portfolio";
import "./Footer.css";

export default function Footer() {
  const { INSPIRACAO, PROFESSOR, REPO_VITRINE } = VITRINE_CONFIG;

  return (
    <footer className="rodape">
      <div className="rodape-conteudo">
        <p>
          Inspirado na vitrine criada por{" "}
          <a href={githubUrl(INSPIRACAO.github)} target="_blank" rel="noopener noreferrer">{INSPIRACAO.autor}</a>{" "}
          durante a oficina de DIW (
          <a href={repoUrl(INSPIRACAO.github, INSPIRACAO.repo)} target="_blank" rel="noopener noreferrer">
            {INSPIRACAO.repo}
          </a>
          ). Obrigado pela iniciativa!
        </p>
        <p>
          PUC Minas, 2026.{" "}
          <a href={PROFESSOR.site} target="_blank" rel="noopener noreferrer">aramuni.dev</a>
        </p>
        <p>
          <a className="rodape-repo" href={REPO_VITRINE} target="_blank" rel="noopener noreferrer">
            <FaGithub aria-hidden="true" /> Código desta vitrine
          </a>
        </p>
      </div>
    </footer>
  );
}
```

Crie `.rodape`, `.rodape-conteudo` e `.rodape-repo` no `Footer.css` e coloque `<Footer />` no `App.jsx`, depois do `<main>`.

### ✅ Checkpoint 11

O rodapé aparece no fim da página com os créditos e o link para o código.

---

## Peça 12 — Navegação por hash e a página de Tutoriais

### 12.1 Conceito: rotas pelo hash

Queremos duas "páginas": a vitrine e os tutoriais. Poderíamos instalar o React Router, mas há um jeito mais simples: o **hash** da URL (a parte depois do `#`).

- `/#portfolios` → vitrine
- `/#tutoriais` → tutoriais
- `/#tutoriais-dominios` → tutoriais, já rolando até o tutorial de domínios

Vantagens: o hash **nunca vai ao servidor** (por isso funciona na Vercel sem nenhuma configuração extra) e o navegador já dispara o evento `hashchange` quando ele muda. Os botões voltar/avançar funcionam de graça.

### 12.2 `src/hooks/useRota.js`

Um **hook customizado** é uma função que começa com `use` e usa outros hooks. É como você empacota uma lógica com estado para reaproveitar.

```js
import { useEffect, useState } from "react";

const lerRota = () => (window.location.hash.startsWith("#tutoriais") ? "tutoriais" : "vitrine");

export default function useRota() {
  const [rota, setRota] = useState(lerRota);

  useEffect(() => {
    const aoMudar = () => {
      setRota(lerRota());
      const alvo = document.getElementById(window.location.hash.slice(1));
      if (alvo) alvo.scrollIntoView();
      else window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);
```

Quando o hash muda, atualizamos a rota e rolamos até o elemento com aquele `id` (se existir) ou para o topo.

Um segundo efeito cuida de quem **abre a página já com um hash** (por exemplo, um link compartilhado `#tutoriais-vercel`):

```js
  useEffect(() => {
    const alvo = document.getElementById(window.location.hash.slice(1));
    if (alvo) alvo.scrollIntoView();
  }, [rota]);

  return rota;
}
```

> 🤔 **Por que depender de `[rota]`?** Quando a rota muda para "tutoriais", o React primeiro desenha a página nova e **só depois** roda o efeito. Aí o elemento `#tutoriais-vercel` já existe e dá para rolar até ele.

### 12.3 `src/components/Navegacao/Navegacao.jsx`

As abas são simples links `<a href="#...">`. Os dados das abas ficam num array e o JSX é gerado com `.map()`:

```jsx
import { FiBookOpen, FiGrid } from "react-icons/fi";
import "./Navegacao.css";

export default function Navegacao({ rota }) {
  const abas = [
    { id: "vitrine", href: "#portfolios", rotulo: "Portfólios", Icone: FiGrid },
    { id: "tutoriais", href: "#tutoriais", rotulo: "Tutoriais", Icone: FiBookOpen },
  ];

  return (
    <nav className="navegacao" aria-label="Páginas">
      <ul className="navegacao-lista">
        {abas.map(({ id, href, rotulo, Icone }) => (
          <li key={id}>
            <a className="navegacao-aba" href={href} aria-current={rota === id ? "page" : undefined}>
              <Icone aria-hidden="true" />
              {rotulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

- Guardar um **componente** (`Icone: FiGrid`) dentro de um objeto e usar como `<Icone />` é um truque muito útil. O nome precisa começar com **maiúscula**, senão o React acha que é uma tag HTML.
- `aria-current="page"` marca a aba ativa para leitores de tela, e o CSS usa o mesmo atributo para destacá-la: `.navegacao-aba[aria-current="page"] { ... }`. Um atributo, duas utilidades.

### 12.4 Os "blocos" dos tutoriais: `src/pages/Tutoriais/blocos.jsx`

Os tutoriais têm passos numerados, avisos coloridos, tabelas e links externos. Em vez de repetir HTML, criamos **pequenos componentes de apoio** num único arquivo, e cada tutorial é montado com eles, como frases com palavras prontas.

```jsx
import { FiAlertTriangle, FiExternalLink, FiInfo, FiStar } from "react-icons/fi";

export function Link({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children ?? href.replace(/^https?:\/\//, "")}
      <FiExternalLink className="tut-link-icone" aria-label="(abre em nova aba)" />
    </a>
  );
}

// Link para outro tutorial desta mesma página
export function Ir({ para, children }) {
  return <a href={`#tutoriais-${para}`}>{children}</a>;
}
```

`children ?? ...` usa o texto passado entre as tags; se não houver, mostra a própria URL sem `https://`.

Partes e passos:

```jsx
export function Parte({ titulo, children }) {
  return (
    <section className="tut-parte">
      <h4 className="tut-parte-titulo">{titulo}</h4>
      {children}
    </section>
  );
}

// Lista numerada de passos. "inicio" continua a numeração da parte anterior.
export function Passos({ inicio = 1, children }) {
  return (
    <ol className="tut-passos" start={inicio} style={{ counterReset: `passo ${inicio - 1}` }}>
      {children}
    </ol>
  );
}

export function Passo({ titulo, children }) {
  return (
    <li className="tut-passo">
      {titulo && <p className="tut-passo-titulo">{titulo}</p>}
      {children}
    </li>
  );
}
```

> 💡 `style={{ ... }}`: as chaves duplas são "uma expressão JavaScript (`{}`) contendo um objeto (`{}`)". Os números dos passos são desenhados por um **contador CSS** (`counter-reset`/`counter-increment` no `Tutoriais.css`), e o `inicio` permite continuar a numeração numa parte seguinte.

Avisos com um "mapa" de tipos:

```jsx
const AVISOS = {
  atencao: { Icone: FiAlertTriangle, rotulo: "Atenção" },
  dica: { Icone: FiStar, rotulo: "Dica" },
  info: { Icone: FiInfo, rotulo: "Importante" },
};

export function Aviso({ tipo = "info", titulo, children }) {
  const { Icone, rotulo } = AVISOS[tipo];
  return (
    <aside className={`tut-aviso tut-aviso-${tipo}`}>
      <Icone aria-hidden="true" className="tut-aviso-icone" />
      <div>
        <p className="tut-aviso-titulo">{titulo ?? rotulo}</p>
        {children}
      </div>
    </aside>
  );
}
```

E uma tabela genérica, que recebe o cabeçalho e as linhas como arrays:

```jsx
export function Tabela({ cabecalho, linhas, legenda }) {
  return (
    <div className="tut-tabela">
      <table>
        {legenda && <caption>{legenda}</caption>}
        <thead>
          <tr>{cabecalho.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {linhas.map((linha, i) => (
            <tr key={i}>
              {linha.map((celula, j) => <td key={j}>{celula}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Codigo({ children }) {
  return (
    <pre className="tut-codigo"><code>{children}</code></pre>
  );
}
```

> 🤔 **Usar o índice como `key` não era errado?** Aqui não tem problema: as linhas da tabela são fixas, nunca são reordenadas nem removidas. O índice só é perigoso em listas que mudam.

### 12.5 O conteúdo: `src/pages/Tutoriais/conteudo/*.jsx`

Cada tutorial é um componente que só **monta frases** com os blocos. Exemplo resumido do `Vercel.jsx`:

```jsx
import { Aviso, Link, Parte, Passo, Passos, Tabela } from "../blocos";

export default function Vercel() {
  return (
    <>
      <p className="tut-resumo">
        A <strong>Vercel</strong> publica projetos React/Vite de graça direto do GitHub.
      </p>

      <Parte titulo="Publicando o projeto">
        <Passos>
          <Passo titulo="Crie a conta na Vercel">
            <p>Acesse <Link href="https://vercel.com/signup" /> e clique em <strong>Continue with GitHub</strong>.</p>
          </Passo>
          <Passo titulo="Escolha o template Vite">
            <Tabela
              cabecalho={["Campo", "Valor"]}
              linhas={[
                ["Build Command", <code key="b">npm run build</code>],
                ["Output Directory", <code key="o">dist</code>],
              ]}
            />
          </Passo>
        </Passos>
      </Parte>
    </>
  );
}
```

Crie os quatro arquivos: `StudentPack.jsx` (GitHub Student Developer Pack), `Dominios.jsx` (domínios `.dev` e `.me` e DNS na Vercel), `GithubPages.jsx` e `Vercel.jsx`. Escreva o conteúdo com as suas palavras, ou consulte os arquivos finais do repositório como referência. O importante aqui é o **padrão**: o conteúdo não tem CSS nem HTML repetido, só blocos.

### 12.6 `src/pages/Tutoriais/Tutoriais.jsx`

A lista de tutoriais também é um **array de dados**, e o componente de conteúdo vai junto (`Conteudo: Vercel`):

```jsx
import { FiCloud, FiGithub, FiGlobe, FiAward } from "react-icons/fi";
import ThemeToggle from "../../components/ThemeToggle/ThemeToggle";
import StudentPack from "./conteudo/StudentPack";
import Dominios from "./conteudo/Dominios";
import GithubPages from "./conteudo/GithubPages";
import Vercel from "./conteudo/Vercel";
import "./Tutoriais.css";

const TUTORIAIS = [
  { id: "student", titulo: "GitHub Student Developer Pack", resumo: "Selo GitHub Pro e benefícios grátis", Icone: FiAward, Conteudo: StudentPack },
  { id: "dominios", titulo: "Domínios .dev e .me", resumo: "Name.com, Namecheap e DNS na Vercel", Icone: FiGlobe, Conteudo: Dominios },
  { id: "pages", titulo: "GitHub Pages", resumo: "Sites HTML, CSS e JS direto do repositório", Icone: FiGithub, Conteudo: GithubPages },
  { id: "vercel", titulo: "Deploy na Vercel", resumo: "Projetos React/Vite no ar a cada push", Icone: FiCloud, Conteudo: Vercel },
];
```

O componente desenha um **índice** e os **artigos**, ambos a partir do mesmo array:

```jsx
export default function Tutoriais() {
  return (
    <main className="tutoriais" aria-labelledby="tutoriais-titulo">
      <div className="tutoriais-topo">
        <div>
          <h2 id="tutoriais-titulo" className="turma-titulo">Tutoriais</h2>
          <p className="tutoriais-intro">
            Do selo de estudante ao portfólio no ar com domínio próprio. Siga na ordem ou vá direto ao que precisa.
          </p>
        </div>
        <ThemeToggle />
      </div>

      <div className="tutoriais-layout">
        <nav className="tutoriais-indice" aria-label="Tutoriais nesta página">
          <ol>
            {TUTORIAIS.map(({ id, titulo, resumo, Icone }, i) => (
              <li key={id}>
                <a href={`#tutoriais-${id}`}>
                  <span className="tutoriais-indice-numero" aria-hidden="true">{i + 1}</span>
                  <span className="tutoriais-indice-texto">
                    <span className="tutoriais-indice-titulo"><Icone aria-hidden="true" /> {titulo}</span>
                    <span className="tutoriais-indice-resumo">{resumo}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
```

E os artigos, cada um com `id="tutoriais-<id>"` (o alvo dos links do índice e do `useRota`):

```jsx
        <div className="tutoriais-conteudo">
          {TUTORIAIS.map(({ id, titulo, Icone, Conteudo }, i) => (
            <article key={id} id={`tutoriais-${id}`} className="tut" aria-labelledby={`tutoriais-${id}-titulo`}>
              <header className="tut-cabecalho">
                <span className="tut-numero" aria-hidden="true">{i + 1}</span>
                <h3 id={`tutoriais-${id}-titulo`} className="tut-titulo">
                  <Icone aria-hidden="true" />
                  {titulo}
                </h3>
                <a className="tut-topo" href="#tutoriais">Voltar ao índice</a>
              </header>
              <div className="tut-corpo">
                <Conteudo />
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
```

No `Tutoriais.css`: `.tutoriais-layout` (índice fixo à esquerda com `position: sticky` + conteúdo à direita; uma coluna no celular), `.tutoriais-indice`, `.tut`, `.tut-cabecalho`, `.tut-numero`, `.tut-parte`, `.tut-passos`/`.tut-passo` (com o contador CSS), `.tut-aviso-atencao`/`-dica`/`-info` (cores do brasão), `.tut-tabela`, `.tut-codigo`.

### 12.7 O `App.jsx` final

```jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header/Header";
import SearchBar from "./components/SearchBar/SearchBar";
import PortfolioGrid from "./components/PortfolioGrid/PortfolioGrid";
import PreviewModal from "./components/PreviewModal/PreviewModal";
import Footer from "./components/Footer/Footer";
import Navegacao from "./components/Navegacao/Navegacao";
import Tutoriais from "./pages/Tutoriais/Tutoriais";
import useRota from "./hooks/useRota";
import PORTFOLIOS from "./data/portfolios";
import { filtrarPorNome } from "./utils/portfolio";
```

Dentro do componente, acrescente `const rota = useRota();` e inclua a rota no atalho "/" (só faz sentido na vitrine):

```jsx
if (e.key === "/" && !digitando && !selecionado && rota === "vitrine") { ... }
// ...
}, [selecionado, rota]);
```

E o JSX alterna entre as páginas com um ternário:

```jsx
  return (
    <>
      <Header onAbrirPreview={setSelecionado} />

      <Navegacao rota={rota} />

      {rota === "tutoriais" ? (
        <Tutoriais />
      ) : (
        <main className="turma" aria-labelledby="turma-titulo">
          <h2 id="turma-titulo" className="turma-titulo">Portfólios dos alunos</h2>
          <SearchBar ref={campoBusca} valor={termo} onChange={setTermo}
                     total={TURMA.length} encontrados={encontrados.length} />
          <PortfolioGrid portfolios={encontrados} termo={termo}
                         onLimpar={() => setTermo("")} onAbrirPreview={setSelecionado} />
        </main>
      )}

      <Footer />

      {selecionado && <PreviewModal key={selecionado.id} portfolio={selecionado} onFechar={fecharPreview} />}
    </>
  );
```

> 🤔 O `Header` e o `PreviewModal` ficam **fora** do ternário: o card do professor no cabeçalho funciona nas duas páginas.

### ✅ Checkpoint 12

- Clique em **Tutoriais**: a URL vira `/#tutoriais` e aparece o índice com 4 itens.
- Clique num item do índice: a página rola até o tutorial. "Voltar ao índice" sobe de novo.
- Copie a URL `http://localhost:5173/#tutoriais-vercel`, abra numa aba nova: já abre rolado no tutorial da Vercel.
- Use o botão **Voltar** do navegador: volta para a vitrine.

---

## Peça 13 — Capturas automáticas com Playwright

Tirar print de 50 sites à mão seria horrível. Vamos escrever um **script Node.js** que abre cada site num navegador invisível e salva a imagem em `public/previews/<id>.png`.

### 13.1 Conceito: script Node e "headless browser"

- Arquivos `.mjs` são JavaScript com `import/export` (módulos) rodando no **Node.js**, fora do navegador.
- O **Playwright** controla um Chromium **headless** (sem janela): abre páginas, espera carregar e tira screenshots.

Instale o navegador do Playwright (só na primeira vez):

```bash
npx playwright install chromium
```

### 13.2 `scripts/previews.mjs`

```js
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import PORTFOLIOS from "../src/data/portfolios.js";
import VITRINE_CONFIG from "../src/config/vitrineConfig.js";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const SAIDA = `${raiz}public/previews`;
const ESPERA_MS = 2500; // tempo para animações de entrada terminarem
```

> 🤔 **Repare:** o script importa **os mesmos arquivos de dados** do site. Uma única fonte da verdade: adicionou um aluno no `portfolios.js`, o script já sabe fotografá-lo. É por isso que os dados são JavaScript puro, sem JSX.

Montamos a lista (professor + turma), criamos a pasta e abrimos o navegador:

```js
const alvos = [VITRINE_CONFIG.PROFESSOR, ...PORTFOLIOS];
console.log(`Capturando ${alvos.length} portfólios...\n`);

await mkdir(SAIDA, { recursive: true });

// CHROMIUM_PATH (opcional) aponta para um Chrome/Chromium já instalado.
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const contexto = await navegador.newContext({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 1,
  ignoreHTTPSErrors: true,
  colorScheme: "dark",
});
```

O `await` direto no topo do arquivo funciona porque é um módulo (`.mjs`). O tamanho `1280×800` é o mesmo `width`/`height` que pusemos no `<img>` do `PreviewImage`.

O laço que fotografa cada site:

```js
let ok = 0;
const falhas = [];

for (const p of alvos) {
  const pagina = await contexto.newPage();
  try {
    await pagina.goto(p.site, { waitUntil: "domcontentloaded", timeout: 20_000 });
    await pagina.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
    await pagina.waitForTimeout(ESPERA_MS);
    await pagina.screenshot({ path: `${SAIDA}/${p.id}.png` });
    ok += 1;
    console.log(`📸 ${p.site} -> public/previews/${p.id}.png`);
  } catch (erro) {
    falhas.push(p.id);
    console.warn(`❌ ${p.site}: ${erro.message.split("\n")[0]}`);
  } finally {
    await pagina.close();
  }
}

await navegador.close();
console.log(`\n✅ ${ok} capturas salvas${falhas.length ? `, ❌ ${falhas.length} falharam: ${falhas.join(", ")}` : ""}`);
```

- `try/catch/finally`: se um site estiver fora do ar, registramos a falha e **seguimos** para o próximo (a captura antiga, se existir, é mantida). O `finally` fecha a aba em qualquer caso.
- `networkidle` espera a rede "acalmar"; o `.catch(() => {})` ignora se demorar demais (alguns sites nunca param de fazer requisições).

Rode:

```bash
npm run previews
```

### 13.3 `scripts/screenshots.mjs` (opcional)

Um segundo script gera as imagens do README em `imgs/`. A diferença interessante: ele **sobe o próprio servidor do Vite** pelo código e "usa" a vitrine como um robô:

```js
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const IMGS = `${raiz}imgs`;

const servidor = await createServer({ root: raiz, server: { port: 5198, strictPort: true }, logLevel: "error" });
await servidor.listen();
const base = "http://localhost:5198/";
```

Depois ele abre a página, clica no botão de tema (`pagina.locator(".tema").click()`), digita na busca (`pagina.fill("input[type=search]", "pedro")`), abre um preview (`pagina.locator(".card-preview").first().click()`), muda o tamanho da tela para celular (`setViewportSize({ width: 390, height: 844 })`) e salva `Home`, `HomeCompleta`, `HomeEscuro`, `Busca`, `BuscaVazia`, `Preview` e `Mobile`. Consulte o arquivo final para o roteiro completo. Repare que ele usa as **mesmas classes CSS** dos componentes como "endereços" para clicar: mais um motivo para dar nomes claros às classes.

> 💡 Isso é, na prática, um **teste automatizado de interface**: se um dia o botão de tema quebrar, o script falha.

### ✅ Checkpoint 13

Troque os alunos de exemplo por sites reais que existam (os seus colegas, por exemplo), rode `npm run previews` e veja os PNGs aparecerem em `public/previews/`. Recarregue a vitrine: os cards agora mostram as capturas no lugar do cartão reserva.

---

## Peça 14 — Deploy na Vercel

Este projeto **não tem `vercel.json` nem variáveis de ambiente**: como a navegação é por hash, o servidor sempre recebe só `/`, e o `index.html` é entregue normalmente.

1. Teste o build localmente:

   ```bash
   npm run build
   npm run preview
   ```

   O `build` gera a pasta `dist/`; o `preview` a serve (geralmente em `http://localhost:4173`).

2. Faça o commit (inclusive da pasta `public/previews`) e suba para o GitHub.
3. Em [vercel.com/new](https://vercel.com/new), clique **Import** no repositório (preset **Vite**). Se o projeto estiver numa subpasta do repositório, ajuste o **Root Directory**.
4. Em **Project Name**, use `vitrine-portfolios` (vira `vitrine-portfolios.vercel.app`, se o nome estiver livre).
5. **Deploy**.

A partir daí, cada `git push` publica uma versão nova sozinho. O fluxo para adicionar um aluno fica: editar `portfolios.js` → `npm run previews` → commit → push.

### ✅ Checkpoint 14

Abra o endereço `.vercel.app` no celular. Teste a busca, o tema, o preview e a aba Tutoriais. 🎉

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sobe sem erros no terminal e no console.
- [ ] A turma aparece em ordem alfabética, e o professor fica só no cabeçalho.
- [ ] A grade passa de 1 a 4 colunas conforme a largura, sem rolagem horizontal no celular.
- [ ] Buscar `cesar` acha "César"; buscar algo inexistente mostra a mensagem e o botão **Mostrar todos**.
- [ ] A contagem "X de Y portfólios" acompanha a busca.
- [ ] A tecla `/` foca a busca (mas não quando você está digitando em outro campo ou com o preview aberto).
- [ ] O tema alterna, é lembrado ao recarregar, não pisca, e "Tema claro" vence o sistema escuro.
- [ ] Sem captura, o card mostra o cartão reserva com o domínio.
- [ ] O preview abre no modo certo, desativa "Site ao vivo" para `embeddable: false`, fecha com Esc/X/clique fora e devolve o foco.
- [ ] A página de fundo não rola com o preview aberto.
- [ ] A aba Tutoriais funciona, inclusive abrindo direto por `#tutoriais-<id>` e com o botão Voltar.
- [ ] `npm run previews` gera os PNGs e não para quando um site falha.
- [ ] Na Vercel, tudo funciona igual.

---

## 🚀 Desafios para ir além

1. **Filtro por disciplina:** adicione um campo `disciplina: "DIW" | "DIAW"` em cada aluno e botões para filtrar a grade (combinando com a busca por nome).
2. **Busca na URL:** guarde o termo na URL (`#portfolios?busca=pedro`) para que dê para compartilhar uma busca.
3. **Navegar no preview:** setas ← e → no teclado para ir ao portfólio anterior/seguinte sem fechar o modal.
4. **Detectar `embeddable` automaticamente:** no `previews.mjs`, leia os cabeçalhos `X-Frame-Options` e `Content-Security-Policy` da resposta (`pagina.goto` devolve a `response`) e avise quais alunos deveriam ter `embeddable: false`.
5. **Capturas no celular:** gere também uma versão `390×844` de cada site e mostre-a quando a vitrine for aberta num celular.
6. **Ordenação:** um seletor para ordenar por nome (A→Z, Z→A) ou aleatoriamente ("surpreenda-me").

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve JSX; uma peça reutilizável da interface |
| **Props** | Parâmetros que o pai passa para o filho; funções em props são como o filho "avisa" o pai |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **Elevar o estado** | Colocar o estado no ancestral comum de quem precisa dele |
| **Valor derivado** | Algo calculado a partir de props/estado a cada desenho, sem estado próprio |
| **Efeito (`useEffect`)** | Código que roda depois do desenho para falar com o "mundo de fora"; a função devolvida é a limpeza |
| **`useRef` / `forwardRef`** | Guardar uma referência a um elemento do DOM / deixar o pai receber essa referência |
| **`useMemo` / `useCallback`** | Memorizar um cálculo / memorizar uma função entre os desenhos |
| **`key`** | Identidade de um item numa lista; trocar a `key` recria o componente |
| **Hook customizado** | Função `useAlgo` que empacota estado + efeitos para reaproveitar |
| **Hash routing** | Navegar pela parte depois do `#`, que nunca vai ao servidor |
| **`iframe` / `X-Frame-Options`** | Página dentro de página / cabeçalho com que um site proíbe ser embutido |
| **`sandbox`** | Atributo que limita o que um `iframe` pode fazer |
| **Headless browser** | Navegador sem janela, controlado por código (Playwright) |
| **`prefers-color-scheme`** | Media query que diz se o sistema está no tema claro ou escuro |

**Documentação oficial**

- React: <https://react.dev/learn>
- Hooks de referência (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`): <https://react.dev/reference/react/hooks>
- Vite: <https://vite.dev/guide/>
- React Icons: <https://react-icons.github.io/react-icons/>
- Playwright: <https://playwright.dev/docs/intro>
- MDN `String.prototype.normalize`: <https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/String/normalize>
- MDN `<iframe>` e `sandbox`: <https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/iframe>
- MDN `X-Frame-Options`: <https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Headers/X-Frame-Options>
- MDN `prefers-color-scheme`: <https://developer.mozilla.org/pt-BR/docs/Web/CSS/@media/prefers-color-scheme>
- MDN CSS Grid `auto-fill`: <https://developer.mozilla.org/pt-BR/docs/Web/CSS/repeat>
- Vercel + Vite: <https://vercel.com/docs/frameworks/frontend/vite>

Parabéns! Você encaixou a última peça. 🧱🎉 Agora coloque a **sua** turma na vitrine e compartilhe o link.
