// The picture of an exercise or a blueprint: objects, the lines between them and what travels along the lines.
import { h, reducedMotion, s } from '../dom';
import { during, fade, mix, put, span } from '../journey/motion';
import { card, letter, words } from '../journey/props';
import { icon } from './icons';
import { object, rect } from './objects';
import type { Link, Readout, Scene } from './types';

const TRIP = 3.4;
const cargo = (l: Link): SVGElement => (l.carry === 'certificate' ? card().el : letter(l.carry === 'bad' ? 'bad' : ''));

export function drawScene(root: SVGGElement, scene: Scene): (t: number) => void {
  const at = new Map(scene.nodes.map((n) => [n.id, n]));
  const nodes = scene.nodes.map((n) => ({ n, el: object(n) }));
  const zones = (scene.zones ?? []).map((z) => s('g', { class: `zone ${z.tone ?? ''}` }, rect(z.x, z.y, z.w, z.h, '', 12), s('text', { x: z.x + 12, y: z.y + 20 }, z.label)));
  const links = (scene.links ?? []).map((l, i) => {
    const a = at.get(l.from)!, b = at.get(l.to)!, load = cargo(l), cross = words('✕', 'link-cross', (a.x + b.x) / 2, (a.y + b.y) / 2 + 7);
    return { l, a, b, load, cross, late: (i * 0.45) % TRIP, line: s('path', { d: `M${a.x},${a.y} L${b.x},${b.y}`, class: l.cut ? 'cut-line' : 'return' }) };
  });
  root.replaceChildren(...zones, ...links.map((x) => x.line), ...links.filter((x) => x.l.cut).map((x) => x.cross), ...nodes.map((x) => x.el), ...links.map((x) => x.load));
  return (t) => {
    nodes.forEach(({ n, el }, i) => put(el, n.x, n.y, mix(0.7, 1, span(t, i * 0.05, i * 0.05 + 0.35)), span(t, i * 0.05, i * 0.05 + 0.3)));
    for (const { l, a, b, load, late, line, cross } of links) {
      fade(line, span(t, 0.35, 0.75)); fade(cross, span(t, 0.35, 0.75));
      const mine = (t - 0.8 - late) % TRIP, k = Math.max(0, mine) / (TRIP - 0.6);
      if (l.quiet || t < 0.8 + late || k > 1) { fade(load, 0); continue; }
      const p = l.cut ? mix(0.2, 0.46, k) : mix(0.2, 0.8, k);
      put(load, mix(a.x, b.x, p), mix(a.y, b.y, p), l.carry === 'certificate' ? 0.3 : 0.85, during(k, 0, 1, 0.12));
    }
  };
}

/** The picture with its numbers on top and buttons to pause and replay. It keeps moving until paused. */
export class Stage {
  readonly el: HTMLElement;
  private readonly root = s('g');
  private readonly svg = s('svg', { viewBox: '0 0 640 410', role: 'img', class: 'j-picture' }, this.root);
  private readonly numbers = h('dl', { class: 'numbers' });
  private readonly play = h('button', { type: 'button' });
  private draw: (t: number) => void = () => undefined;
  private t = 0;
  private playing = !reducedMotion();

  constructor(onPick: (id: string) => void = () => undefined) {
    const again = h('button', { type: 'button' }, icon('replay', 16), 'Replay');
    again.addEventListener('click', () => { this.t = 0; this.playing = true; this.show(); });
    this.play.addEventListener('click', () => this.toggle());
    this.svg.addEventListener('click', (e) => { const id = (e.target as Element).closest('[data-node]')?.getAttribute('data-node'); if (id) onPick(id); });
    this.el = h('div', { class: 's-stage' }, h('div', { class: 's-top' }, this.numbers, h('div', { class: 's-buttons' }, again, this.play)), h('div', { class: 's-picture' }, this.svg));
    this.show();
  }
  /** `still` skips the entrance. A paused picture does too, or it would stay empty. */
  set(scene: Scene, readouts: Readout[], still = false): void {
    this.svg.setAttribute('aria-label', scene.alt);
    this.numbers.replaceChildren(...readouts.map(([name, value, tone]) => h('div', { 'data-tone': tone || 'idle' }, h('dt', {}, name), h('dd', {}, value))));
    this.draw = drawScene(this.root, scene);
    this.t = still || !this.playing ? 0.79 : 0;
    this.draw(this.t);
  }
  mark(ids: string[], cls: string): void { for (const e of this.root.querySelectorAll('[data-node]')) e.classList.toggle(cls, ids.includes(e.getAttribute('data-node')!)); }
  toggle(): void { this.playing = !this.playing; this.show(); }
  frame(dt: number): void { if (!this.playing) return; this.t += dt; this.draw(this.t); }
  private show(): void { this.play.replaceChildren(icon(this.playing ? 'pause' : 'play', 16), this.playing ? 'Pause' : 'Play'); }
}
