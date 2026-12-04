# 🧱 Tutorial: construindo o Consulta Brasil passo a passo

> Você vai construir, do zero, um site em React com cinco consultas a APIs públicas brasileiras: **endereço pelo CEP**, **CEP pelo endereço**, **empresa pelo CNPJ**, **feriados nacionais** e **cidades de um DDD**. Tudo direto do navegador, sem backend e sem chave de API.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a base vazia e vai encaixando uma peça de cada vez. Cada peça é pequena, tem um motivo para existir e, no final de cada etapa, você confere se ela encaixou (✅ Checkpoint). No fim, a sua montagem vai ser igual ao projeto que está nesta pasta.

> 💡 **Combinado importante:** digite o código você mesmo. Copiar e colar (ou pedir para uma IA gerar) até funciona, mas você não aprende. Quando travar, compare com o arquivo de mesmo nome no repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e entender a função de cada arquivo.
- Pensar em **componentes**, passar dados por **props** e usar `children`.
- Guardar dados que mudam com **estado** (`useState`) e reagir a mudanças com **efeitos** (`useEffect`).
- Criar seus próprios **hooks** (`useRequest`, `useDebouncedValue`, `useHashTab`...).
- Chamar APIs com `fetch` + `async/await`, tratando **timeout**, **cancelamento**, **erros HTTP** e **cache**.
- Usar um **plano B** (fallback): se uma API falha, outra responde.
- Aplicar **máscaras** e **validações** (CEP, CNPJ com dígitos verificadores, DDD).
- Guardar dados no navegador com **localStorage** e gerar arquivos para download (`.ics`).
- Publicar o site na **Vercel**.

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
|---|---|---|
| **Node.js 20 ou mais novo** (recomendado: a versão LTS) | Rodar o Vite e instalar pacotes | [nodejs.org](https://nodejs.org). Depois confira com `node -v` e `npm -v` no terminal. |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Navegador moderno** (Chrome, Edge, Firefox) | Ver o site e usar o DevTools (F12) | — |
| **Conta no GitHub e na Vercel** (opcional) | Publicar o site no final | [github.com](https://github.com) e [vercel.com](https://vercel.com) (dá para entrar com a conta do GitHub) |

🎉 **Boa notícia:** este projeto **não precisa de chave de API**. As três APIs usadas (ViaCEP, BrasilAPI e IBGE) são gratuitas, abertas e liberam **CORS**. Ou seja, não existe `.env` nem variável de ambiente aqui.

> **🤔 O que é CORS?** É uma regra de segurança do navegador: uma página em `meusite.com` só pode ler respostas de `outrosite.com` se esse outro site disser "pode, eu deixo". As três APIs dizem "pode" (enviam o cabeçalho `Access-Control-Allow-Origin`). Por isso o React consegue chamá-las direto, sem um servidor intermediário.

Teste as APIs no próprio navegador antes de começar. Cole cada endereço na barra e veja o JSON:

- `https://viacep.com.br/ws/30535901/json/`
- `https://brasilapi.com.br/api/cnpj/v1/00000000000191`
- `https://brasilapi.com.br/api/feriados/v1/2026`
- `https://brasilapi.com.br/api/ddd/v1/31`
- `https://servicodados.ibge.gov.br/api/v1/localidades/estados/MG/municipios?orderBy=nome`

---

## 🗺️ Mapa das peças

Esta é a ordem em que você vai encaixar as peças. Repare que começamos pelo que é visual e simples, descemos para a "fiação" (HTTP, serviços, hooks) e só depois montamos as telas que usam tudo isso.

```
Peça 1  Projeto Vite do zero ........................ npm create vite, limpeza, dependências
Peça 2  Estilo base e moldura da página ............. index.html, index.css, PageLayout
Peça 3  As abas ...................................... App.jsx + hook useHashTab
Peça 4  Configuração e funções de texto ............. config/appConfig.js, core/text.js, core/cep.js
Peça 5  Tipos de erro ................................ core/exceptions.js
Peça 6  O "fetch turbinado" .......................... core/http.js
Peça 7  Os serviços (um por API) + plano B .......... services/*
Peça 8  Hooks de requisição e debounce .............. hooks/useRequest.js, hooks/useDebouncedValue.js
Peça 9  Kit de interface ............................. components/ui/*
Peça 10 Estado + Cidade encadeados .................. StateCitySelect + useCities
Peça 11 Formulário de endereço pelo CEP ............. AddressForm/* + useSavedAddresses
Peça 12 Buscar CEP pelo endereço .................... CepSearch + ponte entre abas
Peça 13 Consulta de CNPJ ............................. core/cnpj.js, core/format.js, CnpjLookup/*
Peça 14 Feriados nacionais ........................... core/holidays.js, utils/download.js, Holidays/*
Peça 15 DDD ........................................... DddLookup/*
Peça 16 Lint, build e deploy na Vercel
```

E esta é a árvore de pastas a que você vai chegar:

```
ConsultaBrasil/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.png
│   ├── pucminas-logo.png
│   └── logos/
│       └── viacep.png
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── assets/images/        → pucminas-logo.png, brasilapi-logo.png
    ├── config/
    │   └── appConfig.js
    ├── core/                 → regras "puras" (sem React)
    │   ├── cep.js  cnpj.js  exceptions.js  format.js
    │   ├── holidays.js  http.js  text.js
    ├── services/             → um arquivo por API
    │   ├── viaCepService.js  brasilApiService.js
    │   ├── ibgeService.js    locationService.js
    ├── hooks/
    │   ├── useRequest.js  useDebouncedValue.js  useHashTab.js
    │   ├── useCities.js   useSavedAddresses.js
    ├── utils/
    │   ├── clipboard.js  download.js
    └── components/
        ├── PageLayout/       PageLayout.jsx + .css
        ├── ui/               Field, Spinner, StatusMessage, CopyButton, SourceInfo + ui.css
        ├── StateCitySelect/  StateCitySelect.jsx
        ├── AddressForm/      AddressForm, CepDetails, SavedAddresses, addressText.js
        ├── CepSearch/        CepSearch.jsx + .css
        ├── CnpjLookup/       CnpjLookup, CnpjResult + .css
        ├── Holidays/         Holidays.jsx + .css
        └── DddLookup/        DddLookup.jsx + .css
```

> **🤔 Por que tantas pastas?** Cada pasta tem uma responsabilidade só. `core/` não sabe que o React existe (são funções JavaScript comuns, fáceis de testar). `services/` só sabe falar com APIs. `hooks/` liga as APIs ao React. `components/` só desenha a tela. Quando algo quebra, você sabe onde procurar.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto com o Vite

O **Vite** é a ferramenta que cria o projeto, roda um servidor local com recarga automática e, no final, empacota tudo para publicar.

No terminal, dentro da pasta onde você guarda seus projetos:

```bash
npm create vite@latest ConsultaBrasil -- --template react
cd ConsultaBrasil
npm install
```

- `--template react` escolhe React com JavaScript (sem TypeScript).
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

### 1.2 Instalar o que o projeto usa

```bash
npm install react-icons
npm install -D oxlint
```

| Pacote | Tipo | Para que serve |
|---|---|---|
| `react` e `react-dom` | dependência | A biblioteca React e a parte que desenha no navegador (já vêm do template). |
| `react-icons` | dependência | Milhares de ícones como componentes. Vamos usar o pacote **Feather** (`react-icons/fi`): `FiSearch`, `FiHome`, `FiCopy`... |
| `vite` e `@vitejs/plugin-react` | dev | O servidor/empacotador e o plugin que ensina o Vite a entender JSX. |
| `oxlint` | dev | Um **linter**: lê seu código e aponta erros prováveis (variável não usada, etc.). É bem rápido. |
| `@types/react`, `@types/react-dom` | dev | Dão autocompletar melhor no VS Code. |

> "dev" (`-D`) quer dizer que o pacote só é usado enquanto você desenvolve; ele não vai para o site publicado.

O template do Vite pode vir com **ESLint**. Este projeto usa o **oxlint** no lugar. Se existir um `eslint.config.js`, apague-o e desinstale os pacotes `eslint*` (`npm uninstall eslint @eslint/js eslint-plugin-react-hooks eslint-plugin-react-refresh globals`, se aparecerem no seu `package.json`).

Agora deixe a parte de `scripts` do `package.json` assim:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

E confira o `vite.config.js` (o template já gera praticamente igual):

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
});
```

### 1.3 Limpar o template

O Vite cria uma página de demonstração com um contador. Vamos jogá-la fora:

1. Apague `src/App.css` e o conteúdo de `src/assets/` (o logo do React).
2. Apague tudo dentro de `src/index.css` (vamos reescrever).
3. Apague os arquivos de `public/` que vieram no template.
4. Troque o `src/App.jsx` por isto:

```jsx
function App() {
  return <h1>Consulta Brasil</h1>;
}

export default App;
```

O `src/main.jsx` fica assim:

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

O que está acontecendo:

- `createRoot(document.getElementById("root"))` pega a `<div id="root">` do `index.html`. É ali que o React vai desenhar tudo.
- `.render(<App />)` desenha o componente `App`.
- `<StrictMode>` é um "modo exigente" que só vale em desenvolvimento: ele roda alguns efeitos **duas vezes** de propósito para revelar bugs. Guarde essa informação, ela vai ser útil na Peça 8.

> **🤔 O que é um componente?** Uma função JavaScript que **devolve um pedaço de tela** escrito em **JSX** (um HTML dentro do JavaScript). O nome começa com letra maiúscula (`App`, `PageLayout`) e você o usa como se fosse uma tag: `<App />`.

### ✅ Checkpoint

```bash
npm run dev
```

Abra o endereço que aparecer (normalmente `http://localhost:5173`). Você deve ver só o título **Consulta Brasil** em fonte padrão. Base pronta!

---

## Peça 2 — Estilo base e a moldura da página

### 2.1 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Consulta Brasil - React</title>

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

- `lang="pt-BR"` ajuda leitores de tela e o corretor do navegador.
- A fonte **Montserrat** vem do Google Fonts.
- O `<script type="module">` é a porta de entrada: ele carrega o `main.jsx`.

### 2.2 As imagens: `public/` × `src/assets/`

Coloque as imagens assim (pegue-as da pasta do projeto no repositório):

- `public/favicon.png`, `public/pucminas-logo.png`, `public/logos/viacep.png`
- `src/assets/images/pucminas-logo.png`, `src/assets/images/brasilapi-logo.png`

> **🤔 Por que dois lugares?**
> - O que está em **`public/`** é copiado do jeito que está e acessado por um caminho fixo, começando com `/` (ex.: `"/logos/viacep.png"`). Bom para favicon e arquivos que você quer trocar sem mexer no código.
> - O que está em **`src/assets/`** é **importado** no JavaScript (`import pucLogo from "..."`). O Vite otimiza e coloca um "código" no nome do arquivo para o navegador não usar uma versão velha do cache. E, se o arquivo não existir, o build avisa.

### 2.3 O `src/index.css`

