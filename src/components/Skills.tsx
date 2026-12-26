"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, ScrollTrigger, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE } from "@/lib/motion";
import { PROJECTS, SKILL_LAYERS, STAGE_COLORS, projectsForSkill } from "@/lib/data";

export function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const userPickedRef = useRef(false);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const matched = selectedSkill ? projectsForSkill(selectedSkill) : [];
  const matchedIds = new Set(matched.map((project) => project.id));

  const drawBeams = useCallback(() => {
    const section = sectionRef.current;
    const svg = svgRef.current;
    if (!section || !svg || !selectedSkill) return;
    const source = section.querySelector<HTMLElement>(
      `[data-skill="${CSS.escape(selectedSkill)}"]`,
    );
    if (!source) return;
    const base = svg.getBoundingClientRect();
    const from = source.getBoundingClientRect();
    const startX = from.right - base.left;
    const startY = from.top + from.height / 2 - base.top;
    const paths = Array.from(
      svg.querySelectorAll<SVGPathElement>("[data-beam]"),
    );
    paths.forEach((path, index) => {
      const projectId = path.dataset.project;
      const target = section.querySelector<HTMLElement>(
        `[data-project-row="${projectId}"]`,
      );
      if (!target) return;
      const to = target.getBoundingClientRect();
      const endX = to.left - base.left;
      const endY = to.top + to.height / 2 - base.top;
      const midX = startX + (endX - startX) * 0.55;
      path.setAttribute(
        "d",
        `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`,
      );
      path.dataset.order = String(index);
    });
  }, [selectedSkill]);

  useEffect(() => {
    drawBeams();
    const section = sectionRef.current;
    if (!section) return;
    const observer = new ResizeObserver(() => drawBeams());
    observer.observe(section);
    window.addEventListener("resize", drawBeams);
    // The project list is sticky, so its rows move relative to the skills while scrolling.
    window.addEventListener("scroll", drawBeams, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", drawBeams);
      window.removeEventListener("scroll", drawBeams);
    };
  }, [drawBeams]);

  // The scroll timeline moves the layers, so beams must be re-measured with it.
  const drawRef = useRef(drawBeams);
  drawRef.current = drawBeams;

  useGSAP(
    () => {
      registerGsap();
      const section = sectionRef.current;
      if (!section) return;
      const slabs = gsap.utils.toArray<HTMLElement>("[data-slab]");
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.set(slabs, {
            rotationX: 50,
            rotationZ: -30,
            transformPerspective: 1200,
            transformOrigin: "50% 50%",
            y: 0,
          });
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "+=80%",
              scrub: true,
              onUpdate: () => drawRef.current(),
            },
          });
          tl.to(slabs, {
            y: (index) => (index - 2) * 44,
            duration: 0.45,
            ease: "none",
          });
          tl.to(slabs, {
            rotationX: 0,
            rotationZ: 0,
            y: 0,
            duration: 0.55,
            stagger: 0.03,
            ease: "none",
          });
        },
      );

      ScrollTrigger.create({
        trigger: section,
        start: "top 60%",
        once: true,
        onEnter: () => {
          if (!userPickedRef.current) setSelectedSkill("React Native");
        },
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Draw beams when a skill is selected.
  useGSAP(
    () => {
      const svg = svgRef.current;
      if (!svg || !selectedSkill) return;
      drawBeams();
      const beams = Array.from(
        svg.querySelectorAll<SVGPathElement>("[data-beam]"),
      ).filter((path) => matchedIds.has(path.dataset.project || ""));
      gsap.killTweensOf(beams);
      gsap.fromTo(
        beams,
        { drawSVG: "0% 0%", opacity: 1 },
        {
          drawSVG: "0% 100%",
          duration: 0.7,
          stagger: 0.08,
          ease: EASE_ARRIVE,
          clearProps: "strokeDasharray,strokeDashoffset",
        },
      );
      const inactive = Array.from(
        svg.querySelectorAll<SVGPathElement>("[data-beam]"),
      ).filter((path) => !matchedIds.has(path.dataset.project || ""));
      gsap.set(inactive, { drawSVG: "0% 0%", opacity: 0 });
    },
    {
      dependencies: [selectedSkill],
      scope: sectionRef,
      revertOnUpdate: false,
    },
  );

  const choose = (skill: string) => {
    userPickedRef.current = true;
    setSelectedSkill((current) => (current === skill ? null : skill));
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      data-nav-section
      data-nav-label="Skills"
      data-nav-color="#FFB224"
      className="rule section-space"
      aria-labelledby="skills-heading"
    >
      <div className="shell">
        <h2
          id="skills-heading"
          className="font-display text-section leading-[1.05] text-chalk"
        >
          Skills, layer by layer
        </h2>
        <p className="prose-measure mt-4 text-17 text-haze">
          Select a skill to trace it to the projects that use it.
        </p>

        <div className="relative mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <svg
            ref={svgRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full overflow-visible lg:block"
            fill="none"
          >
            {PROJECTS.map((project) => (
              <path
                key={project.id}
                data-beam
                data-project={project.id}
                d=""
                stroke={STAGE_COLORS[project.id]}
                strokeWidth="2"
              />
            ))}
          </svg>

          <div className="lg:col-span-8">
            {SKILL_LAYERS.map((layer) => (
              <div
                key={layer.title}
                data-slab
                className="grid grid-cols-1 gap-4 border-t border-chalk/15 bg-ink py-6 sm:grid-cols-12 sm:items-start"
              >
                <h3 className="font-code text-14 uppercase tracking-wider text-haze sm:col-span-3">
                  {layer.title}
                </h3>
                <div className="flex flex-wrap gap-2 sm:col-span-9">
                  {layer.skills.map((skill) => {
                    const isActive = selectedSkill === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        data-skill={skill}
                        aria-pressed={isActive}
                        onClick={() => choose(skill)}
                        className={`rounded-[4px] px-3 py-1.5 font-code text-14 ${
                          isActive
                            ? "bg-signal text-ink"
                            : "border border-chalk/20 text-chalk hover:border-signal"
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="border-t border-chalk/15" />
          </div>

          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="font-code text-14 uppercase tracking-wider text-haze">
                Projects
              </p>
              {/* Always rendered, so picking a skill never shifts the rows the beams point at. */}
              <p className="mt-2 min-h-6 font-code text-14 text-signal">{selectedSkill}</p>
              <ul className="mt-5 flex flex-col gap-3">
                {PROJECTS.map((project) => {
                  const isMatch = matchedIds.has(project.id);
                  const color = STAGE_COLORS[project.id];
                  return (
                    <li
                      key={project.id}
                      data-project-row={project.id}
                      className={`flex items-center gap-3 text-22 leading-tight ${
                        !selectedSkill
                          ? "text-chalk"
                          : isMatch
                            ? "text-chalk"
                            : "text-haze/35"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            !selectedSkill || isMatch
                              ? color
                              : "rgba(163,171,214,0.25)",
                        }}
                      />
                      <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded-[4px] border border-chalk/15 bg-panel">
                        {project.screenshots.length > 0 ? (
                          <Image
                            src={project.screenshots[0]}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="block h-full w-full"
                            style={{
                              backgroundColor: `${color}22`,
                              borderLeft: `3px solid ${color}`,
                            }}
                          />
                        )}
                      </span>
                      <span>{project.title}</span>
                    </li>
                  );
                })}
              </ul>
              {selectedSkill && matched.length === 0 && (
                <p className="font-code mt-6 text-14 text-haze" role="status">
                  Not used in a listed project
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
