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

const line = (x1: number, y1: number, x2: number, y2: number): Stroke => ({ pts: [{ x: x1, y: y1 }, { x: x2, y: y2 }] });
const pts = (...xy: number[]): Pt[] => xy.flatMap((v, i) => (i % 2 === 0 ? [{ x: v, y: xy[i + 1] }] : []));

/**
 * Letter shapes, keyed by the letter. Coordinates in a 100x100 box; small letters sit on the
 * same baseline as a (y 81-88) and p drops below it. Every shape here has an identical copy in
 * flutter_app/lib/features/lessons/application/tracing.dart.
 * Stroke order and starting points are a draft for literacy specialist review.
 */
export const LETTER_FORMS: Record<string, LetterForm> = {
  A: { id: 'A', strokes: [line(50, 12, 15, 88), line(50, 12, 85, 88), line(31, 62, 69, 62)] },
  // Single-storey lowercase a (circle + stem), as taught in SA schools.
  a: { id: 'a', strokes: [{ pts: arc(45, 55, 26, 45, 405) }, line(71, 29, 71, 81)] },
  // S: round anticlockwise over the top to the middle, then clockwise to the bottom.
  S: { id: 'S', strokes: [{ pts: [...arc(50, 31, 19, 30, 270), ...arc(50, 69, 19, 90, -150)] }] },
  s: { id: 's', strokes: [{ pts: [...arc(50, 47, 11, 30, 270), ...arc(50, 69, 11, 90, -150)] }] },
  T: { id: 'T', strokes: [line(50, 12, 50, 88), line(20, 12, 80, 12)] },
  t: { id: 't', strokes: [{ pts: pts(45, 14, 45, 78, 48, 85, 55, 88, 63, 86) }, line(30, 36, 62, 36)] },
  P: { id: 'P', strokes: [line(28, 12, 28, 88), { pts: [{ x: 28, y: 12 }, ...arc(52, 32, 20, 90, -90), { x: 28, y: 52 }] }] },
  p: { id: 'p', strokes: [line(32, 30, 32, 96), { pts: arc(50, 52, 20, 180, -180) }] },
  I: { id: 'I', strokes: [line(50, 12, 50, 88), line(30, 12, 70, 12), line(30, 88, 70, 88)] },
  i: { id: 'i', strokes: [line(50, 40, 50, 82), line(50, 20, 50, 27)] },
  N: { id: 'N', strokes: [line(24, 12, 24, 88), line(24, 12, 76, 88), line(76, 88, 76, 12)] },
  n: { id: 'n', strokes: [line(32, 36, 32, 82), { pts: pts(32, 52, 36, 42, 44, 37, 54, 36, 62, 39, 67, 46, 68, 55, 68, 82) }] },
  // Letter set 2
  M: { id: 'M', strokes: [line(24, 88, 24, 12), line(24, 12, 50, 60), line(50, 60, 76, 12), line(76, 12, 76, 88)] },
  m: {
    id: 'm',
    strokes: [
      line(24, 36, 24, 82),
      { pts: pts(24, 50, 28, 41, 34, 37, 41, 38, 46, 44, 48, 52, 48, 82) },
      { pts: pts(48, 52, 52, 42, 58, 37, 65, 38, 70, 44, 72, 52, 72, 82) },
    ],
  },
  D: { id: 'D', strokes: [line(26, 12, 26, 88), { pts: [{ x: 26, y: 12 }, ...arc(50, 50, 38, 90, -90), { x: 26, y: 88 }] }] },
  // Single-storey d: the circle of a, then a tall stem from the top.
  d: { id: 'd', strokes: [{ pts: arc(45, 55, 26, 45, 405) }, line(71, 12, 71, 81)] },
  G: { id: 'G', strokes: [{ pts: arc(50, 50, 38, 40, 360) }, line(88, 52, 64, 52)] },
  // Single-storey g: the circle of a, then a stem that drops below the line and hooks left.
  g: { id: 'g', strokes: [{ pts: arc(45, 55, 26, 45, 405) }, { pts: pts(71, 29, 71, 90, 66, 97, 55, 99, 40, 96) }] },
  O: { id: 'O', strokes: [{ pts: arc(50, 50, 38, 90, 450) }] },
  o: { id: 'o', strokes: [{ pts: arc(50, 58, 23, 90, 450) }] },
  C: { id: 'C', strokes: [{ pts: arc(50, 50, 38, 40, 320) }] },
  c: { id: 'c', strokes: [{ pts: arc(50, 58, 23, 40, 320) }] },
  K: { id: 'K', strokes: [line(26, 12, 26, 88), line(76, 12, 26, 56), line(40, 44, 78, 88)] },
  k: { id: 'k', strokes: [line(30, 12, 30, 82), line(66, 40, 30, 64), line(44, 56, 68, 82)] },
};

export const UPPER_A = LETTER_FORMS.A;
export const LOWER_A = LETTER_FORMS.a;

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
