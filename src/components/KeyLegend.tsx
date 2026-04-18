import { useEffect } from "react";

type KeyLegendProps = {
  open: boolean;
  onClose: () => void;
};

type Shortcut = {
  keys: string[];
  label: string;
};

const SHORTCUTS: Shortcut[] = [
  { keys: ["↑", "↓"], label: "Step to previous / next part" },
  { keys: ["1"], label: "Jump to Group 00 · Embed" },
  { keys: ["2"], label: "Jump to Group 01 · Decoder" },
  { keys: ["3"], label: "Jump to Group 02 · Head" },
  { keys: ["Enter"], label: "Open detail for current part" },
  { keys: ["Esc"], label: "Close detail or legend" },
  { keys: ["?"], label: "Toggle this legend" },
];

/* Keyboard legend · stamped plate overlay.
 *
 * Discoverable via two channels: the `?` keypress from anywhere on the
 * page, and the `? · LEG` affordance rendered at the foot of the
 * parts-rail (owned by PartsIndex so the hint lives inside the margin
 * apparatus rather than floating over the sheet). The plate itself is
 * rendered in the same vocabulary as the sheet-mark corners and the
 * title block: hairline inner rule, stamp-style code labels, no
 * rounded corners.
 *
 * Dismissed on Esc (wired by TextTower's keydown handler), on any
 * backdrop click, or by pressing `?` again. */
export function KeyLegend({ open, onClose }: KeyLegendProps) {
  /* When open, let the plate itself receive focus so the first Tab lands
   * on the close button rather than jumping back into the page.
   * `preventScroll` keeps the scroll position anchored to the part the
   * user was reading when they pressed `?`. */
  useEffect(() => {
    if (!open) return;
    const el = document.querySelector<HTMLElement>(".key-legend__close");
    el?.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="key-legend"
      role="dialog"
      aria-modal="true"
      aria-labelledby="key-legend-title"
    >
      <button
        type="button"
        className="key-legend__backdrop"
        onClick={onClose}
        aria-label="Close legend"
      />
      <div className="key-legend__plate">
        <span className="key-legend__mark key-legend__mark--tl" aria-hidden="true" />
        <span className="key-legend__mark key-legend__mark--tr" aria-hidden="true" />
        <span className="key-legend__mark key-legend__mark--bl" aria-hidden="true" />
        <span className="key-legend__mark key-legend__mark--br" aria-hidden="true" />

        <header className="key-legend__head">
          <span className="key-legend__stamp">LEG · 01</span>
          <h2 id="key-legend-title" className="key-legend__title">
            Keyboard legend
          </h2>
          <button
            type="button"
            className="key-legend__close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <dl className="key-legend__list">
          {SHORTCUTS.map((s) => (
            <div className="key-legend__row" key={s.label}>
              <dt className="key-legend__keys">
                {s.keys.map((k, i) => (
                  <span key={`${s.label}-${i}`} className="key-legend__key">
                    {k}
                  </span>
                ))}
              </dt>
              <dd className="key-legend__def">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
