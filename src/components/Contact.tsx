"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { gsap, useGSAP, registerGsap } from "@/lib/gsap";
import { EASE_ARRIVE, EASE_MOVE } from "@/lib/motion";
import { CONTACT_EMAIL, SOCIALS } from "@/lib/data";

type Status = "idle" | "sending" | "sent" | "error";

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const packetTlRef = useRef<gsap.core.Timeline | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const sendPacket = async () => {
    // Let React commit the destination node before measuring positions.
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    const section = sectionRef.current;
    if (!section) return;
    const button = section.querySelector<HTMLElement>("[data-contact-button]");
    const node = section.querySelector<HTMLElement>("[data-contact-node]");
    const packet = section.querySelector<HTMLElement>("[data-contact-packet]");
    if (!button || !node || !packet) return Promise.resolve();
    const from = button.getBoundingClientRect();
    const to = node.getBoundingClientRect();
    const parent = packet.parentElement?.getBoundingClientRect();
    const startX = from.left + from.width / 2 - (parent?.left ?? 0) - 6;
    const startY = from.top + from.height / 2 - (parent?.top ?? 0) - 6;
    const endX = to.left + to.width / 2 - (parent?.left ?? 0) - 6;
    const endY = to.top + to.height / 2 - (parent?.top ?? 0) - 6;

    return new Promise<void>((resolve) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        resolve();
        return;
      }
      packetTlRef.current?.kill();
      packetTlRef.current = gsap
        .timeline({ onComplete: resolve })
        .set(packet, { opacity: 1, x: startX, y: startY, scale: 1 })
        .to(packet, { x: endX, y: endY, duration: 0.65, ease: EASE_MOVE })
        .to(button, { opacity: 0.45, duration: 0.18 }, 0);
    });
  };

  const returnPacket = () => {
    const section = sectionRef.current;
    const button = section?.querySelector<HTMLElement>("[data-contact-button]");
    const packet = section?.querySelector<HTMLElement>("[data-contact-packet]");
    if (!button || !packet || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    packetTlRef.current?.kill();
    const from = button.getBoundingClientRect();
    const parent = packet.parentElement?.getBoundingClientRect();
    const startX = from.left + from.width / 2 - (parent?.left ?? 0) - 6;
    const startY = from.top + from.height / 2 - (parent?.top ?? 0) - 6;
    packetTlRef.current = gsap
      .timeline()
      .to(packet, { x: startX, y: startY, duration: 0.55, ease: EASE_MOVE })
      .to(packet, { opacity: 0, duration: 0.18 })
      .to(button, { opacity: 1, duration: 0.18 }, 0);
  };

  useGSAP(
    () => {
      registerGsap();
      const section = sectionRef.current;
      if (!section) return;
      const check = section.querySelector<SVGPathElement>("[data-contact-check]");
      if (!check) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(check, { drawSVG: "0% 100%" });
        return;
      }
      gsap.fromTo(
        check,
        { drawSVG: "0% 0%" },
        { drawSVG: "0% 100%", duration: 0.5, ease: EASE_ARRIVE },
      );
    },
    { dependencies: [status], scope: sectionRef, revertOnUpdate: false },
  );

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = formRef.current;
    if (!form || status === "sending") return;
    const data = new FormData(form);
    setStatus("sending");

    await sendPacket();

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      if (!response.ok) throw new Error("Send failed");
      form.reset();
      setStatus("sent");
    } catch {
      returnPacket();
      setStatus("error");
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-nav-section
      data-nav-label="Contact"
      data-nav-color="#FFB224"
      className="rule section-space"
      aria-labelledby="contact-heading"
    >
      <div className="shell">
        <h2
          id="contact-heading"
          className="font-display text-section leading-[1.05] text-chalk"
        >
          Have a project in mind? Let&apos;s talk.
        </h2>
        <p className="prose-measure mt-5 flex items-center gap-2 text-22 text-haze">
          <Clock className="h-5 w-5 shrink-0 text-signal" aria-hidden="true" />
          Open to internships now and full-time roles from 2027.
        </p>

        <div className="relative mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <form
              ref={formRef}
              onSubmit={onSubmit}
              className="flex flex-col gap-6"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-14 text-haze">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    className="mt-2 w-full border-b border-chalk/30 bg-transparent pb-2.5 text-17 text-chalk placeholder:text-haze/60"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-14 text-haze">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="your@email.com"
                    className="mt-2 w-full border-b border-chalk/30 bg-transparent pb-2.5 text-17 text-chalk placeholder:text-haze/60"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-14 text-haze">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  placeholder="Tell me about your project, role, or just say hi..."
                  className="mt-2 w-full resize-y border-b border-chalk/30 bg-transparent pb-2.5 text-17 text-chalk placeholder:text-haze/60"
                />
              </div>

              {/* Honeypot — hidden from humans and assistive tech */}
              <div aria-hidden="true" className="hidden">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  data-contact-button
                  disabled={status === "sending"}
                  className="inline-flex items-center gap-2 rounded-[4px] bg-signal px-6 py-3.5 text-17 font-semibold text-ink disabled:opacity-70"
                >
                  {status === "sending" ? "Sending..." : "Send Message"}
                </button>
                {status === "sent" && (
                  <svg
                    aria-hidden="true"
                    width="28"
                    height="28"
                    viewBox="0 0 28 28"
                    fill="none"
                    stroke="#4FE0B0"
                    strokeWidth="2.5"
                  >
                    <path data-contact-check d="M 5 15 L 11 21 L 23 7" />
                  </svg>
                )}
              </div>

              <p aria-live="polite" className="font-code text-14 text-haze">
                {status === "sent" && "Message sent — I'll reply within 24 hours."}
                {status === "error" && (
                  <>
                    Could not send. Email me at{" "}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="text-signal underline"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </>
                )}
              </p>
            </form>

            {/* Packet travelling from the button to the Vinith node */}
            <span
              data-contact-packet
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-20 h-3 w-3 rounded-full bg-signal opacity-0"
            />
          </div>

          <div className="lg:col-span-5">
            <p className="font-code text-14 uppercase tracking-wider text-haze">
              Or reach me directly
            </p>
            <ul className="mt-5 flex flex-col">
              {SOCIALS.map((social) => (
                <li key={social.name} className="border-b border-chalk/15">
                  <Link
                    href={social.href}
                    target={social.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      social.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="flex items-center justify-between gap-4 py-4 text-17 text-chalk hover:text-signal"
                  >
                    <span className="font-medium">{social.name}</span>
                    <span className="flex items-center gap-2 font-code text-14 text-haze">
                      {social.handle}
                      <ArrowUpRight
                        className="h-4 w-4 text-signal"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Destination node — only visible while a message is sending */}
            {status === "sending" && (
              <div
                data-contact-node
                className="mt-10 flex items-center gap-4 border border-signal bg-panel/60 p-5"
              >
                <span className="font-display text-[30px] leading-none text-chalk">
                  Vinith
                </span>
                <span className="font-code text-14 text-haze">
                  {CONTACT_EMAIL}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
