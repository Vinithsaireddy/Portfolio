"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS, CONTACT_EMAIL } from "@/lib/data";
import { CSS_EASE_ARRIVE, CSS_EASE_MOVE, LAYOUT_SPRING } from "@/lib/motion";

interface ActiveInfo {
  label: string;
  color: string;
}

const DEFAULT_ACTIVE: ActiveInfo = { label: "Home", color: "#FFB224" };

export function Nav() {
  const [docked, setDocked] = useState(false);
  const [linksVisible, setLinksVisible] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState<ActiveInfo>(DEFAULT_ACTIVE);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuOrigin, setMenuOrigin] = useState({ x: 90, y: 44 });

  const scrollProgress = useMotionValue(0);
  const pathLength = useTransform(scrollProgress, (v) => Math.max(0.02, v));
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const morphTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let wasDocked = false;
    const update = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.set(docHeight > 0 ? Math.min(1, y / docHeight) : 0);

      const nextDocked = y > 120;
      if (nextDocked !== wasDocked) {
        wasDocked = nextDocked;
        if (morphTimer.current) clearTimeout(morphTimer.current);
        if (nextDocked) {
          // Links fade out in 0.12s before the width shrinks.
          setLinksVisible(false);
          setExpanded(false);
          morphTimer.current = setTimeout(() => setDocked(true), 120);
        } else {
          setDocked(false);
          setExpanded(false);
          morphTimer.current = setTimeout(() => setLinksVisible(true), 120);
        }
      }

      // Active section / current project stage color.
      const sections = document.querySelectorAll<HTMLElement>("[data-nav-section]");
      let current: ActiveInfo = DEFAULT_ACTIVE;
      let bestDistance = Infinity;
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const distance = Math.abs(rect.top - 140);
        if (rect.top < window.innerHeight * 0.75 && distance < bestDistance) {
          bestDistance = distance;
          current = {
            label: section.dataset.navLabel || DEFAULT_ACTIVE.label,
            color: section.dataset.navColor || DEFAULT_ACTIVE.color,
          };
        }
      });
      setActive((prev) =>
        prev.label === current.label && prev.color === current.color
          ? prev
          : current,
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      if (morphTimer.current) clearTimeout(morphTimer.current);
    };
  }, [scrollProgress]);

  const scheduleClose = useCallback(() => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setExpanded(false), 400);
  }, []);

  const cancelClose = useCallback(() => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key === "Tab" && menuRef.current) {
        const focusables = menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openMobileMenu = () => {
    const rect = menuButtonRef.current?.getBoundingClientRect();
    if (rect) {
      setMenuOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    }
    setMenuOpen(true);
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center">
        <motion.div
          layout
          transition={LAYOUT_SPRING}
          onMouseEnter={() => {
            if (docked) {
              cancelClose();
              setExpanded(true);
            }
          }}
          onMouseLeave={() => {
            if (docked) scheduleClose();
          }}
          onFocus={() => {
            if (docked) {
              cancelClose();
              setExpanded(true);
            }
          }}
          onBlur={(event) => {
            if (docked && !event.currentTarget.contains(event.relatedTarget as Node)) {
              scheduleClose();
            }
          }}
          className={`pointer-events-auto flex items-center ${
            docked
              ? "mt-4 h-14 rounded-[16px] border border-chalk/15 bg-[#161C4C]/[0.92] px-3 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-md"
              : "h-16 w-full border-b border-chalk/15 bg-ink px-6 md:px-8"
          }`}
        >
          {!docked ? (
            <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4">
              <Link
                href="#top"
                className="font-display text-[22px] leading-none tracking-tight text-chalk"
              >
                VINITH SAI REDDY
              </Link>

              <AnimatePresence>
                {linksVisible && (
                  <motion.nav
                    aria-label="Primary"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    className="hidden items-center gap-6 lg:flex"
                  >
                    {NAV_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="text-14 text-haze hover:text-chalk"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </motion.nav>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2">
                <a
                  href="/vini_resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[4px] bg-signal px-4 py-2 text-14 font-semibold text-ink"
                >
                  Resume
                </a>
                <button
                  ref={menuButtonRef}
                  type="button"
                  aria-label="Open menu"
                  aria-expanded={menuOpen}
                  onClick={openMobileMenu}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-chalk/20 text-chalk lg:hidden"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <motion.div
              layout
              transition={LAYOUT_SPRING}
              className="flex items-center gap-3 whitespace-nowrap"
            >
              <Link
                href="#top"
                className="font-display text-[22px] leading-none tracking-tight text-chalk"
                aria-label="Vinith Sai Reddy — home"
              >
                VSR
              </Link>

              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: active.color }}
              />

              <div className="relative h-6 min-w-[92px] overflow-hidden sm:min-w-[140px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={active.label}
                    initial={{ y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -14, opacity: 0 }}
                    transition={{ duration: 0.3, ease: CSS_EASE_ARRIVE }}
                    className="absolute inset-0 flex items-center text-14 font-medium text-chalk"
                  >
                    {active.label}
                  </motion.span>
                </AnimatePresence>
              </div>

              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                className="-rotate-90 shrink-0"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  fill="none"
                  stroke="rgba(237,240,255,0.2)"
                  strokeWidth="2"
                />
                <motion.circle
                  cx="12"
                  cy="12"
                  r="9"
                  fill="none"
                  stroke={active.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{ pathLength }}
                />
              </svg>

              <AnimatePresence>
                {expanded && (
                  <motion.nav
                    aria-label="Dock"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.18 } }}
                    className="hidden items-center gap-4 border-l border-chalk/15 pl-3 md:flex"
                  >
                    {NAV_LINKS.map((item, index) => (
                      <motion.span
                        key={item.href}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: index * 0.03,
                          ease: CSS_EASE_ARRIVE,
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setExpanded(false)}
                          className="text-14 text-haze hover:text-chalk"
                        >
                          {item.label}
                        </Link>
                      </motion.span>
                    ))}
                  </motion.nav>
                )}
              </AnimatePresence>

              <a
                href="/vini_resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[4px] bg-signal px-3.5 py-2 text-14 font-semibold text-ink"
              >
                Resume
              </a>

              <button
                ref={menuButtonRef}
                type="button"
                aria-label="Open menu"
                aria-expanded={menuOpen}
                onClick={openMobileMenu}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-chalk/20 text-chalk md:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            initial={{
              clipPath: `circle(0% at ${menuOrigin.x}px ${menuOrigin.y}px)`,
            }}
            animate={{
              clipPath: `circle(150% at ${menuOrigin.x}px ${menuOrigin.y}px)`,
            }}
            exit={{
              clipPath: `circle(0% at ${menuOrigin.x}px ${menuOrigin.y}px)`,
            }}
            transition={{ duration: 0.6, ease: CSS_EASE_MOVE }}
            className="fixed inset-0 z-[60] flex flex-col justify-between bg-ink px-6 pt-24 pb-10"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-3">
              {NAV_LINKS.map((item, index) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.1 + index * 0.06,
                    ease: CSS_EASE_ARRIVE,
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="font-display text-[clamp(2rem,9vw,3.5rem)] leading-tight text-chalk"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="flex flex-col gap-4 border-t border-chalk/15 pt-6">
              <a
                href="/vini_resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="inline-flex w-fit rounded-[4px] bg-signal px-5 py-3 text-14 font-semibold text-ink"
              >
                Resume
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-code text-14 text-haze"
              >
                {CONTACT_EMAIL}
              </a>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => {
                  setMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-chalk/20 text-chalk"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
