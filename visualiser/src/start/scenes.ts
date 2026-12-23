// The two start pictures. Both are drawn here, and move with CSS only.
import { s } from '../dom';
import { box, iso, line, poly, side, trainAt, type Pt } from '../scene/iso';

const ROUTE = 'M-80,560 C160,540 300,330 600,330 S960,520 1180,420 S1470,190 1700,210';
const path = (d: string, cls: string): SVGPathElement => s('path', { d, class: cls });
const rect = (x: number, y: number, width: number, height: number, cls: string, rx = 0): SVGRectElement => s('rect', { x, y, width, height, rx, class: cls });

/** A round picture that pops up when the train is near. */
function place(x: number, y: number, r: number, delay: number, name: string, ...art: SVGElement[]): SVGGElement {
  const pop = s('g', { class: 'm-pop' }, s('circle', { r, class: 'm-disc' }), s('circle', { r: r + 12, class: 'm-ring' }), ...art, s('text', { y: r + 40, class: 'm-name' }, name));
  pop.style.animationDelay = `${delay}s`;
  return s('g', { transform: `translate(${x} ${y})` }, pop);
}

const rotunda = (): SVGElement[] => [
  rect(-62, 48, 124, 20, 'm-dark', 3), rect(-40, -74, 80, 124, 'm-coral', 4),
  ...[-60, -42, -24, -6, 12, 30].map((y) => rect(-40, y, 80, 8, 'm-cream')), rect(-30, -88, 60, 14, 'm-dark', 3), rect(-3, -112, 6, 24, 'm-dark')];
const library = (): SVGElement[] => [
  rect(-74, 22, 148, 44, 'm-gold'), rect(-60, -22, 134, 44, 'm-dark'), rect(-74, -58, 116, 36, 'm-gold'), rect(-22, -88, 44, 30, 'm-yellow', 6),
  ...[-52, -18, 16, 50].map((cx) => s('circle', { cx, cy: 44, r: 14, class: 'm-hoop' })), ...[-36, -4, 28, 58].map((cx) => s('circle', { cx, cy: 0, r: 13, class: 'm-hoop' })), ...[-52, -18, 18].map((cx) => s('circle', { cx, cy: -40, r: 11, class: 'm-hoop' }))];
const clockTower = (): SVGElement[] => [
  rect(-17, -46, 34, 114, 'm-coral'), rect(-22, -72, 44, 34, 'm-coral'), path('M-22,-72 L0,-116 L22,-72 Z', 'm-dark'), s('circle', { cy: -55, r: 12, class: 'm-yellow' }), path('M0,-63 V-55 H6', 'm-hand'),
  ...[-24, 0, 24].map((y) => rect(-4, y, 8, 14, 'm-dark', 4)), rect(-48, 58, 96, 12, 'm-dark', 3)];
const control = (): SVGElement[] => [
  rect(-72, 26, 144, 16, 'm-dark', 3), rect(-64, -44, 128, 62, 'm-dark', 6), path('M-50,-6 L-28,-6 L-18,-26 L-4,8 L6,-6 H22', 'm-trace'),
  path('M40,-30 l16,6 v14 c0,12 -8,18 -16,22 c-8,-4 -16,-10 -16,-22 v-14 Z', 'm-gold'), path('M33,-10 l5,6 l10,-12', 'm-tick')];

