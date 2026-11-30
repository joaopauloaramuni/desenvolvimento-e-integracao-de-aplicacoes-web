import { useEffect, useMemo, useRef, useState } from "react";
import { TbPhotoUp } from "react-icons/tb";
import { makeEasing } from "../../utils/bezier";
import { STAGE_THEMES } from "../../data/presets";
import "./LogoStage.css";

/**
 * Palco: um <canvas> redesenhado ~60 vezes por segundo.
 *
 * A cada quadro:
 *   1. soma o tempo (se não estiver pausado), multiplicado pela velocidade
 *   2. pinta o fundo
 *   3. chama effect.draw(ctx, tempo, opções)
 *
 * Também aceita arrastar e soltar uma imagem em cima dele.
 */
const LogoStage = ({ canvasRef, logo, effect, easing, speed, paused, showCurves, themeId, loading, onFile }) => {
  const wrapRef = useRef(null);
  const instanceRef = useRef(null);
  const pointerRef = useRef(null);
  const optionsRef = useRef(null);
  const [size, setSize] = useState(null);
  const [dragging, setDragging] = useState(false);

  // O easing é recriado só quando os 4 números mudam
  const ease = useMemo(() => makeEasing(easing.x1, easing.y1, easing.x2, easing.y2), [easing]);

  // O loop lê sempre a versão mais nova das opções, sem reiniciar
  useEffect(() => {
    optionsRef.current = { ease, speed, paused, showCurves, theme: STAGE_THEMES[themeId] };
  }, [ease, speed, paused, showCurves, themeId]);

  // ----- Tamanho do palco acompanha a largura do card -----
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(Math.min(560, Math.max(300, width * 0.62)));
      setSize((old) => (old && old.width === width && old.height === height ? old : { width, height }));
    });
    observer.observe(wrapRef.current);
    return () => observer.disconnect();
  }, []);

  // ----- Recria o efeito quando muda a logo, o efeito ou o tamanho -----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);

    instanceRef.current = logo ? effect.create(logo, size) : null;
  }, [canvasRef, logo, effect, size]);

  // ----- O loop de animação -----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return undefined;

    const ctx = canvas.getContext("2d");
    let frame = 0;
    let last = performance.now();
    let time = 0;

    const render = (now) => {
      const options = optionsRef.current;
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (options && !options.paused) time += delta * options.speed;

      const dpr = canvas.width / size.width;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fundo (pintado no canvas para sair também no vídeo)
      const theme = options?.theme ?? STAGE_THEMES.puc;
      const gradient = ctx.createLinearGradient(0, 0, size.width, size.height);
      gradient.addColorStop(0, theme.background[0]);
      gradient.addColorStop(1, theme.background[1]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size.width, size.height);

      if (instanceRef.current && options) {
        instanceRef.current.draw(ctx, time, {
          ease: options.ease,
          showCurves: options.showCurves,
          pointer: pointerRef.current,
          theme: theme.curves,
        });
      }

      frame = requestAnimationFrame(render);
    };

    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [canvasRef, size]);

  // ----- Mouse / dedo (as partículas fogem dele) -----
  const trackPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  // ----- Arrastar e soltar -----
  const onDragOver = (event) => {
    event.preventDefault();
    setDragging(true);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const [file] = event.dataTransfer.files;
    if (file) onFile(file);
  };

  return (
    <div
      ref={wrapRef}
      className={`logo-stage${dragging ? " is-dragging" : ""}`}
      onDragOver={onDragOver}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <canvas
        ref={canvasRef}
        className="logo-stage-canvas"
        style={size ? { height: size.height } : undefined}
        role="img"
        aria-label={`Logo animada com o efeito ${effect.label}`}
        onPointerMove={trackPointer}
        onPointerDown={trackPointer}
        onPointerLeave={() => (pointerRef.current = null)}
      />

      {(dragging || loading) && (
        <div className="logo-stage-overlay" aria-live="polite">
          {dragging ? <TbPhotoUp aria-hidden="true" /> : <span className="logo-stage-spinner" aria-hidden="true" />}
          <span>{dragging ? "Solte a imagem para animar" : "Preparando a logo…"}</span>
        </div>
      )}
    </div>
  );
};

export default LogoStage;
