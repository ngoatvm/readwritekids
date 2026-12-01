export interface Pt {
  x: number;
  y: number;
}

export interface Stroke {
  pts: Pt[];
}

export interface LetterForm {
  id: string;
  strokes: Stroke[];
}

function dist(a: Pt, b: Pt) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Resample a polyline into n evenly spaced points. */
export function resample(pts: Pt[], n: number): Pt[] {
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + dist(pts[i - 1], pts[i]));
  const total = lens[lens.length - 1];
  const out: Pt[] = [];
  let j = 1;
  for (let k = 0; k < n; k++) {
    const target = (total * k) / (n - 1);
    while (j < pts.length - 1 && lens[j] < target) j++;
    const seg = lens[j] - lens[j - 1] || 1;
    const t = (target - lens[j - 1]) / seg;
    out.push({
      x: pts[j - 1].x + (pts[j].x - pts[j - 1].x) * t,
      y: pts[j - 1].y + (pts[j].y - pts[j - 1].y) * t,
    });
  }
  return out;
}

function arc(cx: number, cy: number, r: number, fromDeg: number, toDeg: number, steps = 24): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const th = ((fromDeg + ((toDeg - fromDeg) * i) / steps) * Math.PI) / 180;
    out.push({ x: cx + r * Math.cos(th), y: cy - r * Math.sin(th) });
  }
  return out;
}

// Coordinates in a 100x100 box. Single-storey lowercase a (circle + stem), as taught in SA schools.
export const UPPER_A: LetterForm = {
  id: 'A',
  strokes: [
    { pts: [{ x: 50, y: 12 }, { x: 15, y: 88 }] },
    { pts: [{ x: 50, y: 12 }, { x: 85, y: 88 }] },
    { pts: [{ x: 31, y: 62 }, { x: 69, y: 62 }] },
  ],
};

export const LOWER_A: LetterForm = {
  id: 'a',
  strokes: [
    { pts: arc(45, 55, 26, 45, 405) }, // anticlockwise circle from top right
    { pts: [{ x: 71, y: 29 }, { x: 71, y: 81 }] }, // stem
  ],
};

export function toPath(pts: Pt[]): string {
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

/**
 * Checks a finger path against a target stroke. Generous by design:
 * must start near the start, cover >= 80% of waypoints, and roughly follow direction.
 */
export function strokeMatches(target: Pt[], user: Pt[], tol: number): boolean {
  if (user.length < 3) return false;
  const way = resample(target, 20);
  if (dist(user[0], way[0]) > tol * 1.8) return false;
  let covered = 0;
  let lastIdx = -1;
  let backwards = 0;
  for (const w of way) {
    const idx = user.findIndex((u) => dist(u, w) <= tol);
    if (idx >= 0) {
      covered++;
      if (idx < lastIdx - 2) backwards++;
      lastIdx = Math.max(lastIdx, idx);
    }
  }
  return covered / way.length >= 0.8 && backwards <= 2;
}
