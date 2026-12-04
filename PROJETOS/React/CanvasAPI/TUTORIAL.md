# 🧱 Tutorial: construindo o CanvasAPI passo a passo

> Você vai construir, do zero, um **painel das suas disciplinas no Canvas LMS** (o Canvas da PUC Minas): cursos, tarefas, prazos, entregas e eventos do calendário, lidos ao vivo da API do Canvas. O painel funciona tanto com conta de **professor** ("quantas entregas faltam corrigir?") quanto de **aluno** ("já entreguei essa tarefa?").

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a mesa vazia e vai encaixando **uma peça de cada vez**. A cada peça encaixada, você confere se ficou firme (✅ **Checkpoint**) antes de seguir. No final, a sua construção vai ser igual ao projeto que está no repositório.

> 💡 **Combinado:** digite o código você mesmo, trecho por trecho. Ler e digitar é o que faz o conhecimento "grudar". Se travar, compare com o arquivo final no repositório, mas só depois de tentar.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender cada arquivo.
- Pensar a tela em **componentes** que recebem **props** (inclusive `children`).
- Guardar informação que muda com **`useState`** e buscar dados com **`useEffect`** + **`fetch`**.
- Criar **hooks personalizados** (`useCanvas`, `useNow`).
- Entender por que um **token secreto nunca pode ir para o navegador**, e como resolver isso com uma **rota de servidor** (`/api/canvas`).
- Escrever um **plugin do Vite** (middleware) para o `npm run dev` e uma **Vercel Function** para produção, reaproveitando o mesmo código.
- Consumir uma **API REST de verdade** (Canvas): autenticação `Bearer`, **paginação** pelo cabeçalho `Link`, limite de requisições.
- Formatar datas no fuso de São Paulo com **`Intl.DateTimeFormat`**.
- Publicar na **Vercel** com **variáveis de ambiente**.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | roda o Vite e o `npm` | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **VS Code** (ou outro editor) | escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Conta no Canvas** | é de lá que vêm os dados | a sua conta da PUC Minas em [pucminas.instructure.com](https://pucminas.instructure.com) |
| **Token de acesso do Canvas** | é a "chave" que o servidor usa para falar com o Canvas em seu nome | você vai gerar na **Peça 5** |
| **Conta na Vercel** (opcional) | publicar o painel na internet | [vercel.com](https://vercel.com), entre com o GitHub |

Você precisa saber HTML, CSS e JavaScript básico (variáveis, funções, arrays, `map`/`filter`, objetos). React a gente aprende juntos.

---

## 🗺️ Mapa das peças

Esta é a ordem em que você vai encaixar as peças:

```text
Peça 1  — Projeto Vite + React do zero (limpeza, dependências, fonte, logo)
Peça 2  — Estilos globais (index.css: reset e variáveis de cor)
Peça 3  — PageLayout: a "moldura" da página (props e children)
Peça 4  — App.jsx montando a página
Peça 5  — Conhecendo a API do Canvas + token + .env.local
Peça 6  — O servidor: api/_canvas.js (falar com o Canvas sem expor o token)
Peça 7  — Plugin do Vite: a rota /api/canvas no npm run dev
Peça 8  — A Vercel Function: api/canvas.js
Peça 9  — Configuração e serviço do front (canvasConfig + canvasService)
Peça 10 — canvasUtils.js: datas, siglas dos cursos e situação das tarefas
Peça 11 — CanvasDashboard (1ª versão): hook useCanvas, erro, carregando, usuário
Peça 12 — Parts.jsx: as peças pequenas (etiqueta, folhinha, tarefa, evento...)
Peça 13 — Indicadores (KPIs) e "Próxima entrega" com contagem regressiva
Peça 14 — Abas e filtro por curso
Peça 15 — Sections.jsx: Resumo, Tarefas e Agenda
Peça 16 — Canvas.css: o acabamento visual
Peça 17 — Deploy na Vercel
```

E esta é a **árvore de pastas final** (o que você terá no fim):

```text
CanvasAPI/
├── api/
│   ├── _canvas.js          ← lógica do servidor (fala com o Canvas)
│   └── canvas.js           ← Vercel Function: GET /api/canvas
├── public/
│   └── pucminas-logo.png   ← favicon
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/
│   │   │   ├── PageLayout.jsx
│   │   │   └── PageLayout.css
│   │   └── Canvas/
│   │       ├── CanvasDashboard.jsx
│   │       ├── Sections.jsx
│   │       ├── Parts.jsx
│   │       ├── canvasUtils.js
│   │       └── Canvas.css
│   ├── config/canvasConfig.js
│   ├── services/canvasService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local              ← SEU token (nunca vai para o GitHub)
├── index.html
├── package.json
└── vite.config.js
```

Visão geral de como os dados viajam:

```text
Navegador (React)                  Servidor (seu)                       Canvas
─────────────────                  ──────────────                       ──────
CanvasDashboard ──GET /api/canvas──▶ vite.config.js (dev)   ──Bearer token──▶ /api/v1/...
                 ◀──── JSON ──────── ou api/canvas.js (Vercel) ◀──── JSON ────
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto com o Vite

O **Vite** é a ferramenta que cria o projeto, roda um servidor de desenvolvimento rapidíssimo e gera a versão final (build). Abra o terminal na pasta onde você guarda seus projetos e rode:

```bash
npm create vite@latest CanvasAPI -- --template react
cd CanvasAPI
npm install
```

- `npm create vite@latest` baixa o criador de projetos do Vite.
- `CanvasAPI` é o nome da pasta.
- `--template react` escolhe React com JavaScript (sem TypeScript).
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

Abra o `package.json` e troque o `"name"` para `"canvas-api"`. Os scripts que importam são:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

| Script | O que faz |
| --- | --- |
| `npm run dev` | sobe o servidor de desenvolvimento em `http://localhost:5173` |
| `npm run build` | gera a versão de produção na pasta `dist/` |
| `npm run preview` | serve a pasta `dist/` para você testar o build |
| `npm run lint` | procura erros comuns no código (o template atual usa o **oxlint**) |

> ⚠️ **Erro comum:** se o seu template gerou o ESLint em vez do oxlint, tudo bem: o lint não muda nada no funcionamento do projeto.

### 1.2 Instalar a única dependência extra

```bash
npm install react-icons
```

- **react** e **react-dom** (já vieram): a biblioteca de interfaces e a ponte dela com o navegador.
- **react-icons**: milhares de ícones prontos como componentes React. Vamos usar o logo do Canvas (`SiCanvas`) e ícones de traço fino da família Feather (`FiCalendar`, `FiClock`...).

> 🤔 **Por que só isso?** Para chamar a API, o JavaScript moderno já tem o `fetch`. Para formatar datas, já tem o `Intl`. Menos dependências = menos coisa para quebrar.

As versões principais do projeto final são: `react ^19.2`, `react-icons ^5.7`, `vite ^8.3`, `@vitejs/plugin-react ^6.1`.

### 1.3 Limpar o template

O template vem com um contador de exemplo. Vamos limpar a mesa:

1. Apague `src/App.css` e o conteúdo de `src/assets/` (o logo do React).
2. Apague `public/vite.svg`.
3. Crie a pasta `src/assets/images/` e coloque lá o arquivo `pucminas-logo.png` (pegue no repositório). Coloque uma cópia também em `public/pucminas-logo.png` (vai ser o ícone da aba).

### 1.4 O `index.html`

O `index.html` é a **única página HTML** do projeto. O React desenha tudo dentro da `<div id="root">`. Deixe assim:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Canvas API - React</title>
```

- `lang="pt-BR"` ajuda leitores de tela e o tradutor do navegador.
- O favicon começa com `/` porque arquivos da pasta `public/` são servidos na raiz do site.

Ainda no `<head>`, carregue a fonte **Montserrat** do Google Fonts:

```html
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

O `<script type="module">` aponta para o `main.jsx`, a porta de entrada do React.

### 1.5 O `main.jsx`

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

- `createRoot(...)` diz ao React: "você manda nessa `div`".
- `.render(<App />)` desenha o componente `App` lá dentro.
- `<StrictMode>` é um "modo fiscal" só do desenvolvimento: ele roda alguns efeitos duas vezes de propósito para revelar bugs. **Não se assuste** se vir um `fetch` acontecendo duas vezes no `npm run dev`.

Por enquanto, crie um `src/App.jsx` provisório:

```jsx
function App() {
  return <h1>Olá, Canvas!</h1>;
}

export default App;
```

> 🧠 **Conceito: componente.** Um componente React é **uma função que devolve um pedaço de tela**. O "HTML dentro do JavaScript" se chama **JSX**. Duas regras: o nome começa com letra maiúscula (`App`, não `app`) e, no JSX, `class` vira `className`.

### ✅ Checkpoint 1

Crie um `src/index.css` vazio (vamos preenchê-lo já já) e rode:

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver **"Olá, Canvas!"** e o logo da PUC na aba do navegador.

---

## Peça 2 — Estilos globais (`index.css`)

O `index.css` vale para a página inteira. Ele tem três partes.

**Reset** — tira margens padrão dos navegadores e faz `width` incluir a borda:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
```

**Variáveis de cor** (as mesmas do projeto SecureLoginPUC_React, para todos os projetos da disciplina terem a mesma cara):

```css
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
  --surface-muted: #f1f5f9;

  --error-background: #fef2f2;
  --error-border: #fecaca;
  --error-text: #b91c1c;
  /* ...success-* e warning-* seguem o mesmo padrão... */

  --radius: 12px;
}
```

> 🤔 **Por que variáveis CSS?** Se um dia a PUC mudar o azul, você troca **um** valor e o site inteiro acompanha. Elas também deixam o componente do Canvas reaproveitável em outros projetos.

**Body** — fonte Montserrat, conteúdo centralizado e um fundo com dois "brilhos" azuis suaves:

```css
body {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem;
  font-family: "Montserrat", sans-serif;
  color: var(--foreground);
  background:
    radial-gradient(circle at 10% 10%, rgba(0, 83, 128, 0.08), transparent 30%),
    radial-gradient(circle at 90% 90%, rgba(79, 168, 216, 0.1), transparent 30%),
    var(--background);
}

#root { display: flex; justify-content: center; width: 100%; }

input, button, select, textarea { font-family: inherit; }
```

Por fim, diminua o `padding` do `body` em telas pequenas (`@media (max-width: 700px)` → `1rem`; `@media (max-width: 400px)` → `0.75rem`). Confira o arquivo final para os valores completos.

### ✅ Checkpoint 2

O "Olá, Canvas!" agora aparece em **Montserrat**, centralizado, sobre um fundo cinza-azulado bem claro.

---

## Peça 3 — `PageLayout`: a moldura da página

Todo projeto da disciplina tem a mesma "moldura": uma faixa azul com o logo da PUC e o logo da API, um título e o conteúdo embaixo. Em vez de repetir esse HTML, criamos um **componente reaproveitável**.

Crie `src/components/PageLayout/PageLayout.jsx`:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import "./PageLayout.css";

const PageLayout = ({ icon: Icon, brand, title, description, children }) => (
  <div className="page-container">
    {/* conteúdo nos próximos trechos */}
  </div>
);

export default PageLayout;
```

> 🧠 **Conceito: props.** Props são os "parâmetros" de um componente, como atributos de uma tag HTML. Quem usa escreve `<PageLayout brand="Canvas API" />` e o componente recebe `{ brand: "Canvas API" }`. Aqui usamos **desestruturação** para já tirar cada prop do objeto.
>
> - `icon: Icon` renomeia a prop `icon` para `Icon` (com maiúscula), porque **componentes precisam começar com maiúscula** para o JSX entendê-los como componente: `<Icon />`.
> - `children` é especial: é **tudo o que você coloca entre a tag de abertura e a de fechamento** (`<PageLayout>...aqui...</PageLayout>`).

Agora o miolo. Primeiro a **faixa azul**:

```jsx
    <header className="page-hero">
      <img src={pucLogo} alt="Logo PUC Minas" className="page-hero-puc" />
      <span className="page-hero-divider" aria-hidden="true" />
      <div className="page-hero-brand">
        {Icon && <Icon className="page-hero-icon" aria-hidden="true" />}
        <span>{brand}</span>
      </div>
    </header>
```

- `import pucLogo from "...png"`: o Vite transforma a imagem num endereço que você usa no `src`.
- `{Icon && <Icon />}`: **renderização condicional**. Se `Icon` existir, desenha; se não, não desenha nada.
- `aria-hidden="true"`: elementos só decorativos ficam escondidos do leitor de tela.

Depois o **título**, o **conteúdo** e o **rodapé**:

```jsx
    <section className="page-intro">
      <span className="page-label">PUC MINAS</span>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">Projeto didático · PUC Minas · React + Vite</footer>
```

Crie `PageLayout.css` com as classes `.page-container` (o "cartão" branco com borda arredondada e sombra, largura máxima), `.page-hero` (faixa com gradiente de `--brand-deep` para `--brand`), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. Os detalhes visuais estão no arquivo final do repositório; o importante é entender que **cada componente importa o seu próprio CSS**.

---

## Peça 4 — `App.jsx` montando a página

Troque o `App.jsx` provisório:

```jsx
import { SiCanvas } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiCanvas}
      brand="Canvas API"
      title="Minhas disciplinas no Canvas"
      description="Cursos, tarefas, prazos, entregas e eventos lidos da API do Canvas LMS: o que vence esta semana, o que falta corrigir (ou entregar) e a agenda dia a dia."
    >
      <p>Aqui vai entrar o painel.</p>
    </PageLayout>
  );
}

export default App;
```

Repare: passamos o **componente** `SiCanvas` (sem `< />`) como prop. Quem decide quando e onde desenhá-lo é o `PageLayout`.

### ✅ Checkpoint 4

Você deve ver o cartão com a faixa azul (logo PUC | logo Canvas + "Canvas API"), o título, a descrição e o texto "Aqui vai entrar o painel.".

---

## Peça 5 — Conhecendo a API do Canvas, o token e o `.env.local`

### 5.1 O que é a API do Canvas

O Canvas tem uma **API REST**: endereços que, em vez de páginas, devolvem **JSON**. Os que vamos usar:

| Endereço | O que devolve |
| --- | --- |
| `GET /api/v1/users/self` | quem é você (nome, foto) |
| `GET /api/v1/courses?enrollment_state=active` | seus cursos ativos |
| `GET /api/v1/courses/:id/assignments` | as tarefas de um curso |
| `GET /api/v1/courses/:id/assignments/:id/submission_summary` | quantos entregaram/foram corrigidos (professor) |
| `GET /api/v1/calendar_events?context_codes[]=course_:id` | eventos do calendário |

Para o Canvas saber **quem** está pedindo, toda chamada leva o cabeçalho `Authorization: Bearer <token>`.

### 5.2 Gerando o seu token

1. Entre em [pucminas.instructure.com](https://pucminas.instructure.com).
2. Clique na sua foto (**Conta**) → **Configurações**.
3. Em **Integrações aprovadas**, clique em **+ Novo token de acesso**.
4. Finalidade: `Painel React - CanvasAPI`; escolha uma data de expiração.
5. Clique em **Gerar token** e **copie agora** (o Canvas não mostra de novo).

> ⚠️ **Muito importante:** o token tem **as mesmas permissões que você** (ver notas, mandar mensagens...). Nunca cole no código, em prints, no chat ou no GitHub. Se vazar, apague em **Integrações aprovadas** e gere outro.
>
> 💡 Se o botão **+ Novo token de acesso** não aparecer, a instituição pode ter desativado tokens para alunos. Fale com o suporte do Canvas.

### 5.3 Variáveis de ambiente e o `.env.local`

> 🧠 **Conceito: variável de ambiente.** É um valor que fica **fora do código**, configurado na máquina (ou no servidor) onde o programa roda. Assim o mesmo código funciona com tokens diferentes, e o segredo não vai parar no GitHub.

Crie o arquivo `.env.example` (este **vai** para o GitHub, como modelo, sem valores secretos):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# NÃO use o prefixo VITE_: o token é secreto e é lido só no servidor.

# Token de acesso do Canvas: Conta → Configurações → Integrações aprovadas
CANVAS_TOKEN=

# Endereço do Canvas da sua instituição (padrão: PUC Minas)
CANVAS_URL=https://pucminas.instructure.com

# Opcional: ids dos cursos, separados por vírgula. Vazio = todos os ativos.
CANVAS_COURSES=
```

Agora copie para o arquivo de verdade:

```bash
cp .env.example .env.local
```

E preencha só no `.env.local`:

```properties
CANVAS_TOKEN=SEU_TOKEN_AQUI
```

> ⚠️ **Erro comum:** confira se o `.gitignore` do projeto tem a linha `*.local` (o template do Vite já traz). É ela que impede o `.env.local` de subir para o GitHub.

> 🤔 **Por que NÃO usar `VITE_CANVAS_TOKEN`?** No Vite, toda variável que começa com `VITE_` é **copiada para dentro do JavaScript que vai para o navegador**. Qualquer visitante abre o DevTools e lê. Sem o prefixo, a variável só existe no **servidor**. É por isso que precisamos das próximas três peças.

> 🤔 **E por que não chamar o Canvas direto do React?** Dois motivos: (1) o token ficaria exposto no navegador; (2) o Canvas **não libera CORS**. **CORS** é uma regra de segurança dos navegadores: uma página em `localhost:5173` só pode ler respostas de outro domínio (`pucminas.instructure.com`) se esse domínio autorizar. O Canvas não autoriza. Já um **servidor** não tem essa restrição.

---

## Peça 6 — O servidor: `api/_canvas.js`

Esta é a maior peça do projeto. Ela roda **no servidor** (Node.js), nunca no navegador. Vamos montá-la em blocos. Crie a pasta `api/` **na raiz** do projeto (fora do `src/`) e o arquivo `api/_canvas.js`.

> 🤔 **Por que o `_` no nome?** Na Vercel, todo arquivo dentro de `api/` vira uma rota. Arquivos que começam com `_` são ignorados. Assim `_canvas.js` é só uma "biblioteca" usada por `canvas.js` e pelo `vite.config.js`.

### 6.1 Constantes

```js
export const CANVAS_PATH = "/api/canvas";

const DEFAULT_URL = "https://pucminas.instructure.com";
const TIMEOUT_MS = 15_000;
const PER_PAGE = 100;
const MAX_PAGES = 20; // até 2.000 itens por consulta
const CONCURRENCY = 4; // chamadas ao Canvas ao mesmo tempo
const MAX_COURSES = 20;

const DAYS_PAST = 21;
const DAYS_AHEAD = 45;
const SUMMARY_MAX = 25;

const DAY_MS = 86_400_000;
```

O `_` em `15_000` é só um separador visual de milhar; para o JavaScript é `15000`.

### 6.2 Responder em JSON e um erro "com código"

```js
const CACHE_OK = "public, max-age=0, s-maxage=60, stale-while-revalidate=300";

function send(res, status, body, cache = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
}

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
```

- `send` escreve uma resposta HTTP. Ela usa só `res.statusCode`, `res.setHeader` e `res.end`, que existem **tanto no servidor do Vite quanto na Vercel**. É isso que permite reaproveitar o código nos dois lugares.
- `CACHE_OK` pede para a CDN da Vercel guardar a resposta por 60 s (`s-maxage=60`): se 100 pessoas abrirem o site no mesmo minuto, o Canvas é chamado uma vez só.
- `HttpError` é um erro que carrega o **status HTTP** e um **código** curto (`invalid_token`, `timeout`...). O front vai usar esse código para mostrar uma dica certa.

### 6.3 O "cliente" do Canvas

Uma função que recebe o endereço do Canvas e o token e devolve dois métodos: `one` (um item) e `all` (todas as páginas). Comece pelo esqueleto e pelos cabeçalhos:

```js
function canvasClient(base, token) {
  const origin = new URL(base).origin;
  const headers = {
    // Ids como texto: os do Canvas podem passar do maior inteiro seguro do JS
    Accept: "application/json+canvas-string-ids",
    Authorization: `Bearer ${token}`,
  };
```

> 🤔 **Por que `canvas-string-ids`?** Os ids do Canvas são números enormes. O JavaScript perde precisão acima de `Number.MAX_SAFE_INTEGER` (~9 quatrilhões). Pedindo ids como texto, nada se corrompe.

Montar URLs com parâmetros (inclusive arrays como `include[]=term&include[]=total_students`):

```js
  const buildUrl = (path, params = {}) => {
    const url = new URL(path, origin);
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) value.forEach((v) => url.searchParams.append(key, v));
      else url.searchParams.set(key, value);
    }
    return url.href;
  };
```

Fazer a requisição e **traduzir os erros** do Canvas para `HttpError`:

```js
  async function request(url) {
    let response;
    try {
      response = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
      if (error.name === "TimeoutError") throw new HttpError(504, "timeout", "O Canvas demorou demais para responder.");
      throw new HttpError(502, "network", `Sem resposta de ${origin}. Confira o CANVAS_URL.`);
    }
    if (response.ok) return response;

    if (response.status === 401) {
      throw new HttpError(401, "invalid_token", "O Canvas recusou o token (401). Ele pode ter expirado ou sido apagado.");
    }
    // 403 pode ser "sem permissão" OU "limite de chamadas" (rate limit)
    // 404 → not_found; qualquer outro → canvas_error (502)
    // ...complete seguindo o arquivo final...
  }
```

> 🧠 **Conceito: `async`/`await`.** Chamar uma API demora. Uma função `async` pode usar `await` para "esperar" uma **Promise** (uma promessa de resultado futuro) sem travar o programa. Se a promessa falhar, o erro cai no `catch`, como num código normal.
>
> `AbortSignal.timeout(15000)` cancela a chamada se o Canvas não responder em 15 segundos.

**Paginação.** O Canvas devolve no máximo 100 itens por vez. Quando há mais, ele manda o endereço da próxima página no cabeçalho `Link`, assim: `<https://...&page=2>; rel="next"`.

```js
  function nextPage(link) {
    const next = link?.match(/<([^>]+)>;\s*rel="next"/)?.[1];
    if (!next) return null;
    return new URL(next, origin).origin === origin ? next : null;
  }
```

- A expressão regular captura o que está entre `<` e `>` antes de `rel="next"`.
- `?.` (encadeamento opcional) evita erro se `link` for `undefined`.
- A última linha é **segurança**: só seguimos o link se ele for do mesmo Canvas, para o token nunca ser enviado a outro site.

Por fim, os dois métodos públicos:

```js
  return {
    origin,
    async one(path, params) {
      return (await request(buildUrl(path, params))).json();
    },
    async all(path, params = {}) {
      const items = [];
      let url = buildUrl(path, { per_page: PER_PAGE, ...params });
      for (let i = 0; url && i < MAX_PAGES; i++) {
        const response = await request(url);
        const page = await response.json();
        if (!Array.isArray(page)) break;
        items.push(...page);
        url = nextPage(response.headers.get("link"));
      }
      return items;
    },
  };
}
```

`all` vai pedindo página após página até não haver `next` (ou até 20 páginas, para nunca entrar num laço infinito).

### 6.4 Rodar várias chamadas, mas no máximo 4 por vez

Um professor pode ter 10 cursos: são 10 chamadas de tarefas. Disparar todas juntas pode estourar o **limite de requisições** do Canvas. A função `inParallel` cria 4 "trabalhadores" que vão pegando o próximo item da fila:

```js
async function inParallel(items, limit, fn) {
  const results = Array.from({ length: items.length });
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
```

`Promise.all` espera todos os trabalhadores terminarem. Os resultados ficam na **mesma ordem** dos itens.

### 6.5 Normalização: devolver só o que a tela usa

O Canvas devolve objetos gigantes. Vamos transformar cada um num objeto pequeno, com nomes em camelCase. Exemplo do curso:

```js
const TEACHER_ROLES = ["teacher", "ta", "designer"];

function normalizeCourse(course) {
  const roles = (course.enrollments ?? []).map((e) => e.type ?? e.role);
  return {
    id: String(course.id),
    name: course.name,
    code: course.course_code ?? null,
    url: null, // preenchido depois
    term: course.term?.name ?? null,
    role: roles.some((r) => TEACHER_ROLES.some((t) => r?.toLowerCase().includes(t))) ? "teacher" : "student",
    students: course.total_students ?? null,
    endAt: course.end_at ?? course.term?.end_at ?? null,
  };
}
```

- `??` (coalescência nula) usa o valor da direita se o da esquerda for `null`/`undefined`.
- O campo **`role`** é a chave do projeto: é ele que decide se o curso mostra a visão de **professor** ou de **aluno**.

Faça do mesmo jeito (consulte o arquivo final):

- `normalizeSubmission(submission)` → `{ state, submitted, submittedAt, late, missing, excused, score }`.
- `normalizeAssignment(assignment, course)` → `{ id, courseId, name, url, dueAt, unlockAt, lockAt, points, types, group, needsGrading, submission, summary }`. Atenção: `needsGrading` só é preenchido se o curso é de professor; `submission` só se é de aluno; `summary` começa `null`.
- `normalizeEvent(event)` → `{ id, courseId, title, start, end, allDay, location, url }`. O `courseId` sai de `context_code` (`"course_123"` → `"123"`).

> 🔒 **Privacidade:** repare que nenhum objeto leva nome, e-mail ou nota de aluno. Se o painel for publicado, só aparecem **contagens**.

### 6.6 Carregar cada coisa

```js
const inWindow = (iso, now) => {
  if (!iso) return false;
  const ms = Date.parse(iso);
  return ms >= now - DAYS_PAST * DAY_MS && ms <= now + DAYS_AHEAD * DAY_MS;
};
```

`loadCourses` busca os cursos ativos, normaliza, filtra e monta a URL de cada um:

```js
async function loadCourses(canvas, onlyIds, now) {
  const raw = await canvas.all("/api/v1/courses", {
    enrollment_state: "active",
    "state[]": ["available"],
    "include[]": ["term", "total_students"],
  });

  return raw
    .map(normalizeCourse)
    .filter((course) => {
      if (onlyIds.length) return onlyIds.includes(course.id);
      // Matrícula "ativa" em curso de semestre que já acabou: fica de fora
      return !course.endAt || Date.parse(course.endAt) > now - DAYS_PAST * DAY_MS;
    })
    .slice(0, MAX_COURSES)
    .map((course) => ({ ...course, url: `${canvas.origin}/courses/${course.id}` }));
}
```

`loadAssignments` chama `/assignments` de cada curso usando `inParallel` (pedindo `include[]=submission` só para cursos de aluno), descarta as não publicadas e junta tudo com `.flat()`.

`addSummaries` (só professor) escolhe as **25 tarefas com prazo mais perto de hoje** e busca o `submission_summary` de cada uma, preenchendo `assignment.summary = { graded, ungraded, notSubmitted }`. Se uma falhar, o `catch` vazio deixa a tarefa aparecer mesmo sem resumo.

> 🤔 **Por que limitar a 25?** O resumo custa **uma chamada por tarefa**. Com 200 tarefas, seriam 200 chamadas a cada carregamento.

`loadEvents` busca o calendário. O Canvas aceita no máximo 10 `context_codes` por chamada, então os cursos são divididos em lotes de 10:

```js
  const codes = courses.map((c) => `course_${c.id}`);
  const batches = [];
  for (let i = 0; i < codes.length; i += 10) batches.push(codes.slice(i, i + 10));
```

Depois ele descarta horários reservados por alunos (`appointment_group_id`), normaliza e ordena por data.

### 6.7 Montar o painel inteiro

```js
async function buildDashboard(env) {
  const token = env.CANVAS_TOKEN?.trim();
  const base = (env.CANVAS_URL?.trim() || DEFAULT_URL).replace(/\/+$/, "");
  const onlyIds = (env.CANVAS_COURSES ?? "").split(",").map((id) => id.trim()).filter(Boolean);
  const canvas = canvasClient(/^https?:\/\//.test(base) ? base : `https://${base}`, token);
  const now = Date.now();

  const [user, courses] = await Promise.all([
    canvas.one("/api/v1/users/self"),
    loadCourses(canvas, onlyIds, now),
  ]);
  const coursesById = new Map(courses.map((c) => [c.id, c]));

  const [assignments, events] = await Promise.all([
    loadAssignments(canvas, courses),
    loadEvents(canvas, courses, now).catch(() => []), // sem calendário, o resto aparece
  ]);
  await addSummaries(canvas, assignments, coursesById, now);
```

- Repare que a função recebe `env` por parâmetro em vez de ler `process.env` direto: assim o Vite e a Vercel podem passar as variáveis cada um do seu jeito.
- `Promise.all([...])` roda chamadas **independentes ao mesmo tempo** (usuário e cursos; tarefas e eventos).
- Um `Map` é um dicionário rápido: `coursesById.get("123")` devolve o curso.

E o retorno, que é exatamente o JSON que o React vai receber:

```js
  return {
    canvasUrl: canvas.origin,
    generatedAt: new Date(now).toISOString(),
    user: {
      name: user.short_name ?? user.name,
      avatar: user.avatar_url && !/avatar-50\.png/.test(user.avatar_url) ? user.avatar_url : null,
    },
    courses: courses.map(({ endAt: _endAt, ...course }) => course),
    assignments,
    events,
  };
}
```

O `avatar-50.png` é a foto genérica do Canvas; nesse caso mandamos `null` e o front mostra as iniciais. `{ endAt: _endAt, ...course }` tira o campo `endAt` (só serviu para o filtro).

### 6.8 A função que atende a rota (com cache em memória)

```js
const MEMORY_MS = 60_000;
let memory = null;

