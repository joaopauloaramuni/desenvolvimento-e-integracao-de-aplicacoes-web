import CodeBlock from "../CodeBlock/CodeBlock";
import "./EffectDetails.css";

/**
 * Explicação do efeito escolhido: o que acontece, onde está a Bézier
 * e o trecho de código principal.
 */
const EffectDetails = ({ effect }) => (
  <section className="effect-details" aria-labelledby="effect-title">
    <h2 id="effect-title">{effect.label}</h2>
    <p>{effect.description}</p>

    <h3>Onde está a Bézier</h3>
    <p>{effect.bezier}</p>

    <CodeBlock title={effect.file} code={effect.code} />

    <div className="effect-formula">
      <h3>A fórmula usada em todos os efeitos</h3>
      <p className="effect-formula-math">
        B(t) = (1−t)³·P0 + 3(1−t)²t·P1 + 3(1−t)t²·P2 + t³·P3
      </p>
      <p>
        Com t indo de 0 a 1, o ponto sai de P0 e chega em P3. P1 e P2 não são tocados: eles só puxam a curva. Ligue{" "}
        <strong>Mostrar curvas</strong> para ver os quatro pontos e as linhas de construção de De Casteljau.
      </p>
    </div>
  </section>
);

export default EffectDetails;
