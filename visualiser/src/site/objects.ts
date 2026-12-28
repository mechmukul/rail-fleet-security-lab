// The objects that stand in a practice or blueprint picture. Each one is centred on 0,0.
import { s } from '../dom';
import { box, iso, poly, side } from '../scene/iso';
import { authority, camera, card, centred, key, laptop, office, phone, train, walker, words } from '../journey/props';
import type { Kind, Node } from './types';

const g = (cls: string, ...kids: SVGElement[]): SVGGElement => s('g', { class: cls }, ...kids);
export const rect = (x: number, y: number, width: number, height: number, cls: string, rx = 8): SVGRectElement => s('rect', { x, y, width, height, rx, class: cls });
const sized = (size: number, el: SVGElement): SVGGElement => s('g', { transform: `scale(${size})` }, el);

function server(): SVGGElement {
  const b = box(0, 0, 1.6, 1.4, 0, 2.3, 'o-server');
  for (const z of [1.75, 1.25, 0.75]) { b.append(side(1.4, 0.18, 1.42, z, z + 0.3, 'o-dark')); const [cx, cy] = iso(0.4, 1.4, z + 0.15); b.append(s('circle', { cx, cy, r: 3, class: 'o-lamp' })); }
  return centred(b, 0.8, 0.7, 1.15);
}
function computer(): SVGGElement {
  const b = box(0, 0, 2.3, 1.5, 0, 0.8, 'o-computer');
  for (const x of [0.2, 0.55, 0.9]) b.append(side(1.5, x, x + 0.22, 0.2, 0.5, 'o-dark'));
  b.append(side(1.5, 1.4, 2.1, 0.25, 0.5, 'o-screen'));
  for (const y of [0.35, 0.75, 1.15]) b.append(poly([iso(0.3, y, 0.8), iso(2, y, 0.8), iso(2, y + 0.12, 0.8), iso(0.3, y + 0.12, 0.8)], 'o-vent'));
  return centred(b, 1.15, 0.75, 0.4);
}
function safe(): SVGGElement {
  const b = box(0, 0, 1.9, 1.5, 0, 1.9, 'o-safe');
  b.append(side(1.5, 0.2, 1.7, 0.22, 1.68, 'o-door'));
  const [cx, cy] = iso(0.95, 1.5, 0.98), k = key();
  k.setAttribute('transform', `translate(${cx} ${cy}) rotate(27) scale(.72)`);
  b.append(k);
  return centred(b, 0.95, 0.75, 0.95);
}
function gate(): SVGGElement {
  const b = g('o-gate', box(0, 0, 1, 0.45, 0, 1.9), box(1, 0, 1.9, 0.45, 1.35, 1.9), box(1.9, 0, 2.9, 0.45, 0, 1.9));
  for (const [x0, x1] of [[0, 1], [1.9, 2.9]] as const) for (const z of [0.5, 1, 1.5]) b.append(poly([iso(x0, 0.45, z), iso(x1, 0.45, z), iso(x1, 0.45, z + 0.04), iso(x0, 0.45, z + 0.04)], 'o-vent'));
  return centred(b, 1.45, 0.22, 0.95);
}
function soc(): SVGGElement {
  const b = g('o-soc', box(0, 0, 3, 1.1, 0, 0.75, 'o-desk'));
  for (const x of [0.12, 1.08, 2.04]) {
    b.append(side(0.3, x, x + 0.84, 0.95, 1.85, 'o-bezel'), side(0.3, x + 0.07, x + 0.77, 1.02, 1.78, 'o-screen'));
    b.append(s('polyline', { class: 'o-graph', points: [[0.15, 1.2], [0.33, 1.45], [0.5, 1.3], [0.7, 1.6]].map(([dx, z]) => iso(x + dx!, 0.3, z!).join(',')).join(' ') }));
  }
  return centred(b, 1.5, 0.55, 0.9);
}
function bench(): SVGGElement {
  const b = g('o-bench', box(0.15, 0.15, 0.4, 0.4, 0, 0.8, 'o-leg'), box(0.15, 1.1, 0.4, 1.35, 0, 0.8, 'o-leg'), box(2.3, 1.1, 2.55, 1.35, 0, 0.8, 'o-leg'), box(0, 0, 2.7, 1.5, 0.8, 0.95, 'o-desk'));
  const unit = box(0.4, 0.3, 1.5, 1.1, 0.95, 1.4, 'o-computer');
  unit.append(side(1.1, 0.55, 1.35, 1.08, 1.27, 'o-screen'));
  const [cx, cy] = iso(2.1, 0.7, 1.5);
  b.append(unit, box(1.95, 0.55, 2.25, 0.85, 0.95, 1.35, 'o-leg'), s('circle', { cx, cy, r: 6, class: 'o-lamp' }));
  return centred(b, 1.35, 0.75, 0.75);
}
const store = (): SVGGElement => g('o-store', s('path', { class: 'o-body', d: 'M-34,-26 V28 a34 13 0 0 0 68 0 V-26 Z' }), s('path', { class: 'o-band', d: 'M-34,-8 a34 13 0 0 0 68 0 M-34,10 a34 13 0 0 0 68 0' }), s('ellipse', { class: 'o-lid', cy: -26, rx: 34, ry: 13 }));
function list(): SVGGElement {
  const b = g('slip', rect(-30, -38, 60, 76, '', 4), rect(-30, -38, 60, 15, 'band', 4));
  for (const y of [-12, 2, 16]) b.append(rect(-22, y, 8, 8, 'o-box', 2), s('path', { class: 'o-row', d: `M-8,${y + 4} H22` }));
  return b;
}
const mast = (): SVGGElement => g('o-mast', s('path', { d: 'M-14,38 L0,-20 L14,38 M-9,18 H9 M-5,0 H5' }), s('path', { class: 'o-waves', d: 'M-10,-28 a14 14 0 0 1 20,0 M-19,-37 a27 27 0 0 1 38,0 M-28,-46 a40 40 0 0 1 56,0' }));
const doors = (): SVGGElement => g('o-doors', rect(-36, -40, 72, 80, 'b-frame', 5), rect(-32, -36, 31, 72, 'b-leaf', 3), rect(1, -36, 31, 72, 'b-leaf', 3), rect(-26, -28, 19, 30, 'o-pane', 2), rect(7, -28, 19, 30, 'o-pane', 2));
/** A train whose stripe shows its state. */
const state = (n: Node): SVGGElement => { const t = train(); t.setAttribute('class', `unit ${n.tone || 'good'}`); return t; };
const fleet = (n: Node): SVGGElement => g('o-fleet', ...[[-44, -26], [0, 0], [44, 26]].map(([x, y]) => { const t = s('g', {}, state(n)); t.setAttribute('transform', `translate(${x! * 0.8} ${y!}) scale(.6)`); return t; }));

