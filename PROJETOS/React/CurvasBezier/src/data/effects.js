import { TbArrowBigUpLines, TbFlag, TbGrain, TbInfinity } from "react-icons/tb";
import { createParticles } from "../effects/particles";
import { createFlag } from "../effects/flag";
import { createOrbit } from "../effects/orbit";
import { createJump } from "../effects/jump";

/**
 * Os 4 efeitos. Para criar um 5º, escreva src/effects/meuEfeito.js com uma
 * função create(logo, { width, height }) que devolve { draw(ctx, time, opcoes) }
 * e adicione um item nesta lista.
 */
const EFFECTS = [
  {
    id: "particulas",
    label: "Partículas",
    icon: TbGrain,
    create: createParticles,
    file: "src/effects/particles.js",
    description:
      "A logo é desmontada em milhares de pontos. Cada ponto tem a sua própria curva de Bézier cúbica: sai de fora da tela (P0), é puxado por dois controles (P1 e P2) e pousa no seu lugar na logo (P3).",
    bezier:
      "Uma curva por partícula, com P1 e P2 sorteados. O easing decide a velocidade em cada trecho. Passe o mouse sobre a logo montada para empurrar os pontos.",
    code: `// P0 = de onde vem, P3 = lugar na logo
const curve = [start, control1, control2, target];

// k vai de 0 a 1 ao longo do tempo, passando pelo easing
const k = ease(progress);
const { x, y } = cubicPoint(...curve, k);

ctx.fillRect(x, y, size, size);`,
  },
  {
    id: "bandeira",
    label: "Bandeira",
    icon: TbFlag,
    create: createFlag,
    file: "src/effects/flag.js",
    description:
      "A logo é fatiada em tiras verticais. Uma única curva de Bézier funciona como a espinha da bandeira: cada tira sobe ou desce até encostar nela, e a inclinação da curva vira luz e sombra.",
    bezier:
      "Os controles ficam em x = 0, ⅓, ⅔ e 1, o que faz x(t) = t. Assim a tira na posição u usa direto y = B(u). P0 fica preso no mastro; P1, P2 e P3 sobem e descem com o easing.",
    code: `// y de cada ponto de controle (o x é fixo: 0, 1/3, 2/3, 1)
const y1 = lerp(-A, A, swing(time, 0, ease));

for (let i = 0; i < strips; i++) {
  const u = i / strips;
  const offset = cubic1D(0, y1, y2, y3, u);        // altura
  const slope = cubic1DDerivative(0, y1, y2, y3, u); // sombra

  ctx.drawImage(logo, sx, 0, sw, h, dx, top + offset, dw, h);
}`,
  },
  {
    id: "orbita",
    label: "Órbita",
    icon: TbInfinity,
    create: createOrbit,
    file: "src/effects/orbit.js",
    description:
      "A logo percorre um ∞ feito de quatro curvas cúbicas emendadas, deixando um rastro. Ela se inclina nas curvas seguindo a tangente, como um carro numa pista.",
    bezier:
      "Nas emendas, o controle que chega e o que sai ficam alinhados com o ponto de encontro, então a pista não tem bicos. A tabela de comprimento de arco deixa a velocidade constante; o easing acelera e freia em cada trecho.",
    code: `// 4 cúbicas emendadas formam o ∞
const segment = segments[index];

// fração da distância -> t (velocidade constante)
const t = tAtLength(arcTables[index], ease(raw));

const point = cubicPoint(...segment, t);
const tangent = cubicTangent(...segment, t); // B'(t)

ctx.rotate(Math.atan2(tangent.y, tangent.x) * 0.45);`,
  },
  {
    id: "pulo",
    label: "Pulo",
    icon: TbArrowBigUpLines,
    create: createJump,
    file: "src/effects/jump.js",
    description:
      "A logo agacha, pula, gira de vez em quando e amassa ao tocar o chão. É o efeito em que a mudança do easing aparece com mais clareza.",
    bezier:
      "Aqui a Bézier é o próprio easing: a altura do pulo é o y da cubic-bezier() e o tempo é o x. A descida usa o mesmo easing ao contrário. Teste o preset Elástico: com y acima de 1 a logo passa do topo e volta.",
    code: `// subida: o y da cubic-bezier vira altura
const lift = ease(p);            // p = tempo da subida, 0 a 1
const y = ground - lift * jumpHeight;

// descida: o mesmo easing, espelhado
const fall = 1 - ease(p);

// esticar e amassar
ctx.scale(1 - squash * 0.7, 1 + squash);`,
  },
];

export default EFFECTS;