/** A map of the journey. The train runs along the line, and each place appears as it passes. */
export function mapScene(): SVGSVGElement {
  const roads = ['M-20,120 H420 Q470,120 470,170 V920', 'M180,-20 V920', 'M470,240 H760 Q800,240 800,200 V-20', 'M470,700 H1080 V920', 'M800,120 H1120 V-20', 'M1080,700 V620 Q1080,580 1130,560 L1620,420', 'M1120,120 L1620,80', 'M1330,-20 V100', 'M1330,500 V920', 'M-20,740 H470', 'M760,700 V470'];
  const cars = [0, 1, 2, 3].map((i) => {
    const g = s('g', { class: 'm-car' }, rect(-33, -15, 66, 30, i ? 'm-body' : 'm-body lead', i ? 6 : 12), rect(-22, -7, 38, 14, 'm-roof', 4), ...(i ? [] : [path('M21,-10 q9,10 0,20 Z', 'm-dark')]));
    g.style.offsetPath = `path("${ROUTE}")`;
    g.style.offsetDistance = `${58 - i * 3.75}%`;
    g.style.animationDelay = `${i * 0.6}s`;
    return g;
  });
  return s('svg', { class: 'start-art map', viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
    s('g', { class: 'm-roads' }, ...roads.map((d) => path(d, ''))),
    path('M1040,960 C1100,820 1240,800 1300,700 S1520,640 1640,660', 'm-canal'),
    path(ROUTE, 'm-bed'), path(ROUTE, 'm-line'),
    place(250, 235, 92, 2.2, 'Buy a ticket', ...library()), place(790, 165, 92, 6.4, 'Catch a train', ...rotunda()), place(1010, 650, 88, 8.6, 'Lose the signal', ...clockTower()), place(1240, 160, 92, 11, 'Prove who you are', ...control()),
    ...cars);
}

/** A station with a train at the platform, checking in with the control room. */
export function stationScene(): SVGSVGElement {
  const track = (y: number): SVGElement[] => [
    ...Array.from({ length: 23 }, (_, i) => poly([iso(i * 0.5, y - 0.1), iso(i * 0.5 + 0.16, y - 0.1), iso(i * 0.5 + 0.16, y + 1.3), iso(i * 0.5, y + 1.3)], 'sleeper')),
    ...[0.2, 1].map((d) => line([iso(-0.2, y + d), iso(11.4, y + d)], 'rail'))];
  const post = (x: number, y: number): SVGElement => box(x, y, x + 0.12, y + 0.12, 0.35, 1.9, 'post');
  const folk = (x: number, y: number, cls: string): SVGElement => { const [px, py] = iso(x, y, 0.35); return s('g', { class: `folk ${cls}`, transform: `translate(${px} ${py})` }, s('path', { d: 'M-4,0 V-9 a4,4 0 0 1 8,0 V0 Z' }), s('circle', { cy: -16, r: 3.4 })); };
  const mast = iso(11.2, 6.6, 0), top: Pt = [mast[0], mast[1] - 74], roof = iso(12.7, 1.6, 2.4);
  const tree = (x: number, y: number): SVGElement => { const [px, py] = iso(x, y); return s('g', { class: 'tree', transform: `translate(${px} ${py})` }, s('path', { d: 'M0,0 V-10' }), s('circle', { cy: -17, r: 10 }), s('circle', { cx: -3, cy: -20, r: 5, class: 'lit' })); };
  const train = trainAt(3.4, 8.2);
  return s('svg', { class: 'start-art station', viewBox: '250 0 640 400', 'aria-hidden': 'true' },
    poly([iso(-0.6, -0.6), iso(14.8, -0.6), iso(14.8, 8.2), iso(-0.6, 8.2)], 'land'),
    ...[[0.4, 0.1], [2.4, 0], [4.6, 0.1], [7, 0]].map(([x, y]) => tree(x!, y!)),
    box(0, 0.8, 10, 2.9, 0, 0.35, 'platform'), line([iso(0.05, 2.7, 0.35), iso(9.95, 2.7, 0.35)], 'edge-line'),
    ...[0.6, 3.2, 5.8, 8.4].map((x) => post(x, 1.2)), folk(2.2, 2.2, ''), folk(4.6, 2.3, 'two'), folk(7.4, 2.2, ''),
    ...[0.6, 3.2, 5.8, 8.4].map((x) => post(x, 2.3)), box(0.2, 0.9, 9.4, 2.6, 1.9, 2.05, 'canopy'),
    box(11.5, 0.5, 13.9, 2.7, 0, 2.4, 'office'), ...[1.7, 1.1, 0.5].map((z) => side(2.7, 11.8, 13.6, z, z + 0.32, 'pane')),
    ...track(3.4), s('g', { class: 'unit good arriving' }, train),
    box(0, 5.1, 10, 7.2, 0, 0.35, 'platform'), line([iso(0.05, 5.3, 0.35), iso(9.95, 5.3, 0.35)], 'edge-line'),
    folk(1.6, 6.1, 'two'), folk(3.4, 6.3, 'you'), folk(6.2, 5.9, ''), ...[4.6, 7.4].map((x) => box(x, 6.4, x + 1, 6.75, 0.35, 0.6, 'bench')),
    path(`M${mast[0] - 9},${mast[1]} L${top[0]},${top[1]} L${mast[0] + 9},${mast[1]} M${mast[0] - 5},${mast[1] - 30} h10`, 'mast'),
    ...[10, 18, 26].map((r, i) => { const p = path(`M${top[0] - r * 0.7},${top[1] - r * 0.7} a${r},${r} 0 0 1 ${r * 1.4},0`, 'waves'); p.style.animationDelay = `${i * 0.25}s`; return p; }),
    path(`M${top[0]},${top[1]} Q${(top[0] + roof[0]) / 2 + 30},${top[1] - 40} ${roof[0]},${roof[1]}`, 'talk'),
    s('g', { class: 'ok-seal', transform: `translate(${roof[0]} ${roof[1] - 24})` }, s('circle', { r: 15 }), path('M-7,0 l5,6 l9,-11', '')));
}
