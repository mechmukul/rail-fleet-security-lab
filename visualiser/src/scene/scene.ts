// Draws the railway and moves packets. It reads state and never changes it.
import { clock, reducedMotion, s, setText } from '../dom';
import type { LabEvent } from '../events';
import type { Focus } from '../lessons/offline';
import { PARTS, type PartId } from '../lessons/teach';
import { statusOf, timeLeft, type Fleet, type Status } from '../state';
import { box, iso, lengthOf, line, pointAt, poly, side, type Pt, trainAt } from './iso';

const ROW: Record<string, number> = { 'train-01': 2, 'train-02': 6, 'train-03': 10 };
const MAST: [number, number] = [8, 6.6];
const HUB: [number, number] = [12, 6.6];
const SPEED = 260;
const PAUSE = 0.12;
const MAX_PACKETS = 14;

const LOOK: Record<Status, { icon: string; word: string; tone: string }> = {
  waiting: { icon: '·', word: 'not enrolled', tone: 'idle' },
  trusted: { icon: '✓', word: 'trusted', tone: 'good' },
  offline: { icon: '!', word: 'no signal', tone: 'warn' },
  'offline-expired': { icon: '✕', word: 'expired', tone: 'bad' },
  'locked-out': { icon: '✕', word: 'locked out', tone: 'bad' },
};

const VIEW: Record<Focus, [number, number, number, number]> = {
  fleet: [0, 0, 900, 520],
  train: [60, 30, 780, 446],
  ca: [65, 35, 790, 455],
};

interface Packet { el: SVGGElement; path: Pt[]; stop: number; d: number; ok: boolean; cert: boolean; back: boolean; wait: number }
interface TrainView { g: SVGGElement; label: SVGGElement; word: SVGTextElement; left: SVGTextElement }

export class Scene {
  readonly svg = s('svg', { viewBox: VIEW.fleet.join(' '), role: 'group', class: 'scene' });
  private readonly layer = s('g');
  private readonly links = new Map<string, SVGElement>();
  private readonly trains = new Map<string, TrainView>();
  private readonly tunnel = s('g', { class: 'tunnel' });
  private readonly parts = new Map<PartId, SVGGElement>();
  private packets: Packet[] = [];
  private cam: number[] = [...VIEW.fleet];
  private blend?: { from: number[]; to: readonly number[]; k: number };

  constructor(private readonly onPick: (p: PartId, from: Element) => void) {
    const grid = s('g', { class: 'grid' });
    for (let i = -4; i <= 16; i += 2) grid.append(line([iso(i, -4), iso(i, 16)], ''), line([iso(-4, i), iso(16, i)], ''));

    const under = s('g');
    for (const [name, y] of Object.entries(ROW)) {
      under.append(line([iso(-3, y + 0.2), iso(5.4, y + 0.2)], 'rail'), line([iso(-3, y + 1), iso(5.4, y + 1)], 'rail'));
      const l = line(this.toMast(name), 'link');
      this.links.set(name, l);
      under.append(l, this.wire(this.toMast(name)));
    }
    under.append(
      line([iso(...MAST), iso(...HUB), iso(12, 3.6)], 'link'),
      line([iso(...HUB), iso(12, 9)], 'link'),
      this.wire([iso(...MAST), iso(...HUB), iso(12, 3.6)]), this.wire([iso(...HUB), iso(12, 9)]));

    const [mx, my] = iso(...MAST);
    const mast = s('g', { class: 'mast' },
      poly([iso(7.5, 6.1), iso(8.5, 6.1), iso(8.5, 7.1), iso(7.5, 7.1)], 'pad'),
      s('path', { d: `M${mx - 9},${my} L${mx},${my - 92} L${mx + 9},${my} M${mx - 6},${my - 28} H${mx + 6} M${mx - 4},${my - 56} H${mx + 4}` }),
      s('path', { class: 'waves', d: `M${mx - 10},${my - 102} a14 14 0 0 1 20 0 M${mx - 17},${my - 109} a24 24 0 0 1 34 0` }));

    const office = box(10.8, 0.8, 13.6, 3.4, 0, 2.6, 'office');
    for (const z of [0.5, 1.2, 1.9]) office.append(side(3.4, 11.1, 13.3, z, z + 0.32, 'pane'));
    const ca = box(10.9, 9, 13.1, 11.2, 0, 1.7, 'ca');
    const [cx, cy] = iso(12, 11.2, 0.95);
    ca.append(s('circle', { cx, cy, r: 11, class: 'dial' }), s('path', { class: 'dial', d: `M${cx - 11},${cy} h22 M${cx},${cy - 11} v22` }));

    const fleet = s('g');
    const labels = s('g');
    for (const name of Object.keys(ROW)) {
      const { body, label } = this.buildTrain(name);
      const part = this.part(name as PartId, body);
      fleet.append(part);
      if (name === 'train-02') fleet.append(this.part('tunnel', this.tunnel));
      label.addEventListener('click', () => this.onPick(name as PartId, part));
      labels.append(label);
    }

    const [ox, oy] = iso(12.2, 2.1, 4.6);
    const [ax, ay] = iso(12, 11.2);
    // The wide invisible pad makes the thin mast easy to select.
    mast.prepend(s('rect', { x: mx - 24, y: my - 125, width: 48, height: 170, class: 'hit' }));
    mast.append(tag(mx, my + 34, 'signal'));
    office.append(tag(ox, oy, 'back office'));
    ca.append(tag(ax, ay + 30, 'certificate authority'));
    this.svg.append(grid, under, this.part('office', office), fleet, this.part('signal', mast), this.part('ca', ca), labels, this.layer);
  }

