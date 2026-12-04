# 🧱 Tutorial: construindo a Pokédex passo a passo

> Você vai construir, do zero e peça por peça, uma Pokédex interativa com os 151 Pokémon de Kanto: pesquisa, filtro por tipo, ordenação, detalhes animados, treinadores, tema claro/escuro, dois "visuais" do aparelho e favoritos salvos num banco de dados de verdade (Supabase).

Este tutorial é como uma caixa de LEGO: cada **Peça** é um bloquinho pequeno. Você encaixa um, confere se ficou firme (o **✅ Checkpoint**) e só então passa para o próximo. No fim, o que você montou é exatamente o projeto que está nesta pasta.

> 💡 **Dica de ouro:** digite o código em vez de copiar e colar. Parece mais lento, mas é assim que os dedos e o cérebro aprendem. Quando algo der errado, compare com o arquivo final no repositório.

---

## 🎯 O que você vai aprender

- Criar um projeto **React** com **Vite** e entender cada arquivo gerado.
- Pensar em **componentes** (peças reutilizáveis) e passar informação entre eles com **props**.
- Guardar informação que muda com **estado** (`useState`) e reagir a mudanças com **efeitos** (`useEffect`).
- Calcular dados derivados com `useMemo` e estabilizar funções com `useCallback`.
- Criar seus próprios **hooks** (`useFavoritos`, `usePokedexFilters`, `useTheme`...).
- Organizar o código em camadas: **model → service → repository → componentes**.
- Ler um arquivo **JSON** local e montar imagens a partir de URLs públicas (PokéAPI).
- Usar **variáveis de ambiente** e falar com um banco **PostgreSQL** no **Supabase**, com segurança (RLS + funções SQL).
- Cuidar de **acessibilidade** (teclado, foco, `aria-*`) e de **temas** (claro/escuro).
- Publicar o site na **Vercel**.

## 🧰 Pré-requisitos

