import type { RefObject } from "react";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";

/** How far (in viewport heights) a desktop panel stays pinned while its scene plays. */
export const SCENE_HOLD = 0.8;

type Build = (q: gsap.utils.SelectorFunc, tl: gsap.core.Timeline) => void;

/** Scroll position is the playhead: scroll down plays, stop pauses, scroll up reverses. */
export function useScrubScene(ref: RefObject<HTMLDivElement | null>, build: Build) {
  useGSAP(
    () => {
      registerGsap();
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 1024px)",
          mobile: "(max-width: 1023px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reduce } = context.conditions!;
          const tl = gsap.timeline({ paused: true });
          build(gsap.utils.selector(root), tl);
          if (reduce) {
            tl.progress(1);
            return;
          }
          // The panel is sticky, so measure from the anchor just before it.
          const anchor = root.closest("[data-scene-panel]")?.previousElementSibling;
          gsap.timeline({
            scrollTrigger: {
              trigger: desktop ? anchor : root,
              start: desktop ? "top 30%" : "top 70%",
              end: desktop
                ? () => `top ${88 - window.innerHeight * SCENE_HOLD}px`
                : "top 72px",
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => tl.progress(self.progress),
              onRefresh: (self) => tl.progress(self.progress),
            },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: ref },
  );
}