Comece com um reset e as **variáveis CSS** (as cores do projeto em um lugar só):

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
  --radius: 12px;
  /* ... e as cores de erro, sucesso e aviso */
}
```

Depois do `:root`, o arquivo define o `body` (fundo, fonte Montserrat, conteúdo centralizado com flexbox). Copie os detalhes visuais do `src/index.css` do repositório: o que importa aqui é entender que **todas as cores vêm de variáveis** como `var(--brand)`. Se um dia quiser mudar o azul, você troca em um lugar só.

### 2.4 O componente `PageLayout`

Crie `src/components/PageLayout/PageLayout.jsx`. Ele é a "moldura": faixa azul com logos, título, área de conteúdo e rodapé.

Comece pela parte principal:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import brasilApiLogo from "../../assets/images/brasilapi-logo.png";
import "./PageLayout.css";

const PageLayout = ({ title, description, children }) => (
  <div className="page-container">
    <header className="page-hero">
      <img src={pucLogo} alt="Logo PUC Minas" className="page-hero-puc" />
      <span className="page-hero-divider" aria-hidden="true" />
      <div className="page-hero-apis">{/* logos das APIs, já já */}</div>
    </header>

    <section className="page-intro">
      <span className="page-label">PUC MINAS</span>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">
      Projeto didático · PUC Minas · React + Vite · Dados: ViaCEP, BrasilAPI e IBGE
    </footer>
  </div>
);

export default PageLayout;
```

Três ideias novas aqui:

1. **Props**: `{ title, description, children }` são os "parâmetros" do componente. Quem usa escreve `<PageLayout title="..." description="...">`. É como os atributos de uma tag HTML.
2. **`children`**: é tudo o que você coloca **entre** a tag de abertura e a de fechamento. O `PageLayout` não sabe o que vai ali dentro, só reserva o espaço (`<main>{children}</main>`). É uma peça de LEGO com um "encaixe" no meio.
3. **`{description && <p>...</p>}`**: renderização condicional. Se `description` estiver vazio, nada é desenhado.

> **⚠️ Erro comum:** em JSX é `className`, não `class` (porque `class` é palavra reservada do JavaScript).

### 2.5 Logos das APIs com "plano B"

A logo do ViaCEP fica em `public/`. Se alguém esquecer de colocar o arquivo, em vez de uma imagem quebrada vamos mostrar o nome em texto. Para isso precisamos que o componente **lembre** se a imagem falhou: é o nosso primeiro **estado**.

No mesmo arquivo, acima do `PageLayout`:

```jsx
import { useState } from "react";

const VIACEP_LOGO = "/logos/viacep.png";

function ApiLogo({ src, name, href }) {
  const [failed, setFailed] = useState(false);
  return (
    <a className="page-hero-api" href={href} target="_blank" rel="noreferrer" title={`Abrir o site ${name}`}>
      {failed ? (
        <span className="page-hero-api-text">{name}</span>
      ) : (
        <img src={src} alt={`Logo ${name}`} onError={() => setFailed(true)} />
      )}
    </a>
  );
}
```

E dentro da `<div className="page-hero-apis">`:

```jsx
<ApiLogo src={VIACEP_LOGO} name="ViaCEP" href="https://viacep.com.br" />
<ApiLogo src={brasilApiLogo} name="BrasilAPI" href="https://brasilapi.com.br" />
```

> **🤔 O que é estado (`useState`)?** É a **memória** de um componente. `useState(false)` devolve um par: o valor atual (`failed`) e uma função para trocá-lo (`setFailed`). Quando você chama `setFailed(true)`, o React **desenha o componente de novo** com o valor novo. Uma variável comum (`let failed = false`) não faria a tela mudar.

Crie também o `PageLayout.css` com as classes `page-container`, `page-hero`, `page-hero-puc`, `page-hero-divider`, `page-hero-apis`, `page-hero-api`, `page-hero-api-text`, `page-intro`, `page-label`, `page-description`, `page-divider`, `page-content` e `page-footer`. Consulte o arquivo final no repositório para o visual (degradê azul, card branco com sombra, ajustes para celular).

Agora use a moldura no `App.jsx`:

```jsx
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      title="Consulta Brasil"
      description="Endereço pelo CEP, CEP pelo endereço, empresas pelo CNPJ, feriados nacionais e DDDs, direto das APIs públicas ViaCEP, BrasilAPI e IBGE."
    >
      <p>O conteúdo das abas vai aqui.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint

Você deve ver o card com a faixa azul, a logo da PUC Minas, as logos do ViaCEP e da BrasilAPI, o título, a descrição e o rodapé. Experimente renomear `public/logos/viacep.png` por um instante: o texto "ViaCEP" aparece no lugar. Volte o nome depois.

---

## Peça 3 — As abas (e a aba guardada na URL)

O site tem cinco abas. Queremos que:
- a aba atual apareça na URL (`#cnpj`, `#feriados`), para dar para mandar o link de uma aba;
- o botão **Voltar** do navegador funcione.

### 3.1 O hook `useHashTab`

Crie `src/hooks/useHashTab.js`:

```js
import { useCallback, useEffect, useState } from "react";

export default function useHashTab(ids, fallback) {
  const read = useCallback(() => {
    const hash = window.location.hash.slice(1);
    return ids.includes(hash) ? hash : fallback;
  }, [ids, fallback]);

  const [tab, setTabState] = useState(read);
  // ...continua
}
```

- `window.location.hash` é a parte da URL depois do `#`. O `.slice(1)` tira o `#`.
- Se o hash não for uma aba conhecida, usamos o `fallback` (a aba padrão).
- `useState(read)`: passando uma **função**, o React só a chama na primeira vez (estado inicial "preguiçoso").

> **🤔 O que é um hook?** Toda função do React que começa com `use` (`useState`, `useEffect`...) é um hook. Você também pode criar os seus: um hook personalizado é só uma função `useAlgumaCoisa` que usa outros hooks por dentro. Serve para **reaproveitar lógica** entre componentes.

Agora vamos **ouvir** quando o hash muda (usuário clicou em Voltar, por exemplo):

```js
  useEffect(() => {
    const onChange = () => setTabState(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, [read]);
```

> **🤔 O que é `useEffect`?** É o lugar para fazer coisas que estão "fora" do desenho da tela: ouvir eventos do navegador, chamar APIs, iniciar timers. Ele roda **depois** que a tela é desenhada. A função que você **retorna** é a "faxina": o React a chama antes de rodar o efeito de novo ou quando o componente some. Aqui, a faxina remove o ouvinte para não acumular ouvintes repetidos.
>
> O array `[read]` é a **lista de dependências**: o efeito só roda de novo se algum item da lista mudar.

Por fim, a função para trocar de aba:

```js
  const setTab = useCallback((id) => {
    if (window.location.hash.slice(1) !== id) window.location.hash = id;
    setTabState(id);
  }, []);

  return [tab, setTab];
```

O hook devolve um par, igualzinho ao `useState`. Quem usa nem percebe que existe uma URL por trás.

> `useCallback` "congela" a função entre um desenho e outro, para que ela não seja recriada à toa. Isso importa quando a função entra na lista de dependências de um efeito (como `read` entrou ali em cima).

### 3.2 A barra de abas no `App.jsx`

No topo do `App.jsx`, declare as abas **fora** do componente (elas nunca mudam):

```jsx
import { useState } from "react";
import { FiBriefcase, FiCalendar, FiHome, FiPhone, FiSearch } from "react-icons/fi";
import PageLayout from "./components/PageLayout/PageLayout";
import useHashTab from "./hooks/useHashTab";

const TABS = [
  { id: "endereco", label: "Endereço", icon: FiHome },
  { id: "buscar-cep", label: "Buscar CEP", icon: FiSearch },
  { id: "cnpj", label: "CNPJ", icon: FiBriefcase },
  { id: "feriados", label: "Feriados", icon: FiCalendar },
  { id: "ddd", label: "DDD", icon: FiPhone },
];
const IDS = TABS.map((t) => t.id);
```

> **⚠️ Erro comum:** se você escrever `const IDS = TABS.map(...)` **dentro** do componente, um array novo é criado a cada desenho. Como `ids` é dependência do `useCallback` em `useHashTab`, o efeito ficaria reinstalando o ouvinte toda hora. Constantes ficam fora do componente.

Dentro de `App`, desenhe os botões com `.map()`:

```jsx
function App() {
  const [tab, setTab] = useHashTab(IDS, "endereco");

  return (
    <PageLayout title="Consulta Brasil" description="...">
      <div className="cb">
        <nav className="cb-tabs" role="tablist" aria-label="Consultas">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              className={tab === id ? "is-active" : ""}
              onClick={() => setTab(id)}
            >
              <Icon aria-hidden="true" /> {label}
            </button>
          ))}
        </nav>
      </div>
    </PageLayout>
  );
}
```

- `.map()` transforma cada item do array em um `<button>`.
- `key={id}` é obrigatório em listas: ajuda o React a saber qual item é qual quando a lista muda.
- `icon: Icon` renomeia a propriedade para começar com maiúscula, assim dá para usar `<Icon />` como componente.
- Os atributos `role` e `aria-*` dizem aos leitores de tela que isso é um grupo de abas.

### 3.3 Painéis que só nascem quando são abertos

Abaixo da `<nav>`, um painel por aba:

```jsx
{TABS.map(({ id }) => (
  <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={tab !== id}>
    {visited.has(id) && panels[id]}
  </div>
))}
```

E, antes do `return`, o controle de "abas já visitadas":

```jsx
const [visited, setVisited] = useState(() => new Set([tab]));
if (!visited.has(tab)) setVisited(new Set([...visited, tab]));

const panels = {
  endereco: <p>Endereço (em breve)</p>,
  "buscar-cep": <p>Buscar CEP (em breve)</p>,
  cnpj: <p>CNPJ (em breve)</p>,
  feriados: <p>Feriados (em breve)</p>,
  ddd: <p>DDD (em breve)</p>,
};
```

> **🤔 Por que assim?** Duas vontades ao mesmo tempo:
> 1. Não chamar a API de feriados se o usuário nunca abrir a aba Feriados. Por isso o painel só é **montado** na primeira visita (`visited.has(id) && ...`).
> 2. Não perder o que foi digitado ao trocar de aba. Por isso, depois de montado, o painel só fica **escondido** (`hidden`), não é destruído.
>
> Usamos um `Set` (um conjunto sem repetição) e sempre criamos um **novo** `Set` ao mudar. O React só percebe mudanças quando o valor é um objeto novo.

Agora crie `src/components/ui/ui.css` e importe-o no `App.jsx` (`import "./components/ui/ui.css";`). Por enquanto, escreva as classes `.cb` e `.cb-tabs` (incluindo `.cb-tabs button.is-active`). Esse arquivo vai crescer a cada peça; consulte o original para o visual.

### ✅ Checkpoint

Clique nas abas: o texto muda e a URL ganha `#cnpj`, `#feriados`... Aperte **Voltar** no navegador: a aba anterior volta. Recarregue a página com `#ddd` na URL: a aba DDD abre direto.

---

## Peça 4 — Configuração e funções de texto

Antes de falar com APIs, vamos preparar peças pequenas e "puras" (sem React).

### 4.1 `src/config/appConfig.js`

Tudo que talvez você queira mudar fica em um arquivo só:

```js
export const API = {
  VIACEP: "https://viacep.com.br/ws",
  BRASILAPI: "https://brasilapi.com.br/api",
  IBGE: "https://servicodados.ibge.gov.br/api/v1/localidades",
};

export const TIMING = {
  CEP_DEBOUNCE_MS: 400,
  STREET_DEBOUNCE_MS: 600,
  CNPJ_DEBOUNCE_MS: 500,
  DDD_DEBOUNCE_MS: 300,
  REQUEST_TIMEOUT_MS: 8000,
};
```

Em seguida, a lista dos 27 estados (eles não mudam, então não vale a pena buscar numa API):

