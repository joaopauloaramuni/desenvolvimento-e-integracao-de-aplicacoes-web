# 🧱 Tutorial: construindo o PixGenerator passo a passo

> Você vai construir, do zero, um gerador de **Pix** em React: a pessoa digita a chave, o nome e a cidade de quem recebe (e, se quiser, um valor), e a página mostra na hora o **QR Code** e o **Pix copia e cola**. De quebra, a página abre o código e mostra **campo a campo** como o Banco Central monta esse texto, e ainda tem um **leitor** que confere se um código colado está íntegro.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você não vai receber o castelo pronto: vai encaixar uma peça de cada vez, testar se ela encaixou e só então pegar a próxima. No final, o seu projeto vai ser igual ao que está nesta pasta.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e entender cada arquivo que ele gera.
- Separar **regra de negócio** (JavaScript puro, em `src/core/`) da **interface** (componentes React).
- Entender o formato **TLV** (Tag-Length-Value), usado pelo **BR Code** do Pix.
- Calcular um **CRC16**, o "dígito verificador" que impede códigos adulterados.
- Validar **CPF**, **CNPJ** (inclusive o alfanumérico de 2026), e-mail, celular e chave aleatória.
- Usar **componentes**, **props**, **estado** (`useState`), **valores calculados** (`useMemo`), **referências** (`useRef`) e um **hook personalizado**.
- Desenhar um QR Code com a biblioteca **qrcode.react**, copiar texto para a área de transferência e baixar a imagem em **PNG** e **SVG**.
- Publicar o site na **Vercel**.

## 🧰 Pré-requisitos

