# 🧱 Tutorial: construindo o StripeAPI passo a passo

> Neste tutorial você vai construir, do zero, um **checkout de verdade** (em modo de teste) com **React**, **Vite** e a **Stripe**: uma lojinha com carrinho, um formulário de cartão oficial da Stripe, um pequeno servidor que cria o pagamento com segurança e uma tela de recibo. Nenhum dinheiro de verdade é movimentado.

Pense neste projeto como um conjunto de **peças de LEGO**. Você não vai receber o castelo montado: vai começar com a base vazia e encaixar **uma peça de cada vez**. Depois de cada peça existe um **✅ Checkpoint** para você conferir se ela encaixou direitinho antes de seguir.

> 💡 **Combinado importante:** digite o código você mesmo. Copiar e colar (ou pedir para uma IA gerar) até funciona, mas você não aprende. Cada trecho vem acompanhado da explicação do *porquê*. Leia, digite, rode, confira.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender a função de cada arquivo.
- O que são **componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`) e **valores memorizados** (`useMemo`).
- Como funciona um pagamento online de forma segura: **chave publicável x chave secreta**, **PaymentIntent**, **client secret**.
- Por que **o preço nunca pode vir do navegador** (e como evitar isso).
- O que é uma **variável de ambiente** e por que algumas têm o prefixo `VITE_` e outras não.
- Como escrever um **mini back-end** que roda dentro do `npm run dev` (um plugin do Vite) e, em produção, como uma **função serverless** da Vercel.
- Como chamar uma API REST com `fetch` e `async/await`, tratando erros direito.
- Como usar a biblioteca oficial da Stripe para React: `<Elements>`, `<PaymentElement>`, `useStripe`, `useElements`.
- Como publicar o projeto na **Vercel**.

---

## 🧰 Pré-requisitos

| O que | Para quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20 ou mais novo** | Rodar o Vite e o npm | [nodejs.org](https://nodejs.org) (baixe a versão LTS). Confira com `node -v`. |
| **Um editor de código** | Escrever o código | [VS Code](https://code.visualstudio.com) é ótimo. |
| **Conta grátis na Stripe** | Ter as chaves de teste | Veja logo abaixo. |
| **Conhecimento básico** | — | HTML, CSS e JavaScript (funções, objetos, arrays, `import/export`). React você aprende aqui. |

### 🔑 Pegando as suas chaves de teste da Stripe

1. Crie uma conta em [dashboard.stripe.com/register](https://dashboard.stripe.com/register).
   Para **testar** você **não** precisa ativar a conta, informar CNPJ nem dados bancários. Ignore os avisos de "ativar pagamentos".
2. Confira se o painel está em **modo de teste** (aparece uma faixa escrito *Test mode* ou *Sandbox* no topo).
3. Abra [dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys) (**Desenvolvedores → Chaves de API**).
4. Você verá duas chaves:

| Chave | Começa com | Onde vai ser usada |
| --- | --- | --- |
| **Publicável** (*Publishable key*) | `pk_test_` | No **navegador**, só para abrir o formulário de cartão |
| **Secreta** (*Secret key*) | `sk_test_` | Só no **servidor**, para criar e consultar pagamentos |

> ⚠️ **Erro comum:** colocar a chave **secreta** no código do front-end ou subir no GitHub. Ela dá acesso total à sua conta Stripe. Neste tutorial ela vai morar só num arquivo `.env.local` que **nunca** vai para o GitHub.
>
> ⚠️ **Erro comum 2:** misturar chaves de contas (ou sandboxes) diferentes. As duas precisam ser **da mesma conta**, senão o pagamento falha na confirmação.

Guarde as duas chaves num lugar seguro por enquanto. Vamos usá-las na Peça 4.

---

## 🗺️ Mapa das peças

Esta é a ordem em que vamos montar o projeto:

```text
Peça 1  → Criar o projeto Vite + React e limpar o template
Peça 2  → Estilos globais e o "molde" da página (PageLayout)
Peça 3  → O catálogo de produtos (src/data/products.js) e a formatação de dinheiro
Peça 4  → Variáveis de ambiente e o arquivo de configuração (stripeConfig.js)
Peça 5  → O carrinho (Cart.jsx) + o componente "pai" StripeCheckout (1ª versão)
Peça 6  → O servidor: api/_stripe.js (criar e consultar pagamentos)
Peça 7  → Ligando o servidor ao Vite (plugin no vite.config.js)
Peça 8  → O serviço do front-end (stripeService.js): o fetch para /api/stripe
Peça 9  → O formulário de pagamento (StripePayment.jsx) com o Payment Element
Peça 10 → Cartões de teste (TestCards.jsx) e aviso de chave ausente (KeyMissing.jsx)
Peça 11 → O recibo (PaymentResult.jsx) e a versão final do StripeCheckout
Peça 12 → Deploy na Vercel (api/stripe.js)
```

E esta é a árvore de pastas que você terá no final (a mesma do projeto pronto):

```text
StripeAPI/
├── api/
│   ├── _stripe.js          ← lógica do servidor (cria e consulta pagamentos)
│   └── stripe.js           ← Vercel Function (produção)
├── public/
│   └── pucminas-logo.png   ← favicon
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/
│   │   │   ├── PageLayout.jsx
│   │   │   └── PageLayout.css
│   │   └── StripeCheckout/
│   │       ├── StripeCheckout.jsx
│   │       ├── StripePayment.jsx
│   │       ├── Cart.jsx
│   │       ├── PaymentResult.jsx
│   │       ├── TestCards.jsx
│   │       ├── KeyMissing.jsx
│   │       ├── format.js
│   │       └── StripeCheckout.css
│   ├── config/stripeConfig.js
│   ├── data/products.js
│   ├── services/stripeService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local              ← suas chaves (NÃO vai para o GitHub)
├── index.html
├── package.json
└── vite.config.js
```

E este é o "desenho" do fluxo de pagamento que você vai construir. Volte aqui sempre que se perder:

```text
 Navegador (React)                    Servidor (/api/stripe)                Stripe
 ─────────────────                    ──────────────────────                ──────
 1. valida o cartão no formulário
 2. POST /api/stripe {items}  ──────▶ calcula o total com products.js
                                      cria o PaymentIntent ───────────────▶ ✔
                    ◀── clientSecret ◀───────────────────────────────────── 
 3. confirmPayment(clientSecret) ─────────────────────────────────────────▶ cobra o cartão
                    ◀──────────────────────────────────────── aprovado / recusado
 4. GET /api/stripe?id=pi_… ────────▶ pergunta à Stripe o status ─────────▶
                    ◀── { status, cartão, recibo } ◀────────────────────────
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end muito rápido. Ele te dá um servidor de desenvolvimento que recarrega a página sozinho a cada alteração.

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest StripeAPI -- --template react
cd StripeAPI
npm install
```

- `npm create vite@latest` baixa o criador de projetos do Vite.
- `StripeAPI` é o nome da pasta.
- `--template react` escolhe o modelo **React com JavaScript** (sem TypeScript).
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.

### 1.2 Instalando as dependências do projeto

```bash
npm install @stripe/stripe-js @stripe/react-stripe-js react-icons
```

| Pacote | Para que serve |
| --- | --- |
| `@stripe/stripe-js` | Carrega o **Stripe.js**, o script oficial da Stripe (ele sempre vem de `js.stripe.com`, por segurança). |
| `@stripe/react-stripe-js` | Componentes e hooks React prontos: `<Elements>`, `<PaymentElement>`, `useStripe`, `useElements`. |
| `react-icons` | Milhares de ícones como componentes React (inclusive o logo da Stripe, `SiStripe`). |

Abra o `package.json`. A parte de dependências deve ficar parecida com isto (as versões podem ser um pouco mais novas):

```json
"dependencies": {
  "@stripe/react-stripe-js": "^6.12.0",
  "@stripe/stripe-js": "^9.17.0",
  "react": "^19.3.0",
  "react-dom": "^19.3.0",
  "react-icons": "^5.7.0"
}
```

Confira também os **scripts**, que são os comandos que você vai usar:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

> 🤔 **Por que não instalamos o SDK `stripe` para Node?** Porque a API da Stripe é uma API REST comum. Dá para falar com ela usando só `fetch`, e assim você enxerga exatamente o que está sendo enviado. É ótimo para aprender.

### 1.3 Limpando o template

O Vite cria alguns arquivos de demonstração que não vamos usar. Apague:

- `src/App.css`
- `src/assets/react.svg`
- `public/vite.svg`

Agora coloque a logo da PUC Minas (um arquivo `pucminas-logo.png`) em **dois** lugares:

- `public/pucminas-logo.png` → vai virar o **favicon** (ícone da aba).
- `src/assets/images/pucminas-logo.png` → vai ser **importada** pelo React no cabeçalho.

> 🤔 **Por que dois lugares?** Tudo o que está em `public/` é servido "como está", no endereço `/nome-do-arquivo`. É o ideal para o favicon, que o `index.html` referencia direto. Já arquivos em `src/` são **importados** pelo JavaScript e o Vite cuida de otimizá-los e dar um nome único no build.

### 1.4 O `index.html`

Abra o `index.html` da raiz e deixe assim:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Stripe API - React</title>
```

- `lang="pt-BR"` avisa ao navegador (e aos leitores de tela) que a página é em português.
- O `link rel="icon"` aponta para a logo que está em `public/`.

Continue com a fonte **Montserrat** do Google Fonts e o corpo da página:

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

- `<div id="root">` é uma caixa vazia. **O React vai desenhar o app inteiro dentro dela.**
- O `<script type="module">` carrega o `main.jsx`, o ponto de partida do React.

### 1.5 O `main.jsx`: onde o React "liga"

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

- `createRoot(...)` pega a `div#root` e a transforma na "raiz" do React.
- `.render(<App />)` desenha o componente `App` lá dentro.
- `<StrictMode>` é um modo de desenvolvimento que roda algumas verificações extras (e, por isso, executa certos efeitos **duas vezes** no `npm run dev`. Não se assuste se vir um `console.log` duplicado).

### 1.6 Um `App.jsx` provisório

Antes de tudo, vamos ver o React funcionando. Substitua o conteúdo de `src/App.jsx` por:

```jsx
function App() {
  return <h1>Olá, Stripe!</h1>;
}

export default App;
```

> 📘 **Conceito: componente.** Um componente React é **uma função que devolve o que deve aparecer na tela**. Esse "HTML dentro do JavaScript" se chama **JSX**. Componentes são como peças de LEGO: você cria peças pequenas e encaixa umas nas outras. O nome sempre começa com letra **maiúscula** (`App`, `Cart`...).

Crie também um `src/index.css` vazio por enquanto (vamos preenchê-lo na próxima peça).

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver **"Olá, Stripe!"** e a logo da PUC na aba do navegador. Altere o texto, salve, e veja a página atualizar sozinha.

---

## Peça 2 — Estilos globais e o molde da página (PageLayout)

