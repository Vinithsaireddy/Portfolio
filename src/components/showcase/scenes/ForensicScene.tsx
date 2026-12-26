"use client";

import { StepScene } from "../StepScene";

const C = "#5CC8FF";
// A drawn example: the balloon has been pasted into the landscape.
function Photo({ children, map }: { children?: React.ReactNode; map?: boolean }) {
  return (
    <svg viewBox="0 0 400 230" className="min-h-0 w-full flex-1" role="img" aria-label="Example picture with a pasted balloon">
      <rect width="400" height="230" rx="10" fill={map ? "#0C1033" : "#2B4A7A"} />
      <path d="M0 170 L90 90 L170 165 L250 105 L400 185 V230 H0 Z" fill={map ? "none" : "#1E3358"} stroke={map ? "#3D4A80" : "none"} />
      <path d="M0 195 Q200 165 400 200 V230 H0 Z" fill={map ? "none" : "#2F6B55"} stroke={map ? "#3D4A80" : "none"} />
      <g fill={map ? "none" : "#FF8A65"} stroke={map ? "#3D4A80" : "none"}>
        <ellipse cx="290" cy="65" rx="30" ry="36" />
        <rect x="282" y="108" width="16" height="12" />
      </g>
      {children}
    </svg>
  );
}
const noise = Array.from({ length: 70 }, (_, i) => ({ x: (i * 67) % 390, y: (i * 41) % 220 }))
  .filter((p) => !(p.x > 250 && p.x < 330 && p.y < 125));
const patch = Array.from({ length: 36 }, (_, i) => ({ x: 265 + (i % 6) * 10, y: 37 + Math.floor(i / 6) * 11 }));

export function ForensicScene() {
  return (
    <StepScene
      color={C}
      steps={[
        {
          title: "Upload the media",
          note: "Example case: one object here was pasted in. Can you prove it?",
          view: <Photo><rect data-in="fade" x="6" y="6" width="388" height="218" rx="8" fill="none" stroke={C} strokeDasharray="8 6" /></Photo>,
        },
        {
          title: "Extract features with OpenCV",
          note: "Edges and grain are pulled out. The pasted area has a different grain.",
          view: (
            <Photo map>
              {noise.map((p, i) => <circle key={i} data-in="fade" cx={p.x + 5} cy={p.y + 5} r="1.6" fill="#A3ABD6" />)}
              {patch.map((p, i) => <rect key={i} data-in="fade" x={p.x} y={p.y} width="4" height="4" fill="#FFB224" />)}
            </Photo>
          ),
        },
        {
          title: "Deep learning checks each region",
          note: "Regions that don't match the rest of the image light up.",
          view: (
            <Photo>
              {Array.from({ length: 40 }, (_, i) => {
                const x = (i % 8) * 50, y = Math.floor(i / 8) * 46;
                const odd = x >= 250 && x < 350 && y < 138;
                return <rect key={i} data-in="fade" x={x + 1} y={y + 1} width="48" height="44" fill={odd ? "#FF4D5E" : "none"} fillOpacity=".55" stroke={C} strokeOpacity=".5" />;
              })}
            </Photo>
          ),
        },
        {
          title: "Forensics report",
          note: "The verdict is shown with the evidence behind it.",
          view: (
            <>
              <Photo>
                <rect data-in="draw" pathLength={1} strokeDasharray="1" x="252" y="22" width="76" height="106" fill="none" stroke="#FF4D5E" strokeWidth="3" />
              </Photo>
              <p data-in="up" className="rounded-[6px] bg-[#FF4D5E] px-3 py-1.5 text-14 font-semibold text-ink">Likely edited (example)</p>
              {["Grain differs from the background", "Hard boundary around the object"].map((t) => (
                <p key={t} data-in="left" className="rounded-[6px] border border-chalk/20 bg-ink px-3 py-1.5 text-[13px] text-chalk">{t}</p>
              ))}
            </>
          ),
        },
      ]}
    />
  );
}
