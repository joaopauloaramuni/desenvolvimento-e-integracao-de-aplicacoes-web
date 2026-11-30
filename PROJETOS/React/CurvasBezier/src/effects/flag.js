import { clamp, cubic1D, cubic1DDerivative, lerp } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawCaption, drawHandles, strokeCubic } from "../utils/draw";

/* =========================================================================
   EFEITO "BANDEIRA"
   =========================================================================

   A logo é fatiada em tiras verticais finas. Uma curva de Bézier (a
   "espinha") diz quanto cada tira sobe ou desce.

   Truque: com os controles em x = 0, 1/3, 2/3 e 1, o x da curva fica
   exatamente igual a t. Então, para a tira na posição u (0 a 1), basta
   calcular y = B(u). Os controles P1, P2 e P3 sobem e descem com o easing,
   e a logo inteira ondula. P0 fica preso: é o "mastro".
   ========================================================================= */

const STRIP = 3; // largura de cada tira, em pixels de tela
const PERIOD = 1.6; // segundos para um controle ir de baixo até em cima

/** Vai e volta entre 0 e 1, passando pelo easing nas duas direções. */
const swing = (time, offset, ease) => {
  const phase = (((time + offset) / PERIOD) % 2 + 2) % 2;
  return phase < 1 ? ease(phase) : 1 - ease(phase - 1);
};

export const createFlag = (logo, { width, height }) => {
  const fit = fitLogo(logo, width * 0.62, height * 0.62);
  const left = (width - fit.width) / 2;
  const top = (height - fit.height) / 2;
  const amplitude = Math.min(fit.height * 0.22, height * 0.12);
  const strips = Math.max(24, Math.round(fit.width / STRIP));

  // Camada de apoio: desenhamos as tiras aqui e depois aplicamos a sombra
  // só onde existe logo (composição "source-atop")
  const layer = document.createElement("canvas");
  const layerCtx = layer.getContext("2d");

  const draw = (ctx, time, { ease, showCurves, theme }) => {
    const dpr = ctx.getTransform().a;
    if (layer.width !== Math.round(width * dpr)) {
      layer.width = Math.round(width * dpr);
      layer.height = Math.round(height * dpr);
    }
    layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layerCtx.clearRect(0, 0, width, height);

    // ----- Os 4 valores da espinha (só o y; o x é fixo) -----
    const y0 = 0;
    const y1 = lerp(-amplitude, amplitude, swing(time, 0, ease)) * 1.6;
    const y2 = lerp(-amplitude, amplitude, swing(time, -0.55, ease)) * 1.6;
    const y3 = lerp(-amplitude, amplitude, swing(time, -1.1, ease)) * 0.9;

    const sliceWidth = logo.width / strips;
    const destWidth = fit.width / strips;

    for (let i = 0; i < strips; i += 1) {
      const u = (i + 0.5) / strips;
      const offset = cubic1D(y0, y1, y2, y3, u);
      const slope = cubic1DDerivative(y0, y1, y2, y3, u) / fit.width;

      // Onde a curva "inclina", a tira fica um pouco mais curta (perspectiva)
      const squeeze = 1 - Math.min(0.12, Math.abs(slope) * 0.25);

      layerCtx.drawImage(
        logo.canvas,
        i * sliceWidth,
        0,
        sliceWidth + 0.5,
        logo.height,
        left + i * destWidth,
        top + offset + (fit.height * (1 - squeeze)) / 2,
        destWidth + 0.75, // sobreposição mínima: evita frestas entre as tiras
        fit.height * squeeze,
      );

      // Luz e sombra pela inclinação da curva (derivada)
      const shade = clamp(slope * 1.8, -0.35, 0.35);
      layerCtx.globalCompositeOperation = "source-atop";
      layerCtx.fillStyle = shade > 0 ? `rgba(0, 0, 0, ${shade})` : `rgba(255, 255, 255, ${-shade * 0.7})`;
      layerCtx.fillRect(left + i * destWidth, 0, destWidth + 0.75, height);
      layerCtx.globalCompositeOperation = "source-over";
    }

    ctx.drawImage(layer, 0, 0, width, height);

    // ----- Modo didático: a espinha e seus pontos -----
    if (showCurves) {
      const baseY = top + fit.height / 2;
      const spine = [
        { x: left, y: baseY + y0 },
        { x: left + fit.width / 3, y: baseY + y1 },
        { x: left + (fit.width * 2) / 3, y: baseY + y2 },
        { x: left + fit.width, y: baseY + y3 },
      ];

      strokeCubic(ctx, spine[0], { x: spine[1].x, y: baseY }, { x: spine[2].x, y: baseY }, { x: spine[3].x, y: baseY }, theme.faint, 1, [3, 5]);
      strokeCubic(ctx, ...spine, theme.accent, 3);
      drawHandles(ctx, spine, theme);

      // Algumas tiras marcadas, para ver que cada uma segue a curva
      ctx.save();
      ctx.strokeStyle = theme.faint;
      for (let i = 0; i <= 8; i += 1) {
        const u = i / 8;
        const x = left + u * fit.width;
        const y = baseY + cubic1D(y0, y1, y2, y3, u);
        ctx.beginPath();
        ctx.moveTo(x, y - fit.height / 2);
        ctx.lineTo(x, y + fit.height / 2);
        ctx.stroke();
      }
      ctx.restore();

      drawCaption(ctx, `${strips} tiras  ·  cada tira sobe ou desce y = B(u), com x(t) = t`, theme);
    }
  };

  return { draw };
};
