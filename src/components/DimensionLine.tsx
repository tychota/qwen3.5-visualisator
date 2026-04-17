import { useId } from "react";

type Orientation = "horizontal" | "vertical";

type DimensionLineProps = {
  orientation?: Orientation;
  /** Primary-axis length in pixels. */
  length: number;
  /** Optional label rendered at the midpoint. */
  label?: string;
  /** Draw-in animation on mount. Default true. */
  animated?: boolean;
  /** Tic length perpendicular to the axis, in pixels. Default 8. */
  ticLength?: number;
  /** Inset from each end to where the dimension line begins. Default 0. */
  inset?: number;
  className?: string;
};

const AXIS_GUTTER = 24; // space for label + breathing room on the perpendicular axis

export function DimensionLine({
  orientation = "horizontal",
  length,
  label,
  animated = true,
  ticLength = 8,
  inset = 0,
  className,
}: DimensionLineProps) {
  const isH = orientation === "horizontal";
  const uid = useId();
  const dashId = `dl-${uid}`;

  const primary = length;
  const perp = AXIS_GUTTER;

  // centre the dimension line on the perpendicular axis
  const axis = perp / 2;

  const startCap = inset;
  const endCap = primary - inset;

  // SVG for horizontal by default; vertical swaps width/height and line coords.
  const svgW = isH ? primary : perp;
  const svgH = isH ? perp : primary;

  const lineProps = isH
    ? { x1: startCap, y1: axis, x2: endCap, y2: axis }
    : { x1: axis, y1: startCap, x2: axis, y2: endCap };

  const startTic = isH
    ? {
        x1: startCap,
        y1: axis - ticLength / 2,
        x2: startCap,
        y2: axis + ticLength / 2,
      }
    : {
        x1: axis - ticLength / 2,
        y1: startCap,
        x2: axis + ticLength / 2,
        y2: startCap,
      };

  const endTic = isH
    ? {
        x1: endCap,
        y1: axis - ticLength / 2,
        x2: endCap,
        y2: axis + ticLength / 2,
      }
    : {
        x1: axis - ticLength / 2,
        y1: endCap,
        x2: axis + ticLength / 2,
        y2: endCap,
      };

  // approximate dash length for the draw-in animation
  const lineLen = endCap - startCap;

  return (
    <div
      className={[
        "dim",
        `dim--${orientation}`,
        animated ? "dim--animated" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        width: svgW,
        height: svgH,
        ["--dim-dash" as string]: `${lineLen}`,
      }}
    >
      <svg
        className="dim__svg"
        width={svgW}
        height={svgH}
        viewBox={`0 0 ${svgW} ${svgH}`}
        aria-hidden="true"
        focusable="false"
      >
        <line className="dim__axis" {...lineProps} id={dashId} />
        <line className="dim__tic" {...startTic} />
        <line className="dim__tic" {...endTic} />
      </svg>
      {label ? <span className="dim__label">{label}</span> : null}
    </div>
  );
}