### 2.1 O `index.css`: reset e variáveis de cor

O `index.css` vale para a página inteira. Comece com um **reset** (zera margens que cada navegador coloca do seu jeito):

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
```

Em seguida, declare a paleta da PUC como **variáveis CSS** (custom properties). Assim, se um dia quiser trocar o azul, troca num lugar só:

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

  --success-background: #e8f5e9;
  --success-border: #a5d6a7;
  --success-text: #2e7d32;

  --warning-background: #fffbeb;
  --warning-border: #fde68a;
  --warning-text: #92400e;

  --radius: 12px;
}
```

Depois, estilize o `body` para centralizar o card na tela, com a fonte Montserrat e o fundo claro (`display: flex`, `justify-content: center`, `font-family: "Montserrat", ...`, `background: var(--background)`). O arquivo final tem cerca de 110 linhas; **consulte o `src/index.css` do repositório** para os detalhes visuais (estilos de links, foco, etc.). O que importa conceitualmente são as variáveis acima.

### 2.2 O componente `PageLayout`

Todo projeto desta série tem o mesmo "card" de página: uma faixa azul com a logo da PUC e a logo da API, um título, o conteúdo e um rodapé. Em vez de repetir isso, criamos **um componente reaproveitável**.

Crie `src/components/PageLayout/PageLayout.jsx` e comece pelos imports:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import "./PageLayout.css";
```

- Importar uma imagem devolve o **endereço** dela (uma string), pronto para usar no `src`.
- Importar um `.css` simplesmente aplica aquele CSS na página.

Agora a função do componente. Repare no que ela recebe entre `{ }`:

```jsx
const PageLayout = ({ icon: Icon, brand, title, description, children }) => (
  <div className="page-container">
    {/* conteúdo virá aqui */}
  </div>
);

export default PageLayout;
```

> 📘 **Conceito: props.** Props são os **parâmetros** de um componente, passados como atributos: `<PageLayout brand="Stripe API" title="..." />`. Dentro da função, você as recebe num objeto, e a desestruturação `{ brand, title }` já tira cada uma para uma variável.
>
> - `icon: Icon` **renomeia** a prop `icon` para `Icon` (com maiúscula). Isso porque vamos receber um **componente** de ícone e, em JSX, componentes precisam começar com maiúscula para o React não confundi-los com tags HTML.
> - `children` é uma prop especial: é **tudo o que você colocar entre a tag de abertura e de fechamento** (`<PageLayout> ...isto... </PageLayout>`).
>
> Em JSX, usa-se `className` no lugar de `class` (porque `class` é palavra reservada do JavaScript).

Agora preencha o miolo. Primeiro a faixa azul:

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

- `{pucLogo}`: as chaves `{ }` no JSX significam "aqui dentro é JavaScript".
- `{Icon && <Icon ... />}`: **renderização condicional**. Se `Icon` existir, desenha o ícone; se não, não desenha nada.
- `aria-hidden="true"` esconde elementos decorativos dos leitores de tela.

Depois, o título e o conteúdo:

```jsx
    <section className="page-intro">
      <span className="page-label">PUC MINAS</span>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">
      Projeto didático · PUC Minas · React + Vite
    </footer>
```

Crie `src/components/PageLayout/PageLayout.css` com as classes usadas acima: `.page-container`, `.page-hero`, `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. A ideia visual é: card branco com bordas arredondadas e sombra, largura máxima de ~1000px, e a faixa `.page-hero` com um degradê azul (`linear-gradient` entre `--brand-deep` e `--brand`). **Consulte o arquivo final no repositório** para os detalhes (são ~275 linhas, incluindo ajustes para celular com `@media`).

### 2.3 Usando o PageLayout no App

```jsx
import { SiStripe } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiStripe}
      brand="Stripe API"
      title="Pagamento com cartão"
      description="Um checkout de exemplo com a Stripe em modo de teste: escolha os itens, pague com um cartão de teste e veja o recibo. Nenhum valor é cobrado de verdade."
    >
      <p>O checkout vai aparecer aqui.</p>
    </PageLayout>
  );
}

export default App;
```

Repare: passamos `icon={SiStripe}` **sem** os sinais `< />`. Estamos entregando o componente em si (a "receita"), e quem decide desenhá-lo é o `PageLayout`.

### ✅ Checkpoint 2

Com o `npm run dev` rodando, você deve ver o card com a faixa azul, a logo da PUC, o logo da Stripe com o texto "Stripe API", o título "Pagamento com cartão", a descrição e o parágrafo provisório.

---

## Peça 3 — O catálogo de produtos e a formatação de dinheiro

### 3.1 A regra de ouro dos pagamentos

Antes de escrever o catálogo, entenda a decisão mais importante do projeto:

> 🤔 **Por que assim?** Tudo o que roda no navegador pode ser **alterado pelo usuário** (basta abrir o DevTools). Se o navegador dissesse ao servidor "cobre R$ 109,80", qualquer pessoa poderia trocar para "cobre R$ 0,01". Por isso, **o navegador só diz quais produtos e quantas unidades** (`{ id, quantity }`), e **o servidor calcula o preço**, consultando o catálogo.

Para não ter dois catálogos diferentes, vamos criar **um único arquivo** que será lido pelos **dois lados**: pelo React (para mostrar os preços) e pelo servidor (para cobrar). Por isso ele **não pode importar imagens, CSS ou JSX**, já que o servidor (Node) não saberia o que fazer com eles.

### 3.2 Criando `src/data/products.js`

Comece pelas constantes:

```js
// Moeda da cobrança (código ISO em minúsculas, como a Stripe espera)
export const CURRENCY = "brl";

// Quantidade máxima de cada item no carrinho
export const MAX_QUANTITY = 10;
```

Agora a lista de produtos. **Atenção aos preços:**

```js
// Preços em CENTAVOS (inteiros). R$ 49,90 → 4990
export const PRODUCTS = [
  {
    id: "semana-ti",
    name: "Inscrição na Semana de TI",
    description: "Três dias de palestras e oficinas no campus",
    price: 4990,
    icon: "ticket",
  },
  {
    id: "camiseta",
    name: "Camiseta Engenharia de Software",
    description: "Algodão, azul PUC, tamanhos P ao GG",
    price: 5990,
    icon: "shirt",
  },
  // ...
];
```

Complete com mais dois produtos: `caneca` ("Caneca PUC Minas", "Porcelana, 325 ml", `3490`, ícone `"coffee"`) e `adesivos` ("Kit de adesivos dev", "10 adesivos de linguagens e frameworks", `1200`, ícone `"sticker"`).

> 🤔 **Por que centavos?** Números com vírgula (float) em JavaScript têm erros de arredondamento: experimente `0.1 + 0.2` no console. A Stripe trabalha sempre na **menor unidade da moeda** (centavos), com números **inteiros**, e assim a conta sempre fecha.
>
> 🤔 **Por que `icon` é só um texto?** Porque o servidor também lê este arquivo e não consegue importar componentes React. O ícone de verdade será escolhido no `Cart.jsx` a partir desse nome.

O carrinho inicial, em formato `{ idDoProduto: quantidade }`:

```js
export const INITIAL_CART = { "semana-ti": 1, camiseta: 1 };
```

### 3.3 A função `buildOrder`: o coração do cálculo

Esta função recebe `[{ id, quantity }]`, **valida tudo** e devolve as linhas do pedido e o total. Vamos montá-la por partes:

```js
export function buildOrder(items) {
  if (!Array.isArray(items)) throw new Error("Os itens do pedido são inválidos.");

  const lines = [];
  for (const item of items) {
    const product = PRODUCTS.find((p) => p.id === item?.id);
    if (!product) throw new Error(`Produto "${item?.id}" não existe.`);
```

- `throw new Error(...)` interrompe a função e "lança" um erro, que quem chamou pode capturar com `try/catch`.
- `item?.id` (encadeamento opcional) não quebra se `item` for `null`.

Continue validando a quantidade:

```js
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QUANTITY) {
      throw new Error(`Quantidade inválida para "${product.name}".`);
    }
    if (quantity === 0) continue;
    if (lines.some((line) => line.product.id === product.id)) {
      throw new Error(`"${product.name}" apareceu duas vezes no pedido.`);
    }

    lines.push({ product, quantity, subtotal: product.price * quantity });
  }
```

E feche somando tudo com `reduce`:

```js
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);
  return { lines, total };
}
```

> 🤔 **Por que tantas validações?** Porque o servidor vai chamar esta função com dados que vieram da internet. Quantidade negativa, `1.5`, `9999`, produto repetido, id inexistente... um atacante tentaria tudo isso. Validar no servidor é obrigatório.

Por fim, um "conversor" do formato do carrinho para o formato que vai na requisição:

```js
// { "semana-ti": 1, camiseta: 2 } → [{ id: "semana-ti", quantity: 1 }, ...]
export const cartToItems = (cart) =>
  Object.entries(cart)
    .filter(([, quantity]) => quantity > 0)
    .map(([id, quantity]) => ({ id, quantity }));
```

`Object.entries` transforma um objeto em uma lista de pares `[chave, valor]`, que conseguimos filtrar e mapear.

### 3.4 Formatando dinheiro, data e bandeira: `format.js`

Crie `src/components/StripeCheckout/format.js`:

```js
// Centavos → "R$ 49,90"
export function formatMoney(cents, currency = "brl") {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}
```

O `Intl.NumberFormat` é nativo do JavaScript e já sabe que no Brasil se escreve `R$ 49,90` (vírgula nos centavos, ponto no milhar).

Mais duas funções, que vamos usar no recibo:

```js
// Timestamp da Stripe (segundos) → "11/10/2026, 14:32"
export function formatDate(seconds) {
  return new Date(seconds * 1000).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

// "visa" → "Visa", "amex" → "American Express"
const BRANDS = {
  amex: "American Express",
  mastercard: "Mastercard",
  visa: "Visa",
  elo: "Elo",
  // ...complete com diners, discover, jcb, unionpay
};
export const formatBrand = (brand) => BRANDS[brand] ?? brand ?? "Cartão";
```

> ⚠️ **Erro comum:** a Stripe manda datas em **segundos** desde 1970, mas o `Date` do JavaScript trabalha em **milissegundos**. Por isso o `* 1000`.

### ✅ Checkpoint 3

Teste rapidinho no `App.jsx` (depois apague):

```jsx
import { buildOrder } from "./data/products";
import { formatMoney } from "./components/StripeCheckout/format";
console.log(formatMoney(buildOrder([{ id: "camiseta", quantity: 2 }]).total));
```

No console do navegador (F12) deve aparecer **`R$ 119,80`**. Troque `quantity` para `11` e veja o erro "Quantidade inválida" aparecer.

---

## Peça 4 — Variáveis de ambiente e configuração

### 4.1 O que é uma variável de ambiente?

