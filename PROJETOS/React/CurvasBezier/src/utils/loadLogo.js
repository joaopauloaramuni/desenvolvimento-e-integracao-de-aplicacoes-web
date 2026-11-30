/* =========================================================================
   CARREGAR A LOGO
   =========================================================================

   1. Abre a imagem (PNG, JPG, SVG, WEBP...).
   2. Reduz para no máximo MAX_SIZE pixels (as animações ficam leves).
   3. Se a imagem não tem transparência, apaga a cor do fundo
      (a cor dos cantos), para sobrar só o desenho da logo.
   4. Corta as bordas vazias.

   Devolve um <canvas> que os efeitos usam como se fosse a própria imagem.
   ========================================================================= */

const MAX_SIZE = 520;

const openImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível abrir esta imagem."));
    image.src = src;
  });

const colorDistance = (data, index, color) =>
  Math.hypot(data[index] - color[0], data[index + 1] - color[1], data[index + 2] - color[2]);

/** Média da cor dos quatro cantos: é o nosso palpite para a cor do fundo. */
const cornerColor = (data, width, height) => {
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  const sum = [0, 0, 0];

  corners.forEach((pixel) => {
    sum[0] += data[pixel * 4];
    sum[1] += data[pixel * 4 + 1];
    sum[2] += data[pixel * 4 + 2];
  });

  return sum.map((value) => value / 4);
};

/** Se mais da metade da borda já é transparente, a imagem já não tem fundo. */
const hasTransparentBorder = (data, width, height) => {
  let transparent = 0;
  let total = 0;

  const check = (x, y) => {
    total += 1;
    if (data[(y * width + x) * 4 + 3] < 20) transparent += 1;
  };

  for (let x = 0; x < width; x += 2) {
    check(x, 0);
    check(x, height - 1);
  }
  for (let y = 0; y < height; y += 2) {
    check(0, y);
    check(width - 1, y);
  }

  return transparent / total > 0.5;
};

const removeBackground = (imageData) => {
  const { data, width, height } = imageData;
  if (hasTransparentBorder(data, width, height)) return;

  const background = cornerColor(data, width, height);

  // Perto da cor do fundo: some. Um pouco longe: fica meio transparente
  // (borda suave). Longe: fica como está.
  const HARD = 28;
  const SOFT = 70;

  for (let i = 0; i < data.length; i += 4) {
    const distance = colorDistance(data, i, background);
    if (distance < HARD) data[i + 3] = 0;
    else if (distance < SOFT) data[i + 3] *= (distance - HARD) / (SOFT - HARD);
  }
};

/** Retângulo que contém todos os pixels visíveis. */
const visibleBounds = ({ data, width, height }) => {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < 0) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
};

export const loadLogo = async (src, { removeBg = true } = {}) => {
  const image = await openImage(src);

  // SVG sem width/height pode chegar com tamanho 0
  const naturalWidth = image.naturalWidth || 512;
  const naturalHeight = image.naturalHeight || 512;
  const scale = Math.min(1, MAX_SIZE / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const work = document.createElement("canvas");
  work.width = width;
  work.height = height;
  const workCtx = work.getContext("2d", { willReadFrequently: true });
  workCtx.drawImage(image, 0, 0, width, height);

  const imageData = workCtx.getImageData(0, 0, width, height);
  if (removeBg) removeBackground(imageData);

  const bounds = visibleBounds(imageData);
  if (!bounds) throw new Error("A imagem ficou vazia. Tente desligar “Remover fundo”.");

  workCtx.putImageData(imageData, 0, 0);

  // Corta as bordas vazias
  const canvas = document.createElement("canvas");
  canvas.width = bounds.width;
  canvas.height = bounds.height;
  canvas
    .getContext("2d")
    .drawImage(work, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);

  return {
    canvas,
    width: bounds.width,
    height: bounds.height,
    pixels: canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, bounds.width, bounds.height),
  };
};

/** Tamanho da logo para caber numa caixa, mantendo a proporção. */
export const fitLogo = (logo, boxWidth, boxHeight) => {
  const scale = Math.min(boxWidth / logo.width, boxHeight / logo.height);
  return { width: logo.width * scale, height: logo.height * scale, scale };
};
