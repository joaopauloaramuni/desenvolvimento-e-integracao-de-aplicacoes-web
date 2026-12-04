# 🧱 Tutorial: construindo o Captcha_React passo a passo

> Neste tutorial você vai construir, peça por peça, um site em React com **oito captchas diferentes funcionando lado a lado** (reCAPTCHA v2 checkbox, v2 invisível, v3, hCaptcha, Cloudflare Turnstile, ALTCHA, captcha de imagem e captcha matemático), cada um com sua página, seu formulário de contato e a **validação de verdade no servidor**.

Pense neste projeto como uma caixa de **LEGO**. Primeiro você monta a base (o projeto, as rotas, o formulário). Depois encaixa o "back-end" que roda dentro do próprio Vite. Então você vai adicionando um captcha de cada vez, sempre conferindo que a peça ficou firme antes de pegar a próxima. No final, o seu projeto vai ser igual ao que está nesta pasta.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** e navegar entre páginas com o **React Router**.
- O que são **componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`) e **refs** (`useRef`).
- Como um componente pai "conversa" com um filho por `ref` usando `useImperativeHandle` (e a novidade do React 19: `ref` como prop comum).
- A diferença entre **site key** (pública) e **secret key** (secreta), e por que **validar captcha só no front não protege nada**.
- Criar um **back-end sem servidor**: funções na pasta `api/` que rodam dentro do Vite no `npm run dev` e viram **Vercel Functions** em produção.
- Carregar scripts de terceiros (Google, hCaptcha, Cloudflare) **uma vez só**, com `render=explicit`.
- Criar desafios **assinados com HMAC** para não precisar de sessão no servidor.
- Entender a ideia de **prova de trabalho** (ALTCHA) e gerar uma imagem **PNG só com o Node**.
- Publicar tudo na **Vercel**.

---

## 🧰 Pré-requisitos

| Você precisa de | Como conseguir |
| --- | --- |
| **Node.js 20 ou mais novo** | Versão LTS em [nodejs.org](https://nodejs.org/). Confira com `node -v`. |
| **Editor de código** | [VS Code](https://code.visualstudio.com/), por exemplo. |
| HTML, CSS e JavaScript básicos | Funções, objetos, arrays, `import`/`export`, `async/await` (vamos revisar). |
| **(Opcional) Conta Google** | Só para o reCAPTCHA v3, em [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin). |
| **(Opcional) Contas hCaptcha e Cloudflare** | Só se quiser trocar as chaves de teste pelas suas: [dashboard.hcaptcha.com](https://dashboard.hcaptcha.com) e [dash.cloudflare.com](https://dash.cloudflare.com). |

> 💡 **Boa notícia:** você **não precisa criar conta em nada** para começar. Google, hCaptcha e Cloudflare publicam **chaves de teste oficiais** que sempre aprovam. Sete dos oito captchas funcionam com elas. Só o reCAPTCHA v3 exige uma chave real.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Projeto Vite do zero + dependências
Peça 2  → Estilo global, PageLayout e o React Router (rotas + página 404)
Peça 3  → Home com a tabela comparativa
Peça 4  → FormularioContato + Resultado + CaptchaPage (a "moldura" de cada demo)
Peça 5  → O "back-end": pasta api/, helpers HTTP, config e o plugin do vite.config.js
Peça 6  → Captcha matemático (o mais simples) + desafio assinado com HMAC
Peça 7  → Captcha de imagem (PNG desenhado só com o Node)
Peça 8  → carregarScript: como carregar o script de um provedor uma vez só
Peça 9  → reCAPTCHA v2 checkbox
Peça 10 → reCAPTCHA v2 invisível
Peça 11 → reCAPTCHA v3 (score)
Peça 12 → hCaptcha
Peça 13 → Cloudflare Turnstile
Peça 14 → ALTCHA (prova de trabalho)
Peça 15 → Variáveis de ambiente de verdade (.env.local)
Peça 16 → Deploy na Vercel (vercel.json + Vercel Functions)
```

Árvore final:

```text
Captcha_React/
├── api/                              ← "back-end" (vira Vercel Functions)
│   ├── _lib/
│   │   ├── config.js                 chaves e configurações (lê o env)
│   │   ├── http.js                   responder JSON, ler corpo, POST para provedores
│   │   ├── desafioAssinado.js        desafio com HMAC (substitui a sessão)
│   │   ├── png.js                    "tela" que desenha linhas e gera PNG
│   │   └── fonte.js                  letras feitas de traços
│   ├── _services/                    a lógica de cada captcha
│   │   ├── recaptchaV2Service.js  recaptchaV3Service.js  hcaptchaService.js
│   │   ├── turnstileService.js    altchaService.js
│   │   └── captchaImagemService.js   captchaMatematicoService.js
│   ├── _rotas.js                     mapa "URL → função" (usado só no dev)
│   ├── recaptcha-v2-checkbox.js  recaptcha-v2-invisivel.js  recaptcha-v3.js
│   ├── hcaptcha.js  turnstile.js
│   ├── altcha/            index.js (POST)  desafio.js (GET)
│   ├── captcha-imagem/    index.js (POST)  imagem.js (GET)
│   └── captcha-matematico/ index.js (POST) pergunta.js (GET)
├── public/pucminas-logo.png
├── src/
│   ├── assets/images/     pucminas-logo.png  robo.svg
│   ├── components/
│   │   ├── PageLayout/          PageLayout.jsx + .css
│   │   ├── CaptchaPage/         CaptchaPage.jsx + .css
│   │   ├── FormularioContato/   FormularioContato.jsx + Resultado.jsx + .css
│   │   └── captchas/            ReCaptchaV2.jsx ReCaptchaV3.jsx HCaptcha.jsx
│   │                            Turnstile.jsx Altcha.jsx CaptchaImagem.jsx CaptchaMatematico.jsx
│   ├── config/captchaConfig.js  site keys (públicas)
│   ├── services/captchaService.js  fetch para a pasta api/
│   ├── utils/carregarScript.js
│   ├── pages/   Home.jsx (+ Home.css) NotFound.jsx e uma página por captcha
│   ├── App.jsx  index.css  main.jsx
├── .env.example
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

> 🤔 **Por que `_lib`, `_services` e `_rotas.js` começam com `_`?** Na Vercel, **cada arquivo dentro de `api/` vira uma URL**. Arquivos e pastas que começam com `_` são ignorados. Assim os helpers não viram rotas públicas por acidente.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Esqueleto com o Vite

```bash
npm create vite@latest Captcha_React -- --template react
cd Captcha_React
npm install
```

- `npm create vite@latest` gera um projeto novo; `--template react` escolhe React com JavaScript.
- `npm install` baixa as dependências para a pasta `node_modules`.

### 1.2 Limpando o template

Apague `src/App.css` e o conteúdo de `src/assets/` e de `src/index.css`. Deixe o `App.jsx` com um simples `<h1>Captcha</h1>`.

> 🧩 **Conceito: componente.** Um componente React é uma **função que devolve JSX** (um "HTML dentro do JavaScript"). `App` é um componente. Você monta telas encaixando componentes, como peças de LEGO.

### 1.3 Instalando as dependências

```bash
npm install react-router-dom react-icons altcha
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | Já vêm no template: criam a interface e a colocam no navegador. |
| `react-router-dom` | Navegação entre páginas (`/`, `/hcaptcha`, `/altcha`...) sem recarregar o site. |
| `react-icons` | Ícones prontos (Google, Cloudflare, robô...) como componentes React. |
| `altcha` | O widget do ALTCHA (um *Web Component* `<altcha-widget>`). Vem pelo npm, então funciona sem CDN. |

O seu `package.json` deve ficar parecido com:

```json
{
  "name": "captcha-react",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "altcha": "^3.3.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-icons": "^5.7.0",
    "react-router-dom": "^7.18.4"
  }
}
```

> 🤔 **Por que `"type": "module"`?** Faz o Node entender `import`/`export` nos arquivos `.js`. Isso vai ser essencial na pasta `api/`, que roda no Node.

> 🤔 **E as outras dependências de captcha (Google, hCaptcha, Cloudflare)?** Elas **não** vêm do npm: cada provedor exige que você carregue o script direto do servidor dele. Vamos fazer isso na Peça 8.

### 1.4 O `index.html`

Troque `lang` para `pt-BR`, o título para `Captcha - React`, o ícone para `/pucminas-logo.png` (coloque o arquivo em `public/`) e adicione a fonte Montserrat do Google Fonts (os três `<link>` de `preconnect` e o da fonte, com pesos 400;500;600;700).

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173` (use **localhost**, e não `127.0.0.1`: é o domínio liberado nas chaves de teste). Você deve ver só o título "Captcha".

---

## Peça 2 — Estilo global, moldura e rotas

### 2.1 `index.css`

Comece com o reset (`* { margin: 0; padding: 0; box-sizing: border-box; }`) e as **variáveis CSS** em `:root`: as cores da marca (`--brand: #005380`, `--brand-deep`, `--brand-mid`, `--brand-soft`), fundo, texto, bordas e as cores de mensagens (`--error-*`, `--success-*`, `--warning-*`), mais `--radius: 12px`. Depois o `body` centralizado com a fonte Montserrat e `input, button, select, textarea { font-family: inherit; }`. Consulte o `src/index.css` final para os valores.

> 🤔 **Por que variáveis CSS?** Para mudar a cor da marca em **um só lugar**. Em qualquer CSS você usa `var(--brand)`.

### 2.2 `PageLayout`

Coloque `pucminas-logo.png` e `robo.svg` em `src/assets/images/`. Crie `src/components/PageLayout/PageLayout.jsx`:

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

> 🧩 **Conceito: props.** São os parâmetros de um componente, como atributos de uma tag. `<PageLayout brand="Captcha" />` faz a função receber `{ brand: "Captcha" }`. A prop especial **`children`** é tudo que você coloca **entre** a abertura e o fechamento da tag.

> 🤔 **Por que `icon: Icon`?** Para usar a prop como componente no JSX, o nome precisa começar com **letra maiúscula**. `<icon />` seria tratado como tag HTML.

Crie o `PageLayout.css` com as classes `.page-container`, `.page-hero`, `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer` (consulte o arquivo final).

### 2.3 React Router

> 🧩 **Conceito: rota.** Uma rota liga um **endereço** (URL) a um **componente**. Com o React Router, trocar de página não recarrega o site: o React apenas troca o componente na tela. Isso é uma **SPA** (*Single Page Application*).

Em `src/main.jsx`, envolva o `App` com o `BrowserRouter`:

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

> ⚠️ **Guarde isto:** o `<StrictMode>` monta os componentes **duas vezes** em desenvolvimento, de propósito, para revelar bugs. Os widgets de captcha vão precisar lidar com isso.

Agora crie `src/pages/NotFound.jsx`:

```jsx
import { Link } from "react-router-dom";
import { TbRobot } from "react-icons/tb";
import PageLayout from "../components/PageLayout/PageLayout";

const NotFound = () => (
  <PageLayout
    icon={TbRobot}
    brand="Captcha"
    title="Página não encontrada"
    description="Este endereço não existe. Volte para a lista de captchas."
  >
    <title>Página não encontrada | Projeto Captcha</title>
    <p style={{ textAlign: "center" }}>
      <Link to="/">← Todos os captchas</Link>
    </p>
  </PageLayout>
);

export default NotFound;
```

- `<Link to="/">` é o `<a href>` do React Router: navega sem recarregar.
- **Novidade do React 19:** um `<title>` escrito em qualquer componente é "içado" automaticamente para o `<head>` do documento. Cada página define o título da aba do navegador assim.

E o `App.jsx` com as rotas (por enquanto só a Home e o 404; as outras você adiciona conforme cria as páginas):

```jsx
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
```

- `path="*"` pega **qualquer** endereço que não bateu com as rotas anteriores.

---

## Peça 3 — A Home com a tabela comparativa

Crie `src/pages/Home.jsx`. Os dados da tabela ficam num array de arrays, fora do componente:

```jsx
import { Link } from "react-router-dom";
import { TbRobot } from "react-icons/tb";
import PageLayout from "../components/PageLayout/PageLayout";
import robo from "../assets/images/robo.svg";
import "./Home.css";

const CAPTCHAS = [
  ["/recaptcha-v2-checkbox", "reCAPTCHA v2 checkbox", "Marca a caixa; às vezes escolhe imagens", "Google", "Não", "alto"],
  ["/recaptcha-v2-invisivel", "reCAPTCHA v2 invisível", "Só clica em enviar; imagens se houver suspeita", "Google", "Não", "alto"],
  ["/recaptcha-v3", "reCAPTCHA v3", "Nada; o servidor recebe uma nota", "Google", "Não", "alto"],
  ["/hcaptcha", "hCaptcha", "Marca a caixa; às vezes escolhe imagens", "hCaptcha", "Não", "alto"],
  ["/turnstile", "Cloudflare Turnstile", "Normalmente nada; às vezes um clique", "Cloudflare", "Não", "alto"],
  ["/altcha", "ALTCHA", "Marca a caixa; o navegador calcula", "Nenhum", "Sim (widget do npm)", "medio"],
  ["/captcha-imagem", "Captcha de imagem", "Digita as letras da imagem", "Nenhum", "Sim", "medio"],
  ["/captcha-matematico", "Captcha matemático", "Resolve uma conta", "Nenhum", "Sim", "baixo"],
];

const NIVEL = { alto: "Alta", medio: "Média", baixo: "Baixa" };
```

> 🤔 **Por que fora do componente?** São dados fixos. Se ficassem dentro da função, seriam recriados a cada renderização sem necessidade.

O coração da tabela é um `map` com desestruturação:

```jsx
<tbody>
  {CAPTCHAS.map(([rota, nome, acao, cadastro, offline, nivel]) => (
    <tr key={rota}>
      <th scope="row">
        <Link to={rota}>{nome}</Link>
      </th>
      <td>{acao}</td>
      <td>{cadastro}</td>
      <td>{offline}</td>
      <td>
        <span className={`nivel nivel-${nivel}`}>{NIVEL[nivel]}</span>
      </td>
    </tr>
  ))}
</tbody>
```

> 🧩 **Conceito: listas e `key`.** `map` transforma cada item do array numa linha. O React exige uma `key` única por item para saber qual linha é qual quando a lista muda. A rota é única, então serve.

Monte a página dentro de `<PageLayout icon={TbRobot} brand="Captcha" title="Oito jeitos de provar que não é um robô" ...>`, com `<title>Início | Projeto Captcha</title>` e três seções:

1. **"Como funciona"** (`.abertura`): uma lista `.fluxo` com os 3 passos (o React desenha o captcha com a *site key*; o formulário envia o token num `POST` para `/api/...`; o servidor confere com a *secret key*) e a imagem do robô (`.abertura-robo`).
2. **"Compare e escolha"**: a tabela `.comparativo` dentro de `.tabela-rolagem` (para rolar no celular) e uma `.nota`.
3. **"Levando para o seu projeto"**: a lista `.passos`.

Consulte o `Home.jsx` final para os textos e o `Home.css` para o visual (`.home`, `.abertura`, `.fluxo`, `.comparativo`, `.nivel-alto/medio/baixo`, `.passos`...).

### ✅ Checkpoint 3

A página inicial mostra a faixa azul, o robô, a tabela com os 8 captchas e os passos. Clicar em qualquer link da tabela leva à página **"Página não encontrada"** (ainda não criamos as rotas). Ótimo, o 404 funciona!

---

## Peça 4 — Formulário, resultado e moldura da demonstração

Todas as oito páginas têm a mesma estrutura: um formulário de contato (Nome + Mensagem) com um captcha dentro. Vamos criar isso **uma vez só**.

### 4.1 O serviço que fala com o back-end

Crie `src/services/captchaService.js`:

```js
async function lerJson(resposta, rota) {
  const tipo = resposta.headers.get("content-type") ?? "";

  // Sem as funções (ex.: site estático sem /api), a rota devolve o index.html
  if (tipo.includes("text/html")) {
    throw new Error(`A rota ${rota} não existe aqui. Rode com npm run dev ou publique na Vercel.`);
  }
  return resposta.json();
}
```

> 🤔 **Por que checar `text/html`?** Se a pasta `api/` não estiver rodando (por exemplo, num site estático), o servidor devolve o `index.html` no lugar do JSON. Sem essa checagem, você veria um erro confuso do tipo `Unexpected token '<'`.

```js
export async function enviarFormulario(rota, dados) {
  try {
    const resposta = await fetch(rota, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    const json = await lerJson(resposta, rota);
    return { sucesso: json.sucesso === true, mensagem: json.mensagem ?? `HTTP ${resposta.status}` };
  } catch (erro) {
    return { sucesso: false, mensagem: erro.message || "Sem conexão com o servidor." };
  }
}

/** GET de um desafio novo: { imagem, desafio } ou { pergunta, desafio }. */
export async function buscarDesafio(rota) {
  const resposta = await fetch(rota, { cache: "no-store" });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  return lerJson(resposta, rota);
}
```

> 🧩 **Conceito: `fetch` e `async/await`.** `fetch` faz uma requisição HTTP e devolve uma *Promise* (uma "promessa de resposta futura"). `await` espera a promessa terminar. `JSON.stringify` transforma o objeto em texto para enviar; `resposta.json()` faz o caminho inverso.

> 🤔 **Por que `enviarFormulario` nunca lança erro?** Ela sempre devolve `{ sucesso, mensagem }`. Assim o componente só precisa mostrar o resultado, sem `try/catch`.

### 4.2 `Resultado.jsx`

```jsx
const Resultado = ({ resultado }) => {
  if (!resultado) return null;

  const { sucesso, mensagem } = resultado;

  return (
    <div className={`resultado ${sucesso ? "resultado-ok" : "resultado-erro"}`} role="status">
      <strong>{sucesso ? "Validado" : "Bloqueado"}</strong>
      <span>{mensagem}</span>
    </div>
  );
};

export default Resultado;
```

- Devolver `null` significa "não desenhe nada".
- `role="status"` faz leitores de tela anunciarem a mensagem.

### 4.3 `FormularioContato.jsx`: o contrato `obterDados()` / `reiniciar()`

Aqui está a ideia mais importante da arquitetura. O formulário **não sabe** qual captcha está dentro dele. Ele só sabe que o captcha tem dois métodos, acessados por uma `ref`:

- `captchaRef.current.obterDados()` → devolve os campos do captcha, por exemplo `{ "h-captcha-response": "token..." }`;
- `captchaRef.current.reiniciar()` → prepara um captcha novo (cada token vale uma vez só).

```jsx
import { useState } from "react";
import { enviarFormulario } from "../../services/captchaService";
import Resultado from "./Resultado";
import "./FormularioContato.css";

const VAZIO = { nome: "", mensagem: "" };

const FormularioContato = ({ rota, captchaRef, children }) => {
  const [form, setForm] = useState(VAZIO);
  const [resultado, setResultado] = useState(null); // { sucesso, mensagem }
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
  };
```

> 🧩 **Conceito: estado (`useState`).** É a memória do componente. `const [form, setForm] = useState(VAZIO)` cria `form` (o valor atual) e `setForm` (para mudá-lo). **Cada `set...` faz o React redesenhar o componente.**

> 🤔 **O que é `[name]: value`?** Um único `handleChange` serve para os dois campos: ele usa o atributo `name` do input (`"nome"` ou `"mensagem"`) como chave. `...anterior` copia o resto do objeto sem perder o outro campo.

O envio:

```jsx
  const handleSubmit = async (e) => {
    e.preventDefault();

    // null = verificação cancelada (ex.: reCAPTCHA invisível clicado de novo)
    const camposDoCaptcha = await captchaRef.current?.obterDados();
    if (camposDoCaptcha === null) return;

    setEnviando(true);
    const resposta = await enviarFormulario(rota, { ...form, ...camposDoCaptcha });
    setEnviando(false);

    setResultado(resposta);
    if (resposta.sucesso) setForm(VAZIO);
    captchaRef.current?.reiniciar();
  };
```

- `e.preventDefault()` impede o navegador de recarregar a página (comportamento padrão de um `<form>`).
- `{ ...form, ...camposDoCaptcha }` junta nome, mensagem e o campo do captcha num só objeto.
- `?.` (*optional chaining*) evita erro se a ref ainda estiver vazia.

O JSX, com **inputs controlados** e o captcha entrando como `children`:

```jsx
  return (
    <>
      <Resultado resultado={resultado} />

      <form className="formulario" onSubmit={handleSubmit}>
        <label>
          Nome
          <input type="text" name="nome" value={form.nome} onChange={handleChange}
                 required maxLength={80} autoComplete="name" />
        </label>

        <label>
          Mensagem
          <textarea name="mensagem" rows={3} value={form.mensagem} onChange={handleChange} maxLength={500} />
        </label>

        {/* ============== CAPTCHA ============== */}
        {children}

        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar mensagem"}
        </button>
      </form>
    </>
  );
};

export default FormularioContato;
```

> 🧩 **Conceito: input controlado.** O campo mostra exatamente o que está no estado (`value={form.nome}`) e cada tecla atualiza o estado (`onChange`). O React vira a "fonte da verdade".

> 🧩 **`<>...</>`** é um *Fragment*: agrupa elementos sem criar uma `<div>` extra.

Crie o `FormularioContato.css` com `.formulario`, `.botao`, `.botao-secundario`, `.resultado`, `.resultado-ok` (verde), `.resultado-erro` (vermelho), `.captcha-widget`, `.captcha-widget-invisivel`, `.captcha-aviso`, `.captcha-imagem` e `.captcha-imagem-vazia`.

### 4.4 `CaptchaPage.jsx`: a página de demonstração

Cada página mostra o formulário à esquerda e, à direita, um painel **"Para usar no seu projeto"**. Ela recebe um objeto `uso` com o que exibir:

```jsx
import { Link } from "react-router-dom";
import PageLayout from "../PageLayout/PageLayout";
import "./CaptchaPage.css";

const CaptchaPage = ({ icon, brand, title, description, aviso, uso, children }) => (
  <PageLayout icon={icon} brand={brand} title={title} description={description}>
    <title>{`${title} | Projeto Captcha`}</title>

    <div className="pagina-captcha">
      <section className="demo" aria-label="Demonstração">
        <Link className="voltar" to="/">← Todos os captchas</Link>
        {aviso && <p className="captcha-aviso">{aviso}</p>}
        {children}
      </section>

      <aside className="copiar" aria-labelledby="titulo-copiar">
        <h2 id="titulo-copiar">Para usar no seu projeto</h2>
        {/* Arquivos, JSX, .env.local, campo do POST, onde conseguir as chaves, nota */}
      </aside>
    </div>
  </PageLayout>
);

export default CaptchaPage;
```

Dentro do `<aside>`, renderize as partes de `uso`:

- `uso.arquivos` (lista de pares `[caminho, observacao]`) num `<ul className="arquivos">`;
- `uso.jsx` dentro de `<pre><code>`;
- `uso.env` em `<pre><code>` ou, se vazio, "Nada. Este captcha não usa chave de provedor.";
- `uso.campo` (array) com os nomes separados por " + ";
- `uso.chaves` e, se houver, `uso.nota` com `className="nota"`.

Veja o arquivo final para o JSX completo e o `CaptchaPage.css` (`.pagina-captcha` em duas colunas, `.demo`, `.copiar`, `.arquivos`, `.voltar`).

> 🤔 **Por que `<title>{\`...\`}</title>` com template string?** Se você escrevesse `<title>{title} | Projeto Captcha</title>`, o React criaria **vários** pedaços de texto dentro do título, e o `<title>` aceita só um texto. A template string junta tudo numa string só.

---

## Peça 5 — O "back-end" dentro do Vite

### 5.1 Por que precisamos de um servidor?

> 🔐 **Captcha validado só no front não protege nada.** Um robô não usa o seu site: ele chama a sua API direto, pulando a tela inteira. A única defesa real é o **servidor** conferir o token do captcha com o provedor, usando a **secret key**, que nunca pode ir para o navegador.

Fluxo completo:

```text
Navegador (React) ── site key ──▶ Google / hCaptcha / Cloudflare
     │◀──────────── token ─────────────┘
     │
     └─ POST /api/hcaptcha { nome, mensagem, "h-captcha-response" } ─▶ servidor
                                                    │ + secret key
                                                    ▼
                                     siteverify do provedor → { success: true }
     ◀──── { sucesso: true, mensagem: "Captcha validado..." } (200)
           { sucesso: false, mensagem: "..." }                (403)
```

> 🧩 **Conceito: função serverless.** Em vez de manter um servidor ligado 24 horas, você escreve **funções** que a Vercel executa só quando alguém chama a URL. Cada arquivo em `api/` vira uma URL: `api/hcaptcha.js` → `/api/hcaptcha`.

Mas e no `npm run dev`? O Vite não roda Vercel Functions. A solução: um **plugin** no `vite.config.js` que intercepta as URLs `/api/...` e chama as mesmas funções. **Mesmo código nos dois ambientes.**

### 5.2 Helpers HTTP: `api/_lib/http.js`

Crie a pasta `api/_lib/` e o arquivo `http.js`:

```js
const MAX_BODY = 16 * 1024; // bytes

/** Responde JSON sem cache. */
export function responderJson(res, status, dados) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(dados));
}

/** Resposta padrão de um envio de formulário: { sucesso, mensagem }. */
export function responderResultado(res, sucesso, mensagem, extras = {}) {
  responderJson(res, sucesso ? 200 : 403, { sucesso, mensagem, ...extras });
}

/** Garante o método HTTP. Devolve false (e já responde 405) se for outro. */
export function exigirMetodo(req, res, metodo) {
  if (req.method === metodo) return true;
  res.setHeader("Allow", metodo);
  responderJson(res, 405, { sucesso: false, mensagem: `Use ${metodo}.` });
  return false;
}
```

- `req` (requisição) e `res` (resposta) são os objetos padrão do Node. Tanto o Vite quanto a Vercel entregam esses dois objetos.
- **403 (Forbidden)** quando o captcha falha, **405** quando o método está errado.

Ler o corpo JSON (a Vercel já entrega `req.body` pronto; o Vite não):

```js
export async function lerCorpo(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");

  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) throw new Error("Corpo grande demais.");
  }
  return JSON.parse(raw || "{}");
}
```

> 🤔 **O que é esse `for await`?** No Node, o corpo da requisição chega em **pedaços** (*chunks*). O laço vai juntando os pedaços. O limite de 16 KB impede que alguém mande um corpo gigante para travar o servidor.

Crie também:

- `lerFormulario(req, res)`: chama `lerCorpo`, responde 400 com "JSON inválido." se der erro, exige o `nome` (cortado em 80 caracteres; senão 400 "Preencha o nome.") e devolve `{ ...corpo, nome }` ou `null`;
- `ipDe(req)`: o IP do visitante (primeiro valor de `x-forwarded-for` ou `req.socket?.remoteAddress`);
- `postFormulario(url, campos)`: o POST que os três provedores usam para validar:

```js
export async function postFormulario(url, campos) {
  const resposta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(campos),
    signal: AbortSignal.timeout(10_000),
  });
  return resposta.json();
}
```

> 🤔 **`AbortSignal.timeout(10_000)`?** Se o Google demorar mais de 10 segundos, a requisição é cancelada. Sem isso, a sua função ficaria pendurada.

### 5.3 Configuração do servidor: `api/_lib/config.js`

Este arquivo lê as variáveis de ambiente e, se faltarem, usa as **chaves de teste oficiais**:

```js
export const CHAVES_DE_TESTE = {
  // https://developers.google.com/recaptcha/docs/faq
  RECAPTCHA_V2_SITE_KEY: "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI",
  RECAPTCHA_V2_SECRET_KEY: "6LeIxAcTAAAAAGG-vFI1TRnWxEg4jB4kFGeWtxJ-FXM",
  // https://docs.hcaptcha.com/#integration-testing-test-keys
  HCAPTCHA_SITE_KEY: "10000000-ffff-ffff-ffff-000000000001",
  HCAPTCHA_SECRET_KEY: "0x0000000000000000000000000000000000000000",
  // https://developers.cloudflare.com/turnstile/troubleshooting/testing/
  TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
  TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
};
```

> ⚠️ **Atenção:** estas são chaves **de teste públicas**, publicadas na documentação oficial de cada provedor (veja os links nos comentários). Elas sempre aprovam e não protegem nada; servem só para desenvolvimento. As **suas** chaves reais nunca devem aparecer no código: elas vão no `.env.local` (Peça 15).

```js
const texto = (valor) => String(valor ?? "").trim();
const ou = (valor, padrao) => texto(valor) || padrao;

export function lerConfig(env = {}) {
  return {
    recaptchaV2Checkbox: {
      secretKey: ou(env.RECAPTCHA_V2_CHECKBOX_SECRET_KEY, CHAVES_DE_TESTE.RECAPTCHA_V2_SECRET_KEY),
    },
    recaptchaV2Invisivel: {
      secretKey: ou(env.RECAPTCHA_V2_INVISIVEL_SECRET_KEY, CHAVES_DE_TESTE.RECAPTCHA_V2_SECRET_KEY),
    },
    recaptchaV3: {
      secretKey: texto(env.RECAPTCHA_V3_SECRET_KEY), // NÃO existe chave de teste
      scoreMinimo: Number(ou(env.RECAPTCHA_V3_SCORE_MINIMO, "0.5")),
    },
    // ...hcaptcha { siteKey, secretKey }, turnstile { secretKey },
    //    altcha { hmacKey, maxNumber, validadeMinutos },
    //    desafio { hmacKey, validadeMinutos: 10 }, captchaImagem { tamanho }
  };
}
```

Consulte o arquivo final para o bloco completo (os nomes das variáveis são os mesmos do `.env.example`, Peça 15).

> 🤔 **Por que `lerConfig(env)` recebe o `env` como parâmetro?** Porque o `env` vem de lugares diferentes: no dev, o `vite.config.js` passa o conteúdo do `.env.local`; na Vercel, passamos `process.env`. A função não precisa saber de onde veio.

### 5.4 O mapa de rotas e o plugin do Vite

Cada rota em `api/` terá **dois exports**: uma função nomeada (para o Vite) e um `default` (para a Vercel). Vamos criar o mapa que o Vite usa, `api/_rotas.js`. Ele vai crescer a cada captcha; comece com ele vazio:

```js
// Mapa "endereço → função" usado pelo vite.config.js no npm run dev / preview.
// Na Vercel não precisa dele: cada arquivo da pasta api/ já vira uma rota.

export const ROTAS = {
  // "/api/captcha-matematico": captchaMatematico,  ← vamos adicionando
};
```

Agora o `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { ROTAS } from "./api/_rotas.js";

function captchaApi(env) {
  const middleware = (req, res, next) => {
    const rota = ROTAS[new URL(req.url, "http://localhost").pathname];
    if (!rota) return next();
    Promise.resolve(rota(req, res, env)).catch(next);
  };

  return {
    name: "captcha-api",
    // Chaves { } de propósito: se a função devolver algo, o Vite o executa depois
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig(({ mode }) => {
  // Prefixo "" lê TODAS as variáveis do .env.local, inclusive as sem VITE_.
  // Isso não as expõe: para o navegador continuam indo só as VITE_*.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), captchaApi(env)],
  };
});
```

> 🧩 **Conceito: middleware.** É uma função que fica "no meio do caminho" de toda requisição. Ela olha a URL: se for uma das nossas rotas, responde; se não for, chama `next()` e deixa o Vite servir o site normalmente.

> 🤔 **Por que `loadEnv(mode, process.cwd(), "")`?** Por padrão o Vite só lê variáveis `VITE_*`. Com o prefixo vazio (`""`), ele lê **todas** do `.env.local`, inclusive as secret keys. Elas ficam **só aqui no Node** e são passadas para as funções. O navegador continua recebendo apenas as `VITE_*`.

### ✅ Checkpoint 5

Reinicie o `npm run dev`. O site continua funcionando igual. Ainda não há rotas no mapa, então `http://localhost:5173/api/qualquer-coisa` cai no React (página 404). Tudo pronto para encaixar o primeiro captcha.

---

## Peça 6 — Captcha matemático + desafio assinado

Começamos pelo mais simples: "Quanto é 3 + 4?".

### 6.1 O problema: onde guardar a resposta certa?

A resposta **não pode** ir para o navegador (um robô leria na página). No Spring Boot, ela ficava na **sessão** do usuário (`HttpSession`). Mas na Vercel não há sessão: cada requisição pode cair numa instância diferente da função.

A solução é um **desafio assinado com HMAC**:

```text
desafio = id . expira . HMAC(chave, "id|expira|resposta")
```