export async function handleCanvas(req, res, env = {}) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "method_not_allowed", message: "Use GET." });
  }

  if (!env.CANVAS_TOKEN?.trim()) {
    return send(res, 503, {
      error: "missing_config",
      message: "Configure CANVAS_TOKEN no .env.local (npm run dev) ou nas Environment Variables da Vercel.",
    });
  }

  try {
    if (!memory || Date.now() - memory.at > MEMORY_MS) {
      memory = { at: Date.now(), body: await buildDashboard(env) };
    }
    return send(res, 200, memory.body, CACHE_OK);
  } catch (error) {
    memory = null;
    if (error instanceof HttpError) {
      return send(res, error.status, { error: error.code, message: error.message });
    }
    console.error("[canvas]", error);
    return send(res, 500, { error: "server_error", message: "Erro inesperado ao montar o painel." });
  }
}
```

- `handleCanvas` é a **única coisa exportada** (junto com `CANVAS_PATH`).
- Sem token, respondemos `503` com o código `missing_config`: o site abre normalmente e mostra um aviso amigável.
- A variável `memory` fica viva enquanto o processo do servidor estiver de pé, então durante 1 minuto a resposta vem da memória, sem chamar o Canvas.

---

## Peça 7 — Plugin do Vite: a rota `/api/canvas` no `npm run dev`

O servidor do `npm run dev` só entrega arquivos do front. Vamos ensinar a ele uma rota nova. Abra o `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { CANVAS_PATH, handleCanvas } from "./api/_canvas.js";

