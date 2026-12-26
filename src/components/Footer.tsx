import Link from "next/link";
import { SOCIALS, CONTACT_EMAIL } from "@/lib/data";

export function Footer() {
  return (
    <footer className="rule bg-ink pt-16 pb-10">
      <div className="shell">
        <p className="font-display text-[clamp(3.5rem,11vw,10rem)] leading-[0.9] tracking-tight text-chalk">
          VINITH SAI REDDY
        </p>
        <div className="mt-10 flex flex-col gap-6 border-t border-chalk/15 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-code text-14 text-haze">
            © {new Date().getFullYear()} Vinith Sai Reddy · Bengaluru / Remote
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {SOCIALS.map((social) => (
              <Link
                key={social.name}
                href={social.href}
                target={social.href.startsWith("http") ? "_blank" : undefined}
                rel={
                  social.href.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                className="text-14 text-haze hover:text-signal"
              >
                {social.name}
              </Link>
            ))}
          </div>
          <p className="font-code text-14 text-haze">
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-signal">
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
