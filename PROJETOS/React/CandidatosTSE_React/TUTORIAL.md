# 🧱 Tutorial: construindo o CandidatosTSE_React passo a passo

> Você vai construir, do zero, uma página em **React + Vite** que lê o arquivo **oficial de candidatos do TSE** (Eleições 2026, Minas Gerais), mostra cada candidato num **card com a foto oficial** e permite filtrar por **cargo**, **partido** e **nome/número**, com os filtros guardados na **URL**. Tudo roda no navegador: sem back-end, sem chave, sem `.env`.

Pense neste tutorial como uma caixa de **peças de LEGO**. Você começa com a mesa vazia e encaixa **uma peça de cada vez**. Ao final de cada peça há um **✅ Checkpoint** para conferir se ela encaixou antes de seguir. No fim, o seu projeto vai ser igual ao que está no repositório.

> 💡 **Digite** o código em vez de copiar e colar, e leia a explicação de cada trecho. É assim que você aprende.

> 🔁 Este projeto é a versão React do **CandidatosTSE em Spring Boot** da disciplina. Se você já fez a versão Spring, vai reconhecer os nomes (`Candidato`, `candidatosTseService`, `filtrar`, `listarCargos`...). Ao longo do caminho, caixas **🔁 No Spring** mostram a peça equivalente. Se não fez, pode ignorá-las tranquilamente.

---

## 🎯 O que você vai aprender

- Criar um projeto **React** com **Vite** e organizar as pastas (`model`, `services`, `hooks`, `components`).
- Servir **arquivos estáticos** (CSV e fotos) pela pasta `public/`.
- Baixar um arquivo com `fetch` e **decodificar o charset** certo (ISO-8859-1) com `TextDecoder`.
- Ler um **CSV** com a biblioteca **Papa Parse**.
- Modelar dados com uma **classe JavaScript** e **getters** (propriedades calculadas).
- **Componentes**, **props**, **estado** (`useState`), **efeitos** (`useEffect`) e listas com `.map` e `key`.
- Criar os seus próprios **hooks** (`useCandidatos`, `useFiltrosDaUrl`).
- Evitar contas repetidas com `useMemo` e funções recriadas com `useCallback`.
- Formulários **controlados** com `<input>` e `<select>`.
- Guardar os filtros na **URL** com `URLSearchParams`, `history.pushState` e o evento `popstate` (botão voltar).
- Escrever um pequeno **plugin do Vite** com um **módulo virtual**.
- Publicar na **Vercel**.

---

## 🧰 Pré-requisitos