> 📘 **Conceito: variável de ambiente.** É um valor de configuração que fica **fora do código**, num arquivo `.env` ou no painel do servidor. Serve para coisas que mudam de máquina para máquina (como chaves de API) ou que **não podem ir para o GitHub** (segredos).

No Vite existe uma regra fundamental:

| Variável | Vai para o navegador? |
| --- | --- |
| Começa com `VITE_` (ex.: `VITE_STRIPE_PUBLISHABLE_KEY`) | **Sim**: o Vite a escreve dentro do JavaScript que o usuário baixa. |
| Não começa com `VITE_` (ex.: `STRIPE_SECRET_KEY`) | **Não**: só o servidor consegue ler. |

É exatamente o que queremos: a chave **publicável** pode ir para o navegador (ela só abre o formulário); a **secreta**, jamais.

### 4.2 Criando o `.env.example` e o `.env.local`

Crie na raiz um `.env.example`, que **vai** para o GitHub e serve de modelo, sem nenhum valor:

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# As duas chaves estão em https://dashboard.stripe.com/test/apikeys
# Use SEMPRE as chaves de TESTE (pk_test_ e sk_test_), e as duas da MESMA conta.

# Chave PUBLICÁVEL: vai para o navegador, por isso TEM o prefixo VITE_.
VITE_STRIPE_PUBLISHABLE_KEY=

# Chave SECRETA: SEM o prefixo VITE_. É lida só no servidor. Nunca suba para o GitHub.
STRIPE_SECRET_KEY=
```

Agora copie e preencha com as **suas** chaves:

```bash
cp .env.example .env.local
```

```properties
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_SUA_CHAVE_PUBLICAVEL_AQUI
STRIPE_SECRET_KEY=sk_test_SUA_CHAVE_SECRETA_AQUI
```

> ⚠️ **Erro comum:** esquecer de conferir o `.gitignore`. O template do Vite já ignora arquivos `*.local`, então o `.env.local` não vai para o GitHub. Abra o `.gitignore` e confirme que existe a linha `*.local`.
>
> ⚠️ **Erro comum 2:** alterar o `.env.local` com o servidor rodando e não ver diferença. O Vite só lê esse arquivo **ao iniciar**. Pare (`Ctrl+C`) e rode `npm run dev` de novo.

### 4.3 O arquivo de configuração `stripeConfig.js`

Em vez de espalhar `import.meta.env...` pelo código, centralizamos tudo num objeto. Crie `src/config/stripeConfig.js`:

```js
const STRIPE_CONFIG = {
  PUBLISHABLE_KEY: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,

  API_PATH: "/api/stripe",

  // Idioma do formulário e das mensagens de erro do cartão
  LOCALE: "pt-BR",

  // Nome da loja que aparece no resumo do pedido
  STORE_NAME: "Lojinha da PUC Minas",
```

- `import.meta.env.VITE_...` é como o Vite entrega as variáveis `VITE_` para o código do navegador.
- `API_PATH` é o endereço do nosso futuro servidor. Repare que ele é **relativo** (`/api/stripe`): o navegador vai chamar o **mesmo site**, sem problemas de CORS (explicamos na Peça 7).

Agora a **aparência** do formulário de cartão. Ele roda num `iframe` da Stripe, então o nosso CSS não chega lá; a Stripe oferece a *Appearance API* para isso:

```js
  APPEARANCE: {
    theme: "stripe",
    variables: {
      colorPrimary: "#005380",
      colorText: "#171717",
      colorTextSecondary: "#64748b",
      colorDanger: "#b91c1c",
      colorBackground: "#ffffff",
      fontFamily: "Montserrat, system-ui, sans-serif",
      fontSizeBase: "15px",
      borderRadius: "10px",
      spacingUnit: "4px",
    },
    rules: {
      ".Input": { borderColor: "#e2e8f0", boxShadow: "none" },
      ".Input:focus": { borderColor: "#005380", boxShadow: "0 0 0 3px rgba(0, 83, 128, 0.12)" },
      ".Label": { fontWeight: "500" },
    },
  },

  // A fonte Montserrat também dentro do iframe da Stripe
  FONTS: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap" }],
```

E os **cartões de teste** que vamos mostrar na tela (eles são públicos, estão na documentação da Stripe):

```js
  TEST_CARDS: [
    { number: "4242 4242 4242 4242", label: "Aprovado" },
    { number: "4000 0025 0000 3155", label: "Pede 3D Secure" },
    { number: "4000 0000 0000 9995", label: "Recusado: saldo insuficiente" },
    { number: "4000 0000 0000 0002", label: "Recusado pelo banco" },
  ],
};

