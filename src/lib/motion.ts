// Shared motion values for GSAP and Motion.
export const EASE_ARRIVE = "expo.out";
export const EASE_MOVE = "power4.inOut";

export const CSS_EASE_ARRIVE = [0.16, 1, 0.3, 1] as const;
export const CSS_EASE_MOVE = [0.76, 0, 0.24, 1] as const;

export const FAST = 0.18;
export const SWAP = 0.45;
export const REVEAL = 0.9;
export const LAYOUT_SPRING = { stiffness: 320, damping: 32 } as const;
export const POINTER_SPRING = { stiffness: 120, damping: 20 } as const;

export const STAGE_COLORS = {
  keliri: "#FF7A1A",
  shopchipzo: "#4FE0B0",
  forensic: "#5CC8FF",
  leaf: "#9BE15D",
  docquery: "#B7A1FF",
  heart: "#FF6B7A",
} as const;
