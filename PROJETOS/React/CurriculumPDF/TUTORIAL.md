# 🧱 Tutorial: construindo o CurriculumPDF passo a passo

> Neste tutorial você vai construir, do zero, uma página em **React + Vite** que exibe o seu **currículo em PDF dentro do site**, com troca de idioma, zoom, contagem de páginas e botões para baixar e abrir em outra aba.

Pense neste projeto como um kit de **peças de LEGO**. Você começa com uma base vazia e encaixa **uma peça de cada vez**. A cada peça há um **✅ Checkpoint** para você conferir que tudo encaixou antes de seguir. No final, você terá exatamente o projeto desta pasta.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar. É digitando (e errando) que você entende.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e organizar as pastas.
- Criar **componentes** e passar **props** (inclusive `children` e componentes como props).
- Usar **estado** com `useState` para idioma, zoom, número de páginas e erro.
- Usar `useEffect` + `useRef` + **`ResizeObserver`** para a página acompanhar a largura da tela.
- Usar uma biblioteca de terceiros (**react-pdf**) e entender o que é um **Web Worker**.
- Carregar uma parte pesada do site **só quando precisa**, com `React.lazy` e `Suspense`.
- Servir arquivos estáticos pela pasta `public/` e criar links de **download**.
- Publicar o site na **Vercel**.

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
| --- | --- | --- |
| **Node.js 20 ou superior** | Rodar o Vite e o npm | [nodejs.org](https://nodejs.org/) (versão LTS). Confira com `node -v` |
| **Editor de código** | Escrever o projeto | [VS Code](https://code.visualstudio.com/) |
| **Seu currículo em PDF** (1 ou 2 idiomas) | O conteúdo da página | Exporte do Word, Google Docs, Canva, LaTeX... |
| **Conta na Vercel** (opcional) | Publicar no final | [vercel.com](https://vercel.com/) |

> ✅ Boa notícia: este projeto **não usa API externa nem chave secreta**. Nada de `.env.local`.

---

## 🗺️ Mapa das peças

```text
Peça 1 ─ Projeto do zero (Vite + React + react-icons + react-pdf)
Peça 2 ─ Visual base: index.html, index.css e o componente PageLayout
Peça 3 ─ Os PDFs na pasta public/ e o arquivo de configuração
Peça 4 ─ CurriculumViewer v1: mostrando o PDF com <Document> e <Page>
Peça 5 ─ Largura responsiva com useRef + ResizeObserver
Peça 6 ─ Estados de carregando e erro
Peça 7 ─ Barra de ferramentas: idioma, páginas, zoom, baixar e abrir
Peça 8 ─ Estilo do visualizador (CurriculumViewer.css)
Peça 9 ─ Carregamento sob demanda com React.lazy + Suspense
Peça 10 ─ Ajustes de build (vite.config.js) e deploy na Vercel
```

A árvore final de pastas:

```text
CurriculumPDF/
├── public/
│   ├── curriculo-pt.pdf      ← seu currículo em português
│   ├── curriculo-en.pdf      ← seu currículo em inglês
│   └── pucminas-logo.png     ← favicon
├── src/
│   ├── assets/images/pucminas-logo.png
│   ├── components/
│   │   ├── PageLayout/
│   │   │   ├── PageLayout.jsx
│   │   │   └── PageLayout.css
│   │   └── CurriculumViewer/
│   │       ├── CurriculumViewer.jsx
│   │       └── CurriculumViewer.css
│   ├── config/curriculumConfig.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Peça 1 — Criando o projeto do zero

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest CurriculumPDF -- --template react
cd CurriculumPDF
npm install
```

- **Vite** é a ferramenta que roda o projeto em desenvolvimento (com recarregamento instantâneo ao salvar) e gera a versão final otimizada.
- `--template react` escolhe o modelo React com JavaScript.
- `npm install` baixa as dependências para a pasta `node_modules`.

Agora instale as duas bibliotecas extras. Atenção à versão do react-pdf:

```bash
npm install react-icons react-pdf@10
```

| Dependência | Para que serve |
| --- | --- |
| `react` / `react-dom` | Montar a interface em componentes e colocá-la na página |
| `react-icons` | Ícones prontos como componentes React (`<FiDownload />`, `<FaFilePdf />`...) |
| `react-pdf` | Componentes React (`<Document>`, `<Page>`) por cima do **PDF.js**, o leitor de PDF da Mozilla |
| `vite`, `@vitejs/plugin-react`, `oxlint` | Ferramentas de desenvolvimento (servidor, build e verificação de código) |

> 🤔 **Por que o react-pdf 10 e não o 11?** O 11 usa o PDF.js 6, que depende de um recurso de JavaScript muito novo. Em navegadores um pouco mais antigos, o PDF simplesmente não abre. O 10 (PDF.js 5) funciona nos navegadores atuais. Escolher versões com cuidado faz parte do trabalho do desenvolvedor!

O seu `package.json` deve ter algo assim:

```json
"dependencies": {
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-icons": "^5.7.0",
  "react-pdf": "^10.5.0"
}
```

### Limpando o template

1. Apague `src/App.css` e os arquivos dentro de `src/assets/`.
2. Crie as pastas:

```bash
mkdir -p src/components/PageLayout src/components/CurriculumViewer src/config src/assets/images
```

3. Coloque a logo `pucminas-logo.png` em `public/` e em `src/assets/images/`.

### ✅ Checkpoint

`npm run dev` e abra `http://localhost:5173`. O servidor deve subir (a página pode dar erro porque apagamos o `App.css`; vamos consertar já).

---

## Peça 2 — O visual base

### 2.1 `index.html`

O `index.html` é a única página HTML. O React desenha tudo dentro da `<div id="root">`.

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Curriculum PDF - React</title>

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

- A `meta viewport` faz a página se ajustar à tela do celular.
- O `/pucminas-logo.png` vem da pasta `public/` (tudo que está lá é servido na raiz do site).

### 2.2 `main.jsx`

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

`createRoot` liga o React à `div#root`. O `StrictMode` faz checagens extras só em desenvolvimento.

### 2.3 `index.css`

Comece com um "reset" e as **variáveis CSS** (cores reutilizáveis):

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --brand: #005380;
  --brand-deep: #00334f;
  --background: #f8fafc;
  --foreground: #171717;
  --muted: #64748b;
  --border: #e2e8f0;
  --surface-muted: #f1f5f9;
  --error-text: #b91c1c;
}
```

Depois, estilize o `body` (fonte `"Montserrat", sans-serif`, fundo `var(--background)`, cor `var(--foreground)`). No fim do arquivo, já deixe pronta uma classe que usaremos na Peça 9:

```css
.cv-fallback {
  padding: 3rem 1rem;
  color: var(--muted);
  text-align: center;
}
```

> 🤔 **Por que variáveis?** Se a cor da marca mudar, você troca **uma linha** e o site inteiro acompanha.

### 2.4 O componente `PageLayout`

Um **componente** é uma função que devolve um pedaço de tela escrito em **JSX** (HTML dentro do JavaScript). **Props** são os parâmetros que ele recebe.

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

- `icon: Icon` renomeia a prop para começar com **maiúscula**. No JSX, `<Icon />` com maiúscula é tratado como componente; com minúscula seria uma tag HTML.
- `{Icon && <Icon />}`: só desenha o ícone se ele foi passado.
- `import pucLogo from "...png"`: o Vite transforma a imagem num endereço que você usa no `src`.

Termine o componente:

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

`children` é a prop especial com **tudo que está entre** `<PageLayout>` e `</PageLayout>`. É assim que o layout "embrulha" qualquer conteúdo.

Crie `PageLayout.css` com as classes `.page-container`, `.page-hero` (faixa azul em gradiente), `.page-hero-puc`, `.page-hero-divider`, `.page-hero-brand`, `.page-hero-icon`, `.page-intro`, `.page-label`, `.page-description`, `.page-divider`, `.page-content` e `.page-footer`. O visual exato está no arquivo final do repositório.

### 2.5 `App.jsx` (primeira versão)

```jsx
import { FaFilePdf } from "react-icons/fa";
import PageLayout from "./components/PageLayout/PageLayout";

function App() {
  return (
    <PageLayout
      icon={FaFilePdf}
      brand="Curriculum PDF"
      title="Meu currículo"
      description="Currículo em PDF exibido direto na página com o react-pdf: troque o idioma, dê zoom, baixe ou abra em outra aba."
    >
      <p>O visualizador vai aparecer aqui.</p>
    </PageLayout>
  );
}

export default App;
```

Repare que passamos o **componente** `FaFilePdf` (sem `< />`) como prop. Quem o desenha é o `PageLayout`.

### ✅ Checkpoint

Você deve ver o card com a faixa azul, a logo da PUC, o ícone de PDF com "Curriculum PDF", o título "Meu currículo" e o texto provisório.

---

## Peça 3 — Os PDFs e a configuração

### 3.1 Os arquivos

Coloque os seus PDFs em `public/` com os nomes `curriculo-pt.pdf` e `curriculo-en.pdf`.

> 📘 **A pasta `public/`:** tudo que está nela é copiado como está e servido na raiz do site. `public/curriculo-pt.pdf` fica disponível em `http://localhost:5173/curriculo-pt.pdf`.

Teste agora: abra `http://localhost:5173/curriculo-pt.pdf`. O navegador deve mostrar o PDF.

### 3.2 `src/config/curriculumConfig.js`

Em vez de deixar nomes de arquivo "escondidos" dentro do componente, juntamos tudo num arquivo de configuração:

```js
// Os PDFs ficam na pasta public/ (public/curriculo-pt.pdf → /curriculo-pt.pdf)
const CURRICULUM_CONFIG = {
  FILES: [
    {
      id: "pt",
      label: "Português",
      file: "/curriculo-pt.pdf",
      downloadName: "Curriculo-Seu-Nome.pdf",
    },
    {
      id: "en",
      label: "English",
      file: "/curriculo-en.pdf",
      downloadName: "Resume-Your-Name.pdf",
    },
  ],

  // Limites do zoom (1 = página na largura da área)
  ZOOM_MIN: 0.5,
  ZOOM_MAX: 2,
  ZOOM_STEP: 0.25,
};

export default CURRICULUM_CONFIG;
```

- `id`: identificador curto e único de cada versão.
- `label`: o texto do botão.
- `file`: o caminho público do PDF.
- `downloadName`: o nome com que o arquivo será salvo ao clicar em **Baixar**.

> 🤔 **Por que assim?** Quem for reaproveitar o projeto só mexe neste arquivo, sem precisar entender o componente. Tem currículo num idioma só? Deixe um item em `FILES` (os botões de idioma vão sumir sozinhos, como você verá).

---

## Peça 4 — `CurriculumViewer` v1: mostrando o PDF

### 4.1 Configurando o PDF.js e o worker

Crie `src/components/CurriculumViewer/CurriculumViewer.jsx` e comece pelos imports:

```jsx
import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import CURRICULUM_CONFIG from "../../config/curriculumConfig";
import "./CurriculumViewer.css";

import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const { FILES, ZOOM_MIN, ZOOM_MAX, ZOOM_STEP } = CURRICULUM_CONFIG;
```

Muita coisa nova. Vamos por partes:

- **`Document`** carrega um arquivo PDF. **`Page`** desenha uma página dele.
- Os dois CSS do react-pdf estilizam as **camadas** que ficam por cima do desenho da página: a de **texto** (para você conseguir selecionar e copiar) e a de **anotações** (para os links do PDF serem clicáveis).
- **`pdfjs-dist`** é o PDF.js, instalado automaticamente junto com o react-pdf.

> 📘 **Web Worker:** ler um PDF dá trabalho para o processador. Se isso rodasse junto com a página, ela travaria. Um *worker* é um JavaScript que roda em **outra thread** (em paralelo), e o PDF.js usa um para ler o arquivo. A linha `workerSrc = workerUrl` diz onde está o código desse worker.

> 📘 **O sufixo `?url`:** é um recurso do Vite. Em vez de importar o **código** do arquivo, ele importa o **endereço** onde o arquivo ficará depois do build. Assim o worker sai do próprio projeto, sem depender de um CDN externo.

> ⚠️ **Erro comum:** configurar o `workerSrc` em outro arquivo (no `main.jsx`, por exemplo). Pelo README do react-pdf, ele precisa ficar **no mesmo arquivo** que usa `<Document>`. Se não, você verá um erro "Setting up fake worker" ou o PDF não carrega.

### 4.2 O componente mínimo

```jsx
export default function CurriculumViewer({ files = FILES }) {
  const [current, setCurrent] = useState(files[0]);
  const [pages, setPages] = useState(0);

  return (
    <div className="cv-viewer">
      <div className="cv-area">
        <Document
          file={current.file}
          onLoadSuccess={({ numPages }) => setPages(numPages)}
        >
          {Array.from({ length: pages }, (_, i) => (
            <div key={i} className="cv-page">
              <Page pageNumber={i + 1} width={600} />
            </div>
          ))}
        </Document>
      </div>
    </div>
  );
}
```

> 📘 **Estado (`useState`):** é a "memória" do componente. `const [pages, setPages] = useState(0)` cria a variável `pages` (começa em 0) e a função `setPages`. Quando você chama `setPages(3)`, o React **redesenha** o componente com o novo valor.

- `files = FILES` é um **valor padrão**: se ninguém passar a prop `files`, usamos os da configuração. Isso deixa o componente reaproveitável.
- `current` guarda qual versão do currículo está aberta (começa na primeira).
- Quando o PDF termina de carregar, o `Document` chama `onLoadSuccess` com o número de páginas (`numPages`). Guardamos esse número no estado.
- `Array.from({ length: pages }, (_, i) => ...)` cria uma lista `[0, 1, 2, ...]` com uma `<Page>` para cada página. O `_` é o nome convencional para "parâmetro que não vou usar".
- Toda lista gerada com `map`/`Array.from` precisa de uma **`key`** única: é a etiqueta que o React usa para saber qual item é qual.

Agora, no `App.jsx`, troque o texto provisório pelo visualizador:

```jsx
import CurriculumViewer from "./components/CurriculumViewer/CurriculumViewer";
// ...
<PageLayout ...>
  <CurriculumViewer />
</PageLayout>
```

Crie um `CurriculumViewer.css` vazio por enquanto (ele é importado no componente).

### ✅ Checkpoint

O seu currículo aparece na página, com 600 px de largura. Tente selecionar um trecho de texto com o mouse: ele é selecionável! Se o PDF tiver links (e-mail, LinkedIn), eles são clicáveis.

---

## Peça 5 — Largura responsiva com `useRef` + `ResizeObserver`

600 px fixos ficam enormes no celular e pequenos num monitor grande. Queremos: **com zoom 100%, a página ocupa a largura da área disponível**, e acompanha quando a janela muda de tamanho.

Atualize os imports e acrescente estes estados e a referência:

```jsx
import { useEffect, useRef, useState } from "react";
// ...
export default function CurriculumViewer({ files = FILES }) {
  const areaRef = useRef(null);
  const [current, setCurrent] = useState(files[0]);
  const [pages, setPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(null);
```

> 📘 **`useRef`:** cria uma "caixinha" que guarda um valor entre os redesenhos. Ligando-a a um elemento com `ref={areaRef}`, `areaRef.current` passa a ser **o elemento real do DOM**, e podemos medir o seu tamanho.

Agora o efeito que mede a área:

```jsx
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, Math.floor(entry.contentRect.width)))
    );
    observer.observe(area);
    return () => observer.disconnect();
  }, []);
```

> 📘 **`useEffect`:** roda um código **depois** que o componente aparece na tela. O `[]` no final quer dizer "rode só uma vez". A função que você **devolve** (`return () => ...`) é a "faxina", executada quando o componente sai da tela.

> 📘 **`ResizeObserver`:** um recurso do navegador que avisa sempre que um elemento muda de tamanho. É melhor que ouvir o `resize` da janela, porque mede **o elemento**, não a janela inteira.

- `([entry]) => ...` pega a primeira (e única) medição da lista que o observador entrega.
- `Math.max(240, ...)` garante uma largura mínima de 240 px.
- `observer.disconnect()` na faxina para de observar. Sem isso, o observador continuaria vivo mesmo depois de o componente sumir (vazamento de memória).

Calcule a largura final da página antes do `return`:

```jsx
  const pageWidth = width ? Math.round(Math.min(width, 900) * zoom) : undefined;
```

- `Math.min(width, 900)`: em telas muito largas, a página não passa de 900 px (fica legível).
- `* zoom`: com zoom 1,5, a página fica 50% maior.

No JSX, ligue a `ref` à área e use `pageWidth`:

```jsx
      <div className="cv-area" ref={areaRef}>
        <Document file={current.file} onLoadSuccess={({ numPages }) => setPages(numPages)}>
          {pageWidth &&
            Array.from({ length: pages }, (_, i) => (
              <div key={i} className="cv-page">
                <Page pageNumber={i + 1} width={pageWidth} />
              </div>
            ))}
        </Document>
      </div>
```

O `pageWidth &&` evita desenhar as páginas antes de sabermos a largura (senão elas apareceriam com o tamanho errado e "pulariam").

### ✅ Checkpoint

Redimensione a janela do navegador (ou abra o DevTools no modo celular, `Ctrl+Shift+M`). A página do PDF acompanha a largura da área.

---

## Peça 6 — Estados de carregando e erro

Uma boa interface sempre responde a três perguntas: **está carregando? deu certo? deu errado?**

Acrescente um estado de erro:

```jsx
  const [error, setError] = useState(false);
```

E uma variável calculada (não precisa ser estado, porque **deriva** de outros estados):

```jsx
  const loading = !error && pages === 0;
```

> 🤔 **Por que `loading` não é um `useState`?** Porque ele pode ser calculado a partir de `error` e `pages`. Guardar a mesma informação em dois lugares é pedir para eles ficarem diferentes um dia. Regra prática: **se dá para calcular, calcule**.

Agora o JSX da área completo:

```jsx
      <div className="cv-area" ref={areaRef}>
        {loading && (
          <p className="cv-status" role="status">
            <span className="cv-spinner" aria-hidden="true" /> Carregando currículo...
          </p>
        )}

        {error ? (
          <p className="cv-status cv-error">
            Não foi possível exibir o PDF aqui. Use os botões <strong>Baixar PDF</strong> ou <strong>Abrir</strong>.
          </p>
        ) : (
          <Document
            key={current.file}
            file={current.file}
            onLoadSuccess={({ numPages }) => setPages(numPages)}
            onLoadError={(err) => {
              console.error("Currículo: falha ao abrir o PDF", err);
              setError(true);
            }}
            loading={null}
            error={null}
            externalLinkTarget="_blank"
            externalLinkRel="noopener noreferrer"
          >
            {pageWidth &&
              Array.from({ length: pages }, (_, i) => (
                <div key={i} className="cv-page">
                  <Page pageNumber={i + 1} width={pageWidth} loading={null} />
                </div>
              ))}
          </Document>
        )}
      </div>
```

O que mudou:

- `onLoadError` é chamado se o PDF não abrir (arquivo inexistente, rede caiu, navegador antigo). Registramos no console e ligamos o `error`.
- `loading={null}` e `error={null}` desligam as mensagens padrão (em inglês) do react-pdf: usamos as nossas.
- `externalLinkTarget="_blank"` faz os links do PDF abrirem em outra aba (o visitante não perde o seu site).
- `key={current.file}`: quando o arquivo muda, o React **descarta** o `Document` antigo e cria um novo, do zero. Isso evita restos do PDF anterior na tela durante a troca.
- `role="status"` faz leitores de tela anunciarem "Carregando currículo...".

> ⚠️ **Erro comum:** nome de arquivo errado em `curriculumConfig.js` (por exemplo, `/curriculo_pt.pdf` com underline). Teste: mude temporariamente para um nome que não existe e veja a mensagem de erro aparecer. Depois, desfaça.

### ✅ Checkpoint

Recarregue a página: o texto "Carregando currículo..." aparece rapidamente antes do PDF. Com um nome de arquivo errado, aparece a mensagem de erro.

---

## Peça 7 — A barra de ferramentas

### 7.1 Trocar de idioma

Uma função para trocar o arquivo, que também **reinicia** os estados ligados a ele:

```jsx
  const changeFile = (file) => {
    if (file.id === current.id) return;
    setCurrent(file);
    setPages(0);
    setError(false);
  };
```

Zerar `pages` faz o "Carregando..." reaparecer enquanto o novo PDF chega; zerar `error` dá uma nova chance caso o anterior tenha falhado.

### 7.2 Zoom

```jsx
  const changeZoom = (delta) =>
    setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +(z + delta).toFixed(2))));
```

- `setZoom((z) => ...)` é a **forma funcional** do setter: recebe o valor atual e devolve o novo. Use-a quando o novo valor depende do anterior.
- `Math.min(MAX, Math.max(MIN, valor))` "prende" o valor entre o mínimo e o máximo (é o famoso *clamp*).
- `+(z + delta).toFixed(2)` evita erros de arredondamento do JavaScript (`0.1 + 0.2 = 0.30000000000000004`). O `toFixed` devolve texto, e o `+` na frente converte de volta para número.

### 7.3 O JSX da barra

Atualize os imports dos ícones:

```jsx
import { FiDownload, FiExternalLink, FiMaximize2, FiZoomIn, FiZoomOut } from "react-icons/fi";
```

E coloque a barra **antes** da `cv-area`, dentro da `cv-viewer`. Primeiro, o lado esquerdo (idiomas e páginas):

```jsx
      <div className="cv-toolbar">
        <div className="cv-toolbar-left">
          {files.length > 1 && (
            <div className="cv-langs" role="group" aria-label="Idioma do currículo">
              {files.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  className={file.id === current.id ? "active" : ""}
                  aria-pressed={file.id === current.id}
                  onClick={() => changeFile(file)}
                >
                  {file.label}
                </button>
              ))}
            </div>
          )}
          {pages > 0 && (
            <span className="cv-pages">
              {pages} {pages === 1 ? "página" : "páginas"}
            </span>
          )}
        </div>
```

- `files.length > 1 &&`: com um idioma só, os botões nem aparecem.
- `aria-pressed` diz aos leitores de tela qual botão está "apertado".
- `onClick={() => changeFile(file)}`: usamos uma **função seta** porque precisamos passar o `file`. Se escrevêssemos `onClick={changeFile(file)}`, a função seria executada **na hora de desenhar**, e não no clique.

O grupo do zoom:

```jsx
        <div className="cv-zoom" role="group" aria-label="Zoom">
          <button type="button" onClick={() => changeZoom(-ZOOM_STEP)} disabled={zoom <= ZOOM_MIN} title="Diminuir">
            <FiZoomOut aria-hidden="true" />
            <span className="cv-sr">Diminuir zoom</span>
          </button>
          <span className="cv-zoom-value" aria-live="polite">
            {Math.round(zoom * 100)}%
          </span>
          <button type="button" onClick={() => changeZoom(ZOOM_STEP)} disabled={zoom >= ZOOM_MAX} title="Aumentar">
            <FiZoomIn aria-hidden="true" />
            <span className="cv-sr">Aumentar zoom</span>
          </button>
          <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1} title="Ajustar à largura">
            <FiMaximize2 aria-hidden="true" />
            <span className="cv-sr">Ajustar à largura</span>
          </button>
        </div>
```

- Botões só com ícone precisam de um texto para leitores de tela: o `<span className="cv-sr">` fica **invisível** na tela, mas é lido por eles ("sr" = *screen reader*).
- `disabled` impede passar dos limites.
- `aria-live="polite"` anuncia o novo percentual quando ele muda.

E as ações:

```jsx
        <div className="cv-actions">
          <a className="cv-button primary" href={current.file} download={current.downloadName}>
            <FiDownload aria-hidden="true" /> Baixar PDF
          </a>
          <a className="cv-button" href={current.file} target="_blank" rel="noopener noreferrer">
            <FiExternalLink aria-hidden="true" /> Abrir
          </a>
        </div>
      </div>
```

- O atributo HTML **`download`** faz o navegador **baixar** o arquivo em vez de abri-lo, já com o nome que você escolheu.
- `target="_blank"` abre em outra aba; `rel="noopener noreferrer"` é uma proteção de segurança para links que abrem novas abas.

> 🤔 **Por que links (`<a>`) e não botões?** Porque baixar e abrir são **navegação** para um arquivo. Com `<a>`, funciona até sem JavaScript, e o visitante pode clicar com o botão direito e "Salvar link como". E repare: **mesmo se o PDF der erro** na área de visualização, esses dois links continuam funcionando. Por isso a mensagem de erro manda o visitante usá-los.

### ✅ Checkpoint

- Clique em **English**: o "Carregando..." aparece e o PDF em inglês é exibido.
- Use o zoom: 50% → 200%. Nos limites, o botão fica desabilitado. Com zoom alto, aparece rolagem horizontal.
- **Baixar PDF** salva o arquivo com o nome do `downloadName`.
- **Abrir** mostra o PDF numa aba nova.

---

## Peça 8 — O estilo do visualizador

Agora deixe o `CurriculumViewer.css` bonito. Comece criando variáveis **locais** do componente, com valores de reserva:

```css
.cv-viewer {
  --cv-brand: var(--brand, #005380);
  --cv-brand-deep: var(--brand-deep, #00334f);
  --cv-text: var(--foreground, #171717);
  --cv-muted: var(--muted, #64748b);
  --cv-border: var(--border, #e2e8f0);
  --cv-surface: var(--surface-muted, #f1f5f9);

  overflow: hidden;
  color: var(--cv-text);
  background: #ffffff;
  border: 1px solid var(--cv-border);
  border-radius: 16px;
}
```

> 🤔 **Por que `var(--brand, #005380)`?** O segundo valor é a **reserva**: se você copiar este componente para outro projeto que não tem `--brand`, ele continua funcionando com o azul padrão.

A classe para texto só de leitor de tela (um padrão muito usado):

```css
.cv-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
```

A barra "grudada" no topo enquanto você rola as páginas:

```css
.cv-toolbar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem 1rem;
  padding: 0.85rem 1rem;
  background: rgba(255, 255, 255, 0.95);
  border-bottom: 1px solid var(--cv-border);
  backdrop-filter: blur(6px);
}
```

A área das páginas, com rolagem própria, e a "folha de papel" com sombra:

```css
.cv-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 360px;
  max-height: 900px;
  padding: 1.5rem;
  overflow: auto;
  background: #e9eef3;
}

/* Com zoom maior que 100%, a página fica mais larga que a área: rolagem horizontal */
.cv-area .react-pdf__Document {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  min-width: min-content;
}

.cv-page {
  overflow: hidden;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 51, 79, 0.08), 0 16px 40px -16px rgba(0, 51, 79, 0.35);
}
```

`.react-pdf__Document` é a classe que o próprio react-pdf coloca na `div` do `<Document>`. O `min-width: min-content` é o truque que permite a rolagem horizontal com zoom alto.

O "spinner" de carregamento é só um círculo com uma borda colorida, girando:

```css
.cv-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--cv-border);
  border-top-color: var(--cv-brand);
  border-radius: 50%;
  animation: cv-spin 0.8s linear infinite;
}

@keyframes cv-spin {
  to {
    transform: rotate(360deg);
  }
}
```

Complete o arquivo com:

- `.cv-toolbar-left`, `.cv-langs`, `.cv-zoom` (grupos de botões "colados", estilo pílula), `.cv-langs button.active` (fundo azul), `.cv-zoom button:disabled` (apagado), `.cv-zoom-value`, `.cv-pages`;
- `.cv-actions`, `.cv-button` e `.cv-button.primary` (gradiente azul com sombra);
- `.cv-status` e `.cv-error`;
- um `@media (max-width: 640px)` que centraliza a barra e faz os botões de ação ocuparem a largura toda;
- um `@media (prefers-reduced-motion: reduce)` que desacelera o spinner e tira as transições, para quem pediu menos animação nas configurações do sistema.

Os detalhes visuais estão em `src/components/CurriculumViewer/CurriculumViewer.css` no repositório.

### ✅ Checkpoint

O visualizador agora tem bordas arredondadas, barra de ferramentas que fica grudada no topo ao rolar, páginas com sombra sobre um fundo cinza-azulado e o spinner girando. No modo celular do DevTools, os botões **Baixar PDF** e **Abrir** ocupam a largura toda.

---

## Peça 9 — Carregamento sob demanda com `React.lazy` + `Suspense`

Rode `npm run build` e repare no tamanho dos arquivos gerados: o PDF.js sozinho tem uns **600 kB**. Sem cuidado, o visitante baixaria tudo isso antes de ver **qualquer coisa** da página.

A solução é **dividir o código**: o resto do site chega primeiro, e o visualizador (com o PDF.js) é baixado logo em seguida, num arquivo separado.

Atualize o `App.jsx`:

```jsx
import { lazy, Suspense } from "react";
import { FaFilePdf } from "react-icons/fa";
import PageLayout from "./components/PageLayout/PageLayout";

// lazy(): o react-pdf + PDF.js (~600 kB) só são baixados quando o visualizador
// aparece na tela, e não junto com o resto do site
const CurriculumViewer = lazy(() => import("./components/CurriculumViewer/CurriculumViewer"));

function App() {
  return (
    <PageLayout
      icon={FaFilePdf}
      brand="Curriculum PDF"
      title="Meu currículo"
      description="Currículo em PDF exibido direto na página com o react-pdf: troque o idioma, dê zoom, baixe ou abra em outra aba."
    >
      <Suspense fallback={<p className="cv-fallback">Carregando visualizador...</p>}>
        <CurriculumViewer />
      </Suspense>
    </PageLayout>
  );
}

export default App;
```

> 📘 **`import()` dinâmico:** diferente do `import` no topo do arquivo, o `import("...")` em forma de função carrega o módulo **quando é chamado**. O Vite percebe isso e coloca o módulo (e tudo o que ele importa) num arquivo separado.

> 📘 **`lazy` + `Suspense`:** `lazy` transforma esse import dinâmico num componente normal. Enquanto o arquivo não chega, o `Suspense` mais próximo mostra o `fallback` (aqui, "Carregando visualizador..." com a classe `.cv-fallback` que você criou na Peça 2).

> ⚠️ **Erro comum:** usar `lazy` sem um `Suspense` em volta. O React lança um erro, porque não sabe o que mostrar enquanto espera.

### ✅ Checkpoint

No DevTools, aba **Network**, ative "Slow 4G" e recarregue. A faixa azul e o título aparecem primeiro, depois "Carregando visualizador...", depois "Carregando currículo..." e, por fim, o PDF. Três estados, cada um no seu momento.

---

## Peça 10 — Ajustes de build e deploy na Vercel

### 10.1 `vite.config.js`

Ao rodar `npm run build`, você deve ter visto dois avisos: um de "chunk grande" e um sobre `'use client'`. Vamos tratá-los:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    // O PDF.js sozinho tem ~600 kB. Ele já fica num arquivo separado (lazy no
    // App.jsx), então o aviso de "chunk grande" pode subir um pouco.
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      onwarn(warning, warn) {
        // O react-pdf começa com 'use client' (diretiva do Next.js). No Vite ela
        // não faz diferença, então o aviso é só ruído no npm run build.
        if (warning.code === "MODULE_LEVEL_DIRECTIVE") return;
        warn(warning);
      },
    },
  },
});
```

- `chunkSizeWarningLimit`: o Vite avisa quando um arquivo passa de 500 kB. Como o PDF.js já está separado (Peça 9), subimos o limite para 800 kB.
- `onwarn`: filtra **só** o aviso `MODULE_LEVEL_DIRECTIVE` e repassa todos os outros (`warn(warning)`).

> 🤔 **Por que não esconder todos os avisos?** Porque avisos existem para ajudar. Esconder só o que você **entendeu** e sabe que é inofensivo é diferente de varrer tudo para debaixo do tapete.

Rode de novo:

```bash
npm run build
npm run preview
```

### ✅ Checkpoint

O build termina sem avisos e o `npm run preview` (normalmente em `http://localhost:4173`) mostra o site exatamente como no desenvolvimento, já na versão otimizada.

