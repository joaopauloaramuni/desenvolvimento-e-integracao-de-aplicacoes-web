# 🧱 Tutorial: construindo o Internacionalizacao_i18n passo a passo

> Você vai construir, do zero, um site em React que fala **três idiomas** (português, inglês e espanhol). Basta clicar numa bandeira 🇧🇷 🇺🇸 🇪🇸 e **todos os textos, plurais, datas, números e moedas mudam na hora**, sem recarregar a página. E o site ainda lembra a sua escolha na próxima visita.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a mesa vazia e encaixa **uma peça de cada vez**. A cada peça, você confere se ficou firme (✅ **Checkpoint**) antes de seguir. No final, a sua construção vai ser igual ao projeto que está no repositório.

> 💡 **Combinado:** digite o código você mesmo, trecho por trecho. Se travar, compare com o arquivo final do repositório, mas só depois de tentar.

---

## 🎯 O que você vai aprender

- Criar um projeto **React + Vite** do zero e entender cada arquivo.
- Pensar a tela em **componentes** que recebem **props** (inclusive `children` e um componente inteiro como prop).
- Usar **`useState`** para guardar o que o usuário digita.
- O que é **internacionalização (i18n)** e por que **nunca** escrever texto "fixo" no JSX de um site multilíngue.
- Configurar o **i18next** + **react-i18next**: arquivos `translation.json`, a função `t()`, o hook `useTranslation()`.
- **Interpolação** (`{{name}}`), **plural** (`_zero`, `_one`, `_other`), o componente **`<Trans>`**, **listas** (`returnObjects`) e **formatação** de datas, números e moedas com a API `Intl`.
- **Detectar** o idioma do navegador e **salvar** a escolha no `localStorage`.
- Usar uma **variável de ambiente** do Vite (`VITE_DEFAULT_LANGUAGE`) e entender quando o prefixo `VITE_` é seguro.
- Acessibilidade: `<html lang>`, `aria-pressed`, `aria-live`.
- Publicar o site na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Por quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20+** (recomendado 22 LTS) | roda o Vite e o `npm` | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **VS Code** (ou outro editor) | escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Um navegador moderno** | ver o resultado e usar o DevTools (F12) | — |
| **Conta na Vercel** (opcional) | publicar na internet | [vercel.com](https://vercel.com), entre com o GitHub |

🔑 **Boa notícia:** este projeto **não usa API externa nem chave secreta**. As traduções ficam em arquivos JSON dentro do próprio projeto. Existe **uma** variável de ambiente, mas ela é **opcional** e **não é segredo** (é só o idioma padrão).

Você precisa saber HTML, CSS e JavaScript básico (variáveis, funções, arrays, objetos, `map`). React a gente aprende juntos. Saber um pouco de inglês e espanhol ajuda a conferir as traduções, mas não é obrigatório.

---

## 🌎 Antes de começar: o que é i18n?

**i18n** é a abreviação de **internationalization**: a palavra tem 18 letras entre o "i" e o "n". É o trabalho de preparar um site para **vários idiomas e culturas**.

Não é só trocar palavras. Compare:

| | 🇧🇷 pt-BR | 🇺🇸 en | 🇪🇸 es |
| --- | --- | --- | --- |
| Número | 1.234.567,891 | 1,234,567.891 | 1.234.567,891 |
| Data | domingo, 11 de outubro de 2026 | Sunday, October 11, 2026 | domingo, 11 de octubre de 2026 |
| Lista | JavaScript, Python e Java | JavaScript, Python, and Java | JavaScript, Python y Java |
| Plural de 0 | Nenhuma disciplina | No courses | Ninguna asignatura |

A ideia central, que você vai aplicar em todo o projeto:

> 🧩 **Cada texto da tela vira uma "chave".** O componente nunca escreve `"Bem-vindo"`. Ele pede `t("cards.simple.welcome")`, e o i18next devolve o texto no idioma atual, lido de um arquivo JSON.

É como um prédio com placas: em vez de pintar a palavra na parede, você pendura uma moldura com um número. Para trocar o idioma, basta trocar todas as placas de uma vez.

---

## 🗺️ Mapa das peças

```text
Peça 1  — Projeto Vite + React do zero e as bibliotecas de i18n
Peça 2  — Estilos globais (index.css)
Peça 3  — PageLayout: a moldura (com espaço para as bandeiras)
Peça 4  — App.jsx "do jeito errado": tudo em português fixo
Peça 5  — O primeiro translation.json e o i18next ligado
Peça 6  — i18nConfig.js e a variável VITE_DEFAULT_LANGUAGE
Peça 7  — Inglês, espanhol e a detecção automática do idioma
Peça 8  — LanguageSwitcher: os botões com bandeiras
Peça 9  — <html lang> e o título da aba acompanhando o idioma
Peça 10 — I18nDemo: o esqueleto da vitrine (Card, "Ver código", useRaw)
Peça 11 — CurrentLanguage: o painel "Idioma atual"
Peça 12 — Cartão 1 e 2: texto simples e interpolação
Peça 13 — Cartão 3: plural
Peça 14 — Cartão 4: o componente <Trans>
Peça 15 — Cartão 5: datas, números e moedas
Peça 16 — Cartão 6: listas com returnObjects
Peça 17 — Acabamento visual (I18nDemo.css e LanguageSwitcher.css)
Peça 18 — Deploy na Vercel
```

E esta é a **árvore de pastas final**:

```text
Internacionalizacao_i18n/
├── public/
│   ├── favicon.png
│   └── pucminas-logo.png
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── I18nDemo/          (I18nDemo.jsx + I18nDemo.css)  ← a vitrine
│   │   ├── LanguageSwitcher/  (LanguageSwitcher.jsx + .css)  ← as bandeiras
│   │   └── PageLayout/        (PageLayout.jsx + .css)        ← a moldura
│   ├── config/
│   │   └── i18nConfig.js      ← idiomas, bandeiras, idioma padrão
│   ├── i18n/
│   │   ├── index.js           ← configuração do i18next
│   │   └── locales/
│   │       ├── pt-BR/translation.json
│   │       ├── en/translation.json
│   │       └── es/translation.json
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto

O **Vite** cria e roda projetos web modernos, recarregando a página sozinho quando você salva.

```bash
npm create vite@latest Internacionalizacao_i18n -- --template react
cd Internacionalizacao_i18n
npm install
```

Agora instale as bibliotecas do projeto:

```bash
npm install i18next react-i18next i18next-browser-languagedetector country-flag-icons react-icons
```

O `package.json` deve ficar com estas dependências (as versões podem ser um pouco mais novas):

```json
"dependencies": {
  "country-flag-icons": "^1.6.20",
  "i18next": "^26.4.3",
  "i18next-browser-languagedetector": "^8.2.1",
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-i18next": "^17.0.16",
  "react-icons": "^5.7.0"
}
```

Para que serve cada uma:

| Pacote | Para quê |
| --- | --- |
| `react` / `react-dom` | a biblioteca de componentes e a ligação com o navegador |
| **`i18next`** | o **motor de tradução**. Funciona em qualquer JavaScript (até fora do React) |
| **`react-i18next`** | a "ponte" para o React: dá o hook `useTranslation()`, o componente `<Trans>` e redesenha a tela quando o idioma muda |
| **`i18next-browser-languagedetector`** | descobre o idioma do usuário (escolha salva ou idioma do navegador) e salva a escolha |
| **`country-flag-icons`** | bandeiras como **componentes React em SVG** |
| `react-icons` | ícones prontos (inclusive o logo do i18next) |

> 🤔 **Por que bandeiras em SVG e não emoji?** O emoji 🇧🇷 **não aparece no Windows** (vira as letras "BR"). Um SVG é desenhado igual em qualquer sistema.

O `vite.config.js` gerado já serve. O do projeto tem só um comentário a mais:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Projeto só de front-end: as traduções ficam em src/i18n/locales e vão no
// bundle. Não há pasta api/ nem .env.
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
});
```

### 1.2 Limpando o template

1. Apague `src/App.css` e os arquivos de exemplo de `src/assets/` e `public/`.
2. Crie `src/assets/images/` e coloque nela `pucminas-logo.png` (pegue no repositório do professor).
3. Coloque em `public/` o `favicon.png` e uma cópia de `pucminas-logo.png`.

> 🤔 **`public/` ou `src/assets/`?** O que está em `public/` é servido como está, no endereço `/arquivo` (bom para o favicon). O que está em `src/assets/` é **importado no JavaScript** e otimizado pelo Vite.

### 1.3 `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Internacionalização (i18n) - React</title>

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

Repare em dois detalhes que vão importar mais tarde:

- `<html lang="pt-BR">`: diz ao navegador em que idioma a página está. Na Peça 9, vamos **mudar isso por código** quando o idioma trocar.
- `<title>`: também vai ser traduzido.

### 1.4 `main.jsx` (versão inicial)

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

`createRoot(...)` entrega a `<div id="root">` para o React. `<App />` é o **componente** principal: uma função que devolve um pedaço de tela escrito em **JSX** (HTML dentro do JavaScript).

Crie um `src/App.jsx` provisório:

```jsx
function App() {
  return <h1>Olá, i18n!</h1>;
}

export default App;
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece "Olá, i18n!".

> ⚠️ **Erro comum:** `Failed to resolve import "./index.css"`. Crie um `src/index.css` vazio por enquanto.

---

## Peça 2 — Estilos globais (`index.css`)

O `src/index.css` vale para a página inteira. Escreva o essencial:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --brand: #005380;       /* azul PUC Minas */
  --brand-deep: #00334f;
  --brand-soft: #4fa8d8;

  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --surface: #ffffff;

  --radius: 12px;
}
```

- O `*` com `box-sizing: border-box` é um **reset**: faz a largura incluir padding e borda.
- `--brand: ...` são **variáveis CSS**: você define a cor uma vez e usa com `var(--brand)` em todos os arquivos.

Complete com o `body` (fonte `"Montserrat", sans-serif`, fundo `var(--background)`, `display: flex` para centralizar o card, um pouco de `padding`) e `input, button { font: inherit; }`. Os detalhes estão no `src/index.css` do repositório.

### ✅ Checkpoint 2

O texto agora está em Montserrat sobre fundo cinza bem claro.

---

## Peça 3 — `PageLayout`: a moldura

Todo projeto da disciplina tem a mesma moldura: faixa azul com a logo da PUC, título e conteúdo. Neste projeto ela tem duas novidades: **todos os textos chegam por props** (para poderem ser traduzidos) e há um **cantinho na faixa azul** para as bandeiras.

Crie `src/components/PageLayout/PageLayout.jsx`:

```jsx
import pucLogo from "../../assets/images/pucminas-logo.png";
import "./PageLayout.css";

const PageLayout = ({
  icon: Icon,
  brand,
  title,
  description,
  label = "PUC MINAS",
  footer = "Projeto didático · PUC Minas · React + Vite",
  pucAlt = "Logo PUC Minas",
  actions,
  children,
}) => (
```

Conceitos novos:

- **Props** são os "parâmetros" de um componente: quem usa escreve `<PageLayout title="Olá">` e o componente recebe `{ title: "Olá" }`. A **desestruturação** `({ icon, brand, ... })` tira cada prop do objeto.
- **Valores padrão** (`label = "PUC MINAS"`): se ninguém passar a prop, vale esse texto.
- **`icon: Icon`** renomeia para maiúscula. No JSX, `<icon />` seria uma tag HTML; `<Icon />` é um componente. Assim passamos **um ícone inteiro como prop**.
- **`actions`** também recebe JSX: vamos passar as bandeiras por aqui.
- **`children`** é tudo o que fica **entre** `<PageLayout>` e `</PageLayout>`.

O corpo:

```jsx
  <div className="page-container">
    <header className="page-hero">
      {actions && <div className="page-hero-actions">{actions}</div>}

      <img src={pucLogo} alt={pucAlt} className="page-hero-puc" />
      <span className="page-hero-divider" aria-hidden="true" />
      <div className="page-hero-brand">
        {Icon && <Icon className="page-hero-icon" aria-hidden="true" />}
        <span>{brand}</span>
      </div>
    </header>

    <section className="page-intro">
      <span className="page-label">{label}</span>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      <div className="page-divider" />
    </section>

    <main className="page-content">{children}</main>

    <footer className="page-footer">{footer}</footer>
  </div>
);

export default PageLayout;
```

- `{actions && <div>...}` é **renderização condicional**: só desenha se `actions` existir.
- Até o `alt` da imagem (`pucAlt`) vem de fora. Por quê? Leitores de tela leem o `alt` em voz alta: ele também precisa estar no idioma do usuário!

Crie o `PageLayout.css` com `.page-container` (card branco, `width: min(920px, 92vw)`, cantos arredondados), `.page-hero` (faixa azul, `position: relative`), `.page-intro`, `.page-content`, `.page-footer`. A classe nova importante é:

```css
.page-hero-actions {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 2;
}
```

`position: absolute` "descola" o elemento e o prende no canto superior direito da faixa (que tem `position: relative`). No celular, um `@media` centraliza as bandeiras. Copie os detalhes visuais do repositório.

### ✅ Checkpoint 3

Ainda não usamos o PageLayout. Confira só que não há erros no terminal.

---

## Peça 4 — `App.jsx` "do jeito errado"

Antes de internacionalizar, monte a página **em português fixo**, para sentir o problema:

```jsx
import { SiI18Next } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={SiI18Next}
      brand="React i18next"
      title="Um site, três idiomas"
      description="Exemplo de internacionalização com i18next e react-i18next: clique nas bandeiras e veja textos, plurais, datas, números e moedas mudarem na hora, sem recarregar a página."
    >
      <p>Bem-vindo à PUC Minas!</p>
    </PageLayout>
  );
}

export default App;
```

`SiI18Next` é o logo do i18next, da família **Simple Icons** (`react-icons/si`), que tem logos de marcas e tecnologias.

### ✅ Checkpoint 4

A página aparece com a faixa azul, o título "Um site, três idiomas" e a descrição.

> 🤔 **Qual é o problema?** Para ter a versão em inglês, você teria que **duplicar** o componente, ou encher o código de `if (idioma === "en")`. Com 50 textos e 3 idiomas, isso vira um pesadelo. Vamos resolver na próxima peça.

---

## Peça 5 — O primeiro `translation.json` e o i18next ligado

### 5.1 O arquivo de traduções

Crie `src/i18n/locales/pt-BR/translation.json`:

```json
{
  "meta": {
    "title": "Internacionalização (i18n) - React"
  },
  "layout": {
    "label": "PUC MINAS",
    "brand": "React i18next",
    "title": "Um site, três idiomas",
    "description": "Exemplo de internacionalização com i18next e react-i18next: clique nas bandeiras e veja textos, plurais, datas, números e moedas mudarem na hora, sem recarregar a página.",
    "footer": "Projeto didático · PUC Minas · React + Vite",
    "pucLogo": "Logo da PUC Minas"
  }
}
```

- À esquerda dos dois-pontos ficam as **chaves** (iguais em todos os idiomas). À direita, os **valores** (o texto traduzido).
- As chaves podem ser **aninhadas** (um objeto dentro do outro). Para chegar em "Um site, três idiomas", o caminho é `layout.title`.

> 🤔 **Por que agrupar (`layout`, `meta`...)?** Organização. Num site real há centenas de textos; agrupar por parte da tela ajuda a achar e evita nomes repetidos.

### 5.2 A configuração mínima

Crie `src/i18n/index.js`:

```js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ptBR from "./locales/pt-BR/translation.json";

const resources = {
  "pt-BR": { translation: ptBR },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "pt-BR",
  interpolation: {
    // O React já protege contra XSS: não precisa escapar de novo
    escapeValue: false,
  },
});

export default i18n;
```

- `import ptBR from "...json"`: o Vite deixa importar JSON direto, como se fosse um objeto JavaScript.
- `resources` é o "dicionário": para cada idioma, um conjunto de textos. `translation` é o nome do **namespace** padrão (dá para dividir as traduções em vários arquivos, mas aqui um basta).
- `.use(initReactI18next)` liga o i18next ao React.
- `lng: "pt-BR"` fixa o idioma (provisório: na Peça 7 o detector vai escolher sozinho).
- `escapeValue: false`: por padrão, o i18next troca `<` por `&lt;` para evitar ataques **XSS** (código malicioso injetado). O React **já faz isso** ao exibir texto, então desligamos para não escapar duas vezes.

### 5.3 Ligando no `main.jsx`

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Inicializa o i18next ANTES de renderizar: o primeiro render já sai traduzido
import "./i18n";
import "./index.css";
import App from "./App.jsx";
```

`import "./i18n"` só **executa** o arquivo (não pega nada dele). Como os imports rodam em ordem, o i18next fica pronto **antes** do `<App />` ser desenhado.

> ⚠️ **Erro comum:** esquecer esse import. O `t()` devolve a própria chave (`layout.title`) e aparece um aviso no console dizendo que o i18next não foi inicializado.

### 5.4 Usando `t()` no `App`

```jsx
import { useTranslation } from "react-i18next";
import { SiI18Next } from "react-icons/si";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  // useTranslation() faz o App renderizar de novo quando o idioma muda
  const { t } = useTranslation();

  return (
    <PageLayout
      icon={SiI18Next}
      brand={t("layout.brand")}
      label={t("layout.label")}
      title={t("layout.title")}
      description={t("layout.description")}
      footer={t("layout.footer")}
      pucAlt={t("layout.pucLogo")}
    >
      <p>Conteúdo</p>
    </PageLayout>
  );
}

