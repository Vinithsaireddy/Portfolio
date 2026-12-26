"use client";

import { StepScene } from "../StepScene";

const C = "#FF6B7A";
// Sample patient, not real data.
const ROWS = [["Age", "58 years", 62], ["Resting blood pressure", "150 mm Hg", 70], ["Cholesterol", "260 mg/dL", 66], ["Max heart rate", "120 bpm", 36]] as const;
const card = "rounded-[8px] border border-chalk/20 bg-ink px-3 py-2";

export function HeartScene() {
  return (
    <StepScene
      color={C}
      steps={[
        {
          title: "Clinical readings go in",
          note: "A sample patient record, made up for this demo.",
          view: (
            <>
              <svg viewBox="0 0 400 60" className="w-full" aria-hidden="true">
                <path data-in="draw" pathLength={1} strokeDasharray="1" d="M0 35H80L95 35L105 10L118 55L130 35H210L225 35L235 10L248 55L260 35H400" fill="none" stroke={C} strokeWidth="2.5" />
              </svg>
              {ROWS.map(([k, v]) => (
                <p key={k} data-in="left" className={`${card} flex justify-between text-14 text-haze`}><span>{k}</span><span className="font-code text-chalk">{v}</span></p>
              ))}
            </>
          ),
        },
        {
          title: "Preprocessing",
          note: "Different units are rescaled so they can be compared.",
          view: (
            <>
              {ROWS.map(([k, v, w]) => (
                <div key={k} className={card}>
                  <p className="flex justify-between text-[13px] text-haze"><span>{k}</span><span className="font-code">{v} → {(w / 100).toFixed(2)}</span></p>
                  <div className="mt-1.5 h-2 rounded-full bg-chalk/10"><span data-in="grow" className="block h-full rounded-full" style={{ width: `${w}%`, background: C }} /></div>
                </div>
              ))}
            </>
          ),
        },
        {
          title: "The model weighs them together",
          note: "A Scikit-learn model combines all the readings into one score.",
          view: (
            <svg viewBox="0 0 400 260" className="min-h-0 w-full flex-1" role="img" aria-label="Four readings feeding one model">
              {ROWS.map(([k], i) => (
                <g key={k}>
                  <path data-in="draw" pathLength={1} strokeDasharray="1" d={`M160 ${35 + i * 63} C220 ${35 + i * 63} 220 130 285 130`} fill="none" stroke={C} strokeWidth={[2, 5, 4, 3][i]} />
                  <rect x="4" y={17 + i * 63} width="156" height="36" rx="6" fill="#0C1033" stroke="#4A5487" />
                  <text x="14" y={40 + i * 63} fontSize="13" fill="#EDF0FF">{k.replace("Resting blood", "Blood")}</text>
                </g>
              ))}
              <g data-in="fade"><circle cx="335" cy="130" r="50" fill="#161C4C" stroke={C} strokeWidth="3" /><text x="335" y="135" textAnchor="middle" fontSize="15" fill="#EDF0FF">Model</text></g>
            </svg>
          ),
        },
        {
          title: "Prediction",
          note: "The output is one of two classes, for early screening.",
          view: (
            <>
              <p data-in="up" className={`${card} text-center text-14 text-haze`}>Lower likelihood of heart disease</p>
              <p data-in="up" className="rounded-[8px] border-2 p-4 text-center text-[17px] font-semibold text-chalk" style={{ borderColor: C, background: `${C}22` }}>Higher likelihood: see a doctor<span className="block text-[13px] font-normal text-haze">Example output for the sample patient</span></p>
              <p data-in="fade" className="text-center text-[13px] text-haze">A learning project, not a medical tool.</p>
            </>
          ),
        },
      ]}
    />
  );
}
