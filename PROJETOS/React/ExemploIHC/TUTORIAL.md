# 🧱 Tutorial: construindo o ExemploIHC passo a passo

> Você vai construir, do zero, um **sistema de reserva de recursos audiovisuais** da PUC Minas (data show, microfone, caixa de som...) em **React + Vite**, aplicando boas práticas de **Interação Humano-Computador**: design system, acessibilidade (WCAG), formulários que ajudam o usuário, tema escuro, controle de tamanho de fonte e navegação pensada para o celular.

Pense neste projeto como uma caixa de **peças de LEGO**. Você não vai receber o castelo pronto: vai encaixar **uma peça de cada vez**, conferindo a cada passo se ela ficou firme. No final, terá exatamente o projeto que está nesta pasta — e, mais importante, vai entender **por que** cada peça está onde está.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar. É digitando que os conceitos entram na cabeça. Quando travar, compare com o arquivo final do repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e entender a estrutura de pastas.
- O que são **componentes**, **props**, **estado (`useState`)** e **efeitos (`useEffect`)**.
- Criar **rotas** com o **React Router** (várias "páginas" numa SPA) e guardar filtros na URL.
- Montar um **design system**: tokens de cor, fonte e espaçamento em **variáveis CSS**, e componentes reutilizáveis (`Button`, `Campo`, `Alerta`...).
- Fazer uma interface **acessível**: HTML semântico, foco visível, "pular para o conteúdo", `aria-live`, `<dialog>` nativo, nada que dependa só de cor.
- Criar **hooks personalizados** (`usePaginaTitulo`, `useRascunho`, `useAvisoAoSair`).
- Compartilhar dados entre componentes com **Context** (sistema de avisos com "Desfazer").
- Simular um back-end com **`localStorage`** e **Promises** (`async/await`).
- Publicar o site na **Vercel**.

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | Rodar o Vite e o npm | <https://nodejs.org> — confira com `node -v` |
| **VS Code** (ou outro editor) | Escrever o código | <https://code.visualstudio.com> |
| Navegador moderno (Chrome, Edge, Firefox) | Testar e usar o DevTools | — |
| Conta no **GitHub** e na **Vercel** (opcional) | Publicar o projeto no final | <https://github.com> e <https://vercel.com> |

Este projeto **não usa nenhuma chave de API** nem back-end: todos os dados ficam no navegador. 🎉

Conhecimentos esperados: HTML, CSS e JavaScript básico (variáveis, funções, arrays, `map`/`filter`, objetos). React você aprende aqui.

---

## 🗺️ Mapa das peças

Esta é a ordem em que você vai encaixar as peças:

```
Peça 1  ── Projeto Vite + index.html acessível
Peça 2  ── Tokens do design system (index.css)
Peça 3  ── Utilitários: storage.js e datas.js
Peça 4  ── Dados de exemplo e "back-end" simulado (seed + services + appConfig)
Peça 5  ── Rotas e Layout (React Router, Outlet, "pular para o conteúdo")
Peça 6  ── Cabeçalho, menu mobile, tema escuro e tamanho da fonte
Peça 7  ── Título da página, foco no h1, trilha (Breadcrumb) e CabecalhoPagina
Peça 8  ── Componente Button + página Início
Peça 9  ── Página Recursos: filtros na URL, Skeleton e Estado vazio
Peça 10 ── Alerta, Toast e o Context de avisos
Peça 11 ── Formulários acessíveis: Campo, validação, ResumoErros, Diálogo → Cadastrar recurso
Peça 12 ── Formulário em etapas com rascunho salvo → Reservar recurso
Peça 13 ── Tabela com Confirmar / Rejeitar / Desfazer → Confirmar reservas
Peça 14 ── Detalhes da reserva (com impressão) e página 404
Peça 15 ── Rodapé com "Restaurar dados de exemplo"
Peça 16 ── Guia de estilo e Boas práticas (documentação viva)
Peça 17 ── Lint, capturas de tela e documentos de IHC
Peça 18 ── Deploy na Vercel
```

E esta é a **árvore de pastas final** (sem `node_modules`):

```
ExemploIHC/
├── docs/                         ← artefatos de IHC (design thinking, HTA/GOMS, requisitos, acessibilidade)
├── public/favicon.png
├── scripts/screenshots.mjs       ← gera capturas de tela com Playwright
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/               ← um componente por pasta: Componente.jsx + Componente.css
│   │   ├── Alerta/  Breadcrumb/  Button/  CabecalhoPagina/  Campo/
│   │   ├── ControleFonte/  DialogoConfirmacao/  EstadoVazio/  Footer/
│   │   ├── Header/  Layout/  MenuMobile/  ResumoErros/  Skeleton/
│   │   └── StatusBadge/  Stepper/  ThemeToggle/  Toast/
│   ├── config/   appConfig.js  boasPraticas.js  designSystem.js
│   ├── context/  ToastProvider.jsx  toastContext.js
│   ├── data/     seed.js
│   ├── hooks/    useAvisoAoSair.js  usePaginaTitulo.js  useRascunho.js
│   ├── pages/    BoasPraticas/ CadastroRecurso/ ConfirmarReservas/ DetalhesReserva/
│   │             GuiaEstilo/ Home/ NaoEncontrada/ NovaReserva/ Recursos/
│   ├── services/ recursoService.js  reservaService.js
│   ├── utils/    contraste.js  datas.js  icones.js  storage.js  validacao.js
│   ├── App.jsx   index.css   main.jsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

🤔 **Por que uma pasta por componente?** Cada componente leva junto o seu CSS. Quando você precisar mexer no botão, tudo o que diz respeito a ele está em `components/Button/`. É como guardar cada peça de LEGO no seu próprio saquinho.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o projeto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end muito rápido: ele monta um servidor local que recarrega a página a cada vez que você salva um arquivo.

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest ExemploIHC -- --template react
cd ExemploIHC
npm install
```

- `npm create vite@latest` baixa o criador de projetos do Vite.
- `--template react` escolhe o modelo React com JavaScript (sem TypeScript).
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

Agora instale as duas bibliotecas extras que o projeto usa:

```bash
npm install react-router-dom react-icons
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | O próprio React e a parte que desenha na página (já vêm no template) |
| `react-router-dom` | **Rotas**: várias "páginas" (`/recursos`, `/reservar`...) sem recarregar o site |
| `react-icons` | Ícones prontos como componentes. Vamos usar só a família **Feather** (`react-icons/fi`), para ter traço uniforme |
| `vite` + `@vitejs/plugin-react` | Servidor de desenvolvimento e build (já vêm no template) |
| `oxlint` | "Corretor ortográfico" do código: aponta erros comuns (já vem no template atual do Vite) |

Ao final, o `package.json` deve ter algo assim (as versões podem ser um pouco mais novas):

```json
"dependencies": {
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-icons": "^5.5.0",
  "react-router-dom": "^7.18.4"
}
```

Mais tarde (Peça 17) vamos adicionar o `playwright` e o script `screenshots`. O `vite.config.js` fica como o template criou:

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
```

### 1.2 Limpar o template

O template vem com um contador de exemplo. Apague:

- `src/App.css`
- `src/assets/react.svg` e `public/vite.svg`
- todo o conteúdo de `src/index.css` (deixe o arquivo vazio, vamos preenchê-lo na Peça 2)

Crie as pastas vazias que vamos usar: `src/components`, `src/config`, `src/context`, `src/data`, `src/hooks`, `src/pages`, `src/services`, `src/utils` e `src/assets/images`.

Coloque o logo da PUC (versão branca) em `src/assets/images/pucminas-logo.png` e um `favicon.png` em `public/` (pegue os do repositório ou use imagens suas).

Substitua o `src/App.jsx` por algo mínimo, só para testar:

```jsx
export default function App() {
  return <h1>Recursos Audiovisuais</h1>;
}
```

### 1.3 Um `index.html` pensado para pessoas

O `index.html` é a única página HTML de verdade do site. O React "injeta" tudo dentro da `<div id="root">`. Vamos caprichar nele:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/favicon.png" />
    <!-- Sem "maximum-scale" nem "user-scalable=no": o usuário precisa poder dar zoom -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Sistema de reserva de recursos audiovisuais com boas práticas de IHC." />
    <meta name="theme-color" content="#005380" />
    <title>Recursos Audiovisuais - PUC Minas</title>
```

- `lang="pt-BR"`: o leitor de tela pronuncia o texto com sotaque de português. Sem isso, ele lê "reserva" como se fosse inglês!
- O `viewport` **não** bloqueia o zoom. Bloquear o zoom é uma das falhas de acessibilidade mais comuns (WCAG 1.4.4).
- `theme-color` pinta a barra do navegador no celular com o azul PUC.

Logo abaixo, ainda no `<head>`, um pequeno script que roda **antes** da página aparecer:

```html
    <script>
      try {
        const tema = localStorage.getItem("ihc-tema");
        if (tema === "light" || tema === "dark") document.documentElement.dataset.theme = tema;
        const fonte = localStorage.getItem("ihc-fonte");
        if (fonte) document.documentElement.style.fontSize = fonte + "%";
      } catch {}
    </script>
```

🤔 **Por que assim?** Se a pessoa escolheu tema escuro, e só aplicássemos isso depois que o React carregasse, a página "piscaria" branca por um instante. Esse script lê a escolha salva e marca o `<html>` com `data-theme="dark"` imediatamente. O `try/catch` evita erro em navegação privada, onde o `localStorage` pode estar bloqueado.

Por fim, a fonte **Montserrat** do Google Fonts e o corpo da página:

```html
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet" />
  </head>
  <body>
    <noscript>Este sistema precisa do JavaScript ativado para funcionar.</noscript>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver só o título **"Recursos Audiovisuais"** na fonte padrão. A aba mostra o título e o favicon. Peça encaixada!

---

## Peça 2 — Os tokens do design system (`index.css`)

Um **design system** é um "manual de LEGO" da interface: quais cores, tamanhos de fonte, espaçamentos e componentes existem, e quando usar cada um. A primeira camada dele são os **tokens**: valores com nome.

Em vez de espalhar `#005380` em 40 arquivos, criamos uma **variável CSS** `--brand: #005380` e usamos `var(--brand)` em todo lugar. Mudou a cor da marca? Muda em **um** lugar só.

> **Regra do projeto:** nenhum componente usa cor, tamanho ou espaçamento "solto". Tudo vem de uma variável deste arquivo.

### 2.1 Reset

Abra `src/index.css` e comece zerando margens e usando `box-sizing: border-box` (assim, `width` inclui padding e borda — muito mais previsível):

```css
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
```

### 2.2 Cores com a regra 60-30-10

```css
:root {
  color-scheme: light;

  /* Cores da marca PUC Minas (30% da interface) */
  --brand: #005380;
  --brand-deep: #00334f;
  --brand-mid: #0a6ea6;
  --brand-soft: #4fa8d8;
  --brand-tint: #e6f0f6;
  --on-brand: #ffffff;

  /* Faixa do cabeçalho: azul PUC fixo (não clareia no tema escuro) */
  --chrome: #005380;
  --chrome-deep: #00334f;
  --on-chrome: #ffffff;

  /* Destaque (10%): só para a ação principal de cada tela */
  --accent: #f2a900;
  --accent-hover: #d99700;
  --on-accent: #1b1b1b;

  /* Neutras (60%): fundo, superfícies e texto */
  --background: #f5f7f9;
  --surface: #ffffff;
  --surface-2: #eef2f5;
  --foreground: #14202b;
  --muted: #4b5b6b;
  --border: #d3dbe3;
  --border-strong: #8796a5;
  --placeholder: #6b7a89;
```

A **regra 60-30-10** diz: 60% da tela em cores neutras, 30% na cor da marca e 10% numa cor de destaque. O âmbar (`--accent`) será usado **apenas** no botão da ação principal de cada tela. Se tudo fosse âmbar, nada se destacaria.

Repare nos pares `--brand` / `--on-brand`: "on" é a cor do texto que vai **em cima** daquele fundo. Isso garante contraste.

Continue dentro do mesmo `:root` com as **cores semânticas** (cor com significado):

```css
  --success: #1e7a3c;   --success-bg: #e8f5ec;   --success-border: #a8d5b6;
  --error: #b42318;     --error-bg: #fdecea;     --error-border: #f3b4ae;
  --warning: #7a5000;   --warning-bg: #fff4d6;   --warning-border: #f0cf7a;
  --info: #005380;      --info-bg: #e6f0f6;      --info-border: #a9cbe0;

  /* Foco visível: anel duplo funciona em qualquer fundo */
  --focus-ring: 0 0 0 3px var(--surface), 0 0 0 6px var(--brand-mid);
```

### 2.3 Tipografia, espaçamento e formas

```css
  --font-family: "Montserrat", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;

  /* Escala modular 1.25 em rem, base 16px */
  --text-xs: 0.8rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.563rem;
  --text-2xl: 1.953rem;
  --text-3xl: 2.441rem;

  --leading-tight: 1.2;
  --leading-normal: 1.5;

  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;

  --measure: 70ch;  /* ~70 caracteres por linha */

  /* Grid de 8 pontos */
  --space-1: 0.25rem;  /* 4px */
  --space-2: 0.5rem;   /* 8px */
  --space-3: 1rem;     /* 16px */
  --space-4: 1.5rem;   /* 24px */
  --space-5: 2rem;     /* 32px */
  --space-6: 3rem;     /* 48px */
  --space-7: 4rem;     /* 64px */

  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-pill: 999px;

  --shadow-1: 0 1px 2px rgba(0, 51, 79, 0.08);
  --shadow-2: 0 2px 4px rgba(0, 51, 79, 0.06), 0 12px 28px -8px rgba(0, 51, 79, 0.18);

  --touch-target: 44px;   /* altura mínima de botões e campos */

  --duration: 160ms;
  --ease: cubic-bezier(0.2, 0, 0, 1);

  --header-height: 64px;
  --mobile-nav-height: 64px;
  --content-width: 72rem;
}
```

🤔 **Por que `rem` e não `px`?** `1rem` = o tamanho da fonte do `<html>`. Na Peça 6 vamos criar um botão **A+** que muda esse tamanho; como tudo está em `rem`, textos, espaçamentos e botões crescem **juntos**. Com `px`, só o que você mudasse manualmente cresceria.

🤔 **Por que 44px?** É o tamanho mínimo confortável para um dedo acertar um botão no celular (WCAG 2.5.8).

### 2.4 Tema escuro

O tema escuro **redefine as mesmas variáveis** com outros valores. Os componentes não mudam nada: continuam usando `var(--surface)`, que agora vale outra cor.

```css
/* 1) Sistema operacional em modo escuro e o usuário não forçou o claro */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
    --brand: #4fa8d8;
    --on-brand: #06131b;
    --chrome: #0b2433;
    --background: #0e1820;
    --surface: #15232e;
    --foreground: #e7eef4;
    --muted: #a9b8c6;
    --error: #ff9b91;
    /* ...redefina as demais cores (brand-*, surface-2, border*, success*, warning*, info*, shadow*) */
  }
}

/* 2) O usuário escolheu o tema escuro no botão */
:root[data-theme="dark"] {
  color-scheme: dark;
  --brand: #4fa8d8;
  /* ...mesmos valores do bloco acima */
}
```

Os valores exatos do tema escuro estão no `src/index.css` do repositório — copie-os de lá. O importante é o **mecanismo**: duas regras, uma para quando o sistema está escuro e outra para quando o usuário clicou no botão.

⚠️ **Erro comum:** usar o mesmo azul `#005380` no fundo escuro. Ele quase some! Por isso o `--brand` do tema escuro é o azul clareado `#4fa8d8`.

### 2.5 Estilos base, foco e utilitários

Agora os elementos HTML em si (resuma do arquivo final; os pontos importantes são estes):

```css
html {
  font-size: 100%;           /* respeita a fonte escolhida no navegador */
  scroll-behavior: smooth;
}

body {
  font-family: var(--font-family);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  color: var(--foreground);
  background: var(--background);
}

/* Links sublinhados: a convenção de link não depende só da cor */
a { color: var(--brand); text-decoration: underline; }
```

O **foco visível** é obrigatório para quem navega pelo teclado (tecla Tab):

```css
:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
  border-radius: var(--radius-sm);
}

/* Títulos recebem foco por código a cada troca de página, sem precisar do anel */
[tabindex="-1"]:focus {
  outline: none;
  box-shadow: none;
}
```

⚠️ **Erro comum:** escrever `*:focus { outline: none; }` "porque fica feio". Isso deixa quem usa teclado completamente perdido. Use `:focus-visible`: o anel aparece no teclado e não aparece no clique do mouse.

A classe `.sr-only` ("screen reader only") esconde algo **visualmente**, mas mantém para o leitor de tela. Vamos usá-la o tempo todo:

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.muted { color: var(--muted); }
.stack > * + * { margin-top: var(--space-3); }
```

Para fechar o arquivo, respeite quem pede **menos movimento** e prepare a **impressão**:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

@media print {
  .no-print { display: none !important; }
  body { background: #fff; color: #000; }
}
```

