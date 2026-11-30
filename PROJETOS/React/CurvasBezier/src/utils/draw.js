/* =========================================================================
   DESENHO DAS CURVAS (modo "Mostrar curvas")
   ========================================================================= */

/** Curva cúbica usando a função nativa do canvas: bezierCurveTo. */
export const strokeCubic = (ctx, p0, p1, p2, p3, color, width = 2, dash = []) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.stroke();
  ctx.restore();
};

/** Hastes (P0→P1 e P2→P3) e os quatro pontos, com rótulos. */
export const drawHandles = (ctx, [p0, p1, p2, p3], theme, labels = true) => {
  ctx.save();

  ctx.strokeStyle = theme.handle;
  ctx.lineWidth = 1.25;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.moveTo(p3.x, p3.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
  ctx.setLineDash([]);

  [p0, p1, p2, p3].forEach((point, index) => {
    const isAnchor = index === 0 || index === 3;
    ctx.fillStyle = isAnchor ? theme.anchor : theme.background;
    ctx.strokeStyle = isAnchor ? theme.anchor : theme.handle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (isAnchor) ctx.rect(point.x - 4.5, point.y - 4.5, 9, 9);
    else ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (labels) {
      ctx.fillStyle = theme.text;
      ctx.font = "600 11px Montserrat, sans-serif";
      ctx.fillText(`P${index}`, point.x + 8, point.y - 8);
    }
  });

  ctx.restore();
};

/**
 * Construção de De Casteljau: as linhas intermediárias que "dobram" até
 * chegar no ponto da curva. levels vem de deCasteljau() em bezier.js.
 */
export const drawConstruction = (ctx, levels, theme) => {
  ctx.save();

  levels.slice(1, -1).forEach((level, index) => {
    ctx.strokeStyle = theme.construction[index % theme.construction.length];
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    level.forEach((point, i) => (i === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y)));
    ctx.stroke();
    level.forEach((point) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const [result] = levels[levels.length - 1];
  ctx.fillStyle = theme.anchor;
  ctx.beginPath();
  ctx.arc(result.x, result.y, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

/** Seta simples (usada para mostrar a tangente). */
export const drawArrow = (ctx, from, to, color) => {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - 10 * Math.cos(angle - 0.45), to.y - 10 * Math.sin(angle - 0.45));
  ctx.lineTo(to.x - 10 * Math.cos(angle + 0.45), to.y - 10 * Math.sin(angle + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

/** Legenda no canto do palco. */
export const drawCaption = (ctx, text, theme, x = 16, y = 26) => {
  ctx.save();
  ctx.font = "500 12px Montserrat, sans-serif";
  ctx.fillStyle = theme.text;
  ctx.fillText(text, x, y);
  ctx.restore();
};
