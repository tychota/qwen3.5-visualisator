/* Ink-style SVG glyphs for each text-tower step.
 * All glyphs share viewBox 0 0 220 120, stroke = currentColor,
 * no hard-coded colors. Drawn to look hand-inked: 1-1.5px strokes,
 * hatched fills via patterns, light dashed accents.
 */

import type { GlyphId } from "../data/textTower";
import type { ReactNode } from "react";

const BOX = { w: 220, h: 120 };

/* ─── dimension callouts · technical-drawing annotations ────────────
 * DimH : horizontal dimension, extension lines perpendicular to the
 *        feature, parallel dim line offset above/below, arrowheads
 *        pointing outward toward the extension lines.
 * DimV : same, rotated 90°.
 * Both render in accent ink so the dim jumps out of the monochrome
 * schematic — same convention as the italic/accent dim label. */

function DimH({
  x1,
  x2,
  y,
  label,
  offset = 16,
  side = "below",
}: {
  x1: number;
  x2: number;
  y: number;
  label: string;
  offset?: number;
  side?: "below" | "above";
}) {
  const lineY = side === "below" ? y + offset : y - offset;
  const extEnd = lineY + (side === "below" ? 2 : -2);
  const labelY = lineY + (side === "below" ? 7 : -3);
  return (
    <g
      stroke="var(--color-dim)"
      fill="var(--color-dim)"
      opacity="0.7"
    >
      {/* extension lines (dashed) from feature edge toward the dim line */}
      <line
        x1={x1}
        y1={y}
        x2={x1}
        y2={extEnd}
        strokeWidth="0.5"
        strokeDasharray="2 2"
      />
      <line
        x1={x2}
        y1={y}
        x2={x2}
        y2={extEnd}
        strokeWidth="0.5"
        strokeDasharray="2 2"
      />
      {/* dimension line */}
      <line
        x1={x1}
        y1={lineY}
        x2={x2}
        y2={lineY}
        strokeWidth="0.5"
      />
      {/* outward-pointing arrowheads */}
      <path
        d={`M ${x1 + 4} ${lineY - 1.8} L ${x1} ${lineY} L ${x1 + 4} ${lineY + 1.8} Z`}
        stroke="none"
      />
      <path
        d={`M ${x2 - 4} ${lineY - 1.8} L ${x2} ${lineY} L ${x2 - 4} ${lineY + 1.8} Z`}
        stroke="none"
      />
      {/* label */}
      <text
        x={(x1 + x2) / 2}
        y={labelY}
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontStyle="italic"
        letterSpacing="1.2"
        stroke="none"
      >
        {label}
      </text>
    </g>
  );
}

function DimV({
  y1,
  y2,
  x,
  label,
  offset = 16,
  side = "right",
}: {
  y1: number;
  y2: number;
  x: number;
  label: string;
  offset?: number;
  side?: "right" | "left";
}) {
  const lineX = side === "right" ? x + offset : x - offset;
  const extEnd = lineX + (side === "right" ? 2 : -2);
  return (
    <g
      stroke="var(--color-dim)"
      fill="var(--color-dim)"
      opacity="0.7"
    >
      <line
        x1={x}
        y1={y1}
        x2={extEnd}
        y2={y1}
        strokeWidth="0.5"
        strokeDasharray="2 2"
      />
      <line
        x1={x}
        y1={y2}
        x2={extEnd}
        y2={y2}
        strokeWidth="0.5"
        strokeDasharray="2 2"
      />
      <line
        x1={lineX}
        y1={y1}
        x2={lineX}
        y2={y2}
        strokeWidth="0.5"
      />
      <path
        d={`M ${lineX - 1.8} ${y1 + 4} L ${lineX} ${y1} L ${lineX + 1.8} ${y1 + 4} Z`}
        stroke="none"
      />
      <path
        d={`M ${lineX - 1.8} ${y2 - 4} L ${lineX} ${y2} L ${lineX + 1.8} ${y2 - 4} Z`}
        stroke="none"
      />
      {/* label parallel to the dim line (rotated 90° for reading upward) */}
      <text
        transform={`translate(${lineX + (side === "right" ? 4 : -4)} ${(y1 + y2) / 2}) rotate(-90)`}
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontStyle="italic"
        letterSpacing="1.2"
        stroke="none"
        dominantBaseline="central"
      >
        {label}
      </text>
    </g>
  );
}

type GlyphProps = { size?: number };

function Frame({
  children,
  size = 220,
  title,
}: {
  children: ReactNode;
  size?: number;
  title?: string;
}) {
  const scale = size / BOX.w;
  return (
    <svg
      width={size}
      height={BOX.h * scale}
      viewBox={`0 0 ${BOX.w} ${BOX.h}`}
      className="glyph"
      role="img"
      aria-label={title}
      focusable="false"
    >
      <defs>
        <pattern
          id="hatch"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="currentColor"
            strokeWidth="0.4"
            strokeOpacity="0.55"
          />
        </pattern>
        <pattern
          id="cross"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="5"
            stroke="currentColor"
            strokeWidth="0.4"
            strokeOpacity="0.55"
          />
          <line
            x1="0"
            y1="0"
            x2="5"
            y2="0"
            stroke="currentColor"
            strokeWidth="0.4"
            strokeOpacity="0.55"
          />
        </pattern>
        <marker
          id="arr"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0,0 L9,5 L0,10 z" fill="currentColor" />
        </marker>
      </defs>
      {children}
    </svg>
  );
}

/* ─── 01 · MHA ───────────────────────────────────────────────────── */

function MHA() {
  /* Canonical attention: causal score matrix (lower-triangular) flanked
   * by a Q row on top and a Kᵀ column on the left, with a "× h heads"
   * stack hint at the back. Reads instantly as "attention". */
  const N = 8;
  const cell = 9;
  const x0 = 60;
  const y0 = 22;
  return (
    <Frame title="Multi-head attention">
      {/* Q row labels (top) */}
      {Array.from({ length: N }).map((_, j) => (
        <text
          key={`q${j}`}
          x={x0 + j * cell + cell / 2}
          y={y0 - 4}
          fontSize="6"
          textAnchor="middle"
          fontFamily="var(--font-display)"
          fill="currentColor"
          opacity="0.65"
        >
          q{j}
        </text>
      ))}
      {/* Kᵀ column labels (left) */}
      {Array.from({ length: N }).map((_, i) => (
        <text
          key={`k${i}`}
          x={x0 - 6}
          y={y0 + i * cell + cell / 2 + 2}
          fontSize="6"
          textAnchor="end"
          fontFamily="var(--font-display)"
          fill="currentColor"
          opacity="0.65"
        >
          k{i}
        </text>
      ))}

      {/* score matrix · lower-triangular filled (causal mask) */}
      {Array.from({ length: N }).flatMap((_, i) =>
        Array.from({ length: N }).map((__, j) => {
          const allowed = j <= i;
          /* fill intensity decays away from diagonal — softmax-ish */
          const dist = i - j;
          const intensity = allowed ? Math.max(0.18, 0.95 - dist * 0.13) : 0;
          return (
            <rect
              key={`${i}-${j}`}
              x={x0 + j * cell}
              y={y0 + i * cell}
              width={cell}
              height={cell}
              fill={allowed ? "currentColor" : "none"}
              fillOpacity={intensity}
              stroke="currentColor"
              strokeWidth="0.7"
              opacity={allowed ? 1 : 0.4}
            />
          );
        }),
      )}

      {/* outer frame on top matrix */}
      <rect
        x={x0}
        y={y0}
        width={N * cell}
        height={N * cell}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {/* "× h heads" stamp at top-right */}
      <text
        x={210}
        y={20}
        fontSize="8"
        textAnchor="end"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        × h HEADS
      </text>

      {/* output arrow · "→ o_proj" */}
      <line
        x1={x0 + N * cell + 6}
        x2={206}
        y1={y0 + (N * cell) / 2}
        y2={y0 + (N * cell) / 2}
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      <text
        x={x0 + N * cell + 6}
        y={y0 + (N * cell) / 2 - 4}
        fontSize="7"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
        letterSpacing="1"
      >
        ·V → Wo
      </text>

      {/* causal-mask label below */}
      <text
        x={x0 + (N * cell) / 2}
        y={y0 + N * cell + 10}
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
        letterSpacing="1.4"
      >
        softmax(QKᵀ/√d) · causal
      </text>
    </Frame>
  );
}

