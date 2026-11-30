import { buildArcTable, cubicPoint, cubicTangent, deCasteljau, tAtLength } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawArrow, drawCaption, drawConstruction, drawHandles, strokeCubic } from "../utils/draw";

/* =========================================================================
   EFEITO "ÓRBITA"
   =========================================================================

   Um caminho em forma de ∞ feito de 4 curvas cúbicas emendadas. Na emenda,
   o último controle de uma curva e o primeiro da próxima ficam alinhados
   com o ponto de encontro: por isso não aparece "bico" (continuidade C1).
   É assim que a ferramenta Caneta do Figma, Illustrator e Inkscape funciona.

   A logo percorre um trecho por vez. Dentro de cada trecho o easing decide
   a velocidade, e a tangente (derivada) inclina a logo nas curvas.
   ========================================================================= */

const SEGMENT_TIME = 1.25; // segundos por trecho
const TRAIL = 7; // quantos "fantasmas" atrás da logo

export const createOrbit = (logo, { width, height }) => {
  const c = { x: width / 2, y: height / 2 };
  const w = width * 0.32;
  const h = height * 0.3;

  // ----- As 4 curvas do ∞ -----
  const segments = [
    [c, { x: c.x + w * 0.35, y: c.y - h }, { x: c.x + w, y: c.y - h }, { x: c.x + w, y: c.y }],
    [{ x: c.x + w, y: c.y }, { x: c.x + w, y: c.y + h }, { x: c.x + w * 0.35, y: c.y + h }, c],
    [c, { x: c.x - w * 0.35, y: c.y - h }, { x: c.x - w, y: c.y - h }, { x: c.x - w, y: c.y }],
    [{ x: c.x - w, y: c.y }, { x: c.x - w, y: c.y + h }, { x: c.x - w * 0.35, y: c.y + h }, c],
  ];

  // Tabela de comprimento: com easing linear a velocidade fica constante
  const arcTables = segments.map((segment) => buildArcTable(...segment));

  const fit = fitLogo(logo, width * 0.24, height * 0.36);

  /** Onde a logo está no instante `time`. */
  const locate = (time, ease) => {
    const total = segments.length * SEGMENT_TIME;
    const local = ((time % total) + total) % total;
    const index = Math.floor(local / SEGMENT_TIME);
    const raw = (local - index * SEGMENT_TIME) / SEGMENT_TIME;
    const t = tAtLength(arcTables[index], ease(raw));
    const segment = segments[index];

    return {
      index,
      t,
      point: cubicPoint(...segment, t),
      tangent: cubicTangent(...segment, t),
    };
  };

  /** Inclina a logo na direção do movimento, sem deixá-la de cabeça para baixo. */
  const bank = ({ x, y }) => {
    let angle = Math.atan2(y, x);
    if (angle > Math.PI / 2) angle -= Math.PI;
    if (angle < -Math.PI / 2) angle += Math.PI;
    return angle * 0.45;
  };

  const drawLogo = (ctx, { point, tangent }, alpha, scale = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(point.x, point.y);
    ctx.rotate(bank(tangent));
    ctx.drawImage(logo.canvas, (-fit.width * scale) / 2, (-fit.height * scale) / 2, fit.width * scale, fit.height * scale);
    ctx.restore();
  };

  const draw = (ctx, time, { ease, showCurves, theme }) => {
    // Caminho sempre visível, bem fraco
    segments.forEach((segment) => strokeCubic(ctx, ...segment, theme.faint, showCurves ? 1.5 : 1, showCurves ? [] : [2, 8]));

    // Rastro: a mesma conta, alguns instantes atrás
    for (let i = TRAIL; i >= 1; i -= 1) {
      drawLogo(ctx, locate(time - i * 0.045, ease), 0.05 + (TRAIL - i) * 0.025, 1 - i * 0.03);
    }

    const now = locate(time, ease);
    drawLogo(ctx, now, 1);

    if (showCurves) {
      const segment = segments[now.index];
      strokeCubic(ctx, ...segment, theme.accent, 3);
      segments.forEach((s) => drawHandles(ctx, s, theme, s === segment));
      drawConstruction(ctx, deCasteljau(segment, now.t), theme);

      const length = Math.hypot(now.tangent.x, now.tangent.y) || 1;
      drawArrow(
        ctx,
        now.point,
        { x: now.point.x + (now.tangent.x / length) * 70, y: now.point.y + (now.tangent.y / length) * 70 },
        theme.anchor,
      );

      drawCaption(ctx, `Trecho ${now.index + 1} de 4  ·  t = ${now.t.toFixed(2)}  ·  seta = tangente B′(t)`, theme);
    }
  };

  return { draw };
};
