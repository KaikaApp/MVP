/**
 * Shape library M3 Expressive (sous-ensemble), générée procéduralement.
 *
 * Chaque forme est une polyligne dense lissée, rééchantillonnée en N points
 * équidistants qui commencent en haut et tournent dans le sens horaire, puis
 * convertie en courbes de Bézier (Catmull-Rom). Toutes les formes ont donc
 * exactement la même structure de path SVG : framer-motion peut les morpher
 * l'une dans l'autre avec un spring.
 *
 * viewBox : 0 0 100 100.
 */

type Pt = [number, number];

const DENSE = 720;
const N = 72;
const TAU = Math.PI * 2;

/** Forme polaire : r(θ), θ mesuré depuis le haut, sens horaire. */
function polar(r: (theta: number) => number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < DENSE; i++) {
    const t = (i / DENSE) * TAU;
    const rr = r(t);
    pts.push([rr * Math.sin(t), -rr * Math.cos(t)]);
  }
  return pts;
}

/** Polygone régulier, sommet en haut (offset en fraction de secteur). */
const polygon = (k: number, offset = 0) => (t: number) => {
  const sector = TAU / k;
  const local = ((t + offset * sector) % sector + sector) % sector;
  return Math.cos(Math.PI / k) / Math.cos(local - Math.PI / k);
};

/** Étoile à k branches (onde triangulaire entre inner et 1). */
const star = (k: number, inner: number) => (t: number) => {
  const phase = ((t / TAU) * k) % 1;
  const tri = Math.abs(phase - 0.5) * 2; // 1 au sommet, 0 au creux
  return inner + (1 - inner) * tri;
};

/** Moyenne glissante circulaire → coins arrondis. */
function smooth(pts: Pt[], window: number, passes = 1): Pt[] {
  let cur = pts;
  for (let p = 0; p < passes; p++) {
    const out: Pt[] = [];
    const n = cur.length;
    const half = Math.floor(window / 2);
    for (let i = 0; i < n; i++) {
      let sx = 0;
      let sy = 0;
      for (let j = -half; j <= half; j++) {
        const q = cur[(i + j + n) % n];
        sx += q[0];
        sy += q[1];
      }
      const c = half * 2 + 1;
      out.push([sx / c, sy / c]);
    }
    cur = out;
  }
  return cur;
}

/** Rééchantillonnage à abscisse curviligne constante. */
function resample(pts: Pt[], count: number): Pt[] {
  const n = pts.length;
  const cum: number[] = [0];
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1];
    const b = pts[i % n];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = cum[n];
  const out: Pt[] = [];
  let seg = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    while (cum[seg + 1] < target) seg++;
    const a = pts[seg];
    const b = pts[(seg + 1) % n];
    const span = cum[seg + 1] - cum[seg] || 1;
    const f = (target - cum[seg]) / span;
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}

/** Centre la forme et la fait tenir dans la viewBox 100×100 (marge 2). */
function fit(pts: Pt[], aspect: [number, number] = [1, 1]): Pt[] {
  const scaled = pts.map(([x, y]) => [x * aspect[0], y * aspect[1]] as Pt);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of scaled) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const s = 96 / Math.max(maxX - minX, maxY - minY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return scaled.map(([x, y]) => [50 + (x - cx) * s, 50 + (y - cy) * s] as Pt);
}

const f = (v: number) => (Math.round(v * 100) / 100).toString();

/** Spline Catmull-Rom fermée → path SVG cubique. */
function toPath(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

function build(pts: Pt[], aspect?: [number, number]) {
  return toPath(fit(resample(pts, N), aspect));
}

function heart(): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < DENSE; i++) {
    const t = (i / DENSE) * TAU;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([x, -y]);
  }
  return smooth(pts, 25, 2);
}

export const SHAPES = {
  circle: build(polar(() => 1)),
  square: build(smooth(polar(polygon(4, 0.5)), 81, 2)),
  pill: build(smooth(polar(polygon(4, 0.5)), 161, 2), [1.6, 1]),
  triangle: build(smooth(polar(polygon(3)), 91, 2)),
  diamond: build(smooth(polar(polygon(4)), 61, 2), [0.86, 1]),
  pentagon: build(smooth(polar(polygon(5)), 61, 2)),
  gem: build(smooth(polar(polygon(6)), 51, 2), [0.92, 1]),
  cookie4: build(smooth(polar((t) => 1 + 0.11 * Math.cos(4 * t)), 9)),
  cookie6: build(polar((t) => 1 + 0.075 * Math.cos(6 * t))),
  cookie7: build(polar((t) => 1 + 0.07 * Math.cos(7 * t))),
  cookie9: build(polar((t) => 1 + 0.055 * Math.cos(9 * t))),
  cookie12: build(polar((t) => 1 + 0.045 * Math.cos(12 * t))),
  sunny: build(smooth(polar(star(8, 0.86)), 31, 2)),
  verySunny: build(smooth(polar(star(8, 0.72)), 25, 2)),
  flower: build(smooth(polar((t) => 0.7 + 0.3 * Math.abs(Math.cos(4 * t)) ** 0.75), 13, 2)),
  clover4: build(smooth(polar((t) => 0.56 + 0.44 * Math.abs(Math.cos(2 * t)) ** 0.7), 21, 2)),
  clover8: build(smooth(polar((t) => 0.74 + 0.26 * Math.abs(Math.cos(4 * t)) ** 0.6), 13, 2)),
  burst: build(smooth(polar(star(12, 0.8)), 9, 2)),
  softBurst: build(smooth(polar(star(10, 0.8)), 25, 2)),
  boom: build(smooth(polar(star(16, 0.72)), 7, 2)),
  softBoom: build(smooth(polar(star(16, 0.76)), 15, 2)),
  puffy: build(smooth(polar((t) => 0.9 + 0.1 * Math.abs(Math.cos(3.5 * t + Math.PI / 4))), 11, 2), [1, 0.84]),
  heart: build(heart()),
} as const;

export type ShapeName = keyof typeof SHAPES;