export default App;
```

- **`useTranslation()`** é um **hook** (funções do React que começam com `use`). Ele devolve a função `t` e, mais importante, **inscreve o componente** para ser redesenhado quando o idioma mudar.
- `t("layout.title")` procura a chave no JSON do idioma atual e devolve o texto.

### ✅ Checkpoint 5

A página parece **igual** à da Peça 4. Parece que nada mudou... mas agora nenhum texto está "colado" no JSX. Faça o teste: troque `"title"` no JSON para "Teste" e salve. A página muda sozinha. Volte ao texto original.

Teste também uma chave errada: `t("layout.titulo")`. A tela mostra `layout.titulo`. É de propósito: fica fácil achar o que falta traduzir.

---

## Peça 6 — `i18nConfig.js` e a variável de ambiente

Vamos juntar num lugar só tudo o que diz respeito aos idiomas do site. Crie `src/config/i18nConfig.js`:

```js
import { BR, ES, US } from "country-flag-icons/react/3x2";

const I18N_CONFIG = {
  // Idioma usado quando o do navegador não está na lista
  FALLBACK: import.meta.env.VITE_DEFAULT_LANGUAGE || "pt-BR",

  // Onde a escolha do usuário fica salva (localStorage)
  STORAGE_KEY: "i18nextLng",

  LANGUAGES: [
    { code: "pt-BR", name: "Português", short: "PT", flag: BR },
    { code: "en", name: "English", short: "EN", flag: US },
    { code: "es", name: "Español", short: "ES", flag: ES },
  ],
};