export default STRIPE_CONFIG;
```

### ✅ Checkpoint 4

Coloque temporariamente no `App.jsx`:

```jsx
import STRIPE_CONFIG from "./config/stripeConfig";
console.log("Chave publicável carregada?", Boolean(STRIPE_CONFIG.PUBLISHABLE_KEY));
console.log("Secreta (deve ser undefined):", import.meta.env.STRIPE_SECRET_KEY);
```

Reinicie o `npm run dev`. No console deve aparecer `true` e `undefined`. Esse `undefined` é a **prova** de que a chave secreta não vazou para o navegador. Apague os `console.log` depois.

---

## Peça 5 — O carrinho e o componente pai (1ª versão)

### 5.1 O componente `Cart.jsx`

O carrinho é um componente "burro" (de apresentação): ele **recebe** o carrinho por props e **avisa** quando algo muda. Quem guarda os dados é o componente pai. Crie `src/components/StripeCheckout/Cart.jsx`:

```jsx
import { FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { LuCoffee, LuShirt, LuSticker, LuTicket } from "react-icons/lu";
import STRIPE_CONFIG from "../../config/stripeConfig";
import { MAX_QUANTITY, PRODUCTS } from "../../data/products";
import { formatMoney } from "./format";

// O catálogo guarda só o nome do ícone (ele também é lido pelo servidor)
const ICONS = { ticket: LuTicket, shirt: LuShirt, coffee: LuCoffee, sticker: LuSticker };
```

Aqui está o "tradutor" que mencionamos: o texto `"shirt"` do catálogo vira o componente `LuShirt`.

A assinatura do componente e a função que altera a quantidade:

```jsx
export default function Cart({ cart, total, currency, onChange, disabled }) {
  const setQuantity = (id, quantity) =>
    onChange({ ...cart, [id]: Math.min(MAX_QUANTITY, Math.max(0, quantity)) });
```

- `onChange` é uma **função recebida por prop**. É assim que um filho "conversa" com o pai: chamando uma função que o pai entregou.
- `{ ...cart, [id]: novaQuantidade }` cria um **objeto novo**, copiando o antigo (`...cart`) e trocando só a chave `id`. Em React **nunca alteramos o estado diretamente**: sempre criamos uma cópia nova (já já você entende por quê).
- `Math.min(MAX, Math.max(0, q))` "prende" a quantidade entre 0 e 10.

Agora o JSX. O cabeçalho:

```jsx
  return (
    <section className="sc-panel sc-cart" aria-labelledby="sc-cart-title">
      <header className="sc-panel-header">
        <h2 id="sc-cart-title">Seu pedido</h2>
        <span className="sc-panel-hint">{STRIPE_CONFIG.STORE_NAME}</span>
      </header>
```

A lista de produtos, usando `.map` para transformar cada produto num `<li>`:

```jsx
      <ul className="sc-products">
        {PRODUCTS.map((product) => {
          const Icon = ICONS[product.icon] ?? FiShoppingBag;
          const quantity = cart[product.id] ?? 0;

          return (
            <li key={product.id} className={quantity ? "sc-product in-cart" : "sc-product"}>
              <span className="sc-product-icon" aria-hidden="true">
                <Icon />
              </span>

              <div className="sc-product-info">
                <strong>{product.name}</strong>
                <span>{product.description}</span>
                <span className="sc-product-price">{formatMoney(product.price, currency)}</span>
              </div>

              {/* botão ou contador: próximo trecho */}
            </li>
          );
        })}
      </ul>
```

> ⚠️ **Erro comum:** esquecer o `key` ao usar `.map`. O React precisa de uma chave **única e estável** em cada item de uma lista para saber qual item mudou. Use o `id`, nunca o índice do array quando a lista pode mudar.

No lugar do comentário, mostre **"Adicionar"** se a quantidade for 0, ou um contador **– 1 +** se já estiver no carrinho (operador ternário `condição ? A : B`):

```jsx
              {quantity === 0 ? (
                <button
                  type="button"
                  className="sc-add"
                  onClick={() => setQuantity(product.id, 1)}
                  disabled={disabled}
                >
                  Adicionar
                </button>
              ) : (
                <div className="sc-stepper" role="group" aria-label={`Quantidade de ${product.name}`}>
                  <button
                    type="button"
                    onClick={() => setQuantity(product.id, quantity - 1)}
                    disabled={disabled}
                    aria-label={quantity === 1 ? "Remover do pedido" : "Diminuir quantidade"}
                  >
                    <FiMinus aria-hidden="true" />
                  </button>
                  <output aria-live="polite">{quantity}</output>
                  <button
                    type="button"
                    onClick={() => setQuantity(product.id, quantity + 1)}
                    disabled={disabled || quantity >= MAX_QUANTITY}
                    aria-label="Aumentar quantidade"
                  >
                    <FiPlus aria-hidden="true" />
                  </button>
                </div>
              )}
```

- `onClick={() => setQuantity(...)}`: passamos uma **função** (a seta `() =>`). Se escrevesse `onClick={setQuantity(...)}`, ela rodaria **na hora de desenhar**, não no clique.
- `aria-live="polite"` faz o leitor de tela anunciar a nova quantidade.

E o rodapé com o total:

```jsx
      <footer className="sc-total">
        <span>Total</span>
        <strong>{formatMoney(total, currency)}</strong>
      </footer>

      {total === 0 && <p className="sc-empty">Adicione pelo menos um item para pagar.</p>}
    </section>
  );
}
```

### 5.2 O componente pai `StripeCheckout.jsx` (1ª versão)

Este componente vai **guardar o estado** do checkout. Crie `src/components/StripeCheckout/StripeCheckout.jsx`:

```jsx
import { useMemo, useState } from "react";
import { buildOrder, cartToItems, CURRENCY, INITIAL_CART } from "../../data/products";
import Cart from "./Cart";
import "./StripeCheckout.css";

export default function StripeCheckout() {
  const [cart, setCart] = useState(INITIAL_CART);
```

> 📘 **Conceito: estado (`useState`).** Variáveis comuns "esquecem" seu valor toda vez que o componente é redesenhado. O **estado** é uma memória que o React guarda para o componente. `useState(valorInicial)` devolve um par:
> - `cart`: o valor atual;
> - `setCart`: a função para trocar o valor. **Ao chamá-la, o React redesenha o componente** com o novo valor.
>
> É por isso que criamos objetos novos em vez de alterar o antigo: o React compara "o objeto mudou?" para decidir se redesenha. Se você alterar o mesmo objeto, ele acha que nada mudou.

Agora o cálculo do total, usando **a mesma função que o servidor vai usar**:

```jsx
  const items = useMemo(() => cartToItems(cart), [cart]);
  const { total } = useMemo(() => buildOrder(items), [items]);
```

> 📘 **Conceito: `useMemo`.** Ele **memoriza** o resultado de um cálculo e só refaz quando algo da lista de dependências (`[cart]`) muda. Aqui, além de evitar contas repetidas, ele garante que `items` seja **o mesmo array** entre redesenhos enquanto o carrinho não muda. Isso vai ser importante quando passarmos `items` para o formulário de pagamento.

E o JSX, por enquanto só com o carrinho:

```jsx
  return (
    <div className="stripe-checkout">
      <Cart cart={cart} total={total} currency={CURRENCY} onChange={setCart} />
    </div>
  );
}
```

Repare: entregamos `setCart` como `onChange`. Quando o `Cart` chamar `onChange(novoCarrinho)`, ele está, na prática, chamando `setCart(novoCarrinho)`. O dado **desce** pelas props e o evento **sobe** pela função. Esse é o padrão de comunicação do React.

### 5.3 O CSS do checkout

Crie `src/components/StripeCheckout/StripeCheckout.css`. É um arquivo grande (~900 linhas, principalmente visual). O que é conceitualmente importante:

```css
.stripe-checkout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
  gap: 1.5rem;
}
```

Um **grid de duas colunas**: carrinho à esquerda, pagamento à direita. No fim do arquivo, um `@media (max-width: ...)` troca para uma coluna só no celular.

As demais classes que você vai precisar ao longo do tutorial são: `.sc-panel`, `.sc-panel-header`, `.sc-panel-hint`, `.sc-products`, `.sc-product` (e `.in-cart`), `.sc-product-icon`, `.sc-product-info`, `.sc-product-price`, `.sc-add`, `.sc-stepper`, `.sc-total`, `.sc-empty`, `.sc-test-badge`, `.sc-form`, `.sc-fields`, `.sc-field`, `.sc-error`, `.sc-pay`, `.sc-spin` (animação de girar), `.sc-powered`, `.sc-powered-brand`, `.sc-test-cards`, `.sc-chevron`, `.sc-copied`, `.sc-result` (com `.success`, `.warning`, `.error`), `.sc-result-icon`, `.sc-receipt`, `.sc-result-actions`, `.sc-link-button`, `.sc-key-missing`, `.sc-key-icon` e `.sc-checking`. **Consulte o arquivo final no repositório** e vá adicionando as classes conforme cada componente aparecer.

> 💡 Repare que o arquivo começa declarando variáveis próprias (`--sc-brand: var(--brand, #005380)`). O segundo valor é um **fallback**: se você copiar o componente para outro projeto sem o `index.css`, ele continua com as cores certas.

### 5.4 Encaixando no App

No `App.jsx`, troque o parágrafo provisório:

```jsx
import StripeCheckout from "./components/StripeCheckout/StripeCheckout";
// ...
    >
      <StripeCheckout />
    </PageLayout>
```

### ✅ Checkpoint 5

Na tela deve aparecer o painel **"Seu pedido"** com 4 produtos. A inscrição e a camiseta já vêm com quantidade 1, e o total mostra **R$ 109,80**. Clique em **+**, **–** e **Adicionar** e veja o total mudar na hora. Tente passar de 10 unidades: o botão **+** desativa.

---

## Peça 6 — O servidor: `api/_stripe.js`

Agora a peça mais importante. Precisamos de um **back-end**, porque é lá que a chave secreta vai morar.

> 🤔 **Por que precisamos de servidor se é "só React"?** Porque o React roda **no computador do usuário**. Qualquer coisa ali é visível. Para criar um pagamento, a Stripe exige a chave **secreta**, e ela só pode estar num lugar que o usuário não enxerga: um servidor.

Vamos escrever a lógica num arquivo só, `api/_stripe.js`, que será usado em dois lugares:
- no `npm run dev`, por um plugin do Vite (Peça 7);
- em produção, por uma função serverless da Vercel (Peça 12).

> 🤔 **Por que o nome começa com `_`?** Na Vercel, todo arquivo dentro de `api/` vira uma rota. Arquivos que começam com `_` são **ignorados** como rota. Assim, `_stripe.js` é só uma "biblioteca", e a rota pública será `api/stripe.js`.

Crie a pasta `api/` na **raiz** do projeto (fora do `src`) e o arquivo `api/_stripe.js`.

### 6.1 Imports e constantes

```js
import { buildOrder, CURRENCY } from "../src/data/products.js";

export const STRIPE_PATH = "/api/stripe";

const API = "https://api.stripe.com/v1";

const MAX_BODY = 8 * 1024; // bytes
const TIMEOUT_MS = 20_000;
const MIN_AMOUNT = 50; // a Stripe não aceita cobranças abaixo de R$ 0,50
```

Olhe a primeira linha: o servidor importa **o mesmo `products.js`** que o React usa. É aqui que a regra de ouro se cumpre.

> ⚠️ **Erro comum:** esquecer o `.js` no final do import. No navegador, o Vite adivinha a extensão; no Node (servidor), ela é **obrigatória**.

### 6.2 Respondendo em JSON

Duas funções auxiliares para responder ao navegador:

```js
function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

function sendError(res, status, error, message, retryAfter) {
  if (retryAfter) res.setHeader("Retry-After", String(retryAfter));
  sendJson(res, status, { error, message });
}
```

- `req` (*request*) é o pedido que chegou; `res` (*response*) é a resposta que vamos montar.
- O **status HTTP** diz como foi: `200` ok, `400` pedido inválido, `401` não autorizado, `404` não encontrado, `429` pedidos demais, `5xx` erro no servidor.
- Todo erro devolve um `error` (código curto, para o programa) e uma `message` (texto para a pessoa).
- `Cache-Control: no-store` impede que um pagamento fique "guardado" em cache.

### 6.3 Limite de pedidos por visitante (rate limit)

Para ninguém criar milhares de pagamentos em sequência, limitamos por IP:

```js
const LIMITS = [
  { windowMs: 60 * 1000, max: 10 },              // 10 por minuto
  { windowMs: 24 * 60 * 60 * 1000, max: 100 },  // 100 por dia
];

const requests = new Map(); // ip → [timestamps]

const ipOf = (req) =>
  String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() ||
  req.socket?.remoteAddress ||
  "desconhecido";
```

- Um `Map` guarda, para cada IP, a lista dos horários dos últimos pedidos.
- Na Vercel, o IP real do visitante vem no cabeçalho `x-forwarded-for`; localmente, em `req.socket.remoteAddress`.

A função que decide se o pedido pode seguir:

```js
// Registra o pedido e devolve quantos segundos esperar (0 = pode seguir)
function waitSeconds(ip, now = Date.now()) {
  const biggest = Math.max(...LIMITS.map((l) => l.windowMs));
  const recent = (requests.get(ip) ?? []).filter((t) => now - t < biggest);

  for (const { windowMs, max } of LIMITS) {
    const inWindow = recent.filter((t) => now - t < windowMs);
    if (inWindow.length >= max) {
      requests.set(ip, recent);
      return Math.ceil((inWindow[0] + windowMs - now) / 1000);
    }
  }
  recent.push(now);
  requests.set(ip, recent);
  return 0;
}
```

Leia com calma: ela joga fora horários antigos, conta quantos pedidos caem em cada janela e, se estourou, calcula quantos segundos faltam para o pedido mais antigo "sair" da janela.

> 🤔 **Limitação honesta:** em funções serverless, a memória pode ser reiniciada e várias cópias podem rodar em paralelo, então este limite é "melhor esforço". Em um sistema real, usaríamos um banco como Redis. Para um projeto didático, é suficiente e ensina a ideia.

### 6.4 Lendo o corpo do pedido

```js
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);

  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) throw new Error("too_large");
  }
  return JSON.parse(raw || "{}");
}
```

A Vercel já entrega o corpo pronto em `req.body`; o servidor do Vite não. Nesse caso, lemos o corpo **em pedaços** (`for await`) e paramos se passar de 8 KB (proteção contra pedidos gigantes).

> 📘 **Conceito: `async/await`.** Algumas operações demoram (rede, disco). Uma função `async` pode usar `await` para **esperar** o resultado sem travar o resto do programa. O código fica lido de cima para baixo, como se fosse síncrono. Uma função `async` sempre devolve uma **Promise** (uma "promessa" de valor futuro).

### 6.5 Falando com a API da Stripe

A Stripe recebe dados como **formulário** (`x-www-form-urlencoded`), não JSON. Objetos e listas usam colchetes: `metadata[itens]=...`, `payment_method_types[]=card`.

```js
async function stripeFetch(key, path, { method = "GET", params } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  // GET leva os parâmetros na URL; POST, no corpo
  const options = { method, headers: { Authorization: `Bearer ${key}` }, signal: controller.signal };
  let url = `${API}${path}`;
  if (method === "GET" && params) url += `?${params}`;
  if (method === "POST") {
    options.headers["Content-Type"] = "application/x-www-form-urlencoded";
    options.body = params;
  }
```

- `Authorization: Bearer sk_test_...` é **onde a chave secreta é usada**. Isso só acontece aqui, no servidor.
- O `AbortController` cancela o pedido se a Stripe demorar mais de 20 segundos.

Complete a função:

```js
  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } finally {
    clearTimeout(timeout);
  }
}
```

O `finally` roda **sempre** (deu certo ou errado) e desliga o cronômetro.

### 6.6 Traduzindo erros

Quando a Stripe responde com erro, traduzimos para mensagens úteis:

```js
function sendStripeError(res, status, data) {
  const err = data?.error ?? {};
  console.error("Stripe:", status, err.type, err.code, err.message);

  if (status === 401) {
    return sendError(res, 401, "invalid_key", "STRIPE_SECRET_KEY inválida. Confira a chave sk_test_ no .env.local.");
  }
  if (status === 404) {
    return sendError(res, 404, "not_found", "Pagamento não encontrado nesta conta Stripe.");
  }
  if (status === 429) {
    return sendError(res, 429, "rate_limited", "A Stripe recebeu pedidos demais. Tente de novo em instantes.", 5);
  }
  return sendError(res, 502, "stripe_error", err.message ?? `A Stripe respondeu HTTP ${status}.`);
}
```

E quando nem conseguimos falar com a Stripe (rede ou timeout):

```js
function sendFetchError(res, error) {
  if (error?.name === "AbortError") {
    return sendError(res, 504, "timeout", "A Stripe demorou demais para responder.");
  }
  console.error("Stripe:", error?.message ?? error);
  return sendError(res, 502, "network", "Não foi possível falar com a Stripe agora.");
}
```

### 6.7 POST: criando o pagamento (PaymentIntent)

> 📘 **Conceito: PaymentIntent.** É a "intenção de pagamento" na Stripe: um registro que diz "quero cobrar R$ X em reais". Ele nasce no servidor e devolve um **`client_secret`**, uma senha de uso único que permite ao navegador **confirmar aquele pagamento específico** (e só ele). O `client_secret` não dá acesso a mais nada na sua conta.

Comece a função aplicando o limite e lendo o corpo:

```js
async function createPayment(req, res, key) {
  const wait = waitSeconds(ipOf(req));
  if (wait > 0) {
    return sendError(res, 429, "rate_limited", "Muitos pagamentos seguidos. Espere um pouco.", wait);
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return sendError(res, 400, "bad_request", "JSON inválido.");
  }
```

Agora, o momento mais importante: **calcular o valor no servidor**:

```js
  let order;
  try {
    order = buildOrder(body?.items);
  } catch (error) {
    return sendError(res, 400, "invalid_order", error.message);
  }
  if (order.lines.length === 0) {
    return sendError(res, 400, "empty_order", "O carrinho está vazio.");
  }
  if (order.total < MIN_AMOUNT) {
    return sendError(res, 400, "amount_too_small", "O valor mínimo de um pagamento é R$ 0,50.");
  }
```

Prepare os dados do cliente (limitando o tamanho, porque vêm da internet) e um resumo do pedido:

```js
  const name = String(body?.customer?.name ?? "").trim().slice(0, 100);
  const email = String(body?.customer?.email ?? "").trim().slice(0, 200);
  const summary = order.lines.map((l) => `${l.quantity}x ${l.product.name}`).join(", ");
```

Monte os parâmetros no formato de formulário com `URLSearchParams`:

```js
  const params = new URLSearchParams();
  params.set("amount", String(order.total));
  params.set("currency", CURRENCY);
  params.append("payment_method_types[]", "card");
  params.set("description", `Pedido: ${summary}`.slice(0, 1000));
  if (email.includes("@")) params.set("receipt_email", email);
  params.set("metadata[itens]", summary.slice(0, 500));
  if (name) params.set("metadata[cliente]", name);
```

- `amount` é o total **calculado aqui**, em centavos.
- `payment_method_types[]=card` limita a cartão, para o formulário ficar igual em qualquer conta de teste.
- `metadata` são anotações livres que aparecem no painel da Stripe (ótimo lugar para guardar o id do pedido do seu banco de dados, no futuro).

Chame a Stripe e devolva só o necessário para o navegador:

```js
  let result;
  try {
    result = await stripeFetch(key, "/payment_intents", { method: "POST", params });
  } catch (error) {
    return sendFetchError(res, error);
  }
  if (!result.ok) return sendStripeError(res, result.status, result.data);

  const intent = result.data;
  return sendJson(res, 200, {
    id: intent.id,
    clientSecret: intent.client_secret, // o navegador usa para confirmar ESTE pagamento
    amount: intent.amount,
    currency: intent.currency,
  });
}
```

### 6.8 GET: consultando o pagamento

Depois que o navegador confirma o pagamento, ele **pergunta ao servidor** o resultado. Por quê? Porque **a fonte da verdade é a Stripe**, não o navegador (que poderia mentir "deu certo!").

```js
async function getPayment(req, res, key) {
  const id = new URL(req.url, "http://localhost").searchParams.get("id") ?? "";
  if (!/^pi_[A-Za-z0-9]{10,}$/.test(id)) {
    return sendError(res, 400, "bad_request", "Informe o id do pagamento (pi_…).");
  }

  // expand[]=latest_charge traz junto a cobrança: cartão usado e link do recibo
  const params = new URLSearchParams([["expand[]", "latest_charge"]]);
```

- A **expressão regular** `^pi_[A-Za-z0-9]{10,}$` garante que o id tem o formato de um PaymentIntent. Nunca coloque na URL de outra API algo que veio do usuário sem validar.
- `expand[]` pede à Stripe para "expandir" um campo que normalmente viria só como id.

Busque e devolva **só o necessário** para o recibo (sem e-mail ou nome do cliente):

```js
  let result;
  try {
    result = await stripeFetch(key, `/payment_intents/${id}`, { params });
  } catch (error) {
    return sendFetchError(res, error);
  }
  if (!result.ok) return sendStripeError(res, result.status, result.data);

  const intent = result.data;
  const charge = typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  const card = charge?.payment_method_details?.card;

  return sendJson(res, 200, {
    id: intent.id,
    status: intent.status, // succeeded | processing | requires_payment_method | ...
    amount: intent.amount,
    currency: intent.currency,
    description: intent.description,
    created: intent.created,
    livemode: intent.livemode,
    card: card ? { brand: card.brand, last4: card.last4 } : null,
    receiptUrl: charge?.receipt_url ?? null,
    error: intent.last_payment_error?.message ?? null,
  });
}
```

### 6.9 O "porteiro": `handleStripe`

Por fim, a função exportada, que recebe qualquer pedido para `/api/stripe` e decide o que fazer:

```js
export async function handleStripe(req, res, env = {}) {
  const key = String(env.STRIPE_SECRET_KEY ?? "").trim();
  if (!key) {
    return sendError(res, 503, "missing_key", "Configure a STRIPE_SECRET_KEY no .env.local ou na Vercel.");
  }

  // Projeto didático: só modo de teste.
  if (/^(sk|rk)_live_/.test(key)) {
    return sendError(res, 403, "live_key", "Use a chave de TESTE (sk_test_…). Este projeto não faz cobranças reais.");
  }

  if (req.method === "POST") return createPayment(req, res, key);
  if (req.method === "GET") return getPayment(req, res, key);

  res.setHeader("Allow", "GET, POST");
  return sendError(res, 405, "method_not_allowed", "Use GET ou POST.");
}
```

- `env` são as variáveis de ambiente, recebidas como **parâmetro**. Isso deixa a função reaproveitável: o Vite passa as do `.env.local`, a Vercel passa `process.env`.
- O bloqueio de chaves `live` é uma trava de segurança didática: este projeto **nunca** cobra de verdade.

### ✅ Checkpoint 6

Ainda não dá para testar pelo navegador (falta ligar no Vite), mas rode `npm run build`. Se não aparecer erro, a sintaxe está ok. Confira com calma se cada função foi escrita.

---

## Peça 7 — Ligando o servidor ao Vite

O `npm run dev` só serve arquivos do front-end. Para que `/api/stripe` funcione **localmente**, vamos ensinar o Vite a atender essa rota com um **plugin**.

> 📘 **Conceito: middleware.** É uma função que fica "no meio do caminho" de cada pedido HTTP. Ela olha o pedido e decide: "esse é comigo, eu respondo" ou "não é comigo, passa adiante" (chamando `next()`).

Abra `vite.config.js` e substitua o conteúdo. Primeiro os imports:

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { handleStripe, STRIPE_PATH } from "./api/_stripe.js";
```

Agora o plugin:

```js
function stripeApi(env) {
  const middleware = (req, res, next) => {
    if (new URL(req.url, "http://localhost").pathname !== STRIPE_PATH) return next();
    handleStripe(req, res, env).catch(next);
  };

  return {
    name: "stripe-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
```

- Se o caminho não for `/api/stripe`, o middleware chama `next()` e o Vite segue normalmente.
- `configureServer` vale para o `npm run dev`; `configurePreviewServer`, para o `npm run preview`.

> ⚠️ **Erro comum:** escrever `configureServer: (server) => server.middlewares.use(middleware)` (arrow function sem chaves). Ela **devolve** o resultado, e o Vite interpreta uma função devolvida como "rode isto depois". Use as chaves `{ }`, como acima.

E a configuração final:

```js
export default defineConfig(({ mode }) => {
  // Prefixo "" lê TODAS as variáveis do .env.local, inclusive as sem VITE_.
  // Isso não as expõe: para o navegador continuam indo só as VITE_*.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), stripeApi(env)],
  };
});
```

> 🤔 **Por que `loadEnv(..., "")`?** O `vite.config.js` roda **no Node** (servidor), não no navegador. Por padrão o `loadEnv` só lê as `VITE_*`; com o prefixo `""` ele lê todas, inclusive a `STRIPE_SECRET_KEY`. Ela é entregue ao `handleStripe` e nunca chega ao navegador.
>
> 📘 **Conceito: CORS.** Navegadores bloqueiam, por segurança, que um site chame **outro domínio** sem permissão explícita (isso se chama política de mesma origem, e a permissão se chama CORS). Como o nosso React chama `/api/stripe` **no mesmo endereço** (`localhost:5173`), não existe problema de CORS. E o navegador nunca fala direto com `api.stripe.com`: quem fala é o servidor.

### ✅ Checkpoint 7

Reinicie o `npm run dev`. Abra no navegador:

```
http://localhost:5173/api/stripe?id=teste
```

Você deve ver um JSON: `{"error":"bad_request","message":"Informe o id do pagamento (pi_…)."}`. Isso prova que **o seu servidor respondeu**! Se aparecer `missing_key`, confira o `.env.local` e reinicie.

Quer testar o POST pelo terminal (com o servidor rodando)?

```bash
curl -X POST http://localhost:5173/api/stripe \
  -H "Content-Type: application/json" \
  -d '{"items":[{"id":"caneca","quantity":2}]}'
```

A resposta deve trazer um `id` começando com `pi_` e `"amount":6980`. Abra [dashboard.stripe.com/test/payments](https://dashboard.stripe.com/test/payments): o pagamento aparece lá como "incompleto" (ainda não foi pago). Agora tente `"quantity": 50` e veja o erro de validação.

---

## Peça 8 — O serviço do front-end: `stripeService.js`

Componentes devem se preocupar com a **tela**. A conversa com o servidor fica numa camada separada, o **serviço**. Crie `src/services/stripeService.js`:

```js
import STRIPE_CONFIG from "../config/stripeConfig";

export class PaymentError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
```

Criamos um tipo de erro próprio que, além da mensagem, carrega o **código** que o servidor mandou (`missing_key`, `invalid_key`, `rate_limited`...).

A função genérica de requisição:

```js
async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new PaymentError("network", "Sem conexão com o servidor.");
  }
```

> 📘 **Conceito: `fetch`.** É a função nativa do navegador para fazer pedidos HTTP. Ela devolve uma Promise com a resposta. Atenção: o `fetch` **só dá erro (catch) quando a rede falha**. Uma resposta `400` ou `500` **não** cai no `catch`; você precisa checar `response.ok`.

Continue tratando um caso traiçoeiro:

```js
  // Sem a função (ex.: site estático sem /api), a rota devolve o index.html
  if ((response.headers.get("content-type") ?? "").includes("text/html")) {
    throw new PaymentError(
      "no_api",
      "A rota /api/stripe não existe aqui. Rode com npm run dev ou publique na Vercel."
    );
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new PaymentError(body.error ?? "error", body.message ?? `HTTP ${response.status}`);
  }
  return body;
}
```

> ⚠️ **Erro comum:** publicar o projeto num hospedeiro estático (como GitHub Pages). Lá não existe servidor: o pedido para `/api/stripe` recebe a página HTML de volta e o `response.json()` quebraria com uma mensagem confusa. Por isso detectamos o `text/html` e mostramos uma mensagem clara.

Agora as duas funções exportadas, uma para cada rota do servidor:

```js
export function createPayment(items, customer) {
  return request(STRIPE_CONFIG.API_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items, customer }),
  });
}