| O quê | Por quê | Como obter |
|---|---|---|
| **Node.js 20.19+** (ou 22.12+) | O Vite 8 exige essa versão | [nodejs.org](https://nodejs.org/) – baixe a versão LTS. Confira com `node -v` |
| Um editor (VS Code) | Para escrever o código | [code.visualstudio.com](https://code.visualstudio.com/) |
| Conhecimento básico de HTML, CSS e JavaScript | O tutorial assume que você sabe o que é uma função, um array e uma classe CSS | — |
| Conta no **Supabase** (grátis) | Só na Peça 12, para os favoritos | [supabase.com](https://supabase.com/) – dá para entrar com o GitHub |
| Conta na **Vercel** (grátis) | Só na Peça 15, para publicar | [vercel.com](https://vercel.com/) |
| O arquivo `pokedex-data.json` | São os dados dos 151 Pokémon e dos treinadores | Está neste repositório em `src/data/pokedex-data.json` (fornecido na Atividade 03) |

> 🧘 A Pokédex funciona **sem** o Supabase. Você só precisa dele para os favoritos, lá no final.

---

## 🗺️ Mapa das peças

Esta é a ordem em que você vai encaixar as peças:

```
Peça 1  – Projeto Vite do zero (limpeza do template)
Peça 2  – Os dados: pokedex-data.json + utilitários de texto
Peça 3  – Os modelos: PokemonType, Pokemon, Trainer (+ appConfig)
Peça 4  – O service: pokedexService (buscar, filtrar, ordenar)
Peça 5  – Primeiros componentes visuais: Icon, TypeBadge, PokemonImage, StatBar
Peça 6  – A lista: PokemonCard + PokemonList
Peça 7  – Pesquisa, ordenação e filtro: usePokedexFilters + SearchBar + SortControl + TypeFilter + EmptyState
Peça 8  – Abas e treinadores: ScreenTabs + TrainerList + TrainerCard + TrainerAvatar
Peça 9  – Detalhes do Pokémon: PokemonDetails + PokemonArt + ClassicPokedex
Peça 10 – O aparelho: DeviceShell
Peça 11 – Tema claro/escuro e visual Clássico/Holo: useTheme, useSkin, storage, aparencia
Peça 12 – Favoritos no Supabase: SQL, cliente, repository, service, useFavoritos, FavoriteButton, StatusBar
Peça 13 – A capa: PokedexCover (Pokédex fechada que abre)
Peça 14 – Sortear um Pokémon
Peça 15 – Deploy na Vercel
```

E esta é a árvore de pastas a que você vai chegar (sem `node_modules`):

```
Pokedex/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── supabase_favorites.sql
├── public/                      (favicons)
└── src/
    ├── main.jsx
    ├── App.jsx / App.css / index.css
    ├── assets/images/           (pokedex-aberta.webp, pokedex-fechada.webp, pokedex-classica.webp,
    │                             holo-fundo.webp, holo-tela.webp, sem-imagem.svg)
    ├── config/      appConfig.js, supabaseClient.js
    ├── data/        pokedex-data.json, animacoes.json
    ├── model/       Pokemon.js, PokemonType.js, Trainer.js
    ├── repository/  favoriteRepository.js
    ├── services/    pokedexService.js, favoriteService.js
    ├── hooks/       useFavoritos.js, usePokedexFilters.js, useReducedMotion.js, useSkin.js, useTheme.js
    ├── utils/       aparencia.js, storage.js, text.js
    └── components/
        ├── ClassicPokedex/  DeviceShell/  EmptyState/  FavoriteButton/  Icon/
        ├── PokedexCover/    PokemonArt/   PokemonCard/ PokemonDetails/  PokemonImage/
        ├── PokemonList/     ScreenTabs/   SearchBar/   SortControl/     StatBar/
        └── StatusBar/       TrainerAvatar/ TrainerList/ TypeBadge/      TypeFilter/
```

> 🤔 **Por que tantas pastas?** Cada pasta tem **um papel**. Os componentes só desenham a tela; os services sabem as regras; o repository sabe falar com o banco. Quando der um bug no favorito, você sabe onde procurar. É a mesma ideia de separar as peças de LEGO por cor antes de montar.

---

## Peça 1 — Criando o projeto do zero

### 1.1 Gerando o esqueleto com o Vite

O **Vite** é uma ferramenta que cria e roda projetos front-end muito rápido. Ele cuida de transformar o JSX (o "HTML dentro do JavaScript" do React) em JavaScript que o navegador entende.

Abra o terminal na pasta onde quer criar o projeto:

```bash
npm create vite@latest Pokedex -- --template react
cd Pokedex
npm install
npm run dev
```

- `npm create vite@latest` baixa o gerador de projetos do Vite.
- `--template react` escolhe o modelo React com JavaScript (sem TypeScript).
- `npm install` baixa as dependências listadas no `package.json` para a pasta `node_modules`.
- `npm run dev` liga o **servidor de desenvolvimento**.

✅ **Checkpoint:** abra `http://localhost:5173`. Você deve ver a página padrão do Vite + React com um contador.

### 1.2 Limpando o template

O template vem com exemplos que não vamos usar. Apague:

- `src/assets/react.svg` e `public/vite.svg`
- todo o conteúdo de `src/App.css` e `src/index.css` (deixe os arquivos vazios)

Agora deixe o `src/main.jsx` assim:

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

- `createRoot(...)` pega a `<div id="root">` do `index.html` e diz ao React: "a partir daqui, quem manda é você".
- `<StrictMode>` é um modo de desenvolvimento que roda alguns códigos duas vezes de propósito para revelar bugs. Ele não aparece no site publicado.

E o `src/App.jsx`, por enquanto:

```jsx
export default function App() {
  return <h1>Pokédex</h1>;
}
```

> 📘 **Conceito: componente.** Um componente React é **uma função que devolve o que deve aparecer na tela** (JSX). O nome começa com letra maiúscula (`App`, `PokemonCard`). Você usa um componente como se fosse uma tag HTML: `<App />`.

### 1.3 Conferindo as dependências e o lint

Abra o `package.json`. O projeto final usa estes pacotes:

```json
"dependencies": {
  "@supabase/supabase-js": "^2.118.0",
  "react": "^19.3.1",
  "react-dom": "^19.3.1"
},
"devDependencies": {
  "@types/react": "^19.3.0",
  "@types/react-dom": "^19.3.0",
  "@vitejs/plugin-react": "^6.1.2",
  "oxlint": "^1.88.0",
  "vite": "^8.3.4"
}
```

| Pacote | Para que serve |
|---|---|
| `react` | A biblioteca que cria componentes e controla o estado |
| `react-dom` | Liga o React ao DOM do navegador (`createRoot`) |
| `@supabase/supabase-js` | Cliente oficial do Supabase (só será usado na Peça 12 – instale agora ou depois) |
| `vite` | Servidor de desenvolvimento e empacotador do build |
| `@vitejs/plugin-react` | Ensina o Vite a entender JSX e atualizar a tela sem recarregar |
| `oxlint` | "Revisor" automático que aponta erros comuns no código (`npm run lint`) |
| `@types/react*` | Dicas de autocompletar no editor |

Se o seu template veio com ESLint em vez de oxlint, troque:

```bash
npm install @supabase/supabase-js
npm install -D oxlint
```

E no `package.json`, deixe os scripts assim:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "oxlint",
  "preview": "vite preview"
}
```

### 1.4 O `vite.config.js`

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  base: "./",
});
```

> 🤔 **Por que `base: "./"`?** Por padrão o Vite gera links absolutos (`/assets/...`). Com `"./"` os links ficam relativos, e o mesmo build funciona tanto na raiz de um domínio (Vercel) quanto numa subpasta (GitHub Pages, `seu-usuario.github.io/pokedex/`).

### 1.5 O `index.html` (primeira versão)

Troque o `<head>` para usar português, o título e as fontes do Google Fonts:

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="theme-color" content="#e0434b" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Pokédex</title>

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Chakra+Petch:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- **Chakra Petch** tem cara de "tela de aparelho" (títulos, números).
- **Atkinson Hyperlegible** foi criada para ser muito fácil de ler (textos).
- Os favicons (`favicon.ico`, `favicon-32.png`...) ficam em `public/` – copie-os do repositório e adicione as tags `<link rel="icon" ...>` quando quiser.

Na Peça 11 você vai voltar aqui para adicionar um pequeno `<script>` que aplica o tema antes do React carregar.

✅ **Checkpoint:** `npm run dev` mostra apenas o título **Pokédex** numa página branca. A aba do navegador também diz "Pokédex".

---

## Peça 2 — Os dados: `pokedex-data.json` e utilitários de texto

### 2.1 O arquivo de dados

Crie a pasta `src/data/` e coloque lá o `pokedex-data.json` (copie do repositório). Ele tem três listas:

```json
{
  "types":    [ { "id": 0, "name": "Typeless" }, { "id": 1, "name": "Normal" }, ... ],
  "pokemon":  [ { "id": 1, "name": "Bulbasaur",
                  "stats": { "hp": 45, "attack": 49, "defense": 49,
                             "specialAttack": 65, "specialDefense": 65, "speed": 45 },
                  "types": [ { "id": 4, "name": "Grass" }, { "id": 8, "name": "Poison" } ] }, ... ],
  "trainers": [ { "id": 1, "name": "Ash", "badges": 9, "pokemonIds": [25, 3, 6, 9, 131, 143] }, ... ]
}
```

São **151 Pokémon** e **12 treinadores**. Repare que o treinador guarda só os **IDs** dos Pokémon, não os Pokémon inteiros – vamos "resolver" esses IDs na Peça 3.

Crie também `src/data/animacoes.json` com um array vazio:

```json
[]
```

Ele vai listar os IDs que têm vídeo próprio (opcional, Peça 9).

> 🤔 **Por que um JSON local e não uma API?** Os dados de Kanto não mudam. Com o JSON dentro do projeto, o Vite o **empacota no build**: a Pokédex abre instantaneamente e funciona até sem a PokéAPI no ar. Só as imagens vêm da internet.

### 2.2 `src/utils/text.js`

A pesquisa precisa achar "Mr. Mime" quando alguém digita "mr mime" ou "MRMIME". Para isso, deixamos os textos "comparáveis":

```js
export function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}
```

Linha por linha:

1. `String(texto ?? "")` – se vier `null`/`undefined`, vira texto vazio (o `??` é o "se for nulo, use isto").
2. `.normalize("NFD")` – separa a letra do acento: "é" vira "e" + "´".
3. `.replace(/[̀-ͯ]/g, "")` – apaga os acentos soltos.
4. `.toLowerCase()` – tudo minúsculo.
5. `.replace(/[^a-z0-9]/g, "")` – remove tudo que não é letra ou número (pontos, espaços, apóstrofos).

Resultado: `"Mr. Mime"` → `"mrmime"`, `"Farfetch'd"` → `"farfetchd"`.

No mesmo arquivo, a função que formata o número:

```js
/** 25 -> "#025" */
export function formatarNumero(id) {
  return `#${String(id).padStart(3, "0")}`;
}
```

`padStart(3, "0")` completa com zeros à esquerda até ter 3 dígitos.

✅ **Checkpoint:** no `App.jsx`, importe e teste rapidamente:

```jsx
import { normalizar, formatarNumero } from "./utils/text";
console.log(normalizar("Mr. Mime"), formatarNumero(25)); // "mrmime" "#025"
```

Abra o console do navegador (F12) e confira. Depois apague o teste.

---

## Peça 3 — Os modelos: `PokemonType`, `Pokemon` e `Trainer`

O JSON é "cru". Antes de mostrar na tela, queremos enriquecer cada Pokémon: nome do tipo em português, cor do tipo, número formatado, URLs das imagens, soma dos atributos... Isso é papel do **model**.

### 3.1 `src/config/appConfig.js` – as configurações

Comece com as constantes e as URLs das imagens:

```js
export const TOTAL_POKEMON = 151;
export const STAT_MAX = 255;

const SPRITES_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export const spriteUrl = (id) => `${SPRITES_BASE}/${id}.png`;
export const artworkUrl = (id) => `${SPRITES_BASE}/other/official-artwork/${id}.png`;
export const animatedUrl = (id) => `${SPRITES_BASE}/other/showdown/${id}.gif`;
export const animationVideoUrl = (id) => `${import.meta.env.BASE_URL}animations/${id}.webm`;
```

- `STAT_MAX = 255` é o maior valor possível de um atributo; as barras usam essa escala.
- As imagens ficam no repositório público **PokeAPI/sprites** no GitHub. Em vez de chamar a API 151 vezes, montamos a URL direto pelo ID.
- `import.meta.env.BASE_URL` é o `base` do `vite.config.js` (`"./"`).

> 🤔 **Por que não chamar `https://pokeapi.co/api/v2/pokemon/25`?** Daria certo, mas seriam 151 requisições só para descobrir a URL de uma imagem que segue sempre o mesmo padrão. Montar a URL é instantâneo.

Ainda no `appConfig.js`, as imagens dos treinadores (vêm do Pokémon Showdown). Cada treinador tem uma **lista** de nomes de arquivo em ordem de preferência – se o primeiro não existir, tentamos o próximo:

```js
const TRAINER_SPRITES_BASE = "https://play.pokemonshowdown.com/sprites/trainers";
export const trainerSpriteUrl = (nome) => `${TRAINER_SPRITES_BASE}/${nome}.png`;

export const TRAINER_SPRITES = {
  ash: ["ash", "ash-capbackward", "red"],
  brock: ["brock", "brock-gen3", "brock-gen1"],
  misty: ["misty", "misty-gen3", "misty-gen1"],
  // ... "lt. surge", erika, koga, sabrina, blaine, giovanni ...
  gary: ["blue", "blue-gen3", "blue-gen1"], // o Gary é o "Blue" dos jogos
  "team rocket": ["teamrocket", "rocketgrunt", "rocketgrunt-gen3"],
  lance: ["lance", "lance-gen3", "lance-gen1"],
};

export function trainerSpriteUrls(nomeTreinador) {
  const chave = String(nomeTreinador).trim().toLowerCase();
  const nomes = TRAINER_SPRITES[chave] ?? [chave.replace(/[^a-z0-9]/g, "")];
  return nomes.filter(Boolean).map(trainerSpriteUrl);
}
```

(Consulte o arquivo final para a lista completa dos 12 treinadores.)

Por fim, as chaves do `localStorage` e os dois visuais do aparelho (usados nas Peças 11 e 12):

```js
export const STORAGE_KEYS = {
  ownerToken: "pokedex:owner-token",
  theme: "pokedex:theme",
  skin: "pokedex:skin",
};

export const SKINS = [
  { id: "classico", label: "Clássico" },
  { id: "holo", label: "Holo" },
];
```

### 3.2 `src/model/PokemonType.js` – tipos com nome e cor

```js
export const TYPELESS = { id: 0, name: "Typeless" };

const TIPOS = {
  Typeless: { label: "Sem tipo", color: "#8E9AA0" },
  Normal: { label: "Normal", color: "#A8A77A" },
  Fire: { label: "Fogo", color: "#EE8130" },
  Water: { label: "Água", color: "#6390F0" },
  Grass: { label: "Planta", color: "#7AC74C" },
  // ... Electric, Ice, Fighting, Poison, Ground, Flying, Psychic,
  //     Bug, Rock, Ghost, Dark, Dragon, Steel (veja o arquivo final)
};
```

Um detalhe caprichado: o texto do selo precisa ser legível sobre a cor do tipo. Amarelo-elétrico pede texto escuro; roxo-fantasma pede texto branco. Calculamos isso com a fórmula de **luminância** da WCAG (a norma de acessibilidade da web):

```js
function luminancia(hex) {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const TINTA_CLARA = "#FFFFFF";
const TINTA_ESCURA = "#1A1408";

function tintaPara(hex) {
  const l = luminancia(hex);
  const contrasteBranco = 1.05 / (l + 0.05);
  const contrasteEscuro = (l + 0.05) / (luminancia(TINTA_ESCURA) + 0.05);
  return contrasteBranco >= contrasteEscuro ? TINTA_CLARA : TINTA_ESCURA;
}
```

Não precisa decorar a fórmula: a ideia é "qual das duas tintas contrasta mais com o fundo? Use essa".

E a "fábrica" que transforma o tipo do JSON no tipo da tela:

```js
/** { id, name } do JSON -> { id, name, label, color, ink } */
export function createPokemonType({ id, name }) {
  const info = TIPOS[name] ?? { label: name, color: TIPOS.Typeless.color };
  return { id, name, label: info.label, color: info.color, ink: tintaPara(info.color) };
}
```

### 3.3 `src/model/Pokemon.js`

Primeiro, a lista dos seis atributos na ordem em que aparecem na tela (vai ser usada em vários lugares):

```js
import { animatedUrl, artworkUrl, spriteUrl } from "../config/appConfig";
import { formatarNumero, normalizar } from "../utils/text";
import { createPokemonType, TYPELESS } from "./PokemonType";

export const STATS = [
  { key: "hp", label: "HP", short: "HP" },
  { key: "attack", label: "Ataque", short: "Atq" },
  { key: "defense", label: "Defesa", short: "Def" },
  { key: "specialAttack", label: "Ataque Especial", short: "AtE" },
  { key: "specialDefense", label: "Defesa Especial", short: "DfE" },
  { key: "speed", label: "Velocidade", short: "Vel" },
];
```

Depois, a fábrica do Pokémon:

```js
export function createPokemon(raw) {
  const tipos = raw.types?.length ? raw.types : [TYPELESS];
  const stats = Object.fromEntries(STATS.map(({ key }) => [key, Number(raw.stats?.[key] ?? 0)]));

  return Object.freeze({
    id: raw.id,
    name: raw.name,
    number: formatarNumero(raw.id),
    searchName: normalizar(raw.name),
    types: tipos.map(createPokemonType),
    stats,
    total: Object.values(stats).reduce((soma, valor) => soma + valor, 0),
    sprite: spriteUrl(raw.id),
    artwork: artworkUrl(raw.id),
    animated: animatedUrl(raw.id),
  });
}
```

- O **Mew (#151)** vem sem tipo no JSON, então recebe `Typeless` ("Sem tipo").
- `Object.fromEntries` monta um objeto `{ hp: 45, attack: 49, ... }` a partir de pares `[chave, valor]`.
- `searchName` já guarda o nome normalizado: a pesquisa não precisa normalizar 151 nomes a cada tecla.
- `reduce` soma todos os atributos (o "Total").
- `Object.freeze` deixa o objeto **imutável**. Em React isso é ótimo: ninguém altera um Pokémon "sem querer".

### 3.4 `src/model/Trainer.js`

```js
import { trainerSpriteUrls } from "../config/appConfig";

export function createTrainer(raw, buscarPokemon) {
  return Object.freeze({
    id: raw.id,
    name: raw.name,
    sprites: trainerSpriteUrls(raw.name),
    badges: Number(raw.badges ?? 0),
    pokemonIds: [...raw.pokemonIds],
    pokemon: raw.pokemonIds.map(buscarPokemon).filter(Boolean),
  });
}
```

A função recebe `buscarPokemon` como parâmetro: o model não precisa saber **onde** os Pokémon estão guardados, só como pedir um pelo ID. Repare que `pokemonIds` pode repetir (o Koga tem três Venonat) – a ordem é mantida.

✅ **Checkpoint:** no `App.jsx`, teste:

```jsx
import dados from "./data/pokedex-data.json";
import { createPokemon } from "./model/Pokemon";
console.log(createPokemon(dados.pokemon[24]));
```

No console deve aparecer o Pikachu com `number: "#025"`, `types[0].label: "Elétrico"` e `total: 300`. Depois apague o teste.

---

## Peça 4 — O service: `pokedexService.js`

O **service** é a camada das **regras**: "me dê todos os Pokémon", "filtre por tipo", "ordene por ataque". Os componentes só pedem; quem sabe fazer é o service.

### 4.1 Preparando os dados uma vez só

Crie `src/services/pokedexService.js`:

```js
import dados from "../data/pokedex-data.json";
import { createPokemon, STATS } from "../model/Pokemon";
import { createPokemonType } from "../model/PokemonType";
import { createTrainer } from "../model/Trainer";
import { normalizar } from "../utils/text";

const POKEMON = dados.pokemon.map(createPokemon).sort((a, b) => a.id - b.id);
const POR_ID = new Map(POKEMON.map((p) => [p.id, p]));
const TREINADORES = dados.trainers.map((t) => createTrainer(t, (id) => POR_ID.get(id)));
```

- Essas três constantes são calculadas **uma única vez**, quando o arquivo é importado.
- `POR_ID` é um `Map`: buscar um Pokémon pelo ID vira instantâneo (em vez de percorrer a lista toda com `find`).

> 🤔 **Por que `import dados from "...json"` funciona?** O Vite entende JSON como módulo. No build, o conteúdo vai junto do JavaScript.

### 4.2 Funções de leitura

```js
export function getAllPokemon() { return POKEMON; }
export function getPokemonById(id) { return POR_ID.get(Number(id)) ?? null; }
export function getTrainers() { return TREINADORES; }

/** Treinadores que têm este Pokémon no time. */
export function getTrainersOf(pokemonId) {
  return TREINADORES.filter((t) => t.pokemonIds.includes(pokemonId));
}
```

Os tipos para o filtro: só os que aparecem em algum Pokémon, na ordem do JSON:

```js
export function getAvailableTypes() {
  const usados = new Set(POKEMON.flatMap((p) => p.types.map((t) => t.name)));
  return dados.types.filter((t) => usados.has(t.name)).map(createPokemonType);
}

/** Quantos Pokémon da lista têm cada tipo: Map("Fire" -> 12). */
export function countByType(lista) {
  const contagem = new Map();
  for (const pokemon of lista) {
    for (const tipo of pokemon.types) {
      contagem.set(tipo.name, (contagem.get(tipo.name) ?? 0) + 1);
    }
  }
  return contagem;
}
```

### 4.3 Pesquisa e filtro

A pesquisa aceita nome **ou** número ("25", "#25", "025"):

```js
const ID_REGEX = /^#?\s*0*(\d{1,3})$/;

export function filterPokemon(lista, { busca = "", tipo = null } = {}) {
  const texto = busca.trim();
  const numero = texto.match(ID_REGEX);
  const nome = normalizar(texto);

  return lista.filter((pokemon) => {
    if (tipo && !pokemon.types.some((t) => t.name === tipo)) return false;
    if (!texto) return true;
    if (numero) return pokemon.id === Number(numero[1]);
    return nome !== "" && pokemon.searchName.includes(nome);
  });
}
```

A expressão regular `^#?\s*0*(\d{1,3})$` lê-se assim: "talvez um `#`, talvez espaços, zeros à esquerda, e então de 1 a 3 dígitos (que guardamos)".

### 4.4 Ordenação

```js
export const SORT_OPTIONS = [
  { value: "id", label: "Número", direcaoPadrao: "asc" },
  { value: "name", label: "Nome", direcaoPadrao: "asc" },
  ...STATS.map((s) => ({ value: s.key, label: s.label, direcaoPadrao: "desc" })),
  { value: "total", label: "Total de atributos", direcaoPadrao: "desc" },
];

const comparadorNome = new Intl.Collator("pt-BR", { sensitivity: "base" });

function valorDe(pokemon, campo) {
  if (campo === "id") return pokemon.id;
  if (campo === "total") return pokemon.total;
  return pokemon.stats[campo] ?? 0;
}

export function sortPokemon(lista, { campo = "id", direcao = "asc" } = {}) {
  const sinal = direcao === "desc" ? -1 : 1;
  return [...lista].sort((a, b) => {
    const diferenca =
      campo === "name"
        ? comparadorNome.compare(a.name, b.name)
        : valorDe(a, campo) - valorDe(b, campo);
    return diferenca !== 0 ? diferenca * sinal : a.id - b.id;
  });
}
```

> ⚠️ **Erro comum:** `lista.sort(...)` **altera** o array original! Por isso copiamos antes com `[...lista]`. Em React, nunca altere os dados diretamente – sempre crie uma cópia nova.

> 🤔 **Por que `direcaoPadrao`?** Quem ordena por "Ataque" quer ver os mais fortes primeiro (decrescente). Quem ordena por "Nome" quer A→Z (crescente). Cada opção já sabe sua direção natural.

`Intl.Collator("pt-BR")` compara textos do jeito que um brasileiro espera (sem se confundir com maiúsculas).

### 4.5 Funções para os detalhes

```js
/** Posição de um atributo entre os 151 (1 = o maior). Empates dividem a posição. */
export function getStatRank(pokemon, campo) {
  const valor = valorDe(pokemon, campo);
  return POKEMON.filter((p) => valorDe(p, campo) > valor).length + 1;
}

/** O melhor atributo do Pokémon e a posição dele entre os 151. */
export function getBestStat(pokemon) {
  const melhor = STATS.reduce((a, b) => (pokemon.stats[b.key] > pokemon.stats[a.key] ? b : a));
  return { ...melhor, valor: pokemon.stats[melhor.key], posicao: getStatRank(pokemon, melhor.key) };
}

/** Outros Pokémon com o mesmo tipo principal, em ordem de número. */
export function getSameTypePokemon(pokemon) {
  const tipo = pokemon.types[0].name;
  return POKEMON.filter((p) => p.id !== pokemon.id && p.types.some((t) => t.name === tipo));
}
```

✅ **Checkpoint:** teste no `App.jsx`:

```jsx
import { getAllPokemon, filterPokemon } from "./services/pokedexService";
console.log(getAllPokemon().length);                              // 151
console.log(filterPokemon(getAllPokemon(), { busca: "char" }).map((p) => p.name));
// ["Charmander", "Charmeleon", "Charizard"]
```

---

## Peça 5 — Primeiros componentes visuais

Agora começa a parte React de verdade. Cada componente fica numa pasta com seu `.jsx` e seu `.css`.

### 5.1 Os estilos globais (`src/index.css`)

O `index.css` define os **tokens de cor** (variáveis CSS) que todo o projeto usa. Um trecho:

```css
:root {
  --font-display: "Chakra Petch", "Segoe UI", system-ui, sans-serif;
  --font-body: "Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif;

  --shell: #e0434b;        /* vermelho da carcaça */
  --accent: #f2b705;       /* amarelo-mostarda */

  --screen-bg: #edf2ee;    /* fundo da tela */
  --screen-panel: #ffffff;
  --screen-ink: #15232a;   /* cor do texto */
  --screen-muted: #56666c;
  --screen-line: #cad5d1;
  --screen-track: #dce4e1; /* trilho das barras */
  --screen-accent: #c62832;
  /* ... */
}
```

Ele também tem: reset (`box-sizing: border-box`), o `body`, a classe `.is-pixelated` (`image-rendering: pixelated` para os sprites não borrarem), a classe `.visually-hidden` (texto só para leitores de tela), os botões `.screen-button` e o bloco `@media (prefers-reduced-motion: reduce)`. Copie o arquivo final do repositório – os blocos `:root[data-theme="dark"]` e `:root[data-skin="holo"]` serão explicados na Peça 11.

> 🤔 **Por que variáveis CSS?** Para trocar o tema inteiro, basta redefinir as variáveis. Nenhum componente precisa saber se está claro ou escuro.

### 5.2 `Icon` – ícones SVG sem biblioteca

`src/components/Icon/Icon.jsx` guarda os desenhos num objeto e escolhe pelo nome:

```jsx
const PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  star: <path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  // dice, sun, moon, power, palette, chevronLeft, chevronRight, arrowUp, arrowDown, signal...
};

export default function Icon({ name, filled = false, className = "", size = 20 }) {
  return (
    <svg
      className={`icon ${filled ? "icon--filled" : ""} ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
```

> 📘 **Conceito: props.** As **props** são os "parâmetros" de um componente. Quando você escreve `<Icon name="star" size={22} filled />`, o React chama `Icon({ name: "star", size: 22, filled: true })`. A sintaxe `{ name, filled = false }` é desestruturação com valor padrão.

- `<>...</>` é um **Fragment**: agrupa vários elementos sem criar uma tag extra.
- `currentColor` faz o ícone usar a cor do texto ao redor.
- `aria-hidden="true"`: o ícone é decorativo; quem usa o ícone coloca o texto no botão.
- Em JSX, atributos com hífen viram camelCase: `stroke-width` → `strokeWidth`.

### 5.3 `TypeBadge` – o selo do tipo

```jsx
import "./TypeBadge.css";

export default function TypeBadge({ type, size = "md" }) {
  return (
    <span
      className={`type-badge type-badge--${size}`}
      style={{ "--type-color": type.color, "--type-ink": type.ink }}
      title={type.name}
    >
      {type.label}
    </span>
  );
}
```

O truque do projeto inteiro está aqui: o React passa a cor como **variável CSS** pelo `style`, e o CSS usa:

```css
.type-badge {
  background: var(--type-color);
  color: var(--type-ink);
  /* ... */
}
```

> 🤔 **Por que não `style={{ background: type.color }}`?** Funcionaria, mas com a variável o CSS continua no controle (bordas, hover, tema escuro) e o JSX só informa "qual é a cor".

### 5.4 `PokemonImage` – imagem com plano B

Imagens da internet podem falhar. Este componente mostra `sem-imagem.svg` (copie para `src/assets/images/`) quando isso acontece:

```jsx
import { useState } from "react";
import semImagem from "../../assets/images/sem-imagem.svg";

export default function PokemonImage({ src, alt, className = "", pixelated = false, eager = false, size }) {
  const [srcComErro, setSrcComErro] = useState(null);
  const falhou = srcComErro === src;

  return (
    <img
      className={`${className} ${pixelated && !falhou ? "is-pixelated" : ""}`.trim()}
      src={falhou ? semImagem : src}
      alt={alt}
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable="false"
      onError={() => {
        if (!falhou) setSrcComErro(src);
      }}
    />
  );
}
```

> 📘 **Conceito: estado (`useState`).** Estado é a **memória** de um componente. `const [valor, setValor] = useState(inicial)` devolve o valor atual e uma função para trocá-lo. Quando você chama `setValor(...)`, o React **desenha o componente de novo** com o valor novo. Uma variável comum (`let x`) não faria a tela atualizar.

- Guardamos **qual** `src` falhou, e não um simples `true/false`. Assim, se o componente for reaproveitado para outro Pokémon, a imagem nova é tentada normalmente.
- `loading="lazy"` só baixa a imagem quando ela está perto de aparecer – essencial numa lista de 151.

### 5.5 `StatBar` – a barra de atributo

```jsx
import { STAT_MAX } from "../../config/appConfig";
import "./StatBar.css";

export default function StatBar({ label, shortLabel, value, color, variant = "full", max = STAT_MAX }) {
  const porcentagem = Math.min(100, Math.round((value / max) * 100));

  return (
    <span className={`stat stat--${variant}`} style={{ "--stat-pct": `${porcentagem}%`, "--stat-color": color }}>
      <span className="stat__label">
        {variant === "compact" ? (
          <>
            <span aria-hidden="true">{shortLabel}</span>
            <span className="visually-hidden">{label}</span>
          </>
        ) : (
          label
        )}
      </span>
      <span className="stat__value">{value}</span>
      <span className="stat__track" aria-hidden="true">
        <span className="stat__fill" />
      </span>
    </span>
  );
}
```

E no `StatBar.css`, a largura da barra vem da variável:

```css
.stat__fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: var(--stat-pct);
  background: var(--stat-color);
}
```

- `variant="compact"` (no card) mostra "Atq", mas o leitor de tela ouve "Ataque".
- O operador ternário `condição ? A : B` é o "if" dentro do JSX.

✅ **Checkpoint:** monte um teste no `App.jsx`:

```jsx
import { getPokemonById } from "./services/pokedexService";
import TypeBadge from "./components/TypeBadge/TypeBadge";
import PokemonImage from "./components/PokemonImage/PokemonImage";
import StatBar from "./components/StatBar/StatBar";

const pika = getPokemonById(25);

export default function App() {
  return (
    <div>
      <PokemonImage src={pika.sprite} alt={pika.name} pixelated size={96} />
      <h2>{pika.number} {pika.name}</h2>
      {pika.types.map((t) => <TypeBadge key={t.id} type={t} />)}
      <StatBar label="Ataque" value={pika.stats.attack} color={pika.types[0].color} />
    </div>
  );
}
```

Você deve ver o sprite do Pikachu, "#025 Pikachu", um selo amarelo "Elétrico" e uma barra de ataque.

---

## Peça 6 — A lista: `PokemonCard` e `PokemonList`

### 6.1 `PokemonCard`

Um card mostra número, nome, tipos e os seis atributos. O card inteiro é um botão que abre os detalhes:

```jsx
import { memo } from "react";
import { STATS } from "../../model/Pokemon";
import PokemonImage from "../PokemonImage/PokemonImage";
import StatBar from "../StatBar/StatBar";
import TypeBadge from "../TypeBadge/TypeBadge";
import "./PokemonCard.css";

function PokemonCard({ pokemon, onOpen }) {
  const cor = pokemon.types[0].color;

  return (
    <li className="pokemon-card" style={{ "--type-color": cor }}>
      <button type="button" className="pokemon-card__open" onClick={() => onOpen(pokemon.id)}>
        <span className="pokemon-card__window">
          <PokemonImage src={pokemon.sprite} alt="" pixelated size={96} />
        </span>

        <span className="pokemon-card__info">
          <span className="pokemon-card__number">{pokemon.number}</span>
          <span className="pokemon-card__name">{pokemon.name}</span>
          <span className="pokemon-card__types">
            {pokemon.types.map((tipo) => (
              <TypeBadge key={tipo.id} type={tipo} size="sm" />
            ))}
          </span>
        </span>

        <span className="pokemon-card__stats">
          {STATS.map((stat) => (
            <StatBar
              key={stat.key}
              variant="compact"
              label={stat.label}
              shortLabel={stat.short}
              value={pokemon.stats[stat.key]}
              color={cor}
            />
          ))}
        </span>
      </button>
      {/* a estrela de favorito entra aqui na Peça 12 */}
    </li>
  );
}

export default memo(PokemonCard);
```

> 📘 **Conceito: listas e `key`.** Para desenhar uma lista, usamos `array.map(item => <Componente key={...} />)`. A `key` é o "RG" de cada item: ajuda o React a saber qual item mudou, entrou ou saiu. Use um ID único (`pokemon.id`), nunca algo que muda.

> 🤔 **Por que `memo`?** `memo` faz o React pular o redesenho do card se as props não mudaram. Quando você favoritar um Pokémon, só aquele card é redesenhado, não os 151.

> ⚠️ **Erro comum:** colocar a estrela de favorito **dentro** do `<button>` do card. Botão dentro de botão é HTML inválido. Por isso a estrela fica ao lado, dentro do `<li>`.

No `PokemonCard.css`, crie as classes `.pokemon-card`, `.pokemon-card__open`, `__window`, `__info`, `__number`, `__name`, `__types`, `__stats` e `__favorite`. O ponto conceitual é usar `var(--type-color)` para a faixa colorida/janela do sprite. Consulte o arquivo final para os detalhes visuais.

### 6.2 `PokemonList`

```jsx
import { useCallback, useMemo } from "react";
import PokemonCard from "../PokemonCard/PokemonCard";
import "./PokemonList.css";

export default function PokemonList({ pokemons, onOpen, vazio }) {
  const ids = useMemo(() => pokemons.map((p) => p.id), [pokemons]);
  const abrir = useCallback((id) => onOpen(id, ids), [onOpen, ids]);

  if (pokemons.length === 0) return vazio;

  return (
    <ul className="pokemon-list">
      {pokemons.map((pokemon) => (
        <PokemonCard key={pokemon.id} pokemon={pokemon} onOpen={abrir} />
      ))}
    </ul>
  );
}
```

- Ao abrir um Pokémon, a lista manda junto **a ordem dos IDs que estão na tela**. Assim, os botões "Anterior/Próximo" dos detalhes seguem exatamente a lista filtrada.
- `vazio` é um elemento JSX recebido por prop – o que mostrar quando não há resultados.

> 📘 **Conceito: `useMemo` e `useCallback`.** `useMemo(() => cálculo, [dependências])` guarda o resultado de um cálculo e só refaz quando alguma dependência muda. `useCallback(fn, [deps])` é o mesmo para funções: devolve **a mesma função** entre um desenho e outro. Isso importa aqui porque o `memo` do card compara as props: se `abrir` fosse uma função nova a cada desenho, o `memo` não serviria de nada.

O CSS da lista é uma grade responsiva:

```css
.pokemon-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
```

### 6.3 Ligando no `App`

```jsx
import PokemonList from "./components/PokemonList/PokemonList";
import { getAllPokemon } from "./services/pokedexService";
import "./App.css";

const TODOS = getAllPokemon();

export default function App() {
  return (
    <main style={{ padding: 16 }}>
      <PokemonList pokemons={TODOS} onOpen={(id) => console.log("abrir", id)} vazio={null} />
    </main>
  );
}
```

`TODOS` fica **fora** do componente: os dados são estáticos e não precisam ser recalculados a cada desenho.

✅ **Checkpoint:** você deve ver uma grade com os 151 Pokémon, cada um com sprite, número, nome, tipos e seis barrinhas. Clicar num card escreve `abrir 25` no console.

---

## Peça 7 — Pesquisa, ordenação e filtro por tipo

### 7.1 O hook `usePokedexFilters`

> 📘 **Conceito: hook personalizado.** Um hook é uma função que começa com `use` e usa outros hooks dentro. Serve para **reaproveitar lógica com estado**. Em vez de encher o `App` de `useState`, criamos um hook só para os filtros.

Crie `src/hooks/usePokedexFilters.js`:

```js
import { useCallback, useMemo, useState } from "react";
import { filterPokemon, SORT_OPTIONS, sortPokemon } from "../services/pokedexService";

export default function usePokedexFilters(listaBase) {
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState(null);
  const [ordem, setOrdem] = useState({ campo: "id", direcao: "asc" });

  const resultado = useMemo(
    () => sortPokemon(filterPokemon(listaBase, { busca, tipo }), ordem),
    [listaBase, busca, tipo, ordem]
  );
```

> 🤔 **Por que `resultado` não é um `useState`?** Porque ele pode ser **calculado** a partir de outros estados. Isso se chama **estado derivado**. Guardar em `useState` criaria duas fontes da verdade que podem ficar dessincronizadas. Regra de bolso: *se dá para calcular, não guarde.*

Continue com as ações:

```js
  const ordenarPor = useCallback((campo) => {
    const opcao = SORT_OPTIONS.find((o) => o.value === campo);
    setOrdem({ campo, direcao: opcao?.direcaoPadrao ?? "asc" });
  }, []);

  const inverterDirecao = useCallback(() => {
    setOrdem((atual) => ({ ...atual, direcao: atual.direcao === "asc" ? "desc" : "asc" }));
  }, []);

  /** Clicar no tipo já selecionado tira o filtro. */
  const alternarTipo = useCallback((nome) => {
    setTipo((atual) => (atual === nome ? null : nome));
  }, []);

  const limpar = useCallback(() => {
    setBusca("");
    setTipo(null);
  }, []);

  return {
    busca, setBusca, tipo, setTipo, alternarTipo,
    ordem, ordenarPor, inverterDirecao, limpar, resultado,
    filtrando: busca.trim() !== "" || tipo !== null,
  };
}
```

> 📘 **Atualização funcional.** `setOrdem((atual) => ...)` recebe o valor **mais recente** do estado. Use essa forma sempre que o novo valor depende do antigo.

> ⚠️ **Erro comum:** fazer `ordem.direcao = "desc"; setOrdem(ordem)`. Você alterou o mesmo objeto, e o React acha que nada mudou. Sempre crie um objeto novo: `{ ...atual, direcao: ... }`.

### 7.2 `SearchBar` – componente controlado

```jsx
import { useId } from "react";
import Icon from "../Icon/Icon";
import "./SearchBar.css";

export default function SearchBar({ value, onChange }) {
  const id = useId();

  return (
    <div className="search-bar" role="search">
      <label htmlFor={id} className="visually-hidden">
        Pesquisar Pokémon por nome ou número
      </label>
      <div className="search-bar__field">
        <Icon name="search" className="search-bar__icon" />
        <input
          id={id}
          className="search-bar__input"
          type="search"
          value={value}
          placeholder="Pesquisar Pokémon..."
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          aria-describedby={`${id}-dica`}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && value) {
              e.preventDefault();
              onChange("");
            }
          }}
        />
        {value && (
          <button type="button" className="search-bar__clear" aria-label="Limpar pesquisa" onClick={() => onChange("")}>
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      <p id={`${id}-dica`} className="search-bar__hint">Nome ou número, como Bulba ou 25</p>
    </div>
  );
}
```

> 📘 **Conceito: componente controlado.** O `<input>` não guarda o texto sozinho: o valor vem da prop `value` (que vem do estado `busca`) e cada tecla chama `onChange`, que atualiza o estado. O React é a "fonte da verdade". É por isso que dá para limpar o campo com um botão.

- `useId()` gera um ID único para ligar o `<label>` ao `<input>` (acessibilidade), sem risco de repetir.
- `{value && <button>}` é renderização condicional: o "X" só aparece se houver texto.
- Em JSX, `for` vira `htmlFor` e `class` vira `className`.

### 7.3 `SortControl`

```jsx
import { useId } from "react";
import { SORT_OPTIONS } from "../../services/pokedexService";
import Icon from "../Icon/Icon";
import "./SortControl.css";

export default function SortControl({ ordem, onOrdenar, onInverter }) {
  const id = useId();
  const crescente = ordem.direcao === "asc";

  return (
    <div className="sort-control">
      <label htmlFor={id} className="sort-control__label">Ordenar por</label>
      <div className="sort-control__row">
        <select id={id} className="sort-control__select" value={ordem.campo} onChange={(e) => onOrdenar(e.target.value)}>
          {SORT_OPTIONS.map((opcao) => (
            <option key={opcao.value} value={opcao.value}>{opcao.label}</option>
          ))}
        </select>
        <button
          type="button"
          className="sort-control__direction"
          onClick={onInverter}
          aria-label={crescente ? "Ordem crescente. Inverter para decrescente" : "Ordem decrescente. Inverter para crescente"}
          title={crescente ? "Crescente" : "Decrescente"}
        >
          <Icon name={crescente ? "arrowUp" : "arrowDown"} size={18} />
        </button>
      </div>
    </div>
  );
}
```

### 7.4 `TypeFilter`

```jsx
import "./TypeFilter.css";

export default function TypeFilter({ tipos, contagem, total, selecionado, onAlternar, onLimpar }) {
  return (
    <fieldset className="type-filter">
      <legend className="type-filter__legend">Tipo</legend>
      <div className="type-filter__chips">
        <button type="button" className="type-chip type-chip--all" aria-pressed={selecionado === null} onClick={onLimpar}>
          Todos <span className="type-chip__count">{total}</span>
        </button>

        {tipos.map((tipo) => {
          const quantidade = contagem.get(tipo.name) ?? 0;
          return (
            <button
              key={tipo.id}
              type="button"
              className="type-chip"
              aria-pressed={selecionado === tipo.name}
              data-empty={quantidade === 0 || undefined}
              style={{ "--chip-color": tipo.color, "--chip-ink": tipo.ink }}
              onClick={() => onAlternar(tipo.name)}
            >
              <span className="type-chip__dot" aria-hidden="true" />
              {tipo.label}
              <span className="type-chip__count">{quantidade}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
```

- `aria-pressed` diz ao leitor de tela que o botão está "ligado". O CSS também usa: `.type-chip[aria-pressed="true"] { background: var(--chip-color); ... }`.
- `data-empty={... || undefined}`: com `undefined`, o React **não** escreve o atributo. Assim o CSS pode usar `[data-empty]` para apagar os tipos sem Pokémon.

### 7.5 `EmptyState`

```jsx
import Icon from "../Icon/Icon";
import "./EmptyState.css";

export default function EmptyState({ titulo, texto, acao, icone = "signal" }) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-state__glyph" aria-hidden="true"><Icon name={icone} size={40} /></span>
      <h2 className="empty-state__title">{titulo}</h2>
      {texto && <p className="empty-state__text">{texto}</p>}
      {acao && (
        <button type="button" className="screen-button screen-button--primary" onClick={acao.onClick}>
          {acao.label}
        </button>
      )}
    </div>
  );
}
```

Uma tela vazia boa diz **o que aconteceu** e oferece **o próximo passo**.

### 7.6 Juntando no `App`

```jsx
import { useMemo } from "react";
import EmptyState from "./components/EmptyState/EmptyState";
import PokemonList from "./components/PokemonList/PokemonList";
import SearchBar from "./components/SearchBar/SearchBar";
import SortControl from "./components/SortControl/SortControl";
import TypeFilter from "./components/TypeFilter/TypeFilter";
import usePokedexFilters from "./hooks/usePokedexFilters";
import { countByType, getAllPokemon, getAvailableTypes } from "./services/pokedexService";
import "./App.css";

const TODOS = getAllPokemon();
const TIPOS = getAvailableTypes();

export default function App() {
  const listaBase = TODOS;
  const filtros = usePokedexFilters(listaBase);
  const contagemPorTipo = useMemo(() => countByType(listaBase), [listaBase]);
  const n = filtros.resultado.length;
  const contagem = filtros.filtrando ? `${n} de ${TODOS.length} Pokémon` : `${n} Pokémon`;

  return (
    <main className="screen-content">
      <div className="toolbar">
        <SearchBar value={filtros.busca} onChange={filtros.setBusca} />
        <SortControl ordem={filtros.ordem} onOrdenar={filtros.ordenarPor} onInverter={filtros.inverterDirecao} />
        <TypeFilter
          tipos={TIPOS}
          contagem={contagemPorTipo}
          total={listaBase.length}
          selecionado={filtros.tipo}
          onAlternar={filtros.alternarTipo}
          onLimpar={() => filtros.setTipo(null)}
        />
      </div>
      <p className="result-count" aria-live="polite">{contagem}</p>
      <PokemonList
        pokemons={filtros.resultado}
        onOpen={(id) => console.log("abrir", id)}
        vazio={
          <EmptyState
            titulo="Nenhum Pokémon encontrado"
            texto="Confira a grafia ou pesquise pelo número, de 1 a 151."
            acao={{ label: "Limpar pesquisa e filtro", onClick: filtros.limpar }}
          />
        }
      />
    </main>
  );
}
```

No `App.css`, a `.toolbar` é uma grade de duas colunas (pesquisa + ordenação) com o filtro de tipo ocupando a linha inteira:

```css
.toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(210px, 280px);
  gap: 12px;
  margin-bottom: 18px;
}
.toolbar .type-filter { grid-column: 1 / -1; }
```

`aria-live="polite"` faz o leitor de tela anunciar "3 de 151 Pokémon" quando a contagem muda.

> 📘 **Conceito: "levantar o estado".** Repare que o estado `busca` não mora dentro do `SearchBar`, e sim no hook usado pelo `App`. Por quê? Porque **dois** componentes precisam dele: o `SearchBar` (para mostrar) e a `PokemonList` (para filtrar). O estado sobe até o "pai comum" e desce como props.

✅ **Checkpoint:** digite "char" → aparecem 3 Pokémon. Digite "25" → só o Pikachu. Clique em "Fogo" → só Pokémon de fogo, e a contagem diz "12 de 151 Pokémon". Ordene por "Ataque" → os mais fortes aparecem primeiro. Digite "xyz" → aparece a tela vazia com o botão "Limpar pesquisa e filtro".

---

## Peça 8 — Abas e treinadores

### 8.1 `ScreenTabs` – abas acessíveis

```jsx
import { useRef } from "react";
import "./ScreenTabs.css";

export default function ScreenTabs({ abas, ativa, onTrocar }) {
  const refs = useRef([]);

  function onKeyDown(e, indice) {
    const delta = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.key === "Home" || e.key === "End" || delta) {
      e.preventDefault();
      let proximo = indice + (delta ?? 0);
      if (e.key === "Home") proximo = 0;
      if (e.key === "End") proximo = abas.length - 1;
      proximo = (proximo + abas.length) % abas.length;
      onTrocar(abas[proximo].id);
      refs.current[proximo]?.focus();
    }
  }

  return (
    <div className="screen-tabs" role="tablist" aria-label="Seções da Pokédex">
      {abas.map((aba, indice) => {
        const selecionada = aba.id === ativa;
        return (
          <button
            key={aba.id}
            ref={(el) => (refs.current[indice] = el)}
            id={`aba-${aba.id}`}
            type="button"
            role="tab"
            className="screen-tabs__tab"
            aria-selected={selecionada}
            aria-controls={`painel-${aba.id}`}
            tabIndex={selecionada ? 0 : -1}
            onClick={() => onTrocar(aba.id)}
            onKeyDown={(e) => onKeyDown(e, indice)}
          >
            {aba.label}
            <span className="screen-tabs__count" data-fixo={aba.fixo || undefined}>{aba.count}</span>
          </button>
        );
      })}
    </div>
  );
}
```

> 📘 **Conceito: `useRef`.** Um `ref` é uma "caixinha" que guarda algo **sem** fazer a tela redesenhar quando muda. É o jeito de pegar um elemento real do DOM (para chamar `.focus()`, por exemplo). Aqui guardamos um array com os três botões.

- `(proximo + abas.length) % abas.length` faz a seta "dar a volta": da última aba vai para a primeira.
- `tabIndex={selecionada ? 0 : -1}`: só a aba ativa entra na ordem do Tab; as outras são alcançadas pelas setas (é o padrão oficial de abas da W3C).

### 8.2 `TrainerAvatar` – imagem com várias tentativas

```jsx
import { useState } from "react";
import "./TrainerAvatar.css";

export function iniciais(nome) {
  return nome.replace(/[^A-Za-zÀ-ÿ ]/g, "").split(" ").filter(Boolean)
    .map((parte) => parte[0]).join("").slice(0, 2).toUpperCase();
}

export default function TrainerAvatar({ treinador, size = "lg" }) {
  const urls = treinador.sprites ?? [];
  const [falhas, setFalhas] = useState(() => new Set());
  const atual = urls.find((url) => !falhas.has(url));

  return (
    <span className={`trainer-avatar trainer-avatar--${size}`} aria-hidden="true">
      {atual ? (
        <img
          key={atual}
          className="trainer-avatar__img is-pixelated"
          src={atual}
          alt=""
          width={80}
          height={80}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={() => setFalhas((anterior) => new Set(anterior).add(atual))}
        />
      ) : (
        <span className="trainer-avatar__monogram">{iniciais(treinador.name)}</span>
      )}
    </span>
  );
}
```

A lógica: "a imagem atual é a **primeira URL que ainda não falhou**". Cada erro adiciona a URL ao `Set` de falhas, e o React tenta a próxima. Se todas falharem, mostra as iniciais ("LS" para Lt. Surge).

> ⚠️ **Erro comum:** fazer `falhas.add(atual); setFalhas(falhas)`. É o mesmo `Set`, então o React não percebe mudança. Crie um novo: `new Set(anterior).add(atual)`.

> 🤔 **Por que `useState(() => new Set())` com uma função?** Assim o `Set` é criado só na primeira vez, e não a cada desenho (inicialização preguiçosa).

### 8.3 `TrainerCard` e `TrainerList`

O `TrainerCard` (em `src/components/TrainerList/TrainerCard.jsx`) mostra imagem, nome, insígnias e o time:

```jsx
const SLOTS_DE_INSIGNIA = 8;

function textoInsignias(quantidade) {
  if (quantidade === 0) return "Nenhuma insígnia";
  return quantidade === 1 ? "1 insígnia" : `${quantidade} insígnias`;
}

export default function TrainerCard({ treinador, destacado, onOpen }) {
  const slots = Math.max(SLOTS_DE_INSIGNIA, treinador.badges);
  const tituloId = `treinador-${treinador.id}-nome`;

  return (
    <li>
      <article
        id={`treinador-${treinador.id}`}
        className={`trainer-card ${destacado ? "is-highlighted" : ""}`.trim()}
        tabIndex={-1}
        aria-labelledby={tituloId}
      >
        <header className="trainer-card__head">
          <TrainerAvatar treinador={treinador} />
          <div className="trainer-card__title">
            <h2 id={tituloId} className="trainer-card__name">{treinador.name}</h2>
            <p className="trainer-card__meta">
              {textoInsignias(treinador.badges)}, {treinador.pokemon.length} Pokémon
            </p>
          </div>
        </header>
        {/* insígnias e time logo abaixo */}
      </article>
    </li>
  );
}
```

As insígnias são bolinhas acesas ou apagadas, criadas com `Array.from`:

```jsx
<div className="trainer-card__badges" aria-hidden="true">
  {Array.from({ length: slots }, (_, i) => (
    <span key={i} className={`badge-pip ${i < treinador.badges ? "is-on" : ""}`.trim()} />
  ))}
</div>
```

E o time, onde cada Pokémon abre os detalhes **na ordem do time**:

```jsx
<ul className="trainer-card__team" aria-label={`Time de ${treinador.name}`}>
  {treinador.pokemon.map((pokemon, indice) => (
    // O mesmo Pokémon pode aparecer mais de uma vez no time: a chave usa a posição.
    <li key={`${pokemon.id}-${indice}`}>
      <button
        type="button"
        className="team-slot"
        style={{ "--type-color": pokemon.types[0].color }}
        onClick={() => onOpen(pokemon.id, treinador.pokemonIds, indice)}
      >
        <span className="team-slot__window">
          <PokemonImage src={pokemon.sprite} alt="" pixelated size={72} />
        </span>
        <span className="team-slot__name">{pokemon.name}</span>
        <span className="team-slot__number">{pokemon.number}</span>
      </button>
    </li>
  ))}
</ul>
```

> ⚠️ **Erro comum:** usar `key={pokemon.id}` aqui. O Koga tem três Venonat: três itens com a mesma `key` geram aviso no console e bugs de renderização. Por isso a chave combina ID + posição.

O `TrainerList.jsx` desenha os cards e, quando recebe um `destaqueId`, rola até o treinador:

```jsx
import { useEffect } from "react";
import TrainerCard from "./TrainerCard";
import "./TrainerList.css";

export default function TrainerList({ treinadores, destaqueId, onOpen }) {
  useEffect(() => {
    if (destaqueId == null) return;
    const el = document.getElementById(`treinador-${destaqueId}`);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.focus({ preventScroll: true });
  }, [destaqueId]);

  return (
    <ul className="trainer-list">
      {treinadores.map((treinador) => (
        <TrainerCard key={treinador.id} treinador={treinador} destacado={treinador.id === destaqueId} onOpen={onOpen} />
      ))}
    </ul>
  );
}
```

> 📘 **Conceito: `useEffect`.** O `useEffect(() => { ... }, [dependências])` roda **depois** que o React desenha a tela, e roda de novo sempre que alguma dependência muda. Serve para "efeitos colaterais": mexer no DOM, buscar dados, ligar timers, ouvir eventos. Aqui: "sempre que o treinador em destaque mudar, role até ele".

### 8.4 As abas no `App`

Adicione o estado da aba e a lista base que depende dela:

```jsx
const TREINADORES = getTrainers();

// dentro do App:
const [aba, setAba] = useState("pokedex");
const [treinadorDestaque, setTreinadorDestaque] = useState(null);
const conteudoRef = useRef(null);

const trocarAba = useCallback((nova) => {
  setAba(nova);
  setTreinadorDestaque(null);
  conteudoRef.current?.scrollTo({ top: 0 });
}, []);

const abas = [
  { id: "pokedex", label: "Pokédex", count: TODOS.length, fixo: true },
  { id: "favoritos", label: "Favoritos", count: 0 },          // ganha vida na Peça 12
  { id: "treinadores", label: "Treinadores", count: TREINADORES.length, fixo: true },
];
```

E no JSX, escolha o painel conforme a aba:

```jsx
<div className="screen-content" ref={conteudoRef}>
  <ScreenTabs abas={abas} ativa={aba} onTrocar={trocarAba} />
  <div id={`painel-${aba}`} role="tabpanel" aria-labelledby={`aba-${aba}`}>
    {aba === "treinadores" ? (
      <>
        <p className="result-count">{TREINADORES.length} treinadores</p>
        <TrainerList treinadores={TREINADORES} destaqueId={treinadorDestaque} onOpen={abrirDetalhes} />
      </>
    ) : (
      <>{/* toolbar + contagem + PokemonList da Peça 7 */}</>
    )}
  </div>
</div>
```

(Por enquanto, `abrirDetalhes` pode ser `(id) => console.log(id)`; ele ganha corpo na próxima peça.)

✅ **Checkpoint:** três abas aparecem no topo. As setas ← → trocam de aba. Na aba "Treinadores" você vê 12 cards com a imagem do treinador (ou as iniciais, se a imagem falhar), as insígnias e o time.

---

## Peça 9 — Detalhes do Pokémon

### 9.1 O estado da seleção no `App`

Os detalhes precisam saber **qual** Pokémon está aberto e **em qual lista** (para Anterior/Próximo). Guardamos os dois juntos:

```jsx
const TODOS_IDS = TODOS.map((p) => p.id);

// dentro do App:
const [selecao, setSelecao] = useState(null); // { ids, indice } ou null
const quemAbriuRef = useRef(null);

const abrirDetalhes = useCallback((id, ids = TODOS_IDS, indice) => {
  if (!quemAbriuRef.current) quemAbriuRef.current = document.activeElement;
  const posicao = indice ?? ids.indexOf(id);
  setSelecao({ ids, indice: posicao >= 0 ? posicao : 0 });
}, []);

const fecharDetalhes = useCallback(() => setSelecao(null), []);

const irPara = useCallback((delta) => {
  setSelecao((atual) => {
    if (!atual) return atual;
    const indice = atual.indice + delta;
    return indice >= 0 && indice < atual.ids.length ? { ...atual, indice } : atual;
  });
}, []);
const irAnterior = useCallback(() => irPara(-1), [irPara]);
const irProximo = useCallback(() => irPara(1), [irPara]);
```

E um efeito de acessibilidade: ao fechar, o foco volta para o card que abriu os detalhes:

```jsx
useEffect(() => {
  if (selecao === null && quemAbriuRef.current) {
    const el = quemAbriuRef.current;
    quemAbriuRef.current = null;
    if (el.isConnected) el.focus({ preventScroll: true });
  }
}, [selecao]);
```

Calcule o Pokémon aberto, o anterior e o próximo:

```jsx
const idAberto = selecao ? selecao.ids[selecao.indice] : null;
const pokemonAberto = idAberto != null ? getPokemonById(idAberto) : null;
const anterior = selecao && selecao.indice > 0 ? getPokemonById(selecao.ids[selecao.indice - 1]) : null;
const proximo = selecao && selecao.indice < selecao.ids.length - 1 ? getPokemonById(selecao.ids[selecao.indice + 1]) : null;
```

> 🤔 **Por que guardar só IDs e índice, e não o Pokémon inteiro?** Porque o Pokémon pode ser **derivado** do ID. Menos estado = menos bugs.

### 9.2 `PokemonDetails` – a estrutura

O componente abre **por cima** da lista, como um diálogo:

```jsx
export default function PokemonDetails({
  pokemon, treinadores, anterior, proximo, posicao, total,
  onAnterior, onProximo, onClose, onVerTreinador, onAbrirPokemon, onFiltrarTipo,
  tecladoAtivo = true,
  // isFavorite, isSaving, favoritesEnabled, onToggleFavorite: Peça 12
}) {
  const tituloId = useId();
  const voltarRef = useRef(null);
  const corpoRef = useRef(null);

  useEffect(() => {
    voltarRef.current?.focus();      // ao abrir, o foco vai para "Voltar"
  }, []);

  useEffect(() => {
    corpoRef.current?.scrollTo({ top: 0 });   // ao trocar de Pokémon, volta ao topo
  }, [pokemon.id]);
```

Os atalhos de teclado (Esc fecha, setas navegam):

```jsx
  useEffect(() => {
    if (!tecladoAtivo) return undefined;
    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.target.closest?.("input, select, textarea")) return;
      if (e.key === "ArrowLeft" && anterior) onAnterior();
      if (e.key === "ArrowRight" && proximo) onProximo();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [anterior, proximo, onAnterior, onProximo, onClose, tecladoAtivo]);
```

> 📘 **Conceito: função de limpeza.** O que o `useEffect` **retorna** é chamado antes do efeito rodar de novo e quando o componente sai da tela. Aqui, removemos o ouvinte de teclado. Sem isso, cada abertura dos detalhes adicionaria mais um ouvinte, e o Esc fecharia "várias vezes".

O componente também mede se o conteúdo precisa rolar (com `useLayoutEffect` + `ResizeObserver`) e marca `data-rola` no corpo – um detalhe visual para evitar o "efeito elástico" do trackpad. Consulte o arquivo final.

Depois, os dados calculados e o JSX:

```jsx
  const cor = pokemon.types[0].color;
  const tipoPrincipal = pokemon.types[0];
  const melhor = getBestStat(pokemon);
  const mesmoTipo = getSameTypePokemon(pokemon);
  const mostrados = mesmoTipo.slice(0, 8);

  return (
    <section className="details" role="dialog" aria-modal="true" aria-labelledby={tituloId} style={{ "--type-color": cor }}>
      <div className="details__bar">
        <button ref={voltarRef} type="button" className="screen-button" onClick={onClose}>
          <Icon name="chevronLeft" size={18} /> Voltar
        </button>
        <span className="details__position">{posicao} de {total}</span>
        {/* FavoriteButton aqui, na Peça 12 */}
      </div>

      <div className="details__body" ref={corpoRef}>
        <div className="details__layout" key={pokemon.id}>
          {/* visual, ClassicPokedex, info, extra */}
        </div>
      </div>

      <nav className="details__nav" aria-label="Navegar entre Pokémon">
        {/* botões Anterior / Próximo */}
      </nav>
    </section>
  );
```

> 🤔 **Por que `key={pokemon.id}` no `details__layout`?** Mudar a `key` faz o React **recriar** aquele trecho do zero. Assim, as animações de entrada (barras crescendo, arte aparecendo) rodam de novo a cada Pokémon.

A coluna de informações:

```jsx
<div className="details__info">
  <p className="details__number">{pokemon.number}</p>
  <h2 id={tituloId} className="details__name">{pokemon.name}</h2>
  <div className="details__types">
    {pokemon.types.map((tipo) => <TypeBadge key={tipo.id} type={tipo} />)}
  </div>

  <h3 className="details__heading">Atributos base</h3>
  <div className="details__stats">
    {STATS.map((stat) => (
      <StatBar key={stat.key} label={stat.label} value={pokemon.stats[stat.key]} color={cor} />
    ))}
  </div>
  <p className="details__total"><span>Total</span><strong>{pokemon.total}</strong></p>
  <p className="details__highlight">
    <span className="details__highlight-label">Ponto forte</span>
    {melhor.label} {melhor.valor}:{" "}
    {melhor.posicao === 1 ? "o maior valor" : `${melhor.posicao}º maior valor`} entre os 151 Pokémon.
  </p>
</div>
```

A coluna extra traz os treinadores (botões que chamam `onVerTreinador(treinador.id)`) e os "Outros do tipo" (até 8 botões com `onAbrirPokemon(outro.id)`), mais o botão:

```jsx
<button type="button" className="screen-button details__related-all" onClick={() => onFiltrarTipo(tipoPrincipal.name)}>
  Ver os {mesmoTipo.length + 1} do tipo {tipoPrincipal.label} na Pokédex
</button>
```

A navegação no rodapé:

```jsx
<button type="button" className="details__step" disabled={!anterior} onClick={onAnterior}>
  <Icon name="chevronLeft" size={18} />
  <span className="details__step-text">
    {anterior ? (<><span className="details__step-number">{anterior.number}</span> {anterior.name}</>) : "Início da lista"}
  </span>
</button>
{/* o botão "próximo" é o espelho, com "Fim da lista" */}
```

### 9.3 `PokemonArt` – arte animada com plano B, C e D

A arte grande escolhe, em ordem: vídeo próprio (se o ID estiver em `animacoes.json`) → GIF animado do Showdown → arte oficial estática → `sem-imagem.svg`. Com "reduzir movimento" ligado no sistema, pula as animações.

Primeiro o hook `src/hooks/useReducedMotion.js`:

```js
import { useEffect, useState } from "react";

const CONSULTA = "(prefers-reduced-motion: reduce)";

export default function useReducedMotion() {
  const [reduzido, setReduzido] = useState(() => window.matchMedia(CONSULTA).matches);

  useEffect(() => {
    const mq = window.matchMedia(CONSULTA);
    const aoMudar = () => setReduzido(mq.matches);
    mq.addEventListener("change", aoMudar);
    return () => mq.removeEventListener("change", aoMudar);
  }, []);

  return reduzido;
}
```

Depois o coração do `PokemonArt.jsx`:

```jsx
const COM_VIDEO = new Set(animacoes);

export default function PokemonArt({ pokemon, size = 475 }) {
  const reduzido = useReducedMotion();
  const [falhas, setFalhas] = useState({ id: pokemon.id });
  const erros = falhas.id === pokemon.id ? falhas : { id: pokemon.id };
  const falhar = (qual) => setFalhas({ ...erros, [qual]: true });
  const animar = !reduzido;

  if (animar && COM_VIDEO.has(pokemon.id) && !erros.video) {
    return <video key={`v${pokemon.id}`} className="details__art" src={animationVideoUrl(pokemon.id)}
      poster={pokemon.artwork} width={size} height={size} autoPlay loop muted playsInline
      aria-label={`Animação de ${pokemon.name}`} onError={() => falhar("video")} />;
  }
  if (animar && !erros.gif) {
    return <AnimatedGif key={`g${pokemon.id}`} src={pokemon.animated}
      alt={`Animação de ${pokemon.name}`} onError={() => falhar("gif")} />;
  }
  if (!erros.arte) {
    return <img key={`a${pokemon.id}`} className="details__art" src={pokemon.artwork}
      alt={`Arte de ${pokemon.name}`} width={size} height={size} onError={() => falhar("arte")} />;
  }
  return <img className="details__art" src={semImagem} alt={`${pokemon.name} (imagem indisponível)`} width={size} height={size} />;
}
```

Os erros ficam "carimbados" com o ID do Pokémon: ao trocar de Pokémon, a lista de falhas recomeça vazia.

O `AnimatedGif` (no mesmo arquivo) amplia o GIF pequeno (40–100 px) com a propriedade CSS `scale`, medindo a moldura com `useLayoutEffect` + `ResizeObserver` – até 86% da moldura e no máximo 3×, para não borrar. Consulte o arquivo final para o código completo. O passo a passo para gerar vídeos próprios está em `docs/animacoes.md` (opcional).

> 📘 **`useLayoutEffect`** é igual ao `useEffect`, mas roda **antes** do navegador pintar a tela. Use quando precisar medir o tamanho de um elemento e ajustar algo sem a pessoa ver um "pulo".

### 9.4 `ClassicPokedex`

Mostra a imagem `pokedex-classica.webp` (copie para `src/assets/images/`) com o sprite na telinha e número, nome e tipos no painel da direita:

```jsx
import pokedexClassica from "../../assets/images/pokedex-classica.webp";

export default function ClassicPokedex({ pokemon }) {
  return (
    <figure className="classic-pokedex" style={{ "--type-color": pokemon.types[0].color }}>
      <div className="classic-pokedex__device">
        <img className="classic-pokedex__image" src={pokedexClassica} alt="" width={684} height={523} draggable="false" />
        <div className="classic-pokedex__screen">
          <PokemonImage key={pokemon.id} className="classic-pokedex__sprite" src={pokemon.sprite}
            alt={`${pokemon.name} na tela da Pokédex clássica`} pixelated eager size={96} />
        </div>
        <div className="classic-pokedex__display" aria-hidden="true" key={`visor-${pokemon.id}`}>
          <span className="classic-pokedex__display-number">{pokemon.number}</span>
          <span className="classic-pokedex__display-name">{pokemon.name}</span>
        </div>
        {/* dois retângulos de tipo: classic-pokedex__slot--1 e --2 */}
      </div>
      <figcaption className="classic-pokedex__caption">Pokédex clássica</figcaption>
    </figure>
  );
}
```

> 🤔 **Importar uma imagem (`import x from "...webp"`)** faz o Vite copiar o arquivo para o build e devolver a URL certa. As posições da telinha e do visor estão em **porcentagem** no CSS (medidas na imagem de 684×523), então tudo acompanha a imagem em qualquer tamanho.

### 9.5 Ligando os detalhes no `App`

```jsx
<div className="screen-viewport">
  <div className="screen-content" ref={conteudoRef} inert={selecao !== null}>
    {/* abas + painéis */}
  </div>

  {pokemonAberto && (
    <PokemonDetails
      pokemon={pokemonAberto}
      treinadores={getTrainersOf(pokemonAberto.id)}
      anterior={anterior}
      proximo={proximo}
      posicao={selecao.indice + 1}
      total={selecao.ids.length}
      onAnterior={irAnterior}
      onProximo={irProximo}
      onClose={fecharDetalhes}
      onVerTreinador={verTreinador}
      onAbrirPokemon={abrirRelacionado}
      onFiltrarTipo={filtrarTipo}
    />
  )}
</div>
```

- `inert` deixa a lista de baixo "adormecida" (sem clique e sem Tab) enquanto os detalhes estão abertos.
- `{pokemonAberto && <.../>}` só desenha os detalhes se houver um Pokémon aberto.

As três ações que ligam os detalhes ao resto do app:

```jsx
// "Outros do tipo": abre o Pokémon na ordem da Pokédex inteira.
const abrirRelacionado = useCallback((id) => {
  setSelecao({ ids: TODOS_IDS, indice: TODOS_IDS.indexOf(id) });
}, []);

// "Ver os N do tipo X na Pokédex": fecha os detalhes e aplica o filtro.
const { limpar: limparFiltros, setTipo: aplicarTipo } = filtros;
const filtrarTipo = useCallback((nomeTipo) => {
  quemAbriuRef.current = null;
  setSelecao(null);
  setAba("pokedex");
  limparFiltros();
  aplicarTipo(nomeTipo);
  conteudoRef.current?.scrollTo({ top: 0 });
}, [limparFiltros, aplicarTipo]);

const verTreinador = useCallback((treinadorId) => {
  quemAbriuRef.current = null;
  setSelecao(null);
  setAba("treinadores");
  setTreinadorDestaque(treinadorId);
}, []);
```

No `App.css`, `.screen-viewport` é `position: relative; flex: 1` e `.screen-content` é `position: absolute; inset: 0; overflow-y: auto`. O `.details` (no `PokemonDetails.css`) também é absoluto, ocupando a mesma área por cima. Esse CSS é extenso (layout em grade, animações das barras, responsivo) – consulte o arquivo final.

✅ **Checkpoint:** clique no Pikachu: os detalhes abrem com a arte animada, a Pokédex clássica, os atributos, o "Ponto forte" e o Ash na lista de treinadores. As setas ← → navegam, o Esc fecha e o foco volta ao card do Pikachu. Filtre por "Água", abra um Pokémon e veja que o "Próximo" segue só os de água. Clique em "Ash" → vai para a aba Treinadores com o Ash destacado.

---

## Peça 10 — O aparelho: `DeviceShell`

Agora vamos colocar tudo dentro de um aparelho desenhado só com CSS: carcaça vermelha, sensor, LED, botões físicos, tela de vidro, alto-falante e parafusos.

> 📘 **Conceito: `children`.** Tudo o que você coloca **entre** as tags de um componente chega nele pela prop especial `children`. `<DeviceShell>...lista...</DeviceShell>` → o `DeviceShell` decide onde desenhar a lista.

```jsx
import Icon from "../Icon/Icon";
import "./DeviceShell.css";
import "./DeviceShellHolo.css";

const LED_TEXTO = {
  off: "Favoritos desligados (Supabase não configurado)",
  loading: "Carregando favoritos",
  saving: "Salvando favorito",
  ok: "Favoritos sincronizados",
  error: "Erro ao falar com o Supabase",
};

export default function DeviceShell({
  theme, onToggleTheme, skinLabel, proximoSkinLabel, onToggleSkin,
  onRandom, onPowerOff, ledStatus, bootKey = 0, scanKey, children,
}) {
  const noturno = theme === "dark";

  return (
    <div className="desk">
      <div className="device">
        <span className="device__grip device__grip--left" aria-hidden="true" />
        <span className="device__grip device__grip--right" aria-hidden="true" />

        <header className="device__top">
          <div className="device__sensor" aria-hidden="true">
            <span key={scanKey} className="device__sweep" />
          </div>
          {/* lente azul do tema Holo: device__lens, com key ligada ao scanKey */}
          <h1 className="device__brand">Pokédex</h1>
          <span className="device__led" title={LED_TEXTO[ledStatus]} aria-hidden="true">
            <span className="led" data-status={ledStatus} />
          </span>
          <div className="device__controls">{/* botões, abaixo */}</div>
        </header>

        <div className="device__bezel">
          <div className="device__screen" data-boot={bootKey > 0 ? (bootKey % 2 ? "a" : "b") : undefined}>
            {children}
          </div>
        </div>

        <footer className="device__bottom" aria-hidden="true">
          <span className="screw" />
          <span className="device__speaker" />
          <span className="device__engraving">Kanto 151</span>
          <span className="screw" />
        </footer>
      </div>
    </div>
  );
}
```

Os botões físicos ficam em dois grupos (aparência e ações). Um exemplo:

```jsx
<button
  type="button"
  className="hw-button hw-button--rubber"
  aria-pressed={noturno}
  aria-label="Modo noturno"
  title="Modo noturno"
  onClick={onToggleTheme}
>
  <Icon name={noturno ? "moon" : "sun"} />
  <span className="hw-button__label">Noturno</span>
</button>
```

Faça o mesmo para **Tema** (`palette`, `onToggleSkin`), **Fechar** (`power`, `onPowerOff`) e **Sortear** (`dice`, `onRandom`, classe `hw-button--accent`).

> 🤔 **O truque do `key={scanKey}` no sensor.** Uma animação CSS só roda quando o elemento aparece. Mudando a `key`, o React troca o `<span>` por um novo, e a varredura roda de novo. É assim que o sensor "escaneia" a cada sorteio. O mesmo vale para `data-boot` alternando entre "a" e "b": o CSS tem uma animação para cada valor, e trocar o valor reinicia a animação de "ligar a tela".

O `DeviceShell.css` (≈630 linhas) desenha a carcaça com gradientes, sombras e o granulado `--grain`. O `LED` muda de cor pelo atributo:

```css
.led[data-status="ok"]      { background: var(--led-ok); }
.led[data-status="saving"],
.led[data-status="loading"] { background: var(--led-busy); /* + animação piscando */ }
.led[data-status="error"]   { background: var(--led-error); }
.led[data-status="off"]     { background: var(--led-off); }
```

Copie o `DeviceShell.css` e o `DeviceShellHolo.css` do repositório e leia com calma: é uma ótima aula de CSS moderno.

No `App`, envolva a tela com o aparelho (por enquanto com valores fixos para tema e LED):

```jsx
<div className="app-root">
  <DeviceShell theme="light" ledStatus="off" scanKey={0} bootKey={0}
    onToggleTheme={() => {}} onToggleSkin={() => {}} onRandom={() => {}} onPowerOff={() => {}}
    skinLabel="Clássico" proximoSkinLabel="Holo">
    <div className="screen-viewport">{/* conteúdo + detalhes */}</div>
  </DeviceShell>
</div>
```

✅ **Checkpoint:** a Pokédex agora aparece dentro de um aparelho vermelho, com o título "Pokédex", um LED cinza, quatro botões e "Kanto 151" no rodapé. A lista rola **por dentro** da tela.

---

## Peça 11 — Tema claro/escuro e visual Clássico/Holo

### 11.1 `src/utils/storage.js` – `localStorage` sem quebrar

O `localStorage` guarda textos no navegador mesmo depois de fechar a aba. Mas em aba anônima ou com armazenamento bloqueado ele **lança exceção**. Por isso, sempre com `try/catch`:

```js
export function lerStorage(chave) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null;
  }
}

export function gravarStorage(chave, valor) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    // Sem armazenamento: o valor vale só até recarregar a página.
  }
}
```

(Na Peça 12 você vai adicionar `getOwnerToken` neste mesmo arquivo.)

### 11.2 `src/utils/aparencia.js`

```js
export function aplicarAparencia({ theme, skin }) {
  const raiz = document.documentElement;
  if (theme) raiz.dataset.theme = theme;
  if (skin) raiz.dataset.skin = skin;
  raiz.style.colorScheme = raiz.dataset.skin === "holo" ? "dark" : raiz.dataset.theme;
}
```

`dataset.theme = "dark"` escreve `<html data-theme="dark">`. O CSS reage:

```css
:root[data-theme="dark"] {
  --desk: #1d2027;
  --screen-bg: /* ... */;
  --screen-ink: /* ... */;
  /* redefine as variáveis da tela */
}
:root[data-skin="holo"] { /* tela azul holográfica */ }
```

`color-scheme` muda a cor dos controles nativos (a lista do `<select>`, a barra de rolagem). No Holo a tela é sempre azul-escura, então fica sempre `"dark"`.

### 11.3 `useTheme` e `useSkin`

```js
import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEYS } from "../config/appConfig";
import { aplicarAparencia } from "../utils/aparencia";
import { gravarStorage } from "../utils/storage";

