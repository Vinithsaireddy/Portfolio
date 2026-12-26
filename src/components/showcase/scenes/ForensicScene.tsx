"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, EASE_MOVE, REVEAL } from "@/lib/motion";

const PIPELINE = ["Media", "Features", "Model", "Report"];
const REPORT_SECTIONS = ["Metadata", "Feature map", "Model analysis", "Summary"];

const MESH_POINTS = [
  { x: 24, y: 26 },
  { x: 45, y: 20 },
  { x: 68, y: 30 },
  { x: 34, y: 48 },
  { x: 58, y: 46 },
  { x: 76, y: 58 },
  { x: 28, y: 70 },
  { x: 52, y: 72 },
];
const MESH_EDGES = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 4],
  [2, 5],
  [3, 4],
  [4, 5],
  [3, 6],
  [4, 7],
  [6, 7],
];

interface SceneProps {
  active: boolean;
  replayToken: number;
}

export function ForensicScene({ active, replayToken }: SceneProps) {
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
      const edgeLayer = q("[data-edge-layer]")[0];
      const scan = q("[data-scan]")[0];
      const points = q("[data-feature-point]");
      const edges = q<SVGPathElement>("[data-mesh-edge]");
      const steps = q("[data-pipe-step]");
      const report = q("[data-report]")[0];
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const play = () => {
        tlRef.current?.kill();
        if (reduced) {
          gsap.set(edgeLayer, { clipPath: "inset(0 0 0 0)" });
          gsap.set(scan, { opacity: 0 });
          gsap.set(points, { opacity: 1, scale: 1 });
          gsap.set(edges, { drawSVG: "0% 100%" });
          gsap.set(steps, { opacity: 1 });
          gsap.set(report, { xPercent: 0, opacity: 1 });
          return;
        }
        const tl = gsap.timeline();
        tlRef.current = tl;
        gsap.set(edgeLayer, { clipPath: "inset(0 0 100% 0)" });
        gsap.set(scan, { top: "14%", opacity: 1 });
        gsap.set(points, { opacity: 0, scale: 0, transformOrigin: "center" });
        gsap.set(edges, { drawSVG: "0% 0%" });
        gsap.set(steps, { opacity: 0.3 });
        gsap.set(report, { xPercent: 110, opacity: 0 });

        // Scan line sweeps down, revealing the edge-filtered version behind it.
        tl.to(
          edgeLayer,
          { clipPath: "inset(0 0 0% 0)", duration: 1.4, ease: EASE_MOVE },
          0.2,
        );
        tl.to(
          scan,
          { top: "86%", duration: 1.4, ease: EASE_MOVE },
          0.2,
        );
        tl.to(scan, { opacity: 0, duration: 0.25 }, 1.6);

        tl.to(
          points,
          {
            opacity: 1,
            scale: 1,
            duration: 0.3,
            stagger: 0.08,
            ease: "back.out(2)",
          },
          1.1,
        );
        tl.to(
          edges,
          { drawSVG: "0% 100%", duration: 0.4, stagger: 0.06, ease: EASE_ARRIVE },
          1.5,
        );
        tl.to(
          steps,
          { opacity: 1, duration: 0.3, stagger: 0.45, ease: EASE_ARRIVE },
          2.0,
        );
        tl.to(
          report,
          { xPercent: 0, opacity: 1, duration: REVEAL, ease: EASE_ARRIVE },
          3.1,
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
      {/* Real screenshot + edge-filtered layer revealed by scan */}
      <div className="absolute top-[8%] right-[8%] left-[8%] h-[58%] overflow-hidden rounded-[14px] border border-chalk/20 bg-ink">
        <Image
          src="/projects/forensic-1.jpeg"
          alt="Forensic Analyzer screenshot"
          fill
          sizes="(max-width: 767px) 90vw, 560px"
          className="object-cover"
        />
        <div
          data-edge-layer
          className="absolute inset-0 bg-ink"
          style={{ clipPath: "inset(0 0 100% 0)" }}
        >
          <Image
            src="/projects/forensic-1.jpeg"
            alt=""
            fill
            sizes="(max-width: 767px) 90vw, 560px"
            className="object-cover grayscale contrast-200 brightness-75"
          />
        </div>
        <div
          data-scan
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-0.5 bg-[#5CC8FF]"
          style={{ top: "14%" }}
        />
      </div>

      {/* Feature points and mesh */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-[8%] right-[8%] left-[8%] h-[58%] w-[84%]"
        viewBox="0 0 100 86"
        preserveAspectRatio="none"
      >
        {MESH_EDGES.map(([a, b]) => (
          <path
            key={`${a}-${b}`}
            data-mesh-edge
            d={`M ${MESH_POINTS[a].x} ${MESH_POINTS[a].y} L ${MESH_POINTS[b].x} ${MESH_POINTS[b].y}`}
            fill="none"
            stroke="#5CC8FF"
            strokeWidth="0.35"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {MESH_POINTS.map((p) => (
          <circle
            key={`${p.x}-${p.y}`}
            data-feature-point
            cx={p.x}
            cy={p.y}
            r="1.1"
            fill="#5CC8FF"
            opacity="0"
          />
        ))}
      </svg>

      {/* Pipeline steps */}
      <ol className="absolute right-[8%] bottom-[19%] left-[8%] flex flex-wrap items-center justify-between gap-2 font-code text-14">
        {PIPELINE.map((step, index) => (
          <li key={step} data-pipe-step className="flex items-center gap-2 text-chalk">
            {index > 0 && <span aria-hidden="true" className="text-[#5CC8FF]">→</span>}
            {step}
          </li>
        ))}
      </ol>

      {/* Report sheet */}
      <div
        data-report
        className="absolute right-[5%] bottom-[3%] w-[46%] rounded-[14px] border border-[#5CC8FF] bg-ink p-3.5"
      >
        <p className="font-code text-14 text-[#5CC8FF]">Forensics Report</p>
        <ul className="mt-2 flex flex-col gap-1 text-14 text-chalk">
          {REPORT_SECTIONS.map((section) => (
            <li key={section} className="border-t border-chalk/15 pt-1">
              {section}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
