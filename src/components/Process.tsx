"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, REVEAL } from "@/lib/motion";
import { PROCESS_STEPS } from "@/lib/data";

const ROAD =
  "M 80 340 C 360 200, 680 480, 1020 340 S 1680 200, 2020 340 S 2680 480, 2920 340";
const TRACK_WIDTH = 3000;

// Small geometric icons drawn when a station activates.
const ICONS = [
  "M 4 12 L 12 4 L 20 12 L 12 20 Z",
  "M 4 6 L 20 6 M 4 12 L 16 12 M 4 18 L 12 18",
  "M 4 18 L 12 4 L 20 18 Z",
  "M 4 4 L 12 12 L 20 4 M 12 12 L 12 20",
  "M 4 12 L 9 17 L 20 6",
  "M 4 18 L 9 18 L 9 10 L 15 10 L 15 18 L 20 18 M 4 10 L 12 4 L 20 10",
  "M 12 4 L 12 12 L 18 16 M 12 12 A 8 8 0 1 0 20 12",
];

export function Process() {
  const pinRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useGSAP(
    () => {
      registerGsap();
      const pin = pinRef.current;
      if (!pin) return;
      const road = pin.querySelector<SVGPathElement>("[data-road]");
      const packet = pin.querySelector<SVGCircleElement>("[data-packet]");
      const track = pin.querySelector<HTMLElement>("[data-track]");
      const stations = gsap.utils.toArray<HTMLElement>("[data-station]");
      if (!road || !packet || !track) return;

      const stems = pin.querySelector<SVGSVGElement>("[data-stems]");
      const total = road.getTotalLength();
      const layout = () => {
        // Road SVG is 680px tall and vertically centered in the pinned viewport.
        const svgOffsetY = (pin.clientHeight - 680) / 2;
        const offset = Math.round(pin.clientHeight * 0.12);
        if (stems)
          stems.setAttribute("viewBox", `0 0 ${TRACK_WIDTH} ${pin.clientHeight}`);
        stations.forEach((station, index) => {
          const point = road.getPointAtLength(
            (index / (stations.length - 1)) * total * 0.94 + total * 0.03,
          );
          const above = index % 2 === 0;
          const roadY = svgOffsetY + point.y;
          // Keep cards clear of the nav dock and the bottom edge.
          const cardY = gsap.utils.clamp(
            180,
            pin.clientHeight - 120,
            roadY + (above ? -offset : offset),
          );
          gsap.set(station, {
            x: point.x,
            y: cardY,
            xPercent: -50,
            yPercent: -50,
          });
          const stem = pin.querySelector<SVGLineElement>(
            `[data-station-stem="${index}"]`,
          );
          if (stem) {
            stem.setAttribute("x1", String(point.x));
            stem.setAttribute("y1", String(roadY));
            stem.setAttribute("x2", String(point.x));
            stem.setAttribute("y2", String(cardY));
          }
        });
      };
      layout();
      ScrollTrigger.addEventListener("refresh", layout);
      window.addEventListener("resize", layout);

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pin,
              start: "top top",
              end: "+=200%",
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) =>
                setActiveStep(
                  Math.min(
                    PROCESS_STEPS.length - 1,
                    Math.round(self.progress * (PROCESS_STEPS.length - 1)),
                  ),
                ),
            },
          });
          tl.to(
            packet,
            {
              duration: 1,
              ease: "none",
              motionPath: { path: road, align: road, alignOrigin: [0.5, 0.5] },
            },
            0,
          );
          tl.to(
            track,
            {
              x: () => Math.min(0, -(TRACK_WIDTH - window.innerWidth)),
              duration: 1,
              ease: "none",
            },
            0,
          );
        },
      );
      return () => {
        ScrollTrigger.removeEventListener("refresh", layout);
        window.removeEventListener("resize", layout);
        mm.revert();
      };
    },
    { scope: pinRef },
  );

  // Active station rises 12px and draws its icon; inactive stations reset.
  useGSAP(
    () => {
      const pin = pinRef.current;
      if (!pin) return;
      const stations = gsap.utils.toArray<HTMLElement>("[data-station-card]");
      const icons = gsap.utils.toArray<SVGPathElement>("[data-station-icon]");
      const sentences = gsap.utils.toArray<HTMLElement>("[data-station-sentence]");
      stations.forEach((card, index) => {
        const isActive = index === activeStep;
        gsap.to(card, {
          y: isActive ? -12 : 0,
          opacity: isActive ? 1 : 0.6,
          duration: REVEAL * 0.6,
          ease: EASE_ARRIVE,
        });
        gsap.to(icons[index], {
          drawSVG: isActive ? "0% 100%" : "0% 0%",
          duration: isActive ? 0.6 : 0.2,
          ease: EASE_ARRIVE,
        });
        gsap.to(sentences[index], {
          opacity: isActive ? 1 : 0,
          y: isActive ? 0 : 6,
          duration: 0.4,
          ease: EASE_ARRIVE,
        });
      });
    },
    { dependencies: [activeStep], scope: pinRef, revertOnUpdate: false },
  );

  return (
    <section
      id="process"
      data-nav-section
      data-nav-label="How I build"
      data-nav-color="#FFB224"
      className="rule"
      aria-labelledby="process-heading"
    >
      <div className="shell pt-[clamp(72px,10vh,128px)] pb-8">
        <h2
          id="process-heading"
          className="font-display text-section leading-[1.05] text-chalk"
        >
          How I build
        </h2>
        <p className="prose-measure mt-4 text-17 text-haze">
          One path, seven steps — from the first question to a running product.
        </p>
      </div>

      {/* Desktop: pinned curved road */}
      <div
        ref={pinRef}
        className="process-road relative hidden h-[100svh] overflow-hidden lg:block"
      >
        <div data-track className="relative h-full" style={{ width: TRACK_WIDTH }}>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2"
            width={TRACK_WIDTH}
            height="680"
            viewBox="0 0 3000 680"
          >
            <path
              data-road
              d={ROAD}
              fill="none"
              stroke="rgba(237,240,255,0.18)"
              strokeWidth="2"
            />
            <circle data-packet cx="0" cy="0" r="6" fill="#FFB224" />
          </svg>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full"
            width={TRACK_WIDTH}
            data-stems
          >
            {PROCESS_STEPS.map((step, index) => (
              <line
                key={step.title}
                data-station-stem={index}
                stroke="rgba(255,178,36,0.4)"
                strokeWidth="1.5"
                strokeDasharray="3 5"
              />
            ))}
          </svg>

          {PROCESS_STEPS.map((step, index) => (
            <div
              key={step.title}
              data-station
              className="absolute top-0 left-0 w-[280px]"
            >
              <div
                data-station-card
                className="rounded-[14px] border border-chalk/10 bg-panel/60 p-4"
              >
                <svg
                  aria-hidden="true"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FFB224"
                  strokeWidth="1.75"
                >
                  <path data-station-icon d={ICONS[index]} />
                </svg>
                <p className="font-code mt-2 text-14 text-haze">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="font-display mt-1 text-[30px] leading-tight text-chalk">
                  {step.title}
                </h3>
                <p
                  data-station-sentence
                  className="prose-measure mt-2 text-17 text-haze opacity-0"
                >
                  {step.sentence}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile + reduced motion: vertical list */}
      <ol className="process-list shell flex flex-col gap-6 pb-[clamp(72px,10vh,128px)] lg:hidden">
        {PROCESS_STEPS.map((step, index) => (
          <li key={step.title} className="border-t border-chalk/15 pt-4">
            <div className="flex items-center gap-3">
              <svg
                aria-hidden="true"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFB224"
                strokeWidth="1.75"
              >
                <path d={ICONS[index]} />
              </svg>
              <p className="font-code text-14 text-haze">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="font-display text-[30px] leading-tight text-chalk">
                {step.title}
              </h3>
            </div>
            <p className="prose-measure mt-2 text-17 text-haze">{step.sentence}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