```js
export const UFS = [
  { sigla: "AC", nome: "Acre", regiao: "Norte" },
  { sigla: "AL", nome: "Alagoas", regiao: "Nordeste" },
  // ... os 27 estados (veja o arquivo final)
];

export const REGIOES = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];

export const UF_BY_SIGLA = Object.fromEntries(UFS.map((uf) => [uf.sigla, uf]));
```

`UF_BY_SIGLA` transforma a lista em um "dicionário": `UF_BY_SIGLA.MG` devolve `{ sigla: "MG", nome: "Minas Gerais", regiao: "Sudeste" }` na hora, sem precisar procurar na lista.

Por fim, os exemplos dos botões "Usar exemplo" e a chave do localStorage:

```js
export const EXAMPLES = {
  CEP: "30535-901", // PUC Minas, Coração Eucarístico (BH)
  STREET: { uf: "MG", cityCode: "3106200", street: "Afonso Pena" },
  CNPJ: "00.000.000/0001-91", // Banco do Brasil
  DDD: "31",
};

export const STORAGE_KEY = "consulta-brasil:enderecos";
```

### 4.2 `src/core/text.js`

```js
export const onlyDigits = (value = "") => String(value).replace(/\D/g, "");
```

`\D` (maiúsculo) significa "qualquer coisa que **não** é dígito". `"30535-901"` vira `"30535901"`.

```js
export const normalize = (value = "") =>
  String(value)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
```

Tira acentos e deixa minúsculo, para comparar `"São Paulo"` com `"sao paulo"`. O `normalize("NFD")` separa a letra do acento (`ã` vira `a` + `~`) e o `replace` apaga os acentos soltos.

Por último, `titleCase`: a BrasilAPI devolve cidades em MAIÚSCULAS (`"ABADIA DOS DOURADOS"`) e queremos `"Abadia dos Dourados"`. A ideia é: tudo minúsculo, primeira letra de cada palavra maiúscula, menos palavrinhas como `de`, `da`, `dos`. Escreva a função a partir do arquivo final, lendo com atenção cada linha (repare no tratamento de hífen e apóstrofo, como em "Pau-d'Alho").

### 4.3 `src/core/cep.js`

```js
import { onlyDigits } from "./text";

export const CEP_LENGTH = 8;

export function maskCep(value) {
  const digits = onlyDigits(value).slice(0, CEP_LENGTH);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}
```

A **máscara** é aplicada enquanto a pessoa digita: `"305359"` vira `"30535-9"`. Ela aceita colar `"30535 901"` ou `"30535.901"` e sempre devolve o formato certo.

```js
export const isCompleteCep = (value) => onlyDigits(value).length === CEP_LENGTH;

export function isPlausibleCep(value) {
  const digits = onlyDigits(value);
  return digits.length === CEP_LENGTH && !/^(\d)\1{7}$/.test(digits);
}

export const isCityWideCep = (address) => Boolean(address) && !address.street;
```

- A expressão `/^(\d)\1{7}$/` pega "um dígito seguido do **mesmo** dígito mais 7 vezes" (`00000000`, `11111111`). Esses CEPs não existem, então nem gastamos uma requisição.
- **CEP geral**: cidades pequenas têm um CEP só para a cidade toda. O ViaCEP devolve a cidade, mas sem rua. Vamos tratar isso no formulário.

### ✅ Checkpoint

Ainda não há nada novo na tela, mas dá para testar no console. Adicione temporariamente no `App.jsx`:

```js
import { maskCep, isPlausibleCep } from "./core/cep";
console.log(maskCep("30535901"), isPlausibleCep("11111111"));
```

Abra o DevTools (F12 → Console): deve aparecer `30535-901 false`. Depois apague essas duas linhas.

---

## Peça 5 — Tipos de erro

Uma requisição pode dar errado de vários jeitos: sem internet, API lenta, CEP que não existe, excesso de consultas... Cada um merece uma mensagem e um ícone diferente. Vamos criar uma **classe de erro para cada caso** em `src/core/exceptions.js`.

A classe base:

```js
export class ApiError extends Error {
  constructor(message, { source, status, retryable = true } = {}) {
    super(message);
    this.name = "ApiError";
    this.source = source;     // "ViaCEP", "BrasilAPI", "IBGE"
    this.status = status;     // código HTTP, quando houver
    this.retryable = retryable;
  }
}
```

- `extends Error` herda tudo de um erro comum (mensagem, pilha de chamadas).
- `retryable` diz se faz sentido mostrar o botão "Tentar de novo". Tentar de novo um CEP que não existe não adianta nada.

As filhas especializam a mãe:

```js
export class NotFoundError extends ApiError {
  constructor(message, options) {
    super(message, { ...options, retryable: false });
    this.name = "NotFoundError";
  }
}
```

Seguindo o mesmo molde, crie:

| Classe | Quando | `retryable` |
|---|---|---|
| `NotFoundError` | API respondeu, mas não achou (404) | não |
| `InvalidInputError` | dado inválido (400) | não |
| `TimeoutError(source, ms)` | demorou mais que o limite. Mensagem: `` `${source} demorou mais de ${ms / 1000} s para responder.` `` | sim |
| `NetworkError(source)` | sem internet, CORS ou servidor fora do ar | sim |
| `RateLimitError(source)` | muitas consultas seguidas (429), com `status: 429` | sim |

E uma função para reconhecer cancelamentos (que **não** são erros de verdade):

```js
export function isAbortError(error) {
  return error?.name === "AbortError";
}
```

> **🤔 Por que `name`?** A interface vai olhar `error.name` para escolher o ícone (lupa para "não encontrado", wi-fi cortado para "sem rede", relógio para "demorou"). É mais simples do que testar `instanceof` em cada componente.

---

## Peça 6 — O "fetch turbinado" (`core/http.js`)

Esta é a peça mais importante da fiação. Todas as chamadas de API vão passar por **uma única função**, `fetchJson`. Ela resolve quatro problemas que o `fetch()` puro não resolve sozinho:

1. **Timeout**: o `fetch()` espera para sempre. O nosso desiste depois de 8 segundos.
2. **Cancelamento**: se o usuário digitar outro CEP, a busca antiga é abortada.
3. **Erros HTTP**: o `fetch()` só "falha" quando não há rede. Um 404 ou 500 chega como sucesso! Nós transformamos isso em erros.
4. **Cache**: o mesmo endereço não é buscado duas vezes na mesma sessão.

> **🤔 `fetch` e `async/await` em 30 segundos.** `fetch(url)` pede dados a um servidor e devolve uma **Promise** (uma "promessa" de resposta futura). Com `await` você espera essa promessa sem travar o navegador, e escreve o código de cima para baixo como se fosse síncrono. Só dá para usar `await` dentro de uma função marcada com `async`.

### 6.1 Cache e assinatura

```js
import { TIMING } from "../config/appConfig";
import { ApiError, InvalidInputError, NetworkError, NotFoundError, RateLimitError, TimeoutError } from "./exceptions";

const cache = new Map();

export async function fetchJson(
  url,
  { source, signal, timeoutMs = TIMING.REQUEST_TIMEOUT_MS, notFoundMessage, useCache = true } = {}
) {
  if (useCache && cache.has(url)) {
    return { data: cache.get(url), url, ms: 0, cached: true, source };
  }
  // ...
}
```

O `Map` fica **fora** da função, então ele sobrevive entre chamadas: é a memória do cache. A chave é a própria URL.

Repare no formato de retorno: não devolvemos só os dados, mas `{ data, url, ms, cached, source }`. Isso vai alimentar um painel que mostra ao aluno de onde veio cada resposta e quanto tempo levou (Peça 9).

### 6.2 Timeout + cancelamento com `AbortController`

```js
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener("abort", forwardAbort);
```

> **🤔 O que é `AbortController`?** É um "botão de cancelar" para o `fetch`. Você passa `controller.signal` para o `fetch`, e quando chama `controller.abort()`, a requisição para na hora e o `fetch` lança um erro com `name === "AbortError"`.

Aqui temos **dois** motivos para cancelar: o nosso timer (timeout) e um `signal` que vem de fora (o componente que pediu desistiu). Por isso criamos o nosso controller e "repassamos" o cancelamento externo para ele. A variável `timedOut` serve para descobrir, depois, qual dos dois cancelou.

### 6.3 Chamar e classificar falhas de rede

```js
  const started = performance.now();
  let response;

  try {
    response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (timedOut) throw new TimeoutError(source, timeoutMs);
    if (error.name === "AbortError") throw error; // cancelado: quem chamou ignora
    throw new NetworkError(source);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  }

  const ms = Math.round(performance.now() - started);
```

- O `finally` roda **sempre**, com sucesso ou erro: é a faxina (desliga o timer e o ouvinte).
- `performance.now()` mede o tempo em milissegundos com precisão.

### 6.4 Transformar status HTTP em erros

```js
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const apiMessage = body?.message || body?.errors?.[0]?.message;

    if (response.status === 404) {
      throw new NotFoundError(notFoundMessage || apiMessage || "Nada encontrado.", { source, status: 404 });
    }
    if (response.status === 400) {
      throw new InvalidInputError(apiMessage || "Dado inválido.", { source, status: 400 });
    }
    if (response.status === 429) throw new RateLimitError(source);

    throw new ApiError(`${source} respondeu com erro ${response.status}. Tente de novo em instantes.`, {
      source,
      status: response.status,
    });
  }
```

`response.ok` é `true` para status entre 200 e 299. O `.catch(() => null)` evita um segundo erro caso o corpo da resposta não seja JSON.

### 6.5 Sucesso

```js
  const data = await response.json();
  if (useCache) cache.set(url, data);
  return { data, url, ms, cached: false, source };
}

export function clearCache() {
  cache.clear();
}
```

> **⚠️ Erro comum:** esquecer o `await` antes de `response.json()`. Sem ele, `data` vira uma Promise em vez do objeto, e `data.cep` dá `undefined`.

---

## Peça 7 — Os serviços (um arquivo por API) e o plano B

Um **serviço** é o único lugar que conhece os detalhes de uma API: URL, nomes dos campos, manias. Os componentes nunca montam URLs.

### 7.1 `services/viaCepService.js`

O ViaCEP responde com campos em português (`logradouro`, `bairro`, `localidade`...). Vamos converter para um **formato de endereço nosso**, que será o mesmo não importa qual API respondeu:

```js
import { API } from "../config/appConfig";
import { NotFoundError } from "../core/exceptions";
import { fetchJson } from "../core/http";
import { onlyDigits } from "../core/text";

const SOURCE = "ViaCEP";

const toAddress = (data) => ({
  cep: data.cep,
  street: data.logradouro || "",
  complement: data.complemento || "",
  unit: data.unidade || "",
  neighborhood: data.bairro || "",
  city: data.localidade || "",
  cityCode: data.ibge || "",
  uf: data.uf || "",
  state: data.estado || "",
  region: data.regiao || "",
  ddd: data.ddd || "",
});
```

Agora a busca pelo CEP. Atenção para uma mania do ViaCEP:

```js
export async function getAddressByCep(cep, { signal } = {}) {
  const result = await fetchJson(`${API.VIACEP}/${onlyDigits(cep)}/json/`, { source: SOURCE, signal });

  if (result.data.erro) {
    throw new NotFoundError("Esse CEP não existe ou não está na base do ViaCEP.", { source: SOURCE });
  }
  return { ...result, address: toAddress(result.data) };
}
```

> **⚠️ Erro comum:** achar que um CEP inexistente volta 404. No ViaCEP ele volta **200** com `{ "erro": "true" }`. Por isso testamos `result.data.erro` depois.

E a busca reversa (estado + cidade + rua → lista de CEPs):