function canvasApi(env) {
  const middleware = (req, res, next) => {
    if (new URL(req.url, "http://localhost").pathname !== CANVAS_PATH) return next();
    handleCanvas(req, res, env).catch(next);
  };

  return {
    name: "canvas-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
```

> 🧠 **Conceito: middleware.** É uma função que fica "no meio do caminho" de toda requisição. Ela olha o pedido: se for para `/api/canvas`, ela responde; se não, chama `next()` e deixa o Vite seguir normalmente (entregar o `index.html`, o JS, as imagens...).

- `configureServer` vale para o `npm run dev`; `configurePreviewServer`, para o `npm run preview`.
- ⚠️ As chaves `{ }` em `configureServer(server) { ... }` são de propósito: se a função **devolvesse** algo, o Vite executaria esse algo depois dos middlewares internos.

Agora a configuração em si:

```js
export default defineConfig(({ mode }) => {
  // Prefixo "" lê TODAS as variáveis do .env.local, inclusive as sem VITE_.
  // Isso não as expõe: para o navegador continuam indo só as VITE_*.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), canvasApi(env)],
  };
});
```

`loadEnv(mode, pasta, "")` lê o `.env.local`. O terceiro argumento `""` significa "todas as variáveis, com ou sem `VITE_`". Elas ficam só neste arquivo, que roda no Node.

### ✅ Checkpoint 7

**Reinicie** o `npm run dev` (o Vite só lê o `.env.local` ao iniciar) e abra **`http://localhost:5173/api/canvas`**.

- Com o token certo: você vê um JSON com `user`, `courses`, `assignments` e `events`. 🎉
- Sem token: `{"error":"missing_config", ...}`.
- Token errado: `{"error":"invalid_token", ...}`.

> ⚠️ **Erro comum:** mudou o `.env.local` e nada mudou? Pare o servidor (`Ctrl+C`) e rode `npm run dev` de novo.

---

## Peça 8 — A Vercel Function: `api/canvas.js`

Na Vercel não existe o servidor do Vite. Lá, cada arquivo em `api/` vira uma **função serverless**.

> 🧠 **Conceito: função serverless.** Em vez de manter um servidor ligado 24 h, você escreve só **uma função** que a Vercel "acorda" quando alguém acessa a rota. Ela fica "quente" alguns minutos e depois dorme. Você não administra servidor nenhum.

Crie `api/canvas.js`:

```js
// Vercel Function: GET /api/canvas
import { handleCanvas } from "./_canvas.js";

export default function handler(req, res) {
  return handleCanvas(req, res, process.env);
}
```

Só isso! Na Vercel, as variáveis de ambiente estão em `process.env`. Como `handleCanvas` recebe `env` por parâmetro, o **mesmo código** funciona nos dois lugares.

---

## Peça 9 — Configuração e serviço do front

Agora voltamos para o React (`src/`). Primeiro, as configurações do painel num lugar só. Crie `src/config/canvasConfig.js`:

```js
const CANVAS_CONFIG = {
  API_PATH: "/api/canvas",

  TIMEZONE: "America/Sao_Paulo",
  LOCALE: "pt-BR",

  // Seção aberta ao carregar: "resumo", "tarefas" ou "agenda"
  DEFAULT_SECTION: "resumo",

  WEEK_DAYS: 7,      // "Esta semana" = os próximos N dias
  AGENDA_DAYS: 21,   // quantos dias a agenda mostra
  OVERDUE_DAYS: 21,  // vencidas há até N dias aparecem em "Vencidas"

  REFRESH_MINUTES: 5,

  // Nome curto de cada curso (opcional), ex.: { "292753": "DIAW G1" }
  COURSE_LABELS: {},

  COURSE_COLORS: ["#0a6ea6", "#7c3aed", "#0f766e", "#c2410c", "#be185d", "#4d7c0f", "#b45309", "#1d4ed8"],
};

export default CANVAS_CONFIG;
```

> 🤔 **Por que um arquivo de config?** "Números mágicos" espalhados pelo código são difíceis de achar. Aqui, quem quiser mudar a agenda para 14 dias mexe em **um** lugar. E repare: **o token não está aqui**. O front só conhece o caminho `/api/canvas`.

Agora o **serviço**, a única parte do front que sabe fazer `fetch`. Crie `src/services/canvasService.js`:

```js
import CANVAS_CONFIG from "../config/canvasConfig";

export class CanvasError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
```

E a função que busca o painel:

```js
export async function fetchCanvas() {
  let response;
  try {
    response = await fetch(CANVAS_CONFIG.API_PATH, { headers: { Accept: "application/json" } });
  } catch {
    throw new CanvasError("network", "Sem conexão com o servidor.");
  }

  // Sem a função (ex.: site estático sem /api), a rota devolve o index.html
  const isJson = response.headers.get("content-type")?.includes("application/json");
  if (!isJson) {
    throw new CanvasError("no_api", "A rota /api/canvas não existe aqui. Rode com npm run dev ou publique na Vercel.");
  }

  const body = await response.json();
  if (!response.ok) {
    throw new CanvasError(body.error ?? "error", body.message ?? `HTTP ${response.status}`);
  }
  return body;
}
```

> 🤔 **Por que checar o `content-type`?** Se você publicar só a pasta `dist/` num lugar sem funções (GitHub Pages, por exemplo), `/api/canvas` devolve o `index.html`. Tentar `response.json()` num HTML daria um erro confuso. Assim o aluno recebe uma mensagem clara.

> 🤔 **Por que separar em "serviço"?** Os componentes não precisam saber **como** os dados chegam (URL, cabeçalhos, erros HTTP). Se amanhã a API mudar, você mexe só aqui.

---

## Peça 10 — `canvasUtils.js`: datas, siglas e situação das tarefas

Este arquivo tem só **funções puras** (recebem dados, devolvem dados, não mexem na tela). Crie `src/components/Canvas/canvasUtils.js`.

### 10.1 Datas no fuso de São Paulo

```js
import CANVAS_CONFIG from "../../config/canvasConfig";

const { TIMEZONE, LOCALE, COURSE_LABELS, COURSE_COLORS } = CANVAS_CONFIG;

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

const fmt = (options) => new Intl.DateTimeFormat(LOCALE, { timeZone: TIMEZONE, ...options });
const weekdayFmt = fmt({ weekday: "short" });
const dayMonthFmt = fmt({ day: "2-digit", month: "2-digit" });
const timeFmt = fmt({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const longFmt = fmt({ weekday: "long", day: "numeric", month: "long" });
const isoDayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE });
// ...monthFmt e dayFmt do mesmo jeito
```

> 🧠 **`Intl.DateTimeFormat`** é o formatador de datas embutido no JavaScript. Com `timeZone: "America/Sao_Paulo"`, um prazo às 23:59 aparece às 23:59 **mesmo que a pessoa esteja em outro fuso**. Criamos os formatadores uma vez só (fora das funções) porque criá-los é caro.
>
> O truque do `"en-CA"`: o Canadá formata datas como `2026-10-11`, perfeito para usar como **chave** de agrupamento por dia.

Exporte funções curtinhas: `toMs`, `formatTime`, `formatLongDate`, `formatDayMonth`, `formatWeekday`, `formatMonth`, `formatDayNumber` e `dayKey`. Depois as mais interessantes:

```js
export function daysUntil(ms, now = Date.now()) {
  const utc = (value) => {
    const [y, m, d] = isoDayFmt.format(value).split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(ms) - utc(now)) / DAY);
}

// "hoje", "amanhã", "ontem" ou "qua · 14/10"
export function formatDay(ms, now = Date.now()) {
  const days = daysUntil(ms, now);
  if (days === 0) return "hoje";
  if (days === 1) return "amanhã";
  if (days === -1) return "ontem";
  return `${formatWeekday(ms)} · ${formatDayMonth(ms)}`;
}
```

`daysUntil` compara **dias do calendário**, não horas: uma tarefa às 08:00 de amanhã é "amanhã" mesmo que faltem só 10 horas.

Complete com `timeParts(ms)` (quebra milissegundos em `{ days, hours, minutes, seconds }`), `formatCountdown(ms, now)` ("faltam 3 dias", "faltam 5 h e 12 min", "venceu há 2 dias"), `formatNumber` e `formatPercent` (com `Intl.NumberFormat`). Confira o arquivo final.

### 10.2 Nome curto e cor de cada curso

O Canvas da PUC dá nomes enormes como `"Desenvolvimento e Integração de Aplicações Web - Engenharia de Software - ... - Manhã - 2026/2"`. Queremos **"DIAW"**:

```js
const STOPWORDS = new Set(["de", "da", "do", "das", "dos", "e", "em", "para", "a", "o", "com", "no", "na", "à"]);

function initials(text) {
  const words = text
    .replace(/[()[\]:]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOPWORDS.has(w.toLowerCase()) && !/^\d+$/.test(w));
  if (words.length === 1) return words[0].slice(0, 4).toUpperCase();
  return words.map((w) => w[0]).join("").toUpperCase().slice(0, 5);
}

const segments = (name) => name.split(/\s+-\s+/).map((s) => s.trim()).filter(Boolean);
```

A função exportada `decorateCourses(courses)` dá a cada curso um `title` (primeiro pedaço do nome), um `label` (sigla, ou o valor de `COURSE_LABELS` se você configurou) e uma `color`. Se duas turmas ficarem com a mesma sigla, ela procura o primeiro pedaço do nome que muda e junta: **"DIAW · Manhã"** e **"DIAW · Noite"**; se ainda repetir, numera. Leia a versão final com calma: é um ótimo exercício de `map`, `reduce` e `Set`.

### 10.3 Situação de uma tarefa

Para o **aluno**, cada tarefa ganha uma situação `{ key, label }`:

```js
const NO_ONLINE = ["none", "on_paper", "not_graded", "external_tool"];
export const isOnline = (assignment) => !assignment.types.every((t) => NO_ONLINE.includes(t));

export function studentStatus(assignment, now = Date.now()) {
  const s = assignment.submission;
  const due = toMs(assignment.dueAt);
  if (!s) return null;
  if (s.excused) return { key: "excused", label: "Dispensado" };
  if (s.state === "graded" && s.score !== null) {
    const pts = assignment.points ? `${formatNumber(s.score)}/${formatNumber(assignment.points)}` : formatNumber(s.score);
    return { key: "graded", label: `Corrigida · ${pts}` };
  }
  if (s.submitted) return s.late ? { key: "late", label: "Entregue com atraso" } : { key: "done", label: "Entregue" };
  if (!isOnline(assignment)) return { key: "offline", label: "Sem entrega online" };
  if (s.missing || (due && due < now)) return { key: "missing", label: "Atrasada" };
  return { key: "pending", label: "Pendente" };
}
```

A **ordem dos `if`** é a regra de negócio: dispensado vence tudo; corrigida vence entregue; e assim por diante.

Para o **professor**, `teacherSummary(assignment)` soma o `summary` e devolve também `total`, `submitted` e `rate` (taxa de entrega).

E a função que separa tarefas em três grupos:

```js
export function splitAssignments(assignments, now = Date.now()) {
  const overdueLimit = now - CANVAS_CONFIG.OVERDUE_DAYS * DAY;
  const upcoming = [];
  const overdue = [];
  const noDate = [];
  for (const a of assignments) {
    const due = toMs(a.dueAt);
    if (due === null) noDate.push(a);
    else if (due >= now) upcoming.push(a);
    else if (due >= overdueLimit) overdue.push(a);
  }
  upcoming.sort((a, b) => toMs(a.dueAt) - toMs(b.dueAt));
  overdue.sort((a, b) => toMs(b.dueAt) - toMs(a.dueAt));
  return { upcoming, overdue, noDate };
}
```

Pela frente: da mais próxima para a mais distante. Vencidas: da mais recente para a mais antiga.

---

## Peça 11 — `CanvasDashboard` (1ª versão): buscar e mostrar quem está logado

Crie `src/components/Canvas/CanvasDashboard.jsx` e um `Canvas.css` vazio ao lado.

### 11.1 O hook `useCanvas`

> 🧠 **Conceito: estado (`useState`).** Variáveis comuns "esquecem" o valor a cada vez que o componente é desenhado de novo. O `useState` guarda um valor **entre os desenhos** e, quando você o altera com a função `set...`, o React **redesenha** a tela.
>
> 🧠 **Conceito: efeito (`useEffect`).** Desenhar a tela deve ser "puro". Coisas com efeito colateral (buscar dados, ligar um timer) vão dentro de `useEffect`. O segundo argumento (`[attempt]`) diz **quando** rodar de novo. A função que o efeito **devolve** é a "faxina", chamada antes de rodar de novo ou quando o componente sai da tela.
>
> 🧠 **Conceito: hook personalizado.** Uma função que começa com `use` e usa outros hooks. Serve para empacotar lógica e deixar o componente limpo.

```jsx
import { useEffect, useMemo, useState } from "react";
import CANVAS_CONFIG from "../../config/canvasConfig";
import { fetchCanvas } from "../../services/canvasService";
import "./Canvas.css";

function useCanvas() {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const load = () => {
      if (document.visibilityState === "hidden") return;
      setState((old) => ({ ...old, status: "loading" }));
      fetchCanvas()
        .then((data) => active && setState({ status: "ready", data, error: null }))
        .catch((error) => active && setState((old) => ({ status: "error", data: old.data, error })));
    };
    load();
    const id = setInterval(load, CANVAS_CONFIG.REFRESH_MINUTES * 60_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [attempt]);

  return { ...state, reload: () => setAttempt((n) => n + 1) };
}
```

Entendendo cada detalhe:

- O estado tem 3 campos: `status` (`loading` | `ready` | `error`), `data` e `error`.
- `setInterval` busca de novo a cada 5 minutos; se a aba estiver escondida, pula (economiza chamadas).
- Em caso de erro, mantemos o `data` antigo (`data: old.data`): a tela continua mostrando os últimos dados.
- `active` evita atualizar o estado depois que o componente saiu da tela.
- `reload` soma 1 em `attempt`. Como o efeito depende de `[attempt]`, ele roda de novo: é o botão **"Tentar de novo"**.

### 11.2 Caixa de erro e "esqueleto" de carregamento

```jsx
function ErrorBox({ error, onRetry }) {
  const hint = {
    missing_config: "Crie o .env.local com o CANVAS_TOKEN e reinicie o npm run dev.",
    invalid_token: "Gere um token novo no Canvas: Conta → Configurações → + Novo token de acesso.",
    network: "Confira o CANVAS_URL no .env.local (ex.: https://pucminas.instructure.com).",
  }[error?.code];

  return (
    <div className={`cnv-message ${error?.code === "missing_config" ? "warning" : "error"}`} role="alert">
      <strong>{error?.message ?? "Não foi possível carregar o Canvas."}</strong>
      {hint && <span>{hint}</span>}
      <button type="button" className="cnv-retry" onClick={onRetry}>
        <FiRefreshCw aria-hidden="true" /> Tentar de novo
      </button>
    </div>
  );
}
```

Viu o `{...}[error?.code]`? É um objeto usado como "tabela de dicas": pegamos direto a dica do código do erro. (Importe `FiRefreshCw` de `react-icons/fi`.)

O `Skeleton` mostra retângulos cinzas no formato do painel enquanto carrega (4 KPIs e dois blocos). Copie a estrutura:

```jsx
function Skeleton() {
  return (
    <div className="cnv-skeleton" aria-hidden="true">
      <div className="cnv-skeleton-kpis">
        {[0, 1, 2, 3].map((i) => <span key={i} />)}
      </div>
      <span style={{ height: 150 }} />
      <span style={{ height: 360 }} />
    </div>
  );
}
```

> 🧠 **Conceito: listas e `key`.** Para desenhar uma lista, usamos `array.map(...)` devolvendo JSX. Cada item precisa de uma `key` única, para o React saber qual item é qual quando a lista muda.

### 11.3 O componente principal (por enquanto)

```jsx
export default function CanvasDashboard({ initialSection = CANVAS_CONFIG.DEFAULT_SECTION }) {
  const { status, data, error, reload } = useCanvas();

  return (
    <div className="cnv" aria-busy={status === "loading"}>
      {status === "error" && <ErrorBox error={error} onRetry={reload} />}
      {status === "loading" && !data && <Skeleton />}

      {data && (
        <>
          <header className="cnv-user">
            {/* foto ou iniciais + nome + "Abrir o Canvas" */}
          </header>
        </>
      )}
    </div>
  );
}
```

`<> ... </>` é um **Fragment**: agrupa vários elementos sem criar uma `div` extra.

Dentro do `header`, mostre a foto ou as iniciais:

```jsx
{data.user.avatar ? (
  <img className="cnv-avatar" src={data.user.avatar} alt="" />
) : (
  <span className="cnv-avatar cnv-avatar-initials" aria-hidden="true">
    {data.user.name?.split(/\s+/).slice(0, 2).map((w) => w[0]).join("")}
  </span>
)}
<div className="cnv-user-info">
  <h2>{data.user.name}</h2>
  <p>{data.courses.length} cursos ativos · {new URL(data.canvasUrl).host}</p>
</div>
```

(Na Peça 13 trocaremos `data.courses` pela versão "decorada" e colocaremos o singular/plural certinho.)

No `App.jsx`, troque o parágrafo provisório por `<CanvasDashboard />` (importe de `./components/Canvas/CanvasDashboard`).

### ✅ Checkpoint 11

- Com o token configurado: aparecem o seu **nome**, a sua **foto** (ou iniciais) e "N cursos ativos · pucminas.instructure.com".
- Renomeie temporariamente o `.env.local`, reinicie o servidor: deve aparecer a caixa amarela **"Configure CANVAS_TOKEN..."**. Volte o nome depois.

---

## Peça 12 — `Parts.jsx`: as peças pequenas

Agora as pecinhas que as seções vão usar. Crie `src/components/Canvas/Parts.jsx`, importando os ícones (`FiAlertTriangle, FiCheckCircle, FiClock, FiEdit3, FiExternalLink, FiFileText, FiMapPin, FiUsers` de `react-icons/fi`) e as funções do `canvasUtils`.

### 12.1 `useNow`: um relógio que faz a tela andar

```jsx
export function useNow(interval = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}
```

Todo componente que usar `useNow(1000)` será redesenhado a cada segundo. É assim que a contagem regressiva anda sozinha. O `() => Date.now()` dentro do `useState` é um **valor inicial preguiçoso**: só é calculado na primeira vez.

### 12.2 Etiqueta do curso e folhinha do calendário

```jsx
export function CourseTag({ course }) {
  if (!course) return null;
  return (
    <span className="cnv-tag" style={{ "--course": course.color }} title={course.name}>
      <span className="cnv-tag-dot" aria-hidden="true" />
      {course.label}
    </span>
  );
}
```

> 🤔 **Por que `style={{ "--course": ... }}`?** Passamos a cor como **variável CSS** para o elemento. No CSS, `.cnv-tag-dot { background: var(--course); }`. Assim o CSS continua no `.css`, e o React só informa a cor.

`DateChip({ ms, muted })` desenha a "folhinha" (`OUT` / `14` / `qua`) com `<small>`, `<b>` e `<span>`; sem data, mostra "— sem prazo".

### 12.3 Situação da tarefa (professor ou aluno)

`SubmissionBar` (só neste arquivo, sem `export`) desenha uma barrinha com a proporção de corrigidas e a corrigir, e o texto "18/30 entregaram". As larguras vêm de `style={{ width: pct(graded) }}`.

`AssignmentStatus` decide qual visão mostrar:

```jsx
export function AssignmentStatus({ assignment, now }) {
  const summary = teacherSummary(assignment);
  if (assignment.needsGrading !== null) {
    return (
      <span className="cnv-status-group">
        {summary && <SubmissionBar summary={summary} />}
        {assignment.needsGrading > 0 && (
          <span className="cnv-badge warn">
            <FiEdit3 aria-hidden="true" />
            {assignment.needsGrading} a corrigir
          </span>
        )}
        {!isOnline(assignment) && <span className="cnv-badge">sem entrega online</span>}
      </span>
    );
  }

  const status = studentStatus(assignment, now);
  if (!status) return null;
  const icon = { done: FiCheckCircle, graded: FiCheckCircle, missing: FiAlertTriangle }[status.key];
  const Icon = icon ?? FiClock;
  return (
    <span className={`cnv-badge status-${status.key}`}>
      <Icon aria-hidden="true" />
      {status.label}
    </span>
  );
}
```

`needsGrading !== null` só é verdade em curso de professor (lembra da normalização no servidor?).

### 12.4 Linha de tarefa e lista

`AssignmentRow` é uma `<li className="cnv-item">` com três colunas:

1. a folhinha (`DateChip`), ou só o horário quando `timeOnly` (usado na Agenda);
2. o corpo: link para a tarefa no Canvas (abre em nova aba com `target="_blank" rel="noopener noreferrer"`), etiqueta do curso, "amanhã · 23:59", pontos, "em grupo";
3. o lado: o texto da contagem (`formatCountdown`) com a classe `soon` se faltar menos de 2 dias ou `past` se venceu, e o `AssignmentStatus`.

A lista só repete a linha, ou mostra uma mensagem de vazio:

```jsx
export function AssignmentList({ assignments, coursesById, now, empty, showCountdown }) {
  if (!assignments.length) return <p className="cnv-empty">{empty}</p>;
  return (
    <ul className="cnv-list">
      {assignments.map((a) => (
        <AssignmentRow
          key={a.id}
          assignment={a}
          course={coursesById.get(a.courseId)}
          now={now}
          showCountdown={showCountdown}
        />
      ))}
    </ul>
  );
}
```

### 12.5 Evento, contagem grande e link

- `EventRow({ event, course })`: horário ("dia todo" ou "19:00–21:00"), título com link, etiqueta e local (`FiMapPin`).
- `Countdown({ ms })`: uma `<ol className="cnv-countdown">` com 4 caixinhas (dias, horas, min, seg), cada número com `String(value).padStart(2, "0")` para ficar "05" em vez de "5".
- `OpenInCanvas({ href, children = "Abrir no Canvas" })`: um link com o ícone `FiExternalLink`.

Agora volte ao `header` do `CanvasDashboard` e adicione, depois do `cnv-user-info`:

```jsx
<OpenInCanvas href={data.canvasUrl}>Abrir o Canvas</OpenInCanvas>
```

### ✅ Checkpoint 12

O botão "Abrir o Canvas" aparece ao lado do seu nome e abre o Canvas numa nova aba. (As outras peças ainda não aparecem: vamos usá-las a seguir.)

---

## Peça 13 — Indicadores (KPIs) e "Próxima entrega"

### 13.1 Calculando os números

No topo do `CanvasDashboard`, depois do `useCanvas()`, prepare os dados:

```jsx
const [courseFilter, setCourseFilter] = useState("all");
const now = useNow(30_000);

const courses = useMemo(() => decorateCourses(data?.courses ?? []), [data]);
const coursesById = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
```

> 🧠 **`useMemo`** guarda o resultado de um cálculo e só refaz quando a dependência muda. `decorateCourses` só precisa rodar quando chegam dados novos, não a cada 30 segundos do relógio.

Já deixamos o `courseFilter` pronto (vamos usá-lo na Peça 14). Agora os filtros e contas:

```jsx
const visibleCourses = courseFilter === "all" ? courses : courses.filter((c) => c.id === courseFilter);
const assignments = (data?.assignments ?? []).filter((a) => courseFilter === "all" || a.courseId === courseFilter);
const events = (data?.events ?? []).filter((e) => courseFilter === "all" || e.courseId === courseFilter);

const { upcoming } = splitAssignments(assignments, now);
const thisWeek = upcoming.filter((a) => toMs(a.dueAt) - now <= CANVAS_CONFIG.WEEK_DAYS * DAY);
const teaches = visibleCourses.some((c) => c.role === "teacher");
const toGrade = assignments.reduce((n, a) => n + (a.needsGrading ?? 0), 0);
const late = assignments.filter((a) => studentStatus(a, now)?.key === "missing").length;
const students = visibleCourses.reduce((n, c) => n + (c.students ?? 0), 0);
const nextEvents = events.filter((e) => toMs(e.start) >= now && toMs(e.start) - now <= 30 * DAY);
```

> 🤔 **Por que não guardar `thisWeek`, `toGrade` etc. em estado?** Porque eles **derivam** de `data`, `courseFilter` e `now`. Regra de ouro do React: se dá para calcular a partir de outro estado, **calcule**, não duplique.

Atualize também o texto do header para usar `courses.length` com singular/plural: `{courses.length} {courses.length === 1 ? "curso ativo" : "cursos ativos"}`.

### 13.2 O componente `Kpis`

```jsx
function Kpis({ items }) {
  return (
    <ul className="cnv-kpis">
      {items.map(({ icon: Icon, label, value, note, tone }) => (
        <li key={label} className={`cnv-kpi ${tone ?? ""}`}>
          <span className="cnv-kpi-label">
            <Icon aria-hidden="true" />
            {label}
          </span>
          <span className="cnv-kpi-value">{value}</span>
          {note && <span className="cnv-kpi-note">{note}</span>}
        </li>
      ))}
    </ul>
  );
}
```

Use-o logo abaixo do `header`, com 4 itens: **Cursos** (`FiBookOpen`, nota com nº de alunos), **Esta semana** (`FiCalendar`), o terceiro **depende do papel** e **Eventos** (`FiFlag`, "no calendário (30 dias)"). O terceiro é o mais legal:

```jsx
teaches
  ? { icon: FiEdit3, label: "A corrigir", value: formatNumber(toGrade), note: "entregas esperando nota", tone: toGrade ? "warn" : "" }
  : { icon: FiAlertCircle, label: "Atrasadas", value: formatNumber(late), note: "tarefas sem entrega", tone: late ? "danger" : "" },
```

Mesmo componente, conteúdo diferente para professor e aluno. 🧩

### 13.3 "Próxima entrega" com contagem que anda sozinha

```jsx
function NextDue({ assignment, course }) {
  const now = useNow(1000);
  if (!assignment) return null;
  const due = toMs(assignment.dueAt);

  return (
    <section className="cnv-next">
      <div className="cnv-next-info">
        <span className="cnv-next-title">Próxima entrega</span>
        <a className="cnv-next-name" href={assignment.url} target="_blank" rel="noopener noreferrer">
          {assignment.name}
        </a>
        <span className="cnv-next-meta">
          <CourseTag course={course} />
          <span>{formatLongDate(due)} · {formatTime(due)}</span>
          {assignment.points > 0 && <span>{formatNumber(assignment.points)} pts</span>}
        </span>
      </div>
      <Countdown ms={due - now} />
    </section>
  );
}
```

> 🤔 **Por que `useNow(1000)` aqui e `useNow(30_000)` no painel?** Se o painel inteiro redesenhasse a cada segundo, seria desperdício. Só o `NextDue` precisa de segundos, então só ele tem o relógio rápido.
>
> ⚠️ **Erro comum:** hooks **sempre** antes de qualquer `return`. O `useNow` vem antes do `if (!assignment) return null`. O React exige que os hooks sejam chamados na mesma ordem em todo desenho.

Use: `<NextDue assignment={upcoming[0]} course={coursesById.get(upcoming[0]?.courseId)} />`.

### ✅ Checkpoint 13

Você vê os 4 indicadores e o card "Próxima entrega" com os segundos **descendo sozinhos**. Professor vê "A corrigir"; aluno vê "Atrasadas".

---

## Peça 14 — Abas e filtro por curso

Adicione o estado da seção e a lista de abas:

```jsx
const SECTIONS = [
  { key: "resumo", label: "Resumo" },
  { key: "tarefas", label: "Tarefas" },
  { key: "agenda", label: "Agenda" },
];

// dentro do componente:
const [section, setSection] = useState(initialSection);
```

A barra de ferramentas:

```jsx
<div className="cnv-toolbar">
  <div className="cnv-tabs" role="tablist" aria-label="Seção">
    {SECTIONS.map(({ key, label }) => (
      <button
        key={key}
        type="button"
        role="tab"
        aria-selected={section === key}
        className={section === key ? "active" : ""}
        onClick={() => setSection(key)}
      >
        {label}
      </button>
    ))}
  </div>
  {/* filtro de cursos aqui */}
</div>
```

> 🧠 **Eventos no React:** `onClick={() => setSection(key)}` passa uma **função** que será chamada no clique. ⚠️ **Erro comum:** escrever `onClick={setSection(key)}` (sem a seta) chama a função **na hora de desenhar**, e o React entra em loop.

O filtro só aparece se houver mais de um curso. Um botão "Todos" e um botão por curso, com a bolinha colorida:

```jsx
{courses.length > 1 && (
  <div className="cnv-filters" role="group" aria-label="Curso">
    <button type="button" className={courseFilter === "all" ? "active" : ""} aria-pressed={courseFilter === "all"} onClick={() => setCourseFilter("all")}>
      Todos
    </button>
    {courses.map((course) => (
      <button
        key={course.id}
        type="button"
        className={courseFilter === course.id ? "active" : ""}
        aria-pressed={courseFilter === course.id}
        style={{ "--course": course.color }}
        title={course.name}
        onClick={() => setCourseFilter(course.id)}
      >
        <span className="cnv-tag-dot" aria-hidden="true" />
        {course.label}
      </button>
    ))}
  </div>
)}
```

Abaixo da toolbar, o "palco" das seções (por enquanto com textos provisórios):

```jsx
<div className={status === "loading" ? "cnv-body updating" : "cnv-body"}>
  {section === "resumo" && <p>Resumo</p>}
  {section === "tarefas" && <p>Tarefas</p>}
  {section === "agenda" && <p>Agenda</p>}
</div>

<p className="cnv-source">
  Dados do Canvas LMS · atualizado às {formatTime(toMs(data.generatedAt))}
  {teaches && " · só contagens de entregas, nunca nomes ou notas de alunos"}
</p>
```

A classe `updating` deixa o conteúdo meio transparente enquanto o painel recarrega a cada 5 minutos, sem sumir com nada.

### ✅ Checkpoint 14

Clicar nas abas troca o texto; clicar num curso muda **os KPIs e a próxima entrega** só para aquele curso. Isso acontece "de graça" porque tudo é calculado a partir do `courseFilter`.

---

## Peça 15 — `Sections.jsx`: Resumo, Tarefas e Agenda

Crie `src/components/Canvas/Sections.jsx`. Cada seção recebe as mesmas props: `assignments`, `coursesById`, `now` (e o que mais precisar).

### 15.1 Resumo

Dois cards: as entregas dos próximos 7 dias e uma tabela por curso.

```jsx
export function SummarySection({ courses, assignments, coursesById, now }) {
  const { upcoming } = splitAssignments(assignments, now);
  const week = upcoming.filter((a) => toMs(a.dueAt) - now <= CANVAS_CONFIG.WEEK_DAYS * DAY);

  return (
    <div className="cnv-stack">
      <section className="cnv-card">
        <h3><FiClock aria-hidden="true" /> Próximos {CANVAS_CONFIG.WEEK_DAYS} dias</h3>
        <AssignmentList
          assignments={week}
          coursesById={coursesById}
          now={now}
          empty={`Nenhuma entrega nos próximos ${CANVAS_CONFIG.WEEK_DAYS} dias.`}
        />
      </section>

      <section className="cnv-card">
        <h3><FiBookOpen aria-hidden="true" /> Cursos</h3>
        <CourseTable courses={courses} assignments={assignments} now={now} />
      </section>
    </div>
  );
}
```

A `CourseTable` primeiro **transforma** cada curso numa "linha" de dados e só depois desenha a `<table>`. Para professor, a linha tem `% das entregas recentes` e `N a corrigir`; para aluno, `% das tarefas entregues` e `N atrasadas`:

```jsx
const rows = courses.map((course) => {
  const mine = assignments.filter((a) => a.courseId === course.id);
  const { upcoming } = splitAssignments(mine, now);
  const next = upcoming[0] ?? null;

  if (course.role === "teacher") {
    // soma os teacherSummary(...) → progress, pending = soma de needsGrading
    // pendingLabel: "a corrigir"
  }
  // aluno: conta os studentStatus(...) "done", "late", "graded", "excused"
  // pendingLabel: "atrasadas"
});
```

Complete seguindo o arquivo final. A tabela tem as colunas **Curso | Tarefas | Próxima entrega | Entregas | Pendências** e fica dentro de `div.cnv-table-wrap` (que ganha rolagem horizontal no celular).

> 🤔 **Por que separar "calcular linhas" de "desenhar"?** O JSX fica limpo, só com `{row.progress}`, `{row.pending}`... e a lógica fica num lugar fácil de testar.

### 15.2 Tarefas

Três grupos, descritos como **dados** e desenhados com um único `map`:

```jsx
export function TasksSection({ assignments, coursesById, now }) {
  const { upcoming, overdue, noDate } = splitAssignments(assignments, now);
  const groups = [
    { key: "upcoming", icon: FiCalendar, title: "Pela frente", items: upcoming, empty: "Nenhuma tarefa com prazo pela frente." },
    { key: "overdue", icon: FiAlertCircle, title: `Vencidas (últimos ${CANVAS_CONFIG.OVERDUE_DAYS} dias)`, items: overdue, empty: "Nenhuma tarefa vencida recentemente." },
    { key: "noDate", icon: FiInbox, title: "Sem prazo", items: noDate, empty: "Todas as tarefas têm prazo." },
  ];

  return (
    <div className="cnv-stack">
      {groups.map(({ key, icon: Icon, title, items, empty }) =>
        key === "noDate" && !items.length ? null : (
          <section key={key} className="cnv-card">
            <h3>
              <Icon aria-hidden="true" /> {title}
              <span className="cnv-count">{items.length}</span>
            </h3>
            <AssignmentList assignments={items} coursesById={coursesById} now={now} empty={empty} showCountdown={key !== "noDate"} />
          </section>
        )
      )}
    </div>
  );
}
```

O grupo "Sem prazo" some se estiver vazio.

### 15.3 Agenda

A agenda mistura **tarefas** e **eventos** dos próximos 21 dias, agrupados por dia. Primeiro, uma lista única com um campo `kind`:

```jsx
const limit = now + CANVAS_CONFIG.AGENDA_DAYS * DAY;
const items = [
  ...assignments
    .filter((a) => { const due = toMs(a.dueAt); return due !== null && due >= now - DAY && due <= limit; })
    .map((a) => ({ kind: "assignment", at: toMs(a.dueAt), item: a })),
  ...events
    .filter((e) => { const start = toMs(e.start); return start !== null && start >= now - DAY && start <= limit; })
    .map((e) => ({ kind: "event", at: toMs(e.start), item: e })),
].sort((a, b) => a.at - b.at);
```

Depois, agrupe por dia usando `dayKey` e um `Map` (que mantém a ordem de inserção):

```jsx
const days = new Map();
for (const entry of items) {
  const key = dayKey(entry.at);
  if (!days.has(key)) days.set(key, { at: entry.at, entries: [] });
  days.get(key).entries.push(entry);
}
```

Por fim, desenhe uma `<ol className="cnv-agenda">` com um `<li className="cnv-agenda-day">` por dia. O título do dia é "hoje"/"amanhã"/"ontem" (com a data `14/10` ao lado) ou a data por extenso. Dentro, cada entrada vira `<EventRow>` ou `<AssignmentRow timeOnly>` conforme o `kind`. Use chaves diferentes (`` `e${item.id}` `` e `` `a${item.id}` ``) para tarefa e evento nunca colidirem. Se não houver nada, mostre "Nada na agenda nos próximos 21 dias.".

### 15.4 Ligando as seções no painel

No `CanvasDashboard`, importe as três seções e troque os textos provisórios:

```jsx
{section === "resumo" && (
  <SummarySection courses={visibleCourses} assignments={assignments} coursesById={coursesById} now={now} />
)}
{section === "tarefas" && <TasksSection assignments={assignments} coursesById={coursesById} now={now} />}
{section === "agenda" && (
  <AgendaSection assignments={assignments} events={events} coursesById={coursesById} now={now} />
)}
```

### ✅ Checkpoint 15

As três abas mostram conteúdo de verdade. O filtro por curso afeta todas. A coluna de status muda conforme você é professor ou aluno do curso. Ainda está "sem roupa", né? Vamos vestir.

---

## Peça 16 — `Canvas.css`: o acabamento

O `Canvas.css` final é grande (cerca de 1.100 linhas), mas segue uma ideia simples. Comece pela **raiz** do componente, que cria variáveis próprias com **valores de reserva**:

```css
.cnv {
  --cnv-brand: var(--brand, #005380);
  --cnv-brand-deep: var(--brand-deep, #00334f);
  --cnv-text: var(--foreground, #171717);
  --cnv-muted: var(--muted, #64748b);
  --cnv-border: var(--border, #e2e8f0);
  --cnv-ok: var(--success-text, #2e7d32);
  --cnv-warn: var(--warning-text, #92400e);
  --cnv-danger: var(--error-text, #b91c1c);
  /* ...--cnv-brand-soft e --cnv-surface também */

  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  color: var(--cnv-text);
}
```

> 🤔 **Por que `var(--brand, #005380)`?** O segundo valor é usado se `--brand` não existir. Se você copiar o painel para o seu portfólio (que não tem as variáveis da PUC), ele continua bonito.

Depois, estilize por blocos, na ordem em que aparecem na tela (consulte o arquivo final para os detalhes):

| Bloco | Classes |
| --- | --- |
| Usuário | `.cnv-user`, `.cnv-avatar`, `.cnv-avatar-initials`, `.cnv-user-info`, `.cnv-link` |
| Mensagens e carregando | `.cnv-message` (`.warning`/`.error`), `.cnv-retry`, `.cnv-skeleton`, `.cnv-skeleton-kpis` |
| Indicadores | `.cnv-kpis` (grid de 4 colunas), `.cnv-kpi` (`.warn`/`.danger`), `.cnv-kpi-label`, `.cnv-kpi-value`, `.cnv-kpi-note` |
| Próxima entrega | `.cnv-next` (fundo com gradiente azul), `.cnv-next-*`, `.cnv-countdown` |
| Abas e filtro | `.cnv-toolbar`, `.cnv-tabs`, `.cnv-filters`, `.active` |
| Cards e listas | `.cnv-body` (`.updating`), `.cnv-stack`, `.cnv-card`, `.cnv-count`, `.cnv-list`, `.cnv-item` (`.is-past`), `.cnv-item-body`, `.cnv-item-title`, `.cnv-item-meta`, `.cnv-item-side`, `.cnv-empty` |
| Pecinhas | `.cnv-tag`, `.cnv-tag-dot` (usa `var(--course)`), `.cnv-date`, `.cnv-badge` (`.status-done`, `.status-missing`...), `.cnv-subs`, `.cnv-subs-bar`, `.cnv-countdown-text` (`.soon`/`.past`), `.cnv-pill` |
| Tabela e agenda | `.cnv-table-wrap`, `.cnv-table`, `.num`, `.cnv-course-cell`, `.cnv-next-cell`, `.cnv-agenda`, `.cnv-agenda-day`, `.cnv-event`, `.cnv-event-time` |
| Rodapé | `.cnv-source`, `.cnv-muted` |

Termine com as **media queries**: `@media (max-width: 900px)` (KPIs em 2 colunas), `@media (max-width: 600px)` (linhas da lista empilhadas) e `@media (prefers-reduced-motion: reduce)` (desliga animações para quem pediu isso no sistema).

### ✅ Checkpoint 16

O painel fica igual às capturas de tela do README. Abra o DevTools (F12), ative o modo celular e confira que nada "estoura" para os lados.

Rode também:

```bash
npm run build
npm run preview
```

Abra `http://localhost:4173`: o painel funciona igual (o plugin também atende o `preview`).

---

## Peça 17 — Deploy na Vercel

1. Suba o projeto para um repositório no GitHub. Confira com `git status` que o `.env.local` **não** aparece.
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. O preset **Vite** é detectado sozinho, e a pasta `api/` vira funções automaticamente.
3. Antes de clicar em **Deploy**, abra **Environment Variables** e cadastre:

   | Key | Value |
   | --- | --- |
   | `CANVAS_TOKEN` | o seu token |
   | `CANVAS_URL` | `https://pucminas.instructure.com` (opcional) |
   | `CANVAS_COURSES` | opcional, ex.: ids separados por vírgula |

4. Clique em **Deploy**.

Se já estava publicado: **Settings → Environment Variables** → adicione → **Save** → **Deployments** → três pontinhos do último deploy → **Redeploy** (variável nova só vale num deploy novo).

> ⚠️ **Atenção:** publicado, o painel mostra os dados da conta do token para **qualquer pessoa** que abrir o site. Por isso o servidor manda só cursos, tarefas, prazos, eventos e **contagens**. Com token de **aluno**, as suas próprias notas aparecem: publique só se não se importar.

### ✅ Checkpoint 17

Abra `https://seu-projeto.vercel.app/api/canvas` (JSON) e depois a página inicial (painel completo).

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre a página com a faixa azul, título e painel.
- [ ] `http://localhost:5173/api/canvas` devolve JSON com `user`, `courses`, `assignments`, `events`.
- [ ] Sem `.env.local`, aparece o aviso "Configure CANVAS_TOKEN..." e o botão "Tentar de novo".
- [ ] Com token inválido, aparece a dica para gerar um token novo.
- [ ] O token **não** aparece em nenhum arquivo do `src/` nem no build (procure por ele dentro de `dist/`: não pode estar lá).
- [ ] A "Próxima entrega" tem contagem regressiva andando a cada segundo.
- [ ] As abas Resumo / Tarefas / Agenda funcionam, e o filtro por curso afeta KPIs, listas e agenda.
- [ ] Professor vê "A corrigir" e barras de entrega; aluno vê "Atrasadas" e o status de cada tarefa.
- [ ] Datas em português e no fuso de São Paulo ("amanhã · 23:59").
- [ ] Layout ok no celular.
- [ ] `npm run build` termina sem erros; deploy na Vercel funcionando.

---

## 🚀 Desafios para ir além

1. **Lembrar a aba escolhida:** salve `section` e `courseFilter` no `localStorage` para o painel abrir onde você parou.
2. **Busca:** adicione um campo de texto que filtra tarefas pelo nome.
3. **Notificação:** use a [Notification API](https://developer.mozilla.org/pt-BR/docs/Web/API/Notifications_API) para avisar quando faltar 1 hora para uma entrega.
4. **Exportar para o calendário:** gere um arquivo `.ics` com as tarefas da semana para importar no Google Agenda.
5. **Anúncios:** estenda o `_canvas.js` para buscar `/api/v1/announcements` e crie uma 4ª aba "Avisos". (Lembre de normalizar e não expor dados de alunos!)
6. **Modo escuro:** crie uma versão escura das variáveis CSS com `@media (prefers-color-scheme: dark)`.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela (JSX). |
| **Props** | Parâmetros que um componente recebe de quem o usa. |
| **children** | O conteúdo colocado entre a abertura e o fechamento da tag do componente. |
| **useState** | Guarda um valor que, quando muda, redesenha o componente. |
| **useEffect** | Roda efeitos colaterais (fetch, timers) depois de desenhar; devolve a "faxina". |
| **useMemo** | Guarda o resultado de um cálculo até as dependências mudarem. |
| **Hook personalizado** | Função `useAlgo` que empacota lógica com outros hooks. |
| **API REST** | Conjunto de endereços HTTP que devolvem dados (geralmente JSON). |
| **Token Bearer** | Chave enviada no cabeçalho `Authorization` que identifica quem chama a API. |
| **Paginação** | Dados entregues em "páginas"; no Canvas, a próxima vem no cabeçalho `Link`. |
| **Rate limit** | Limite de chamadas por tempo que uma API impõe. |
| **CORS** | Regra do navegador que impede ler respostas de outro domínio sem autorização. |
| **Variável de ambiente** | Configuração (como um token) que fica fora do código. |
| **Middleware** | Função no meio do caminho das requisições, que pode responder ou passar adiante. |
| **Função serverless** | Função que a plataforma (Vercel) executa sob demanda, sem servidor fixo. |
| **CDN / cache** | Cópias da resposta guardadas perto do usuário para não recalcular a cada acesso. |

**Documentação oficial:**

- React: [react.dev/learn](https://react.dev/learn)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · Variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode) · Plugins: [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- API do Canvas: [canvas.instructure.com/doc/api](https://canvas.instructure.com/doc/api/) · Paginação: [canvas.instructure.com/doc/api/file.pagination.html](https://canvas.instructure.com/doc/api/file.pagination.html)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions)
- `Intl.DateTimeFormat`: [MDN](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- `fetch`: [MDN](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
