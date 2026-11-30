/* =========================================================================
   CURVAS DE BÉZIER: TODA A MATEMÁTICA DO PROJETO ESTÁ AQUI
   =========================================================================

   Uma curva de Bézier cúbica tem 4 pontos:

     P0  ponto inicial  (a curva passa por ele)
     P1  controle 1     (puxa a curva, mas ela não passa por ele)
     P2  controle 2     (puxa a curva, mas ela não passa por ele)
     P3  ponto final    (a curva passa por ele)

   Para cada t entre 0 e 1:

     B(t) = (1-t)³·P0 + 3(1-t)²t·P1 + 3(1-t)t²·P2 + t³·P3

   t = 0 dá P0, t = 1 dá P3, e os valores no meio desenham a curva.
   ========================================================================= */

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const lerp = (a, b, t) => a + (b - a) * t;

/** Interpolação linear entre dois pontos {x, y}. */
export const lerpPoint = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

/** Bézier cúbica em UMA dimensão (só números). Usada no easing e na bandeira. */
export const cubic1D = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

/** Derivada da Bézier cúbica em uma dimensão (a "inclinação" da curva). */
export const cubic1DDerivative = (a, b, c, d, t) => {
  const u = 1 - t;
  return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
};

/** Ponto da Bézier cúbica no instante t. */
export const cubicPoint = (p0, p1, p2, p3, t) => ({
  x: cubic1D(p0.x, p1.x, p2.x, p3.x, t),
  y: cubic1D(p0.y, p1.y, p2.y, p3.y, t),
});

/** Vetor tangente (direção do movimento) no instante t. */
export const cubicTangent = (p0, p1, p2, p3, t) => ({
  x: cubic1DDerivative(p0.x, p1.x, p2.x, p3.x, t),
  y: cubic1DDerivative(p0.y, p1.y, p2.y, p3.y, t),
});

/**
 * Algoritmo de De Casteljau: chega no mesmo ponto da fórmula, mas só com
 * interpolações lineares ("lerps"). Retorna todos os níveis da construção,
 * para podermos DESENHAR como a curva nasce:
 *
 *   nível 0: [P0, P1, P2, P3]
 *   nível 1: 3 pontos (lerp entre vizinhos)
 *   nível 2: 2 pontos
 *   nível 3: 1 ponto  -> é o ponto da curva
 */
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

  return levels;
};

/* =========================================================================
   EASING: A MESMA cubic-bezier() DO CSS
   =========================================================================

   No CSS, P0 = (0, 0) e P3 = (1, 1) são fixos. Você só escolhe P1 e P2:

     transition-timing-function: cubic-bezier(x1, y1, x2, y2);

   x é o TEMPO (0 = começo, 1 = fim) e y é o PROGRESSO da animação.
   O problema: a fórmula recebe t e devolve (x, y), mas nós temos o tempo x
   e queremos y. Então primeiro descobrimos qual t gera aquele x
   (Newton-Raphson, com bisseção de reserva) e depois calculamos y(t).
   ========================================================================= */

export const makeEasing = (x1, y1, x2, y2) => {
  const curveX = (t) => cubic1D(0, x1, x2, 1, t);
  const curveY = (t) => cubic1D(0, y1, y2, 1, t);
  const slopeX = (t) => cubic1DDerivative(0, x1, x2, 1, t);

  const solveT = (x) => {
    // 1) Newton-Raphson: rápido quando a curva é "bem comportada"
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const error = curveX(t) - x;
      if (Math.abs(error) < 1e-6) return t;
      const slope = slopeX(t);
      if (Math.abs(slope) < 1e-6) break;
      t -= error / slope;
    }

    // 2) Bisseção: mais lenta, mas nunca falha (x(t) é crescente em [0, 1])
    let low = 0;
    let high = 1;
    t = x;
    for (let i = 0; i < 40; i += 1) {
      const value = curveX(t);
      if (Math.abs(value - x) < 1e-6) break;
      if (value < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return t;
  };

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return curveY(solveT(x));
  };
};

/** Texto pronto para colar no CSS. */
export const toCss = ({ x1, y1, x2, y2 }) => {
  const f = (n) => Number(n.toFixed(2));
  return `cubic-bezier(${f(x1)}, ${f(y1)}, ${f(x2)}, ${f(y2)})`;
};

/* =========================================================================
   COMPRIMENTO DE ARCO
   =========================================================================

   t andando de 0,1 em 0,1 NÃO faz o ponto andar distâncias iguais: ele
   acelera onde os pontos de controle estão longe e freia onde estão perto.
   Para velocidade constante, medimos o comprimento da curva em vários
   trechos (tabela) e convertemos "distância percorrida" em t.
   ========================================================================= */

export const buildArcTable = (p0, p1, p2, p3, samples = 200) => {
  const table = [{ t: 0, length: 0 }];
  let previous = p0;
  let total = 0;

  for (let i = 1; i <= samples; i += 1) {
    const t = i / samples;
    const point = cubicPoint(p0, p1, p2, p3, t);
    total += Math.hypot(point.x - previous.x, point.y - previous.y);
    table.push({ t, length: total });
    previous = point;
  }

  return { table, total };
};

/** Converte uma fração do comprimento (0 a 1) no t correspondente. */
export const tAtLength = ({ table, total }, fraction) => {
  const target = clamp(fraction) * total;
  let low = 0;
  let high = table.length - 1;

  while (low < high) {
    const mid = (low + high) >> 1;
    if (table[mid].length < target) low = mid + 1;
    else high = mid;
  }

  if (low === 0) return 0;
  const a = table[low - 1];
  const b = table[low];
  const span = b.length - a.length || 1;
  return lerp(a.t, b.t, (target - a.length) / span);
};
