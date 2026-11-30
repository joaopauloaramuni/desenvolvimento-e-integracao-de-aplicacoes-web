/**
 * Easings prontos. Os cinco primeiros são as palavras-chave do CSS
 * (ease, linear, ease-in...), que por dentro são exatamente estas cubic-bezier.
 */
export const EASING_PRESETS = [
  { id: "ease", label: "ease", value: { x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 } },
  { id: "linear", label: "linear", value: { x1: 0, y1: 0, x2: 1, y2: 1 } },
  { id: "ease-in", label: "ease-in", value: { x1: 0.42, y1: 0, x2: 1, y2: 1 } },
  { id: "ease-out", label: "ease-out", value: { x1: 0, y1: 0, x2: 0.58, y2: 1 } },
  { id: "ease-in-out", label: "ease-in-out", value: { x1: 0.42, y1: 0, x2: 0.58, y2: 1 } },
  { id: "elastico", label: "Elástico", value: { x1: 0.68, y1: -0.55, x2: 0.27, y2: 1.55 } },
];

export const DEFAULT_EASING = { x1: 0.65, y1: 0, x2: 0.35, y2: 1 };

/**
 * Fundos do palco. As cores de "curves" são as do modo "Mostrar curvas".
 * O fundo é pintado dentro do canvas, então também aparece no vídeo gravado.
 */
export const STAGE_THEMES = {
  puc: {
    label: "Azul PUC",
    background: ["#00334f", "#005380"],
    curves: {
      background: "#00334f",
      accent: "#7cc7f0",
      anchor: "#ffffff",
      handle: "rgba(255, 255, 255, 0.75)",
      text: "rgba(255, 255, 255, 0.85)",
      faint: "rgba(255, 255, 255, 0.16)",
      shadow: "#001a29",
      construction: ["#ffd166", "#ff9f80"],
    },
  },
  escuro: {
    label: "Escuro",
    background: ["#0f172a", "#1e293b"],
    curves: {
      background: "#0f172a",
      accent: "#4fa8d8",
      anchor: "#ffffff",
      handle: "rgba(226, 232, 240, 0.7)",
      text: "rgba(226, 232, 240, 0.85)",
      faint: "rgba(226, 232, 240, 0.14)",
      shadow: "#000000",
      construction: ["#ffd166", "#ff9f80"],
    },
  },
  claro: {
    label: "Claro",
    background: ["#ffffff", "#e8f1f7"],
    curves: {
      background: "#ffffff",
      accent: "#005380",
      anchor: "#00334f",
      handle: "rgba(0, 51, 79, 0.55)",
      text: "rgba(0, 51, 79, 0.85)",
      faint: "rgba(0, 51, 79, 0.14)",
      shadow: "#00334f",
      construction: ["#d97706", "#db2777"],
    },
  },
};