Tudo que tiver a classe `no-print` (menu, rodapé, botões) some quando o usuário imprimir.

### ✅ Checkpoint 2

O `main.jsx` do template já importa `./index.css`. Salve e veja o navegador: o título agora está na fonte **Montserrat**, sobre um fundo cinza bem clarinho. Mude o sistema operacional para modo escuro: o fundo deve escurecer sozinho.

---

## Peça 3 — Utilitários: `storage.js` e `datas.js`

Utilitários são funções pequenas, sem interface, que várias partes do app usam.

### 3.1 `src/utils/storage.js`

O `localStorage` é uma "gaveta" do navegador que guarda textos entre visitas. Mas ele pode **lançar erro** (navegação privada, armazenamento cheio). Então embrulhamos tudo em `try/catch` e usamos um prefixo `ihc-` para não misturar com dados de outros sites no `localhost`:

```js
const PREFIXO = "ihc-";

export function lerJSON(chave, padrao) {
  try {
    const valor = localStorage.getItem(PREFIXO + chave);
    return valor === null ? padrao : JSON.parse(valor);
  } catch {
    return padrao;
  }
}

export function salvarJSON(chave, valor) {
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
  } catch {
    // sem armazenamento: o dado vale só nesta visita
  }
}
```

- `localStorage` só guarda **texto**. Por isso `JSON.stringify` (objeto → texto) ao salvar e `JSON.parse` (texto → objeto) ao ler.
- `padrao` é o valor devolvido quando ainda não há nada salvo.

Complete o arquivo com mais três funções no mesmo estilo: `remover(chave)` (usa `removeItem`), `lerTexto(chave)` (devolve o texto puro ou `null`) e `salvarTexto(chave, valor)` (salva sem JSON). Elas serão usadas pelo tema e pelo tamanho da fonte — repare que as chaves `ihc-tema` e `ihc-fonte` batem com o script do `index.html`.

### 3.2 `src/utils/datas.js`

O input `type="date"` trabalha com datas no formato ISO (`2026-12-02`), mas o usuário brasileiro lê `02/12/2026`. Falar a língua do usuário é a heurística nº 2 de Nielsen.

```js
export function hojeISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function formatarData(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}
```

⚠️ **Erro comum:** usar `new Date().toISOString().slice(0, 10)` direto. O `toISOString` usa o fuso UTC; às 22h em Brasília já é "amanhã" em UTC! Por isso descontamos o `getTimezoneOffset()`.

Crie também `formatarDataLonga(iso)`, que usa `toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })` para gerar algo como "quarta-feira, 2 de dezembro".

### ✅ Checkpoint 3

Nada muda na tela ainda (são funções sem interface). Se quiser testar, importe `formatarData` no `App.jsx` e mostre `{formatarData("2026-12-02")}`: deve aparecer `02/12/2026`.

---

## Peça 4 — Dados de exemplo e "back-end" simulado

### 4.1 `src/data/seed.js`

"Seed" (semente) são os dados iniciais. O domínio vem do estudo de caso da disciplina:

```js
export const UNIDADES = ["Coração Eucarístico", "Praça da Liberdade", "São Gabriel", "Barreiro", "Contagem", "Betim"];

export const CATEGORIAS = ["Áudio", "Visual"];

// Tipo de recurso -> categoria (para filtrar o select "Tipo" pela categoria)
export const TIPOS = [
  { nome: "Data Show", categoria: "Visual" },
  { nome: "Retroprojetor", categoria: "Visual" },
  { nome: "Televisão", categoria: "Visual" },
  { nome: "Televisão e DVD", categoria: "Visual" },
  { nome: "Aparelho de Som", categoria: "Áudio" },
  { nome: "Caixa Amplificada", categoria: "Áudio" },
  { nome: "Microfone", categoria: "Áudio" },
];
```

Depois, a lista `RECURSOS`. Cada recurso tem este formato:

```js
export const RECURSOS = [
  { codigo: "DS-CE-001", nome: "Data Show Epson PowerLite", unidade: "Coração Eucarístico",
    categoria: "Visual", tipo: "Data Show", observacoes: "Acompanha cabo HDMI de 5 m." },
  // ...mais 8 recursos (veja o arquivo final)
];
```

E a lista `RESERVAS`, onde `status` pode ser `"pendente"`, `"confirmada"` ou `"rejeitada"`:

```js
export const RESERVAS = [
  { id: "R-1024", aluno: "Ismael Ferreira", matricula: "712345", codigoRecurso: "TV-PL-001",
    data: "2026-12-02", inicio: "19:00", fim: "20:40",
    motivo: "Apresentação do trabalho interdisciplinar de IHC.",
    status: "pendente", solicitadaEm: "2026-11-23" },
  // ...mais 4 reservas (veja o arquivo final)
];
```

Repare que `codigoRecurso` aponta para o `codigo` de um recurso: é como uma "chave estrangeira" de banco de dados.

### 4.2 `src/config/appConfig.js`

Tudo o que é configuração central fica aqui. O **menu** é definido **uma única vez** e usado tanto no cabeçalho do computador quanto na barra inferior do celular — mesma ordem, mesmos nomes, mesmos ícones (consistência, heurística nº 4).

```js
import { FiBookOpen, FiCalendar, FiCheckSquare, FiHome, FiLayers, FiMonitor } from "react-icons/fi";

export const APP = {
  nome: "Recursos Audiovisuais",
  instituicao: "PUC Minas",
  disciplina: "Interação Humano-Computador",
};

// emMobile: aparece na barra inferior do celular (máx. 5 itens)
export const MENU = [
  { rota: "/", rotulo: "Início", icone: FiHome, emMobile: true },
  { rota: "/recursos", rotulo: "Recursos", icone: FiMonitor, emMobile: true },
  { rota: "/reservar", rotulo: "Reservar", icone: FiCalendar, emMobile: true },
  { rota: "/reservas", rotulo: "Confirmar reservas", rotuloCurto: "Aprovar", icone: FiCheckSquare, emMobile: true },
  { rota: "/guia-de-estilo", rotulo: "Guia de estilo", icone: FiLayers, emMobile: false },
  { rota: "/boas-praticas", rotulo: "Boas práticas", icone: FiBookOpen, emMobile: false },
];

export const LATENCIA_SIMULADA_MS = 450;
export const DURACAO_TOAST_MS = 8000;
```

Repare: `icone: FiHome` guarda o **componente** do ícone (sem os `< />`), não um ícone desenhado. Quem usar o menu decide onde desenhá-lo.

### 4.3 Os serviços: um back-end de mentirinha

Num sistema real, os dados viriam de um servidor pela internet, e isso **demora**. Para treinar os estados de carregamento, vamos simular essa demora com uma **Promise**.

> **Promise** é a "promessa" de um valor que chegará no futuro. Com `async/await`, você escreve código assíncrono como se fosse linha a linha: `await esperar()` pausa a função até a promessa se cumprir.

Crie `src/services/recursoService.js`:

```js
import { LATENCIA_SIMULADA_MS } from "../config/appConfig";
import { RECURSOS } from "../data/seed";
import { lerJSON, salvarJSON } from "../utils/storage";

const CHAVE = "recursos";
const esperar = () => new Promise((r) => setTimeout(r, LATENCIA_SIMULADA_MS));

function todos() {
  return lerJSON(CHAVE, RECURSOS);   // se nada foi salvo ainda, usa o seed
}

export async function listarRecursos() {
  await esperar();
  return todos();
}

export function buscarRecurso(codigo) {
  return todos().find((r) => r.codigo === codigo) ?? null;
}

export function codigosCadastrados() {
  return todos().map((r) => r.codigo.toUpperCase());
}
```

E as funções que **alteram** dados:

```js
export async function cadastrarRecurso(dados) {
  await esperar();
  const recurso = {
    ...dados,
    codigo: dados.codigo.trim().toUpperCase(),
    nome: dados.nome.trim(),
    observacoes: dados.observacoes.trim(),
  };
  salvarJSON(CHAVE, [recurso, ...todos()]);
  return recurso;
}

export function restaurarRecursosIniciais() {
  salvarJSON(CHAVE, RECURSOS);
}
```

- `...dados` (spread) copia todas as propriedades de `dados` para o novo objeto; depois sobrescrevemos as que precisam de limpeza.
- `[recurso, ...todos()]` cria uma nova lista com o recurso novo **no começo**.

Agora `src/services/reservaService.js`, no mesmo molde (`CHAVE = "reservas"`, `todas()`, `listarReservas()`, `buscarReserva(id)`, `restaurarReservasIniciais()`). Duas funções merecem atenção:

```js
export async function criarReserva(dados) {
  await esperar();
  const lista = todas();
  const maiorNumero = Math.max(1000, ...lista.map((r) => Number(r.id.split("-")[1])));
  const reserva = {
    ...dados,
    aluno: dados.aluno.trim(),
    motivo: dados.motivo.trim(),
    id: `R-${maiorNumero + 1}`,
    status: "pendente",
    solicitadaEm: hojeISO(),
  };
  salvarJSON(CHAVE, [reserva, ...lista]);
  return reserva;
}
```

O protocolo novo é o maior número existente + 1 (`R-1028`, `R-1029`...).

```js
// Retorna o status anterior, para permitir "Desfazer"
export function alterarStatus(id, status) {
  const lista = todas();
  const anterior = lista.find((r) => r.id === id)?.status;
  salvarJSON(CHAVE, lista.map((r) => (r.id === id ? { ...r, status } : r)));
  return anterior;
}
```

🤔 **Por que devolver o status anterior?** Na Peça 13, depois de confirmar uma reserva, vamos mostrar um botão **Desfazer**. Para desfazer, precisamos saber qual era o status antes.

🤔 **Por que separar em "services"?** As páginas não sabem (nem precisam saber) que os dados estão no `localStorage`. Se um dia houver uma API de verdade, você troca só o conteúdo destes dois arquivos por `fetch(...)`, e as telas continuam iguais.

### ✅ Checkpoint 4

Ainda sem mudança visual. Para testar, no `App.jsx` faça um teste rápido e depois apague:

```jsx
import { listarRecursos } from "./services/recursoService";
listarRecursos().then((lista) => console.log(lista));
```

Abra o console do navegador (F12): depois de meio segundo, aparece a lista com 9 recursos.

---

## Peça 5 — Rotas e Layout

### 5.1 O que é uma rota?

Numa **SPA** (Single Page Application) existe um único HTML. Quando você clica em "Recursos", o React Router troca o **componente** exibido e muda a URL para `/recursos`, **sem recarregar a página**. Cada par "endereço → componente" é uma **rota**.

### 5.2 Componente: a peça básica do React

Um **componente** é uma função JavaScript que devolve um pedaço de interface escrito em **JSX** (um HTML dentro do JS). O nome começa com letra maiúscula:

```jsx
function Saudacao() {
  return <p>Olá!</p>;
}
// usa-se como uma tag: <Saudacao />
```

No JSX, `class` vira `className` e `for` vira `htmlFor` (porque `class` e `for` são palavras reservadas do JS). Valores JavaScript entram entre chaves: `<p>{nome}</p>`.

### 5.3 Páginas provisórias

Crie uma pasta por página em `src/pages/` e, por enquanto, um componente simples em cada uma. Exemplo `src/pages/Home/Home.jsx`:

```jsx
export default function Home() {
  return <h1>Início</h1>;
}
```

Faça o mesmo para `Recursos`, `CadastroRecurso`, `NovaReserva`, `ConfirmarReservas`, `DetalhesReserva`, `GuiaEstilo`, `BoasPraticas` e `NaoEncontrada`. Vamos substituí-las peça por peça.

### 5.4 `main.jsx`: ligando o roteador

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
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

O `BrowserRouter` "abraça" o app inteiro para que qualquer componente lá dentro possa usar rotas e links. (Na Peça 10 vamos colocar também o `ToastProvider` aqui.)

O `StrictMode` é um modo de desenvolvimento que roda alguns códigos **duas vezes** de propósito para revelar bugs. Não se assuste se um `console.log` aparecer duplicado.

### 5.5 `App.jsx`: a tabela de rotas

```jsx
import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import Home from "./pages/Home/Home";
// ...importe as outras 8 páginas
```

```jsx
export default function App() {
  return (
    <>
      <RolarParaTopo />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="recursos" element={<Recursos />} />
          <Route path="recursos/novo" element={<CadastroRecurso />} />
          <Route path="reservar" element={<NovaReserva />} />
          <Route path="reservas" element={<ConfirmarReservas />} />
          <Route path="reservas/:id" element={<DetalhesReserva />} />
          <Route path="guia-de-estilo" element={<GuiaEstilo />} />
          <Route path="boas-praticas" element={<BoasPraticas />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </>
  );
}
```

- A rota "pai" `<Route element={<Layout />}>` não tem `path`: ela envolve todas as outras. Assim, cabeçalho e rodapé aparecem em todas as páginas.
- `index` é a rota da raiz `/`.
- `:id` é um **parâmetro**: `/reservas/R-1024` abre `DetalhesReserva` com `id = "R-1024"`.
- `*` pega qualquer endereço que não existe (página 404).
- `<>...</>` é um **Fragment**: agrupa elementos sem criar uma `<div>` extra.

E o pequeno componente que rola a página para o topo a cada troca de rota (numa SPA isso não acontece sozinho):

```jsx
function RolarParaTopo() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
```

> **`useEffect`** executa um código **depois** que o componente aparece na tela, e de novo sempre que algum valor da lista de dependências (`[pathname, hash]`) mudar. É o lugar de efeitos colaterais: rolar a página, buscar dados, mexer no `document`, timers...

### 5.6 `components/Layout/Layout.jsx`

```jsx
import { Outlet } from "react-router-dom";
import "./Layout.css";

export default function Layout() {
  return (
    <>
      <a href="#conteudo" className="pular-link">
        Pular para o conteúdo
      </a>
      {/* <Header /> entra na Peça 6 */}
      <main id="conteudo" className="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
      {/* <Footer /> e <MenuMobile /> entram depois */}
    </>
  );
}
```

- `<Outlet />` é o "buraco" onde a página da rota atual é encaixada.
- `<main>`, e depois `<header>`, `<nav>` e `<footer>`, são **HTML semântico**: o leitor de tela lista essas regiões e permite pular entre elas.
- O link **"Pular para o conteúdo"** é o primeiro item que recebe foco com Tab. Quem usa teclado não precisa atravessar o menu inteiro em toda página.

Em `Layout.css`, esconda o link para cima da tela e mostre-o só quando focado:

```css
.pular-link {
  position: absolute;
  z-index: 100;
  top: var(--space-2);
  left: var(--space-2);
  padding: var(--space-2) var(--space-3);
  color: var(--on-accent);
  font-weight: var(--weight-bold);
  background: var(--accent);
  border-radius: var(--radius-sm);
  transform: translateY(-200%);
}

.pular-link:focus { transform: none; }

.conteudo {
  width: min(var(--content-width), 100% - 2 * var(--space-4));
  margin-inline: auto;
  padding-top: var(--space-5);
}
```

⚠️ **Erro comum:** esconder o "pular" com `display: none`. Aí ele nunca recebe foco! Por isso o empurramos para fora da tela com `transform`.

### ✅ Checkpoint 5

Visite `/`, `/recursos`, `/reservas/R-1024` e `/qualquer-coisa`: cada uma mostra o título da página provisória correspondente. Recarregue a página e aperte **Tab**: aparece o botão âmbar "Pular para o conteúdo" no canto.

---

## Peça 6 — Cabeçalho, menu mobile, tema e tamanho da fonte

### 6.1 Props: passando informação para um componente

**Props** são os "parâmetros" de um componente, passados como atributos: `<Saudacao nome="Ana" />`. O componente recebe um objeto e geralmente o "desmonta" (destructuring):

```jsx
function Saudacao({ nome }) {
  return <p>Olá, {nome}!</p>;
}
```

### 6.2 Estado: a memória do componente

**Estado** é um valor que o componente lembra e que, quando muda, faz o React **redesenhar** o componente. Cria-se com `useState`:

```jsx
const [contador, setContador] = useState(0);
// contador → valor atual; setContador(novo) → muda e redesenha
```

⚠️ **Erro comum:** mudar uma variável comum (`let x = 0; x++`) e esperar que a tela atualize. Só `setAlgo(...)` avisa o React que precisa redesenhar.

### 6.3 `ControleFonte`: A− / 100% / A+

Jakob Nielsen recomenda **permitir que o usuário altere o tamanho da fonte**. Como todo o CSS está em `rem`, basta mudar o `font-size` do `<html>`:

```jsx
import { useState } from "react";
import { salvarTexto } from "../../utils/storage";

const NIVEIS = [87.5, 100, 112.5, 125, 150];

function nivelInicial() {
  const atual = parseFloat(document.documentElement.style.fontSize) || 100;
  const i = NIVEIS.indexOf(atual);
  return i === -1 ? 1 : i;
}

export default function ControleFonte() {
  const [indice, setIndice] = useState(nivelInicial);

  function aplicar(novo) {
    const valor = NIVEIS[novo];
    document.documentElement.style.fontSize = `${valor}%`;
    salvarTexto("fonte", String(valor));
    setIndice(novo);
  }
```