export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    aplicarAparencia({ theme });
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const proximo = theme === "dark" ? "light" : "dark";
    gravarStorage(STORAGE_KEYS.theme, proximo);
    setTheme(proximo);
  }, [theme]);

  return { theme, toggleTheme };
}
```

O `useSkin` segue a mesma receita, mas alterna entre os itens de `SKINS` e também devolve os rótulos:

```js
const IDS = SKINS.map((s) => s.id);

export default function useSkin() {
  const [skin, setSkin] = useState(() => {
    const atual = document.documentElement.dataset.skin;
    return IDS.includes(atual) ? atual : IDS[0];
  });

  useEffect(() => {
    aplicarAparencia({ skin });
  }, [skin]);

  const toggleSkin = useCallback(() => {
    const proximo = IDS[(IDS.indexOf(skin) + 1) % IDS.length];
    gravarStorage(STORAGE_KEYS.skin, proximo);
    setSkin(proximo);
  }, [skin]);

  const skinLabel = SKINS.find((s) => s.id === skin)?.label ?? skin;
  const proximoLabel = SKINS[(IDS.indexOf(skin) + 1) % IDS.length].label;

  return { skin, skinLabel, proximoLabel, toggleSkin };
}
```

### 11.4 O script anti-"piscada" no `index.html`

Se o tema só fosse aplicado quando o React carregasse, a página abriria clara e depois "piscaria" para escura. A solução é um script pequeno no `<head>`, que roda **antes** de tudo:

```html
<script>
  (function () {
    var tema = "light";
    var visual = "classico";
    try {
      var salvo = localStorage.getItem("pokedex:theme");
      if (salvo === "light" || salvo === "dark") tema = salvo;
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) tema = "dark";
      var salvoVisual = localStorage.getItem("pokedex:skin");
      if (salvoVisual === "classico" || salvoVisual === "holo") visual = salvoVisual;
    } catch (e) {}
    var raiz = document.documentElement;
    raiz.dataset.theme = tema;
    raiz.dataset.skin = visual;
    raiz.style.colorScheme = visual === "holo" ? "dark" : tema;
  })();
