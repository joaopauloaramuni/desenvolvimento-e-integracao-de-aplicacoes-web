# 🧱 Tutorial: construindo o SecureLoginPUC (React) passo a passo

> Neste tutorial você vai construir, do zero, um **sistema de login completo só com front-end**: cadastro (com máscara de CPF), login com **Google reCAPTCHA** ("Não sou um robô"), área restrita (**rota protegida**), **recuperação de senha por e-mail** com o **EmailJS** e redefinição de senha por um link com **token** que expira em 15 minutos. Sem servidor: o navegador faz o papel do back-end, guardando os dados no `localStorage`.

Pense no projeto como uma caixa de **LEGO**: você começa com a mesa vazia e encaixa uma peça de cada vez. Cada peça termina com um **✅ Checkpoint**. Só siga para a próxima quando a atual estiver funcionando. Não tenha pressa: o objetivo é você entender cada encaixe.

---

## 🎯 O que você vai aprender

- Criar um projeto React com o **Vite** e organizá-lo em `pages`, `components`, `services`, `utils`, `config` e `auth`.
- **Formulários controlados** com um único `handleChange` para vários campos.
- **Rotas** com o React Router: `Navigate`, `Link`, `useNavigate`, `useLocation`, `useSearchParams`.
- Passar mensagens entre telas com o **state** da navegação.
- Compartilhar o usuário logado com a **Context API** (`createContext`, `useContext`, um Provider próprio).
- Criar uma **rota protegida**.
- Guardar dados com `localStorage` e `sessionStorage` (e a diferença entre eles).
- Gerar **hash SHA-256** de senha com a Web Crypto API.
- Criar **tokens** de uso único com validade.
- Usar **variáveis de ambiente** (`import.meta.env`) para chaves de serviços externos.
- Integrar **Google reCAPTCHA v2** e **EmailJS**.
- Publicar na **Vercel** com o `vercel.json` certo para uma SPA.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
|---|---|---|
| **Node.js 20+** (recomendado 22 LTS) | Rodar o Vite e o `npm` | [nodejs.org](https://nodejs.org/) → versão LTS. Confira com `node -v` |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| **Conta no EmailJS** (grátis, *opcional*) | Enviar o e-mail de recuperação | [emailjs.com](https://www.emailjs.com/) → *Sign Up*. Passo a passo na Peça 12 |
| **Conta Google** (*opcional*) | Criar a sua chave do reCAPTCHA | [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin). Passo a passo na Peça 10 |
| **Conta no GitHub + Vercel** (grátis) | Publicar no final | [github.com](https://github.com/) e [vercel.com](https://vercel.com/) |
| Conhecimento básico | HTML, CSS e JavaScript (objetos, arrays, `async/await` ajuda) | — |

> ✅ **Tudo é opcional** em relação às contas externas: sem o EmailJS, o link de recuperação aparece no **console**; sem a sua chave do reCAPTCHA, usamos a **chave de teste oficial do Google**. Você consegue fazer o tutorial inteiro sem cadastrar nada.

---

## 🗺️ Mapa das peças

```text
Peça 1  Criar o projeto com Vite e instalar dependências
Peça 2  index.html (fonte Montserrat) e index.css (cores da PUC)
Peça 3  O "molde" das telas: AuthLayout + Message
Peça 4  Rotas: main.jsx, App.jsx e páginas de rascunho (+ ErrorPage)
Peça 5  Utilitários: storage.js, hash.js, masks.js
Peça 6  O "back-end" no navegador: userService.js
Peça 7  Tela de cadastro (Register)
Peça 8  Quem está logado? Context API: authContext + AuthProvider
Peça 9  Tela de login, rota protegida e Home
Peça 10 Google reCAPTCHA no login
Peça 11 Tokens de recuperação: passwordRecoveryService.js
Peça 12 EmailJS: conta, template, .env.local e sendEmailService.js
Peça 13 Tela "Recuperar senha" (RecoverPassword)
Peça 14 Tela "Redefinir senha" (ResetPassword)
Peça 15 Deploy na Vercel (vercel.json)
```

A árvore final:

```text
SecureLoginPUC_React/
├── emailjs/
│   └── template_recuperacao_senha.html   ← HTML do e-mail (colado no painel do EmailJS)
├── public/
│   └── pucminas-logo.png                 ← favicon
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── auth/
│   │   ├── authContext.js
│   │   └── AuthProvider.jsx
│   ├── components/
│   │   ├── AuthLayout.jsx + AuthLayout.css
│   │   ├── Message.jsx
│   │   └── ProtectedRoute.jsx
│   ├── config/
│   │   ├── emailJsConfig.js
│   │   └── recaptchaConfig.js
│   ├── pages/
│   │   ├── Login.jsx         ├── Register.jsx
│   │   ├── RecoverPassword.jsx
│   │   ├── ResetPassword.jsx
│   │   ├── Home.jsx + Home.css
│   │   └── ErrorPage.jsx
│   ├── services/
│   │   ├── userService.js
│   │   ├── passwordRecoveryService.js
│   │   └── sendEmailService.js
│   ├── utils/
│   │   ├── hash.js  ├── masks.js  └── storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── vercel.json
├── index.html
├── vite.config.js
└── package.json
```

> 🤔 **Por que tantas pastas?** Cada uma tem uma responsabilidade. `pages` = telas; `components` = peças reaproveitadas; `services` = regras de negócio e dados (o que seria o back-end); `utils` = ferramentas genéricas; `config` = chaves e configurações; `auth` = quem está logado. Quando algo der errado, você sabe onde procurar.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto

```bash
npm create vite@latest SecureLoginPUC_React -- --template react
cd SecureLoginPUC_React
npm install
```

- O **Vite** cria o projeto e roda um servidor de desenvolvimento rápido.
- `--template react` escolhe React com JavaScript.
- `npm install` baixa as dependências para `node_modules`.

### 1.2 Limpar o template

1. Apague `src/App.css`, `src/assets/react.svg` e `public/vite.svg`.
2. Esvazie o `src/index.css`.
3. Deixe o `src/App.jsx` assim:

```jsx
function App() {
  return <h1>SecureLoginPUC</h1>;
}

export default App;
```

### 1.3 Instalar as dependências

```bash
npm install react-router-dom react-google-recaptcha @emailjs/browser
```

| Pacote | Para que serve |
|---|---|
| `react` / `react-dom` | Já vieram com o template |
| `react-router-dom` | **Rotas**: mostra a tela certa para cada endereço (`/login`, `/register`...) |
| `react-google-recaptcha` | Componente pronto do **Google reCAPTCHA v2** ("Não sou um robô") |
| `@emailjs/browser` | SDK oficial do **EmailJS**: envia e-mails direto do navegador, sem servidor |

Versões principais do projeto final:

```json
"dependencies": {
  "@emailjs/browser": "^4.4.1",
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-google-recaptcha": "^3.1.0",
  "react-router-dom": "^7.18.4"
}
```

No `package.json`, use o nome `secureloginpuc-react`. O `vite.config.js` fica como o template gerou:

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece "SecureLoginPUC". 🧱

---

## Peça 2 — A base visual

### 2.1 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SecureLoginPUC - React</title>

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

Coloque a logo (`pucminas-logo.png`, ou outra imagem sua) em **dois** lugares: `public/` (para o favicon, acessado pelo caminho `/pucminas-logo.png`) e `src/assets/images/` (para ser **importada** pelos componentes; o Vite otimiza e avisa se o arquivo não existir).

### 2.2 O `src/index.css`

As cores ficam em **variáveis CSS** no `:root`, para todos os componentes usarem a mesma paleta:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --brand: #005380;      /* azul PUC */
  --brand-deep: #00334f;
  --brand-mid: #0a6ea6;
  --brand-soft: #4fa8d8;

  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --input-background: #ffffff;
  --placeholder: #94a3b8;

  --error-background: #fef2f2;
  --error-border: #fecaca;
  --error-text: #b91c1c;

  --success-background: #e8f5e9;
  --success-border: #a5d6a7;
  --success-text: #2e7d32;

  --radius: 12px;
}
```

Complete com o `body`: `font-family: "Montserrat", sans-serif`, `background: var(--background)`, `color: var(--foreground)` e `display: flex` centralizando o card na tela (`justify-content: center; align-items: center; min-height: 100vh`). Consulte o `src/index.css` final para os brilhos de fundo.

### ✅ Checkpoint 2

O título aparece centralizado, com a fonte Montserrat, sobre o fundo cinza-claro.

---

## Peça 3 — O "molde" das telas: `AuthLayout` e `Message`

### 3.1 Conceito: componente, props e `children`

- **Componente** é uma função que devolve JSX (a "cara" de um pedaço da tela). Como uma peça de LEGO: você cria uma vez e usa onde quiser.
- **Props** são os parâmetros do componente, passados como atributos: `<AuthLayout wide />`.
- **`children`** é uma prop especial: tudo o que você coloca **entre** a abertura e o fechamento da tag (`<AuthLayout>...aqui...</AuthLayout>`).

Todas as telas (login, cadastro, recuperar, redefinir, erro) têm o mesmo card: painel azul com a logo à esquerda e o formulário à direita. Em vez de repetir, criamos um **componente de layout**.

### 3.2 `src/components/AuthLayout.jsx`

```jsx
import logo from "../assets/images/pucminas-logo.png";
import "./AuthLayout.css";

/**
 * - wide: card mais largo (tela de cadastro, que tem mais campos)
 * - spinLogo: logo girando em 3D (tela de login)
 */
const AuthLayout = ({ children, wide = false, spinLogo = false }) => {
  const containerClass = wide ? "auth-container auth-container-wide" : "auth-container";
  const logoClass = spinLogo ? "auth-logo auth-logo-spin" : "auth-logo";

  return (
    <div className={containerClass}>
      <div className="auth-image-logo-container">
        <img src={logo} alt="Logo PUC Minas" className={logoClass} />
      </div>

      <div className="auth-form">{children}</div>
    </div>
  );
};

export default AuthLayout;
```

- `wide = false` é um **valor padrão**: se a tela não passar `wide`, ele vale `false`.
- Em JSX usamos `className` (e não `class`, palavra reservada do JavaScript).
- Montamos a classe com um ternário: as props viram **variações visuais** do mesmo componente.

### 3.3 `src/components/AuthLayout.css`

Este CSS é compartilhado por todas as telas de autenticação. As partes conceitualmente importantes:

- `.auth-container`: o card em **duas colunas** (`display: flex` ou `grid`), com sombra e cantos arredondados; vira uma coluna em telas pequenas (media query).
- `.auth-container-wide`: versão mais larga para o cadastro.
- `.auth-image-logo-container`: o painel com degradê azul (`linear-gradient(145deg, var(--brand-deep), var(--brand))`) e "brilhos" feitos com `::before` e `::after`.
- A animação da logo no login:

```css
.auth-logo-spin {
  animation: logo-girar-3d 4s linear infinite;
}

@keyframes logo-girar-3d {
  from { transform: rotateY(0deg); }
  to   { transform: rotateY(360deg); }
}
```

- Formulário: `.auth-form`, `.auth-title` (com um tracinho azul em `::before`), `.auth-title-compact`, `.auth-description`, `.auth-form input` (+ `:focus` com borda azul), `.recaptcha-container`, `.auth-button-container button` (+ `:hover`, `:disabled`), `.auth-redirect-options` (links de rodapé).
- Mensagens: `.auth-message`, `.auth-message-success`, `.auth-message-error`, `.auth-message-bottom`.

> 📌 O arquivo final tem ~590 linhas de detalhes visuais. Consulte-o no repositório e adapte ao seu gosto; aqui focamos no que é conceito.

### 3.4 `src/components/Message.jsx`

Uma caixinha de aviso reutilizável, de sucesso ou de erro:

```jsx
/**
 * <Message type="error" title="Usuário ou senha incorretos!">
 *   Verifique seus dados e tente novamente.
 * </Message>
 */
const Message = ({ type = "success", title, children, className = "" }) => (
  <div
    className={`auth-message auth-message-${type} ${className}`.trim()}
    role={type === "error" ? "alert" : "status"}
  >
    {title && <strong>{title}</strong>}
    {children && <span>{children}</span>}
  </div>
);

export default Message;
```

- `` `auth-message-${type}` `` monta o nome da classe a partir da prop (`auth-message-error`).
- `role="alert"` faz o leitor de tela **anunciar** o erro na hora; `role="status"` anuncia com calma.
- `{title && <strong>...}`: **renderização condicional**. Se `title` não existir, nada é desenhado.

### ✅ Checkpoint 3

Teste no `App.jsx`:

```jsx
import AuthLayout from "./components/AuthLayout";
import Message from "./components/Message";

function App() {
  return (
    <AuthLayout spinLogo>
      <h1 className="auth-title">Teste</h1>
      <Message title="Deu certo!">Mensagem de sucesso.</Message>
      <Message type="error" title="Ops!">Mensagem de erro.</Message>
    </AuthLayout>
  );
}

export default App;
```

Você vê o card com a logo girando no painel azul e as duas mensagens (verde e vermelha).

---

## Peça 4 — Rotas

### 4.1 Conceito: SPA e rotas

O site é uma **SPA** (*Single Page Application*): existe **um único** `index.html`, e o React troca o conteúdo conforme o endereço. Quem decide "qual tela para qual endereço" é o **React Router**.

| Rota | Tela |
|---|---|
| `/` | Redireciona para `/login` |
| `/login` | Login com reCAPTCHA |
| `/register` | Cadastro |
| `/recoverpassword` | Recuperar senha |
| `/resetpassword?token=...` | Redefinir senha (link do e-mail) |
| `/home` | Home (**protegida**) |
| `*` (qualquer outra) | Página de erro |

### 4.2 `main.jsx` com o `BrowserRouter`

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

O `BrowserRouter` "liga" o roteamento usando a barra de endereços. (Na Peça 8 vamos acrescentar mais uma camada aqui.)

### 4.3 `ErrorPage` (já na versão final)

```jsx
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Message from "../components/Message";

// Tela de erro: link de recuperação inválido/expirado ou página inexistente
const ErrorPage = ({ mensagem = "Ocorreu um erro durante a operação." }) => (
  <AuthLayout>
    <title>Erro - PUC Minas</title>

    <h1 className="auth-title">Erro</h1>

    <Message type="error" title={mensagem} />

    <p className="auth-redirect-options">
      <Link to="/login">Voltar para o login</Link>
      <span>|</span>
      <Link to="/recoverpassword">Recuperar senha</Link>
    </p>
  </AuthLayout>
);

export default ErrorPage;
```

- `<Link to="/login">` é o link do React Router: troca de tela **sem recarregar** a página (diferente de `<a href>`).
- **Novidade do React 19:** a tag `<title>` pode ser escrita dentro de qualquer componente, e o React a coloca no `<head>` sozinho. Cada tela define o título da aba.
- A mensagem vem por prop, então a mesma tela serve para "Página não encontrada" e "Link expirado".

### 4.4 Páginas de rascunho

Crie `src/pages/` com rascunhos de `Login.jsx`, `Register.jsx`, `RecoverPassword.jsx`, `ResetPassword.jsx` e `Home.jsx`, todos assim (trocando o título):

```jsx
import AuthLayout from "../components/AuthLayout";

const Login = () => (
  <AuthLayout>
    <h1 className="auth-title">Login</h1>
  </AuthLayout>
);

export default Login;
```

### 4.5 `App.jsx` com as rotas

```jsx
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RecoverPassword from "./pages/RecoverPassword";
import ResetPassword from "./pages/ResetPassword";
import Home from "./pages/Home";
import ErrorPage from "./pages/ErrorPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/recoverpassword" element={<RecoverPassword />} />
      <Route path="/resetpassword" element={<ResetPassword />} />
      <Route path="/home" element={<Home />} />
      <Route path="*" element={<ErrorPage mensagem="Página não encontrada." />} />
    </Routes>
  );
}

