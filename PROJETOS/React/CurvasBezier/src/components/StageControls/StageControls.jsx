import { useRef } from "react";
import {
  TbPlayerPause,
  TbPlayerPlay,
  TbPhotoUp,
  TbRefresh,
  TbVectorBezier2,
  TbVideo,
  TbPlayerRecordFilled,
} from "react-icons/tb";
import { STAGE_THEMES } from "../../data/presets";
import "./StageControls.css";

/**
 * Controles do palco: trocar a logo, pausar, mostrar curvas, velocidade,
 * fundo e gravar vídeo.
 */
const StageControls = ({
  logoName,
  isDefaultLogo,
  removeBg,
  onRemoveBgChange,
  onFile,
  onResetLogo,
  paused,
  onTogglePause,
  showCurves,
  onToggleCurves,
  speed,
  onSpeedChange,
  themeId,
  onThemeChange,
  recording,
  canRecord,
  onRecord,
}) => {
  const inputRef = useRef(null);

  const onPick = (event) => {
    const [file] = event.target.files;
    if (file) onFile(file);
    event.target.value = ""; // permite escolher o mesmo arquivo de novo
  };

  return (
    <div className="stage-controls">
      {/* ----- Linha 1: a logo ----- */}
      <div className="stage-controls-row">
        <button type="button" className="control-button is-primary" onClick={() => inputRef.current.click()}>
          <TbPhotoUp aria-hidden="true" />
          Enviar logo
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
          hidden
          onChange={onPick}
        />

        {!isDefaultLogo && (
          <button type="button" className="control-button" onClick={onResetLogo}>
            <TbRefresh aria-hidden="true" />
            Voltar para a PUC Minas
          </button>
        )}

        <label className="control-check">
          <input type="checkbox" checked={removeBg} onChange={(event) => onRemoveBgChange(event.target.checked)} />
          Remover fundo
        </label>

        <span className="stage-controls-file" title={logoName}>
          {logoName}
        </span>
      </div>

      {/* ----- Linha 2: a animação ----- */}
      <div className="stage-controls-row">
        <button type="button" className="control-button" onClick={onTogglePause} aria-pressed={paused}>
          {paused ? <TbPlayerPlay aria-hidden="true" /> : <TbPlayerPause aria-hidden="true" />}
          {paused ? "Continuar" : "Pausar"}
        </button>

        <button
          type="button"
          className={`control-button${showCurves ? " is-on" : ""}`}
          onClick={onToggleCurves}
          aria-pressed={showCurves}
        >
          <TbVectorBezier2 aria-hidden="true" />
          Mostrar curvas
        </button>

        <label className="control-range">
          <span>Velocidade {speed.toFixed(2).replace(/\.?0+$/, "")}×</span>
          <input
            type="range"
            min="0.25"
            max="2"
            step="0.25"
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
          />
        </label>

        <div className="control-segmented" role="radiogroup" aria-label="Fundo do palco">
          {Object.entries(STAGE_THEMES).map(([id, theme]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={themeId === id}
              className={themeId === id ? "is-active" : ""}
              onClick={() => onThemeChange(id)}
            >
              <span className="control-swatch" style={{ background: theme.background[0] }} aria-hidden="true" />
              {theme.label}
            </button>
          ))}
        </div>

        {canRecord && (
          <button
            type="button"
            className={`control-button${recording ? " is-recording" : ""}`}
            onClick={onRecord}
            disabled={recording}
          >
            {recording ? <TbPlayerRecordFilled aria-hidden="true" /> : <TbVideo aria-hidden="true" />}
            {recording ? "Gravando…" : "Gravar 6 s"}
          </button>
        )}
      </div>
    </div>
  );
};

export default StageControls;
