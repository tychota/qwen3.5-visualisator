import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ARCH_STEPS,
  type ArchStep,
  type DecoderLane,
  type StepGroup,
} from "../data/textTower";
import { PartStage } from "../components/PartStage";
import { PlumbingRow } from "../components/PlumbingRow";
import { DetailPanel } from "../components/DetailPanel";
import { Stamp } from "../components/Stamp";
import { ThemeToggle } from "../components/ThemeToggle";
import { PartsIndex } from "../components/PartsIndex";
import { StickyHeader } from "../components/StickyHeader";
import { TimelineGutter } from "../components/TimelineGutter";
import { KeyLegend } from "../components/KeyLegend";
import { useActivePart } from "../hooks/useActivePart";
import "./TextTower.css";
import "../components/Navigation.css";

/* Lane metadata · echoed by the sticky title-block on scroll. Codes
 * match the `<SubBand>` headers below so the two stay in lockstep. */
const LANE_META: Record<DecoderLane, { code: string; title: string }> = {
  pre:      { code: "LANE · A",  title: "Pre-norm · common" },
  linear:   { code: "LANE · B1", title: "Linear-attention lane" },
  full:     { code: "LANE · B2", title: "Full-attention lane" },
  dispatch: { code: "LANE · C",  title: "Per-layer dispatch" },
  ffn:      { code: "LANE · D",  title: "MoE · feed-forward branch" },
  polish:   { code: "LANE · E",  title: "Polish" },
};

const GROUP_META: Record<
  StepGroup,
  { code: string; title: string; lede: string }
> = {
  embed: {
    code: "GROUP · 00",
    title: "Input · embed",
    lede:
      "Tokens and (optionally) image patches become vectors on a shared d_model surface.",
  },
  decoder: {
    code: "GROUP · 01 × N",
    title: "Decoder block",
    lede:
      "Repeated 48×. Two mixers (linear or full attention), two norms, one MoE. Open any part to see how its innovation advanced the 2017 baseline.",
  },
  head: {
    code: "GROUP · 02",
    title: "Head · decode",
    lede:
      "Final norm, unembed to logits, optional multi-token heads, sample a token.",
  },
};

function readHashStep(): string | null {
  if (typeof window === "undefined") return null;
  const m = window.location.hash.match(/step-([A-Za-z0-9]+)/);
  return m ? m[1] : null;
}

/* Write the selection back to the URL hash so the page is shareable.
 * `history.replaceState` keeps the browser back-button free of the
 * click-by-click trail — users reserve back for actual navigation. */
function writeHashStep(id: string | null): void {
  if (typeof window === "undefined") return;
  const next = id ? `#step-${id}` : "#";
  if (window.location.hash === next) return;
  window.history.replaceState(null, "", next);
}