- **Node.js** 20 ou mais novo ([nodejs.org](https://nodejs.org/)). Confira no terminal:
  ```bash
  node -v
  npm -v
  ```
- Um editor de código (recomendado: **VS Code**).
- HTML, CSS e JavaScript básicos (funções, arrays, objetos, `import`/`export`).
- **Não precisa** de conta em API nem de chave secreta: tudo roda no navegador. Nenhum dado sai do computador.
- Opcional: conta gratuita na [Vercel](https://vercel.com/) (para o deploy, na última peça) e no GitHub.
- Opcional, mas muito recomendado: o **Manual de Padrões para Iniciação do Pix** do Banco Central. Há uma cópia em `docs/II_ManualdePadroesparaIniciacaodoPix.pdf`. Deixe-o aberto ao lado: tudo o que vamos montar vem dele.

---

## 🗺️ Mapa das peças

Vamos encaixar as peças nesta ordem. Repare que primeiro construímos o "motor" (sem nenhuma tela) e só depois a "carroceria" (a interface):

```text
Peça 1  → Projeto Vite do zero + limpeza + dependências
Peça 2  → Estilos globais e a "moldura" da página (PageLayout)
Peça 3  → Configurações centrais (pixConfig.js)
Peça 4  → Motor I: erros e limpeza de texto (exceptions.js, text.js)
Peça 5  → Motor II: o formato TLV (emv.js)
Peça 6  → Motor III: o CRC16 (crc16.js)
Peça 7  → Motor IV: as chaves Pix (keys.js)
Peça 8  → Motor V: montar, explicar, ler e validar o Pix (pix.js + index.js)
Peça 9  → O cérebro do formulário: hook usePixGenerator
Peça 10 → O formulário (PixForm.jsx)
Peça 11 → O resultado: QR Code, copiar e baixar (PixResult.jsx + utils/ + format.js)
Peça 12 → O raio X do código (PayloadBreakdown.jsx)
Peça 13 → O leitor de códigos (PixReader.jsx)
Peça 14 → Juntando tudo com abas (PixGenerator.jsx + App.jsx)
Peça 15 → Deploy na Vercel
```

E esta é a árvore de pastas que você terá no final:

```text
PixGenerator/
├── docs/                      ← manual do Banco Central (PDF)
├── public/
│   ├── favicon.png
│   └── pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/
│   │   │   ├── PageLayout.jsx
│   │   │   └── PageLayout.css
│   │   └── PixGenerator/
│   │       ├── PixGenerator.jsx
│   │       ├── PixForm.jsx
│   │       ├── PixResult.jsx
│   │       ├── PayloadBreakdown.jsx
│   │       ├── PixReader.jsx
│   │       ├── usePixGenerator.js
│   │       ├── format.js
│   │       └── PixGenerator.css
│   ├── core/                  ← regra de negócio, SEM React
│   │   ├── pix.js
│   │   ├── keys.js
│   │   ├── emv.js
│   │   ├── crc16.js
│   │   ├── text.js
│   │   ├── exceptions.js
│   │   └── index.js
│   ├── config/pixConfig.js
│   ├── utils/
│   │   ├── clipboard.js
│   │   └── download.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end. Ele monta um servidor local que recarrega a página sozinho a cada vez que você salva um arquivo.

No terminal, dentro da pasta onde você guarda seus projetos:

```bash
npm create vite@latest PixGenerator -- --template react
cd PixGenerator
npm install
```

- `npm create vite@latest` baixa o criador de projetos do Vite.
- `--template react` escolhe o modelo React com JavaScript (sem TypeScript).
- `npm install` baixa as bibliotecas listadas no `package.json` para a pasta `node_modules`.

Abra o `package.json` e troque o `"name"` para `"pix-generator"` (nome de pacote npm usa letras minúsculas e hífen).

### 1.2 Instalando as duas bibliotecas extras

```bash
npm install qrcode.react react-icons
```

| Biblioteca | Para que serve aqui |
| --- | --- |
| `react` / `react-dom` | O React em si (já vieram com o template, versão 19). |
| `qrcode.react` | Desenha um QR Code como `<svg>` a partir de um texto. Usaremos o componente `QRCodeSVG`. |
| `react-icons` | Milhares de ícones prontos como componentes. Inclusive o logo do Pix (`FaPix`). |
| `vite` + `@vitejs/plugin-react` | (desenvolvimento) Servidor local e build; o plugin ensina o Vite a entender JSX. |
| `oxlint` | (desenvolvimento) Aponta erros e más práticas no código (`npm run lint`). Já vem no template atual. |

🤔 **Por que não usar uma biblioteca de Pix pronta?** Existem várias no npm, mas o objetivo aqui é **aprender**. Vamos montar o código do Pix à mão, campo por campo, para você entender o que existe dentro de um "copia e cola".

Confira que o seu `package.json` ficou parecido com isto (as versões podem ser um pouco mais novas):

```json
"dependencies": {
  "qrcode.react": "^4.2.0",
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-icons": "^5.7.0"
}
```

### 1.3 Limpando o template

O Vite cria uma página de demonstração (um contador com logos). Vamos jogar fora o que não usaremos:

1. Apague `src/App.css` e a pasta `src/assets/` inteira (a logo do React e do Vite).
2. Apague `public/vite.svg`.
3. Crie a pasta `src/assets/images/` e coloque nela a imagem `pucminas-logo.png` (copie do projeto final). Coloque também `favicon.png` e `pucminas-logo.png` em `public/`.
4. Apague todo o conteúdo de `src/index.css` (vamos reescrever na Peça 2).

Agora deixe o `src/App.jsx` bem simples, só para testar:

```jsx
function App() {
  return <h1>Olá, Pix!</h1>;
}

export default App;
```

O `src/main.jsx` gerado pelo Vite já está quase pronto. Confira que ele está assim:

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

O que acontece aqui:

- `createRoot(document.getElementById("root"))` pega a `<div id="root">` do `index.html` e diz ao React: "é aqui dentro que você desenha".
- `.render(<App />)` desenha o componente `App` lá dentro.
- `<StrictMode>` é um "modo rigoroso" que só existe em desenvolvimento: ele roda algumas coisas duas vezes de propósito para revelar bugs cedo.

### 1.4 Ajustando o `index.html`

Troque o idioma, o título, o favicon e carregue a fonte **Montserrat** do Google Fonts:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Pix Generator - React</title>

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

O `vite.config.js` não precisa de mudança: ele só registra o plugin do React.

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

Abra `http://localhost:5173`. Você deve ver **"Olá, Pix!"** com a fonte padrão do navegador e o favicon novo na aba.

⚠️ **Erro comum:** rodar `npm run dev` fora da pasta do projeto. Se aparecer `Missing script: "dev"`, você está na pasta errada: use `cd PixGenerator`.

---

## Peça 2 — Estilos globais e a moldura da página

### 2.1 O que é um componente?

Um **componente** React é uma função JavaScript que devolve um pedaço de tela escrito em **JSX** (um "HTML dentro do JavaScript"). Você cria uma vez e reutiliza como se fosse uma tag nova: `<PageLayout>`, `<PixForm>`...

Componentes recebem dados por **props** (de *properties*), exatamente como uma tag HTML recebe atributos: `<img src="..." alt="...">`. Em React: `<PageLayout title="Gerador de Pix" />`.

### 2.2 Variáveis CSS e o corpo da página

No `src/index.css`, comece com um reset e as **variáveis CSS** (a paleta azul da PUC Minas):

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
  /* ...e as cores de erro, sucesso e aviso */
  --error-background: #fef2f2;
  --error-border: #fecaca;
  --error-text: #b91c1c;

  --radius: 12px;
}
```

🤔 **Por que variáveis CSS?** Se um dia o azul mudar, você troca em **um** lugar (`--brand`) e a página inteira acompanha. Em qualquer outro CSS você usa `color: var(--brand);`.

Em seguida, o `body` centraliza o conteúdo, usa a Montserrat e um fundo com dois brilhos suaves (`radial-gradient`); o `#root` ocupa a largura toda; e `input, button, select, textarea { font-family: inherit; }` faz os campos herdarem a fonte (por padrão eles não herdam!). Por fim, duas `@media` reduzem o `padding` em telas pequenas. Consulte o `src/index.css` final para os detalhes visuais (as variáveis de sucesso e aviso, `--surface-muted`, `--placeholder` etc.).

### 2.3 O componente `PageLayout`

Crie `src/components/PageLayout/PageLayout.jsx`. Ele é a "moldura": uma faixa azul no topo com a logo da PUC e o nome do app, um título, o conteúdo e um rodapé.

Primeiro os imports:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import "./PageLayout.css";
```

- Importar uma imagem no Vite devolve o **endereço final** dela (uma string), que usamos no `src`.
- Importar um `.css` aplica aquele CSS à página.

Agora a função. Repare na lista de props entre chaves:

```jsx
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

Três ideias novas de uma vez:

1. **Desestruturação** `({ icon: Icon, brand, ... })`: pega cada prop pelo nome. O `icon: Icon` **renomeia** a prop para começar com maiúscula, porque o JSX só entende `<Icon />` como componente se o nome começar com letra maiúscula.
2. **`className`** em vez de `class`: `class` é palavra reservada do JavaScript.
3. **`{Icon && <Icon />}`**: renderização condicional. Se `Icon` não foi passado, nada aparece.

Continue com o título, o conteúdo e o rodapé:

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
  </div>
);

export default PageLayout;
```

`children` é uma prop especial: é **tudo o que você colocar entre a tag de abertura e a de fechamento**. Assim, `<PageLayout> <PixGenerator /> </PageLayout>` coloca o gerador dentro do `<main>`.

### 2.4 O CSS da moldura

Crie `PageLayout.css` com as classes `.page-container` (o card branco, `width: min(1080px, 94vw)`, borda arredondada e sombra), `.page-hero` (faixa de 220px com `linear-gradient(145deg, var(--brand-deep), var(--brand))` e círculos decorativos em `::before`/`::after`), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`, além das regras responsivas. Esse arquivo é puramente visual: copie a ideia do arquivo final no repositório.

### 2.5 Testando a moldura

Atualize o `App.jsx`:

```jsx
import { FaPix } from "react-icons/fa6";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={FaPix}
      brand="Pix Generator"
      title="Gerador de Pix"
      description="Gere o QR Code e o Pix copia e cola de uma chave, com ou sem valor, e veja campo a campo como o BR Code do Banco Central é montado."
    >
      <p>Em breve, o gerador aqui.</p>
    </PageLayout>
  );
}

export default App;
```

Repare que passamos `icon={FaPix}` **sem** os sinais `< />`: estamos entregando o componente em si (a "forma"), e quem decide quando desenhá-lo é o `PageLayout`.

### ✅ Checkpoint 2

A página agora mostra um card branco com a faixa azul, a logo da PUC, o ícone do Pix com "Pix Generator", o título "Gerador de Pix" e o texto "Em breve, o gerador aqui." no meio.

---

## Peça 3 — As configurações centrais

Antes de escrever lógica, juntamos num só arquivo todos os "números mágicos" do projeto. Crie `src/config/pixConfig.js`:

```js
const PIX_CONFIG = {
  // Identificador do arranjo Pix dentro do campo 26
  GUI: "br.gov.bcb.pix",

  // Tipos de chave aceitos no formulário
  KEY_TYPES: [
    { value: "cpf", label: "CPF", placeholder: "123.456.789-09" },
    { value: "cnpj", label: "CNPJ", placeholder: "12.ABC.345/01DE-35" },
    { value: "email", label: "E-mail", placeholder: "fulano@exemplo.com.br" },
    { value: "phone", label: "Celular", placeholder: "(31) 99999-9999" },
    { value: "random", label: "Aleatória", placeholder: "123e4567-e12b-12d1-a456-426655440000" },
  ],
  DEFAULT_KEY_TYPE: "cpf",
```

Depois, os limites que o manual do Banco Central impõe:

```js
  MAX_NAME: 25,                // campo 59 (nome do recebedor)
  MAX_CITY: 15,                // campo 60 (cidade)
  MAX_TXID: 25,                // campo 62-05 (identificador)
  MAX_ACCOUNT_INFO: 99,        // campo 26 inteiro
  MAX_AMOUNT: 9999999999.99,   // campo 54 tem até 13 caracteres
  EMPTY_TXID: "***",           // sem identificador, usa "***"
```

E as opções do QR Code e os dados do botão "Preencher exemplo":

```js
  QR_SIZES: [
    { value: 200, label: "Pequeno (200 px)" },
    { value: 280, label: "Médio (280 px)" },
    { value: 400, label: "Grande (400 px)" },
  ],
  DEFAULT_QR_SIZE: 280,
  QR_LEVEL: "M",          // correção de erro recomendada para BR Code
  QR_MARGIN: 4,           // "zona de silêncio" em módulos
  QR_DOWNLOAD_SIZE: 1024, // PNG baixado sai com 1024 × 1024 px

  EXAMPLE: {
    keyType: "email",
    key: "pix@pucminas.br",
    name: "PUC Minas",
    city: "Belo Horizonte",
    amount: "25,90",
    txid: "LANCHE0042",
    description: "Lanche da cantina",
    singleUse: false,
  },
};

export default PIX_CONFIG;
```

🤔 **Por que assim?** Quando o professor pedir "aumente o QR Code baixado para 2048 px", você não precisa caçar o número no meio dos componentes: muda aqui e pronto.

### ✅ Checkpoint 3

Nada muda na tela (ainda não usamos o arquivo). Só confira que o Vite não mostrou erro no terminal.

---

## Peça 4 — Motor I: erros do domínio e limpeza de texto

A partir daqui vamos construir a pasta `src/core/`. **Nenhum arquivo dela importa React.** Isso é proposital: a regra do Pix poderia ser usada num servidor Node, num app de terminal ou em outro framework.

### 4.1 Erros com "endereço"

Crie `src/core/exceptions.js`:

```js
export class PixValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "PixValidationError";
    this.field = field;
  }
}

export class PixParseError extends Error {
  constructor(message) {
    super(message);
    this.name = "PixParseError";
  }
}
```

- `extends Error` cria um tipo próprio de erro, que depois conseguimos reconhecer com `instanceof`.
- O `field` do `PixValidationError` diz **qual campo** do formulário está errado (`"key"`, `"name"`, `"amount"`...). Assim a tela consegue mostrar a mensagem embaixo do campo certo.
- `PixParseError` é para o leitor, quando o código colado está malformado.

### 4.2 Limpando textos

O BR Code só aceita caracteres **ASCII imprimíveis**: nada de acento, ç ou emoji. Crie `src/core/text.js`:

```js
export function toAscii(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
```

Passo a passo:

1. `String(text ?? "")`: se vier `null` ou `undefined`, vira `""` (o operador `??` escolhe o lado direito quando o esquerdo é nulo).
2. `.normalize("NFD")`: separa a letra do acento. "ã" vira "a" + "~".
3. O primeiro `replace` apaga os acentos soltos (faixa Unicode `̀` a `ͯ`).
4. O segundo apaga qualquer coisa fora do ASCII imprimível (do espaço `\x20` ao `~` `\x7E`).
5. O terceiro troca vários espaços seguidos por um só.

Agora três funções auxiliares, que se apoiam na primeira:

```js
/** Nome e cidade: sem acento, em maiúsculas e cortado no tamanho máximo. */
export function toMerchantText(text, max) {
  return toAscii(text).toUpperCase().slice(0, max).trim();
}

/** Identificador da transação: só letras e números. */
export function toTxid(text, max) {
  return toAscii(text).replace(/[^A-Za-z0-9]/g, "").slice(0, max);
}

/** Só os dígitos de um texto. */
export function onlyDigits(text) {
  return String(text ?? "").replace(/\D/g, "");
}
```

Exemplo: `toMerchantText("São João del-Rei", 15)` devolve `"SAO JOAO DEL-RE"`. É exatamente o que os apps dos bancos fazem.

### ✅ Checkpoint 4

Teste rápido sem tela: no `App.jsx`, importe temporariamente `import { toMerchantText } from "./core/text";` e coloque `console.log(toMerchantText("São João del-Rei", 15));` antes do `return`. Abra o **Console** do navegador (F12): deve aparecer `SAO JOAO DEL-RE`. Depois apague o teste.

---

## Peça 5 — Motor II: o formato TLV

### 5.1 Entendendo o BR Code

Abra o Pix copia e cola de qualquer banco e você verá algo assim (o exemplo oficial do manual):

```text
00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D
```

Parece bagunça, mas é uma fila de **campos TLV** (*Tag-Length-Value*): **ID** (2 dígitos) + **tamanho** (2 dígitos) + **valor**. Separando:

```text
00 02 01                → versão "01"
26 58 ...               → conta do recebedor (58 caracteres, com subcampos dentro)
52 04 0000              → categoria
53 03 986               → moeda (986 = real)
58 02 BR                → país
59 13 Fulano de Tal     → nome (13 caracteres)
60 08 BRASILIA          → cidade
62 07 0503***           → dados adicionais (subcampo 05 = "***")
63 04 1D3D              → CRC16
```

🤔 **Analogia:** é como uma estante de caixas etiquetadas. Cada etiqueta diz "o que é" (ID) e "quantos itens cabem" (tamanho). Quem lê sabe exatamente onde uma caixa termina e a próxima começa, sem precisar de vírgulas.

### 5.2 Montando um campo

Crie `src/core/emv.js`:

```js
export function tlv(id, value) {
  const size = String(value.length).padStart(2, "0");
  if (value.length > 99) {
    throw new RangeError(`O campo ${id} passou de 99 caracteres.`);
  }
  return `${id}${size}${value}`;
}
```

`padStart(2, "0")` completa com zero à esquerda: tamanho 2 vira `"02"`. Por isso, `tlv("58", "BR")` devolve `"5802BR"`. Como o tamanho tem só 2 dígitos, nenhum campo pode passar de 99 caracteres.

### 5.3 Lendo uma fila de campos

O caminho inverso: dado o texto, separar os campos.

```js
export function parseTlv(text) {
  const fields = [];
  let pos = 0;

  while (pos < text.length) {
    const id = text.slice(pos, pos + 2);
    const sizeText = text.slice(pos + 2, pos + 4);

    if (!/^\d{2}$/.test(id) || !/^\d{2}$/.test(sizeText)) {
      throw new SyntaxError(`Campo inválido na posição ${pos + 1}.`);
    }
```

Um "cursor" `pos` anda pelo texto. Em cada volta, os 2 primeiros caracteres são o ID e os 2 seguintes, o tamanho. Se não forem dígitos, o texto está quebrado.

```js
    const size = Number(sizeText);
    const value = text.slice(pos + 4, pos + 4 + size);

    if (value.length !== size) {
      throw new SyntaxError(`O campo ${id} diz ter ${size} caracteres, mas o texto acabou antes.`);
    }

    fields.push({ id, size, value, start: pos });
    pos += 4 + size;
  }

  return fields;
}
```

Guardamos também `start` (onde o campo começa no texto). Ele vai servir de **chave única** nas listas do React, na Peça 12.

### ✅ Checkpoint 5

No console do navegador (com um `console.log` temporário no `App.jsx`), `parseTlv("5802BR5913Fulano de Tal")` deve mostrar dois objetos: `{ id: "58", size: 2, value: "BR", start: 0 }` e `{ id: "59", size: 13, value: "Fulano de Tal", start: 6 }`.

---

## Peça 6 — Motor III: o CRC16

O último campo (63) é um **código de verificação** de 4 caracteres hexadecimais. Ele é calculado a partir de **todo o texto anterior**, incluindo o próprio `"6304"`. Se alguém trocar um único caractere do código (por exemplo, a chave, para desviar o dinheiro), o CRC deixa de bater e o banco recusa.

🤔 **Analogia:** é parecido com os dígitos verificadores do CPF, só que para um texto inteiro.

Crie `src/core/crc16.js`:

```js
export function crc16(payload) {
  const bytes = new TextEncoder().encode(payload);
  let crc = 0xffff;
```

- `TextEncoder` transforma o texto em uma lista de **bytes** (números de 0 a 255).
- `0xffff` é o valor inicial que a norma exige (o `0x` indica número em hexadecimal).

```js
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}
```

Você não precisa decorar a matemática, só entender a ideia: cada byte é "misturado" ao `crc` com operações de bits (`^` = XOR, `<<` = deslocar para a esquerda, `&` = E bit a bit). O número `0x1021` é o **polinômio** do CRC16-CCITT, definido pela norma. `crc &= 0xffff` mantém o resultado em 16 bits. No final, convertemos para hexadecimal maiúsculo com 4 dígitos.

### ✅ Checkpoint 6

Este é o teste mais importante do projeto. Com um `console.log` temporário:

```js
crc16("00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304")
```

deve devolver **`"1D3D"`**, exatamente o final do exemplo oficial do Banco Central. Se bateu, seu CRC está certo. 🎉

⚠️ **Erro comum:** esquecer o `"6304"` no fim do texto. O CRC inclui o ID e o tamanho do próprio campo 63.

---

## Peça 7 — Motor IV: as chaves Pix

A chave vai no código **no formato oficial**, não do jeito que a pessoa digitou:

| Tipo | Você digita | Vai no código |
| --- | --- | --- |
| CPF | `123.456.789-09` | `12345678909` |
| CNPJ | `12.ABC.345/01DE-35` | `12ABC34501DE35` |
| E-mail | `Fulano@Exemplo.com.br` | `fulano@exemplo.com.br` |
| Celular | `(31) 99999-9999` | `+5531999999999` |
| Aleatória | `123E4567-E12B-...` | `123e4567-e12b-...` |

Crie `src/core/keys.js` e comece com os imports e duas expressões regulares:

```js
import { PixValidationError } from "./exceptions";
import { onlyDigits } from "./text";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;
```

### 7.1 Validando o CPF

O CPF tem 9 dígitos + 2 **dígitos verificadores** calculados pelo "módulo 11":

```js
export function isValidCpf(value) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const digit = (size) => {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(cpf[i]) * (size + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}
```

- A regex `/^(\d)\1{10}$/` recusa CPFs com todos os dígitos iguais (`111.111.111-11`), que passariam na conta mas não existem.
- `digit(9)` calcula o 1º verificador usando os 9 primeiros dígitos com pesos 10, 9, 8...; `digit(10)` calcula o 2º com os 10 primeiros e pesos 11, 10, 9...

### 7.2 Validando o CNPJ (inclusive o alfanumérico)

Desde julho de 2026 a Receita emite **CNPJ com letras** nas 12 primeiras posições. O truque: cada caractere vale **código ASCII − 48**. Assim, `"0"` a `"9"` continuam valendo 0 a 9, e `"A"` vale 17, `"B"` 18...

```js
export function normalizeCnpj(value) {
  return String(value ?? "").toUpperCase().replace(/[^0-9A-Z]/g, "");
}

export function isValidCnpj(value) {
  const cnpj = normalizeCnpj(value);
  if (!/^[0-9A-Z]{12}\d{2}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false;

  const digit = (size) => {
    let sum = 0;
    let weight = size - 7; // 5 para o 1º dígito, 6 para o 2º
    for (let i = 0; i < size; i++) {
      sum += (cnpj.charCodeAt(i) - 48) * weight;
      weight = weight === 2 ? 9 : weight - 1;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  return digit(12) === Number(cnpj[12]) && digit(13) === Number(cnpj[13]);
}
```

`charCodeAt(i)` dá o código ASCII do caractere. Os pesos vão de 5 (ou 6) descendo até 2 e voltam para 9: é a regra oficial do CNPJ.

### 7.3 Formatando para leitura humana

Três funções curtas que usam grupos da regex (`$1`, `$2`...) para recolocar pontos e traços:

```js
export function formatCpf(cpf) {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

export function formatCnpj(cnpj) {
  return cnpj.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5");
}

export function formatPhone(phone) {
  return phone.replace(/^\+55(\d{2})(\d{5})(\d{4})$/, "+55 ($1) $2-$3");
}
```

### 7.4 `normalizeKey`: conferir e converter

Esta é a função principal do arquivo. Ela recebe o tipo e o texto digitado, e devolve a chave no formato do BR Code **ou lança um erro** dizendo o que está errado:

```js
export function normalizeKey(type, raw) {
  const text = String(raw ?? "").trim();
  const fail = (message) => {
    throw new PixValidationError("key", message);
  };

  if (!text) fail("Informe a chave Pix.");

  switch (type) {
    case "cpf": {
      const cpf = onlyDigits(text);
      if (cpf.length !== 11) fail("O CPF tem 11 dígitos.");
      if (!isValidCpf(cpf)) fail("CPF inválido: confira os dígitos verificadores.");
      return cpf;
    }
```

A função `fail` é um atalho para não repetir `throw new PixValidationError("key", ...)` em toda linha. Os outros casos seguem a mesma receita:

```js
    case "cnpj": {
      const cnpj = normalizeCnpj(text);
      if (cnpj.length !== 14) fail("O CNPJ tem 14 caracteres.");
      if (!isValidCnpj(cnpj)) fail("CNPJ inválido: confira os dígitos verificadores.");
      return cnpj;
    }

    case "email": {
      const email = text.toLowerCase();
      if (email.length > 77) fail("O e-mail pode ter no máximo 77 caracteres.");
      if (!EMAIL.test(email)) fail("E-mail inválido.");
      return email;
    }
```

O celular merece atenção: aceitamos com ou sem o `55` na frente e devolvemos sempre com `+55`:

```js
    case "phone": {
      let digits = onlyDigits(text);
      if (digits.length === 13 && digits.startsWith("55")) digits = digits.slice(2);
      if (digits.length !== 11) fail("Use DDD + número com 9 dígitos, por exemplo (31) 99999-9999.");
      if (digits[2] !== "9") fail("A chave Pix de telefone é um celular: o número começa com 9.");
      if (Number(digits.slice(0, 2)) < 11) fail("DDD inválido.");
      return `+55${digits}`;
    }

    case "random": {
      const uuid = text.toLowerCase();
      if (!UUID.test(uuid)) fail("A chave aleatória tem 36 caracteres, no formato 8-4-4-4-12.");
      return uuid;
    }

    default:
      fail("Escolha o tipo da chave.");
  }
}
```

### 7.5 Descobrir o tipo de uma chave pronta

O leitor de códigos (Peça 13) recebe uma chave já no formato do BR Code e precisa adivinhar o tipo. A ordem dos testes importa (o mais específico primeiro):

```js
export function detectKeyType(key) {
  if (UUID.test(key)) return "random";
  if (/^\+55\d{10,11}$/.test(key)) return "phone";
  if (key.includes("@")) return "email";
  if (/^\d{11}$/.test(key) && isValidCpf(key)) return "cpf";
  if (/^[0-9A-Z]{12}\d{2}$/.test(key) && isValidCnpj(key)) return "cnpj";
  return "unknown";
}

export function formatKey(type, key) {
  if (type === "cpf") return formatCpf(key);
  if (type === "cnpj") return formatCnpj(key);
  if (type === "phone") return formatPhone(key);
  return key;
}
```

### ✅ Checkpoint 7

Com `console.log` temporários:

- `normalizeKey("phone", "(31) 99999-9999")` → `"+5531999999999"`
- `normalizeKey("cpf", "123.456.789-09")` → `"12345678909"`
- `normalizeKey("cpf", "123.456.789-00")` → lança erro "CPF inválido..." (veja em vermelho no console)
- `isValidCnpj("12.ABC.345/01DE-35")` → `true`

---

## Peça 8 — Motor V: montar, explicar, ler e validar o Pix

Agora juntamos tudo em `src/core/pix.js`. É o arquivo maior do projeto, então vamos em partes.

### 8.1 Imports e nomes dos campos

```js
import PIX_CONFIG from "../config/pixConfig";
import { crc16 } from "./crc16";
import { parseTlv, tlv } from "./emv";
import { PixParseError, PixValidationError } from "./exceptions";
import { detectKeyType, normalizeKey } from "./keys";
import { toAscii, toMerchantText, toTxid } from "./text";

export const FIELD_NAMES = {
  "00": "Versão do payload",
  "01": "Método de iniciação",
  26: "Conta do recebedor",
  "26.00": "Arranjo (GUI)",
  "26.01": "Chave Pix",
  "26.02": "Descrição",
  52: "Categoria (MCC)",
  53: "Moeda",
  54: "Valor",
  58: "País",
  59: "Nome do recebedor",
  60: "Cidade",
  61: "CEP",
  62: "Dados adicionais",
  "62.05": "Identificador (txid)",
  63: "CRC16",
};
```

Esse "dicionário" vai dar nome a cada linha da tabela "Campos do código". Subcampos usam o formato `"pai.filho"` (`"26.01"` = subcampo 01 dentro do campo 26).

### 8.2 Entendendo o valor digitado

As pessoas digitam valores de vários jeitos: `25`, `25,90`, `1.234,56`, `R$ 25,90`. O BR Code quer `25.90`.

```js
export function parseAmount(raw) {
  const text = String(raw ?? "").trim().replace(/\s|R\$/g, "");
  if (!text) return null;

  // Com vírgula, o padrão é brasileiro: ponto separa milhar e vírgula separa centavos
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new PixValidationError("amount", "Valor inválido. Use, por exemplo, 25,90.");
  }

  const amount = Number(normalized);
  if (amount <= 0) throw new PixValidationError("amount", "O valor precisa ser maior que zero.");
  if (amount > PIX_CONFIG.MAX_AMOUNT) throw new PixValidationError("amount", "Valor alto demais.");
  return amount;
}
```

Campo vazio devolve `null`: significa **valor livre** (quem paga digita o valor no app do banco).

### 8.3 `buildPix`: do formulário ao código

Primeiro, limpamos e validamos cada dado:

```js
export function buildPix(data) {
  const key = normalizeKey(data.keyType, data.key);

  const name = toMerchantText(data.name, PIX_CONFIG.MAX_NAME);
  if (!name) throw new PixValidationError("name", "Informe o nome de quem recebe.");

  const city = toMerchantText(data.city, PIX_CONFIG.MAX_CITY);
  if (!city) throw new PixValidationError("city", "Informe a cidade de quem recebe.");

  const amount = parseAmount(data.amount);
  const txid = toTxid(data.txid, PIX_CONFIG.MAX_TXID) || PIX_CONFIG.EMPTY_TXID;
  let description = toAscii(data.description);
```

O campo 26 (conta do recebedor) contém três subcampos: o GUI `br.gov.bcb.pix`, a chave e a descrição. E ele inteiro tem no **máximo 99 caracteres**. Por isso, quanto maior a chave, menos espaço sobra para a descrição:

```js
  const accountBase = tlv("00", PIX_CONFIG.GUI) + tlv("01", key);
  const room = PIX_CONFIG.MAX_ACCOUNT_INFO - accountBase.length - 4;
  if (description.length > room) {
    if (room <= 0) description = "";
    else {
      throw new PixValidationError(
        "description",
        `Com essa chave, a descrição pode ter no máximo ${room} caracteres.`
      );
    }
  }
  const accountInfo = accountBase + (description ? tlv("02", description) : "");
```

(O `- 4` desconta o ID e o tamanho do próprio subcampo 02.)

Agora a parte mais bonita: o código inteiro é só uma **concatenação de campos TLV**, na ordem do manual:

```js
  const body =
    tlv("00", "01") +
    (data.singleUse ? tlv("01", "12") : "") +
    tlv("26", accountInfo) +
    tlv("52", "0000") +
    tlv("53", "986") +
    (amount ? tlv("54", amount.toFixed(2)) : "") +
    tlv("58", "BR") +
    tlv("59", name) +
    tlv("60", city) +
    tlv("62", tlv("05", txid)) +
    "6304";

  return {
    payload: body + crc16(body),
    key,
    name,
    city,
    amount,
    txid,
    description,
  };
}
```

Repare:

- Campos opcionais usam o operador ternário: se não houver valor, entra `""` (nada).
- `tlv("62", tlv("05", txid))` é um **campo dentro de campo** (um "template").
- O texto termina com `"6304"` e o CRC calculado é colado no fim. Peça 6 encaixada! 🧱

Uma função extra calcula quanto espaço sobra para a descrição (o formulário usa no contador do campo):

```js
export function descriptionRoom(key) {
  const used = tlv("00", PIX_CONFIG.GUI).length + 4 + String(key ?? "").length + 4;
  return Math.max(0, PIX_CONFIG.MAX_ACCOUNT_INFO - used);
}
```

### 8.4 `explainPayload`: o código em lista de campos

Para a tabela "Campos do código", transformamos o texto em uma lista e abrimos os templates (campos 26 a 51 e 62):

```js
const TEMPLATES = new Set(["26", "62"]);

export function explainPayload(payload) {
  return parseTlv(payload).map((field) => {
    const item = { ...field, name: FIELD_NAMES[field.id] ?? `Campo ${field.id}` };

    const isAccount = Number(field.id) >= 26 && Number(field.id) <= 51;
    if (isAccount || TEMPLATES.has(field.id)) {
      try {
        item.children = parseTlv(field.value).map((child) => ({
          ...child,
          name: FIELD_NAMES[`${isAccount ? "26" : field.id}.${child.id}`] ?? `Subcampo ${child.id}`,
        }));
      } catch {
        item.children = null;
      }
    }
    return item;
  });
}
```

`{ ...field, name }` é o **spread**: copia todas as propriedades de `field` e acrescenta `name`.

### 8.5 `parsePix`: o caminho de volta

O leitor recebe um código colado e precisa: limpar, conferir o começo, separar os campos, conferir o CRC e extrair os dados.

```js
export function parsePix(raw) {
  const payload = String(raw ?? "").replace(/[\r\n\t]/g, "").trim();
  if (!payload) throw new PixParseError("Cole um código Pix copia e cola.");
  if (!payload.startsWith("000201")) {
    throw new PixParseError('Isto não parece um código Pix: ele sempre começa com "000201".');
  }

  let fields;
  try {
    fields = explainPayload(payload);
  } catch (error) {
    throw new PixParseError(`Código malformado. ${error.message}`);
  }

  const crcField = fields.at(-1);
  if (crcField?.id !== "63" || crcField.size !== 4) {
    throw new PixParseError("O código precisa terminar com o campo 63 (CRC16, 4 caracteres).");
  }

  const crcExpected = crc16(payload.slice(0, -4));
```

`fields.at(-1)` pega o **último** item do array. `payload.slice(0, -4)` é o texto sem os 4 últimos caracteres (o CRC): recalculamos sobre ele e depois comparamos.

```js
  const get = (id) => fields.find((f) => f.id === id);
  const sub = (field, id) => field?.children?.find((c) => c.id === id)?.value ?? "";

  const account = fields.find(
    (f) => Number(f.id) >= 26 && Number(f.id) <= 51 && sub(f, "00").toLowerCase() === PIX_CONFIG.GUI
  );
  if (!account) throw new PixParseError('O código não tem a conta Pix ("br.gov.bcb.pix").');

  const key = sub(account, "01") || null;
  const amountText = get("54")?.value;

  return {
    payload,
    fields,
    crcOk: crcExpected === crcField.value.toUpperCase(),
    crcExpected,
    crcFound: crcField.value,
    key,
    keyType: key ? detectKeyType(key) : "dynamic",
    dynamicUrl: sub(account, "25") || null, // Pix dinâmico: URL em vez de chave
    description: sub(account, "02"),
    name: get("59")?.value ?? "",
    city: get("60")?.value ?? "",
    amount: amountText ? Number(amountText) : null,
    txid: sub(get("62"), "05"),
    singleUse: get("01")?.value === "12",
  };
}
```

O `?.` (**encadeamento opcional**) evita erro quando algo não existe: `get("54")?.value` devolve `undefined` em vez de quebrar se não houver campo 54.

🤔 **Por que o objeto devolvido tem `key`, `name`, `city`, `amount`...?** Porque é o **mesmo formato** que o `buildPix` devolve. Assim, o mesmo componente que mostra o Pix gerado poderá mostrar o Pix lido. Reaproveitamento de peças!

### 8.6 `validatePix`: todos os erros de uma vez

O `buildPix` para no **primeiro** erro. Mas o formulário quer saber **todos** os erros, para marcar cada campo. A solução: rodar cada verificação dentro de um `try/catch` e anotar o erro pelo `field`:

```js
export function validatePix(data) {
  const errors = {};
  const check = (fn) => {
    try {
      fn();
    } catch (error) {
      if (!(error instanceof PixValidationError)) throw error;
      errors[error.field] ??= error.message;
    }
  };

  check(() => normalizeKey(data.keyType, data.key));
  check(() => {
    if (!toMerchantText(data.name, PIX_CONFIG.MAX_NAME)) {
      throw new PixValidationError("name", "Informe o nome de quem recebe.");
    }
  });
  check(() => {
    if (!toMerchantText(data.city, PIX_CONFIG.MAX_CITY)) {
      throw new PixValidationError("city", "Informe a cidade de quem recebe.");
    }
  });
  check(() => parseAmount(data.amount));
  if (!errors.key) check(() => buildPix(data)); // descrição longa demais para a chave

  return errors;
}
```

- `errors[error.field] ??= error.message` só grava se aquele campo ainda não tiver erro (guarda o primeiro).
- Se o erro **não** for de validação (um bug de verdade), ele é relançado: não queremos esconder bugs.
- Resultado: `{}` quando está tudo certo, ou algo como `{ key: "Informe a chave Pix.", city: "..." }`.

### 8.7 A "porta de entrada" do motor

Crie `src/core/index.js`, que reexporta o que a interface vai usar:

```js
// Regra de negócio do Pix (sem React): pode ser usada em qualquer projeto JavaScript
export { buildPix, validatePix, parsePix, parseAmount, explainPayload, descriptionRoom, FIELD_NAMES } from "./pix";
export { normalizeKey, detectKeyType, formatKey, isValidCpf, isValidCnpj } from "./keys";
export { crc16 } from "./crc16";
export { tlv, parseTlv } from "./emv";
export { PixValidationError, PixParseError } from "./exceptions";
```

Assim, os componentes escrevem só `import { buildPix } from "../../core";` sem precisar saber em qual arquivo cada função mora.

### ✅ Checkpoint 8

Teste temporário no `App.jsx`:

```js
import { buildPix, parsePix } from "./core";
const { payload } = buildPix({ keyType: "email", key: "pix@pucminas.br", name: "PUC Minas", city: "Belo Horizonte", amount: "25,90" });
console.log(payload);
console.log(parsePix(payload).crcOk); // true
```

O console deve mostrar um código começando com `000201` e terminando com 4 caracteres hexadecimais, e depois `true`. O motor está pronto! Apague o teste.

---

## Peça 9 — O cérebro do formulário: o hook `usePixGenerator`

### 9.1 Estado: a memória do componente

Uma variável comum (`let x = 1`) é esquecida toda vez que o React redesenha o componente. Para **lembrar** valores entre um desenho e outro, usamos o **estado**:

```js
const [form, setForm] = useState(EMPTY_FORM);
```

- `form` é o valor atual.
- `setForm` é a única forma de mudá-lo. Ao chamá-la, o React **redesenha** a tela com o valor novo.

🤔 **Analogia:** o estado é o placar de um jogo. Você não rabisca o placar direto; avisa o juiz (`setForm`) e ele atualiza o painel para todo mundo ver.

### 9.2 `useMemo`: contas que só refazemos quando precisa

`useMemo(() => conta(), [dependências])` guarda o resultado de uma conta e só refaz quando alguma dependência muda. Aqui, sempre que o `form` mudar (a cada tecla), recalculamos os erros e o código.

### 9.3 O que é um hook personalizado?

Um **hook** é uma função cujo nome começa com `use` e que usa outros hooks dentro (`useState`, `useMemo`...). Criamos o nosso para tirar toda a lógica do formulário de dentro dos componentes visuais.

Crie `src/components/PixGenerator/usePixGenerator.js`:

```js
import { useMemo, useState } from "react";
import PIX_CONFIG from "../../config/pixConfig";
import { buildPix, descriptionRoom, normalizeKey, validatePix } from "../../core";

const EMPTY_FORM = {
  keyType: PIX_CONFIG.DEFAULT_KEY_TYPE,
  key: "",
  name: "",
  city: "",
  amount: "",
  txid: "",
  description: "",
  singleUse: false,
};
```

Dentro do hook, dois estados: os dados do formulário e quais campos a pessoa **já visitou** (`touched`):

```js
export default function usePixGenerator() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validatePix(form), [form]);
  const result = useMemo(
    () => (Object.keys(errors).length === 0 ? buildPix(form) : null),
    [form, errors]
  );
```

O Pix só é montado quando não há nenhum erro; senão, `result` é `null`.

A chave normalizada (para mostrar "No código: +5531...") embaixo do campo:

```js
  const normalizedKey = useMemo(() => {
    try {
      return normalizeKey(form.keyType, form.key);
    } catch {
      return null;
    }
  }, [form.keyType, form.key]);
```

Agora as **ações** que a interface vai chamar:

```js
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const changeKeyType = (keyType) => {
    setForm((current) => ({ ...current, keyType, key: "" }));
    setTouched((current) => ({ ...current, key: false }));
  };

  const touch = (field) => setTouched((current) => ({ ...current, [field]: true }));

  const fillExample = () => {
    setForm({ ...EMPTY_FORM, ...PIX_CONFIG.EXAMPLE });
    setTouched({});
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setTouched({});
  };

  const errorOf = (field) => (touched[field] ? errors[field] : undefined);
```

Detalhes importantes:

- `setForm((current) => ...)` usa a **forma funcional**: recebe o valor mais recente e devolve o novo. É a forma segura quando o novo estado depende do anterior.
- `{ ...current, [field]: value }` copia o objeto e troca **só** uma propriedade. Em React, **nunca** altere o estado diretamente (`form.name = "x"` não redesenha nada); sempre crie um objeto novo.
- `[field]` entre colchetes é uma **chave computada**: se `field` for `"city"`, vira `city: value`.
- `errorOf` só devolve o erro se o campo já foi visitado. 🤔 **Por quê?** Para a tela não abrir cheia de vermelho antes de a pessoa digitar qualquer coisa.

Por fim, o hook devolve tudo num objeto:

```js
  return {
    form,
    result,
    errorOf,
    normalizedKey,
    descriptionMax: descriptionRoom(normalizedKey ?? ""),
    update,
    changeKeyType,
    touch,
    fillExample,
    reset,
  };
}
```

### ✅ Checkpoint 9

Ainda não há tela nova, mas o Vite não deve acusar erro. Na próxima peça o hook ganha vida.

---

## Peça 10 — O formulário (`PixForm.jsx`)

### 10.1 Um "campo" reutilizável

Todo campo tem rótulo, uma dica ou mensagem de erro, e às vezes um contador (`12/25`). Em vez de repetir isso cinco vezes, criamos um componente `Field` **dentro** do mesmo arquivo `PixForm.jsx`:

```jsx
import { FaRegLightbulb } from "react-icons/fa";
import { FiRotateCcw } from "react-icons/fi";
import PIX_CONFIG from "../../config/pixConfig";

function Field({ id, label, hint, error, count, max, children }) {
  return (
    <div className={`pix-field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {max != null && (
          <span className="pix-count" aria-hidden="true">
            {count}/{max}
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p className="pix-field-msg is-error" id={`${id}-msg`} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="pix-field-msg" id={`${id}-msg`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
```

- `htmlFor` é o `for` do HTML (outra palavra reservada).
- A classe muda conforme há erro: **template string** com ternário dentro.
- Se há erro, mostra o erro (com `role="alert"` para leitores de tela anunciarem); senão, mostra a dica, se houver.

### 10.2 O formulário recebe tudo por props

```jsx
export default function PixForm({ form, errorOf, normalizedKey, descriptionMax, update, changeKeyType, touch, fillExample, reset }) {
  const keyType = PIX_CONFIG.KEY_TYPES.find((t) => t.value === form.keyType);
  const bind = (field) => ({
    id: `pix-${field}`,
    value: form[field],
    onChange: (event) => update(field, event.target.value),
    onBlur: () => touch(field),
    "aria-invalid": Boolean(errorOf(field)),
    "aria-describedby": `pix-${field}-msg`,
  });
```

O `PixForm` **não tem estado próprio**: ele só mostra o que recebe e avisa quando algo muda. A função `bind` monta de uma vez as props comuns de um `<input>`:

- `value={form[field]}` + `onChange`: isto é um **input controlado**. O valor exibido vem do estado, e cada tecla atualiza o estado. O React é a "fonte da verdade".
- `onBlur`: quando a pessoa sai do campo, marcamos como visitado (`touch`).

Depois, usamos com o spread: `<input {...bind("name")} />`.

A dica que aparece embaixo da chave (só quando o formato oficial é diferente do digitado):

```jsx
  const keyHint =
    normalizedKey && normalizedKey !== form.key.trim() ? (
      <>
        No código: <code>{normalizedKey}</code>
      </>
    ) : null;
```

`<>...</>` é um **Fragment**: agrupa elementos sem criar uma `<div>` extra.

### 10.3 Cabeçalho e tipo de chave

```jsx
  return (
    <section className="pix-card pix-form" aria-labelledby="pix-form-title">
      <div className="pix-card-head">
        <h3 id="pix-form-title">Dados do Pix</h3>
        <div className="pix-head-actions">
          <button type="button" className="pix-link-button" onClick={fillExample}>
            <FaRegLightbulb aria-hidden="true" /> Preencher exemplo
          </button>
          <button type="button" className="pix-link-button" onClick={reset}>
            <FiRotateCcw aria-hidden="true" /> Limpar
          </button>
        </div>
      </div>
```

Os tipos de chave são **botões de rádio** gerados a partir do array do `pixConfig` com `.map()`:

```jsx
      <fieldset className="pix-key-types">
        <legend>Tipo de chave</legend>
        <div className="pix-segmented" role="radiogroup">
          {PIX_CONFIG.KEY_TYPES.map((type) => (
            <label key={type.value} className={form.keyType === type.value ? "is-active" : ""}>
              <input
                type="radio"
                name="keyType"
                value={type.value}
                checked={form.keyType === type.value}
                onChange={() => changeKeyType(type.value)}
              />
              {type.label}
            </label>
          ))}
        </div>
      </fieldset>
```

⚠️ **Erro comum:** esquecer a prop `key` em listas geradas com `.map()`. O React avisa no console: *Each child in a list should have a unique "key" prop*. A `key` ajuda o React a saber qual item é qual quando a lista muda.

### 10.4 Os campos

A chave, com placeholder e teclado adequados ao tipo (`inputMode` faz o celular abrir o teclado numérico ou de e-mail):

```jsx
      <Field id="pix-key" label="Chave Pix" error={errorOf("key")} hint={keyHint}>
        <input
          {...bind("key")}
          placeholder={keyType.placeholder}
          inputMode={form.keyType === "cpf" || form.keyType === "phone" ? "numeric" : form.keyType === "email" ? "email" : "text"}
          autoComplete="off"
          spellCheck="false"
        />
      </Field>
```

Nome e cidade lado a lado (`pix-grid`), com contador e `maxLength` vindo do config:

```jsx
      <div className="pix-grid">
        <Field
          id="pix-name"
          label="Nome de quem recebe"
          error={errorOf("name")}
          hint="Sem acentos e em maiúsculas no código."
          count={form.name.length}
          max={PIX_CONFIG.MAX_NAME}
        >
          <input {...bind("name")} maxLength={PIX_CONFIG.MAX_NAME} placeholder="PUC Minas" autoComplete="name" />
        </Field>

        <Field id="pix-city" label="Cidade" error={errorOf("city")} count={form.city.length} max={PIX_CONFIG.MAX_CITY}>
          <input {...bind("city")} maxLength={PIX_CONFIG.MAX_CITY} placeholder="Belo Horizonte" autoComplete="address-level2" />
        </Field>
      </div>
```

Siga o mesmo padrão para:

- **Valor** (`pix-amount`): um `<div className="pix-money">` com `<span>R$</span>` e o input com `inputMode="decimal"` e dica "Vazio: quem paga digita o valor.".
- **Identificador** (`pix-txid`): contador com `MAX_TXID`, dica "Letras e números, para conciliar o pagamento.".
- **Descrição** (`pix-description`): contador com `max={descriptionMax}` (que muda conforme o tamanho da chave!).

Por fim, a caixa de "uso único". Checkbox usa `event.target.checked` em vez de `value`:

```jsx
      <label className="pix-check">
        <input type="checkbox" checked={form.singleUse} onChange={(event) => update("singleUse", event.target.checked)} />
        <span>
          Código de uso único
          <small>Adiciona o campo 01 = 12. Bancos podem recusar um segundo pagamento com o mesmo código.</small>
        </span>
      </label>
    </section>
  );
}
```

### 10.5 Ligando o formulário (versão provisória)

Para ver o formulário funcionando antes de ter o resultado, crie um `PixGenerator.jsx` provisório:

```jsx
import PixForm from "./PixForm";
import usePixGenerator from "./usePixGenerator";
import "./PixGenerator.css";

export default function PixGenerator() {
  const pix = usePixGenerator();
  return (
    <div className="pix">
      <PixForm {...pix} />
      <pre>{pix.result ? pix.result.payload : "Ainda incompleto"}</pre>
    </div>
  );
}
```

`<PixForm {...pix} />` espalha todas as propriedades devolvidas pelo hook como props. No `App.jsx`, troque o parágrafo provisório por `<PixGenerator />` (importando de `./components/PixGenerator/PixGenerator`).

### 10.6 O CSS do gerador

Crie `PixGenerator.css`. Ele é grande (quase mil linhas), mas é só visual. As classes principais que você vai precisar: `.pix`, `.pix-tabs`, `.pix-stack`, `.pix-columns` (grade de 2 colunas que vira 1 no celular), `.pix-card`, `.pix-card-head`, `.pix-field` (+ `.has-error`), `.pix-field-msg` (+ `.is-error`), `.pix-count`, `.pix-segmented` (+ `.is-active`), `.pix-grid`, `.pix-money`, `.pix-check`, `.pix-link-button`, `.pix-button`, `.pix-button-ghost`, `.pix-button-small`, `.pix-qr`, `.pix-summary`, `.pix-copy`, `.pix-ribbon`, `.pix-seg` com `.c0` a `.c5` (as 6 cores dos campos), `.pix-table`, `.pix-status` (+ `.is-ok`/`.is-bad`) e `.pix-sr-only` (texto só para leitores de tela). Consulte o arquivo final no repositório para os detalhes visuais.

### ✅ Checkpoint 10

Clique em **Preencher exemplo**: o formulário se preenche e, embaixo, aparece o código Pix completo. Agora apague a cidade e clique fora do campo: aparece "Informe a cidade de quem recebe." em vermelho, e o código vira "Ainda incompleto". Troque o tipo para **Celular** e digite `31999999999`: embaixo aparece "No código: +5531999999999".

---

## Peça 11 — O resultado: QR Code, copiar e baixar

### 11.1 Formatação pt-BR (`format.js`)

Crie `src/components/PixGenerator/format.js`:

```js
const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatMoney = (value) => (value == null ? "Livre: quem paga digita" : BRL.format(value));

export const KEY_LABELS = {
  cpf: "CPF",
  cnpj: "CNPJ",
  email: "E-mail",
  phone: "Celular",
  random: "Aleatória",
  dynamic: "Pix dinâmico (URL)",
  unknown: "Não reconhecida",
};
```

`Intl.NumberFormat` é nativo do navegador: transforma `25.9` em `R$ 25,90` sem nenhuma biblioteca.

E uma função para o nome do arquivo baixado, por exemplo `pix-puc-minas-25-90.png`:

```js
export function fileNameFor(result, extension) {
  const slug = result.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const value = result.amount ? `-${result.amount.toFixed(2).replace(".", "-")}` : "";
  return `pix-${slug || "qrcode"}${value}.${extension}`;
}
```

### 11.2 Copiar para a área de transferência (`utils/clipboard.js`)

```js
export async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("Não foi possível copiar.");
}
```

**`async`/`await`:** algumas operações do navegador não terminam na hora (copiar, baixar, buscar dados na internet). Elas devolvem uma **Promise** ("promessa de resultado"). `await` espera a promessa ser cumprida antes de seguir para a próxima linha, e só pode ser usado dentro de uma função `async`.

🤔 **Por que o plano B com `<textarea>`?** A API moderna `navigator.clipboard` só existe em páginas seguras (HTTPS ou `localhost`). Se alguém abrir pelo IP da rede local (`http://192.168...`, para testar no celular), ela não existe, então usamos o jeito antigo.

### 11.3 Baixar SVG e PNG (`utils/download.js`)

O QR Code vai ser desenhado como um `<svg>` na tela. Para baixar, primeiro uma função que "salva" qualquer arquivo:

```js
function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
```

Um **Blob** é um "arquivo na memória". Criamos um link temporário para ele, com o atributo `download`, e clicamos via código. Depois liberamos a memória.

Converter o `<svg>` da tela em texto:

```js
function svgToText(svg) {
  const clone = svg.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(clone);
}

export function downloadSvg(svg, fileName) {
  saveBlob(new Blob([svgToText(svg)], { type: "image/svg+xml" }), fileName);
}
```

Para o PNG, desenhamos o SVG num `<canvas>` do tamanho pedido (1024 px) e exportamos. Como carregar uma imagem é assíncrono, embrulhamos tudo numa `Promise`:

```js
export function downloadPng(svg, fileName, size) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(new Blob([svgToText(svg)], { type: "image/svg+xml" }));

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      context.imageSmoothingEnabled = false; // módulos do QR com bordas nítidas
      context.drawImage(image, 0, 0, size, size);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error("Não foi possível gerar o PNG."));
        saveBlob(blob, fileName);
        resolve();
      }, "image/png");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível gerar o PNG."));
    };
    image.src = url;
  });
}
```

🤔 **Por que `imageSmoothingEnabled = false`?** Ao ampliar, o navegador "borra" as bordas para suavizar. Num QR Code, borda borrada atrapalha a leitura pela câmera.

### 11.4 O componente `PixResult`

Crie `PixResult.jsx`. Os imports:

```jsx
import { QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import { FaPix } from "react-icons/fa6";
import { FiCheck, FiCopy, FiDownload, FiImage } from "react-icons/fi";
import PIX_CONFIG from "../../config/pixConfig";
import { detectKeyType, formatKey } from "../../core";
import { copyText } from "../../utils/clipboard";
import { downloadPng, downloadSvg } from "../../utils/download";
import { fileNameFor, formatMoney, KEY_LABELS } from "./format";
```

O componente recebe o `result` (do `buildPix` **ou** do `parsePix`), um título e um texto para quando estiver vazio:

```jsx
export default function PixResult({ result, title = "Seu Pix", emptyText }) {
  const qrRef = useRef(null);
  const [size, setSize] = useState(PIX_CONFIG.DEFAULT_QR_SIZE);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  if (!result) {
    return (
      <section className="pix-card pix-result is-empty" aria-live="polite">
        <div className="pix-qr-placeholder" aria-hidden="true">
          <FaPix />
        </div>
        <p className="pix-empty">{emptyText}</p>
      </section>
    );
  }
```

- `title = "Seu Pix"` é um **valor padrão** da prop.
- **`useRef`** cria uma "etiqueta" que podemos grudar num elemento da página (`ref={qrRef}`) para acessá-lo diretamente depois, como um `document.querySelector`, mas do jeito React. Usaremos para pegar o `<svg>` do QR na hora de baixar.
- ⚠️ **Erro comum:** os hooks (`useRef`, `useState`) precisam vir **antes** de qualquer `return`. O React exige que eles sejam chamados sempre, na mesma ordem.

As ações:

```jsx
  const svg = () => qrRef.current?.querySelector("svg");
  const keyType = result.key ? detectKeyType(result.key) : "dynamic";

  const copy = async () => {
    try {
      await copyText(result.payload);
      setCopied(true);
      setMessage("Código copiado.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage("Não foi possível copiar. Selecione o código e use Ctrl+C.");
    }
  };

  const savePng = async () => {
    try {
      await downloadPng(svg(), fileNameFor(result, "png"), PIX_CONFIG.QR_DOWNLOAD_SIZE);
      setMessage("PNG baixado.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const saveSvg = () => {
    downloadSvg(svg(), fileNameFor(result, "svg"));
    setMessage("SVG baixado.");
  };
```

O `copied` vira `true` por 2 segundos: o botão mostra "Copiado" com um ✓ e depois volta ao normal.

Agora o desenho. Cabeçalho com o seletor de tamanho (um `<select>` controlado) e o QR Code:

```jsx
  return (
    <section className="pix-card pix-result" aria-labelledby="pix-result-title">
      <div className="pix-card-head">
        <h3 id="pix-result-title">{title}</h3>
        <select
          className="pix-select"
          value={size}
          onChange={(event) => setSize(Number(event.target.value))}
          aria-label="Tamanho do QR Code na tela"
        >
          {PIX_CONFIG.QR_SIZES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="pix-qr" ref={qrRef}>
        <QRCodeSVG
          value={result.payload}
          size={size}
          level={PIX_CONFIG.QR_LEVEL}
          marginSize={PIX_CONFIG.QR_MARGIN}
          title={`QR Code Pix para ${result.name}`}
        />
      </div>
```

Só isso desenha o QR Code! A biblioteca faz todo o trabalho pesado. `level="M"` é o nível de correção de erro (o QR continua legível mesmo com ~15% danificado) e `marginSize` é a borda branca obrigatória.

⚠️ **Erro comum:** `event.target.value` de um `<select>` é sempre **texto**. Por isso o `Number(...)`.

Em seguida, uma lista de definições (`<dl>`) com o resumo. Faça os itens **Valor** (`formatMoney(result.amount)`), **Recebedor** (`{result.name} · {result.city}`) e **Chave** (`KEY_LABELS[keyType]` no título; `formatKey(keyType, result.key)` ou `result.dynamicUrl` no valor). Os opcionais aparecem só se existirem:

```jsx
        {result.txid && result.txid !== PIX_CONFIG.EMPTY_TXID && (
          <div>
            <dt>Identificador</dt>
            <dd>{result.txid}</dd>
          </div>
        )}
```

(Faça o mesmo para `result.description`.)

Por fim, o "copia e cola" (um `<textarea readOnly>` que se seleciona sozinho ao receber foco), os três botões e uma mensagem invisível para leitores de tela:

```jsx
      <div className="pix-copy">
        <label htmlFor="pix-payload">Pix copia e cola</label>
        <textarea id="pix-payload" readOnly value={result.payload} rows={5} onFocus={(event) => event.target.select()} />
      </div>

      <div className="pix-actions">
        <button type="button" className="pix-button" onClick={copy}>
          {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
          {copied ? "Copiado" : "Copiar código"}
        </button>
        <button type="button" className="pix-button pix-button-ghost" onClick={savePng}>
          <FiImage aria-hidden="true" /> Baixar PNG
        </button>
        <button type="button" className="pix-button pix-button-ghost" onClick={saveSvg}>
          <FiDownload aria-hidden="true" /> Baixar SVG
        </button>
      </div>

      <p className="pix-sr-only" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
```

### 11.5 Encaixando no gerador provisório

No seu `PixGenerator.jsx` provisório, troque o `<pre>` por:

```jsx
<div className="pix-columns">
  <PixForm {...pix} />
  <PixResult
    result={pix.result}
    emptyText="Preencha a chave, o nome e a cidade: o QR Code e o código copia e cola aparecem aqui."
  />
</div>
```

### ✅ Checkpoint 11

Com o formulário vazio, a coluna da direita mostra o logo do Pix e o texto de instrução. Clique em **Preencher exemplo**: aparece o QR Code, o valor **R$ 25,90**, "PUC MINAS · BELO HORIZONTE", a chave, o identificador e a descrição. Teste **Copiar código** (o botão vira "Copiado"), **Baixar PNG** e **Baixar SVG**. Mude o tamanho no seletor: o QR cresce e diminui.

⚠️ Antes de divulgar um QR Code **de verdade**, pague R$ 0,01 para você mesmo com ele. Se a chave estiver errada mas for válida, o dinheiro vai para outra pessoa.

---

## Peça 12 — O raio X do código (`PayloadBreakdown.jsx`)

Este componente mostra o código com cada campo pintado de uma cor e, embaixo, uma tabela. Passar o mouse numa linha destaca o trecho no código, e vice-versa.

```jsx
import { Fragment, useMemo, useState } from "react";
import { explainPayload } from "../../core";

export default function PayloadBreakdown({ payload }) {
  const fields = useMemo(() => explainPayload(payload), [payload]);
  const [active, setActive] = useState(null);

  const hover = (id) => ({
    onMouseEnter: () => setActive(id),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(id),
    onBlur: () => setActive(null),
  });
```

O estado `active` guarda o ID do campo destacado. A função `hover` monta os quatro eventos de uma vez (mouse **e** teclado, por acessibilidade), igual ao truque do `bind` no formulário.

A "fita" colorida:

```jsx
  return (
    <section className="pix-card pix-breakdown" aria-labelledby="pix-breakdown-title">
      <div className="pix-card-head">
        <div>
          <h3 id="pix-breakdown-title">Campos do código</h3>
          <p className="pix-card-note">
            Cada campo é ID (2 dígitos) + tamanho (2 dígitos) + valor, no padrão EMV do Banco Central.
          </p>
        </div>
      </div>

      <p className="pix-ribbon" aria-label="Código Pix dividido em campos">
        {fields.map((field, index) => (
          <span
            key={field.start}
            className={`pix-seg c${index % 6} ${active === field.id ? "is-active" : ""}`}
            {...hover(field.id)}
          >
            <b>{field.id}</b>
            <i>{String(field.size).padStart(2, "0")}</i>
            {field.value}
          </span>
        ))}
      </p>
```

`index % 6` repete as cores `c0` a `c5` em ciclo. E aqui o `start` (Peça 5) vira a `key` da lista: ele é único porque dois campos nunca começam na mesma posição.

A tabela: cada campo é uma linha; se tiver subcampos, eles viram linhas extras logo abaixo. Como precisamos devolver **várias** `<tr>` por campo sem uma tag em volta (uma `<div>` dentro de `<tbody>` seria HTML inválido), usamos `<Fragment key=...>` (a versão "longa" do `<>`, que aceita `key`):

```jsx
          <tbody>
            {fields.map((field, index) => (
              <Fragment key={field.start}>
                <tr className={active === field.id ? "is-active" : ""} tabIndex={0} {...hover(field.id)}>
                  <td>
                    <span className={`pix-dot c${index % 6}`} aria-hidden="true" />
                    {field.id}
                  </td>
                  <td>{field.size}</td>
                  <td>{field.name}</td>
                  <td className="pix-break">
                    {field.children ? <span className="pix-muted">subcampos abaixo</span> : <code>{field.value}</code>}
                  </td>
                </tr>
                {field.children?.map((child) => (
                  <tr key={`${field.start}-${child.start}`} className={`is-child ${active === field.id ? "is-active" : ""}`}>
                    <td>{child.id}</td>
                    <td>{child.size}</td>
                    <td>{child.name}</td>
                    <td className="pix-break"><code>{child.value}</code></td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
```

Envolva a tabela em `<div className="pix-table-wrap"><table className="pix-table">` com um `<thead>` de quatro colunas: **ID**, **Tam.**, **Campo**, **Valor**. Feche a `</section>`.

No gerador provisório, logo abaixo das colunas, acrescente:

```jsx
{pix.result && <PayloadBreakdown payload={pix.result.payload} />}
```

### ✅ Checkpoint 12

Com o exemplo preenchido, aparece o card "Campos do código" com a fita colorida e a tabela. Passe o mouse sobre a linha "Conta do recebedor": o trecho correspondente na fita fica destacado, e os subcampos (Arranjo, Chave Pix, Descrição) aparecem logo abaixo. Digite algo na descrição: a fita e a tabela mudam a cada tecla.

---

## Peça 13 — O leitor de códigos (`PixReader.jsx`)

O leitor faz o caminho inverso: recebe um "copia e cola", confere o CRC e reaproveita **duas peças prontas** (`PayloadBreakdown` e `PixResult`).

```jsx
import { useState } from "react";
import { FiAlertTriangle, FiCheckCircle, FiClipboard, FiSearch, FiTool } from "react-icons/fi";
import { parsePix, PixParseError } from "../../core";
import PayloadBreakdown from "./PayloadBreakdown";
import PixResult from "./PixResult";

// Exemplo oficial do Manual de Padrões para Iniciação do Pix (Banco Central)
const BCB_EXAMPLE =
  "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";
```

Três estados: o texto digitado, o resultado da leitura e a mensagem de erro:

```jsx
export default function PixReader() {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState("");

  const read = (value = text) => {
    try {
      setParsed(parsePix(value));
      setError("");
    } catch (err) {
      if (!(err instanceof PixParseError)) throw err;
      setParsed(null);
      setError(err.message);
    }
  };
```

🤔 **Por que `read(value = text)` aceita um parâmetro?** Porque `setText` não muda `text` imediatamente: o novo valor só aparece no próximo desenho. Quando colamos ou usamos o exemplo, passamos o valor direto para `read`, em vez de confiar no estado que ainda está velho.

As outras ações:

```jsx
  const paste = async () => {
    try {
      const value = await navigator.clipboard.readText();
      setText(value);
      read(value);
    } catch {
      setError("O navegador não deixou ler a área de transferência. Cole com Ctrl+V.");
    }
  };

  const useExample = () => {
    setText(BCB_EXAMPLE);
    read(BCB_EXAMPLE);
  };

  const fixCrc = () => {
    const fixed = parsed.payload.slice(0, -4) + parsed.crcExpected;
    setText(fixed);
    read(fixed);
  };
```

`fixCrc` troca os 4 últimos caracteres pelo CRC correto: ótimo para experimentar o que acontece quando o código é alterado.

O desenho tem um card com: cabeçalho e botão **Usar exemplo do Banco Central**; um `pix-field` com `<textarea>` controlado (`value={text}` / `onChange`) e a mensagem de erro; e dois botões (**Ler código**, desabilitado com `disabled={!text.trim()}`, e **Colar e ler**). A parte interessante é a faixa de status do CRC:

```jsx
        {parsed && (
          <div className={`pix-status ${parsed.crcOk ? "is-ok" : "is-bad"}`} role="status">
            {parsed.crcOk ? (
              <>
                <FiCheckCircle aria-hidden="true" />
                <span>
                  CRC16 confere (<code>{parsed.crcFound}</code>). O código está íntegro.
                </span>
              </>
            ) : (
              <>
                <FiAlertTriangle aria-hidden="true" />
                <span>
                  CRC16 não confere: o código traz <code>{parsed.crcFound}</code>, mas o correto é{" "}
                  <code>{parsed.crcExpected}</code>. Os bancos vão recusar este código.
                </span>
                <button type="button" className="pix-button pix-button-small pix-button-ghost" onClick={fixCrc}>
                  <FiTool aria-hidden="true" /> Corrigir CRC
                </button>
              </>
            )}
          </div>
        )}
      </section>
```

E, fora do card, as duas peças reaproveitadas:

```jsx
      {parsed && (
        <div className="pix-columns">
          <PayloadBreakdown payload={parsed.payload} />
          <PixResult result={parsed} title="QR Code deste código" />
        </div>
      )}
```

Tudo isso fica dentro de um `<div className="pix-stack">`.

### ✅ Checkpoint 13

Ainda não há como chegar no leitor pela tela (as abas vêm na próxima peça). Só garanta que o Vite não mostra erro.

---

## Peça 14 — Juntando tudo com abas

Agora escreva a versão **final** do `PixGenerator.jsx`:

```jsx
import { useState } from "react";
import { FiEdit3, FiSearch } from "react-icons/fi";
import PayloadBreakdown from "./PayloadBreakdown";
import PixForm from "./PixForm";
import PixReader from "./PixReader";
import PixResult from "./PixResult";
import usePixGenerator from "./usePixGenerator";
import "./PixGenerator.css";

const TABS = [
  { id: "generate", label: "Gerar Pix", icon: FiEdit3 },
  { id: "read", label: "Ler código", icon: FiSearch },
];

export default function PixGenerator() {
  const [tab, setTab] = useState("generate");
  const pix = usePixGenerator();
```

Os botões das abas, gerados a partir do array `TABS`:

```jsx
  return (
    <div className="pix">
      <div className="pix-tabs" role="tablist" aria-label="Modo">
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
      </div>
```

E os dois painéis:

```jsx
      <div role="tabpanel" id="panel-generate" aria-labelledby="tab-generate" hidden={tab !== "generate"}>
        <div className="pix-stack">
          <div className="pix-columns">
            <PixForm {...pix} />
            <PixResult
              result={pix.result}
              emptyText="Preencha a chave, o nome e a cidade: o QR Code e o código copia e cola aparecem aqui."
            />
          </div>
          {pix.result && <PayloadBreakdown payload={pix.result.payload} />}
        </div>
      </div>

      <div role="tabpanel" id="panel-read" aria-labelledby="tab-read" hidden={tab !== "read"}>
        <PixReader />
      </div>
    </div>
  );
}
```

🤔 **Por que `hidden` em vez de `{tab === "generate" && ...}`?** Com `hidden`, os dois painéis continuam montados, apenas escondidos. Assim, se você preencher o formulário, for ao leitor e voltar, **nada se perde**: o estado continua vivo. Com renderização condicional, o painel seria desmontado e o estado, apagado.

Os atributos `role="tab"`, `aria-selected` e `aria-controls` ensinam aos leitores de tela que aquilo é um conjunto de abas.

Confira que o `App.jsx` final ficou assim:

```jsx
import { FaPix } from "react-icons/fa6";
import PageLayout from "./components/PageLayout/PageLayout";
import PixGenerator from "./components/PixGenerator/PixGenerator";

function App() {
  return (
    <PageLayout
      icon={FaPix}
      brand="Pix Generator"
      title="Gerador de Pix"
      description="Gere o QR Code e o Pix copia e cola de uma chave, com ou sem valor, e veja campo a campo como o BR Code do Banco Central é montado."
    >
      <PixGenerator />
    </PageLayout>
  );
}

export default App;
```

### ✅ Checkpoint 14

- Aba **Gerar Pix**: tudo como antes.
- Aba **Ler código**: clique em **Usar exemplo do Banco Central**. Deve aparecer a faixa verde "CRC16 confere (1D3D)", a tabela de campos, o QR Code, "Livre: quem paga digita", "Fulano de Tal · BRASILIA" (o leitor mostra o nome exatamente como veio no código) e a chave aleatória.
- Agora troque a última letra do código (`1D3D` → `1D3E`) e clique **Ler código**: a faixa fica vermelha. Clique **Corrigir CRC**: volta ao verde.
- Volte para **Gerar Pix**: o que você tinha digitado continua lá.

---

## Peça 15 — Deploy na Vercel

Este projeto é um **site estático**: depois do build, são só arquivos HTML, CSS e JS. Não há servidor, não há API e **não há variáveis de ambiente**.

1. Teste o build localmente:
   ```bash
   npm run build
   npm run preview
   ```
   O `build` gera a pasta `dist/`; o `preview` serve essa pasta em `http://localhost:4173` para você conferir.
2. Suba o projeto para um repositório no GitHub.
3. Acesse [vercel.com/new](https://vercel.com/new), importe o repositório e confira que o preset detectado é **Vite** (comando `npm run build`, pasta `dist`).
4. Clique em **Deploy**. Em cerca de um minuto você recebe um endereço `https://seu-projeto.vercel.app`.

🤔 Por ser só estático, ele também funcionaria no **GitHub Pages** ou em qualquer hospedagem de arquivos.

### ✅ Checkpoint 15

Abra o endereço da Vercel no celular, gere um Pix e leia o QR Code com o app do seu banco (sem confirmar o pagamento, ou pagando R$ 0,01 para uma chave sua). O app deve reconhecer o nome, a cidade e o valor.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre a página sem erros no terminal nem no console.
- [ ] `crc16(...)` do exemplo oficial devolve `1D3D`.
- [ ] CPF com dígito errado mostra "CPF inválido: confira os dígitos verificadores." (só depois de sair do campo).
- [ ] CNPJ alfanumérico `12.ABC.345/01DE-35` é aceito e vira `12ABC34501DE35`.
- [ ] Celular `(31) 99999-9999` vira `+5531999999999`.
- [ ] Valor vazio mostra "Livre: quem paga digita"; `1.234,56` mostra `R$ 1.234,56`.
- [ ] Nome "São João" aparece como `SAO JOAO` no código.
- [ ] O contador da descrição diminui quando a chave fica maior.
- [ ] Marcar "uso único" faz aparecer o campo `01` na tabela.
- [ ] Copiar, Baixar PNG (1024 × 1024) e Baixar SVG funcionam.
- [ ] O leitor aceita o exemplo do Banco Central, detecta CRC errado e corrige.
- [ ] Trocar de aba não apaga o formulário.
- [ ] No celular (ou com a janela estreita), as colunas viram uma só.
- [ ] `npm run lint` não acusa problemas.

---

## 🚀 Desafios para ir além

1. **Histórico de Pix gerados:** guarde os últimos 5 códigos no `localStorage` e mostre uma lista para reabrir qualquer um.
2. **Leitor por câmera:** use uma biblioteca de leitura de QR (por exemplo, `html5-qrcode`) para ler o código apontando a câmera, em vez de colar o texto.
3. **Máscara de digitação:** formate o CPF/CNPJ/celular **enquanto** a pessoa digita (`123.456.789-09`), sem quebrar a validação.
4. **Campo CEP (61):** o `FIELD_NAMES` já conhece o campo 61. Adicione um campo opcional de CEP no formulário e inclua-o no `buildPix` (8 dígitos, entre o 60 e o 62).
5. **Testes automatizados:** instale o **Vitest** e escreva testes para `crc16`, `isValidCpf`, `isValidCnpj` e `buildPix`. Como `src/core/` não usa React, ele é fácil de testar.
6. **Logo no meio do QR:** a `qrcode.react` aceita a opção `imageSettings`. Coloque o logo do Pix no centro (e descubra por que talvez seja preciso subir o `level` para `"Q"` ou `"H"`).

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela (JSX) e pode ser reutilizada como uma tag. |
| **JSX** | Sintaxe parecida com HTML escrita dentro do JavaScript. |
| **Props** | Dados que um componente pai entrega ao filho, como atributos de uma tag. |
| **children** | Prop especial com o que foi colocado entre a abertura e o fechamento da tag. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **`useMemo`** | Guarda o resultado de uma conta e só refaz quando as dependências mudam. |
| **`useRef`** | Referência estável a um elemento da página (ou a um valor que não redesenha). |
| **Hook personalizado** | Função `useAlgo` que agrupa lógica com hooks para reaproveitar. |
| **Input controlado** | Campo cujo valor vem do estado e é atualizado via `onChange`. |
| **Promise / async-await** | Forma de lidar com operações que terminam "depois" (copiar, baixar, buscar). |
| **BR Code** | Padrão do Banco Central para o QR Code do Pix, baseado no EMV QRCPS-MPM. |
| **TLV** | Tag-Length-Value: cada campo é ID + tamanho + valor. |
| **CRC16** | Código de verificação calculado sobre o texto; muda se qualquer caractere mudar. |
| **Pix estático** | QR Code com a chave dentro, gerado sem falar com o banco (o deste projeto). |
| **Pix dinâmico** | QR Code com uma URL, gerado pelo banco a cada cobrança (fora do escopo). |

### Referências oficiais

- React: [react.dev](https://react.dev/) (veja "Learn" → "Thinking in React")
- Vite: [vite.dev](https://vite.dev/)
- qrcode.react: [github.com/zpao/qrcode.react](https://github.com/zpao/qrcode.react)
- react-icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- Banco Central, regulamentação do Pix (manuais): [bcb.gov.br/estabilidadefinanceira/pix](https://www.bcb.gov.br/estabilidadefinanceira/pix)
- Receita Federal, CNPJ alfanumérico: [gov.br/receitafederal](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico)
- MDN, Clipboard API: [developer.mozilla.org/docs/Web/API/Clipboard_API](https://developer.mozilla.org/docs/Web/API/Clipboard_API)
- MDN, Intl.NumberFormat: [developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat)
- Vercel: [vercel.com/docs](https://vercel.com/docs)

Bom trabalho! Se cada checkpoint passou, o seu PixGenerator é igual ao desta pasta, e você sabe explicar cada peça dele. 🧱💠
