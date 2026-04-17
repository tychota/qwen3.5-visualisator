import { useTheme, type Theme } from "../theme/ThemeProvider";

const OPPOSITE: Record<Theme, Theme> = { paper: "print", print: "paper" };

/* Shared between TextTower and Sandbox so both routes get the same
 * compact pill: icon (sun for paper, crescent for print) + the name of
 * the current theme. Copy is terse on purpose — the blueprint voice
 * avoids atmospheric flavour ("day / night") on functional controls. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      className="theme-toggle theme-toggle--compact"
      onClick={toggle}
      aria-label={`Switch to ${OPPOSITE[theme]} theme`}
      title={`Switch to ${OPPOSITE[theme]} theme`}
    >
      <ThemeIcon theme={theme} />
      <span>{theme}</span>
    </button>
  );
}

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "paper") {
    return (
      <svg
        className="theme-toggle__icon"
        viewBox="0 0 16 16"
        width="12"
        height="12"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.2" />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          const x1 = 8 + Math.cos(a) * 5;
          const y1 = 8 + Math.sin(a) * 5;
          const x2 = 8 + Math.cos(a) * 7;
          const y2 = 8 + Math.sin(a) * 7;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
    );
  }
  return (
    <svg
      className="theme-toggle__icon"
      viewBox="0 0 16 16"
      width="12"
      height="12"
      aria-hidden="true"
    >
      <path
        d="M11.5 10.5 A 5 5 0 1 1 7 3 a 4 4 0 0 0 4.5 7.5 z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
