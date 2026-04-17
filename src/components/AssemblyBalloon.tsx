type BalloonProps = {
  number: string;
  size?: number;
  className?: string;
};

export function AssemblyBalloon({
  number,
  size = 36,
  className,
}: BalloonProps) {
  const r = size / 2 - 2;
  const c = size / 2;
  return (
    <svg
      className={["balloon", className ?? ""].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      focusable="false"
    >
      <circle className="balloon__ring" cx={c} cy={c} r={r} />
      <text
        className="balloon__num"
        x={c}
        y={c}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {number}
      </text>
    </svg>
  );
}