> 🧩 **Conceito: HMAC.** É uma "assinatura" calculada com uma **chave secreta**. Quem tem a chave consegue recalcular e conferir; quem não tem, não consegue falsificar. O desafio **não contém a resposta**, só a assinatura dela. No envio, o servidor recalcula o HMAC com o que a pessoa digitou e compara.

### 6.2 `api/_lib/desafioAssinado.js`

```js
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const usados = new Map(); // id → expira (segundos)
const agora = () => Math.floor(Date.now() / 1000);

function assinar(chave, id, expira, resposta) {
  return createHmac("sha256", chave).update(`${id}|${expira}|${resposta}`).digest("hex");
}

/** Comparação em tempo constante, para não vazar informação pelo tempo. */
export function iguais(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Cria o desafio para a resposta certa (já normalizada). */
export function criarDesafio(chave, resposta, validadeMinutos = 10) {
  const id = randomBytes(12).toString("hex");
  const expira = agora() + validadeMinutos * 60;
  return `${id}.${expira}.${assinar(chave, id, expira, resposta)}`;
}
```

> 🤔 **Por que `timingSafeEqual` e não `===`?** O `===` para de comparar no primeiro caractere diferente, então demora um pouquinho mais quando o começo bate. Um atacante paciente pode medir esse tempo e descobrir a assinatura aos poucos. A comparação em tempo constante sempre demora o mesmo.

A conferência faz três verificações:

```js
export function conferirDesafio(chave, desafio, resposta) {
  const [id, expiraTexto, assinatura] = String(desafio ?? "").split(".");
  const expira = Number(expiraTexto);

  if (!id || !assinatura || !Number.isInteger(expira)) return false;

  // 1. O prazo não pode ter passado
  if (agora() > expira) return false;

  // 2. Cada desafio só pode ser usado uma vez (errou ou acertou)
  for (const [usado, prazo] of usados) if (agora() > prazo) usados.delete(usado);
  if (usados.has(id)) return false;
  usados.set(id, expira);

  // 3. A resposta digitada precisa gerar a mesma assinatura
  return iguais(assinar(chave, id, expira, resposta), assinatura);
}
```

> ⚠️ **Limitação didática:** a lista `usados` fica na memória. No `npm run dev` funciona sempre; na Vercel, vale por instância da função. Em produção de verdade, use um cache com expiração (Redis, Upstash).

### 6.3 O service: `api/_services/captchaMatematicoService.js`

```js
import { randomInt } from "node:crypto";
import { conferirDesafio, criarDesafio } from "../_lib/desafioAssinado.js";

export function gerarPergunta(config) {
  const a = 1 + randomInt(9);
  const b = 1 + randomInt(9);

  let pergunta;
  let resposta;

  switch (randomInt(3)) {
    case 0:
      pergunta = `${a} + ${b}`;
      resposta = a + b;
      break;
    case 1: {
      // Maior primeiro, para o resultado nunca ser negativo
      const maior = Math.max(a, b);
      const menor = Math.min(a, b);
      pergunta = `${maior} − ${menor}`;
      resposta = maior - menor;
      break;
    }
    default:
      pergunta = `${a} × ${b}`;
      resposta = a * b;
  }

  const { hmacKey, validadeMinutos } = config.desafio;
  return {
    pergunta: `Quanto é ${pergunta}?`,
    desafio: criarDesafio(hmacKey, String(resposta), validadeMinutos),
  };
}
```

E a validação (`validarPergunta`): aceita só 1 a 3 dígitos (`/^\d{1,3}$/`); se for inválida, **gasta o desafio mesmo assim** (`conferirDesafio(..., "")`) e devolve `false`; senão compara `String(Number(texto))` (assim `"07"` vira `"7"`).

> 🤔 **Por que `randomInt` do `node:crypto` e não `Math.random()`?** `Math.random()` é previsível o suficiente para um atacante adivinhar. `randomInt` usa um gerador criptograficamente seguro.

### 6.4 As duas rotas

`api/captcha-matematico/pergunta.js` (GET, entrega uma conta nova):

```js
import { lerConfig } from "../_lib/config.js";
import { exigirMetodo, responderJson } from "../_lib/http.js";
import { gerarPergunta } from "../_services/captchaMatematicoService.js";

export function captchaMatematicoPergunta(req, res, env) {
  if (!exigirMetodo(req, res, "GET")) return;
  responderJson(res, 200, gerarPergunta(lerConfig(env)));
}

// Vercel Function
export default (req, res) => captchaMatematicoPergunta(req, res, process.env);
```

`api/captcha-matematico/index.js` (POST, confere o formulário):

```js
import { lerConfig } from "../_lib/config.js";
import { exigirMetodo, lerFormulario, responderResultado } from "../_lib/http.js";
import { validarPergunta } from "../_services/captchaMatematicoService.js";

export async function captchaMatematico(req, res, env) {
  if (!exigirMetodo(req, res, "POST")) return;
  const form = await lerFormulario(req, res);
  if (!form) return;

  const valido = validarPergunta(lerConfig(env), form.desafio, form.resposta);

  responderResultado(res, valido, valido
    ? `Captcha validado. Mensagem de ${form.nome} recebida.`
    : "Resposta errada. Uma nova conta foi gerada.");
}

// Vercel Function
export default (req, res) => captchaMatematico(req, res, process.env);
```

> 🧩 **O padrão de toda rota:** (1) confere o método, (2) lê o formulário, (3) chama o service, (4) responde. Repare nos **dois exports**: a função nomeada recebe `env` (o Vite passa o `.env.local`); o `default` é o que a Vercel executa, passando `process.env`.

> 🤔 **Por que `index.js`?** Na Vercel, `api/captcha-matematico/index.js` responde em `/api/captcha-matematico`, e `pergunta.js` em `/api/captcha-matematico/pergunta`.

Registre as duas no `api/_rotas.js`:

```js
import { captchaMatematico } from "./captcha-matematico/index.js";
import { captchaMatematicoPergunta } from "./captcha-matematico/pergunta.js";

export const ROTAS = {
  "/api/captcha-matematico": captchaMatematico,
  "/api/captcha-matematico/pergunta": captchaMatematicoPergunta,
};
```

> ⚠️ **Erro comum:** mudar algo em `api/` e não ver efeito. O `vite.config.js` importa as rotas quando o servidor inicia. Se uma mudança no back-end não aparecer, **reinicie o `npm run dev`**.

### ✅ Checkpoint 6a (testando o back-end sozinho)

Reinicie o `npm run dev` e abra `http://localhost:5173/api/captcha-matematico/pergunta`. Deve aparecer algo como:

```json
{ "pergunta": "Quanto é 3 + 4?", "desafio": "9f2c...e1.1765000000.a7b3..." }
```

Atualize a página: a conta muda. Repare que a resposta **não** aparece em lugar nenhum.

### 6.5 O componente: `src/components/captchas/CaptchaMatematico.jsx`

Agora o lado React. Este componente implementa o contrato `obterDados()` / `reiniciar()`:

```jsx
import { useCallback, useEffect, useImperativeHandle, useState } from "react";
import { buscarDesafio } from "../../services/captchaService";

const ROTA_PERGUNTA = "/api/captcha-matematico/pergunta";

const CaptchaMatematico = ({ ref }) => {
  const [dados, setDados] = useState(null); // { pergunta, desafio }
  const [resposta, setResposta] = useState("");
  const [erro, setErro] = useState(null);

  const novaPergunta = useCallback(async () => {
    setResposta("");
    try {
      setDados(await buscarDesafio(ROTA_PERGUNTA));
      setErro(null);
    } catch (e) {
      setErro(`Não foi possível gerar a conta (${e.message}).`);
    }
  }, []);

  useEffect(() => {
    novaPergunta();
  }, [novaPergunta]);
```

> 🧩 **Conceito: `useEffect`.** Roda código **depois** que o componente aparece na tela, para falar com o mundo externo (aqui, buscar a conta no servidor). O array `[novaPergunta]` é a lista de dependências: o efeito roda de novo só se ela mudar.

> 🧩 **Conceito: `useCallback`.** Guarda a **mesma função** entre renderizações. Sem ele, `novaPergunta` seria uma função nova a cada render, o efeito acharia que a dependência mudou e buscaria uma conta nova sem parar (um loop infinito!).

E a parte nova:

```jsx
  useImperativeHandle(ref, () => ({
    async obterDados() {
      return { resposta, desafio: dados?.desafio ?? "" };
    },
    // Errou ou acertou, a conta já foi usada: gera outra
    reiniciar: novaPergunta,
  }));

  return (
    <>
      <label>
        <span>{dados?.pergunta ?? "Carregando a conta..."}</span>
        <input type="text" name="resposta" value={resposta}
               onChange={(e) => setResposta(e.target.value)}
               required inputMode="numeric" autoComplete="off" maxLength={3} />
      </label>
      {erro && <p className="captcha-aviso">{erro}</p>}
    </>
  );
};

export default CaptchaMatematico;
```

> 🧩 **Conceito: `useImperativeHandle` + `ref`.** Normalmente dados descem do pai para o filho por props. Aqui o **pai** (o formulário) precisa **pedir algo** ao filho na hora do envio. `useImperativeHandle(ref, () => ({ ... }))` define **o que o pai enxerga** em `ref.current`: só os dois métodos que escolhemos.

> 🆕 **React 19: `ref` como prop.** Repare em `({ ref })` na assinatura do componente. Até o React 18 era obrigatório envolver o componente em `forwardRef(...)`. No React 19, `ref` chega como uma prop comum.

### 6.6 A página

Crie `src/pages/CaptchaMatematicoPage.jsx`:

```jsx
import { useRef } from "react";
import { TbMathSymbols } from "react-icons/tb";
import CaptchaPage from "../components/CaptchaPage/CaptchaPage";
import FormularioContato from "../components/FormularioContato/FormularioContato";
import CaptchaMatematico from "../components/captchas/CaptchaMatematico";

const USO = {
  arquivos: [
    ["api/_services/captchaMatematicoService.js"],
    ["api/captcha-matematico/index.js", "rota POST"],
    ["api/captcha-matematico/pergunta.js", "rota GET /api/captcha-matematico/pergunta"],
    ["api/_lib/desafioAssinado.js", "substitui a HttpSession"],
    ["api/_lib/http.js"],
    ["src/components/captchas/CaptchaMatematico.jsx"],
    ["src/services/captchaService.js", "função buscarDesafio"],
  ],
  jsx: `...trecho de exemplo (veja o arquivo final)...`,
  env: `DESAFIO_HMAC_KEY=um-texto-longo-e-aleatorio`,
  campo: ["resposta", "desafio"],
  chaves: "Nenhuma chave de provedor. A DESAFIO_HMAC_KEY é um texto aleatório que você inventa.",
};

const CaptchaMatematicoPage = () => {
  const captchaRef = useRef(null);

  return (
    <CaptchaPage
      icon={TbMathSymbols}
      brand="Captcha matemático"
      title="Captcha matemático"
      description="Uma conta simples. É o mais fácil de entender e de implementar, e o mais fácil para um robô resolver. Serve bem para aprender o conceito de desafio guardado no servidor."
      uso={USO}
    >
      <FormularioContato rota="/api/captcha-matematico" captchaRef={captchaRef}>
        <CaptchaMatematico ref={captchaRef} />
      </FormularioContato>
    </CaptchaPage>
  );
};

export default CaptchaMatematicoPage;
```

