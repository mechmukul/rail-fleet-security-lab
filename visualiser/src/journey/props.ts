// Drawings shared by the intro scenes. Each is centred on 0,0.
import { s } from '../dom';
import { box, iso, poly, side, trainAt } from '../scene/iso';

export const centred = (g: SVGGElement, x: number, y: number, z: number, cls = ''): SVGGElement => {
  const [cx, cy] = iso(x, y, z);
  g.setAttribute('transform', `translate(${-cx} ${-cy})`);
  return s('g', { class: cls }, g);
};

/** The same train as the lab, at a chosen length, drawn from x = 0. */
export const trainBody = (length: number): SVGGElement => trainAt(0, length);
export const train = (): SVGGElement => centred(trainBody(4), 2, 0.6, 0.7, 'unit good');

export function office(): { el: SVGGElement; lights: SVGElement[] } {
  const g = box(0, 0, 2.8, 2.6, 0, 2.6, 'office');
  const lights = [1.9, 1.2, 0.5].map((z) => side(2.6, 0.3, 2.5, z, z + 0.32, 'pane'));
  g.append(...lights);
  return { el: centred(g, 1.4, 1.3, 1.3), lights };
}

export function authority(): SVGGElement {
  const g = box(0, 0, 2.2, 2.2, 0, 1.7, 'ca');
  const [x, y] = iso(1.1, 2.2, 0.95);
  g.append(s('circle', { cx: x, cy: y, r: 11, class: 'dial' }), s('path', { class: 'dial', d: `M${x - 11},${y} h22 M${x},${y - 11} v22` }));
  return centred(g, 1.1, 1.1, 0.85);
}

export function laptop(): SVGGElement {
  const g = s('g', {},
    poly([iso(0, 0, 0.1), iso(2.6, 0, 0.1), iso(2.6, 0, 1.9), iso(0, 0, 1.9)], 'lap-lid'),
    poly([iso(0.18, 0, 0.3), iso(2.42, 0, 0.3), iso(2.42, 0, 1.72), iso(0.18, 0, 1.72)], 'lap-screen'),
    box(0, 0, 2.6, 1.7, 0, 0.14, 'lap'));
  return centred(g, 1.3, 0.85, 0.6);
}

export const words = (text: string, cls = 'i-label', x = 0, y = 0): SVGTextElement => s('text', { x, y, class: cls }, text);