export default I18N_CONFIG;
```

- `code`: o código do idioma. É também o **nome da pasta** em `locales/`.
- `name`: o nome do idioma **nele mesmo** ("English", não "Inglês"). Quem não lê português precisa achar o próprio idioma!
- `short`: a sigla ao lado da bandeira.
- `flag`: o **componente** SVG da bandeira (`BR`, `US`, `ES`). O `3x2` é a proporção do desenho.

> 🤔 **Por que o inglês tem bandeira dos EUA?** É uma convenção (poderia ser a do Reino Unido). Bandeiras representam **países**, não idiomas, por isso mostramos o nome do idioma junto.

### 6.1 Variável de ambiente: `VITE_DEFAULT_LANGUAGE`

Uma **variável de ambiente** é uma configuração que fica **fora do código**, num arquivo `.env`. Assim você muda o comportamento sem editar o JavaScript.

Crie na raiz o `.env.example` (ele **vai** para o Git, como modelo):

```properties
# Opcional: copie para .env.local (cp .env.example .env.local) para trocar
# o idioma padrão sem mexer no código. Sem o .env.local, vale pt-BR.
#
# Nada aqui é segredo: por isso a variável usa o prefixo VITE_ (o Vite a
# coloca no JavaScript do navegador). Depois de alterar, reinicie o npm run dev
# (na Vercel, faça o Redeploy).

# Idioma usado quando o do navegador não é pt-BR, en nem es
# (e quando ainda não há escolha salva). Opções: pt-BR | en | es
VITE_DEFAULT_LANGUAGE=pt-BR
```

Para usar, copie:

```bash
cp .env.example .env.local
```

O `.env.local` fica **só na sua máquina** (o `.gitignore` do template do Vite já ignora arquivos `*.local`).

No código, o Vite expõe a variável em `import.meta.env.VITE_DEFAULT_LANGUAGE`. O `|| "pt-BR"` garante um valor mesmo sem o arquivo.

> ⚠️ **Muito importante: o prefixo `VITE_`.** O Vite **só** coloca no JavaScript do navegador as variáveis que começam com `VITE_`. Isso significa que **qualquer pessoa** pode ler o valor abrindo o código do site. Aqui é de propósito: o idioma padrão não é segredo. **Nunca** use `VITE_` para chaves de API, senhas ou tokens.

> ⚠️ **Erro comum:** mudar o `.env.local` e não ver diferença. O Vite só lê esse arquivo quando **inicia**: pare (`Ctrl + C`) e rode `npm run dev` de novo.

### ✅ Checkpoint 6

Nada muda na tela ainda. Para conferir, coloque `console.log(I18N_CONFIG.FALLBACK)` no `App.jsx` (importando a config): deve aparecer `pt-BR`. Apague o teste.

---

## Peça 7 — Inglês, espanhol e detecção automática

### 7.1 Os outros dois JSON

Crie `src/i18n/locales/en/translation.json` com **exatamente as mesmas chaves**, mas valores em inglês:

```json
{
  "meta": {
    "title": "Internationalization (i18n) - React"
  },
  "layout": {
    "label": "PUC MINAS",
    "brand": "React i18next",
    "title": "One website, three languages",
    "description": "An internationalization example with i18next and react-i18next: click the flags and watch texts, plurals, dates, numbers and currencies change instantly, without reloading the page.",
    "footer": "Teaching project · PUC Minas · React + Vite",
    "pucLogo": "PUC Minas logo"
  }
}
```

E `src/i18n/locales/es/translation.json` em espanhol (`"title": "Un sitio, tres idiomas"`, etc.; copie do repositório).

> 💡 **Dica de fluxo de trabalho:** sempre que criar uma chave nova, crie-a **nos três arquivos ao mesmo tempo**. Nas próximas peças, cada trecho de JSON vai mostrar o português; adicione as versões em inglês e espanhol do repositório.

### 7.2 A configuração completa

Reescreva o `src/i18n/index.js`:

```js
import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import I18N_CONFIG from "../config/i18nConfig";

import en from "./locales/en/translation.json";
import es from "./locales/es/translation.json";
import ptBR from "./locales/pt-BR/translation.json";

const resources = {
  "pt-BR": { translation: ptBR },
  en: { translation: en },
  es: { translation: es },
};
```

E a inicialização:

```js
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: I18N_CONFIG.LANGUAGES.map((l) => l.code),
    // Idioma não suportado (ex.: "fr") → português. "en-US" vira "en" e "es-AR" vira "es" sozinhos.
    fallbackLng: I18N_CONFIG.FALLBACK,

    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: I18N_CONFIG.STORAGE_KEY,
      caches: ["localStorage"],
    },

    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