export function getPayment(id) {
  return request(`${STRIPE_CONFIG.API_PATH}?id=${encodeURIComponent(id)}`);
}
```

- Repare: **não enviamos preço nenhum**. Só `items` (`[{ id, quantity }]`) e `customer` (`{ name, email }`).
- `encodeURIComponent` protege a URL caso o id tenha caracteres especiais.

### ✅ Checkpoint 8

No console do navegador, com o site aberto, rode:

```js
const m = await import("/src/services/stripeService.js");
await m.createPayment([{ id: "adesivos", quantity: 1 }], { name: "Teste", email: "" });
```

Você deve ver um objeto com `id`, `clientSecret`, `amount: 1200` e `currency: "brl"`.

---

## Peça 9 — O formulário de pagamento: `StripePayment.jsx`

### 9.1 Como funciona o formulário da Stripe

A Stripe oferece o **Payment Element**: um formulário de cartão pronto (número, validade, CVC), que roda num **iframe** hospedado pela Stripe.

> 🤔 **Por que assim?** Os dados do cartão **nunca passam pelo seu código nem pelo seu servidor**. Eles vão direto do iframe para a Stripe. Isso é enorme em segurança: você não precisa se preocupar em guardar cartões (e não corre o risco de vazá-los).

Usaremos o fluxo **"deferred intent"** (intenção adiada): o formulário abre **antes** de existir um PaymentIntent. Só quando o usuário clica em **Pagar** é que o servidor cria o pagamento, já com o valor final do carrinho.

### 9.2 Carregando o Stripe.js

Crie `src/components/StripeCheckout/StripePayment.jsx`:

```jsx
import { useMemo, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { FiLoader, FiLock } from "react-icons/fi";
import { SiStripe } from "react-icons/si";
import STRIPE_CONFIG from "../../config/stripeConfig";
import { createPayment, getPayment } from "../../services/stripeService";
import { formatMoney } from "./format";
import TestCards from "./TestCards";

const stripePromise = STRIPE_CONFIG.PUBLISHABLE_KEY ? loadStripe(STRIPE_CONFIG.PUBLISHABLE_KEY) : null;

const MIN_AMOUNT = 50; // R$ 0,50, o mínimo que a Stripe aceita
```

> ⚠️ **Erro comum:** chamar `loadStripe` **dentro** do componente. Ele seria executado a cada redesenho, recarregando o Stripe.js várias vezes. Chame **uma vez, fora** do componente, como acima.

(O `TestCards` ainda não existe. Crie agora um arquivo `TestCards.jsx` provisório com `export default function TestCards() { return null; }` para não dar erro; vamos completá-lo na Peça 10.)

### 9.3 O componente externo: `StripePayment`

Ele monta o "provedor" `<Elements>`, que deixa a Stripe disponível para os componentes de dentro:

```jsx
export default function StripePayment({ items, amount, currency, onSuccess, onPayingChange }) {
  const options = useMemo(
    () => ({
      mode: "payment",
      amount: Math.max(amount, MIN_AMOUNT),
      currency,
      paymentMethodTypes: ["card"], // igual ao api/_stripe.js
      locale: STRIPE_CONFIG.LOCALE,
      appearance: STRIPE_CONFIG.APPEARANCE,
      fonts: STRIPE_CONFIG.FONTS,
    }),
    [amount, currency]
  );
```

- `mode: "payment"` + `amount` + `currency` é o que ativa o fluxo *deferred intent*.
- `Math.max(amount, MIN_AMOUNT)`: a Stripe não aceita abrir o formulário com valor abaixo do mínimo (por exemplo, com o carrinho vazio).
- O `useMemo` garante que o objeto `options` só muda quando o valor muda. Quando muda, a biblioteca atualiza o formulário **sem apagar o que já foi digitado**.

> ⚠️ **Erro comum:** `paymentMethodTypes` aqui e `payment_method_types[]` no servidor precisam bater. Se o formulário oferecer algo que o PaymentIntent não aceita, a confirmação falha.

O JSX do painel:

```jsx
  return (
    <section className="sc-panel sc-payment" aria-labelledby="sc-payment-title">
      <header className="sc-panel-header">
        <h2 id="sc-payment-title">Pagamento</h2>
        <span className="sc-test-badge">Modo de teste</span>
      </header>

      <Elements stripe={stripePromise} options={options}>
        <PaymentForm
          items={items}
          amount={amount}
          currency={currency}
          onSuccess={onSuccess}
          onPayingChange={onPayingChange}
        />
      </Elements>

      <TestCards />

      <p className="sc-powered">
        <FiLock aria-hidden="true" />
        Pagamento processado pela
        <span className="sc-powered-brand">
          <SiStripe aria-hidden="true" />
          Stripe
        </span>
      </p>
    </section>
  );
}
```

> 📘 **Conceito: Provider / Context.** O `<Elements>` é um **provedor**: ele "disponibiliza" a instância da Stripe para **qualquer componente dentro dele**, sem precisar passar por props. Os componentes de dentro pegam esse valor com os hooks `useStripe()` e `useElements()`. É por isso que o formulário precisa ser **outro componente** (`PaymentForm`), colocado dentro do `<Elements>`: os hooks só funcionam lá dentro.

### 9.4 O componente interno: `PaymentForm` (estados)

No mesmo arquivo, abaixo:

```jsx
function PaymentForm({ items, amount, currency, onSuccess, onPayingChange }) {
  const stripe = useStripe();
  const elements = useElements();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(false);
  const [paying, setPayingState] = useState(false);
  const [error, setError] = useState(null);

  const setPaying = (value) => {
    setPayingState(value);
    onPayingChange?.(value);
  };
```

- `stripe` e `elements` começam `null` enquanto o Stripe.js carrega.
- `ready` vira `true` quando o iframe do cartão terminar de carregar.
- `setPaying` atualiza o estado local **e** avisa o pai (para ele travar o carrinho durante o pagamento). O `?.()` só chama a função se ela tiver sido passada.

### 9.5 O envio: os 4 passos do pagamento

Esta é a função que roda ao clicar em **Pagar**. Compare com o desenho do "Mapa das peças":

```jsx
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements || paying) return;

    setPaying(true);
    setError(null);
```

`event.preventDefault()` impede o comportamento padrão do `<form>` (recarregar a página).

```jsx
    try {
      // 1. Valida o formulário do cartão (número, validade, CVC)
      const { error: formError } = await elements.submit();
      if (formError) throw formError;

      // 2. O servidor cria o pagamento com o valor calculado LÁ
      const { clientSecret } = await createPayment(items, { name, email });
```

```jsx
      // 3. O Stripe.js envia o cartão direto para a Stripe e confirma.
      //    Se o banco pedir 3D Secure, a janela de autenticação abre aqui.
      const { error: payError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}${window.location.pathname}`,
          payment_method_data: { billing_details: { name, email } },
        },
        redirect: "if_required",
      });
      if (payError) throw payError;
```

- `redirect: "if_required"`: com cartão, o pagamento é resolvido **na própria página** (inclusive o 3D Secure, numa janelinha). Só métodos que saem do site (banco, Pix etc.) redirecionariam para `return_url`.

```jsx
      // 4. Confere o resultado no servidor (a fonte da verdade é a Stripe)
      onSuccess?.(await getPayment(paymentIntent.id));
    } catch (err) {
      // Erros do cartão já vêm traduzidos pela Stripe ("Seu cartão foi recusado.")
      setError(err?.message ?? "Não foi possível concluir o pagamento.");
    } finally {
      setPaying(false);
    }
  };
```

> 🤔 **Por que um único `try/catch` para tudo?** Porque qualquer um dos passos pode falhar (formulário inválido, servidor fora, cartão recusado) e, em todos os casos, queremos o mesmo comportamento: mostrar a mensagem e liberar o botão. O `finally` garante que o botão volte ao normal.

### 9.6 O JSX do formulário

Primeiro, a regra de quando o botão pode ser clicado:

```jsx
  const canPay = stripe && ready && !paying && amount >= MIN_AMOUNT;
```

Agora os campos de nome e e-mail. São **inputs controlados**:

```jsx
  return (
    <form className="sc-form" onSubmit={handleSubmit}>
      <div className="sc-fields">
        <label className="sc-field">
          <span>Nome no cartão</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="cc-name"
            placeholder="Maria da Silva"
            required
            disabled={paying}
          />
        </label>

        {/* Faça o campo de E-mail igual: type="email", value={email},
            setEmail, autoComplete="email", placeholder="maria@email.com" */}
      </div>
```

> 📘 **Conceito: input controlado.** O valor do campo vem do **estado** (`value={name}`) e cada tecla atualiza o estado (`onChange`). Assim o React é "dono" do valor, e você sempre sabe o que está digitado.

Em seguida, o Payment Element (o iframe do cartão):

```jsx
      <PaymentElement
        options={{
          layout: "tabs",
          fields: { billingDetails: { name: "never", email: "never" } },
        }}
        onReady={() => setReady(true)}
        onLoadError={(event) =>
          setError(event.error?.message ?? "Não foi possível carregar o formulário da Stripe.")
        }
      />
```

- `billingDetails: { name: "never", email: "never" }` diz à Stripe para **não** pedir nome e e-mail, porque já temos os nossos campos (e os enviamos em `billing_details` no `confirmPayment`).

Por fim, a mensagem de erro e o botão:

```jsx
      {error && (
        <p className="sc-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="sc-pay" disabled={!canPay}>
        {paying ? (
          <>
            <FiLoader className="sc-spin" aria-hidden="true" />
            Processando…
          </>
        ) : (
          `Pagar ${formatMoney(amount, currency)}`
        )}
      </button>
    </form>
  );
}
```

O `<> ... </>` é um **Fragment**: agrupa elementos sem criar uma tag extra no HTML.

### 9.7 Encaixando no StripeCheckout

No `StripeCheckout.jsx`, adicione o estado `paying`, o import e o componente:

```jsx
import StripePayment from "./StripePayment";
// ...
  const [paying, setPaying] = useState(false);
// ...
    <div className="stripe-checkout">
      <Cart cart={cart} total={total} currency={CURRENCY} onChange={setCart} disabled={paying} />
      <StripePayment
        items={items}
        amount={total}
        currency={CURRENCY}
        onSuccess={(result) => console.log("Resultado:", result)}
        onPayingChange={setPaying}
      />
    </div>
```

### ✅ Checkpoint 9

Recarregue a página. À direita deve aparecer o painel **Pagamento** com o selo "Modo de teste", os campos de nome e e-mail e o formulário de cartão da Stripe. Preencha:

- Nome e e-mail quaisquer;
- Cartão `4242 4242 4242 4242`, validade `12/34`, CVC `123`.

Clique em **Pagar**. O botão mostra "Processando…" e, no console, aparece o objeto do resultado com `status: "succeeded"`. Confira no painel da Stripe: o pagamento está lá como **Bem-sucedido**, com os itens nos metadados! 🎉

Agora teste `4000 0000 0000 0002`: deve aparecer a mensagem vermelha "Seu cartão foi recusado." (traduzida pela própria Stripe).

---

## Peça 10 — Cartões de teste e aviso de chave ausente

### 10.1 `TestCards.jsx`: lista com botão de copiar

Substitua o `TestCards.jsx` provisório:

```jsx
import { useState } from "react";
import { FiCheck, FiChevronDown, FiCopy } from "react-icons/fi";
import STRIPE_CONFIG from "../../config/stripeConfig";

export default function TestCards() {
  const [copied, setCopied] = useState(null);

  const copy = async (number) => {
    try {
      await navigator.clipboard.writeText(number.replaceAll(" ", ""));
      setCopied(number);
      setTimeout(() => setCopied((current) => (current === number ? null : current)), 1500);
    } catch {
      // Sem permissão de área de transferência: o número continua visível para digitar
    }
  };
```

- `navigator.clipboard.writeText` copia para a área de transferência.
- `setCopied(number)` mostra o ícone de "copiado"; 1,5 s depois voltamos a `null`.
- `setCopied((current) => ...)` é a **forma funcional** do setter: recebe o valor **atual** do estado. Assim, se você copiou outro cartão nesse meio-tempo, não apagamos o ícone errado.

O JSX usa `<details>`/`<summary>`, um "acordeão" nativo do HTML (abre e fecha sem nenhum JavaScript):

```jsx
  return (
    <details className="sc-test-cards">
      <summary>
        Cartões de teste
        <FiChevronDown className="sc-chevron" aria-hidden="true" />
      </summary>

      <p>Use qualquer data futura, qualquer CVC e qualquer CEP.</p>

      <ul>
        {STRIPE_CONFIG.TEST_CARDS.map((card) => (
          <li key={card.number}>
            <button type="button" onClick={() => copy(card.number)} title="Copiar número">
              <code>{card.number}</code>
              {copied === card.number ? (
                <FiCheck className="sc-copied" aria-label="Copiado" />
              ) : (
                <FiCopy aria-hidden="true" />
              )}
            </button>
            <span>{card.label}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
```

### 10.2 `KeyMissing.jsx`: ajudando quem esqueceu a chave

Se alguém clonar o projeto e rodar sem o `.env.local`, em vez de um erro feio, mostramos um passo a passo. Crie `src/components/StripeCheckout/KeyMissing.jsx`:

```jsx
import { FiAlertTriangle, FiExternalLink } from "react-icons/fi";

export default function KeyMissing() {
  return (
    <div className="sc-key-missing" role="alert">
      <FiAlertTriangle className="sc-key-icon" aria-hidden="true" />
      <h3>Configure as chaves da Stripe</h3>
      <p>O pagamento precisa das duas chaves de teste da sua conta Stripe.</p>

      <ol>
        <li>
          Crie uma conta grátis em{" "}
          <a href="https://dashboard.stripe.com/register" target="_blank" rel="noopener noreferrer">
            stripe.com <FiExternalLink aria-hidden="true" />
          </a>{" "}
          (para testar não precisa ativar a conta nem informar dados bancários).
        </li>
        {/* complete com os outros 3 passos */}
      </ol>
    </div>
  );
}
```

Complete a lista `<ol>` com mais três `<li>`: (2) abrir as chaves de API de teste em `https://dashboard.stripe.com/test/apikeys` e copiar a `pk_test_` e a `sk_test_`; (3) criar o `.env.local` mostrando um `<pre>` com `{"VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...\nSTRIPE_SECRET_KEY=sk_test_..."}`; (4) parar e rodar de novo o `npm run dev`.

> 💡 `{" "}` força um espaço em JSX, que costuma "comer" espaços em quebras de linha. `rel="noopener noreferrer"` é uma boa prática de segurança em links com `target="_blank"`.

No `StripeCheckout.jsx`, antes do `return`:

```jsx
import STRIPE_CONFIG from "../../config/stripeConfig";
import KeyMissing from "./KeyMissing";
// ...
  if (!STRIPE_CONFIG.PUBLISHABLE_KEY) return <KeyMissing />;
```

> ⚠️ **Erro comum:** colocar esse `if` **antes** dos `useState`/`useMemo`. As **regras dos hooks** dizem que eles devem ser chamados sempre, na mesma ordem, em todo redesenho. Por isso, todos os hooks vêm primeiro, e os `return` antecipados depois.

### ✅ Checkpoint 10

Abra **Cartões de teste** e clique num número: o ícone vira um ✓ e o número (sem espaços) é copiado. Cole no campo do cartão.

Depois, renomeie temporariamente o `.env.local` para `.env.local.bak` e reinicie o `npm run dev`: o checkout dá lugar ao passo a passo **"Configure as chaves da Stripe"**. Volte o nome e reinicie.

---

## Peça 11 — O recibo e a versão final do StripeCheckout

### 11.1 `PaymentResult.jsx`

Esta tela mostra o resultado que **o servidor leu da Stripe**. Crie `src/components/StripeCheckout/PaymentResult.jsx`:

```jsx
import { FiAlertCircle, FiCheckCircle, FiClock, FiExternalLink, FiRotateCcw } from "react-icons/fi";
import { formatBrand, formatDate, formatMoney } from "./format";

// Como mostrar cada status do PaymentIntent
const STATUS = {
  succeeded: { icon: FiCheckCircle, tone: "success", title: "Pagamento aprovado" },
  processing: { icon: FiClock, tone: "warning", title: "Pagamento em processamento" },
};
const NOT_PAID = { icon: FiAlertCircle, tone: "error", title: "Pagamento não concluído" };
```

> 🤔 **Por que um objeto em vez de vários `if`?** Um "mapa" de status deixa o código mais limpo e fácil de estender: para tratar um novo status, basta adicionar uma linha. Qualquer status que não esteja no mapa cai em `NOT_PAID`.

O início do componente:

```jsx
export default function PaymentResult({ payment, onRestart }) {
  const { icon: Icon, tone, title } = STATUS[payment.status] ?? NOT_PAID;
  const testMode = payment.livemode === false;

  return (
    <div className={`sc-result ${tone}`} role="status">
      <Icon className="sc-result-icon" aria-hidden="true" />
      <h2>{title}</h2>

      {payment.status === "succeeded" && (
        <p>Nenhum valor foi cobrado de verdade: este pagamento foi feito no modo de teste da Stripe.</p>
      )}
      {payment.status === "processing" && (
        <p>A Stripe ainda está confirmando o pagamento. Consulte o status de novo em instantes.</p>
      )}
      {!STATUS[payment.status] && (
        <p>{payment.error ?? "O pagamento não foi finalizado. Tente de novo com outro cartão."}</p>
      )}
```

A classe dinâmica `` `sc-result ${tone}` `` (template string) muda a cor do card: verde, amarelo ou vermelho.

Agora os detalhes, numa **lista de definições** (`<dl>`, `<dt>` termo, `<dd>` valor):

```jsx
      {payment.id && (
        <dl className="sc-receipt">
          <div>
            <dt>Valor</dt>
            <dd>{formatMoney(payment.amount, payment.currency)}</dd>
          </div>
          {payment.card && (
            <div>
              <dt>Cartão</dt>
              <dd>
                {formatBrand(payment.card.brand)} terminado em {payment.card.last4}
              </dd>
            </div>
          )}
          {/* Data: formatDate(payment.created) */}
          {/* Itens: payment.description.replace(/^Pedido: /, "") */}
          <div>
            <dt>Código</dt>
            <dd>
              <code>{payment.id}</code>
            </dd>
          </div>
        </dl>
      )}
```

Complete os blocos de **Data** e **Itens** seguindo o mesmo padrão do Cartão (cada um só aparece se o campo existir).

E os botões de ação:

```jsx
      <div className="sc-result-actions">
        {payment.receiptUrl && (
          <a href={payment.receiptUrl} target="_blank" rel="noopener noreferrer" className="sc-link-button">
            Ver recibo da Stripe <FiExternalLink aria-hidden="true" />
          </a>
        )}
        {payment.id && (
          <a
            href={`https://dashboard.stripe.com/${testMode ? "test/" : ""}payments/${payment.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="sc-link-button"
          >
            Abrir no painel da Stripe <FiExternalLink aria-hidden="true" />
          </a>
        )}
        <button type="button" className="sc-pay" onClick={onRestart}>
          <FiRotateCcw aria-hidden="true" />
          Fazer outro pedido
        </button>
      </div>
    </div>
  );
}
```

### 11.2 A versão final do `StripeCheckout.jsx`

Agora vamos juntar tudo. Atualize os imports:

```jsx
import { useEffect, useMemo, useState } from "react";
import { FiLoader } from "react-icons/fi";
import STRIPE_CONFIG from "../../config/stripeConfig";
import { buildOrder, cartToItems, CURRENCY, INITIAL_CART } from "../../data/products";
import { getPayment } from "../../services/stripeService";
import Cart from "./Cart";
import KeyMissing from "./KeyMissing";
import PaymentResult from "./PaymentResult";
import StripePayment from "./StripePayment";
import "./StripeCheckout.css";
```

Fora do componente, uma função que lê um parâmetro da URL:

```jsx
// Se o visitante voltou de um pagamento que saiu do site (Pix, boleto, banco...),
// a Stripe devolve ?payment_intent=pi_… na URL (ver return_url em StripePayment.jsx).
const returnedPaymentId = () => new URLSearchParams(window.location.search).get("payment_intent");
```

O componente recebe agora a prop `onPaymentSuccess` e ganha mais estados:

```jsx
export default function StripeCheckout({ onPaymentSuccess }) {
  const [cart, setCart] = useState(INITIAL_CART);
  const [paying, setPaying] = useState(false);
  const [payment, setPayment] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(returnedPaymentId()));

  const items = useMemo(() => cartToItems(cart), [cart]);
  const { total } = useMemo(() => buildOrder(items), [items]);
