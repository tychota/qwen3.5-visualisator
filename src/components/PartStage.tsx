import { Glyph } from "./glyphs";
import { DimensionLine } from "./DimensionLine";
import type { TextTowerStep } from "../data/textTower";

type PartStageProps = {
  step: TextTowerStep;
  index: number;
  selected: boolean;
  onSelect: (id: string) => void;
};

export function PartStage({ step, selected, onSelect }: PartStageProps) {
  const handle = () => onSelect(step.id);
  const isRef = step.presence === "baseline-ref";

  const ariaLabel =
    `Step ${step.id}. ${step.title}. Introduced ${step.year}. ` +
    (isRef ? "Baseline reference — not wired in Qwen3.5. " : "") +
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
        isRef ? "stage--ref" : "",
        selected ? "is-selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-step={step.id}
    >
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
          {isRef ? (
            <span
              className="stage__presence"
              aria-label="Baseline reference — not wired in Qwen3.5"
            >
              <span className="stage__presence-mark" aria-hidden="true">⌀</span>
              <span>Baseline ref · not in Qwen3.5</span>
            </span>
          ) : null}

          <div className="stage__stampline">
            <span className="stage__stamp">
              <span>{step.id}</span>
              <i className="stage__sep" aria-hidden="true" />
              <span>{step.code}</span>
            </span>
            <span className="stage__title">{step.title}</span>
          </div>
          <div className="stage__year" aria-label="introduced">
            EST. {step.year}
          </div>

          {step.sizing?.detail ? (
            <div className="stage__sizing">
              <DimensionLine
                length={240}
                label={step.sizing.detail}
                animated={false}
                className="stage__sizing-dim"
              />
              {/* `share` intentionally not rendered on the card · the
               * card stays to one sizing line to keep the tower scan-
               * reading clean. `share` content (total-param %, active
               * fraction, etc.) still lives in the detail panel via
               * the richer `d.paragraphs` / `sizing` data model. */}
            </div>
          ) : null}
        </div>
      </button>
    </article>
  );
}