```

O que mudou:

- **Saiu o `lng` fixo.** Quem escolhe agora é o `LanguageDetector`.
- `supportedLngs`: a lista de idiomas aceitos (`["pt-BR", "en", "es"]`), gerada a partir da config com `map`.
- **`fallbackLng`**: o "plano B". Se o navegador está em francês (não suportado), usa o idioma padrão. E se faltar uma chave no `en`, o i18next mostra o texto do idioma de fallback em vez de quebrar.
- **`detection.order`**: a ordem de busca. 1º: há uma escolha salva no `localStorage`? 2º: qual o idioma do navegador (`navigator.languages`)?
- **`caches: ["localStorage"]`**: quando o usuário troca de idioma, a escolha é salva na chave `i18nextLng`.

> 🤔 **O que é `localStorage`?** Uma "gavetinha" do navegador, separada por site, que guarda textos **mesmo depois de fechar a aba**. Perfeito para lembrar preferências.

> 🤔 **E se o navegador está em `en-US`, e não `en`?** O i18next é esperto: se `en-US` não está em `supportedLngs`, ele tenta a parte principal, `en`. O mesmo vale para `es-AR` → `es`.

> ⚠️ **Pegadinha (por que não há `"htmlTag"` na ordem):** o detector também sabe ler o `<html lang="pt-BR">` do `index.html`. Mas, se ele estivesse na lista, o `pt-BR` exato do HTML **venceria** o `en-US` do navegador (o i18next prefere um código exato a um "parecido"). Resultado: o site nunca abriria em inglês. Por isso usamos só `localStorage` e `navigator`.

### ✅ Checkpoint 7

Recarregue a página. Se o seu navegador estiver em português, nada muda. Agora teste a detecção:

1. Abra o DevTools (F12) → aba **Application** → **Local Storage** → `http://localhost:5173`. Veja a chave `i18nextLng`.
2. Mude o valor para `en` e recarregue: **a página aparece em inglês!**
3. Mude para `es`: espanhol. Apague a chave para voltar ao idioma do navegador.

---

## Peça 8 — `LanguageSwitcher`: os botões com bandeiras

Ninguém vai editar o `localStorage` na mão. Vamos aos botões.

Primeiro, as chaves novas no `pt-BR/translation.json` (e nos outros dois idiomas):

```json
"switcher": {
  "label": "Idioma",
  "changeTo": "Mudar para {{language}}"
}
```

Crie `src/components/LanguageSwitcher/LanguageSwitcher.jsx`:

```jsx
import { useTranslation } from "react-i18next";
import I18N_CONFIG from "../../config/i18nConfig";
import "./LanguageSwitcher.css";

export default function LanguageSwitcher({ showLabels = true }) {
  const { t, i18n } = useTranslation();
  // resolvedLanguage: o idioma que está sendo usado de fato ("en-US" no navegador → "en")
  const current = i18n.resolvedLanguage;
```

O `useTranslation()` também devolve o objeto **`i18n`**, com informações e comandos:

- `i18n.resolvedLanguage`: o idioma **realmente em uso**, já "resolvido" para um dos suportados. (Existe também `i18n.language`, que pode ser `en-US`; por isso usamos o `resolved`.)
- `i18n.changeLanguage("en")`: troca o idioma.

O JSX:

```jsx
  return (
    <div className="lang-switcher" role="group" aria-label={t("switcher.label")}>
      {I18N_CONFIG.LANGUAGES.map(({ code, name, short, flag: Flag }) => {
        const active = code === current;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            className={`lang-btn ${active ? "active" : ""}`}
            aria-pressed={active}
            title={active ? name : t("switcher.changeTo", { language: name })}
            onClick={() => i18n.changeLanguage(code)}
          >
            <Flag className="lang-flag" aria-hidden="true" />
            {showLabels && <span>{short}</span>}
          </button>
        );
      })}
    </div>
  );
}
```

Vamos destrinchar:

- `LANGUAGES.map(...)` cria um botão para cada idioma. Repare que adicionar um idioma na config já cria o botão: **nada fixo no componente**.
- **`key={code}`** é obrigatório em listas: ajuda o React a identificar cada item.
- `flag: Flag` renomeia para maiúscula, para usar `<Flag />` como componente (o mesmo truque do `icon: Icon`).
- `onClick={() => i18n.changeLanguage(code)}`: ao clicar, troca o idioma. Isso avisa **todos** os componentes que usam `useTranslation()`, e eles se redesenham com os textos novos. E o detector salva a escolha no `localStorage`.
- `lang={code}` no botão: avisa o leitor de tela para pronunciar "English" com sotaque inglês.
- `aria-pressed={active}`: diz ao leitor de tela qual botão está "apertado".
- `title={...}`: a dica ao passar o mouse, que usa **interpolação** (`{{language}}`). Veremos isso a fundo na Peça 12.
- `showLabels = true` é uma prop opcional: `<LanguageSwitcher showLabels={false} />` mostra só as bandeiras.

Crie o `LanguageSwitcher.css` com `.lang-switcher` (fundo translúcido sobre a faixa azul, `display: flex`, `gap`), `.lang-btn` (botão arredondado), `.lang-btn.active` (fundo branco destacado), `.lang-btn:focus-visible` (contorno ao navegar pelo teclado) e `.lang-flag` (tamanho da bandeira, cantos arredondados). Copie os detalhes do repositório.

Por fim, encaixe as bandeiras na moldura, no `App.jsx`:

```jsx
import LanguageSwitcher from "./components/LanguageSwitcher/LanguageSwitcher";
// ...
<PageLayout
  // ...as outras props
  actions={<LanguageSwitcher />}
>
```

### ✅ Checkpoint 8

🎉 **O momento mágico:** três botões com bandeiras aparecem no canto da faixa azul. Clique em 🇺🇸 EN: título, descrição, rodapé, tudo muda para inglês **sem recarregar a página**. Clique em 🇪🇸 ES. Agora recarregue: o site **continua** no último idioma escolhido.

> 🤔 **Como o React "soube" que precisava redesenhar?** O `changeLanguage` dispara um evento; o `useTranslation()` está escutando e atualiza um estado interno do componente. Estado mudou → React redesenha. É o mesmo mecanismo do `useState`, só que escondido dentro da biblioteca.

---

## Peça 9 — `<html lang>` e o título da aba

Clique em EN e olhe a aba do navegador: o título continua em português. E o `<html lang="pt-BR">` também. Isso é ruim porque:

- **leitores de tela** usam o `lang` para escolher a voz (ler inglês com voz portuguesa é incompreensível);
- o **tradutor automático** do navegador pode oferecer traduzir uma página que já está no seu idioma;
- **buscadores** (SEO) usam o `lang` para saber em que idioma está o conteúdo.

Esses dois elementos ficam **fora** do React (no `index.html`), então o `useTranslation()` não chega até eles. Vamos atualizá-los direto, no final do `src/i18n/index.js`, **antes** do `export`:

```js
function syncDocument(lng) {
  document.documentElement.lang = i18n.resolvedLanguage ?? lng;
  document.title = i18n.t("meta.title");
}
i18n.on("languageChanged", syncDocument);
syncDocument(i18n.language);
```

- `document.documentElement` é a tag `<html>`.
- `i18n.t(...)` é a mesma função `t`, usada fora de componentes.
- `i18n.on("languageChanged", ...)` registra um "ouvinte": toda troca de idioma chama `syncDocument`.
- A última linha chama uma vez logo no início, para acertar o idioma detectado ao abrir a página.
- `??` significa "se o da esquerda for `null`/`undefined`, use o da direita".

### ✅ Checkpoint 9

Clique em EN: a aba passa a dizer "Internationalization (i18n) - React". No DevTools, aba **Elements**, a primeira linha mostra `<html lang="en">`.

---

## Peça 10 — `I18nDemo`: o esqueleto da vitrine

Agora vamos construir a parte didática: uma vitrine de **cartões**, um para cada recurso do i18next. Cada cartão terá: título, descrição, a demonstração funcionando e um botão **Ver código** que mostra o código React e o texto cru do JSON.

Adicione as chaves no JSON (pt-BR mostrado; faça os outros dois):

```json
"code": {
  "show": "Ver código",
  "json": "translation.json ({{lng}})"
}
```

Crie `src/components/I18nDemo/I18nDemo.jsx`. Vamos montar as peças pequenas primeiro.

### 10.1 `useRaw`: ler o texto cru do JSON

