"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDownRight, Mail } from "lucide-react";
import {
  gsap,
  useGSAP,
  SplitText,
  Flip,
  ScrollTrigger,
  registerGsap,
} from "@/lib/gsap";
import {
  EASE_ARRIVE,
  EASE_MOVE,
  FAST,
  REVEAL,
  POINTER_SPRING,
} from "@/lib/motion";
import { CONTACT_EMAIL } from "@/lib/data";

const STACK_NODES = [
  { label: "Next.js API", route: "POST /ads" },
  { label: "Spring Boot", route: "POST /sync" },
  { label: "AWS EC2", route: "GET /health" },
  { label: "Amazon S3", route: "PUT /media" },
] as const;

function MagneticButton({ children, href }: { children: React.ReactNode; href: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 18 });
  const springY = useSpring(y, { stiffness: 200, damping: 18 });
  const labelX = useTransform(springX, (v) => v * 0.375);
  const labelY = useTransform(springY, (v) => v * 0.375);

  const onPointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const distance = Math.hypot(dx, dy);
    if (distance < 60 + Math.max(rect.width, rect.height) / 2) {
      const factor = 8 / Math.max(1, distance);
      x.set(Math.max(-8, Math.min(8, dx * factor)));
      y.set(Math.max(-8, Math.min(8, dy * factor)));
    } else {
      x.set(0);
      y.set(0);
    }
  };

  return (
    <motion.a
      href={href}
      data-magnetic="primary"
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.96 }}
      className="inline-flex items-center gap-2 rounded-[4px] bg-signal px-6 py-3.5 text-17 font-semibold text-ink"
    >
      <motion.span style={{ x: labelX, y: labelY }} className="inline-flex items-center gap-2">
        {children}
        <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
      </motion.span>
    </motion.a>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const tapButtonRef = useRef<HTMLButtonElement>(null);
  const packetsRef = useRef<SVGGElement>(null);
  const tailRef = useRef<SVGLineElement>(null);
  const runningRef = useRef(false);
  const visibleRef = useRef(true);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const handoverRef = useRef(false);

  // Pointer depth (Motion only, on inner wrappers so GSAP owns the outer ones).
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const phoneX = useSpring(useTransform(px, (v) => -v * 10), POINTER_SPRING);
  const phoneY = useSpring(useTransform(py, (v) => -v * 10), POINTER_SPRING);
  const nodesX = useSpring(useTransform(px, (v) => -v * 5), POINTER_SPRING);
  const nodesY = useSpring(useTransform(py, (v) => -v * 5), POINTER_SPRING);

  const onStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width * 2 - 1);
    py.set((event.clientY - rect.top) / rect.height * 2 - 1);
  };

  // Compute connector paths from real element positions, recalculated on resize.
  const computePaths = useCallback(() => {
    const stage = stageRef.current;
    const phoneButton = tapButtonRef.current;
    if (!stage || !phoneButton) return [] as SVGPathElement[];
    const stageRect = stage.getBoundingClientRect();
    const from = phoneButton.getBoundingClientRect();
    const startX = from.right - stageRect.left;
    const startY = from.top + from.height / 2 - stageRect.top;
    const nodeEls = Array.from(
      stage.querySelectorAll<HTMLElement>("[data-hero-node]"),
    );
    const pathEls = Array.from(
      stage.querySelectorAll<SVGPathElement>("[data-hop-path]"),
    );
    if (nodeEls.length !== pathEls.length) return pathEls;

    let prevX = startX;
    let prevY = startY;
    nodeEls.forEach((node, index) => {
      const rect = node.getBoundingClientRect();
      const endX = rect.left - stageRect.left;
      const endY = rect.top + rect.height / 2 - stageRect.top;
      const midX = prevX + (endX - prevX) * 0.55;
      pathEls[index].setAttribute(
        "d",
        `M ${prevX} ${prevY} C ${midX} ${prevY}, ${midX} ${endY}, ${endX} ${endY}`,
      );
      prevX = endX;
      prevY = endY;
    });
    return pathEls;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => computePaths());
    observer.observe(stage);
    computePaths();
    const onResize = () => computePaths();
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [computePaths]);

  const setPacketOnPath = (
    path: SVGPathElement,
    progress: number,
    color: string,
  ) => {
    const packet = packetsRef.current;
    const tail = tailRef.current;
    if (!packet || !tail || !path) return;
    const total = path.getTotalLength();
    const head = path.getPointAtLength(Math.max(0, Math.min(1, progress)) * total);
    const tailDistance = Math.max(0, Math.min(1, progress) * total - 40);
    const back = path.getPointAtLength(tailDistance);
    const circle = packet.querySelector("circle");
    circle?.setAttribute("fill", color);
    tail.setAttribute("x1", String(back.x));
    tail.setAttribute("y1", String(back.y));
    tail.setAttribute("x2", String(head.x));
    tail.setAttribute("y2", String(head.y));
    tail.setAttribute("stroke", color);
    gsap.set(packet, { opacity: 1 });
  };

  const runRequest = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || runningRef.current) return;
    const paths = computePaths();
    if (paths.length < 4) return;
    const nodes = Array.from(stage.querySelectorAll<HTMLElement>("[data-hero-node]"));
    const screen = stage.querySelector<HTMLElement>("[data-hero-screen]");
    const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-ad-card]"));
    const ok = stage.querySelector<HTMLElement>("[data-hero-ok]");
    const tile = stage.querySelector<HTMLElement>("[data-s3-tile]");
    const ring = stage.querySelector<HTMLElement>("[data-finger-ring]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      nodes.forEach((node) => {
        node.style.borderColor = "#FFB224";
        const route = node.querySelector<HTMLElement>("[data-node-route]");
        if (route) route.style.display = "block";
      });
      void screen;
      cards.forEach((card) => {
        card.style.display = "block";
        card.style.opacity = "1";
        card.style.clipPath = "inset(0 0 0 0)";
      });
      if (ok) {
        ok.style.display = "block";
        ok.style.opacity = "1";
      }
      runningRef.current = false;
      return;
    }

    runningRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        runningRef.current = false;
        requestTimelineRef.current = null;
        if (visibleRef.current && !document.hidden) {
          loopTimerRef.current = setTimeout(runRequest, 6000);
        }
      },
    });
    requestTimelineRef.current = tl;

    // 1. Finger ring presses the button.
    tl.fromTo(
      ring,
      { scale: 0, opacity: 0.6, transformOrigin: "center center" },
      { scale: 2.2, opacity: 0, duration: FAST, ease: EASE_ARRIVE },
      0,
    );
    tl.fromTo(
      tapButtonRef.current,
      { scale: 0.94 },
      { scale: 1, duration: FAST, ease: EASE_ARRIVE },
      0,
    );

    // Reset per-run visual state.
    tl.set(cards, { opacity: 0, clipPath: "inset(100% 0 0 0)" }, 0);
    tl.set(ok, { opacity: 0 }, 0);
    tl.set(tile, { opacity: 0, scale: 0.6 }, 0);
    tl.set(packetsRef.current, { opacity: 0 }, 0);
    nodes.forEach((node) => {
      const route = node.querySelector<HTMLElement>("[data-node-route]");
      tl.set(node, { borderColor: "rgba(237,240,255,0.22)", rotateX: 0 }, 0);
      if (route) tl.set(route, { opacity: 0, y: 4 }, 0);
    });

    // 2–3. Amber packet hops through the four nodes.
    let cursor = 0.18;
    paths.forEach((path, index) => {
      const node = nodes[index];
      const route = node?.querySelector<HTMLElement>("[data-node-route]");
      const progress = { value: 0 };
      tl.to(
        progress,
        {
          value: 1,
          duration: 0.35,
          ease: EASE_MOVE,
          onUpdate: () => setPacketOnPath(path, progress.value, "#FFB224"),
        },
        cursor,
      );
      tl.to(
        node,
        {
          rotateX: 360,
          borderColor: "#FFB224",
          duration: 0.4,
          ease: EASE_ARRIVE,
          force3D: true,
        },
        cursor + 0.3,
      );
      if (route) {
        tl.to(
          route,
          { opacity: 1, y: 0, duration: 0.25, ease: EASE_ARRIVE },
          cursor + 0.35,
        );
      }
      cursor += 0.35;
    });

    // 4. S3 tile picked up.
    tl.to(tile, { opacity: 1, scale: 1, duration: 0.25, ease: EASE_ARRIVE }, cursor);

    // 5. Green packet returns along the same path in 0.8s.
    const reversed = [...paths].reverse();
    const segment = 0.8 / reversed.length;
    reversed.forEach((path, index) => {
      const startAt = cursor + index * segment;
      const progress = { value: 1 };
      tl.to(
        progress,
        {
          value: 0,
          duration: segment,
          ease: EASE_MOVE,
          onUpdate: () => setPacketOnPath(path, progress.value, "#4FE0B0"),
        },
        startAt,
      );
    });
    cursor += 0.8;
    tl.set(packetsRef.current, { opacity: 0 }, cursor);

    // 6. Phone fills with three ad cards and 200 OK.
    tl.to(
      cards,
      {
        opacity: 1,
        clipPath: "inset(0% 0 0 0)",
        duration: 0.45,
        stagger: 0.1,
        ease: EASE_ARRIVE,
      },
      cursor,
    );
    tl.to(ok, { opacity: 1, duration: 0.3 }, cursor + 0.25);
  }, [computePaths]);

  const replay = () => {
    if (runningRef.current) return;
    if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    requestTimelineRef.current?.kill();
    runningRef.current = false;
    runRequest();
  };

  useGSAP(
    () => {
      registerGsap();
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = section.querySelector<HTMLElement>("[data-hero-heading]");
        const words = Array.from(
          section.querySelectorAll<HTMLElement>("[data-word]"),
        );
        const intro = section.querySelector<HTMLElement>("[data-hero-intro]");
        const actions = section.querySelector<HTMLElement>("[data-hero-actions]");
        const phone = section.querySelector<HTMLElement>("[data-hero-phone]");
        const nodes = section.querySelector<HTMLElement>("[data-hero-nodes]");
        const paths = Array.from(
          section.querySelectorAll<SVGPathElement>("[data-hop-path]"),
        );

        const split = heading
          ? new SplitText(heading, { type: "lines", mask: "lines" })
          : null;

        const tl = gsap.timeline({ delay: 0.05 });
        if (split) {
          tl.from(split.lines, {
            yPercent: 110,
            duration: REVEAL,
            ease: EASE_ARRIVE,
            stagger: 0.09,
          });
        }
        tl.fromTo(
          words,
          { fontVariationSettings: '"wdth" 75, "wght" 300' },
          {
            fontVariationSettings: '"wdth" 100, "wght" 800',
            duration: 0.7,
            ease: EASE_ARRIVE,
          },
          0.4,
        );
        tl.fromTo(
          [intro, actions],
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: EASE_ARRIVE },
          0.6,
        );
        tl.fromTo(
          phone,
          { opacity: 0, rotateY: -18, y: 18, transformPerspective: 900 },
          { opacity: 1, rotateY: -6, y: 0, duration: REVEAL, ease: EASE_ARRIVE },
          0.7,
        );
        tl.fromTo(
          nodes?.querySelectorAll("[data-hero-node]") || [],
          { opacity: 0, x: 28 },
          { opacity: 1, x: 0, duration: 0.6, stagger: 0.07, ease: EASE_ARRIVE },
          0.7,
        );
        tl.fromTo(
          paths,
          { drawSVG: "0% 0%" },
          { drawSVG: "0% 100%", duration: 0.7, ease: EASE_ARRIVE },
          1.1,
        );
        tl.call(() => runRequest(), undefined, 1.5);

        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom top",
          onEnter: () => {
            visibleRef.current = true;
            if (!runningRef.current && !loopTimerRef.current) runRequest();
          },
          onLeave: () => {
            visibleRef.current = false;
            if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
            requestTimelineRef.current?.pause();
            runningRef.current = false;
          },
          onEnterBack: () => {
            visibleRef.current = true;
            if (!runningRef.current) runRequest();
          },
          onLeaveBack: () => {
            visibleRef.current = false;
            if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
            requestTimelineRef.current?.pause();
            runningRef.current = false;
          },
        });

        // Flip handover: phone shrinks and travels into the Keliri stage.
        ScrollTrigger.create({
          trigger: section,
          start: "bottom 40%",
          onEnter: () => {
            if (handoverRef.current) return;
            const target = document.querySelector<HTMLElement>(
              "#scene-keliri [data-stage]",
            );
            const source = phoneRef.current;
            if (!target || !source) return;
            handoverRef.current = true;
            const clone = source.cloneNode(true) as HTMLElement;
            clone.style.pointerEvents = "none";
            document.body.appendChild(clone);
            gsap.set(clone, {
              position: "fixed",
              top: source.getBoundingClientRect().top,
              left: source.getBoundingClientRect().left,
              width: source.getBoundingClientRect().width,
              height: source.getBoundingClientRect().height,
              margin: 0,
              zIndex: 30,
            });
            Flip.fit(clone, target, {
              duration: 0.9,
              ease: EASE_MOVE,
              absolute: true,
              scale: true,
              onComplete: () => clone.remove(),
            });
          },
        });

        return () => {
          split?.revert();
          if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
          requestTimelineRef.current?.kill();
          runningRef.current = false;
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const words = Array.from(
          section.querySelectorAll<HTMLElement>("[data-word]"),
        );
        gsap.set(words, {
          fontVariationSettings: '"wdth" 100, "wght" 800',
        });
        gsap.set("[data-hop-path]", { drawSVG: "0% 100%" });
        gsap.set("[data-hero-phone]", { rotateY: -6, opacity: 1 });
        runRequest();
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        visibleRef.current = false;
        if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
        requestTimelineRef.current?.pause();
        runningRef.current = false;
      } else if (visibleRef.current) {
        runRequest();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [runRequest]);

  return (
    <section
      id="top"
      ref={sectionRef}
      data-nav-section
      data-nav-label="Home"
      data-nav-color="#FFB224"
      className="relative flex min-h-[100svh] items-center pt-24 pb-12"
      aria-labelledby="hero-heading"
    >
      <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <h1
            id="hero-heading"
            data-hero-heading
            className="font-display text-hero leading-[0.98] tracking-tight text-chalk"
          >
            I build from the{" "}
            <span className="inline-grid">
              <span
                aria-hidden="true"
                className="invisible col-start-1 row-start-1"
                style={{ fontVariationSettings: '"wdth" 100, "wght" 800' }}
              >
                tap
              </span>
              <span data-word="tap" className="col-start-1 row-start-1">
                tap
              </span>
            </span>{" "}
            to the{" "}
            <span className="inline-grid">
              <span
                aria-hidden="true"
                className="invisible col-start-1 row-start-1"
                style={{ fontVariationSettings: '"wdth" 100, "wght" 800' }}
              >
                server
              </span>
              <span data-word="server" className="col-start-1 row-start-1">
                server
              </span>
            </span>
            .
          </h1>
          <p
            data-hero-intro
            className="prose-measure mt-6 text-17 text-haze"
          >
            Full stack and mobile developer in Bengaluru, graduating 2027.
          </p>
          <div data-hero-actions className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton href="#work">See my work</MagneticButton>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded-[4px] border border-chalk/30 px-6 py-3.5 text-17 font-medium text-chalk transition-colors hover:border-signal hover:text-signal"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email me
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            ref={stageRef}
            data-hero-stage
            onPointerMove={onStagePointerMove}
            onPointerLeave={() => {
              px.set(0);
              py.set(0);
            }}
            className="stage min-h-[420px] p-5 lg:min-w-[520px] lg:p-6"
          >
            <p className="font-code text-14 text-haze">
              Illustration of the architecture
            </p>

            <div className="relative mt-5 flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
              <div
                ref={phoneRef}
                data-hero-phone
                className="order-1 w-full max-w-[196px] shrink-0"
              >
                <motion.div style={{ x: phoneX, y: phoneY }}>
                  <div className="rounded-[14px] border-2 border-chalk/40 bg-ink p-2.5">
                    <div className="relative h-[232px] overflow-hidden rounded-[8px] border border-chalk/15 bg-panel p-3">
                      <div data-hero-screen className="flex h-full flex-col">
                        <span className="font-code text-14 text-haze">KELIRI</span>
                        <div
                          className="mt-3 h-20 rounded-[8px] border border-chalk/15 bg-ink/70"
                          aria-hidden="true"
                        />
                        <div className="mt-2 h-2 w-3/4 rounded-[2px] bg-chalk/25" aria-hidden="true" />
                        <div className="mt-1.5 h-2 w-1/2 rounded-[2px] bg-chalk/15" aria-hidden="true" />
                        <button
                          ref={tapButtonRef}
                          type="button"
                          onClick={replay}
                          aria-label="Load nearby ads — replay the Keliri request illustration"
                          className="absolute inset-x-3 bottom-3 rounded-[4px] bg-signal px-3 py-2.5 text-14 font-semibold text-ink"
                        >
                          Load nearby ads
                        </button>
                        <span
                          data-finger-ring
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-5 left-1/2 h-8 w-8 -translate-x-1/2 rounded-full border-2 border-signal opacity-0"
                        />
                      </div>

                      <div className="pointer-events-none absolute inset-0 flex flex-col bg-ink/95 p-3" data-hero-loaded>
                        <span
                          data-hero-ok
                          className="font-code text-14 text-ok opacity-0"
                        >
                          200 OK
                        </span>
                        <div className="mt-2 flex flex-1 flex-col gap-2">
                          {["Nearby ad · Bengaluru", "Publisher feed", "Admin portal"].map(
                            (label) => (
                              <div
                                key={label}
                                data-ad-card
                                className="rounded-[8px] border border-chalk/20 bg-panel p-2 text-14 text-chalk"
                                style={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
                              >
                                {label}
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                data-hero-paths
              >
                {STACK_NODES.map((node) => (
                  <path
                    key={node.label}
                    data-hop-path
                    d=""
                    fill="none"
                    stroke="rgba(237,240,255,0.22)"
                    strokeWidth="1.25"
                  />
                ))}
                <g ref={packetsRef} opacity="0">
                  <line
                    ref={tailRef}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="0"
                    stroke="#FFB224"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="0" cy="0" r="5" fill="#FFB224" />
                </g>
              </svg>

              <motion.ol
                style={{ x: nodesX, y: nodesY }}
                data-hero-nodes
                className="order-3 z-10 flex w-full flex-col gap-2 md:w-[180px] md:shrink-0"
              >
                {STACK_NODES.map((node) => (
                  <li
                    key={node.label}
                    data-hero-node
                    style={{ borderColor: "rgba(237,240,255,0.22)" }}
                    className="border bg-ink/85 px-3 py-2.5"
                  >
                    <span className="block text-14 font-semibold text-chalk">
                      {node.label}
                    </span>
                    <span
                      data-node-route
                      className="mt-1 block font-code text-14 text-signal opacity-0"
                    >
                      {node.route}
                    </span>
                    {node.label === "Amazon S3" && (
                      <span
                        data-s3-tile
                        aria-hidden="true"
                        className="mt-2 block h-6 w-10 rounded-[4px] border border-ok bg-ok/20 opacity-0"
                      />
                    )}
                  </li>
                ))}
              </motion.ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
