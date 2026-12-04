# 🧱 Tutorial: construindo o CandidatosTSE_2_React passo a passo

> Você vai construir, do zero, uma página em React que lê o arquivo oficial de candidatos do TSE (Eleições 2026, Minas Gerais), mostra um card com foto para cada candidato e permite filtrar por **gênero**, **escolaridade** e **faixa etária**, com os filtros guardados na URL.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a base vazia e encaixa uma peça de cada vez. Cada etapa termina com um **✅ Checkpoint** para você conferir se a peça encaixou. No final, a sua montagem será igual ao projeto desta pasta.

> 💡 **Combinado importante:** digite o código você mesmo. Copiar e colar (ou pedir para uma IA gerar) até funciona, mas você não aprende. Quando travar, compare com o arquivo de mesmo nome no repositório.

> 🔁 **Já fez a versão Spring Boot (CandidatosTSE_2)?** Ótimo! Ao longo do caminho vamos apontar qual peça do React faz o papel de qual peça do Spring. A grande diferença: lá o **servidor** lia o CSV e montava o HTML; aqui quem faz tudo é o **navegador**. Não existe back-end.

---

## 🎯 O que você vai aprender

- Criar um projeto React com **Vite** e organizar o código em `model`, `services`, `hooks` e `components`.
- Servir arquivos estáticos (CSV e fotos) pela pasta `public/`.
- Baixar um arquivo com `fetch`, lidar com **codificação de caracteres** (ISO-8859-1) e transformar CSV em objetos com **Papa Parse**.
- Escrever uma **classe** JavaScript com **getters** (idade calculada, nome do arquivo de foto).
- Usar **estado** (`useState`), **efeitos** (`useEffect`) e **memorização** (`useMemo`).
- Criar **hooks personalizados** (`useCandidatos`, `useFiltrosDaUrl`).
- Montar um **formulário controlado** com botões de opção, `<select>` e campos numéricos.
- Guardar filtros na **URL** com a History API (`pushState`, `popstate`).
- Escrever um pequeno **plugin do Vite** com um **módulo virtual**.
- Publicar o site na **Vercel**.

## 🧰 Pré-requisitos

