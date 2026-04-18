import { useEffect, useState } from "react";

/* Scroll-spy for the parts tower.
 *
 * Returns the id of the part whose vertical centre sits closest to the
 * viewport's vertical centre. Relies on the `data-step="<id>"` attribute
 * PartStage already renders, so anchors stay declarative.
 *
 * `rAF`-coalesced on scroll and resize. The listeners are passive so we
 * never interfere with native smooth scrolling. */
export function useActivePart(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!ids.length) return;

    let raf = 0;
    const check = () => {
      raf = 0;
      const centerY = window.innerHeight / 2;
      let bestId: string | null = null;
      let bestDist = Infinity;
      for (const id of ids) {
        const el = document.querySelector<HTMLElement>(
          `[data-step="${CSS.escape(id)}"]`,
        );
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        const dist = Math.abs((r.top + r.bottom) / 2 - centerY);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = id;
        }
      }
      if (bestId !== null) setActive(bestId);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    check();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ids]);

  return active;
}