/** A name plate or a speech label. */
export function plate(text: string, cls = ''): SVGGElement {
  const w = text.length * 8.8 + 26;
  return s('g', { class: `plate ${cls}` }, s('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 6 }), words(text, 'i-plate', 0, 6));
}

export const key = (): SVGGElement => s('g', { class: 'i-key' }, s('circle', { cx: -13, cy: 0, r: 9 }), s('path', { d: 'M-4,0 H20 M12,0 V8 M19,0 V7' }));
export const letter = (cls = ''): SVGGElement => s('g', { class: `letter ${cls}` }, s('rect', { x: -19, y: -13, width: 38, height: 26, rx: 3 }), s('path', { d: 'M-19,-11 L0,3 L19,-11' }));
export const badge = (ok: boolean): SVGGElement => s('g', { class: `badge ${ok ? 'ok' : 'no'}` }, s('circle', { r: 19 }), s('path', { d: ok ? 'M-9,0 L-2,7 L10,-7' : 'M-7,-7 L7,7 M7,-7 L-7,7' }));

export interface Card { el: SVGGElement; name: SVGTextElement; end: SVGTextElement; key: SVGGElement; seal: SVGGElement; crack: SVGPathElement }
export function card(name = 'Train 02', end = '30 June'): Card {
  const n = words(name, 'c-value', -76, -6);
  const e = words(end, 'c-value', -76, 38);
  const k = key();
  k.setAttribute('transform', 'translate(44 -10)');
  const crack = s('path', { class: 'crack', d: 'M-4,-20 L4,-7 L-5,3 L5,20' });
  const seal = s('g', { class: 'seal' }, s('circle', { r: 17 }), s('path', { d: 'M-7,0 L-2,6 L8,-6' }), crack);
  seal.setAttribute('transform', 'translate(62 32)');
  const el = s('g', { class: 'pass' }, s('rect', { x: -92, y: -58, width: 184, height: 116, rx: 9 }), s('path', { class: 'band', d: 'M-92,-34 V-49 a9 9 0 0 1 9,-9 H83 a9 9 0 0 1 9,9 V-34 Z' }),
    words('CERTIFICATE', 'c-head', 0, -41), words('name', 'c-field', -76, -20), n, words('ends', 'c-field', -76, 22), e, k, seal);
  return { el, name: n, end: e, key: k, seal, crack };
}

/** A ring that empties like a clock. Call the result with the share left, 0 to 1. */
export function ring(r: number): { el: SVGGElement; set: (left: number) => void } {
  const round = 2 * Math.PI * r;
  const arc = s('circle', { r, class: 'ring-left', transform: 'rotate(-90)', 'stroke-dasharray': round });
  const el = s('g', { class: 'ring' }, s('circle', { r, class: 'ring-back' }), arc);
  return {
    el,
    set: (left) => {
      arc.setAttribute('stroke-dashoffset', String(-round * (1 - left)));
      el.setAttribute('class', `ring ${left <= 0 ? 'bad' : left <= 0.34 ? 'warn' : 'good'}`);
    },
  };
}

export const person = (): SVGGElement => s('g', { class: 'person' }, s('circle', { cy: -9, r: 6.5 }), s('path', { d: 'M-11,13 a11 12 0 0 1 22,0 Z' }));

/** A person. The traveller we follow carries a bag. */
export function walker(cls = ''): SVGGElement {
  return s('g', { class: `walker ${cls}` }, s('circle', { cy: -38, r: 13 }), s('path', { d: 'M-17,30 V-4 a17 17 0 0 1 34,0 V30 Z' }), s('rect', { x: 11, y: 4, width: 17, height: 21, rx: 4, class: 'bag' }));
}

export interface Phone { el: SVGGElement; screen: SVGGElement }
export function phone(): Phone {
  const screen = s('g');
  return { screen, el: s('g', { class: 'phone' }, s('rect', { x: -72, y: -128, width: 144, height: 256, rx: 18 }), s('rect', { x: -62, y: -112, width: 124, height: 224, rx: 8, class: 'glow' }), screen) };
}

/** The square pattern on a ticket. It is decoration and does not scan. */
export function code(size = 60, cls = ''): SVGGElement {
  const g = s('g', { class: `code ${cls}` }, s('rect', { x: -size / 2 - 5, y: -size / 2 - 5, width: size + 10, height: size + 10, rx: 4, class: 'quiet' }));
  const n = 8, c = size / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (x === 0 || y === n - 1 || (x * 5 + y * 3 + x * y) % 4 < 2) g.append(s('rect', { x: -size / 2 + x * c, y: -size / 2 + y * c, width: c, height: c }));
  return g;
}

export const panel = (w: number, hgt: number, cls = ''): SVGRectElement => s('rect', { x: -w / 2, y: -hgt / 2, width: w, height: hgt, rx: 8, class: `panel ${cls}` });
export const camera = (): SVGGElement => s('g', { class: 'camera' }, s('path', { class: 'cone', d: 'M0,0 L-70,95 H50 Z' }), s('rect', { x: -15, y: -10, width: 30, height: 18, rx: 4 }), s('circle', { cx: -4, cy: -1, r: 5 }));

/** The view from a train window, drawn to slide past. Returns a function of time. */
export function passing(x: number, y: number, w: number, hgt: number, id: string): { el: SVGGElement; set: (t: number) => void } {
  const LOOP = 240, ground = y + hgt * 0.72;
  const strip = (cls: string, d: (at: number) => string): SVGGElement => s('g', { class: cls }, ...[0, 1, 2].map((n) => s('path', { d: d(x + n * LOOP) })));
  const hills = strip('v-hills', (a) => `M${a},${ground} q40,-34 80,0 q30,-22 60,0 q50,-40 100,0 Z`);
  const homes = strip('v-homes', (a) => `M${a + 20},${ground} v-14 l10,-9 l10,9 v14 Z M${a + 62},${ground} v-24 h16 v24 Z M${a + 150},${ground} v-14 l12,-10 l12,10 v14 Z`);
  const poles = strip('v-poles', (a) => `M${a + 50},${y + hgt} V${y + 6} h12 M${a + 170},${y + hgt} V${y + 6} h12`);
  const el = s('g', { class: 'view-out', 'clip-path': `url(#${id})` }, s('clipPath', { id }, s('rect', { x, y, width: w, height: hgt, rx: 6 })),
    s('rect', { x, y, width: w, height: hgt, class: 'v-sky' }), hills, s('rect', { x, y: ground, width: w, height: hgt, class: 'v-ground' }), homes, poles);
  const slide = (g: SVGGElement, t: number, speed: number): void => g.setAttribute('transform', `translate(${(-((t * speed) % LOOP)).toFixed(1)} 0)`);
  return { el, set: (t) => { slide(hills, t, 14); slide(homes, t, 45); slide(poles, t, 150); } };
}
