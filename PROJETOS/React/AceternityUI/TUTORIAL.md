# 🧱 Tutorial: construindo o AceternityUI passo a passo

> Você vai construir, do zero, uma **vitrine de componentes animados** da [Aceternity UI](https://ui.aceternity.com/): feixe de luz, texto que surge, digitação, card 3D, grade de projetos, faixa infinita, dock de links e botão com borda animada. Cada componente aparece com uma **demonstração ao vivo**, o **código para copiar** e a **tabela de props**. No fim, todos se juntam numa página de **portfólio** pronta para você adaptar.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você vai encaixar uma peça por vez, testar (✅ Checkpoint) e só então pegar a próxima. No final, o seu projeto vai ser igual ao desta pasta.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e configurar o **Tailwind CSS v4**.
- Entender como funcionam bibliotecas "copie e cole" como a Aceternity UI (e por que elas não são pacotes npm).
- Usar a função **`cn`** (`clsx` + `tailwind-merge`) para personalizar componentes **pelas props**, sem editar o código original.
- Criar um **atalho de importação** `@/` no Vite.
- Ler e entender animações com **Motion** (o antigo Framer Motion): `motion.div`, `useAnimate`, `stagger`, `AnimatePresence`, `layoutId`, `useMotionValue`, `useSpring`, `useTransform`.
- Usar **Context** do React, **refs** e o truque da **`key`** para reiniciar um componente.
- Importar o **texto** de um arquivo com `?raw` para mostrar o código na tela.
- Sincronizar o estado com o **endereço da página** (`#hash`) e respeitar quem pede **menos movimento**.

## 🧰 Pré-requisitos

- **Node.js 20+** ([nodejs.org](https://nodejs.org/)). Confira com `node -v`.
- Editor de código (recomendado **VS Code** com a extensão **Tailwind CSS IntelliSense**, que completa as classes).
- HTML, CSS e JavaScript básicos.
- **Não precisa** de conta em API nem de chave: tudo roda no navegador.
- Opcional: conta na [Vercel](https://vercel.com/) para o deploy.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Projeto Vite do zero + dependências
Peça 2  → Tailwind CSS v4: tema PUC, modo escuro por classe e animações
Peça 3  → O atalho "@/" e a função cn
Peça 4  → A moldura da página (PageLayout, com CSS próprio)
Peça 5  → Componente 1: Spotlight (só Tailwind e SVG)
Peça 6  → Componente 2: TextGenerateEffect (primeiro contato com o Motion)
Peça 7  → Componente 3: TypewriterEffect (useInView)
Peça 8  → Componente 4: Card 3D (Context + refs)
Peça 9  → Dados do portfólio + Componente 5: HoverEffect (layoutId)
Peça 10 → Componente 6: InfiniteMovingCards (keyframes do tema)
Peça 11 → Componente 7: FloatingDock (motion values e molas)
Peça 12 → Componente 8: Moving Border (useAnimationFrame)
Peça 13 → O catálogo de componentes (data/components.js com ?raw)
Peça 14 → A interface da vitrine: ComponentPicker, CodeBlock, ComponentDetails
Peça 15 → Juntando tudo no App (hash na URL + MotionConfig)
Peça 16 → O portfólio completo (PortfolioDemo)
Peça 17 → Deploy na Vercel
```

Árvore final:

```text
AceternityUI/
├── public/pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── ui/                         ← código ORIGINAL da Aceternity (convertido para JS)
│   │   │   ├── spotlight.jsx
│   │   │   ├── text-generate-effect.jsx
│   │   │   ├── typewriter-effect.jsx
│   │   │   ├── 3d-card.jsx
│   │   │   ├── card-hover-effect.jsx
│   │   │   ├── infinite-moving-cards.jsx
│   │   │   ├── floating-dock.jsx
│   │   │   └── moving-border.jsx
│   │   ├── demos/                      ← como USAR cada um (com as cores da PUC)
│   │   │   ├── SpotlightDemo.jsx ... MovingBorderDemo.jsx
│   │   │   └── PortfolioDemo.jsx
│   │   ├── PageLayout/                 ← moldura (CSS próprio)
│   │   ├── ComponentPicker/            ← botões de escolha
│   │   ├── CodeBlock/                  ← bloco de código com "Copiar"
│   │   └── ComponentDetails/           ← demonstração + código + props
│   ├── data/
│   │   ├── components.js               ← catálogo dos 9 itens
│   │   └── portfolio.jsx               ← textos e links do portfólio
│   ├── lib/utils.js                    ← função cn
│   ├── App.jsx
│   ├── index.css                       ← Tailwind + tema
│   └── main.jsx
├── index.html
├── jsconfig.json
├── vite.config.js
└── package.json
```

🤔 **Repare na divisão `ui/` × `demos/`.** A pasta `ui/` guarda o código da biblioteca **intocado**. A pasta `demos/` guarda o **seu** código, que usa esses componentes e os personaliza pelas props. Assim, se a Aceternity atualizar um componente, você troca o arquivo de `ui/` sem perder nada.

---

## Peça 1 — Criando o projeto do zero

```bash
npm create vite@latest AceternityUI -- --template react
cd AceternityUI
npm install
```

No `package.json`, troque o `"name"` para `"aceternity-ui-componentes"`. Agora instale as bibliotecas:

```bash
npm install motion clsx tailwind-merge @tabler/icons-react react-icons
npm install -D tailwindcss @tailwindcss/vite
```

| Pacote | Para que serve |
| --- | --- |
| `react`, `react-dom` | O React 19. |
| `motion` | Biblioteca de animação para React (o antigo **Framer Motion**). Importamos de `"motion/react"`. |
| `clsx` | Junta classes condicionalmente: `clsx("a", ativo && "b")`. |
| `tailwind-merge` | Resolve conflitos entre classes do Tailwind: `twMerge("p-4 p-8")` → `"p-8"`. |
| `@tabler/icons-react` | Ícones usados **dentro** do `FloatingDock` original. |
| `react-icons` | Ícones usados no **nosso** código (pacote `Tb...`, do Tabler, e outros). |
| `tailwindcss`, `@tailwindcss/vite` (dev) | O Tailwind CSS v4 e o plugin que o integra ao Vite. |
| `oxlint` (dev) | Verificador de código, já vem no template (`npm run lint`). |

Limpe o template: apague `src/App.css`, a pasta `src/assets/` e `public/vite.svg`. Crie `src/assets/images/` com `pucminas-logo.png` e coloque também uma cópia em `public/` (ela será o favicon).

No `index.html`: `lang="pt-BR"`, favicon `/pucminas-logo.png`, título `Aceternity UI - Componentes animados` e a fonte **Montserrat** do Google Fonts (pesos 400 a 700).

O `src/main.jsx` gerado já serve (ele desenha o `<App />` dentro da `<div id="root">`, em `<StrictMode>`). Deixe o `App.jsx` provisório:

```jsx
function App() {
  return <h1>Olá, Aceternity!</h1>;
}

export default App;
```

### ✅ Checkpoint 1

`npm run dev` e abra `http://localhost:5173`: aparece "Olá, Aceternity!".

---

## Peça 2 — Tailwind CSS v4

### 2.1 O que é o Tailwind?

Em vez de escrever CSS num arquivo separado, você aplica **classes pequenas e prontas** direto no JSX:

```jsx
<p className="mt-4 text-sm font-bold text-zinc-300">Olá</p>
```

`mt-4` = margem em cima, `text-sm` = fonte pequena, `font-bold` = negrito, `text-zinc-300` = cor cinza clara. Prefixos mudam quando a classe vale: `md:text-5xl` (só em telas médias ou maiores), `hover:...` (com o mouse em cima), `dark:...` (no modo escuro).

🤔 **Por que precisamos dele?** Todos os componentes da Aceternity são escritos com classes do Tailwind. Sem ele, eles apareceriam sem estilo nenhum.

### 2.2 Ligando o plugin no Vite

No `vite.config.js` (por enquanto):

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

### 2.3 O `index.css`, em quatro blocos

Apague tudo e comece com a importação. No Tailwind v4, **uma linha** traz tudo, inclusive um reset (chamado *preflight*):

```css
@import "tailwindcss";
```

**Bloco 2 — modo escuro por classe.** Os componentes têm duas aparências: clara (`text-black`) e escura (`dark:text-white`). Por padrão, o `dark:` segue o tema do sistema operacional. Queremos controlar nós mesmos:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Com isso, o `dark:` vale para tudo que estiver dentro de um elemento com `className="dark"`. Nossas demonstrações têm fundo escuro, então todas terão `dark` na tag de fora.

⚠️ **Erro comum:** esquecer essa linha. Quem usa o computador no modo claro veria **texto preto sobre fundo escuro** nas demonstrações.

**Bloco 3 — o tema.** Dentro de `@theme`, cada variável vira classes. `--color-puc` gera `bg-puc`, `text-puc`, `border-puc`...:

```css
@theme {
  --color-puc: #005380;
  --color-puc-deep: #00334f;
  --color-puc-mid: #0a6ea6;
  --color-puc-soft: #4fa8d8;
  --color-puc-ink: #001f30;
```

E duas animações que os componentes Spotlight e InfiniteMovingCards esperam encontrar (`--animate-spotlight` vira a classe `animate-spotlight`):

```css
  /* Spotlight: o feixe de luz entra pela diagonal */
  --animate-spotlight: spotlight 2s ease 0.75s 1 forwards;

  /* Infinite Moving Cards: a faixa anda até a metade e recomeça */
  --animate-scroll: scroll var(--animation-duration, 40s)
    var(--animation-direction, forwards) linear infinite;

  @keyframes spotlight {
    0% {
      opacity: 0;
      transform: translate(-72%, -62%) scale(0.5);
    }
    100% {
      opacity: 1;
      transform: translate(-50%, -40%) scale(1);
    }
  }

  @keyframes scroll {
    to {
      transform: translate(calc(-50% - 0.5rem));
    }
  }
}
```

Repare que a animação `scroll` lê `var(--animation-duration, 40s)`: o componente vai definir essa variável via JavaScript para mudar a velocidade (Peça 10).

**Bloco 4 — variáveis e estilos gerais, dentro de `@layer base`.** Defina as variáveis da paleta (`--brand`, `--brand-deep`, `--background`, `--foreground`, `--muted`, `--border`, `--surface`, `--surface-muted`, `--radius`) em `:root` e, depois:

```css
@layer base {
  body {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 4rem 2rem 6rem;
    font-family: "Montserrat", sans-serif;
    color: var(--foreground);
    background: var(--background); /* + dois radial-gradient, veja o arquivo final */
  }

  #root {
    display: flex;
    justify-content: center;
    width: 100%;
  }

  input, button, select, textarea {
    font-family: inherit;
  }
}
```

⚠️ **Erro comum (o mais traiçoeiro deste projeto):** no Tailwind v4, **todo CSS fora de um `@layer` vence as classes do Tailwind**. Se você colocar o reset clássico `* { margin: 0; padding: 0; }` solto no arquivo, ele apaga o `p-4`, `mt-6`, `gap-4` de **todos** os componentes, e eles ficam "grudados". Por isso: nada de reset próprio (o `@import` já traz um) e estilos gerais dentro de `@layer base`. Classes próprias (`.page-container`) podem ficar fora, porque não brigam com as do Tailwind.

Por fim, as regras responsivas (também em `@layer base`, reduzindo o `padding` do `body` em 700px e 400px) e um bloco de **acessibilidade**:

```css
@media (prefers-reduced-motion: reduce) {
  .animate-spotlight {
    animation: none;
    opacity: 1;
    transform: translate(-50%, -40%) scale(1);
  }

  .animate-scroll {
    animation: none;
  }
}
```

Quem marcou "reduzir movimento" no sistema operacional (pessoas com labirintite, enxaqueca, epilepsia...) vê o feixe já no lugar e a faixa parada.

### ✅ Checkpoint 2

Troque o `App.jsx` provisório por:

```jsx
function App() {
  return <h1 className="rounded-xl bg-puc p-6 text-3xl font-bold text-white">Olá, Tailwind!</h1>;
}
export default App;
```

Deve aparecer uma caixa azul PUC, arredondada, com texto branco grande. Se aparecer texto sem estilo, o plugin do Tailwind não está no `vite.config.js`.

---

## Peça 3 — O atalho `@/` e a função `cn`

### 3.1 O atalho `@/`

O código da Aceternity importa assim: `import { cn } from "@/lib/utils";`. O `@` é um **apelido** (alias) para a pasta `src/`. Sem ele, você teria que escrever `../../lib/utils` e contar os `../`.

Versão final do `vite.config.js`:

```js
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Permite importar com "@/..." (ex.: "@/lib/utils"), igual ao código do site da Aceternity
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
```

E, para o **VS Code** entender o atalho (e completar os caminhos), crie `jsconfig.json` na raiz:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

🤔 O `vite.config.js` ensina o **Vite** (quem roda o código); o `jsconfig.json` ensina o **editor**. São dois "alunos" diferentes, cada um precisa da sua lição.

### 3.2 A função `cn`

Crie `src/lib/utils.js`:

```js
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn("p-4 text-white", ativo && "bg-sky-600", "p-8") -> "text-white bg-sky-600 p-8"
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
```

Duas etapas:

1. `clsx` junta tudo e descarta o que for falso (`ativo && "bg-sky-600"` some se `ativo` for `false`).
2. `twMerge` resolve **conflitos**: entre `p-4` e `p-8`, a **última** vence.

Agora o ponto mais importante do projeto. Todo componente da Aceternity faz algo assim:

```jsx
<div className={cn("bg-slate-900 p-4", className)}>
```

As classes **dele** vêm primeiro; a sua prop `className` vem depois. Se você passar `className="bg-puc-deep"`, o `twMerge` descarta o `bg-slate-900` e **o seu azul vence**. É assim que vamos aplicar as cores da PUC **sem editar o código original**.

### ✅ Checkpoint 3

No `App.jsx`, importe `import { cn } from "@/lib/utils";` e faça `console.log(cn("p-4 text-white", false && "x", "p-8"));`. O console (F12) mostra `text-white p-8`. Se der erro "Failed to resolve import @/lib/utils", revise o alias no `vite.config.js` e reinicie o servidor.

---

## Peça 4 — A moldura da página

A página (card, botões, tabela) usa **CSS próprio**, igual aos outros projetos do repositório. Só os componentes da Aceternity usam Tailwind. Os dois convivem bem.

Crie `src/components/PageLayout/PageLayout.jsx`. Ele recebe por **props** um ícone, o nome do app, o título, a descrição e o conteúdo (**`children`**, tudo o que vai entre `<PageLayout>` e `</PageLayout>`):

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

- `icon: Icon` renomeia a prop com letra maiúscula, porque o JSX só entende `<Icon />` como componente se o nome começar com maiúscula.
- `{Icon && <Icon />}` só desenha o ícone se ele foi passado.

O `PageLayout.css` é só visual (card branco com sombra, faixa azul com gradiente, título, rodapé). Consulte o arquivo final. ⚠️ Como o reset do Tailwind zera o tamanho dos títulos (`h1`, `h2`), o CSS da moldura define esses tamanhos explicitamente.

No `App.jsx`:

```jsx
import { TbSparkles } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={TbSparkles}
      brand="Aceternity UI"
      title="Componentes animados para o seu portfólio"
      description="Oito componentes da Aceternity UI prontos para copiar, feitos com Tailwind CSS e Motion. Escolha um, teste na demonstração e leve o código para o seu projeto."
    >
      <p>Os componentes vêm aqui.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 4

Aparece o card com a faixa azul, a logo da PUC, as estrelinhas e "Aceternity UI", e o título.

---

## Peça 5 — Componente 1: Spotlight

### 5.1 Como se "instala" um componente da Aceternity

1. Abra a página do componente no site (ex.: [ui.aceternity.com/components/spotlight](https://ui.aceternity.com/components/spotlight)).
2. Copie o código (ou rode o comando `npx shadcn@latest add ...` que aparece na página, que faz a cópia para você).
3. Salve em `src/components/ui/`.

O site entrega **TypeScript** (`.tsx`). Neste projeto, os arquivos foram convertidos para **JavaScript** removendo **só os tipos** (por exemplo, `({ className, fill }: { className?: string; fill?: string })` vira `({ className, fill })`). A lógica e as classes ficam idênticas.

Coloque no topo de cada arquivo de `ui/` um comentário dizendo a origem:

```js
// Aceternity UI: código ORIGINAL de https://ui.aceternity.com/components/spotlight
// Convertido de TypeScript para JavaScript: só os tipos foram removidos.
// Para personalizar, prefira as props (className...) em vez de editar este arquivo.
```

> 💡 Você vai encontrar `"use client";` no topo de alguns arquivos. Isso é uma instrução do **Next.js**; no Vite ela é simplesmente ignorada. Pode deixar.

🤔 **Isso não é "copiar código pronto"?** É o jeito oficial de usar esta biblioteca, e é uma habilidade real do mercado: integrar código de terceiros, entender o que ele faz e personalizá-lo sem quebrá-lo. Por isso, a cada componente, vamos **ler** as partes importantes do código e entender o mecanismo.

### 5.2 Entendendo o `spotlight.jsx`

Crie `src/components/ui/spotlight.jsx` com o código do site. A parte que importa:

```jsx
export const Spotlight = ({ className, fill }) => {
  return (
    <svg
      className={cn(
        "animate-spotlight pointer-events-none absolute z-[1]  h-[169%] w-[138%] lg:w-[84%] opacity-0",
        className
      )}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 3787 2842"
      fill="none"
    >
      <g filter="url(#filter)">
        <ellipse ... fill={fill || "white"} fillOpacity="0.21"></ellipse>
      </g>
      {/* <defs> com um filtro feGaussianBlur que borra a elipse */}
    </svg>
  );
};
```

- É só um **SVG**: uma elipse gigante, inclinada e muito **borrada** (`feGaussianBlur`), o que parece um feixe de luz.
- `animate-spotlight` é a animação que **você** definiu no `@theme` (Peça 2). Ela começa com `opacity-0` e termina visível, deslizando.
- `absolute` significa que ele se posiciona em relação ao **pai**. Por isso o pai precisa de `relative` e `overflow-hidden`.
- `cn(..., className)`: a sua `className` controla a posição.

### 5.3 A demonstração

Crie `src/components/demos/SpotlightDemo.jsx`:

```jsx
import { Spotlight } from "@/components/ui/spotlight";

export default function SpotlightDemo() {
  return (
    <section className="dark relative flex h-[26rem] w-full overflow-hidden rounded-2xl bg-puc-ink antialiased md:items-center md:justify-center">
      {/* Grade quadriculada no fundo */}
      <div className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:40px_40px]" />

      <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="white" />
```

Classes novas para entender:

- `dark` liga o modo escuro (Peça 2) para tudo aqui dentro.
- `bg-puc-ink` é a cor do **seu** tema.
- `h-[26rem]`: colchetes permitem **valores livres** quando não existe uma classe pronta.
- `[background-image:...]`: colchetes também permitem **qualquer propriedade CSS**. Os `_` viram espaços. Essa linha desenha uma grade com dois gradientes de 1px.

O conteúdo por cima do feixe (`relative z-10` para ficar na frente):

```jsx
      <div className="relative z-10 mx-auto w-full max-w-3xl p-6 pt-20 md:pt-0">
        <h1 className="bg-gradient-to-b from-white to-puc-soft bg-clip-text text-center text-4xl font-bold text-transparent md:text-5xl">
          Ana Souza
          <br />
          Desenvolvedora front-end
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-center text-base text-zinc-300">
          Estudante de Engenharia de Software na PUC Minas. Crio interfaces em React com
          foco em acessibilidade e animação.
        </p>
      </div>
    </section>
  );
}
```

O título com gradiente usa um truque clássico: fundo em gradiente + `bg-clip-text` (o fundo só aparece dentro das letras) + `text-transparent`.

Para testar, troque temporariamente o `<p>` do `App.jsx` por `<SpotlightDemo />` (importando de `@/components/demos/SpotlightDemo`).

### ✅ Checkpoint 5

Ao recarregar a página, um feixe de luz entra pela diagonal sobre o fundo azul escuro quadriculado, atrás do nome "Ana Souza". Recarregue (F5) para ver de novo.

---

## Peça 6 — Componente 2: TextGenerateEffect

### 6.1 Motion em uma frase

O **Motion** troca tags comuns por versões animáveis: `<div>` vira `<motion.div>`, `<span>` vira `<motion.span>`. Elas aceitam props como `initial` (como começa), `animate` (para onde vai) e `transition` (como vai).

### 6.2 Entendendo o `text-generate-effect.jsx`

Crie o arquivo com o código do site. O coração dele:

```jsx
export const TextGenerateEffect = ({ words, className, filter = true, duration = 0.5 }) => {
  const [scope, animate] = useAnimate();
  let wordsArray = words.split(" ");
  useEffect(() => {
    animate(
      "span",
      { opacity: 1, filter: filter ? "blur(0px)" : "none" },
      { duration: duration ? duration : 1, delay: stagger(0.2) }
    );
  }, [scope.current]);
```

- `words.split(" ")` quebra a frase em palavras; cada uma vira um `<motion.span>` que começa com `opacity-0` e `blur(10px)`.
- `useAnimate()` devolve um `scope` (que você gruda num elemento com `ref={scope}`) e uma função `animate`.
- `animate("span", ...)` anima **todos os `<span>` dentro do scope**: opacidade para 1 e desfoque para 0.
- `stagger(0.2)` é o "efeito dominó": cada span começa 0,2 s depois do anterior.
- Tudo dentro de um **`useEffect`**, que roda **depois** de o componente aparecer na tela. (Ações com efeito colateral, como iniciar animações, buscar dados ou ligar timers, vão sempre no `useEffect`.)

### 6.3 A demonstração

```jsx
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";

const words =
  "Sou estudante de Engenharia de Software na PUC Minas e gosto de transformar ideias em interfaces que as pessoas têm vontade de usar.";

export default function TextGenerateDemo() {
  return (
    <section className="dark flex min-h-[20rem] items-center rounded-2xl bg-puc-ink p-8 md:p-12">
      <TextGenerateEffect words={words} />
    </section>
  );
}
```

Repare como é simples **usar**: uma string comum na prop `words`. Toda a complexidade fica escondida no componente.

### ✅ Checkpoint 6

Mostre `<TextGenerateDemo />` no `App.jsx`: as palavras aparecem uma de cada vez, saindo do desfoque, em branco (graças ao `dark`). Tire o `dark` da `<section>` para ver o texto ficar preto: é exatamente o problema que a linha `@custom-variant` resolve.

---

## Peça 7 — Componente 3: TypewriterEffect

Crie `src/components/ui/typewriter-effect.jsx` com o código do site. Ele exporta **dois** componentes: `TypewriterEffect` (letra por letra) e `TypewriterEffectSmooth` (revela a frase deslizando). Usaremos o primeiro.

O mecanismo:

```jsx
export const TypewriterEffect = ({ words, className, cursorClassName }) => {
  const wordsArray = words.map((word) => ({ ...word, text: word.text.split("") }));

  const [scope, animate] = useAnimate();
  const isInView = useInView(scope);
  useEffect(() => {
    if (isInView) {
      animate(
        "span",
        { display: "inline-block", opacity: 1, width: "fit-content" },
        { duration: 0.3, delay: stagger(0.1), ease: "easeInOut" }
      );
    }
  }, [isInView]);
```

- Cada palavra é um objeto `{ text, className? }`, e o texto é quebrado em **letras** com `split("")`.
- Cada letra é um `<motion.span>` que começa `hidden` (escondido) e `opacity-0`.
- **`useInView(scope)`** diz se o elemento está **visível na tela**. A digitação só começa quando você rola até ela. Ótimo numa página longa.
- O cursor é um `<motion.span>` com `transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}`: pisca para sempre, indo e voltando.
- Cada letra recebe `cn("dark:text-white text-black opacity-0 hidden", word.className)`: a `className` de cada palavra muda a cor dela.

A demonstração:

```jsx
import { TypewriterEffect } from "@/components/ui/typewriter-effect";

const words = [
  { text: "Eu" },
  { text: "crio" },
  { text: "sites" },
  { text: "com" },
  { text: "React.", className: "text-puc-soft dark:text-puc-soft" },
];

export default function TypewriterDemo() {
  return (
    <section className="dark flex min-h-[20rem] flex-col items-center justify-center gap-6 rounded-2xl bg-puc-ink p-8">
      <p className="text-sm text-zinc-300 md:text-base">Seu próximo projeto começa aqui</p>
      <TypewriterEffect words={words} cursorClassName="bg-puc-soft" />
    </section>
  );
}
```

⚠️ **Erro comum:** passar só `className: "text-puc-soft"` na palavra. Dentro do modo escuro, a classe `dark:text-white` do componente é mais específica e ganha. Por isso escrevemos **também** `dark:text-puc-soft`: o `twMerge` vê que as duas brigam e a sua (que vem depois) vence.

`cursorClassName="bg-puc-soft"` troca o `bg-blue-500` original do cursor pelo azul claro da PUC, de novo graças ao `cn`.

### ✅ Checkpoint 7

"Eu crio sites com **React.**" é digitado letra por letra, com "React." em azul claro e um cursor azul piscando.

---

## Peça 8 — Componente 4: Card 3D

### 8.1 O problema que o Context resolve

O card tem três peças: `CardContainer` (detecta o mouse), `CardBody` (o corpo) e vários `CardItem` (cada parte que "salta"). Os `CardItem` precisam saber se o mouse está em cima do **container**, mas podem estar vários níveis abaixo dele.

Passar essa informação de prop em prop seria chato (o famoso *prop drilling*). O **Context** do React resolve: o pai "transmite" um valor, e qualquer descendente "sintoniza".

🤔 **Analogia:** props são bilhetes passados de mão em mão na sala; Context é o alto-falante da escola.

### 8.2 Entendendo o `3d-card.jsx`

Crie o arquivo com o código do site. As partes principais:

```jsx
const MouseEnterContext = createContext(undefined);

export const CardContainer = ({ children, className, containerClassName }) => {
  const containerRef = useRef(null);
  const [isMouseEntered, setIsMouseEntered] = useState(false);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / 25;
    const y = (e.clientY - top - height / 2) / 25;
    containerRef.current.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`;
  };
```

- `useRef` dá acesso direto ao elemento da página (`containerRef.current`), como um `querySelector`.
- `getBoundingClientRect()` diz onde o card está. A conta calcula a distância do mouse até o **centro** do card e divide por 25 para virar um ângulo suave.
- Repare que o giro é aplicado direto no `style` do elemento, **sem** `setState`. 🤔 **Por quê?** O mouse se move dezenas de vezes por segundo; redesenhar o componente a cada movimento seria pesado. Mexer direto no DOM pela ref é bem mais rápido.

O container transmite o estado pelo Context, com `perspective` (a "distância da câmera", que dá a sensação de profundidade) e `transformStyle: "preserve-3d"` (os filhos vivem num espaço 3D de verdade):

```jsx
  return (
    <MouseEnterContext.Provider value={[isMouseEntered, setIsMouseEntered]}>
      <div className={cn("py-20 flex items-center justify-center", containerClassName)} style={{ perspective: "1000px" }}>
        <div ref={containerRef} onMouseEnter={...} onMouseMove={handleMouseMove} onMouseLeave={...}
             className={cn("flex items-center justify-center relative transition-all duration-200 ease-linear", className)}
             style={{ transformStyle: "preserve-3d" }}>
          {children}
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
```

Cada `CardItem` sintoniza o Context e, quando o mouse entra, se empurra para fora com `translateZ`:

```jsx
export const CardItem = ({ as: Tag = "div", children, className, translateZ = 0, /* ...outros */ ...rest }) => {
  const ref = useRef(null);
  const [isMouseEntered] = useMouseEnter();

  useEffect(() => {
    handleAnimations();
  }, [isMouseEntered]);
  // handleAnimations aplica translateZ(...) quando o mouse entra e zera quando sai
```

- `as: Tag = "div"` permite escolher a tag: `<CardItem as="a" href="...">` vira um link.
- `...rest` recolhe as props que sobraram (como `href`, `target`) e repassa para a tag.
- `useMouseEnter()` é um **hook personalizado** que lê o Context e dá erro claro se você usar um `CardItem` fora de um `CardContainer`.

### 8.3 A demonstração

```jsx
import { TbBrandGithub, TbPokeball } from "react-icons/tb";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";

export default function ThreeDCardDemo() {
  return (
    <section className="dark rounded-2xl bg-puc-ink">
      <CardContainer containerClassName="py-14">
        <CardBody className="group/card relative h-auto w-[18rem] rounded-xl border border-white/15 bg-puc-deep p-6 sm:w-[26rem]">
          <CardItem translateZ={50} className="text-xl font-bold text-white">
            Pokédex em React
          </CardItem>

          <CardItem as="p" translateZ={60} className="mt-2 max-w-sm text-sm text-zinc-300">
            Os 151 Pokémon da primeira geração, com busca, filtros e favoritos salvos no Supabase.
          </CardItem>
```

Continue com:

- um `CardItem translateZ={100}` contendo uma `div` com gradiente radial azul e o ícone `TbPokeball` grande no meio (a parte que mais "salta");
- uma linha final com dois `CardItem translateZ={20}`: o texto "React + Vite + Supabase" (`text-puc-soft`) e um link `as="a"` "Ver código" (com `target="_blank"` e `rel="noreferrer"`) apontando para o projeto Pokedex do repositório.

`containerClassName="py-14"` substitui o `py-20` original; `h-auto w-[18rem]` substitui o `h-96 w-96` original do `CardBody`. Personalização pelas props, de novo!

### ✅ Checkpoint 8

Passe o mouse devagar sobre o card: ele inclina seguindo o cursor e a imagem do Pokébola salta mais que o título. Tire o mouse: tudo volta ao plano.

---

## Peça 9 — Dados do portfólio + Componente 5: HoverEffect

### 9.1 Separar dados de componentes

Os próximos componentes recebem **listas**: projetos, depoimentos, links. Vamos guardá-las num arquivo só. Assim, no **seu** portfólio, você troca só esse arquivo.

Crie `src/data/portfolio.jsx` (`.jsx` porque vai conter ícones em JSX):

```jsx
import { TbBrandGithub, TbBrandInstagram, TbBrandLinkedin, TbBrandWhatsapp, TbMail } from "react-icons/tb";

const REPO =
  "https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/tree/main/PROJETOS/React";

// Usado no HoverEffect (Card Hover Effect)
export const projects = [
  {
    title: "Pokédex",
    description: "Os 151 Pokémon da primeira geração, com busca, filtros e favoritos no Supabase.",
    link: `${REPO}/Pokedex`,
  },
  {
    title: "GitHub API",
    description: "Painel com o perfil, os repositórios e as linguagens de qualquer usuário do GitHub.",
    link: `${REPO}/GitHubAPI`,
  },
  // ...e mais quatro: Spotify API, Mapbox, Currículo em PDF, Globo de habilidades
];
```

Os depoimentos (fictícios) para a faixa infinita:

```jsx
export const testimonials = [
  {
    quote: "A Ana organizou o front-end do nosso TCC inteiro. Os componentes ficaram tão limpos que reaproveitamos em outro projeto.",
    name: "Bruno Lima",
    title: "Colega de TCC",
  },
  // ...mais três (Carla Mendes, Diego Rocha, Elisa Prado)
];
```

E os links do dock. Repare que o ícone é um **elemento JSX** guardado dentro de um objeto:

```jsx
// Usado no FloatingDock (troque pelos SEUS links)
export const socialLinks = [
  { title: "GitHub", icon: <TbBrandGithub className="h-full w-full text-neutral-300" />, href: "https://github.com/" },
  { title: "LinkedIn", icon: <TbBrandLinkedin className="h-full w-full text-neutral-300" />, href: "https://www.linkedin.com/" },
  { title: "Instagram", icon: <TbBrandInstagram className="h-full w-full text-neutral-300" />, href: "https://www.instagram.com/" },
  { title: "WhatsApp", icon: <TbBrandWhatsapp className="h-full w-full text-neutral-300" />, href: "https://wa.me/" },
  { title: "E-mail", icon: <TbMail className="h-full w-full text-neutral-300" />, href: "mailto:ana.souza@email.com" },
];
```

### 9.2 Entendendo o `card-hover-effect.jsx`

Crie o arquivo com o código do site. O truque bonito está aqui:

```jsx
export const HoverEffect = ({ items, className }) => {
  let [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2  lg:grid-cols-3  py-10", className)}>
      {items.map((item, idx) => (
        <a href={item?.link} key={item?.link} className="relative group  block p-2 h-full w-full"
           onMouseEnter={() => setHoveredIndex(idx)} onMouseLeave={() => setHoveredIndex(null)}>
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-neutral-200 dark:bg-slate-800/[0.8] block  rounded-3xl"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.2 } }}
              />
            )}
          </AnimatePresence>
          <Card>...</Card>
        </a>
      ))}
    </div>
  );
};
```

- O **estado** `hoveredIndex` guarda qual card está sob o mouse.
- Só o card sob o mouse desenha o `<motion.span>` de fundo.
- **`layoutId="hoverBackground"`** é a mágica: quando um elemento com esse `layoutId` some de um lugar e outro com o **mesmo** `layoutId` aparece em outro, o Motion **anima a viagem** entre os dois. Por isso o fundo parece **deslizar** de um card para o vizinho.
- **`AnimatePresence`** permite animar a **saída** (`exit`). Sem ele, o React removeria o elemento na hora, sem animação.
- A grade muda de colunas conforme a tela: 1 (celular), 2 (`md:`), 3 (`lg:`).

⚠️ A `key` de cada card é o `link`. Não repita links na sua lista, ou o React vai confundir os cards.

### 9.3 A demonstração

```jsx
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { projects } from "@/data/portfolio";

export default function HoverEffectDemo() {
  return (
    <section className="dark rounded-2xl bg-puc-ink px-2 md:px-4">
      <HoverEffect items={projects} className="py-6" />
    </section>
  );
}
```

### ✅ Checkpoint 9

Uma grade com 6 cards pretos. Passe o mouse de um card para o vizinho: o fundo cinza-azulado **desliza** atrás deles. Estreite a janela: a grade vira 2 e depois 1 coluna.

---

## Peça 10 — Componente 6: InfiniteMovingCards

Crie o arquivo com o código do site. Como uma faixa "infinita" funciona?

```jsx
  useEffect(() => {
    addAnimation();
  }, []);
  const [start, setStart] = useState(false);
  function addAnimation() {
    if (containerRef.current && scrollerRef.current) {
      const scrollerContent = Array.from(scrollerRef.current.children);
      scrollerContent.forEach((item) => {
        const duplicatedItem = item.cloneNode(true);
        scrollerRef.current.appendChild(duplicatedItem);
      });
      getDirection();
      getSpeed();
      setStart(true);
    }
  }
```

1. Ao aparecer, o componente **duplica** todos os cards (`cloneNode`). Agora a lista é `A B C D A B C D`.
2. A animação `scroll` (que **você** definiu no `@theme`) move a faixa até **metade** do seu tamanho (`translate(calc(-50% - 0.5rem))`) e recomeça.
3. Como a segunda metade é igual à primeira, o recomeço é **invisível**. Parece infinito!

🤔 **Analogia:** é como a esteira de um caixa de supermercado: parece não ter fim, mas é um laço que volta ao início.

A velocidade e a direção entram como **variáveis CSS** definidas por JavaScript:

```jsx
  const getSpeed = () => {
    if (speed === "fast") containerRef.current.style.setProperty("--animation-duration", "20s");
    else if (speed === "normal") containerRef.current.style.setProperty("--animation-duration", "40s");
    else containerRef.current.style.setProperty("--animation-duration", "80s");
  };
```

E lembra que o `@theme` dizia `var(--animation-duration, 40s)`? É aqui que esse valor chega. Outras classes interessantes:

- `start && "animate-scroll"`: a animação só começa depois da duplicação.
- `pauseOnHover && "hover:[animation-play-state:paused]"`: pausa com o mouse em cima, para dar tempo de ler.
- `[mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)]`: as pontas da faixa somem suavemente.

A demonstração:

```jsx
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { testimonials } from "@/data/portfolio";

export default function InfiniteCardsDemo() {
  return (
    <section className="dark flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-puc-ink py-10 antialiased">
      <InfiniteMovingCards items={testimonials} direction="right" speed="slow" />
    </section>
  );
}
```

### ✅ Checkpoint 10

Uma faixa de depoimentos anda para a direita sem parar, com as bordas esmaecidas. Pare o mouse sobre um card: a faixa pausa. Se a faixa **não** se mexer, confira se o `@keyframes scroll` e o `--animate-scroll` estão dentro do `@theme`.

---

## Peça 11 — Componente 7: FloatingDock

Crie o arquivo com o código do site. Ele tem **duas versões**: `FloatingDockDesktop` (`hidden md:flex`, só em telas ≥ 768px) e `FloatingDockMobile` (`block md:hidden`, um botão que abre a lista).

### 11.1 Motion values: números que mudam sem redesenhar

O efeito do Dock do macOS (o ícone perto do mouse cresce) precisa recalcular tamanhos a cada pixel que o mouse anda. Se isso passasse por `useState`, o React redesenharia tudo dezenas de vezes por segundo. O Motion oferece **motion values**: valores que mudam e atualizam o estilo **direto**, sem redesenhar o componente.

```jsx
const FloatingDockDesktop = ({ items, className }) => {
  let mouseX = useMotionValue(Infinity);
  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn("mx-auto hidden h-16 items-end gap-4 rounded-2xl bg-gray-50 px-4 pb-3 md:flex dark:bg-neutral-900", className)}
    >
      {items.map((item) => (
        <IconContainer mouseX={mouseX} key={item.title} {...item} />
      ))}
    </motion.div>
  );
};
```

`mouseX` guarda a posição do mouse. `Infinity` quando o mouse sai = "muito longe de todos os ícones".

### 11.2 A cadeia de transformações de cada ícone

```jsx
function IconContainer({ mouseX, title, icon, href }) {
  let ref = useRef(null);

  let distance = useTransform(mouseX, (val) => {
    let bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  let widthTransform = useTransform(distance, [-150, 0, 150], [40, 80, 40]);
  // ...o mesmo para height e para o tamanho do ícone ([20, 40, 20])

  let width = useSpring(widthTransform, { mass: 0.1, stiffness: 150, damping: 12 });
```

Leia como uma linha de montagem:

1. `mouseX` → **distância** do mouse até o centro deste ícone.
2. `useTransform(distance, [-150, 0, 150], [40, 80, 40])` **mapeia** faixas: a 150px de distância → 40px de largura; em cima (0) → 80px; no meio do caminho, valores intermediários.
3. `useSpring` suaviza com física de **mola** (`stiffness` = rigidez, `damping` = amortecimento), para o crescimento não ser "duro".
4. `style={{ width, height }}` num `<motion.div>` aplica o resultado.

O balão com o título usa `AnimatePresence` + estado `hovered` (igual ao HoverEffect).

### 11.3 A demonstração

```jsx
import { FloatingDock } from "@/components/ui/floating-dock";
import { socialLinks } from "@/data/portfolio";

export default function FloatingDockDemo() {
  return (
    <section className="dark flex h-[18rem] w-full flex-col items-center justify-end gap-16 rounded-2xl bg-puc-ink pb-10">
      <p className="text-sm text-zinc-300">Passe o mouse pelos ícones</p>
      <FloatingDock items={socialLinks} desktopClassName="dark:bg-puc-deep" />
    </section>
  );
}
```

`desktopClassName="dark:bg-puc-deep"` troca o `dark:bg-neutral-900` original pelo azul da PUC.

### ✅ Checkpoint 11

Passe o mouse da esquerda para a direita: os ícones crescem como no Dock do macOS, com um balão do nome. Estreite a janela para menos de 768px: aparece um botão redondo que abre os ícones em coluna.

---

## Peça 12 — Componente 8: Moving Border

Crie `src/components/ui/moving-border.jsx` com o código do site. Ele exporta um componente chamado **`Button`** e um auxiliar `MovingBorder`.

Como um ponto de luz "corre" pela borda?

```jsx
export const MovingBorder = ({ children, duration = 3000, rx, ry, ...otherProps }) => {
  const pathRef = useRef();
  const progress = useMotionValue(0);

  useAnimationFrame((time) => {
    const length = pathRef.current?.getTotalLength();
    if (length) {
      const pxPerMillisecond = length / duration;
      progress.set((time * pxPerMillisecond) % length);
    }
  });

  const x = useTransform(progress, (val) => pathRef.current?.getPointAtLength(val).x);
  const y = useTransform(progress, (val) => pathRef.current?.getPointAtLength(val).y);

  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;
```

1. Um `<rect>` SVG invisível, com cantos arredondados, desenha o **caminho** da borda.
2. `useAnimationFrame` roda uma função a **cada quadro** da tela (~60 vezes por segundo), recebendo o tempo decorrido.
3. `getTotalLength()` mede o comprimento do caminho; `% length` faz o progresso dar a volta e recomeçar.
4. `getPointAtLength(val)` devolve as coordenadas **x, y** daquele ponto do caminho.
5. Uma `div` com um gradiente radial (o "ponto de luz") é movida para essas coordenadas.

No `Button`, essa luz fica **atrás** do miolo do botão, que tem 1px de folga (`p-[1px]`): só a fresta da borda deixa a luz aparecer.

A demonstração. Repare no `import ... as`:

```jsx
import { TbDownload, TbMessage } from "react-icons/tb";
import { Button as MovingBorderButton } from "@/components/ui/moving-border";

export default function MovingBorderDemo() {
  return (
    <section className="dark flex min-h-[18rem] flex-wrap items-center justify-center gap-8 rounded-2xl bg-puc-ink p-8">
      <MovingBorderButton
        borderRadius="1.75rem"
        borderClassName="bg-[radial-gradient(#4fa8d8_40%,transparent_60%)]"
        className="gap-2 border-puc-mid/40 bg-puc-deep/80 font-semibold"
      >
        <TbDownload aria-hidden="true" />
        Baixar currículo
      </MovingBorderButton>
```

E um segundo botão "Fale comigo" (ícone `TbMessage`), com `borderRadius="0.75rem"`, `duration={6000}` (volta mais lenta) e `containerClassName="h-14 w-48"`.

🤔 **Por que renomear para `MovingBorderButton`?** "Button" é um nome muito comum. Se o seu projeto já tiver outro `Button`, os dois brigariam. O `as` dá um apelido só neste arquivo.

`bg-puc-deep/80`: o `/80` é **80% de opacidade**. `border-puc-mid/40` idem.

### ✅ Checkpoint 12

Dois botões azuis com um ponto de luz azul-claro correndo pela borda; o segundo corre mais devagar.

---

## Peça 13 — O catálogo de componentes

Agora que os oito componentes existem, vamos criar a **vitrine**. Ela precisa de uma lista descrevendo cada item: nome, ícone, descrição, demonstração, código e props.

### 13.1 Importando o **texto** de um arquivo com `?raw`

No Vite, acrescentar `?raw` a um import entrega o **conteúdo do arquivo como string**:

```js
import spotlightDemoCode from "@/components/demos/SpotlightDemo.jsx?raw";
```

`spotlightDemoCode` agora é um texto com o código-fonte. 🤔 **Por que isso é genial?** O código mostrado na página é **sempre** o mesmo que está rodando. Se você editar a demonstração, o bloco de código se atualiza sozinho. Nada de copiar e colar código em dois lugares.

### 13.2 `src/data/components.js`

Comece pelos ícones (do pacote `react-icons/tb`) e pelos três grupos de imports:

```js
import {
  TbBorderOuter, TbBulb, TbCube3dSphere, TbCursorText, TbInfinity,
  TbKeyboard, TbLayoutBottombar, TbLayoutGrid, TbUserCircle,
} from "react-icons/tb";

// Demonstrações (o que aparece na tela)
import SpotlightDemo from "@/components/demos/SpotlightDemo";
import TextGenerateDemo from "@/components/demos/TextGenerateDemo";
// ...TypewriterDemo, ThreeDCardDemo, HoverEffectDemo, InfiniteCardsDemo,
//    FloatingDockDemo, MovingBorderDemo, PortfolioDemo

// "?raw" = o Vite entrega o CONTEÚDO do arquivo como texto.
import spotlightDemoCode from "@/components/demos/SpotlightDemo.jsx?raw";
// ...um para cada demo (9 no total)

import spotlightCode from "@/components/ui/spotlight.jsx?raw";
// ...um para cada arquivo de ui/ (8 no total)

const DOCS = "https://ui.aceternity.com/components";
```

Agora a lista. Cada item é um objeto com o **mesmo formato**:

```js
const COMPONENTS = [
  {
    id: "spotlight",
    label: "Spotlight",
    icon: TbBulb,
    name: "Spotlight",
    category: "Fundo",
    docs: `${DOCS}/spotlight`,
    description:
      "Um feixe de luz que entra na diagonal quando a página abre. Fica ótimo atrás do seu nome, no topo do portfólio.",
    tip: "Clique em Reiniciar animação para ver o feixe entrar de novo. O elemento pai precisa de relative e overflow-hidden.",
    Demo: SpotlightDemo,
    demoFile: "SpotlightDemo.jsx",
    demoCode: spotlightDemoCode,
    uiFile: "spotlight.jsx",
    uiCode: spotlightCode,
    deps: ["clsx", "tailwind-merge"],
    props: [
      ["className", "string", "Posição e tamanho do feixe, ex.: \"-top-40 left-0 md:left-60\""],
      ["fill", "string", "Cor da luz (padrão: \"white\")"],
    ],
  },
```

Campos que merecem atenção:

- `id` vai para o endereço da página (`#spotlight`), na Peça 15.
- `Demo` (com **D maiúsculo**) guarda o **componente** em si, para ser desenhado depois como `<Demo />`.
- `props` é uma lista de **trios** `[nome, tipo, descrição]` para a tabela.

Siga o mesmo formato para os outros sete. Os `id`s usados no projeto são: `spotlight`, `texto`, `digitacao`, `card-3d`, `projetos`, `depoimentos`, `dock`, `borda`. Os rótulos (`label`) são: Spotlight, Texto que surge, Digitação, Card 3D, Grade de projetos, Faixa infinita, Dock de links e Borda animada. Para as descrições, dicas e props de cada um, use o que você aprendeu nas Peças 5 a 12 (e confira o arquivo final no repositório).

O nono item, o portfólio completo, **não tem** `uiFile`/`uiCode` (ele não é um componente da biblioteca) e tem `props: []`:

```js
  {
    id: "portfolio",
    label: "Portfólio completo",
    icon: TbUserCircle,
    name: "Exemplo de portfólio",
    category: "Tudo junto",
    docs: "https://ui.aceternity.com/components",
    description: "Sete componentes juntos numa página de portfólio: ...",
    tip: "Os textos e links vêm de src/data/portfolio.jsx. No seu portfólio, troque só esse arquivo.",
    Demo: PortfolioDemo,
    demoFile: "PortfolioDemo.jsx",
    demoCode: portfolioDemoCode,
    deps: ["motion", "@tabler/icons-react", "react-icons", "clsx", "tailwind-merge"],
    props: [],
  },
];

export default COMPONENTS;
```

> 💡 O `PortfolioDemo` só será escrito na Peça 16. Por enquanto, crie `src/components/demos/PortfolioDemo.jsx` provisório: `export default function PortfolioDemo() { return <p>Em breve</p>; }`.

### ✅ Checkpoint 13

No `App.jsx`, importe `COMPONENTS` e faça `console.log(COMPONENTS[0].demoCode);`. O console mostra o **texto** do `SpotlightDemo.jsx`. Apague o teste.

---

## Peça 14 — A interface da vitrine

### 14.1 `ComponentPicker`: os botões de escolha

Um **componente controlado**: ele não guarda estado; recebe o valor atual (`value`) e avisa quando muda (`onChange`). Quem guarda o estado é o pai (o `App`).

```jsx
import "./ComponentPicker.css";

const ComponentPicker = ({ items, value, onChange }) => (
  <div className="component-picker" role="radiogroup" aria-label="Escolha o componente">
    {items.map(({ id, label, icon: Icon }) => {
      const active = id === value;

      return (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={active}
          className={`component-pill${active ? " is-active" : ""}`}
          onClick={() => onChange(id)}
        >
          <Icon aria-hidden="true" />
          {label}
        </button>
      );
    })}
  </div>
);

export default ComponentPicker;
```

- `role="radiogroup"` + `role="radio"` + `aria-checked` dizem aos leitores de tela que é uma escolha única.
- O `ComponentPicker.css` cria "pílulas" arredondadas (`.component-pill`) que ficam azuis com `.is-active`. CSS próprio, sem Tailwind.

### 14.2 `CodeBlock`: código com botão "Copiar"

```jsx
import { useEffect, useState } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import "./CodeBlock.css";

const CodeBlock = ({ code, title }) => {
  const [copied, setCopied] = useState(false);

  // Volta o botão para "Copiar" depois de 2 segundos
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
```

- `navigator.clipboard.writeText` copia para a área de transferência. Ela devolve uma **Promise**, por isso `async`/`await`.
- O `useEffect` observa `copied`: quando vira `true`, liga um timer de 2 s. A função de **limpeza** (`return () => clearTimeout(timer)`) cancela o timer se o componente sumir antes, evitando atualizar um componente que já não existe.

O desenho: uma barra com o título e o botão, e o código num `<pre><code>`:

```jsx
  return (
    <div className="code-block">
      <div className="code-block-bar">
        <span>{title}</span>
        <button type="button" className="code-block-copy" onClick={copy}>
          {copied ? <TbCheck aria-hidden="true" /> : <TbCopy aria-hidden="true" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
```

O `CodeBlock.css` dá fundo escuro, fonte monoespaçada e `max-height: 32rem; overflow: auto;` para códigos longos rolarem dentro do bloco.

### 14.3 `ComponentDetails`: tudo sobre o componente escolhido

Recebe um item do catálogo e **desestrutura** todos os campos:

```jsx
import { useState } from "react";
import { TbClick, TbExternalLink, TbRefresh } from "react-icons/tb";
import CodeBlock from "../CodeBlock/CodeBlock";
import "./ComponentDetails.css";

const ComponentDetails = ({ component }) => {
  const { icon: Icon, name, category, docs, description, tip, Demo, demoFile, demoCode, uiFile, uiCode, deps, props } = component;

  // Mudar a key desmonta e monta a demonstração de novo = a animação recomeça
  const [replay, setReplay] = useState(0);
```

O cabeçalho (ícone, nome, "Aceternity UI / categoria", link para a documentação), a descrição e a dica:

```jsx
  return (
    <article className="component-details">
      <header className="component-details-header">
        <span className="component-details-icon">
          <Icon aria-hidden="true" />
        </span>
        <div className="component-details-title">
          <h2>{name}</h2>
          <p>Aceternity UI / {category}</p>
        </div>
        <a className="component-details-docs" href={docs} target="_blank" rel="noreferrer">
          Ver no ui.aceternity.com
          <TbExternalLink aria-hidden="true" />
        </a>
      </header>

      <p className="component-details-description">{description}</p>

      <p className="component-details-tip">
        <TbClick aria-hidden="true" />
        {tip}
      </p>
```

Agora o **truque da `key`**, uma das ideias mais úteis do React:

```jsx
      <div className="component-details-heading">
        <h3>Demonstração</h3>
        <button type="button" className="component-details-replay" onClick={() => setReplay((count) => count + 1)}>
          <TbRefresh aria-hidden="true" />
          Reiniciar animação
        </button>
      </div>

      <div className="component-details-stage">
        <Demo key={replay} />
      </div>
```

🤔 **Por que isso reinicia a animação?** A `key` é a "identidade" de um componente para o React. Quando a `key` muda (0 → 1 → 2...), o React entende que é um componente **novo**: joga o antigo fora e monta outro do zero. Montar do zero = todas as animações de entrada rodam de novo. Sem escrever uma linha de lógica de "reiniciar"!

Repare também em `<Demo />`: como `Demo` é uma variável com o componente (começa com maiúscula), dá para desenhá-lo como uma tag.

O código, a origem e as dependências:

```jsx
      <h3>Como usar</h3>
      <CodeBlock title={`src/components/demos/${demoFile}`} code={demoCode} />

      {uiCode && (
        <details className="component-details-source">
          <summary>
            Código do componente <code>src/components/ui/{uiFile}</code>
          </summary>
          <CodeBlock title={`src/components/ui/${uiFile}`} code={uiCode} />
        </details>
      )}

      <p className="component-details-deps">
        Precisa de:{" "}
        {deps.map((dep) => (
          <code key={dep}>{dep}</code>
        ))}
      </p>
```

`<details>`/`<summary>` é HTML puro: um bloco que abre e fecha ao clicar, sem nenhum JavaScript.

Por fim, a tabela de props, só se houver props. Cada linha **desestrutura o trio** direto no parâmetro do `map`:

```jsx
      {props.length > 0 && (
        <>
          <h3>Props</h3>
          <div className="component-details-table">
            <table>
              <thead>
                <tr><th>Prop</th><th>Tipo</th><th>O que faz</th></tr>
              </thead>
              <tbody>
                {props.map(([prop, type, info]) => (
                  <tr key={prop}>
                    <td><code>{prop}</code></td>
                    <td><code>{type}</code></td>
                    <td>{info}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </article>
  );
};

export default ComponentDetails;
```

O `ComponentDetails.css` estiliza cabeçalho, dica, palco da demonstração, `<details>`, dependências e a tabela (com rolagem horizontal no celular). Consulte o arquivo final.

---

## Peça 15 — Juntando tudo no App

Versão final do `App.jsx`. Os imports:

```jsx
import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { TbSparkles } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";
import ComponentPicker from "./components/ComponentPicker/ComponentPicker";
import ComponentDetails from "./components/ComponentDetails/ComponentDetails";
import COMPONENTS from "./data/components";
```

### 15.1 O componente escolhido vem do endereço

Queremos que `http://localhost:5173/#card-3d` abra direto no Card 3D (para poder compartilhar o link):

```jsx
// Lê o componente do endereço (ex.: http://localhost:5173/#card-3d)
const componentFromHash = () => {
  const id = window.location.hash.slice(1);
  return COMPONENTS.some((component) => component.id === id) ? id : COMPONENTS[0].id;
};
```

`hash.slice(1)` tira o `#`. Se o id não existir, cai no primeiro componente.

```jsx
function App() {
  const [componentId, setComponentId] = useState(componentFromHash);

  const component = COMPONENTS.find(({ id }) => id === componentId);
```

Repare: `useState(componentFromHash)`, **sem** parênteses. Passamos a **função**, e o React só a executa na primeira vez (inicialização preguiçosa).

E `component` não é um estado: é **derivado** de `componentId`. Guardar os dois em estados seria redundante (e arriscado: eles poderiam ficar dessincronizados).

### 15.2 Dois efeitos para manter endereço e estado em sincronia

```jsx
  // Mantém o #componente no endereço, para poder compartilhar o link
  useEffect(() => {
    window.history.replaceState(null, "", `#${componentId}`);
  }, [componentId]);

  // Se o usuário trocar o # na barra de endereço, troca o componente
  useEffect(() => {
    const onHash = () => setComponentId(componentFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
```

- O primeiro: estado → endereço. `replaceState` troca o endereço **sem** recarregar a página e sem encher o histórico do botão "Voltar".
- O segundo: endereço → estado. Ouve o evento `hashchange` e, na limpeza, **remove** o ouvinte (senão ele se acumularia).

### 15.3 O desenho

```jsx
  return (
    // reducedMotion="user": quem pediu "menos movimento" no sistema vê as animações do Motion desligadas
    <MotionConfig reducedMotion="user">
      <PageLayout
        icon={TbSparkles}
        brand="Aceternity UI"
        title="Componentes animados para o seu portfólio"
        description="Oito componentes da Aceternity UI prontos para copiar, feitos com Tailwind CSS e Motion. Escolha um, teste na demonstração e leve o código para o seu projeto."
      >
        <ComponentPicker items={COMPONENTS} value={componentId} onChange={setComponentId} />
        {/* key: trocar de componente = desmonta o antigo e monta o novo do zero */}
        <ComponentDetails key={component.id} component={component} />
      </PageLayout>
    </MotionConfig>
  );
}

export default App;
```

- **`MotionConfig reducedMotion="user"`** envolve tudo e faz o Motion respeitar a preferência de "reduzir movimento" do sistema. Junto com o `@media (prefers-reduced-motion)` do CSS (Peça 2), cobrimos as animações do Motion **e** as do Tailwind.
- `key={component.id}` no `ComponentDetails`: o mesmo truque da Peça 14. Trocar de componente desmonta o antigo, o que também **zera o contador `replay`**. Sem a `key`, o React reaproveitaria o `ComponentDetails` e o `replay` do componente anterior continuaria lá.
- Passar `setComponentId` direto como `onChange` funciona porque o picker chama `onChange(id)`.

### ✅ Checkpoint 15

- Aparecem as 9 pílulas. Clique em cada uma: a demonstração, o código, as dependências e a tabela de props mudam.
- O endereço muda para `#card-3d`, `#dock`... Copie um endereço, abra numa aba nova: ela abre direto naquele componente.
- Clique **Reiniciar animação** no Spotlight: o feixe entra de novo.
- Clique **Copiar**: o botão vira "Copiado" por 2 s.
- No sistema operacional, ative "reduzir movimento" (Windows: Configurações → Acessibilidade → Efeitos visuais → Efeitos de animação; macOS: Acessibilidade → Tela → Reduzir movimento) e recarregue: as animações param.

---

## Peça 16 — O portfólio completo

Agora o prêmio: sete componentes juntos numa página de portfólio. Substitua o `PortfolioDemo.jsx` provisório:

```jsx
import { TbDownload } from "react-icons/tb";
import { Spotlight } from "@/components/ui/spotlight";
import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { Button as MovingBorderButton } from "@/components/ui/moving-border";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { FloatingDock } from "@/components/ui/floating-dock";
import { projects, socialLinks, testimonials } from "@/data/portfolio";

const name = [
  { text: "Ana" },
  { text: "Souza", className: "text-puc-soft dark:text-puc-soft" },
];

const bio =
  "Desenvolvedora front-end em formação na PUC Minas. Gosto de React, de acessibilidade e de animação com propósito.";
```

O componente tem quatro seções, todas dentro de uma `div` com `dark overflow-hidden rounded-2xl bg-puc-ink text-white`:

**1. Apresentação** — Spotlight + Typewriter + Text Generate + Moving Border:

```jsx
      <section className="relative flex min-h-[30rem] flex-col items-center justify-center overflow-hidden px-6 py-16">
        {/* a mesma grade quadriculada da Peça 5 */}
        <Spotlight className="-top-40 left-0 md:-top-20 md:left-40" fill="white" />

        <p className="relative z-10 text-sm text-zinc-300">Olá, eu sou a</p>
        <TypewriterEffect words={name} className="relative z-10 mt-2" cursorClassName="bg-puc-soft" />
        <TextGenerateEffect words={bio} className="relative z-10 mx-auto max-w-xl text-center font-normal" />
        <MovingBorderButton
          borderRadius="1.75rem"
          containerClassName="relative z-10 mt-10 h-14 w-52"
          borderClassName="bg-[radial-gradient(#4fa8d8_40%,transparent_60%)]"
          className="gap-2 border-puc-mid/40 bg-puc-deep/80 font-semibold"
        >
          <TbDownload aria-hidden="true" />
          Baixar currículo
        </MovingBorderButton>
      </section>
```

Repare em `font-normal` no `TextGenerateEffect`: o componente usa `font-bold` por padrão, e o `cn` deixa a sua classe vencer. E `relative z-10` em todos os textos para ficarem na frente do feixe.

**2. Projetos** — um `<section className="px-2 py-10 md:px-6">` com `<h2>Projetos</h2>` e `<HoverEffect items={projects.slice(0, 3)} className="py-4" />` (só os 3 primeiros).

**3. Depoimentos** — `<h2>O que dizem sobre mim</h2>` e `<InfiniteMovingCards items={testimonials} speed="slow" className="mt-4" />`.

**4. Contato** — um `<footer>` com borda em cima (`border-t border-white/10`), o texto "Vamos conversar?" e `<FloatingDock items={socialLinks} desktopClassName="dark:bg-puc-deep" />`.

🤔 **Viu o que aconteceu?** Os componentes de `ui/` são os mesmos de antes, sem nenhuma alteração. Só mudamos **props**. E os textos vêm de `portfolio.jsx`. Para fazer o **seu** portfólio, troque os dados e pronto.

### ✅ Checkpoint 16

Clique na pílula **Portfólio completo**: aparece uma página escura com o feixe, "Olá, eu sou a **Ana Souza**" sendo digitado, a bio surgindo do desfoque, o botão com borda animada, três projetos com fundo deslizante, a faixa de depoimentos e o dock no rodapé.

---

## Peça 17 — Deploy na Vercel

O projeto é **só estático** (sem API, sem variáveis de ambiente).

1. Teste o build: `npm run build` e `npm run preview` (abre em `http://localhost:4173`).
2. Suba para o GitHub.
3. Em [vercel.com/new](https://vercel.com/new), importe o repositório (preset **Vite**) e clique em **Deploy**.

### ✅ Checkpoint 17

O endereço `https://seu-projeto.vercel.app/#portfolio` abre direto no portfólio, inclusive no celular (onde o dock vira o botão redondo).

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sem erros no terminal nem no console.
- [ ] Nenhum CSS solto (fora de `@layer`) apagando os espaçamentos dos componentes.
- [ ] Os imports com `@/` funcionam e o VS Code completa os caminhos.
- [ ] As 8 demonstrações + o portfólio funcionam; textos em branco (modo escuro por classe).
- [ ] As cores da PUC vêm **pelas props**; os arquivos de `ui/` estão iguais aos do site (só sem tipos).
- [ ] O bloco "Como usar" mostra exatamente o código da demonstração (`?raw`).
- [ ] **Reiniciar animação** e a troca de componente reiniciam as animações (truque da `key`).
- [ ] O endereço `#id` abre o componente certo e muda ao clicar nas pílulas.
- [ ] Com "reduzir movimento" ligado no sistema, nada se mexe.
- [ ] Abaixo de 768px, o dock vira um botão e a grade de projetos vira uma coluna.

---

## 🚀 Desafios para ir além

1. **Um nono componente:** escolha outro componente gratuito no site da Aceternity (ex.: *Background Beams* ou *Lamp Effect*), siga o mesmo caminho (`ui/` + `demos/` + item no catálogo) e veja-o aparecer na vitrine.
2. **Seu portfólio de verdade:** troque os dados de `portfolio.jsx` pelos seus (projetos, links, uma frase sua) e publique.
3. **TypewriterEffectSmooth:** crie uma demonstração para a segunda versão do efeito de digitação, que já está no arquivo.
4. **Modo claro:** adicione um botão que liga e desliga a classe `dark` das demonstrações e veja a aparência clara original dos componentes.
5. **Destaque de sintaxe:** use uma biblioteca como `prism-react-renderer` no `CodeBlock` para colorir o código.
6. **Busca:** adicione um campo que filtra as pílulas do `ComponentPicker` pelo nome ou pela categoria.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente / props / children** | Função que desenha um pedaço de tela; dados que ela recebe; o conteúdo entre as tags. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **`useEffect`** | Roda algo depois de desenhar (animação, timer, ouvinte), com limpeza opcional. |
| **`useRef`** | Acesso direto a um elemento da página, sem redesenhar. |
| **Context** | "Alto-falante" que passa um valor do pai para qualquer descendente. |
| **`key`** | Identidade de um componente; trocar a key = montar um novo do zero. |
| **Componente controlado** | Recebe o valor e avisa mudanças (`value` + `onChange`); quem guarda o estado é o pai. |
| **Tailwind CSS** | Classes utilitárias aplicadas direto no JSX (`p-4`, `text-white`, `md:...`, `dark:...`). |
| **`@theme`** | Bloco do Tailwind v4 onde variáveis viram classes (`--color-puc` → `bg-puc`). |
| **`@layer base`** | Camada de estilos gerais que **não** vence as classes do Tailwind. |
| **`cn` / `twMerge`** | Junta classes e resolve conflitos; a última classe vence. |
| **Alias `@/`** | Atalho de importação para a pasta `src/`. |
| **`?raw`** | Sufixo do Vite que importa o conteúdo de um arquivo como texto. |
| **Motion** | Biblioteca de animação: `motion.div`, `animate`, `AnimatePresence`, `layoutId`... |
| **Motion value** | Valor animável que atualiza o estilo sem redesenhar o componente. |
| **`prefers-reduced-motion`** | Preferência do sistema para reduzir animações (acessibilidade). |

### Referências oficiais

- Aceternity UI: [ui.aceternity.com/components](https://ui.aceternity.com/components) (confira os termos de uso antes de usar num projeto comercial)
- Tailwind CSS v4: [tailwindcss.com/docs](https://tailwindcss.com/docs) · com Vite: [tailwindcss.com/docs/installation/using-vite](https://tailwindcss.com/docs/installation/using-vite) · modo escuro: [tailwindcss.com/docs/dark-mode](https://tailwindcss.com/docs/dark-mode)
- Motion para React: [motion.dev/docs/react](https://motion.dev/docs/react)
- React: [react.dev](https://react.dev/) (veja "Passing Data Deeply with Context" e "Preserving and Resetting State")
- Vite: [vite.dev](https://vite.dev/) · alias: [vite.dev/config/shared-options#resolve-alias](https://vite.dev/config/shared-options#resolve-alias) · `?raw`: [vite.dev/guide/assets#importing-asset-as-string](https://vite.dev/guide/assets#importing-asset-as-string)
- clsx: [github.com/lukeed/clsx](https://github.com/lukeed/clsx) · tailwind-merge: [github.com/dcastil/tailwind-merge](https://github.com/dcastil/tailwind-merge)
- MDN, prefers-reduced-motion: [developer.mozilla.org/docs/Web/CSS/@media/prefers-reduced-motion](https://developer.mozilla.org/docs/Web/CSS/@media/prefers-reduced-motion)

Bom trabalho! Se cada checkpoint passou, sua vitrine é igual à desta pasta, e você sabe não só **usar** os componentes da Aceternity, mas **explicar** como cada um funciona por dentro. 🧱✨
