"use client";

import { Fragment, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, REVEAL } from "@/lib/motion";
import { PROJECTS, SCENES, STAGE_COLORS } from "@/lib/data";
import { SceneShell } from "./SceneShell";
import { KeliriScene } from "./scenes/KeliriScene";
import { ShopChipzoScene } from "./scenes/ShopChipzoScene";
import { ForensicScene } from "./scenes/ForensicScene";
import { LeafScene } from "./scenes/LeafScene";
import { DocQueryScene } from "./scenes/DocQueryScene";
import { HeartScene } from "./scenes/HeartScene";

const VISIBLE_SCENES = SCENES;

const SCENE_COMPONENTS: Record<
  string,
  React.ComponentType<{ active: boolean; replayToken: number }>
> = {
  "keliri-app": KeliriScene,
  shopchipzo: ShopChipzoScene,
  forensic: ForensicScene,
  "leaf-disease": LeafScene,
  docquery: DocQueryScene,
  "heart-disease": HeartScene,
};

export function Showcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [railVisible, setRailVisible] = useState(false);
  const [replayTokens, setReplayTokens] = useState<number[]>(() =>
    SCENES.map(() => 0),
  );
  const tiltedRef = useRef<Set<number>>(new Set());

  useGSAP(
    () => {
      registerGsap();
      const anchors = gsap.utils.toArray<HTMLElement>("[data-scene-anchor]");
      const panels = gsap.utils.toArray<HTMLElement>("[data-scene-panel]");
      let tops: number[] = [];
      const measure = () => {
        tops = anchors.map(
          (anchor) => anchor.getBoundingClientRect().top + window.scrollY,
        );
      };
      measure();

      const updateActive = () => {
        const threshold =
          window.scrollY +
          (window.innerWidth >= 1024 &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 88
            : window.innerHeight * 0.6);
        let next = 0;
        tops.forEach((top, index) => {
          if (top <= threshold) next = index;
        });
        setActiveIndex(next);
      };

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        onRefresh: () => {
          measure();
          updateActive();
        },
        onToggle: (self) => setRailVisible(self.isActive),
      });
      window.addEventListener("scroll", updateActive, { passive: true });
      updateActive();

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          panels.forEach((panel, index) => {
            if (index < panels.length - 1) {
              gsap.to(panel.querySelector("[data-scene-card]"), {
                scale: 0.94,
                y: -12,
                opacity: 0.5,
                ease: "none",
                scrollTrigger: {
                  trigger: anchors[index + 1],
                  start: "top bottom",
                  end: "top 88px",
                  scrub: true,
                },
              });
            }
          });
        },
      );

      return () => {
        window.removeEventListener("scroll", updateActive);
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  // Stage flattens from 14° on first activation.
  useGSAP(
    () => {
      if (tiltedRef.current.has(activeIndex)) return;
      tiltedRef.current.add(activeIndex);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const stage =
        sectionRef.current?.querySelectorAll<HTMLElement>("[data-stage]")[
          activeIndex
        ];
      if (!stage) return;
      gsap.fromTo(
        stage,
        {
          rotationX: 14,
          transformPerspective: 1200,
          transformOrigin: "50% 0%",
        },
        { rotationX: 0, duration: REVEAL, ease: EASE_ARRIVE },
      );
    },
    { dependencies: [activeIndex], scope: sectionRef, revertOnUpdate: false },
  );

  const replay = (index: number) => {
    setActiveIndex(index);
    setReplayTokens((tokens) =>
      tokens.map((value, i) => (i === index ? value + 1 : value)),
    );
  };

  const jumpTo = (anchor: string) => {
    window.dispatchEvent(
      new CustomEvent("lenis:scroll-to", { detail: `#${anchor}` }),
    );
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="rule pt-[clamp(72px,10vh,128px)] pb-16"
    >
      <div className="shell">
        <h2 className="font-display text-section leading-[1.05] text-chalk">
          Things I&apos;ve built
        </h2>
        <p className="prose-measure mt-4 text-17 text-haze">
          Six projects, each shown as the path from the screen to the server.
        </p>

        {/* Index rail — visible only while the showcase is on screen */}
        {railVisible && (
          <nav
            aria-label="Project index"
            className="pointer-events-none fixed top-1/2 left-2 z-30 hidden -translate-y-1/2 flex-col gap-3 lg:flex xl:left-4"
          >
            {VISIBLE_SCENES.map((scene, index) => {
              const color = STAGE_COLORS[scene.id];
              const isActive = activeIndex === index;
              const title = PROJECTS.find((p) => p.id === scene.id)!.title;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpTo(scene.anchor)}
                  aria-label={`Go to ${title}`}
                  aria-current={isActive ? "true" : undefined}
                  title={title}
                  className="pointer-events-auto flex items-center text-left"
                >
                  <span
                    className="block h-2.5 rounded-full border border-chalk/30"
                    style={{
                      backgroundColor: isActive ? color : "transparent",
                      borderColor: isActive ? color : undefined,
                      width: isActive ? "26px" : "10px",
                      borderRadius: isActive ? "4px" : "9999px",
                      transition:
                        "width 0.3s, background-color 0.3s, border-color 0.3s",
                    }}
                  />
                </button>
              );
            })}
          </nav>
        )}

        <div className="mt-10 lg:pl-24">
          {VISIBLE_SCENES.map((scene, index) => {
            const project = PROJECTS.find((p) => p.id === scene.id)!;
            const Component = SCENE_COMPONENTS[scene.id];
            return (
              <Fragment key={scene.id}>
                <div
                  id={scene.anchor}
                  data-scene-anchor
                  data-nav-section
                  data-nav-label={project.title}
                  data-nav-color={STAGE_COLORS[scene.id]}
                  className="h-px"
                />
                <SceneShell
                  project={project}
                  scene={scene}
                  zIndex={index + 1}
                  onReplay={() => replay(index)}
                >
                  {Component ? (
                    <Component
                      active={activeIndex === index}
                      replayToken={replayTokens[index]}
                    />
                  ) : null}
                </SceneShell>
              </Fragment>
            );
          })}
          {/* Extends the sticky containing block so the final panel pins cleanly. */}
          <div
            aria-hidden="true"
            className="scene-flow-spacer hidden lg:block lg:h-[calc(100svh-88px)]"
          />
        </div>
      </div>
    </section>
  );
}