  /** A wide invisible line, so a thin connection is easy to select. */
  private wire(path: Pt[]): SVGElement {
    const l = line(path, 'wire-hit');
    l.addEventListener('click', () => this.onPick('signal', this.parts.get('signal')!));
    return l;
  }

  private buildTrain(name: string): { body: SVGGElement; label: SVGGElement } {
    const y = ROW[name]!;
    const body = trainAt(y, 4);

    const [lx, ly] = iso(1.2, y, 2.5);
    const word = s('text', { x: lx, y: ly - 3, class: 'pill-word' });
    const left = s('text', { x: lx, y: ly + 13, class: 'pill-left' });
    const g = s('g', { class: 'unit' }, body);
    if (name === 'train-02') {
      this.tunnel.append(box(-1, y - 0.5, 4.7, y + 1.7, 0, 2), poly([iso(4.7, y - 0.1, 0), iso(4.7, y + 1.3, 0), iso(4.7, y + 1.3, 1.6), iso(4.7, y - 0.1, 1.6)], 'mouth'));
    }
    const label = s('g', { class: 'unit' }, s('rect', { x: lx - 74, y: ly - 20, width: 148, height: 40, rx: 5, class: 'pill' }), word, left);
    this.trains.set(name, { g, label, word, left });
    return { body: g, label };
  }