| O quê | Para quê | Como conseguir |
| --- | --- | --- |
| **Node.js 20+** (de preferência o LTS mais recente) | Rodar o Vite e o `npm` | [nodejs.org](https://nodejs.org) — confira com `node -v` |
| **VS Code** (ou outro editor) | Escrever o código | [code.visualstudio.com](https://code.visualstudio.com) |
| **O CSV do TSE** `consulta_cand_2026_MG.csv` | Os dados dos candidatos | Na pasta `public/data/candidatos/` deste projeto no repositório da disciplina, ou nos [Dados Abertos do TSE](https://dadosabertos.tse.jus.br/dataset/candidatos-2026) |
| **O `images.zip`** | As fotos oficiais | Na raiz deste projeto no repositório da disciplina |
| **Conta no GitHub e na Vercel** (só na última peça) | Publicar o site | [github.com](https://github.com) e [vercel.com](https://vercel.com) |

Não precisa de nenhuma chave de API: os dados do TSE são **públicos**.

---

## 🗺️ Mapa das peças

```text
Peça 1  → Projeto Vite do zero + papaparse
Peça 2  → Os dados: CSV e fotos na pasta public/
Peça 3  → index.html, index.css e App.css: a casca da página
Peça 4  → model/Candidato.js: a "forma" de um candidato
Peça 5  → candidatosTseService.js (parte 1): baixar e ler o CSV
Peça 6  → useCandidatos: o primeiro hook próprio
Peça 7  → CardCandidato: o card de um candidato
Peça 8  → A grade de cards
Peça 9  → As fotos: plugin do Vite + módulo virtual + urlFoto
Peça 10 → Fotos emprestadas (titular e suplentes de Senador)
Peça 11 → candidatosTseService.js (parte 2): filtrar e listar opções
Peça 12 → Filtros: o formulário (com estado no App)
Peça 13 → useFiltrosDaUrl: os filtros na URL
Peça 14 → Deploy na Vercel
```

Árvore de pastas final:

```text
CandidatosTSE_React/
├── public/
│   ├── data/candidatos/consulta_cand_2026_MG.csv  ← dados do TSE
│   ├── images/candidatos/                          ← criada ao descompactar o images.zip
│   └── pucminas-logo.png                           ← favicon
├── src/
│   ├── model/Candidato.js
│   ├── services/candidatosTseService.js
│   ├── hooks/
│   │   ├── useCandidatos.js
│   │   └── useFiltrosDaUrl.js
│   ├── components/
│   │   ├── Filtros/
│   │   │   ├── Filtros.jsx
│   │   │   └── Filtros.css
│   │   └── CardCandidato/
│   │       ├── CardCandidato.jsx
│   │       └── CardCandidato.css
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── images.zip
├── index.html
├── package.json
└── vite.config.js                                  ← plugin que lista as fotos
```

Como os dados fluem:

```text
Navegador ──fetch──▶ /data/candidatos/consulta_cand_2026_MG.csv  (ISO-8859-1)
    │
    ▼  TextDecoder("iso-8859-1")      bytes → texto com acentos certos
    ▼  Papa.parse(...)                texto → linhas e colunas
    ▼  candidatosTseService.js        linha → Candidato, fotos, ordenação
    ▼  App.jsx                        filtrar(cargo, partido, texto)
       ├── <Filtros />
       └── <CardCandidato /> × N
```

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto

O **Vite** cria e roda projetos front-end muito rápido. No terminal:

```bash
npm create vite@latest CandidatosTSE_React -- --template react
cd CandidatosTSE_React
npm install
```

> Se o assistente fizer perguntas, escolha **React** e **JavaScript**.

### 1.2 Instalando o Papa Parse

```bash
npm install papaparse
```

O [Papa Parse](https://www.papaparse.com/) transforma o texto de um arquivo **CSV** em uma lista de linhas e colunas. "Mas não dava para fazer `texto.split(";")`?" Quase: no CSV do TSE os valores vêm entre aspas, e um valor pode conter `;` dentro das aspas. O Papa Parse trata esses casos para você.

Confira o `package.json` (as versões podem ser um pouco mais novas):

```json
{
  "name": "candidatos-tse-react",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "papaparse": "^5.7.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8"
  },
  "devDependencies": {
    "@types/react": "^19.2.18",
    "@types/react-dom": "^19.2.7",
    "@vitejs/plugin-react": "^6.1.1",
    "oxlint": "^1.81.0",
    "vite": "^8.3.0"
  }
}
```

| Pacote | Para que serve |
| --- | --- |
| `react` / `react-dom` | Criar a interface com componentes e desenhá-la no navegador |
| `papaparse` | Ler o CSV do TSE (separador `;`, aspas `"`) |
| `vite` + `@vitejs/plugin-react` | Servidor de desenvolvimento, JSX e build |
| `oxlint` | Procura erros comuns no código (`npm run lint`) |

> 🔁 **No Spring:** o `papaparse` faz o papel do `opencsv`.

### 1.3 Limpando o template

1. Apague `src/assets/` inteira e `public/vite.svg`.
2. **Esvazie** o conteúdo de `src/App.css` e `src/index.css` (vamos reescrevê-los).
3. Crie as pastas:

```bash
mkdir -p src/model src/services src/hooks src/components/Filtros src/components/CardCandidato public/data/candidatos
```

4. Coloque o `pucminas-logo.png` em `public/` (favicon).

Deixe o `src/main.jsx` assim:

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

- `createRoot` pega a `<div id="root">` do `index.html` e entrega o controle dela ao React.
- `<App />` é o componente principal.
- `<StrictMode>` ajuda a achar problemas no desenvolvimento. Ele **monta, desmonta e monta de novo** os componentes uma vez, de propósito. Guarde essa informação para a Peça 6.

E um `src/App.jsx` provisório:

```jsx
function App() {
  return <h1>Olá, TSE!</h1>;
}

export default App;
```

### ✅ Checkpoint 1

```bash
npm run dev
```

Abra `http://localhost:5173`: aparece só **"Olá, TSE!"**.

---

## Peça 2 — Os dados: CSV e fotos na pasta `public/`

### 2.1 A pasta `public/`

Tudo que você coloca em `public/` é servido **como está**, na raiz do site. Se existir `public/data/candidatos/consulta_cand_2026_MG.csv`, ele fica acessível em `http://localhost:5173/data/candidatos/consulta_cand_2026_MG.csv`. É assim que o navegador vai baixar o CSV com `fetch`.

> 🔁 **No Spring:** o CSV ficava em `resources/data/candidatos/` (no classpath, lido pelo servidor). Aqui ele fica em `public/`, porque quem lê é o **navegador**.

### 2.2 O CSV

Copie o arquivo `consulta_cand_2026_MG.csv` para `public/data/candidatos/`. Abra-o num editor de texto e observe a primeira linha (o cabeçalho). Ela tem cerca de 50 colunas, assim (trecho):

```text
"DT_GERACAO";"HH_GERACAO";"ANO_ELEICAO";...;"SG_UF";"SG_UE";"NM_UE";"CD_CARGO";"DS_CARGO";"SQ_CANDIDATO";"NR_CANDIDATO";"NM_CANDIDATO";"NM_URNA_CANDIDATO";...
```

Três coisas para reparar:

1. O separador é **ponto e vírgula** (`;`), não vírgula.
2. Os textos vêm **entre aspas**.
3. Os acentos aparecem estranhos (`ELEI��O`)? É porque o arquivo está em **ISO-8859-1** (Latin-1), um charset antigo, e o seu editor provavelmente abriu como UTF-8. Vamos resolver isso no código, na Peça 5.

Também aparecem valores como `#NULO` e `#NE`: é o jeito do TSE dizer "não informado".

> ⚠️ O CSV tem dados pessoais públicos dos candidatos (inclusive colunas de CPF e título de eleitor). São dados abertos do TSE, mas não os exiba nem os espalhe por aí sem necessidade. Na tela, vamos mostrar só o que é relevante.

### 2.3 As fotos

O `images.zip` tem as fotos oficiais (padrão `FMG<SQ_CANDIDATO>_div.jpg`) e uma `sem-foto.jpg`. Copie o `images.zip` para a raiz do projeto e descompacte **dentro de `public/`**:

```bash
unzip images.zip -d public
```

No Windows (PowerShell):

```powershell
Expand-Archive images.zip -DestinationPath public
```

Isso cria `public/images/candidatos/` com cerca de 1.800 fotos.

Como são muitos arquivos, não vale a pena mandar para o GitHub. Abra o `.gitignore` e acrescente no final:

```text
public/images/
```

### ✅ Checkpoint 2

Com o `npm run dev` rodando, abra no navegador:

- `http://localhost:5173/data/candidatos/consulta_cand_2026_MG.csv` → o navegador baixa ou mostra o CSV.
- `http://localhost:5173/images/candidatos/sem-foto.jpg` → aparece a imagem "sem foto".

---

## Peça 3 — `index.html`, `index.css` e `App.css`

### 3.1 O `index.html`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/pucminas-logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Candidatos TSE 2026 - MG</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### 3.2 O `src/index.css`

Estilos globais, bem simples:

```css
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    background-color: #f2f2f2;
    color: #222;
}
```

`box-sizing: border-box` faz a largura de um elemento **incluir** a borda e o padding, o que torna as contas de layout muito mais previsíveis.

### 3.3 O `src/App.css`

O topo azul, o container central e as mensagens:

```css
.topo {
    background-color: #1a3c6e;
    color: #fff;
    padding: 16px 24px;
}

.topo h1 {
    margin: 0;
    font-size: 22px;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}

.resultado-info {
    margin: 8px 0 16px;
    color: #444;
    font-size: 14px;
}

.sem-resultado {
    margin-top: 24px;
    text-align: center;
    color: #777;
    font-size: 15px;
}
```

`max-width: 1200px` + `margin: 0 auto` é a receita clássica para **centralizar** o conteúdo e impedir que ele se espalhe demais em telas grandes. A classe da grade de cards vem na Peça 8.

### 3.4 A casca no `App.jsx`

```jsx
import "./App.css";

function App() {
  return (
    <>
      <header className="topo">
        <h1>Candidatos - Eleições 2026 - MG</h1>
      </header>

      <main className="container">
        <p className="resultado-info">Aqui vão os candidatos.</p>
      </main>
    </>
  );
}

export default App;
```

- Um componente só pode devolver **um** elemento raiz. O `<>...</>` (**Fragment**) agrupa o `header` e o `main` sem criar uma `<div>` extra no HTML.
- Em JSX usamos `className` em vez de `class`.

### ✅ Checkpoint 3

Uma faixa azul-escura no topo com **"Candidatos - Eleições 2026 - MG"** e, abaixo, o texto provisório centralizado.

---

## Peça 4 — `model/Candidato.js`: a forma de um candidato

Cada linha do CSV tem ~50 colunas, mas a tela usa só algumas. Vamos criar uma **classe** que descreve um candidato com os campos que nos interessam. Uma classe é como uma **fôrma de bolo**: define o formato, e cada `new Candidato()` é um bolo novo feito com ela.

### 4.1 Os campos

Crie `src/model/Candidato.js`:

```js
/**
 * Representa um candidato lido do arquivo consulta_cand_2026_MG.csv (TSE).
 * Somente os campos usados na tela estão mapeados.
 */
export default class Candidato {
  sqCandidato = ""; // SQ_CANDIDATO -> usado para achar a foto: FMG<SQ_CANDIDATO>_div.jpg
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
```

- Cada linha `campo = ""` é um **campo de classe** com valor inicial vazio. O comentário mostra de qual coluna do CSV ele virá.
- `sqCandidato` é o **número sequencial** do TSE, único por candidatura. É com ele que achamos a foto.

Mais um campo, que vai ser útil na Peça 10:

```js
  /**
   * Normalmente igual a sqCandidato. Só é diferente quando esta candidatura
   * não tem foto própria, mas outra candidatura da mesma pessoa tem.
   */
  sqCandidatoParaFoto = null;
```

### 4.2 Getters: propriedades calculadas

Um **getter** (`get nome() { ... }`) é uma função que você usa **como se fosse um campo**: escreve `cand.nomeArquivoFoto`, sem parênteses, e o valor é calculado na hora.

```js
  /**
   * Nome do arquivo de foto conforme o padrão do TSE: FMG<SQ_CANDIDATO>_div.jpg
   * Ex.: SQ_CANDIDATO = 130002538303 -> FMG130002538303_div.jpg
   */
  get nomeArquivoFoto() {
    const sq = this.sqCandidatoParaFoto ?? this.sqCandidato;
    return `FMG${sq}_div.jpg`;
  }
```

- `this` é o próprio candidato.
- `??` (nullish coalescing): se `sqCandidatoParaFoto` for `null`, usa `sqCandidato`.
- As crases (`` ` ``) criam uma **template string**, que aceita `${variáveis}` no meio do texto.

### 4.3 A idade

O CSV traz a data de nascimento como texto (`"17/11/1977"`), às vezes `#NULO`. Vamos calcular a idade com cuidado:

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

A **expressão regular** `/^(\d{2})\/(\d{2})\/(\d{4})$/` confere se o texto tem exatamente o formato `dd/mm/aaaa` e "captura" dia, mês e ano (os parênteses). Se não bater (ex.: `#NULO`), devolvemos `-1`, e a tela simplesmente não mostra a idade.

```js
    const nascimento = new Date(ano, mes - 1, dia);
    if (nascimento.getDate() !== dia || nascimento.getMonth() !== mes - 1) {
      return -1; // data impossível, ex.: 31/02/1980
    }
```

> ⚠️ **Pegadinha do JavaScript:** no `new Date(ano, mês, dia)`, o **mês começa em 0** (janeiro = 0). Por isso o `mes - 1`. E se você pedir 31/02, o JavaScript não reclama: ele "transborda" para 3 de março. Conferimos se o dia e o mês continuaram os mesmos para detectar datas impossíveis.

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
}
```

A idade é "ano atual − ano de nascimento", **menos um** se o aniversário deste ano ainda não chegou.

> 🔁 **No Spring:** `getNomeArquivoFoto()` e `getIdade()` do `Candidato.java` viraram os getters `nomeArquivoFoto` e `idade`. A conta da idade é a mesma do `Period.between(nascimento, hoje).getYears()`.

### ✅ Checkpoint 4

Teste a classe no console do navegador (F12), com o `npm run dev` rodando:

```js
const { default: Candidato } = await import("/src/model/Candidato.js");
const c = new Candidato();
c.sqCandidato = "123"; c.dtNascimento = "01/01/2000";
[c.nomeArquivoFoto, c.idade];
```

Deve aparecer `["FMG123_div.jpg", <a idade de quem nasceu em 2000>]`. Teste também `c.dtNascimento = "#NULO"` e `c.dtNascimento = "31/02/1980"`: a idade deve ser `-1`.

---

## Peça 5 — `candidatosTseService.js` (parte 1): baixar e ler o CSV

O **service** é a parte do código que cuida dos **dados**: carregar, transformar e filtrar. Os componentes só pedem os dados prontos.

### 5.1 Caminho e índices das colunas

Crie `src/services/candidatosTseService.js`:

```js
import Papa from "papaparse";
import Candidato from "../model/Candidato";

const CAMINHO_CSV = `${import.meta.env.BASE_URL}data/candidatos/consulta_cand_2026_MG.csv`;
```

`import.meta.env.BASE_URL` é o endereço-base do site (normalmente `/`). Usá-lo em vez de escrever `/data/...` faz o projeto continuar funcionando se um dia for publicado numa subpasta.

Agora, as posições das colunas que usaremos (contando a partir de **0** no cabeçalho):

```js
// índices das colunas no CSV (posição 0-based no header)
const COL_SG_UF = 10;
const COL_NM_UE = 12;
const COL_DS_CARGO = 14;
const COL_SQ_CANDIDATO = 15;
const COL_NR_CANDIDATO = 16;
const COL_NM_CANDIDATO = 17;
const COL_NM_URNA_CANDIDATO = 18;
const COL_DS_SITUACAO_CANDIDATURA = 23;
const COL_SG_PARTIDO = 26;
const COL_NM_PARTIDO = 27;
const COL_DT_NASCIMENTO = 36;
const COL_DS_GENERO = 39;
const COL_DS_GRAU_INSTRUCAO = 41;
const COL_DS_OCUPACAO = 47;
const COL_NR_CPF_CANDIDATO = 20;

const MIN_COLUNAS = 48;
```

> 🤔 **Por que constantes com nome, e não `linha[14]` direto?** `linha[COL_DS_CARGO]` se explica sozinho; `linha[14]` obriga quem lê a contar colunas. E se o TSE mudar o layout, você corrige num lugar só.

> 💡 Quer conferir um índice? No console: `"DT_GERACAO;HH_GERACAO;...".split(";").indexOf("DS_CARGO")`, colando o cabeçalho do CSV.

E a "memória" do service:

```js
let candidatos = [];
let carregamento = null;
```

`candidatos` guarda a lista já pronta; `carregamento` guarda a **Promise** do carregamento (já explico).

### 5.2 Carregar uma única vez

```js
/**
 * Lê o CSV uma única vez.
 * Chamadas seguintes devolvem a mesma Promise, sem baixar o arquivo de novo.
 */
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

Uma **Promise** é uma "promessa de resultado futuro", como a senha de um restaurante: você recebe a senha agora e a comida chega depois. Aqui, a primeira chamada começa o download e guarda a Promise. Quem chamar de novo recebe **a mesma senha**, em vez de fazer outro pedido. Se der erro, apagamos a senha para permitir uma nova tentativa.

> 🔁 **No Spring:** é o equivalente ao `@PostConstruct`, que lia o CSV uma vez ao subir o servidor.

### 5.3 Baixando e decodificando

```js
async function lerCsv() {
  const resposta = await fetch(CAMINHO_CSV);
  if (!resposta.ok) {
    throw new Error(`Erro ao ler o CSV de candidatos: ${CAMINHO_CSV} (HTTP ${resposta.status})`);
  }

  // O CSV do TSE vem em ISO-8859-1. O resposta.text() leria como UTF-8 e
  // estragaria os acentos, então decodificamos os bytes na mão.
  const bytes = await resposta.arrayBuffer();
  const texto = new TextDecoder("iso-8859-1").decode(bytes);
```

- `fetch(url)` faz a requisição HTTP; `await` espera a resposta **sem travar a página** (só funciona dentro de funções `async`).
- `resposta.ok` é `true` para status 200 a 299. Se o arquivo não existir (404), lançamos um erro com uma mensagem clara.
- `resposta.text()` **sempre** lê como UTF-8. Por isso pegamos os **bytes crus** (`arrayBuffer()`) e usamos o `TextDecoder` com o charset certo.

> ⚠️ **Erro comum:** usar `await resposta.text()`. Funciona, mas todo "JOSÉ" vira "JOS�". Charset é o "dicionário" que traduz bytes em letras; usar o dicionário errado embaralha os acentos.

### 5.4 Quebrando em linhas e colunas

```js
  const { data: linhas } = Papa.parse(texto, {
    delimiter: ";",
    quoteChar: '"',
    skipEmptyLines: true,
  });
```

`Papa.parse` devolve um objeto com `data`: um **array de arrays** (cada linha é um array de colunas). A desestruturação `{ data: linhas }` pega `data` e o chama de `linhas`.

### 5.5 Transformando linhas em candidatos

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
    c.nrCandidato = valor(linha, COL_NR_CANDIDATO);
    c.nomeCandidato = valor(linha, COL_NM_CANDIDATO);
    c.nomeUrna = valor(linha, COL_NM_URNA_CANDIDATO);
    c.situacaoCandidatura = valor(linha, COL_DS_SITUACAO_CANDIDATURA);
    c.siglaPartido = valor(linha, COL_SG_PARTIDO);
    c.nomePartido = valor(linha, COL_NM_PARTIDO);
    c.dtNascimento = valor(linha, COL_DT_NASCIMENTO);
    c.genero = valor(linha, COL_DS_GENERO);
    c.grauInstrucao = valor(linha, COL_DS_GRAU_INSTRUCAO);
    c.ocupacao = valor(linha, COL_DS_OCUPACAO);
    c.nrCpfCandidato = valor(linha, COL_NR_CPF_CANDIDATO);

    lista.push(c);
  }
```

- `linhas.slice(1)` ignora a primeira linha (o cabeçalho).
- Linhas com menos colunas que o esperado (quebradas) são puladas com `continue`.
- Para cada linha, criamos um `Candidato` e preenchemos campo por campo.

Por fim, ordenamos e guardamos:

```js
  // ordena por nome de urna, só para ficar mais agradável na tela
  lista.sort((a, b) => comparar(a.nomeUrna, b.nomeUrna));

  candidatos = lista;
  return candidatos;
}
```

### 5.6 Funções auxiliares

Abaixo do `lerCsv`, crie:

```js
function valor(linha, indice) {
  if (indice >= linha.length) {
    return "";
  }
  const v = linha[indice];
  return v == null ? "" : String(v).trim();
}

/** Mesma ordem do String.compareTo do Java (sem regras de idioma). */
function comparar(a, b) {
  if (a === b) return 0;
  if (!a) return 1; // nullsLast
  if (!b) return -1;
  return a < b ? -1 : 1;
}

export function listarTodos() {
  return candidatos;
}
```

- `valor` lê uma coluna com segurança: nunca devolve `undefined` e tira espaços das pontas.
- `comparar` diz ao `sort` quem vem antes: um número **negativo** põe `a` antes, **positivo** põe `b` antes, **zero** é empate. Valores vazios vão para o fim.
- `listarTodos` devolve a lista completa (útil para testes).

### ✅ Checkpoint 5

No console do navegador:

```js
const s = await import("/src/services/candidatosTseService.js");
const lista = await s.carregarCsv();
[lista.length, lista[0].nomeUrna, lista[0].cargo];
```

Deve aparecer o número de candidatos (cerca de 1.800), o nome de urna do primeiro em ordem alfabética e o cargo, **com os acentos corretos**.

---

## Peça 6 — `useCandidatos`: o primeiro hook próprio

### 6.1 Conceitos: estado, efeito e hook

- **Estado (`useState`)**: uma variável que, quando muda pela função certa, faz o React **redesenhar** o componente.

  ```js
  const [valor, setValor] = useState(valorInicial);
  ```

- **Efeito (`useEffect`)**: código que roda **depois** que o componente aparece na tela. Com `[]` como segundo argumento, roda **uma vez**. Se a função devolver outra função, essa é a **limpeza**, chamada quando o componente sai da tela.
- **Hook próprio (custom hook)**: uma função cujo nome começa com `use` e que usa outros hooks. Serve para **empacotar** uma lógica e reaproveitá-la, deixando o componente limpo.

### 6.2 O hook

Crie `src/hooks/useCandidatos.js`:

```js
import { useEffect, useState } from "react";
import { carregarCsv } from "../services/candidatosTseService";

/**
 * Carrega o CSV do TSE uma vez quando a tela abre.
 * Enquanto isso, a tela mostra "Carregando candidatos...".
 */
export default function useCandidatos() {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    let ativo = true;

    carregarCsv()
      .then(() => ativo && setErro(null))
      .catch((e) => ativo && setErro(e.message))
      .finally(() => ativo && setCarregando(false));

    // StrictMode monta o componente duas vezes no dev: o carregarCsv()
    // devolve a mesma Promise, então o CSV é baixado uma vez só.
    return () => {
      ativo = false;
    };
  }, []);

  return { carregando, erro };
}
```

- Começa com `carregando = true` e `erro = null`.
- `.then` / `.catch` / `.finally` são o jeito "encadeado" de lidar com Promises (sucesso, erro, e "em qualquer caso").
- `ativo && setErro(...)` só atualiza o estado se o componente ainda estiver na tela.

> 🤔 **Para que a variável `ativo`?** Se o componente sair da tela antes de o CSV chegar, não faz sentido atualizar o estado dele. A limpeza põe `ativo = false` e as respostas atrasadas são ignoradas. Com o `StrictMode` (que monta, desmonta e monta de novo), isso acontece toda vez no desenvolvimento, e a Peça 5.2 garante que o CSV seja baixado **uma vez só** mesmo assim.

### 6.3 Usando no App

```jsx
import useCandidatos from "./hooks/useCandidatos";
import { listarTodos } from "./services/candidatosTseService";
import "./App.css";

function App() {
  const { carregando, erro } = useCandidatos();
  const candidatos = carregando ? [] : listarTodos();

  return (
    <>
      <header className="topo">
        <h1>Candidatos - Eleições 2026 - MG</h1>
      </header>

      <main className="container">
        {carregando && <p className="resultado-info">Carregando candidatos...</p>}

        {erro && <p className="sem-resultado">{erro}</p>}

        {!carregando && !erro && (
          <p className="resultado-info">
            <span>{candidatos.length}</span> candidato(s) encontrado(s).
          </p>
        )}
      </main>
    </>
  );
}

export default App;
```

`condição && <JSX />` é o "if" do JSX: se a condição for falsa, nada aparece. Assim mostramos **uma** de três telas: carregando, erro ou resultado.

### ✅ Checkpoint 6

Ao abrir a página, aparece rapidamente **"Carregando candidatos..."** e depois **"1.8xx candidato(s) encontrado(s)."**. Teste o erro: renomeie o CSV temporariamente, recarregue e veja a mensagem *"Erro ao ler o CSV de candidatos ... (HTTP 404)"*. Volte o nome.

---

## Peça 7 — `CardCandidato`: o card de um candidato

### 7.1 Componentes e props

Um **componente** é uma função que devolve um pedaço de tela (JSX): a peça de LEGO do React. **Props** são os dados que ele recebe de quem o usa, como atributos de HTML: `<CardCandidato candidato={cand} />`.

### 7.2 O componente (ainda sem foto)

Crie `src/components/CardCandidato/CardCandidato.jsx`:

```jsx
import "./CardCandidato.css";

/** O TSE usa "#NULO" e "#NE" quando o campo não foi informado. */
const informado = (valor) => valor && valor.trim() !== "" && valor !== "#NULO" && valor !== "#NE";

/** Card de um candidato: foto oficial + dados principais. */
function CardCandidato({ candidato: cand }) {
  return (
    <div className="card">
      <div className="foto-candidato foto-vazia">Sem foto</div>

      <div className="card-info">
        <h2>{cand.nomeUrna}</h2>
        <p className="numero">Número: {cand.nrCandidato}</p>
        <p>
          <strong>{cand.cargo}</strong>
        </p>
        <p>
          {cand.siglaPartido} - {cand.nomePartido}
        </p>
        <p className="municipio">{cand.municipio}</p>
        {informado(cand.situacaoCandidatura) && <p className="situacao">{cand.situacaoCandidatura}</p>}
```

- `({ candidato: cand })` desestrutura a prop `candidato` e a **renomeia** para `cand`, mais curto.
- `{cand.nomeUrna}` entre chaves insere o valor JavaScript no JSX.
- `informado(...)` esconde campos que o TSE marcou como `#NULO` ou `#NE`.

Continue com os dados extras:

```jsx
        {cand.idade > 0 && (
          <p className="extra">
            <span>{cand.idade} anos</span>
          </p>
        )}
        {informado(cand.ocupacao) && <p className="extra">{cand.ocupacao}</p>}
        {informado(cand.grauInstrucao) && <p className="extra">{cand.grauInstrucao}</p>}

        <p className="detalhes">{cand.nomeCandidato}</p>
      </div>
    </div>
  );
}

export default CardCandidato;
```

Repare em `cand.idade`: é o **getter** da Peça 4, usado como um campo comum. Como ele devolve `-1` para datas inválidas, `idade > 0` esconde esses casos.

### 7.3 O CSS do card

Crie `src/components/CardCandidato/CardCandidato.css`:

```css
.card {
    background-color: #fff;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    display: flex;
    flex-direction: column;
    max-width: 200px;
    margin: 0 auto;
}

.foto-candidato {
    width: 100%;
    aspect-ratio: 161 / 225;
    height: auto;
    object-fit: cover;
    background-color: #ddd;
    display: block;
}

/* Sem o images.zip descompactado: um bloco cinza com "Sem foto" */
.foto-vazia {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #777;
    font-size: 12px;
}
```

- `aspect-ratio: 161 / 225` reserva o espaço da foto **na proporção das fotos do TSE**, mesmo antes de ela carregar. Assim os cards não "pulam" de tamanho.
- `object-fit: cover` preenche a área sem distorcer a imagem.

Complete com o texto do card:

```css
.card-info {
    padding: 8px 10px;
}

.card-info h2 {
    font-size: 13px;
    margin: 0 0 3px;
    color: #1a3c6e;
    line-height: 1.2;
}

.card-info p {
    margin: 1px 0;
    font-size: 11px;
    color: #444;
    line-height: 1.3;
}

.extra {
    color: #666;
}

.numero {
    font-weight: bold;
}

.situacao {
    color: #b40000;
    font-style: italic;
}

.detalhes {
    color: #999;
    font-size: 10px;
    font-style: italic;
}
```

### ✅ Checkpoint 7

No `App.jsx`, importe o card e, logo depois do parágrafo com a contagem, mostre só o primeiro candidato para testar:

```jsx
{!carregando && !erro && candidatos[0] && <CardCandidato candidato={candidatos[0]} />}
```

Deve aparecer **um** card com o bloco cinza "Sem foto", o nome de urna em azul, número, cargo, partido, município, idade, ocupação, escolaridade e o nome civil em cinza. Apague essa linha de teste depois.

---

## Peça 8 — A grade de cards

### 8.1 Listas com `.map` e `key`

Para desenhar um card por candidato, usamos `.map`, que transforma cada item do array em um elemento JSX. Atualize o bloco de resultado do `App.jsx`:

```jsx
import CardCandidato from "./components/CardCandidato/CardCandidato";
// ...
        {!carregando && !erro && (
          <>
            <p className="resultado-info">
              <span>{candidatos.length}</span> candidato(s) encontrado(s).
            </p>

            <div className="grade-candidatos">
              {candidatos.map((cand) => (
                <CardCandidato key={cand.sqCandidato} candidato={cand} />
              ))}
            </div>

            {candidatos.length === 0 && (
              <p className="sem-resultado">Nenhum candidato encontrado com esses filtros.</p>
            )}
          </>
        )}
```

- Cada item de uma lista precisa de uma `key` **única** e **estável**, para o React saber qual card é qual quando a lista muda (ao filtrar, por exemplo). O `sqCandidato` é perfeito: é único por candidatura.
- A mensagem "Nenhum candidato encontrado" vai fazer sentido quando os filtros existirem.

> ⚠️ **Erro comum:** usar o índice do array (`key={i}`) numa lista que é filtrada. Quando a lista muda, o React pode reaproveitar o card errado. Use um identificador de verdade.

### 8.2 A grade no CSS

Acrescente ao `App.css`:

```css
.grade-candidatos {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
}
```

Essa linha é uma pequena mágica do CSS Grid: "crie **quantas colunas couberem**, cada uma com **no mínimo 150px**, dividindo o espaço que sobrar". Resultado: 7 colunas no computador, 2 no celular, sem nenhuma media query.

### ✅ Checkpoint 8

Aparece a grade com todos os candidatos em ordem alfabética, todos com "Sem foto". Diminua a janela do navegador: o número de colunas se ajusta sozinho.

---

## Peça 9 — As fotos: plugin do Vite + módulo virtual

### 9.1 O problema

A foto de cada candidato está em `public/images/candidatos/FMG<sq>_div.jpg`, mas **nem todo candidato tem foto**. Precisamos saber, para cada um, se o arquivo existe, para mostrar a foto ou a `sem-foto.jpg`.

O navegador **não enxerga o disco** do servidor. Poderíamos tentar baixar cada foto e ver se dá erro, mas são ~1.800 requisições. A solução: na hora em que o Vite inicia (no `npm run dev` ou `npm run build`), **ler a pasta uma vez** e entregar a lista de arquivos ao código do navegador como se fosse um módulo.

### 9.2 Conceito: módulo virtual

Normalmente, `import algo from "./arquivo.js"` lê um arquivo do disco. Um **módulo virtual** é um `import` cujo conteúdo **não existe em arquivo**: um plugin do Vite **inventa** o código na hora. Por convenção, o nome começa com `virtual:`.

### 9.3 O plugin

Substitua o `vite.config.js`:

```js
import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Pasta onde ficam as fotos depois de descompactar o images.zip.
const PASTA_FOTOS = path.resolve("public/images/candidatos");

const ID_VIRTUAL = "virtual:fotos-candidatos";
const ID_RESOLVIDO = "\0" + ID_VIRTUAL;
```

- O `vite.config.js` roda no **Node.js** (no seu computador), por isso pode usar `fs` (file system) e `path`.
- `ID_RESOLVIDO` começa com `\0`: é a convenção do Vite/Rollup para dizer "este módulo é virtual, não tente procurá-lo no disco".

Agora o plugin em si:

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), fotosCandidatos()],
});
```

Um plugin é um objeto com `name` e "ganchos" que o Vite chama:

- `resolveId(id)`: quando alguém faz `import ... from "virtual:fotos-candidatos"`, respondemos "conheço esse, o id dele é `\0virtual:fotos-candidatos`".
- `load(id)`: quando o Vite pede o **conteúdo** desse id, lemos a pasta e **geramos o código** `export default ["FMG...jpg", "FMG...jpg", ...];`.
- Se a pasta não existir (o zip não foi descompactado), a lista vem vazia e o projeto continua funcionando.

> ⚠️ **Erro comum:** descompactar o `images.zip` com o `npm run dev` já rodando e não ver as fotos. A lista é lida quando o Vite **inicia**: reinicie o servidor.

### 9.4 Usando a lista no service

No topo do `candidatosTseService.js`, acrescente o import e as constantes:

```js
import Papa from "papaparse";
import fotosDisponiveis from "virtual:fotos-candidatos";
import Candidato from "../model/Candidato";