/* ─── 02 · RoPE ──────────────────────────────────────────────────── */

function RoPE() {
  const cx = 110;
  const cy = 60;
  const r = 44;
  // three vector positions: base horizontal, mid, further
  return (
    <Frame title="Rotary position embeddings">
      {/* reference axes */}
      <line
        x1={cx - r}
        x2={cx + r}
        y1={cy}
        y2={cy}
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="1 3"
      />
      <line
        x1={cx}
        x2={cx}
        y1={cy - r}
        y2={cy + r}
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="1 3"
      />
      {/* circle outline */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3"
      />
      {/* base vector (m=0) */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + r - 4}
        y2={cy}
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* rotated vector (m=1) */}
      <g transform={`rotate(-32 ${cx} ${cy})`}>
        <line
          x1={cx}
          y1={cy}
          x2={cx + r - 4}
          y2={cy}
          stroke="currentColor"
          strokeWidth="1.5"
          markerEnd="url(#arr)"
        />
      </g>
      {/* further rotated (m=2), lighter */}
      <g transform={`rotate(-64 ${cx} ${cy})`} opacity="0.55">
        <line
          x1={cx}
          y1={cy}
          x2={cx + r - 4}
          y2={cy}
          stroke="currentColor"
          strokeWidth="1"
          markerEnd="url(#arr)"
        />
      </g>
      {/* sweep arc */}
      <path
        d={`M ${cx + r - 14} ${cy} A ${r - 14} ${r - 14} 0 0 0 ${cx + (r - 14) * Math.cos((-64 * Math.PI) / 180)} ${cy + (r - 14) * Math.sin((-64 * Math.PI) / 180)}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      {/* pivot dot */}
      <circle cx={cx} cy={cy} r="2.5" fill="currentColor" />
      {/* labels */}
      <text
        x={cx + r + 6}
        y={cy + 4}
        fontSize="9"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1"
      >
        m=0
      </text>
      <text
        x={cx + r - 8}
        y={cy - r + 12}
        fontSize="9"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1"
      >
        m·ω
      </text>
    </Frame>
  );
}

/* ─── 03 · RMSNorm · pre-norm ────────────────────────────────────── */

function RMSPre() {
  return (
    <Frame title="RMSNorm · pre-norm">
      {/* residual bypass arc (above) */}
      <path
        d="M 18 40 C 40 12, 180 12, 202 40 L 202 58"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      {/* input arrow */}
      <line
        x1="12"
        x2="40"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* NORM box (hatched) */}
      <rect
        x="44"
        y="46"
        width="48"
        height="28"
        fill="url(#hatch)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="68"
        y="62"
        fontSize="9"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.2"
      >
        RMS
      </text>
      {/* arrow to block */}
      <line
        x1="92"
        x2="108"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* BLOCK box */}
      <rect
        x="112"
        y="36"
        width="74"
        height="48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="149"
        y="58"
        fontSize="9"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.2"
      >
        BLOCK
      </text>
      <text
        x="149"
        y="72"
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1"
        opacity="0.7"
      >
        ATTN / FFN
      </text>
      {/* sum node + output */}
      <circle cx="196" cy="60" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <line x1="191" x2="201" y1="60" y2="60" stroke="currentColor" strokeWidth="1" />
      <line x1="196" x2="196" y1="55" y2="65" stroke="currentColor" strokeWidth="1" />
      <line
        x1="186"
        x2="188"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </Frame>
  );
}

/* ─── 04 · SwiGLU ────────────────────────────────────────────────── */

function SwiGLU() {
  return (
    <Frame title="SwiGLU feed-forward">
      {/* input */}
      <line
        x1="14"
        x2="44"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* split node */}
      <circle cx="48" cy="60" r="2.5" fill="currentColor" />
      {/* upper branch — gate */}
      <path
        d="M 48 60 L 66 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <rect
        x="66"
        y="18"
        width="58"
        height="28"
        fill="url(#hatch)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="95"
        y="36"
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1"
      >
        SiLU·W_g
      </text>
      <path
        d="M 122 33 L 148 52"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      {/* lower branch — up */}
      <path
        d="M 48 60 L 66 88"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <rect
        x="66"
        y="74"
        width="58"
        height="28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="95"
        y="92"
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1"
      >
        W_up
      </text>
      <path
        d="M 122 89 L 148 68"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      {/* gate (⊙) */}
      <circle
        cx="156"
        cy="60"
        r="9"
        fill="var(--color-surface)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="156" cy="60" r="2.5" fill="currentColor" />
      {/* down-proj arrow */}
      <line
        x1="165"
        x2="200"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      <text
        x="184"
        y="55"
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
      >
        W_down
      </text>

      {/* on-schematic dimension · d_ff spans the width of the gate/up boxes */}
      <DimH x1={66} x2={124} y={102} label="d_ff = 4·d_model" offset={14} />
    </Frame>
  );
}

/* ─── 05 · GQA ───────────────────────────────────────────────────── */

function GQA() {
  const qs = [22, 34, 46, 58, 72, 84, 96, 108]; // 8 query heads
  const kvTops = [44, 76]; // 2 groups
  const groupMap = [0, 0, 0, 0, 1, 1, 1, 1];
  const qX = 34; // pushed right to reserve margin for h_Q dim
  const qW = 32;
  const kvX = 122;
  const kvW = 56;
  return (
    <Frame title="Grouped-query attention">
      {/* query heads on left */}
      {qs.map((y, i) => (
        <g key={i}>
          <rect
            x={qX}
            y={y - 4}
            width={qW}
            height="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <line
            x1={qX + qW}
            x2={kvX}
            y1={y}
            y2={kvTops[groupMap[i]] + 16}
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
        </g>
      ))}
      {/* KV groups on right */}
      {kvTops.map((y, i) => (
        <g key={i}>
          <rect
            x={kvX}
            y={y}
            width={kvW}
            height="32"
            fill="url(#hatch)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text
            x={kvX + kvW / 2}
            y={y + 20}
            fontSize="9"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fill="currentColor"
            letterSpacing="1.2"
          >
            KV·{i + 1}
          </text>
        </g>
      ))}
      {/* on-schematic dimensions · pushed well clear of the schema */}
      <DimV
        y1={qs[0] - 4}
        y2={qs[qs.length - 1] + 4}
        x={qX}
        label="h_Q = 8"
        offset={22}
        side="left"
      />
      <DimV
        y1={kvTops[0]}
        y2={kvTops[1] + 32}
        x={kvX + kvW}
        label="h_KV = 2"
        offset={18}
        side="right"
      />
    </Frame>
  );
}

/* ─── 06 · Q/K norm ──────────────────────────────────────────────── */

function QKN() {
  /* Two panels: BEFORE shows wild-magnitude vectors blowing past the
   * unit circle; AFTER shows them clipped to the circle boundary by
   * RMSNorm. The dot product underneath stays bounded. */
  const panel = (
    cx: number,
    title: string,
    vectors: { angle: number; r: number; label: string }[],
  ) => (
    <g>
      {/* unit-circle reference */}
      <circle
        cx={cx}
        cy="58"
        r="26"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="2 3"
      />
      {/* axes */}
      <line
        x1={cx - 30}
        x2={cx + 30}
        y1="58"
        y2="58"
        stroke="currentColor"
        strokeWidth="0.7"
        opacity="0.5"
      />
      <line
        x1={cx}
        x2={cx}
        y1="28"
        y2="88"
        stroke="currentColor"
        strokeWidth="0.7"
        opacity="0.5"
      />
      {/* vectors */}
      {vectors.map((v, i) => {
        const x2 = cx + Math.cos(v.angle) * v.r;
        const y2 = 58 + Math.sin(v.angle) * v.r;
        return (
          <g key={i}>
            <line
              x1={cx}
              y1="58"
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1.5"
              markerEnd="url(#arr)"
            />
            <text
              x={x2 + Math.cos(v.angle) * 5}
              y={y2 + Math.sin(v.angle) * 5 + 3}
              fontSize="8"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fill="currentColor"
            >
              {v.label}
            </text>
          </g>
        );
      })}
      {/* origin */}
      <circle cx={cx} cy="58" r="2" fill="currentColor" />
      {/* panel label */}
      <text
        x={cx}
        y="104"
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="2"
      >
        {title}
      </text>
    </g>
  );

  return (
    <Frame title="Q / K normalisation">
      {/* BEFORE — vectors of wild magnitude */}
      {panel(56, "BEFORE", [
        { angle: -0.4, r: 38, label: "q" },
        { angle: 0.7, r: 32, label: "k" },
      ])}

      {/* arrow between panels */}
      <line
        x1="98"
        x2="118"
        y1="58"
        y2="58"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      <text
        x="108"
        y="52"
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1"
      >
        rmsnorm
      </text>

      {/* AFTER — same directions, bounded magnitude */}
      {panel(160, "AFTER", [
        { angle: -0.4, r: 26, label: "q" },
        { angle: 0.7, r: 26, label: "k" },
      ])}

      {/* tiny stamp · "‖q‖,‖k‖ bounded" */}
      <text
        x="160"
        y="22"
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
        letterSpacing="1.4"
      >
        ‖·‖ ≤ √d · γ
      </text>
    </Frame>
  );
}

/* ─── 07 · MoE ───────────────────────────────────────────────────── */

function MoE() {
  const N = 8;
  const topK = [1, 4]; // active indices
  const expertsY = (i: number) => 16 + i * 12;
  return (
    <Frame title="Sparse mixture of experts">
      {/* input */}
      <line
        x1="14"
        x2="44"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* router diamond */}
      <path
        d="M 50 60 L 68 44 L 86 60 L 68 76 Z"
        fill="url(#hatch)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="68"
        y="64"
        fontSize="9"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
      >
        R
      </text>
      {/* expert boxes */}
      {Array.from({ length: N }).map((_, i) => {
        const y = expertsY(i);
        const active = topK.includes(i);
        return (
          <g key={i} opacity={active ? 1 : 0.35}>
            <line
              x1="86"
              x2="130"
              y1="60"
              y2={y + 4}
              stroke="currentColor"
              strokeWidth={active ? 1 : 0.7}
              strokeDasharray={active ? "0" : "2 2"}
            />
            <rect
              x="130"
              y={y}
              width="40"
              height="8"
              fill={active ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1"
            />
          </g>
        );
      })}
      {/* sum output */}
      <circle cx="190" cy="60" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text
        x="190"
        y="64"
        fontSize="10"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
      >
        Σ
      </text>
      {Array.from({ length: N }).map((_, i) => {
        const y = expertsY(i);
        const active = topK.includes(i);
        return (
          <line
            key={`r${i}`}
            x1="170"
            y1={y + 4}
            x2="182"
            y2="60"
            stroke="currentColor"
            strokeWidth={active ? 1 : 0.7}
            strokeDasharray={active ? "0" : "2 2"}
            opacity={active ? 1 : 0.35}
          />
        );
      })}
      <line
        x1="198"
        x2="210"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      <text
        x="128"
        y="12"
        fontSize="8"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="2"
        textAnchor="end"
      >
        N experts · top-k
      </text>
    </Frame>
  );
}

/* ─── 08 · Shared expert ─────────────────────────────────────────── */

function SharedExpert() {
  /* Two lanes converging on a sum node.
   * TOP lane  : σ gate → SHARED dense expert    (always on, primary)
   * BOTTOM    : router diamond → 4 expert slots (top-k routed)
   * Sum       : circle with "+" on the main axis (y=60) */
  const sumX = 186;
  const sumY = 60;

  /* TOP lane geometry — kept at y=28 */
  const topY = 28;
  /* BOTTOM lane geometry — kept at y=92 */
  const botY = 92;
  const expertX = 128;
  const expertW = 32;
  const expertH = 6;
  const expertYs = [76, 86, 96, 106];

  return (
    <Frame title="Shared expert">
      {/* input stub + split dot */}
      <line
        x1="14"
        x2="38"
        y1={sumY}
        y2={sumY}
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      <circle cx="42" cy={sumY} r="2" fill="currentColor" />

      {/* TOP lane — σ · SHARED */}
      <path
        d={`M 42 ${sumY} L 56 ${topY + 8} L 70 ${topY + 8}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="70"
        y={topY}
        width="20"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="80"
        y={topY + 13}
        fontSize="10"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
      >
        σ
      </text>
      <line
        x1="90"
        x2="100"
        y1={topY + 9}
        y2={topY + 9}
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="100"
        y={topY}
        width="56"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="128"
        y={topY + 13}
        fontSize="9"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        SHARED
      </text>
      <path
        d={`M 156 ${topY + 9} L ${sumX - 8} ${sumY - 6}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {/* BOTTOM lane — router + experts */}
      <path
        d={`M 42 ${sumY} L 56 ${botY - 8} L 66 ${botY - 8}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d={`M 66 ${botY - 8} L 76 ${botY - 16} L 86 ${botY - 8} L 76 ${botY} Z`}
        fill="url(#hatch)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="76"
        y={botY - 5}
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
      >
        R
      </text>
      {/* 4 expert slots, fanned from router, top-k highlighted (slot 1) */}
      {expertYs.map((y, i) => {
        const active = i === 1;
        return (
          <g key={i}>
            <line
              x1="86"
              y1={botY - 8}
              x2={expertX}
              y2={y + expertH / 2}
              stroke="currentColor"
              strokeWidth={active ? 1 : 0.7}
              strokeDasharray={active ? "0" : "2 2"}
              opacity={active ? 1 : 0.45}
            />
            <rect
              x={expertX}
              y={y}
              width={expertW}
              height={expertH}
              fill={active ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="0.7"
              opacity={active ? 1 : 0.55}
            />
          </g>
        );
      })}
      <path
        d={`M ${expertX + expertW} ${expertYs[1] + expertH / 2} L ${sumX - 8} ${sumY + 6}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />

      {/* sum node */}
      <circle
        cx={sumX}
        cy={sumY}
        r="7"
        fill="var(--color-surface)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line
        x1={sumX - 4}
        x2={sumX + 4}
        y1={sumY}
        y2={sumY}
        stroke="currentColor"
        strokeWidth="1"
      />
      <line
        x1={sumX}
        x2={sumX}
        y1={sumY - 4}
        y2={sumY + 4}
        stroke="currentColor"
        strokeWidth="1"
      />
      <line
        x1={sumX + 7}
        x2="208"
        y1={sumY}
        y2={sumY}
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
    </Frame>
  );
}

/* ─── 09 · Gated DeltaNet ────────────────────────────────────────── */

function DeltaNet() {
  /* Block-design view. Five input streams — q, k, v, α, β — climb through
   * Linear → Conv → L2 (q/k only; v skips L2; α/β go straight up) and
   * meet inside the Gated Delta Rule. The rule output is RMS-normed,
   * then a sigmoid-driven gate (σ on the far right) muxes it with a
   * residual into the final output Linear. Read bottom-up. */

  const cols: Array<{ x: number; label: string }> = [
    { x: 30, label: "q" },
    { x: 58, label: "k" },
    { x: 92, label: "v" },
    { x: 132, label: "α" },
    { x: 162, label: "β" },
  ];

  const Trap = ({ cx, y }: { cx: number; y: number }) => (
    <path
      d={`M ${cx - 9} ${y + 6} L ${cx + 9} ${y + 6} L ${cx + 6} ${y} L ${cx - 6} ${y} Z`}
      fill="url(#hatch)"
      stroke="currentColor"
      strokeWidth="1"
    />
  );

  return (
    <Frame title="Gated DeltaNet">
      {/* trunk arrow into the input row */}
      <line
        x1="100"
        x2="100"
        y1="118"
        y2="112"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />

      {/* ── input row · five Linear projections ────────────────── */}
      {cols.map((c) => (
        <g key={`lin-${c.label}`}>
          <Trap cx={c.x} y={104} />
          <text
            x={c.x}
            y={117}
            fontSize="7"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fontStyle="italic"
            fill="currentColor"
          >
            {c.label}
          </text>
        </g>
      ))}

      {/* connect each Linear up to its next stage */}
      {cols.map((c) => (
        <line
          key={`up1-${c.label}`}
          x1={c.x}
          x2={c.x}
          y1="104"
          y2={c.label === "α" || c.label === "β" ? "66" : "92"}
          stroke="currentColor"
          strokeWidth="1"
        />
      ))}

      {/* ── Conv row · q, k, v ──────────────────────────────────── */}
      {cols.slice(0, 3).map((c) => (
        <g key={`cv-${c.label}`}>
          <rect
            x={c.x - 9}
            y="86"
            width="18"
            height="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <text
            x={c.x}
            y={90.7}
            fontSize="4.2"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            letterSpacing="0.4"
            fill="currentColor"
          >
            CONV
          </text>
          <line
            x1={c.x}
            x2={c.x}
            y1="86"
            y2={c.label === "v" ? "66" : "78"}
            stroke="currentColor"
            strokeWidth="1"
          />
        </g>
      ))}

      {/* ── L2 row · q, k only ───────────────────────────────────── */}
      {cols.slice(0, 2).map((c) => (
        <g key={`l2-${c.label}`}>
          <rect
            x={c.x - 7}
            y="72"
            width="14"
            height="6"
            fill="url(#cross)"
            stroke="currentColor"
            strokeWidth="1"
          />
          <rect
            x={c.x - 6}
            y="72.6"
            width="12"
            height="4.8"
            fill="var(--color-surface)"
            stroke="none"
          />
          <text
            x={c.x}
            y={76.3}
            fontSize="4.4"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            letterSpacing="0.4"
            fill="currentColor"
          >
            L2
          </text>
          <line
            x1={c.x}
            x2={c.x}
            y1="72"
            y2="66"
            stroke="currentColor"
            strokeWidth="1"
          />
        </g>
      ))}

      {/* ── Central state register · a framed "S" tank with a visible
       * recurrent self-loop, flanked by the δ-rule update written out
       * as a formula. Reads as "this is a running memory being written
       * to and read from" rather than the familiar QKᵀ matrix plate
       * of softmax attention. ────────────────────────────────────── */}

      {/* state tank — tall narrow box on the left */}
      <rect
        x="22"
        y="46"
        width="20"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <text
        x="32"
        y="54"
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontStyle="italic"
        fill="currentColor"
      >
        S
      </text>
      <text
        x="32"
        y="62"
        fontSize="4"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        letterSpacing="0.3"
        fill="currentColor"
      >
        STATE
      </text>

      {/* recurrent self-loop · arrow from top-right of tank, over the
       * top, back in at the left — the signature "memory carries" cue */}
      <path
        d="M 42 49 Q 52 39 42 46"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        markerEnd="url(#arr)"
      />

      {/* δ-rule update plate · formula, not a matrix */}
      <rect
        x="50"
        y="46"
        width="108"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <text
        x="104"
        y="55"
        fontSize="5.2"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        letterSpacing="0.3"
        fill="currentColor"
      >
        δ = β · (v − S·k)
      </text>
      <text
        x="104"
        y="63.8"
        fontSize="5.2"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        letterSpacing="0.3"
        fill="currentColor"
      >
        S ← exp(g) · S + k·δᵀ
      </text>

      {/* output extractor box · o = S·q */}
      <rect
        x="166"
        y="46"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <text
        x="177"
        y="59"
        fontSize="5.4"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        letterSpacing="0.3"
        fill="currentColor"
      >
        S·q
      </text>

      {/* state → update → extractor flow arrows */}
      <line x1="42" y1="57" x2="50" y2="57" stroke="currentColor" strokeWidth="1" markerEnd="url(#arr)" />
      <line x1="158" y1="57" x2="166" y2="57" stroke="currentColor" strokeWidth="1" markerEnd="url(#arr)" />

      {/* trunk up from the extractor to the norm */}
      <line
        x1="177"
        x2="177"
        y1="46"
        y2="42"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line x1="177" y1="42" x2="118" y2="42" stroke="currentColor" strokeWidth="1.5" />
      <line x1="118" y1="42" x2="118" y2="40" stroke="currentColor" strokeWidth="1.5" />

      {/* ── Norm ────────────────────────────────────────────────── */}
      <rect
        x="100"
        y="30"
        width="36"
        height="10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <text
        x="118"
        y="37.4"
        fontSize="6"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        letterSpacing="0.6"
        fill="currentColor"
      >
        NORM
      </text>

      {/* norm → ⊗ */}
      <line
        x1="118"
        x2="118"
        y1="30"
        y2="22"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {/* ── Gate ⊗ (muxed with σ from the z-path on α/β side) ───── */}
      <circle
        cx="118"
        cy="18"
        r="4"
        fill="var(--color-surface)"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line x1="115.2" x2="120.8" y1="15.2" y2="20.8" stroke="currentColor" strokeWidth="1" />
      <line x1="115.2" x2="120.8" y1="20.8" y2="15.2" stroke="currentColor" strokeWidth="1" />

      {/* output Linear trapezoid · narrow side up */}
      <line x1="118" x2="118" y1="14" y2="12" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M 109 12 L 127 12 L 124 6 L 112 6 Z"
        fill="url(#hatch)"
        stroke="currentColor"
        strokeWidth="1"
      />
      <line
        x1="118"
        x2="118"
        y1="6"
        y2="0"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />

      {/* ── Sigmoid z-gate · far-right column, α/β derived, routes
       * straight into ⊗ above. Dashed to mark it as the gating path,
       * solid for the main delta-rule data path. ─────────────────── */}
      <circle
        cx="200"
        cy="107"
        r="4"
        fill="var(--color-surface)"
        stroke="currentColor"
        strokeWidth="1"
      />
      <text
        x="200"
        y="109.5"
        fontSize="6"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
      >
        σ
      </text>
      <path
        d="M 200 103 L 200 18 L 122 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 2"
      />

    </Frame>
  );
}

/* ─── 10 · Hybrid attention stack ─────────────────────────────────── */

function Hybrid() {
  const N = 24;
  const fullAt = (i: number) => i % 4 === 3;
  const barX = (i: number) => 18 + i * 8;
  return (
    <Frame title="Hybrid attention stack">
      {/* axis */}
      <line
        x1="12"
        x2="210"
        y1="96"
        y2="96"
        stroke="currentColor"
        strokeWidth="1"
      />
      {Array.from({ length: N }).map((_, i) => {
        const full = fullAt(i);
        const x = barX(i);
        const h = full ? 60 : 30;
        return (
          <g key={i}>
            <rect
              x={x}
              y={96 - h}
              width="5"
              height={h}
              fill={full ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={full ? 1.2 : 1}
            />
            {/* tic on axis */}
            <line
              x1={x + 2.5}
              x2={x + 2.5}
              y1="96"
              y2="100"
              stroke="currentColor"
              strokeWidth="0.7"
            />
          </g>
        );
      })}
      {/* legend */}
      <rect x="20" y="14" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1" />
      <text
        x="34"
        y="22"
        fontSize="8"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        LINEAR
      </text>
      <rect x="98" y="14" width="8" height="8" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <text
        x="112"
        y="22"
        fontSize="8"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        FULL
      </text>
      <text
        x="210"
        y="112"
        fontSize="7"
        textAnchor="end"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
        letterSpacing="1.4"
      >
        N = 48 LAYERS
      </text>
    </Frame>
  );
}

/* ─── 11 · Qwen3.5 polish ─────────────────────────────────────────── */

function Polish() {
  return (
    <Frame title="Qwen3.5 polish">
      {/* central seal */}
      <rect
        x="86"
        y="32"
        width="48"
        height="56"
        fill="url(#cross)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="92"
        y="40"
        width="36"
        height="40"
        fill="var(--color-surface)"
        stroke="currentColor"
        strokeWidth="1"
      />
      <text
        x="110"
        y="57"
        fontSize="10"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        Q3.5
      </text>
      <text
        x="110"
        y="72"
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
        letterSpacing="1.2"
      >
        POLISH
      </text>

      {/* three micro-edit badges with leaders — all within 14..206 × 14..106 */}
      {/* A · gated output (top-left) */}
      <line x1="86" y1="40" x2="48" y2="24" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="18" y="16" width="32" height="14" fill="var(--color-surface)" stroke="currentColor" strokeWidth="1" />
      <text x="34" y="26" fontSize="7" textAnchor="middle" fontFamily="var(--font-display)" fill="currentColor" letterSpacing="1.2">
        σ·gate
      </text>

      {/* B · zero-centred RMS (top-right) */}
      <line x1="134" y1="40" x2="172" y2="24" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="170" y="16" width="32" height="14" fill="var(--color-surface)" stroke="currentColor" strokeWidth="1" />
      <text x="186" y="26" fontSize="7" textAnchor="middle" fontFamily="var(--font-display)" fill="currentColor" letterSpacing="1">
        (1+γ)
      </text>

      {/* C · interleaved M-RoPE (bottom, centred) */}
      <line x1="110" y1="88" x2="110" y2="94" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="72" y="94" width="76" height="12" fill="var(--color-surface)" stroke="currentColor" strokeWidth="1" />
      <text x="110" y="103" fontSize="7" textAnchor="middle" fontFamily="var(--font-display)" fill="currentColor" letterSpacing="1.4">
        THW·THW·THW
      </text>
    </Frame>
  );
}

/* ─── Embed ──────────────────────────────────────────────────────── */

function Embed() {
  /* Layout reserves the right margin for a VOCAB vertical dim and the
   * bottom margin for a D_MODEL horizontal dim. */
  const tableX = 52;
  const tableY = 16;
  const tableW = 64;
  const tableH = 72;
  const tableRight = tableX + tableW;
  const tableBottom = tableY + tableH;
  const axis = 52; /* vertical center of the input flow */
  return (
    <Frame title="Token embedding">
      {/* token ids on the left */}
      {[22, 38, 54, 70].map((y, i) => (
        <g key={i}>
          <rect
            x="12"
            y={y - 5}
            width="22"
            height="10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <text
            x="23"
            y={y + 3}
            fontSize="7"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fill="currentColor"
          >
            {["t₀", "t₁", "t₂", "t₃"][i]}
          </text>
        </g>
      ))}
      {/* arrow to table */}
      <line
        x1="34"
        x2={tableX}
        y1={axis}
        y2={axis}
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* embedding table (hatched block of slots) */}
      <rect
        x={tableX}
        y={tableY}
        width={tableW}
        height={tableH}
        fill="url(#hatch)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {Array.from({ length: 5 }).map((_, i) => (
        <line
          key={i}
          x1={tableX}
          x2={tableRight}
          y1={tableY + (i + 1) * 12}
          y2={tableY + (i + 1) * 12}
          stroke="currentColor"
          strokeWidth="0.7"
          opacity="0.3"
        />
      ))}
      <text
        x={tableX + tableW / 2}
        y={axis + 3}
        fontSize="9"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.2"
      >
        W_E
      </text>
      {/* arrow out */}
      <line
        x1={tableRight}
        x2="128"
        y1={axis}
        y2={axis}
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* resulting vector */}
      <rect
        x="130"
        y="40"
        width="22"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <text
        x="141"
        y={axis + 3}
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1"
      >
        x
      </text>

      {/* ─── on-schematic dimensions ─────────────────────────────── */}
      <DimV
        y1={tableY}
        y2={tableBottom}
        x={160}
        label="vocab"
        offset={20}
        side="right"
      />
      <DimH
        x1={tableX}
        x2={tableRight}
        y={tableBottom}
        label="d_model"
        offset={18}
        side="below"
      />
    </Frame>
  );
}

/* ─── Vision fusion ──────────────────────────────────────────────── */

function VisionFuse() {
  return (
    <Frame title="Vision fusion">
      {/* 3D patch cube (axonometric) */}
      <g stroke="currentColor" strokeWidth="1.5" fill="none">
        {/* front face */}
        <rect x="14" y="40" width="44" height="44" />
        {/* top face (parallelogram) */}
        <path d="M 14 40 L 26 28 L 70 28 L 58 40 Z" />
        {/* right face */}
        <path d="M 58 40 L 70 28 L 70 72 L 58 84 Z" />
        {/* grid on front */}
        {[14, 25, 36, 47, 58].map((x) => (
          <line key={x} x1={x} y1="40" x2={x} y2="84" strokeWidth="0.7" />
        ))}
        {[40, 51, 62, 73, 84].map((y) => (
          <line key={y} x1="14" y1={y} x2="58" y2={y} strokeWidth="0.7" />
        ))}
      </g>
      {/* conv3d arrow */}
      <line
        x1="72"
        x2="100"
        y1="56"
        y2="56"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      <text
        x="86"
        y="50"
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
      >
        conv3d
      </text>
      {/* sequence of tokens (4x2 merged) */}
      <g stroke="currentColor" strokeWidth="1" fill="none">
        {Array.from({ length: 2 }).map((_, row) =>
          Array.from({ length: 4 }).map((__, col) => (
            <rect
              key={`${row}-${col}`}
              x={104 + col * 14}
              y={46 + row * 14}
              width="12"
              height="12"
            />
          )),
        )}
      </g>
      <text
        x="126"
        y="36"
        fontSize="8"
        fontFamily="var(--font-display)"
        textAnchor="middle"
        fill="currentColor"
        letterSpacing="1.4"
      >
        MERGE 2×2
      </text>
      {/* arrow to stream */}
      <line
        x1="162"
        x2="186"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* placeholder-scatter indicator */}
      <g transform="translate(188 44)">
        <rect width="24" height="8" fill="currentColor" opacity="0.9" />
        <rect y="12" width="24" height="8" fill="url(#hatch)" stroke="currentColor" />
        <rect y="24" width="24" height="8" fill="currentColor" opacity="0.9" />
      </g>
      <text
        x="212"
        y="112"
        fontSize="7"
        textAnchor="end"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
        opacity="0.7"
      >
        scatter → text
      </text>

      {/* on-schematic dimension · patch grid side */}
      <DimH x1={14} x2={58} y={84} label="h_p = 14" offset={18} />
    </Frame>
  );
}

/* ─── Final RMSNorm ──────────────────────────────────────────────── */

function FinalNorm() {
  return (
    <Frame title="Final RMSNorm">
      <line
        x1="14"
        x2="52"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      <rect
        x="56"
        y="44"
        width="108"
        height="32"
        fill="url(#cross)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="60"
        y="48"
        width="100"
        height="24"
        fill="var(--color-surface)"
        stroke="currentColor"
        strokeWidth="1"
      />
      <text
        x="110"
        y="64"
        fontSize="10"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        (1+γ)·RMS
      </text>
      <line
        x1="166"
        x2="198"
        y1="60"
        y2="60"
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arr)"
      />
      {/* on-schematic dimension */}
      <DimH x1={56} x2={164} y={76} label="d_model" offset={22} />
    </Frame>
  );
}

/* ─── LM head · unembed ──────────────────────────────────────────── */

function LMHead() {
  return (
    <Frame title="LM head · unembed">
      {/* input d_model vector */}
      <rect
        x="14"
        y="48"
        width="30"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text
        x="29"
        y="64"
        fontSize="8"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
      >
        h
      </text>
      {/* linear projection lines fanning out */}
      {Array.from({ length: 8 }).map((_, i) => {
        const y = 22 + i * 12;
        return (
          <line
            key={i}
            x1="46"
            y1="60"
            x2="100"
            y2={y}
            stroke="currentColor"
            strokeWidth="0.7"
          />
        );
      })}
      {/* vocab axis */}
      <line
        x1="100"
        x2="100"
        y1="16"
        y2="106"
        stroke="currentColor"
        strokeWidth="1"
      />
      {Array.from({ length: 9 }).map((_, i) => (
        <line
          key={i}
          x1="98"
          x2="102"
          y1={18 + i * 11}
          y2={18 + i * 11}
          stroke="currentColor"
          strokeWidth="0.7"
        />
      ))}
      {/* distribution bars */}
      {[18, 30, 42, 54, 66, 78, 90, 102].map((y, i) => {
        const w = [30, 14, 50, 22, 10, 70, 18, 26][i];
        return (
          <rect
            key={y}
            x="104"
            y={y - 4}
            width={w}
            height="8"
            fill={i === 5 ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1"
          />
        );
      })}
      <text
        x="208"
        y="112"
        fontSize="7"
        textAnchor="end"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
        opacity="0.7"
      >
        logits
      </text>

      {/* on-schematic dimensions */}
      <DimV y1={16} y2={106} x={100} label="vocab" offset={90} side="right" />
      <DimH x1={14} x2={44} y={72} label="d_model" offset={14} />
    </Frame>
  );
}

/* ─── MTP · dropped in HF ────────────────────────────────────────── */

function MTP() {
  /* Multi-token prediction: from the final hidden state, a chain of K
   * tiny transformer blocks each predicts the next-next token. The
   * diagram reads left→right as a growing speculation horizon: t+1
   * (main LM head) is the primary output; each subsequent block is
   * conditioned on the previous one's hidden and emits its own logits.
   *
   * The 2025 Qwen3.5 checkpoint ships these weights but the HF port
   * strips them on load — noted as a small footnote stamp, not the
   * subject. */
  const blockY = 46;
  const blockH = 28;
  const blocks = [
    { x: 24, label: "t+1", primary: true },
    { x: 66, label: "t+2" },
    { x: 108, label: "t+3" },
    { x: 150, label: "t+4" },
  ];
  return (
    <Frame title="Multi-token prediction">
      {/* incoming hidden state */}
      <line
        x1="14"
        x2="24"
        y1={blockY + blockH / 2}
        y2={blockY + blockH / 2}
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {blocks.map((b, i) => (
        <g key={b.label}>
          {/* block · primary solid, spec blocks hatched */}
          <rect
            x={b.x}
            y={blockY}
            width="34"
            height={blockH}
            fill={b.primary ? "none" : "url(#hatch)"}
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text
            x={b.x + 17}
            y={blockY + blockH / 2 + 3}
            fontSize="8"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fill="currentColor"
            letterSpacing="1"
          >
            {b.label}
          </text>

          {/* each block emits logits upward */}
          <line
            x1={b.x + 17}
            x2={b.x + 17}
            y1={blockY}
            y2={blockY - 10}
            stroke="currentColor"
            strokeWidth="1"
            markerEnd="url(#arr)"
          />
          {/* logit tick */}
          <line
            x1={b.x + 10}
            x2={b.x + 24}
            y1={blockY - 14}
            y2={blockY - 14}
            stroke="currentColor"
            strokeWidth="1"
          />

          {/* chain arrow to next block */}
          {i < blocks.length - 1 ? (
            <line
              x1={b.x + 34}
              x2={blocks[i + 1].x}
              y1={blockY + blockH / 2}
              y2={blockY + blockH / 2}
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray={b.primary ? "0" : "2 2"}
              markerEnd="url(#arr)"
            />
          ) : null}
        </g>
      ))}

      {/* bracket over the speculative blocks (t+2 onward) */}
      <path
        d="M 66 34 L 66 30 L 184 30 L 184 34"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
      />
      <text
        x="125"
        y="26"
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        × K SPEC HEADS
      </text>

      {/* labels under main head and speculation */}
      <text
        x={41}
        y={blockY + blockH + 12}
        fontSize="6"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
        letterSpacing="1.4"
      >
        LM HEAD
      </text>
      <text
        x="125"
        y={blockY + blockH + 12}
        fontSize="6"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.7"
        letterSpacing="1.4"
      >
        SPECULATIVE DRAFT
      </text>

      {/* footnote stamp in bottom-right · explains HF drop quietly */}
      <text
        x="206"
        y="112"
        fontSize="6"
        textAnchor="end"
        fontFamily="var(--font-display)"
        fill="currentColor"
        opacity="0.55"
        letterSpacing="1.4"
      >
        HF · weights dropped on load
      </text>
    </Frame>
  );
}

/* ─── Token sampling ─────────────────────────────────────────────── */

function Sampling() {
  const bars = [14, 34, 10, 48, 22, 66, 30, 40, 18, 28];
  return (
    <Frame title="Token sampling">
      {/* axis */}
      <line
        x1="14"
        x2="206"
        y1="96"
        y2="96"
        stroke="currentColor"
        strokeWidth="1"
      />
      {bars.map((h, i) => {
        const x = 18 + i * 18;
        const sel = i === 5;
        return (
          <g key={i}>
            <rect
              x={x}
              y={96 - h}
              width="14"
              height={h}
              fill={sel ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={sel ? 1.5 : 1}
            />
            {sel ? (
              <text
                x={x + 7}
                y={96 - h - 6}
                fontSize="9"
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fill="currentColor"
              >
                ★
              </text>
            ) : null}
          </g>
        );
      })}
      <text
        x="14"
        y="14"
        fontSize="8"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
      >
        P · TOP-K · TOP-P
      </text>
      <text
        x="206"
        y="112"
        fontSize="7"
        textAnchor="end"
        fontFamily="var(--font-display)"
        fill="currentColor"
        letterSpacing="1.4"
        opacity="0.7"
      >
        VOCAB IDX
      </text>
    </Frame>
  );
}

/* ─── 11a · Gated attention output ──────────────────────────────────
 * Schema of the specific polish: q_proj widens to output Q *and* a
 * gate; after attention, attn_out is multiplied by σ(gate) before
 * o_proj. This is the distinguishing drawing — NOT a generic "polish"
 * stamp. */

function GatedOut() {
  return (
    <Frame title="Gated attention output">
      {/* input trunk · x into q_proj */}
      <line x1="110" x2="110" y1="118" y2="108" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arr)" />

      {/* q_proj (widened · outputs 2·h·d_head) */}
      <rect x="50" y="94" width="120" height="12" fill="url(#hatch)" stroke="currentColor" strokeWidth="1.2" />
      <rect x="56" y="96" width="108" height="8" fill="var(--color-surface)" stroke="none" />
      <text x="110" y="102.8" fontSize="6" textAnchor="middle" fontFamily="var(--font-display)" letterSpacing="0.5" fill="currentColor">
        q_proj · 2·h·d_head
      </text>

      {/* split: left half → Q · right half → gate */}
      <line x1="80" y1="94" x2="80" y2="82" stroke="currentColor" strokeWidth="1" />
      <line x1="140" y1="94" x2="140" y2="82" stroke="currentColor" strokeWidth="1" />
      <text x="80" y="79" fontSize="6" textAnchor="middle" fontFamily="var(--font-display)" fontStyle="italic" fill="currentColor">q</text>
      <text x="140" y="79" fontSize="6" textAnchor="middle" fontFamily="var(--font-display)" fontStyle="italic" fill="currentColor">gate</text>
      <line x1="80" y1="80" x2="80" y2="70" stroke="currentColor" strokeWidth="1" />
      <line x1="140" y1="80" x2="140" y2="70" stroke="currentColor" strokeWidth="1" />

      {/* attn block (left) */}
      <rect x="60" y="58" width="40" height="12" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <text x="80" y="66.5" fontSize="6" textAnchor="middle" fontFamily="var(--font-display)" letterSpacing="0.5" fill="currentColor">ATTN</text>

      {/* σ circle (right) */}
      <circle cx="140" cy="64" r="6" fill="var(--color-surface)" stroke="currentColor" strokeWidth="1.2" />
      <text x="140" y="66.5" fontSize="7" textAnchor="middle" fontFamily="var(--font-display)" fill="currentColor">σ</text>

      {/* converge into ⊗ at centre */}
      <line x1="80" y1="58" x2="80" y2="46" stroke="currentColor" strokeWidth="1" />
      <line x1="80" y1="46" x2="104" y2="46" stroke="currentColor" strokeWidth="1" />
      <line x1="140" y1="58" x2="140" y2="46" stroke="currentColor" strokeWidth="1" />
      <line x1="140" y1="46" x2="116" y2="46" stroke="currentColor" strokeWidth="1" />

      <circle cx="110" cy="46" r="6" fill="var(--color-surface)" stroke="currentColor" strokeWidth="1.2" />
      <line x1="106.8" y1="42.8" x2="113.2" y2="49.2" stroke="currentColor" strokeWidth="1" />
      <line x1="106.8" y1="49.2" x2="113.2" y2="42.8" stroke="currentColor" strokeWidth="1" />

      {/* trunk up to o_proj */}
      <line x1="110" y1="40" x2="110" y2="32" stroke="currentColor" strokeWidth="1.2" />

      <rect x="80" y="20" width="60" height="12" fill="url(#hatch)" stroke="currentColor" strokeWidth="1.2" />
      <rect x="86" y="22" width="48" height="8" fill="var(--color-surface)" stroke="none" />
      <text x="110" y="28.5" fontSize="6" textAnchor="middle" fontFamily="var(--font-display)" letterSpacing="0.5" fill="currentColor">o_proj</text>

      <line x1="110" y1="20" x2="110" y2="6" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arr)" />
    </Frame>
  );
}

/* ─── 11b · Zero-centred RMSNorm ────────────────────────────────────
 * Schema: x / RMS(x) scaled by (1 + γ) with γ initialised to 0, so
 * the norm starts as the identity on its post-RMS direction. The
 * γ-init stamp on the right is the distinguishing mark. */

function ZRMS() {
  return (
    <Frame title="Zero-centred RMSNorm">
      {/* input trunk */}
      <line x1="110" x2="110" y1="118" y2="104" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arr)" />

      {/* branch: x direct up · x also into RMS */}
      <circle cx="110" cy="92" r="1.8" fill="currentColor" />
      <line x1="110" y1="92" x2="110" y2="82" stroke="currentColor" strokeWidth="1" />
      <line x1="110" y1="92" x2="60" y2="92" stroke="currentColor" strokeWidth="1" />
      <line x1="60" y1="92" x2="60" y2="74" stroke="currentColor" strokeWidth="1" />

      {/* RMS(x) box */}
      <rect x="40" y="62" width="40" height="12" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <text x="60" y="70.5" fontSize="6" textAnchor="middle" fontFamily="var(--font-display)" letterSpacing="0.4" fill="currentColor">RMS(x)</text>

      {/* RMS output up and across to the divider */}
      <line x1="60" y1="62" x2="60" y2="50" stroke="currentColor" strokeWidth="1" />
      <line x1="60" y1="50" x2="101" y2="50" stroke="currentColor" strokeWidth="1" />

      {/* ÷ divider */}
      <circle cx="110" cy="74" r="7" fill="var(--color-surface)" stroke="currentColor" strokeWidth="1.2" />
      <line x1="105" y1="74" x2="115" y2="74" stroke="currentColor" strokeWidth="1" />
      <circle cx="110" cy="70.5" r="1" fill="currentColor" />
      <circle cx="110" cy="77.5" r="1" fill="currentColor" />

      {/* divider output up */}
      <line x1="110" y1="67" x2="110" y2="58" stroke="currentColor" strokeWidth="1" />

      {/* × (1 + γ) scale block */}
      <rect x="84" y="40" width="52" height="16" fill="url(#hatch)" stroke="currentColor" strokeWidth="1.2" />
      <rect x="90" y="42" width="40" height="12" fill="var(--color-surface)" stroke="none" />
      <text x="110" y="51" fontSize="8" textAnchor="middle" fontFamily="var(--font-display)" fontStyle="italic" fill="currentColor">
        × (1 + γ)
      </text>

      {/* γ init 0 · dashed ticket off to the right */}
      <rect x="148" y="42" width="48" height="12" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
      <text x="172" y="51" fontSize="6" textAnchor="middle" fontFamily="var(--font-display)" letterSpacing="0.4" fill="currentColor" opacity="0.8">
        γ init 0
      </text>
      {/* leader from stamp to the γ */}
      <line x1="130" y1="48" x2="148" y2="48" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 2" opacity="0.7" />

      {/* output trunk */}
      <line x1="110" y1="40" x2="110" y2="6" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arr)" />
    </Frame>
  );
}

/* ─── 11c · Interleaved M-RoPE ──────────────────────────────────────
 * Schema: the permutation that distinguishes Qwen3.5 from Qwen2-VL.
 * Top strip · chunked layout [T T T · H H H · W W W].
 * Bottom strip · interleaved [T H W T H W T H W].
 * Same dims, same frequencies — just a reorder. */

function MRoPE() {
  const cellW = 18;
  const cellH = 12;
  const startX = 20;
  const topY = 38;
  const botY = 76;

  const chunked = ["T", "T", "T", "H", "H", "H", "W", "W", "W"];
  const interleaved = ["T", "H", "W", "T", "H", "W", "T", "H", "W"];

  const cellFill = (lab: string) =>
    lab === "T" ? "none" : lab === "H" ? "url(#hatch)" : "url(#cross)";

  const Cell = ({ x, y, label }: { x: number; y: number; label: string }) => (
    <g>
      <rect
        x={x}
        y={y}
        width={cellW}
        height={cellH}
        fill={cellFill(label)}
        stroke="currentColor"
        strokeWidth="1"
      />
      {/* mask hatched fills so the letter stays readable */}
      {label !== "T" ? (
        <rect
          x={x + 2}
          y={y + 2}
          width={cellW - 4}
          height={cellH - 4}
          fill="var(--color-surface)"
          stroke="none"
        />
      ) : null}
      <text
        x={x + cellW / 2}
        y={y + cellH / 2 + 2.6}
        fontSize="7"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontStyle="italic"
        fill="currentColor"
      >
        {label}
      </text>
    </g>
  );

  return (
    <Frame title="Interleaved M-RoPE">
      {/* top strip · chunked (the Qwen2-VL layout, shown for contrast) */}
      <text
        x={startX}
        y={topY - 6}
        fontSize="5.6"
        fontFamily="var(--font-display)"
        letterSpacing="0.6"
        fill="currentColor"
        opacity="0.7"
      >
        QWEN2-VL · CHUNKED
      </text>
      {chunked.map((lab, i) => (
        <Cell key={`c-${i}`} x={startX + i * cellW} y={topY} label={lab} />
      ))}

      {/* reshape arrow · dashed, top-to-bottom with a stamped label */}
      <line
        x1="110"
        x2="110"
        y1={topY + cellH + 3}
        y2={botY - 3}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="3 2"
        markerEnd="url(#arr)"
      />
      <text
        x="116"
        y={(topY + cellH + botY) / 2 + 2}
        fontSize="5"
        fontFamily="var(--font-display)"
        letterSpacing="0.4"
        fill="currentColor"
        opacity="0.7"
      >
        reshape
      </text>

      {/* bottom strip · interleaved (the Qwen3.5 layout) */}
      <text
        x={startX}
        y={botY - 6}
        fontSize="6"
        fontFamily="var(--font-display)"
        letterSpacing="0.6"
        fill="currentColor"
      >
        QWEN3.5 · INTERLEAVED
      </text>
      {interleaved.map((lab, i) => (
        <Cell key={`i-${i}`} x={startX + i * cellW} y={botY} label={lab} />
      ))}

      {/* mrope_section stamp · red italic like a dim callout */}
      <text
        x="110"
        y={botY + cellH + 12}
        fontSize="6"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontStyle="italic"
        letterSpacing="0.4"
        fill="var(--color-dim)"
      >
        mrope_section = [11, 11, 10]
      </text>
    </Frame>
  );
}

/* ─── public: look up by id ──────────────────────────────────────── */

const MAP: Record<GlyphId, (p: GlyphProps) => ReactNode> = {
  mha: MHA,
  rope: RoPE,
  rmspre: RMSPre,
  swiglu: SwiGLU,
  gqa: GQA,
  qkn: QKN,
  moe: MoE,
  shared: SharedExpert,
  deltanet: DeltaNet,
  hybrid: Hybrid,
  polish: Polish,
  gatedout: GatedOut,
  zrms: ZRMS,
  mrope: MRoPE,
  embed: Embed,
  vision: VisionFuse,
  finalnorm: FinalNorm,
  lmhead: LMHead,
  mtp: MTP,
  sampling: Sampling,
};

export function Glyph({ id, size }: { id: GlyphId; size?: number }) {
  const Cmp = MAP[id];
  const style = size ? ({ width: `${size}px` } as const) : undefined;
  return (
    <span className="glyph-wrap" style={style}>
      <Cmp />
    </span>
  );
}
