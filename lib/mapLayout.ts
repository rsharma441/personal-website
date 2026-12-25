import { CATEGORIES, INTERESTS, Interest } from '@/constants/interests';

export type ViewId = 'depth-company' | 'substance-company' | 'depth-substance' | 'dance';
export type Point = { x: number; y: number };
export type Side = 'left' | 'right';

type AxisKey = 'e_d' | 'i_c' | 'a_c';

export const AXES: Record<AxisKey, { low: string; high: string }> = {
  e_d: { low: 'Explore', high: 'Depth' },
  i_c: { low: 'Solo', high: 'Collective' },
  a_c: { low: 'Abstract', high: 'Concrete' },
};

export const VIEWS: { id: ViewId; label: string; x?: AxisKey; y?: AxisKey }[] = [
  { id: 'depth-company', label: 'Depth and company', x: 'e_d', y: 'i_c' },
  { id: 'substance-company', label: 'Substance and company', x: 'a_c', y: 'i_c' },
  { id: 'depth-substance', label: 'Depth and substance', x: 'e_d', y: 'a_c' },
  { id: 'dance', label: 'Dance floor' },
];

const PAD_Y = 38;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Stable jitter (±0.35) so equal scores don't sit exactly on top of each other. */
function jitter(name: string, axis: string): number {
  let h = 0;
  const key = name + axis;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return ((h % 700) - 350) / 1000;
}

/** Place every interest by its scores, then nudge shapes apart until none overlap. */
export function plotLayout(x: AxisKey, y: AxisKey, w: number, h: number, size: number): Point[] {
  const padX = w < 600 ? 14 : 40;
  const at = (d: Interest, axis: AxisKey, lo: number, hi: number) => {
    // Scores run 1 to 10, but nothing scores a 10 on solo/collective.
    const span = axis === 'i_c' ? 8.6 : 9.5;
    return lo + ((d[axis] + jitter(d.name, axis) - 0.8) / span) * (hi - lo);
  };
  const home = INTERESTS.map(d => ({ x: at(d, x, padX, w - padX), y: at(d, y, h - PAD_Y, PAD_Y) }));
  const pts = home.map(p => ({ ...p }));
  const gap = size * 1.28;

  for (let pass = 0; pass < 90; pass++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x;
        const dy = pts[j].y - pts[i].y;
        const dist = Math.hypot(dx, dy) || 0.01;
        if (dist >= gap) continue;
        const push = (gap - dist) / 2 / dist;
        pts[i].x -= dx * push;
        pts[i].y -= dy * push;
        pts[j].x += dx * push;
        pts[j].y += dy * push;
      }
    }
    pts.forEach((p, i) => {
      if (pass < 70) {
        p.x += (home[i].x - p.x) * 0.03;
        p.y += (home[i].y - p.y) * 0.03;
      }
      p.x = clamp(p.x, size / 2, w - size / 2);
      p.y = clamp(p.y, PAD_Y - 6, h - PAD_Y + 6);
      // Keep clear of the words at either end of the horizontal axis.
      if (Math.abs(p.y - h / 2) < 20 && (p.x < 92 || p.x > w - 100)) {
        p.y = h / 2 + (home[i].y < h / 2 ? -26 : 26);
      }
    });
  }
  return pts;
}

/** Each interest's place in the dance, ordered so colors move together. */
export const DANCE_RANK: number[] = (() => {
  const color = (i: number) => CATEGORIES[INTERESTS[i].category].color;
  const order = INTERESTS.map((_, i) => i).sort((a, b) =>
    color(a) < color(b) ? -1 : color(a) > color(b) ? 1 : a - b,
  );
  const rank: number[] = [];
  order.forEach((interest, place) => { rank[interest] = place; });
  return rank;
})();

const RINGS = [10, 22, 33, 38]; // the outer ring takes whoever is left

/** One beat of the dance. The formation changes every 8 beats. */
export function danceLayout(w: number, h: number, beat: number, size: number): Point[] {
  const n = INTERESTS.length;
  const radius = Math.min(w, h) / 2 - size;
  const stretch = Math.min(1.45, (w / 2 - size) / radius);
  const formation = Math.floor(beat / 8) % 3;
  const offbeat = beat % 2 === 1;
  const polar = (angle: number, r: number): Point => ({
    x: w / 2 + Math.cos(angle) * r * stretch,
    y: h / 2 + Math.sin(angle) * r,
  });

  return DANCE_RANK.map(rank => {
    if (formation === 0) {
      let ring = 0;
      let place = rank;
      while (ring < RINGS.length && place >= RINGS[ring]) place -= RINGS[ring++];
      const count = RINGS[ring] ?? n - RINGS.reduce((a, b) => a + b, 0);
      const spin = beat * 0.16 * (ring % 2 ? 1 : -1);
      return polar((place / count) * Math.PI * 2 + spin, radius * (0.2 + ring * 0.2) * (offbeat ? 0.94 : 1));
    }
    if (formation === 1) {
      const cols = w < 600 ? 10 : 16;
      const rows = Math.ceil(n / cols);
      const row = Math.floor(rank / cols);
      const step = row % 2 === beat % 2 ? 0.5 : 0;
      return { x: (w * ((rank % cols) + 0.75 + step)) / (cols + 1), y: (h * (row + 0.8)) / (rows + 0.6) };
    }
    const golden = 2.39996;
    return polar(rank * golden + beat * 0.14, radius * Math.sqrt((rank + 1) / n) * (offbeat ? 0.95 : 1));
  });
}

/** Choose which names fit on the map without covering a shape, an axis or each other. */
export function placeLabels(
  pts: Point[], w: number, h: number, size: number, category: string | null,
): Map<number, Side> {
  const placed = new Map<number, Side>();
  const isOn = (i: number) => !category || INTERESTS[i].category === category;
  type Box = { l: number; t: number; r: number; b: number; owner?: number };
  const taken: Box[] = [
    { l: w / 2 - 4, t: 0, r: w / 2 + 4, b: h },
    { l: 0, t: h / 2 - 4, r: w, b: h / 2 + 4 },
    { l: 0, t: h / 2 - 18, r: 74, b: h / 2 + 18 },
    { l: w - 92, t: h / 2 - 18, r: w, b: h / 2 + 18 },
    { l: w / 2 - 55, t: 0, r: w / 2 + 55, b: 28 },
    { l: w / 2 - 55, t: h - 28, r: w / 2 + 55, b: h },
  ];
  pts.forEach((p, i) => {
    if (isOn(i)) {
      taken.push({ l: p.x - size / 2, t: p.y - size / 2, r: p.x + size / 2, b: p.y + size / 2, owner: i });
    }
  });

  const limit = category ? Infinity : w < 600 ? 4 : 22;
  for (let k = 0; k < pts.length && placed.size < limit; k++) {
    // With no category picked, stride through the list so the names shown are a mix.
    const i = category ? k : (k * 53) % pts.length;
    if (!isOn(i)) continue;
    const width = INTERESTS[i].name.length * 7.7 + 6;
    for (const side of ['right', 'left'] as const) {
      const l = side === 'right' ? pts[i].x + size / 2 + 4 : pts[i].x - size / 2 - 4 - width;
      const box: Box = { l, t: pts[i].y - 9, r: l + width, b: pts[i].y + 9 };
      if (box.l < 0 || box.r > w) continue;
      if (taken.some(o => o.owner !== i && box.l < o.r && box.r > o.l && box.t < o.b && box.b > o.t)) continue;
      placed.set(i, side);
      taken.push(box);
      break;
    }
  }
  return placed;
}
