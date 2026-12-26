import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GitHubChart, type ContributionDay } from "./GitHubChart";
import { LearningRows } from "./LearningRows";

const PROFILE_URL = "https://github.com/Vinithsaireddy";

async function fetchContributions(): Promise<ContributionDay[] | null> {
  try {
    const response = await fetch(
      "https://github-contributions-api.jogruber.de/v4/Vinithsaireddy",
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      contributions?: ContributionDay[];
    };
    if (!Array.isArray(data.contributions) || data.contributions.length < 300)
      return null;
    // API returns newest first; take roughly one year and sort chronologically.
    return data.contributions.slice(0, 371).reverse();
  } catch {
    return null;
  }
}

export async function Learning() {
  const contributions = await fetchContributions();

  return (
    <section
      id="learning"
      data-nav-section
      data-nav-label="Currently learning"
      data-nav-color="#FFB224"
      className="rule section-space"
      aria-labelledby="learning-heading"
    >
      <div className="shell">
        <h2
          id="learning-heading"
          className="font-display text-section leading-[1.05] text-chalk"
        >
          Currently learning
        </h2>
        <LearningRows />

        {contributions && (
          <div className="mt-12 border border-chalk/15 bg-panel/40 p-6">
            <p className="font-code text-14 uppercase tracking-wider text-haze">
              GitHub Activity
            </p>
            <div className="mt-5">
              <GitHubChart days={contributions} />
            </div>
            <Link
              href={PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-code mt-4 inline-flex items-center gap-1.5 text-14 text-haze hover:text-signal"
            >
              @Vinithsaireddy on GitHub
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
        {!contributions && (
          <Link
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-code mt-10 inline-flex items-center gap-1.5 text-14 text-haze hover:text-signal"
          >
            @Vinithsaireddy on GitHub
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
