import type { Framing } from "./valley";

/** Cameras for the valley. Wide screens put the summit right of the headline; tall ones centre it lower down. */
export const VIEWS = {
  hero: (a: number): Framing => a > 1.15
    ? { eye: [-6, 5.4, 47], at: [4, 8.6, -20], fov: 0.78, shiftX: -0.02, shiftY: 0.06 }
    : { eye: [2, 5.6, 47], at: [9, 9, -24], fov: 0.95, shiftX: 0, shiftY: 0.34 },
  /** a calm strip for page headers */
  strip: (): Framing => ({ eye: [-10, 7.5, 44], at: [2, 6.5, -20], fov: 0.36, shiftX: -0.2, shiftY: 0 }),
  /** tall panel beside the sign-in form */
  panel: (): Framing => ({ eye: [3, 4.6, 44], at: [8, 10, -28], fov: 0.86, shiftX: 0, shiftY: 0.1 }),
} as const;
export type ViewName = keyof typeof VIEWS;