```jsx
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { FiCode } from "react-icons/fi";
import I18N_CONFIG from "../../config/i18nConfig";
import "./I18nDemo.css";

// Texto cru do JSON do idioma atual (ex.: "{{count}} disciplinas na grade")
function useRaw() {
  const { i18n } = useTranslation();
  const lng = i18n.resolvedLanguage;
  return (key) => i18n.getResource(lng, "translation", key);
}
```

O `t()` devolve o texto **já processado** (com `{{name}}` trocado pelo nome). Para mostrar ao aluno o que está **escrito** no JSON, usamos `i18n.getResource(idioma, namespace, chave)`.

Este é um **hook personalizado**: uma função que começa com `use` e usa outros hooks. Ela devolve outra função, `raw(chave)`.

### 10.2 `CodeBlock`: o "Ver código"

```jsx
function CodeBlock({ code, json }) {
  const { t, i18n } = useTranslation();
  return (
    <details className="i18n-code">
      <summary>
        <FiCode aria-hidden="true" /> {t("code.show")}
      </summary>
      <pre>
        <code>{code}</code>
      </pre>
      {json && (
        <>
          <span className="i18n-code-file">{t("code.json", { lng: i18n.resolvedLanguage })}</span>
          <pre>
            <code>{JSON.stringify(json, null, 2)}</code>
          </pre>
        </>
      )}
    </details>
  );
}
```

- **`<details>` + `<summary>`** é um "acordeão" nativo do HTML: clica no `<summary>` e o resto abre/fecha. Zero JavaScript!
- `<>...</>` é um **Fragment**: agrupa elementos sem criar uma `<div>` extra.
- `JSON.stringify(json, null, 2)` transforma um objeto em texto JSON bonito, com 2 espaços de recuo.

### 10.3 `Card`: a moldura de cada recurso

```jsx
function Card({ icon: Icon, title, desc, code, json, children, wide = false }) {
  return (
    <section className={`i18n-card ${wide ? "wide" : ""}`}>
      <h3>
        <Icon aria-hidden="true" />
        {title}
      </h3>
      <p className="i18n-desc">{desc}</p>
      <div className="i18n-demo">{children}</div>
      <CodeBlock code={code} json={json} />
    </section>
  );
}
```

Mais uma peça reaproveitável: todo cartão tem a mesma estrutura, só muda o conteúdo (`children`). `wide` faz o cartão ocupar as duas colunas da grade.

### 10.4 O componente principal (vazio por enquanto)

```jsx
export default function I18nDemo() {
  const { t } = useTranslation();
  const raw = useRaw();

  return (
    <div className="i18n">
      <div className="i18n-grid">{/* os cartões entram aqui */}</div>
    </div>
  );
}
```

No `App.jsx`, troque `<p>Conteúdo</p>` por `<I18nDemo />` (importando de `./components/I18nDemo/I18nDemo`).

Crie o `I18nDemo.css` com pelo menos `.i18n-grid` (`display: grid; grid-template-columns: repeat(2, 1fr); gap`) e `.i18n-card.wide { grid-column: 1 / -1; }`. O acabamento completo vem na Peça 17.

### ✅ Checkpoint 10

A página continua igual, sem erros. A grade está vazia, esperando os cartões.

---

## Peça 11 — `CurrentLanguage`: o painel "Idioma atual"

Um painel no topo da vitrine que mostra, ao vivo, o que o i18next está fazendo. Chaves novas:

```json
"current": {
  "title": "Idioma atual",
  "language": "Idioma",
  "code": "Código",
  "htmlLang": "<html lang>",
  "saved": "Salvo no navegador",
  "savedValue": "localStorage · chave {{key}}",
  "notSaved": "ainda não (idioma detectado)",
  "fallback": "Idioma padrão"
}
```

No `I18nDemo.jsx`, antes do `export default`:

```jsx
function CurrentLanguage() {
  const { t, i18n } = useTranslation();
  const lng = i18n.resolvedLanguage;
  const language = I18N_CONFIG.LANGUAGES.find((l) => l.code === lng);
  const Flag = language?.flag;

  let saved = null;
  try {
    saved = localStorage.getItem(I18N_CONFIG.STORAGE_KEY);
  } catch {
    // navegador sem localStorage (modo privado): segue sem
  }
```

- `find` acha o objeto do idioma atual na config (para pegar a bandeira e o nome).
- `?.` (optional chaining): se `language` não existir, devolve `undefined` em vez de dar erro.
- O `try/catch`: em alguns modos privados, acessar o `localStorage` **lança um erro**. Sem o `try`, a página inteira quebraria.

Monte as linhas do painel como uma lista de pares `[rótulo, valor]`:

```jsx
  const rows = [
    [t("current.language"), language?.name ?? lng],
    [t("current.code"), <code key="c">{lng}</code>],
    [t("current.htmlLang"), <code key="h">{document.documentElement.lang}</code>],
    [
      t("current.saved"),
      saved ? t("current.savedValue", { key: I18N_CONFIG.STORAGE_KEY }) + ` = "${saved}"` : t("current.notSaved"),
    ],
    [t("current.fallback"), <code key="f">{I18N_CONFIG.FALLBACK}</code>],
  ];
```

E o JSX:

```jsx
  return (
    <section className="i18n-current" aria-live="polite">
      <div className="i18n-current-flag" key={lng}>{Flag && <Flag aria-hidden="true" />}</div>
      <div className="i18n-current-info">
        <span className="i18n-current-title">{t("current.title")}</span>
        <dl>
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
```

- **`aria-live="polite"`**: quando o conteúdo muda, o leitor de tela anuncia a mudança (sem interromper o que estiver lendo).
- `<dl>`, `<dt>`, `<dd>` são a "lista de definições" do HTML: termo e descrição. Perfeito para pares rótulo/valor.
- **O truque do `key={lng}` na bandeira:** quando a `key` de um elemento muda, o React **destrói e recria** o elemento. Isso faz a animação CSS (`@keyframes i18n-pop`) rodar de novo a cada troca de idioma: a bandeira dá um "pulinho".

Coloque `<CurrentLanguage />` no começo do `<div className="i18n">`, antes da grade.

### ✅ Checkpoint 11

Aparece o painel "Idioma atual" com a bandeira grande, o nome, o código, o `<html lang>`, o que está salvo e o idioma padrão. Apague a chave `i18nextLng` no DevTools e recarregue: "Salvo no navegador" mostra "ainda não (idioma detectado)". Clique numa bandeira: passa a mostrar `localStorage · chave i18nextLng = "en"`.

---

## Peça 12 — Cartões 1 e 2: texto simples e interpolação

### 12.1 Texto simples

Chaves (dentro de um grupo novo `"cards"`):

```json
"cards": {
  "simple": {
    "title": "Texto simples",
    "desc": "Cada texto da tela vira uma chave. O componente chama t(\"chave\") e recebe o texto no idioma atual.",
    "welcome": "Bem-vindo à PUC Minas!",
    "subtitle": "Este texto está em português."
  }
}
```

Repare no `\"` dentro do JSON: é assim que se escreve aspas dentro de um texto entre aspas.

Importe os ícones (`FiType`, `FiUser` etc. de `react-icons/fi`, a família **Feather**) e coloque o primeiro cartão na grade:

```jsx
<Card
  icon={FiType}
  title={t("cards.simple.title")}
  desc={t("cards.simple.desc")}
  code={`const { t } = useTranslation();\n\n<h2>{t("cards.simple.welcome")}</h2>\n<p>{t("cards.simple.subtitle")}</p>`}
  json={{ welcome: raw("cards.simple.welcome"), subtitle: raw("cards.simple.subtitle") }}
>
  <p className="i18n-big">{t("cards.simple.welcome")}</p>
  <p className="i18n-muted">{t("cards.simple.subtitle")}</p>
</Card>
```

A prop `code` é uma **template string** (crases) com `\n` para quebrar linhas: é o código que o aluno vê no "Ver código".

### 12.2 Interpolação

**Interpolação** é colocar um valor que muda dentro do texto traduzido. No JSON, o "buraco" fica entre chaves duplas:

```json
"interpolation": {
  "title": "Interpolação",
  "desc": "Valores que mudam (como um nome) entram no texto com {{variável}}. A ordem das palavras pode mudar em cada idioma.",
  "label": "Seu nome",
  "placeholder": "Digite seu nome",
  "greeting": "Olá, {{name}}! Que bom ter você por aqui.",
  "anonymous": "visitante"
}
```

No inglês: `"greeting": "Hi, {{name}}! Great to have you here."`. No espanhol: `"¡Hola, {{name}}! Qué bueno tenerte por aquí."`.

> 🤔 **Por que não fazer `"Olá, " + nome + "!"` no JavaScript?** Porque cada idioma põe as palavras numa ordem diferente, e às vezes com pontuação diferente (o espanhol abre com `¡`). Com interpolação, **quem traduz decide** onde o nome entra.

No componente, precisamos de um **estado** para o nome digitado. No início do `I18nDemo`:

```jsx
const [name, setName] = useState("");
```

**`useState`** guarda um valor que, quando muda, faz o React redesenhar o componente. Ele devolve um par: o valor atual (`name`) e a função para mudá-lo (`setName`).

O cartão:

```jsx
<Card
  icon={FiUser}
  title={t("cards.interpolation.title")}
  desc={t("cards.interpolation.desc")}
  code={`t("cards.interpolation.greeting", { name })`}
  json={{ greeting: raw("cards.interpolation.greeting") }}
>
  <label className="i18n-field">
    <span>{t("cards.interpolation.label")}</span>
    <input
      type="text"
      value={name}
      maxLength={40}
      placeholder={t("cards.interpolation.placeholder")}
      onChange={(e) => setName(e.target.value)}
    />
  </label>
  <p className="i18n-output">
    {t("cards.interpolation.greeting", { name: name.trim() || t("cards.interpolation.anonymous") })}
  </p>
</Card>
```

- `value={name}` + `onChange`: é um **input controlado**. O React manda no valor; a cada tecla, `setName` atualiza o estado, e o texto da saudação se redesenha.
- O **segundo argumento** de `t()` é um objeto com os valores: `{ name: "Maria" }` preenche o `{{name}}`.
- Se o campo estiver vazio, usamos a palavra "visitante" (também traduzida!).
- Até o `placeholder` do input é traduzido.

### ✅ Checkpoint 12

Dois cartões aparecem. Digite "Maria": "Olá, Maria! Que bom ter você por aqui." Agora clique em ES **sem apagar o nome**: "¡Hola, Maria! Qué bueno tenerte por aquí." O estado (o nome) é mantido; só a tradução muda. Abra o "Ver código" e veja o `{{name}}` no JSON cru.

---

## Peça 13 — Cartão 3: plural

Plural é mais difícil do que parece. Em português, `1 disciplina` / `2 disciplinas`. Em russo ou árabe, há **várias** formas de plural dependendo do número. O i18next usa as regras oficiais de cada idioma (via `Intl.PluralRules` do navegador) e escolhe a chave certa sozinho.

No JSON, a chave ganha **sufixos**:

```json
"plural": {
  "title": "Plural",
  "desc": "Passe o count e o i18next escolhe a forma certa: _zero, _one ou _other (cada idioma tem as suas regras).",
  "items_zero": "Nenhuma disciplina na grade",
  "items_one": "{{count}} disciplina na grade",
  "items_other": "{{count}} disciplinas na grade",
  "add": "Adicionar",
  "remove": "Remover"
}
```

- `_one`: quando `count` é 1.
- `_other`: o resto.
- `_zero`: um extra do i18next para o zero (se existir, ele usa; se não, cai no `_other`).

No código, você chama a chave **sem sufixo** e passa um `count`:

```jsx
const [count, setCount] = useState(1);
```

```jsx
<Card
  icon={FiHash}
  title={t("cards.plural.title")}
  desc={t("cards.plural.desc")}
  code={`t("cards.plural.items", { count })`}
  json={{
    items_zero: raw("cards.plural.items_zero"),
    items_one: raw("cards.plural.items_one"),
    items_other: raw("cards.plural.items_other"),
  }}
>
  <div className="i18n-counter">
    <button
      type="button"
      onClick={() => setCount((n) => Math.max(0, n - 1))}
      disabled={count === 0}
      aria-label={t("cards.plural.remove")}
      title={t("cards.plural.remove")}
    >
      <FiMinus aria-hidden="true" />
    </button>
    <output className="i18n-output">{t("cards.plural.items", { count })}</output>
    <button
      type="button"
      onClick={() => setCount((n) => Math.min(99, n + 1))}
      aria-label={t("cards.plural.add")}
      title={t("cards.plural.add")}
    >
      <FiPlus aria-hidden="true" />
    </button>
  </div>
</Card>
```

- `count` é um nome **especial**: só com ele o i18next ativa o plural. E ele também preenche o `{{count}}` do texto.
- `setCount((n) => ...)`: quando o novo valor depende do anterior, passe uma **função**. `Math.max(0, ...)` e `Math.min(99, ...)` prendem o contador entre 0 e 99.
- Os botões só têm ícone, então `aria-label` dá a eles um nome para leitores de tela (traduzido!).
- `<output>` é a tag HTML para "resultado de uma conta".

### ✅ Checkpoint 13

Clique no − até 0: "Nenhuma disciplina na grade" (e o − fica desabilitado). Em 1: "1 disciplina na grade". Em 2: "2 disciplinas na grade". Troque para EN: "No courses on your schedule" / "1 course" / "2 courses".

---

## Peça 14 — Cartão 4: o componente `<Trans>`

Como traduzir uma frase com **negrito** e um **link** no meio?