  /** Make a drawing selectable by mouse, touch and keyboard. */
  private part(id: PartId, g: SVGGElement): SVGGElement {
    const wrap = s('g', { class: 'part', role: 'button', tabindex: 0, 'aria-label': `Explain ${PARTS[id].name}` }, g);
    wrap.addEventListener('click', () => this.onPick(id, wrap));
    wrap.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      e.stopPropagation();
      this.onPick(id, wrap);
    });
    this.parts.set(id, wrap);
    return wrap;
  }

  select(id: PartId): void {
    for (const [k, g] of this.parts) {
      g.classList.toggle('selected', k === id);
      g.setAttribute('aria-pressed', String(k === id));
    }
  }

  private toMast(name: string): Pt[] {
    const y = ROW[name]! + 0.6;
    return y === MAST[1] ? [iso(4.1, y), iso(...MAST)] : [iso(4.1, y), iso(MAST[0], y), iso(...MAST)];
  }

  private route(name: string, to: 'office' | 'ca'): Pt[] {
    return [...this.toMast(name), iso(...HUB), to === 'office' ? iso(12, 3.6) : iso(12, 9)];
  }

  update(f: Fleet): void {
    for (const tr of f.trains) {
      const v = this.trains.get(tr.name);
      if (!v) continue;
      const look = LOOK[statusOf(tr)];
      for (const el of [v.g, v.label]) el.setAttribute('class', `unit ${look.tone}`);
      setText(v.word, `${look.icon} ${tr.name.replace('train-', 'Train ')} ${look.word}`);
      const left = timeLeft(tr, f.t);
      setText(v.left, left === undefined ? 'no certificate' : `certificate ${clock(left)} left`);
      this.links.get(tr.name)?.setAttribute('class', `link ${tr.linkUp ? '' : 'cut'}`);
      if (tr.name === 'train-02') {
        this.tunnel.classList.toggle('on', !tr.linkUp);
        this.parts.get('tunnel')!.setAttribute('tabindex', tr.linkUp ? '-1' : '0');
        this.parts.get('tunnel')!.setAttribute('aria-hidden', String(tr.linkUp));
      }
    }
    this.svg.setAttribute('aria-label', f.trains.map((x) => `${x.name} ${LOOK[statusOf(x)].word}`).join(', '));
  }

  /** Animate an event as a packet. The state is already correct without this. */
  show(e: LabEvent): void {
    if (reducedMotion() || !(e.actor in ROW) || this.packets.length >= MAX_PACKETS) return;
    const cert = ['enrolled', 'renewed', 'reprovisioned', 'renew_refused', 'renew_failed'].includes(e.type);
    if (!cert && e.type !== 'telemetry_ok' && e.type !== 'telemetry_refused') return;
    const lost = e.type === 'renew_failed';
    const path = lost ? this.toMast(e.actor) : this.route(e.actor, cert ? 'ca' : 'office');
    const el = s('g', { class: `packet ${cert ? 'cert' : 'data'}` },
      cert ? s('path', { d: 'M-7,-9 H4 L8,-5 V9 H-7 Z M-3,-2 H4 M-3,2 H4' }) : s('circle', { r: 4.5 }), s('circle', { r: 15, class: 'hit' }));
    el.addEventListener('click', () => this.onPick(cert ? 'certificate' : 'message', el));
    const p: Packet = {
      el, path, stop: lengthOf(path) * (lost ? 0.45 : 1), d: 0, cert, back: false, wait: 0,
      ok: !lost && e.type !== 'renew_refused' && e.type !== 'telemetry_refused',
    };
    this.place(p);
    this.layer.append(el);
    this.packets.push(p);
  }

  private place(p: Packet): void {
    const [x, y] = pointAt(p.path, p.d);
    p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }

  private burst([x, y]: Pt, ok: boolean): void {
    const g = s('g', { transform: `translate(${x} ${y})`, class: `burst ${ok ? 'ok' : 'no'}` }, s('circle', { r: 9 }));
    if (!ok) g.append(s('path', { d: 'M-5,-5 L5,5 M5,-5 L-5,5' }));
    this.layer.append(g);
    setTimeout(() => g.remove(), 700);
  }

  /** frozen holds packets still while the viewer has paused. */
  frame(dt: number, frozen = false): void {
    if (this.blend) {
      const b = this.blend;
      b.k = Math.min(1, b.k + dt / 0.6);
      const e = 1 - (1 - b.k) ** 3;
      this.cam = b.from.map((n, i) => n + (b.to[i]! - n) * e);
      this.svg.setAttribute('viewBox', this.cam.map((n) => n.toFixed(1)).join(' '));
      if (b.k >= 1) this.blend = undefined;
    }
    if (frozen) return;
    this.packets = this.packets.filter((p) => {
      if (p.wait > 0) { p.wait -= dt; return true; }
      p.d += SPEED * dt * (p.back ? -1 : 1);
      if (p.back ? p.d > 0 : p.d < p.stop) { this.place(p); return true; }
      this.burst(pointAt(p.path, p.back ? 0 : p.stop), p.ok);
      if (p.ok && p.cert && !p.back) {
        // An issued certificate travels back to the train.
        p.back = true; p.d = p.stop; p.wait = PAUSE;
        p.el.classList.add('issued');
        return true;
      }
      p.el.remove();
      return false;
    });
  }

  focus(f: Focus): void {
    const to = VIEW[f];
    if (reducedMotion()) {
      this.blend = undefined;
      this.cam = [...to];
      this.svg.setAttribute('viewBox', to.join(' '));
    } else this.blend = { from: [...this.cam], to, k: 0 };
  }

  clear(): void {
    this.packets = [];
    this.layer.replaceChildren();
  }
}

function tag(x: number, y: number, text: string): SVGTextElement { return s('text', { x, y, class: 'tag' }, text); }
