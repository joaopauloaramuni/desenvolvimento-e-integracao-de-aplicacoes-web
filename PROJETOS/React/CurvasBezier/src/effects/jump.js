import { clamp, lerp } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawCaption } from "../utils/draw";

/* =========================================================================
   EFEITO "PULO"
   =========================================================================

   Aqui a curva de Bézier não é um caminho no espaço: é o easing.
   A altura do pulo é o y da sua cubic-bezier() e o tempo é o x.

     subida:  altura = ease(p)            (p vai de 0 a 1)
     descida: altura = 1 - ease(p)        (o mesmo easing, ao contrário)

   Com "ease-out" a logo sobe rápido e flutua no topo. Com "linear" ela
   parece um robô. Com um y acima de 1 ela passa do ponto e volta.

   A logo estica quando está rápida e amassa quando bate no chão
   ("squash and stretch", um dos 12 princípios da animação da Disney).
   ========================================================================= */

const CROUCH = 0.28;
const RISE = 0.62;
const FALL = 0.5;
const LAND = 0.34;
const CYCLE = CROUCH + RISE + FALL + LAND;

export const createJump = (logo, { width, height }) => {
  const fit = fitLogo(logo, width * 0.3, height * 0.36);
  const ground = height * 0.84;
  const jumpHeight = height * 0.42;

  /** Altura (0 = chão, 1 = topo) e amassado (negativo = amassa) no instante. */
  const state = (time, ease) => {
    const local = ((time % CYCLE) + CYCLE) % CYCLE;
    const jump = Math.floor(time / CYCLE);

    if (local < CROUCH) {
      const p = local / CROUCH;
      return { lift: 0, squash: -Math.sin(p * Math.PI) * 0.18, flight: 0, jump };
    }
    if (local < CROUCH + RISE) {
      const p = (local - CROUCH) / RISE;
      return { lift: ease(p), squash: (1 - p) * 0.16, flight: p * 0.5, jump };
    }
    if (local < CROUCH + RISE + FALL) {
      const p = (local - CROUCH - RISE) / FALL;
      return { lift: 1 - ease(p), squash: p * 0.14, flight: 0.5 + p * 0.5, jump };
    }
    const p = (local - CROUCH - RISE - FALL) / LAND;
    return { lift: 0, squash: -Math.sin(p * Math.PI) * 0.26 * (1 - p * 0.4), flight: 1, jump };
  };

  const draw = (ctx, time, { ease, showCurves, theme }) => {
    const { lift, squash, flight, jump } = state(time, ease);
    const y = ground - lift * jumpHeight;

    // ----- Sombra no chão: menor e mais clara quanto mais alto -----
    const shadowScale = 1 - clamp(lift, 0, 1.3) * 0.55;
    ctx.save();
    ctx.fillStyle = theme.shadow;
    ctx.globalAlpha = 0.55 * shadowScale;
    ctx.beginPath();
    ctx.ellipse(width / 2, ground + 6, (fit.width / 2) * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ----- A logo: pivô embaixo, para amassar contra o chão -----
    const scaleY = 1 + squash;
    const scaleX = 1 - squash * 0.7;
    // Um pulo sim, um não: dá uma cambalhota usando o mesmo easing
    const spin = jump % 2 === 1 && flight > 0 && flight < 1 ? ease(flight) * Math.PI * 2 : 0;

    ctx.save();
    ctx.translate(width / 2, y);
    ctx.translate(0, -fit.height / 2);
    ctx.rotate(spin);
    ctx.translate(0, fit.height / 2);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(logo.canvas, -fit.width / 2, -fit.height, fit.width, fit.height);
    ctx.restore();

    // ----- Modo didático: o gráfico altura × tempo -----
    if (showCurves) {
      const box = { x: 18, y: 44, w: Math.min(220, width * 0.3), h: Math.min(120, height * 0.26) };
      const local = ((time % CYCLE) + CYCLE) % CYCLE;

      ctx.save();
      ctx.strokeStyle = theme.faint;
      ctx.strokeRect(box.x, box.y, box.w, box.h);

      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 160; i += 1) {
        const sample = state((i / 160) * CYCLE, ease);
        const px = box.x + (i / 160) * box.w;
        const py = box.y + box.h - clamp(sample.lift, -0.2, 1.3) * box.h * 0.75 - box.h * 0.12;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const markerX = box.x + (local / CYCLE) * box.w;
      const markerY = box.y + box.h - clamp(lift, -0.2, 1.3) * box.h * 0.75 - box.h * 0.12;
      ctx.fillStyle = theme.anchor;
      ctx.beginPath();
      ctx.arc(markerX, markerY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Linha da altura até a logo
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = theme.handle;
      ctx.beginPath();
      ctx.moveTo(width / 2 + fit.width / 2 + 14, ground);
      ctx.lineTo(width / 2 + fit.width / 2 + 14, y);
      ctx.stroke();
      ctx.restore();

      drawCaption(ctx, `Altura × tempo (a sua cubic-bezier)  ·  altura = ${lift.toFixed(2)}`, theme);
      drawCaption(ctx, `${Math.round(lift * 100)}%`, theme, width / 2 + fit.width / 2 + 20, lerp(ground, y, 0.5));
    }
  };

  return { draw };
};
