"use client";

import { useRef } from "react";
import Image from "next/image";
import { REVEAL } from "@/lib/motion";

const SHOTS = [
  "/projects/keliri-1.jpeg",
  "/projects/keliri-2.jpeg",
  "/projects/keliri-3.jpeg",
];

const PATH_NODES = [
  "React Native",
  "Next.js API",
  "Spring Boot",
  "AWS EC2",
  "Amazon S3",
];

const INSIDE = [
  { x: 42, y: 34 },
  { x: 58, y: 30 },
  { x: 37, y: 48 },
  { x: 63, y: 47 },
  { x: 50, y: 55 },
  { x: 54, y: 40 },
];
const OUTSIDE = [
  { x: 18, y: 22 },
  { x: 82, y: 24 },
  { x: 16, y: 62 },
  { x: 84, y: 66 },
];
import { useScrubScene } from "../useScrubScene";

export function KeliriScene() {
  const rootRef = useRef<HTMLDivElement>(null);

  useScrubScene(rootRef, (q, tl) => {
      const frames = q("[data-phone-frame]");
      const pin = q("[data-pin]");
      const rings = q("[data-ring]");
      const inside = q("[data-marker-inside]");
      const flowPath = q<SVGPathElement>("[data-flow-path]")[0];
      const packet = q("[data-flow-packet]");
      const flowNodes = q("[data-flow-node]");

        tl.fromTo(
          q("[data-street-grid]"),
          { opacity: 0 },
          { opacity: 1, duration: 0.6, ease: "power1.out" },
          0,
        );
        tl.fromTo(
          pin,
          { y: -60, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "bounce.out" },
          0.15,
        );
        tl.fromTo(
          rings,
          { scale: 0.1, opacity: 0, transformOrigin: "center center" },
          {
            scale: 1,
            opacity: 0.55,
            duration: 0.55,
            stagger: 0.22,
            ease: "power1.out",
          },
          0.55,
        );
        tl.fromTo(
          frames,
          { rotate: 0, xPercent: 0, y: 18, opacity: 0, scale: 0.92 },
          {
            rotate: (i: number) => (i - 1) * 8,
            xPercent: (i: number) => (i - 1) * 55,
            y: 0,
            opacity: 1,
            scale: 1,
            duration: REVEAL,
            stagger: 0.08,
            ease: "power1.out",
          },
          0.6,
        );
        tl.fromTo(
          inside,
          { scale: 0, opacity: 0, transformOrigin: "center center" },
          {
            scale: 1,
            opacity: 1,
            duration: 0.35,
            stagger: 0.08,
            ease: "back.out(2)",
          },
          1.35,
        );
        tl.fromTo(
          flowPath,
          { drawSVG: "0% 0%" },
          { drawSVG: "0% 100%", duration: 1.2, ease: "power1.inOut" },
          2.0,
        );
        if (flowPath) {
          tl.fromTo(
            packet,
            { opacity: 1 },
            {
              opacity: 1,
              duration: 1.2,
              ease: "power1.inOut",
              motionPath: { path: flowPath, align: flowPath, alignOrigin: [0.5, 0.5] },
              immediateRender: false,
            },
            2.0,
          );
          tl.to(packet, { opacity: 0, duration: 0.2 }, 3.2);
        }
        tl.to(
          flowNodes,
          { opacity: 1, duration: 0.3, stagger: 0.2, ease: "power1.out" },
          2.1,
        );
  });

  return (
    <div ref={rootRef} className="absolute inset-0">
      <svg
        data-street-grid
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-0"
      >
        <defs>
          <pattern id="keliri-streets" width="44" height="44" patternUnits="userSpaceOnUse">
            <path
              d="M 44 0 L 0 0 0 44"
              fill="none"
              stroke="rgba(237,240,255,0.12)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#keliri-streets)" />
      </svg>

      {/* Geo pin and expanding radius */}
      <svg
        aria-hidden="true"
        className="absolute inset-x-0 top-[6%] h-[62%] w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {[18, 28, 38].map((r) => (
          <circle
            key={r}
            data-ring
            cx="50"
            cy="52"
            r={r}
            fill="rgba(255,122,26,0.06)"
            stroke="#FF7A1A"
            strokeWidth="0.5"
            opacity="0"
          />
        ))}
      </svg>
      <div
        data-pin
        aria-hidden="true"
        className="absolute top-[36%] left-1/2 z-10 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-ink bg-[#FF7A1A] opacity-0"
      />
      {INSIDE.map((point) => (
        <span
          key={`${point.x}-${point.y}`}
          data-marker-inside
          aria-hidden="true"
          className="absolute z-10 h-2.5 w-2.5 rounded-sm bg-[#FF7A1A] opacity-0"
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
        />
      ))}
      {OUTSIDE.map((point) => (
        <span
          key={`${point.x}-${point.y}`}
          aria-hidden="true"
          className="absolute h-2 w-2 rounded-sm bg-chalk/25"
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
        />
      ))}

      {/* Three real screenshots in phone frames */}
      <div className="absolute inset-x-0 top-[10%] flex h-[54%] items-center justify-center">
        {SHOTS.map((src, index) => (
          <div
            key={src}
            data-phone-frame
            className="absolute h-full max-h-[260px] w-[130px] rounded-[14px] border-2 border-chalk/45 bg-ink p-1.5 opacity-0 md:w-[155px]"
            style={{ zIndex: index === 1 ? 3 : index === 0 ? 2 : 4 }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[8px] bg-panel">
              <Image
                src={src}
                alt={`Keliri screenshot ${index + 1}`}
                fill
                sizes="155px"
                className="object-cover"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Architecture path drawn underneath */}
      <div className="absolute inset-x-4 bottom-4">
        <svg
          aria-hidden="true"
          className="h-10 w-full overflow-visible"
          viewBox="0 0 500 40"
          preserveAspectRatio="none"
        >
          <path
            data-flow-path
            d="M 20 20 C 120 20, 140 20, 250 20 C 360 20, 380 20, 480 20"
            fill="none"
            stroke="#FF7A1A"
            strokeWidth="2"
          />
          <circle data-flow-packet cx="0" cy="0" r="5" fill="#FF7A1A" opacity="0" />
        </svg>
        <ol className="mt-1 flex justify-between gap-2">
          {PATH_NODES.map((node) => (
            <li
              key={node}
              data-flow-node
              className="font-code text-14 text-chalk opacity-0"
            >
              {node}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