</script>
```

Sem preferência salva, ele respeita o tema do sistema operacional (`prefers-color-scheme`). Os hooks então **leem** o que o script já aplicou (veja o `useState(() => document.documentElement.dataset.theme ...)`).

> ⚠️ **Erro comum:** usar chaves diferentes no script e no `appConfig.js`. Elas precisam ser idênticas: `pokedex:theme` e `pokedex:skin`.

### 11.5 O tema Holo

O Holo usa a ilustração `holo-fundo.webp` (moldura vermelha + tela azul com Pokébola) e deixa os cards transparentes. Copie `holo-fundo.webp` e `holo-tela.webp` para `src/assets/images/` e o `DeviceShellHolo.css` do repositório. Todas as regras do Holo começam com `:root[data-skin="holo"]`. No `App.css`, uma regra importante:

```css
/* No Holo a tela é transparente: com os detalhes abertos, a lista de baixo some. */
:root[data-skin="holo"] .screen-content[inert] {
  visibility: hidden;
}
```

### 11.6 Ligando no `App`

```jsx
const { theme, toggleTheme } = useTheme();
const { skinLabel, proximoLabel, toggleSkin } = useSkin();

<DeviceShell
  theme={theme}
  onToggleTheme={toggleTheme}
  skinLabel={skinLabel}
  proximoSkinLabel={proximoLabel}
  onToggleSkin={toggleSkin}
  /* ... */
