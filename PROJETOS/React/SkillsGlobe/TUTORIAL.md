# 🧱 Tutorial: construindo o Skills Globe passo a passo

> Você vai construir, do zero, uma seção de "Minhas habilidades" com um **globo 3D interativo** de ícones que gira sozinho, pode ser arrastado com o mouse ou com o dedo e filtrado por categoria, mais uma visualização em **lista**. Tudo só com React, CSS e um `<canvas>`, **sem nenhuma biblioteca de 3D**.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a base vazia e encaixa uma peça de cada vez. Cada etapa termina com um **✅ Checkpoint** para conferir se a peça encaixou. No final, a sua montagem será igual ao projeto desta pasta.

> 💡 **Combinado importante:** digite o código você mesmo. Copiar e colar (ou pedir para uma IA gerar) até funciona, mas você não aprende. Quando travar, compare com o arquivo de mesmo nome no repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e organizar componentes em pastas.
- Passar dados e até **componentes** (ícones) por **props**, e usar `children`.
- Separar **dados** (`skills.js`) da **interface**.
- Usar **estado** (`useState`) para filtros e alternância de visualização, e calcular **valores derivados**.
- Usar **refs** (`useRef`) para guardar valores que mudam 60 vezes por segundo **sem redesenhar** o componente.
- Criar um loop de animação com `requestAnimationFrame` dentro de um `useEffect` (com faxina!).
- Um pouco de **matemática 3D**: distribuir pontos numa esfera, girar e projetar com perspectiva.
- Desenhar no `<canvas>` 2D.
- Tratar **mouse, caneta e toque** de uma vez com **Pointer Events**, com inércia.
- Cuidar de acessibilidade e desempenho: `prefers-reduced-motion`, `IntersectionObserver`, `tabIndex`.
- Publicar na **Vercel**.

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
|---|---|---|
| **Node.js 20 ou mais novo** (LTS) | Rodar o Vite e instalar pacotes | [nodejs.org](https://nodejs.org). Confira com `node -v`. |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Navegador moderno** | Ver o site e usar o DevTools (F12) | — |
| **Conta no GitHub e na Vercel** (opcional) | Publicar no final | [github.com](https://github.com) e [vercel.com](https://vercel.com) |

🎉 Este projeto **não usa API externa nem chave**: não há `.env` nem variáveis de ambiente.

Não se assuste com a "matemática 3D": vamos usar só **seno, cosseno e regra de três**, explicando cada linha.

---

## 🗺️ Mapa das peças

```
Peça 1  Projeto Vite do zero ........................ npm create vite, limpeza, react-icons
Peça 2  A moldura da página ......................... index.html, index.css, PageLayout
Peça 3  Os dados ...................................... data/skills.js
Peça 4  A seção com filtro e lista .................. SkillsSection (estado, valores derivados)
Peça 5  O palco do globo e os pontos na esfera ...... SkillsGlobe: Fibonacci, refs, CSS
Peça 6  Girar e projetar (o loop de animação) ....... requestAnimationFrame + rotate + perspectiva
Peça 7  Profundidade ................................. escala, opacidade, z-index, clique e Tab
Peça 8  A grade no canvas ............................ meridianos, paralelos, halo
Peça 9  Arrastar para girar .......................... Pointer Events, inércia, clique × arrasto
Peça 10 Acabamentos ................................... hover, reduced motion, IntersectionObserver, key
Peça 11 Lint, build e deploy na Vercel
```

A árvore de pastas a que você vai chegar:

```
SkillsGlobe/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.png
│   └── pucminas-logo.png
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── assets/images/
    │   └── pucminas-logo.png
    ├── data/
    │   └── skills.js
    └── components/
        ├── PageLayout/      PageLayout.jsx + PageLayout.css
        ├── SkillsSection/   SkillsSection.jsx + SkillsSection.css
        └── SkillsGlobe/     SkillsGlobe.jsx + SkillsGlobe.css
```

E quem usa quem:

```
App
 └── PageLayout (moldura)
      └── SkillsSection (filtro + Globo/Lista)
           ├── SkillsGlobe (globo 3D)     ← quando "Globo"
           └── <ul className="skills-grid"> ← quando "Lista"
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest SkillsGlobe -- --template react
cd SkillsGlobe
npm install
```

O **Vite** cria o projeto, roda um servidor local com recarga automática e, no final, empacota tudo para publicar.

### 1.2 Instalar as dependências

```bash
npm install react-icons
npm install -D oxlint
```

| Pacote | Tipo | Para que serve |
|---|---|---|
| `react`, `react-dom` | dependência | A biblioteca React e a parte que desenha no navegador. |
| `react-icons` | dependência | Milhares de ícones prontos como componentes React. Vamos usar logos de tecnologias (`react-icons/si` — Simple Icons), alguns do Font Awesome (`fa`), Tabler (`tb`) e Feather (`fi`). |
| `vite`, `@vitejs/plugin-react` | dev | O servidor/empacotador e o plugin que entende JSX. |
| `oxlint` | dev | Um **linter**: aponta erros prováveis no código. |
| `@types/react`, `@types/react-dom` | dev | Melhoram o autocompletar do VS Code. |

Se o template trouxe **ESLint** (`eslint.config.js` e pacotes `eslint*`), apague o arquivo e desinstale esses pacotes: este projeto usa o oxlint. Deixe os scripts do `package.json` assim:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

**Mantenha** o `vite.config.js` que o template criou, com o plugin do React:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
```

### 1.3 Limpar o template

1. Apague `src/App.css`, o conteúdo de `src/assets/` e os arquivos de `public/`.
2. Esvazie `src/index.css`.
3. Deixe o `src/App.jsx` assim:

```jsx
function App() {
  return <h1>Skills Globe</h1>;
}

export default App;
```

O `src/main.jsx` do template já está certo:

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

- `createRoot(...)` pega a `<div id="root">` do `index.html`: é ali que o React desenha.
- `<StrictMode>` é um "modo exigente" que, **só em desenvolvimento**, monta os componentes duas vezes para revelar bugs. Ele vai testar se a faxina da nossa animação está certa (Peça 6).

> **🤔 O que é um componente?** Uma função que **devolve um pedaço de tela** em **JSX** (HTML dentro do JavaScript). O nome começa com maiúscula e você usa como uma tag: `<App />`.

### ✅ Checkpoint

```bash
npm run dev
```

Abra `http://localhost:5173`: você deve ver só o título **Skills Globe**.

---

## Peça 2 — A moldura da página

### 2.1 `index.html` e imagens

Coloque `favicon.png` e `pucminas-logo.png` em `public/`, e outra cópia de `pucminas-logo.png` em `src/assets/images/` (pegue-as do repositório).

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Skills Globe - React</title>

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

> **🤔 Por que a logo em dois lugares?** O que está em **`public/`** é servido do jeito que está, por um caminho fixo (`/favicon.png`): ideal para o favicon, que o HTML referencia. O que está em **`src/assets/`** é **importado** no JavaScript (`import pucLogo from "..."`): o Vite otimiza o arquivo e avisa no build se ele não existir.

### 2.2 `src/index.css`

Comece com um reset e as **variáveis CSS** (as cores do projeto num lugar só):

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --brand: #005380;
  --brand-deep: #00334f;
  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --radius: 12px;
  /* ... */
}
```

Depois, o `body` com o fundo, a fonte Montserrat e o conteúdo centralizado. Consulte o `src/index.css` do repositório para os detalhes; o importante é entender que as cores vêm de `var(--nome)`.

### 2.3 O componente `PageLayout`

Crie `src/components/PageLayout/PageLayout.jsx`. Ele é a "moldura": faixa azul com a logo da PUC Minas e a marca do projeto, título, conteúdo e rodapé.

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

    <footer className="page-footer">Projeto didático · PUC Minas · React + Vite</footer>
  </div>
);

export default PageLayout;
```

Quatro ideias novas:

1. **Props**: `{ icon, brand, title, description, children }` são os "parâmetros" do componente, passados como atributos de uma tag.
2. **Componente como prop**: `icon` recebe um **componente** (um ícone do react-icons), não um texto. Renomeamos para `Icon` (`icon: Icon`) porque, em JSX, **tag com letra minúscula é HTML** (`<icon>` seria uma tag HTML inexistente) e **com maiúscula é componente**.
3. **`children`**: tudo o que fica **entre** `<PageLayout>` e `</PageLayout>`. A moldura só reserva o espaço.
4. **`{Icon && <Icon />}`**: renderização condicional. Se ninguém passar ícone, nada aparece.

> **⚠️ Erro comum:** em JSX é `className`, não `class`.

Crie também o `PageLayout.css` com as classes `page-container`, `page-hero`, `page-hero-puc`, `page-hero-divider`, `page-hero-brand`, `page-hero-icon`, `page-intro`, `page-label`, `page-description`, `page-divider`, `page-content` e `page-footer`. Consulte o arquivo final para o visual (card branco, faixa azul em degradê, ajustes para celular).

### 2.4 Usando a moldura no `App.jsx`

```jsx
import { TbWorldCode } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={TbWorldCode}
      brand="Skills Globe"
      title="Minhas habilidades"
      description="Um globo 3D interativo feito só com React, CSS e canvas, sem bibliotecas de 3D. Arraste para girar e filtre por categoria."
    >
      <p>As habilidades vão aqui.</p>
    </PageLayout>
  );
}

export default App;
```

Repare: `icon={TbWorldCode}` passa o componente **sem** os sinais `< />`. Quem desenha é o `PageLayout`.

### ✅ Checkpoint

Você deve ver o card com a faixa azul, a logo da PUC Minas, o ícone de globo com "Skills Globe", o título "Minhas habilidades", a descrição e o rodapé.

---

## Peça 3 — Os dados (`src/data/skills.js`)

Antes de desenhar qualquer coisa, vamos decidir **o que** vamos mostrar. Separar dados da interface faz com que, para mudar suas habilidades, você só mexa neste arquivo.

### 3.1 As categorias

```js
export const CATEGORIES = ["Front-end", "Back-end", "Mobile", "Dados", "Ferramentas"];
```

### 3.2 As habilidades

Cada habilidade é um objeto com cinco campos:

```js
import { SiHtml5, SiCss, SiReact } from "react-icons/si";

const SKILLS = [
  // Front-end
  { name: "HTML", icon: SiHtml5, color: "#E34F26", category: "Front-end", link: "https://developer.mozilla.org/pt-BR/docs/Web/HTML" },
  { name: "CSS", icon: SiCss, color: "#663399", category: "Front-end", link: "https://developer.mozilla.org/pt-BR/docs/Web/CSS" },
  { name: "React", icon: SiReact, color: "#149ECA", category: "Front-end", link: "https://react.dev/" },
  // ...
];

export default SKILLS;
```

| Campo | O que é |
|---|---|
| `name` | Nome que aparece no globo e na lista. Também será a `key` do React, então **não repita**. |
| `icon` | O componente do ícone (de novo: sem `< />`). |
| `color` | Cor do ícone, em geral a cor da marca. |
| `category` | Precisa ser uma das `CATEGORIES`. |
| `link` | Para onde o clique leva (documentação, repositório, certificado...). |

O projeto final tem 36 habilidades: HTML, CSS, JavaScript, TypeScript, React, Vite, Sass, Bootstrap, Tailwind CSS (Front-end); Java, Spring Boot, Node.js, Express, Python, C, C++, C# (Back-end); Kotlin, Flutter, Firebase (Mobile); MySQL, PostgreSQL, SQLite, MongoDB (Dados); Git, GitHub, Docker, Linux, VS Code, IntelliJ IDEA, Postman, Figma, npm, Vercel, Jest e JUnit 5 (Ferramentas). Os ícones vêm de `react-icons/si`, com exceção de `FaJava` (`react-icons/fa`) e `TbBrandCSharp`/`TbBrandVscode` (`react-icons/tb`).

**Monte a sua lista!** Não precisa ser igual: coloque as tecnologias que você conhece. Para achar o nome de um ícone, pesquise em [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons) e importe do pacote certo.

> **⚠️ Erro comum:** importar um ícone que não existe naquela versão do `react-icons` (o build falha com "is not exported"). Confira o nome exato no site, respeitando maiúsculas.

> **🤔 Por que `export const` para as categorias e `export default` para as skills?** Um arquivo pode ter **um** export padrão e vários nomeados. No `App` vamos importar os dois juntos: `import SKILLS, { CATEGORIES } from "./data/skills";`.

### ✅ Checkpoint

Teste no `App.jsx`, temporariamente:

```js
import SKILLS, { CATEGORIES } from "./data/skills";
console.log(SKILLS.length, CATEGORIES);
```

No console do navegador (F12) deve aparecer o número de habilidades e as 5 categorias. Apague o `console.log` depois (mas mantenha o import, vamos usá-lo já já).

---

## Peça 4 — A seção com filtro e lista (`SkillsSection`)

Antes do globo, vamos montar a seção com o filtro e a visualização em **lista**. Ela é mais simples, funciona bem no celular e é mais acessível. O globo entra depois, no mesmo lugar.

### 4.1 Dois estados

Crie `src/components/SkillsSection/SkillsSection.jsx`:

```jsx
import { useState } from "react";
import { FiGlobe, FiGrid } from "react-icons/fi";
import "./SkillsSection.css";

export default function SkillsSection({ skills, categories }) {
  const [category, setCategory] = useState("Todas");
  const [view, setView] = useState("globo");
```

> **🤔 O que é estado (`useState`)?** A **memória** de um componente. `useState("Todas")` devolve o valor atual (`category`) e uma função para trocá-lo (`setCategory`). Quando você chama `setCategory("Mobile")`, o React **redesenha** o componente com o valor novo. Uma variável comum não faria a tela mudar.

### 4.2 Valores derivados

```jsx
  const filtered = category === "Todas" ? skills : skills.filter((s) => s.category === category);
  const count = (cat) => (cat === "Todas" ? skills.length : skills.filter((s) => s.category === cat).length);
```

> **🤔 Por que `filtered` não é um estado?** Porque ele pode ser **calculado** a partir de `skills` e `category`. Se você guardasse a lista filtrada num `useState`, teria que lembrar de atualizá-la toda vez que a categoria mudasse, e cedo ou tarde as duas coisas ficariam diferentes. Regra de ouro: **guarde no estado só o mínimo**; o resto, calcule.

### 4.3 Os botões de categoria

```jsx
  return (
    <div className="skills-section">
      <div className="skills-toolbar">
        <div className="skills-chips" role="group" aria-label="Categoria">
          {["Todas", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              className={cat === category ? "active" : ""}
              aria-pressed={cat === category}
              onClick={() => setCategory(cat)}
            >
              {cat} <span>{count(cat)}</span>
            </button>
          ))}
        </div>
        {/* botões Globo/Lista, a seguir */}
      </div>
      {/* conteúdo, a seguir */}
    </div>
  );
}
```

- `["Todas", ...categories]`: o `...` (spread) "espalha" as categorias num array novo, com "Todas" na frente.
- `.map()` transforma cada categoria num `<button>`. Cada item de lista precisa de uma **`key`** única, para o React saber qual é qual.
- `onClick={() => setCategory(cat)}`: passamos uma **função**. Se escrevêssemos `onClick={setCategory(cat)}`, a função seria executada **na hora de desenhar**, e não no clique (e entraria num loop infinito).
- `aria-pressed` diz ao leitor de tela qual botão está "apertado".

### 4.4 Alternar entre Globo e Lista

Ao lado dos chips:

```jsx
<div className="skills-view" role="group" aria-label="Visualização">
  <button
    type="button"
    className={view === "globo" ? "active" : ""}
    aria-pressed={view === "globo"}
    onClick={() => setView("globo")}
  >
    <FiGlobe aria-hidden="true" /> Globo
  </button>
  <button
    type="button"
    className={view === "lista" ? "active" : ""}
    aria-pressed={view === "lista"}
    onClick={() => setView("lista")}
  >
    <FiGrid aria-hidden="true" /> Lista
  </button>
</div>
```

### 4.5 A lista em grade

Abaixo da barra de ferramentas:

```jsx
{view === "globo" ? (
  <p className="skills-hint">O globo vem na próxima peça!</p>
) : (
  <ul className="skills-grid">
    {filtered.map((skill) => {
      const Icon = skill.icon;
      return (
        <li key={skill.name}>
          <a href={skill.link} target="_blank" rel="noopener noreferrer" style={{ "--skill": skill.color }}>
            <Icon aria-hidden="true" />
            <span>{skill.name}</span>
            <small>{skill.category}</small>
          </a>
        </li>
      );
    })}
  </ul>
)}
```

Dois truques importantes:

1. **`const Icon = skill.icon;`** — de novo a regra da maiúscula: guardamos o componente numa variável com letra maiúscula para poder escrever `<Icon />`.
2. **`style={{ "--skill": skill.color }}`** — criamos uma **variável CSS** diretamente no elemento. No CSS, `color: var(--skill)` pinta cada ícone com a sua cor de marca. Assim um único CSS serve para todas as habilidades. (Os dois pares de chaves: o de fora diz "aqui vem JavaScript", o de dentro é o objeto de estilos.)

`target="_blank"` abre o link numa nova aba; `rel="noopener noreferrer"` impede que a página aberta tenha acesso à sua (segurança).

### 4.6 CSS da seção

No `SkillsSection.css`, crie as classes `skills-section`, `skills-toolbar`, `skills-chips` (botões arredondados, com a contagem num `span`; `.active` em azul), `skills-view`, `skills-hint` e `skills-grid`. A grade usa:

```css
.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 0.75rem;
  list-style: none;
}

.skills-grid svg {
  color: var(--skill);
}
```

`repeat(auto-fill, minmax(140px, 1fr))` coloca quantas colunas couberem, com no mínimo 140px cada: a grade se ajusta a qualquer tela sem `@media`. Os valores exatos estão no arquivo final.

### 4.7 Ligando no `App.jsx`

```jsx
import SkillsSection from "./components/SkillsSection/SkillsSection";
import SKILLS, { CATEGORIES } from "./data/skills";
// ...
<PageLayout ...>
  <SkillsSection skills={SKILLS} categories={CATEGORIES} />
</PageLayout>
```

### ✅ Checkpoint

Clique em **Lista**: aparece a grade de ícones coloridos com nome e categoria. Clique nos chips: a lista filtra e cada chip mostra quantas habilidades tem. Clique num ícone: o link abre em outra aba. Em **Globo**, por enquanto, só a mensagem.

---

## Peça 5 — O palco do globo e os pontos na esfera

Agora a parte divertida. Antes de escrever código, entenda a ideia geral:

```
1. Espalhar N pontos numa esfera (uma vez só)  →  espiral de Fibonacci
2. A cada quadro (~60 vezes por segundo):
     girar cada ponto  →  projetar na tela com perspectiva
     → mover o ícone para lá (longe = menor e mais apagado)
3. Desenhar a "grade" da esfera num <canvas>, atrás dos ícones
```

> **🤔 Por que não usar uma biblioteca 3D (three.js)?** Poderia! Mas para algumas dezenas de ícones, a matemática cabe numa tela, a página fica leve e, principalmente, você **entende** o que está acontecendo.

### 5.1 Pontos bem espalhados: a espiral de Fibonacci

Crie `src/components/SkillsGlobe/SkillsGlobe.jsx`. **Fora** do componente:

```js
function fibonacciSphere(n) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
  });
}
```

Linha por linha, numa esfera de **raio 1** (centro em 0,0,0):

- **`y`** vai de quase `+1` (topo) a quase `-1` (base), em passos iguais: é como fatiar a esfera em "andares".
- **`r`** é o raio do círculo naquele andar. Pelo teorema de Pitágoras, `x² + y² + z² = 1`, então o círculo do andar tem raio `√(1 − y²)`: grande no equador, pequenininho nos polos.
- **`theta`** é o ângulo em volta do eixo vertical. A cada ponto, giramos o **ângulo de ouro** (~137,5°). Esse ângulo "irracional" faz com que nenhum ponto caia alinhado com outro: é o mesmo truque que o girassol usa para arrumar as sementes.
- `cos(theta) * r` e `sin(theta) * r` transformam ângulo + raio em `x` e `z`.

> **🤔 Por que não espalhar aleatoriamente?** Pontos aleatórios formam "bolos" e "buracos". A espiral de Fibonacci distribui de forma quase uniforme, para qualquer `n`.

`Array.from({ length: n }, (_, i) => ...)` cria um array de `n` posições e preenche cada uma chamando a função com o índice `i`.

### 5.2 Constantes

Também fora do componente:

```js
const DRAG_THRESHOLD = 6; // px: acima disso o clique vira arrasto e não abre o link
const MAX_TILT = 1.1;     // rad: limite da inclinação vertical
const GRID_STEPS = 64;    // pontos por linha da grade
```

### 5.3 O componente e as refs

```jsx
import { useEffect, useMemo, useRef } from "react";
import "./SkillsGlobe.css";

export default function SkillsGlobe({ skills, speed = 0.15, color = "#005380" }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const itemsRef = useRef([]);
  const points = useMemo(() => fibonacciSphere(skills.length), [skills.length]);
```

- `speed` e `color` têm **valores padrão**: quem usa pode escrever só `<SkillsGlobe skills={...} />`.
- **`useMemo`** guarda o resultado de `fibonacciSphere` e só recalcula quando a **quantidade** de habilidades muda.
- **`useRef`** cria uma "caixinha" (`ref.current`) que sobrevive entre desenhos. Aqui, três delas vão guardar **elementos da tela**: o palco, o canvas e a lista de ícones.

> **🤔 O que é `useRef` e por que não `useState`?** Os dois guardam valores entre desenhos. A diferença: **mudar um estado redesenha o componente; mudar uma ref, não**. Para pegar um elemento do DOM (e, na próxima peça, para guardar valores que mudam 60 vezes por segundo), ref é o certo.

### 5.4 O JSX do palco

```jsx
  return (
    <div ref={stageRef} className="skills-globe" style={{ "--globe-color": color }}>
      <canvas ref={canvasRef} className="skills-globe-canvas" aria-hidden="true" />

      <ul className="skills-globe-layer" aria-label="Habilidades">
        {skills.map((skill, i) => {
          const Icon = skill.icon;
          return (
            <li key={skill.name}>
              <a
                ref={(el) => {
                  itemsRef.current[i] = el;
                }}
                className="skills-globe-item"
                style={{ "--skill": skill.color }}
                href={skill.link}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                aria-label={skill.name}
              >
                <Icon aria-hidden="true" />
                <span className="skills-globe-label">{skill.name}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
```

- `ref={stageRef}`: depois de desenhar, o React coloca o elemento em `stageRef.current`.
- **Ref de função** (`ref={(el) => { itemsRef.current[i] = el; }}`): para uma **lista** de elementos, uma ref só não basta. Passando uma função, o React a chama com cada elemento, e nós guardamos cada um numa posição do array `itemsRef.current`. O ícone `i` corresponde ao ponto `points[i]`.
- `draggable={false}`: impede o navegador de "arrastar o link" como se fosse um arquivo (atrapalharia o giro).
- `aria-label={skill.name}`: o leitor de tela anuncia o nome.

### 5.5 O CSS do palco

Em `SkillsGlobe.css`, o essencial é: o palco é `position: relative`, e o canvas e a camada de ícones ficam **empilhados** por cima dele com `position: absolute; inset: 0`.

```css
.skills-globe {
  position: relative;
  width: 100%;
  height: clamp(340px, 62vw, 560px);
  overflow: hidden;
  touch-action: none; /* o dedo gira o globo em vez de rolar a página */
  cursor: grab;
  user-select: none;
}

.skills-globe-canvas,
.skills-globe-layer {
  position: absolute;
  inset: 0;
}

.skills-globe-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 48px;
  height: 48px;
  color: var(--skill);
  border-radius: 50%;
  will-change: transform, opacity;
  /* ...fundo branco, borda, sombra, flex para centralizar o ícone */
}
```

- `clamp(340px, 62vw, 560px)`: a altura acompanha a largura da tela, mas nunca fica menor que 340px nem maior que 560px.
- Todos os ícones começam em `top: 0; left: 0` (canto do palco). Quem vai levá-los ao lugar certo é o JavaScript, com `transform`.
- `will-change` avisa o navegador de que essas propriedades vão mudar muito, para ele preparar a animação na placa de vídeo.

Complete com o `:active` (cursor `grabbing`), o tamanho do `svg`, o `:hover`/`:focus-visible` (borda na cor da skill), a etiqueta `.skills-globe-label` (o nome, que aparece no hover/foco) e os ajustes para celular. Consulte o arquivo final.

### 5.6 Mostrando o globo

No `SkillsSection.jsx`, importe o componente e troque a mensagem provisória:

```jsx
import SkillsGlobe from "../SkillsGlobe/SkillsGlobe";
// ...
{view === "globo" ? (
  <>
    <SkillsGlobe skills={filtered} />
    <p className="skills-hint">Arraste para girar · clique num ícone para abrir o link</p>
  </>
) : ( /* lista */ )}
```

`<> ... </>` é um **Fragment**: agrupa elementos sem criar uma `<div>` extra.

### ✅ Checkpoint

Em **Globo**, todos os ícones aparecem empilhados no canto superior esquerdo do palco. Parece errado, mas está certo: ainda não dissemos onde cada um deve ficar. Essa é a próxima peça!

---

## Peça 6 — Girar e projetar (o loop de animação)

### 6.1 Girar um ponto

Fora do componente:

```js
function rotate(p, rx, ry) {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  return { x: x1, y: p.y * cosX - z1 * sinX, z: p.y * sinX + z1 * cosX };
}
```

São as fórmulas clássicas de **rotação**:
1. Primeiro giramos em volta do eixo **Y** (vertical) pelo ângulo `ry`: é o globo girando "para os lados". O `y` não muda; `x` e `z` trocam de lugar seguindo um círculo.
2. Depois giramos em volta do eixo **X** (horizontal) pelo ângulo `rx`: é a "inclinação" para cima/baixo.

> Se ajudar: pense num ponteiro de relógio de comprimento 1. Girar um ângulo `a` leva `(1, 0)` para `(cos a, sin a)`. As fórmulas acima fazem isso para qualquer ponto.

### 6.2 O estado da animação numa ref

Dentro do componente, logo após `points`:

```jsx
  const motion = useRef({
    rx: -0.3,        // inclinação
    ry: 0,           // giro
    vx: 0,           // velocidade do arrasto (inércia)
    vy: 0,
    dragging: false,
    hover: false,
    start: null,
    last: null,
    moved: 0,
  });
```

> **🤔 Por que tudo isso numa ref e não em `useState`?** Esses valores mudam **60 vezes por segundo**. Se fossem estado, o React redesenharia o componente inteiro (com seus 36 ícones) 60 vezes por segundo, à toa. Com a ref, os valores mudam em silêncio e **nós mesmos** movemos os ícones direto no DOM. Isso é uma "porta de saída" (escape hatch) do React, usada só quando faz sentido.

### 6.3 O loop com `requestAnimationFrame`

```jsx
  useEffect(() => {
    const stage = stageRef.current;
    const m = motion.current;
    let frame = 0;
    let lastTime = performance.now();

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      m.ry += speed * dt;
      // ...projetar e mover os ícones (a seguir)
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [points, speed, color]);
```

> **🤔 O que é `requestAnimationFrame`?** Um pedido ao navegador: "chame esta função antes de desenhar o próximo quadro". Como `draw` pede de novo a si mesma, vira um loop sincronizado com a tela (em geral 60 quadros por segundo). Ele pausa sozinho quando a aba fica escondida.
>
> **🤔 O que é `useEffect`?** O lugar para fazer coisas "fora" do desenho do React (timers, eventos, animações). Ele roda **depois** que a tela é desenhada, e a função que você **retorna** é a **faxina**: aqui, `cancelAnimationFrame` para o loop quando o componente some. Sem ela, o loop continuaria rodando para sempre, tentando mexer em elementos que não existem mais.
>
> O `StrictMode` monta, desmonta e monta de novo o componente no dev. Se você esquecer a faxina, terá **dois loops** e o globo vai girar com o dobro da velocidade. Bom teste!

**`dt` (delta time)** é o tempo, em segundos, desde o último quadro. Multiplicar a velocidade por `dt` faz o globo girar **na mesma velocidade** em telas de 60 Hz e de 144 Hz. O `Math.min(..., 0.05)` evita um "pulo" enorme quando a aba volta depois de muito tempo escondida.

### 6.4 Projetar com perspectiva

Dentro de `draw`, depois de atualizar `m.ry`:

```js
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const radius = Math.min(width, height) * 0.38;
      const camera = radius * 4.2; // distância da câmera: menor = perspectiva mais forte
      const cx = width / 2;
      const cy = height / 2;

      const project = (p) => {
        const r = rotate(p, m.rx, m.ry);
        const scale = camera / (camera - r.z * radius);
        return { x: cx + r.x * radius * scale, y: cy + r.y * radius * scale, z: r.z, scale };
      };
```

- Os pontos estão numa esfera de raio 1; multiplicamos por `radius` (38% do lado menor do palco) para ter pixels.
- `cx`, `cy` é o centro do palco.
- **Perspectiva** é uma regra de três: um objeto parece menor quanto mais longe da câmera. A câmera está a `camera` pixels do centro. Um ponto com `z` positivo está **mais perto** dela, então `camera - z·radius` fica menor e `scale` fica **maior que 1**. Com `z` negativo (atrás), `scale` fica menor que 1.

### 6.5 Mover os ícones

Ainda dentro de `draw`:

```js
      points.forEach((p, i) => {
        const el = itemsRef.current[i];
        if (!el) return;
        const { x, y, scale } = project(p);
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
      });
```

- `translate(${x}px, ${y}px)` leva o canto do ícone até o ponto projetado.
- `translate(-50%, -50%)` puxa o ícone de volta metade do seu tamanho, para que o **centro** dele fique no ponto.
- Mexemos em `el.style` **direto**, sem passar pelo React (ver 6.2).

Repare que o globo já nasce um pouco inclinado: `rx` começa em `-0.3` na ref `motion`.

### ✅ Checkpoint

O globo agora gira sozinho! Os ícones formam uma esfera girando devagar. Mas ainda está estranho: os ícones de trás aparecem por cima dos da frente às vezes, todos com a mesma opacidade. Vamos dar profundidade.

---

## Peça 7 — Profundidade

Troque o bloco da Peça 6.5 por:

```js
      points.forEach((p, i) => {
        const el = itemsRef.current[i];
        if (!el) return;
        const { x, y, z, scale } = project(p);
        const depth = (z + 1) / 2; // 0 = atrás, 1 = na frente
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${(0.62 + 0.38 * depth) * scale})`;
        el.style.opacity = String(0.2 + 0.8 * depth ** 1.5);
        el.style.zIndex = String(Math.round(depth * 100));
        el.style.pointerEvents = depth > 0.45 ? "auto" : "none";
        el.tabIndex = depth > 0.45 ? 0 : -1;
      });