const CAMINHO_CSV = `${import.meta.env.BASE_URL}data/candidatos/consulta_cand_2026_MG.csv`;

/** Pasta pública das fotos (public/images/candidatos/ depois de descompactar o images.zip). */
export const PASTA_IMAGENS_CANDIDATOS = `${import.meta.env.BASE_URL}images/candidatos/`;

/** Foto usada quando o candidato não tem foto (vem dentro do images.zip). */
export const FOTO_PADRAO = "sem-foto.jpg";
```

E, depois do `MIN_COLUNAS`:

```js
/** Arquivos que existem em public/images/candidatos/ (lista montada pelo vite.config.js). */
const FOTOS_NO_DISCO = new Set(fotosDisponiveis);
```

Um **`Set`** é uma coleção sem repetidos, com uma vantagem enorme: `set.has(x)` é **instantâneo**, enquanto `array.includes(x)` percorre o array inteiro. Com 1.800 cards × 1.800 fotos, faz diferença.

Agora, a função que decide a URL da foto (coloque-a perto das funções auxiliares):

```js
/**
 * Endereço da foto do candidato. Se o arquivo não existe, usa a sem-foto.jpg;
 * se nem ela existe (images.zip não descompactado), devolve null e o card
 * mostra o texto "Sem foto".
 */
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

