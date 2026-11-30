# Projeto CurvasBezier (React + Vite) 〰️

## 🌐 Acesse o projeto

[![Deploy na Vercel](https://img.shields.io/badge/Vercel-online-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://curvas-bezier.vercel.app/)

👉 **[curvas-bezier.vercel.app](https://curvas-bezier.vercel.app/)**

Abra no navegador do celular ou do computador e acesse direto, sem instalar nada.

## 📖 Descrição

Envie **a logo que quiser** e veja ela se mexer em **quatro animações feitas com curvas de Bézier**. A logo da PUC Minas já vem carregada como exemplo.

Este projeto **não usa API externa nem chave**: não precisa de `.env.local` nem de variável na Vercel. A imagem enviada **não sai do navegador**.

Recursos:

- **Envio da logo** pelo botão ou **arrastando a imagem** para cima do palco (PNG, JPG, SVG, WEBP ou GIF, até 10 MB)
- **Remoção automática do fundo**: se a imagem não tem transparência, a cor dos cantos é apagada
- **4 efeitos**: Partículas, Bandeira, Órbita e Pulo
- Botão **Mostrar curvas**: desenha P0, P1, P2, P3, as hastes, a construção de De Casteljau e a tangente
- **Editor de `cubic-bezier()`**: arraste P1 e P2 (ou use as setas do teclado) e todos os efeitos mudam na hora
- **Presets do CSS** (`ease`, `linear`, `ease-in`, `ease-out`, `ease-in-out`) e um **Elástico** que passa do ponto e volta
- **Corrida linear × sua curva** rodando em CSS puro, para provar que é a mesma curva do navegador
- Controle de **velocidade**, **pausa** e **fundo do palco** (Azul PUC, Escuro e Claro)
- **Gravar 6 s**: baixa um vídeo da animação (WebM no Chrome, Edge e Firefox; MP4 no Safari)
- O efeito escolhido fica no endereço (`/#particulas`, `/#bandeira`, `/#orbita`, `/#pulo`), para compartilhar o link
- Cores no **azul PUC Minas** (`#005380`)

## 〰️ O que são curvas de Bézier?

Uma **curva de Bézier** é uma curva suave definida por poucos pontos. Ela passa pelo **primeiro** e pelo **último** ponto, e os pontos do meio (os **pontos de controle**) só **puxam** a curva na direção deles, como um ímã. A curva não encosta neles.

### Um pouco de história

Nos anos 1960, as fábricas de carros precisavam descrever a lataria de forma exata para as máquinas de corte. Dois engenheiros franceses chegaram à mesma ideia, cada um na sua empresa:

- **Paul de Casteljau**, na **Citroën** (1959), criou o algoritmo, mas a empresa manteve o trabalho em segredo.
- **Pierre Bézier**, na **Renault** (1962), publicou e divulgou o método. Por isso a curva leva o nome dele, e o algoritmo leva o nome de De Casteljau.

### O parâmetro t

Toda curva de Bézier é calculada com um número **t que vai de 0 a 1**:

- `t = 0` → o ponto está no início (P0)
- `t = 0.5` → o ponto está "no meio do caminho" (não necessariamente no meio da distância)
- `t = 1` → o ponto está no fim

Calculando muitos valores de t (0, 0.01, 0.02, ...) e ligando os pontos, a curva aparece.

### Linear, quadrática e cúbica

| Tipo | Pontos | Fórmula | Onde aparece |
| --- | --- | --- | --- |
| **Linear** | P0, P1 | `B(t) = (1−t)·P0 + t·P1` | Uma reta: é só interpolação (`lerp`) |
| **Quadrática** | P0, P1, P2 | `B(t) = (1−t)²·P0 + 2(1−t)t·P1 + t²·P2` | Fontes TrueType, comando `Q` do SVG, `quadraticCurveTo` do canvas |
| **Cúbica** | P0, P1, P2, P3 | `B(t) = (1−t)³·P0 + 3(1−t)²t·P1 + 3(1−t)t²·P2 + t³·P3` | `cubic-bezier()` do CSS, comando `C` do SVG, `bezierCurveTo` do canvas, Caneta do Figma, Illustrator e Inkscape, fontes OpenType/PostScript |

Este projeto usa **só a cúbica**, que é a mais comum: com dois pontos de controle ela consegue fazer curvas em "S", o que a quadrática não consegue.

Os números `1, 3, 3, 1` da cúbica são a linha 3 do **triângulo de Pascal**, e cada termo é um **polinômio de Bernstein**. Somados, os pesos sempre dão 1: por isso o ponto da curva é sempre uma "média ponderada" dos quatro pontos.

### O algoritmo de De Casteljau

O mesmo ponto pode ser achado **sem a fórmula**, só com interpolações lineares. Para t = 0.3, por exemplo:

1. Ande 30% de P0 até P1, de P1 até P2 e de P2 até P3. Você tem **3 pontos novos**.
2. Ande 30% entre esses 3 pontos. Você tem **2 pontos**.
3. Ande 30% entre esses 2 pontos. Você tem **1 ponto**: ele está na curva.

```js
// src/utils/bezier.js
export const deCasteljau = (points, t) => {
  const levels = [points];
  let current = points;

  while (current.length > 1) {
    const next = [];
    for (let i = 0; i < current.length - 1; i += 1) {
      next.push(lerpPoint(current[i], current[i + 1], t));
    }
    levels.push(next);
    current = next;
  }

  return levels; // o último nível tem 1 ponto: o ponto da curva
};
```

Ligue **Mostrar curvas** no site para ver essas linhas amarelas e laranjas "dobrando" até chegar no ponto da curva.

### Propriedades que valem a pena saber

- **Passa pelas pontas:** a curva sempre começa em P0 e termina em P3.
- **Tangente nas pontas:** a curva sai de P0 na direção de P1 e chega em P3 vindo da direção de P2. É por isso que, nas ferramentas de desenho, você "puxa a alça" para mudar a curva.
- **Fica dentro do contorno:** a curva nunca sai do polígono formado pelos 4 pontos (envoltória convexa).
- **Emendas suaves:** para juntar duas curvas sem "bico", o último controle da primeira, o ponto de encontro e o primeiro controle da segunda precisam estar **alinhados** (continuidade C1). O efeito Órbita usa isso.
- **Derivada simples:** a tangente (direção e velocidade) também é uma fórmula curta, `B′(t) = 3(1−t)²(P1−P0) + 6(1−t)t(P2−P1) + 3t²(P3−P2)`.
- **t não é distância:** t andando em passos iguais **não** faz o ponto andar distâncias iguais. Para velocidade constante é preciso medir o comprimento da curva (comprimento de arco).

## ⏱️ A `cubic-bezier()` do CSS

Toda transição e animação do CSS usa uma curva de Bézier cúbica para decidir a **velocidade**:

```css
.botao {
  transition: transform 0.4s cubic-bezier(0.65, 0, 0.35, 1);
}
```

Aqui a curva não é um caminho na tela. É um **gráfico**:

- o eixo **x é o tempo** (0 = começo, 1 = fim da animação)
- o eixo **y é o progresso** (0 = posição inicial, 1 = posição final)
- **P0 = (0, 0)** e **P3 = (1, 1)** são fixos; você escolhe só **P1 = (x1, y1)** e **P2 = (x2, y2)**

As palavras-chave do CSS são só atalhos:

| Palavra-chave | Equivale a |
| --- | --- |
| `linear` | `cubic-bezier(0, 0, 1, 1)` |
| `ease` | `cubic-bezier(0.25, 0.1, 0.25, 1)` |
| `ease-in` | `cubic-bezier(0.42, 0, 1, 1)` |
| `ease-out` | `cubic-bezier(0, 0, 0.58, 1)` |
| `ease-in-out` | `cubic-bezier(0.42, 0, 0.58, 1)` |

O x precisa ficar entre 0 e 1 (o tempo não anda para trás), mas o **y pode passar de 0 e de 1**: é assim que se faz um efeito que "passa do ponto e volta".

**O detalhe matemático:** a fórmula recebe t e devolve (x, y). Mas na animação nós temos o **tempo x** e queremos o **progresso y**. Então primeiro achamos o t que gera aquele x (método de Newton-Raphson, com bisseção de reserva) e depois calculamos y(t). É o que o navegador faz por dentro, e o que `makeEasing()` faz em `src/utils/bezier.js`.

## 🖼️ Capturas de Tela

| Partículas | Bandeira |
| :---: | :---: |
| ![Partículas](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Particulas.png) | ![Bandeira](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Bandeira.png) |

| Órbita | Pulo |
| :---: | :---: |
| ![Órbita](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Orbita.png) | ![Pulo](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Pulo.png) |

| Mostrar curvas (De Casteljau) | Logo enviada pelo usuário |
| :---: | :---: |
| ![Curvas](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Curvas.png) | ![Upload](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Upload.png) |

| Editor de easing | Celular |
| :---: | :---: |
| ![Easing](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Easing.png) | ![Mobile](https://joaopauloaramuni.github.io/react-imgs/CurvasBezier/imgs/Mobile.png) |

## 🚀 Como rodar

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`.

## ✨ Os 4 efeitos

| Efeito | Arquivo | Onde está a Bézier |
| --- | --- | --- |
| Partículas | `src/effects/particles.js` | Cada pixel da logo vira um ponto com a **sua própria curva**: sai de fora da tela (P0) e pousa no seu lugar (P3). O mouse empurra os pontos |
| Bandeira | `src/effects/flag.js` | A logo é fatiada em tiras. Uma curva "espinha" diz quanto cada tira sobe ou desce. A **derivada** vira luz e sombra |
| Órbita | `src/effects/orbit.js` | A logo percorre um ∞ feito de **4 cúbicas emendadas** sem bicos, com **velocidade constante** (comprimento de arco) e inclinada pela **tangente** |
| Pulo | `src/effects/jump.js` | A Bézier é o **próprio easing**: a altura do pulo é o y da `cubic-bezier()`. Inclui "esticar e amassar" |

Os 4 efeitos usam o **mesmo easing** do editor. Com `linear` tudo fica mecânico; com `ease-in-out` fica natural; com o **Elástico** a logo passa do ponto.

### O truque da Bandeira: x(t) = t

Se os pontos de controle ficam em **x = 0, ⅓, ⅔ e 1**, a fórmula da cúbica dá exatamente **x(t) = t**. Assim não precisamos procurar o t de cada tira: a tira na posição `u` usa direto `y = B(u)`.

```js
const offset = cubic1D(0, y1, y2, y3, u);          // quanto a tira sobe ou desce
const slope = cubic1DDerivative(0, y1, y2, y3, u); // inclinação: vira sombra
```

### Velocidade constante na Órbita

```js
// Mede o comprimento da curva em 200 pedaços
const arcTable = buildArcTable(p0, p1, p2, p3);

// "Quero estar em 40% da distância": qual t é esse?
const t = tAtLength(arcTable, 0.4);
```

Sem isso, a logo correria nas partes "esticadas" da curva e se arrastaria nas partes "apertadas".

## 🧩 Como funciona

```text
Imagem enviada
   │
   ▼
loadLogo()      → reduz para 520 px, remove o fundo, corta as bordas vazias
   │
   ▼
effect.create(logo, { width, height })   → prepara curvas, partículas, tiras...
   │
   ▼
requestAnimationFrame (~60 vezes por segundo)
   ├── tempo += delta × velocidade   (se não estiver pausado)
   ├── pinta o fundo
   └── effect.draw(ctx, tempo, { ease, showCurves, pointer, theme })
```

### Remoção do fundo

Muitas logos vêm em JPG com fundo branco. O `loadLogo()`:

1. Verifica se a borda da imagem já é transparente. Se for, não mexe.
2. Senão, pega a **média da cor dos 4 cantos** como cor do fundo.
3. Pixels **perto** dessa cor somem, pixels **um pouco longe** ficam meio transparentes (borda suave), e o resto fica como está.

Se a sua logo tem a mesma cor do fundo por dentro (por exemplo, letras brancas num fundo branco), desmarque **Remover fundo**.

### Criando um 5º efeito

1. Crie `src/effects/meuEfeito.js`:

```js
export const createMeuEfeito = (logo, { width, height }) => {
  // prepare aqui o que for fixo (curvas, posições...)

  const draw = (ctx, time, { ease, showCurves, pointer, theme }) => {
    // desenhe a logo usando logo.canvas
  };

  return { draw };
};
```

2. Adicione um item em `src/data/effects.js` com `id`, `label`, `icon`, `create`, `file`, `description`, `bezier` e `code`.

## 📂 Estrutura do Projeto

```text
📁 CurvasBezier
│
├── 📁 imgs              └── Capturas de tela usadas neste README
├── 📁 public            └── favicon.png (ícone da curva de Bézier) e pucminas-logo.png
│
├── 📁 src
│   ├── 📁 assets/images └── pucminas-logo.png (logo padrão e da faixa azul)
│   │
│   ├── 🧩 components
│   │   ├── PageLayout/     └── Card da página com a faixa azul (logo PUC + ícone do projeto)
│   │   ├── EffectPicker/   └── Botões para escolher o efeito
│   │   ├── LogoStage/      └── O <canvas>, o loop de animação e o arrastar e soltar
│   │   ├── StageControls/  └── Enviar logo, pausar, curvas, velocidade, fundo e gravar
│   │   ├── EasingEditor/   └── Editor da cubic-bezier() com P1 e P2 arrastáveis
│   │   ├── EffectDetails/  └── Explicação e código do efeito escolhido
│   │   └── CodeBlock/      └── Bloco de código com botão Copiar
│   │
│   ├── 🎞️ effects
│   │   ├── particles.js    └── Partículas
│   │   ├── flag.js         └── Bandeira
│   │   ├── orbit.js        └── Órbita
│   │   └── jump.js         └── Pulo
│   │
│   ├── 🧮 utils
│   │   ├── bezier.js       └── TODA a matemática: fórmula, derivada, De Casteljau,
│   │   │                       easing (Newton-Raphson) e comprimento de arco
│   │   ├── draw.js         └── Desenho das curvas, hastes e setas no canvas
│   │   └── loadLogo.js     └── Abre a imagem, remove o fundo e corta as bordas
│   │
│   ├── 🪝 hooks
│   │   └── useCanvasRecorder.js └── Grava o canvas em vídeo (MediaRecorder)
│   │
│   ├── 📊 data
│   │   ├── effects.js      └── Os 4 efeitos: textos, ícones e trechos de código
│   │   └── presets.js      └── Easings prontos e cores dos fundos do palco
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
└── 📄 package.json
```

## 🎨 As 3 formas de desenhar uma Bézier no navegador

O projeto usa as três, e vale comparar:

```js
// 1) Canvas: o navegador desenha a curva inteira
ctx.moveTo(p0.x, p0.y);
ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
ctx.stroke();
```

```jsx
// 2) SVG: comando "C" do atributo d (usado no EasingEditor)
<path d="M 0 100 C 30 100, 70 0, 100 0" />
```

```js
// 3) Na mão: quando você precisa do PONTO no instante t (usado nos efeitos)
const { x, y } = cubicPoint(p0, p1, p2, p3, t);
```

As duas primeiras só **desenham**. Para **mover** algo pela curva, você precisa da terceira.

## ⚡ Desempenho e acessibilidade

- A logo é reduzida para no máximo **520 px** e as Partículas usam no máximo **3.200 pontos**, para rodar liso em notebook e celular.
- O canvas respeita a **densidade da tela** (`devicePixelRatio`, limitado a 2), então fica nítido em telas retina.
- O loop usa **`requestAnimationFrame`** e para sozinho quando o componente é desmontado.
- Quem ativou **`prefers-reduced-motion`** (pediu menos animação no sistema) abre o site com o palco **pausado**.
- Os pontos P1 e P2 do editor funcionam pelo **teclado**: `Tab` para focar, setas para mover 0,01 e `Shift` + setas para mover 0,1.
- No celular, **arrastar o dedo** sobre o palco empurra as partículas sem rolar a página (`touch-action: none`).

## ☁️ Deploy na Vercel

Importe o repositório em [vercel.com/new](https://vercel.com/new) (preset **Vite**) e clique em **Deploy**. Não há variáveis de ambiente para configurar.

## 📦 Dependências

```json
"dependencies": {
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "react-icons": "^5.7.0"
}
```

- [`react-icons`](https://react-icons.github.io/react-icons/): ícones dos botões e da faixa azul
- **Nenhuma biblioteca de animação**: as curvas, o easing e o comprimento de arco estão escritos à mão em `src/utils/bezier.js`, para estudo.

## 🔗 Links

- [A Primer on Bézier Curves](https://pomax.github.io/bezierinfo/): o guia mais completo e interativo sobre curvas de Bézier
- [cubic-bezier.com](https://cubic-bezier.com/): editor de easing para comparar curvas
- [MDN: `<easing-function>`](https://developer.mozilla.org/pt-BR/docs/Web/CSS/easing-function): a `cubic-bezier()` no CSS
- [MDN: `bezierCurveTo()`](https://developer.mozilla.org/pt-BR/docs/Web/API/CanvasRenderingContext2D/bezierCurveTo): curvas no canvas
- [MDN: comandos de caminho do SVG](https://developer.mozilla.org/pt-BR/docs/Web/SVG/Tutorial/Paths): os comandos `C` e `Q`
- [Wikipédia: Curva de Bézier](https://pt.wikipedia.org/wiki/Curva_de_B%C3%A9zier)

## 🧪 Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Testa o build localmente |
| `npm run lint` | Lint com o oxlint (padrão do template atual do Vite) |

## 📄 Licença
Este projeto está licenciado sob a MIT License.