> Leia o **plano de ensino** e entregue o trabalho pelo [Canvas](https://pucminas.instructure.com) até *sexta-feira*.

O jeito errado seria quebrar em 5 pedaços (`t("leia")`, `t("plano")`, `t("e entregue")`...). Mas em outro idioma a ordem muda, e o tradutor recebe fragmentos sem sentido. A solução é o **`<Trans>`**: a frase inteira fica no JSON, com "marcadores" no lugar das tags:

```json
"trans": {
  "title": "Componente <Trans>",
  "desc": "Para traduzir uma frase que tem negrito, link ou outro componente no meio, sem quebrar a frase em pedaços.",
  "text": "Leia o <b>plano de ensino</b> e entregue o trabalho pelo <url>Canvas</url> até <i>sexta-feira</i>."
}
```

No componente, você diz **o que cada marcador vira**:

```jsx
<Card
  icon={FiFileText}
  title={t("cards.trans.title")}
  desc={t("cards.trans.desc")}
  code={`<Trans\n  i18nKey="cards.trans.text"\n  components={{\n    b: <strong />,\n    i: <em />,\n    url: <a href="https://pucminas.instructure.com" />,\n  }}\n/>`}
  json={{ text: raw("cards.trans.text") }}
>
  <p className="i18n-output">
    <Trans
      i18nKey="cards.trans.text"
      components={{
        b: <strong />,
        i: <em />,
        url: <a href="https://pucminas.instructure.com" target="_blank" rel="noopener noreferrer" />,
      }}
    />
  </p>
</Card>
```

- `i18nKey`: a chave do texto.
- `components`: um objeto que liga cada marcador (`b`, `i`, `url`) a um elemento React. O texto entre `<b>` e `</b>` vai **dentro** do `<strong />`.
- O endereço do link fica no **código**, não no JSON: o tradutor não precisa (nem deve) mexer em URLs.
- `target="_blank" rel="noopener noreferrer"`: abre em nova aba, com segurança.

> ⚠️ **Pegadinha:** por que o marcador se chama `<url>` e não `<link>` ou `<a>`? Tags como `<link>`, `<img>`, `<br>` e `<input>` são **tags vazias** do HTML (não podem ter conteúdo dentro). O `<Trans>` respeita isso e **não coloca o texto dentro delas**: o link apareceria sem a palavra "Canvas". Use nomes inventados (`url`, `b`, `bold`...).

### ✅ Checkpoint 14

A frase aparece com "plano de ensino" em negrito, "Canvas" como link e "sexta-feira" em itálico. Em espanhol: "Lee el **plan de estudios** y entrega el trabajo en Canvas antes del *viernes*." Repare que a ordem das palavras mudou, e as formatações continuaram nos lugares certos.

---

## Peça 15 — Cartão 5: datas, números e moedas

O i18next sabe **formatar** valores usando a **API `Intl`** do navegador (a mesma que você usaria com `new Intl.NumberFormat("pt-BR").format(...)`). E o melhor: a formatação fica **no texto do JSON**.

```json
"format": {
  "title": "Datas, números e moedas",
  "desc": "A formatação usa a API Intl do navegador, no padrão de cada idioma. A moeda é escolhida no JSON de cada idioma (o valor não é convertido).",
  "date": "{{date, datetime(dateStyle: full)}}",
  "time": "{{date, datetime(timeStyle: short)}}",
  "number": "{{value, number}}",
  "currency": "{{price, currency(BRL)}}",
  "percent": "{{rate, number(style: percent)}}",
  "relative": "{{days, relativetime(day)}}",
  "list": "{{items, list}}",
  "labels": {
    "date": "Data",
    "time": "Hora",
    "number": "Número",
    "currency": "Mensalidade",
    "percent": "Aprovação",
    "relative": "Próxima prova",
    "list": "Linguagens"
  }
}
```

A sintaxe é `{{variável, formato(opções)}}`:

| Formato | Usa por baixo | Exemplo em pt-BR |
| --- | --- | --- |
| `datetime(dateStyle: full)` | `Intl.DateTimeFormat` | domingo, 11 de outubro de 2026 |
| `datetime(timeStyle: short)` | `Intl.DateTimeFormat` | 14:30 |
| `number` | `Intl.NumberFormat` | 1.234.567,891 |
| `currency(BRL)` | `Intl.NumberFormat` com `style: currency` | R$ 1.890,50 |
| `number(style: percent)` | `Intl.NumberFormat` | 88% |
| `relativetime(day)` | `Intl.RelativeTimeFormat` | em 3 dias |
| `list` | `Intl.ListFormat` | JavaScript, Python e Java |

> 💡 **A moeda é decisão do tradutor:** no `en/translation.json` está `currency(USD)` e no `es/translation.json`, `currency(EUR)`. O código é o mesmo! Atenção: o valor **não é convertido** (1890,50 reais não viram dólares); só muda a formatação.

No componente, fora da função `I18nDemo`, crie os valores de exemplo:

```jsx
const SAMPLE_DATE = new Date();
const SAMPLE = { value: 1234567.891, price: 1890.5, rate: 0.875, days: 3, items: ["JavaScript", "Python", "Java"] };
```

E dentro, uma lista de pares `[chave, valores]`:

```jsx
const formats = [
  ["date", { date: SAMPLE_DATE }],
  ["time", { date: SAMPLE_DATE }],
  ["number", { value: SAMPLE.value }],
  ["currency", { price: SAMPLE.price }],
  ["percent", { rate: SAMPLE.rate }],
  ["relative", { days: SAMPLE.days }],
  ["list", { items: SAMPLE.items }],
];
```

O cartão (largo, ocupando as duas colunas):

```jsx
<Card
  wide
  icon={FiCalendar}
  title={t("cards.format.title")}
  desc={t("cards.format.desc")}
  code={`t("cards.format.date", { date: new Date() })\nt("cards.format.currency", { price: 1890.5 })\nt("cards.format.relative", { days: 3 })\nt("cards.format.list", { items: ["JavaScript", "Python", "Java"] })`}
  json={Object.fromEntries(formats.map(([key]) => [key, raw(`cards.format.${key}`)]))}
>
  <dl className="i18n-formats">
    {formats.map(([key, values]) => (
      <div key={key}>
        <dt>{t(`cards.format.labels.${key}`)}</dt>
        <dd>{t(`cards.format.${key}`, values)}</dd>
      </div>
    ))}
  </dl>
</Card>
```

- `wide` sozinho é o mesmo que `wide={true}`.
- A chave é montada com template string: `` `cards.format.${key}` `` vira `cards.format.date`, `cards.format.time`...
- `Object.fromEntries` faz o caminho inverso do `Object.entries`: transforma `[["date", "..."], ["time", "..."]]` em `{ date: "...", time: "..." }`, para o "Ver código".

> 🤔 **Por que `rate: 0.875` vira "88%"?** O formato de porcentagem multiplica por 100 e arredonda para inteiro por padrão.

No CSS há um detalhe simpático: `.i18n-formats dd::first-letter { text-transform: uppercase; }`, para "domingo" aparecer como "Domingo".

### ✅ Checkpoint 15

O cartão largo mostra 7 linhas formatadas. Clique nas bandeiras e compare: a vírgula e o ponto dos números se invertem no inglês, a moeda vira `$1,890.50` e `1890,50 €`, a lista ganha "and" e "y".

---

## Peça 16 — Cartão 6: listas com `returnObjects`

E se você quiser traduzir uma **lista** de itens? O JSON aceita arrays:

```json
"list": {
  "title": "Listas e objetos",
  "desc": "Com returnObjects: true, a chave devolve um array (ou objeto) do JSON, pronto para um .map().",
  "steps": [
    "Clique em uma bandeira para trocar o idioma",
    "O i18next salva a escolha no localStorage",
    "Na próxima visita, o site já abre no idioma escolhido",
    "Sem escolha salva, ele usa o idioma do navegador"
  ]
}
```

Por padrão, `t()` só devolve texto. Para receber o array, passe `returnObjects: true`. No começo do `I18nDemo`:

```jsx
const steps = t("cards.list.steps", { returnObjects: true });
```

O cartão:

```jsx
<Card
  wide
  icon={FiList}
  title={t("cards.list.title")}
  desc={t("cards.list.desc")}
  code={`const steps = t("cards.list.steps", { returnObjects: true });\n\nsteps.map((step) => <li key={step}>{step}</li>)`}
  json={{ steps: raw("cards.list.steps") }}
>
  <ol className="i18n-steps">
    {Array.isArray(steps) &&
      steps.map((step) => (
        <li key={step}>
          <FiCheckCircle aria-hidden="true" />
          {step}
        </li>
      ))}
  </ol>
</Card>
```

> 🤔 **Por que o `Array.isArray(steps)`?** Se a chave faltar em algum idioma, `t()` devolve a própria chave (um **texto**), e `"texto".map` daria erro, quebrando a página inteira. Essa verificação é um "cinto de segurança".

Por fim, abaixo da grade (ainda dentro do `<div className="i18n">`), a linha de créditos:

```jsx
<p className="i18n-source">
  <FiGlobe aria-hidden="true" /> i18next · react-i18next · i18next-browser-languagedetector · country-flag-icons
</p>
```

Confira se a lista de ícones importados do `react-icons/fi` está completa: `FiCalendar, FiCheckCircle, FiCode, FiFileText, FiGlobe, FiHash, FiList, FiMinus, FiPlus, FiType, FiUser`.

### ✅ Checkpoint 16

Seis cartões na tela: Texto simples, Interpolação, Plural, `<Trans>`, Datas/números/moedas e Listas. Os quatro passos aparecem com ícone de "check" e mudam de idioma junto com o resto.

---

## Peça 17 — Acabamento visual

Complete os arquivos de estilo. Não precisa decorar os números; foque nas ideias:

**`I18nDemo.css`:**

- `.i18n-current`: o painel "Idioma atual" com fundo azul-claro, a bandeira grande à esquerda (`display: flex`).
- `.i18n-current-flag svg` com `animation: i18n-pop ...` e o `@keyframes i18n-pop` (escala de 0.6 para 1). É ele que roda de novo graças ao `key={lng}` da Peça 11.
- `.i18n-card`: borda, cantos arredondados, `display: flex; flex-direction: column`.
- `.i18n-field input` e `:focus` (borda azul ao focar).
- `.i18n-counter` e seus botões redondos (`:hover`, `:active`, `:disabled`).
- `.i18n-formats`: grade de 2 colunas com as 7 linhas de formatação.
- `.i18n-code summary` (sem a setinha padrão: `::-webkit-details-marker { display: none; }`) e `.i18n-code pre` (fundo escuro, fonte monoespaçada, `overflow-x: auto`).
- `@media (max-width: 800px)`: a grade vira **uma coluna**.
- `@media (prefers-reduced-motion: reduce)`: **desliga a animação** para quem pediu menos movimento no sistema.

**`LanguageSwitcher.css`:** já feito na Peça 8; confira o `@media (max-width: 480px)` (botões menores no celular) e o `prefers-reduced-motion`.

Os valores exatos estão nos arquivos do repositório.

### ✅ Checkpoint 17

A página está igual às capturas de tela do README. Diminua a janela até a largura de um celular: os cartões viram uma coluna e as bandeiras ficam centralizadas no topo da faixa azul.

🎉 **O projeto está completo!** Compare o seu `App.jsx` com o do repositório: ele deve ter só o `useTranslation`, o `PageLayout` com 7 props traduzidas, `actions={<LanguageSwitcher />}` e o `<I18nDemo />`.

---

## Peça 18 — Deploy na Vercel

1. Teste o build:

   ```bash
   npm run build
   npm run preview
   ```

   O `build` gera a pasta `dist/` com tudo otimizado (os três JSON vão **dentro** do JavaScript). O `preview` serve essa pasta em `http://localhost:4173`.

2. Suba o projeto para o GitHub (o `.env.local` **não** vai, e tudo bem).
3. Em [vercel.com/new](https://vercel.com/new), importe o repositório. O **Framework Preset** deve ser **Vite**.
4. Clique em **Deploy**.

**E a variável de ambiente?** Ela é **opcional**. Sem ela, o idioma padrão é `pt-BR`. Se quiser outro:

1. No projeto da Vercel: **Settings → Environment Variables**.
2. Nome: `VITE_DEFAULT_LANGUAGE`, valor: `en` (ou `es`).
3. Vá em **Deployments** e faça **Redeploy**.

> ⚠️ **Por que precisa de Redeploy?** Variáveis `VITE_` são "coladas" no JavaScript **no momento do build**. Mudar a variável sem refazer o build não muda nada no site publicado.

### ✅ Checkpoint 18

Abra o endereço da Vercel no celular. Se o celular estiver em inglês, o site já abre em inglês na primeira visita.

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre sem erros no terminal nem no console.
- [ ] Os três botões com bandeiras trocam o idioma **sem recarregar** a página.
- [ ] Depois de escolher um idioma e recarregar, o site continua nele (`i18nextLng` no `localStorage`).
- [ ] Sem escolha salva, o site abre no idioma do navegador (`en-US` → inglês, `es-AR` → espanhol, francês → padrão).
- [ ] O **título da aba** e o **`<html lang>`** mudam junto.
- [ ] O painel "Idioma atual" mostra os dados certos, e a bandeira dá um "pulinho" ao trocar.
- [ ] Interpolação: o nome digitado aparece na saudação; vazio, aparece "visitante".
- [ ] Plural: 0, 1 e 2 mostram três formas diferentes, nos três idiomas.
- [ ] `<Trans>`: negrito, link e itálico nos lugares certos em cada idioma.
- [ ] Formatação: data, hora, número, moeda (BRL/USD/EUR), porcentagem, tempo relativo e lista mudam de padrão.
- [ ] Listas: os 4 passos aparecem traduzidos.
- [ ] "Ver código" abre e mostra o JSON cru do idioma atual.
- [ ] Com `.env.local` em `VITE_DEFAULT_LANGUAGE=en` (e o servidor reiniciado), o painel mostra "Idioma padrão: en".
- [ ] `npm run lint` e `npm run build` terminam sem erros.

---

## 🚀 Desafios para ir além

1. **Um quarto idioma.** Adicione o francês: copie `pt-BR/translation.json` para `fr/translation.json`, traduza os valores, importe em `src/i18n/index.js` e acrescente `{ code: "fr", name: "Français", short: "FR", flag: FR }` no `i18nConfig.js`. O botão aparece sozinho!
2. **Chave faltando de propósito.** Apague uma chave só do `es` e veja o fallback em ação. Depois pesquise a opção `saveMissing` / `missingKeyHandler` do i18next para avisar no console.
3. **Carregar sob demanda.** Com muitos idiomas, colocar todos os JSON no bundle pesa. Pesquise o [`i18next-http-backend`](https://github.com/i18next/i18next-http-backend), mova os arquivos para `public/locales/` e carregue só o idioma escolhido (dica: vai precisar de `<Suspense>`).
4. **Um cartão de contexto.** O i18next tem **contexto** (`_male`/`_female`, por exemplo: "Bem-vindo"/"Bem-vinda"). Crie um cartão com um seletor e use `t("chave", { context: "female" })`.
5. **Só bandeiras no celular.** Use a prop `showLabels` do `LanguageSwitcher` com um `matchMedia` para esconder as siglas em telas pequenas.
6. **Moeda escolhida pelo usuário.** Adicione um `<select>` com BRL/USD/EUR e passe a moeda como opção de formatação no `t()` em vez de fixá-la no JSON (veja "formatting" na documentação do i18next).

---

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **i18n** | Internacionalização: preparar o site para vários idiomas e culturas. |
| **Chave de tradução** | O "endereço" de um texto no JSON (ex.: `layout.title`). |
| **Namespace** | Um "arquivo" de traduções; aqui usamos só o `translation`. |
| **`t()`** | Função que recebe uma chave e devolve o texto no idioma atual. |
| **`useTranslation()`** | Hook que dá o `t` e o `i18n`, e redesenha o componente quando o idioma muda. |
| **`changeLanguage()`** | Troca o idioma de todos os componentes de uma vez. |
| **`resolvedLanguage`** | O idioma realmente em uso, já ajustado para um dos suportados. |
| **Fallback** | O idioma de "plano B" quando o pedido não existe. |
| **Interpolação** | Colocar valores no texto com `{{variável}}`. |
| **Plural** | Chaves com `_zero`, `_one`, `_other`, escolhidas pelo `count`. |
| **`<Trans>`** | Componente para traduzir frases com tags (negrito, link) no meio. |
| **`returnObjects`** | Opção do `t()` para devolver arrays/objetos do JSON. |
| **`Intl`** | API do navegador que formata datas, números, moedas e listas por idioma. |
| **`localStorage`** | "Gaveta" do navegador que guarda textos mesmo depois de fechar a aba. |
| **Variável de ambiente** | Configuração fora do código (`.env`); no Vite, `VITE_` vai para o navegador. |
| **Componente** | Função que devolve um pedaço de tela em JSX. |
| **Props / `children`** | Parâmetros de um componente / o conteúdo entre as tags. |
| **`useState`** | Guarda um valor que, ao mudar, redesenha o componente. |
| **Hook personalizado** | Função `useAlgo` que empacota lógica com outros hooks (como o `useRaw`). |
| **`aria-live` / `aria-pressed`** | Atributos de acessibilidade: anunciar mudanças / estado de botão liga-desliga. |

### Referências oficiais

- i18next: [i18next.com](https://www.i18next.com/) (em especial [Interpolation](https://www.i18next.com/translation-function/interpolation), [Plurals](https://www.i18next.com/translation-function/plurals) e [Formatting](https://www.i18next.com/translation-function/formatting))
- react-i18next: [react.i18next.com](https://react.i18next.com/) (veja [useTranslation](https://react.i18next.com/latest/usetranslation-hook) e [Trans](https://react.i18next.com/latest/trans-component))
- Detector de idioma: [github.com/i18next/i18next-browser-languageDetector](https://github.com/i18next/i18next-browser-languageDetector)
- Bandeiras: [npmjs.com/package/country-flag-icons](https://www.npmjs.com/package/country-flag-icons)
- MDN: [`Intl`](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl), [atributo `lang`](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Global_attributes/lang), [`localStorage`](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage), [`<details>`](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/details)
- React: [react.dev](https://react.dev) · Vite: [vite.dev](https://vite.dev) (e [variáveis de ambiente](https://vite.dev/guide/env-and-mode)) · Vercel: [vercel.com/docs](https://vercel.com/docs)

Bom trabalho! A partir de agora, sempre que for escrever um texto no JSX, pergunte-se: "e se este site precisar falar outra língua?" 🌎