São três degraus: a foto do candidato → a foto padrão → `null` (sem zip nenhum).

### 9.5 A foto no card

No `CardCandidato.jsx`, importe e use:

```jsx
import { urlFoto } from "../../services/candidatosTseService";
import "./CardCandidato.css";
// ...
function CardCandidato({ candidato: cand }) {
  const foto = urlFoto(cand);

  return (
    <div className="card">
      {foto ? (
        <img src={foto} alt={cand.nomeUrna} loading="lazy" className="foto-candidato" />
      ) : (
        <div className="foto-candidato foto-vazia">Sem foto</div>
      )}
```

- O ternário `condição ? A : B` é o "if/else" do JSX.
- `alt={cand.nomeUrna}` descreve a imagem para leitores de tela (acessibilidade).
- `loading="lazy"` pede ao navegador para baixar a foto **só quando ela estiver perto de aparecer** na tela. Com 1.800 fotos, isso economiza muito.

> 🔁 **No Spring:** o service perguntava ao classpath `new ClassPathResource(...).exists()`, e a página usava `onerror` para trocar pela `sem-foto.jpg`. Aqui o plugin + `Set` substituem o `exists()`, e o `urlFoto()` já escolhe a foto certa antes de desenhar.

### ✅ Checkpoint 9

Reinicie o `npm run dev`. Os cards agora mostram as **fotos oficiais**; quem não tem foto mostra a `sem-foto.jpg`. Abra o DevTools → **Network** → filtro **Img** e role a página devagar: as fotos são baixadas aos poucos, conforme aparecem (`loading="lazy"`).

