// The start screen: two pages that swipe away to reveal the course.
import { h, reducedMotion } from '../dom';
import { mapScene, stationScene } from './scenes';

const SLIDE = 650;
const button = (text: string, on: () => void, cls = ''): HTMLButtonElement => {
  const b = h('button', { type: 'button', class: cls }, text);
  b.addEventListener('click', on);
  return b;
};

export class StartScreen {
  readonly el: HTMLElement;
  private page = 0;
  private readonly track: HTMLElement;
  private readonly pages: HTMLElement[];
  private grip?: { x: number; y: number; id: number };
  private moved = false;
  private busy = 0;

  constructor(credit: HTMLElement, private readonly on: { page: (n: number) => void; leave: (to: 'journey' | 'lab') => void }) {
    const first = h('section', { class: 'start-page start-film', 'aria-label': 'Welcome' }, mapScene(),
      h('div', { class: 'start-card' }, h('h1', {}, 'Rail Fleet Security Lab'), h('p', {}, 'What keeps a connected railway safe? Follow one journey from Birmingham New Street and find out.'),
        h('div', { class: 'start-row' }, button('Start', () => this.go(1), 'primary'), h('span', { class: 'swipe', 'aria-hidden': 'true' }, 'or swipe ', h('i', {}, '→'))), credit));
    const second = h('section', { class: 'start-page start-station', 'aria-label': 'About the course' }, stationScene(),
      h('div', { class: 'start-card' }, h('h2', {}, 'One journey, three parts'),
        h('ol', {}, h('li', {}, h('strong', {}, 'The journey. '), 'Buy a ticket, catch a train, and see what the security team sees.'), h('li', {}, h('strong', {}, 'The comics. '), 'Two short stories about attacks, and how to rehearse for them.'), h('li', {}, h('strong', {}, 'The lab. '), 'One honest train gets locked out. Find out why, and fix it.')),
        h('div', { class: 'start-row' }, button('Begin the journey', () => this.go(2), 'primary'), button('Go to the lab', () => this.go(2, 'lab')))));
    this.pages = [first, second];
    this.track = h('div', { class: 'start-track' }, first, second);
    this.el = h('div', { class: 'start', hidden: '' }, this.track);
    this.listen();
  }

  get isOpen(): boolean { return !this.el.hidden; }

  open(page: number): void {
    clearTimeout(this.busy);
    this.busy = 0;
    this.el.hidden = false;
    this.settle(page, false);
  }

  close(): void {
    clearTimeout(this.busy);
    this.busy = 0;
    this.el.hidden = true;
  }

  go(page: number, to: 'journey' | 'lab' = 'journey'): void {
    if (this.busy || page < 0) return this.settle(this.page, true);
    const slide = reducedMotion() ? 0 : SLIDE;
    if (page < this.pages.length) {
      this.settle(page, true);
      this.busy = window.setTimeout(() => { this.busy = 0; }, slide);
      return;
    }
    // Draw the course first, so it is there as this screen slides away.
    this.on.leave(to);
    this.el.hidden = false;
    this.settle(this.pages.length, true);
    this.busy = window.setTimeout(() => this.close(), slide);
  }

  private settle(page: number, smooth: boolean): void {
    this.page = page;
    this.track.style.transition = smooth && !reducedMotion() ? `transform ${SLIDE}ms cubic-bezier(.2,.7,.2,1)` : 'none';
    this.track.style.transform = `translateX(${-page * 100}%)`;
    this.pages.forEach((p, i) => { p.inert = i !== page; });
    this.el.dataset.page = String(page); // Only the page on show is animated.
    if (page < this.pages.length) {
      this.on.page(page);
      this.pages[page]!.querySelector<HTMLElement>('.primary')!.focus({ preventScroll: true });
    }
  }

  /** Returns true when the key was used. */
  key(e: KeyboardEvent): boolean {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') this.go(this.page + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') this.go(this.page - 1);
    else return false;
    e.preventDefault();
    return true;
  }

  private listen(): void {
    const { el, track } = this;
    el.addEventListener('pointerdown', (e) => { this.moved = false; if (!this.busy && e.button === 0) this.grip = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
    el.addEventListener('pointermove', (e) => {
      if (this.grip?.id !== e.pointerId) return;
      const dx = e.clientX - this.grip.x;
      if (!this.moved && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - this.grip.y))) return;
      if (!this.moved) { this.moved = true; el.setPointerCapture(e.pointerId); }
      track.style.transition = 'none';
      // Pulling back past the first page meets resistance.
      track.style.transform = `translateX(calc(${-this.page * 100}% + ${this.page === 0 && dx > 0 ? dx / 4 : dx}px))`;
    });
    const end = (e: PointerEvent): void => {
      if (this.grip?.id !== e.pointerId) return;
      const dx = e.type === 'pointercancel' ? 0 : e.clientX - this.grip.x;
      this.grip = undefined;
      if (this.moved) this.go(this.page + (dx < -60 ? 1 : dx > 60 ? -1 : 0));
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    // A swipe that began on a button or link is not a click.
    el.addEventListener('click', (e) => { if (this.moved) { e.preventDefault(); e.stopPropagation(); this.moved = false; } }, true);
    let sum = 0, last = 0;
    el.addEventListener('wheel', (e) => {
      const now = performance.now();
      if (now - last > 250) sum = 0;
      last = now;
      if (this.busy) { sum = 0; return; }
      sum += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(sum) < 80) return;
      const by = Math.sign(sum);
      sum = 0;
      if (this.page + by >= 0) this.go(this.page + by);
    }, { passive: true });
  }
}
