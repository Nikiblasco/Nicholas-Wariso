/**
 * MOCK data for the live demo. Generated deterministically in the browser.
 * It is NOT connected to, or derived from, any real client data.
 */
import { mulberry32 } from '@/components/living-data/scene';

export const ROOMS_TOTAL = 42;

export const ROOM_TYPES = [
  { key: 'standard', rooms: 18, rate: 0.86 },
  { key: 'deluxe', rooms: 13, rate: 1.04 },
  { key: 'suite', rooms: 6, rate: 1.58 },
  { key: 'family', rooms: 5, rate: 1.22 },
] as const;

export type RoomKey = (typeof ROOM_TYPES)[number]['key'];

export type Day = {
  date: Date;
  roomsSold: number;
  adr: number;
  revenue: number;
  bookings: number;
};

export function generateDays(count = 180, seed = 2024): Day[] {
  const rnd = mulberry32(seed);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const days: Day[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dow = date.getDay();
    const weekend = dow === 5 || dow === 6 ? 1 : 0;
    const season = Math.sin(((count - i) / 365) * Math.PI * 2 + 2.5) * 0.08;
    const trend = ((count - i) / count) * 0.14;
    const occ = Math.min(0.98, Math.max(0.38, 0.6 + weekend * 0.16 + season + trend + (rnd() - 0.5) * 0.14));
    const roomsSold = Math.round(occ * ROOMS_TOTAL);
    const adr = 172 + weekend * 28 + season * 120 + trend * 140 + (rnd() - 0.5) * 18;
    days.push({
      date,
      roomsSold,
      adr,
      revenue: roomsSold * adr,
      bookings: Math.max(1, Math.round((roomsSold / 2.4) * (0.8 + rnd() * 0.4))),
    });
  }
  return days;
}

export type Summary = {
  revenue: number;
  occupancy: number; // 0..1
  adr: number;
  bookings: number;
};

function summarise(days: Day[]): Summary {
  const sold = days.reduce((s, d) => s + d.roomsSold, 0);
  const revenue = days.reduce((s, d) => s + d.revenue, 0);
  return {
    revenue,
    occupancy: sold / (days.length * ROOMS_TOTAL),
    adr: sold ? revenue / sold : 0,
    bookings: days.reduce((s, d) => s + d.bookings, 0),
  };
}

export function rangeData(all: Day[], n: number) {
  const current = all.slice(-n);
  const previous = all.slice(-2 * n, -n);
  const now = summarise(current);
  const prev = summarise(previous);
  const delta = (a: number, b: number) => (b ? (a - b) / b : 0);

  // Revenue by room type: share of rooms sold weighted by relative rate
  const weights = ROOM_TYPES.map((r) => r.rooms * r.rate);
  const total = weights.reduce((a, b) => a + b, 0);
  const rnd = mulberry32(n * 13);
  const byRoom = ROOM_TYPES.map((r, i) => ({
    key: r.key as RoomKey,
    revenue: now.revenue * (weights[i] / total) * (0.94 + rnd() * 0.12),
  }));

  return {
    days: current,
    now,
    deltas: {
      revenue: delta(now.revenue, prev.revenue),
      occupancy: now.occupancy - prev.occupancy, // percentage points
      adr: delta(now.adr, prev.adr),
      bookings: delta(now.bookings, prev.bookings),
    },
    byRoom,
  };
}

/** Linear resample to a fixed number of samples so the line can morph between ranges. */
export function resample(values: number[], samples: number) {
  const out = new Array<number>(samples);
  for (let i = 0; i < samples; i++) {
    const t = (i / (samples - 1)) * (values.length - 1);
    const a = Math.floor(t);
    const b = Math.min(values.length - 1, a + 1);
    out[i] = values[a] + (values[b] - values[a]) * (t - a);
  }
  return out;
}

export function niceMax(v: number) {
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / exp;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * exp;
}
