"use client";

import { StepScene } from "../StepScene";

const C = "#9BE15D";
function Leaf({ children, crop }: { children?: React.ReactNode; crop?: boolean }) {
  return (
    <svg viewBox={crop ? "150 55 110 100" : "0 0 400 240"} className="min-h-0 w-full flex-1" role="img" aria-label="Drawing of a tomato leaf with spots">
      <path d="M40 130 C90 30 240 10 360 115 C260 230 120 225 40 130 Z" fill="#3F7D3A" />
      <path d="M20 135 Q180 130 360 115 M120 132 L175 70 M200 128 L265 70 M130 132 L190 195 M220 126 L285 180" fill="none" stroke="#8CC97B" strokeWidth="2" />
      {[[190, 95, 20], [222, 118, 13], [178, 132, 9]].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r * 1.35} fill="#D9C74A" opacity=".7" />
          <circle cx={x} cy={y} r={r} fill="#7A4A22" />
          <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke="#3D2412" strokeWidth="2" />
        </g>
      ))}
      {children}
    </svg>
  );
}
const CLASSES = [["Early blight", 88], ["Late blight", 26], ["Healthy", 8]] as const;

export function LeafScene() {
  return (
    <StepScene
      color={C}
      steps={[
        {
          title: "A photo of a leaf",
          note: "Example: a tomato leaf with brown ringed spots.",
          view: <Leaf />,
        },
        {
          title: "YOLOv8 finds the sick region",
          note: "It boxes the damaged area so the background is ignored.",
          view: (
            <Leaf>
              <rect data-in="draw" pathLength={1} strokeDasharray="1" x="152" y="62" width="102" height="86" fill="none" stroke="#FFB224" strokeWidth="4" />
              <g data-in="up"><rect x="152" y="40" width="112" height="20" fill="#FFB224" /><text x="158" y="54" fontSize="13" fill="#0C1033">disease region</text></g>
            </Leaf>
          ),
        },
        {
          title: "Two networks study the crop",
          note: "DenseNet121 and EfficientNet-B0 each learn their own patterns.",
          view: (
            <>
              <div className="mx-auto flex h-[38%] w-1/2"><Leaf crop /></div>
              <div className="grid grid-cols-2 gap-3">
                {["DenseNet121", "EfficientNet-B0"].map((name, m) => (
                  <div key={name} className="rounded-[8px] border border-chalk/20 bg-ink p-2">
                    <p className="mb-2 font-code text-[13px] text-chalk">{name}</p>
                    <div className="grid grid-cols-6 gap-1">
                      {Array.from({ length: 18 }, (_, i) => (
                        <span key={i} data-in="fade" className="h-4 rounded-[2px]" style={{ background: C, filter: `brightness(${0.35 + ((i * (m ? 7 : 5)) % 9) / 12})` }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ),
        },
        {
          title: "The ensemble decides",
          note: "Both opinions are combined into one diagnosis.",
          view: (
            <>
              {CLASSES.map(([name, width]) => (
                <div key={name}>
                  <p className="text-14 text-chalk">{name}</p>
                  <div className="h-4 rounded-[4px] bg-ink"><span data-in="grow" className="block h-full rounded-[4px]" style={{ width: `${width}%`, background: width > 50 ? C : "#4A5487" }} /></div>
                </div>
              ))}
              <p data-in="up" className="mt-2 rounded-[8px] border-2 p-3 text-center text-[17px] font-semibold text-chalk" style={{ borderColor: C }}>Result: Tomato early blight</p>
              <p className="text-center text-[13px] text-haze">Bar lengths are illustrative.</p>
            </>
          ),
        },
      ]}
    />
  );
}
