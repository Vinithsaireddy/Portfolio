"use client";

import { StepScene } from "../StepScene";

const C = "#B7A1FF";
// Sample document, so the retrieval can be followed by reading it.
const CHUNKS = [
  "Employees get 18 days of paid leave each year.",
  "The office is open Monday to Friday.",
  "Unused leave up to 5 days carries over to next year.",
  "Laptops must be returned on the last working day.",
  "Leave requests need manager approval 7 days ahead.",
];
const VECTORS = ["0.82  0.11  0.40", "0.05  0.77  0.21", "0.79  0.18  0.52", "0.12  0.33  0.90", "0.74  0.20  0.47"];
const HITS = [0, 2, 4];
const QUESTION = "How does paid leave work?";

const chunk = "rounded-[6px] border border-chalk/20 bg-ink px-2.5 py-1.5 text-[13px] leading-snug text-chalk";
const Ask = () => (
  <p data-in="up" className="self-end rounded-[10px] bg-signal px-3 py-1.5 text-[13px] font-semibold text-ink">{QUESTION}</p>
);

export function DocQueryScene() {
  return (
    <StepScene
      color={C}
      steps={[
        {
          title: "Split the PDF into chunks",
          note: "The text is extracted and cut into small passages.",
          view: (
            <>
              <p className="font-code text-[13px] text-haze">handbook.pdf (sample)</p>
              {CHUNKS.map((t, i) => (
                <p key={t} data-in="left" className={chunk}>
                  <span className="font-code" style={{ color: C }}>#{i + 1} </span>{t}
                </p>
              ))}
            </>
          ),
        },
        {
          title: "Embed and store",
          note: "Each chunk becomes a vector of numbers in a vector database.",
          view: (
            <>
              {CHUNKS.map((t, i) => (
                <div key={t} data-in="up" className="flex items-center gap-2 font-code text-[13px]">
                  <span className="rounded-[4px] border border-chalk/20 px-2 py-1.5 text-chalk">chunk #{i + 1}</span>
                  <span className="text-haze">→</span>
                  <span className="flex-1 rounded-[4px] bg-ink px-2 py-1.5" style={{ color: C }}>[ {VECTORS[i]} … ]</span>
                </div>
              ))}
            </>
          ),
        },
        {
          title: "Retrieve the closest chunks",
          note: "The question is embedded too, then compared with every vector.",
          view: (
            <>
              <Ask />
              {CHUNKS.map((t, i) => {
                const hit = HITS.includes(i);
                return (
                  <div key={t} className={`${chunk} relative ${hit ? "" : "opacity-45"}`}>
                    {hit && <span data-in="grow" className="absolute inset-0 rounded-[6px] border-2" style={{ borderColor: C, background: `${C}22` }} />}
                    <span className="relative">{t}</span>
                  </div>
                );
              })}
            </>
          ),
        },
        {
          title: "Generate an answer with sources",
          note: "The model gets the question plus only those chunks.",
          view: (
            <>
              <Ask />
              <p className="font-code text-[13px] text-haze">Context sent to the model</p>
              {HITS.map((i) => (
                <p key={i} data-in="left" className={chunk}>
                  <span className="font-code" style={{ color: C }}>[{i + 1}] </span>{CHUNKS[i]}
                </p>
              ))}
              <div data-in="up" className="rounded-[10px] border-2 bg-panel p-3 text-14 text-chalk" style={{ borderColor: C }}>
                You get 18 paid days a year [1]. Up to 5 unused days carry over [3]. Ask your manager 7 days ahead [5].
              </div>
            </>
          ),
        },
      ]}
    />
  );
}