export default App;
```

- `<Navigate to="/login" replace />` é um **redirecionamento**: quando desenhado, leva para outra rota. O `replace` **substitui** a entrada no histórico (o botão Voltar não fica preso em `/`).
- `path="*"` pega qualquer endereço que não bateu com os outros.

### ✅ Checkpoint 4

- `http://localhost:5173/` → vai sozinho para `/login`.
- `/register`, `/recoverpassword`, `/home` → cada rascunho aparece.
- `/qualquercoisa` → "Página não encontrada." com os links funcionando.

---

## Peça 5 — Utilitários

Pequenas funções genéricas, que não sabem nada de login. Crie `src/utils/`.

### 5.1 `storage.js`: `localStorage` à prova de falhas

O **`localStorage`** é uma "gaveta" do navegador onde guardamos textos que sobrevivem ao fechar o navegador. Ele só guarda **strings**, então convertemos objetos com `JSON.stringify` (para gravar) e `JSON.parse` (para ler). E, em aba anônima ou com armazenamento bloqueado, acessá-lo pode lançar erro: daí o `try/catch`.

```js
export function readJSON(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Não foi possível salvar "${key}" no localStorage:`, err);
  }
}
```

O `fallback` é o valor devolvido quando não há nada salvo (por exemplo, `[]` para uma lista vazia).

### 5.2 `hash.js`: nunca guardar a senha pura

Um **hash** é uma "impressão digital" de um texto: sempre dá o mesmo resultado para a mesma entrada, mas é praticamente impossível voltar do hash para a senha. Para conferir o login, comparamos **hashes**, nunca senhas.

```js
// Não substitui um back-end: serve só para a senha não ficar em texto puro no localStorage.
// Obs.: crypto.subtle só existe em contexto seguro (https ou localhost).
export async function hashPassword(senha) {
  const dados = new TextEncoder().encode(senha);
  const buffer = await crypto.subtle.digest("SHA-256", dados);

  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
```

Linha a linha:

1. `TextEncoder().encode` transforma o texto em bytes.
2. `crypto.subtle.digest("SHA-256", ...)` (Web Crypto API, nativa do navegador) calcula o hash. É **assíncrono**, por isso o `await` e a função é `async`.
3. Convertemos os 32 bytes do resultado em texto hexadecimal (`"a3f1..."`), com 2 dígitos por byte (`padStart`).

> 🤔 **Conceito: `async/await`.** Algumas operações levam tempo. Uma função `async` devolve uma **Promise** (promessa de resultado futuro), e `await` espera essa promessa terminar sem travar a página.
>
> ⚠️ **Erro comum:** abrir o projeto pelo IP da rede (`http://192.168...`). `crypto.subtle` só existe em contexto seguro (`https` ou `localhost`) e a função quebra.

### 5.3 `masks.js`: máscara de CPF

```js
// Formata o CPF enquanto o usuário digita: 000.000.000-00
export function formatCpf(value) {
  return value
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}
```

1. `/\D/g` remove tudo que **não** é dígito.
2. `slice(0, 11)` limita a 11 dígitos.
3. Cada `replace` encaixa um separador: depois dos 3 primeiros dígitos um ponto, depois dos 6 outro ponto, e o hífen antes dos 2 últimos. `$1` e `$2` são os grupos capturados pelos parênteses da regex.

### ✅ Checkpoint 5

No `App.jsx`, teste temporariamente (e depois apague):

```jsx
import { formatCpf } from "./utils/masks";
import { hashPassword } from "./utils/hash";

console.log(formatCpf("12345678901"));            // 123.456.789-01
hashPassword("123").then(console.log);            // a665a459...
```

Confira no console (F12).

---

## Peça 6 — O "back-end" no navegador: `userService.js`

### 6.1 Conceito: service

Um **service** concentra as regras de negócio e o acesso aos dados. As telas nunca mexem no `localStorage` diretamente: elas pedem ao service ("cadastre este usuário", "confira esta senha"). Se um dia você criar um back-end de verdade, **só os services mudam**; as telas continuam iguais.

Crie `src/services/userService.js`:

```js
import { readJSON, writeJSON } from "../utils/storage";
import { hashPassword } from "../utils/hash";

const USERS_STORAGE_KEY = "puc-users";

// E-mail é o "username": sempre comparado sem espaços e em minúsculas
const normalizeEmail = (email) => email.trim().toLowerCase();

const getUsers = () => readJSON(USERS_STORAGE_KEY, []);

const saveUsers = (users) => writeJSON(USERS_STORAGE_KEY, users);
```

Os usuários ficam numa lista em `localStorage["puc-users"]`. Funções sem `export` são **privadas** do arquivo.

### 6.2 Buscar e verificar

```js
export function findByEmail(email) {
  const emailNormalizado = normalizeEmail(email);
  return getUsers().find((user) => user.email === emailNormalizado) ?? null;
}

export function exists(email) {
  return findByEmail(email) !== null;
}
```

`??` (*nullish coalescing*) devolve o valor da direita quando o da esquerda é `null` ou `undefined` (o `.find` devolve `undefined` quando não acha).

### 6.3 Cadastrar

```js
export async function register({ nome, email, cpf, rg, endereco, instituicao, senha }) {
  if (exists(email)) {
    return false;
  }

  const novoUsuario = {
    nome: nome.trim(),
    email: normalizeEmail(email),
    cpf,
    rg: rg.trim(),
    endereco: endereco.trim(),
    instituicao: instituicao.trim(),
    senha: await hashPassword(senha), // nunca guardamos a senha pura
    criadoEm: new Date().toISOString(),
  };

  saveUsers([...getUsers(), novoUsuario]);

  return true;
}
```

- A função recebe **um objeto** e já o desestrutura nos parâmetros.
- `[...getUsers(), novoUsuario]` cria uma **nova lista** com o usuário no final (o *spread* `...` "espalha" os itens antigos).

### 6.4 Autenticar, trocar senha e primeiro nome

```js
export async function authenticate(username, senha) {
  const user = findByEmail(username);

  if (!user) {
    return null;
  }

  const hash = await hashPassword(senha);

  return user.senha === hash ? user : null;
}
```

Conferimos o login calculando o hash da senha digitada e comparando com o hash salvo.

```js
export async function updatePassword(email, novaSenha) {
  const emailNormalizado = normalizeEmail(email);
  const hash = await hashPassword(novaSenha);

  const users = getUsers().map((user) =>
    user.email === emailNormalizado ? { ...user, senha: hash } : user
  );

  saveUsers(users);
}

export function getFirstName(user) {
  return user?.nome?.split(" ")[0] || user?.email || "";
}
```

- `{ ...user, senha: hash }` copia o usuário trocando só a senha (sem alterar o objeto original).
- `?.` (*optional chaining*) evita erro se `user` ou `nome` não existirem.

### ✅ Checkpoint 6

Teste no `App.jsx` (e depois apague):

```jsx
import { register, authenticate } from "./services/userService";

register({ nome: "Maria Teste", email: "Maria@Teste.com ", cpf: "123.456.789-01",
           rg: "MG1", endereco: "Rua A", instituicao: "PUC", senha: "123" })
  .then(() => authenticate("maria@teste.com", "123"))
  .then((u) => console.log("login:", u?.nome));
```

O console mostra `login: Maria Teste`. No DevTools → **Application → Local Storage**, veja `puc-users` com o e-mail em minúsculas e a senha como um hash enorme (não `123`). Apague a chave depois do teste.

---

## Peça 7 — Tela de cadastro (`Register`)

### 7.1 Conceito: formulário controlado

Em React, o valor de cada `<input>` fica num **estado** (`useState`). O input mostra `value={...}` e, a cada tecla, o `onChange` atualiza o estado. O React vira a "fonte da verdade" do que está digitado: isso é um **componente controlado**.

**Estado** é a memória do componente. `const [valor, setValor] = useState(inicial)` devolve o valor atual e a função que o altera. Chamar `setValor` faz o React **redesenhar** o componente.

### 7.2 O estado do formulário

Substitua o rascunho de `src/pages/Register.jsx`:

```jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Message from "../components/Message";
import { register } from "../services/userService";
import { formatCpf } from "../utils/masks";

const FORM_INICIAL = {
  nome: "",
  email: "",
  cpf: "",
  rg: "",
  endereco: "",
  instituicao: "",
  senha: "",
};

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(FORM_INICIAL);
  const [erro, setErro] = useState(false);
  const [enviando, setEnviando] = useState(false);
```

Em vez de 7 estados (um por campo), usamos **um objeto** com todos os campos.

### 7.3 Um `handleChange` para todos os campos

```jsx
  const handleChange = (e) => {
    const { name, value } = e.target;

    // O CPF ganha a máscara 000.000.000-00 enquanto é digitado
    const valor = name === "cpf" ? formatCpf(value) : value;

    setForm((prev) => ({ ...prev, [name]: valor }));
  };
```

> 🤔 **Como uma função serve para 7 campos?** Cada `<input>` tem um atributo `name` igual a uma chave do objeto (`name="email"`). O `[name]: valor` é uma **chave computada**: usa o conteúdo da variável como nome da propriedade. E `setForm((prev) => ...)` recebe o estado **mais recente**, copia tudo (`...prev`) e troca só o campo digitado.

### 7.4 Enviar

```jsx
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(false);
    setEnviando(true);

    const cadastrado = await register(form);

    setEnviando(false);

    if (!cadastrado) {
      setErro(true);
      return;
    }

    // Volta para o login mostrando "Cadastro realizado com sucesso!"
    navigate("/login", { state: { aviso: "cadastro" } });
  };
```

- `e.preventDefault()` impede o comportamento padrão do `<form>` (recarregar a página).
- `useNavigate()` devolve a função `navigate`, que troca de rota **pelo código**.
- `{ state: { aviso: "cadastro" } }` leva um "bilhete" junto com a navegação. A tela de login vai ler esse bilhete e mostrar "Cadastro realizado com sucesso!" (Peça 9).

### 7.5 O JSX

```jsx
  return (
    <AuthLayout wide>
      <title>Cadastro - PUC Minas</title>

      <h1 className="auth-title">Crie sua conta</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="nome"
          placeholder="Nome completo"
          autoComplete="name"
          value={form.nome}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="E-mail"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="cpf"
          placeholder="CPF"
          inputMode="numeric"
          pattern="\d{3}\.\d{3}\.\d{3}-\d{2}"
          title="Informe os 11 dígitos do CPF"
          value={form.cpf}
          onChange={handleChange}
          required
        />
```

- `required`, `type="email"` e `pattern` usam a **validação nativa** do navegador: o formulário nem é enviado se algo estiver errado, e o navegador mostra o balãozinho de aviso (o `title` vira a dica).
- `inputMode="numeric"` abre o teclado numérico no celular.
- `autoComplete` ajuda o navegador e os gerenciadores de senha a preencherem os campos certos.

Faça o mesmo para `rg`, `endereco` (`autoComplete="street-address"`), `instituicao` e `senha` (`type="password"`, `autoComplete="new-password"`). Depois, o botão, o erro e o link:

```jsx
        <div className="auth-button-container">
          <button type="submit" disabled={enviando}>
            {enviando ? "Registrando..." : "Registrar"}
          </button>
        </div>
      </form>

      {erro && (
        <Message type="error" title="Usuário já cadastrado!" className="auth-message-bottom">
          Este e-mail já possui uma conta.
        </Message>
      )}

      <div className="auth-redirect-options">
        Já possui conta? <Link to="/login">Faça login</Link>
      </div>
    </AuthLayout>
  );
};

export default Register;
```

`disabled={enviando}` impede cliques duplos enquanto o cadastro está sendo processado.

### ✅ Checkpoint 7

- Em `/register`, digite números no CPF: a máscara `000.000.000-00` aparece sozinha e para em 11 dígitos.
- Tente enviar vazio ou com CPF incompleto: o navegador bloqueia.
- Cadastre-se: você é levado para `/login`. Em Local Storage, `puc-users` tem o seu usuário.
- Cadastre o mesmo e-mail de novo: aparece "Usuário já cadastrado!".

---

## Peça 8 — Quem está logado? A Context API

### 8.1 Conceito: o problema do "prop drilling"

Várias partes do app precisam saber **quem está logado**: o Login (para entrar), a Home (para mostrar o nome e sair), a rota protegida (para barrar)... Passar o usuário por props de pai para filho, camada por camada, vira uma bagunça (*prop drilling*).

A **Context API** do React resolve isso: criamos uma "estação de rádio" (o **contexto**), um componente **Provider** transmite o valor, e qualquer componente lá embaixo "sintoniza" com `useContext`, sem passar por ninguém no meio.

### 8.2 `src/auth/authContext.js`

```js
import { createContext, useContext } from "react";

// Chave da sessão no sessionStorage (fechou a aba, saiu do sistema)
export const SESSION_STORAGE_KEY = "puc-session";

export const AuthContext = createContext({
  usuario: null,
  login: async () => false,
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);
```

- `createContext(...)` cria o contexto. O objeto passado é o valor **padrão** (usado se alguém ler o contexto fora do Provider) e documenta o "formato" do que será transmitido.
- `useAuth` é um **hook customizado**: um atalho para `useContext(AuthContext)`. As telas vão só escrever `const { usuario } = useAuth()`.

> 🤔 **`sessionStorage` x `localStorage`:** os dois guardam texto no navegador, mas o `sessionStorage` é **apagado ao fechar a aba**. Usuários cadastrados devem durar (`localStorage`); a sessão de login, não (`sessionStorage`): fechou a aba, saiu do sistema.

### 8.3 `src/auth/AuthProvider.jsx`

```jsx
import { useCallback, useMemo, useState } from "react";
import { AuthContext, SESSION_STORAGE_KEY } from "./authContext";
import { authenticate } from "../services/userService";

// Lê a sessão salva; sem sessão (ou sem sessionStorage) começa deslogado
const readStoredSession = () => {
  try {
    const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(readStoredSession);
```

Passar a **função** `readStoredSession` (sem parênteses) para o `useState` faz a leitura acontecer **só na primeira vez**. Assim, ao recarregar a página (F5), o usuário continua logado.

O `login`:

```jsx
  const login = useCallback(async (username, senha) => {
    const user = await authenticate(username, senha);

    if (!user) {
      return false;
    }

    // Na sessão vão só os dados públicos (nada de senha)
    const sessao = { nome: user.nome, email: user.email };

    setUsuario(sessao);

    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessao));
    } catch {
      /* navegação privada: a sessão vale só enquanto a página estiver aberta */
    }

    return true;
  }, []);
```

> 🤔 **Por que não guardar o usuário inteiro?** Ele tem o hash da senha, CPF, RG... A sessão só precisa do nome e do e-mail. **Princípio do menor privilégio**: guarde só o necessário.

O `logout` e o valor transmitido:

```jsx
  const logout = useCallback(() => {
    setUsuario(null);

    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      /* nada para limpar */
    }
  }, []);

  const value = useMemo(
    () => ({ usuario, login, logout }),
    [usuario, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
```

> 🤔 **Para que `useCallback` e `useMemo`?** Sem eles, a cada desenho do Provider um **novo** objeto `value` seria criado, e todos os componentes que usam o contexto seriam redesenhados à toa. `useCallback` memoriza as funções; `useMemo` memoriza o objeto, recriando-o só quando `usuario` muda.

### 8.4 Envolvendo o app no Provider

No `main.jsx`:

```jsx
import AuthProvider from "./auth/AuthProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
```

Agora **qualquer** componente dentro do `<App />` pode chamar `useAuth()`.

### ✅ Checkpoint 8

Nada muda na tela, mas teste num rascunho de página:

```jsx
const { usuario } = useAuth();
console.log("usuário logado:", usuario); // null por enquanto
```

O console mostra `null` e não há erros.

---

## Peça 9 — Login, rota protegida e Home

### 9.1 A tela de login (sem reCAPTCHA, por enquanto)

Substitua `src/pages/Login.jsx`:

```jsx
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Message from "../components/Message";
import { useAuth } from "../auth/authContext";

// Mensagens que outras telas podem mandar para o login (via navigate state)
const AVISOS = {
  cadastro: {
    title: "Cadastro realizado com sucesso!",
    text: "Agora você já pode fazer login.",
  },
  "senha-redefinida": {
    title: "Senha redefinida com sucesso!",
    text: "Faça login com a sua nova senha.",
  },
};
```

Os textos dos avisos ficam num **objeto de configuração**. A tela de cadastro mandou `aviso: "cadastro"`; aqui procuramos `AVISOS["cadastro"]`.

```jsx
const Login = () => {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: "", senha: "" });
  const [erro, setErro] = useState(null); // "credenciais" | "captcha"
  const [enviando, setEnviando] = useState(false);

  // Já está logado? Vai direto para a home
  if (usuario) {
    return <Navigate to="/home" replace />;
  }

  const aviso = AVISOS[location.state?.aviso];
```

- `useLocation()` dá acesso à rota atual, inclusive ao `state` (o "bilhete") enviado pelo `navigate`.
- Se já houver alguém logado, nem mostramos o formulário.

> ⚠️ **Erro comum:** colocar esse `if (usuario) return ...` **antes** dos `useState`. Hooks precisam ser chamados sempre, na mesma ordem, a cada desenho: **nunca** dentro de `if` nem depois de um `return` condicional. Por isso todos os hooks vêm primeiro.

O envio:

```jsx
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(null);
    setEnviando(true);

    const sucesso = await login(form.username, form.senha);

    if (sucesso) {
      navigate("/home", { replace: true });
      return;
    }

    setEnviando(false);
    setErro("credenciais");
    setForm((prev) => ({ ...prev, senha: "" }));
  };
```

Errou a senha? Mostramos o erro e **limpamos só o campo senha** (o usuário não precisa redigitar o e-mail).

O JSX:

```jsx
  return (
    <AuthLayout spinLogo>
      <title>Login - PUC Minas</title>

      <form onSubmit={handleSubmit}>
        <h1 className="auth-title">Login</h1>

        {aviso && !erro && <Message title={aviso.title}>{aviso.text}</Message>}

        {erro === "credenciais" && (
          <Message type="error" title="Usuário ou senha incorretos!">
            Verifique seus dados e tente novamente.
          </Message>
        )}

        <input type="text" id="username" name="username" placeholder="Username"
               autoComplete="username" value={form.username} onChange={handleChange} required />

        <input type="password" id="senha" name="senha" placeholder="Senha"
               autoComplete="current-password" value={form.senha} onChange={handleChange} required />

        <div className="auth-button-container">
          <button type="submit" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
        </div>

        <p className="auth-redirect-options">
          Ainda não tem cadastro?
          <br />
          <Link to="/register">Cadastre-se</Link>
          <span>|</span>
          <Link to="/recoverpassword">Esqueceu sua senha?</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
```

> 🤔 **Por que "Usuário ou senha incorretos" e não "e-mail não existe"?** Dizer qual dos dois errou ajuda um atacante a descobrir quais e-mails estão cadastrados. Uma mensagem genérica é uma boa prática de segurança.

### 9.2 `src/components/ProtectedRoute.jsx`

```jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/authContext";

// Rota protegida: sem usuário logado, volta para o login
const ProtectedRoute = ({ children }) => {
  const { usuario } = useAuth();

  return usuario ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
```

Um "segurança na porta": se há usuário, mostra o conteúdo (`children`); senão, manda para o login. No `App.jsx`, envolva a Home:

```jsx
import ProtectedRoute from "./components/ProtectedRoute";
// ...
<Route
  path="/home"
  element={
    <ProtectedRoute>
      <Home />
    </ProtectedRoute>
  }
/>
```

### 9.3 `src/pages/Home.jsx`

A Home tem um visual próprio (não usa o `AuthLayout`):

```jsx
import { useNavigate } from "react-router-dom";
import logo from "../assets/images/pucminas-logo.png";
import { useAuth } from "../auth/authContext";
import { getFirstName } from "../services/userService";
import "./Home.css";

const Home = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="home-container">
      <title>Home - PUC Minas</title>

      <div className="home-logo">
        <img src={logo} alt="Logo PUC Minas" />
      </div>

      <div className="home-content">
        <span className="home-label">PUC MINAS</span>
        <h1>Bem-vindo, {getFirstName(usuario)}!</h1>
        <p className="home-message">Login realizado com sucesso.</p>
        <div className="home-divider"></div>
        <p className="home-description">
          Usuário: <strong>{usuario.email}</strong>
        </p>
        <p className="home-description">Você está autenticado no sistema.</p>
        <button type="button" className="home-btn" onClick={handleLogout}>
          Sair
        </button>
      </div>
    </div>
  );
};

export default Home;
```

Aqui podemos usar `usuario.email` sem medo: a `ProtectedRoute` garante que só chegamos aqui logados.

No `Home.css`: `.home-container` (card), `.home-logo` (painel azul com brilhos), `.home-content`, `.home-label`, `.home-message` (verde), `.home-divider`, `.home-description`, `.home-btn`.

### ✅ Checkpoint 9

- Acesse `/home` deslogado: você é mandado para `/login`.
- Cadastre-se: o login mostra "Cadastro realizado com sucesso!".
- Erre a senha: "Usuário ou senha incorretos!" e o campo senha é limpo.
- Acerte: vai para a Home com "Bem-vindo, Maria!". Aperte **F5**: continua logado. Abra `/login`: volta para a Home.
- Clique **Sair**: volta ao login. **Feche a aba** logado e abra de novo: você está deslogado (`sessionStorage`).

---

## Peça 10 — Google reCAPTCHA no login

### 10.1 Conceito: o que é o reCAPTCHA (e o limite dele aqui)

O reCAPTCHA v2 é a caixinha "Não sou um robô". Quando o usuário a marca, o Google devolve um **token**. Num sistema completo, o **servidor** envia esse token ao Google, junto com a *secret key*, para confirmar que é válido.

> ⚠️ **Sem back-end, ninguém valida o token com a secret key.** Aqui o reCAPTCHA só impede o envio do formulário sem marcar a caixa. Isso é bom para **aprender a integração**, mas não é proteção real contra robôs. Em produção, a verificação precisa de um servidor.

### 10.2 Variáveis de ambiente

**Variável de ambiente** é uma configuração que fica **fora do código**, num arquivo `.env.local` que **não vai para o Git**. No Vite, você as lê com `import.meta.env.NOME`, e só as que começam com `VITE_` chegam ao navegador.

Crie na raiz o modelo `.env.example` (este vai para o Git, sem valores):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# Tudo é opcional: sem estas variáveis o projeto abre normalmente.

# EmailJS (https://dashboard.emailjs.com/admin)
# Sem elas, o link de recuperação de senha aparece no console do navegador.
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID_RECOVERY=
VITE_EMAILJS_PUBLIC_KEY=

# Google reCAPTCHA v2 "Não sou um robô" (https://www.google.com/recaptcha/admin)
# Sem ela, é usada a chave de teste oficial do Google. Use só a Site key (nunca a Secret key).
VITE_RECAPTCHA_SITE_KEY=
```

E copie para o seu arquivo local:

```bash
cp .env.example .env.local
```

> 🔒 Confira que `.env.local` está ignorado pelo Git (o `.gitignore` do template do Vite já ignora `*.local`).

### 10.3 (Opcional) Criar a sua chave

1. Acesse o [console do reCAPTCHA](https://www.google.com/recaptcha/admin) e crie um site do tipo **reCAPTCHA v2 → Caixa de seleção "Não sou um robô"**.
2. Em **Domínios**, adicione `localhost` (e o domínio da Vercel, quando for publicar).
3. Copie a **Site key** para o `.env.local`:

```properties
VITE_RECAPTCHA_SITE_KEY=SUA_SITE_KEY_AQUI
```

> ⛔ A **Secret key** **nunca** vai para o front-end. Tudo que começa com `VITE_` fica visível no JavaScript do site.

### 10.4 `src/config/recaptchaConfig.js`

```js
// Chave de teste oficial do Google: o widget sempre libera e mostra um aviso
// de "somente para testes". Use a sua site key no .env.local para tirar o aviso.
// https://developers.google.com/recaptcha/docs/faq
const RECAPTCHA_TEST_SITE_KEY = "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

const RECAPTCHA_CONFIG = {
  SITE_KEY: import.meta.env.VITE_RECAPTCHA_SITE_KEY || RECAPTCHA_TEST_SITE_KEY,
  LANGUAGE: "pt-BR", // "Não sou um robô"
};

export default RECAPTCHA_CONFIG;
```

A chave de teste é **pública**, publicada pelo próprio Google na documentação justamente para desenvolvimento. O `||` usa a sua chave se existir; senão, a de teste.

### 10.5 Encaixando no `Login.jsx`

Novos imports, uma referência e um estado:

```jsx
import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import RECAPTCHA_CONFIG from "../config/recaptchaConfig";
// ...dentro do componente:
const recaptchaRef = useRef(null);
const [captchaToken, setCaptchaToken] = useState(null);
```

**`useRef`** cria uma "caixinha" (`recaptchaRef.current`) que guarda uma referência ao componente do reCAPTCHA, para podermos chamar `reset()` nele. Diferente do estado, mudar um ref **não** redesenha a tela.

No começo do `handleSubmit`, antes de `setEnviando(true)`:

```jsx
    // Sem back-end, o reCAPTCHA é conferido só no front:
    // o login só segue depois que a caixa "Não sou um robô" for marcada
    if (!captchaToken) {
      setErro("captcha");
      return;
    }
```

E, no fim do `handleSubmit` (quando o login falha):

```jsx
    // Cada token do reCAPTCHA vale para uma única tentativa
    recaptchaRef.current?.reset();
    setCaptchaToken(null);
```

No JSX, a mensagem de erro do captcha e o widget (entre o campo senha e o botão):

```jsx
        {erro === "captcha" && (
          <Message type="error">Por favor, confirme que você não é um robô.</Message>
        )}

        {/* ...inputs... */}

        <div className="recaptcha-container">
          <ReCAPTCHA
            ref={recaptchaRef}
            className="g-recaptcha"
            sitekey={RECAPTCHA_CONFIG.SITE_KEY}
            hl={RECAPTCHA_CONFIG.LANGUAGE}
            onChange={setCaptchaToken}
            onExpired={() => setCaptchaToken(null)}
          />
        </div>
```

- `onChange` recebe o token quando a caixa é marcada. Passamos `setCaptchaToken` direto: ele já é uma função que recebe um valor.
- `onExpired`: o token expira depois de ~2 minutos; aí zeramos o estado e o usuário precisa marcar de novo.
- `hl="pt-BR"` mostra o texto em português.

### ✅ Checkpoint 10

- A caixa "Não sou um robô" aparece no login (com o aviso "somente para testes", se estiver usando a chave de teste).
- Clique **Entrar** sem marcar: "Por favor, confirme que você não é um robô."
- Marque, erre a senha: aparece o erro e a caixa **desmarca sozinha**.
- Marque e acerte: entra na Home.

> ⚠️ **Mudou o `.env.local`?** O Vite só lê esse arquivo ao iniciar. Pare e rode `npm run dev` de novo.

---

## Peça 11 — Tokens de recuperação: `passwordRecoveryService.js`

### 11.1 Conceito: token de recuperação

Quando alguém esquece a senha, geramos um **token**: um código aleatório e impossível de adivinhar, ligado ao e-mail da pessoa, com **prazo de validade** e de **uso único**. Ele vai no link do e-mail (`/resetpassword?token=...`). Quem tiver o link pode trocar a senha, por isso ele precisa expirar rápido e morrer depois de usado.

Os tokens ficam em `localStorage["puc-recovery-tokens"]`, num objeto assim:

```js
{
  "3f2a...-...": { email: "maria@teste.com", expiration: 1765000000000 },
}
```

### 11.2 O código

Crie `src/services/passwordRecoveryService.js`:

```js
import { readJSON, writeJSON } from "../utils/storage";

const TOKENS_STORAGE_KEY = "puc-recovery-tokens";

// Token válido por 15 minutos (mesmo tempo do projeto Spring Boot)
export const TOKEN_VALIDITY_MINUTES = 15;

// Remove do objeto os tokens que já expiraram
const removeExpired = (tokens) =>
  Object.fromEntries(
    Object.entries(tokens).filter(([, info]) => info.expiration > Date.now())
  );
```

`Object.entries` transforma o objeto em lista de pares `[token, info]`; filtramos os válidos; `Object.fromEntries` volta para objeto. É uma "faxina" para a gaveta não acumular tokens velhos.

**Gerar:**

```js
export function generateToken(email) {
  const token = crypto.randomUUID();

  const expiration = Date.now() + TOKEN_VALIDITY_MINUTES * 60 * 1000;

  const tokens = removeExpired(readJSON(TOKENS_STORAGE_KEY, {}));

  tokens[token] = { email, expiration };

  writeJSON(TOKENS_STORAGE_KEY, tokens);

  return token;
}
```

- `crypto.randomUUID()` gera um identificador aleatório criptograficamente seguro.
- `Date.now()` é o momento atual em milissegundos; somamos 15 min × 60 s × 1000 ms.

**Consultar e invalidar:**

```js
export function getEmailFromToken(token) {
  if (!token) {
    return null;
  }

  const tokens = readJSON(TOKENS_STORAGE_KEY, {});
  const info = tokens[token];

  if (!info) {
    return null;
  }

  // Verifica se o token expirou
  if (Date.now() > info.expiration) {
    invalidateToken(token);
    return null;
  }

  return info.email;
}

export function invalidateToken(token) {
  const tokens = readJSON(TOKENS_STORAGE_KEY, {});

  delete tokens[token];

  writeJSON(TOKENS_STORAGE_KEY, tokens);
}
```

### ✅ Checkpoint 11

Teste rápido (e depois apague):

```jsx
import { generateToken, getEmailFromToken, invalidateToken } from "./services/passwordRecoveryService";

const t = generateToken("maria@teste.com");
console.log(getEmailFromToken(t)); // "maria@teste.com"
invalidateToken(t);
console.log(getEmailFromToken(t)); // null
```

---

## Peça 12 — EmailJS: enviando e-mail sem servidor

### 12.1 Conceito

Normalmente, enviar e-mail exige um servidor (SMTP). O **EmailJS** é um serviço que faz essa ponte: você conecta a sua conta de e-mail (Gmail, por exemplo) no painel deles, cria um **template** com variáveis (`{{name}}`, `{{link}}`) e, do navegador, chama `emailjs.send(...)` com os valores.

### 12.2 Criar a conta, o serviço e o template

1. Crie uma conta gratuita em [emailjs.com](https://www.emailjs.com/).
2. **Email Services → Add New Service**: escolha o Gmail (ou outro) e conecte sua conta. Anote o **Service ID**.
3. **Email Templates → Create New Template**:
   - Clique em **Edit Content → Code Editor** e cole o HTML do template (veja 12.3).
   - Preencha os campos:

     | Campo | Valor |
     |---|---|
     | Subject | `{{title}}` |
     | To Email | `{{email}}` |
     | From Name | `PUC Minas` |

   - Salve e anote o **Template ID**.
4. **Account → General**: copie a **Public Key**.

Preencha o `.env.local` com os **seus** valores:

```properties
VITE_EMAILJS_SERVICE_ID=SEU_SERVICE_ID_AQUI
VITE_EMAILJS_TEMPLATE_ID_RECOVERY=SEU_TEMPLATE_ID_AQUI
VITE_EMAILJS_PUBLIC_KEY=SUA_PUBLIC_KEY_AQUI
```

E **reinicie** o `npm run dev`.

> 🤔 **A Public Key fica visível no navegador. Tudo bem?** Sim: ela foi feita para ser pública (por isso o nome). No painel do EmailJS você pode restringir os domínios autorizados e limitar a quantidade de envios.

### 12.3 O template de e-mail

Crie `emailjs/template_recuperacao_senha.html` no projeto (para versionar o template junto com o código). E-mails precisam de **CSS inline** (`style="..."` em cada tag), porque muitos leitores de e-mail ignoram `<style>`. A estrutura:

```html
<!--
  Variáveis enviadas pelo React (src/services/sendEmailService.js):
    {{name}}      primeiro nome do usuário
    {{email}}     e-mail do usuário (destinatário)
    {{link}}      link para /resetpassword?token=...
    {{validity}}  tempo de validade do link (15 minutos)
    {{title}}     assunto do e-mail
-->
<div style="background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:20px;">
    <div style="padding:40px 30px;text-align:center;background-color:#005380;">
      <div style="color:#ffffff;font-size:28px;">Recuperação de Senha</div>
    </div>
    <div style="padding:40px 45px;text-align:center;">
      <p style="color:#005380;font-size:18px;">Olá, {{name}}!</p>
      <p style="color:#64748b;">Clique no botão abaixo para criar uma nova senha.</p>
      <a href="{{link}}" target="_blank"
         style="display:inline-block;padding:14px 28px;background-color:#005380;color:#ffffff;border-radius:8px;text-decoration:none;">
        Redefinir minha senha
      </a>
      <p style="color:#64748b;font-size:13px;">Este link é válido por <strong>{{validity}}</strong>.</p>
    </div>
  </div>
</div>
```

Consulte o arquivo final no repositório para a versão completa, com degradê, divisor e rodapé.

### 12.4 `src/config/emailJsConfig.js`

```js
// https://dashboard.emailjs.com/admin
const EMAILJS_CONFIG = {
  SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  TEMPLATE_ID_RECOVERY: import.meta.env.VITE_EMAILJS_TEMPLATE_ID_RECOVERY, // template de recuperação de senha
  PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};

export default EMAILJS_CONFIG;
```

### 12.5 `src/services/sendEmailService.js`

```js
import emailjs from "@emailjs/browser";
import EMAILJS_CONFIG from "../config/emailJsConfig";
import { TOKEN_VALIDITY_MINUTES } from "./passwordRecoveryService";

/**
 * Sem as variáveis no .env.local o EmailJS não é chamado:
 * a tela avisa e o link de teste aparece no console.
 */
export const isEmailJsConfigured = () =>
  Boolean(
    EMAILJS_CONFIG.SERVICE_ID &&
      EMAILJS_CONFIG.TEMPLATE_ID_RECOVERY &&
      EMAILJS_CONFIG.PUBLIC_KEY
  );
```

`isEmailJsConfigured` permite o projeto funcionar **mesmo sem** EmailJS (modo de teste).

```js
/**
 * As chaves do objeto viram as variáveis {{name}}, {{email}}, {{link}}...
 * do template criado no painel do EmailJS.
 */
export function sendRecoveryEmail({ nome, email, link }) {
  return emailjs.send(
    EMAILJS_CONFIG.SERVICE_ID,
    EMAILJS_CONFIG.TEMPLATE_ID_RECOVERY,
    {
      name: nome,
      email: email, // destinatário (campo "To Email" do template)
      link: link,
      validity: `${TOKEN_VALIDITY_MINUTES} minutos`,
      title: "Recuperação de Senha - PUC Minas", // assunto do e-mail
    },
    { publicKey: EMAILJS_CONFIG.PUBLIC_KEY }
  );
}
```

> ⚠️ **Erro comum:** os nomes das chaves (`name`, `email`, `link`, `validity`, `title`) precisam ser **idênticos** às variáveis `{{...}}` do template. Um `{{nome}}` no template com `name` no código deixa o campo vazio no e-mail.

`emailjs.send` devolve uma **Promise**: quem chamar pode usar `await` e `try/catch`.

### ✅ Checkpoint 12

Ainda sem tela, mas confira no painel do EmailJS (**Email Templates → Test It**) que o template renderiza com valores de exemplo. No código, `console.log(isEmailJsConfigured())` deve dar `true` com o `.env.local` preenchido (ou `false` sem ele).

---

## Peça 13 — Tela "Recuperar senha" (`RecoverPassword`)

### 13.1 Os status possíveis

Substitua `src/pages/RecoverPassword.jsx`. Primeiro, um objeto com cada resultado possível:

```jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Message from "../components/Message";
import { findByEmail, getFirstName } from "../services/userService";
import { generateToken, invalidateToken } from "../services/passwordRecoveryService";
import { isEmailJsConfigured, sendRecoveryEmail } from "../services/sendEmailService";

const STATUS = {
  sucesso: {
    type: "success",
    title: "Link enviado com sucesso!",
    text: "Verifique seu e-mail para continuar a recuperação da senha.",
  },
  "nao-encontrado": {
    type: "error",
    title: "E-mail não encontrado!",
    text: "O e-mail informado não está cadastrado.",
  },
  "falha-envio": {
    type: "error",
    title: "Falha ao enviar o e-mail!",
    text: "Tente novamente em alguns instantes.",
  },
  "nao-configurado": {
    type: "error",
    title: "EmailJS não configurado!",
    text: "Preencha as variáveis VITE_EMAILJS_* no .env.local. O link de teste foi exibido no console.",
  },
};
```

> 🤔 **Por que um objeto em vez de vários `if` no JSX?** O estado guarda só uma palavra (`"sucesso"`, `"falha-envio"`...) e o objeto traduz para tipo, título e texto. O JSX fica com **uma** linha de `<Message>`, e adicionar um status novo é só uma entrada no objeto.

### 13.2 O fluxo do envio

```jsx
const RecoverPassword = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    const user = findByEmail(email);

    if (!user) {
      setStatus("nao-encontrado");
      return;
    }

    // Token válido por 15 minutos, salvo no localStorage
    const token = generateToken(user.email);

    const link = `${window.location.origin}/resetpassword?token=${token}`;
```

- `window.location.origin` é o endereço do site (`http://localhost:5173` aqui, o domínio da Vercel em produção). Assim o link funciona nos dois.
- O token vai na **query string** (`?token=...`), a parte da URL depois do `?`.

O modo de teste (sem EmailJS):

```jsx
    if (!isEmailJsConfigured()) {
      console.warn("EmailJS não configurado. Link de recuperação (teste):", link);
      setStatus("nao-configurado");
      return;
    }
```

O envio de verdade, com `try/catch/finally`:

```jsx
    setEnviando(true);

    try {
      await sendRecoveryEmail({
        nome: getFirstName(user),
        email: user.email,
        link,
      });

      console.log("Link de recuperação enviado para:", user.email);
      setStatus("sucesso");
      setEmail("");
    } catch (err) {
      console.error("Erro ao enviar e-mail de recuperação:", err);
      invalidateToken(token); // o e-mail não saiu, então o token não serve para nada
      setStatus("falha-envio");
    } finally {
      setEnviando(false);
    }
  };
```

- `finally` roda **sempre**, dando certo ou errado: o lugar ideal para desligar o "Enviando...".
- Se o envio falhar, **invalidamos o token**: não faz sentido deixar vivo um token que ninguém recebeu.

### 13.3 O JSX

```jsx
  const mensagem = STATUS[status];

  return (
    <AuthLayout>
      <title>Recuperar senha - PUC Minas</title>

      <form onSubmit={handleSubmit}>
        <h1 className="auth-title auth-title-compact">Recuperar senha</h1>

        <p className="auth-description">
          Informe seu e-mail para receber as instruções de recuperação da senha.
        </p>

        {mensagem && (
          <Message type={mensagem.type} title={mensagem.title}>
            {mensagem.text}
          </Message>
        )}

        <input
          type="email"
          id="email"
          name="email"
          placeholder="E-mail"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="auth-button-container">
          <button type="submit" disabled={enviando}>
            {enviando ? "Enviando..." : "Recuperar senha"}
          </button>
        </div>

        <div className="auth-redirect-options">
          Lembrou sua senha? <Link to="/login">Faça login</Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default RecoverPassword;
```

### ✅ Checkpoint 13

- Digite um e-mail não cadastrado: "E-mail não encontrado!".
- **Sem** EmailJS: "EmailJS não configurado!" e, no console, o link `http://localhost:5173/resetpassword?token=...`.
- **Com** EmailJS: "Link enviado com sucesso!" e o e-mail chega na sua caixa de entrada (confira o spam).
- Em Local Storage, `puc-recovery-tokens` tem o token com o e-mail e a validade.

---

## Peça 14 — Tela "Redefinir senha" (`ResetPassword`)

### 14.1 Lendo o token da URL

Substitua `src/pages/ResetPassword.jsx`:

```jsx
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Message from "../components/Message";
import ErrorPage from "./ErrorPage";
import { updatePassword } from "../services/userService";
import { getEmailFromToken, invalidateToken } from "../services/passwordRecoveryService";

const LINK_INVALIDO = "O link de recuperação é inválido ou expirou.";

const ResetPassword = () => {
  const navigate = useNavigate();

  // Token recebido através do link do e-mail: /resetpassword?token=...
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [tokenValido, setTokenValido] = useState(() => getEmailFromToken(token) !== null);
  const [form, setForm] = useState({ senha: "", confirmarSenha: "" });
  const [erro, setErro] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (!tokenValido) {
    return <ErrorPage mensagem={LINK_INVALIDO} />;
  }
```

- `useSearchParams()` (React Router) lê a **query string**: `searchParams.get("token")` devolve o valor depois de `?token=`.
- O token é conferido ao abrir a tela (função no `useState`, roda uma vez). Inválido ou expirado? Reaproveitamos a `ErrorPage` com outra mensagem.

### 14.2 Salvar a nova senha

```jsx
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(false);

    if (form.senha !== form.confirmarSenha) {
      setErro(true);
      return;
    }

    // Confere de novo: o token pode ter expirado com a tela aberta
    const email = getEmailFromToken(token);

    if (!email) {
      setTokenValido(false);
      return;
    }

    setEnviando(true);

    await updatePassword(email, form.senha);

    // Token usado uma única vez
    invalidateToken(token);

    navigate("/login", { replace: true, state: { aviso: "senha-redefinida" } });
  };
```

> 🤔 **Por que conferir o token duas vezes?** O usuário pode abrir o link e deixar a tela parada por 20 minutos antes de clicar. Conferir de novo no envio garante que o prazo de 15 minutos é respeitado. E, depois de usado, o token é apagado: **uso único**.

Repare no reaproveitamento: o login já sabe mostrar `aviso: "senha-redefinida"` (Peça 9).

### 14.3 O JSX

```jsx
  return (
    <AuthLayout>
      <title>Redefinir senha - PUC Minas</title>

      <form onSubmit={handleSubmit}>
        <h1 className="auth-title auth-title-compact">Redefinir senha</h1>

        <p className="auth-description">Digite sua nova senha abaixo.</p>

        {erro && (
          <Message type="error" title="Senhas diferentes!">
            As senhas informadas não são iguais.
          </Message>
        )}

        <input type="password" id="senha" name="senha" placeholder="Nova senha"
               autoComplete="new-password" value={form.senha} onChange={handleChange} required />

        <input type="password" id="confirmarSenha" name="confirmarSenha" placeholder="Confirmar nova senha"
               autoComplete="new-password" value={form.confirmarSenha} onChange={handleChange} required />

        <div className="auth-button-container">
          <button type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Redefinir senha"}
          </button>
        </div>

        <div className="auth-redirect-options">
          <Link to="/login">Voltar para o login</Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
```

### ✅ Checkpoint 14

- Peça a recuperação e abra o link (do e-mail ou do console) **no mesmo navegador**.
- Digite senhas diferentes: "Senhas diferentes!".
- Digite iguais: vai para o login com "Senha redefinida com sucesso!". Entre com a senha nova.
- Abra o **mesmo link de novo**: "O link de recuperação é inválido ou expirou." (uso único).
- Abra `/resetpassword?token=inventado`: mesma tela de erro.

> ⚠️ **O link precisa ser aberto no mesmo navegador** em que a recuperação foi pedida, porque os tokens e os usuários estão no `localStorage` **daquele** navegador. É uma limitação natural de um projeto sem back-end.

---

## Peça 15 — Deploy na Vercel

### 15.1 O `vercel.json` (indispensável)

Quando alguém clica no link do e-mail `https://seu-site.vercel.app/resetpassword?token=...`, o servidor da Vercel procura um **arquivo** chamado `resetpassword`. Não existe, então daria **404**, e o React nem carregaria. Precisamos dizer: "qualquer caminho, entregue o `index.html`". Crie `vercel.json` na raiz:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Arquivos que existem (`/assets/...`, `/pucminas-logo.png`) continuam sendo entregues; o resto vai para o `index.html`, e o React Router decide a tela.

> ⚠️ **Erro comum:** esquecer o `vercel.json`. O login funciona (você chega nele navegando dentro do app), mas o link do e-mail e o F5 em `/home` dão 404.

### 15.2 Testar o build

```bash
npm run build
npm run preview
```

### 15.3 Publicar

1. Suba o projeto para o GitHub (confira que o `.env.local` **não** foi junto).
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório (preset **Vite**).
3. Em **Settings → Environment Variables**, cadastre as mesmas variáveis do `.env.local` (`VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID_RECOVERY`, `VITE_EMAILJS_PUBLIC_KEY`, `VITE_RECAPTCHA_SITE_KEY`).
4. **Deploy**.
5. No console do reCAPTCHA, adicione o domínio `.vercel.app` à lista de **Domínios** (se usar a sua chave).

> 🤔 As variáveis `VITE_*` são "carimbadas" no JavaScript **na hora do build**. Trocou alguma na Vercel? Faça **Redeploy**.

### ✅ Checkpoint 15

No endereço da Vercel: cadastre-se, entre, saia, peça a recuperação, abra o link do e-mail e redefina a senha. Tudo funcionando em produção. 🎉

---

## 🧪 Teste final / checklist

- [ ] `/` redireciona para `/login`; rota inexistente mostra "Página não encontrada.".
- [ ] Cadastro: máscara de CPF, validação nativa, "Usuário já cadastrado!" para e-mail repetido.
- [ ] Senhas salvas como hash SHA-256 em `localStorage["puc-users"]`, nunca em texto puro.
- [ ] Login: aviso de cadastro/senha redefinida, erro genérico de credenciais, senha limpa após erro.
- [ ] reCAPTCHA: bloqueia sem marcar e reseta após tentativa errada.
- [ ] `/home` sem login → volta para `/login`; logado em `/login` → vai para `/home`.
- [ ] F5 mantém o login; fechar a aba desloga (`sessionStorage`).
- [ ] Recuperar senha: e-mail inexistente, modo sem EmailJS (link no console) e envio real.
- [ ] Redefinir senha: senhas diferentes, sucesso, link de uso único, token inventado/expirado → erro.
- [ ] Na Vercel, o link do e-mail e o F5 em qualquer rota funcionam (graças ao `vercel.json`).

---

## 🚀 Desafios para ir além

1. **Força da senha:** mostre uma barrinha (fraca/média/forte) no cadastro e na redefinição, exigindo mínimo de 8 caracteres com letras e números.
2. **Mostrar/ocultar senha:** um botão de "olho" ao lado dos campos de senha, alternando `type="password"` e `type="text"`.
3. **Validar o CPF de verdade:** implemente o cálculo dos dígitos verificadores em `utils/` e recuse CPFs inválidos.
4. **Bloqueio por tentativas:** depois de 5 senhas erradas para o mesmo e-mail, bloqueie o login por 5 minutos (guardando as tentativas no `localStorage`).
5. **Perfil do usuário:** uma página protegida `/perfil` onde o usuário edita nome, endereço e instituição (crie `updateProfile` no `userService`).
6. **Back-end de verdade:** troque o `userService` por chamadas a uma API (Spring Boot, Node ou Supabase) e valide o token do reCAPTCHA no servidor com a secret key. Repare que as telas quase não mudam: só os services.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente / props / `children`** | Função que devolve JSX / parâmetros dela / o conteúdo entre as tags |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **Formulário controlado** | Inputs cujo valor vem do estado e é atualizado no `onChange` |
| **Chave computada `[name]`** | Usar o valor de uma variável como nome de propriedade |
| **`useRef`** | Referência a um elemento/componente que não causa redesenho |
| **Context API** | Compartilhar um valor (o usuário logado) com qualquer componente, sem passar props camada por camada |
| **Provider** | Componente que "transmite" o valor do contexto para os filhos |
| **`useCallback` / `useMemo`** | Memorizar uma função / um valor entre os desenhos |
| **SPA / rota** | Site de uma página só / associação endereço → tela |
| **Rota protegida** | Componente que só mostra o conteúdo para quem está logado |
| **Navigation state** | "Bilhete" enviado junto com o `navigate` e lido com `useLocation` |
| **Query string / `useSearchParams`** | A parte da URL depois do `?` / o hook que a lê |
| **`localStorage` x `sessionStorage`** | Dura até ser apagado / dura até fechar a aba |
| **Hash (SHA-256)** | Impressão digital de um texto, sem volta; compara-se hashes, não senhas |
| **Token** | Código aleatório, com validade e uso único, que prova um direito (trocar a senha) |
| **Variável de ambiente** | Configuração fora do código (`.env.local`); no Vite, só `VITE_*` chega ao navegador |
| **reCAPTCHA (site key x secret key)** | Chave pública do widget x chave secreta que só um servidor pode usar |
| **Rewrite (`vercel.json`)** | Regra que entrega o `index.html` em qualquer caminho, deixando o React decidir |

**Documentação oficial**

- React: <https://react.dev/learn>
- Context (`createContext`, `useContext`): <https://react.dev/learn/passing-data-deeply-with-context>
- React Router: <https://reactrouter.com/>
- Vite (variáveis de ambiente): <https://vite.dev/guide/env-and-mode>
- EmailJS (SDK do navegador): <https://www.emailjs.com/docs/sdk/installation/>
- react-google-recaptcha: <https://www.npmjs.com/package/react-google-recaptcha>
- Google reCAPTCHA v2: <https://developers.google.com/recaptcha/docs/display>
- MDN Web Crypto `SubtleCrypto.digest`: <https://developer.mozilla.org/pt-BR/docs/Web/API/SubtleCrypto/digest>
- MDN `crypto.randomUUID`: <https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID>
- MDN `localStorage` / `sessionStorage`: <https://developer.mozilla.org/pt-BR/docs/Web/API/Web_Storage_API>
- Vercel + Vite: <https://vercel.com/docs/frameworks/frontend/vite>

Parabéns! Você encaixou a última peça. 🧱🎉 Você construiu um fluxo completo de autenticação: cadastro, login, área restrita e recuperação de senha. O próximo passo natural é ligar isso a um back-end de verdade.