Para testar o caso sem zip: renomeie `public/images` para `public/images_bak`, reinicie e veja os blocos cinza "Sem foto". Volte o nome e reinicie.

---

## Peça 10 — Fotos emprestadas (titular e suplentes de Senador)

Filtre mentalmente os senadores na grade: alguns titulares aparecem com "sem foto", enquanto o **mesmo** candidato, registrado como suplente, tem foto. No CSV do TSE, titular e suplentes de Senador são **linhas separadas**, cada uma com o seu `SQ_CANDIDATO`, e às vezes só uma delas tem a foto.

A ideia: agrupar as candidaturas **da mesma pessoa** e, para quem não tem foto, **emprestar** a foto de outra candidatura do grupo. Por isso criamos o campo `sqCandidatoParaFoto` na Peça 4.

### 10.1 Saber se uma foto existe

No service:

```js
/**
 * Verifica se o arquivo FMG<sqCandidato>_div.jpg realmente existe em
 * public/images/candidatos/.
 */
function fotoExisteNoDisco(sqCandidato) {
  return FOTOS_NO_DISCO.has(`FMG${sqCandidato}_div.jpg`);
}
```

### 10.2 Agrupando por pessoa

```js
/**
 * Agrupa os candidatos por "nome civil + número de candidato" e, para quem
 * não tem foto própria disponível no disco, aponta para a foto de outra
 * candidatura da mesma pessoa (se existir).
 */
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
```

- Um **`Map`** é um dicionário: cada **chave** aponta para um **valor**. Aqui a chave é `"NOME CIVIL|NÚMERO"` e o valor é a lista de candidaturas dessa pessoa.
- `toLocaleUpperCase("pt-BR")` padroniza para maiúsculas respeitando as regras do português.

> 🤔 **A função se chama `resolverFotosPorCpf`, mas usa nome + número. Por quê?** O nome vem da versão Spring. O TSE **mascara** o CPF em algumas linhas (tipicamente a do titular de Senador), enquanto as dos suplentes mantêm o CPF real. Nome civil completo e número do candidato, por outro lado, são iguais em todas as linhas da mesma pessoa. Por isso a chave usa esses dois.

### 10.3 Emprestando a foto

```js
  for (const grupo of porPessoa.values()) {
    if (grupo.length < 2) {
      continue; // só uma candidatura para essa pessoa, nada a fazer
    }

    const comFoto = grupo.find((c) => fotoExisteNoDisco(c.sqCandidato));
    if (!comFoto) {
      continue; // ninguém do grupo tem foto disponível, não há o que emprestar
    }

    for (const c of grupo) {
      if (!fotoExisteNoDisco(c.sqCandidato)) {
        c.sqCandidatoParaFoto = comFoto.sqCandidato;
      }
    }
  }
}
```