export function TextTower() {
  const [selected, setSelected] = useState<string | null>(readHashStep);
  const [legendOpen, setLegendOpen] = useState(false);

  useEffect(() => {
    const h = () => setSelected(readHashStep());
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);

  const stepIds = useMemo(() => ARCH_STEPS.map((s) => s.id), []);
  const activeId = useActivePart(stepIds);
  const activeStep = useMemo<ArchStep | null>(
    () => ARCH_STEPS.find((s) => s.id === activeId) ?? null,
    [activeId],
  );

  /* Native smooth-scroll with a margin accounted for via CSS
   * (`scroll-margin-top` on `.stage`). Kept deliberately native — a
   * hand-rolled tween invariably overshoots and jars the blueprint
   * stillness the page commits to. */
  const scrollToStep = useCallback((id: string) => {
    const el = document.querySelector<HTMLElement>(
      `[data-step="${CSS.escape(id)}"]`,
    );
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const scrollToGroup = useCallback((g: StepGroup) => {
    const el = document.querySelector<HTMLElement>(`#group-${g}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const onRailJump = useCallback(
    (id: string) => {
      scrollToStep(id);
    },
    [scrollToStep],
  );

  const onSelect = useCallback((id: string) => {
    setSelected((cur) => {
      const next = cur === id ? null : id;
      writeHashStep(next);
      return next;
    });
  }, []);
  const selectOnly = useCallback((id: string) => {
    writeHashStep(id);
    setSelected(id);
  }, []);
  const close = useCallback(() => {
    writeHashStep(null);
    setSelected(null);
  }, []);

  /* Keyboard navigation along the tower.
   *   ArrowDown / ArrowUp  — move selection by one step (wraps at ends)
   *   1 / 2 / 3            — jump to group: embed / decoder / head
   *   ?                    — toggle keyboard legend
   *   Escape               — close legend (detail panel handles its own)
   * Disabled when focus is inside a text input so "/" search etc. don't
   * collide once implemented. */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement | null;
      if (tgt && /^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName)) return;
      if (tgt?.isContentEditable) return;

      /* Modifier-prefixed combos belong to the browser / OS. Stay out. */
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape" && legendOpen) {
        e.preventDefault();
        setLegendOpen(false);
        return;
      }
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setLegendOpen((v) => !v);
        return;
      }
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        e.preventDefault();
        const g: StepGroup =
          e.key === "1" ? "embed" : e.key === "2" ? "decoder" : "head";
        scrollToGroup(g);
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const ids = ARCH_STEPS.map((s) => s.id);
      if (!ids.length) return;
      const idx = selected ? ids.indexOf(selected) : -1;
      const step = e.key === "ArrowDown" ? 1 : -1;
      const nextIdx = idx < 0 ? (step > 0 ? 0 : ids.length - 1) : (idx + step + ids.length) % ids.length;
      selectOnly(ids[nextIdx]);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selected, selectOnly, legendOpen, scrollToGroup]);

  const selectedStep = useMemo<ArchStep | null>(
    () => ARCH_STEPS.find((s) => s.id === selected) ?? null,
    [selected],
  );

  const groups = useMemo(() => {
    const map: Record<StepGroup, ArchStep[]> = {
      embed: [],
      decoder: [],
      head: [],
    };
    ARCH_STEPS.forEach((s) => map[s.group].push(s));
    return [
      { key: "embed" as const, steps: map.embed },
      { key: "decoder" as const, steps: map.decoder },
      { key: "head" as const, steps: map.head },
    ];
  }, []);

  /* Short codes for the rail divider — the full `GROUP · 00` string
   * (~85px at 10px mono) overflows the 64px rail. The rail reader
   * already has the part IDs for context; a two-digit group tag is
   * enough to read as a section break. */
  const groupCodes = useMemo<Record<StepGroup, string>>(
    () => ({
      embed: "00",
      decoder: "01",
      head: "02",
    }),
    [],
  );
  const groupInfo = useMemo<Record<StepGroup, { code: string; title: string }>>(
    () => ({
      embed: { code: GROUP_META.embed.code, title: GROUP_META.embed.title },
      decoder: { code: GROUP_META.decoder.code, title: GROUP_META.decoder.title },
      head: { code: GROUP_META.head.code, title: GROUP_META.head.title },
    }),
    [],
  );

  const totals = useMemo(() => {
    const years = ARCH_STEPS.flatMap((s) =>
      s.year
        .split(" · ")
        .map((v) => parseInt(v, 10))
        .filter((n) => !Number.isNaN(n)),
    );
    const spanStart = Math.min(...years);
    const spanEnd = Math.max(...years);
    return {
      parts: ARCH_STEPS.length,
      span: `${spanStart}–${spanEnd}`,
      spanStart,
      spanEnd,
    };
  }, []);

  const decoderLanes = useMemo(() => {
    const m: Record<DecoderLane, ArchStep[]> = {
      pre: [],
      linear: [],
      full: [],
      dispatch: [],
      ffn: [],
      polish: [],
    };
    ARCH_STEPS.filter((s) => s.group === "decoder").forEach((s) =>
      m[s.lane ?? "pre"].push(s),
    );
    return m;
  }, []);

  let globalIndex = 0;
  const nextIdx = () => globalIndex++;

  const renderStage = (step: ArchStep) => {
    /* Tier branch: plumbing parts (norms, sampling) render as slim rows
     * so the load-bearing concepts visually dominate the tower. The
     * balloon-index is only spent on primary stages — plumbing rows
     * don't consume a number. */
    if (step.tier === "plumbing") {
      return (
        <div className="tower__stage-wrap" key={step.id}>
          <PlumbingRow
            step={step}
            selected={selected === step.id}
            onSelect={onSelect}
          />
        </div>
      );
    }
    return (
      <div className="tower__stage-wrap" key={step.id}>
        <PartStage
          step={step}
          index={nextIdx()}
          selected={selected === step.id}
          onSelect={onSelect}
        />
      </div>
    );
  };

  const SubGap = () => <FlowArrow length={44} />;

  return (
    <>
    <div className={`tower-sheet ${selectedStep ? "has-detail" : ""}`}>
      <span className="sheet-mark sheet-mark--tl" aria-hidden="true" />
      <span className="sheet-mark sheet-mark--tr" aria-hidden="true" />
      <span className="sheet-mark sheet-mark--bl" aria-hidden="true" />
      <span className="sheet-mark sheet-mark--br" aria-hidden="true" />

      <header className="tower-head">
        <div className="tower-head__left">
          <Stamp variant="solid" size="sm">
            Sheet ARCH-01 · Qwen3.5-MoE
          </Stamp>
          <h1 className="tower-head__title">
            How Qwen3.5-MoE is built, part by part.
          </h1>
          <p className="tower-head__lede">
            An exploded-view drawing of the whole transformer — every block
            from token embedding to sampled output, drawn at the same
            scale. Click any part for its spec sheet: what it does, how
            it works, what it improves on, the minimal code, and the
            source line in HuggingFace.
          </p>
        </div>
        <nav className="tower-head__nav" aria-label="sections">
          <ThemeToggle />
        </nav>
      </header>

      <div className="tower-meta">
        <dl className="tower-meta__list">
          <div>
            <dt>Parts</dt>
            <dd>{totals.parts}</dd>
          </div>
          <div>
            <dt>Span</dt>
            <dd>{totals.span}</dd>
          </div>
          <div>
            <dt>Scale</dt>
            <dd>1 : 1</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd>
              <a
                href="https://github.com/huggingface/transformers/blob/main/src/transformers/models/qwen3_5_moe/modeling_qwen3_5_moe.py"
                target="_blank"
                rel="noreferrer noopener"
                className="tower-meta__link"
              >
                modeling_qwen3_5_moe.py ↗
              </a>
            </dd>
          </div>
        </dl>
      </div>

      <section className="tower" aria-label="Qwen3.5 architecture assembly">
        <div className="tower__cap tower__cap--start" aria-hidden="true">
          <span className="tower__cap-tag">tokenised input + pixels</span>
          <FlowArrow length={48} />
        </div>

        {groups.map((g, gi) => {
          const nextGroupKey =
            gi < groups.length - 1 ? groups[gi + 1].key : null;
          return (
            <div key={g.key}>
              <div
                className="group"
                data-group={g.key}
                id={`group-${g.key}`}
              >
                {/* bracket corner marks · framing the group */}
                <span
                  className="group__mark group__mark--tl"
                  aria-hidden="true"
                />
                <span
                  className="group__mark group__mark--tr"
                  aria-hidden="true"
                />
                <span
                  className="group__mark group__mark--bl"
                  aria-hidden="true"
                />
                <span
                  className="group__mark group__mark--br"
                  aria-hidden="true"
                />

                <header className="group__head">
                  <Stamp variant="solid" size="sm">
                    {GROUP_META[g.key].code}
                  </Stamp>
                  <h2 className="group__title">
                    {GROUP_META[g.key].title}
                  </h2>
                  <p className="group__lede">{GROUP_META[g.key].lede}</p>
                </header>

                {g.key === "decoder" ? (
                  <div className="decoder-flow">
                    {/* ── ATTENTION SUB-BLOCK · residual wraps norm + mixer ── */}
                    <ResidualBlock label="residual · attn" variant="attn">
                      <SubBand title="Pre-norm · common" code="LANE · A">
                        {decoderLanes.pre.map((s, i) => (
                          <div key={s.id}>
                            {renderStage(s)}
                            {i < decoderLanes.pre.length - 1 ? <SubGap /> : null}
                          </div>
                        ))}
                      </SubBand>

                      <FlowFork kind="split" />

                      {/* DIVERGE: linear vs full */}
                      <div className="decoder-diverge">
                        <SubBand
                          title="Linear-attention lane"
                          code="LANE · B1"
                          accent
                        >
                          {decoderLanes.linear.map((s, i) => (
                            <div key={s.id}>
                              {renderStage(s)}
                              {i < decoderLanes.linear.length - 1 ? (
                                <SubGap />
                              ) : null}
                            </div>
                          ))}
                        </SubBand>
                        <SubBand
                          title="Full-attention lane"
                          code="LANE · B2"
                          accent
                        >
                          {decoderLanes.full.map((s, i) => (
                            <div key={s.id}>
                              {renderStage(s)}
                              {i < decoderLanes.full.length - 1 ? (
                                <SubGap />
                              ) : null}
                            </div>
                          ))}
                        </SubBand>
                      </div>

                      <FlowFork kind="merge" />

                      {/* CONVERGE */}
                      <SubBand title="Per-layer dispatch" code="LANE · C">
                        {decoderLanes.dispatch.map((s, i) => (
                          <div key={s.id}>
                            {renderStage(s)}
                            {i < decoderLanes.dispatch.length - 1 ? (
                              <SubGap />
                            ) : null}
                          </div>
                        ))}
                      </SubBand>
                    </ResidualBlock>

                    {/* ── FFN SUB-BLOCK · second residual wraps post-norm + MoE ── */}
                    <ResidualBlock label="residual · ffn" variant="ffn">
                      <SubBand title="MoE · feed-forward branch" code="LANE · D">
                        {decoderLanes.ffn.map((s, i) => (
                          <div key={s.id}>
                            {renderStage(s)}
                            {i < decoderLanes.ffn.length - 1 ? <SubGap /> : null}
                          </div>
                        ))}
                      </SubBand>
                    </ResidualBlock>
                  </div>
                ) : (
                  g.steps.map((step, i) => {
                    const isLastInGroup = i === g.steps.length - 1;
                    return (
                      <div className="tower__stage-wrap" key={step.id}>
                        {step.tier === "plumbing" ? (
                          <PlumbingRow
                            step={step}
                            selected={selected === step.id}
                            onSelect={onSelect}
                          />
                        ) : (
                          <PartStage
                            step={step}
                            index={nextIdx()}
                            selected={selected === step.id}
                            onSelect={onSelect}
                          />
                        )}
                        {!isLastInGroup ? <SubGap /> : null}
                      </div>
                    );
                  })
                )}
              </div>

              {/* inter-group transition · proper SVG arrow + target-group stamp */}
              {nextGroupKey ? (
                <div className="group-flow" aria-hidden="true">
                  <FlowArrow length={72} />
                  <span className="group-flow__tag">
                    → {GROUP_META[nextGroupKey].title}
                  </span>
                  <FlowArrow length={72} />
                </div>
              ) : null}
            </div>
          );
        })}

        <div className="tower__cap tower__cap--end" aria-hidden="true">
          <FlowArrow length={48} />
          <span className="tower__cap-tag">sampled token</span>
        </div>
      </section>

      <footer className="tower-foot">
        <div className="title-block title-block--wide">
          <div className="title-block__field">
            <span className="title-block__key">Project</span>
            <span className="title-block__value">qwen3.5-visualisator</span>
          </div>
          <div className="title-block__field">
            <span className="title-block__key">Sheet</span>
            <span className="title-block__value">ARCH-01</span>
          </div>
          <div className="title-block__field">
            <span className="title-block__key">Title</span>
            <span className="title-block__value">Whole-model assembly</span>
          </div>
          <div className="title-block__field">
            <span className="title-block__key">Drawn by</span>
            <span className="title-block__value">
              <a
                href="https://github.com/tychota"
                target="_blank"
                rel="noreferrer noopener"
                className="title-block__link"
              >
                @tychota ↗
              </a>
            </span>
          </div>
          <div className="title-block__field">
            <span className="title-block__key">Rev</span>
            <span className="title-block__value">0.3</span>
          </div>
          <div className="title-block__field">
            <span className="title-block__key">Date</span>
            <span className="title-block__value">
              {new Date().toISOString().slice(0, 10)}
            </span>
          </div>
        </div>
      </footer>

      {selectedStep ? (
        <button
          type="button"
          className="detail-backdrop"
          aria-label="Close detail"
          onClick={close}
        />
      ) : null}

      <DetailPanel
        step={selectedStep}
        onClose={close}
        onSelect={selectOnly}
      />
    </div>

    {/* Navigation chrome · siblings of `.tower-sheet` so the
     * `.has-detail ~ X` CSS rules in Navigation.css can dim them when
     * the detail panel opens. Order doesn't matter for fixed-position
     * layout, but the sibling relationship does. */}
    <TimelineGutter
      steps={ARCH_STEPS}
      spanStart={totals.spanStart}
      spanEnd={totals.spanEnd}
      active={activeId}
      onJump={onRailJump}
    />
    <PartsIndex
      steps={ARCH_STEPS}
      groupCodes={groupCodes}
      active={activeId}
      onJump={onRailJump}
      onOpenLegend={() => setLegendOpen(true)}
    />
    <StickyHeader
      active={activeStep}
      groups={groupInfo}
      lanes={LANE_META}
    />
    <button
      type="button"
      className="legend-fob"
      onClick={() => setLegendOpen(true)}
      aria-haspopup="dialog"
      aria-label="Open keyboard legend"
    >
      ?
    </button>
    <KeyLegend
      open={legendOpen}
      onClose={() => setLegendOpen(false)}
    />

    {/* Credit line · deliberately OUTSIDE the sheet, beneath the
     * registration corner marks, set in dim ink so it reads as
     * margin notation rather than part of the drawing. */}
    <p className="sheet-credit">
      Inspiration{" "}
      <a
        href="https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison"
        target="_blank"
        rel="noreferrer noopener"
        className="sheet-credit__link"
      >
        Sebastian Raschka · The Big LLM Architecture Comparison ↗
      </a>
      {" · "}cross-checked against the HuggingFace transformers port.
      {" · "}Drafted with Claude 4.7 (Opus){" · "}methodology{" "}
      <a
        href="https://impeccable.style/"
        target="_blank"
        rel="noreferrer noopener"
        className="sheet-credit__link"
      >
        Impeccable ↗
      </a>
      {" · "}design system{" "}
      <a href="#/sandbox" className="sheet-credit__link">
        DS-01 ↗
      </a>
    </p>
    </>
  );
}

function SubBand({
  title,
  code,
  accent,
  children,
}: {
  title: string;
  code: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`subband ${accent ? "subband--accent" : ""}`}
      aria-label={title}
    >
      <header className="subband__head">
        <span className="subband__code">{code}</span>
        <span className="subband__rule" aria-hidden="true" />
        <h3 className="subband__title">{title}</h3>
      </header>
      <div className="subband__body">{children}</div>
    </section>
  );
}

/* FlowArrow · vertical SVG arrow, rendered as a single continuous
 * stroke with a filled triangular head. Replaces the ASCII ▼ that left
 * a visible gap between the spine and the glyph and looked like a font
 * character rather than a drafted arrow. `length` is the full vertical
 * extent in px; the shaft runs to `length - 10` and the head fills the
 * last 10 px. */
function FlowArrow({ length = 48 }: { length?: number }) {
  const head = 10;
  const shaftEnd = length - head;
  return (
    <svg
      className="flow-arrow"
      width="14"
      height={length}
      viewBox={`0 0 14 ${length}`}
      aria-hidden="true"
    >
      <line
        x1="7"
        y1="0"
        x2="7"
        y2={shaftEnd}
        stroke="currentColor"
        strokeWidth="2"
      />
      <polygon
        points={`2,${shaftEnd} 12,${shaftEnd} 7,${length}`}
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/* FlowFork · real Y-fork geometry (SVG) for the mixer split / merge.
 *
 * `split`:  ─┬──  incoming spine down, splits to two outputs at 25%/75%.
 * `merge`:  two inputs at 25%/75% converge onto one spine going down.
 *
 * SVG uses `preserveAspectRatio="none"` so the horizontal axis stretches
 * with the decoder-diverge grid; the vertical is fixed (48px) via the
 * CSS `.flow-fork` height. Strokes are drawn at rule-strong weight to
 * match the new bold spine elsewhere in the tower. */
function FlowFork({ kind }: { kind: "split" | "merge" }) {
  /* viewBox X runs 0..100, Y runs 0..48. L / R column centres are 25 / 75.
   *
   * Split  — one incoming spine fans out to two lanes (linear OR full
   *          attention — a selection, not an arithmetic operation).
   * Merge  — two lanes converge on one spine (per-layer dispatch picks
   *          whichever lane this layer is). NOT a sum. The residual ⊕
   *          lives on the main spine below the sub-block, not here. */
  const paths =
    kind === "split"
      ? [
          "M50 0 V18",        // incoming spine
          "M25 18 H75",       // distributor bar
          "M25 18 V44",       // left drop
          "M75 18 V44",       // right drop
        ]
      : [
          "M25 0 V26",        // left rise
          "M75 0 V26",        // right rise
          "M25 26 H75",       // collector bar (continuous — dispatch, not sum)
          "M50 26 V48",       // outgoing spine
        ];

  const arrowY = kind === "split" ? 44 : 48;
  const arrowXs = kind === "split" ? [25, 75] : [50];

  return (
    <div className={`flow-fork flow-fork--${kind}`} aria-hidden="true">
      <svg
        className="flow-fork__svg"
        viewBox="0 0 100 48"
        preserveAspectRatio="none"
      >
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
        {arrowXs.map((x) => (
          <polygon
            key={x}
            className="flow-fork__arrow"
            points={`${x - 3},${arrowY - 6} ${x + 3},${arrowY - 6} ${x},${arrowY}`}
          />
        ))}
      </svg>
    </div>
  );
}

/* ResidualBlock · visual bracket for the skip-connection wrapping a
 * decoder sub-block. Matches `Qwen3_5MoeDecoderLayer.forward`:
 *
 *   residual = x
 *   x = f(norm(x))        ← wrapped body
 *   x = residual + x      ← the ⊕ below, on the main spine
 *
 * Layout:
 *   ├──────┐              ← pickup (top-right corner)
 *   │  body │
 *   │      │              ← residual runs parallel on the right
 *   │      │
 *   ▼      │
 *  (⊕)◀────┘              ← join on the main spine (bottom)
 *   │
 *
 * The ⊕ sits on the central flow axis (not on the bracket corner) so
 * the arithmetic "residual + body" lands exactly where the main flow
 * continues. Label floats as a vertical stamp in the right gutter. */
function ResidualBlock({
  label,
  variant,
  children,
}: {
  label: string;
  variant: "attn" | "ffn";
  children: React.ReactNode;
}) {
  return (
    <div className={`residual-block residual-block--${variant}`}>
      <div className="residual-block__body">{children}</div>
      <div className="residual-flank" aria-hidden="true">
        <span className="residual-flank__pickup" />
        <span className="residual-flank__right" />
        <span className="residual-flank__label">{label}</span>
      </div>
      <div className="residual-join" aria-hidden="true">
        {/* short stub above ⊕ on the main spine */}
        <span className="residual-join__stub residual-join__stub--top" />
        {/* horizontal return line from the flank vertical into ⊕ —
         * solid, rule-strong, same ink as the main spine */}
        <span className="residual-join__return" />
        {/* short stub below ⊕ continuing the spine */}
        <span className="residual-join__stub residual-join__stub--bot" />
        {/* ⊕ node · plus-in-circle on the main spine */}
        <span className="residual-join__sum">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <circle cx="12" cy="12" r="10.5" />
            <line x1="5" y1="12" x2="19" y2="12" />
            <line x1="12" y1="5" x2="12" y2="19" />
          </svg>
        </span>
      </div>
    </div>
  );
}
