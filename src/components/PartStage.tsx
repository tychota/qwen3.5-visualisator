import { Glyph } from "./glyphs";
import type { TextTowerStep } from "../data/textTower";

type PartStageProps = {
  step: TextTowerStep;
  index: number;
  selected: boolean;
  onSelect: (id: string) => void;
};

export function PartStage({ step, selected, onSelect }: PartStageProps) {
  const handle = () => onSelect(step.id);

  const ariaLabel =
    `Step ${step.id}. ${step.title}. Introduced ${step.year}. ` +
    (step.inherits.length
      ? `Inherits from step ${step.inherits.join(", step ")}. `
      : "Baseline. ") +
    step.summary +
    " Click to open detail.";

  return (
    <article
      className={[
        "stage",
        `stage--${step.kind}`,
        selected ? "is-selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-step={step.id}
    >
      {/* persistent corner registration tics */}
      <span className="stage__dot stage__dot--tl" aria-hidden="true" />
      <span className="stage__dot stage__dot--tr" aria-hidden="true" />
      <span className="stage__dot stage__dot--bl" aria-hidden="true" />
      <span className="stage__dot stage__dot--br" aria-hidden="true" />

      <button
        type="button"
        className="stage__main"
        onClick={handle}
        aria-pressed={selected}
        aria-label={ariaLabel}
      >
        <div className="stage__glyph">
          <Glyph id={step.glyph} />
        </div>

        <div className="stage__caption">
          <div className="stage__stampline">
            <span className="stage__stamp">
              <span>{step.id}</span>
              <i className="stage__sep" aria-hidden="true" />
              <span>{step.code}</span>
            </span>
            <span className="stage__title">{step.title}</span>
          </div>
          <div className="stage__year" aria-label="introduced">
            est. {step.year}
          </div>

          {step.sizing ? (
            <div className="stage__sizing">
              {step.sizing.detail ? (
                <span className="stage__sizing-detail">
                  {step.sizing.detail}
                </span>
              ) : null}
              {step.sizing.share ? (
                <span className="stage__sizing-share">
                  {step.sizing.share}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </button>
    </article>
  );
}