Para cada grupo com 2 ou mais candidaturas: acha alguém **com** foto e faz os que estão **sem** foto apontarem para ela. Como o getter `nomeArquivoFoto` (Peça 4) prefere `sqCandidatoParaFoto`, o `urlFoto` passa a achar o arquivo automaticamente.

### 10.4 Chamando no carregamento

No `lerCsv`, **entre** o laço que monta a lista e a ordenação:

```js
  // Quando uma candidatura não tem foto própria, tenta usar a foto de
  // outra candidatura da mesma pessoa (mesmo nome + número). Comum em
  // Senador, onde titular e suplentes são registros separados no TSE.
  resolverFotosPorCpf(lista);

  // ordena por nome de urna, só para ficar mais agradável na tela
  lista.sort((a, b) => comparar(a.nomeUrna, b.nomeUrna));
```

### ✅ Checkpoint 10

Recarregue a página. Procure na grade um candidato a **Senador** que antes aparecia com a `sem-foto.jpg` (ou a mesma pessoa listada como 1º/2º suplente): agora todas as candidaturas dela mostram a mesma foto. (Ficará bem mais fácil conferir depois do filtro de cargo, na Peça 12.)

---

## Peça 11 — `candidatosTseService.js` (parte 2): filtrar e listar opções

### 11.1 O filtro

Ao final do service:

```js
/**
 * Filtro simples: qualquer parâmetro nulo/vazio é ignorado.
 * A busca textual (texto) procura em nome, nome de urna e número do candidato.
 */
export function filtrar(cargo, partido, texto) {
  const textoBusca = normalizar(texto);

  return candidatos
    .filter((c) => vazioOuIgual(cargo, c.cargo))
    .filter((c) => vazioOuIgual(partido, c.siglaPartido))
    .filter((c) => textoBusca === "" || contemTexto(c, textoBusca));
}
```

`.filter(...)` devolve um **novo** array só com os itens para os quais a função retorna `true`. Encadeamos três filtros, como peneiras cada vez mais finas.

As funções de apoio:

```js
function vazioOuIgual(filtro, valorCandidato) {
  return (
    filtro == null ||
    filtro.trim() === "" ||
    filtro.toLocaleUpperCase("pt-BR") === (valorCandidato ?? "").toLocaleUpperCase("pt-BR")
  );
}

function contemTexto(c, textoBusca) {
  return (
    normalizar(c.nomeCandidato).includes(textoBusca) ||
    normalizar(c.nomeUrna).includes(textoBusca) ||
    normalizar(c.nrCandidato).includes(textoBusca)
  );
}

function normalizar(s) {
  return s == null ? "" : s.trim().toLocaleLowerCase("pt-BR");
}
```

- `vazioOuIgual`: filtro vazio = "todos"; senão, compara ignorando maiúsculas/minúsculas.
- `contemTexto`: procura o texto no nome civil, no nome de urna **ou** no número.
- `normalizar`: tira espaços e passa para minúsculas, para "ANA", "ana" e " Ana " darem no mesmo.

### 11.2 As opções dos `<select>`

```js
/** Valores distintos e ordenados, sem vazios. */
function distintos(valores) {
  return [...new Set(valores.filter((s) => s && s.trim() !== ""))].sort(comparar);
}

/** Lista de cargos distintos (ordenada) para popular o <select> do filtro. */
export function listarCargos() {
  return distintos(candidatos.map((c) => c.cargo));
}

/** Lista de partidos distintos (siglas) para popular o <select> do filtro. */
export function listarPartidos() {
  return distintos(candidatos.map((c) => c.siglaPartido));
}
```

`[...new Set(array)]` é o truque clássico para **remover repetidos**: o `Set` descarta duplicatas e o `...` (spread) o transforma de volta em array.

> 🔁 **No Spring:** `distintos` faz o papel do `TreeSet` (conjunto ordenado), e as funções têm os mesmos nomes do `CandidatosTseService.java`.

### ✅ Checkpoint 11

No console:

```js
const s = await import("/src/services/candidatosTseService.js");
await s.carregarCsv();
[s.listarCargos(), s.filtrar("GOVERNADOR", "", "").length, s.filtrar("", "", "ana").length];
```

Deve aparecer a lista de cargos (DEPUTADO ESTADUAL, DEPUTADO FEDERAL, GOVERNADOR, SENADOR...), quantos candidatos a governador existem e quantos têm "ana" no nome ou no número.

---

## Peça 12 — `Filtros`: o formulário

### 12.1 Duas camadas de estado

Vamos separar duas coisas:

- **O filtro aplicado** (o que está filtrando a grade agora): mora no `App`.
- **O que está sendo digitado no formulário** (ainda não aplicado): mora no `Filtros`.

O filtro só é aplicado quando a pessoa clica em **Filtrar**. Assim a grade de 1.800 cards não é refeita a cada tecla.

### 12.2 O componente

Crie `src/components/Filtros/Filtros.jsx`:

```jsx
import { useEffect, useState } from "react";
import "./Filtros.css";

/**
 * Formulário de filtro: busca por nome/número, cargo e partido.
 * Os campos só valem quando a pessoa clica em "Filtrar".
 */
function Filtros({ filtros, cargos, partidos, onFiltrar, onLimpar }) {
  const [form, setForm] = useState(filtros);

  // mantém o filtro marcado na tela (inclusive ao usar o "voltar" do navegador)
  useEffect(() => {
    setForm(filtros);
  }, [filtros]);
```

- Props: `filtros` (o aplicado), as listas de `cargos` e `partidos`, e duas **funções** que o pai passa: `onFiltrar` e `onLimpar`. Passar funções como props é o jeito de o filho **avisar** o pai que algo aconteceu.
- `form` começa igual aos filtros aplicados.
- O `useEffect` com `[filtros]` roda sempre que o filtro aplicado muda **por fora** (ex.: "Limpar", ou o botão voltar na Peça 13) e atualiza o formulário para combinar.

Agora as funções do formulário:

```jsx
  const alterar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = (e) => {
    e.preventDefault();
    onFiltrar(form);
  };

  const limpar = (e) => {
    e.preventDefault();
    onLimpar();
  };
```

- `alterar` serve para **todos** os campos: `[e.target.name]` usa o atributo `name` do campo como nome da propriedade. Se o campo `name="cargo"` mudou para `"SENADOR"`, o novo `form` fica `{ ...form, cargo: "SENADOR" }`.
- `{ ...form, ... }` cria um **objeto novo** copiando o antigo. Nunca altere o estado diretamente (`form.cargo = ...`): o React não perceberia.
- `e.preventDefault()` impede o comportamento padrão (recarregar a página / seguir o link).

### 12.3 O JSX

```jsx
  return (
    <form method="get" action="/" className="filtros" onSubmit={enviar}>
      <div className="campo">
        <label htmlFor="texto">Buscar por nome / número</label>
        <input
          type="text"
          id="texto"
          name="texto"
          value={form.texto}
          onChange={alterar}
          placeholder="Ex: Ana, 1240..."
        />
      </div>

      <div className="campo">
        <label htmlFor="cargo">Cargo</label>
        <select id="cargo" name="cargo" value={form.cargo} onChange={alterar}>
          <option value="">Todos</option>
          {cargos.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
```

- Esses são **campos controlados**: o valor vem do estado (`value={form.texto}`) e cada mudança atualiza o estado (`onChange`). O React é a "fonte da verdade".
- `htmlFor` (e não `for`, palavra reservada do JS) liga o `<label>` ao campo: clicar no texto foca o campo.
- A opção `value=""` ("Todos") representa "sem filtro". As demais são geradas a partir da lista de cargos.

O partido é igual ao cargo, e no final vêm os botões:

```jsx
      <div className="campo">
        <label htmlFor="partido">Partido</label>
        <select id="partido" name="partido" value={form.partido} onChange={alterar}>
          <option value="">Todos</option>
          {partidos.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="campo botoes">
        <button type="submit">Filtrar</button>
        <a href="/" className="limpar" onClick={limpar}>
          Limpar
        </a>
      </div>
    </form>
  );
}

export default Filtros;
```

> 🤔 **Por que manter `method="get" action="/"` e `href="/"`?** É um "plano B": se o JavaScript falhar, o formulário ainda funciona do jeito tradicional. Com o JavaScript funcionando, o `preventDefault` assume o controle.

