import { clamp, cubicPoint, deCasteljau, lerp } from "../utils/bezier";
import { fitLogo } from "../utils/loadLogo";
import { drawConstruction, drawHandles, drawCaption, strokeCubic } from "../utils/draw";

/* =========================================================================
   EFEITO "PARTÍCULAS"
   =========================================================================

   A logo vira milhares de quadradinhos. Cada um tem a SUA curva de Bézier:

     P0 = um ponto fora da logo (de onde ele vem)
     P1 = controle perto de P0 (define a saída da curva)
     P2 = controle perto do destino (define a chegada)
     P3 = o lugar do pixel na logo

   Cada partícula anda pela sua curva com o easing escolhido no editor.
   ========================================================================= */

const MAX_PARTICLES = 3200;

// Tempo de cada fase do ciclo, em segundos
const ASSEMBLE = 2.4;
const HOLD = 2.2;
const SCATTER = 1.8;
const REST = 0.5;
const CYCLE = ASSEMBLE + HOLD + SCATTER + REST;
const STAGGER = 0.7; // atraso máximo entre a primeira e a última partícula

const random = (min, max) => min + Math.random() * (max - min);

export const createParticles = (logo, { width, height }) => {
  const fit = fitLogo(logo, width * 0.62, height * 0.72);
  const left = (width - fit.width) / 2;
  const top = (height - fit.height) / 2;
  const center = { x: width / 2, y: height / 2 };
  const radius = Math.hypot(width, height) * 0.6;

  // ----- 1) Escolhe os pixels da logo que viram partículas -----
  const { data } = logo.pixels;
  let visible = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) visible += 1;

  const gap = Math.max(1, Math.ceil(Math.sqrt(visible / MAX_PARTICLES)));
  const size = Math.max(1.4, gap * fit.scale * 0.92);

  const particles = [];
  for (let y = 0; y < logo.height; y += gap) {
    for (let x = 0; x < logo.width; x += gap) {
      const index = (y * logo.width + x) * 4;
      if (data[index + 3] <= 128) continue;

      const target = { x: left + x * fit.scale, y: top + y * fit.scale };

      // ----- 2) Monta a curva de Bézier desta partícula -----
      const angle = random(0, Math.PI * 2);
      const start = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
      const swirl = random(0.35, 0.8) * (Math.random() < 0.5 ? -1 : 1);
      const control1 = {
        x: lerp(start.x, target.x, 0.35) - Math.sin(angle) * radius * swirl,
        y: lerp(start.y, target.y, 0.35) + Math.cos(angle) * radius * swirl,
      };
      const control2 = {
        x: target.x + random(-0.25, 0.25) * width,
        y: target.y + random(-0.35, 0.35) * height,
      };

      particles.push({
        curve: [start, control1, control2, target],
        color: `rgba(${data[index]}, ${data[index + 1]}, ${data[index + 2]}, ${data[index + 3] / 255})`,
        // Atraso: varre da esquerda para a direita, com um pouco de sorte
        delay: (x / logo.width) * STAGGER * 0.75 + random(0, STAGGER * 0.25),
        offsetX: 0,
        offsetY: 0,
      });
    }
  }

  // A partícula "guia", que mostra a construção de De Casteljau
  const guide = particles[Math.floor(particles.length * 0.42)];

  /** Progresso (0 a 1) da partícula no ciclo, já com o easing aplicado. */
  const progressOf = (particle, local, ease) => {
    if (local < ASSEMBLE) {
      return ease(clamp((local - particle.delay) / (ASSEMBLE - STAGGER)));
    }
    if (local < ASSEMBLE + HOLD) return 1;
    if (local < ASSEMBLE + HOLD + SCATTER) {
      const raw = clamp((local - ASSEMBLE - HOLD - particle.delay * 0.6) / (SCATTER - STAGGER * 0.6));
      return 1 - ease(raw);
    }
    return 0;
  };

  const draw = (ctx, time, { ease, showCurves, pointer, theme }) => {
    const local = time % CYCLE;

    // ----- Curvas de algumas partículas (modo didático) -----
    if (showCurves) {
      for (let i = 0; i < particles.length; i += Math.max(1, Math.floor(particles.length / 70))) {
        strokeCubic(ctx, ...particles[i].curve, theme.faint, 1);
      }
    }

    // ----- As partículas -----
    for (const particle of particles) {
      const k = progressOf(particle, local, ease);
      const point = cubicPoint(...particle.curve, k);

      // O mouse empurra as partículas (com mola para voltarem)
      let pushX = 0;
      let pushY = 0;
      if (pointer) {
        const dx = point.x - pointer.x;
        const dy = point.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const reach = 90;
        if (distance < reach && distance > 0.01) {
          const force = ((reach - distance) / reach) * 34;
          pushX = (dx / distance) * force;
          pushY = (dy / distance) * force;
        }
      }
      particle.offsetX += (pushX - particle.offsetX) * 0.16;
      particle.offsetY += (pushY - particle.offsetY) * 0.16;

      ctx.fillStyle = particle.color;
      ctx.fillRect(point.x + particle.offsetX, point.y + particle.offsetY, size, size);
    }

    // ----- Construção de uma partícula, passo a passo -----
    if (showCurves && guide) {
      const k = progressOf(guide, local, ease);
      strokeCubic(ctx, ...guide.curve, theme.accent, 2.5);
      drawHandles(ctx, guide.curve, theme);
      drawConstruction(ctx, deCasteljau(guide.curve, k), theme);
      drawCaption(ctx, `Partícula guia: t = ${k.toFixed(2)}  ·  ${particles.length} partículas, cada uma com a sua curva`, theme);
    }
  };

  return { draw };
};
