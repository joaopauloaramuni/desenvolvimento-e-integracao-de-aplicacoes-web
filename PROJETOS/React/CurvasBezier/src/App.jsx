import { useEffect, useRef, useState } from "react";
import { TbAlertCircle, TbVectorBezier2 } from "react-icons/tb";
import PageLayout from "./components/PageLayout/PageLayout";
import EffectPicker from "./components/EffectPicker/EffectPicker";
import LogoStage from "./components/LogoStage/LogoStage";
import StageControls from "./components/StageControls/StageControls";
import EasingEditor from "./components/EasingEditor/EasingEditor";
import EffectDetails from "./components/EffectDetails/EffectDetails";
import useCanvasRecorder, { canRecordCanvas } from "./hooks/useCanvasRecorder";
import { loadLogo } from "./utils/loadLogo";
import { DEFAULT_EASING } from "./data/presets";
import EFFECTS from "./data/effects";
import pucLogo from "./assets/images/pucminas-logo.png";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const PUC_LOGO = { src: pucLogo, name: "pucminas-logo.png", isDefault: true };

// Lê o efeito do endereço (ex.: http://localhost:5173/#bandeira)
const effectFromHash = () => {
  const id = window.location.hash.slice(1);
  return EFFECTS.some((effect) => effect.id === id) ? id : EFFECTS[0].id;
};

// Quem pediu menos animação no sistema começa com o palco pausado
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function App() {
  const canvasRef = useRef(null);

  const [effectId, setEffectId] = useState(effectFromHash);
  const [source, setSource] = useState(PUC_LOGO);
  const [removeBg, setRemoveBg] = useState(true);
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [easing, setEasing] = useState(DEFAULT_EASING);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [showCurves, setShowCurves] = useState(false);
  const [themeId, setThemeId] = useState("puc");

  const { recording, record } = useCanvasRecorder(canvasRef);
  const effect = EFFECTS.find(({ id }) => id === effectId);

  // Mantém o #efeito no endereço, para poder compartilhar o link
  useEffect(() => {
    window.history.replaceState(null, "", `#${effectId}`);
  }, [effectId]);

  useEffect(() => {
    const onHash = () => setEffectId(effectFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // ----- Carrega (e prepara) a logo sempre que a imagem ou o "Remover fundo" mudam -----
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    loadLogo(source.src, { removeBg })
      .then((result) => {
        if (cancelled) return;
        setLogo(result);
        setError("");
      })
      .catch((reason) => !cancelled && setError(reason.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [source, removeBg]);

  // Libera da memória a imagem enviada quando ela for trocada
  useEffect(() => {
    if (source.isDefault) return undefined;
    return () => URL.revokeObjectURL(source.src);
  }, [source]);

  const onFile = (file) => {
    if (!file.type.startsWith("image/")) {
      setError(`“${file.name}” não é uma imagem. Envie um PNG, JPG, SVG ou WEBP.`);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError(`“${file.name}” tem mais de 10 MB. Envie uma imagem menor.`);
      return;
    }
    setError("");
    setSource({ src: URL.createObjectURL(file), name: file.name, isDefault: false });
  };

  return (
    <PageLayout
      icon={TbVectorBezier2}
      brand="Curvas de Bézier"
      title="Logo animada com curvas de Bézier"
      description="Envie a logo que quiser e veja ela se mexer em quatro animações. Todas são feitas com a mesma fórmula: a curva de Bézier cúbica, a mesma do CSS, do SVG e da ferramenta Caneta do Figma."
    >
      <EffectPicker effects={EFFECTS} value={effectId} onChange={setEffectId} />

      <LogoStage
        canvasRef={canvasRef}
        logo={logo}
        effect={effect}
        easing={easing}
        speed={speed}
        paused={paused}
        showCurves={showCurves}
        themeId={themeId}
        loading={loading}
        onFile={onFile}
      />

      <p className="stage-hint">Dica: arraste uma imagem para cima do palco.</p>

      {error && (
        <p className="message message-error" role="alert">
          <TbAlertCircle aria-hidden="true" />
          {error}
        </p>
      )}

      <StageControls
        logoName={source.name}
        isDefaultLogo={source.isDefault}
        removeBg={removeBg}
        onRemoveBgChange={setRemoveBg}
        onFile={onFile}
        onResetLogo={() => setSource(PUC_LOGO)}
        paused={paused}
        onTogglePause={() => setPaused((value) => !value)}
        showCurves={showCurves}
        onToggleCurves={() => setShowCurves((value) => !value)}
        speed={speed}
        onSpeedChange={setSpeed}
        themeId={themeId}
        onThemeChange={setThemeId}
        recording={recording}
        canRecord={canRecordCanvas()}
        onRecord={() => record(6, `logo-${effect.id}`)}
      />

      <div className="study-grid">
        <EasingEditor value={easing} onChange={setEasing} paused={paused} />
        <EffectDetails effect={effect} />
      </div>
    </PageLayout>
  );
}

export default App;
