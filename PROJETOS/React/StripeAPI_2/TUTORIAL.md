# 🧱 Tutorial: construindo o StripeAPI_2 passo a passo

> Você vai construir, do zero, um **checkout de verdade com a Stripe**, em **modo de teste**: o visitante escolhe itens de uma lojinha fictícia, **tira um cartão de teste de uma carteira animada**, paga e vê o **recibo**. Nenhum dinheiro de verdade é movimentado.

Este tutorial funciona como uma caixa de **peças de LEGO**: você começa com a mesa vazia e encaixa **uma peça por vez**. Cada peça termina com um ✅ **Checkpoint** para você conferir se ela ficou firme antes de seguir. No final, a sua construção será igual ao projeto do repositório.

> 💡 **Combinado:** digite o código você mesmo. Se travar, compare com o arquivo final do repositório, mas só depois de tentar.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** e organizar em **componentes**, **props** e **estado** (`useState`).
- Montar um **carrinho** com quantidades e total calculado (`useMemo`).
- A **regra de ouro dos pagamentos**: o preço é calculado no **servidor**, nunca no navegador.
- A diferença entre **chave publicável** (`pk_test_`, pode ir ao navegador) e **chave secreta** (`sk_test_`, só no servidor).
- Criar uma rota de servidor `/api/stripe` que funciona no `npm run dev` (**plugin do Vite**) e na **Vercel** (função serverless), com o mesmo código.
- Chamar a **API REST da Stripe** com `fetch` puro (sem SDK): criar e consultar um **PaymentIntent**.
- Usar o **Payment Element** oficial (`@stripe/react-stripe-js`) com o fluxo *deferred intent* e **3D Secure**.
- Proteger a rota com **validação**, **limite por IP** e **timeout**.
- Criar um efeito visual caprichado (a **carteira**) com camadas, `z-index` e **variáveis CSS calculadas**.
- Publicar na **Vercel** com **variáveis de ambiente**.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | roda o Vite | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **Editor** (VS Code) | escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Conta grátis na Stripe** | é quem processa o pagamento | [dashboard.stripe.com/register](https://dashboard.stripe.com/register) — para **testar** não precisa ativar a conta nem informar dados bancários |
| **Chaves de teste** (`pk_test_` e `sk_test_`) | identificam a sua conta | você pega na **Peça 5** |
| **Conta na Vercel** (opcional) | publicar | [vercel.com](https://vercel.com) |

Você precisa saber HTML, CSS e JavaScript básico. React a gente aprende no caminho.

---

## 🗺️ Mapa das peças

```text
Peça 1  — Projeto Vite + React do zero (limpeza, dependências, fonte, imagens)
Peça 2  — Estilos globais e PageLayout (a moldura da página)
Peça 3  — O catálogo: src/data/products.js (usado no navegador E no servidor)
Peça 4  — format.js e o carrinho (Cart.jsx) com estado
Peça 5  — Chaves da Stripe, .env.local e stripeConfig.js
Peça 6  — O servidor: api/_stripe.js (criar e consultar pagamentos)
Peça 7  — Plugin do Vite + Vercel Function (a rota /api/stripe)
Peça 8  — stripeService.js: o front conversando com /api/stripe
Peça 9  — StripePayment.jsx: o formulário oficial da Stripe
Peça 10 — PaymentResult.jsx e KeyMissing.jsx
Peça 11 — StripeCheckout.jsx: juntando tudo
Peça 12 — A carteira: Wallet.jsx + Wallet.css
Peça 13 — TestWallet.jsx: cartões de teste que saem da carteira
Peça 14 — StripeCheckout.css: o acabamento
Peça 15 — Deploy na Vercel
```

Árvore final:

```text
StripeAPI_2/
├── api/
│   ├── _stripe.js            ← lógica do servidor
│   └── stripe.js             ← Vercel Function: GET e POST /api/stripe
├── public/pucminas-logo.png
├── src/
│   ├── assets/images/        ← pucminas-logo.png, carteira_corpo.png, carteira_bolso.png
│   ├── components/
│   │   ├── PageLayout/       ← PageLayout.jsx + .css
│   │   ├── Wallet/           ← Wallet.jsx + Wallet.css
│   │   └── StripeCheckout/
│   │       ├── StripeCheckout.jsx
│   │       ├── StripePayment.jsx
│   │       ├── Cart.jsx
│   │       ├── TestWallet.jsx
│   │       ├── PaymentResult.jsx
│   │       ├── KeyMissing.jsx
│   │       ├── format.js
│   │       └── StripeCheckout.css
│   ├── data/products.js
│   ├── config/stripeConfig.js
│   ├── services/stripeService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .env.local                ← SUAS chaves (nunca vai para o GitHub)
├── index.html
├── package.json
└── vite.config.js
```

O fluxo de um pagamento, que vamos construir peça por peça:

```text
 Navegador                          Seu servidor (/api/stripe)                 Stripe
 1. valida o cartão (elements.submit)
 2. POST { items, customer } ──────▶ calcula o total com products.js
                                     POST /v1/payment_intents ───────────────▶ cria o pagamento
                  ◀── clientSecret ◀───────────────────────────────────────── client_secret
 3. stripe.confirmPayment ──────────────────────────────────────────────────▶ cobra o cartão (3D Secure?)
 4. GET ?id=pi_… ──────────────────▶ GET /v1/payment_intents/pi_… ──────────▶ status + recibo
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Esqueleto com o Vite

```bash
npm create vite@latest StripeAPI_2 -- --template react
cd StripeAPI_2
npm install
```

- `npm create vite@latest` cria um projeto novo com o **Vite** (ferramenta que roda o servidor de desenvolvimento e gera o build).
- `--template react` = React com JavaScript.
- `npm install` baixa as dependências para `node_modules/`.

No `package.json`, troque o `"name"` para `"stripe-api"`. Os scripts:

| Script | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento em `http://localhost:5173` |
| `npm run build` | build de produção em `dist/` |
| `npm run preview` | serve o `dist/` para teste |
| `npm run lint` | procura erros comuns (oxlint, padrão do template atual) |

### 1.2 Dependências

```bash
npm install @stripe/stripe-js @stripe/react-stripe-js react-icons
```

| Pacote | Para que serve |
| --- | --- |
| `react`, `react-dom` | (já vieram) a biblioteca de interface e a ponte com o navegador |
| `@stripe/stripe-js` | carrega o **Stripe.js**, o script oficial da Stripe (sempre de `js.stripe.com`, por segurança) |
| `@stripe/react-stripe-js` | componentes React prontos: `<Elements>`, `<PaymentElement>` e os hooks `useStripe`/`useElements` |
| `react-icons` | ícones como componentes (logo da Stripe, ícones de produtos, setas...) |

Versões principais do projeto final: `react ^19.3`, `@stripe/stripe-js ^9.17`, `@stripe/react-stripe-js ^6.12`, `react-icons ^5.7`, `vite ^8.3`.

> 🤔 **E no servidor, não precisa do pacote `stripe`?** Não! A API da Stripe é REST: dá para chamá-la com `fetch`. Assim você **vê** exatamente o que é enviado, e aprende como uma API de pagamento funciona por dentro.

### 1.3 Limpeza e imagens

1. Apague `src/App.css`, o conteúdo de `src/assets/` e `public/vite.svg`.
2. Crie `src/assets/images/` com três imagens do repositório: `pucminas-logo.png`, `carteira_corpo.png` e `carteira_bolso.png`.
3. Copie `pucminas-logo.png` também para `public/` (ícone da aba).

### 1.4 `index.html` e `main.jsx`

No `index.html`: `lang="pt-BR"`, favicon `/pucminas-logo.png`, título `Stripe API - React` e a fonte **Montserrat** do Google Fonts (pesos 400, 500, 600 e 700), com os dois `<link rel="preconnect">`. O `<body>` só tem `<div id="root"></div>` e o `<script type="module" src="/src/main.jsx">`.

O `src/main.jsx`:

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

- `createRoot(...).render(<App />)`: o React assume a `div#root` e desenha o `App` dentro dela.
- `<StrictMode>`: modo "fiscal" do desenvolvimento, que roda alguns efeitos duas vezes para achar bugs.

E um `App.jsx` provisório:

```jsx
function App() {
  return <h1>Olá, Stripe!</h1>;
}

export default App;
```

> 🧠 **Conceito: componente.** Uma função que devolve um pedaço de tela escrito em **JSX** (HTML dentro do JS). O nome começa com maiúscula e `class` vira `className`.

### ✅ Checkpoint 1

Crie um `src/index.css` vazio e rode `npm run dev`. Em `http://localhost:5173` aparece **"Olá, Stripe!"**.

---

## Peça 2 — Estilos globais e `PageLayout`

### 2.1 `index.css`

Três blocos (o arquivo é igual ao dos outros projetos da disciplina, como o CanvasAPI):

- **Reset**: `* { margin: 0; padding: 0; box-sizing: border-box; }`.
- **Variáveis** em `:root`: `--brand: #005380`, `--brand-deep: #00334f`, `--brand-mid`, `--brand-soft`, `--background`, `--foreground`, `--muted`, `--border`, `--surface`, `--surface-muted`, as cores de mensagem (`--error-*`, `--success-*`, `--warning-*`) e `--radius: 12px`.
- **Body**: fonte Montserrat, `display: flex` centralizando, `padding: 2rem`, fundo com dois `radial-gradient` azuis suaves; e `input, button, select, textarea { font-family: inherit; }`.

> 🤔 **Por que variáveis CSS?** Troca-se a cor da marca em **um** lugar e o site todo acompanha. E os componentes podem usá-las com um valor de reserva (`var(--brand, #005380)`), funcionando até em outros projetos.

### 2.2 `PageLayout`: a moldura

Crie `src/components/PageLayout/PageLayout.jsx`:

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
```

> 🧠 **Conceito: props.** São os parâmetros do componente, passados como atributos: `<PageLayout brand="Stripe API" />`. Aqui desestruturamos já na assinatura.
>
> - `icon: Icon` renomeia para maiúscula, porque o JSX só trata como componente o que começa com maiúscula.
> - `children` é tudo que fica **entre** `<PageLayout>` e `</PageLayout>`.
> - `{Icon && <Icon />}` é **renderização condicional**: só desenha se existir.

Continue:

```jsx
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

O `PageLayout.css` define `.page-container` (cartão branco com sombra), `.page-hero` (faixa com gradiente azul), `.page-hero-*`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. Copie os detalhes visuais do arquivo final.

### 2.3 `App.jsx` com a moldura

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
      <p>Aqui vai entrar o checkout.</p>
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 2

Aparece o cartão com a faixa azul (logo PUC | logo Stripe + "Stripe API"), título, descrição e o texto provisório.

---

## Peça 3 — O catálogo: `src/data/products.js`

Esta peça é pequena, mas é a **mais importante conceitualmente**.

> 🔐 **Regra de ouro dos pagamentos:** o navegador manda só **quais** produtos e **quantas** unidades (`{ id, quantity }`). O **preço** sai de um arquivo no **servidor**. Se o valor viesse do navegador, qualquer pessoa abriria o DevTools e pagaria R$ 0,01 por tudo.

O truque elegante deste projeto: o **mesmo arquivo** é usado pela tela (para mostrar o total) **e** pelo servidor (para calcular o que será cobrado). Por isso ele **não pode importar imagens, CSS nem JSX**: o Node (servidor) não entende essas coisas.

Crie `src/data/products.js`:

```js
// Moeda da cobrança (código ISO em minúsculas, como a Stripe espera)
export const CURRENCY = "brl";

// Quantidade máxima de cada item no carrinho
export const MAX_QUANTITY = 10;
```

Agora os produtos. Repare nos preços:

```js
// Preços em CENTAVOS (inteiros). R$ 49,90 → 4990.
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
  // caneca (3490, "coffee") e adesivos (1200, "sticker")...
];

// Carrinho inicial: { idDoProduto: quantidade }
export const INITIAL_CART = { "semana-ti": 1, camiseta: 1 };
```

> 🤔 **Por que centavos?** Em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`. Dinheiro com casas decimais gera erros de arredondamento. Com inteiros (centavos), a conta é sempre exata. A Stripe também trabalha assim.
>
> 🤔 **Por que `icon: "ticket"` e não o componente do ícone?** Porque o servidor lê este arquivo, e ele não sabe o que é um componente React. O ícone de verdade é escolhido no `Cart.jsx`.

Agora a função que monta o pedido e **valida tudo**:

```js
export function buildOrder(items) {
  if (!Array.isArray(items)) throw new Error("Os itens do pedido são inválidos.");

  const lines = [];
  for (const item of items) {
    const product = PRODUCTS.find((p) => p.id === item?.id);
    if (!product) throw new Error(`Produto "${item?.id}" não existe.`);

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

  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);
  return { lines, total };
}
```

Cada `throw` fecha uma porta para trapaça: produto inexistente, quantidade negativa, quebrada (`1.5`), acima do máximo, ou o mesmo produto duas vezes.

Por fim, um conversor do formato do carrinho para o formato que vai ao servidor:

```js
// { "semana-ti": 1, camiseta: 2 } → [{ id: "semana-ti", quantity: 1 }, ...]
export const cartToItems = (cart) =>
  Object.entries(cart)
    .filter(([, quantity]) => quantity > 0)
    .map(([id, quantity]) => ({ id, quantity }));
```

### ✅ Checkpoint 3

Teste no console do navegador (F12) ou num `console.log` temporário no `App.jsx`:

```js
import { buildOrder, cartToItems, INITIAL_CART } from "./data/products";
console.log(buildOrder(cartToItems(INITIAL_CART))); // total: 10980
```

---

## Peça 4 — `format.js` e o carrinho

### 4.1 Formatando dinheiro, data e bandeira

Crie `src/components/StripeCheckout/format.js`:

```js
// Centavos → "R$ 49,90"
export function formatMoney(cents, currency = "brl") {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

// Timestamp da Stripe (segundos) → "11/10/2026, 14:32"
export function formatDate(seconds) {
  return new Date(seconds * 1000).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
```

`Intl.NumberFormat` é o formatador embutido do JavaScript: coloca `R$`, vírgula e ponto do jeito brasileiro. A Stripe manda datas em **segundos**; o `Date` do JS usa **milissegundos**, por isso o `* 1000`.

Complete com um mapa `BRANDS` (`visa` → `"Visa"`, `amex` → `"American Express"`, `mastercard`, `elo`...) e `export const formatBrand = (brand) => BRANDS[brand] ?? brand ?? "Cartão";`.

### 4.2 `Cart.jsx`: produtos, quantidades e total

> 🧠 **Conceito: estado vindo de cima.** O carrinho **não guarda** o próprio estado: ele recebe `cart` e uma função `onChange` do componente pai. Isso se chama **"levantar o estado"**: quem precisa do dado (o pai, que também mostra o total no botão de pagar) é quem o guarda.

Crie `src/components/StripeCheckout/Cart.jsx`:

```jsx
import { FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { LuCoffee, LuShirt, LuSticker, LuTicket } from "react-icons/lu";
import STRIPE_CONFIG from "../../config/stripeConfig";
import { MAX_QUANTITY, PRODUCTS } from "../../data/products";
import { formatMoney } from "./format";

// O catálogo guarda só o nome do ícone (ele também é lido pelo servidor)
const ICONS = { ticket: LuTicket, shirt: LuShirt, coffee: LuCoffee, sticker: LuSticker };
```

> ⚠️ O `stripeConfig.js` só será criado na Peça 5. Até lá, troque `{STRIPE_CONFIG.STORE_NAME}` pelo texto `"Lojinha da PUC Minas"` ou crie já um `src/config/stripeConfig.js` mínimo com `export default { STORE_NAME: "Lojinha da PUC Minas" };`.

A função que muda a quantidade, sempre entre 0 e o máximo:

```jsx
export default function Cart({ cart, total, currency, onChange, disabled }) {
  const setQuantity = (id, quantity) =>
    onChange({ ...cart, [id]: Math.min(MAX_QUANTITY, Math.max(0, quantity)) });
```

> 🧠 **Imutabilidade.** Nunca altere o objeto do estado diretamente (`cart[id] = 2`). Crie um **novo** objeto com `{ ...cart, [id]: novoValor }`. O React compara "objeto velho × objeto novo" para saber se precisa redesenhar; se for o mesmo objeto, ele acha que nada mudou.
>
> `[id]` entre colchetes é uma **chave calculada**: usa o valor da variável `id` como nome da propriedade.

A lista de produtos:

```jsx
  return (
    <section className="sc-panel sc-cart" aria-labelledby="sc-cart-title">
      <header className="sc-panel-header">
        <h2 id="sc-cart-title">Seu pedido</h2>
        <span className="sc-panel-hint">{STRIPE_CONFIG.STORE_NAME}</span>
      </header>

      <ul className="sc-products">
        {PRODUCTS.map((product) => {
          const Icon = ICONS[product.icon] ?? FiShoppingBag;
          const quantity = cart[product.id] ?? 0;

          return (
            <li key={product.id} className={quantity ? "sc-product in-cart" : "sc-product"}>
              <span className="sc-product-icon" aria-hidden="true"><Icon /></span>
              <div className="sc-product-info">
                <strong>{product.name}</strong>
                <span>{product.description}</span>
                <span className="sc-product-price">{formatMoney(product.price, currency)}</span>
              </div>
              {/* botão Adicionar OU o seletor − 1 + */}
            </li>
          );
        })}
      </ul>
```

> 🧠 **Listas e `key`.** `array.map` devolvendo JSX desenha uma lista. Cada item precisa de uma `key` única e estável (o `id` do produto) para o React saber qual é qual.

No lugar do comentário: se `quantity === 0`, um botão **Adicionar** (`onClick={() => setQuantity(product.id, 1)}`); senão, um "stepper":

```jsx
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
```

`aria-live="polite"` faz o leitor de tela anunciar a nova quantidade. Feche com o total:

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

### 4.3 Testando o carrinho no `App`

Temporariamente, no `App.jsx`:

```jsx
import { useMemo, useState } from "react";
import Cart from "./components/StripeCheckout/Cart";
import { buildOrder, cartToItems, CURRENCY, INITIAL_CART } from "./data/products";

// dentro de App():
const [cart, setCart] = useState(INITIAL_CART);
const { total } = useMemo(() => buildOrder(cartToItems(cart)), [cart]);

// no lugar do <p> provisório:
<Cart cart={cart} total={total} currency={CURRENCY} onChange={setCart} />
```

> 🧠 **`useState`** guarda um valor entre os desenhos da tela; ao chamar `setCart`, o React redesenha. **`useMemo`** guarda o resultado de um cálculo e só refaz quando `cart` muda.
>
> 🤔 **Por que o total não é um estado também?** Porque ele **deriva** do carrinho. Se desse para calcular, calcule; não duplique estado.

### ✅ Checkpoint 4

Os 4 produtos aparecem com preço em reais. **Adicionar**, **+** e **−** mudam a quantidade, o total atualiza na hora e o **+** trava em 10. (Ainda sem estilo: tudo bem.)

---

## Peça 5 — Chaves da Stripe, `.env.local` e `stripeConfig.js`

### 5.1 Pegando as chaves de teste

1. Crie a conta em [dashboard.stripe.com/register](https://dashboard.stripe.com/register). Ignore os avisos de "ativar pagamentos".
2. Confira que o painel está em **modo de teste** / **sandbox** (faixa laranja no topo).
3. Abra [dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys) (**Desenvolvedores → Chaves de API**).
4. Copie as duas:

| Chave | Começa com | Onde é usada |
| --- | --- | --- |
| **Publicável** (*Publishable key*) | `pk_test_` | no **navegador**, só para abrir o formulário de cartão |
| **Secreta** (*Secret key*) | `sk_test_` | **só no servidor**, para criar e consultar pagamentos |

> ⚠️ A chave **secreta** dá acesso total à sua conta Stripe. Nunca coloque no código, no front-end, em prints ou no GitHub.
>
> ⚠️ **Erro comum:** chaves de contas (ou sandboxes) diferentes. As duas precisam ser da **mesma conta**, senão o pagamento falha na confirmação.

### 5.2 Variáveis de ambiente

> 🧠 **Conceito: variável de ambiente.** Um valor configurado **fora do código**, na máquina ou no servidor. O código só pergunta "qual é a chave?", e cada ambiente responde com a sua.

Crie `.env.example` (vai para o GitHub, **sem valores**):

```properties
# Copie para .env.local (cp .env.example .env.local) e preencha.
# As duas chaves estão em https://dashboard.stripe.com/test/apikeys
# Use SEMPRE as chaves de TESTE (pk_test_ e sk_test_), e as duas da MESMA conta.

# Chave PUBLICÁVEL: vai para o navegador, por isso TEM o prefixo VITE_.
VITE_STRIPE_PUBLISHABLE_KEY=

# Chave SECRETA: SEM o prefixo VITE_. Lida só no servidor. Nunca suba para o GitHub.
STRIPE_SECRET_KEY=
```

Copie e preencha **só no `.env.local`**:

```bash
cp .env.example .env.local
```

```properties
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_SUA_CHAVE_PUBLICAVEL_AQUI
STRIPE_SECRET_KEY=sk_test_SUA_CHAVE_SECRETA_AQUI
```

> ⚠️ Confira que o `.gitignore` tem a linha `*.local` (o template do Vite já traz). É ela que mantém o `.env.local` fora do GitHub.

> 🤔 **Por que uma tem `VITE_` e a outra não?** No Vite, **tudo que começa com `VITE_` é copiado para dentro do JavaScript do navegador**, e qualquer visitante lê. A chave publicável foi **feita** para isso: ela só abre o formulário, não consegue cobrar nem ler pagamentos. A secreta, sem o prefixo, só existe no servidor.

### 5.3 `stripeConfig.js`

Crie (ou complete) `src/config/stripeConfig.js`:

```js
const STRIPE_CONFIG = {
  PUBLISHABLE_KEY: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,

  API_PATH: "/api/stripe",

  // Idioma do formulário e das mensagens de erro do cartão
  LOCALE: "pt-BR",

  // Nome da loja que aparece no resumo do pedido
  STORE_NAME: "Lojinha da PUC Minas",
```

`import.meta.env.VITE_...` é como o código do navegador lê variáveis `VITE_` no Vite.

O visual do formulário da Stripe (nas cores da PUC), usando a **Appearance API**:

```js
  APPEARANCE: {
    theme: "stripe",
    variables: {
      colorPrimary: "#005380",
      colorText: "#171717",
      colorDanger: "#b91c1c",
      fontFamily: "Montserrat, system-ui, sans-serif",
      borderRadius: "10px",
      // ...colorTextSecondary, colorBackground, fontSizeBase, spacingUnit
    },
    rules: {
      ".Input": { borderColor: "#e2e8f0", boxShadow: "none" },
      ".Input:focus": { borderColor: "#005380", boxShadow: "0 0 0 3px rgba(0, 83, 128, 0.12)" },
      ".Label": { fontWeight: "500" },
    },
  },

  // A fonte Montserrat também dentro do formulário (ele roda num iframe da Stripe)
  FONTS: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap" }],
```

> 🤔 **Por que configurar a fonte de novo?** O formulário de cartão é um **iframe**: uma "página dentro da página", servida pela Stripe. O CSS do seu site não entra lá dentro. Só dá para estilizar pelo `appearance`.

E os **cartões de teste** que vão aparecer na carteira (são números públicos da [documentação da Stripe](https://docs.stripe.com/testing), só funcionam em modo de teste):

```js
  TEST_CARDS: [
    { number: "4242 4242 4242 4242", label: "Aprovado", brand: "VISA", tone: "success" },
    { number: "4000 0025 0000 3155", label: "Pede 3D Secure", brand: "VISA", tone: "secure" },
    { number: "4000 0000 0000 9995", label: "Saldo insuficiente", brand: "VISA", tone: "warning" },
    { number: "4000 0000 0000 0002", label: "Recusado pelo banco", brand: "VISA", tone: "danger" },
  ],

  TEST_EXPIRY: "12/34",
  TEST_CVC: "123",
};

export default STRIPE_CONFIG;
```

---

## Peça 6 — O servidor: `api/_stripe.js`

Agora a parte que roda **no servidor** (Node.js). Crie a pasta `api/` **na raiz** do projeto (fora de `src/`) e o arquivo `api/_stripe.js`.

> 🤔 **Por que o `_`?** Na Vercel, todo arquivo em `api/` vira uma rota. Os que começam com `_` são ignorados, então este é só uma "biblioteca".
>
> 🤔 **Por que não chamar a Stripe direto do React?** Porque criar pagamentos exige a **chave secreta**. Se ela estivesse no navegador, qualquer um poderia usá-la. O navegador chama `/api/stripe` **no seu próprio site**, e o servidor fala com a Stripe.

### 6.1 Importações e constantes

```js
import { buildOrder, CURRENCY } from "../src/data/products.js";

export const STRIPE_PATH = "/api/stripe";

const API = "https://api.stripe.com/v1";

const MAX_BODY = 8 * 1024; // bytes
const TIMEOUT_MS = 20_000;
const MIN_AMOUNT = 50; // a Stripe não aceita cobranças abaixo de R$ 0,50

const LIMITS = [
  { windowMs: 60 * 1000, max: 10 },            // 10 por minuto
  { windowMs: 24 * 60 * 60 * 1000, max: 100 }, // 100 por dia
];
```

Viu a primeira linha? O servidor importa **o mesmo `products.js`** da tela. 🎯

### 6.2 Respostas em JSON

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

Todo erro tem um **código curto** (`missing_key`, `invalid_order`...) e uma **mensagem** em português. `Cache-Control: no-store` porque pagamento nunca pode vir de cache.

### 6.3 Limite por visitante (rate limit)

Sem limite, alguém poderia criar milhares de pagamentos falsos na sua conta. Guardamos, por IP, os horários dos pedidos recentes:

```js
const requests = new Map(); // ip → [timestamps]

const ipOf = (req) =>
  String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() ||
  req.socket?.remoteAddress ||
  "desconhecido";
```

`x-forwarded-for` é o cabeçalho que a Vercel usa para dizer o IP real do visitante.

```js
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

Devolve **0** (pode seguir) ou **quantos segundos esperar**. Esse número vai no cabeçalho `Retry-After`.

### 6.4 Ler o corpo do pedido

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

A Vercel já entrega `req.body` pronto; o servidor do Vite não. Então, se não houver `req.body`, lemos o corpo **em pedaços** (`for await`), recusando corpos maiores que 8 KB.

### 6.5 Conversando com a Stripe com `fetch`

A Stripe recebe dados como **formulário** (`application/x-www-form-urlencoded`), não JSON. Objetos e listas usam colchetes: `metadata[itens]=...`, `payment_method_types[]=card`.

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

  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } finally {
    clearTimeout(timeout);
  }
}
```

> 🧠 **`async`/`await`.** Chamadas de rede demoram. `await` "espera" a resposta sem travar o servidor. O `AbortController` cancela a chamada se passar de 20 s, e o `finally` sempre limpa o timer.
>
> 🧠 **`Authorization: Bearer sk_test_...`** é como a Stripe sabe que é você.

Crie também duas funções de erro (veja o arquivo final):

- `sendStripeError(res, status, data)`: 401 → `invalid_key`, 404 → `not_found`, 429 → `rate_limited`, outros → `stripe_error` com a mensagem da Stripe.
- `sendFetchError(res, error)`: `AbortError` → `timeout` (504), outros → `network` (502).

### 6.6 POST: criar o pagamento (PaymentIntent)

> 🧠 **PaymentIntent** é o "objeto pagamento" da Stripe: guarda valor, moeda, status (`requires_payment_method`, `processing`, `succeeded`...) e um `client_secret`, que é a autorização para o navegador **confirmar aquele pagamento específico** (e só ele).

Primeiro as verificações, em sequência:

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

  // Valor calculado no servidor, com os preços do catálogo
  let order;
  try {
    order = buildOrder(body?.items);
  } catch (error) {
    return sendError(res, 400, "invalid_order", error.message);
  }
  if (order.lines.length === 0) return sendError(res, 400, "empty_order", "O carrinho está vazio.");
  if (order.total < MIN_AMOUNT) return sendError(res, 400, "amount_too_small", "O valor mínimo de um pagamento é R$ 0,50.");
```

Depois montamos os parâmetros com `URLSearchParams` (que gera exatamente o formato de formulário):

```js
  const name = String(body?.customer?.name ?? "").trim().slice(0, 100);
  const email = String(body?.customer?.email ?? "").trim().slice(0, 200);
  const summary = order.lines.map((l) => `${l.quantity}x ${l.product.name}`).join(", ");

  const params = new URLSearchParams();
  params.set("amount", String(order.total));
  params.set("currency", CURRENCY);
  params.append("payment_method_types[]", "card");
  params.set("description", `Pedido: ${summary}`.slice(0, 1000));
  if (email.includes("@")) params.set("receipt_email", email);
  params.set("metadata[itens]", summary.slice(0, 500));
  if (name) params.set("metadata[cliente]", name);
```

- `amount` é o **total do servidor**, nunca um número vindo do navegador.
- `.slice(...)` corta textos longos (a Stripe tem limites e não queremos lixo gigante).
- `metadata` aparece no painel da Stripe: ótimo lugar para guardar, no futuro, o id do pedido no seu banco de dados.
- Só cartão (`payment_method_types[]=card`) para o formulário ficar igual em qualquer conta. O arquivo final tem, comentada, a linha para ativar Pix/boleto (`automatic_payment_methods[enabled]`).

Chama a Stripe e devolve **só** o necessário:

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
    clientSecret: intent.client_secret,
    amount: intent.amount,
    currency: intent.currency,
  });
}
```

### 6.7 GET: consultar o pagamento

Depois de pagar, **quem diz se deu certo é a Stripe**, não o navegador (que pode ser manipulado).

```js
async function getPayment(req, res, key) {
  const id = new URL(req.url, "http://localhost").searchParams.get("id") ?? "";
  if (!/^pi_[A-Za-z0-9]{10,}$/.test(id)) {
    return sendError(res, 400, "bad_request", "Informe o id do pagamento (pi_…).");
  }

  // expand[]=latest_charge traz junto a cobrança: cartão usado e link do recibo
  const params = new URLSearchParams([["expand[]", "latest_charge"]]);
  // ...chama stripeFetch(key, `/payment_intents/${id}`, { params }) e trata erros como no POST
```

A expressão regular garante que o `id` tem a cara de um PaymentIntent (`pi_` + letras/números), evitando que alguém injete outro caminho na URL da Stripe.

A resposta para a tela de recibo:

```js
  const intent = result.data;
  const charge = typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  const card = charge?.payment_method_details?.card;

  return sendJson(res, 200, {
    id: intent.id,
    status: intent.status,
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

Repare: nada de nome ou e-mail do cliente volta. Do cartão, só bandeira e os **4 últimos dígitos**.

### 6.8 O "porteiro": `handleStripe`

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

`handleStripe` recebe `env` por parâmetro (e não lê `process.env` direto). É isso que vai permitir usá-lo no Vite **e** na Vercel.

> 🛡️ O bloqueio de chaves `live` é proposital: o projeto é didático e **nunca** deve cobrar de verdade.

---

## Peça 7 — Plugin do Vite + Vercel Function

### 7.1 A rota no `npm run dev`

O servidor do Vite só entrega arquivos. Vamos ensinar a ele a rota `/api/stripe` com um **middleware**.

> 🧠 **Middleware** é uma função "no meio do caminho" de toda requisição: se o pedido for para `/api/stripe`, ela responde; senão, chama `next()` e o Vite segue normalmente.

`vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { handleStripe, STRIPE_PATH } from "./api/_stripe.js";

function stripeApi(env) {
  const middleware = (req, res, next) => {
    if (new URL(req.url, "http://localhost").pathname !== STRIPE_PATH) return next();
    handleStripe(req, res, env).catch(next);
  };

  return {
    name: "stripe-api",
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
    plugins: [react(), stripeApi(env)],
  };
});
```

### 7.2 A rota na Vercel

> 🧠 **Função serverless:** em vez de um servidor ligado o tempo todo, você escreve **uma função** que a Vercel executa quando alguém acessa a rota.

`api/stripe.js`:

```js
// Vercel Function: /api/stripe
//   POST { items, customer } → cria o pagamento (PaymentIntent)
//   GET  ?id=pi_…            → consulta o pagamento
import { handleStripe } from "./_stripe.js";

export default function handler(req, res) {
  return handleStripe(req, res, process.env);
}
```

Mesma lógica, duas "tomadas" diferentes. 🔌

### ✅ Checkpoint 7

**Reinicie** o `npm run dev` (o `.env.local` só é lido na partida) e teste a rota no terminal:

```bash
curl -X POST http://localhost:5173/api/stripe \
  -H "Content-Type: application/json" \
  -d '{"items":[{"id":"caneca","quantity":2}],"customer":{"name":"Teste","email":"teste@exemplo.com"}}'
```

Você deve receber `{"id":"pi_...","clientSecret":"pi_..._secret_...","amount":6980,"currency":"brl"}`. Abra [dashboard.stripe.com/test/payments](https://dashboard.stripe.com/test/payments): o pagamento aparece como **incompleto** (normal: ainda ninguém pagou).

Agora tente trapacear: mande `"quantity": -5` ou `"id":"carro"`. O servidor deve responder `invalid_order`. 🛡️

---

## Peça 8 — `stripeService.js`: o front conversando com `/api/stripe`

O **serviço** é a única parte do React que faz `fetch`. Os componentes só chamam funções com nomes claros.

Crie `src/services/stripeService.js`:

```js
import STRIPE_CONFIG from "../config/stripeConfig";

export class PaymentError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
```

Uma função interna que trata todos os erros num lugar só:

```js
async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new PaymentError("network", "Sem conexão com o servidor.");
  }

  // Sem a função (ex.: site estático sem /api), a rota devolve o index.html
  if ((response.headers.get("content-type") ?? "").includes("text/html")) {
    throw new PaymentError("no_api", "A rota /api/stripe não existe aqui. Rode com npm run dev ou publique na Vercel.");
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new PaymentError(body.error ?? "error", body.message ?? `HTTP ${response.status}`);
  }
  return body;
}
```

E as duas funções públicas:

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

`encodeURIComponent` protege a URL caso o `id` tenha caracteres especiais.

---

## Peça 9 — `StripePayment.jsx`: o formulário oficial da Stripe

Este é o componente que você vai querer **reaproveitar** em outros projetos.

### 9.1 Carregando o Stripe.js uma vez só

```jsx
import { useMemo, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { FiLoader, FiLock } from "react-icons/fi";
import { SiStripe } from "react-icons/si";
import STRIPE_CONFIG from "../../config/stripeConfig";
import { createPayment, getPayment } from "../../services/stripeService";
import { formatMoney } from "./format";

const stripePromise = STRIPE_CONFIG.PUBLISHABLE_KEY ? loadStripe(STRIPE_CONFIG.PUBLISHABLE_KEY) : null;

const MIN_AMOUNT = 50; // R$ 0,50
```

> ⚠️ **Erro comum:** chamar `loadStripe` **dentro** do componente. Aí ele seria chamado de novo a cada desenho. Fora do componente, roda **uma vez** quando o arquivo é carregado.

### 9.2 O componente de fora: `<Elements>`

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

> 🧠 **Fluxo *deferred intent*.** O formulário abre **sem pagamento criado**: só passamos `mode`, `amount` e `currency` para ele saber como se desenhar. O PaymentIntent de verdade só nasce no clique em **Pagar**, já com o valor final. Assim, mexer no carrinho não cria pagamentos "abandonados" na Stripe.
>
> O `useMemo` é importante: se `options` fosse um objeto novo a cada desenho, o `<Elements>` acharia que tudo mudou.

```jsx
  return (
    <section className="sc-panel sc-payment" aria-labelledby="sc-payment-title">
      <header className="sc-panel-header">
        <h2 id="sc-payment-title">Pagamento</h2>
        <span className="sc-test-badge">Modo de teste</span>
      </header>

      <Elements stripe={stripePromise} options={options}>
        <PaymentForm items={items} amount={amount} currency={currency} onSuccess={onSuccess} onPayingChange={onPayingChange} />
      </Elements>

      <p className="sc-powered">
        <FiLock aria-hidden="true" />
        Pagamento processado pela
        <span className="sc-powered-brand"><SiStripe aria-hidden="true" />Stripe</span>
      </p>
    </section>
  );
}
```

> 🧠 **Por que dois componentes?** O `<Elements>` é um **provedor de contexto**: ele disponibiliza a Stripe para tudo o que estiver **dentro** dele. Os hooks `useStripe()` e `useElements()` só funcionam em componentes **filhos** do `<Elements>`. Por isso o formulário (`PaymentForm`) é um componente separado.

### 9.3 O formulário: estados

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

`setPaying` atualiza o estado local **e** avisa o pai (para ele travar o carrinho durante o pagamento). `onPayingChange?.(...)` só chama se a prop existir.

### 9.4 Os 4 passos do pagamento

```jsx
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements || paying) return;

    setPaying(true);
    setError(null);

    try {
      // 1. Valida o formulário do cartão (número, validade, CVC)
      const { error: formError } = await elements.submit();
      if (formError) throw formError;

      // 2. O servidor cria o pagamento com o valor calculado LÁ
      const { clientSecret } = await createPayment(items, { name, email });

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

      // 4. Confere o resultado no servidor (a fonte da verdade é a Stripe)
      onSuccess?.(await getPayment(paymentIntent.id));
    } catch (err) {
      setError(err?.message ?? "Não foi possível concluir o pagamento.");
    } finally {
      setPaying(false);
    }
  };
```

- `event.preventDefault()` impede o navegador de recarregar a página ao enviar o formulário.
- `redirect: "if_required"`: cartão não precisa sair do site, então a promessa volta aqui. O `return_url` só é usado por métodos que saem do site (Pix, banco...).
- **3D Secure** é aquela etapa extra em que o banco pede confirmação. O Stripe.js abre a janela sozinho.
- Os erros de cartão já vêm **traduzidos pela Stripe** ("Seu cartão foi recusado.") por causa do `locale: "pt-BR"`.

### 9.5 O JSX do formulário

Dois campos controlados (nome e e-mail) e o `PaymentElement`:

```jsx
  const canPay = stripe && ready && !paying && amount >= MIN_AMOUNT;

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
        {/* E-mail: igual, com type="email" e autoComplete="email" */}
      </div>
```

> 🧠 **Input controlado.** O valor do input vem do estado (`value={name}`) e cada tecla atualiza o estado (`onChange`). O React vira a "fonte da verdade" do campo.

```jsx
      <PaymentElement
        options={{ layout: "tabs", fields: { billingDetails: { name: "never", email: "never" } } }}
        onReady={() => setReady(true)}
        onLoadError={(event) => setError(event.error?.message ?? "Não foi possível carregar o formulário da Stripe.")}
      />

      {error && <p className="sc-error" role="alert">{error}</p>}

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

- `billingDetails: { name: "never", email: "never" }` diz à Stripe para **não** pedir nome e e-mail (já pedimos nos nossos campos e mandamos no `confirmPayment`).
- O `PaymentElement` é um **iframe**: o número do cartão **nunca passa pelo seu código**. Isso é o que torna o seu site seguro (e dispensa certificações complicadas).

---

## Peça 10 — `PaymentResult.jsx` e `KeyMissing.jsx`

### 10.1 O recibo

Uma tabela "status → aparência", com um padrão para os demais:

```jsx
import { FiAlertCircle, FiCheckCircle, FiClock, FiExternalLink, FiRotateCcw } from "react-icons/fi";
import { formatBrand, formatDate, formatMoney } from "./format";

const STATUS = {
  succeeded: { icon: FiCheckCircle, tone: "success", title: "Pagamento aprovado" },
  processing: { icon: FiClock, tone: "warning", title: "Pagamento em processamento" },
};
const NOT_PAID = { icon: FiAlertCircle, tone: "error", title: "Pagamento não concluído" };

export default function PaymentResult({ payment, onRestart }) {
  const { icon: Icon, tone, title } = STATUS[payment.status] ?? NOT_PAID;
  const testMode = payment.livemode === false;

  return (
    <div className={`sc-result ${tone}`} role="status">
      <Icon className="sc-result-icon" aria-hidden="true" />
      <h2>{title}</h2>
      {/* parágrafo explicando cada caso */}
      {/* <dl className="sc-receipt"> com Valor, Cartão, Data, Itens, Código */}
      {/* ações */}
    </div>
  );
}
```

Para o recibo, use uma **lista de definição** (`<dl>`, `<dt>` termo, `<dd>` valor), a tag semântica certa para pares "rótulo: valor":

```jsx
<dl className="sc-receipt">
  <div>
    <dt>Valor</dt>
    <dd>{formatMoney(payment.amount, payment.currency)}</dd>
  </div>
  {payment.card && (
    <div>
      <dt>Cartão</dt>
      <dd>{formatBrand(payment.card.brand)} terminado em {payment.card.last4}</dd>
    </div>
  )}
  {/* Data (formatDate), Itens (description sem o "Pedido: "), Código (<code>{payment.id}</code>) */}
</dl>
```

Nas ações (`div.sc-result-actions`): link **"Ver recibo da Stripe"** (`payment.receiptUrl`), link **"Abrir no painel da Stripe"** (`https://dashboard.stripe.com/test/payments/${payment.id}` quando `testMode`) e o botão **"Fazer outro pedido"** que chama `onRestart`.

### 10.2 Quando falta a chave

`KeyMissing.jsx` mostra um passo a passo amigável (com `FiAlertTriangle`) no lugar do checkout: criar a conta, abrir as chaves de teste, criar o `.env.local` (mostrado num `<pre>` com os placeholders `pk_test_...` e `sk_test_...`) e reiniciar o `npm run dev`. Use uma `<ol>` e links com `target="_blank" rel="noopener noreferrer"`.

> 🤔 **Por que se dar ao trabalho?** Um projeto que abre e **explica o que falta** é muito melhor que uma tela branca com erro no console. Pense em quem vai clonar seu repositório.

---

## Peça 11 — `StripeCheckout.jsx`: juntando tudo

O "maestro": guarda o estado e decide o que mostrar.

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

const returnedPaymentId = () => new URLSearchParams(window.location.search).get("payment_intent");
```

Os estados e os valores derivados:

```jsx
export default function StripeCheckout({ onPaymentSuccess }) {
  const [cart, setCart] = useState(INITIAL_CART);
  const [paying, setPaying] = useState(false);
  const [payment, setPayment] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(returnedPaymentId()));

  // O total mostrado aqui usa a mesma função que o servidor usa para cobrar
  const items = useMemo(() => cartToItems(cart), [cart]);
  const { total } = useMemo(() => buildOrder(items), [items]);
```

Quando um método que sai do site (Pix, banco) termina, a Stripe volta com `?payment_intent=pi_...` na URL. Um **efeito** trata esse caso:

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

> 🧠 **`useEffect` com `[]`** roda **uma vez**, depois que o componente aparece na tela. Efeitos são o lugar para coisas "fora do React": URL, `fetch`, timers.

As ações e a escolha da tela:

```jsx
  const handleSuccess = (result) => {
    setPayment(result);
    if (result.status === "succeeded") onPaymentSuccess?.(result);
  };

  const restart = () => {
    setPayment(null);
    setCart(INITIAL_CART);
  };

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
      <div className="sc-column">
        <Cart cart={cart} total={total} currency={CURRENCY} onChange={setCart} disabled={paying} />
        {/* a carteira de teste entra aqui na Peça 13 */}
      </div>
      <StripePayment items={items} amount={total} currency={CURRENCY} onSuccess={handleSuccess} onPayingChange={setPaying} />
    </div>
  );
}
```

> ⚠️ Os `return` antecipados vêm **depois** de todos os hooks (`useState`, `useMemo`, `useEffect`). O React exige que os hooks sejam chamados sempre na mesma ordem.

Agora limpe o `App.jsx` (tire o teste da Peça 4) e use o checkout:

```jsx
import StripeCheckout from "./components/StripeCheckout/StripeCheckout";

// dentro do PageLayout:
<StripeCheckout onPaymentSuccess={(payment) => console.log("Pagamento aprovado:", payment.id)} />
```

`onPaymentSuccess` é o "gancho" para quem reaproveita o componente: num projeto real, é ali que você salvaria o pedido no banco.

### ✅ Checkpoint 11 — o primeiro pagamento! 🎉

1. Reinicie o `npm run dev`.
2. Preencha nome e e-mail, digite `4242 4242 4242 4242`, validade `12/34`, CVC `123`.
3. Clique em **Pagar**: deve aparecer **"Pagamento aprovado"** com o recibo.
4. Teste `4000 0025 0000 3155`: abre a janela do **3D Secure** (clique em *Complete*).
5. Teste `4000 0000 0000 0002`: mensagem de cartão **recusado**, em português.
6. Confira tudo em [dashboard.stripe.com/test/payments](https://dashboard.stripe.com/test/payments), com os itens em **Metadados**.

Sem `.env.local`? Deve aparecer o passo a passo do `KeyMissing`.

---

## Peça 12 — A carteira: `Wallet.jsx` + `Wallet.css`

Hora da parte divertida: uma carteira de couro de onde os cartões saem em **leque**. O truque é empilhar **três camadas** na mesma caixa:

```text
  z-index 40   cartão escolhido   → sai da carteira, à frente do bolso
  z-index 31   área do bolso      → a parte escondida dos cartões não recebe clique
  z-index 30   carteira_bolso.png (frente)
  z-index 17–20 cartões (HTML de verdade)
  z-index 1    carteira_corpo.png (fundo)
```

As duas imagens têm o **mesmo tamanho** (603 × 414), então se sobrepõem perfeitamente.

### 12.1 O componente

Crie `src/components/Wallet/Wallet.jsx`:

```jsx
import { Children, useRef, useState } from "react";
import walletBody from "../../assets/images/carteira_corpo.png";
import walletPocket from "../../assets/images/carteira_bolso.png";
import "./Wallet.css";

export default function Wallet({ selectedIndex = -1, keepOpen = false, label, children }) {
  const [open, setOpen] = useState(false);
  const lastPointer = useRef("mouse");

  const cards = Children.toArray(children);
  const hasSelection = selectedIndex >= 0 && selectedIndex < cards.length;
  const revealed = open || keepOpen;

  const className = ["wallet", revealed && "wallet-open", hasSelection && "wallet-has-selection"]
    .filter(Boolean)
    .join(" ");
```

- `Children.toArray(children)` transforma os filhos em um array normal, para podermos embrulhar **cada cartão** num "slot".
- O truque `[...].filter(Boolean).join(" ")` monta a lista de classes só com as verdadeiras.

> 🧠 **`useRef`** guarda um valor que **não** provoca redesenho quando muda. Perfeito para lembrar "qual foi o último tipo de ponteiro" (mouse ou toque).

Os eventos de ponteiro tratam mouse e toque de jeitos diferentes:

```jsx
  return (
    <div
      className={className}
      role="group"
      aria-label={label}
      onPointerDown={(e) => (lastPointer.current = e.pointerType)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      // No toque não existe "hover": o toque na carteira alterna aberta/fechada
      onClick={() => lastPointer.current !== "mouse" && setOpen((value) => !value)}
    >
```

E as camadas:

```jsx
      <div className="wallet-object">
        <img className="wallet-body" src={walletBody} alt="" aria-hidden="true" draggable="false" />

        <div className="wallet-fan" style={{ "--n": cards.length }}>
          {cards.map((card, i) => (
            <div
              key={card.key ?? i}
              className={i === selectedIndex ? "wallet-slot is-selected" : "wallet-slot"}
              style={{ "--i": i }}
              onClickCapture={() => setOpen(false)}
            >
              {card}
            </div>
          ))}
        </div>

        <img className="wallet-pocket" src={walletPocket} alt="" aria-hidden="true" draggable="false" />
        <span className="wallet-pocket-hit" aria-hidden="true" />
      </div>
    </div>
  );
}
```

> 🤔 **`--i` e `--n`?** Passamos o **índice** de cada cartão e o **total** como variáveis CSS. O CSS calcula sozinho a posição no leque, para **qualquer quantidade** de cartões. O React informa os números; o CSS faz a geometria.

### 12.2 O CSS da carteira (os conceitos-chave)

```css
.wallet {
  --wallet-speed: 0.4s;
  --wallet-ease: cubic-bezier(0.22, 1, 0.36, 1);
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  /* Espaço FIXO acima da carteira para os cartões que sobem */
  padding-top: 24%;
  cursor: pointer;
}

.wallet-object {
  position: relative;
  isolation: isolate;
  width: 100%;
  aspect-ratio: 603 / 414;
}
```

> 🤔 **Por que o espaço de cima é fixo?** Se ele crescesse no hover, a carteira desceria para baixo do mouse, o mouse "sairia" e o leque fecharia e abriria sem parar.
>
> 🤔 **`isolation: isolate`** cria um "mundo próprio" de `z-index`: corpo, cartões e bolso disputam a frente só entre si. É isso que deixa o cartão escolhido passar à frente do bolso.

As imagens ocupam a mesma caixa e **não recebem clique** (`pointer-events: none`): `.wallet-body` com `z-index: 1`, `.wallet-pocket` com `z-index: 30`. A `.wallet-pocket-hit` é um retângulo invisível (`z-index: 31`) sobre o bolso, para a parte escondida dos cartões não reagir ao mouse.

O coração do efeito, cada slot:

```css
.wallet-slot {
  --wallet-spread: -90%;
  --wallet-fan-y: calc(var(--i) * (var(--wallet-spread) / max(var(--n), 1)) - 10%);

  position: absolute;
  left: 0;
  right: 0;
  bottom: 14%;
  container-type: inline-size;

  /* FECHADA: empilhados, só as pontas aparecem */
  transform: translateY(calc(var(--i) * -7px));
  z-index: calc(20 - var(--i));

  transition: transform var(--wallet-speed) var(--wallet-ease), filter var(--wallet-speed) ease;
  transition-delay: calc(var(--i) * 30ms);
}

/* ABERTA: leque */
.wallet-open .wallet-slot,
.wallet:not(.wallet-has-selection):focus-within .wallet-slot {
  transform: translateY(var(--wallet-fan-y));
}

/* ESCOLHIDO (leque fechado): sai da carteira, à frente do bolso */
.wallet-has-selection:not(.wallet-open) .wallet-slot.is-selected {
  z-index: 40;
  transform: translateY(-72%) rotate(-3deg);
  filter: drop-shadow(0 16px 16px rgba(0, 0, 0, 0.28));
  transition-delay: 0ms;
}
```

- `calc(var(--i) * ...)`: cada cartão sobe um pouco mais que o anterior.
- `transition-delay: calc(var(--i) * 30ms)`: os cartões saem em "cascata".
- `:focus-within` abre o leque quando você navega com **Tab** (acessibilidade pelo teclado).
- `container-type: inline-size` deixa o cartão usar unidades `cqi` (proporcionais à largura dele) nas fontes.

Complete com: hover que sobe o cartão mais 8% (dentro de `@media (hover: hover)`), os não escolhidos com `filter: saturate(0.7) brightness(0.9)`, `@media (prefers-reduced-motion: reduce)` desligando a transição e `@media (max-width: 480px)` com `max-width: 320px`. Veja o arquivo final.

---

## Peça 13 — `TestWallet.jsx`: os cartões de teste

Crie `src/components/StripeCheckout/TestWallet.jsx`. Primeiro o cartão (só a "frente"):

```jsx
function TestCard({ card, selected, onSelect }) {
  return (
    <button
      type="button"
      className={`sc-test-card sc-tone-${card.tone}${selected ? " is-selected" : ""}`}
      onClick={(event) => {
        // não deixa o clique no cartão abrir/fechar a carteira
        event.stopPropagation();
        onSelect();
      }}
      aria-pressed={selected}
      aria-label={`${card.label}: ${card.number}. Copiar número`}
    >
      <span className="sc-test-card-top">
        <span className="sc-test-card-status">{card.label}</span>
        <span className="sc-test-card-brand">{card.brand}</span>
      </span>
      <span className="sc-test-card-chip" aria-hidden="true" />
      <span className="sc-test-card-number">{card.number}</span>
      <span className="sc-test-card-bottom">
        <span>Stripe · modo de teste</span>
        <span>{STRIPE_CONFIG.TEST_EXPIRY}</span>
      </span>
    </button>
  );
}
```

> 🧠 **`event.stopPropagation()`**: cliques "sobem" do filho para o pai (o cartão está dentro da carteira, que também escuta `onClick`). Paramos a subida para o clique no cartão não fechar/abrir a carteira.

Agora o componente principal, que **copia o número** para a área de transferência:

```jsx
import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy, FiMousePointer } from "react-icons/fi";
import STRIPE_CONFIG from "../../config/stripeConfig";
import Wallet from "../Wallet/Wallet";

export default function TestWallet() {
  const cards = STRIPE_CONFIG.TEST_CARDS;
  const [selected, setSelected] = useState(-1);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = async (index) => {
    setSelected(index);
    setCopied(false);
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(cards[index].number.replaceAll(" ", ""));
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      // Sem permissão de área de transferência: o número continua visível para digitar
    }
  };
```

- `useEffect(() => () => clearTimeout(...), [])`: um efeito que **só tem faxina**. Quando o componente sai da tela, cancela o timer pendente.
- `navigator.clipboard.writeText` copia texto. Só funciona em `https` ou `localhost`.

> 🤔 **Por que copiar em vez de preencher o campo?** O campo do cartão é um **iframe da Stripe**. Por segurança, **nenhum código do seu site consegue escrever nele**. É uma proteção, não uma limitação!

O JSX: um painel com título "Carteira de teste", a `<Wallet>` com os `<TestCard>` dentro e uma área de informação (`aria-live="polite"`) que mostra o cartão escolhido e "Número copiado: cole no campo *Número do cartão*", ou uma dica inicial com `FiMousePointer`. No fim, as regras: "Validade **12/34** · CVC **123** · qualquer CEP".

```jsx
<Wallet selectedIndex={selected} label="Cartões de teste da Stripe">
  {cards.map((item, index) => (
    <TestCard key={item.number} card={item} selected={index === selected} onSelect={() => pick(index)} />
  ))}
</Wallet>
```

Por fim, no `StripeCheckout.jsx`, importe `TestWallet` e coloque `<TestWallet />` logo abaixo do `<Cart />`, dentro da `.sc-column`.

### ✅ Checkpoint 13

Passe o mouse na carteira: os cartões sobem em leque. Clique em "Aprovado": ele **sai da carteira**, levemente girado, e aparece "Número copiado". Cole (`Ctrl+V`) no campo do cartão e pague. No celular (DevTools → modo dispositivo), o **toque** abre e fecha a carteira.

---

## Peça 14 — `StripeCheckout.css`: o acabamento

Comece pela raiz, com variáveis de reserva (o componente fica bonito até fora deste projeto):

```css
.stripe-checkout,
.sc-result,
.sc-key-missing,
.sc-checking {
  --sc-brand: var(--brand, #005380);
  --sc-brand-deep: var(--brand-deep, #00334f);
  --sc-text: var(--foreground, #171717);
  --sc-muted: var(--muted, #64748b);
  --sc-border: var(--border, #e2e8f0);
  --sc-surface: var(--surface-muted, #f1f5f9);
  --sc-stripe: #635bff; /* roxo oficial da Stripe, só no selo do rodapé */
  color: var(--sc-text);
}

.stripe-checkout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
  gap: 1.5rem;
}
```

Duas colunas: à esquerda (`.sc-column`) pedido + carteira; à direita, o pagamento. Depois, estilize por blocos (detalhes no arquivo final):

| Bloco | Classes |
| --- | --- |
| Painéis | `.sc-panel`, `.sc-panel-header`, `.sc-panel-hint`, `.sc-test-badge` |
| Carrinho | `.sc-products`, `.sc-product` (`.in-cart`), `.sc-product-icon`, `.sc-product-info`, `.sc-add`, `.sc-stepper`, `.sc-total`, `.sc-empty` |
| Formulário | `.sc-form`, `.sc-fields`, `.sc-field`, `.sc-error`, `.sc-pay`, `.sc-powered`, `.sc-powered-brand` |
| Carregando | `.sc-checking`, `.sc-spin` (com `@keyframes sc-spin` girando 360°) |
| Carteira de teste | `.sc-wallet-stage`, `.sc-wallet-info`, `.sc-wallet-picked`, `.sc-wallet-dot`, `.sc-wallet-hint` (`.is-copied`), `.sc-wallet-rules` |
| Cartões | `.sc-test-card` e partes (`-top`, `-status`, `-brand`, `-chip`, `-number`, `-bottom`), cores `.sc-tone-success`/`-secure`/`-warning`/`-danger` |
| Recibo | `.sc-result` (`.success`/`.warning`/`.error`), `.sc-result-icon`, `.sc-receipt`, `.sc-result-actions`, `.sc-link-button` |
| Sem chave | `.sc-key-missing`, `.sc-key-icon` |

Termine com uma media query que deixa `.stripe-checkout` com **uma coluna** (`grid-template-columns: 1fr`) em telas estreitas.

### ✅ Checkpoint 14

O checkout fica igual às capturas do README, no computador e no celular. Rode também `npm run build` e `npm run preview` e pague em `http://localhost:4173` (o plugin atende o preview também).

---

## Peça 15 — Deploy na Vercel

1. Suba o projeto para o GitHub (confira com `git status` que o `.env.local` **não** aparece).
2. Em [vercel.com/new](https://vercel.com/new), **Import** do repositório (preset **Vite**; a pasta `api/` vira função automaticamente).
3. Em **Environment Variables**:

   | Key | Value |
   | --- | --- |
   | `VITE_STRIPE_PUBLISHABLE_KEY` | sua `pk_test_...` |
   | `STRIPE_SECRET_KEY` | sua `sk_test_...` |

4. **Deploy**.

> ⚠️ **Erro comum:** mudou a `VITE_STRIPE_PUBLISHABLE_KEY` e nada aconteceu? Variáveis `VITE_` entram **no build**: depois de alterá-las, faça **Deployments → ⋯ → Redeploy**.

### ✅ Checkpoint 15

Pague com `4242 4242 4242 4242` no site publicado e veja o pagamento no painel da Stripe.

---

## 🧪 Teste final / checklist

- [ ] Sem `.env.local`, aparece o passo a passo "Configure as chaves da Stripe".
- [ ] O carrinho soma certo, respeita o máximo de 10 e mostra o aviso quando está vazio.
- [ ] `4242...` aprova; `...3155` abre o 3D Secure; `...9995` e `...0002` mostram recusa em português.
- [ ] O recibo mostra valor, cartão (bandeira + 4 dígitos), data, itens, código e os dois links.
- [ ] "Fazer outro pedido" volta ao carrinho inicial.
- [ ] Mandar `quantity: -1` ou um `id` inventado para `/api/stripe` devolve `invalid_order`.
- [ ] A chave `sk_test_` **não** aparece em nenhum arquivo de `src/` nem dentro de `dist/`.
- [ ] A carteira abre no hover, no toque e com Tab; o cartão escolhido sai da carteira e o número é copiado.
- [ ] Layout ok no celular; `npm run build` sem erros; deploy funcionando.

---

## 🚀 Desafios para ir além

1. **Seu catálogo:** troque os produtos por algo seu (ingressos de um evento, planos de assinatura) e adicione um ícone novo no mapa `ICONS`.
2. **Cupom de desconto:** aceite um código no carrinho e aplique o desconto **no servidor** (em `buildOrder`), nunca só na tela.
3. **Lembrar o carrinho:** salve o `cart` no `localStorage` para não perder ao recarregar.
4. **Pix e boleto:** ative `automatic_payment_methods` no servidor, remova `paymentMethodTypes` do `StripePayment` e ative os métodos no painel da Stripe. O retorno via `?payment_intent=` já está pronto.
5. **Webhook:** crie `api/webhook.js` para receber o evento `payment_intent.succeeded` (teste com a [Stripe CLI](https://docs.stripe.com/stripe-cli) e `stripe listen`). É assim que lojas reais confirmam pedidos.
6. **Mais cartões na carteira:** adicione cartões de teste Mastercard ou Elo em `TEST_CARDS` e veja o leque se ajustar sozinho.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela em JSX. |
| **Props** | Parâmetros passados a um componente, como atributos. |
| **Estado (`useState`)** | Valor guardado entre desenhos; mudar redesenha a tela. |
| **Levantar o estado** | Guardar o estado no componente pai que precisa dele e passar para os filhos por props. |
| **`useEffect`** | Roda efeitos (URL, fetch, timers) depois do desenho; pode devolver uma "faxina". |
| **`useMemo` / `useRef`** | Guardar um cálculo / guardar um valor sem provocar redesenho. |
| **Contexto / Provider** | Componente (como `<Elements>`) que disponibiliza algo para todos os filhos. |
| **Variável de ambiente** | Configuração fora do código; no Vite, só as `VITE_*` vão ao navegador. |
| **Chave publicável / secreta** | `pk_test_` abre o formulário no navegador; `sk_test_` cria pagamentos no servidor. |
| **PaymentIntent** | O objeto "pagamento" da Stripe, com valor, status e `client_secret`. |
| **3D Secure** | Etapa extra de autenticação pedida pelo banco. |
| **Middleware** | Função no meio do caminho das requisições do servidor. |
| **Função serverless** | Função executada pela plataforma sob demanda, sem servidor fixo. |
| **Rate limit** | Limite de pedidos por tempo, para evitar abuso. |
| **iframe** | Página dentro da página; o formulário de cartão da Stripe roda num. |

**Documentação oficial:**

- React: [react.dev/learn](https://react.dev/learn)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · Variáveis: [vite.dev/guide/env-and-mode](https://vite.dev/guide/env-and-mode) · Plugins: [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin)
- Stripe — Payment Element: [docs.stripe.com/payments/payment-element](https://docs.stripe.com/payments/payment-element)
- Stripe — fluxo *deferred intent*: [docs.stripe.com/payments/accept-a-payment-deferred](https://docs.stripe.com/payments/accept-a-payment-deferred)
- Stripe — API de PaymentIntents: [docs.stripe.com/api/payment_intents](https://docs.stripe.com/api/payment_intents)
- Stripe — cartões de teste: [docs.stripe.com/testing](https://docs.stripe.com/testing)
- Stripe — Appearance API: [docs.stripe.com/elements/appearance-api](https://docs.stripe.com/elements/appearance-api)
- React Stripe.js: [docs.stripe.com/sdks/stripejs-react](https://docs.stripe.com/sdks/stripejs-react)
- Vercel Functions: [vercel.com/docs/functions](https://vercel.com/docs/functions)
- Clipboard API: [MDN](https://developer.mozilla.org/pt-BR/docs/Web/API/Clipboard/writeText)