- `useState(nivelInicial)` (passando a **função**, sem parênteses) faz o React chamá-la só na primeira vez. O valor inicial vem do que o script do `index.html` já aplicou.

O JSX tem três botões dentro de um grupo:

```jsx
  return (
    <div className="controle-fonte" role="group" aria-label="Tamanho do texto">
      <button
        type="button"
        className="ferramenta"
        onClick={() => aplicar(indice - 1)}
        disabled={indice === 0}
        aria-label="Diminuir o texto"
        title="Diminuir o texto"
      >
        <span aria-hidden="true" className="fonte-menor">A−</span>
      </button>
      {/* botão do meio: onClick={() => aplicar(1)}, mostra {NIVEIS[indice]}% e volta ao padrão */}
      {/* botão A+: aplicar(indice + 1), disabled no último nível */}
    </div>
  );
}
```

🤔 **Por que `aria-label` + `aria-hidden`?** Um leitor de tela leria "A menos". O `aria-label="Diminuir o texto"` dá um nome compreensível ao botão, e o `aria-hidden="true"` no `<span>` esconde o "A−" do leitor.

### 6.4 `ThemeToggle`: tema claro/escuro

```jsx
import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import { lerTexto, salvarTexto } from "../../utils/storage";

const sistemaEscuro = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

function temaInicial() {
  const salvo = document.documentElement.dataset.theme; // aplicado pelo index.html
  if (salvo === "light" || salvo === "dark") return salvo;
  return sistemaEscuro() ? "dark" : "light";
}

export default function ThemeToggle() {
  const [tema, setTema] = useState(temaInicial);
  const escuro = tema === "dark";

  function alternar() {
    const novo = escuro ? "light" : "dark";
    document.documentElement.dataset.theme = novo;
    salvarTexto("tema", novo);
    setTema(novo);
  }
```

Lembra que o tema escuro do CSS reage a `[data-theme="dark"]`? É exatamente esse atributo que `alternar` muda.

Agora, um efeito que acompanha o sistema operacional **enquanto** a pessoa não escolheu nada:

```jsx
  useEffect(() => {
    const midia = window.matchMedia("(prefers-color-scheme: dark)");
    const aoMudar = (e) => {
      if (!lerTexto("tema")) setTema(e.matches ? "dark" : "light");
    };
    midia.addEventListener("change", aoMudar);
    return () => midia.removeEventListener("change", aoMudar);
  }, []);
```

- A lista vazia `[]` significa "rode só uma vez, quando o componente aparecer".
- A função devolvida pelo `useEffect` é a **limpeza**: roda quando o componente sai da tela, removendo o "ouvinte". Sem isso, ouvintes se acumulariam.

O botão:

```jsx
  return (
    <button type="button" className="ferramenta" onClick={alternar}
      aria-pressed={escuro} title={escuro ? "Usar tema claro" : "Usar tema escuro"}>
      {escuro ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
      <span className="ferramenta-texto">Tema escuro</span>
    </button>
  );
}
```

`aria-pressed` transforma o botão num **interruptor**: o leitor de tela anuncia "Tema escuro, botão, pressionado".

### 6.5 `Header`

```jsx
import { Link, NavLink } from "react-router-dom";
import logo from "../../assets/images/pucminas-logo.png";
import { APP, MENU } from "../../config/appConfig";
import ControleFonte from "../ControleFonte/ControleFonte";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import "./Header.css";
```

Importar uma imagem (`import logo from ...`) faz o Vite cuidar do caminho final dela no build.

```jsx
export default function Header() {
  return (
    <header className="header no-print">
      <div className="header-faixa">
        <div className="header-interno">
          <Link to="/" className="header-marca">
            <img src={logo} alt="PUC Minas" className="header-logo" width="44" height="44" />
            <span className="header-nome">
              {APP.nome}
              <span className="header-sub">{APP.disciplina}</span>
            </span>
          </Link>
          <div className="header-ferramentas">
            <ControleFonte />
            <ThemeToggle />
          </div>
        </div>
      </div>
```

- Use `<Link to="/">` em vez de `<a href="/">`: o `Link` troca de página **sem recarregar** o site.
- `alt="PUC Minas"`: toda imagem com significado precisa de texto alternativo.

A barra de navegação percorre o `MENU` com `map`:

```jsx
      <nav className="header-nav" aria-label="Menu principal">
        <ul className="header-interno header-nav-lista">
          {MENU.map(({ rota, rotulo, icone: Icone }) => (
            <li key={rota}>
              <NavLink to={rota} end={rota === "/"} className="header-nav-link">
                <Icone aria-hidden="true" />
                {rotulo}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
```

- **`key`**: ao desenhar listas com `map`, cada item precisa de uma chave única. É assim que o React sabe qual item é qual quando a lista muda.
- `icone: Icone` renomeia a propriedade para começar com maiúscula, pois o JSX só trata como componente o que começa com maiúscula.
- `NavLink` é um `Link` que sabe se está ativo: adiciona `aria-current="page"` e a classe `active`. O `end` na rota `/` evita que "Início" fique ativo em todas as páginas.

No `Header.css`, os pontos conceitualmente importantes são: faixa com `background: var(--chrome)`; a classe `.ferramenta` dos botões de ferramenta com `min-height: var(--touch-target)`; o link ativo marcado com **sublinhado** (`.header-nav-link[aria-current="page"]`), não só cor; e, em `@media (max-width: 760px)`, `.header-nav { display: none; }` — no celular a navegação vai para baixo. Consulte o arquivo final para os detalhes visuais.

### 6.6 `MenuMobile`: navegação na zona do polegar

No celular, seguramos o aparelho com uma mão e o polegar alcança melhor a **parte de baixo** da tela. Por isso o menu do celular fica numa barra inferior:

```jsx
import { NavLink } from "react-router-dom";
import { MENU } from "../../config/appConfig";
import "./MenuMobile.css";

export default function MenuMobile() {
  return (
    <nav className="menu-mobile no-print" aria-label="Menu principal">
      <ul>
        {MENU.filter((m) => m.emMobile).map(({ rota, rotulo, rotuloCurto, icone: Icone }) => (
          <li key={rota}>
            <NavLink to={rota} end={rota === "/"} className="menu-mobile-link">
              <Icone aria-hidden="true" />
              <span>{rotuloCurto ?? rotulo}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

`rotuloCurto ?? rotulo`: o operador `??` usa o da direita quando o da esquerda é `null`/`undefined`. "Confirmar reservas" não cabe, então vira "Aprovar".

No `MenuMobile.css`: `.menu-mobile { display: none; }` por padrão e, dentro de `@media (max-width: 760px)`, `display: block; position: fixed; bottom: 0; left: 0; right: 0;`, com itens de no mínimo 44px. Dê também um `padding-bottom` no `body` (no celular) com `var(--mobile-nav-height)` para o conteúdo não ficar escondido atrás da barra.

Agora volte ao `Layout.jsx`, importe `Header` e `MenuMobile` e coloque `<Header />` antes do `<main>` e `<MenuMobile />` no final.

### ✅ Checkpoint 6

- Você vê a faixa azul com logo, "Recursos Audiovisuais", os botões **A− 100% A+** e **Tema escuro**.
- Clique em A+ algumas vezes: **tudo** cresce. Recarregue: o tamanho continua.
- Clique em Tema escuro: as cores mudam. Recarregue: o tema continua, sem "piscar".
- Clique nos itens do menu: o item atual fica sublinhado.
- No DevTools, ative o modo celular (Ctrl+Shift+M) com largura de 390px: o menu de cima some e aparece a barra inferior com 4 itens.

---

## Peça 7 — Título da página, foco no h1 e cabeçalho de página

### 7.1 O problema das SPAs para leitores de tela

Num site comum, ao clicar num link a página recarrega e o leitor de tela anuncia o novo título. Numa SPA **nada recarrega**, então quem não enxerga nem percebe que mudou de página. Vamos resolver isso com um **hook personalizado**.

> **Hook personalizado** é uma função cujo nome começa com `use` e que usa outros hooks (`useState`, `useEffect`, `useRef`...). Serve para reaproveitar lógica entre componentes.

> **`useRef`** cria uma "caixinha" que guarda um valor sem causar redesenho. O uso mais comum é guardar uma referência a um elemento do DOM: `<h1 ref={meuRef}>` → `meuRef.current` é o `<h1>` real.

Crie `src/hooks/usePaginaTitulo.js`:

```js
import { useEffect, useRef } from "react";
import { APP } from "../config/appConfig";

let primeiraPagina = true;

