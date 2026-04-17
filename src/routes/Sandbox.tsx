import { useTheme, type Theme } from "../theme/ThemeProvider";
import { Stamp } from "../components/Stamp";
import { DimensionLine } from "../components/DimensionLine";
import { ThemeToggle } from "../components/ThemeToggle";
import "./Sandbox.css";

const OPPOSITE: Record<Theme, Theme> = { paper: "print", print: "paper" };

const SWATCHES = [
  { token: "--color-surface", label: "surface" },
  { token: "--color-surface-raised", label: "surface · raised" },
  { token: "--color-surface-sunken", label: "surface · sunken" },
  { token: "--color-ink", label: "ink" },
  { token: "--color-ink-muted", label: "ink · muted" },
  { token: "--color-ink-faint", label: "ink · faint" },
  { token: "--color-rule", label: "rule" },
  { token: "--color-rule-soft", label: "rule · soft" },
  { token: "--color-accent", label: "accent" },
  { token: "--color-accent-ink", label: "accent · ink" },
  { token: "--color-dim", label: "dim · engineering" },
];

const TYPE_SCALE = [
  { token: "--fs-2xl", label: "2xl · page title", sample: "Qwen3.5 · MoE" },
  { token: "--fs-xl", label: "xl · section", sample: "Text tower" },
  { token: "--fs-lg", label: "lg · subhead", sample: "Grouped-query attention" },
  { token: "--fs-body", label: "body · prose", sample: "One projection is squashed by SiLU and used to modulate a second projection elementwise." },
  { token: "--fs-sm", label: "sm · secondary", sample: "See Ainslie et al., 2023" },
  { token: "--fs-micro", label: "micro · tic", sample: "d_model = 4096" },
];

const SPACES = [
  ["--space-hair", "hair · 2"],
  ["--space-xs", "xs · 4"],
  ["--space-sm", "sm · 8"],
  ["--space-md", "md · 12"],
  ["--space-lg", "lg · 16"],
  ["--space-xl", "xl · 24"],
  ["--space-2xl", "2xl · 32"],
  ["--space-3xl", "3xl · 48"],
  ["--space-4xl", "4xl · 72"],
  ["--space-5xl", "5xl · 96"],
] as const;