### 12.4 O CSS do formulário

Crie `src/components/Filtros/Filtros.css`. O essencial:

```css
.filtros {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    background-color: #fff;
    padding: 16px;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    margin-bottom: 16px;
}

.campo {
    display: flex;
    flex-direction: column;
    min-width: 180px;
}

.botoes {
    flex-direction: row;
    align-items: flex-end;
    gap: 8px;
}
```

- `flex-wrap: wrap` deixa os campos "quebrarem" para a linha de baixo em telas estreitas.
- Cada `.campo` empilha label e campo (`flex-direction: column`).
- `.botoes` alinha os botões **na base**, na mesma altura dos campos.

Complete com `.campo label`, `.campo input, .campo select` (padding, borda cinza), e os estilos de `.botoes button` e `.limpar`: os dois com **a mesma altura (38px)** e `appearance: none`, para o botão e o link parecerem irmãos; o botão azul (`#1a3c6e`, com `:hover` mais escuro) e o link branco com borda. Consulte o arquivo final para os detalhes.

### 12.5 Ligando no App (versão com `useState`)

Por enquanto, o filtro aplicado fica num `useState` do `App`. Atualize o `App.jsx`:

```jsx
import { useMemo, useState } from "react";
import CardCandidato from "./components/CardCandidato/CardCandidato";
import Filtros from "./components/Filtros/Filtros";
import useCandidatos from "./hooks/useCandidatos";
import { filtrar, listarCargos, listarPartidos } from "./services/candidatosTseService";
import "./App.css";

const VAZIO = { cargo: "", partido: "", texto: "" };

function App() {
  const { carregando, erro } = useCandidatos();
  const [filtros, setFiltros] = useState(VAZIO);
  const aplicarFiltros = (novos) => setFiltros(novos);
  const limparFiltros = () => setFiltros(VAZIO);
```

### 12.6 Conceito: `useMemo`

Toda vez que o `App` redesenha, todo o código dele roda de novo. Filtrar 1.800 candidatos e montar as listas de cargos/partidos a cada desenho seria desperdício. O **`useMemo(função, [dependências])`** guarda o resultado da conta e só refaz quando uma dependência muda. É como anotar o resultado de uma conta difícil num post-it.

```jsx
  // opções para os <select> dos filtros
  const cargos = useMemo(() => (carregando ? [] : listarCargos()), [carregando]);
  const partidos = useMemo(() => (carregando ? [] : listarPartidos()), [carregando]);

  const candidatos = useMemo(
    () => (carregando ? [] : filtrar(filtros.cargo, filtros.partido, filtros.texto)),
    [carregando, filtros]
  );
```

- Cargos e partidos só precisam ser calculados **uma vez**, quando o carregamento termina (`carregando` vira `false`).
- A lista filtrada é refeita quando o carregamento termina **ou** quando os filtros mudam.

Por fim, encaixe o formulário no `<main>`, **antes** das mensagens:

```jsx
      <main className="container">
        <Filtros
          filtros={filtros}
          cargos={cargos}
          partidos={partidos}
          onFiltrar={aplicarFiltros}
          onLimpar={limparFiltros}
        />
```

(E remova o import de `listarTodos`, que não é mais usado.)

### ✅ Checkpoint 12

- Acima da grade aparece o formulário com a busca, os selects **Cargo** e **Partido** e os botões **Filtrar** e **Limpar**.
- Escolha **Cargo: GOVERNADOR** e clique em **Filtrar**: a grade mostra só os candidatos a governador e a contagem diminui.
- Digite **"ana"** e filtre: aparecem os candidatos com "ana" no nome. Teste também um número.
- Filtre por **SENADOR** e confira as fotos emprestadas da Peça 10.
- Uma combinação sem resultado mostra **"Nenhum candidato encontrado com esses filtros."**.
- **Limpar** volta tudo ao início, inclusive os campos do formulário.

Mas repare: se você recarregar a página (F5), o filtro se perde, e o botão **voltar** do navegador não desfaz o filtro. A próxima peça resolve isso.

---

## Peça 13 — `useFiltrosDaUrl`: os filtros na URL

### 13.1 A ideia

Queremos que o filtro fique **na URL**, assim:

```text
http://localhost:5173/?cargo=GOVERNADOR&partido=PT&texto=ana
```

Vantagens: dá para **copiar o link** e mandar para alguém, **recarregar** a página sem perder o filtro e usar **voltar/avançar** do navegador.

Ferramentas do navegador que vamos usar:

| Ferramenta | O que faz |
| --- | --- |
| `window.location.search` | A parte `?cargo=...&texto=...` da URL atual |
| `URLSearchParams` | Lê e monta essa parte com segurança (codifica espaços, acentos) |
| `history.pushState(null, "", url)` | Muda a URL e cria uma entrada no histórico **sem recarregar** a página |
| evento `popstate` | Avisa quando a pessoa clica em **voltar** ou **avançar** |

> 🔁 **No Spring:** o formulário era um `GET` de verdade e a página recarregava; o controller lia os parâmetros com `@RequestParam`. Aqui a URL muda igual, mas sem recarregar.

### 13.2 Conceito: `useCallback`

Assim como o `useMemo` guarda um **valor**, o `useCallback(função, [dependências])` guarda uma **função**, devolvendo **a mesma** função entre os desenhos enquanto as dependências não mudarem. Isso importa quando a função é dependência de um `useEffect`: sem o `useCallback`, ela seria "nova" a cada desenho e o efeito rodaria sem parar.

### 13.3 Lendo da URL

Crie `src/hooks/useFiltrosDaUrl.js`:

```js
import { useCallback, useEffect, useState } from "react";

/**
 * Guarda os filtros na URL: /?cargo=GOVERNADOR&partido=PT&texto=ana
 *
 * const NOMES = ["cargo", "partido", "texto"]; // fora do componente
 * const { filtros, aplicarFiltros, limparFiltros } = useFiltrosDaUrl(NOMES);
 */
export default function useFiltrosDaUrl(nomes) {
  const lerDaUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    // parâmetro ausente vira ""
    return Object.fromEntries(nomes.map((nome) => [nome, params.get(nome) ?? ""]));
  }, [nomes]);

  const [filtros, setFiltros] = useState(lerDaUrl);
```

- `lerDaUrl` transforma `?cargo=GOVERNADOR` em `{ cargo: "GOVERNADOR", partido: "", texto: "" }`.
- `nomes.map((nome) => [nome, valor])` gera pares `[chave, valor]`, e `Object.fromEntries` transforma os pares em objeto.
- `useState(lerDaUrl)`: passando a **função** (sem parênteses), o React a chama só na primeira vez para obter o valor inicial. É o que faz o filtro **sobreviver ao F5**.

### 13.4 Botão voltar e avançar

```js
  // botão voltar / avançar do navegador
  useEffect(() => {
    const aoNavegar = () => setFiltros(lerDaUrl());
    window.addEventListener("popstate", aoNavegar);
    return () => window.removeEventListener("popstate", aoNavegar);
  }, [lerDaUrl]);
```

Quando a pessoa clica em voltar, a URL muda e o navegador dispara `popstate`; nós relemos a URL e atualizamos o estado. A limpeza **remove** o "ouvinte" quando o componente sai da tela, para não deixar ouvintes duplicados.

> ⚠️ **Erro comum:** esquecer o `removeEventListener` na limpeza. Com o `StrictMode` (que monta duas vezes), você teria dois ouvintes fazendo o mesmo trabalho.

### 13.5 Aplicar e limpar

```js
  const aplicarFiltros = useCallback(
    (novos) => {
      const params = new URLSearchParams();
      for (const nome of nomes) {
        const valor = String(novos[nome] ?? "").trim();
        if (valor !== "") params.set(nome, valor); // vazio não vai para a URL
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

- `aplicarFiltros` monta a nova busca **só com os campos preenchidos** (URL limpinha), muda a URL com `pushState` e relê o estado **a partir da URL**. Assim a URL é sempre a "fonte da verdade".
- `params.toString()` gera `cargo=GOVERNADOR&texto=ana` (com espaços virando `+`).
- `limparFiltros` volta para o endereço sem `?...`.

### 13.6 Trocando no App

No `App.jsx`, substitua o `useState` provisório pelo hook. O `App` fica assim no topo:

```jsx
import { useMemo } from "react";
import CardCandidato from "./components/CardCandidato/CardCandidato";
import Filtros from "./components/Filtros/Filtros";
import useCandidatos from "./hooks/useCandidatos";
import useFiltrosDaUrl from "./hooks/useFiltrosDaUrl";
import { filtrar, listarCargos, listarPartidos } from "./services/candidatosTseService";
import "./App.css";

