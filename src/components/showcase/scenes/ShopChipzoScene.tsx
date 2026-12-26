"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, EASE_MOVE, SWAP } from "@/lib/motion";

const SHOTS = [
  "/projects/chipzo-1.png",
  "/projects/chipzo-2.png",
  "/projects/chipzo-3.png",
];

interface SceneProps {
  active: boolean;
  replayToken: number;
}

export function ShopChipzoScene({ active, replayToken }: SceneProps) {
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
      const shots = q("[data-shot]");
      const card = q("[data-component-card]")[0];
      const arc = q<SVGPathElement>("[data-arc]")[0];
      const cart = q("[data-cart]")[0];
      const badge = q("[data-cart-badge]")[0];
      const chat = q("[data-chat]")[0];
      const steps = q("[data-step-fill]");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const play = () => {
        tlRef.current?.kill();
        if (reduced) {
          gsap.set(shots, { clipPath: "inset(0 0 0 0)", opacity: (i: number) => (i === 2 ? 1 : 0) });
          gsap.set(card, { opacity: 0 });
          gsap.set(cart, { opacity: 0 });
          gsap.set(badge, { textContent: "1" });
          gsap.set(chat, { opacity: 1 });
          gsap.set(steps, { scaleX: 1, transformOrigin: "left center" });
          return;
        }
        const tl = gsap.timeline();
        tlRef.current = tl;
        gsap.set(shots, { clipPath: "inset(100% 0 0 0)", opacity: 1 });
        gsap.set(shots[0], { clipPath: "inset(0 0 0 0)" });
        gsap.set(card, { opacity: 0, scale: 0.9 });
        gsap.set(cart, { opacity: 1, scale: 1 });
        gsap.set(badge, { textContent: "0" });
        gsap.set(chat, { opacity: 0, y: 10 });
        gsap.set(steps, { scaleX: 0, transformOrigin: "left center" });

        // Cross-wipe real screenshots every 2s.
        tl.to(shots[1], { clipPath: "inset(0 0 0 0)", duration: SWAP, ease: EASE_MOVE }, 1.6);
        tl.to(shots[2], { clipPath: "inset(0 0 0 0)", duration: SWAP, ease: EASE_MOVE }, 3.6);

        // Component card arcs into the cart.
        if (arc) {
          tl.to(card, { opacity: 1, duration: 0.2 }, 0.3);
          tl.to(
            card,
            {
              duration: 0.9,
              ease: EASE_MOVE,
              motionPath: { path: arc, align: arc, alignOrigin: [0.5, 0.5] },
            },
            0.4,
          );
        }
        tl.to(card, { opacity: 0, scale: 0.7, duration: 0.2 }, 1.25);
        tl.call(() => {
          if (badge) badge.textContent = "1";
        }, undefined, 1.3);
        tl.fromTo(
          cart,
          { scale: 1 },
          { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, ease: EASE_ARRIVE },
          1.3,
        );

        // Cart turns into a WhatsApp-style chat bubble with the order summary.
        tl.to(cart, { opacity: 0, scale: 0.85, duration: 0.35, ease: EASE_ARRIVE }, 1.85);
        tl.to(chat, { opacity: 1, y: 0, duration: 0.45, ease: EASE_ARRIVE }, 2.0);

        // Three-step tracker fills.
        tl.to(steps, { scaleX: 1, duration: 0.45, stagger: 0.5, ease: EASE_ARRIVE }, 2.7);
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
      {/* Browser frame with real screenshots */}
      <div className="absolute top-[10%] right-[7%] left-[7%] h-[50%] overflow-hidden rounded-[14px] border border-chalk/20 bg-ink">
        <div className="flex h-7 items-center gap-1.5 border-b border-chalk/15 px-3">
          <span className="h-2 w-2 rounded-full bg-chalk/30" />
          <span className="h-2 w-2 rounded-full bg-chalk/30" />
          <span className="h-2 w-2 rounded-full bg-chalk/30" />
          <span className="font-code ml-2 text-14 text-haze">chipzo</span>
        </div>
        <div className="relative h-[calc(100%-1.75rem)]">
          {SHOTS.map((src, index) => (
            <div
              key={src}
              data-shot
              className="absolute inset-0"
              style={{ clipPath: index === 0 ? "inset(0 0 0 0)" : "inset(100% 0 0 0)" }}
            >
              <Image
                src={src}
                alt={`ShopChipzo screenshot ${index + 1}`}
                fill
                sizes="(max-width: 767px) 90vw, 620px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Arc path for the flying component card */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
      >
        <path
          data-arc
          d="M 70 235 C 160 290, 280 260, 340 225"
          fill="none"
          stroke="rgba(79,224,176,0.35)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>

      <div
        data-component-card
        className="absolute bottom-[16%] left-[12%] z-10 rounded-[4px] border border-[#4FE0B0] bg-ink px-3 py-2 text-14 text-chalk opacity-0"
      >
        Component
      </div>

      {/* Cart */}
      <div
        data-cart
        className="absolute right-[10%] bottom-[14%] z-10 flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#4FE0B0] bg-ink text-22 text-chalk"
        aria-label="Cart"
      >
        <span aria-hidden="true">▢</span>
        <span
          data-cart-badge
          className="font-code absolute -top-2 -right-2 h-6 w-6 rounded-full bg-[#4FE0B0] text-center text-14 leading-6 text-ink"
        >
          0
        </span>
      </div>

      {/* Chat bubble with order summary */}
      <div
        data-chat
        className="absolute right-[6%] bottom-[12%] z-10 max-w-[220px] rounded-[14px] border border-[#4FE0B0] bg-ink p-3 opacity-0"
      >
        <p className="font-code text-14 text-[#4FE0B0]">WhatsApp</p>
        <p className="mt-1 text-14 text-chalk">Order summary · cart, payment, tracking</p>
      </div>

      {/* Three-step tracker */}
      <ol className="absolute inset-x-[7%] bottom-[4%] grid grid-cols-3 gap-3">
        {["Ordered", "Packed", "Delivered"].map((label) => (
          <li key={label} className="font-code text-14 text-haze">
            <span className="mb-1.5 block h-1 w-full bg-chalk/15">
              <span data-step-fill className="block h-full w-full origin-left bg-[#4FE0B0]" />
            </span>
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}