interface Shape { draw: (n: Node) => SVGElement; /** Distance from the centre to the name below. */ down: number }
const SHAPES: Record<Kind, Shape> = {
  train: { draw: state, down: 68 }, fleet: { draw: fleet, down: 78 }, depot: { draw: () => sized(0.62, office().el), down: 62 },
  server: { draw: () => sized(0.8, server()), down: 62 }, computer: { draw: () => sized(0.85, computer()), down: 52 }, safe: { draw: () => sized(0.8, safe()), down: 62 }, store: { draw: () => sized(0.9, store()), down: 58 },
  gate: { draw: () => sized(0.8, gate()), down: 66 }, soc: { draw: () => sized(0.85, soc()), down: 68 }, bench: { draw: () => sized(0.85, bench()), down: 62 }, list: { draw: list, down: 58 },
  person: { draw: () => walker('staff'), down: 50 }, rogue: { draw: () => walker('rogue'), down: 50 }, laptop: { draw: () => sized(0.8, laptop()), down: 52 },
  certificate: { draw: (n) => sized(0.62, card('Train 02', n.sub ?? '').el), down: 54 }, camera: { draw: (n) => sized(1.3, g(`camera ${n.tone === 'bad' ? 'bad' : ''}`, camera())), down: 46 }, phone: { draw: () => sized(0.34, phone().el), down: 60 },
  authority: { draw: () => sized(0.8, authority()), down: 58 }, mast: { draw: mast, down: 56 }, doors: { draw: doors, down: 58 },
  key: { draw: () => sized(1.4, key()), down: 34 },
  question: { draw: (n) => g('o-ask', rect(-64, -30, 128, 60, '', 8), ...n.label.split('\n').map((x, i, all) => words(x, 'o-ask-text', 0, 5 + (i - (all.length - 1) / 2) * 18))), down: 50 },
};

/** Draw one object with its name and, for most objects, a second line. */
export function object(n: Node): SVGGElement {
  const shape = SHAPES[n.kind], inside = n.kind === 'certificate', size = n.size ?? 1, down = shape.down * size;
  const body = s('g', { class: `o-body-wrap unit ${n.tone ?? ''}`, transform: `scale(${size})` }, shape.draw(n));
  const el = s('g', { class: `o-node ${n.tone ?? ''} ${n.away ? 'is-away' : ''}`, 'data-node': n.id });
  if (n.away) el.append(rect(-82 * size, -62 * size, 164 * size, 124 * size + 44, 'away', 14));
  el.append(body);
  if (n.kind !== 'question') el.append(words(n.label, 'o-name', 0, down + 4));
  if (n.sub && !inside) el.append(words(n.sub, `o-sub ${n.tone ? `i-${n.tone}` : ''}`, 0, down + 22));
  return el;
}
