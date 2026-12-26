"use client";

import { useRef } from "react";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, EASE_MOVE, REVEAL } from "@/lib/motion";

const LANES = [
  { label: "DenseNet121", layers: 5 },
  { label: "EfficientNet-B0", layers: 4 },
];

interface SceneProps {
  active: boolean;
  replayToken: number;
}

export function LeafScene({ active, replayToken }: SceneProps) {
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
      const leafPaths = q<SVGPathElement>("[data-leaf-draw]");
      const spots = q("[data-leaf-spot]");
      const box = q("[data-detect-box]")[0];
      const crop = q("[data-crop]")[0];
      const lanes = q("[data-lane]");
      const layers = q("[data-layer]");
      const mergeLines = q<SVGPathElement>("[data-merge-line]");
      const result = q("[data-ensemble]")[0];
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const play = () => {
        tlRef.current?.kill();
        if (reduced) {
          gsap.set(leafPaths, { drawSVG: "0% 100%" });
          gsap.set(spots, { opacity: 1 });
          gsap.set(box, { opacity: 1, scale: 1, x: 0, y: 0 });
          gsap.set(crop, { opacity: 1, scale: 1, x: 0, y: 0 });
          gsap.set(lanes, { opacity: 1 });
          gsap.set(layers, { opacity: 1 });
          gsap.set(mergeLines, { drawSVG: "0% 100%" });
          gsap.set(result, { opacity: 1, y: 0 });
          return;
        }
        const tl = gsap.timeline();
        tlRef.current = tl;
        gsap.set(leafPaths, { drawSVG: "0% 0%" });
        gsap.set(spots, { opacity: 0, scale: 0, transformOrigin: "center" });
        gsap.set(box, { opacity: 0, xPercent: -18, yPercent: -18, scale: 1.8 });
        gsap.set(crop, { opacity: 0, scale: 0.8, x: 0, y: 0 });
        gsap.set(lanes, { opacity: 0, x: -14 });
        gsap.set(layers, { opacity: 0.15 });
        gsap.set(mergeLines, { drawSVG: "0% 0%" });
        gsap.set(result, { opacity: 0, y: 12 });

        // Leaf draws itself with spots.
        tl.to(
          leafPaths,
          { drawSVG: "0% 100%", duration: 1.1, stagger: 0.1, ease: EASE_ARRIVE },
          0.1,
        );
        tl.to(
          spots,
          {
            opacity: 1,
            scale: 1,
            duration: 0.3,
            stagger: 0.1,
            ease: "back.out(2)",
          },
          0.9,
        );

        // Detection box starts large and snaps onto the diseased area.
        tl.to(
          box,
          {
            opacity: 1,
            xPercent: 0,
            yPercent: 0,
            scale: 1,
            duration: 0.55,
            ease: EASE_MOVE,
          },
          1.3,
        );

        // Crop lifts out and splits into two lanes.
        tl.to(
          crop,
          { opacity: 1, scale: 1, duration: 0.35, ease: EASE_ARRIVE },
          1.9,
        );
        tl.to(crop, { x: 110, y: -40, duration: 0.6, ease: EASE_MOVE }, 2.2);
        tl.to(
          lanes,
          { opacity: 1, x: 0, duration: 0.45, stagger: 0.12, ease: EASE_ARRIVE },
          2.3,
        );
        tl.to(
          layers,
          { opacity: 1, duration: 0.22, stagger: 0.08, ease: EASE_ARRIVE },
          2.8,
        );
        tl.to(
          mergeLines,
          { drawSVG: "0% 100%", duration: 0.5, ease: EASE_ARRIVE },
          3.7,
        );
        tl.to(
          result,
          { opacity: 1, y: 0, duration: REVEAL, ease: EASE_ARRIVE },
          4.0,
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
      {/* Hand-built SVG leaf */}
      <div className="absolute top-[8%] left-[5%] h-[50%] w-[46%]">
        <svg
          viewBox="0 0 240 180"
          className="h-full w-full"
          role="img"
          aria-label="Illustration of a leaf with disease spots"
        >
          <path
            data-leaf-draw
            d="M 30 150 C 55 45, 145 18, 214 34 C 204 112, 128 168, 30 150 Z"
            fill="rgba(155,225,93,0.08)"
            stroke="#9BE15D"
            strokeWidth="2"
          />
          <path
            data-leaf-draw
            d="M 30 150 C 95 125, 155 80, 214 34"
            fill="none"
            stroke="#9BE15D"
            strokeWidth="1.5"
          />
          <path
            data-leaf-draw
            d="M 92 127 C 80 100, 70 88, 62 76 M 132 105 C 122 82, 118 70, 112 56 M 168 74 C 160 60, 156 52, 152 44"
            fill="none"
            stroke="#9BE15D"
            strokeWidth="1"
          />
          <path
            data-leaf-draw
            d="M 96 122 C 118 134, 138 138, 152 138 M 140 98 C 162 108, 180 108, 192 104"
            fill="none"
            stroke="#9BE15D"
            strokeWidth="1"
          />
          {[
            { cx: 120, cy: 96, r: 8 },
            { cx: 138, cy: 86, r: 5 },
            { cx: 108, cy: 110, r: 4 },
          ].map((spot) => (
            <circle
              key={`${spot.cx}-${spot.cy}`}
              data-leaf-spot
              cx={spot.cx}
              cy={spot.cy}
              r={spot.r}
              fill="#FFB224"
              opacity="0"
            />
          ))}
        </svg>

        {/* YOLOv8 detection box */}
        <div
          data-detect-box
          className="absolute top-[40%] left-[38%] h-[30%] w-[28%] border-2 border-[#9BE15D] opacity-0"
        >
          <span className="font-code absolute -top-6 left-0 bg-[#9BE15D] px-1.5 text-14 text-ink">
            YOLOv8
          </span>
        </div>
      </div>

      {/* Lifted crop */}
      <div
        data-crop
        aria-hidden="true"
        className="absolute top-[30%] left-[24%] flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#9BE15D] bg-panel font-code text-14 text-[#9BE15D] opacity-0"
      >
        ROI
      </div>

      {/* Two classification lanes */}
      <div className="absolute top-[10%] right-[5%] flex w-[44%] flex-col gap-3">
        {LANES.map((lane) => (
          <div
            key={lane.label}
            data-lane
            className="rounded-[14px] border border-chalk/15 bg-ink/80 p-3 opacity-0"
          >
            <p className="font-code text-14 text-[#9BE15D]">{lane.label}</p>
            <div className="mt-2.5 flex gap-1.5">
              {Array.from({ length: lane.layers }).map((_, i) => (
                <span
                  key={i}
                  data-layer
                  className="h-6 flex-1 rounded-[4px] border border-[#9BE15D]/60 bg-[#9BE15D]/20 opacity-15"
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-[6%] bottom-[16%] h-[22%] w-[42%]"
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
      >
        <path
          data-merge-line
          d="M 30 0 C 30 45, 100 45, 100 76 M 170 0 C 170 45, 100 45, 100 76"
          fill="none"
          stroke="#9BE15D"
          strokeWidth="2"
        />
      </svg>

      <div
        data-ensemble
        className="absolute right-[14%] bottom-[5%] rounded-[4px] border border-[#9BE15D] bg-ink px-5 py-2.5 font-code text-14 text-chalk opacity-0"
      >
        Ensemble result
      </div>
    </div>
  );
}
