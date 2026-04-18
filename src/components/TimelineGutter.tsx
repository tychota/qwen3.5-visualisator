import type { ArchStep } from "../data/textTower";

type TimelineGutterProps = {
  steps: readonly ArchStep[];
  spanStart: number;
  spanEnd: number;
  active: string | null;
  onJump: (id: string) => void;
};

/* First introduction year · the minimum of the `·`-separated integers
 * inside `step.year`. Blueprint rule: a part enters the lineage at the
 * year it was INTRODUCED, even if it was refined later. Later years
 * are surfaced in the detail panel, not on the timeline rail. */
function firstYear(step: ArchStep): number | null {
  const ys = step.year
    .split(" · ")
    .map((v) => parseInt(v, 10))
    .filter((n) => !Number.isNaN(n));
  return ys.length ? Math.min(...ys) : null;
}

function pctOf(year: number, start: number, end: number): number {
  if (end === start) return 0;
  return ((year - start) / (end - start)) * 100;
}

/* Timeline gutter · engineering-drawing margin reading as a history.
 *
 * Vertical rule down the left gutter with a tick at every year in the
 * span, year labels at the four major years (start · +3 · +6 · end),
 * and one clickable diamond per part positioned at its introduction
 * year. The active part's diamond fills with ochre; all others are
 * outlined in ink. Hovering a diamond extends a leader tab rightward
 * with `<year> · <id> <title>` — the same vocabulary the parts rail
 * uses on the opposite edge.
 *
 * The plotted axis is (first year → last year) of the tower, derived
 * from `totals` in TextTower. Years cluster toward the bottom (most
 * edits are 2023–2025) which is exactly the narrative the critique
 * asked the page to show: "the eleven edits" concentrated on the
 * recent end of an eight-year lineage. */
export function TimelineGutter({
  steps,
  spanStart,
  spanEnd,
  active,
  onJump,
}: TimelineGutterProps) {
  /* Year axis · every year gets a minor tick; majors are the span
   * endpoints plus two roughly-evenly-spaced interior years. Computing
   * majors explicitly (vs. `every 2` or `every 3`) keeps the anchoring
   * year labels aligned regardless of the span length. */
  const years: number[] = [];
  for (let y = spanStart; y <= spanEnd; y++) years.push(y);
  const span = spanEnd - spanStart;
  const majors = new Set<number>([
    spanStart,
    spanStart + Math.round(span / 3),
    spanStart + Math.round((2 * span) / 3),
    spanEnd,
  ]);

  const markable = steps
    .map((s) => ({ step: s, year: firstYear(s) }))
    .filter((m): m is { step: ArchStep; year: number } => m.year !== null);

  return (
    <aside
      className="timeline-gutter"
      aria-label={`Architecture timeline · ${spanStart}–${spanEnd}`}
    >
      <div className="timeline-gutter__stamp-vert" aria-hidden="true">
        TIMELINE
      </div>

      <div className="timeline-gutter__rule">
        {/* Year ticks · every year gets a minor horizontal tick; majors
         * additionally carry a visible year label. */}
        {years.map((y) => {
          const pct = pctOf(y, spanStart, spanEnd);
          const isMajor = majors.has(y);
          return (
            <div
              key={`tick-${y}`}
              className={
                "timeline-tick" + (isMajor ? " timeline-tick--major" : "")
              }
              style={{ top: `${pct}%` }}
              aria-hidden="true"
            >
              {isMajor ? (
                <span className="timeline-tick__label">{y}</span>
              ) : null}
            </div>
          );
        })}

        {/* Part marks · one per step, at its introduction year. */}
        {markable.map(({ step, year }) => {
          const pct = pctOf(year, spanStart, spanEnd);
          const isActive = step.id === active;
          return (
            <button
              key={step.id}
              type="button"
              className={
                "timeline-mark" + (isActive ? " is-active" : "")
              }
              style={{ top: `${pct}%` }}
              onClick={() => onJump(step.id)}
              aria-current={isActive ? "location" : undefined}
              aria-label={`Jump to part ${step.id} — ${step.title} (${year})`}
            >
              <span className="timeline-mark__shape" aria-hidden="true" />
              <span className="timeline-mark__tooltip" aria-hidden="true">
                <span className="timeline-mark__tooltip-year">{year}</span>
                <span className="timeline-mark__tooltip-sep">·</span>
                <span className="timeline-mark__tooltip-id">{step.id}</span>
                <span className="timeline-mark__tooltip-sep">·</span>
                <span className="timeline-mark__tooltip-title">
                  {step.title}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