>
```

✅ **Checkpoint:** o botão **Noturno** escurece a tela; o **Tema** alterna entre o aparelho em CSS e o Holo. Recarregue a página (F5): as duas escolhas continuam, e a página **não pisca**.

---

## Peça 12 — Favoritos no Supabase

Agora a parte "back-end" – sem escrever um servidor!

> 📘 **Conceito: Supabase.** É um serviço que te dá um banco **PostgreSQL** pronto na nuvem e uma **Data API** (HTTPS) para conversar com ele direto do navegador. O navegador não consegue abrir uma conexão direta com o Postgres, então o pacote `@supabase/supabase-js` faz requisições HTTPS por você.

### 12.1 Criando o projeto no Supabase

1. Acesse [supabase.com](https://supabase.com/), crie uma conta e clique em **New project**.
2. **Name:** `pokedex`. **Database Password:** crie e guarde (ela **não** vai para o projeto React). **Region:** South America (São Paulo).
3. Aguarde o banco ficar pronto.

### 12.2 O SQL: tabela, RLS e funções

Crie na raiz do projeto o arquivo `supabase_favorites.sql`. Vamos montá-lo por partes.

A tabela:

```sql
create table if not exists public.favorites (
    owner_token uuid        not null,
    pokemon_id  smallint    not null check (pokemon_id between 1 and 151),
    created_at  timestamptz not null default now(),
    primary key (owner_token, pokemon_id)
);
```

- Não há login. Cada navegador gera um **UUID aleatório** (o `owner_token`) na primeira visita – é ele que separa os favoritos de cada pessoa.
- A chave primária `(owner_token, pokemon_id)` impede favoritar o mesmo Pokémon duas vezes.
- O `check` recusa IDs fora de 1–151.

A segurança:

```sql
alter table public.favorites enable row level security;
revoke all on public.favorites from anon, authenticated;
```

> 📘 **Conceito: RLS (Row Level Security).** É uma trava do Postgres que decide, linha por linha, quem pode ver ou mexer. Aqui ligamos o RLS e **tiramos todas as permissões** do visitante (`anon`). Ele não consegue nem listar a tabela. O único caminho são as duas funções abaixo.

Função para listar os favoritos **de um** navegador:

```sql
create or replace function public.list_my_favorites(p_owner_token uuid)
returns table (pokemon_id smallint, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
    select f.pokemon_id, f.created_at
      from public.favorites f
     where f.owner_token = p_owner_token
     order by f.created_at, f.pokemon_id;
$$;
```

Função que liga/desliga o favorito numa única operação:

```sql
create or replace function public.toggle_favorite(p_owner_token uuid, p_pokemon_id integer)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
    if p_owner_token is null or p_pokemon_id is null then
        raise exception 'owner_token e pokemon_id são obrigatórios' using errcode = '22004';
    end if;

    delete from public.favorites
     where owner_token = p_owner_token
       and pokemon_id  = p_pokemon_id;

    if found then
        return false;
    end if;

    insert into public.favorites (owner_token, pokemon_id)
    values (p_owner_token, p_pokemon_id)
    on conflict do nothing;

    return true;
end;
$$;
```

> 🤔 **Por que `security definer`?** A função roda com as permissões de quem a **criou** (você, o dono), e não do visitante. É como um caixa eletrônico: você não entra no cofre do banco, mas a máquina faz uma operação bem específica por você.

> 🤔 **Por que "apagar ou inserir" numa função só?** Se o React primeiro perguntasse "já é favorito?" e depois mandasse gravar, dois cliques rápidos poderiam se atropelar. Numa função só, é uma transação, sem "janela" entre consultar e gravar.

Libere só as duas funções e atualize o cache da API:

```sql
revoke execute on function public.list_my_favorites(uuid) from public;
revoke execute on function public.toggle_favorite(uuid, integer) from public;
grant execute on function public.list_my_favorites(uuid) to anon, authenticated;
grant execute on function public.toggle_favorite(uuid, integer) to anon, authenticated;

notify pgrst, 'reload schema';
```

Agora, no Supabase, abra o **SQL Editor**, cole o arquivo inteiro e clique em **Run**. Pode rodar de novo sem problema.

### 12.3 Variáveis de ambiente

> 📘 **Conceito: variável de ambiente.** É uma configuração que fica **fora do código** (num arquivo `.env`), para cada pessoa usar a sua sem alterar o projeto. No Vite, só as variáveis que começam com `VITE_` chegam ao navegador, lidas com `import.meta.env.VITE_...`.

Crie o `.env.example` (este vai para o Git, sem valores reais):

```properties
# ---------- Supabase ----------
# Project Settings > Data API > Project URL
VITE_SUPABASE_URL=https://<project-ref>.supabase.co

# Project Settings > API Keys > Publishable key (sb_publishable_...)
# A chave "anon" (legacy) também funciona.
# NUNCA coloque aqui a secret key / service_role: tudo que começa com VITE_ vai para o navegador.
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxxxxxx
```

Copie para o seu arquivo local e preencha:

```bash
cp .env.example .env.local
```

No Supabase:
- **Project Settings → Data API**: copie a **Project URL** para `VITE_SUPABASE_URL`.
- **Project Settings → API Keys**: copie a **Publishable key** (`sb_publishable_...`) para `VITE_SUPABASE_PUBLISHABLE_KEY` – no lugar de `SUA_CHAVE_AQUI`.

> ⛔ **Nunca** use a `secret key` (`sb_secret_...`) nem a `service_role`. Elas ignoram o RLS, e tudo que começa com `VITE_` fica visível para qualquer visitante no JavaScript do site.

> 🤔 **Mas a chave publicável no navegador não é perigosa?** Não, porque ela foi feita para ser pública. Quem protege os dados é o **RLS + as funções**: com essa chave, o visitante só consegue chamar `list_my_favorites` e `toggle_favorite`.

> ⚠️ **Erro comum:** esquecer de reiniciar o `npm run dev`. O Vite só lê o `.env.local` quando inicia. E confira se `.env.local` está no `.gitignore` (o template do Vite já ignora `*.local`).

### 12.4 `src/config/supabaseClient.js`

```js
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

function urlValida(valor) {
  try {
    return Boolean(valor) && !valor.includes("<") && new URL(valor).protocol.startsWith("http");
  } catch {
    return false;
  }
}

function chaveValida(valor) {
  return Boolean(valor) && !/x{8,}/i.test(valor);
}

export const supabaseConfigurado = urlValida(url) && chaveValida(key);

export const supabase = supabaseConfigurado
  ? createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;
```

- O cliente é criado **uma vez** e compartilhado pelo projeto.
- Os valores de exemplo do `.env.example` (`<project-ref>`, `xxxxxxxx`) contam como "não preenchido". Sem isso, o `createClient` lançaria erro e a página ficaria em branco.
- `persistSession: false`: não há login, então nada de sessão guardada.

### 12.5 O `owner_token` no `storage.js`

Acrescente ao `src/utils/storage.js`:

```js
import { STORAGE_KEYS } from "../config/appConfig";

function gerarUuid() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  // Plano B (navegadores antigos ou página fora do HTTPS): UUID v4 com getRandomValues.
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let tokenEmMemoria = null;

export function getOwnerToken() {
  if (tokenEmMemoria) return tokenEmMemoria;

  const salvo = lerStorage(STORAGE_KEYS.ownerToken);
  if (salvo && UUID_REGEX.test(salvo)) {
    tokenEmMemoria = salvo;
    return salvo;
  }

  tokenEmMemoria = gerarUuid();
  gravarStorage(STORAGE_KEYS.ownerToken, tokenEmMemoria);
  return tokenEmMemoria;
}
```

Primeira visita: gera um UUID e guarda. Nas próximas: reaproveita. Por isso os favoritos são **por navegador**.

### 12.6 O repository: `src/repository/favoriteRepository.js`

O **repository** é a única camada que fala com o banco:

```js
import { supabase } from "../config/supabaseClient";

function verificar(error) {
  if (error) {
    throw new Error(`Supabase: ${error.message}`);
  }
}

function cliente() {
  if (!supabase) {
    throw new Error("Supabase não configurado: preencha o .env.local (veja o README).");
  }
  return supabase;
}

export async function findAllByOwnerToken(ownerToken) {
  const { data, error } = await cliente().rpc("list_my_favorites", {
    p_owner_token: ownerToken,
  });
  verificar(error);
  return (data ?? []).map((linha) => Number(linha.pokemon_id));
}

export async function toggleByOwnerToken(ownerToken, pokemonId) {
  const { data, error } = await cliente().rpc("toggle_favorite", {
    p_owner_token: ownerToken,
    p_pokemon_id: pokemonId,
  });
  verificar(error);
  return data === true;
}
```

> 📘 **Conceito: `async`/`await`.** Falar com a internet demora. Uma função `async` devolve uma **Promise** (uma "promessa de resultado"). O `await` pausa aquela função até a resposta chegar, sem travar a página. Erros viram exceções que você trata com `try/catch`.

- `.rpc("nome", { parâmetros })` chama uma **função SQL** pela Data API (RPC = Remote Procedure Call). Os nomes dos parâmetros são os mesmos do SQL (`p_owner_token`, `p_pokemon_id`).
- O supabase-js não lança exceção: devolve `{ data, error }`. O `verificar` transforma o `error` em exceção.

### 12.7 O service: `src/services/favoriteService.js`

```js
import { TOTAL_POKEMON } from "../config/appConfig";
import * as favoriteRepository from "../repository/favoriteRepository";
import { getOwnerToken } from "../utils/storage";

function validarId(pokemonId) {
  const id = Number(pokemonId);
  if (!Number.isInteger(id) || id < 1 || id > TOTAL_POKEMON) {
    throw new Error(`ID de Pokémon inválido: ${pokemonId}.`);
  }
  return id;
}

export async function getFavoriteIds() {
  return new Set(await favoriteRepository.findAllByOwnerToken(getOwnerToken()));
}

export async function toggle(pokemonId) {
  return favoriteRepository.toggleByOwnerToken(getOwnerToken(), validarId(pokemonId));
}
```

O service aplica as regras (validar o ID, pegar o token) e devolve um `Set` – perfeito para perguntar `favoriteIds.has(25)` rapidamente.

### 12.8 O hook `useFavoritos`

```js
import { useCallback, useEffect, useState } from "react";
import { supabaseConfigurado } from "../config/supabaseClient";
import { getFavoriteIds, toggle } from "../services/favoriteService";

const AVISO_DESATIVADO =
  "Favoritos desativados: preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no .env.local.";

export default function useFavoritos() {
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [salvando, setSalvando] = useState(() => new Set()); // estrelas aguardando o banco
  const [carregando, setCarregando] = useState(supabaseConfigurado);
  const [erro, setErro] = useState(null);
```

Carregar os favoritos uma vez, ao abrir:

```js
  useEffect(() => {
    if (!supabaseConfigurado) return;
    let ativo = true;

    getFavoriteIds()
      .then((ids) => ativo && setFavoriteIds(ids))
      .catch((e) => ativo && setErro(`Não foi possível carregar os favoritos. ${e.message}`))
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, []);
```

> 🤔 **Para que a variável `ativo`?** Se o componente sair da tela antes da resposta chegar, não queremos atualizar um estado "morto". A limpeza do efeito marca `ativo = false`. O `[]` vazio nas dependências significa "rode só uma vez, ao montar".

Alternar um favorito:

```js
  const alternarFavorito = useCallback(async (pokemonId) => {
    if (!supabaseConfigurado) return;

    setSalvando((atual) => new Set(atual).add(pokemonId));
    try {
      const agoraEFavorito = await toggle(pokemonId);
      setFavoriteIds((atual) => {
        const novo = new Set(atual);
        if (agoraEFavorito) novo.add(pokemonId);
        else novo.delete(pokemonId);
        return novo;
      });
      setErro(null);
    } catch (e) {
      setErro(`Não foi possível salvar o favorito. ${e.message}`);
    } finally {
      setSalvando((atual) => {
        const novo = new Set(atual);
        novo.delete(pokemonId);
        return novo;
      });
    }
  }, []);
```

A tela é atualizada com a **resposta do banco** (`agoraEFavorito`), e não com um palpite. Enquanto o banco responde, o ID fica em `salvando` (a estrela fica desativada e pisca).

Por fim, o status que alimenta o LED:

```js
  let status = "ok";
  if (!supabaseConfigurado) status = "off";
  else if (erro) status = "error";
  else if (carregando) status = "loading";
  else if (salvando.size > 0) status = "saving";

  return {
    favoriteIds, salvando, carregando,
    erro: supabaseConfigurado ? erro : AVISO_DESATIVADO,
    status,
    habilitado: supabaseConfigurado,
    alternarFavorito,
  };
}
```

### 12.9 `FavoriteButton` e `StatusBar`

```jsx
import Icon from "../Icon/Icon";
import "./FavoriteButton.css";

export default function FavoriteButton({ pokemon, isFavorite, isSaving, enabled, onToggle, className = "" }) {
  const dica = !enabled
    ? "Configure o Supabase para usar os favoritos"
    : isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos";

  return (
    <button
      type="button"
      className={`favorite-button ${className}`.trim()}
      aria-pressed={isFavorite}
      aria-label={`Favorito: ${pokemon.name}`}
      title={dica}
      disabled={!enabled || isSaving}
      data-saving={isSaving || undefined}
      onClick={() => onToggle(pokemon.id)}
    >
      <Icon name="star" filled={isFavorite} size={22} />
    </button>
  );
}
```

```jsx
import Icon from "../Icon/Icon";
import "./StatusBar.css";

const MENSAGENS = {
  off: "Favoritos desativados. Configure o Supabase no .env.local.",
  loading: "Carregando favoritos do Supabase...",
  saving: "Salvando favorito no Supabase...",
  ok: "Favoritos salvos no Supabase",
};

export default function StatusBar({ status, erro, totalFavoritos }) {
  const mensagem = status === "error" ? erro : MENSAGENS[status];
  return (
    <div className="status-bar" data-status={status}>
      <span className="status-bar__dot" aria-hidden="true" />
      <p className="status-bar__message" role="status" aria-live="polite">{mensagem}</p>
      <span className="status-bar__count" title="Favoritos">
        <Icon name="star" filled size={14} />
        <span className="visually-hidden">Favoritos: </span>
        {totalFavoritos}
      </span>
    </div>
  );
}
```

### 12.10 Ligando tudo

1. No `PokemonCard`, receba `isFavorite, isSaving, favoritesEnabled, onToggleFavorite` e coloque o `FavoriteButton` depois do `</button>`, com `className="pokemon-card__favorite"`.
2. Na `PokemonList`, receba `favoriteIds, salvando, favoritesEnabled, onToggleFavorite` e passe para cada card: `isFavorite={favoriteIds.has(pokemon.id)}`, `isSaving={salvando.has(pokemon.id)}`.
3. No `PokemonDetails`, coloque o `FavoriteButton` na barra do topo.
4. No `App`:

```jsx
const favoritos = useFavoritos();

const listaBase = useMemo(
  () => (aba === "favoritos" ? TODOS.filter((p) => favoritos.favoriteIds.has(p.id)) : TODOS),
  [aba, favoritos.favoriteIds],
);
```

A aba Favoritos usa **a mesma** pesquisa, ordenação e filtro – só muda a lista base. Atualize a contagem da aba (`count: favoritos.favoriteIds.size`), passe `ledStatus={favoritos.status}` ao `DeviceShell` e coloque a `StatusBar` logo depois da `screen-viewport`, ainda dentro do `DeviceShell`:

```jsx
<StatusBar status={favoritos.status} erro={favoritos.erro} totalFavoritos={favoritos.favoriteIds.size} />
```

Por fim, a função `estadoVazio()` do `App` escolhe a mensagem certa: "Favoritos desativados" (sem Supabase), "Carregando favoritos...", "Você ainda não tem favoritos" (com botão "Ver a Pokédex") ou "Nenhum Pokémon encontrado". E os filtros só aparecem quando há o que filtrar:

```jsx
const mostrarFiltros = aba === "pokedex" || listaBase.length > 0;
```

Consulte o `App.jsx` final para o texto exato de cada estado vazio.

✅ **Checkpoint:**
1. Sem o `.env.local`: o LED fica cinza, a barra diz "Favoritos desativados" e as estrelas ficam desativadas. A Pokédex continua funcionando.
2. Com o `.env.local` preenchido (e o servidor reiniciado): o LED fica **verde**. Clique na estrela do Pikachu: o LED pisca em âmbar e a estrela fica cheia.
3. No Supabase, **Table Editor → favorites**: a linha com `pokemon_id = 25` está lá.
4. Recarregue: o Pikachu continua favorito e aparece na aba **Favoritos**.

---

## Peça 13 — A capa: Pokédex fechada que abre

Ao carregar, a página mostra a Pokédex **fechada** (`pokedex-fechada.webp`). Um clique abre a tampa, a tela diz "INICIANDO..." e o aparelho liga. O botão **Fechar** traz a capa de volta.

### 13.1 Uma pequena máquina de estados

A capa passa por **fases**: `"fechada" → "abrindo" → "iniciando" → (liga)` e `"fechando" → "fechada"`.

```jsx
import { useEffect, useRef, useState } from "react";
import pokedexAberta from "../../assets/images/pokedex-aberta.webp";
import pokedexFechada from "../../assets/images/pokedex-fechada.webp";
import "./PokedexCover.css";

const DURACAO = { abrir: 750, iniciar: 1100, fechar: 650 };

function semMovimento() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function PokedexCover({ inicio = "fechada", onAbrindo, onLigar }) {
  const [fase, setFase] = useState(inicio);
  const botaoRef = useRef(null);

  useEffect(() => {
    const fator = semMovimento() ? 0.05 : 1;
    let timer;
    if (fase === "abrindo") timer = setTimeout(() => setFase("iniciando"), DURACAO.abrir * fator);
    if (fase === "iniciando") timer = setTimeout(() => onLigar(), DURACAO.iniciar * fator);
    if (fase === "fechando") timer = setTimeout(() => setFase("fechada"), DURACAO.fechar * fator);
    return () => clearTimeout(timer);
  }, [fase, onLigar]);

  useEffect(() => {
    if (fase === "fechada") botaoRef.current?.focus({ preventScroll: true });
  }, [fase]);
```

> 🤔 **Por que os timers ficam no `useEffect`?** Cada fase "agenda" a próxima. Se o componente sumir no meio, a limpeza (`clearTimeout`) cancela o timer pendente – sem isso, o `setFase` tentaria atualizar um componente que não existe mais.

O resto do componente:

```jsx
  const fechada = fase === "fechada";

  function abrir() {
    if (!fechada) return;
    setFase("abrindo");
    onAbrindo?.();
  }

  const legenda = {
    fechada: "Toque na Pokédex para abrir",
    abrindo: "Abrindo...",
    iniciando: "Iniciando a Pokédex...",
    fechando: "Fechando...",
  }[fase];

  return (
    <div className="cover" data-fase={fase}>
      <button ref={botaoRef} type="button" className="cover__device" onClick={abrir} disabled={!fechada} aria-label="Abrir a Pokédex">
        <img className="cover__img" src={pokedexAberta} alt="" width={1092} height={1372} draggable="false" />
        <span className="cover__lens" aria-hidden="true" />
        <span className="cover__led" aria-hidden="true" />
        <span className="cover__scan" aria-hidden="true" />
        <img className="cover__lid" src={pokedexFechada} alt="" width={1092} height={1372} draggable="false" />
      </button>
      <p className="cover__hint" role="status" aria-live="polite">
        {legenda}
        {fechada && <span className="cover__key"> (ou aperte Enter)</span>}
      </p>
    </div>
  );
}
```

A "tampa" é a própria imagem fechada **recortada** com `clip-path` no retângulo da tampa e **girada** na dobradiça. O CSS faz tudo com base em `[data-fase="..."]`:

```css
.cover[data-fase="abrindo"] .cover__lid { /* gira a tampa com transform: rotateY(...) */ }
```

Consulte o `PokedexCover.css` final para as medidas e animações.

### 13.2 Ligando no `App`

```jsx
const [capa, setCapa] = useState("fechada");
const [capaKey, setCapaKey] = useState(0);
const [bootKey, setBootKey] = useState(0);

const ligar = useCallback(() => {
  setCapa(null);
  setBootKey((k) => k + 1);
}, []);
const abrindoCapa = useCallback(() => setCapa("abrindo"), []);
const desligar = useCallback(() => {
  setCapaKey((k) => k + 1);
  setCapa("fechando");
}, []);
```

No JSX, o aparelho fica "inerte" enquanto a capa está na frente, e a capa é desenhada por cima:

```jsx
return (
  <>
    <div className="app-root" inert={capa !== null} data-capa={capa ?? undefined}>
      <DeviceShell /* ... */ onPowerOff={desligar} bootKey={bootKey}>
        {/* ... */}
      </DeviceShell>
    </div>

    {capa && (
      <PokedexCover
        key={capaKey}
        inicio={capa === "fechando" ? "fechando" : "fechada"}
        onAbrindo={abrindoCapa}
        onLigar={ligar}
      />
    )}
  </>
);
```

Passe também `tecladoAtivo={capa === null}` ao `PokemonDetails` (assim as setas não mexem nos detalhes com a capa fechada).

E no `App.css`, esconda o aparelho enquanto a capa está parada:

```css
.app-root[data-capa="fechada"] {
  visibility: hidden;
}
```

> 🤔 **`key={capaKey}` de novo!** A cada "Fechar", o `capaKey` muda e o React cria uma capa **nova**, começando do zero na fase `"fechando"`. E repare: fechar a Pokédex **não** apaga a lista, os filtros nem o Pokémon aberto – o estado continua no `App`.

✅ **Checkpoint:** ao recarregar, aparece a Pokédex fechada. Clique (ou Enter): a tampa abre, aparece "Iniciando a Pokédex..." e o aparelho liga com a animação da tela. Clique em **Fechar**: a tampa fecha por cima. Abra de novo: tudo continua como você deixou.

---

## Peça 14 — Sortear um Pokémon

A última peça é pequena e divertida:

```jsx
const [scanKey, setScanKey] = useState(0);

const sortear = useCallback(() => {
  const atualId = selecao ? selecao.ids[selecao.indice] : null;
  let sorteado;
  do {
    sorteado = TODOS[Math.floor(Math.random() * TODOS.length)];
  } while (sorteado.id === atualId && TODOS.length > 1);
  setScanKey((k) => k + 1);
  abrirDetalhes(sorteado.id, TODOS_IDS);
}, [selecao, abrirDetalhes]);
```

- `Math.floor(Math.random() * 151)` dá um índice de 0 a 150.
- O `do...while` evita sortear o mesmo Pokémon que já está aberto.
- `setScanKey` muda a `key` do sensor do `DeviceShell`, e a varredura roda de novo (Peça 10).

Passe `onRandom={sortear}` e `scanKey={scanKey}` ao `DeviceShell`.

✅ **Checkpoint:** clique em **Sortear** várias vezes: o sensor faz a varredura e um Pokémon diferente abre a cada clique.

Neste ponto, compare seu `App.jsx` com o arquivo final do repositório. Ele deve estar praticamente igual – inclusive o texto da contagem na aba Favoritos (`"3 de 5 favoritos"`).

---

## Peça 15 — Deploy na Vercel

O projeto não tem servidor nem rotas (as seções são abas), então **não precisa de `vercel.json`**.

1. Teste o build localmente:

   ```bash
   npm run build     # gera a pasta dist/
   npm run preview   # abre http://localhost:4173
   ```

2. Suba o projeto para um repositório no GitHub (confira que o `.env.local` **não** foi junto).
3. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório. O preset **Vite** é detectado sozinho.
4. Em **Environment Variables**, cadastre:

   | Key | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | `https://SEU_PROJETO.supabase.co` |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | `SUA_CHAVE_PUBLICAVEL_AQUI` |

5. Clique em **Deploy**.

> ⚠️ **Erro comum:** trocar uma variável na Vercel e não ver diferença. As variáveis `VITE_*` entram no JavaScript **na hora do build**. Depois de mudar, faça um **Redeploy**.

> 💡 Graças ao `base: "./"`, a pasta `dist/` também funciona no **GitHub Pages**, numa subpasta.

✅ **Checkpoint:** abra a URL da Vercel no celular. A capa aparece, a Pokédex abre e os favoritos funcionam (LED verde).

---

## 🧪 Teste final / checklist

- [ ] `npm run dev` abre a capa; clique/Enter abre a Pokédex.
- [ ] A lista mostra **151 Pokémon** com sprite, tipos e seis atributos.
- [ ] Pesquisa por nome ("bulba", "mr mime") e por número ("25", "#025") funciona.
- [ ] Filtro por tipo mostra a contagem certa; clicar de novo no tipo tira o filtro.
- [ ] Ordenação por número, nome, cada atributo e total; o botão de seta inverte a direção.
- [ ] Tela vazia aparece com "xyz" e o botão limpa tudo.
- [ ] Detalhes: arte, Pokédex clássica, atributos, total, ponto forte, treinadores e "outros do tipo".
- [ ] Esc fecha; ← → navegam seguindo a lista filtrada; o foco volta ao card.
- [ ] Aba Treinadores: 12 treinadores; Koga com três Venonat sem aviso de `key` no console.
- [ ] Noturno e Tema (Clássico/Holo) funcionam e são lembrados após F5, sem "piscar".
- [ ] Sem `.env.local`: LED cinza e app funcionando. Com `.env.local`: LED verde e favoritos persistem.
- [ ] Sortear abre Pokémon diferentes e faz a varredura do sensor.
- [ ] Fechar traz a capa de volta sem perder o estado.
- [ ] `npm run lint` não mostra erros; `npm run build` termina sem erros.
- [ ] Navegação só com teclado (Tab, setas, Enter, Esc) é possível em toda a Pokédex.

## 🚀 Desafios para ir além

1. **Comparar dois Pokémon:** adicione um botão "Comparar" nos detalhes e mostre os atributos de dois Pokémon lado a lado.
2. **Filtro por dois tipos:** permita escolher até dois tipos ao mesmo tempo (ex.: Água + Voador).
3. **Pesquisa na URL:** guarde a busca e o tipo na URL (`?busca=char&tipo=Fire`) usando `URLSearchParams`, para poder compartilhar um link.
4. **Novo tema:** crie um terceiro visual em `SKINS` (ex.: "Game Boy", verde monocromático) só com variáveis CSS.
5. **Login de verdade:** troque o `owner_token` pelo **Supabase Auth** para os favoritos seguirem a pessoa entre navegadores.
6. **Gráfico de radar:** desenhe os seis atributos num hexágono SVG nos detalhes.

## 📚 Glossário rápido / referências

| Termo | Em uma frase |
|---|---|
| **Componente** | Função que devolve JSX; uma peça reutilizável da tela |
| **JSX** | Sintaxe parecida com HTML dentro do JavaScript |
| **Props** | Informações que o componente pai passa para o filho |
| **`children`** | Prop especial com o conteúdo colocado entre as tags do componente |
| **Estado (`useState`)** | Memória do componente; mudar o estado redesenha a tela |
| **Estado derivado** | Valor calculado a partir de outros estados (não precisa de `useState`) |
| **`useEffect`** | Roda código depois do desenho (DOM, timers, eventos, requisições) |
| **`useLayoutEffect`** | Igual ao `useEffect`, mas antes de o navegador pintar |
| **`useMemo` / `useCallback`** | Guardam um valor/função entre desenhos até as dependências mudarem |
| **`useRef`** | Caixinha que guarda algo (ex.: um elemento do DOM) sem redesenhar |
| **`memo`** | Pula o redesenho de um componente cujas props não mudaram |
| **`key`** | Identidade de um item numa lista; mudar a `key` recria o componente |
| **Hook personalizado** | Função `useAlgo` que reaproveita lógica com estado |
| **Variável de ambiente** | Configuração fora do código; no Vite, `VITE_*` via `import.meta.env` |
| **RLS** | Trava do Postgres que controla o acesso linha a linha |
| **RPC** | Chamar uma função do banco pela API (`supabase.rpc(...)`) |
| **`async`/`await`** | Jeito de esperar respostas da internet sem travar a página |

Documentação oficial:

- React: <https://react.dev/learn>
- Vite: <https://vite.dev/guide/>
- Supabase (JavaScript): <https://supabase.com/docs/reference/javascript/introduction>
- Supabase RLS: <https://supabase.com/docs/guides/database/postgres/row-level-security>
- PokéAPI: <https://pokeapi.co/> e sprites: <https://github.com/PokeAPI/sprites>
- Sprites de treinadores (Showdown): <https://play.pokemonshowdown.com/sprites/trainers/>
- Padrão de abas acessíveis (W3C): <https://www.w3.org/WAI/ARIA/apg/patterns/tabs/>
- Vercel + Vite: <https://vercel.com/docs/frameworks/vite>

Bom treino, e boa caçada! 🎮
