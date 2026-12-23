import { s } from '../dom';

export type Pt = [number, number];
export const iso = (x: number, y: number, z = 0): Pt => [450 + (x - y) * 30, 78 + (x + y) * 15 - z * 26];
const pts = (list: Pt[]): string => list.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

export function poly(list: Pt[], cls: string): SVGPolygonElement { return s('polygon', { points: pts(list), class: cls }); }

/** A box with its three visible faces. */
export function box(x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, cls = ''): SVGGElement {
  return s('g', { class: `box ${cls}` },
    poly([iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)], 'f-left'),
    poly([iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x1, y0, z1)], 'f-right'),
    poly([iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)], 'f-top'));
}

/** A flat panel on the long side of a box (constant y). */
export function side(y: number, x0: number, x1: number, z0: number, z1: number, cls: string): SVGPolygonElement {
  return poly([iso(x0, y, z0), iso(x1, y, z0), iso(x1, y, z1), iso(x0, y, z1)], cls);
}

export function line(list: Pt[], cls: string): SVGPolylineElement { return s('polyline', { points: pts(list), class: cls }); }

export function lengthOf(path: Pt[]): number {
  let n = 0;
  for (let i = 1; i < path.length; i++) n += Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]);
  return n;
}

export function pointAt(path: Pt[], d: number): Pt {
  let left = Math.max(0, d);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!, b = path[i]!;
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= seg && seg > 0) return [a[0] + ((b[0] - a[0]) * left) / seg, a[1] + ((b[1] - a[1]) * left) / seg];
    left -= seg;
  }
  return path[path.length - 1]!;
}

/** A train of the given length, starting at x = 0 on the track at y. The stripe shows its state. */
export function trainAt(y: number, length: number): SVGGElement {
  const near = y + 1.2, L = length;
  // The nose, from the bumper up to the roof.
  const nose: Pt[] = [[L, 0.3], [L, 0.52], [L - 0.2, 0.84], [L - 0.85, 1.35]];
  const flat = (list: Pt[], cls: string): SVGPolygonElement => poly(list.map(([x, z]) => iso(x, near, z)), cls);
  const slope = (a: Pt, b: Pt, cls: string, inset = 0): SVGPolygonElement => poly([iso(a[0], y + inset, a[1]), iso(a[0], near - inset, a[1]), iso(b[0], near - inset, b[1]), iso(b[0], y + inset, b[1])], cls);
  const g = s('g', { class: 'box train' },
    poly([iso(0, y - 0.05, 0), iso(L + 0.1, y - 0.05, 0), iso(L + 0.1, near + 0.2, 0), iso(0, near + 0.2, 0)], 't-shadow'),
    side(near, 0.1, L - 0.12, 0.1, 0.34, 't-skirt'),
    flat([[0, 0.3], ...nose, [0, 1.35]], 't-side'),
    side(near, 0, L - 0.02, 0.4, 0.54, 'stripe'),
    flat([[0.12, 0.76], [L - 0.38, 0.76], [L - 0.84, 1.14], [0.12, 1.14]], 't-glass'));
  for (let x = 0.75; x + 0.4 < L - 0.9; x += 1.3) g.append(side(near, x, x + 0.4, 0.34, 1.2, 't-door'), side(near, x + 0.08, x + 0.32, 0.78, 1.12, 't-glass'));
  g.append(slope(nose[0]!, nose[1]!, 't-bumper'), slope(nose[1]!, nose[2]!, 't-nose'), slope(nose[2]!, nose[3]!, 't-nose'), slope([L - 0.25, 0.88], [L - 0.79, 1.3], 't-glass', 0.12),
    poly([iso(0, y, 1.35), iso(L - 0.85, y, 1.35), iso(L - 0.85, near, 1.35), iso(0, near, 1.35)], 't-roof'));
  for (let x = 0.5; x + 0.9 < L - 0.9; x += 1.6) g.append(box(x, y + 0.35, x + 0.8, y + 0.85, 1.35, 1.46, 't-unit'));
  for (const dy of [0.22, 0.98]) { const [cx, cy] = iso(L - 0.08, y + dy, 0.65); g.append(s('ellipse', { cx, cy, rx: 2.6, ry: 2.2, class: 't-lamp' })); }
  return g;
}
