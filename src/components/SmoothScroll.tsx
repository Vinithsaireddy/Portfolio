"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";

export function SmoothScroll() {
  useEffect(() => {
    registerGsap();
    let lenis: Lenis | null = null;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lenis = new Lenis({ lerp: 0.1, anchors: true });
    }
    lenis?.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis?.raf(time * 1000);
    if (lenis) {
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const onScrollTo = (event: Event) => {
      const target = (event as CustomEvent<string>).detail;
      const element = document.querySelector(target);
      if (!element) return;
      const offset = target.startsWith("#scene-") ? -88 : 0;
      if (lenis)
        lenis.scrollTo(element as HTMLElement, { duration: 0.9, offset });
      else element.scrollIntoView({ behavior: "auto" });
    };
    window.addEventListener("lenis:scroll-to", onScrollTo);

    return () => {
      window.removeEventListener("lenis:scroll-to", onScrollTo);
      gsap.ticker.remove(raf);
      lenis?.destroy();
    };
  }, []);

  return null;
}