> 🧩 **Conceito: `useRef`.** Cria uma "caixinha" (`{ current: null }`) que sobrevive às renderizações. Aqui ela é a **ponte**: o mesmo `captchaRef` vai para o captcha (que o preenche com `obterDados`/`reiniciar`) e para o formulário (que chama esses métodos).

Adicione a rota no `App.jsx`:

```jsx
import CaptchaMatematicoPage from "./pages/CaptchaMatematicoPage";
// ...
<Route path="/captcha-matematico" element={<CaptchaMatematicoPage />} />
```

### ✅ Checkpoint 6b

Na Home, clique em **Captcha matemático**. Preencha o nome, responda a conta certo e envie: aparece **Validado** em verde e uma conta nova. Responda errado: **Bloqueado** em vermelho. Tente reenviar a mesma conta pelo DevTools: o servidor recusa (cada desafio vale uma vez só).

---

## Peça 7 — Captcha de imagem (PNG só com o Node)

Mesma ideia do matemático, mas a pergunta é uma **imagem com letras distorcidas**. No Spring, quem desenhava era o `java.awt`. Aqui vamos desenhar **sem nenhuma biblioteca**.

### 7.1 A fonte de traços: `api/_lib/fonte.js`

Cada letra é uma lista de **traços** (linhas ligando pontos) numa grade de 4 de largura por 6 de altura:

```js
// Só existem as letras usadas pelo captcha: sem 0/O, 1/I/L, 5/S, 2/Z e 8/B,
// que são fáceis de confundir.
export const LETRAS = "ACDEFGHJKMNPQRTUVWXY34679";

export const FONTE = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.8, 4], [3.2, 4]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  // ...as demais letras e números (copie do arquivo final)
};
```

Leia o `A`: um traço vai de (0,6) até (2,0) e desce até (4,6) (o "telhado"), e outro traço horizontal faz a barrinha do meio.

> 🤔 **Por que tirar 0/O, 1/I/L...?** Para a pessoa não errar por culpa do captcha.

### 7.2 A "tela" e o PNG: `api/_lib/png.js`

Este arquivo tem uma classe `Tela` com três responsabilidades. Resumo conceitual (o arquivo final tem os detalhes):

- `constructor(largura, altura, fundo)`: cria um `Uint8Array` com 3 bytes (R, G, B) por pixel, todos com a cor de fundo.
- `linha(x1, y1, x2, y2, espessura, cor)`: para cada pixel perto da linha, mede a distância até ela; quanto mais perto, mais forte a cor. Isso dá bordas suaves (*antisserrilhado*).
- `png()`: monta o arquivo PNG: a assinatura de 8 bytes, o bloco `IHDR` (largura, altura, 8 bits, RGB), o bloco `IDAT` (os pixels compactados com `deflateSync` do `node:zlib`) e o bloco `IEND`, cada um com seu **CRC32**.

```js
import { deflateSync } from "node:zlib";

export class Tela {
  constructor(largura, altura, fundo = [255, 255, 255]) {
    this.largura = largura;
    this.altura = altura;
    this.pixels = new Uint8Array(largura * altura * 3);
    for (let i = 0; i < this.pixels.length; i += 3) this.pixels.set(fundo, i);
  }
  // pintar(), linha() e png() → veja o arquivo final
}
```

> 🤔 **Preciso entender o formato PNG?** Não para usar o captcha! É um bônus para os curiosos: mostra que uma imagem é "só" um monte de bytes num formato combinado. Se preferir, copie o arquivo e siga em frente.

### 7.3 O service: `api/_services/captchaImagemService.js`

```js
import { randomInt } from "node:crypto";
import { conferirDesafio, criarDesafio } from "../_lib/desafioAssinado.js";
import { FONTE, LETRAS } from "../_lib/fonte.js";
import { Tela } from "../_lib/png.js";

const LARGURA = 180;
const ALTURA = 60;

const normalizar = (texto) => String(texto ?? "").trim().toUpperCase();

export function gerarCaptchaImagem(config) {
  const { tamanho } = config.captchaImagem;
  const { hmacKey, validadeMinutos } = config.desafio;

  const texto = Array.from({ length: tamanho }, () => LETRAS[randomInt(LETRAS.length)]).join("");
  const png = desenhar(texto);

  return {
    imagem: `data:image/png;base64,${png.toString("base64")}`,
    desafio: criarDesafio(hmacKey, texto, validadeMinutos),
  };
}

export function validarCaptchaImagem(config, desafio, resposta) {
  return conferirDesafio(config.desafio.hmacKey, desafio, normalizar(resposta));
}
```

> 🧩 **Conceito: data URL.** `data:image/png;base64,...` é uma imagem **inteira escrita como texto**. Dá para colocar direto no `src` de um `<img>`, sem precisar de outro arquivo nem outra requisição.

A função `desenhar(texto)` cria uma `Tela` 180×60 com fundo cinza-claro, desenha 8 linhas de ruído **atrás**, depois cada letra com tamanho, cor, inclinação e altura sorteados (girando os pontos da fonte com seno e cosseno), e por fim mais 3 linhas de ruído **por cima**. Consulte o arquivo final.

> 🤔 **Por que normalizar para maiúsculas?** Assim "abcde" e "ABCDE" valem igual. O desafio é criado com o texto em maiúsculas e a resposta é convertida antes de conferir.

### 7.4 Rotas, componente e página

Seguindo exatamente o padrão da Peça 6:

- `api/captcha-imagem/imagem.js` → exporta `captchaImagemNova` (GET, `responderJson(res, 200, gerarCaptchaImagem(lerConfig(env)))`) e o `default`.
- `api/captcha-imagem/index.js` → exporta `captchaImagem` (POST, `validarCaptchaImagem(lerConfig(env), form.desafio, form.captcha)`, mensagem de erro "O texto não confere com a imagem. Uma nova imagem foi gerada.") e o `default`.
- Registre `"/api/captcha-imagem"` e `"/api/captcha-imagem/imagem"` no `_rotas.js`.

O componente `CaptchaImagem.jsx` é quase igual ao matemático: estado `dados` (`{ imagem, desafio }`), `texto` e `erro`; uma função `gerarOutra` com `useCallback` que busca `/api/captcha-imagem/imagem`; e o `useImperativeHandle`:

```jsx
  useImperativeHandle(ref, () => ({
    async obterDados() {
      return { captcha: texto, desafio: dados?.desafio ?? "" };
    },
    // Errou ou acertou, o desafio já foi usado: precisa de uma imagem nova
    reiniciar: gerarOutra,
  }));
```

No JSX, um bloco `.captcha-imagem` com a `<img src={dados.imagem} width="180" height="60" .../>` (ou um `<span className="captcha-imagem-vazia">` enquanto carrega) e um botão **"Gerar outra imagem"** (`type="button"`, para não enviar o formulário!), seguido do campo "Digite as letras da imagem" com `name="captcha"`, `autoCapitalize="characters"` e `maxLength={10}`.

> ⚠️ **Erro comum:** esquecer `type="button"` num botão dentro de um `<form>`. O padrão de um `<button>` é `type="submit"`, então clicar em "Gerar outra imagem" enviaria o formulário.

Crie `src/pages/CaptchaImagemPage.jsx` (ícone `TbPhotoScan`, rota `/api/captcha-imagem`, `campo: ["captcha", "desafio"]`, `env` com `DESAFIO_HMAC_KEY` e `CAPTCHA_IMAGEM_TAMANHO=5`) e a rota `/captcha-imagem` no `App.jsx`.

### ✅ Checkpoint 7

Abra **Captcha de imagem**. Aparece uma imagem com 5 letras tortas e coloridas, cheia de riscos. "Gerar outra imagem" troca a imagem. Digite as letras (pode ser em minúsculas) e envie: **Validado**.

---

## Peça 8 — Carregando scripts de provedores: `carregarScript`

Os próximos cinco captchas (Google, hCaptcha, Cloudflare) dependem de um `<script>` que vem do servidor de cada empresa. Dois problemas:

1. Se cada página adicionar o `<script>` de novo, ele é baixado várias vezes.
2. Com o `StrictMode`, os componentes montam duas vezes.

Os três provedores aceitam os parâmetros `?onload=nomeDaFuncao&render=explicit`: o script chama a função quando estiver pronto, e **não desenha nada sozinho** (quem desenha é o React, com `.render()`).

Crie `src/utils/carregarScript.js`:

```js
const carregando = new Map(); // url → Promise
let contador = 0;

export function carregarScript(url, parametros = {}) {
  const chave = `${url}?${new URLSearchParams(parametros)}`;
  if (carregando.has(chave)) return carregando.get(chave);

  const promessa = new Promise((resolve, reject) => {
    const callback = `__captchaPronto${++contador}`;
    window[callback] = () => {
      delete window[callback];
      resolve();
    };

    const busca = new URLSearchParams({ ...parametros, onload: callback, render: "explicit" });
    const script = document.createElement("script");
    script.src = `${url}?${busca}`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      carregando.delete(chave);
      script.remove();
      reject(new Error(`Não foi possível carregar ${url}. Verifique a internet.`));
    };
    document.head.appendChild(script);
  });

  carregando.set(chave, promessa);
  return promessa;
}
```

> 🤔 **Como isso garante "uma vez só"?** O `Map` guarda a **Promise** de cada URL. Na segunda chamada, devolvemos a mesma Promise: se o script já carregou, ela já está resolvida; se ainda está carregando, quem chamou espera junto.

> 🤔 **Por que criar uma função global (`window[callback]`)?** O script do provedor só sabe chamar uma função pelo **nome**, que mandamos em `onload=...`. Quando ela é chamada, resolvemos a Promise e apagamos a função global.

E um helper pequeno:

```js
/** Cria uma <div> nova dentro do container (o widget é desenhado nela). */
export function novaDivDoWidget(container) {
  const div = document.createElement("div");
  container.appendChild(div);
  return div;
}
```

> 🤔 **Por que uma `<div>` nova toda vez?** Os widgets não gostam de ser desenhados duas vezes no mesmo elemento. Com o `StrictMode` montando duas vezes, criamos uma `<div>` nova a cada montagem e a removemos na limpeza.

### O config das site keys: `src/config/captchaConfig.js`

