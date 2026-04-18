import type { ArchStep } from "../data/textTower";

type PlumbingRowProps = {
  step: ArchStep;
  selected: boolean;
  onSelect: (id: string) => void;
};

/* Slim one-line rendering for plumbing parts.
 *
 * Replaces the full `<PartStage>` chrome (balloon + glyph + sizing
 * dim-line + caption) with a single row: ID stamp, code pill, title,
 * and an EST. field on the right. The row is ~36px tall versus
 * ~260px for a primary stage — a ~7× compression that gives attention
 * back to the load-bearing concepts above and below it.
 *
 * Behaviours preserved: `data-step` anchor for scroll-spy, click-to-
 * select, baseline-ref ghosting via `stage--ref`, focus ring. A
 * plumbing row is still a legitimate part of the tower, just visually
 * demoted so its role as scaffolding reads at a glance. */
export function PlumbingRow({ step, selected, onSelect }: PlumbingRowProps) {
  const handle = () => onSelect(step.id);
  const isRef = step.presence === "baseline-ref";

  const ariaLabel =
    `Plumbing · step ${step.id}. ${step.title}. Introduced ${step.year}. ` +
    step.summary +
    " Click to open detail.";

  return (
    <article
      className={
        "plumbing" +
        (isRef ? " plumbing--ref" : "") +
        (selected ? " is-selected" : "")
      }
      data-step={step.id}
    >
      <button
        type="button"
        className="plumbing__btn"
        onClick={handle}
        aria-pressed={selected}
        aria-label={ariaLabel}
      >
        <span className="plumbing__id" aria-hidden="true">
          {step.id}
        </span>
        <span className="plumbing__code">{step.code}</span>
        <span className="plumbing__title">{step.title}</span>
        <span className="plumbing__year">EST. {step.year}</span>
      </button>
    </article>
  );
}
