"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE } from "@/lib/motion";
import { LEARNING } from "@/lib/data";

const DIAGRAMS = [
  // System Design
  "M 8 24 L 36 24 L 64 24 L 92 24 M 64 24 L 64 10 L 92 10 M 64 24 L 64 40 L 92 40",
  // Kubernetes & DevOps
  "M 8 24 L 32 24 M 32 12 L 32 36 M 32 12 L 58 12 L 58 24 M 32 36 L 58 36 L 58 24 M 58 24 L 92 24",
  // DSA & Competitive Programming
  "M 16 12 L 48 8 L 84 20 L 52 40 L 16 12 M 48 8 L 52 40 M 16 12 L 52 40",
  // Advanced AI / LLM Engineering
  "M 8 24 L 34 24 L 60 24 L 92 24 M 60 24 L 60 8 L 92 8 M 60 24 L 60 40 L 92 40",
];

export function LearningRows() {
  const rootRef = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) return;
      const paths = gsap.utils.toArray<SVGPathElement>("[data-row-diagram]");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        paths.forEach((path, index) =>
          gsap.set(path, { drawSVG: index === hovered ? "0% 100%" : "0% 0%" }),
        );
        return;
      }
      paths.forEach((path, index) => {
        gsap.to(path, {
          drawSVG: index === hovered ? "0% 100%" : "0% 0%",
          duration: index === hovered ? 0.6 : 0.2,
          ease: EASE_ARRIVE,
        });
      });
    },
    { dependencies: [hovered], scope: rootRef, revertOnUpdate: false },
  );

  return (
    <ul ref={rootRef} className="mt-10 border-t border-chalk/15">
      {LEARNING.map((item, index) => (
        <li
          key={item.topic}
          onMouseEnter={() => setHovered(index)}
          onMouseLeave={() => setHovered(null)}
          className="grid grid-cols-1 gap-2 border-b border-chalk/15 py-5 md:grid-cols-[5fr_6fr_100px] md:items-center md:gap-6"
        >
          <h3 className="text-22 font-semibold text-chalk">{item.topic}</h3>
          <p className="prose-measure text-17 text-haze">{item.detail}</p>
          <svg
            aria-hidden="true"
            width="100"
            height="48"
            viewBox="0 0 100 48"
            fill="none"
            stroke="#FFB224"
            strokeWidth="1.5"
            className="ml-auto hidden md:block"
          >
            <path data-row-diagram d={DIAGRAMS[index]} />
          </svg>
        </li>
      ))}
    </ul>
  );
}