```js
const CHAVES_DE_TESTE = {
  // https://developers.google.com/recaptcha/docs/faq
  RECAPTCHA_V2: "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI",
  // https://docs.hcaptcha.com/#integration-testing-test-keys
  HCAPTCHA: "10000000-ffff-ffff-ffff-000000000001",
  // https://developers.cloudflare.com/turnstile/troubleshooting/testing/
  TURNSTILE: "1x00000000000000000000AA",
};

const env = import.meta.env;

const CAPTCHA_CONFIG = {
  RECAPTCHA_V2_CHECKBOX_SITE_KEY: env.VITE_RECAPTCHA_V2_CHECKBOX_SITE_KEY || CHAVES_DE_TESTE.RECAPTCHA_V2,
  RECAPTCHA_V2_INVISIVEL_SITE_KEY: env.VITE_RECAPTCHA_V2_INVISIVEL_SITE_KEY || CHAVES_DE_TESTE.RECAPTCHA_V2,
  // O Google NÃO oferece chave de teste para o v3 (vazio = aviso na página)
  RECAPTCHA_V3_SITE_KEY: env.VITE_RECAPTCHA_V3_SITE_KEY || "",
  // Precisa ser IGUAL à ACAO conferida em api/recaptcha-v3.js
  RECAPTCHA_V3_ACTION: "contato",
  HCAPTCHA_SITE_KEY: env.VITE_HCAPTCHA_SITE_KEY || CHAVES_DE_TESTE.HCAPTCHA,
  TURNSTILE_SITE_KEY: env.VITE_TURNSTILE_SITE_KEY || CHAVES_DE_TESTE.TURNSTILE,
  LANGUAGE: "pt-BR",
};

export default CAPTCHA_CONFIG;
```

> 🧩 **Conceito: variável de ambiente no navegador.** `import.meta.env.VITE_...` lê variáveis do `.env.local` que começam com `VITE_`. O Vite **copia o valor para dentro do JavaScript** do site. Por isso aqui só entram **site keys** (públicas). As **secret keys** ficam só em `api/_lib/config.js`.

---

## Peça 9 — reCAPTCHA v2 checkbox

A clássica caixa **"Não sou um robô"**.

### 9.1 O service e a rota

`api/_services/recaptchaV2Service.js` valida as duas versões do v2 (checkbox e invisível); só muda a chave:

```js
import { postFormulario } from "../_lib/http.js";

const URL_VERIFICACAO = "https://www.google.com/recaptcha/api/siteverify";

export function validarCheckbox(config, token) {
  return validar(token, config.recaptchaV2Checkbox.secretKey);
}

export function validarInvisivel(config, token) {
  return validar(token, config.recaptchaV2Invisivel.secretKey);
}

async function validar(token, secretKey) {
  // O usuário não resolveu o captcha
  if (!token || typeof token !== "string") return false;

  try {
    // Resposta do Google: { "success": true, "hostname": "...", ... }
    const json = await postFormulario(URL_VERIFICACAO, { secret: secretKey, response: token });
    return json.success === true;
  } catch (erro) {
    console.error("Erro ao validar reCAPTCHA v2:", erro.message);
    return false;
  }
}
```

> 🤔 **O que acontece aqui?** O navegador recebeu do Google um **token** (uma senha descartável). O servidor manda esse token + a secret key para o Google, que responde se o token é legítimo. Só o servidor (que tem a secret key) consegue fazer essa pergunta.

`api/recaptcha-v2-checkbox.js` segue o padrão de sempre: `exigirMetodo` POST → `lerFormulario` → `validarCheckbox(lerConfig(env), form["g-recaptcha-response"])` → `responderResultado` com a mensagem de erro `'Marque a caixa "Não sou um robô" antes de enviar.'`. Exporte `recaptchaV2Checkbox` e o `default`, e registre `"/api/recaptcha-v2-checkbox"` no `_rotas.js`.

> 🤔 **Por que `form["g-recaptcha-response"]` com colchetes?** O nome do campo tem hífens, e `form.g-recaptcha-response` seria lido como uma subtração.

### 9.2 O componente `ReCaptchaV2.jsx`

Vamos fazer **um componente para as duas versões do v2**, com a prop `invisivel`. Primeiro, a parte do checkbox:

```jsx
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { carregarScript, novaDivDoWidget } from "../../utils/carregarScript";
import CAPTCHA_CONFIG from "../../config/captchaConfig";

const SCRIPT = "https://www.google.com/recaptcha/api.js";

const ReCaptchaV2 = ({ ref, siteKey, invisivel = false }) => {
  const containerRef = useRef(null);
  const widgetId = useRef(null);
  const pendente = useRef(null); // invisível: resolve do token que está chegando
  const [erro, setErro] = useState(null);

  useEffect(() => {
    let ativo = true;
    let div = null;

    carregarScript(SCRIPT, { hl: CAPTCHA_CONFIG.LANGUAGE })
      .then(() => {
        if (!ativo) return;
        div = novaDivDoWidget(containerRef.current);
        widgetId.current = window.grecaptcha.render(div, {
          sitekey: siteKey,
          size: invisivel ? "invisible" : "normal",
          badge: "bottomright",
          callback: (token) => {
            pendente.current?.(token);
            pendente.current = null;
          },
        });
      })
      .catch((e) => ativo && setErro(e.message));

    return () => {
      ativo = false;
      div?.remove();
      widgetId.current = null;
    };
  }, [siteKey, invisivel]);
```

> 🤔 **Para que serve a variável `ativo`?** O script demora para carregar. Se a pessoa sair da página antes (ou o `StrictMode` desmontar o componente), a limpeza põe `ativo = false` e o `.then` não desenha nada num componente que já não existe.

> 🤔 **`widgetId` em `useRef`?** O `render` devolve um número que identifica **este** widget na página. Precisamos dele para `getResponse` e `reset`, mas ele não aparece na tela, então não precisa ser estado.

O contrato (por enquanto, só o caso checkbox):

```jsx
  useImperativeHandle(ref, () => ({
    async obterDados() {
      const id = widgetId.current;
      if (id === null) return { "g-recaptcha-response": "" };

      // Checkbox: o token já está pronto se a caixa foi marcada
      if (!invisivel) return { "g-recaptcha-response": window.grecaptcha.getResponse(id) };

      // (caso invisível: Peça 10)
    },

    reiniciar() {
      // Cada token do reCAPTCHA vale para uma única tentativa
      if (widgetId.current !== null) window.grecaptcha.reset(widgetId.current);
    },
  }));

  return (
    <div className={invisivel ? "captcha-widget-invisivel" : "captcha-widget"} ref={containerRef}>
      {erro && <p className="captcha-aviso">{erro}</p>}
    </div>
  );
};

export default ReCaptchaV2;
```

### 9.3 A página

`src/pages/RecaptchaV2Checkbox.jsx` segue o modelo da `CaptchaMatematicoPage`, com ícone `SiGoogle` (de `react-icons/si`), `brand="reCAPTCHA v2"` e:

```jsx
<FormularioContato rota="/api/recaptcha-v2-checkbox" captchaRef={captchaRef}>
  <ReCaptchaV2 ref={captchaRef} siteKey={CAPTCHA_CONFIG.RECAPTCHA_V2_CHECKBOX_SITE_KEY} />
</FormularioContato>
```

No `USO`, `env` lista `VITE_RECAPTCHA_V2_CHECKBOX_SITE_KEY` e `RECAPTCHA_V2_CHECKBOX_SECRET_KEY`, e `campo: ["g-recaptcha-response"]`. Adicione a rota `/recaptcha-v2-checkbox`.

### ✅ Checkpoint 9

Abra **reCAPTCHA v2 checkbox**. Aparece a caixa "Não sou um robô" com o aviso de "somente para testes" (estamos com a chave de teste). Envie **sem marcar**: **Bloqueado**. Marque e envie: **Validado**, e a caixa é desmarcada (`reiniciar`).

---

## Peça 10 — reCAPTCHA v2 invisível

Mesma tecnologia, sem caixa: a verificação roda quando a pessoa clica em enviar.

### 10.1 Completando o `obterDados()` do `ReCaptchaV2`

No lugar do comentário "(caso invisível: Peça 10)":

```jsx
      // Invisível: dispara a verificação ao enviar e espera o token.
      // Se a pessoa clicar de novo antes, o clique anterior é cancelado (null).
      pendente.current?.(null);
      const token = await new Promise((resolve) => {
        pendente.current = resolve;
        window.grecaptcha.reset(id);
        window.grecaptcha.execute(id);
      });
      return token === null ? null : { "g-recaptcha-response": token };
```

> 🤔 **Como isso funciona?** `grecaptcha.execute(id)` dispara a verificação, mas o token **não volta** dessa chamada: ele chega mais tarde, no `callback` que configuramos no `render`. Para "esperar" esse callback com `await`, criamos uma Promise e guardamos a função `resolve` dela em `pendente`. Quando o callback recebe o token, chama `pendente.current(token)` e a Promise se resolve.

> 🤔 **E o `null`?** Se a pessoa clicar em enviar duas vezes, o primeiro clique é resolvido com `null`, e o `FormularioContato` vê `camposDoCaptcha === null` e simplesmente para (lembra da Peça 4.3?).

### 10.2 Rota e página

- `api/recaptcha-v2-invisivel.js`: igual à do checkbox, chamando `validarInvisivel` e com a mensagem "O Google não confirmou a verificação. Tente enviar de novo.". Registre no `_rotas.js`.
- `src/pages/RecaptchaV2Invisivel.jsx`: `<ReCaptchaV2 ref={captchaRef} siteKey={CAPTCHA_CONFIG.RECAPTCHA_V2_INVISIVEL_SITE_KEY} invisivel />` dentro do formulário com `rota="/api/recaptcha-v2-invisivel"`. Rota `/recaptcha-v2-invisivel` no `App.jsx`.

> 🧩 **Prop booleana:** escrever só `invisivel` no JSX é o mesmo que `invisivel={true}`.

> ⚠️ **Chave real:** a chave do checkbox **não** serve para o invisível. No painel do Google, crie uma do tipo "v2 > Selo invisível".

### ✅ Checkpoint 10

Abra **reCAPTCHA v2 invisível**. Não há caixa, só um selo no canto inferior direito. Preencha o nome e envie: **Validado**.

---

## Peça 11 — reCAPTCHA v3 (score)

O v3 não mostra nada. O Google devolve uma **nota de 0.0 (robô) a 1.0 (humano)**, e **você** decide o corte.

### 11.1 Criando a chave (obrigatório para o v3)

O Google **não oferece chave de teste** para o v3:

1. Acesse [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin) e clique em **+** (criar).
2. Escolha **"Baseado em pontuação (v3)"**.
3. Em domínios, adicione `localhost`.
4. Copie a **chave do site** e a **chave secreta**. Você vai colocá-las no `.env.local` na Peça 15 (`VITE_RECAPTCHA_V3_SITE_KEY=SUA_CHAVE_AQUI` e `RECAPTCHA_V3_SECRET_KEY=SUA_CHAVE_SECRETA_AQUI`).

### 11.2 O service

`api/_services/recaptchaV3Service.js` devolve um objeto mais rico, `{ valido, score, motivo }`, e confere **três coisas**:

```js
export async function validarV3(config, token, acaoEsperada) {
  const { secretKey, scoreMinimo } = config.recaptchaV3;

  if (!secretKey) return { valido: false, score: 0, motivo: "Configure a RECAPTCHA_V3_SECRET_KEY." };
  if (!token || typeof token !== "string") return { valido: false, score: 0, motivo: "Token não enviado." };

  try {
    // Resposta: { "success": true, "score": 0.9, "action": "contato", ... }
    const json = await postFormulario(URL_VERIFICACAO, { secret: secretKey, response: token });

    const sucesso = json.success === true;
    const score = Number(json.score ?? 0);
    const acao = String(json.action ?? "");

    if (!sucesso) return { valido: false, score, motivo: `Token inválido ou expirado: ${JSON.stringify(json["error-codes"] ?? [])}` };
    if (acao !== acaoEsperada) return { valido: false, score, motivo: `Ação diferente da esperada (${acao}).` };
    if (score < scoreMinimo) return { valido: false, score, motivo: `Score abaixo do mínimo de ${scoreMinimo}.` };
    return { valido: true, score, motivo: "OK" };
  } catch (erro) {
    console.error("Erro ao validar reCAPTCHA v3:", erro.message);
    return { valido: false, score: 0, motivo: "Erro ao falar com o Google." };
  }
}
```

> 🤔 **Por que conferir a `action`?** Ela diz **em qual tela** o token foi gerado. Sem essa checagem, um token gerado num lugar inofensivo do site poderia ser reaproveitado no formulário.

A rota `api/recaptcha-v3.js` define `const ACAO = "contato";` (precisa ser igual a `RECAPTCHA_V3_ACTION` do `captchaConfig.js`) e responde incluindo o score:

```js
  const { valido, score, motivo } = await validarV3(lerConfig(env), form["g-recaptcha-response"], ACAO);

  responderResultado(res, valido, valido
    ? `Captcha validado com score ${score}. Mensagem de ${form.nome} recebida.`
    : `Requisição bloqueada (score ${score}). ${motivo}`, { score });
```

### 11.3 O componente `ReCaptchaV3.jsx`

Mesmo script do v2 (por isso v2 e v3 convivem no mesmo site), renderizado como `size: "invisible"`. O efeito começa com `if (!siteKey) return undefined;` (sem chave, não carrega nada). O `obterDados` pede um token para a `action`:

```jsx
    async obterDados() {
      const id = widgetId.current;
      if (id === null) return { "g-recaptcha-response": "" };

      // A action precisa ser igual à conferida no servidor (api/recaptcha-v3.js)
      const token = await new Promise((resolve) => {
        window.grecaptcha.ready(() => {
          window.grecaptcha.execute(id, { action }).then(resolve, () => resolve(""));
        });
      });
      return { "g-recaptcha-response": token };
    },

    // Cada envio pede um token novo: não há o que reiniciar
    reiniciar() {},
```

### 11.4 A página com aviso

`src/pages/RecaptchaV3.jsx` usa a prop `aviso` do `CaptchaPage` quando falta a chave:

```jsx
      aviso={
        !siteKey && (
          <>
            O Google não oferece chave de teste para o v3. Crie uma chave v3 com o domínio{" "}
            <code>localhost</code> e coloque a <code>VITE_RECAPTCHA_V3_SITE_KEY</code> e a{" "}
            <code>RECAPTCHA_V3_SECRET_KEY</code> no <code>.env.local</code> para esta
            demonstração funcionar.
          </>
        )
      }
```

e o captcha: `<ReCaptchaV3 ref={captchaRef} siteKey={siteKey} action={CAPTCHA_CONFIG.RECAPTCHA_V3_ACTION} />` com `rota="/api/recaptcha-v3"`. Registre a rota da API e a da página.

### ✅ Checkpoint 11

Sem chave: a página mostra o aviso amarelo e o envio responde "Configure a RECAPTCHA_V3_SECRET_KEY.". Depois da Peça 15, com as chaves no `.env.local`: o envio responde "Captcha validado com score 0.9...".

---

## Peça 12 — hCaptcha

Funciona como o reCAPTCHA v2 checkbox, de outra empresa. Mudam o script, a URL de validação e o nome do campo.

**Service** (`api/_services/hcaptchaService.js`):

```js
const URL_VERIFICACAO = "https://api.hcaptcha.com/siteverify";

export async function validarHCaptcha(config, token) {
  if (!token || typeof token !== "string") return false;

  const { secretKey, siteKey } = config.hcaptcha;

  try {
    // O "sitekey" é opcional, mas garante que o token veio do SEU widget
    const json = await postFormulario(URL_VERIFICACAO, { secret: secretKey, response: token, sitekey: siteKey });
    return json.success === true;
  } catch (erro) {
    console.error("Erro ao validar hCaptcha:", erro.message);
    return false;
  }
}
```

**Rota** `api/hcaptcha.js`: padrão de sempre, campo `form["h-captcha-response"]`, mensagem "Resolva o hCaptcha antes de enviar.".

**Componente** `HCaptcha.jsx`: copie a estrutura do `ReCaptchaV2` (versão checkbox) trocando:

- `SCRIPT = "https://js.hcaptcha.com/1/api.js"` e `carregarScript(SCRIPT, { hl: "pt" })`;
- `window.hcaptcha.render(div, { sitekey: siteKey })`;
- na limpeza, também `if (widgetId.current !== null) window.hcaptcha.remove(widgetId.current);`;
- `obterDados` devolve `{ "h-captcha-response": window.hcaptcha.getResponse(id) }` e `reiniciar` chama `window.hcaptcha.reset(...)`.

**Página** `HCaptchaPage.jsx` com ícone `TbShieldCheck`, `rota="/api/hcaptcha"` e `siteKey={CAPTCHA_CONFIG.HCAPTCHA_SITE_KEY}`. Rota `/hcaptcha`.

> 🧩 **Viu o poder do contrato?** O `FormularioContato` não mudou **nenhuma linha** para aceitar um captcha de outra empresa. Trocar de captcha = trocar o componente e a rota.

### ✅ Checkpoint 12

Abra **hCaptcha**, marque a caixa e envie: **Validado**.

---

## Peça 13 — Cloudflare Turnstile

Normalmente a pessoa não faz nada: o selo verifica o navegador sozinho e fica verde.

**Service** (`api/_services/turnstileService.js`): URL `https://challenges.cloudflare.com/turnstile/v0/siteverify`, envia `secret` e `response` e, se houver, o IP (`remoteip`, que ajuda a Cloudflare a detectar abuso):

```js
export async function validarTurnstile(config, token, ipDoUsuario) {
  if (!token || typeof token !== "string") return false;

  try {
    const campos = { secret: config.turnstile.secretKey, response: token };
    if (ipDoUsuario) campos.remoteip = ipDoUsuario;

    const json = await postFormulario(URL_VERIFICACAO, campos);
    return json.success === true;
  } catch (erro) {
    console.error("Erro ao validar Turnstile:", erro.message);
    return false;
  }
}
```

**Rota** `api/turnstile.js`: importa também `ipDe` e chama `validarTurnstile(lerConfig(env), form["cf-turnstile-response"], ipDe(req))`.

**Componente** `Turnstile.jsx`: mesmo molde do hCaptcha, com `SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js"`, `carregarScript(SCRIPT)` (sem parâmetros), `window.turnstile.render(div, { sitekey: siteKey, language: "pt-br" })`, `window.turnstile.remove/reset/getResponse` e o campo `"cf-turnstile-response"`. Repare que o Turnstile devolve um **texto** como id, então os testes são `if (widgetId.current)` em vez de `!== null`.

**Página** `TurnstilePage.jsx` com ícone `SiCloudflare` e rota `/turnstile`.

### ✅ Checkpoint 13

Abra **Cloudflare Turnstile**. O selo fica verde sozinho em um ou dois segundos. Envie: **Validado**.

---

## Peça 14 — ALTCHA (prova de trabalho)

Em vez de imagens, o **navegador** precisa gastar um pouco de processamento para achar um número secreto. Para uma pessoa leva menos de um segundo; para um robô mandando milhares de formulários, fica caro. E não depende de nenhuma empresa.

### 14.1 Como funciona

```text
1. O servidor sorteia um "salt" e um número secreto N
2. Envia: challenge = SHA-256(salt + N)  (sem o N!) + uma assinatura HMAC do challenge
3. O navegador testa 0, 1, 2, ... até achar o N que gera o mesmo hash
4. O servidor confere o hash, a assinatura e o prazo
```

> 🧩 **Conceito: hash.** Uma função que transforma qualquer texto num "resumo" de tamanho fixo. É fácil calcular o hash de um texto, mas **impossível** fazer o caminho inverso. Por isso o navegador precisa testar número por número.

### 14.2 O service: `api/_services/altchaService.js`

```js
import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";
import { iguais } from "../_lib/desafioAssinado.js";

const ALGORITMO = "SHA-256";
const desafiosUsados = new Map(); // challenge → expira (segundos)

const sha256 = (texto) => createHash("sha256").update(texto).digest("hex");
const hmacSha256 = (chave, texto) => createHmac("sha256", chave).update(texto).digest("hex");
const agora = () => Math.floor(Date.now() / 1000);

export function criarDesafioAltcha(config) {
  const { hmacKey, maxNumber, validadeMinutos } = config.altcha;
  const expira = agora() + validadeMinutos * 60;

  // O prazo vai dentro do salt, então também fica protegido pela assinatura
  const salt = `${randomBytes(12).toString("hex")}?expires=${expira}`;
  const numeroSecreto = randomInt(maxNumber + 1);
  const challenge = sha256(salt + numeroSecreto);

  return { algorithm: ALGORITMO, challenge, maxnumber: maxNumber, salt, signature: hmacSha256(hmacKey, challenge) };
}
```

O `validarAltcha(config, payloadBase64)` decodifica o Base64 para JSON (`Buffer.from(payloadBase64, "base64").toString("utf8")`), confere o formato e então:

1. o prazo (lido do `?expires=` dentro do salt, pela função auxiliar `prazoDoSalt`) não pode ter passado;
2. `sha256(salt + numero)` precisa ser igual ao `challenge`;
3. a assinatura HMAC precisa bater (prova que **nós** criamos o desafio);
4. cada `challenge` só pode ser usado uma vez.

Consulte o arquivo final para o código completo.

### 14.3 As rotas

- `api/altcha/desafio.js` → `altchaDesafio` (GET): `responderJson(res, 200, criarDesafioAltcha(lerConfig(env)))`.
- `api/altcha/index.js` → `altcha` (POST): `validarAltcha(lerConfig(env), form.altcha)`, mensagem "A verificação ALTCHA falhou ou expirou. Marque a caixa de novo.".
- Registre `"/api/altcha"` e `"/api/altcha/desafio"` no `_rotas.js`.

### 14.4 O componente: um Web Component dentro do React

```jsx
import { useEffect, useImperativeHandle, useRef } from "react";
import "altcha";
import "altcha/i18n/pt-br";

const Altcha = ({ ref, challenge = "/api/altcha/desafio" }) => {
  const widgetRef = useRef(null);
  const payload = useRef("");

  useEffect(() => {
    const widget = widgetRef.current;
    const aoMudar = (evento) => {
      const { state, payload: valor } = evento.detail ?? {};
      payload.current = state === "verified" ? valor : "";
    };
    widget.addEventListener("statechange", aoMudar);
    return () => widget.removeEventListener("statechange", aoMudar);
  }, []);

  useImperativeHandle(ref, () => ({
    async obterDados() {
      return { altcha: payload.current };
    },
    reiniciar() {
      // Cada desafio vale uma vez só: desmarca para buscar outro
      payload.current = "";
      widgetRef.current?.reset();
    },
  }));

  return (
    <div className="captcha-widget">
      <altcha-widget ref={widgetRef} challenge={challenge} language="pt-br" />
    </div>
  );
};

export default Altcha;
```