```js
export async function searchCepByAddress(uf, city, street, { signal } = {}) {
  const url = `${API.VIACEP}/${uf}/${encodeURIComponent(city)}/${encodeURIComponent(street.trim())}/json/`;
  const result = await fetchJson(url, { source: SOURCE, signal });

  if (!Array.isArray(result.data) || result.data.length === 0) {
    throw new NotFoundError(`Nenhum CEP encontrado para “${street.trim()}” em ${city}.`, { source: SOURCE });
  }
  return { ...result, addresses: result.data.map(toAddress) };
}
```

`encodeURIComponent` transforma espaços e acentos em algo seguro para URL (`"Belo Horizonte"` vira `"Belo%20Horizonte"`).

### 7.2 `services/ibgeService.js`

```js
import { API } from "../config/appConfig";
import { fetchJson } from "../core/http";

export async function getCities(uf, { signal } = {}) {
  const result = await fetchJson(`${API.IBGE}/estados/${uf}/municipios?orderBy=nome`, {
    source: "IBGE",
    signal,
  });
  return {
    ...result,
    cities: result.data.map((c) => ({ code: String(c.id), name: c.nome })),
  };
}
```

Mais uma vez, convertemos para o **nosso** formato: `{ code, name }`.

### 7.3 `services/brasilApiService.js`

A BrasilAPI junta várias fontes públicas. Este arquivo terá cinco funções, todas com o mesmo desenho (chamar `fetchJson` e, se preciso, ajustar os dados):

| Função | Endpoint | Observação |
|---|---|---|
| `getAddressByCep(cep)` | `/cep/v2/{cep}` | Reserva do ViaCEP. Devolve `address` no nosso formato; **não traz** `cityCode` (deixe `""`). Use `notFoundMessage: "Esse CEP não foi encontrado em nenhuma base."` |
| `getCnpj(cnpj)` | `/cnpj/v1/{cnpj}` | Use `cleanCnpj` (Peça 13) na URL. |
| `getHolidays(year)` | `/feriados/v1/{ano}` | Devolve o resultado direto. |
| `getDdd(ddd)` | `/ddd/v1/{ddd}` | Devolve também `state` e `cities` (em `titleCase` e em ordem alfabética). |
| `getCities(uf)` | `/ibge/municipios/v1/{uf}` | Reserva do IBGE. Converte `codigo_ibge`/`nome` para `{ code, name }` e ordena. |

Exemplo de uma delas, para servir de molde:

```js
export async function getDdd(ddd, { signal } = {}) {
  const result = await fetchJson(`${API.BRASILAPI}/ddd/v1/${ddd}`, {
    source: SOURCE,
    signal,
    notFoundMessage: `O DDD ${ddd} não existe.`,
  });
  return {
    ...result,
    state: result.data.state,
    cities: [...result.data.cities].map(titleCase).sort((a, b) => a.localeCompare(b, "pt-BR")),
  };
}
```

`localeCompare(b, "pt-BR")` ordena respeitando o português (o "Á" fica junto do "A").

> Como `getCnpj` usa `cleanCnpj`, que só vamos escrever na Peça 13, crie já o arquivo `src/core/cnpj.js` com esta função e volte a ele depois:
> ```js
> export const CNPJ_LENGTH = 14;
> export const cleanCnpj = (value = "") =>
>   String(value).toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, CNPJ_LENGTH);
> ```

### 7.4 `services/locationService.js` — o plano B

E se o ViaCEP estiver fora do ar? Tentamos a BrasilAPI. E se o IBGE falhar? Também a BrasilAPI. Em vez de repetir esse `try/catch` em todo lugar, criamos uma função genérica:

```js
import { isAbortError, NotFoundError } from "../core/exceptions";
import * as brasilApi from "./brasilApiService";
import * as ibge from "./ibgeService";
import * as viaCep from "./viaCepService";

async function withFallback(primary, secondary) {
  try {
    return await primary();
  } catch (error) {
    if (isAbortError(error)) throw error;
    try {
      const result = await secondary();
      return { ...result, fallbackFrom: error.source, fallbackReason: error.message };
    } catch (secondError) {
      if (isAbortError(secondError)) throw secondError;
      throw error instanceof NotFoundError ? error : secondError;
    }
  }
}
```

Leia com calma:
1. Tenta a primeira API. Deu certo? Devolve.
2. Falhou porque **cancelamos**? Não tente a reserva, só repasse.
3. Senão, tenta a segunda. Se der certo, marca `fallbackFrom` (para a tela avisar "ViaCEP falhou, usei a reserva").
4. Se as duas falharem e a primeira disse "não existe", essa é a mensagem mais útil para o usuário.

Agora as funções que os componentes vão usar:

```js
export const lookupCep = (cep, options) =>
  withFallback(
    () => viaCep.getAddressByCep(cep, options),
    () => brasilApi.getAddressByCep(cep, options)
  );

export const listCities = (uf, options) =>
  withFallback(
    () => ibge.getCities(uf, options),
    () => brasilApi.getCities(uf, options)
  );

export const searchCepByAddress = viaCep.searchCepByAddress;
```

> **🤔 Por que passar funções (`() => ...`) e não as Promises direto?** Se escrevêssemos `withFallback(viaCep.getAddressByCep(cep), brasilApi.getAddressByCep(cep))`, as **duas** requisições começariam ao mesmo tempo. Passando funções, a segunda só é chamada se a primeira falhar.

### ✅ Checkpoint

Teste o serviço no console, colocando temporariamente no `App.jsx`:

```js
import { lookupCep } from "./services/locationService";
lookupCep("30535901").then((r) => console.log(r));
```

No console deve aparecer um objeto com `address.city: "Belo Horizonte"`, `source: "ViaCEP"` e `ms`. Na aba **Network** do DevTools, você verá a requisição para `viacep.com.br`. Apague o teste depois.

---

## Peça 8 — Hooks de requisição e de debounce

Agora vamos ligar a fiação ao React.

### 8.1 `hooks/useDebouncedValue.js`

Sem cuidado, digitar "Afonso Pena" faria **11 requisições**, uma por tecla. O **debounce** espera a pessoa parar de digitar.

```js
import { useEffect, useState } from "react";

export default function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
```

Como funciona: a cada tecla, `value` muda e o efeito roda de novo. Antes disso, a faxina **cancela** o timer anterior. Só quando a pessoa fica `delay` ms sem digitar o timer chega ao fim e `debounced` é atualizado.

> Analogia: é o elevador que espera alguns segundos sem ninguém entrar antes de fechar a porta.

### 8.2 `hooks/useRequest.js`

Este hook é o coração das telas. Ele faz uma requisição **sempre que uma chave (`key`) muda**, cancela a anterior e devolve o estado: `status`, `data`, `error` e uma função `retry`.

Primeiro, o estado:

```js
import { useEffect, useRef, useState } from "react";
import { isAbortError } from "../core/exceptions";

export default function useRequest(fetcher, key, { enabled = true, keepPrevious = false } = {}) {
  const [state, setState] = useState({ status: "idle", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
```

`status` pode ser `"idle"` (parado), `"loading"`, `"success"` ou `"error"`. `attempt` é um contador que só existe para forçar uma nova tentativa.

Depois, um truque com `useRef`:

```js
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });
```

> **🤔 O que é `useRef`?** Uma "caixinha" que guarda um valor entre desenhos **sem** provocar um novo desenho quando muda. Aqui guardamos sempre a versão mais nova da função `fetcher`. Assim não precisamos colocá-la na lista de dependências (ela é recriada a cada desenho, o que dispararia requisições sem parar).

Agora o efeito principal:

```js
  useEffect(() => {
    if (!enabled || key === null || key === undefined || key === "") {
      setState({ status: "idle", data: null, error: null });
      return undefined;
    }

    const controller = new AbortController();
    setState((prev) => ({ status: "loading", data: keepPrevious ? prev.data : null, error: null }));

    fetcherRef
      .current(controller.signal)
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((error) => {
        if (isAbortError(error)) return;
        setState({ status: "error", data: null, error });
      });

    return () => controller.abort();
  }, [key, enabled, attempt, keepPrevious]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
```

- Sem chave (`null`) → não busca nada, fica "idle".
- Com chave → cria um `AbortController`, entra em "loading" e chama o `fetcher` passando o `signal`.
- A **faxina** (`return () => controller.abort()`) roda quando a chave muda: a requisição antiga é cancelada antes da nova começar.
- `keepPrevious: true` mantém o resultado anterior na tela enquanto o novo carrega (evita a tela "piscar").
- `retry()` muda `attempt`, que está nas dependências, então o efeito roda de novo.

> **🤔 Por que cancelar?** Digite `30535-901` e, rapidinho, troque para `01001-000`. Se a primeira resposta chegar **depois** da segunda, a tela mostraria o endereço errado. Isso se chama **condição de corrida**. Cancelar a anterior resolve.
>
> Lembra do `StrictMode`? Em desenvolvimento ele monta, desmonta e monta o componente de novo. Você vai ver no Network uma requisição "cancelada" e outra completa. Isso é normal e prova que a faxina funciona.

Exemplo de uso (vai aparecer de verdade na Peça 11):

```js
const cep = useRequest((signal) => lookupCep(valor, { signal }), completo ? valor : null);
cep.status; // "idle" | "loading" | "success" | "error"
```

---

## Peça 9 — O kit de interface (`components/ui/`)

Peças pequenas e reutilizáveis que todas as abas vão usar. Crie cada uma em seu arquivo.

### 9.1 `Spinner.jsx`

```jsx
export default function Spinner({ label = "Carregando" }) {
  return <span className="cb-spinner" role="status" aria-label={label} />;
}
```

No `ui.css`, `.cb-spinner` é um círculo com borda e uma `@keyframes cb-spin` que gira 360°.

### 9.2 `Field.jsx`

Um campo de formulário padronizado: rótulo, controle, um "adorno" à direita (rodinha, ícone) e uma mensagem embaixo.

```jsx
export default function Field({ id, label, hint, message, error, adornment, highlight, className = "", children }) {
  const classes = ["cb-field", error && "has-error", highlight && "is-filled", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      <label htmlFor={id}>
        {label}
        {hint && <span className="cb-hint">{hint}</span>}
      </label>
      <div className="cb-control">
        {children}
        {adornment && <span className="cb-adornment">{adornment}</span>}
      </div>
      {message && (
        <p id={`${id}-msg`} className={`cb-field-msg${error ? " is-error" : ""}`}>
          {message}
        </p>
      )}
    </div>
  );
}
```

- O truque `[...].filter(Boolean).join(" ")` monta a lista de classes só com as que valem.
- `highlight` pinta o campo de azul claro (classe `is-filled`): vamos usar para mostrar o que o CEP preencheu sozinho.
- O `id` da mensagem (`cep-msg`) será ligado ao input com `aria-describedby`, para o leitor de tela ler a mensagem.

### 9.3 `StatusMessage.jsx`

Uma caixa de aviso que entende os nossos erros da Peça 5:

```jsx
import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiInfo, FiRefreshCw, FiSearch, FiWifiOff, FiClock } from "react-icons/fi";

const ICONS = { NotFoundError: FiSearch, NetworkError: FiWifiOff, TimeoutError: FiClock };
const TONE_ICONS = { error: FiAlertCircle, warning: FiAlertTriangle, success: FiCheckCircle, info: FiInfo };

export default function StatusMessage({ tone = "info", title, children, error, onRetry }) {
  const finalTone = error ? (error.name === "NotFoundError" ? "warning" : "error") : tone;
  const Icon = (error && ICONS[error.name]) || TONE_ICONS[finalTone];
  // ...
}
```