```

- **`depth`** converte `z` (de −1 a 1) numa escala de 0 (bem atrás) a 1 (bem na frente). É só uma regra de três.
- **Escala**: além da perspectiva, encolhemos os de trás até 62% do tamanho. Exagera o efeito 3D.
- **Opacidade**: de 0,2 (atrás) a 1 (frente). O `** 1.5` (potência) faz os de trás apagarem mais rápido.
- **`zIndex`**: os da frente ficam por cima dos de trás.
- **`pointerEvents: "none"`** nos de trás: você não consegue clicar num ícone "atrás do globo" por acidente.
- **`tabIndex = -1`** nos de trás: quem navega com a tecla **Tab** só passa pelos ícones visíveis. `0` significa "entra na ordem normal do Tab".

> **🤔 Por que `String(...)`?** As propriedades de `style` são textos. O navegador até converte números, mas deixar explícito evita surpresas.

### ✅ Checkpoint

Agora sim parece um globo: os ícones da frente estão maiores, nítidos e por cima; os de trás, pequenos e apagados. Passe o mouse num ícone da frente: aparece o nome. Clique: o link abre. Aperte **Tab** algumas vezes: o foco só passa pelos ícones da frente.

---

## Peça 8 — A grade no canvas

Falta a "malha" da esfera (meridianos e paralelos) para dar a sensação de volume. Linhas finas assim são muito mais baratas de desenhar num **`<canvas>`** do que com centenas de elementos HTML.

### 8.1 Gerar as linhas da grade (uma vez só)

Fora do componente:

```js
function sphereGrid() {
  const lines = [];
  for (let m = 0; m < 6; m += 1) {
    const lon = (m / 6) * Math.PI;
    lines.push(
      Array.from({ length: GRID_STEPS + 1 }, (_, i) => {
        const t = (i / GRID_STEPS) * Math.PI * 2;
        return { x: Math.cos(t) * Math.cos(lon), y: Math.sin(t), z: Math.cos(t) * Math.sin(lon) };
      })
    );
  }
  for (const lat of [-60, -30, 0, 30, 60]) {
    const phi = (lat * Math.PI) / 180;
    lines.push(
      Array.from({ length: GRID_STEPS + 1 }, (_, i) => {
        const t = (i / GRID_STEPS) * Math.PI * 2;
        return { x: Math.cos(phi) * Math.cos(t), y: Math.sin(phi), z: Math.cos(phi) * Math.sin(t) };
      })
    );
  }
  return lines;
}
const GRID = sphereGrid();
```

- **6 meridianos**: círculos que passam pelos polos, cada um girado `lon` em volta do eixo vertical (0°, 30°, 60°...).
- **5 paralelos**: círculos horizontais nas latitudes −60°, −30°, 0° (equador), 30° e 60°. O raio de cada um é `cos(phi)`, pelo mesmo Pitágoras da Peça 5.
- Cada linha vira uma lista de 65 pontos 3D. Na hora de desenhar, projetamos e ligamos os pontos com retas curtinhas.
- `GRID` é calculado **uma vez**, quando o arquivo é carregado (fora do componente).

> Ângulos em JavaScript são em **radianos**: `graus × π / 180`.

### 8.2 Preparar o canvas

No começo do `useEffect`:

```js
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
```

Dentro de `draw`, depois de definir `project`:

```js
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
```

> **🤔 O que é esse `devicePixelRatio`?** Telas de celular e notebooks modernos têm 2 ou 3 pixels físicos para cada "pixel CSS". Um canvas com 500 pixels de largura esticado em 500 pixels CSS fica **borrado** nessas telas. Por isso damos ao canvas `largura × dpr` pixels de verdade e usamos `setTransform(dpr, ...)` para continuar desenhando em "pixels CSS". O `if` só redimensiona quando o tamanho muda (redimensionar apaga o canvas e custa caro).
>
> `clearRect` apaga o quadro anterior: a cada quadro desenhamos tudo de novo.

### 8.3 O halo

Um brilho suave atrás da esfera, com um **degradê radial**:

```js
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.25);
      halo.addColorStop(0, `${color}14`);
      halo.addColorStop(1, `${color}00`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();
```

O truque `${color}14`: a cor `#005380` vira `#00538014`. Os dois dígitos a mais são o **canal alfa** (transparência) em hexadecimal: `14` ≈ 8% de opacidade, `00` = transparente.

### 8.4 Desenhar as linhas

```js
      ctx.lineWidth = 1;
      ctx.strokeStyle = color;
      for (const line of GRID) {
        let prev = project(line[0]);
        for (let i = 1; i < line.length; i += 1) {
          const cur = project(line[i]);
          ctx.globalAlpha = (prev.z + cur.z) / 2 > 0 ? 0.28 : 0.07;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(cur.x, cur.y);
          ctx.stroke();
          prev = cur;
        }
      }
      ctx.globalAlpha = 1;
```

Para cada linha da grade, projetamos ponto a ponto e ligamos com um segmento. Se o segmento está **na frente** (média de `z` positiva), ele é mais forte (`0.28`); atrás, bem fraquinho (`0.07`). Isso dá muito da sensação de 3D. No final, voltamos `globalAlpha` a 1 para não afetar outros desenhos.

> **⚠️ Erro comum:** desenhar a grade **depois** de mover os ícones e achar que ela vai ficar por cima. Não vai: o canvas é um elemento só, atrás da `<ul>` dos ícones (ordem no HTML + `position: absolute`). A ordem dentro de `draw` não importa para isso.

### ✅ Checkpoint

Agora há uma malha azul girando junto com os ícones, mais forte na frente e quase invisível atrás, com um brilho suave no fundo. Abra no celular (ou no modo dispositivo do DevTools) e confira que as linhas estão nítidas.

---

## Peça 9 — Arrastar para girar

Queremos girar o globo com o **mouse**, a **caneta** ou o **dedo**, com **inércia** (ao soltar, ele continua girando e vai parando).

### 9.1 Pointer Events

> **🤔 O que são Pointer Events?** Um único conjunto de eventos (`pointerdown`, `pointermove`, `pointerup`...) que funciona para mouse, toque e caneta. Antes era preciso tratar `mousedown` e `touchstart` separadamente.

Ao apertar:

```jsx
  const onPointerDown = (e) => {
    const m = motion.current;
    m.dragging = true;
    m.start = { x: e.clientX, y: e.clientY };
    m.last = { x: e.clientX, y: e.clientY };
    m.moved = 0;
    m.vx = 0;
    m.vy = 0;
  };
```

Guardamos onde o arrasto começou (`start`), a última posição (`last`) e zeramos a inércia.

Ao mover:

```jsx
  const onPointerMove = (e) => {
    const m = motion.current;
    if (!m.dragging) return;
    const dx = e.clientX - m.last.x;
    const dy = e.clientY - m.last.y;
    m.last = { x: e.clientX, y: e.clientY };
    m.moved = Math.hypot(e.clientX - m.start.x, e.clientY - m.start.y);

    if (m.moved > DRAG_THRESHOLD && !stageRef.current.hasPointerCapture(e.pointerId)) {
      stageRef.current.setPointerCapture(e.pointerId);
    }

    m.ry += dx * 0.006;
    m.rx = Math.max(-MAX_TILT, Math.min(MAX_TILT, m.rx - dy * 0.006));
    m.vy = dx * 0.006;
    m.vx = -dy * 0.006;
  };
```

- **Arrastar na horizontal** (`dx`) gira em Y; **na vertical** (`dy`) inclina em X. O `0.006` converte pixels em radianos (quanto maior, mais sensível).
- `Math.max(-MAX_TILT, Math.min(MAX_TILT, ...))` **limita** a inclinação, para o globo não "capotar".
- `vx`/`vy` guardam a velocidade do último movimento: é a inércia que vamos usar ao soltar.
- `Math.hypot` calcula a distância total desde o início (Pitágoras de novo!).
- **Pointer capture**: depois de arrastar de verdade (mais de 6px), "capturamos" o ponteiro. Assim o palco continua recebendo os movimentos mesmo se o mouse sair dele. Só fazemos isso **depois** do limite para não atrapalhar um clique simples no ícone.

Ao soltar:

```jsx
  const onPointerUp = () => {
    motion.current.dragging = false;
  };
```

### 9.2 Clique × arrasto

Um problema: ao arrastar começando **em cima de um ícone**, quando você solta, o navegador dispara um `click` e o link abre. Não queremos isso:

```jsx
  const onClickCapture = (e) => {
    if (motion.current.moved > DRAG_THRESHOLD) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
```

> **🤔 Por que `onClickCapture` e não `onClick`?** Eventos passam por duas fases: a **captura** (de fora para dentro: palco → `<ul>` → `<a>`) e a **propagação** (de dentro para fora). Com `onClickCapture` no palco, interceptamos o clique **antes** de ele chegar ao link, e o `preventDefault()` cancela a abertura.

### 9.3 Ligar os eventos e a inércia

No `<div>` do palco:

```jsx
    <div
      ref={stageRef}
      className="skills-globe"
      style={{ "--globe-color": color }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={() => {
        motion.current.dragging = false;
      }}
      onClickCapture={onClickCapture}
    >
```

`onPointerCancel` acontece, por exemplo, quando o sistema "rouba" o toque (uma notificação, um gesto do celular).

No loop (`draw`), troque a linha `m.ry += speed * dt;` por:

```js
      if (!m.dragging) {
        m.ry += speed * dt;
        m.ry += m.vy;
        m.rx = Math.max(-MAX_TILT, Math.min(MAX_TILT, m.rx + m.vx));
        m.vx *= 0.92;
        m.vy *= 0.92;
      }
```

Enquanto ninguém arrasta: gira sozinho, soma a velocidade da inércia e **reduz** essa velocidade em 8% a cada quadro (`*= 0.92`). Ela vai diminuindo até quase zero: é o "atrito".

> Lembra do `touch-action: none` no CSS? Sem ele, arrastar o dedo no globo **rolaria a página** em vez de girar.

### ✅ Checkpoint

Arraste o globo com o mouse: ele gira e inclina. Solte com um "empurrão": ele continua girando e desacelera. Comece um arrasto em cima de um ícone: ao soltar, o link **não** abre. Um clique simples num ícone continua abrindo. No celular, arraste com o dedo: o globo gira e a página não rola.

---

## Peça 10 — Acabamentos

### 10.1 Mais devagar com o mouse em cima

Adicione o `onPointerEnter` ao palco e complete o `onPointerLeave`:

```jsx
      onPointerEnter={() => (motion.current.hover = true)}
      onPointerLeave={() => {
        motion.current.hover = false;
        motion.current.dragging = false;
      }}
```

E no loop, troque `m.ry += speed * dt;` por:

```js
        if (!reduced) m.ry += speed * dt * (m.hover ? 0.25 : 1);
```

Com o mouse em cima, o giro automático cai para 25%: fica mais fácil mirar num ícone.

### 10.2 Respeitar quem prefere menos movimento

Algumas pessoas sentem enjoo ou tontura com animações e ativam no sistema a opção "reduzir movimento". Fora do componente:

```js
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
```

E no início do `useEffect`:

```js
    const reduced = prefersReducedMotion();
```

Com `reduced` verdadeiro, o globo **não gira sozinho** (veja o `if (!reduced)` acima), mas ainda dá para arrastar. No CSS, o arquivo final também desliga as transições nesse caso, com `@media (prefers-reduced-motion: reduce)`.

> `?.` (encadeamento opcional) evita erro em navegadores antigos sem `matchMedia`. O teste `typeof window !== "undefined"` protege caso o código rode fora de um navegador.

### 10.3 Parar quando ninguém está vendo

Se o globo sair da tela (a pessoa rolou a página), não faz sentido continuar calculando. O **IntersectionObserver** avisa quando um elemento entra ou sai da área visível. No `useEffect`:

```js
    let visible = true;

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(stage);
```

No `draw`, logo depois de atualizar `lastTime`:

```js
      if (!visible) return;
```

E na faxina:

```js
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
```

> **⚠️ Erro comum:** esquecer o `io.disconnect()` na faxina. O observador continuaria vivo depois que o componente sumisse.

### 10.4 Recomeçar o globo ao trocar de categoria

No `SkillsSection.jsx`:

```jsx
{/* key: ao trocar de categoria o globo recomeça com os novos pontos */}
<SkillsGlobe key={category} skills={filtered} />
```

> **🤔 O que a `key` faz aqui, fora de uma lista?** A `key` diz ao React a "identidade" de um componente. Quando ela muda, o React **joga fora** o componente antigo e cria um **novo**, do zero: refs zeradas, loop antigo cancelado (pela faxina), novos pontos, novos ícones. É a forma mais simples de "reiniciar" um componente com estado interno. Sem a `key`, o React reaproveitaria o mesmo componente e o array `itemsRef` poderia ficar com sobras de ícones que não existem mais.

### ✅ Checkpoint

- Passe o mouse no globo: ele desacelera. Tire: volta à velocidade normal.
- Troque a categoria para **Mobile**: o globo recomeça só com 3 ícones, bem espalhados. Volte para **Todas**.
- No DevTools, abra *Rendering* (menu ⋮ → More tools → Rendering) e ative *Emulate CSS prefers-reduced-motion: reduce*. Recarregue: o globo fica parado, mas ainda gira ao arrastar.
- Em **Performance** (DevTools), grave alguns segundos com o globo fora da tela: quase nenhum trabalho de JavaScript.

---

## Peça 11 — Lint, build e deploy na Vercel

### 11.1 Conferir e empacotar

```bash
npm run lint
npm run build
npm run preview
```

- `lint`: o oxlint aponta variáveis não usadas, imports esquecidos (os `console.log` de teste)...
- `build`: gera a pasta `dist/` otimizada.
- `preview`: serve a `dist/` localmente para você testar o que vai ser publicado.

### 11.2 Publicar

1. Suba o projeto para um repositório no GitHub (o `.gitignore` do Vite já ignora `node_modules` e `dist`).
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório. O preset **Vite** é detectado sozinho (comando `npm run build`, pasta `dist`). Se o projeto estiver numa subpasta do repositório, ajuste o **Root Directory**.
3. Clique em **Deploy**. Não há variáveis de ambiente.

Em um minuto você recebe um endereço `https://seu-projeto.vercel.app`, e cada `git push` publica de novo automaticamente.

### ✅ Checkpoint

Abra o endereço da Vercel no celular e no computador. Gire, filtre, troque para Lista e clique nos ícones.

---

## 🧪 Teste final / checklist

- [ ] A moldura mostra logo da PUC Minas, ícone e nome "Skills Globe", título e descrição.
- [ ] Os chips de categoria filtram e mostram a contagem certa.
- [ ] A visualização **Lista** mostra os ícones coloridos com nome e categoria, e os links abrem em outra aba.
- [ ] O **Globo** gira sozinho; ícones da frente maiores, nítidos e por cima; os de trás pequenos e apagados.
- [ ] A grade é mais forte na frente e nítida em tela de alta densidade.
- [ ] Arrastar gira e inclina (com limite), e solta com inércia.
- [ ] Arrastar começando num ícone **não** abre o link; clicar abre.
- [ ] Com o mouse em cima, o giro fica mais lento.
- [ ] No celular, arrastar gira o globo sem rolar a página.
- [ ] Tab só passa pelos ícones da frente, e o nome aparece no foco.
- [ ] Com "reduzir movimento" ativado, o globo não gira sozinho.
- [ ] Trocar de categoria recomeça o globo com os novos pontos.
- [ ] Velocidade normal com o `StrictMode` (sinal de que a faxina funciona).
- [ ] `npm run lint` e `npm run build` rodam sem erro.

## 🚀 Desafios para ir além

1. **Suas habilidades de verdade**: troque `skills.js` pelas tecnologias que você usa, com links para seus repositórios ou certificados, e publique no seu portfólio.
2. **Nível de domínio**: adicione um campo `level` (1 a 5) a cada skill e faça os ícones de nível maior ficarem um pouco maiores no globo e com estrelas na lista.
3. **Controles de velocidade e cor**: o `SkillsGlobe` já aceita `speed` e `color`. Adicione um controle deslizante (`<input type="range">`) e um seletor de cor à barra de ferramentas.
4. **Busca**: um campo de texto que filtra pelo nome, junto com a categoria.
5. **Lembrar a preferência**: guarde a visualização escolhida (Globo/Lista) no `localStorage`, para a página abrir do mesmo jeito na próxima visita.
6. **Mais grade**: deixe o número de meridianos e paralelos configurável por props e veja o efeito.

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve um pedaço de tela em JSX. |
| **Props** | Dados (até componentes, como ícones) que o pai passa para o filho. |
| **`children`** | O conteúdo colocado entre a abertura e o fechamento de um componente. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **Valor derivado** | Algo calculado a partir do estado, sem guardar cópia (ex.: `filtered`). |
| **`useRef`** | Caixinha que guarda um valor ou um elemento da tela **sem** redesenhar. |
| **Ref de função** | `ref={(el) => ...}`: o React chama a função com o elemento; útil para listas. |
| **`useEffect`** | Código que roda depois do desenho; a função retornada é a faxina. |
| **`useMemo`** | Guarda um valor calculado até as dependências mudarem. |
| **`key`** | Identidade de um elemento; mudar a `key` recria o componente do zero. |
| **`requestAnimationFrame`** | Pede ao navegador para chamar uma função no próximo quadro. |
| **Projeção com perspectiva** | Converter um ponto 3D em 2D, encolhendo o que está longe. |
| **Canvas 2D** | Uma "tela de pintura" onde você desenha com JavaScript. |
| **Pointer Events** | Eventos únicos para mouse, toque e caneta. |
| **Pointer capture** | Faz um elemento continuar recebendo os movimentos mesmo com o ponteiro fora dele. |
| **IntersectionObserver** | Avisa quando um elemento entra ou sai da área visível. |
| **`prefers-reduced-motion`** | Preferência do sistema de quem quer menos animação. |
| **Variável CSS** | `--nome: valor`, lida com `var(--nome)`; pode ser definida por elemento via `style`. |

Documentação oficial:

- React: [react.dev/learn](https://react.dev/learn) (em especial "Referencing Values with Refs", "Manipulating the DOM with Refs" e "Synchronizing with Effects")
- Vite: [vite.dev/guide](https://vite.dev/guide/)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- MDN — requestAnimationFrame: [developer.mozilla.org/pt-BR/docs/Web/API/Window/requestAnimationFrame](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/requestAnimationFrame)
- MDN — Canvas API: [developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API/Tutorial](https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API/Tutorial)
- MDN — Pointer Events: [developer.mozilla.org/pt-BR/docs/Web/API/Pointer_events](https://developer.mozilla.org/pt-BR/docs/Web/API/Pointer_events)
- MDN — IntersectionObserver: [developer.mozilla.org/pt-BR/docs/Web/API/Intersection_Observer_API](https://developer.mozilla.org/pt-BR/docs/Web/API/Intersection_Observer_API)
- MDN — prefers-reduced-motion: [developer.mozilla.org/pt-BR/docs/Web/CSS/@media/prefers-reduced-motion](https://developer.mozilla.org/pt-BR/docs/Web/CSS/@media/prefers-reduced-motion)
- MDN — Variáveis CSS: [developer.mozilla.org/pt-BR/docs/Web/CSS/Using_CSS_custom_properties](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Using_CSS_custom_properties)
- Vercel + Vite: [vercel.com/docs/frameworks/vite](https://vercel.com/docs/frameworks/vite)

Bom trabalho, e divirta-se encaixando as peças! 🧱
