// The course sidebar: folders, lessons, progress and the credit.
import { h, s, setText } from '../dom';
import { COURSE, keyOf, LESSONS, nextUnfinished, readProgress, type Where } from './course';
import { load, save } from './store';

const NARROW = matchMedia('(max-width: 1180px)');
const PROFILE = 'https://www.linkedin.com/in/mukulmech/';

export const credit = (cls: string): HTMLElement =>
  h('p', { class: `credit ${cls}` }, 'Designed and created by ', h('a', { href: PROFILE, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Mukul Mech on LinkedIn, opens in a new tab' }, 'Mukul Mech ↗'),
    h('br'), 'An independent project, not made or endorsed by Petards.');

const icon = (cls: string, ...paths: string[]): SVGElement =>
  s('svg', { viewBox: '0 0 24 24', class: cls, 'aria-hidden': 'true' }, ...paths.map((d) => s('path', { d })));
const FOLDER = 'M2.5 19V5.5A1.5 1.5 0 0 1 4 4h5l2.2 2.5H20A1.5 1.5 0 0 1 21.5 8v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1Z';
const PAGE = 'M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3v5h5';

export class Sidebar {
  readonly el: HTMLElement;
  readonly menu = h('button', { type: 'button', class: 'menu', 'aria-controls': 'course' }, '☰ Contents');
  readonly shade = h('div', { class: 'shade', hidden: '' });
  private done = readProgress(load('progress'));
  private at = '';
  /** The wide layout remembers whether it was hidden. The narrow drawer always starts closed. */
  private wideOpen = load('sidebar') !== 'closed';
  private drawerOpen = false;
  /** Practice, Blueprints and Cheatsheets do not show the lesson list. */
  private used = true;
  private readonly links = new Map<string, HTMLAnchorElement>();
  private readonly folders = COURSE.map((f, i) => {
    const count = h('span', { class: 'n' });
    const list = h('ul', { id: `folder-${i + 1}` }, ...f.lessons.map((x) => {
      const a = h('a', { href: `#/${keyOf(x)}` }, icon('page', PAGE), h('span', {}, x.name), h('span', { class: 'tick' }));
      a.addEventListener('click', () => this.closeDrawer());
      this.links.set(keyOf(x), a);
      return h('li', {}, a);
    }));
    const head = h('button', { type: 'button', class: 'folder', 'aria-controls': list.id }, icon('chevron', 'm9 5 7 7-7 7'), icon('dir', FOLDER, 'M2.5 10h19'), h('span', { class: 'name' }, `${String(i + 1).padStart(2, '0')}. ${f.name}`), count);
    head.style.setProperty('--folder', f.colour);
    head.addEventListener('click', () => this.expand(i, Boolean(list.hidden)));
    return { f, head, list, count };
  });
  private readonly total = h('strong');
  private readonly bar = h('i');
  private readonly progress = h('button', { type: 'button', class: 'progress' }, h('span', {}, 'Progress'), this.total, h('span', { 'aria-hidden': 'true' }, '›'), this.bar);
  private readonly reset = h('button', { type: 'button', class: 'reset' }, 'Clear progress');

  constructor() {
    this.el = h('nav', { id: 'course', class: 'sidebar', 'aria-label': 'Course contents' },
      h('div', { class: 'course-head' }, icon('dir solid', FOLDER), h('h2', {}, 'Course'), h('span', { class: 'n' }, `${LESSONS.length} lessons`)),
      h('ol', { class: 'folders' }, ...this.folders.map((x) => h('li', {}, x.head, x.list))),
      h('div', { class: 'course-foot' }, this.progress, this.reset, credit('')));
    this.folders.forEach((_, i) => this.expand(i, false));
    this.progress.addEventListener('click', () => { this.closeDrawer(); location.hash = `#/${keyOf(nextUnfinished(this.done) ?? LESSONS[0]!)}`; });
    this.reset.addEventListener('click', () => { this.done.clear(); this.keep(); this.progress.focus(); });
    this.menu.addEventListener('click', () => {
      if (NARROW.matches) this.drawerOpen = !this.drawerOpen;
      else { this.wideOpen = !this.wideOpen; save('sidebar', this.wideOpen ? 'open' : 'closed'); }
      this.layout();
      if (NARROW.matches && this.drawerOpen) this.links.get(this.at)?.focus();
    });
    this.shade.addEventListener('click', () => this.closeDrawer());
    NARROW.addEventListener('change', () => { this.drawerOpen = false; this.layout(); });
    this.layout();
    this.draw();
  }

  get isDrawerOpen(): boolean { return this.drawerOpen; }

  use(on: boolean): void { this.used = on; this.menu.hidden = !on; this.drawerOpen = false; this.layout(); }

  closeDrawer(): void {
    if (!this.drawerOpen) return;
    this.drawerOpen = false;
    this.layout();
    this.menu.focus();
  }

  /** Mark where the viewer is, and open its folder when they move to a new one. */
  show(where: Where, at: number): void {
    const key = keyOf({ where, at });
    if (key === this.at) return;
    const holds = (k: string): number => COURSE.findIndex((f) => f.lessons.some((x) => keyOf(x) === k));
    const folder = holds(key);
    if (folder !== holds(this.at)) this.folders.forEach((_, i) => this.expand(i, i === folder));
    this.links.get(this.at)?.removeAttribute('aria-current');
    const link = this.links.get(key);
    link?.setAttribute('aria-current', 'page');
    this.at = key;
    link?.scrollIntoView({ block: 'nearest' });
  }

  finish(where: Where, at: number): void {
    const key = keyOf({ where, at });
    if (this.done.has(key)) return;
    this.done.add(key);
    this.keep();
  }

  private keep(): void { save('progress', JSON.stringify([...this.done])); this.draw(); }

  private expand(i: number, open: boolean): void {
    const { head, list } = this.folders[i]!;
    list.hidden = !open;
    head.setAttribute('aria-expanded', String(open));
  }

  private layout(): void {
    const open = this.used && (NARROW.matches ? this.drawerOpen : this.wideOpen);
    this.el.hidden = !open;
    this.shade.hidden = !(NARROW.matches && open);
    this.menu.setAttribute('aria-expanded', String(open));
  }

  private draw(): void {
    for (const { f, count } of this.folders) {
      const n = f.lessons.filter((x) => this.done.has(keyOf(x))).length;
      setText(count, `${n}/${f.lessons.length}`);
      count.classList.toggle('all', n === f.lessons.length);
    }
    for (const [key, a] of this.links) {
      const tick = a.querySelector('.tick')!;
      setText(tick, this.done.has(key) ? '✓' : '');
      if (this.done.has(key)) { tick.setAttribute('role', 'img'); tick.setAttribute('aria-label', 'finished'); } else { tick.removeAttribute('role'); tick.removeAttribute('aria-label'); }
    }
    const n = this.done.size, all = n === LESSONS.length;
    setText(this.total, `${n} / ${LESSONS.length}`);
    this.bar.style.width = `${(n / LESSONS.length) * 100}%`;
    this.progress.setAttribute('aria-label', `${n} of ${LESSONS.length} lessons finished. ${all ? 'Go back to the first lesson' : 'Go to the next unfinished lesson'}`);
    this.reset.hidden = !n;
  }
}
