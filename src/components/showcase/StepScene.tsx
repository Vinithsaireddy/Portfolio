"use client";

import { useRef } from "react";
import { useScrubScene } from "./useScrubScene";

export type Step = { title: string; note: string; view: React.ReactNode };

/** A scroll-driven explainer: one readable step at a time.
 *  Inside a view, data-in="fade|up|left|grow|draw" animates in document order. */
export function StepScene({ color, steps }: { color: string; steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useScrubScene(ref, (q, tl) => {
    const views = q<HTMLElement>("[data-view]");
    const heads = q<HTMLElement>("[data-head]");
    const bars = q<HTMLElement>("[data-bar]");
    const from: Record<string, gsap.TweenVars> = {
      fade: { opacity: 0 },
      up: { opacity: 0, y: 14 },
      left: { opacity: 0, x: -22 },
      grow: { scaleX: 0, transformOrigin: "left center" },
      draw: { strokeDashoffset: 1 },
    };
    views.forEach((view, i) => {
      const at = i * 2;
      if (i) {
        tl.to([views[i - 1], heads[i - 1]], { opacity: 0, duration: 0.2 }, at - 0.2);
        tl.fromTo([view, heads[i]], { opacity: 0 }, { opacity: 1, duration: 0.2 }, at);
      }
      tl.fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: "none" }, at);
      const items = view.querySelectorAll<HTMLElement | SVGElement>("[data-in]");
      const gap = 1.1 / Math.max(items.length, 1);
      items.forEach((el, n) => {
        const kind = el.getAttribute("data-in")!;
        const to =
          kind === "grow" ? { scaleX: 1 } : kind === "draw" ? { strokeDashoffset: 0 } : { opacity: 1, x: 0, y: 0 };
        tl.fromTo(el, from[kind], { ...to, duration: 0.45, ease: "power1.out" }, at + 0.15 + n * gap);
      });
    });
    tl.to({}, { duration: 0.3 });
  });

  return (
    <div ref={ref} className="absolute inset-0 flex flex-col gap-3 px-4 pt-10 pb-4">
      <div className="flex gap-1.5" aria-hidden="true">
        {steps.map((s) => (
          <span key={s.title} className="h-1 flex-1 overflow-hidden rounded-full bg-chalk/15">
            <span data-bar className="block h-full origin-left" style={{ backgroundColor: color }} />
          </span>
        ))}
      </div>
      <div className="grid">
        {steps.map((s, i) => (
          <div key={s.title} data-head className={`col-start-1 row-start-1 ${i ? "opacity-0" : ""}`}>
            <p className="text-[17px] font-semibold text-chalk">
              <span style={{ color }}>{i + 1}. </span>
              {s.title}
            </p>
            <p className="text-14 text-haze">{s.note}</p>
          </div>
        ))}
      </div>
      <div className="relative min-h-0 flex-1">
        {steps.map((s, i) => (
          <div key={s.title} data-view className={`absolute inset-0 flex flex-col justify-center gap-2 ${i ? "opacity-0" : ""}`}>
            {s.view}
          </div>
        ))}
      </div>
    </div>
  );
}