> 🧩 **Conceito: Web Component.** `<altcha-widget>` é uma tag HTML **personalizada**, criada pelo pacote `altcha` com JavaScript puro. O React desenha a tag como se fosse uma tag normal. Para ouvir o evento `statechange` dele, usamos `addEventListener` num efeito (e removemos na limpeza).

> ⚠️ **Erro comum:** abrir o site por `http://192.168.x.x:5173` (pelo IP) e o ALTCHA não funcionar. O widget usa a **Web Crypto** do navegador, que só funciona em `https` ou em `localhost`.

Crie `AltchaPage.jsx` (ícone `TbCpu`, `campo: ["altcha"]`) e a rota `/altcha`.

### ✅ Checkpoint 14

Abra **ALTCHA** e marque a caixa: aparece "Verificando..." por um instante e depois um sinal de verificado. Envie: **Validado**. Agora as oito páginas funcionam! Confira que o seu `_rotas.js` tem as **11** rotas e o `App.jsx` tem as **10** (Home, 8 captchas e 404).

---

## Peça 15 — Variáveis de ambiente de verdade

Até aqui tudo rodou com chaves de teste e com chaves HMAC padrão (`"troque-esta-chave..."`). Agora vamos configurar direito.

### 15.1 O `.env.example`

Crie na raiz o `.env.example` (este **vai** para o GitHub, como modelo, sempre **vazio**):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# Tudo é opcional: sem estas variáveis o projeto usa as CHAVES DE TESTE oficiais
# de cada provedor (o captcha sempre passa). Só o reCAPTCHA v3 precisa de chave real.
#
#   VITE_*  → SITE KEY (pública): vai para o navegador.
#   sem VITE_ → SECRET KEY (secreta): lida só no servidor.
#
# NUNCA coloque uma SECRET KEY com o prefixo VITE_.

VITE_RECAPTCHA_V2_CHECKBOX_SITE_KEY=
RECAPTCHA_V2_CHECKBOX_SECRET_KEY=

VITE_RECAPTCHA_V2_INVISIVEL_SITE_KEY=
RECAPTCHA_V2_INVISIVEL_SECRET_KEY=

VITE_RECAPTCHA_V3_SITE_KEY=
RECAPTCHA_V3_SECRET_KEY=
# RECAPTCHA_V3_SCORE_MINIMO=0.5

VITE_HCAPTCHA_SITE_KEY=
HCAPTCHA_SECRET_KEY=

VITE_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

ALTCHA_HMAC_KEY=
# ALTCHA_MAX_NUMBER=100000
# ALTCHA_VALIDADE_MINUTOS=10

DESAFIO_HMAC_KEY=
# CAPTCHA_IMAGEM_TAMANHO=5
```

(O arquivo final tem também comentários com o link de onde criar cada chave.)

### 15.2 O `.env.local`

```bash
cp .env.example .env.local
```

Preencha **só o que quiser trocar**. No mínimo, gere as duas chaves HMAC (são textos aleatórios que **você** inventa):

```bash
openssl rand -base64 48
```

Rode duas vezes e cole cada resultado:

```properties
ALTCHA_HMAC_KEY=COLE_AQUI_UM_TEXTO_ALEATORIO
DESAFIO_HMAC_KEY=COLE_AQUI_OUTRO_TEXTO_ALEATORIO
VITE_RECAPTCHA_V3_SITE_KEY=SUA_SITE_KEY_V3_AQUI
RECAPTCHA_V3_SECRET_KEY=SUA_SECRET_KEY_V3_AQUI
```

Confira que o `.gitignore` tem `*.local` (o template do Vite já traz). Assim o `.env.local` **nunca** vai para o GitHub.

> ⚠️ **Erro comum (e grave):** colocar uma secret key com prefixo `VITE_`. O Vite copiaria a chave para o JavaScript público do site, e qualquer pessoa poderia lê-la no DevTools.

> ⚠️ **Erro comum:** editar o `.env.local` e não reiniciar o `npm run dev`. Ele só é lido quando o servidor inicia.

### ✅ Checkpoint 15

Reinicie o `npm run dev`. O reCAPTCHA v3 agora valida e mostra o score. Se você trocou alguma site key de teste pela sua, o aviso "somente para testes" some daquele widget.

---

## Peça 16 — Deploy na Vercel

### 16.1 O `vercel.json`

Crie na raiz:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]
}
```

> 🤔 **Para que serve?** Numa SPA, o endereço `/hcaptcha` não existe como arquivo: quem resolve é o React Router, no navegador. Se a pessoa recarregar a página em `/hcaptcha`, a Vercel procuraria um arquivo e daria 404. Esta regra diz: "toda URL que **não** começa com `api/`, entregue o `index.html`". As URLs `/api/...` continuam indo para as funções.

### 16.2 Publicando

1. Suba o projeto para o GitHub (confira que o `.env.local` **não** foi junto).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** (preset **Vite**). A Vercel detecta a pasta `api/` sozinha e transforma cada arquivo (exceto os que começam com `_`) numa função.
3. Em **Environment Variables**, cadastre as chaves que quiser trocar, com **os mesmos nomes** do `.env.example` (por exemplo `VITE_RECAPTCHA_V3_SITE_KEY`, `RECAPTCHA_V3_SECRET_KEY`, `ALTCHA_HMAC_KEY`, `DESAFIO_HMAC_KEY`).
4. Clique em **Deploy**.
5. Nos painéis do Google, hCaptcha e Cloudflare, adicione o domínio da Vercel (ex.: `meu-projeto.vercel.app`) nos domínios permitidos de cada chave.

> 🤔 **Como as funções recebem as variáveis?** Lembra do `export default (req, res) => hcaptcha(req, res, process.env);`? Na Vercel, as Environment Variables ficam em `process.env`.

> ⚠️ As variáveis `VITE_*` entram no JavaScript **na hora do build**. Se trocar alguma, vá em **Deployments** → três pontinhos → **Redeploy**.

### ✅ Checkpoint 16

Abra o site publicado, recarregue a página dentro de `/turnstile` (não deve dar 404) e envie um formulário: **Validado**.

---

## 🧪 Teste final / checklist

- [ ] A Home mostra a tabela com os 8 captchas e cada link abre a página certa.
- [ ] Um endereço inexistente mostra "Página não encontrada".
- [ ] Cada página mostra o painel "Para usar no seu projeto".
- [ ] `/api/captcha-matematico/pergunta` devolve `{ pergunta, desafio }` sem a resposta.
- [ ] Captcha matemático e de imagem: certo → Validado; errado → Bloqueado e um desafio novo.
- [ ] reCAPTCHA v2 checkbox: sem marcar → Bloqueado; marcando → Validado.
- [ ] reCAPTCHA v2 invisível: Validado só clicando em enviar.
- [ ] reCAPTCHA v3: sem chave → aviso; com chave → "score 0.x".
- [ ] hCaptcha, Turnstile e ALTCHA validam.
- [ ] Nenhuma secret key tem prefixo `VITE_` e o `.env.local` não está no Git.
- [ ] `npm run build` termina sem erros.
- [ ] No site da Vercel, recarregar uma página interna não dá 404 e os envios funcionam.

---

## 🚀 Desafios para ir além

1. **Mais operações:** no captcha matemático, adicione contas com três números (`2 + 3 × 4`). Lembre de manter a resposta com no máximo 3 dígitos.
2. **Captcha de imagem mais difícil:** aumente `CAPTCHA_IMAGEM_TAMANHO` para 6 e adicione mais linhas de ruído. Até onde ainda fica legível para humanos?
3. **Mostrar o score:** na página do v3, exiba o `score` que a API devolve (ele já vem em `extras`) numa barrinha de 0 a 1.
4. **Seu próprio formulário:** leve um captcha para outro projeto seu (por exemplo, um formulário de cadastro), copiando só os arquivos listados no painel "Para usar no seu projeto".
5. **Limite de tentativas:** no servidor, conte quantos envios cada IP (`ipDe(req)`) fez no último minuto e bloqueie acima de 5.
6. **Dificuldade do ALTCHA:** mude `ALTCHA_MAX_NUMBER` para `1000000` e compare quanto tempo o navegador leva para resolver.

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente / props / children** | Função que devolve JSX / seus parâmetros / o que vai entre as tags. |
| **Estado (`useState`)** | Memória do componente; mudar redesenha a tela. |
| **`useEffect`** | Código que roda depois de renderizar, para falar com o mundo de fora. |
| **`useRef`** | Caixinha que guarda um valor entre renderizações sem redesenhar. |
| **`useImperativeHandle`** | Define quais métodos o pai enxerga pela `ref` de um filho. |
| **`useCallback`** | Guarda a mesma função entre renderizações. |
| **Rota (React Router)** | Liga um endereço a um componente, sem recarregar a página. |
| **Site key / Secret key** | Chave pública (navegador) / chave secreta (só no servidor). |
| **Token do captcha** | Senha descartável que o provedor entrega ao navegador e o servidor confere. |
| **Função serverless** | Função que a Vercel executa sob demanda, a cada chamada da URL. |
| **Middleware** | Função no meio do caminho das requisições, que pode responder ou passar adiante. |
| **HMAC** | Assinatura feita com uma chave secreta; impossível de falsificar sem a chave. |
| **Hash (SHA-256)** | Resumo de tamanho fixo de um texto; não dá para voltar ao texto original. |
| **Prova de trabalho** | Exigir um pouco de processamento do cliente para encarecer ataques em massa. |
| **Data URL** | Arquivo inteiro escrito como texto (`data:image/png;base64,...`). |
| **SPA** | Site de uma página só, em que o JavaScript troca o conteúdo. |

### Referências oficiais

- React: [react.dev/learn](https://react.dev/learn) · `useImperativeHandle`: [react.dev/reference/react/useImperativeHandle](https://react.dev/reference/react/useImperativeHandle)
- React Router: [reactrouter.com](https://reactrouter.com/)
- Vite (variáveis de ambiente e plugins): [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode) · [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- Google reCAPTCHA: [developers.google.com/recaptcha](https://developers.google.com/recaptcha) · chaves de teste: [developers.google.com/recaptcha/docs/faq](https://developers.google.com/recaptcha/docs/faq)
- hCaptcha: [docs.hcaptcha.com](https://docs.hcaptcha.com/)
- Cloudflare Turnstile: [developers.cloudflare.com/turnstile](https://developers.cloudflare.com/turnstile/)
- ALTCHA: [altcha.org/docs](https://altcha.org/docs/)
- Node `crypto`: [nodejs.org/api/crypto.html](https://nodejs.org/api/crypto.html)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions)
