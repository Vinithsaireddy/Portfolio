"use client";

import { motion } from "motion/react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { STAGE_COLORS, type Project, type SceneContent } from "@/lib/data";

import { FAST } from "@/lib/motion";

interface SceneShellProps {
  project: Project;
  scene: SceneContent;
  zIndex?: number;
  children: React.ReactNode;
  onReplay: () => void;
}

export function SceneShell({
  project,
  scene,
  zIndex = 1,
  children,
  onReplay,
}: SceneShellProps) {
  const color = STAGE_COLORS[project.id];

  return (
    <article
      data-scene-panel
      style={{ zIndex }}
      className="lg:sticky lg:top-[88px] lg:bg-ink"
    >
      <div
        data-scene-card
        className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-[38%_62%] lg:items-center lg:gap-10 lg:py-4"
      >
        <div className="order-2 flex flex-col lg:order-1">
          <h3 className="font-display text-project leading-tight text-chalk">
            {project.title}
          </h3>
          <p className="prose-measure mt-3 text-17 text-haze">{scene.sentence}</p>
          <ul className="mt-5 flex flex-col gap-1.5 text-17 text-chalk">
            {scene.facts.map((fact) => (
              <li key={fact} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
            {project.tech.map((tech) => (
              <li
                key={tech}
                className="rounded-[4px] border border-chalk/15 px-2.5 py-1 font-code text-14 text-haze"
              >
                {tech}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[4px] bg-signal px-4 py-2.5 text-14 font-semibold text-ink"
              >
                Live demo
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-chalk/25 px-4 py-2.5 text-14 font-medium text-chalk"
              >
                Source code
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <motion.button
              type="button"
              onClick={onReplay}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: FAST }}
              className="hidden items-center gap-1.5 rounded-[4px] border border-chalk/20 px-3.5 py-2.5 text-14 text-haze hover:text-chalk lg:inline-flex"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </motion.button>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div
            data-stage
            className="stage h-full min-h-[360px] w-full lg:min-h-[calc(100svh-160px)]"
          >
            <span className="absolute top-3 left-4 z-20 font-code text-14 text-haze">
              Illustration
            </span>
            {children}
            <motion.button
              type="button"
              onClick={onReplay}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: FAST }}
              aria-label="Replay scene animation"
              className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1.5 rounded-[4px] border border-chalk/25 bg-ink/95 px-3 py-2 text-14 text-haze hover:text-chalk lg:hidden"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </motion.button>
          </div>
        </div>
      </div>
    </article>
  );
}