```

- `payment`: o resultado do pagamento. Enquanto for `null`, mostramos o checkout; quando tiver valor, o recibo.
- `checking`: começa `true` se a URL tiver `?payment_intent=`. Repare em `useState(() => ...)`: passar uma **função** faz o React calculá-la só na primeira vez (inicialização preguiçosa).

Agora, o efeito que confere o pagamento quando o visitante volta de um redirecionamento:

```jsx
  useEffect(() => {
    const id = returnedPaymentId();
    if (!id) return;

    // Limpa a URL (um F5 não mostra o recibo de novo)
    window.history.replaceState(null, "", window.location.pathname);
    getPayment(id)
      .then(setPayment)
      .catch((error) => setPayment({ status: "error", error: error.message }))
      .finally(() => setChecking(false));
  }, []);
```

> 📘 **Conceito: `useEffect`.** Serve para rodar **efeitos colaterais**: coisas que não são "desenhar a tela", como buscar dados, mexer na URL, usar `setTimeout`. Ele roda **depois** que o componente aparece na tela. O segundo argumento (`[]`) é a lista de dependências: vazia significa **"rode só uma vez, quando o componente aparecer"**.
>
> 🤔 Hoje, com só cartão, esse caminho quase nunca acontece. Mas ele deixa o componente pronto para Pix/boleto (veja os Desafios).

As funções de sucesso e de recomeçar:

```jsx
  const handleSuccess = (result) => {
    setPayment(result);
    if (result.status === "succeeded") onPaymentSuccess?.(result);
  };

  const restart = () => {
    setPayment(null);
    setCart(INITIAL_CART);
  };
