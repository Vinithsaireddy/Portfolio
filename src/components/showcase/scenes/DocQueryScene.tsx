"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, EASE_MOVE, REVEAL } from "@/lib/motion";

const QUESTION = "Summarize section 2";
const ANSWER = "Retrieved from the document";

// Scattered vector-space positions (px offsets from each strip's start).
const SCATTER = [
  { x: 235, y: -70 },
  { x: 320, y: -20 },
  { x: 260, y: 20 },
  { x: 350, y: 55 },
  { x: 225, y: 85 },
  { x: 315, y: 120 },
];
const NEAREST = [1, 3, 5];

interface SceneProps {
  active: boolean;
  replayToken: number;
}

export function DocQueryScene({ active, replayToken }: SceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const hasRunRef = useRef(false);
  const lastReplayRef = useRef(0);
  const [highlighted, setHighlighted] = useState<number | null>(null);

  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const strips = q<HTMLElement>("[data-strip]");
      const lines = q<SVGPathElement>("[data-rag-line]");
      const qBox = q("[data-question-box]")[0];
      const qText = q<HTMLElement>("[data-question-text]")[0];
      const qDot = q("[data-question-dot]")[0];
      const bubble = q("[data-answer-bubble]")[0];
      const aText = q<HTMLElement>("[data-answer-text]")[0];
      const markers = q("[data-marker]");
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const play = () => {
        tlRef.current?.kill();
        if (reduced) {
          strips.forEach((strip, i) =>
            gsap.set(strip, {
              x: SCATTER[i].x,
              y: SCATTER[i].y,
              scale: 0.12,
              borderRadius: "9999px",
              backgroundColor: "#B7A1FF",
              opacity: 1,
            }),
          );
          gsap.set(lines, { drawSVG: "0% 100%" });
          if (qBox) gsap.set(qBox, { opacity: 1 });
          if (qText) qText.textContent = QUESTION;
          gsap.set(qDot, { opacity: 1 });
          gsap.set(bubble, { opacity: 1 });
          if (aText) aText.textContent = ANSWER;
          gsap.set(markers, { opacity: 1 });
          return;
        }
        const tl = gsap.timeline();
        tlRef.current = tl;
        strips.forEach((strip) =>
          gsap.set(strip, {
            x: 0,
            y: 0,
            scale: 1,
            borderRadius: "4px",
            backgroundColor: "rgba(237,240,255,0.18)",
            opacity: 1,
          }),
        );
        gsap.set(lines, { drawSVG: "0% 0%" });
        gsap.set(qBox, { opacity: 0, y: 8 });
        if (qText) qText.textContent = "";
        gsap.set(qDot, { opacity: 0, scale: 0 });
        gsap.set(bubble, { opacity: 0, y: 12 });
        if (aText) aText.textContent = "";
        gsap.set(markers, { opacity: 0 });

        // Six PDF strips shrink into dots and fly into scattered vector space.
        strips.forEach((strip, i) => {
          tl.to(
            strip,
            {
              x: SCATTER[i].x,
              y: SCATTER[i].y,
              scale: 0.12,
              borderRadius: "9999px",
              backgroundColor: "#B7A1FF",
              duration: 0.9,
              ease: EASE_MOVE,
            },
            0.2 + i * 0.1,
          );
        });

        // Question types into a box and becomes an amber dot.
        tl.to(qBox, { opacity: 1, y: 0, duration: 0.3, ease: EASE_ARRIVE }, 1.3);
        if (qText) {
          const counter = { n: 0 };
          tl.to(
            counter,
            {
              n: QUESTION.length,
              duration: 0.75,
              ease: "none",
              onUpdate: () => {
                qText.textContent = QUESTION.slice(0, Math.round(counter.n));
              },
            },
            1.5,
          );
        }
        tl.to(qBox, { opacity: 0, duration: 0.25 }, 2.4);
        tl.to(
          qDot,
          { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" },
          2.4,
        );

        // Lines connect to the three nearest dots.
        tl.to(
          lines,
          { drawSVG: "0% 100%", duration: 0.55, stagger: 0.1, ease: EASE_ARRIVE },
          2.75,
        );
        NEAREST.forEach((index) => {
          tl.to(
            strips[index],
            {
              x: 220,
              y: 178,
              duration: 0.65,
              ease: EASE_MOVE,
            },
            3.3,
          );
        });

        // Answer bubble writes itself, with markers [1] [2] [3].
        tl.to(bubble, { opacity: 1, y: 0, duration: 0.45, ease: EASE_ARRIVE }, 3.8);
        if (aText) {
          const counter = { n: 0 };
          tl.to(
            counter,
            {
              n: ANSWER.length,
              duration: 0.8,
              ease: "none",
              onUpdate: () => {
                aText.textContent = ANSWER.slice(0, Math.round(counter.n));
              },
            },
            4.0,
          );
        }
        tl.to(
          markers,
          { opacity: 1, duration: REVEAL * 0.4, stagger: 0.1, ease: EASE_ARRIVE },
          4.5,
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
      <span className="font-code absolute top-[10%] left-[7%] text-14 text-haze">
        PDF
      </span>

      {/* Six PDF strips */}
      <div className="absolute top-[16%] left-[7%] h-[42%] w-[28%] rounded-[4px] border border-chalk/15 bg-ink/80 p-3">
        {SCATTER.map((_, i) => (
          <div
            key={i}
            data-strip
            className="mb-2 h-3 rounded-[4px] bg-chalk/20 last:mb-0"
            style={{ width: `${88 - i * 6}%` }}
          />
        ))}
        {highlighted !== null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-3 h-3 rounded-[4px] border border-[#B7A1FF] bg-[#B7A1FF]/40"
            style={{
              top: `${12 + highlighted * 20}px`,
              width: `calc(${88 - highlighted * 6}% - 24px)`,
            }}
          />
        )}
      </div>

      {/* Vector connections from amber question dot to nearest dots */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 400 280"
        preserveAspectRatio="none"
      >
        {NEAREST.map((stripIndex) => (
          <path
            key={stripIndex}
            data-rag-line
            d={`M 120 92 L ${SCATTER[stripIndex].x + 70} ${SCATTER[stripIndex].y + 92}`}
            fill="none"
            stroke="#B7A1FF"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      {/* Question box and amber dot */}
      <div
        data-question-box
        className="font-code absolute top-[7%] left-[42%] rounded-[4px] border border-signal bg-ink px-3 py-2 text-14 text-chalk opacity-0"
      >
        <span data-question-text />
      </div>
      <span
        data-question-dot
        aria-hidden="true"
        className="pointer-events-none absolute top-[29%] left-[28%] h-3 w-3 rounded-full bg-signal opacity-0"
      />

      {/* Answer bubble with hoverable citations */}
      <div
        data-answer-bubble
        className="absolute right-[6%] bottom-[6%] w-[54%] rounded-[14px] border border-[#B7A1FF] bg-ink p-3.5 opacity-0"
      >
        <p className="font-code text-14 text-[#B7A1FF]">Answer</p>
        <p className="mt-1.5 text-14 text-chalk">
          <span data-answer-text />
        </p>
        <div className="mt-2 flex gap-2">
          {NEAREST.map((stripIndex, i) => (
            <button
              key={stripIndex}
              type="button"
              data-marker
              onMouseEnter={() => setHighlighted(stripIndex)}
              onMouseLeave={() => setHighlighted(null)}
              onFocus={() => setHighlighted(stripIndex)}
              onBlur={() => setHighlighted(null)}
              aria-label={`Highlight source strip ${stripIndex + 1}`}
              className={`font-code rounded-[4px] border px-2 text-14 transition-colors ${
                highlighted === stripIndex
                  ? "border-[#B7A1FF] bg-[#B7A1FF] text-ink"
                  : "border-chalk/25 text-haze"
              }`}
            >
              [{i + 1}]
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
