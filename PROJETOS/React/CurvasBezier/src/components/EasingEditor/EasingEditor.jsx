import { useRef, useState } from "react";
import CodeBlock from "../CodeBlock/CodeBlock";
import { clamp, toCss } from "../../utils/bezier";
import { EASING_PRESETS } from "../../data/presets";
import "./EasingEditor.css";

/* -------------------------------------------------------------------------
   Coordenadas do gráfico (dentro do viewBox do SVG)
   x: 0 a 1  (tempo)
   y: -0,6 a 1,6 (progresso; pode passar de 0 e de 1 para "ir além e voltar")
   ------------------------------------------------------------------------- */
const VIEW_W = 280;
const VIEW_H = 262;
const PAD_X = 20;
const PAD_TOP = 5;
const UNIT_X = 240;
const UNIT_Y = 115;
const Y_MIN = -0.6;
const Y_MAX = 1.6;

const toSvg = (x, y) => ({ x: PAD_X + x * UNIT_X, y: PAD_TOP + (Y_MAX - y) * UNIT_Y });
const fromSvg = (px, py) => ({ x: (px - PAD_X) / UNIT_X, y: Y_MAX - (py - PAD_TOP) / UNIT_Y });

const round = (n) => Math.round(n * 100) / 100;

/**
 * Editor da cubic-bezier(): arraste P1 e P2 (ou use as setas do teclado).
 * P0 = (0, 0) e P3 = (1, 1) são fixos, como no CSS.
 */
const EasingEditor = ({ value, onChange, paused }) => {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null);

  const p0 = toSvg(0, 0);
  const p1 = toSvg(value.x1, value.y1);
  const p2 = toSvg(value.x2, value.y2);
  const p3 = toSvg(1, 1);
  const css = toCss(value);

  const move = (handle, x, y) => {
    const next = { ...value };
    next[`x${handle}`] = round(clamp(x, 0, 1));
    next[`y${handle}`] = round(clamp(y, Y_MIN, Y_MAX));
    onChange(next);
  };

  // ----- Arrastar com mouse ou dedo -----
  const onPointerMove = (event) => {
    if (!dragging) return;
    const matrix = svgRef.current.getScreenCTM().inverse();
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    const { x, y } = fromSvg(point.x, point.y);
    move(dragging, x, y);
  };

  const startDrag = (handle) => (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(handle);
  };

  // ----- Teclado: setas movem 0,01 (com Shift, 0,1) -----
  const onKeyDown = (handle) => (event) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const delta = moves[event.key];
    if (!delta) return;
    event.preventDefault();
    move(handle, value[`x${handle}`] + delta[0], value[`y${handle}`] + delta[1]);
  };

  const box = { a: toSvg(0, 1), b: toSvg(1, 0) };
  const activePreset = EASING_PRESETS.find(({ value: preset }) => toCss(preset) === css);

  return (
    <section className="easing-editor" aria-labelledby="easing-title">
      <h2 id="easing-title">Easing (a velocidade da animação)</h2>
      <p className="easing-hint">
        Arraste os pontos <strong>P1</strong> e <strong>P2</strong>. O eixo horizontal é o tempo e o vertical é o
        progresso. Todos os efeitos usam esta curva.
      </p>

      <svg
        ref={svgRef}
        className={`easing-graph${dragging ? " is-dragging" : ""}`}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(null)}
        onPointerCancel={() => setDragging(null)}
      >
        {/* Quadrado 0..1 */}
        <rect className="easing-box" x={box.a.x} y={box.a.y} width={box.b.x - box.a.x} height={box.b.y - box.a.y} />
        <line className="easing-linear" x1={p0.x} y1={p0.y} x2={p3.x} y2={p3.y} />

        <text className="easing-axis" x={box.b.x} y={box.b.y + 16} textAnchor="end">
          tempo
        </text>
        <text className="easing-axis" x={box.a.x + 4} y={box.a.y - 6}>
          progresso
        </text>

        {/* Hastes */}
        <line className="easing-handle" x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} />
        <line className="easing-handle" x1={p3.x} y1={p3.y} x2={p2.x} y2={p2.y} />

        {/* A curva: o próprio SVG sabe desenhar Bézier com o comando "C" */}
        <path className="easing-curve" d={`M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`} />

        <rect className="easing-anchor" x={p0.x - 4} y={p0.y - 4} width="8" height="8" />
        <rect className="easing-anchor" x={p3.x - 4} y={p3.y - 4} width="8" height="8" />

        {[
          [1, p1],
          [2, p2],
        ].map(([handle, point]) => (
          <g key={handle}>
            <circle
              className="easing-point"
              cx={point.x}
              cy={point.y}
              r="9"
              tabIndex={0}
              role="slider"
              aria-label={`Ponto de controle P${handle}`}
              aria-valuetext={`x ${value[`x${handle}`]}, y ${value[`y${handle}`]}`}
              onPointerDown={startDrag(handle)}
              onKeyDown={onKeyDown(handle)}
            />
            <text className="easing-label" x={point.x + 12} y={point.y - 10}>
              P{handle}
            </text>
          </g>
        ))}
      </svg>

      <div className="easing-presets" role="group" aria-label="Easings prontos">
        {EASING_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={activePreset?.id === preset.id ? "is-active" : ""}
            onClick={() => onChange(preset.value)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Corrida: a mesma curva, rodando no CSS puro */}
      <div className="easing-race" style={{ "--race-state": paused ? "paused" : "running" }}>
        <div className="easing-lane">
          <span>linear</span>
          <div className="easing-track">
            <i style={{ animationTimingFunction: "linear" }} />
          </div>
        </div>
        <div className="easing-lane">
          <span>sua curva</span>
          <div className="easing-track">
            <i style={{ animationTimingFunction: css }} />
          </div>
        </div>
      </div>

      <CodeBlock title="CSS" code={`transition-timing-function: ${css};`} />
    </section>
  );
};

export default EasingEditor;
