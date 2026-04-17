import type { ReactNode } from "react";

/* Tiny tagged-template highlighter. The input string uses `{tag}…{/tag}`
 * markers, e.g.  "{kw}def{/kw} {fn}mha{/fn}(x)".
 * Recognised tags: kw, fn, num, str, cmt, q, k, v, s, in. Anything else
 * renders as plain text. Nesting is not supported (keep markers flat). */

const TAG_RE = /\{(kw|fn|num|str|cmt|q|k|v|s|in)\}([\s\S]*?)\{\/\1\}/g;

export function CodeHL({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  for (const m of source.matchAll(TAG_RE)) {
    const start = m.index ?? 0;
    if (start > cursor) {
      nodes.push(source.slice(cursor, start));
    }
    nodes.push(
      <span key={key++} className={`tok-${m[1]}`}>
        {m[2]}
      </span>,
    );
    cursor = start + m[0].length;
  }
  if (cursor < source.length) {
    nodes.push(source.slice(cursor));
  }

  return (
    <pre className={["code", className ?? ""].filter(Boolean).join(" ")}>
      <code>{nodes}</code>
    </pre>
  );
}