Escolhemos o ícone pelo `error.name`. "Não encontrado" é só um **aviso** (amarelo), não um erro do sistema. O `return` desenha a caixa com o ícone, o título, `error.message` (ou `children`) e, se `error.retryable !== false` e houver `onRetry`, o botão **Tentar de novo** com `FiRefreshCw`. Use `role="alert"` para erros (o leitor de tela anuncia na hora) e `role="status"` para o resto.

### 9.4 `utils/clipboard.js` e `CopyButton.jsx`

Copiar texto tem uma pegadinha: `navigator.clipboard` só existe em páginas **seguras** (HTTPS ou localhost). Em `http://` acessado pela rede (ex.: pelo celular), precisamos do jeito antigo:

```js
export async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Plano B: um <textarea> invisível + document.execCommand("copy")
}
```

Complete o plano B olhando o arquivo final: cria um `textarea`, seleciona, chama `document.execCommand("copy")`, remove e lança um erro se não deu certo.

O botão troca para "Copiado" por 2 segundos:

```jsx
import { useEffect, useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import { copyText } from "../../utils/clipboard";

export default function CopyButton({ text, label = "Copiar", className = "cb-link-button" }) {
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (state === "idle") return undefined;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await copyText(text);
      setState("done");
    } catch {
      setState("fail");
    }
  };
  // return: <button> com FiCheck/FiCopy e o texto "Copiado" / "Não deu para copiar" / label
}
```

> **🤔 Por que o timer fica num `useEffect` e não direto no `copy`?** Porque a faxina do efeito cancela o timer se o componente sumir antes dos 2 segundos. Um `setTimeout` solto tentaria mudar o estado de um componente que não existe mais.

### 9.5 `SourceInfo.jsx` — a "janela de estudo"

Lembra que `fetchJson` devolve `{ data, url, ms, cached, source }`? Este componente mostra isso ao aluno: qual API respondeu, em quanto tempo, se veio do cache, se o plano B foi usado e, ao abrir, a URL chamada e o JSON cru.

```jsx
import { FiCode, FiZap } from "react-icons/fi";
import CopyButton from "./CopyButton";

export default function SourceInfo({ result }) {
  if (!result) return null;
  const json = JSON.stringify(result.data, null, 2);

  return (
    <details className="cb-source">
      <summary>
        <span className="cb-source-chip">Fonte: <strong>{result.source}</strong></span>
        {result.cached ? (
          <span className="cb-source-chip is-cache"><FiZap aria-hidden="true" /> do cache, sem requisição</span>
        ) : (
          <span className="cb-source-chip">{result.ms} ms</span>
        )}
        {/* chip "is-fallback" quando result.fallbackFrom existir */}
        <span className="cb-source-toggle"><FiCode aria-hidden="true" /> Ver resposta da API</span>
      </summary>
      <div className="cb-source-body">
        <div className="cb-source-url">
          <code>GET {result.url}</code>
          <CopyButton text={result.url} label="Copiar URL" />
        </div>
        <pre>{json}</pre>
      </div>
    </details>
  );
}
```

- `<details>`/`<summary>` são HTML puro: um bloco que abre e fecha sem nenhum JavaScript.
- `JSON.stringify(obj, null, 2)` formata o JSON com recuo de 2 espaços.
- `if (!result) return null;` — um componente pode não desenhar nada.

No `ui.css`, crie as classes destas peças: `cb-field`, `cb-control`, `cb-adornment`, `cb-field-msg`, `cb-hint`, `cb-status` (com `is-error`, `is-warning`, `is-success`, `is-info`), `cb-link-button`, `cb-button`, `cb-source*`, `cb-card`, `cb-card-head`, `cb-card-note`, `cb-grid`, `cb-span-2`, `cb-stack`, `cb-columns`, `cb-muted`, `cb-ok`. Consulte o arquivo final para os detalhes visuais.

---

## Peça 10 — Estado e Cidade encadeados

Dois `<select>` ligados: escolhe o estado → a lista de cidades daquele estado é carregada. Vamos usar isso em duas abas.

### 10.1 `hooks/useCities.js`

Graças ao `useRequest`, ficou curtinho:

```js
import { useMemo } from "react";
import { listCities } from "../services/locationService";
import useRequest from "./useRequest";

export default function useCities(uf) {
  const request = useRequest((signal) => listCities(uf, { signal }), uf || null);
  const cities = useMemo(() => request.data?.cities ?? [], [request.data]);
  return { ...request, cities };
}
```

- A **chave** é a própria `uf`. Trocou o estado → nova busca. Sem estado (`""`) → chave `null` → nada.
- `useMemo` guarda o resultado de um cálculo e só refaz quando `request.data` muda. Sem ele, `[]` seria um array **novo** a cada desenho, e quem dependesse de `cities` rodaria efeitos à toa.

### 10.2 `components/StateCitySelect/StateCitySelect.jsx`

As props:

```jsx
export default function StateCitySelect({
  idPrefix, uf, cityCode, cityName, onUfChange, onCityChange, highlight = {}, errors = {},
}) {
  const { cities, status, error, retry } = useCities(uf);
```

> **🤔 Por que o componente não guarda `uf` e `cityCode` num estado próprio?** Porque quem precisa desses valores é o **pai** (o formulário). O componente recebe os valores por props e avisa as mudanças chamando `onUfChange` e `onCityChange`. Isso se chama **componente controlado** e é o jeito React de "subir" informação do filho para o pai.

O select de estados, agrupado por região com `<optgroup>`:

```jsx
<Field id={`${idPrefix}-uf`} label="Estado" highlight={highlight.uf} error={Boolean(errors.uf)} message={errors.uf}>
  <select id={`${idPrefix}-uf`} className="cb-select" value={uf} onChange={(e) => onUfChange(e.target.value)}>
    <option value="">Selecione</option>
    {REGIOES.map((regiao) => (
      <optgroup key={regiao} label={regiao}>
        {UFS.filter((u) => u.regiao === regiao).map((u) => (
          <option key={u.sigla} value={u.sigla}>{u.nome} ({u.sigla})</option>
        ))}
      </optgroup>
    ))}
  </select>
</Field>
```

O select de cidades fica desabilitado enquanto não há estado ou a lista está carregando:

```jsx
<select
  id={`${idPrefix}-city`}
  className="cb-select"
  value={cities.some((c) => c.code === cityCode) ? cityCode : ""}
  onChange={handleCity}
  disabled={!uf || status !== "success"}
>
```

com `handleCity` procurando a cidade escolhida na lista:

```jsx
const handleCity = (event) => {
  const city = cities.find((c) => c.code === event.target.value);
  onCityChange(city ?? { code: "", name: "" });
};
```

Monte também a mensagem de ajuda da cidade ("Escolha o estado primeiro.", "Carregando as cidades...", "853 cidades em MG.") e, se `status === "error"`, mostre `<StatusMessage error={error} onRetry={retry} />`.

**O detalhe esperto:** às vezes temos só o **código** da cidade (exemplo da busca reversa) e às vezes só o **nome** (a BrasilAPI de CEP não devolve o código IBGE). Quando a lista chega, completamos o que falta:

```jsx
useEffect(() => {
  if (cities.length === 0) return;
  if (cityCode) {
    const byCode = cities.find((c) => c.code === cityCode);
    if (byCode && byCode.name !== cityName) onCityChange(byCode);
    return;
  }
  if (cityName) {
    const byName = cities.find((c) => normalize(c.name) === normalize(cityName));
    if (byName) onCityChange(byName);
  }
}, [cities, cityCode, cityName, onCityChange]);
```

> **⚠️ Erro comum:** `onCityChange` está na lista de dependências. Se o pai passar uma função nova a cada desenho, este efeito roda sem parar. Por isso, no pai, essa função será criada com `useCallback` (você vai ver na próxima peça).

O componente devolve os dois campos dentro de um **Fragment** (`<> ... </>`), que agrupa elementos sem criar uma `<div>` extra (assim eles caem direto no grid do formulário).

---

## Peça 11 — Formulário de endereço pelo CEP

A primeira aba de verdade. O caminho de uma busca:

```
digita o CEP → máscara 00000-000 → espera 400 ms parado (debounce)
  → ViaCEP (ou BrasilAPI, se o ViaCEP falhar) → preenche rua, bairro,
  estado e cidade → o cursor pula para o número
```

### 11.1 Estado do formulário

Crie `components/AddressForm/AddressForm.jsx`. Um objeto com todos os campos vazios, fora do componente:

```jsx
const EMPTY = {
  cep: "", street: "", number: "", noNumber: false, complement: "",
  neighborhood: "", uf: "", cityCode: "", cityName: "",
};

const AUTO_FIELDS = ["street", "neighborhood", "uf", "city"];
```

Dentro do componente:

```jsx
export default function AddressForm({ incoming, onFindCep }) {
  const [form, setForm] = useState(EMPTY);
  const [filled, setFilled] = useState(new Set());   // campos que o CEP preencheu
  const [errors, setErrors] = useState({});
  const [savedNotice, setSavedNotice] = useState(false);
  const numberRef = useRef(null);
  const streetRef = useRef(null);
  const saved = useSavedAddresses();
```

Aqui `useRef` tem outro uso: guardar uma referência a um **elemento da tela** (`<input ref={numberRef}>`), para poder chamar `numberRef.current.focus()`.

> **🤔 Um estado com todos os campos ou um `useState` por campo?** Com um objeto só, uma função `set(campo, valor)` serve para todos os inputs, e limpar o formulário é `setForm(EMPTY)`.

### 11.2 A busca com debounce

```jsx
const cepDigits = onlyDigits(form.cep);
const debouncedCep = useDebouncedValue(cepDigits, TIMING.CEP_DEBOUNCE_MS);
const canSearch = debouncedCep.length === 8 && debouncedCep === cepDigits && isPlausibleCep(debouncedCep);

const lookup = useRequest((signal) => lookupCep(debouncedCep, { signal }), canSearch ? debouncedCep : null);
const address = lookup.data?.address;
```

Veja como as peças se encaixam: `useDebouncedValue` + `useRequest` + `lookupCep` (com plano B) + `isPlausibleCep`. A condição `debouncedCep === cepDigits` garante que só buscamos quando o valor "parado" é igual ao que está no campo.

### 11.3 Preencher quando a resposta chega

```jsx
useEffect(() => {
  if (!lookup.data) return;
  const a = lookup.data.address;
  setForm((prev) => ({
    ...prev,
    street: a.street || prev.street,
    neighborhood: a.neighborhood || prev.neighborhood,
    uf: a.uf,
    cityCode: a.cityCode,
    cityName: a.city,
  }));
  setFilled(new Set(AUTO_FIELDS.filter((f) => f === "uf" || f === "city" || a[f])));
  setErrors({});
  (isCityWideCep(a) ? streetRef : numberRef).current?.focus();
}, [lookup.data]);
```

- `setForm((prev) => ...)` é a **forma de função** do setter: recebe o valor anterior e devolve o novo. Use sempre que o novo valor depende do antigo.
- `...prev` (spread) copia todos os campos e só sobrescreve os listados.
- Se for CEP geral (sem rua), o cursor vai para a **rua**; senão, para o **número**.

### 11.4 Editar campos

```jsx
const set = (field, value) => {
  setForm((prev) => ({ ...prev, [field]: value }));
  setFilled((prev) => {
    if (!prev.has(field)) return prev;
    const next = new Set(prev);
    next.delete(field);
    return next;
  });
  if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  setSavedNotice(false);
};
```

