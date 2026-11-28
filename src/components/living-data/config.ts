/**
 * Tuning knobs for the living-data background.
 * Pass any subset to <LivingData config={{ ... }} /> or edit the defaults here.
 */
export type LivingDataConfig = {
  /** Spotlight radius in CSS pixels */
  spotlightRadius: number;
  /** 1 = default amount of charts/points. 0.5 = half, 1.5 = more. */
  density: number;
  /** 1 = default drift speed */
  speed: number;
  /** Opacity of the field at rest, outside the spotlight (0–1). Spec: 0.05–0.08 */
  baseOpacity: number;
  /** Peak opacity inside the spotlight (0–1) */
  spotlightOpacity: number;
  /** How quickly the spotlight catches up with the cursor (0–1, lower = softer) */
  follow: number;
  /** How strongly data near the cursor reacts (0 = not at all) */
  reactivity: number;
  /** Multiplier applied when the hero is not in view, so the rest of the page stays calm */
  subtleFactor: number;
  /** Cap on devicePixelRatio, to protect fill-rate on very dense screens */
  maxDpr: number;
};

export const DEFAULT_CONFIG: LivingDataConfig = {
  spotlightRadius: 250,
  density: 1,
  speed: 1,
  baseOpacity: 0.065,
  spotlightOpacity: 1,
  follow: 0.12,
  reactivity: 1,
  subtleFactor: 0.45,
  maxDpr: 2,
};

/** Lighter settings used automatically on touch devices */
export const TOUCH_OVERRIDES: Partial<LivingDataConfig> = {
  density: 0.6,
  spotlightRadius: 190,
  reactivity: 0.6,
  spotlightOpacity: 0.6,
  maxDpr: 1.5,
};

export const LABELS = [
  'RevPAR',
  'ADR',
  'occ. {p}%',
  'bookings ↑',
  '+{d}%',
  '−{s}%',
  'pickup +{n}',
  'LOS {l}',
  'direct {p}%',
  'Q{q}',
  'n={k}',
  'avg {d}',
];
