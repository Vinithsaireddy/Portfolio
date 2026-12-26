import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center bg-ink">
      <div className="shell section-space">
        <p className="font-code text-14 text-signal">404 / route not found</p>
        <h1 className="font-display mt-4 text-[clamp(3rem,10vw,6.75rem)] leading-[0.95] tracking-tight text-chalk">
          No response here.
        </h1>
        <p className="prose-measure mt-6 text-17 text-haze">
          The page you requested is not part of this stack.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center rounded-[4px] bg-signal px-5 py-3 text-14 font-semibold text-ink"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
