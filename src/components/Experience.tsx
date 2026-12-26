"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE } from "@/lib/motion";
import { TIMELINE } from "@/lib/data";

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const section = sectionRef.current;
      if (!section) return;
      const line = section.querySelector<HTMLElement>("[data-timeline-line]");
      const entries = gsap.utils.toArray<HTMLElement>("[data-timeline-entry]");

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (line) {
          gsap.fromTo(
            line,
            { scaleY: 0, transformOrigin: "top center" },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section.querySelector("[data-timeline-wrap]"),
                start: "top 75%",
                end: "bottom 65%",
                scrub: true,
              },
            },
          );
        }
        entries.forEach((entry) => {
          const dot = entry.querySelector("[data-dot-fill]");
          const ripple = entry.querySelector("[data-dot-ripple]");
          ScrollTrigger.create({
            trigger: entry,
            start: "top 70%",
            once: true,
            onEnter: () => {
              gsap.to(dot, {
                scale: 1,
                duration: 0.35,
                ease: EASE_ARRIVE,
              });
              gsap.fromTo(
                ripple,
                { scale: 0.6, opacity: 0.7 },
                { scale: 2.6, opacity: 0, duration: 0.9, ease: EASE_ARRIVE },
              );
            },
          });
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (line) gsap.set(line, { scaleY: 1 });
        gsap.set("[data-dot-fill]", { scale: 1 });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      data-nav-section
      data-nav-label="Experience & education"
      data-nav-color="#FFB224"
      className="rule section-space"
      aria-labelledby="experience-heading"
    >
      <div className="shell">
        <h2
          id="experience-heading"
          className="font-display text-section leading-[1.05] text-chalk"
        >
          Experience &amp; education
        </h2>

        <div className="relative mt-12 pl-8" data-timeline-wrap>
          <div
            data-timeline-line
            aria-hidden="true"
            className="pointer-events-none absolute top-2 bottom-2 left-[5px] w-px origin-top bg-chalk/30"
          />
          <ol className="flex flex-col gap-14">
            {TIMELINE.map((entry) => (
              <li
                key={entry.title}
                data-timeline-entry
                className="relative grid grid-cols-1 gap-3 md:grid-cols-[180px_1fr] md:gap-8"
              >
                <span
                  data-dot-ripple
                  aria-hidden="true"
                  className="absolute -left-[31px] top-2 h-[11px] w-[11px] rounded-full border border-signal opacity-0"
                />
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-2 h-[11px] w-[11px] rounded-full border border-signal bg-ink"
                >
                  <span
                    data-dot-fill
                    className="absolute inset-[2px] rounded-full bg-signal"
                    style={{ transform: "scale(0)" }}
                  />
                </span>
                <div>
                  <p className="font-code text-14 text-signal">{entry.badge}</p>
                  <p className="font-code mt-2 text-14 text-haze">{entry.date}</p>
                </div>
                <div>
                  <h3 className="font-display text-[30px] leading-tight text-chalk">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-17 text-haze">{entry.location}</p>
                  <p className="prose-measure mt-4 text-17 text-chalk/90">
                    {entry.description}
                  </p>
                  <ul
                    className="mt-4 flex flex-wrap gap-2"
                    aria-label="Focus areas"
                  >
                    {entry.highlights.map((item) => (
                      <li
                        key={item}
                        className="rounded-[4px] border border-chalk/20 px-2.5 py-1 font-code text-14 text-haze"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