`[field]: value` (colchetes) usa o **valor** da variável como nome da propriedade. Quando a pessoa mexe num campo preenchido pelo CEP, ele perde o destaque azul.

As funções para estado e cidade:

```jsx
const handleUf = (uf) => {
  setForm((prev) => ({ ...prev, uf, cityCode: "", cityName: "" }));
  setFilled((prev) => new Set([...prev].filter((f) => f !== "uf" && f !== "city")));
  setErrors((prev) => ({ ...prev, uf: undefined, city: undefined }));
};

const handleCity = useCallback(({ code, name }) => {
  setForm((prev) => ({ ...prev, cityCode: code, cityName: name }));
  setErrors((prev) => (prev.city ? { ...prev, city: undefined } : prev));
}, []);
```

Aqui está o `useCallback` prometido na Peça 10.

### 11.5 Validar e salvar

Fora do componente, uma função `validate(form)` que devolve um objeto de erros (`{ cep: "Digite os 8 números do CEP.", ... }`). Regras: CEP com 8 dígitos; rua, bairro, estado e cidade obrigatórios; número obrigatório a menos que "Sem número" esteja marcado.

```jsx
const submit = (event) => {
  event.preventDefault();
  const found = validate(form);
  setErrors(found);
  if (Object.keys(found).length > 0) return;

  saved.save({
    cep: maskCep(form.cep),
    street: form.street.trim(),
    number: form.noNumber ? "S/N" : form.number.trim(),
    complement: form.complement.trim(),
    neighborhood: form.neighborhood.trim(),
    city: form.cityName,
    uf: form.uf,
  });
  setSavedNotice(true);
};
```

`event.preventDefault()` impede o navegador de recarregar a página (o comportamento padrão de um `<form>`). O `<form>` também recebe `noValidate`, para usarmos as nossas mensagens em vez das do navegador.

### 11.6 `hooks/useSavedAddresses.js` — localStorage

```js
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
};

const persist = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Navegação anônima ou armazenamento cheio: a lista fica só na memória
  }
};
```

> **🤔 O que é localStorage?** Um "armário" do navegador que guarda textos por site, mesmo depois de fechar a aba. Como só guarda texto, usamos `JSON.stringify` para salvar e `JSON.parse` para ler. Os `try/catch` existem porque ele pode estar bloqueado (aba anônima, por exemplo).

O hook:

```js
export default function useSavedAddresses() {
  const [list, setList] = useState(load);

  const update = useCallback((fn) => {
    setList((prev) => {
      const next = fn(prev);
      persist(next);
      return next;
    });
  }, []);

  const save = useCallback(
    (address) => update((prev) => [{ ...address, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, savedAt: Date.now() }, ...prev].slice(0, 20)),
    [update]
  );
  const remove = useCallback((id) => update((prev) => prev.filter((a) => a.id !== id)), [update]);

  return { list, save, remove };
}
```

Cada endereço ganha um `id` único (para a `key` da lista e para excluir), o mais novo fica no topo, e guardamos no máximo 20.

### 11.7 Peças de apoio: `addressText.js`, `CepDetails.jsx`, `SavedAddresses.jsx`

`addressText.js` transforma um endereço em texto:

```js
export function formatLines(a) {
  const first = [a.street, a.number].filter(Boolean).join(", ");
  return [
    a.complement ? `${first} – ${a.complement}` : first,
    a.neighborhood,
    `${a.city} – ${a.uf}`,
    `CEP ${a.cep}`,
  ].filter(Boolean);
}

export const formatOneLine = (a) => formatLines(a).join(", ");

export const mapsUrl = (text) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
```

- **`CepDetails`** recebe `address` e `state`. Sem endereço, mostra um card vazio com `FiMap` e um convite ("Digite um CEP para ver de onde ele é..."). Com endereço, monta uma lista `[rótulo, valor]` (CEP, Cidade, Estado, Região, DDD, Código IBGE, Complemento do CEP, Unidade), filtra as linhas vazias e desenha um `<dl className="cb-facts">`. Tem também um link "Ver no mapa" com `mapsUrl`.
- **`SavedAddresses`** recebe `list` e `onRemove`. Lista vazia → "Nenhum endereço salvo ainda.". Senão, um `<ul className="cb-saved">` em que cada item mostra o endereço em `<address>` e três ações: `CopyButton`, link "Mapa" e botão "Excluir" (`onRemove(a.id)`).

### 11.8 Montar a tela

O `return` do `AddressForm` tem duas colunas (`cb-columns`): o formulário à esquerda e, à direita, uma pilha (`cb-stack`) com `<CepDetails>` e `<SavedAddresses>`. O campo de CEP é o mais interessante:

```jsx
<Field
  id="addr-cep"
  label="CEP"
  message={cepMessage}
  error={cepError}
  adornment={
    lookup.status === "loading" ? <Spinner label="Buscando CEP" />
    : lookup.status === "success" ? <FiCheckCircle className="cb-ok" aria-label="CEP encontrado" />
    : null
  }
>
  <input
    id="addr-cep"
    inputMode="numeric"
    autoComplete="postal-code"
    placeholder="00000-000"
    value={form.cep}
    onChange={(e) => set("cep", maskCep(e.target.value))}
    aria-describedby="addr-cep-msg"
    aria-invalid={cepError}
  />
</Field>
```

- `value` + `onChange` = **input controlado**: o React é o dono do valor. A máscara é aplicada **antes** de guardar, então o campo nunca mostra algo fora do formato.
- `inputMode="numeric"` abre o teclado numérico no celular.

A `cepMessage` é calculada com uma cadeia de `if`s antes do `return`: erro de validação → CEP com números iguais → "Faltam N números." → "Buscando o endereço..." → cidade encontrada (ou aviso de CEP geral). Escreva essa lógica olhando o arquivo final.

Monte o resto dos campos com `Field` (Rua com `ref={streetRef}`, Número com `ref={numberRef}` e o checkbox "Sem número", Complemento com `hint="opcional"`, Bairro) e, por fim:

```jsx
<StateCitySelect
  idPrefix="addr"
  uf={form.uf}
  cityCode={form.cityCode}
  cityName={form.cityName}
  onUfChange={handleUf}
  onCityChange={handleCity}
  highlight={{ uf: filled.has("uf"), city: filled.has("city") }}
  errors={{ uf: errors.uf, city: errors.city }}
/>
```

Abaixo dos campos: o aviso de sucesso (`savedNotice`), o botão **Salvar endereço** (`FiSave`), e `{lookup.data && <SourceInfo result={lookup.data} />}`. No cabeçalho do card, os botões **Usar exemplo** (`set("cep", EXAMPLES.CEP)`) e **Limpar**. Se `lookup.status === "error"`, mostre o `StatusMessage` com `retry`.

Deixe um botão **"Não sei meu CEP"** chamando `onFindCep({ uf: form.uf, cityCode: form.cityCode })`. Ele vai funcionar na próxima peça.

Por fim, no `App.jsx`, troque o painel `endereco`:

```jsx
endereco: <AddressForm incoming={incomingAddress} onFindCep={findCep} />,
```

(Por enquanto, declare `const [incomingAddress] = useState(null);` e `const findCep = () => {};`.)

### ✅ Checkpoint

Na aba Endereço, clique em **Usar exemplo**. Em menos de um segundo: rua, bairro, estado e cidade aparecem em azul, o cursor pula para Número, e o card "Sobre este CEP" mostra DDD 31 e código IBGE. Abra **Ver resposta da API** para ver o JSON. Digite `00000-000`: aviso de CEP impossível, sem requisição (confira no Network). Salve um endereço e recarregue a página: ele continua na lista.

---

## Peça 12 — Buscar CEP pelo endereço (e a ponte entre abas)

### 12.1 O componente `CepSearch`

Crie `components/CepSearch/CepSearch.jsx`. Estado local:

```jsx
const MIN_STREET = 3;
const VIACEP_LIMIT = 50;

export default function CepSearch({ preset, onUse }) {
  const [uf, setUf] = useState("");
  const [city, setCity] = useState({ code: "", name: "" });
  const [street, setStreet] = useState("");
  const [filter, setFilter] = useState("");
```

A busca só acontece quando há estado, cidade e pelo menos 3 letras da rua (regra do ViaCEP):

```jsx
const debouncedStreet = useDebouncedValue(street.trim(), TIMING.STREET_DEBOUNCE_MS);
const ready = Boolean(uf && city.name && debouncedStreet.length >= MIN_STREET);
const key = ready ? `${uf}|${city.name}|${debouncedStreet}` : null;

const search = useRequest(
  (signal) => searchCepByAddress(uf, city.name, debouncedStreet, { signal }),
  key,
  { keepPrevious: true }
);
```

> **🤔 Por que a chave é uma string com `|`?** O `useRequest` compara a chave para decidir se busca de novo. Juntar os três valores numa string garante que mudar **qualquer um** dispara nova busca.

Um filtro local por bairro (sem nova requisição), com `useMemo`:

```jsx
const results = useMemo(() => {
  const list = search.data?.addresses ?? [];
  const f = normalize(filter);
  return f ? list.filter((a) => normalize(`${a.neighborhood} ${a.street} ${a.complement}`).includes(f)) : list;
}, [search.data, filter]);
```

Na tela: um card com `<StateCitySelect idPrefix="search" ...>` e o campo Rua (desabilitado até escolher a cidade), dentro de `cb-grid cb-grid-3`. Abaixo, se houver dados, um card com o título ("12 CEPs encontrados", ou "50 CEPs ou mais" quando bater o limite do ViaCEP), o campo de filtro (só se houver mais de 5 resultados) e uma `<table className="cb-table">` com colunas CEP, Rua, Bairro e ações (`CopyButton` + botão **Usar** que chama `onUse(a)`). Termine com `<SourceInfo result={search.data} />`. Implemente também o botão **Usar exemplo** (`fillExample`) com `EXAMPLES.STREET`.

Crie `CepSearch.css` (é pequeno) e importe-o no componente.

### 12.2 A ponte entre "Endereço" e "Buscar CEP"

Duas abas irmãs precisam conversar:
- **"Não sei meu CEP"** (Endereço) → abre Buscar CEP já com o estado e a cidade escolhidos.
- **"Usar"** (Buscar CEP) → volta para Endereço com o formulário preenchido.

Irmãos não falam direto em React. A solução é **subir o estado** para o pai comum, o `App`:

```jsx
const [searchPreset, setSearchPreset] = useState(null);
const [incomingAddress, setIncomingAddress] = useState(null);

const findCep = (preset) => {
  setSearchPreset({ ...preset });
  setTab("buscar-cep");
};
const applyAddress = (address) => {
  setIncomingAddress({ ...address });
  setTab("endereco");
  window.scrollTo({ top: 0, behavior: "smooth" });
};
```

E os painéis:

```jsx
endereco: <AddressForm incoming={incomingAddress} onFindCep={findCep} />,
"buscar-cep": <CepSearch preset={searchPreset} onUse={applyAddress} />,
```

> **🤔 Por que `{ ...preset }` e não só `preset`?** Para criar sempre um objeto **novo**. Se a pessoa clicar duas vezes em "Usar" no mesmo endereço, o objeto novo faz o `useEffect` do filho rodar de novo.

Cada filho reage à prop com um efeito. No `CepSearch`:

```jsx
useEffect(() => {
  if (!preset) return;
  setUf(preset.uf || "");
  setCity({ code: preset.cityCode || "", name: "" });
}, [preset]);
```

E no `AddressForm`:

```jsx
useEffect(() => {
  if (!incoming) return;
  setForm({
    ...EMPTY,
    cep: maskCep(incoming.cep),
    street: incoming.street,
    neighborhood: incoming.neighborhood,
    uf: incoming.uf,
    cityCode: incoming.cityCode,
    cityName: incoming.city,
  });
  setErrors({});
}, [incoming]);
```

Repare que o `CepSearch` recebe só o **código** da cidade; o `StateCitySelect` completa o nome quando a lista chega (o "detalhe esperto" da Peça 10).

### ✅ Checkpoint

Em Buscar CEP, clique **Usar exemplo**: aparece uma tabela de CEPs da Av. Afonso Pena em BH. Filtre por "centro". Clique **Usar** num resultado: você volta para Endereço com o formulário preenchido. Agora, em Endereço, escolha um estado e uma cidade e clique **Não sei meu CEP**: a outra aba abre com eles já selecionados.

---

## Peça 13 — Consulta de CNPJ

### 13.1 `core/cnpj.js` completo

Você já tem `CNPJ_LENGTH` e `cleanCnpj`. Repare que `cleanCnpj` aceita **letras**: desde julho de 2026 a Receita emite CNPJ **alfanumérico** (letras nas 12 primeiras posições; os 2 últimos continuam números).

A máscara `00.000.000/0000-00`, montada pedaço a pedaço:

```js
export function maskCnpj(value) {
  const c = cleanCnpj(value);
  let out = c.slice(0, 2);
  if (c.length > 2) out += `.${c.slice(2, 5)}`;
  if (c.length > 5) out += `.${c.slice(5, 8)}`;
  if (c.length > 8) out += `/${c.slice(8, 12)}`;
  if (c.length > 12) out += `-${c.slice(12, 14)}`;
  return out;
}

export const isAlphanumericCnpj = (value) => /[A-Z]/.test(cleanCnpj(value));
```

Agora os **dígitos verificadores**. Os dois últimos números do CNPJ são calculados a partir dos 12 primeiros. Se você errar uma tecla, a conta não fecha e sabemos que está errado **sem chamar a API**.

```js
const charValue = (char) => char.charCodeAt(0) - 48;

function checkDigit(base) {
  let sum = 0;
  let weight = 2;
  for (let i = base.length - 1; i >= 0; i--) {
    sum += charValue(base[i]) * weight;
    weight = weight === 9 ? 2 : weight + 1;
  }
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}
```

- Cada caractere vale "código ASCII − 48": `"0"`..`"9"` valem 0..9 e `"A"` vale 17. Assim a mesma conta serve para o CNPJ antigo e para o alfanumérico.
- Da direita para a esquerda, multiplicamos por pesos 2, 3, ..., 9, 2, 3... e somamos (**módulo 11**).

A validação devolve um objeto com o motivo, para a tela explicar o problema:

```js
export function validateCnpj(value) {
  const c = cleanCnpj(value);
  if (c.length < CNPJ_LENGTH) return { valid: false, reason: "incomplete" };
  if (!/^[0-9A-Z]{12}\d{2}$/.test(c)) {
    return { valid: false, reason: "Os dois últimos caracteres (dígitos verificadores) são sempre números." };
  }
  if (/^(\d)\1{13}$/.test(c)) return { valid: false, reason: "CNPJ com todos os dígitos iguais não existe." };

  const first = checkDigit(c.slice(0, 12));
  const second = checkDigit(c.slice(0, 12) + first);
  if (`${first}${second}` !== c.slice(12)) {
    return { valid: false, reason: `Dígitos verificadores não conferem: o certo seria ${first}${second}.` };
  }
  return { valid: true };
}
```

### 13.2 `core/format.js`

Funções de formatação em pt-BR usando `toLocaleString`/`toLocaleDateString`. As principais:

```js
const LOCALE = "pt-BR";

export const parseIsoDate = (iso) => {
  const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

export const formatDate = (iso) => (iso ? parseIsoDate(iso).toLocaleDateString(LOCALE) : "");

export const formatMoney = (value) =>
  Number(value).toLocaleString(LOCALE, { style: "currency", currency: "BRL" });
```

> **⚠️ Erro comum (o bug do fuso):** `new Date("2026-11-02")` é interpretado como **meia-noite em UTC**. No Brasil (UTC−3) isso vira 01/11 às 21h, e a data aparece um dia antes! Por isso `parseIsoDate` monta a data no fuso local, **ao meio-dia**.

Complete o arquivo com `formatLongDate` ("2 de novembro"), `weekdayName` ("segunda-feira"), `monthName(índice)`, `formatNumber`, `formatPhone` (10 ou 11 dígitos → `(31) 3319-5000` / `(31) 99999-8888`) e `plural(n, "dia", "dias")`.

### 13.3 `CnpjLookup.jsx`

```jsx
export default function CnpjLookup() {
  const [value, setValue] = useState("");
  const clean = cleanCnpj(value);
  const check = validateCnpj(clean);

  const debounced = useDebouncedValue(clean, TIMING.CNPJ_DEBOUNCE_MS);
  const ready = check.valid && debounced === clean;
  const request = useRequest((signal) => getCnpj(debounced, { signal }), ready ? debounced : null);
```

Mesmo padrão do CEP, mas agora a busca só sai se os dígitos verificadores **conferirem**. A mensagem do campo segue a cadeia: "Faltam N caracteres." → `check.reason` (em vermelho) → "Consultando a Receita Federal..." → "Dígitos verificadores conferem.".

O input usa `onChange={(e) => setValue(maskCnpj(e.target.value))}`, `autoCapitalize="characters"` e `spellCheck="false"`. Se o CNPJ for válido **e** alfanumérico, mostre um `StatusMessage tone="info"` avisando que a base pública pode ainda não ter empresas assim. No fim:

```jsx
{request.data && (
  <>
    <CnpjResult company={request.data.data} />
    <SourceInfo result={request.data} />
  </>
)}
```

### 13.4 `CnpjResult.jsx` — a ficha da empresa

Este componente só **mostra** dados: recebe `company` e desenha. Abra no navegador `https://brasilapi.com.br/api/cnpj/v1/00000000000191` e reconheça os campos que vamos usar: `razao_social`, `nome_fantasia`, `cnpj`, `descricao_situacao_cadastral`, `data_inicio_atividade`, `porte`, `capital_social`, `natureza_juridica`, `opcao_pelo_simples`, `opcao_pelo_mei`, `cnae_fiscal`, `cnae_fiscal_descricao`, `cnaes_secundarios`, endereço (`descricao_tipo_de_logradouro`, `logradouro`, `numero`, `bairro`, `municipio`, `uf`, `cep`), `ddd_telefone_1`, `email` e `qsa` (quadro de sócios).

Algumas ideias que valem a pena:

```jsx
const SITUATION_TONE = { ATIVA: "ok", BAIXADA: "bad", INAPTA: "bad", SUSPENSA: "warn", NULA: "bad" };
// ...
<span className={`cb-badge is-${SITUATION_TONE[situation] ?? "warn"}`}>{situation}</span>
```

Um objeto como "tabela de consulta" no lugar de vários `if`s.

```jsx
const yesNo = (value) => (value === true ? "Sim" : value === false ? "Não" : "—");
```

Distingue `false` ("Não") de "não informado" ("—").

A Receita manda tudo em MAIÚSCULAS, então passe nomes e endereço por `titleCase`. Organize a ficha em: cabeçalho (razão social, fantasia, CNPJ com `CopyButton`, selos), `<dl className="cb-facts cb-facts-grid">` com os dados gerais (inclua "há N anos" na abertura), atividade principal com as secundárias num `<details>`, endereço e contato lado a lado (`cnpj-two`) e a lista de sócios. Crie `CnpjLookup.css` com as classes `cnpj*` (veja o arquivo final).

Por fim, adicione `cnpj: <CnpjLookup />` nos painéis do `App`.

### ✅ Checkpoint

Na aba CNPJ, clique **Usar exemplo**: aparece a ficha do Banco do Brasil, com selo "ATIVA", capital social em reais e a lista de atividades. Agora troque o último dígito: a mensagem fica vermelha dizendo qual seria o dígito certo, e **nenhuma** requisição sai (confira no Network).

---

## Peça 14 — Feriados nacionais

A BrasilAPI devolve só `{ date, name, type }`. Nós vamos enriquecer isso com o que interessa para planejar a vida: dia da semana, se dá feriadão, quantos dias faltam.

### 14.1 `core/holidays.js`

Classificar a "folga" pelo dia da semana:

```js
export function breakKind(date) {
  const day = date.getDay(); // 0 = domingo
  if (day === 0 || day === 6) return "weekend";
  if (day === 1 || day === 5) return "long";
  if (day === 2 || day === 4) return "bridge";
  return "midweek";
}

export const BREAK_LABELS = {
  weekend: "Cai no fim de semana",
  long: "Feriadão de 3 dias",
  bridge: "Dá para enforcar",
  midweek: "No meio da semana",
};

export const bridgeDay = (date) => (date.getDay() === 2 ? "a segunda" : "a sexta");
```

Enriquecer cada feriado e ordenar:

```js
export function enrichHolidays(list, today = new Date()) {
  return list
    .map((holiday) => {
      const date = parseIsoDate(holiday.date);
      const daysUntil = daysBetween(today, date);
      return {
        ...holiday,
        dateObj: date,
        month: date.getMonth(),
        kind: breakKind(date),
        daysUntil,
        isPast: daysUntil < 0,
        isToday: daysUntil === 0,
      };
    })
    .sort((a, b) => a.dateObj - b.dateObj);
}
```

> `today = new Date()` é um **parâmetro com valor padrão**. Na prática ninguém passa, mas num teste você pode passar uma data fixa e ter resultados previsíveis.

Complete o arquivo com (consulte o original):
- `daysBetween(from, to)`: diferença em dias, zerando as horas (com `Math.round` para tolerar horário de verão).
- `summarize(holidays)`: `{ total, onWeekdays, longWeekends, bridges, businessDays }`, onde dias úteis = segundas a sextas do ano menos os feriados em dia útil.
- `nextHoliday(holidays)`: o primeiro com `daysUntil >= 0`, ou `null`.
- `buildIcs(holidays, year)`: monta um arquivo **iCalendar** (`.ics`), um texto com blocos `BEGIN:VEVENT ... END:VEVENT` (um por feriado, como evento de dia inteiro com `DTSTART;VALUE=DATE`), separado por `\r\n`. Esse formato é aceito por Google Agenda, Outlook e pelo calendário do celular.

### 14.2 `utils/download.js`

Como fazer o navegador "baixar" um texto que criamos no JavaScript:

```js
export function downloadText(text, fileName, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
```

Um `Blob` é um "arquivo na memória". Criamos uma URL temporária para ele, um link invisível com o atributo `download`, clicamos via código e limpamos tudo.

### 14.3 `Holidays.jsx`

O ano escolhido vira a **chave** da requisição:

```jsx
const MIN_YEAR = 1900;
const MAX_YEAR = 2199;

export default function Holidays() {
  const thisYear = new Date().getFullYear();
  const [year, setYearState] = useState(thisYear);
  const [yearText, setYearText] = useState(String(thisYear));
  const setYear = (y) => {
    setYearState(y);
    setYearText(String(y));
  };
  const [hidePast, setHidePast] = useState(false);

  const request = useRequest((signal) => getHolidays(year, { signal }), year, { keepPrevious: true });
```