### 10.2 Deploy na Vercel

1. Suba o projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. O preset **Vite** é detectado sozinho.
3. Clique em **Deploy**.

Não há variáveis de ambiente para configurar: os PDFs vão junto, a partir da pasta `public/`.

> ⚠️ **Lembrete de privacidade:** o PDF publicado fica acessível a qualquer pessoa com o link. Antes de publicar, revise o que vai no currículo (evite CPF, endereço completo, data de nascimento etc.).

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` sobe sem erros no terminal e no console do navegador.
- [ ] O currículo aparece com texto selecionável e links clicáveis (abrindo em outra aba).
- [ ] A troca de idioma funciona e mostra "Carregando currículo..." durante a troca.
- [ ] Com só um item em `FILES`, os botões de idioma somem.
- [ ] O contador mostra "1 página" / "N páginas" corretamente.
- [ ] Zoom vai de 50% a 200%, com botões desabilitados nos limites; "Ajustar à largura" volta a 100%.
- [ ] **Baixar PDF** salva com o `downloadName`; **Abrir** abre numa aba nova.
- [ ] Com um nome de arquivo errado, aparece a mensagem de erro (e os links continuam funcionando).
- [ ] No celular (DevTools), a página do PDF acompanha a largura e a barra se reorganiza.
- [ ] `npm run build` termina sem avisos.

## 🚀 Desafios para ir além

1. **Navegação por página:** em vez de mostrar todas as páginas, mostre uma de cada vez com botões "Anterior" / "Próxima" e o texto "Página 1 de 3".
2. **Lembrar o idioma:** salve o idioma escolhido no `localStorage` e use-o ao abrir a página de novo (cuidado: envolva o acesso em `try/catch`).
3. **Idioma pela URL:** leia `?lang=en` da URL (`new URLSearchParams(location.search)`) para abrir direto na versão em inglês e poder mandar o link pronto para um recrutador.
4. **Zoom pelo teclado:** faça `Ctrl` + `+` / `-` controlarem o zoom do visualizador (com `useEffect` e `keydown`, lembrando da faxina).
5. **Mais um idioma:** acrescente um currículo em espanhol só editando o `curriculumConfig.js`. Precisou mexer no componente? (Não deveria!)
6. **Modo escuro:** redefina as variáveis do `:root` dentro de `@media (prefers-color-scheme: dark)` e veja quanto do visual acompanha sozinho.

## 📚 Glossário rápido

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela em JSX; a "peça de LEGO" do React |
| **Props** | Parâmetros que um componente recebe de quem o usa |
| **`children`** | O conteúdo colocado entre a tag de abertura e a de fechamento de um componente |
| **Estado (`useState`)** | A memória do componente; mudar o estado redesenha a tela |
| **Valor derivado** | Algo calculado a partir do estado (como `loading`), sem precisar de `useState` |
| **`useEffect`** | Código que roda depois de desenhar, com uma "faxina" opcional |
| **`useRef`** | Caixinha que guarda um valor entre redesenhos; com `ref={...}`, aponta para um elemento do DOM |
| **`ResizeObserver`** | Recurso do navegador que avisa quando um elemento muda de tamanho |
| **Web Worker** | JavaScript rodando em outra thread, para não travar a página |
| **`React.lazy` / `Suspense`** | Carregar um componente sob demanda e mostrar algo enquanto ele chega |
| **Code splitting** | Dividir o JavaScript do site em vários arquivos, baixados quando necessários |
| **Pasta `public/`** | Arquivos servidos como estão, na raiz do site |
| **Atributo `download`** | Faz um link baixar o arquivo, com o nome que você escolher |
| **`aria-*` / `role`** | Atributos que descrevem a interface para leitores de tela |

### Referências oficiais

- React: [react.dev/learn](https://react.dev/learn) · [`lazy`](https://react.dev/reference/react/lazy) · [`Suspense`](https://react.dev/reference/react/Suspense) · [`useRef`](https://react.dev/reference/react/useRef)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · [Importar como URL (`?url`)](https://vite.dev/guide/assets) · [Pasta `public`](https://vite.dev/guide/assets#the-public-directory)
- react-pdf: [github.com/wojtekmaj/react-pdf](https://github.com/wojtekmaj/react-pdf)
- PDF.js (Mozilla): [mozilla.github.io/pdf.js](https://mozilla.github.io/pdf.js/)
- MDN: [ResizeObserver](https://developer.mozilla.org/pt-BR/docs/Web/API/ResizeObserver) · [Web Workers](https://developer.mozilla.org/pt-BR/docs/Web/API/Web_Workers_API) · [atributo `download`](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Element/a#download)
- react-icons: [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons/)
- Vercel + Vite: [vercel.com/docs/frameworks/vite](https://vercel.com/docs/frameworks/vite)

Parabéns! 🎉 Você encaixou todas as peças. Agora troque os PDFs de exemplo pelos seus, publique e coloque o link no seu LinkedIn.