export function Sandbox() {
  const { theme } = useTheme();

  return (
    <div className="tower-sheet">
      <span className="sheet-mark sheet-mark--tl" aria-hidden="true" />
      <span className="sheet-mark sheet-mark--tr" aria-hidden="true" />
      <span className="sheet-mark sheet-mark--bl" aria-hidden="true" />
      <span className="sheet-mark sheet-mark--br" aria-hidden="true" />

      <header className="tower-head">
        <div className="tower-head__left">
          <Stamp variant="solid" size="sm">
            Sheet DS-01 · Design system
          </Stamp>
          <h1 className="tower-head__title">
            Primitives and tokens for qwen3.5-visualisator.
          </h1>
          <p className="tower-head__lede">
            Swatches, type scale, spacing, stamps, rules, and the dimension
            line. Everything the architecture sheet (ARCH-01) is drawn from.
          </p>
        </div>
        <nav className="tower-head__nav" aria-label="sections">
          <a
            href="#/"
            className="theme-toggle theme-toggle--compact"
            aria-label="Return to the architecture sheet"
            title="ARCH-01 · whole-model assembly"
          >
            <span aria-hidden="true">←</span>
            <span>ARCH-01</span>
          </a>
          <ThemeToggle />
        </nav>
      </header>

      {/* ─── 01 · Palette ────────────────────────────────────────── */}
      <Section number="01" title="Palette">
        <p className="section__lede">
          OKLCH throughout. Neutrals tint toward the brand hue (
          <code>248°</code>) for cohesion. Two chromatic roles:{" "}
          <b>accent</b> (muted ochre, ~58°) marks selection, focus, and
          active state; <b>dim</b> (brick red, ~28°) is reserved for
          engineering dimension callouts so the two never collide.
        </p>
        <ul className="swatches">
          {SWATCHES.map((s) => (
            <li key={s.token} className="swatch">
              <span
                className="swatch__chip"
                style={{ background: `var(${s.token})` }}
                aria-hidden="true"
              />
              <span className="swatch__meta">
                <span className="swatch__label">{s.label}</span>
                <code className="swatch__token">{s.token}</code>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* ─── 02 · Typography ─────────────────────────────────────── */}
      <Section number="02" title="Typography">
        <p className="section__lede">
          Two faces. Departure Mono for stamps and display (pixel-stencil,
          reads as drafted). Iosevka for prose, UI, and math (narrow,
          engineering-precise, long-reading friendly).
        </p>

        <dl className="spec">
          <dt>display</dt>
          <dd style={{ fontFamily: "var(--font-display)" }}>
            DEPARTURE MONO · THE QUICK BROWN FOX · 0123456789
          </dd>
          <dt>body</dt>
          <dd style={{ fontFamily: "var(--font-body)" }}>
            Iosevka · the quick brown fox · 0123456789
          </dd>
          <dt>body · italic</dt>
          <dd
            style={{
              fontFamily: "var(--font-body)",
              fontStyle: "italic",
            }}
          >
            softmax(QKᵀ / √d)
          </dd>
        </dl>

        <hr className="rule rule--soft" />

        <table className="scale">
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">Sample</th>
            </tr>
          </thead>
          <tbody>
            {TYPE_SCALE.map((row) => (
              <tr key={row.token}>
                <th scope="row">
                  <Stamp variant="ghost" size="sm">
                    {row.label}
                  </Stamp>
                </th>
                <td style={{ fontSize: `var(${row.token})` }}>
                  {row.sample}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* ─── 03 · Spacing ────────────────────────────────────────── */}
      <Section number="03" title="Spacing">
        <p className="section__lede">
          Four-point base, semantic names. Rhythm comes from varying the
          step, not from uniform padding.
        </p>
        <ul className="spaces">
          {SPACES.map(([token, label]) => (
            <li key={token} className="spaces__row">
              <code className="spaces__token">{label}</code>
              <span
                className="spaces__bar"
                style={{ width: `var(${token})` }}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
      </Section>

      {/* ─── 04 · Stamps ─────────────────────────────────────────── */}
      <Section number="04" title="Stamps">
        <p className="section__lede">
          Pixel-stencil labels. Outline is default; solid is for the
          current sheet marker; ghost is for quieter metadata. Never for
          running prose.
        </p>
        <div className="inline-gallery">
          <Stamp variant="outline">Outline · md</Stamp>
          <Stamp variant="outline" size="sm">
            Outline · sm
          </Stamp>
          <Stamp variant="solid">Solid · md</Stamp>
          <Stamp variant="solid" size="sm">
            Solid · sm
          </Stamp>
          <Stamp variant="ghost">Ghost · md</Stamp>
          <Stamp variant="ghost" size="sm">
            Ghost · sm
          </Stamp>
        </div>
      </Section>

      {/* ─── 05 · Rules ──────────────────────────────────────────── */}
      <Section number="05" title="Rules">
        <p className="section__lede">
          Hairlines divide; strong rules frame the title block and sheet
          boundary. No drop shadows, no gradients — always a rule.
        </p>
        <div className="rule-sample">
          <code>rule · hair</code>
          <hr className="rule" />
          <code>rule · soft</code>
          <hr className="rule rule--soft" />
          <code>rule · strong</code>
          <hr className="rule rule--strong" />
        </div>
      </Section>

      {/* ─── 06 · Dimension line ─────────────────────────────────── */}
      <Section number="06" title="Dimension line">
        <p className="section__lede">
          The signature primitive — drafted in <b>dim red</b>, never in the
          accent ochre. Every measurable feature in the final diagram is
          labelled with extension lines and arrowheads pointing outward
          toward the measured edges. Animated draw-in on mount.
        </p>
        <div className="dim-demo">
          <DimensionLine
            orientation="horizontal"
            length={360}
            label="d_model = 4096"
          />
          <DimensionLine
            orientation="horizontal"
            length={240}
            label="n_heads = 32"
            animated={false}
          />
          <div className="dim-demo__vertical">
            <DimensionLine
              orientation="vertical"
              length={160}
              label="48 layers"
            />
            <DimensionLine
              orientation="vertical"
              length={96}
              label="k = 8"
              animated={false}
            />
          </div>
        </div>
      </Section>

      {/* ─── 07 · Layer-block prototype ──────────────────────────── */}
      <Section number="07" title="Layer block · prototype">
        <p className="section__lede">
          Composition test — primitives applied to a single architecture
          step. This is the unit that will repeat down the diagram canvas
          in Part I.
        </p>

        <figure className="prototype">
          <div className="prototype__frame">
            <header className="prototype__head">
              <Stamp variant="solid" size="sm">
                06
              </Stamp>
              <h3 className="prototype__title">Q / K normalisation</h3>
              <Stamp variant="ghost" size="sm">
                2023 · henry et al.
              </Stamp>
            </header>

            <div className="prototype__body">
              <pre className="prototype__math">
                {`q = rmsnorm(q)        // per head, before RoPE
k = rmsnorm(k)        // bounds |q·k| → stable logits`}
              </pre>
              <dl className="spec">
                <dt>baseline</dt>
                <dd>step 01 · multi-head attention</dd>
                <dt>inherits</dt>
                <dd>RoPE · GQA · pre-norm</dd>
                <dt>in code</dt>
                <dd>
                  <code>self.q_norm</code>, <code>self.k_norm</code>
                </dd>
              </dl>
            </div>

            <div className="prototype__dim prototype__dim--bottom">
              <DimensionLine
                orientation="horizontal"
                length={360}
                label="head_dim = 128"
              />
            </div>
            <div className="prototype__dim prototype__dim--right">
              <DimensionLine
                orientation="vertical"
                length={160}
                label="blockheight"
                animated={false}
              />
            </div>
          </div>
          <figcaption className="prototype__caption">
            <Stamp variant="ghost" size="sm">
              fig · 06.a
            </Stamp>
            <span>
              Layer block composed of stamp, heading, math slab, spec
              list, and two dimension lines. Colour, radii, and
              typography all resolve from tokens.
            </span>
          </figcaption>
        </figure>
      </Section>

      {/* ─── 08 · Focus, selection, interaction ──────────────────── */}
      <Section number="08" title="Focus · selection · press">
        <p className="section__lede">
          Focus ring is the only thing in the palette that uses the
          ochre accent by default. Keyboard users see it on every
          actionable surface.
        </p>
        <div className="inline-gallery">
          <button type="button" className="btn">
            Primary action
          </button>
          <button type="button" className="btn btn--ghost">
            Secondary
          </button>
          <a href="#" className="link">
            Cited link →
          </a>
          <label className="field">
            <span className="field__label">Search techniques</span>
            <input
              type="search"
              className="field__input"
              placeholder="e.g. rotary, moe, deltanet"
            />
          </label>
        </div>
        <p className="section__aside">
          Select any prose in this paragraph to preview the selection
          colour — a wash of accent over surface.
        </p>
      </Section>

      {/* ─── 09 · Opposite theme ─────────────────────────────────── */}
      <Section number="09" title={`Opposite theme · ${OPPOSITE[theme]}`}>
        <p className="section__lede">
          Paper and print are not the same skeleton inverted. Each is
          tuned. Here is a miniature of the same primitives in the
          opposite theme.
        </p>
        <div className="compare" data-theme={OPPOSITE[theme]}>
          <div className="compare__inner">
            <Stamp variant="solid" size="sm">
              {OPPOSITE[theme]}
            </Stamp>
            <h4 className="compare__h">Gated DeltaNet</h4>
            <p className="compare__p">
              Linear-time recurrence. Decay · read-back · delta · write.
            </p>
            <DimensionLine
              orientation="horizontal"
              length={220}
              label="O(n) · tokens"
              animated={false}
            />
          </div>
        </div>
      </Section>

      <footer className="tower-foot">
        <div className="title-block title-block--wide">
          <div className="title-block__field">
            <span className="title-block__key">Project</span>
            <span className="title-block__value">qwen3.5-visualisator</span>
          </div>
          <div className="title-block__field">
            <span className="title-block__key">Sheet</span>
            <span className="title-block__value">DS-01</span>
          </div>
          <div className="title-block__field">
            <span className="title-block__key">Title</span>
            <span className="title-block__value">Design system</span>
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
    </div>
  );
}

function Section({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="section" aria-labelledby={`sec-${number}`}>
      <header className="section__header">
        <Stamp variant="outline" size="sm" className="section__num">
          {number}
        </Stamp>
        <h2 className="section__title" id={`sec-${number}`}>
          {title}
        </h2>
        <span className="section__rule" aria-hidden="true" />
      </header>
      <div className="section__body">{children}</div>
    </section>
  );
}
