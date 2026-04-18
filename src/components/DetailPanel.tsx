import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { type ArchStep } from "../data/textTower";
import { Stamp } from "./Stamp";
import { Glyph } from "./glyphs";
import { CodeHL } from "./CodeHL";

const KIND_LABEL: Record<ArchStep["kind"], string> = {
  baseline: "Baseline",
  edit: "Innovation",
  polish: "Polish",
  system: "System",
  dropped: "Dropped",
};

/* Build the panel's stamp-line content from a part's metadata.
 *
 * Grammar per the site's stamp vocabulary: `·` separates semantic
 * fields (ID · CODE · YEAR · KIND). The structural `|` division
 * between ID and CODE on the main-sheet stage stamp lives inside
 * its own field and isn't echoed here — the panel flattens
 * everything to one stamped breadcrumb line.
 *
 * The earlier `EDIT · N/11` ordinal slot was removed: it added
 * false precision nobody read, crowded plumbing rows, and its
 * categorical signal is now carried by the KIND field (which
 * labels the eleven innovation-kind parts as `Innovation`). */
function buildDetailStamp(step: ArchStep): string {
  const parts = [step.id, step.code, step.year, KIND_LABEL[step.kind]];
  return parts.join(" · ");
}

/* Render prose with `backtick`-quoted spans promoted to inline-code
 * chips so identifiers, types, and short formulas stand out from the
 * surrounding text. Authors mark code spans by hand — no auto-detect
 * heuristics, so false positives never sneak in. */
function richProse(text: string): ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((p, i) =>
    p.startsWith("`") && p.endsWith("`") ? (
      <code key={i} className="detail__inline">
        {p.slice(1, -1)}
      </code>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

type DetailPanelProps = {
  step: ArchStep | null;
  onClose: () => void;
  onSelect: (id: string) => void;
};

export function DetailPanel({ step, onClose, onSelect }: DetailPanelProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [atBottom, setAtBottom] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  useEffect(() => {
    if (!step) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    headingRef.current?.focus();
    return () => window.removeEventListener("keydown", handler);
  }, [step, onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !step) return;
    const update = () => {
      const overflow = el.scrollHeight - el.clientHeight > 4;
      setHasOverflow(overflow);
      setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [step]);

  const open = step !== null;
  const d = step?.detail;

  return (
    <aside
      className={`detail ${open ? "is-open" : ""}`}
      aria-label={step ? `Detail for ${step.id}: ${step.title}` : "Part detail"}
      aria-hidden={!open}
      role="complementary"
    >
      {step && d ? (
        <div
          className={`detail__inner ${hasOverflow && !atBottom ? "has-more" : ""}`}
        >
          {/* ─── sticky head ──────────────────────────────────────
           * Single stamp carries the full breadcrumb. Grammar: ID · CODE
           * · EDIT · N/11 · YEAR · KIND, with `·` as the semantic
           * separator throughout. Edit-number slot only renders for
           * edit-tier parts (see buildDetailStamp above). */}
          <header className="detail__head">
            <div className="detail__stampline">
              <Stamp variant="solid" size="sm">
                {buildDetailStamp(step)}
              </Stamp>
            </div>
            <button
              type="button"
              className="detail__close"
              onClick={onClose}
              aria-label="Close (ESC)"
            >
              ✕
            </button>
          </header>

          {/* ─── title + lede ──────────────────────────────────── */}
          <div className="detail__intro">
            <h2 className="detail__title" ref={headingRef} tabIndex={-1}>
              {step.title}
            </h2>
            <p className="detail__lede">{step.summary}</p>
          </div>

          {/* ─── bigger glyph · zoomed ─────────────────────────── */}
          <figure className="detail__glyph">
            <Glyph id={step.glyph} size={440} />
            <figcaption>
              <span className="detail__glyph-cap">fig · {step.id}.a</span>
            </figcaption>
          </figure>

          {/* ─── scrollable body ───────────────────────────────── */}
          <div className="detail__scroll" ref={scrollRef}>
            {d.purpose ? (
              <Section title="Purpose">
                <p className="detail__p">{richProse(d.purpose)}</p>
              </Section>
            ) : null}

            {d.mechanism ? (
              <Section title="How it works">
                <p className="detail__p">{richProse(d.mechanism)}</p>
              </Section>
            ) : null}

            {d.innovation ? (
              <Section title="Innovation">
                <p className="detail__p">{richProse(d.innovation)}</p>
              </Section>
            ) : null}

            {d.prior ? (
              <Section title="Prior state · what it improves on">
                <p className="detail__p">{richProse(d.prior)}</p>
              </Section>
            ) : null}

            {d.paragraphs?.length
              ? d.paragraphs.map((p, i) => (
                  <p key={i} className="detail__p">
                    {richProse(p)}
                  </p>
                ))
              : null}

            {d.formula ? (
              <Section title="Formula">
                <pre className="detail__code detail__code--plain">
                  {d.formula}
                </pre>
              </Section>
            ) : null}

            {d.jax ? (
              <Section title="Minimal JAX">
                <CodeHL source={d.jax} />
              </Section>
            ) : null}

            {d.impl ? (
              <Section title="In Qwen3.5">
                <dl className="detail__kv">
                  <dt>class</dt>
                  <dd>
                    <code>{d.impl.class}</code>
                  </dd>
                  {d.impl.anchor ? (
                    <>
                      <dt>source</dt>
                      <dd>
                        <a
                          className="detail__ext"
                          href={d.impl.anchor}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          modeling_qwen3_5_moe.py ↗
                        </a>
                      </dd>
                    </>
                  ) : null}
                </dl>
              </Section>
            ) : null}

            {d.note ? (
              <Section title="Note">
                <p className="detail__p detail__p--muted">
                  {richProse(d.note)}
                </p>
              </Section>
            ) : null}

            {d.papers.length ? (
              <Section title="References">
                <ul className="detail__bom">
                  {d.papers.map((p, i) => (
                    <li key={i}>
                      {p.url ? (
                        <a
                          href={p.url}
                          className="detail__ext"
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          — {p.title} ↗
                        </a>
                      ) : (
                        <span>— {p.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            ) : null}

            <Section title="Inherits from">
              {step.inherits.length ? (
                <div className="detail__chips">
                  {step.inherits.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="detail__chip"
                      onClick={() => onSelect(id)}
                    >
                      {id} →
                    </button>
                  ))}
                </div>
              ) : (
                <p className="detail__p detail__p--muted">
                  Origin — no ancestors.
                </p>
              )}
            </Section>
          </div>

          {hasOverflow && !atBottom ? (
            <button
              type="button"
              className="detail__scrollhint"
              aria-label="Scroll for more"
              onClick={() => {
                scrollRef.current?.scrollBy({
                  top: scrollRef.current.clientHeight - 80,
                  behavior: "smooth",
                });
              }}
            >
              <span>more below</span>
              <span className="detail__scrollhint-arrow" aria-hidden="true">
                ▼
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
    </aside>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="detail__section">
      <h3 className="detail__h">{title}</h3>
      {children}
    </section>
  );
}