export default function usePaginaTitulo(titulo) {
  const ref = useRef(null);

  useEffect(() => {
    document.title = `${titulo} | ${APP.nome} - ${APP.instituicao}`;

    if (primeiraPagina) {
      primeiraPagina = false;
      return;
    }
    ref.current?.focus({ preventScroll: false });
  }, [titulo]);

  return ref;
}
```

1. Atualiza o `<title>` da aba (WCAG 2.4.2).
2. Move o foco para o `<h1>` da nova página: o leitor de tela anuncia o título. Na primeira carga não move, para não "pular" o começo da página.

`ref.current?.focus()`: o `?.` (optional chaining) só chama `focus` se `ref.current` existir.

Para um `<h1>` poder receber foco por código, ele precisa de `tabIndex={-1}` (focável por script, mas não pela tecla Tab). Lembra da regra `[tabindex="-1"]:focus` do CSS? Ela esconde o anel nesse caso.

### 7.2 `Breadcrumb`: "onde estou?"

A trilha "Início › Recursos › Cadastrar recurso" mostra onde a pessoa está e como voltar:

```jsx
import { FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import "./Breadcrumb.css";

export default function Breadcrumb({ itens }) {
  const todos = [{ rotulo: "Início", para: "/" }, ...itens];
  return (
    <nav aria-label="Você está em" className="breadcrumb no-print">
      <ol>
        {todos.map((item, i) => {
          const ultimo = i === todos.length - 1;
          return (
            <li key={item.rotulo}>
              {ultimo ? (
                <span aria-current="page">{item.rotulo}</span>
              ) : (
                <>
                  <Link to={item.para}>{item.rotulo}</Link>
                  <FiChevronRight aria-hidden="true" className="breadcrumb-seta" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
```

O último item é a página atual: não é link e tem `aria-current="page"`. A expressão `condição ? A : B` dentro do JSX é a forma de fazer um "if" na interface.

### 7.3 `CabecalhoPagina`: o topo padrão de toda página

Toda página terá a mesma estrutura no topo: trilha + `<h1>` + descrição + ações. Consistência!

O detalhe técnico: a página precisa passar o `ref` do `usePaginaTitulo` até o `<h1>` que está **dentro** deste componente. Para um componente aceitar `ref`, usamos `forwardRef`:

```jsx
import { forwardRef } from "react";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import "./CabecalhoPagina.css";

const CabecalhoPagina = forwardRef(function CabecalhoPagina({ titulo, descricao, trilha, acoes }, ref) {
  return (
    <header className="cabecalho-pagina">
      {trilha && <Breadcrumb itens={trilha} />}
      <div className="cabecalho-pagina-linha">
        <div className="cabecalho-pagina-textos">
          <h1 ref={ref} tabIndex={-1}>{titulo}</h1>
          {descricao && <p className="cabecalho-pagina-descricao">{descricao}</p>}
        </div>
        {acoes && <div className="cabecalho-pagina-acoes no-print">{acoes}</div>}
      </div>
    </header>
  );
});

export default CabecalhoPagina;
```

`{trilha && <Breadcrumb ... />}` = "se `trilha` existir, desenhe o Breadcrumb". É a renderização condicional mais comum do React.

### ✅ Checkpoint 7

Troque a página provisória de `Recursos` por:

```jsx
import CabecalhoPagina from "../../components/CabecalhoPagina/CabecalhoPagina";
import usePaginaTitulo from "../../hooks/usePaginaTitulo";

export default function Recursos() {
  const tituloRef = usePaginaTitulo("Recursos");
  return <CabecalhoPagina ref={tituloRef} titulo="Recursos audiovisuais" trilha={[{ rotulo: "Recursos" }]} />;
}
```

Navegue até Recursos pelo menu: aparece "Início › Recursos", o título grande, e a aba muda para "Recursos | Recursos Audiovisuais - PUC Minas".

---

## Peça 8 — O componente `Button` e a página Início

### 8.1 Um botão para governar todos

Em vez de estilizar cada botão separadamente, criamos **um** componente com **variantes**:

| variante | quando usar |
| --- | --- |
| `destaque` | âmbar — **só uma** ação principal por tela |
| `primario` | azul — ações comuns |
| `secundario` | contorno — alternativas (Cancelar, Voltar) |
| `fantasma` | sem fundo — ações de menor peso |
| `perigo` / `perigo-cheio` | ações destrutivas (Rejeitar, Descartar) |

```jsx
import { Link } from "react-router-dom";
import "./Button.css";

export default function Button({
  children,
  variante = "primario",
  tamanho = "md",
  icone: Icone,
  iconeFinal: IconeFinal,
  carregando = false,
  textoCarregando,
  blocoInteiro = false,
  para,
  className = "",
  ...props
}) {
```

- `children` é uma prop especial: o que vai **entre** as tags. Em `<Button>Salvar</Button>`, `children` é `"Salvar"`.
- `variante = "primario"` é um valor padrão.
- `...props` junta todas as outras props (`onClick`, `type`, `disabled`...) para repassar ao `<button>`.

Montamos a lista de classes e o conteúdo interno:

```jsx
  const classes = ["btn", `btn-${variante}`, `btn-${tamanho}`, blocoInteiro ? "btn-bloco" : "", className]
    .filter(Boolean)
    .join(" ");

  const conteudo = (
    <>
      {carregando ? (
        <span className="btn-spinner" aria-hidden="true" />
      ) : (
        Icone && <Icone className="btn-icone" aria-hidden="true" />
      )}
      <span>{carregando && textoCarregando ? textoCarregando : children}</span>
      {IconeFinal && !carregando && <IconeFinal className="btn-icone" aria-hidden="true" />}
    </>
  );
```

Se o botão recebeu `para`, ele vira um **link** com cara de botão (navegar continua sendo link, semanticamente):

```jsx
  if (para) {
    return (
      <Link to={para} className={classes} {...props}>
        {conteudo}
      </Link>
    );
  }
```

Senão, um `<button>` que **ignora cliques enquanto carrega** (evita enviar o formulário duas vezes):

```jsx
  const { onClick, ...resto } = props;

  return (
    <button
      type="button"
      className={classes}
      aria-busy={carregando || undefined}
      aria-disabled={carregando || undefined}
      {...resto}
      onClick={carregando ? (e) => e.preventDefault() : onClick}
    >
      {conteudo}
    </button>
  );
}
```

🤔 **Por que `type="button"` por padrão?** Dentro de um `<form>`, um `<button>` sem `type` é `submit` e envia o formulário. Esse é um bug clássico! Quando quisermos enviar, passamos `type="submit"` explicitamente (o `{...resto}` vem depois e sobrescreve).

🤔 **Por que `aria-disabled` e não `disabled` ao carregar?** Um botão `disabled` perde o foco; a pessoa que usa teclado "cai" para o começo da página. Com `aria-disabled`, o foco fica no botão e o leitor anuncia que está ocupado.

No `Button.css`, crie `.btn` (flex, `gap`, `min-height: var(--touch-target)`, `border-radius: var(--radius-sm)`, `font-weight: var(--weight-semibold)`), uma classe por variante usando os tokens (`.btn-destaque { background: var(--accent); color: var(--on-accent); }`, `.btn-primario { background: var(--brand); color: var(--on-brand); }`...), os tamanhos `.btn-sm`/`.btn-md`/`.btn-lg`, `.btn-bloco { width: 100% }` e o `.btn-spinner` com uma animação `@keyframes` de rotação. Detalhes visuais no arquivo final.

### 8.2 A página Início orientada a tarefas

Em vez de listar "funcionalidades", a Início leva **direto à tarefa** de cada perfil: aluno (reservar), setor audiovisual (confirmar) e coordenação (cadastrar).

```jsx
import { useEffect, useState } from "react";
import { FiBookOpen, FiCalendar, FiCheckSquare, FiLayers, FiPlusSquare } from "react-icons/fi";
import { Link } from "react-router-dom";
import Button from "../../components/Button/Button";
import usePaginaTitulo from "../../hooks/usePaginaTitulo";
import { listarReservas } from "../../services/reservaService";
import "./Home.css";

export default function Home() {
  const tituloRef = usePaginaTitulo("Início");
  const [pendentes, setPendentes] = useState(null);

  useEffect(() => {
    let ativo = true;
    listarReservas().then((lista) => {
      if (ativo) setPendentes(lista.filter((r) => r.status === "pendente").length);
    });
    return () => {
      ativo = false;
    };
  }, []);
```

Este é o **padrão de busca de dados** que você vai repetir em várias páginas:

1. Estado começa em `null` ("ainda não sei").
2. `useEffect` com `[]` chama o serviço uma vez.
3. Quando a Promise resolve, guarda no estado → a tela redesenha.
4. A variável `ativo` + a limpeza evitam atualizar o estado se a pessoa já saiu da página antes da resposta chegar.

Depois, transforme o número num texto amigável:

```jsx
  let textoPendentes = "Contando pedidos…";
  if (pendentes === 0) textoPendentes = "Nenhum pedido aguardando";
  else if (pendentes === 1) textoPendentes = "1 pedido aguardando";
  else if (pendentes > 1) textoPendentes = `${pendentes} pedidos aguardando`;
```

O JSX tem três seções. A primeira, o "hero", com a **única** ação em destaque da tela:

```jsx
  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-titulo">
        <div className="home-hero-texto">
          <h1 id="home-titulo" ref={tituloRef} tabIndex={-1}>
            Reserve data show, microfone e caixa de som para sua aula ou evento
          </h1>
          <p className="home-hero-sub">Escolha o equipamento, informe o dia e o horário e envie o pedido. ...</p>
          <div className="home-hero-acoes">
            <Button para="/reservar" variante="destaque" tamanho="lg" icone={FiCalendar}>
              Reservar um recurso
            </Button>
            <Button para="/recursos" variante="secundario" tamanho="lg">
              Ver recursos disponíveis
            </Button>
          </div>
        </div>
        {/* caixa "Como funciona" com uma <ol> de 4 passos */}
      </section>
```

Complete com:

- uma caixa `home-passos-caixa` com `<h2>Como funciona</h2>` e uma lista ordenada de 4 passos (Escolha o recurso / Informe data e horário / Conte o motivo / Revise e envie);
- a seção **"Outras tarefas"**: dois cartões `<Link className="home-tarefa">` para `/reservas` (mostrando `{textoPendentes}`) e `/recursos/novo`;
- a seção **"Este sistema é um projeto exemplo de IHC"** com links para `/boas-praticas` e `/guia-de-estilo`.

`aria-labelledby="home-titulo"` dá à `<section>` o nome do título, e o leitor de tela anuncia "região: Reserve data show...".

### ✅ Checkpoint 8

A Início mostra o título grande, o botão âmbar "Reservar um recurso", o botão de contorno, a caixa "Como funciona" e os cartões. Após meio segundo, o cartão de confirmar reservas muda de "Contando pedidos…" para **"4 pedidos aguardando"**.

---

## Peça 9 — Página Recursos: filtros na URL, Skeleton e Estado vazio

### 9.1 `Skeleton`: carregando com a forma do conteúdo

Uma tela de esqueleto mostra "cartões cinzas" no lugar do conteúdo que vai chegar. Parece mais rápido que um spinner.

```jsx
import "./Skeleton.css";

export default function Skeleton({ linhas = 3, quantidade = 6, rotulo = "Carregando…" }) {
  return (
    <div role="status" className="skeleton-grade">
      <span className="sr-only">{rotulo}</span>
      {Array.from({ length: quantidade }, (_, i) => (
        <div key={i} className="skeleton-cartao" aria-hidden="true">
          <div className="skeleton-bloco skeleton-titulo" />
          {Array.from({ length: linhas }, (_, j) => (
            <div key={j} className="skeleton-bloco" style={{ width: `${90 - j * 18}%` }} />
          ))}
        </div>
      ))}
    </div>
  );
}
```

- `Array.from({ length: 6 }, ...)` cria uma lista de 6 itens para desenhar 6 cartões.
- `role="status"` faz o leitor anunciar "Carregando recursos…"; os blocos cinzas ficam `aria-hidden`.
- `style={{ ... }}`: no JSX, o estilo inline é um **objeto** (por isso as chaves duplas).

No CSS, `.skeleton-bloco` tem fundo `var(--surface-2)` e uma animação de "brilho" (`@keyframes` mudando a opacidade ou um gradiente).

### 9.2 `EstadoVazio`: uma tela vazia é um convite para agir

```jsx
import "./EstadoVazio.css";

export default function EstadoVazio({ icone: Icone, titulo, children, acao }) {
  return (
    <div className="estado-vazio">
      {Icone && <Icone className="estado-vazio-icone" aria-hidden="true" />}
      <h2 className="estado-vazio-titulo">{titulo}</h2>
      {children && <div className="estado-vazio-texto">{children}</div>}
      {acao && <div className="estado-vazio-acao">{acao}</div>}
    </div>
  );
}
```

Repare que `acao` recebe **JSX** (um botão inteiro). Props podem ser textos, números, funções, componentes... ou pedaços de interface.

### 9.3 `utils/icones.js`

Um ícone para cada tipo de recurso, sempre acompanhado do nome em texto:

```js
import { FiAperture, FiFilm, FiMic, FiMonitor, FiRadio, FiSpeaker, FiTv } from "react-icons/fi";

const ICONES_TIPO = {
  "Data Show": FiAperture,
  Retroprojetor: FiFilm,
  Televisão: FiTv,
  "Televisão e DVD": FiMonitor,
  "Aparelho de Som": FiRadio,
  "Caixa Amplificada": FiSpeaker,
  Microfone: FiMic,
};

export function iconeDoTipo(tipo) {
  return ICONES_TIPO[tipo] ?? FiMonitor;
}
```

### 9.4 Filtros guardados na URL

Os filtros ficam no endereço: `/recursos?q=micro&categoria=Áudio&unidade=Betim`. Vantagens: o botão **Voltar** do navegador desfaz um filtro, e você pode **compartilhar o link** já filtrado (heurística nº 7, flexibilidade).

O hook `useSearchParams` do React Router lê e escreve esses parâmetros:

```jsx
export default function Recursos() {
  const tituloRef = usePaginaTitulo("Recursos");
  const [params, setParams] = useSearchParams();
  const [recursos, setRecursos] = useState(null);

  const busca = params.get("q") ?? "";
  const categoria = params.get("categoria") ?? "";
  const unidade = params.get("unidade") ?? "";
  const temFiltro = Boolean(busca || categoria || unidade);

  useEffect(() => {
    let ativo = true;
    listarRecursos().then((lista) => ativo && setRecursos(lista));
    return () => { ativo = false; };
  }, []);

  function alterarFiltro(nome, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(nome, valor);
    else novos.delete(nome);
    // replace: digitar na busca não enche o histórico do navegador
    setParams(novos, { replace: nome === "q" });
  }
```

🤔 **Por que os filtros não estão num `useState`?** Porque a URL **já é** o estado. Duplicar em dois lugares abriria espaço para eles ficarem diferentes.

Uma busca que ignora maiúsculas e acentos ("televisao" encontra "Televisão"). Coloque esta função fora do componente:

```jsx
const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
```

E a lista filtrada, recalculada só quando algo relevante muda, com **`useMemo`**:

```jsx
  const filtrados = useMemo(() => {
    if (!recursos) return [];
    const termo = normalizar(busca.trim());
    return recursos.filter(
      (r) =>
        (!categoria || r.categoria === categoria) &&
        (!unidade || r.unidade === unidade) &&
        (!termo || normalizar(`${r.nome} ${r.tipo} ${r.codigo}`).includes(termo))
    );
  }, [recursos, busca, categoria, unidade]);
```

> **`useMemo`** guarda o resultado de um cálculo e só refaz quando as dependências mudam. Aqui é mais uma boa prática do que uma necessidade (a lista é pequena).

### 9.5 Anunciando a quantidade de resultados

Quem enxerga vê o número de resultados mudar. Quem usa leitor de tela, não — a não ser que usemos uma **região `aria-live`**: o leitor anuncia automaticamente o que muda ali dentro. Mas, para não "falar" a cada letra digitada, esperamos meio segundo:

```jsx
  const [anuncio, setAnuncio] = useState("");
  useEffect(() => {
    if (!recursos) return undefined;
    const t = setTimeout(() => {
      const n = filtrados.length;
      setAnuncio(n === 0 ? "Nenhum recurso encontrado" : `${n} ${n === 1 ? "recurso encontrado" : "recursos encontrados"}`);
    }, 500);
    return () => clearTimeout(t);
  }, [filtrados.length, recursos]);
```

Cada nova digitação cancela o timer anterior (limpeza do efeito) e agenda outro. Essa técnica se chama **debounce**.

### 9.6 O JSX da página

Cabeçalho com uma ação secundária:

```jsx
  return (
    <>
      <CabecalhoPagina
        ref={tituloRef}
        titulo="Recursos audiovisuais"
        descricao="Equipamentos disponíveis para reserva nas unidades da PUC Minas."
        trilha={[{ rotulo: "Recursos" }]}
        acoes={<Button para="/recursos/novo" variante="secundario" icone={FiPlus}>Cadastrar recurso</Button>}
      />
```

O formulário de filtros (`role="search"`). Primeiro a busca — um **input controlado**: o valor vem do estado/URL (`value={busca}`) e cada tecla chama `onChange`:

```jsx
      <form role="search" className="recursos-filtros" aria-label="Filtrar recursos" onSubmit={(e) => e.preventDefault()}>
        <div className="recursos-busca">
          <label htmlFor="busca" className="recursos-rotulo">Buscar</label>
          <div className="recursos-busca-campo">
            <FiSearch aria-hidden="true" className="recursos-busca-icone" />
            <input
              id="busca"
              type="search"
              className="campo-controle"
              placeholder="Nome, tipo ou código"
              value={busca}
              onChange={(e) => alterarFiltro("q", e.target.value)}
              autoComplete="off"
              enterKeyHint="search"
            />
          </div>
        </div>
```

Depois, a categoria como **botões segmentados** — que na verdade são `radio` estilizados (acessíveis de graça, com setas do teclado):

```jsx
        <fieldset className="recursos-segmentado">
          <legend className="recursos-rotulo">Categoria</legend>
          <div className="segmentado">
            {["", ...CATEGORIAS].map((c) => (
              <label key={c || "todas"} className="segmentado-opcao">
                <input type="radio" name="categoria" value={c}
                  checked={categoria === c} onChange={() => alterarFiltro("categoria", c)} />
                <span>{c || "Todas"}</span>
              </label>
            ))}
          </div>
        </fieldset>
```

E um `<select id="unidade">` com "Todas as unidades" + `UNIDADES.map(...)`, chamando `alterarFiltro("unidade", e.target.value)`.

> As classes `.campo-controle`, `.campo-select` e `.segmentado*` são do design system: crie-as em `src/components/Campo/Campo.css` (vamos usá-lo de verdade na Peça 11) e importe esse CSS aqui também, ou adiante a criação. No segmentado, o `input` fica visualmente escondido e o `span` vizinho ganha estilo com `input:checked + span` e `input:focus-visible + span`.

Abaixo do formulário, a linha de status:

```jsx
      <div className="recursos-status">
        <p className="muted" aria-hidden="true">
          {recursos && (filtrados.length === 1 ? "1 recurso" : `${filtrados.length} recursos`)}
        </p>
        <p className="sr-only" aria-live="polite">{anuncio}</p>
        {temFiltro && (
          <Button variante="fantasma" tamanho="sm" icone={FiX} onClick={() => setParams({})}>
            Limpar filtros
          </Button>
        )}
      </div>

      <h2 className="sr-only">Resultados</h2>
```

E os três estados possíveis da lista:

```jsx
      {recursos === null && <Skeleton rotulo="Carregando recursos…" />}

      {recursos && filtrados.length === 0 && (
        <EstadoVazio icone={FiSearch} titulo="Nenhum recurso com esses filtros"
          acao={<Button variante="secundario" onClick={() => setParams({})}>Limpar filtros</Button>}>
          <p>Tente outra palavra na busca ou escolha “Todas” as categorias e unidades.</p>
        </EstadoVazio>
      )}

      {filtrados.length > 0 && (
        <ul className="recursos-grade">
          {filtrados.map((r) => {
            const Icone = iconeDoTipo(r.tipo);
            return (
              <li key={r.codigo}>
                <article className="recurso">
                  {/* topo com ícone e tipo, <h3> com o nome, <dl> com Código e Unidade, observações */}
                  <Link to={`/reservar?recurso=${encodeURIComponent(r.codigo)}`} className="btn btn-primario btn-sm recurso-acao">
                    Reservar<span className="sr-only"> {r.nome}</span>
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
```

🤔 **Por que `<span className="sr-only"> {r.nome}</span>` no botão?** Um leitor de tela que lista os links da página ouviria "Reservar, Reservar, Reservar...". Com o texto escondido, ouve "Reservar Data Show Epson PowerLite".

🤔 **E o `?recurso=DS-CE-001`?** É um atalho: na Peça 12, o formulário de reserva lê esse parâmetro e já pula a etapa de escolher o recurso.

No `Recursos.css`: `.recursos-grade` como `display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));`, cartões `.recurso` com `background: var(--surface)`, borda e `border-radius: var(--radius-md)`.

### ✅ Checkpoint 9

- Ao abrir Recursos, aparecem os cartões cinzas por meio segundo e depois 9 recursos.
- Digite "televisao" (sem acento): aparecem as duas televisões. A URL muda para `?q=televisao`.
- Clique em "Áudio" e depois no botão Voltar do navegador: o filtro volta.
- Digite "xyz": aparece o estado vazio com "Limpar filtros".

---

## Peça 10 — Alerta, Toast e o Context de avisos

### 10.1 `Alerta`: mensagens que não dependem só da cor

```jsx
import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiInfo } from "react-icons/fi";
import "./Alerta.css";

const TIPOS = {
  sucesso: { icone: FiCheckCircle, rotulo: "Sucesso" },
  erro: { icone: FiAlertCircle, rotulo: "Erro" },
  aviso: { icone: FiAlertTriangle, rotulo: "Atenção" },
  info: { icone: FiInfo, rotulo: "Informação" },
};

export default function Alerta({ tipo = "info", titulo, children, className = "", ...props }) {
  const { icone: Icone, rotulo } = TIPOS[tipo];
  return (
    <div className={`alerta alerta-${tipo} ${className}`} {...props}>
      <Icone className="alerta-icone" aria-hidden="true" />
      <div className="alerta-corpo">
        <p className="alerta-titulo">{titulo ?? rotulo}</p>
        {children && <div className="alerta-texto">{children}</div>}
      </div>
    </div>
  );
}
```

Cada tipo tem **cor + ícone + título**. Uma pessoa daltônica que não distingue verde de vermelho ainda entende pelo ícone e pela palavra (WCAG 1.4.1). No CSS, `.alerta-sucesso` usa `--success`, `--success-bg` e `--success-border`, e assim por diante.

### 10.2 O problema: avisar de qualquer lugar

Queremos que **qualquer página** consiga mostrar um aviso flutuante ("Recurso cadastrado", "Reserva confirmada — Desfazer"). Passar uma função por props de componente em componente seria um inferno ("prop drilling").

A solução é o **Context**: uma "tomada" instalada no topo da árvore em que qualquer componente lá embaixo pode se ligar.

### 10.3 `src/context/toastContext.js`

```js
import { createContext, useContext } from "react";

export const ToastContext = createContext(null);

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error("useToast precisa estar dentro de <ToastProvider>");
  return contexto;
}
```

O hook `useToast()` é o "plugue". A mensagem de erro ajuda você mesmo, no futuro, se esquecer de instalar o Provider.

### 10.4 `src/context/ToastProvider.jsx`

```jsx
import { useCallback, useMemo, useRef, useState } from "react";
import Toast from "../components/Toast/Toast";
import { DURACAO_TOAST_MS } from "../config/appConfig";
import { ToastContext } from "./toastContext";

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const proximoId = useRef(1);

  const fecharToast = useCallback((id) => {
    setToasts((lista) => lista.filter((t) => t.id !== id));
  }, []);

  const mostrarToast = useCallback(({ tipo = "info", mensagem, acao, duracao = DURACAO_TOAST_MS }) => {
    const id = proximoId.current++;
    // No máximo 3 avisos ao mesmo tempo
    setToasts((lista) => [...lista.slice(-2), { id, tipo, mensagem, acao, duracao }]);
    return id;
  }, []);

  const valor = useMemo(() => ({ mostrarToast, fecharToast }), [mostrarToast, fecharToast]);
```

- `setToasts((lista) => ...)`: a forma **funcional** do setter recebe o valor mais recente. Use-a sempre que o novo estado depender do anterior.
- `useRef` para o contador de ids: precisamos lembrar o número, mas mudar o id não deve redesenhar nada.
- `useCallback` e `useMemo` mantêm as mesmas funções/objeto entre renderizações, evitando redesenhos desnecessários de quem usa o contexto.

```jsx
  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="toast-regiao no-print" aria-live="polite" aria-relevant="additions">
        {toasts.map((t) => (
          <Toast key={t.id} {...t} onFechar={() => fecharToast(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
```

`aria-live="polite"`: o leitor de tela anuncia cada aviso novo **sem interromper** o que estava lendo.

### 10.5 `components/Toast/Toast.jsx`

O aviso some sozinho depois de 8 segundos, mas o tempo **pausa** com o mouse em cima ou com o foco dentro dele (WCAG 2.2.1 — tempo suficiente para quem lê devagar ou usa teclado):

```jsx
import { useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from "react-icons/fi";
import "./Toast.css";

const ICONES = { sucesso: FiCheckCircle, erro: FiAlertCircle, info: FiInfo };

export default function Toast({ tipo, mensagem, acao, duracao, onFechar }) {
  const [pausado, setPausado] = useState(false);
  const restante = useRef(duracao);
  const inicio = useRef(0);

  useEffect(() => {
    if (pausado) return undefined;
    inicio.current = Date.now();
    const timer = setTimeout(onFechar, restante.current);
    return () => {
      clearTimeout(timer);
      restante.current -= Date.now() - inicio.current;
    };
  }, [pausado, onFechar]);
```

Leia com calma: quando `pausado` vira `true`, a limpeza do efeito anterior cancela o timer e **desconta** o tempo que já passou. Quando despausa, um novo timer começa com o tempo **restante**.

```jsx
  const Icone = ICONES[tipo] ?? FiInfo;

  return (
    <div className={`toast toast-${tipo}`}
      onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)} onBlur={() => setPausado(false)}>
      <Icone className="toast-icone" aria-hidden="true" />
      <p className="toast-mensagem">{mensagem}</p>
      {acao && (
        <button type="button" className="toast-acao" onClick={() => { acao.onClick(); onFechar(); }}>
          {acao.rotulo}
        </button>
      )}
      <button type="button" className="toast-fechar" onClick={onFechar} aria-label="Fechar aviso">
        <FiX aria-hidden="true" />
      </button>
    </div>
  );
}
```

No `Toast.css`: `.toast-regiao` com `position: fixed`, no canto inferior (e acima da barra do celular), em coluna com `gap`.

### 10.6 Instale a "tomada" no `main.jsx`

```jsx
import ToastProvider from "./context/ToastProvider";
// ...
    <BrowserRouter>
      <ToastProvider>
        <App />
      </ToastProvider>
    </BrowserRouter>
```

### ✅ Checkpoint 10

Teste rápido na Home (depois apague): `const { mostrarToast } = useToast();` e um botão `onClick={() => mostrarToast({ tipo: "sucesso", mensagem: "Funcionou!" })}`. O aviso aparece no canto, some em 8 segundos, e pausa quando o mouse está em cima.

---

## Peça 11 — Formulários acessíveis: Cadastrar recurso

Esta é a peça mais rica do projeto. Vamos construir os componentes de formulário e, com eles, a tela de cadastro.

### 11.1 Regras de validação (`utils/validacao.js`)

As regras seguem a "Lista de Campos" da disciplina (valores válidos, formato, restrições). Cada mensagem diz **o que** está errado e **como corrigir**, sem culpar o usuário (heurística nº 9):

```js
export const LIMITES = { codigo: 12, nome: 35, observacoes: 255, motivo: 255 };

const ALFANUMERICO = /^[A-Za-z0-9-]+$/;

export function validarRecurso(dados, codigosExistentes = []) {
  const erros = {};

  const codigo = dados.codigo.trim();
  if (!codigo) {
    erros.codigo = "Informe o código do recurso.";
  } else if (!ALFANUMERICO.test(codigo)) {
    erros.codigo = "Use só letras, números e hífen (ex.: DS-CE-003).";
  } else if (codigo.length > LIMITES.codigo) {
    erros.codigo = `O código pode ter até ${LIMITES.codigo} caracteres.`;
  } else if (codigosExistentes.includes(codigo.toUpperCase())) {
    erros.codigo = "Já existe um recurso com este código. Escolha outro.";
  }

  if (!dados.nome.trim()) erros.nome = "Informe o nome do recurso.";
  else if (dados.nome.length > LIMITES.nome) erros.nome = `O nome pode ter até ${LIMITES.nome} caracteres.`;

  if (!dados.unidade) erros.unidade = "Selecione a unidade a que o recurso pertence.";
  if (!dados.categoria) erros.categoria = "Selecione a categoria: Áudio ou Visual.";
  if (!dados.tipo) erros.tipo = "Selecione o tipo do recurso.";

  if (dados.observacoes.length > LIMITES.observacoes) {
    erros.observacoes = `As observações podem ter até ${LIMITES.observacoes} caracteres.`;
  }

  return erros;
}
```

A função devolve um objeto `{ campo: "mensagem" }`. Objeto vazio = tudo certo. Já deixe pronta também `validarEtapaReserva(etapa, dados, hoje)` — veja a Peça 12.

⚠️ **Compare as mensagens:** "Campo inválido!" (ruim: não diz o que fazer) × "Use só letras, números e hífen (ex.: DS-CE-003)." (bom: diz como acertar).

### 11.2 `Campo.jsx`: campos que se explicam

Regras que todo campo do sistema vai seguir:

- `<label>` **sempre visível, acima** do campo. *Placeholder não é rótulo* (ele some quando você digita).
- Dica e erro ligados ao campo por `aria-describedby` (o leitor lê junto com o rótulo).
- `aria-invalid` quando há erro; erro com **ícone + texto**, não só borda vermelha.
- Asterisco nos obrigatórios e contador de caracteres quando há limite.

Para ligar `<label htmlFor>` ao `<input id>`, precisamos de ids únicos. O hook **`useId`** do React gera um id único e estável para cada instância.

Primeiro, uma "moldura" interna comum a todos os tipos de campo:

```jsx
import { useId } from "react";
import { FiAlertCircle } from "react-icons/fi";
import "./Campo.css";

function Moldura({ id, rotulo, dica, erro, obrigatorio, limite, tamanhoAtual, children }) {
  const idDica = dica ? `${id}-dica` : undefined;
  const idErro = erro ? `${id}-erro` : undefined;
  const idContador = limite ? `${id}-contador` : undefined;
  const perto = limite && tamanhoAtual >= limite * 0.9;

  return (
    <div className={`campo ${erro ? "campo-com-erro" : ""}`}>
      <label htmlFor={id} className="campo-rotulo">
        {rotulo}
        {obrigatorio && <span className="campo-obrigatorio" aria-hidden="true"> *</span>}
      </label>

      {dica && <p id={idDica} className="campo-dica">{dica}</p>}

      {children({ describedBy: [idDica, idErro, idContador].filter(Boolean).join(" ") || undefined })}
```

🤔 **`children(...)` como função?!** Esse padrão se chama **render prop**. Normalmente `children` é JSX; aqui é uma **função** que a Moldura chama passando o `describedBy` calculado. Assim, cada tipo de campo (input, textarea, select) decide como desenhar o controle, mas todos recebem os mesmos ids.

O rodapé da moldura com erro e contador:

```jsx
      <div className="campo-rodape">
        {erro ? (
          <p id={idErro} className="campo-erro">
            <FiAlertCircle aria-hidden="true" />
            <span><span className="sr-only">Erro: </span>{erro}</span>
          </p>
        ) : (
          <span />
        )}
        {limite && (
          <p id={idContador} className={`campo-contador ${perto ? "campo-contador-alerta" : ""}`}>
            {tamanhoAtual}/{limite}<span className="sr-only"> caracteres</span>
          </p>
        )}
      </div>
    </div>
  );
}
```

Agora os campos exportados. O `CampoTexto`:

```jsx
export function CampoTexto({ rotulo, dica, erro, obrigatorio, limite, value = "", ...props }) {
  const id = useId();
  return (
    <Moldura id={id} rotulo={rotulo} dica={dica} erro={erro} obrigatorio={obrigatorio}
      limite={limite} tamanhoAtual={value.length}>
      {({ describedBy }) => (
        <input
          id={id}
          className="campo-controle"
          value={value}
          required={obrigatorio}
          aria-invalid={erro ? true : undefined}
          aria-describedby={describedBy}
          maxLength={limite}
          {...props}
        />
      )}
    </Moldura>
  );
}
```

Crie no mesmo molde:

- `CampoAreaTexto` — igual, mas com `<textarea rows={4} className="campo-controle campo-area">`.
- `CampoSelecao({ ..., opcoes, textoVazio = "Selecione" })` — um `<select>` com `<option value="">{textoVazio}</option>` e as opções. Aceite opções como texto simples ou `{ valor, texto }`:

```jsx
{opcoes.map((o) => {
  const valor = typeof o === "string" ? o : o.valor;
  const texto = typeof o === "string" ? o : o.texto;
  return <option key={valor} value={valor}>{texto}</option>;
})}
```

- `LegendaObrigatorio()` — o parágrafo "Campos marcados com * são obrigatórios." (com o `*` em `aria-hidden` e a palavra "asterisco" em `sr-only`).

No `Campo.css`, além de `.campo`, `.campo-rotulo`, `.campo-dica`, `.campo-erro` e `.campo-contador`, crie as classes de layout de formulário: `.formulario`, `.formulario-grupo` (um `fieldset` com borda), `.formulario-grade` (grid de 2 colunas), `.formulario-grade-3` (3 colunas) e `.formulario-acoes`, além do `.segmentado` usado na Peça 9. Um detalhe importante do `.campo-controle`:

```css
.campo-controle {
  width: 100%;
  min-height: var(--touch-target);
  /* 16px: evita o zoom automático do iOS ao focar no campo */
  font-size: max(16px, var(--text-base));
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-sm);
}
```

### 11.3 `ResumoErros`: o padrão do GOV.UK

Ao tentar enviar com erros, um resumo aparece no topo, **recebe o foco** (o leitor anuncia "Corrija 3 campos para continuar") e cada item é um link que leva ao campo:

```jsx
import { forwardRef } from "react";
import Alerta from "../Alerta/Alerta";
import "./ResumoErros.css";

const ResumoErros = forwardRef(function ResumoErros({ erros, idsCampos = {} }, ref) {
  const lista = Object.entries(erros);
  if (lista.length === 0) return null;

  const irParaCampo = (e, nome) => {
    e.preventDefault();
    const campo = document.getElementById(idsCampos[nome]) ?? document.querySelector(`[name="${nome}"]`);
    campo?.focus();
  };

  return (
    <div ref={ref} tabIndex={-1} className="resumo-erros" role="alert">
      <Alerta tipo="erro" titulo={lista.length === 1 ? "Corrija 1 campo para continuar" : `Corrija ${lista.length} campos para continuar`}>
        <ul>
          {lista.map(([nome, mensagem]) => (
            <li key={nome}>
              <a href={`#${idsCampos[nome] ?? nome}`} onClick={(e) => irParaCampo(e, nome)}>{mensagem}</a>
            </li>
          ))}
        </ul>
      </Alerta>
    </div>
  );
});

export default ResumoErros;
```

- `Object.entries({ codigo: "...", nome: "..." })` → `[["codigo", "..."], ["nome", "..."]]`.
- Um componente que devolve `null` não desenha nada.
- Como os ids dos campos são gerados pelo `useId`, encontramos o campo pelo atributo `name`.

### 11.4 `DialogoConfirmacao`: o `<dialog>` nativo

Antes de uma ação destrutiva (descartar, rejeitar), perguntamos (heurística nº 5, prevenção de erros). O elemento HTML `<dialog>` aberto com `showModal()` já entrega de graça: foco preso dentro, fechar com **Esc** e fundo inerte.

```jsx
import { useEffect, useId, useRef } from "react";
import { FiAlertTriangle } from "react-icons/fi";
import Button from "../Button/Button";
import "./DialogoConfirmacao.css";

export default function DialogoConfirmacao({
  aberto, titulo, children, rotuloConfirmar, rotuloCancelar = "Cancelar",
  perigo = true, onConfirmar, onCancelar,
}) {
  const ref = useRef(null);
  const cancelarRef = useRef(null);
  const idTitulo = useId();
  const idDescricao = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) {
      dialogo.showModal();
      cancelarRef.current?.focus();
    } else if (!aberto && dialogo.open) {
      dialogo.close();
    }
  }, [aberto]);
```

O React controla **se** está aberto (prop `aberto`); o efeito traduz isso para os métodos `showModal()`/`close()` do DOM. O foco começa no botão **seguro** (Cancelar), nunca no destrutivo.

```jsx
  return (
    <dialog
      ref={ref}
      className="dialogo"
      aria-labelledby={idTitulo}
      aria-describedby={idDescricao}
      onCancel={(e) => { e.preventDefault(); onCancelar(); }}
      onClick={(e) => { if (e.target === ref.current) onCancelar(); }}
    >
      <div className="dialogo-conteudo">
        {perigo && <FiAlertTriangle className="dialogo-icone" aria-hidden="true" />}
        <h2 id={idTitulo} className="dialogo-titulo">{titulo}</h2>
        <div id={idDescricao} className="dialogo-texto">{children}</div>
        <div className="dialogo-acoes">
          <button ref={cancelarRef} type="button" className="btn btn-secundario btn-md" onClick={onCancelar}>
            {rotuloCancelar}
          </button>
          <Button variante={perigo ? "perigo-cheio" : "primario"} onClick={onConfirmar}>
            {rotuloConfirmar}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
```

- `onCancel` dispara com a tecla Esc: avisamos o pai em vez de deixar o navegador fechar sozinho (o estado continuaria "aberto").
- Clicar no fundo escuro (o próprio `<dialog>`) equivale a Cancelar.
- O botão de confirmar diz **exatamente** o que acontece ("Descartar", "Rejeitar reserva"), nunca um genérico "OK".

No CSS, estilize `.dialogo::backdrop` (o fundo escuro) com `background: rgb(0 0 0 / 0.5)`.

### 11.5 `useAvisoAoSair`: não perca o que digitou

```js
import { useEffect } from "react";

export default function useAvisoAoSair(ativo) {
  useEffect(() => {
    if (!ativo) return undefined;
    const aoSair = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", aoSair);
    return () => window.removeEventListener("beforeunload", aoSair);
  }, [ativo]);
}
```

Com o formulário preenchido, fechar ou recarregar a aba faz o navegador perguntar "Sair do site?".

### 11.6 A página `CadastroRecurso`

Agora encaixamos tudo. O estado:

```jsx
const VAZIO = { codigo: "", nome: "", unidade: "", categoria: "", tipo: "", observacoes: "" };

export default function CadastroRecurso() {
  const tituloRef = usePaginaTitulo("Cadastrar recurso");
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const resumoRef = useRef(null);

  const [dados, setDados] = useState(VAZIO);
  const [tocados, setTocados] = useState({});
  const [tentouEnviar, setTentouEnviar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [confirmandoSaida, setConfirmandoSaida] = useState(false);

  const sujo = JSON.stringify(dados) !== JSON.stringify(VAZIO);
  useAvisoAoSair(sujo && !salvando);
```

- Um **único objeto** `dados` guarda todos os campos.
- `tocados` lembra por quais campos a pessoa já passou.
- `sujo` = "a pessoa digitou alguma coisa?". `useNavigate` permite navegar por código.

A estratégia de validação:

```jsx
  const todosErros = useMemo(() => validarRecurso(dados, codigosCadastrados()), [dados]);
  // Só mostra o erro de um campo depois que a pessoa passou por ele (ou tentou enviar)
  const erroDe = (campo) => (tentouEnviar || tocados[campo] ? todosErros[campo] : undefined);
```

🤔 **Por que não mostrar os erros na hora?** Ninguém gosta de abrir um formulário e ver tudo vermelho, ou ver "Informe o código" enquanto ainda está digitando a primeira letra. Mostramos o erro quando a pessoa **sai** do campo (`onBlur`) ou tenta enviar.

O "Tipo" depende da "Categoria" — só mostra os tipos válidos (prevenção de erros):

```jsx
  const tiposDaCategoria = TIPOS.filter((t) => t.categoria === dados.categoria).map((t) => t.nome);

  function alterar(e) {
    const { name, value } = e.target;
    setDados((d) => {
      const novo = { ...d, [name]: name === "codigo" ? value.toUpperCase() : value };
      // trocou a categoria: o tipo antigo pode não valer mais
      if (name === "categoria" && !TIPOS.some((t) => t.nome === d.tipo && t.categoria === value)) {
        novo.tipo = "";
      }
      return novo;
    });
  }

  const marcarTocado = (e) => setTocados((t) => ({ ...t, [e.target.name]: true }));
```

`[name]: value` é uma **propriedade computada**: a chave do objeto vem da variável `name` (o atributo `name` do input). Uma única função `alterar` serve para todos os campos!

O envio:

```jsx
  async function enviar(e) {
    e.preventDefault();
    if (salvando) return;

    if (Object.keys(todosErros).length > 0) {
      setTentouEnviar(true);
      // espera o resumo aparecer para mover o foco até ele
      requestAnimationFrame(() => resumoRef.current?.focus());
      return;
    }

    setSalvando(true);
    const recurso = await cadastrarRecurso(dados);
    mostrarToast({ tipo: "sucesso", mensagem: `Recurso ${recurso.codigo} cadastrado.` });
    navigate("/recursos");
  }

  function cancelar() {
    if (sujo) setConfirmandoSaida(true);
    else navigate("/recursos");
  }
```

- `e.preventDefault()` impede o navegador de recarregar a página ao enviar o form.
- `requestAnimationFrame` espera o próximo quadro de desenho: o `ResumoErros` só existe na tela **depois** que `setTentouEnviar(true)` provoca o redesenho.

O JSX. Repare no `noValidate`: desliga os balões de erro nativos do navegador (que não são acessíveis nem traduzíveis) para usarmos os nossos:

```jsx
  return (
    <>
      <CabecalhoPagina ref={tituloRef} titulo="Cadastrar recurso"
        descricao="Inclua um equipamento no acervo para que alunos e professores possam reservá-lo."
        trilha={[{ rotulo: "Recursos", para: "/recursos" }, { rotulo: "Cadastrar recurso" }]} />

      <form className="formulario" onSubmit={enviar} noValidate>
        {tentouEnviar && <ResumoErros ref={resumoRef} erros={todosErros} />}
        <LegendaObrigatorio />

        <fieldset className="formulario-grupo">
          <legend>Identificação</legend>
          <div className="formulario-grade">
            <CampoTexto
              rotulo="Código"
              name="codigo"
              dica="Letras, números e hífen. Ex.: DS-CE-003"
              value={dados.codigo}
              onChange={alterar}
              onBlur={marcarTocado}
              erro={erroDe("codigo")}
              obrigatorio
              limite={LIMITES.codigo}
              autoComplete="off"
              spellCheck="false"
            />
            {/* CampoTexto "Nome": dica "Como o recurso aparece para quem vai reservar.", limite LIMITES.nome */}
          </div>
        </fieldset>
```

Continue com mais dois `fieldset`:

- **Classificação** (`formulario-grade formulario-grade-3`): `CampoSelecao` para Unidade (`opcoes={UNIDADES}`), Categoria (`opcoes={CATEGORIAS}`) e Tipo do recurso:

```jsx
<CampoSelecao
  rotulo="Tipo do recurso"
  name="tipo"
  opcoes={tiposDaCategoria}
  textoVazio={dados.categoria ? "Selecione" : "Escolha a categoria"}
  value={dados.tipo}
  onChange={alterar}
  onBlur={marcarTocado}
  erro={erroDe("tipo")}
  obrigatorio
  disabled={!dados.categoria}
/>
```

- **Informações adicionais**: `CampoAreaTexto` "Observações (opcional)" com `limite={LIMITES.observacoes}`.

Os botões e o diálogo:

```jsx
        <div className="formulario-acoes">
          <Button type="submit" variante="primario" icone={FiSave} carregando={salvando} textoCarregando="Cadastrando…">
            Cadastrar recurso
          </Button>
          <Button variante="secundario" onClick={cancelar} disabled={salvando}>Cancelar</Button>
        </div>
      </form>

      <DialogoConfirmacao
        aberto={confirmandoSaida}
        titulo="Descartar o cadastro?"
        rotuloConfirmar="Descartar"
        rotuloCancelar="Continuar editando"
        onConfirmar={() => navigate("/recursos")}
        onCancelar={() => setConfirmandoSaida(false)}
      >
        <p>Os dados que você preencheu serão perdidos.</p>
      </DialogoConfirmacao>
    </>
  );
}
```

No `CadastroRecurso.css`, só um detalhe: tirar o anel de foco do resumo (`.formulario .resumo-erros:focus { box-shadow: none; }`), já que ele recebe foco por código.

### ✅ Checkpoint 11

Em `/recursos/novo`:

1. Clique em **Cadastrar recurso** sem preencher nada: aparece o resumo "Corrija 5 campos para continuar" com foco nele. Clique num item: o cursor vai para o campo.
2. O select "Tipo" fica desabilitado até escolher a categoria; ao escolher "Áudio", só aparecem tipos de áudio.
3. Digite `DS-CE-001` no código e saia do campo: "Já existe um recurso com este código".
4. Preencha um pouco e clique **Cancelar**: o diálogo aparece com foco em "Continuar editando". Esc fecha.
5. Preencha tudo certo e cadastre: o botão mostra "Cadastrando…", você vai para Recursos, o aviso verde aparece e o novo recurso está no topo da lista.

---

## Peça 12 — Formulário em etapas: Reservar recurso

Formulários longos assustam, principalmente no celular. A tarefa "Reservar recurso" foi decomposta (análise hierárquica de tarefas, HTA, em `docs/02-analise-de-tarefas.md`) em 4 subtarefas — que viram **4 etapas**.

### 12.1 `Stepper`: "etapa 2 de 4"

```jsx
import { FiCheck } from "react-icons/fi";
import "./Stepper.css";

export default function Stepper({ etapas, atual }) {
  return (
    <nav aria-label="Etapas da reserva" className="stepper">
      <p className="stepper-resumo">
        Etapa {atual + 1} de {etapas.length}: <strong>{etapas[atual]}</strong>
      </p>
      <ol className="stepper-lista">
        {etapas.map((etapa, i) => {
          const estado = i < atual ? "feita" : i === atual ? "atual" : "futura";
          return (
            <li key={etapa} className={`stepper-item stepper-${estado}`} aria-current={i === atual ? "step" : undefined}>
              <span className="stepper-marcador" aria-hidden="true">
                {estado === "feita" ? <FiCheck /> : i + 1}
              </span>
              <span className="stepper-rotulo">
                {etapa}
                {estado === "feita" && <span className="sr-only"> (concluída)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
```

Mostrar onde a pessoa está e quanto falta é a heurística nº 1 (visibilidade do status do sistema).

### 12.2 `useRascunho`: estado que sobrevive a fechar a aba

```js
import { useEffect, useState } from "react";
import { lerJSON, remover, salvarJSON } from "../utils/storage";

export default function useRascunho(chave, inicial) {
  const [valor, setValor] = useState(() => ({ ...inicial, ...lerJSON(chave, {}) }));

  useEffect(() => {
    salvarJSON(chave, valor);
  }, [chave, valor]);

  const descartar = () => {
    remover(chave);
    setValor(inicial);
  };

  return [valor, setValor, descartar];
}
```

Funciona igualzinho ao `useState`, mas **salva a cada mudança** no `localStorage` e recupera na próxima visita. Se a conexão cair ou o celular travar, nada se perde. Repare como um hook personalizado pode devolver uma lista como o `useState` faz.

### 12.3 Validação por etapa

Complete o `validacao.js`:

```js
export function validarEtapaReserva(etapa, dados, hoje) {
  const erros = {};

  if (etapa === 0 && !dados.codigoRecurso) {
    erros.codigoRecurso = "Escolha um recurso para continuar.";
  }

  if (etapa === 1) {
    if (!dados.data) erros.data = "Informe a data da reserva.";
    else if (dados.data < hoje) erros.data = "A data não pode estar no passado.";

    if (!dados.inicio) erros.inicio = "Informe o horário de retirada.";
    if (!dados.fim) erros.fim = "Informe o horário de devolução.";
    else if (dados.inicio && dados.fim <= dados.inicio) {
      erros.fim = "A devolução precisa ser depois da retirada.";
    }
  }

  if (etapa === 2) {
    if (!dados.aluno.trim()) erros.aluno = "Informe seu nome completo.";
    if (!/^\d{6,8}$/.test(dados.matricula)) erros.matricula = "A matrícula tem de 6 a 8 números.";
    if (!dados.motivo.trim()) erros.motivo = "Conte em poucas palavras para que é a reserva.";
    else if (dados.motivo.length > LIMITES.motivo) erros.motivo = `Use até ${LIMITES.motivo} caracteres.`;
  }

  return erros;
}
```

🤔 Comparar `dados.data < hoje` com strings funciona porque o formato ISO `AAAA-MM-DD` ordena alfabeticamente na mesma ordem das datas. O mesmo vale para `"20:40" <= "19:00"`.

### 12.4 A página `NovaReserva` — estado e padrões sensatos

```jsx
const ETAPAS = ["Recurso", "Data e horário", "Seus dados", "Revisão"];

// Padrões sensatos: hoje e o horário mais comum das aulas noturnas
const INICIAL = {
  codigoRecurso: "",
  data: hojeISO(),
  inicio: "19:00",
  fim: "20:40",
  aluno: "",
  matricula: "",
  motivo: "",
};
```

Já preencher o que é mais provável economiza toques no celular.

Uma função auxiliar `duracao(inicio, fim)` converte os horários em minutos e devolve um texto como `"1 h 40 min"` (ou `null` se inválido) — veja o arquivo final.

O componente começa assim:

```jsx
export default function NovaReserva() {
  const tituloRef = usePaginaTitulo("Reservar recurso");
  const [params] = useSearchParams();
  const codigoDaUrl = params.get("recurso");

  const [dados, setDados, descartarRascunho] = useRascunho("rascunho-reserva", INICIAL);
  const [etapa, setEtapa] = useState(() => (codigoDaUrl ? 1 : 0));
  const [recursos, setRecursos] = useState(null);
  const [unidadeFiltro, setUnidadeFiltro] = useState("");
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [protocolo, setProtocolo] = useState(null);

  // O rascunho foi recuperado de outra visita?
  const [recuperouRascunho] = useState(
    () => JSON.stringify({ ...INICIAL, ...dados, data: INICIAL.data }) !== JSON.stringify(INICIAL)
  );
```

- Veio de `/reservar?recurso=DS-CE-001`? Começa direto na etapa 2 (índice 1). É o atalho do botão "Reservar" do cartão — flexibilidade e eficiência.
- `recuperouRascunho` é calculado **uma vez** (useState com função e sem setter) para mostrar o aviso "Continuamos de onde você parou".

Os efeitos:

```jsx
  const tituloEtapaRef = useRef(null);
  const resumoRef = useRef(null);
  const sucessoRef = useRef(null);
  const primeiraRenderizacao = useRef(true);

  useEffect(() => {
    if (codigoDaUrl) setDados((d) => ({ ...d, codigoRecurso: codigoDaUrl }));
  }, [codigoDaUrl, setDados]);

  useEffect(() => {
    let ativo = true;
    listarRecursos().then((lista) => ativo && setRecursos(lista));
    return () => { ativo = false; };
  }, []);

  // A cada troca de etapa, o foco vai para o título da etapa
  useEffect(() => {
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }
    tituloEtapaRef.current?.focus();
  }, [etapa]);

  useEffect(() => {
    if (protocolo) sucessoRef.current?.focus();
  }, [protocolo]);
```

Mesmo princípio do `usePaginaTitulo`: trocar de etapa é como trocar de página para quem usa leitor de tela, então movemos o foco para o novo título.

Valores derivados e funções:

```jsx
  const recursoEscolhido = recursos?.find((r) => r.codigo === dados.codigoRecurso);
  const listaFiltrada = useMemo(
    () => (recursos ?? []).filter((r) => !unidadeFiltro || r.unidade === unidadeFiltro),
    [recursos, unidadeFiltro]
  );

  function alterar(e) {
    const { name, value } = e.target;
    setDados((d) => ({ ...d, [name]: name === "matricula" ? value.replace(/\D/g, "") : value }));
    if (erros[name]) setErros((atual) => ({ ...atual, [name]: undefined }));
  }

  function validarEAvancar(proxima) {
    const novos = validarEtapaReserva(etapa, dados, hojeISO());
    if (Object.keys(novos).length > 0) {
      setErros(novos);
      requestAnimationFrame(() => resumoRef.current?.focus());
      return;
    }
    setErros({});
    setEtapa(proxima);
  }
```

- Na matrícula, `replace(/\D/g, "")` remove tudo que não for dígito enquanto a pessoa digita.
- Ao corrigir um campo, o erro dele some na hora.

O envio revalida **todas** as etapas (o rascunho pode ser de dias atrás, com uma data que já passou):

```jsx
  async function enviar() {
    if (enviando) return;
    for (let i = 0; i < 3; i++) {
      const errosEtapa = validarEtapaReserva(i, dados, hojeISO());
      if (Object.keys(errosEtapa).length > 0) {
        setErros(errosEtapa);
        setEtapa(i);
        return;
      }
    }
    setEnviando(true);
    const reserva = await criarReserva(dados);
    descartarRascunho();
    setProtocolo(reserva.id);
  }

  function recomecar() {
    descartarRascunho();
    setProtocolo(null);
    setErros({});
    setEtapa(0);
    setEnviando(false);
  }

  const errosVisiveis = Object.fromEntries(Object.entries(erros).filter(([, v]) => v));
```

### 12.5 A tela de sucesso

Se já há protocolo, a página devolve **outra** interface (um `return` antecipado):

```jsx
  if (protocolo) {
    return (
      <>
        <CabecalhoPagina ref={tituloRef} titulo="Reservar recurso" trilha={[{ rotulo: "Reservar recurso" }]} />
        <section className="reserva-sucesso" aria-labelledby="sucesso-titulo">
          <FiCheckCircle className="reserva-sucesso-icone" aria-hidden="true" />
          <h2 id="sucesso-titulo" ref={sucessoRef} tabIndex={-1}>Solicitação enviada</h2>
          <p>
            Seu protocolo é <strong className="reserva-protocolo">{protocolo}</strong>. O setor audiovisual da
            unidade vai analisar o pedido em até 1 dia útil.
          </p>
          <div className="reserva-sucesso-acoes">
            <Button para={`/reservas/${protocolo}`} variante="primario">Ver a solicitação</Button>
            <Button variante="secundario" onClick={recomecar}>Fazer outra reserva</Button>
          </div>
        </section>
      </>
    );
  }
```

### 12.6 As etapas

A estrutura geral:

```jsx
  return (
    <>
      <CabecalhoPagina ref={tituloRef} titulo="Reservar recurso"
        descricao="Leva cerca de 2 minutos. O que você preencher fica salvo neste navegador até o envio."
        trilha={[{ rotulo: "Reservar recurso" }]} />

      <div className="reserva">
        <Stepper etapas={ETAPAS} atual={etapa} />

        {recuperouRascunho && etapa === 0 && (
          <Alerta tipo="info" titulo="Continuamos de onde você parou">
            <p>Recuperamos o rascunho da sua última visita.</p>
            <button type="button" className="reserva-link-botao" onClick={recomecar}>Começar de novo</button>
          </Alerta>
        )}

        <ResumoErros ref={resumoRef} erros={errosVisiveis} />

        <section className="reserva-etapa" aria-labelledby="titulo-etapa">
          <h2 id="titulo-etapa" ref={tituloEtapaRef} tabIndex={-1} className="reserva-etapa-titulo">
            {["Qual recurso você precisa?", "Quando você vai usar?", "Seus dados e o motivo", "Confira antes de enviar"][etapa]}
          </h2>

          {etapa === 0 && (/* Etapa 1 */)}
          {etapa === 1 && (/* Etapa 2 */)}
          {etapa === 2 && (/* Etapa 3 */)}
          {etapa === 3 && (/* Etapa 4 */)}
        </section>

        {/* navegação entre etapas */}
      </div>
    </>
  );
```

**Etapa 1 — Recurso.** Um `<select id="filtro-unidade">` que muda `unidadeFiltro`, e, quando `recursos` carregou, uma lista de **radios em forma de cartão**:

```jsx
<fieldset className="reserva-opcoes" aria-invalid={erros.codigoRecurso ? true : undefined}>
  <legend className="sr-only">Recurso</legend>
  {listaFiltrada.length === 0 && <p className="muted">Nenhum recurso nesta unidade.</p>}
  {listaFiltrada.map((r) => {
    const Icone = iconeDoTipo(r.tipo);
    return (
      <label key={r.codigo} className="reserva-opcao">
        <input type="radio" name="codigoRecurso" value={r.codigo}
          checked={dados.codigoRecurso === r.codigo} onChange={alterar} />
        <span className="reserva-opcao-caixa">
          <Icone aria-hidden="true" className="reserva-opcao-icone" />
          <span>
            <span className="reserva-opcao-nome">{r.nome}</span>
            <span className="reserva-opcao-meta">{r.tipo}, {r.unidade}</span>
          </span>
        </span>
      </label>
    );
  })}
</fieldset>
```

Enquanto carrega, mostre `<Skeleton quantidade={4} linhas={2} rotulo="Carregando recursos…" />`.

**Etapa 2 — Data e horário.** Mostre o recurso escolhido com um botão "Trocar recurso" (`onClick={() => setEtapa(0)}`), a `<LegendaObrigatorio />` e três `CampoTexto` numa `formulario-grade formulario-grade-3`:

```jsx
<CampoTexto rotulo="Data" name="data" type="date" min={hojeISO()}
  value={dados.data} onChange={alterar} erro={erros.data} obrigatorio />
<CampoTexto rotulo="Retirada" name="inicio" type="time" step="600"
  value={dados.inicio} onChange={alterar} erro={erros.inicio} obrigatorio />
<CampoTexto rotulo="Devolução" name="fim" type="time" step="600"
  value={dados.fim} onChange={alterar} erro={erros.fim} obrigatorio />
```

`type="date"` e `type="time"` abrem os seletores nativos do celular; `min={hojeISO()}` impede escolher o passado. Abaixo, se `duracao(...)` for válida, um resumo: `{formatarDataLonga(dados.data)}, por {duracao(dados.inicio, dados.fim)}.` → "quarta-feira, 2 de dezembro, por 1 h 40 min."

**Etapa 3 — Seus dados.** `CampoTexto` "Nome completo" (`autoComplete="name"`), `CampoTexto` "Matrícula" com `inputMode="numeric"` (abre o **teclado numérico** no celular), `maxLength={8}` e dica "Só números, como no seu cartão de estudante.", e `CampoAreaTexto` "Motivo da reserva" com `limite={LIMITES.motivo}`.

**Etapa 4 — Revisão.** Três blocos (Recurso, Data e horário, Seus dados), cada um com uma `<dl>` dos valores e um botão **Alterar** que volta para a etapa certa:

```jsx
<div className="reserva-revisao">
  {[
    { titulo: "Recurso", alvo: 0, itens: [["Recurso", recursoEscolhido?.nome ?? dados.codigoRecurso], ["Unidade", recursoEscolhido?.unidade]] },
    { titulo: "Data e horário", alvo: 1, itens: [["Data", formatarData(dados.data)], ["Horário", `${dados.inicio} às ${dados.fim}`]] },
    { titulo: "Seus dados", alvo: 2, itens: [["Nome", dados.aluno], ["Matrícula", dados.matricula], ["Motivo", dados.motivo]] },
  ].map((bloco) => (
    <div key={bloco.titulo} className="reserva-revisao-bloco">
      <div className="reserva-revisao-topo">
        <h3>{bloco.titulo}</h3>
        <Button variante="fantasma" tamanho="sm" icone={FiEdit2} onClick={() => setEtapa(bloco.alvo)}>
          Alterar<span className="sr-only"> {bloco.titulo.toLowerCase()}</span>
        </Button>
      </div>
      <dl>
        {bloco.itens.map(([rotulo, valor]) => (
          <div key={rotulo} className="reserva-revisao-item"><dt>{rotulo}</dt><dd>{valor}</dd></div>
        ))}
      </dl>
    </div>
  ))}
</div>
```

Revisar tudo numa tela é "reconhecer em vez de lembrar" (heurística nº 6).

**Navegação entre etapas:**

```jsx
<div className="reserva-navegacao">
  {etapa > 0 ? (
    <Button variante="secundario" icone={FiArrowLeft} onClick={() => { setErros({}); setEtapa(etapa - 1); }}>Voltar</Button>
  ) : (
    <Link to="/" className="btn btn-fantasma btn-md">Cancelar</Link>
  )}

  {etapa < 3 ? (
    <Button variante="primario" iconeFinal={FiArrowRight} onClick={() => validarEAvancar(etapa + 1)}>Continuar</Button>
  ) : (
    <Button variante="destaque" icone={FiSend} carregando={enviando} textoCarregando="Enviando…" onClick={enviar}>
      Enviar solicitação
    </Button>
  )}
</div>

<p className="reserva-rascunho" aria-hidden="true"><FiSave /> Rascunho salvo automaticamente</p>
```

Repare: o âmbar (`destaque`) só aparece na **última** etapa, na ação principal.

No `NovaReserva.css`, o ponto conceitual é a `.reserva-navegacao` ficar **fixa no rodapé no celular** (acima da barra do menu), para os botões estarem na zona do polegar; e os cartões `.reserva-opcao` destacarem o radio marcado com `input:checked + .reserva-opcao-caixa` (borda + fundo `--brand-tint`).

### ✅ Checkpoint 12

1. Em `/reservar`, clique **Continuar** sem escolher: resumo de erro "Escolha um recurso para continuar".
2. Escolha um recurso e avance: data de hoje e 19:00–20:40 já preenchidos, com o texto "…, por 1 h 40 min".
3. Ponha a devolução antes da retirada: erro claro.
4. Na etapa 3, preencha metade e **recarregue a página**: ao voltar, aparece "Continuamos de onde você parou" e os dados estão lá.
5. Na revisão, clique "Alterar" em Data e horário: volta à etapa 2.
6. Envie: aparece "Solicitação enviada" com protocolo `R-1028`.
7. Em Recursos, clique "Reservar" num cartão: o formulário já abre na etapa 2.

---

## Peça 13 — Confirmar reservas: tabela, diálogo e Desfazer

### 13.1 `StatusBadge`: cor + ícone + texto

```jsx
import { FiCheckCircle, FiClock, FiXCircle } from "react-icons/fi";
import "./StatusBadge.css";

const STATUS = {
  pendente: { texto: "Pendente", icone: FiClock },
  confirmada: { texto: "Confirmada", icone: FiCheckCircle },
  rejeitada: { texto: "Rejeitada", icone: FiXCircle },
};

export default function StatusBadge({ status }) {
  const { texto, icone: Icone } = STATUS[status];
  return (
    <span className={`status status-${status}`}>
      <Icone aria-hidden="true" />
      {texto}
    </span>
  );
}
```

No CSS, `.status` é uma "pílula" (`border-radius: var(--radius-pill)`), e `.status-pendente` usa as cores de `--warning`, `.status-confirmada` de `--success`, `.status-rejeitada` de `--error`.

### 13.2 A página `ConfirmarReservas`

```jsx
const FILTROS = [
  { valor: "pendente", rotulo: "Pendentes" },
  { valor: "confirmada", rotulo: "Confirmadas" },
  { valor: "rejeitada", rotulo: "Rejeitadas" },
];

export default function ConfirmarReservas() {
  const tituloRef = usePaginaTitulo("Confirmar reservas");
  const { mostrarToast } = useToast();
  const [reservas, setReservas] = useState(null);
  const [filtro, setFiltro] = useState("pendente");
  const [rejeitando, setRejeitando] = useState(null);

  useEffect(() => {
    let ativo = true;
    listarReservas().then((lista) => ativo && setReservas(lista));
    return () => { ativo = false; };
  }, []);
```

`rejeitando` guarda **qual** reserva está no diálogo de confirmação (ou `null` = diálogo fechado). Um estado, duas informações.

O coração da página — mudar o status com possibilidade de **Desfazer** (heurística nº 3, controle e liberdade):

```jsx
  function mudarStatus(reserva, status) {
    const anterior = alterarStatus(reserva.id, status);
    setReservas((lista) => lista.map((r) => (r.id === reserva.id ? { ...r, status } : r)));

    mostrarToast({
      tipo: status === "confirmada" ? "sucesso" : "info",
      mensagem: `Reserva de ${reserva.aluno.split(" ")[0]} ${status}.`,
      acao: {
        rotulo: "Desfazer",
        onClick: () => {
          alterarStatus(reserva.id, anterior);
          setReservas((lista) => lista.map((r) => (r.id === reserva.id ? { ...r, status: anterior } : r)));
        },
      },
    });
  }

  const contagem = (status) => reservas?.filter((r) => r.status === status).length ?? 0;
  const visiveis = (reservas ?? []).filter((r) => r.status === filtro);
```

🤔 **Por que atualizar o `localStorage` E o estado?** O serviço guarda para sempre; o estado faz a tela redesenhar **agora**. Nunca altere o array antigo: `map` cria um novo array com um novo objeto para a reserva alterada — o React só percebe mudanças quando recebe um valor **novo**.

O JSX começa com o cabeçalho e o filtro segmentado com contadores:

```jsx
  return (
    <>
      <CabecalhoPagina ref={tituloRef} titulo="Confirmar reservas de alunos"
        descricao="Analise os pedidos e confirme ou rejeite cada um. O aluno é avisado na hora."
        trilha={[{ rotulo: "Confirmar reservas" }]} />

      <fieldset className="reservas-filtro">
        <legend className="sr-only">Mostrar reservas</legend>
        <div className="segmentado">
          {FILTROS.map((f) => (
            <label key={f.valor} className="segmentado-opcao">
              <input type="radio" name="filtro-status" value={f.valor}
                checked={filtro === f.valor} onChange={() => setFiltro(f.valor)} />
              <span>
                {f.rotulo}
                {reservas && <span className="reservas-contador">{contagem(f.valor)}</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
```

Depois, Skeleton enquanto `reservas === null`, e um `EstadoVazio` com `FiInbox` quando não há itens (título "Tudo em dia" para as pendentes — um estado vazio pode ser uma boa notícia!).

### 13.3 Uma tabela acessível

```jsx
      {visiveis.length > 0 && (
        <div className="tabela-rolagem">
          <table className="tabela">
            <caption className="sr-only">
              Reservas {FILTROS.find((f) => f.valor === filtro).rotulo.toLowerCase()}: {visiveis.length}
            </caption>
            <thead>
              <tr>
                <th scope="col">Aluno</th>
                <th scope="col">Recurso</th>
                <th scope="col">Data e horário</th>
                <th scope="col">Motivo da reserva</th>
                <th scope="col">Situação</th>
                <th scope="col"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
```

- `<caption>` dá nome à tabela.
- `<th scope="col">` e `<th scope="row">` permitem que o leitor de tela diga "Aluno: Ismael Ferreira" ao navegar pelas células.

Cada linha:

```jsx
            <tbody>
              {visiveis.map((r) => (
                <tr key={r.id}>
                  <th scope="row" data-rotulo="Aluno">
                    {r.aluno}
                    <span className="tabela-sub">Matrícula {r.matricula}</span>
                  </th>
                  <td data-rotulo="Recurso">{buscarRecurso(r.codigoRecurso)?.nome ?? r.codigoRecurso}</td>
                  <td data-rotulo="Data e horário">
                    {formatarData(r.data)}
                    <span className="tabela-sub">{r.inicio} às {r.fim}</span>
                  </td>
                  <td data-rotulo="Motivo" className="tabela-motivo">{r.motivo}</td>
                  <td data-rotulo="Situação"><StatusBadge status={r.status} /></td>
                  <td className="tabela-acoes">
                    <Link to={`/reservas/${r.id}`} className="btn btn-fantasma btn-sm">
                      Ver detalhes<span className="sr-only"> da reserva de {r.aluno}</span>
                    </Link>
                    {r.status === "pendente" && (
                      <>
                        <Button tamanho="sm" icone={FiCheck} onClick={() => mudarStatus(r, "confirmada")}>
                          Confirmar<span className="sr-only"> reserva de {r.aluno}</span>
                        </Button>
                        <Button tamanho="sm" variante="perigo" icone={FiX} onClick={() => setRejeitando(r)}>
                          Rejeitar<span className="sr-only"> reserva de {r.aluno}</span>
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
```

🤔 **Para que `data-rotulo`?** No celular, uma tabela de 6 colunas não cabe. No `ConfirmarReservas.css`, dentro de um `@media (max-width: ...)`, cada `<tr>` vira um **cartão** (`display: block`) e cada célula mostra seu rótulo com `td::before { content: attr(data-rotulo); }`. O mesmo HTML, duas apresentações.

Confirmar é imediato (e reversível pelo Desfazer); **rejeitar** tem impacto para o aluno, então pede confirmação:

```jsx
      <DialogoConfirmacao
        aberto={Boolean(rejeitando)}
        titulo={`Rejeitar a reserva de ${rejeitando?.aluno ?? ""}?`}
        rotuloConfirmar="Rejeitar reserva"
        onCancelar={() => setRejeitando(null)}
        onConfirmar={() => {
          mudarStatus(rejeitando, "rejeitada");
          setRejeitando(null);
        }}
      >
        <p>O aluno será avisado de que o pedido não foi aceito e precisará fazer uma nova solicitação.</p>
      </DialogoConfirmacao>
    </>
  );
}
```

### ✅ Checkpoint 13

1. Em `/reservas`, aparecem 4 pendentes; os contadores mostram 4 / 1 / 0.
2. Clique **Confirmar** numa reserva: ela sai da lista, aparece "Reserva de Ismael confirmada." com **Desfazer**. Clique em Desfazer: ela volta.
3. Clique **Rejeitar**: o diálogo abre com foco em "Cancelar". Confirme e veja-a em "Rejeitadas".
4. No modo celular do DevTools, a tabela vira cartões.

---

## Peça 14 — Detalhes da reserva e página 404

### 14.1 `DetalhesReserva` com parâmetro de rota

```jsx
export default function DetalhesReserva() {
  const { id } = useParams();
  const reserva = buscarReserva(id);
  const tituloRef = usePaginaTitulo(reserva ? `Reserva ${id}` : "Reserva não encontrada");
  const trilha = [{ rotulo: "Confirmar reservas", para: "/reservas" }, { rotulo: `Reserva ${id}` }];
```

`useParams()` lê o `:id` da rota. Aqui chamamos `buscarReserva` direto (sem `await`), porque essa função do serviço é síncrona.

⚠️ **Erro comum:** chamar hooks depois de um `return` condicional. Hooks precisam ser chamados **sempre, na mesma ordem**. Por isso `usePaginaTitulo` vem **antes** do `if (!reserva)`.

Reserva inexistente? Um estado vazio útil, nada de tela branca:

```jsx
  if (!reserva) {
    return (
      <>
        <CabecalhoPagina ref={tituloRef} titulo="Reserva não encontrada" trilha={trilha} />
        <EstadoVazio icone={FiSearch} titulo={`Não existe reserva com o protocolo ${id}`}
          acao={<Button para="/reservas">Ver todas as reservas</Button>}>
          <p>Confira se o número está certo. Protocolos têm o formato R-0000.</p>
        </EstadoVazio>
      </>
    );
  }

  const recurso = buscarRecurso(reserva.codigoRecurso);
```

A página em si tem ações **Imprimir** e **Voltar para a lista**:

```jsx
  return (
    <>
      <CabecalhoPagina
        ref={tituloRef}
        titulo={`Reserva ${reserva.id}`}
        trilha={trilha}
        acoes={
          <>
            <Button variante="secundario" icone={FiPrinter} onClick={() => window.print()}>Imprimir</Button>
            <Button para="/reservas" variante="fantasma" icone={FiArrowLeft}>Voltar para a lista</Button>
          </>
        }
      />

      <article className="detalhes">
        <div className="detalhes-status">
          <StatusBadge status={reserva.status} />
          <span className="muted">Solicitada em {formatarData(reserva.solicitadaEm)}</span>
        </div>

        <section aria-labelledby="sec-aluno" className="detalhes-secao">
          <h2 id="sec-aluno">Aluno solicitante</h2>
          <dl className="detalhes-lista">
            <div><dt>Nome</dt><dd>{reserva.aluno}</dd></div>
            <div><dt>Matrícula</dt><dd>{reserva.matricula}</dd></div>
          </dl>
        </section>
        {/* seções "Empréstimo" (data, retirada, devolução, unidade), "Recurso solicitado" e "Motivo da reserva" */}
      </article>
    </>
  );
}
```

A **lista de definições** (`<dl>`, `<dt>` rótulo, `<dd>` valor) liga semanticamente cada rótulo ao seu valor. Agrupar os dados por assunto em seções é o princípio da **proximidade** (Gestalt).

Ao imprimir, o `@media print` da Peça 2 esconde tudo que tem `no-print` (cabeçalho, menu, rodapé, ações), e sobra só a ficha da reserva.

### 14.2 `NaoEncontrada`: um 404 que ajuda

```jsx
export default function NaoEncontrada() {
  const tituloRef = usePaginaTitulo("Página não encontrada");
  return (
    <>
      <CabecalhoPagina ref={tituloRef} titulo="Página não encontrada" />
      <EstadoVazio icone={FiCompass} titulo="O endereço que você abriu não existe aqui">
        <p>O link pode estar quebrado ou a página mudou de lugar. Tente um destes caminhos:</p>
        <ul className="nao-encontrada-links">
          <li><Link to="/">Página inicial</Link></li>
          <li><Link to="/recursos">Recursos disponíveis</Link></li>
          <li><Link to="/reservar">Reservar um recurso</Link></li>
        </ul>
      </EstadoVazio>
    </>
  );
}
```

Em vez de "Error 404 Not Found", linguagem simples e caminhos de saída (heurística nº 9).

### ✅ Checkpoint 14

- `/reservas/R-1024` mostra a ficha completa. Clique **Imprimir**: na prévia de impressão, só aparece a ficha.
- `/reservas/R-9999` mostra "Não existe reserva com o protocolo R-9999".
- `/pagina-que-nao-existe` mostra o 404 amigável.

---

## Peça 15 — Rodapé com "Restaurar dados de exemplo"

Com o `DialogoConfirmacao` pronto, podemos fazer o rodapé:

```jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { APP } from "../../config/appConfig";
import { restaurarRecursosIniciais } from "../../services/recursoService";
import { restaurarReservasIniciais } from "../../services/reservaService";
import DialogoConfirmacao from "../DialogoConfirmacao/DialogoConfirmacao";
import "./Footer.css";

export default function Footer() {
  const [confirmando, setConfirmando] = useState(false);

  function restaurar() {
    restaurarRecursosIniciais();
    restaurarReservasIniciais();
    window.location.assign("/");
  }
```

`window.location.assign("/")` recarrega o site de verdade, para todas as telas relerem os dados.

O JSX: um `<footer className="footer no-print">` com o nome do sistema (`{APP.nome} - {APP.instituicao}`), o texto "Projeto exemplo da disciplina de {APP.disciplina}. Os dados ficam só no seu navegador." e um `<nav aria-label="Sobre o exemplo">` com links para `/boas-praticas`, `/guia-de-estilo` e um botão:

```jsx
<button type="button" className="footer-botao" onClick={() => setConfirmando(true)}>
  Restaurar dados de exemplo
</button>
```

E o diálogo:

```jsx
<DialogoConfirmacao
  aberto={confirmando}
  titulo="Restaurar os dados de exemplo?"
  rotuloConfirmar="Restaurar dados"
  onConfirmar={restaurar}
  onCancelar={() => setConfirmando(false)}
>
  <p>Os recursos e reservas que você criou ou alterou serão apagados deste navegador. Isso não pode ser desfeito.</p>
</DialogoConfirmacao>
```

Adicione `<Footer />` no `Layout.jsx`, entre o `</main>` e o `<MenuMobile />`.

### ✅ Checkpoint 15

Confirme e rejeite algumas reservas, depois clique em **Restaurar dados de exemplo** no rodapé e confirme: o site recarrega e as 4 reservas pendentes estão de volta.

---

## Peça 16 — Guia de estilo e Boas práticas (documentação viva)

Um design system não está completo sem **documentação**. Em vez de um PDF esquecido, o projeto tem uma página que mostra os tokens e os **mesmos componentes** usados nas telas — se o botão mudar, o guia muda junto.

### 16.1 `utils/contraste.js`: contraste calculado, não "no olho"

A WCAG exige razão de contraste de pelo menos **4,5:1** para texto normal (nível AA). A fórmula usa a luminância relativa de cada cor:

```js
function luminancia(hex) {
  const limpo = hex.replace("#", "");
  const rgb = [0, 2, 4].map((i) => parseInt(limpo.slice(i, i + 2), 16) / 255);
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function razaoContraste(corA, corB) {
  const [l1, l2] = [luminancia(corA), luminancia(corB)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

export function nivelWCAG(razao) {
  if (razao >= 7) return "AAA";
  if (razao >= 4.5) return "AA";
  if (razao >= 3) return "AA texto grande";
  return "Reprovado";
}
```

Você não precisa decorar a fórmula; precisa saber que contraste **se mede**.

### 16.2 `config/designSystem.js`: os tokens como dados

Este arquivo exporta listas que a página do guia percorre com `map`. Cada lista segue um formato simples:

```js
export const CORES = [
  { nome: "Azul PUC", variavel: "--brand", hex: "#005380", papel: "30%",
    uso: "Cabeçalho, botões primários, links e item de menu ativo. A cor da marca." },
  // ...
];

export const PARES_CONTRASTE = [
  { texto: "#14202B", fundo: "#F5F7F9", onde: "Texto principal no fundo" },
  // ...
  // Exemplo NEGATIVO de propósito, para a turma ver o que não fazer:
  { texto: "#F2A900", fundo: "#FFFFFF", onde: "Âmbar como texto no branco (NÃO usar)" },
];
```

Crie também `CORES_SEMANTICAS`, `ESCALA_TIPO`, `ESPACOS`, `RAIOS`, `VOZ` (pares "faça / evite / porquê", como "Rejeitar reserva" × "OK") e `DECISOES` (registro das decisões de design e seus motivos). Copie o conteúdo do arquivo final.

⚠️ **Atenção:** os valores estão em **dois lugares** — como variáveis CSS em `index.css` (que os componentes usam) e aqui (para documentar). Mudou num, mude no outro.

### 16.3 A página `GuiaEstilo`

A página tem um índice lateral e 8 seções com âncoras (`#cores`, `#contraste`, `#tipografia`, `#espacamento`, `#formas`, `#componentes`, `#voz`, `#decisoes`):

```jsx
const SECOES = [
  ["cores", "Cores"],
  ["contraste", "Contraste"],
  // ...
];
```

O botão **Salvar em PDF** usa `window.print()` no `acoes` do `CabecalhoPagina`. A seção de contraste é o exemplo mais interessante — a tabela calcula, para cada par, a razão e o nível:

```jsx
{PARES_CONTRASTE.map((p) => {
  const razao = razaoContraste(p.texto, p.fundo);
  const nivel = nivelWCAG(razao);
  const reprovado = razao < 4.5;
  return (
    <tr key={p.onde}>
      <td>
        <span className="guia-contraste-amostra" style={{ color: p.texto, background: p.fundo }}>Aa</span>
      </td>
      <td>{p.onde}</td>
      <td className="guia-numero">{razao.toFixed(2).replace(".", ",")}:1</td>
      <td>
        <span className={`guia-nivel ${reprovado ? "guia-nivel-ruim" : "guia-nivel-bom"}`}>
          {reprovado ? <FiX aria-hidden="true" /> : <FiCheck aria-hidden="true" />}
          {nivel}
        </span>
      </td>
    </tr>
  );
})}
```

A seção **Componentes** mostra ao vivo os `Button` de cada variante (incluindo um que simula carregamento com `setTimeout`), `CampoTexto` normal e com erro, `CampoSelecao`, os quatro `Alerta` e os três `StatusBadge`. Monte as demais seções percorrendo as listas do `designSystem.js`. Use o arquivo final `GuiaEstilo.jsx` e `GuiaEstilo.css` como referência para o layout (é a página mais longa, mas não traz nenhum conceito novo — só `map` sobre dados).

### 16.4 `config/boasPraticas.js` e a página `BoasPraticas`

Um mapa "conteúdo da disciplina → onde está no projeto". Cada seção tem itens, e cada item aponta para uma **tela** (`para`) ou um **arquivo** (`arquivo: true`):

```js
export const BOAS_PRATICAS = [
  {
    id: "tarefas",
    aula: "Aula 9",
    titulo: "Análise e modelagem de tarefas",
    resumo: "As telas seguem a decomposição da tarefa (HTA) e os métodos do GOMS.",
    itens: [
      {
        titulo: "HTA de “Reservar recurso”",
        texto: "Os 4 subobjetivos sequenciais (1>2>3>4) viraram as 4 etapas do formulário de reserva.",
        onde: [{ rotulo: "Reservar", para: "/reservar" }, { rotulo: "docs/02-analise-de-tarefas.md", arquivo: true }],
      },
      // ...
    ],
  },
  // seções: design-thinking, tarefas, requisitos, fontes, cores, design-system, acessibilidade, mobile, nielsen
];
```

A página `BoasPraticas.jsx` reaproveita o CSS do guia (`import "../GuiaEstilo/GuiaEstilo.css"`), soma o total de práticas com `reduce` e desenha tudo com dois `map` aninhados:

```jsx
const total = BOAS_PRATICAS.reduce((soma, s) => soma + s.itens.length, 0);
```

```jsx
{item.onde.map((o) => (
  <li key={o.rotulo}>
    {o.arquivo ? (
      <span className="bp-arquivo"><FiFileText aria-hidden="true" /><code>{o.rotulo}</code></span>
    ) : (
      <Link to={o.para} className="bp-link">{o.rotulo}<FiArrowRight aria-hidden="true" /></Link>
    )}
  </li>
))}
```

🤔 **Por que gerar a página a partir de dados?** Para adicionar uma prática nova, você edita só o `boasPraticas.js`. A interface se atualiza sozinha. Separar **dados** de **apresentação** é uma das ideias mais poderosas do React.

### ✅ Checkpoint 16

- `/guia-de-estilo` mostra as amostras de cor, a tabela de contraste (o âmbar no branco aparece como **Reprovado**, de propósito), a escala de fontes e os componentes ao vivo. Troque o tema: o guia acompanha.
- `/boas-praticas` mostra as práticas agrupadas por aula; os links levam às telas.

---

## Peça 17 — Lint, capturas de tela e documentos de IHC

### 17.1 Lint

O template já traz o **oxlint**. Confira se o `package.json` tem `"lint": "oxlint"` e rode:

```bash
npm run lint
```

Ele aponta variáveis não usadas, imports esquecidos e outros deslizes. Corrija até zerar os avisos.

### 17.2 Script de capturas de tela (opcional)

O projeto tem `scripts/screenshots.mjs`, que usa o **Playwright** (um navegador controlado por código) para abrir cada rota e salvar imagens em `imgs/` — usadas no README. Para reproduzir:

```bash
npm install -D playwright
npx playwright install chromium
```

E no `package.json`: `"screenshots": "node scripts/screenshots.mjs"`. O script lê `BASE_URL` (padrão `http://localhost:5173`), percorre uma lista de capturas (`{ nome, rota, acao }`) em tamanho desktop (1366×900) e celular (390×844). Com `npm run dev` rodando em outro terminal, execute `npm run screenshots`. Consulte o arquivo no repositório.

### 17.3 Documentos de IHC (`docs/`)

Código é só metade de um projeto de IHC. A pasta `docs/` traz os artefatos que **vieram antes** das telas:

| Arquivo | Conteúdo |
| --- | --- |
| `01-design-thinking.md` | Desafio, mapa de empatia, ponto de vista, ideação, roteiro de teste |
| `02-analise-de-tarefas.md` | HTA (diagrama Mermaid) e GOMS das tarefas principais |
| `03-requisitos-de-interface.md` | Lista de campos e comandos de cada tela |
| `04-acessibilidade.md` | Checklist WCAG 2.2 (POUR) e como testar |

Leia os quatro e repare como cada decisão das telas tem origem neles (por exemplo, as 4 etapas da reserva = os 4 subobjetivos da HTA). No seu trabalho, reescreva-os com a pesquisa do **seu** projeto.

### ✅ Checkpoint 17

`npm run lint` termina sem erros e `npm run build` gera a pasta `dist/` sem falhas. Rode `npm run preview` e navegue pelo build de produção em `http://localhost:4173`.

---

## Peça 18 — Deploy na Vercel

### 18.1 O problema das rotas no servidor

No seu computador, o Vite entende que `/reservas/R-1024` é uma rota do React. Mas num servidor comum, abrir esse endereço direto (ou dar F5 nele) faz o servidor procurar um **arquivo** `reservas/R-1024`... que não existe → erro 404.

A solução: dizer ao servidor "para **qualquer** endereço, entregue o `index.html`; o React Router resolve o resto". Crie `vercel.json` na raiz:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### 18.2 Publicando

1. Suba o projeto para um repositório no GitHub (o `.gitignore` do template já ignora `node_modules` e `dist`).
2. Em <https://vercel.com>, clique **Add New → Project** e importe o repositório.
3. A Vercel detecta o preset **Vite** sozinha (build `npm run build`, saída `dist`). Se o projeto estiver numa subpasta do repositório, ajuste o **Root Directory**.
4. Clique **Deploy**. Em um minuto você tem uma URL pública.

Não há variáveis de ambiente a configurar: o projeto não usa nenhuma chave.

### ✅ Checkpoint 18

Abra a URL da Vercel, navegue até `/reservas/R-1024` e aperte **F5**: a página carrega normalmente (graças ao `vercel.json`).

---

## 🧪 Teste final / checklist

Navegação e telas

- [ ] Todas as rotas funcionam: `/`, `/recursos`, `/recursos/novo`, `/reservar`, `/reservas`, `/reservas/R-1024`, `/guia-de-estilo`, `/boas-praticas` e uma inexistente.
- [ ] O título da aba muda a cada página.
- [ ] No celular (390px), o menu fica embaixo e os botões da reserva ficam ao alcance do polegar.

Fluxos

- [ ] Cadastrar um recurso (com e sem erros) e vê-lo na lista.
- [ ] Reservar pelo menu e pelo botão do cartão; recarregar no meio e recuperar o rascunho.
- [ ] Confirmar, rejeitar (com diálogo) e desfazer.
- [ ] Imprimir os detalhes de uma reserva.
- [ ] Restaurar os dados de exemplo.

Acessibilidade

- [ ] Usar **só o teclado**: o primeiro Tab mostra "Pular para o conteúdo"; o foco é sempre visível; o diálogo fecha com Esc.
- [ ] Rodar o **Lighthouse** (DevTools → Lighthouse → Acessibilidade) e buscar nota alta.
- [ ] Testar com um leitor de tela (NVDA no Windows, VoiceOver no Mac/iPhone, TalkBack no Android): a cada página o título é anunciado; o número de resultados é anunciado na busca.
- [ ] Aumentar o texto para 150% com **A+** e o zoom do navegador para 200%: nada quebra.
- [ ] DevTools → Rendering → *Emulate vision deficiencies*: status e erros continuam compreensíveis sem cor.
- [ ] Tema escuro legível em todas as telas.

---

## 🚀 Desafios para ir além

1. **Editar e excluir recursos:** crie a rota `/recursos/:codigo/editar` reaproveitando o formulário de cadastro, e um botão "Excluir" com `DialogoConfirmacao` e Desfazer.
2. **Conflito de horário:** na etapa 2 da reserva, impeça (com uma mensagem clara) reservar um recurso que já tem reserva confirmada no mesmo dia e horário.
3. **Back-end de verdade:** troque o conteúdo de `recursoService.js` e `reservaService.js` por chamadas `fetch` a uma API (por exemplo, `json-server`), sem mexer nas páginas. Que estados novos de erro você precisará mostrar?
4. **Minhas reservas:** uma página onde o aluno digita a matrícula e vê o status de todas as suas solicitações.
5. **Avaliação heurística:** use a página `/boas-praticas#nielsen` como checklist, avalie uma tela com um colega e registre os problemas encontrados em `docs/`.
6. **Seu próprio domínio:** use este projeto como template (troque `seed.js`, `appConfig.js`, as cores em `index.css` **e** `designSystem.js`, e os `docs/`) para o tema do seu trabalho.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de interface (JSX); a "peça de LEGO" do React. |
| **JSX** | Sintaxe parecida com HTML dentro do JavaScript (`className`, `htmlFor`, `{expressões}`). |
| **Props** | Parâmetros que um componente recebe, como atributos de uma tag. |
| **children** | Prop especial com o conteúdo entre a tag de abertura e a de fechamento. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **`useEffect`** | Roda código depois de desenhar (buscar dados, timers, ouvintes); pode devolver uma limpeza. |
| **`useRef`** | Caixinha que guarda um valor (ou um elemento do DOM) sem redesenhar. |
| **`useMemo` / `useCallback`** | Guardam um cálculo/uma função entre renderizações. |
| **`useId`** | Gera ids únicos para ligar `label` e campo. |
| **Hook personalizado** | Função `useAlgo` que reúne lógica reutilizável com outros hooks. |
| **Context** | Forma de compartilhar dados/funções com toda a árvore sem passar props uma a uma. |
| **`forwardRef`** | Permite que um componente repasse um `ref` para um elemento interno. |
| **Rota / SPA** | Endereço → componente, trocado sem recarregar a página. |
| **`Outlet`** | Lugar onde a rota filha aparece dentro do layout. |
| **Search params** | A parte `?q=...&categoria=...` da URL, lida com `useSearchParams`. |
| **Promise / async-await** | Valor que chega no futuro; `await` espera por ele. |
| **localStorage** | Armazenamento de textos no navegador que sobrevive a recarregar a página. |
| **Token (design)** | Valor de design com nome (cor, fonte, espaço) guardado em variável CSS. |
| **WCAG / POUR** | Diretrizes de acessibilidade web: Perceptível, Operável, Compreensível, Robusto. |
| **ARIA** | Atributos (`aria-label`, `aria-live`, `aria-current`...) que dão significado extra a leitores de tela. |
| **`aria-live`** | Região cujo conteúdo novo é anunciado automaticamente pelo leitor de tela. |
| **Rewrite** | Regra do servidor que entrega o `index.html` para qualquer endereço (necessário para SPAs). |

### Referências oficiais

- React — <https://react.dev/learn>
- Vite — <https://vite.dev/guide/>
- React Router — <https://reactrouter.com>
- React Icons — <https://react-icons.github.io/react-icons/>
- MDN Web Docs (HTML, CSS, JS, `<dialog>`, `localStorage`) — <https://developer.mozilla.org/pt-BR/>
- WCAG 2.2 — <https://www.w3.org/TR/WCAG22/>
- WAI-ARIA Authoring Practices — <https://www.w3.org/WAI/ARIA/apg/>
- 10 heurísticas de Nielsen — <https://www.nngroup.com/articles/ten-usability-heuristics/>
- GOV.UK Design System (resumo de erros) — <https://design-system.service.gov.uk/>
- Vercel + Vite — <https://vercel.com/docs/frameworks/vite>

Bom trabalho! Agora você não só tem o projeto: você sabe montá-lo de novo, peça por peça. 🧱
