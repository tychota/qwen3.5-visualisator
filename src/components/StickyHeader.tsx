import { useEffect, useState } from "react";
import type { ArchStep, DecoderLane, StepGroup } from "../data/textTower";

type GroupInfo = {
  code: string;
  title: string;
};

type LaneInfo = {
  code: string;
  title: string;
};

type StickyHeaderProps = {
  active: ArchStep | null;
  groups: Record<StepGroup, GroupInfo>;
  lanes: Record<DecoderLane, LaneInfo>;
};

/* Sticky title-block echo.
 *
 * Appears once the page's own title block has scrolled out of view, and
 * mirrors the title-block field vocabulary at reduced size. Two-line
 * strip: group on top, lane (decoder only) beneath. Right side echoes
 * `PART · SCALE` for continuity.
 *
 * Visual rule: the page graticule continues through the strip at
 * half-opacity. This is not a chrome bar on top of the drawing — it is
 * a ruled overlay *on* the drawing, in the same vocabulary as the
 * sheet-mark corner brackets. */
export function StickyHeader({ active, groups, lanes }: StickyHeaderProps) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const sentinel = document.querySelector<HTMLElement>(".tower-head");
    if (!sentinel) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        /* The sheet's own title-block is visible → hide sticky.
         * Once it scrolls past the top edge → show. */
        setShown(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "-8px 0px 0px 0px" },
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  const groupInfo = active ? groups[active.group] : null;
  const laneInfo =
    active && active.group === "decoder" && active.lane
      ? lanes[active.lane]
      : null;

  return (
    <div
      className={"sticky-head" + (shown ? " is-shown" : "")}
      aria-hidden={!shown}
      role="presentation"
    >
      <div className="sticky-head__inner">
        <div className="sticky-head__left">
          <div className="sticky-head__row">
            <span className="sticky-head__stamp">
              {groupInfo?.code ?? "GROUP · —"}
            </span>
            <span className="sticky-head__title">
              {groupInfo?.title ?? ""}
            </span>
          </div>
          <div className="sticky-head__row sticky-head__row--sub">
            <span className="sticky-head__stamp sticky-head__stamp--muted">
              {laneInfo?.code ?? "LANE · —"}
            </span>
            <span className="sticky-head__title sticky-head__title--muted">
              {laneInfo?.title ?? (active ? active.title : "")}
            </span>
          </div>
        </div>

        <div className="sticky-head__right" aria-hidden="true">
          <span className="sticky-head__meta">PART 1A</span>
          <span className="sticky-head__dot">·</span>
          <span className="sticky-head__meta">SCALE 1:1</span>
        </div>
      </div>
    </div>
  );
}
