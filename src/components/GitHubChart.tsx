"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

const LEVEL_COLORS = [
  "rgba(237,240,255,0.08)",
  "#2A346B",
  "rgba(79,224,176,0.5)",
  "rgba(79,224,176,0.78)",
  "#4FE0B0",
];
const CELL = 10;
const GAP = 3;

// Mount only near the viewport so 371 SVG cells don't block the first paint.
export function GitHubChart({ days }: { days: ContributionDay[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="min-h-[91px] overflow-x-auto pb-1">
      {visible ? <ChartCells days={days} rootRef={rootRef} /> : null}
    </div>
  );
}

function ChartCells({
  days,
  rootRef,
}: {
  days: ContributionDay[];
  rootRef: React.RefObject<HTMLDivElement | null>;
}) {
  const firstDay = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const slots: (ContributionDay | null)[] = [
    ...Array<null>(firstDay).fill(null),
    ...days,
  ];
  const columns = Math.ceil(slots.length / 7);
  const width = columns * (CELL + GAP);
  const height = 7 * (CELL + GAP);
  const total = days.reduce((sum, day) => sum + day.count, 0);

  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set("[data-gh-cell]", { opacity: 1 });
        return;
      }
      const colGroups = gsap.utils.toArray<SVGGElement>("[data-gh-col]");
      gsap.set("[data-gh-cell]", { opacity: 0 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 85%",
          once: true,
        },
      });
      colGroups.forEach((group, index) => {
        tl.to(
          group.querySelectorAll("[data-gh-cell]"),
          { opacity: 1, duration: 0.2, stagger: 0.015 },
          index * 0.018,
        );
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`GitHub contribution graph for Vinithsaireddy, ${total} contributions`}
      >
        {Array.from({ length: columns }).map((_, col) => (
          <g key={col} data-gh-col>
            {Array.from({ length: 7 }).map((__, row) => {
              const day = slots[col * 7 + row];
              if (!day) return null;
              return (
                <rect
                  key={day.date}
                  data-gh-cell
                  x={col * (CELL + GAP)}
                  y={row * (CELL + GAP)}
                  width={CELL}
                  height={CELL}
                  rx="2"
                  fill={LEVEL_COLORS[day.level] ?? LEVEL_COLORS[0]}
                />
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}
