"use client";

import { useRef } from "react";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, EASE_MOVE, REVEAL } from "@/lib/motion";

const INPUTS = ["Age", "Blood pressure", "Cholesterol"];

interface SceneProps {
  active: boolean;
  replayToken: number;
}

export function HeartScene({ active, replayToken }: SceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const hasRunRef = useRef(false);
  const lastReplayRef = useRef(0);

  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const knobs = q("[data-knob]");
      const particles = q("[data-particle]");
      const pre = q("[data-preprocessing]")[0];
      const model = q("[data-model]")[0];
      const predict = q("[data-prediction]")[0];
      const beat = q<SVGPathElement>("[data-heartbeat]")[0];
      const paths = q<SVGPathElement>("[data-flow-path]");
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const play = () => {
        tlRef.current?.kill();
        if (reduced) {
          gsap.set(knobs, { x: 26 });
          gsap.set(particles, { opacity: 0 });
          gsap.set([pre, model, predict], { opacity: 1 });
          gsap.set(beat, { drawSVG: "0% 100%" });
          return;
        }
        const tl = gsap.timeline();
        tlRef.current = tl;
        gsap.set(knobs, { x: 0 });
        gsap.set(particles, { opacity: 0 });
        gsap.set([pre, model, predict], { opacity: 0.25 });
        gsap.set(beat, { drawSVG: "0% 0%" });
        paths.forEach((p) => gsap.set(p, { drawSVG: "0% 100%" }));

        // Slider knobs move like inputs being adjusted.
        knobs.forEach((knob, i) => {
          tl.to(
            knob,
            {
              x: 32 + i * 14,
              duration: 0.7,
              ease: EASE_MOVE,
              yoyo: true,
              repeat: 1,
            },
            0.1 + i * 0.25,
          );
        });

        tl.to(pre, { opacity: 1, duration: 0.3, ease: EASE_ARRIVE }, 0.9);
        particles.forEach((particle, i) => {
          const path = paths[i % 2];
          if (!path) return;
          tl.fromTo(
            particle,
            { opacity: 1 },
            {
              opacity: 1,
              duration: 0.65,
              ease: EASE_MOVE,
              motionPath: {
                path,
                align: path,
                alignOrigin: [0.5, 0.5],
              },
            },
            0.95 + i * 0.18,
          );
          tl.to(particle, { opacity: 0, duration: 0.15 }, 1.55 + i * 0.18);
        });

        tl.to(model, { opacity: 1, duration: 0.3, ease: EASE_ARRIVE }, 2.0);
        tl.to(
          beat,
          { drawSVG: "0% 100%", duration: 1.5, ease: EASE_MOVE },
          2.2,
        );
        tl.to(
          predict,
          { opacity: 1, duration: REVEAL * 0.5, ease: EASE_ARRIVE },
          3.7,
        );
      };

      if (active && !hasRunRef.current) {
        hasRunRef.current = true;
        play();
      }
      if (replayToken > 0 && replayToken !== lastReplayRef.current) {
        lastReplayRef.current = replayToken;
        play();
      }
      if (active) tlRef.current?.resume();
      else tlRef.current?.pause();

      return () => tlRef.current?.kill();
    },
    {
      dependencies: [active, replayToken],
      scope: rootRef,
      revertOnUpdate: false,
    },
  );

  return (
    <div ref={rootRef} className="absolute inset-0">
      {/* Three labelled inputs */}
      <div className="absolute top-[12%] left-[6%] flex w-[40%] flex-col gap-4">
        {INPUTS.map((label) => (
          <div key={label}>
            <p className="font-code text-14 text-chalk">{label}</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-chalk/15">
              <span
                data-knob
                aria-hidden="true"
                className="block h-3.5 w-3.5 -translate-y-1 rounded-full border-2 border-ink bg-[#FF6B7A]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Flow paths + particles */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 400 280"
        preserveAspectRatio="none"
      >
        <path
          data-flow-path
          d="M 170 50 C 210 50, 220 80, 240 92"
          fill="none"
          stroke="rgba(255,107,122,0.4)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          data-flow-path
          d="M 170 95 C 210 95, 220 100, 240 105"
          fill="none"
          stroke="rgba(255,107,122,0.4)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          data-flow-path
          d="M 170 140 C 210 140, 220 118, 240 118"
          fill="none"
          stroke="rgba(255,107,122,0.4)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          data-flow-path
          d="M 320 110 L 355 185"
          fill="none"
          stroke="rgba(255,107,122,0.4)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        {Array.from({ length: 6 }).map((_, i) => (
          <circle
            key={i}
            data-particle
            cx="0"
            cy="0"
            r="4"
            fill="#FF6B7A"
            opacity="0"
          />
        ))}
      </svg>

      <div
        data-preprocessing
        className="font-code absolute top-[32%] left-[55%] rounded-[4px] border border-[#FF6B7A] bg-ink px-3 py-2 text-14 text-chalk opacity-25"
      >
        Preprocessing
      </div>
      <div
        data-model
        className="font-code absolute top-[52%] right-[12%] rounded-[4px] border border-[#FF6B7A] bg-ink px-3 py-2 text-14 text-chalk opacity-25"
      >
        Model
      </div>

      {/* Heartbeat line ending at Prediction */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-[5%] bottom-[22%] left-[6%] h-[16%] w-[89%]"
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
      >
        <path
          data-heartbeat
          d="M 0 32 L 70 32 L 84 20 L 98 48 L 112 8 L 126 50 L 140 32 L 230 32 L 244 22 L 258 44 L 272 12 L 286 48 L 300 32 L 400 32"
          fill="none"
          stroke="#FF6B7A"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div
        data-prediction
        className="font-code absolute right-[6%] bottom-[12%] rounded-[4px] border border-[#FF6B7A] bg-ink px-3 py-2 text-14 text-chalk opacity-25"
      >
        Prediction
      </div>
      <p className="absolute bottom-[3%] left-[6%] text-14 text-haze">
        A learning project, not a medical tool.
      </p>
    </div>
  );
}