```

E a decisão do que desenhar, com **retornos antecipados** (depois de todos os hooks):

```jsx
  if (!STRIPE_CONFIG.PUBLISHABLE_KEY) return <KeyMissing />;

  if (checking) {
    return (
      <p className="sc-checking" role="status">
        <FiLoader className="sc-spin" aria-hidden="true" />
        Conferindo o pagamento…
      </p>
    );
  }

  if (payment) return <PaymentResult payment={payment} onRestart={restart} />;

  return (
    <div className="stripe-checkout">
      <Cart cart={cart} total={total} currency={CURRENCY} onChange={setCart} disabled={paying} />
      <StripePayment
        items={items}
        amount={total}
        currency={CURRENCY}
        onSuccess={handleSuccess}
        onPayingChange={setPaying}
      />
    </div>
  );
}
```

### 11.3 O `App.jsx` final

```jsx
import { SiStripe } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";
import StripeCheckout from "./components/StripeCheckout/StripeCheckout";

function App() {
  return (
    <PageLayout
      icon={SiStripe}
      brand="Stripe API"
      title="Pagamento com cartão"
      description="Um checkout de exemplo com a Stripe em modo de teste: escolha os itens, pague com um cartão de teste e veja o recibo. Nenhum valor é cobrado de verdade."
    >
      <StripeCheckout
        onPaymentSuccess={(payment) => console.log("Pagamento aprovado:", payment.id)}
      />
    </PageLayout>
  );
}

