import type { ArchStep, StepGroup } from "../data/textTower";

type PartsIndexProps = {
  steps: readonly ArchStep[];
  groupCodes: Record<StepGroup, string>;
  active: string | null;
  onJump: (id: string) => void;
  onOpenLegend: () => void;
};

/* Parts index · right-margin rail.
 *
 * Engineering drawings carry a parts list on the sheet margin. This is
 * that list, rendered as a vertical column of stamp-style buttons. Each
 * part's `id` is the default label; hovering or focusing a row extends
 * a side-tab leftward to reveal `code · title`. The active row (the one
 * whose block sits under the viewport centre, as reported by
 * `useActivePart`) fills with accent ochre — the same vocabulary used by
 * selected stages elsewhere.
 *
 * The rail is `position: fixed` so it stays pinned during the long
 * scroll. When the detail panel is open it hides — the reader is
 * focused on one part, the rail would just be redundant noise. */
export function PartsIndex({
  steps,
  groupCodes,
  active,
  onJump,
  onOpenLegend,
}: PartsIndexProps) {
  const byGroup: Record<StepGroup, ArchStep[]> = {
    embed: [],
    decoder: [],
    head: [],
  };
  for (const s of steps) byGroup[s.group].push(s);

  const order: StepGroup[] = ["embed", "decoder", "head"];

  return (
    <aside
      className="parts-rail"
      aria-label="Parts index"
    >
      <header className="parts-rail__head">
        <span className="parts-rail__key">Parts</span>
        <span className="parts-rail__count">{steps.length}</span>
      </header>

      <ol className="parts-rail__list">
        {order.map((g) => (
          <li key={g} className="parts-rail__group">
            <div
              className="parts-rail__group-label"
              aria-hidden="true"
            >
              <span className="parts-rail__group-code">{groupCodes[g]}</span>
            </div>

            <ol className="parts-rail__parts">
              {byGroup[g].map((s) => {
                const isActive = s.id === active;
                return (
                  <li key={s.id} className="parts-rail__item">
                    <button
                      type="button"
                      className={
                        "parts-rail__btn" +
                        (isActive ? " is-active" : "")
                      }
                      onClick={() => onJump(s.id)}
                      aria-current={isActive ? "true" : undefined}
                      aria-label={`Jump to part ${s.id} — ${s.title}`}
                    >
                      <span className="parts-rail__id">{s.id}</span>
                      <span className="parts-rail__tooltip" aria-hidden="true">
                        <span className="parts-rail__tooltip-code">
                          {s.code}
                        </span>
                        <span className="parts-rail__tooltip-title">
                          {s.title}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>

      <footer className="parts-rail__foot">
        <button
          type="button"
          className="parts-rail__legend"
          onClick={onOpenLegend}
          aria-haspopup="dialog"
          aria-label="Open keyboard legend"
        >
          <span className="parts-rail__legend-key" aria-hidden="true">?</span>
          <span className="parts-rail__legend-label">LEG</span>
        </button>
      </footer>
    </aside>
  );
}