> **🤔 Por que dois estados para o ano (`year` e `yearText`)?** Enquanto a pessoa apaga "2026" para digitar "2030", o campo passa por "203", "20", "2"... Se cada valor desses virasse uma busca, seria um desastre. `yearText` guarda o que está no campo; `year` só muda quando o texto é um ano válido (entre 1900 e 2199, o limite da BrasilAPI). No `onBlur` (quando o campo perde o foco), o texto volta ao ano válido.

Os cálculos, todos com `useMemo`:

```jsx
const holidays = useMemo(() => (request.data ? enrichHolidays(request.data.data) : []), [request.data]);
const stats = useMemo(() => summarize(holidays), [holidays]);
const next = year === thisYear ? nextHoliday(holidays) : null;
const visible = hidePast ? holidays.filter((h) => !h.isPast) : holidays;

const months = useMemo(() => {
  const groups = new Map();
  visible.forEach((h) => groups.set(h.month, [...(groups.get(h.month) ?? []), h]));
  return [...groups.entries()];
}, [visible]);
```

`months` agrupa os feriados por mês: vira uma lista de pares `[mês, feriados]`, pronta para um `.map()`.

A tela tem quatro blocos:
1. **Barra** (`holidays-bar`): botões ◀ ▶ (`FiChevronLeft`/`FiChevronRight`) + campo do ano; "Voltar para 2026" quando outro ano está aberto; checkbox "Esconder os que já passaram" (só no ano atual); botão **Baixar para a agenda (.ics)** chamando `downloadText(buildIcs(holidays, year), \`feriados-nacionais-${year}.ics\`, "text/calendar;charset=utf-8")`.
2. **Próximo feriado** (`holidays-next`): data grande, nome, dia da semana, contagem regressiva ("É hoje", "É amanhã", "Faltam N dias") e a dica de folga.
3. **Resumo** (`holidays-stats`): os números de `stats`.
4. **Lista por mês** (`holidays-months`): um `<ol>` de meses, cada um com um `<ul>` de feriados com a classe `is-past` / `is-next` e um selo `cb-badge is-kind-${h.kind}`.

Termine com o `SourceInfo`, crie `Holidays.css` com as classes `holidays-*` (veja o original) e adicione `feriados: <Holidays />` ao `App`.

### ✅ Checkpoint

Abra a aba Feriados: o próximo feriado aparece em destaque com a contagem regressiva, e a lista vem agrupada por mês com selos como "Feriadão de 3 dias" e "Dá para enforcar a sexta". Avance para o ano seguinte e volte: a segunda vez é instantânea e o `SourceInfo` mostra "do cache". Baixe o `.ics` e abra no seu calendário.

---

## Peça 15 — DDD

A última aba é a mais simples, e é ótima para você conferir se entendeu o padrão.

```jsx
const SHORTCUTS = ["11", "21", "31", "41", "51", "61", "71", "81", "85", "91"];

const dddProblem = (ddd) => {
  if (ddd.length < 2) return null;
  if (ddd[0] === "0") return "DDD não começa com 0. Digite sem o zero da operadora.";
  if (ddd[1] === "0") return "Nenhum DDD termina em 0.";
  return null;
};

export default function DddLookup() {
  const [ddd, setDdd] = useState("");
  const [filter, setFilter] = useState("");
  const debounced = useDebouncedValue(ddd, TIMING.DDD_DEBOUNCE_MS);
  const problem = dddProblem(ddd);
  const ready = ddd.length === 2 && !problem && debounced === ddd;

  const request = useRequest((signal) => getDdd(debounced, { signal }), ready ? debounced : null);
```

Reconhece? É exatamente o mesmo encaixe do CEP e do CNPJ: **estado → validação local → debounce → `useRequest` com chave condicional**. Agora o padrão é seu.

Complete:
- O input aceita só 2 dígitos: `onChange={(e) => choose(onlyDigits(e.target.value).slice(0, 2))}`, onde `choose` também limpa o filtro.
- Os **atalhos das capitais**: botões `cb-chip` com `aria-pressed={d === ddd}`.
- O resultado: título "DDD 31: Minas Gerais (MG)" (use `UF_BY_SIGLA[request.data.state]`), número de cidades e região, filtro de cidades (com `useMemo` + `normalize`, só se houver mais de 8) e a lista `<ul className="ddd-cities">`.
- `DddLookup.css` com `ddd-row`, `ddd-input`, `ddd-shortcuts` e `ddd-cities`.

Adicione `ddd: <DddLookup />` ao `App` e o objeto `panels` fica completo:

```jsx
const panels = {
  endereco: <AddressForm incoming={incomingAddress} onFindCep={findCep} />,
  "buscar-cep": <CepSearch preset={searchPreset} onUse={applyAddress} />,
  cnpj: <CnpjLookup />,
  feriados: <Holidays />,
  ddd: <DddLookup />,
};
```

### ✅ Checkpoint

Clique no atalho **31**: aparece "Minas Gerais (MG)" com a lista de cidades. Filtre por "contagem". Digite `03`: a mensagem explica que DDD não começa com 0, sem requisição.

---

## Peça 16 — Lint, build e deploy na Vercel

### 16.1 Conferir o código

```bash
npm run lint
```

O oxlint aponta problemas como variáveis não usadas ou imports esquecidos (aqueles `console.log` de teste, por exemplo). Corrija até não sobrar aviso.

### 16.2 Gerar a versão de produção

```bash
npm run build
npm run preview
```

- `build` cria a pasta `dist/` com HTML, CSS e JS otimizados e minificados.
- `preview` serve a `dist/` localmente, para você testar exatamente o que vai ser publicado.

> **🤔 Por que não publicar o `npm run dev`?** O modo dev é feito para desenvolver (recarga automática, mensagens de erro detalhadas, o `StrictMode` rodando efeitos duas vezes). A `dist/` é leve e rápida.

### 16.3 Publicar na Vercel

1. Suba o projeto para um repositório no GitHub (sem a pasta `node_modules` e sem `dist`; o `.gitignore` do Vite já cuida disso).
2. Entre em [vercel.com/new](https://vercel.com/new) e importe o repositório.
3. A Vercel detecta o preset **Vite** sozinha (comando `npm run build`, pasta `dist`). Se o projeto estiver numa subpasta do repositório, ajuste o **Root Directory** para ela.
4. Clique em **Deploy**. Não há variáveis de ambiente para configurar.

Em um minuto você recebe um endereço `https://seu-projeto.vercel.app`. Cada novo `git push` publica de novo automaticamente.

> Por ser um site **só estático** (sem backend), ele também funciona no GitHub Pages ou em qualquer hospedagem de arquivos.

### ✅ Checkpoint

Abra o endereço da Vercel no celular. Teste as cinco abas e o botão Copiar (lá é HTTPS, então o `navigator.clipboard` funciona).

---

## 🧪 Teste final / checklist

Marque cada item:

- [ ] A URL muda com as abas (`#cnpj`, `#feriados`...) e o botão Voltar funciona.
- [ ] Uma aba só chama a API na primeira vez que é aberta, e não perde o que foi digitado ao trocar de aba.
- [ ] CEP `30535-901` preenche rua, bairro, estado e cidade; o cursor pula para Número.
- [ ] CEP `00000-000` é barrado sem requisição.
- [ ] Um CEP inexistente mostra aviso amarelo (lupa), sem botão "Tentar de novo".
- [ ] Com a internet desligada (DevTools → Network → **Offline**), aparece o erro "sem rede" com o botão "Tentar de novo".
- [ ] Digitar rápido um CEP e trocar por outro mostra o endereço **certo** (veja a requisição cancelada no Network).
- [ ] Endereços salvos sobrevivem a um recarregamento da página.
- [ ] "Não sei meu CEP" e "Usar" levam os dados de uma aba para a outra.
- [ ] CNPJ com dígito errado mostra qual seria o dígito certo, sem requisição.
- [ ] Feriados: próximo feriado, resumo, lista por mês e download do `.ics`.
- [ ] Repetir uma consulta mostra "do cache, sem requisição" no `SourceInfo`.
- [ ] DDD `31` lista as cidades de MG; `03` é barrado.
- [ ] `npm run lint` e `npm run build` rodam sem erro.
- [ ] O layout funciona no celular (DevTools → ícone de celular).

## 🚀 Desafios para ir além

1. **Busca de banco pelo código**: a BrasilAPI tem `/banks/v1/{codigo}`. Crie uma sexta aba "Bancos" usando o mesmo padrão (`useRequest` + serviço + `SourceInfo`).
2. **Feriados estaduais**: a BrasilAPI só tem os nacionais. Crie em `config/` uma lista com alguns feriados do seu estado e junte-os na lista, com um selo diferente.
3. **Editar um endereço salvo**: adicione um botão "Editar" em `SavedAddresses` que carrega o endereço de volta no formulário (dica: reaproveite o caminho do `incoming`).
4. **Exportar endereços**: um botão que baixa os endereços salvos como `.csv` usando o `downloadText`.
5. **Testes automáticos**: instale o **Vitest** e escreva testes para `maskCep`, `validateCnpj` e `breakKind`. Como estão em `core/` e não dependem do React, são fáceis de testar.
6. **Modo escuro**: redefina as variáveis do `:root` dentro de `@media (prefers-color-scheme: dark)`.

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve um pedaço de tela em JSX. |
| **Props** | Dados que o pai passa para o filho, como atributos de uma tag. |
| **`children`** | O conteúdo colocado entre a abertura e o fechamento de um componente. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **Efeito (`useEffect`)** | Código que roda depois do desenho, para falar com o "mundo de fora"; a função retornada é a faxina. |
| **`useRef`** | Caixinha que guarda um valor (ou um elemento da tela) sem redesenhar. |
| **`useMemo` / `useCallback`** | Guardam um valor calculado / uma função entre desenhos, até as dependências mudarem. |
| **Hook personalizado** | Função `useAlgo` que reaproveita lógica com hooks. |
| **Componente controlado** | Input cujo valor vem do estado (`value` + `onChange`). |
| **`fetch` / `async` / `await`** | Pedir dados a um servidor e esperar a resposta sem travar a página. |
| **AbortController** | "Botão de cancelar" de uma requisição. |
| **Debounce** | Esperar o usuário parar de digitar antes de agir. |
| **Condição de corrida** | Respostas chegando fora de ordem e a tela mostrando a errada. |
| **Fallback (plano B)** | Tentar outra fonte quando a primeira falha. |
| **Cache** | Guardar uma resposta para não buscar de novo. |
| **CORS** | Regra do navegador que exige permissão do servidor para ler respostas de outro domínio. |
| **localStorage** | Armazenamento de texto do navegador, que persiste entre visitas. |

Documentação oficial:

- React: [react.dev/learn](https://react.dev/learn) (em especial "Managing State" e "Escape Hatches", sobre efeitos e refs)
- Vite: [vite.dev/guide](https://vite.dev/guide/)
- MDN — Fetch API: [developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API)
- MDN — AbortController: [developer.mozilla.org/pt-BR/docs/Web/API/AbortController](https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController)
- MDN — localStorage: [developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage)
- ViaCEP: [viacep.com.br](https://viacep.com.br)
- BrasilAPI: [brasilapi.com.br/docs](https://brasilapi.com.br/docs)
- IBGE Localidades: [servicodados.ibge.gov.br/api/docs/localidades](https://servicodados.ibge.gov.br/api/docs/localidades)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- Oxlint: [oxc.rs/docs/guide/usage/linter](https://oxc.rs/docs/guide/usage/linter)
- Vercel + Vite: [vercel.com/docs/frameworks/vite](https://vercel.com/docs/frameworks/vite)

Bom trabalho, e divirta-se encaixando as peças! 🧱