export default App;
```

> 🤔 **Para que serve o `onPaymentSuccess`?** É o "gancho" para o seu sistema: num projeto real, é aqui que você salvaria o pedido no banco de dados. O componente de checkout não precisa saber o que você vai fazer; ele só avisa.

### ✅ Checkpoint 11

Pague com `4242 4242 4242 4242`. A tela troca para o card verde **"Pagamento aprovado"**, com valor, "Visa terminado em 4242", data, itens e o código `pi_...`. Clique em **Ver recibo da Stripe** e **Abrir no painel da Stripe**. Clique em **Fazer outro pedido** e o carrinho volta ao inicial.

Teste `4000 0025 0000 3155`: abre a janela de **3D Secure**; clique em *Complete* e o pagamento é aprovado.

---

## Peça 12 — Deploy na Vercel

### 12.1 A função serverless `api/stripe.js`

> 📘 **Conceito: função serverless.** Em vez de manter um servidor ligado 24h, você escreve **uma função** e a plataforma (Vercel) a executa **só quando chega um pedido**. Na Vercel, cada arquivo em `api/` vira uma rota: `api/stripe.js` responde em `/api/stripe`.

Crie `api/stripe.js`. Ele é minúsculo, porque toda a lógica já está no `_stripe.js`:

```js
// Vercel Function: /api/stripe
//   POST { items, customer } → cria o pagamento (PaymentIntent)
//   GET  ?id=pi_…            → consulta o pagamento
import { handleStripe } from "./_stripe.js";

export default function handler(req, res) {
  return handleStripe(req, res, process.env);
}
```

Em produção, as variáveis vêm de `process.env`, preenchido pelo painel da Vercel.

> 🤔 **Por que assim?** Essa é a vantagem de ter separado a lógica em `_stripe.js` e recebido `env` como parâmetro: **o mesmo código** roda no `npm run dev` (via plugin do Vite) e na Vercel. Você testa localmente exatamente o que vai para produção.

### 12.2 Publicando

1. Suba o projeto para um repositório no GitHub (confira antes que o `.env.local` **não** está entre os arquivos: `git status` não deve listá-lo).
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. O preset **Vite** é detectado sozinho.
3. Abra **Environment Variables** e cadastre:

   | Key | Value |
   | --- | --- |
   | `VITE_STRIPE_PUBLISHABLE_KEY` | sua `pk_test_...` |
   | `STRIPE_SECRET_KEY` | sua `sk_test_...` |

4. Clique em **Deploy**.

> ⚠️ **Erro comum:** alterar a `VITE_STRIPE_PUBLISHABLE_KEY` depois do deploy e não ver efeito. Variáveis `VITE_` são escritas **dentro do JavaScript no momento do build**. Depois de mudar, vá em **Deployments → ⋯ → Redeploy**. (A `STRIPE_SECRET_KEY` é lida a cada execução da função, mas por garantia faça o redeploy também.)

### ✅ Checkpoint 12

Abra a URL `https://seu-projeto.vercel.app`, faça um pagamento com `4242...` e veja o recibo. Abra também `https://seu-projeto.vercel.app/api/stripe?id=x` e confirme que aparece o JSON de `bad_request`: sua função serverless está no ar.

---

## 🧪 Teste final / checklist

Marque cada item:

- [ ] `npm run dev` abre o card com a faixa azul, logo da PUC e logo da Stripe.
- [ ] O carrinho começa com Inscrição + Camiseta e total **R$ 109,80**.
- [ ] **+**, **–** e **Adicionar** mudam o total; o **+** trava em 10 unidades.
- [ ] Com o carrinho vazio, aparece "Adicione pelo menos um item" e o botão **Pagar** fica desativado.
- [ ] Cartão `4242 4242 4242 4242` → recibo verde com bandeira, final do cartão, data, itens e código.
- [ ] Cartão `4000 0025 0000 3155` → janela 3D Secure → aprovado.
- [ ] Cartões `...9995` e `...0002` → mensagem de recusa em português.
- [ ] O pagamento aparece em [dashboard.stripe.com/test/payments](https://dashboard.stripe.com/test/payments) com os metadados.
- [ ] Sem o `.env.local`, aparece o passo a passo "Configure as chaves da Stripe".
- [ ] O teste do Checkpoint 4 mostra `import.meta.env.STRIPE_SECRET_KEY` como `undefined` no navegador.
- [ ] O `curl` com `"quantity": 50` devolve `invalid_order`.
- [ ] O `.env.local` **não** está no GitHub.
- [ ] O deploy na Vercel funciona com as duas variáveis cadastradas.

---

## 🚀 Desafios para ir além

1. **Seu próprio catálogo:** troque os produtos de `products.js` por itens de um projeto seu (ingressos, planos, doações). Adicione um novo ícone no mapa `ICONS` do `Cart.jsx`.
2. **Cupom de desconto:** crie um campo de cupom. Atenção à regra de ouro: o navegador só envia o **código** do cupom; quem valida e aplica o desconto é o `buildOrder` no servidor.
3. **Pix e boleto:** troque `payment_method_types[]=card` por `automatic_payment_methods[enabled]=true` no `api/_stripe.js`, remova o `paymentMethodTypes` do `StripePayment.jsx` e ative os métodos em [dashboard.stripe.com/test/settings/payment_methods](https://dashboard.stripe.com/test/settings/payment_methods). Observe o `useEffect` de retorno (`?payment_intent=`) entrar em ação.
4. **Webhooks:** a tela pode ser fechada antes do recibo aparecer. Pesquise o evento `payment_intent.succeeded` em [docs.stripe.com/webhooks](https://docs.stripe.com/webhooks), crie uma rota `api/webhook.js` e teste com a [Stripe CLI](https://docs.stripe.com/stripe-cli) (`stripe listen`).
5. **Histórico de pedidos:** salve cada pagamento aprovado (via `onPaymentSuccess`) no `localStorage` e mostre uma lista "Meus pedidos".
6. **Tema escuro:** use `@media (prefers-color-scheme: dark)` para trocar as variáveis CSS e ajuste o `APPEARANCE` da Stripe (dica: `theme: "night"`).

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve JSX; uma peça de LEGO da interface. |
| **JSX** | Sintaxe parecida com HTML dentro do JavaScript. |
| **Props** | Parâmetros passados de um componente pai para um filho. |
| **Estado (`useState`)** | Memória do componente; ao mudar, a tela é redesenhada. |
| **`useEffect`** | Roda efeitos colaterais (buscar dados, mexer na URL) depois de desenhar. |
| **`useMemo`** | Memoriza um cálculo até suas dependências mudarem. |
| **Provider / Context** | Componente que disponibiliza um valor para todos os componentes de dentro (ex.: `<Elements>`). |
| **Variável de ambiente** | Configuração fora do código; `VITE_*` vai para o navegador, o resto não. |
| **`fetch` / `async-await`** | Fazer pedidos HTTP e esperar a resposta de forma legível. |
| **Middleware** | Função no meio do caminho de um pedido HTTP que decide responder ou passar adiante. |
| **Função serverless** | Função executada sob demanda pela plataforma, sem servidor ligado o tempo todo. |
| **CORS** | Regra do navegador que controla chamadas entre domínios diferentes. |
| **PaymentIntent** | Registro da Stripe que representa uma cobrança, do início ao fim. |
| **client secret** | Senha de uso único que deixa o navegador confirmar **um** PaymentIntent. |
| **3D Secure** | Autenticação extra pedida pelo banco do cartão. |

**Documentação oficial:**

- React: [react.dev/learn](https://react.dev/learn)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · variáveis de ambiente: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode)
- Stripe: aceitar um pagamento [docs.stripe.com/payments/accept-a-payment-deferred](https://docs.stripe.com/payments/accept-a-payment-deferred) · Payment Element [docs.stripe.com/payments/payment-element](https://docs.stripe.com/payments/payment-element) · Appearance API [docs.stripe.com/elements/appearance-api](https://docs.stripe.com/elements/appearance-api) · cartões de teste [docs.stripe.com/testing](https://docs.stripe.com/testing) · ciclo de vida do PaymentIntent [docs.stripe.com/payments/paymentintents/lifecycle](https://docs.stripe.com/payments/paymentintents/lifecycle)
- React Stripe.js: [docs.stripe.com/sdks/stripejs-react](https://docs.stripe.com/sdks/stripejs-react)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions)
- React Icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- MDN, `fetch`: [developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API)

Parabéns! 🎉 Você encaixou todas as peças e construiu um checkout completo, seguro e pronto para ser adaptado aos seus próprios projetos.