const NOMES_FILTROS = ["cargo", "partido", "texto"];

/**
 * Tela única com filtros (cargo, partido e busca por texto).
 */
function App() {
  const { carregando, erro } = useCandidatos();
  const { filtros, aplicarFiltros, limparFiltros } = useFiltrosDaUrl(NOMES_FILTROS);
```

O resto (os `useMemo` e o JSX) continua igual: o hook devolve exatamente os mesmos nomes (`filtros`, `aplicarFiltros`, `limparFiltros`) que você usava antes. Esse é o poder de um hook próprio: trocamos **como** os filtros são guardados sem mexer no resto do componente.

> ⚠️ **Por que `NOMES_FILTROS` fica FORA do componente?** Se o array fosse criado dentro do `App`, seria um array **novo** a cada desenho. Como `lerDaUrl` depende de `nomes`, ele também seria recriado, o que recriaria o efeito do `popstate` a cada desenho. Fora do componente, o array é criado uma vez só.

### ✅ Checkpoint 13

- Filtre por **GOVERNADOR**: a URL vira `http://localhost:5173/?cargo=GOVERNADOR`, sem a página recarregar.
- Aperte **F5**: o filtro continua aplicado e o select continua marcado.
- Filtre por **SENADOR** e depois clique em **voltar** no navegador: volta para governador, e o formulário acompanha (graças ao `useEffect` da Peça 12.2).
- Cole na barra de endereço `http://localhost:5173/?cargo=DEPUTADO+FEDERAL&texto=ana` e aperte Enter: a página abre já filtrada.
- **Limpar** deixa a URL só com `http://localhost:5173/`.

---

## Peça 14 — Deploy na Vercel

Este projeto é um site **estático** (não tem servidor nem variáveis de ambiente).

1. Suba o projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório (preset **Vite**) e em **Deploy**. Não há variáveis para configurar.

> ⚠️ **E as fotos?** Lembra que colocamos `public/images/` no `.gitignore`? Então, por padrão, o deploy sobe **sem fotos** (a Vercel faz o build a partir do GitHub, onde a pasta não existe). Os cards mostram "Sem foto", e o resto funciona. Para publicar com as fotos, apague a linha `public/images/` do `.gitignore` e faça o commit da pasta `public/images/candidatos/` (cerca de 10 MB).

> 🤔 **O plugin funciona na Vercel?** Sim. O `vite.config.js` roda durante o `npm run build`, no servidor de build da Vercel: ele lê a pasta de fotos que estiver lá e "congela" a lista dentro do JavaScript gerado.

### ✅ Checkpoint 14

Abra `https://seu-projeto.vercel.app/?cargo=GOVERNADOR`: a página abre já filtrada por governador. 🎉

---

## 🧪 Teste final / checklist

- [ ] A página mostra "Carregando candidatos..." e depois a contagem e a grade.
- [ ] Os nomes aparecem **com acentos corretos** (nada de `�`).
- [ ] Os candidatos estão em ordem alfabética pelo nome de urna.
- [ ] As fotos oficiais aparecem; quem não tem foto mostra a `sem-foto.jpg`.
- [ ] Sem o `images.zip` descompactado, os cards mostram "Sem foto" e nada quebra.
- [ ] Titulares e suplentes de Senador da mesma pessoa compartilham a foto.
- [ ] Campos `#NULO`/`#NE` não aparecem nos cards; idades inválidas também não.
- [ ] Os selects de cargo e partido têm as opções do CSV, sem repetidos.
- [ ] O filtro só é aplicado ao clicar em **Filtrar**.
- [ ] A busca encontra por nome civil, nome de urna e número.
- [ ] Combinações sem resultado mostram "Nenhum candidato encontrado com esses filtros."
- [ ] Os filtros aparecem na URL, sobrevivem ao F5 e funcionam com voltar/avançar.
- [ ] **Limpar** limpa a URL e o formulário.
- [ ] A grade se adapta à largura da tela.
- [ ] `npm run build` termina sem erros.

---

## 🚀 Desafios para ir além

1. **Filtro por gênero ou escolaridade:** os campos `genero` e `grauInstrucao` já estão no modelo. Adicione um novo `<select>` e inclua o nome em `NOMES_FILTROS` (repare como o hook já funciona para qualquer lista de nomes).
2. **Busca sem acento:** faça "jose" encontrar "JOSÉ". Dica: `texto.normalize("NFD").replace(/[̀-ͯ]/g, "")` dentro do `normalizar`.
3. **Paginação:** em vez de desenhar os ~1.800 cards de uma vez, mostre 60 e um botão "Carregar mais".
4. **Ordenação:** adicione um select "Ordenar por: nome / idade / número" (crie uma cópia do array antes de ordenar com `[...lista].sort(...)`).
5. **Gráfico de partidos:** mostre quantos candidatos cada partido tem no filtro atual, com barras feitas só com CSS (`width: X%`).
6. **Detalhes em modal:** ao clicar num card, abra uma janela com a foto grande e todos os campos.

---

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
| --- | --- |
| **Componente** | Função que devolve um pedaço de tela (JSX); a peça de LEGO do React. |
| **Props** | Dados (e funções) que um componente recebe de quem o usa. |
| **Fragment (`<>...</>`)** | Agrupa elementos sem criar uma `<div>` extra. |
| **Estado (`useState`)** | Valor que, ao mudar, faz o React redesenhar o componente. |
| **`useEffect`** | Roda código depois do desenho e quando as dependências mudam; pode devolver uma limpeza. |
| **`useMemo`** | Guarda o resultado de uma conta e só refaz quando as dependências mudam. |
| **`useCallback`** | Guarda uma função para que ela seja a mesma entre os desenhos. |
| **Hook próprio** | Função `useAlgo` que empacota lógica com hooks para reaproveitar. |
| **Campo controlado** | Input cujo valor vem do estado e é atualizado pelo `onChange`. |
| **`key`** | Identificador único de cada item de uma lista no React. |
| **Promise** | "Senha" de um resultado que chega no futuro; usada com `await` ou `.then`. |
| **Charset** | O "dicionário" que traduz bytes em letras (UTF-8, ISO-8859-1...). |
| **CSV** | Arquivo de texto com uma linha por registro e colunas separadas por um caractere. |
| **Getter** | Propriedade calculada na hora (`get idade() {...}`), lida sem parênteses. |
| **`Set` / `Map`** | Coleção sem repetidos / dicionário chave → valor, ambos com busca rápida. |
| **`public/`** | Pasta do Vite cujos arquivos são servidos como estão, na raiz do site. |
| **Módulo virtual** | `import` cujo conteúdo é gerado por um plugin, sem arquivo no disco. |
| **`pushState` / `popstate`** | Mudar a URL sem recarregar / ser avisado do voltar e avançar. |

Documentação oficial:

- React: [react.dev/learn](https://react.dev/learn) · [useState](https://react.dev/reference/react/useState) · [useEffect](https://react.dev/reference/react/useEffect) · [useMemo](https://react.dev/reference/react/useMemo) · [useCallback](https://react.dev/reference/react/useCallback) · [Hooks próprios](https://react.dev/learn/reusing-logic-with-custom-hooks)
- Vite: [vite.dev/guide](https://vite.dev/guide/) · [Pasta public](https://vite.dev/guide/assets#the-public-directory) · [Plugins e módulos virtuais](https://vite.dev/guide/api-plugin#virtual-modules-convention)
- Papa Parse: [papaparse.com/docs](https://www.papaparse.com/docs)
- Dados Abertos do TSE: [Candidatos 2026](https://dadosabertos.tse.jus.br/dataset/candidatos-2026)
- MDN: [Fetch API](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API) · [TextDecoder](https://developer.mozilla.org/pt-BR/docs/Web/API/TextDecoder) · [URLSearchParams](https://developer.mozilla.org/pt-BR/docs/Web/API/URLSearchParams) · [History.pushState](https://developer.mozilla.org/pt-BR/docs/Web/API/History/pushState) · [CSS Grid](https://developer.mozilla.org/pt-BR/docs/Web/CSS/CSS_grid_layout)
- Vercel: [Deploy de projetos Vite](https://vercel.com/docs/frameworks/vite)