| O quê | Para quê | Como obter |
|---|---|---|
| **Node.js 20 ou mais novo** (LTS) | Rodar o Vite e instalar pacotes | [nodejs.org](https://nodejs.org). Confira com `node -v`. |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **Navegador moderno** | Ver o site e usar o DevTools (F12) | — |
| **Arquivos de dados** | O CSV do TSE e as fotos | Copie da pasta do projeto no repositório: `public/data/candidatos/consulta_cand_2026_MG.csv` e `images.zip`. A fonte original é o [Portal de Dados Abertos do TSE](https://dadosabertos.tse.jus.br/dataset/candidatos-2026). |
| **Conta no GitHub e na Vercel** (opcional) | Publicar no final | [github.com](https://github.com) e [vercel.com](https://vercel.com) |

🎉 Este projeto **não precisa de chave de API** nem de `.env`. Todos os dados ficam dentro do próprio site.

> ⚠️ **Dados pessoais:** o CSV do TSE é público, mas tem informações de pessoas reais (inclusive uma coluna de CPF, que o projeto lê mas **nunca mostra** na tela). Use os dados só para estudo e não os exiba além do necessário.

---

## 🗺️ Mapa das peças

```
Peça 1  Projeto Vite do zero ........................ npm create vite, limpeza, papaparse
Peça 2  Os dados no lugar certo ..................... public/data (CSV) e public/images (fotos)
Peça 3  A moldura da tela ............................ index.html, index.css, App.css, cabeçalho e layout
Peça 4  O molde do candidato ......................... model/Candidato.js (classe + getters)
Peça 5  Ler o CSV no navegador ...................... services/candidatosTseService.js (parte 1)
Peça 6  Carregar ao abrir a tela .................... hooks/useCandidatos.js
Peça 7  O card do candidato .......................... components/CardCandidato
Peça 8  Quais fotos existem? ......................... plugin no vite.config.js + urlFoto + fotos emprestadas
Peça 9  As regras de filtro .......................... filtrarPerfil, listarGeneros, listarEscolaridades
Peça 10 O painel de filtros .......................... components/PainelFiltros
Peça 11 Filtros na URL ................................ hooks/useFiltrosDaUrl.js + App.jsx final
Peça 12 Lint, build e deploy na Vercel
```

A árvore de pastas a que você vai chegar:

```
CandidatosTSE_2_React/
├── index.html
├── package.json
├── vite.config.js            → plugin que lista as fotos
├── images.zip                → fotos dos candidatos (descompacte em public/)
├── public/
│   ├── pucminas-logo.png     → favicon
│   ├── data/candidatos/
│   │   └── consulta_cand_2026_MG.csv
│   └── images/candidatos/    → criada ao descompactar o images.zip
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    ├── model/
    │   └── Candidato.js
    ├── services/
    │   └── candidatosTseService.js
    ├── hooks/
    │   ├── useCandidatos.js
    │   └── useFiltrosDaUrl.js
    └── components/
        ├── CardCandidato/    CardCandidato.jsx + CardCandidato.css
        └── PainelFiltros/    PainelFiltros.jsx + PainelFiltros.css
```

E o caminho que os dados percorrem:

```
Navegador ──fetch──▶ /data/candidatos/consulta_cand_2026_MG.csv  (bytes em ISO-8859-1)
    ▼
TextDecoder("iso-8859-1") ........ bytes → texto com os acentos certos
    ▼
Papa.parse(texto, { delimiter: ";" }) ... texto → linhas e colunas
    ▼
candidatosTseService.js .......... linha → Candidato, fotos emprestadas, ordena
    ▼
App.jsx .......................... filtrarPerfil(genero, escolaridade, idadeMin, idadeMax)
    ▼
<PainelFiltros /> (esquerda) + <CardCandidato /> × N (direita)
```

> **🤔 Por que separar em `model`, `services`, `hooks` e `components`?** Cada pasta tem um trabalho só. O **model** descreve o que é um candidato. O **service** lê e filtra os dados e não sabe que o React existe. Os **hooks** ligam o service ao React. Os **components** só desenham. É a mesma ideia das camadas `model`/`service`/`controller` do Spring.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerar o esqueleto

No terminal, na pasta onde você guarda seus projetos:

```bash
npm create vite@latest CandidatosTSE_2_React -- --template react
cd CandidatosTSE_2_React
npm install
```

O **Vite** cria o projeto, roda um servidor local com recarga automática e, no final, empacota tudo para publicar.

### 1.2 Instalar as dependências do projeto

```bash
npm install papaparse
npm install -D oxlint
```

| Pacote | Tipo | Para que serve |
|---|---|---|
| `react`, `react-dom` | dependência | A biblioteca React e a parte que desenha no navegador (já vêm do template). |
| `papaparse` | dependência | Lê arquivos CSV e devolve um array de linhas. Faz o papel do `opencsv` do Java. |
| `vite`, `@vitejs/plugin-react` | dev | O servidor/empacotador e o plugin que entende JSX. |
| `oxlint` | dev | Um **linter**: aponta erros prováveis no código (variável não usada etc.). |
| `@types/react`, `@types/react-dom` | dev | Melhoram o autocompletar do VS Code. |

> "dev" (`-D`) quer dizer que o pacote só é usado enquanto você desenvolve; não vai para o site publicado.

Se o template trouxe **ESLint** (arquivo `eslint.config.js` e pacotes `eslint*` no `package.json`), apague o arquivo e desinstale esses pacotes: este projeto usa o oxlint. Deixe os scripts do `package.json` assim:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

### 1.3 Limpar o template

1. Apague o conteúdo de `src/assets/` e de `public/` (logos do Vite e do React).
2. Esvazie `src/index.css` e `src/App.css` (vamos reescrever).
3. Deixe o `src/App.jsx` assim:

```jsx
import "./App.css";

function App() {
  return <h1>Perfil dos Candidatos</h1>;
}

export default App;
```

O `src/main.jsx` gerado pelo template já está certo:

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

- `createRoot(...)` pega a `<div id="root">` do `index.html`: é ali que o React desenha.
- `<StrictMode>` é um "modo exigente" que, **só em desenvolvimento**, monta os componentes duas vezes para revelar bugs. Guarde isso: vai importar na Peça 5.

> **🤔 O que é um componente?** Uma função que **devolve um pedaço de tela** em **JSX** (HTML dentro do JavaScript). O nome começa com maiúscula e você usa como uma tag: `<App />`.

### ✅ Checkpoint

```bash
npm run dev
```

Abra `http://localhost:5173`. Você deve ver só o título **Perfil dos Candidatos**.

---

## Peça 2 — Os dados no lugar certo

### 2.1 O CSV em `public/`

Crie a pasta `public/data/candidatos/` e coloque lá o `consulta_cand_2026_MG.csv`. Coloque também a `pucminas-logo.png` em `public/` (vai ser o ícone da aba).

> **🤔 Por que em `public/`?** Tudo o que está em `public/` é servido **do jeito que está**, num caminho que começa com `/`. Com o `npm run dev` rodando, abra `http://localhost:5173/data/candidatos/consulta_cand_2026_MG.csv`: o navegador baixa o arquivo. É o equivalente ao `resources/data/` do Spring, só que agora quem vai ler é o navegador, via `fetch`.

### 2.2 Conhecendo o CSV

Abra o CSV no VS Code e repare em três coisas:

1. **Separador `;`** (e não vírgula), com os valores entre aspas `"`.
2. **A primeira linha é o cabeçalho**, com ~50 colunas: `DT_GERACAO`, `HH_GERACAO`, `ANO_ELEICAO`, ..., `SG_UF` (posição 10), `NM_UE` (12), `DS_CARGO` (14), `SQ_CANDIDATO` (15), `NR_CANDIDATO` (16), `NM_CANDIDATO` (17), `NM_URNA_CANDIDATO` (18)...
3. **Os acentos aparecem quebrados** (`ELEI��O`). Isso acontece porque o arquivo está em **ISO-8859-1 (Latin-1)** e o editor abriu como UTF-8. No canto inferior direito do VS Code, clique em "UTF-8" → *Reopen with Encoding* → *Western (ISO 8859-1)*: os acentos voltam. Vamos ter que fazer a mesma coisa no código.

Repare também que o TSE usa marcadores como `#NULO` e `#NE` quando um campo não foi informado.

> **🤔 O que é codificação (charset)?** O computador guarda texto como números (bytes). A codificação é a "tabela" que diz qual número é qual letra. Em UTF-8, o "Ç" ocupa 2 bytes; em ISO-8859-1, 1 byte. Ler um arquivo com a tabela errada troca os acentos por `�`.

### 2.3 As fotos

O `images.zip` tem ~1.800 fotos oficiais no padrão `FMG<SQ_CANDIDATO>_div.jpg` e uma `sem-foto.jpg`. Coloque o zip na raiz do projeto e descompacte dentro de `public/`:

```bash
unzip images.zip -d public
```

No Windows (PowerShell):

```powershell
Expand-Archive images.zip -DestinationPath public
```

Isso cria `public/images/candidatos/`. Confira abrindo `http://localhost:5173/images/candidatos/sem-foto.jpg`.

> **⚠️ Erro comum:** descompactar e acabar com `public/images/images/candidatos/` (pasta repetida). O zip já tem a pasta `images/` dentro, então o destino é `public`, não `public/images`.

### ✅ Checkpoint

Os dois endereços abaixo devem funcionar no navegador:
- `http://localhost:5173/data/candidatos/consulta_cand_2026_MG.csv` (baixa o CSV)
- `http://localhost:5173/images/candidatos/sem-foto.jpg` (mostra a imagem)

---

## Peça 3 — A moldura da tela

### 3.1 `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Perfil dos Candidatos - Eleições 2026 - MG</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### 3.2 `src/index.css`

Estilos globais bem curtos:

```css
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    background-color: #f4f1ec;
    color: #222;
}
```

### 3.3 Cabeçalho e layout em duas colunas

No `App.jsx`, monte a estrutura da tela (ainda com conteúdo de mentira):

```jsx
import "./App.css";

function App() {
  return (
    <>
      <header className="topo">
        <h1>Perfil dos Candidatos - Eleições 2026 - MG</h1>
        <p className="subtitulo">Filtre por gênero, escolaridade e faixa etária</p>
      </header>

      <div className="layout">
        <aside>Filtros (em breve)</aside>
        <main className="conteudo">Candidatos (em breve)</main>
      </div>
    </>
  );
}

export default App;
```

> `<> ... </>` é um **Fragment**: agrupa elementos sem criar uma `<div>` extra. Um componente só pode devolver **um** elemento raiz, e o Fragment resolve isso.
>
> **⚠️ Erro comum:** em JSX é `className`, não `class`.

No `App.css`, a peça-chave é o **CSS Grid**:

```css
.topo {
    background-color: #5b2a86;
    color: #fff;
    padding: 16px 24px;
}

.layout {
    display: grid;
    grid-template-columns: 260px 1fr;
    gap: 20px;
    max-width: 1280px;
    margin: 0 auto;
    padding: 20px;
    align-items: start;
}

@media (max-width: 800px) {
    .layout {
        grid-template-columns: 1fr;
    }
}
```

- `260px 1fr`: a primeira coluna (filtros) tem largura fixa; a segunda ocupa o resto.
- O `@media` faz as colunas virarem uma só em telas estreitas (celular): os filtros vão para cima da lista.

Complete o `App.css` com `.topo h1`, `.subtitulo`, `.resultado-info`, `.sem-resultado` e `.lista-candidatos`. Esta última também é um grid:

```css
.lista-candidatos {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 12px;
}
```

`repeat(auto-fill, minmax(320px, 1fr))` quer dizer: "coloque quantas colunas couberem, cada uma com no mínimo 320px". Assim a lista se ajusta sozinha a qualquer largura de tela, sem `@media`.

### ✅ Checkpoint

Você deve ver a faixa roxa com o título e, abaixo, "Filtros (em breve)" à esquerda e "Candidatos (em breve)" à direita. Diminua a janela: abaixo de 800px, um fica embaixo do outro.

---

## Peça 4 — O molde do candidato (`model/Candidato.js`)

Cada linha do CSV vai virar um objeto `Candidato`. Uma **classe** é o molde desses objetos.

### 4.1 Os campos

```js
export default class Candidato {
  sqCandidato = ""; // SQ_CANDIDATO -> usado para achar a foto
  nrCandidato = ""; // NR_CANDIDATO
  nomeCandidato = ""; // NM_CANDIDATO
  nomeUrna = ""; // NM_URNA_CANDIDATO
  cargo = ""; // DS_CARGO
  siglaPartido = ""; // SG_PARTIDO
  nomePartido = ""; // NM_PARTIDO
  uf = ""; // SG_UF
  municipio = ""; // NM_UE
  situacaoCandidatura = ""; // DS_SITUACAO_CANDIDATURA
  genero = ""; // DS_GENERO
  grauInstrucao = ""; // DS_GRAU_INSTRUCAO
  ocupacao = ""; // DS_OCUPACAO
  dtNascimento = ""; // DT_NASCIMENTO (formato dd/MM/yyyy)
  nrCpfCandidato = ""; // NR_CPF_CANDIDATO

  sqCandidatoParaFoto = null;
}
```

Estes são os **campos de classe**: todo `new Candidato()` já nasce com eles vazios. O comentário ao lado de cada um diz de qual coluna do CSV ele vem. Só mapeamos as colunas que a tela usa (o CSV tem muitas outras).

`sqCandidatoParaFoto` fica `null` por enquanto; ele vai servir para "emprestar" a foto de outra candidatura da mesma pessoa (Peça 8).

### 4.2 Getter `nomeArquivoFoto`

Um **getter** é um "campo calculado": parece uma propriedade (`cand.nomeArquivoFoto`, sem parênteses), mas por trás roda uma função.

```js
  get nomeArquivoFoto() {
    const sq = this.sqCandidatoParaFoto ?? this.sqCandidato;
    return `FMG${sq}_div.jpg`;
  }
```

- `??` (coalescência nula): usa `sqCandidatoParaFoto` se ele não for `null`/`undefined`; senão, `sqCandidato`.
- Exemplo: `SQ_CANDIDATO = 130002538303` → `FMG130002538303_div.jpg`.

> No Java isso era o método `getNomeArquivoFoto()`. Em JavaScript, `get nomeArquivoFoto()` faz o mesmo e é lido como `cand.nomeArquivoFoto`.

### 4.3 Getter `idade`

A idade não vem pronta no CSV: vem a data de nascimento em texto (`"17/11/1977"`) e às vezes `"#NULO"`. Vamos calcular, devolvendo `-1` quando a data não serve.

Primeiro, separar dia, mês e ano com uma **expressão regular**:

```js
  get idade() {
    const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(this.dtNascimento ?? "");
    if (!partes) {
      return -1;
    }
    const dia = Number(partes[1]);
    const mes = Number(partes[2]);
    const ano = Number(partes[3]);
```

`(\d{2})` captura dois dígitos; `exec` devolve um array em que `partes[1]`, `partes[2]` e `partes[3]` são os grupos capturados. Se o texto não bate com o padrão (como `#NULO`), devolve `null`.

Depois, rejeitar datas impossíveis:

```js
    const nascimento = new Date(ano, mes - 1, dia);
    if (nascimento.getDate() !== dia || nascimento.getMonth() !== mes - 1) {
      return -1; // data impossível, ex.: 31/02/1980
    }
```

> **⚠️ Pegadinha do `Date`:** no JavaScript os meses começam em **0** (janeiro = 0). Por isso `mes - 1`. E o `Date` "conserta" datas impossíveis sem avisar: 31/02 vira 03/03. Comparando de volta o dia e o mês, descobrimos que a data era inválida.

Por fim, a conta da idade:

```js
    const hoje = new Date();
    let anos = hoje.getFullYear() - ano;
    const aindaNaoFezAniversario =
      hoje.getMonth() + 1 < mes || (hoje.getMonth() + 1 === mes && hoje.getDate() < dia);
    if (aindaNaoFezAniversario) {
      anos--;
    }
    return anos;
  }
```

Subtrair os anos não basta: quem nasceu em novembro e ainda estamos em outubro tem um ano a menos. É a mesma conta do `Period.between(...).getYears()` do Java.

### ✅ Checkpoint

Teste a classe no `App.jsx`, temporariamente (fora do componente):

```js
import Candidato from "./model/Candidato";
const c = new Candidato();
c.sqCandidato = "130002538303";
c.dtNascimento = "17/11/1977";
console.log(c.nomeArquivoFoto, c.idade);
```

No console do navegador (F12 → Console) deve aparecer `FMG130002538303_div.jpg` e a idade correspondente. Troque a data por `"31/02/1980"`: deve aparecer `-1`. Depois apague o teste.

---

## Peça 5 — Ler o CSV no navegador (`services/candidatosTseService.js`, parte 1)

Esta é a peça que substitui o `CandidatosTseService.java`. Ela baixa o CSV, transforma cada linha em `Candidato` e guarda a lista em memória.

### 5.1 Constantes: onde está o arquivo e onde está cada coluna

```js
import Papa from "papaparse";
import Candidato from "../model/Candidato";

const CAMINHO_CSV = `${import.meta.env.BASE_URL}data/candidatos/consulta_cand_2026_MG.csv`;
```

> **🤔 O que é `import.meta.env.BASE_URL`?** Uma variável que o Vite preenche com o "endereço base" do site (normalmente `/`). Usá-la em vez de escrever `/data/...` direto faz o projeto continuar funcionando se um dia for publicado numa subpasta (como no GitHub Pages).

Os índices das colunas (posição começando em 0, contando no cabeçalho):

```js
const COL_SG_UF = 10;
const COL_NM_UE = 12;
const COL_DS_CARGO = 14;
const COL_SQ_CANDIDATO = 15;
const COL_NR_CANDIDATO = 16;
const COL_NM_CANDIDATO = 17;
const COL_NM_URNA_CANDIDATO = 18;
const COL_NR_CPF_CANDIDATO = 20;
const COL_DS_SITUACAO_CANDIDATURA = 23;
const COL_SG_PARTIDO = 26;
const COL_NM_PARTIDO = 27;
const COL_DT_NASCIMENTO = 36;
const COL_DS_GENERO = 39;
const COL_DS_GRAU_INSTRUCAO = 41;
const COL_DS_OCUPACAO = 47;

const MIN_COLUNAS = 48;
```

> **🤔 Por que constantes com nome em vez de `linha[17]`?** Porque `linha[COL_NM_CANDIDATO]` se explica sozinho. Se o TSE mudar a ordem das colunas no ano que vem, você ajusta num lugar só. `MIN_COLUNAS` serve para pular linhas quebradas/incompletas.

### 5.2 Duas funções auxiliares

```js
function valor(linha, indice) {
  if (indice >= linha.length) {
    return "";
  }
  const v = linha[indice];
  return v == null ? "" : String(v).trim();
}
```

Lê uma coluna com segurança: nunca devolve `undefined` e já tira espaços das pontas.

```js
function comparar(a, b) {
  if (a === b) return 0;
  if (!a) return 1; // vazios vão para o fim
  if (!b) return -1;
  return a < b ? -1 : 1;
}
```

Uma função de comparação para o `.sort()`: devolve negativo se `a` vem antes, positivo se vem depois e 0 se são iguais.

### 5.3 Baixar e decodificar

```js
let candidatos = [];

async function lerCsv() {
  const resposta = await fetch(CAMINHO_CSV);
  if (!resposta.ok) {
    throw new Error(`Erro ao ler o CSV de candidatos: ${CAMINHO_CSV} (HTTP ${resposta.status})`);
  }

  const bytes = await resposta.arrayBuffer();
  const texto = new TextDecoder("iso-8859-1").decode(bytes);
  // ...continua
}
```

> **🤔 `fetch` e `async/await` em 30 segundos.** `fetch(url)` pede um arquivo ao servidor e devolve uma **Promise** (uma promessa de resposta futura). `await` espera a promessa sem travar a página e deixa você escrever de cima para baixo. Só dá para usar `await` dentro de uma função `async`.
>
> `resposta.ok` é `true` para status 200 a 299. O `fetch` **não** lança erro em 404; por isso testamos na mão.

> **⚠️ Erro comum:** usar `await resposta.text()`. O `.text()` sempre lê como **UTF-8**, e todos os acentos viram `�`. Por isso pegamos os **bytes crus** (`arrayBuffer()`) e decodificamos com o `TextDecoder` na codificação certa. É o papel do `InputStreamReader(..., ISO_8859_1)` do Java.

### 5.4 Transformar texto em linhas com Papa Parse

```js
  const { data: linhas } = Papa.parse(texto, {
    delimiter: ";",
    quoteChar: '"',
    skipEmptyLines: true,
  });
```

`Papa.parse` devolve um objeto; a propriedade `data` é um array de linhas, e cada linha é um array de textos. A sintaxe `{ data: linhas }` pega `data` e já renomeia para `linhas`.

> **🤔 Por que não um simples `texto.split("\n")` e `linha.split(";")`?** Porque um valor entre aspas pode conter `;` dentro (`"FULANO; DE TAL"`). O Papa Parse entende aspas, e você não precisa reinventar isso.

### 5.5 Cada linha vira um `Candidato`

```js
  const lista = [];
  for (const linha of linhas.slice(1)) { // pula o cabeçalho
    if (linha.length < MIN_COLUNAS) {
      continue;
    }
    const c = new Candidato();
    c.uf = valor(linha, COL_SG_UF);
    c.municipio = valor(linha, COL_NM_UE);
    c.cargo = valor(linha, COL_DS_CARGO);
    c.sqCandidato = valor(linha, COL_SQ_CANDIDATO);
    c.nomeUrna = valor(linha, COL_NM_URNA_CANDIDATO);
    // ... e assim por diante para todas as colunas da Peça 4
    lista.push(c);
  }

  lista.sort((a, b) => comparar(a.nomeUrna, b.nomeUrna));

  candidatos = lista;
  return candidatos;
```

Complete as atribuições para **todos** os campos do `Candidato` (um para cada constante `COL_...`).

### 5.6 Ler uma vez só

Vários lugares podem pedir os dados, e o `StrictMode` monta tudo duas vezes no dev. Não queremos baixar 1 MB duas vezes. A solução é **guardar a Promise**:

```js
let carregamento = null;

export function carregarCsv() {
  if (!carregamento) {
    carregamento = lerCsv().catch((erro) => {
      carregamento = null; // permite tentar de novo
      throw erro;
    });
  }
  return carregamento;
}
```

Na primeira chamada, `carregamento` recebe a Promise do download. Nas seguintes, devolvemos **a mesma** Promise: quem chegar depois só espera o mesmo download terminar. Se der erro, zeramos `carregamento` para permitir uma nova tentativa. É o equivalente ao `@PostConstruct` do Spring.

E uma função para entregar a lista:

```js
export function listarTodos() {
  return candidatos;
}
```

### ✅ Checkpoint

No `App.jsx`, temporariamente (fora do componente):

```js
import { carregarCsv } from "./services/candidatosTseService";
carregarCsv().then((lista) => console.log(lista.length, lista[0]));
```

No console deve aparecer o número de candidatos (perto de 1.800) e o primeiro `Candidato`, em ordem alfabética, **com acentos certos**. Na aba **Network**, o CSV aparece baixado **uma vez só**. Apague o teste.

> Por enquanto o Vite vai reclamar se você já tiver escrito o `import ... from "virtual:fotos-candidatos"`. Ele só entra na Peça 8.

---

## Peça 6 — Carregar ao abrir a tela (`hooks/useCandidatos.js`)

Agora vamos ligar o service ao React. A tela precisa saber três coisas: está carregando? deu erro? terminou?

```js
import { useEffect, useState } from "react";
import { carregarCsv } from "../services/candidatosTseService";

export default function useCandidatos() {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  // ...
  return { carregando, erro };
}
```

> **🤔 O que é estado (`useState`)?** A **memória** de um componente. `useState(true)` devolve o valor atual e uma função para trocá-lo. Quando você chama `setCarregando(false)`, o React **redesenha** a tela com o valor novo. Uma variável comum não faria a tela mudar.
>
> **🤔 O que é um hook personalizado?** Uma função `useAlgumaCoisa` que usa outros hooks por dentro. Serve para tirar lógica do componente e reaproveitá-la.

O carregamento acontece num **efeito**:

```js
  useEffect(() => {
    let ativo = true;

    carregarCsv()
      .then(() => ativo && setErro(null))
      .catch((e) => ativo && setErro(e.message))
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, []);
```

> **🤔 O que é `useEffect`?** O lugar para fazer coisas "fora" do desenho da tela (baixar arquivos, ouvir eventos, timers). Ele roda **depois** que a tela é desenhada.
> - O array vazio `[]` no final quer dizer "rode só uma vez, quando o componente aparecer".
> - A função retornada é a **faxina**: roda quando o componente some.

> **🤔 Para que serve o `ativo`?** Se o componente sumir antes do download terminar, não devemos mais mexer no estado dele. A faxina marca `ativo = false`, e o `ativo && setErro(...)` só executa o `set` se ainda estiver ativo. (No `StrictMode`, o componente monta, desmonta e monta de novo; graças à Promise guardada na Peça 5, o CSV continua sendo baixado uma vez só.)

Agora use no `App.jsx`:

```jsx
import useCandidatos from "./hooks/useCandidatos";
import { listarTodos } from "./services/candidatosTseService";

function App() {
  const { carregando, erro } = useCandidatos();
  const candidatos = carregando ? [] : listarTodos();
  // ...
```

E, dentro do `<main className="conteudo">`:

```jsx
{carregando && <p className="resultado-info">Carregando candidatos...</p>}

{erro && <p className="sem-resultado">{erro}</p>}

{!carregando && !erro && (
  <p className="resultado-info">
    <strong>{candidatos.length}</strong> candidato(s) encontrado(s).
  </p>
)}
```

`{condição && <elemento>}` é a **renderização condicional**: o elemento só aparece se a condição for verdadeira.

### ✅ Checkpoint

Recarregue a página: aparece rapidinho "Carregando candidatos..." e depois "**1.8xx** candidato(s) encontrado(s).". Para ver o erro, renomeie o CSV por um instante: deve aparecer a mensagem com "HTTP 404". Volte o nome.

---

## Peça 7 — O card do candidato (`components/CardCandidato`)

### 7.1 Funções auxiliares

Crie `src/components/CardCandidato/CardCandidato.jsx`. Antes do componente, duas funções pequenas:

```jsx
import "./CardCandidato.css";

const informado = (valor) => valor && valor.trim() !== "" && valor !== "#NULO" && valor !== "#NE";

const classeGenero = (genero) => {
  if (genero === "FEMININO") return "etiqueta-f";
  if (genero === "MASCULINO") return "etiqueta-m";
  return "";
};
```

`informado` esconde os marcadores do TSE (`#NULO`, `#NE`); `classeGenero` escolhe a cor da etiqueta.

### 7.2 O componente

```jsx
function CardCandidato({ candidato: cand }) {
  const foto = null; // na Peça 8 isto vira urlFoto(cand)

  return (
    <article className="card-candidato">
      {foto ? (
        <img src={foto} alt={cand.nomeUrna} loading="lazy" className="foto-candidato" />
      ) : (
        <div className="foto-candidato foto-vazia">Sem foto</div>
      )}

      <div className="card-info">
        <div className="card-titulo">
          <h2>{cand.nomeUrna}</h2>
          <span className="numero">{cand.nrCandidato}</span>
        </div>

        <p className="cargo-partido">
          {cand.cargo} · {cand.siglaPartido}
        </p>

        <div className="etiquetas">
          {informado(cand.genero) && (
            <span className={`etiqueta ${classeGenero(cand.genero)}`.trim()}>{cand.genero}</span>
          )}
          {cand.idade > 0 && <span className="etiqueta etiqueta-idade">{cand.idade} anos</span>}
        </div>

        {informado(cand.grauInstrucao) && <p className="extra">{cand.grauInstrucao}</p>}
        {informado(cand.ocupacao) && <p className="extra">{cand.ocupacao}</p>}
      </div>
    </article>
  );
}

export default CardCandidato;
```

Pontos importantes:

- **Props**: `{ candidato: cand }` recebe a prop `candidato` e a renomeia para `cand` (mais curto). Props são os "parâmetros" do componente, passados como atributos: `<CardCandidato candidato={...} />`.
- `{foto ? A : B}`: operador ternário para escolher entre a imagem e o bloco "Sem foto".
- `cand.idade` chama o **getter** da Peça 4. Como ele devolve `-1` para datas inválidas, `cand.idade > 0` esconde a etiqueta nesses casos.
- `loading="lazy"`: o navegador só baixa a foto quando o card chega perto da área visível. Com ~1.800 cards, isso faz muita diferença.

### 7.3 O CSS do card

No `CardCandidato.css`, o card é um **flexbox** horizontal:

```css
.card-candidato {
    display: flex;
    gap: 12px;
    background-color: #fff;
    border-radius: 8px;
    border-left: 4px solid #5b2a86;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    padding: 10px;
}

.foto-candidato {
    width: 90px;
    flex-shrink: 0;
    aspect-ratio: 161 / 225;
    object-fit: cover;
    border-radius: 4px;
    background-color: #ddd;
}
```

- `flex-shrink: 0` impede a foto de encolher quando o texto é grande.
- `aspect-ratio: 161 / 225` é a proporção das fotos do TSE; `object-fit: cover` recorta sem distorcer.

Complete com `.foto-vazia`, `.card-info`, `.card-titulo`, `.numero`, `.cargo-partido`, `.etiquetas`, `.etiqueta`, `.etiqueta-f`, `.etiqueta-m`, `.etiqueta-idade` e `.extra`. Consulte o arquivo final para os detalhes visuais.

### 7.4 A lista no `App.jsx`

Dentro do bloco `{!carregando && !erro && (...)}`, abaixo da contagem:

```jsx
<div className="lista-candidatos">
  {candidatos.map((cand) => (
    <CardCandidato key={cand.sqCandidato} candidato={cand} />
  ))}
</div>

{candidatos.length === 0 && (
  <p className="sem-resultado">Nenhum candidato encontrado com esses filtros.</p>
)}
```

(Como agora há mais de um elemento dentro do `&&`, envolva-os num Fragment `<> ... </>`.)

> **⚠️ Erro comum:** esquecer a `key`. Em listas, cada item precisa de uma `key` única e estável, para o React saber qual card é qual quando a lista muda. `sqCandidato` é o identificador único da candidatura no TSE. Evite usar o índice do `.map()` como chave: quando a lista é filtrada, os índices mudam.

### ✅ Checkpoint

A coluna da direita agora mostra uma grade de cards com o bloco cinza "Sem foto", nome de urna, número, cargo e partido, etiquetas de gênero e idade, escolaridade e ocupação. Os nomes estão em ordem alfabética e com acentos certos.

---

## Peça 8 — Quais fotos existem? (plugin do Vite)

### 8.1 O problema

O nome da foto a gente já sabe montar (`cand.nomeArquivoFoto`). Mas **nem todo candidato tem foto**. No Spring, o service perguntava ao disco: `new ClassPathResource(...).exists()`. O navegador **não enxerga o disco** do servidor, e testar 1.800 fotos com `fetch` seria lentíssimo.

A solução: na hora em que o Vite inicia (no `npm run dev` ou no `npm run build`), ele **lê a pasta de fotos** e entrega a lista de arquivos para o nosso código, como se fosse um módulo JavaScript.

### 8.2 O plugin no `vite.config.js`

Comece com os imports e as constantes:

```js
import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const PASTA_FOTOS = path.resolve("public/images/candidatos");

const ID_VIRTUAL = "virtual:fotos-candidatos";
const ID_RESOLVIDO = "\0" + ID_VIRTUAL;
```

> **🤔 Peraí, `fs` no navegador?** Não! O `vite.config.js` roda no **Node.js**, no seu computador, e não no navegador. Por isso ele pode usar `fs` (sistema de arquivos) e `path`. Esse é o "lado servidor" escondido do Vite.

Agora o plugin, que é só um objeto com um `name` e dois "ganchos":

```js
function fotosCandidatos() {
  return {
    name: "fotos-candidatos",
    resolveId(id) {
      if (id === ID_VIRTUAL) return ID_RESOLVIDO;
    },
    load(id) {
      if (id !== ID_RESOLVIDO) return;
      const arquivos = fs.existsSync(PASTA_FOTOS)
        ? fs.readdirSync(PASTA_FOTOS).filter((nome) => nome.toLowerCase().endsWith(".jpg"))
        : [];
      return `export default ${JSON.stringify(arquivos)};`;
    },
  };
}

export default defineConfig({
  plugins: [react(), fotosCandidatos()],
});
```

Como funciona:

1. Quando algum arquivo faz `import ... from "virtual:fotos-candidatos"`, o Vite pergunta aos plugins: "alguém conhece esse nome?". O `resolveId` responde "eu!" e devolve um id interno (o `\0` na frente é a convenção do Vite para marcar módulos virtuais).
2. Depois o Vite pede o conteúdo desse id. O `load` lê a pasta e **gera um código JavaScript na hora**: `export default ["FMG1300...jpg", "FMG1300...jpg", ..., "sem-foto.jpg"];`.
3. Se a pasta não existir (zip não descompactado), a lista vem vazia e o site continua funcionando, só que sem fotos.

> **🤔 O que é um módulo virtual?** Um "arquivo" que não existe no disco: o conteúdo é inventado por um plugin no momento do import. Útil para entregar ao navegador informações que só o Node consegue obter.

> **⚠️ Erro comum:** descompactar o `images.zip` com o `npm run dev` já rodando e as fotos não aparecerem. A lista é lida quando o Vite **inicia**. Pare (`Ctrl+C`) e rode `npm run dev` de novo.

### 8.3 `urlFoto` no service

No `candidatosTseService.js`, importe a lista e transforme-a num `Set`:

```js
import fotosDisponiveis from "virtual:fotos-candidatos";

export const PASTA_IMAGENS_CANDIDATOS = `${import.meta.env.BASE_URL}images/candidatos/`;
export const FOTO_PADRAO = "sem-foto.jpg";

const FOTOS_NO_DISCO = new Set(fotosDisponiveis);
```

> **🤔 Por que `Set` e não o array?** Perguntar `array.includes(x)` percorre a lista inteira (1.800 itens) a cada pergunta. `set.has(x)` responde na hora, como procurar uma palavra num dicionário pela letra em vez de ler página por página.

```js
function fotoExisteNoDisco(sqCandidato) {
  return FOTOS_NO_DISCO.has(`FMG${sqCandidato}_div.jpg`);
}

export function urlFoto(candidato) {
  if (FOTOS_NO_DISCO.has(candidato.nomeArquivoFoto)) {
    return PASTA_IMAGENS_CANDIDATOS + candidato.nomeArquivoFoto;
  }
  if (FOTOS_NO_DISCO.has(FOTO_PADRAO)) {
    return PASTA_IMAGENS_CANDIDATOS + FOTO_PADRAO;
  }
  return null;
}
```

Três degraus: a foto do candidato → a `sem-foto.jpg` → `null` (e o card mostra o texto "Sem foto").

Agora, no `CardCandidato.jsx`, troque o `const foto = null;` por:

```jsx
import { urlFoto } from "../../services/candidatosTseService";
// ...
const foto = urlFoto(cand);
```

### 8.4 Fotos "emprestadas"

Para o cargo de Senador, o TSE cria **registros separados** para o titular e os suplentes. Às vezes, uma das candidaturas da mesma pessoa tem foto e a outra não. Vamos emprestar a foto.

Como reconhecer "a mesma pessoa"? O nome mais óbvio seria o CPF, mas o TSE **mascara** o CPF em algumas linhas. Então usamos **nome civil + número do candidato**.

Primeiro, agrupar com um `Map`:

```js
function resolverFotosPorCpf(lista) {
  const porPessoa = new Map();

  for (const c of lista) {
    if (!c.nomeCandidato || !c.nrCandidato) {
      continue;
    }
    const chave = `${c.nomeCandidato.trim().toLocaleUpperCase("pt-BR")}|${c.nrCandidato.trim()}`;
    if (!porPessoa.has(chave)) {
      porPessoa.set(chave, []);
    }
    porPessoa.get(chave).push(c);
  }
  // ...continua
```

Depois, em cada grupo com mais de uma candidatura, achar alguém com foto e apontar os outros para ela:

```js
  for (const grupo of porPessoa.values()) {
    if (grupo.length < 2) {
      continue;
    }
    const comFoto = grupo.find((c) => fotoExisteNoDisco(c.sqCandidato));
    if (!comFoto) {
      continue;
    }
    for (const c of grupo) {
      if (!fotoExisteNoDisco(c.sqCandidato)) {
        c.sqCandidatoParaFoto = comFoto.sqCandidato;
      }
    }
  }
}
```

Lembra do `sqCandidatoParaFoto` da Peça 4? É ele que faz o getter `nomeArquivoFoto` apontar para a foto emprestada.

Por fim, chame `resolverFotosPorCpf(lista);` dentro de `lerCsv()`, **logo depois do `for`** que monta a lista e **antes** do `sort`.

### ✅ Checkpoint

Reinicie o `npm run dev`. Os cards agora mostram as fotos oficiais; quem não tem foto aparece com a `sem-foto.jpg`. Role a página com a aba **Network** aberta: as fotos vão sendo baixadas aos poucos, conforme aparecem (é o `loading="lazy"` trabalhando). Para testar o plano C, renomeie `public/images` por um instante e reinicie o Vite: aparece "Sem foto" em todos.

---

## Peça 9 — As regras de filtro (service, parte 2)

Agora o service ganha as funções de filtro. Elas são JavaScript puro: recebem valores e devolvem listas.

### 9.1 Comparar ignorando maiúsculas

```js
function vazioOuIgual(filtro, valorCandidato) {
  return (
    filtro == null ||
    filtro.trim() === "" ||
    filtro.toLocaleUpperCase("pt-BR") === (valorCandidato ?? "").toLocaleUpperCase("pt-BR")
  );
}
```

Leia como: "o candidato passa se **não há filtro** ou se o valor é igual ao filtro". Filtro vazio = "todos".

### 9.2 `filtrarPerfil`

```js
export function filtrarPerfil(genero, escolaridade, idadeMin, idadeMax) {
  return candidatos
    .filter((c) => vazioOuIgual(genero, c.genero))
    .filter((c) => vazioOuIgual(escolaridade, c.grauInstrucao))
    .filter((c) => idadeMin == null || (c.idade >= 0 && c.idade >= idadeMin))
    .filter((c) => idadeMax == null || (c.idade >= 0 && c.idade <= idadeMax));
}
```

Uma corrente de `.filter()`: cada um é uma "peneira". O que passa por todas sai no final.

> **🤔 Por que `c.idade >= 0`?** Candidatos com data inválida têm idade `-1`. Sem esse cuidado, `-1 <= 45` seria verdadeiro e eles apareceriam em "até 45 anos". Quando há filtro de idade, eles ficam de fora.

### 9.3 Opções dos filtros

As opções de gênero e escolaridade **vêm dos próprios dados** (nada de lista fixa no código):

```js
function distintos(valores) {
  return [...new Set(valores.filter((s) => s && s.trim() !== ""))].sort(comparar);
}

function valoresDistintos(valores) {
  return distintos(valores.filter((s) => s && !s.startsWith("#")));
}

export function listarGeneros() {
  return valoresDistintos(candidatos.map((c) => c.genero));
}

export function listarEscolaridades() {
  return valoresDistintos(candidatos.map((c) => c.grauInstrucao));
}
```

`[...new Set(lista)]` é o truque clássico para tirar repetidos: o `Set` só guarda um de cada, e o `...` (spread) transforma de volta em array. `valoresDistintos` também descarta `#NULO` e `#NE`.

> 📎 O arquivo final também tem `filtrar(cargo, partido, texto)`, `listarCargos()` e `listarPartidos()`, que vieram do projeto anterior e **não são usados nesta tela**. Você pode escrevê-los depois, como exercício (veja os Desafios).

### ✅ Checkpoint

No `App.jsx`, troque temporariamente `listarTodos()` por `filtrarPerfil("FEMININO", "", 30, 45)`. A contagem cai e só aparecem candidatas de 30 a 45 anos. Faça também um `console.log(listarGeneros(), listarEscolaridades())` depois do carregamento. Depois volte ao `listarTodos()`.

---

## Peça 10 — O painel de filtros (`components/PainelFiltros`)

### 10.1 Formulário com estado próprio

O painel recebe os filtros atuais e as opções, e avisa o pai quando a pessoa clica em **Filtrar** ou **Limpar**:

```jsx
import { useEffect, useState } from "react";
import "./PainelFiltros.css";

function PainelFiltros({ filtros, generos, escolaridades, onFiltrar, onLimpar }) {
  const [form, setForm] = useState(filtros);

  useEffect(() => {
    setForm(filtros);
  }, [filtros]);
```

> **🤔 Por que o painel tem seu próprio estado `form`, se o pai já tem `filtros`?** Porque os filtros só devem valer quando a pessoa clica em **Filtrar** (como o formulário GET do Spring). Enquanto ela mexe nos campos, as mudanças ficam no rascunho (`form`). O `useEffect` sincroniza o rascunho quando os filtros "oficiais" mudam por fora (por exemplo, no botão Voltar do navegador).

Uma função serve para **todos** os campos:

```jsx
  const alterar = (e) => setForm({ ...form, [e.target.name]: e.target.value });
```

- `...form` copia os valores atuais.
- `[e.target.name]` usa o atributo `name` do campo como nome da propriedade. Por isso cada campo tem `name="genero"`, `name="escolaridade"` etc., iguais às chaves do objeto.

Os envios:

```jsx
  const enviar = (e) => {
    e.preventDefault();
    onFiltrar(form);
  };

  const limpar = (e) => {
    e.preventDefault();
    onLimpar();
  };
```

`e.preventDefault()` impede o comportamento padrão do navegador (recarregar a página ao enviar o formulário, ou seguir o link do "Limpar"). O componente não decide o que acontece: ele só chama `onFiltrar`/`onLimpar`, que vieram do pai. Isso é **"subir" informação do filho para o pai** via funções nas props.

### 10.2 Gênero: botões de opção

```jsx
<fieldset className="grupo">
  <legend>Gênero</legend>
  <label className="opcao">
    <input type="radio" name="genero" value="" checked={form.genero === ""} onChange={alterar} />
    Todos
  </label>
  {generos.map((g) => (
    <label className="opcao" key={g}>
      <input type="radio" name="genero" value={g} checked={form.genero === g} onChange={alterar} />
      <span>{g}</span>
    </label>
  ))}
</fieldset>
```

> **🤔 O que é um campo controlado?** Um campo cujo valor vem do estado (`checked={...}` ou `value={...}`) e que avisa as mudanças com `onChange`. O React vira o "dono" do valor. Se você puser `checked` sem `onChange`, o React avisa no console que o campo ficou travado.

`<fieldset>` + `<legend>` agrupa os botões e dá um título que os leitores de tela anunciam.

### 10.3 Escolaridade: `<select>`

```jsx
<div className="grupo">
  <label htmlFor="escolaridade">Escolaridade</label>
  <select id="escolaridade" name="escolaridade" value={form.escolaridade} onChange={alterar}>
    <option value="">Todas</option>
    {escolaridades.map((e) => (
      <option key={e} value={e}>{e}</option>
    ))}
  </select>
</div>
```

Em JSX é `htmlFor` (e não `for`) para ligar o rótulo ao campo.

### 10.4 Faixa etária e botões

Monte uma `<div className="grupo">` com o rótulo "Faixa etária" e, dentro de `.faixa-idade`, dois `<input type="number">` com `name="idadeMin"` e `name="idadeMax"`, `min="18"`, `max="100"`, `placeholder` "De"/"Até", `aria-label` e o mesmo `value={form.idadeMin}`/`onChange={alterar}`.

Por fim, os botões:

```jsx
<div className="botoes">
  <button type="submit">Filtrar</button>
  <a href="/" className="limpar" onClick={limpar}>Limpar</a>
</div>
```

Tudo isso fica dentro de `<aside className="painel-filtros"><form method="get" action="/" onSubmit={enviar}> ... </form></aside>`. O `method`/`action` são só uma lembrança do formulário original; quem manda de verdade é o `onSubmit`.

Crie o `PainelFiltros.css` com `.painel-filtros` (card branco, `position: sticky` para acompanhar a rolagem), `.grupo`, `.opcao`, `.rotulo`, `.faixa-idade`, `.botoes` e `.limpar`. Consulte o arquivo final.

### 10.5 Ligando no `App.jsx` (versão provisória)

Por enquanto, guarde os filtros num `useState` simples:

```jsx
const [filtros, setFiltros] = useState({ genero: "", escolaridade: "", idadeMin: "", idadeMax: "" });
```

e troque o `<aside>` provisório por:

```jsx
<PainelFiltros
  filtros={filtros}
  generos={generos}
  escolaridades={escolaridades}
  onFiltrar={setFiltros}
  onLimpar={() => setFiltros({ genero: "", escolaridade: "", idadeMin: "", idadeMax: "" })}
/>
```

com `generos` e `escolaridades` vindos de `listarGeneros()`/`listarEscolaridades()` quando não estiver carregando. Na próxima peça trocamos esse `useState` pela URL.

### ✅ Checkpoint

O painel aparece à esquerda com "Todos" + os gêneros, a lista de escolaridades e a faixa etária. Por enquanto, os cards ainda não mudam ao filtrar (ligamos isso na próxima peça), mas confira com o **React DevTools** (extensão do navegador) que o estado `filtros` do `App` muda ao clicar em Filtrar.

---

## Peça 11 — Filtros na URL (`hooks/useFiltrosDaUrl.js`) e o `App.jsx` final

### 11.1 Por que na URL?

No projeto Spring, o formulário GET colocava os filtros na URL: `/?genero=FEMININO&idadeMin=30`. Isso é ótimo porque dá para **copiar o link** com o filtro, **recarregar** sem perder nada e usar o botão **Voltar**. Queremos o mesmo, mas **sem recarregar a página**.

### 11.2 Ler da URL

```js
import { useCallback, useEffect, useState } from "react";

export default function useFiltrosDaUrl(nomes) {
  const lerDaUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    return Object.fromEntries(nomes.map((nome) => [nome, params.get(nome) ?? ""]));
  }, [nomes]);

  const [filtros, setFiltros] = useState(lerDaUrl);
```

- `window.location.search` é a parte da URL a partir do `?`.
- `URLSearchParams` lê e escreve esses parâmetros sem você precisar quebrar a string na mão (ele também cuida de espaços e acentos).
- `Object.fromEntries` monta o objeto `{ genero: "...", escolaridade: "...", ... }`. Parâmetro ausente vira `""`.
- `useState(lerDaUrl)`: passando a **função** (sem parênteses), o React só a executa no primeiro desenho.
- `useCallback` "congela" a função entre desenhos, para ela poder entrar na lista de dependências do efeito abaixo sem fazê-lo rodar à toa.

### 11.3 Botão Voltar / Avançar

```js
  useEffect(() => {
    const aoNavegar = () => setFiltros(lerDaUrl());
    window.addEventListener("popstate", aoNavegar);
    return () => window.removeEventListener("popstate", aoNavegar);
  }, [lerDaUrl]);
```

O evento `popstate` dispara quando a pessoa usa Voltar/Avançar. Relemos a URL e atualizamos o estado. A faxina remove o ouvinte.

### 11.4 Escrever na URL

```js
  const aplicarFiltros = useCallback(
    (novos) => {
      const params = new URLSearchParams();
      for (const nome of nomes) {
        const valor = String(novos[nome] ?? "").trim();
        if (valor !== "") params.set(nome, valor);
      }
      const busca = params.toString();
      window.history.pushState(null, "", busca ? `?${busca}` : window.location.pathname);
      setFiltros(lerDaUrl());
    },
    [nomes, lerDaUrl]
  );

  const limparFiltros = useCallback(() => {
    window.history.pushState(null, "", window.location.pathname);
    setFiltros(lerDaUrl());
  }, [lerDaUrl]);

  return { filtros, aplicarFiltros, limparFiltros };
}
```

> **🤔 O que é `history.pushState`?** Uma função do navegador que **muda a URL e cria uma entrada no histórico sem recarregar a página**. É o que permite o Voltar funcionar. Repare que valores vazios **não** vão para a URL, deixando o link limpo.

### 11.5 O `App.jsx` final

Constantes fora do componente:

```jsx
import { useMemo } from "react";
import CardCandidato from "./components/CardCandidato/CardCandidato";
import PainelFiltros from "./components/PainelFiltros/PainelFiltros";
import useCandidatos from "./hooks/useCandidatos";
import useFiltrosDaUrl from "./hooks/useFiltrosDaUrl";
import { filtrarPerfil, listarEscolaridades, listarGeneros } from "./services/candidatosTseService";
import "./App.css";

const NOMES_FILTROS = ["genero", "escolaridade", "idadeMin", "idadeMax"];

const paraInteiro = (texto) => {
  const numero = Number.parseInt(texto, 10);
  return Number.isNaN(numero) ? null : numero;
};
```

> **⚠️ Erro comum:** declarar `NOMES_FILTROS` **dentro** do `App`. Um array novo seria criado a cada desenho; como ele é dependência do `useCallback` em `useFiltrosDaUrl`, o efeito do `popstate` seria reinstalado o tempo todo. Constantes ficam fora do componente.

> **🤔 Para que `paraInteiro`?** Da URL tudo chega como **texto**. `"30"` vira `30`; vazio ou lixo vira `null`, que o `filtrarPerfil` entende como "sem filtro". É o papel do `@RequestParam Integer idadeMin` opcional do Spring.

Dentro do componente:

```jsx
function App() {
  const { carregando, erro } = useCandidatos();
  const { filtros, aplicarFiltros, limparFiltros } = useFiltrosDaUrl(NOMES_FILTROS);

  const generos = useMemo(() => (carregando ? [] : listarGeneros()), [carregando]);
  const escolaridades = useMemo(() => (carregando ? [] : listarEscolaridades()), [carregando]);

  const candidatos = useMemo(
    () =>
      carregando
        ? []
        : filtrarPerfil(
            filtros.genero,
            filtros.escolaridade,
            paraInteiro(filtros.idadeMin),
            paraInteiro(filtros.idadeMax)
          ),
    [carregando, filtros]
  );
```

> **🤔 O que é `useMemo`?** Ele **guarda o resultado** de um cálculo e só refaz quando algo da lista de dependências muda. Filtrar 1.800 candidatos é rápido, mas não há motivo para refazer isso a cada desenho. As opções de gênero e escolaridade, então, só precisam ser calculadas **uma vez**, quando o carregamento termina.

Repare que **não existe um estado "candidatos filtrados"**. A lista é **derivada** dos filtros: se os filtros mudam, ela é recalculada. Guardar uma cópia num `useState` só criaria a chance de as duas coisas ficarem diferentes.

E o `PainelFiltros` agora recebe as funções do hook:

```jsx
<PainelFiltros
  filtros={filtros}
  generos={generos}
  escolaridades={escolaridades}
  onFiltrar={aplicarFiltros}
  onLimpar={limparFiltros}
/>
```

Apague o `useState` provisório da Peça 10. O resto do `return` (contagem, lista, mensagens) continua igual.

### ✅ Checkpoint

Marque **FEMININO**, escolha **SUPERIOR COMPLETO**, idade de **30** até **45** e clique **Filtrar**. A lista e a contagem mudam, e a URL vira:

```
http://localhost:5173/?genero=FEMININO&escolaridade=SUPERIOR+COMPLETO&idadeMin=30&idadeMax=45
```

Agora: recarregue a página (o filtro continua), copie o link numa aba nova (abre já filtrado), clique **Limpar** e depois **Voltar** no navegador (o filtro anterior volta, inclusive marcado no painel).

---

## Peça 12 — Lint, build e deploy na Vercel

### 12.1 Conferir e empacotar

```bash
npm run lint
npm run build
npm run preview
```

- `lint`: o oxlint aponta variáveis não usadas, imports esquecidos (aqueles `console.log` de teste)...
- `build`: gera a pasta `dist/` otimizada. O plugin da Peça 8 roda aqui também, lendo as fotos.
- `preview`: serve a `dist/` localmente para você testar o que vai ser publicado.

### 12.2 Publicar

1. Suba o projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório. O preset **Vite** é detectado (comando `npm run build`, pasta `dist`). Se o projeto estiver numa subpasta, ajuste o **Root Directory**.
3. Clique em **Deploy**. Não há variáveis de ambiente.

> **⚠️ E as fotos?** São ~1.800 arquivos, então é comum deixar `public/images/` no `.gitignore` (o `images.zip` já guarda tudo). Nesse caso o deploy sobe **sem fotos** e os cards mostram "Sem foto". Para publicar com fotos, tire `public/images/` do `.gitignore` e faça commit da pasta `public/images/candidatos/`.

### ✅ Checkpoint

Abra o endereço da Vercel no celular: o painel de filtros aparece em cima, a lista embaixo, e os links com filtro funcionam.

---

## 🧪 Teste final / checklist

- [ ] A página mostra "Carregando candidatos..." e depois a contagem total.
- [ ] Os nomes aparecem com acentos certos (nada de `�`).
- [ ] O CSV é baixado **uma vez só** (aba Network), mesmo com o `StrictMode`.
- [ ] Os cards mostram foto, nome de urna, número, cargo · partido, gênero, idade, escolaridade e ocupação.
- [ ] Quem não tem foto mostra a `sem-foto.jpg`; sem o zip descompactado, aparece "Sem foto".
- [ ] As fotos são carregadas aos poucos ao rolar (`loading="lazy"`).
- [ ] Os campos `#NULO`/`#NE` não aparecem nos cards nem nas opções de filtro.
- [ ] Filtrar por gênero, escolaridade e idade muda a lista e a URL.
- [ ] Filtro de idade não traz candidatos com data de nascimento inválida.
- [ ] Recarregar, copiar o link e usar Voltar/Avançar mantêm os filtros.
- [ ] Filtro sem resultado mostra "Nenhum candidato encontrado com esses filtros."
- [ ] Em tela estreita, os filtros vão para cima da lista.
- [ ] `npm run lint` e `npm run build` rodam sem erro.

## 🚀 Desafios para ir além

1. **Busca por nome**: adicione um campo de texto ao painel e um parâmetro `texto` na URL. Escreva no service a função `filtrar(cargo, partido, texto)` (procura em nome, nome de urna e número, com `includes`) e combine com o `filtrarPerfil`.
2. **Filtros de cargo e partido**: escreva `listarCargos()` e `listarPartidos()` (dica: reaproveite `distintos`) e adicione dois `<select>` ao painel.
3. **Filtrar sem clicar**: faça os filtros valerem assim que o campo muda. Pense: o que fazer com os campos de idade enquanto a pessoa ainda está digitando? (Pesquise "debounce".)
4. **Paginação**: mostre 50 cards por vez com um botão "Carregar mais".
5. **Resumo estatístico**: acima da lista, mostre quantos candidatos de cada gênero aparecem no filtro atual (dica: `reduce`).
6. **Outro estado**: baixe no portal do TSE o CSV de outro estado e adapte o caminho e o prefixo das fotos (`FMG` → `FSP`, por exemplo).

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve um pedaço de tela em JSX. |
| **Props** | Dados (e funções) que o pai passa para o filho. |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela. |
| **Efeito (`useEffect`)** | Código que roda depois do desenho; a função retornada é a faxina. |
| **`useMemo` / `useCallback`** | Guardam um valor calculado / uma função até as dependências mudarem. |
| **Hook personalizado** | Função `useAlgo` que reaproveita lógica com hooks. |
| **Campo controlado** | Input cujo valor vem do estado (`value`/`checked` + `onChange`). |
| **Estado derivado** | Valor calculado a partir de outro estado, sem guardar cópia. |
| **`fetch` / `async` / `await`** | Baixar dados e esperar a resposta sem travar a página. |
| **Charset (ISO-8859-1, UTF-8)** | A tabela que traduz bytes em letras. |
| **CSV** | Tabela em texto, com valores separados por um caractere (aqui, `;`). |
| **Getter** | Propriedade calculada de uma classe (`get idade()`). |
| **`Set` / `Map`** | Conjunto sem repetição / dicionário chave → valor. |
| **History API** | `pushState` muda a URL sem recarregar; `popstate` avisa do Voltar/Avançar. |
| **Módulo virtual** | "Arquivo" gerado por um plugin do Vite na hora do import. |

Documentação oficial:

- React: [react.dev/learn](https://react.dev/learn)
- Vite: [vite.dev/guide](https://vite.dev/guide/) e [módulos virtuais](https://vite.dev/guide/api-plugin#virtual-modules-convention)
- Papa Parse: [papaparse.com/docs](https://www.papaparse.com/docs)
- MDN — TextDecoder: [developer.mozilla.org/pt-BR/docs/Web/API/TextDecoder](https://developer.mozilla.org/pt-BR/docs/Web/API/TextDecoder)
- MDN — URLSearchParams: [developer.mozilla.org/pt-BR/docs/Web/API/URLSearchParams](https://developer.mozilla.org/pt-BR/docs/Web/API/URLSearchParams)
- MDN — History.pushState: [developer.mozilla.org/pt-BR/docs/Web/API/History/pushState](https://developer.mozilla.org/pt-BR/docs/Web/API/History/pushState)
- MDN — CSS Grid: [developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout](https://developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout)
- Dados Abertos do TSE: [dadosabertos.tse.jus.br/dataset/candidatos-2026](https://dadosabertos.tse.jus.br/dataset/candidatos-2026)
- Vercel + Vite: [vercel.com/docs/frameworks/vite](https://vercel.com/docs/frameworks/vite)

Bom trabalho, e divirta-se encaixando as peças! 🧱
