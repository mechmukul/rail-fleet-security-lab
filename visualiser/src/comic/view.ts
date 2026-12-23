// The comic reader. The view moves from panel to panel, then shows the whole page.
import { asset } from '../assets';
import { h, reducedMotion, s, setText } from '../dom';
import { mix, span } from '../journey/motion';
import { drawAsk } from '../panels/ask';
import { Timeline } from '../timeline';
import { COMICS, PAGE_H, PAGE_W, schedule, type Box, type Page } from './comics';

const FULL: Box = [0, 0, PAGE_W, PAGE_H];
const MOVE = 0.8;
const PAPER = 'https://doi.org/10.1016/j.compeleceng.2026.110994';

const button = (text: string, on: () => void, cls = ''): HTMLButtonElement => {
  const b = h('button', { type: 'button', class: cls }, text);
  b.addEventListener('click', on);
  return b;
};
const outside = (href: string, name: string): HTMLAnchorElement => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, `${name} ↗`);
const file = (comic: number, page: number): string => asset(`comics/${COMICS[comic]!.file}-${String(page + 1).padStart(2, '0')}.jpg`);

export class ComicView {
  readonly el: HTMLElement;
  comic = 0;
  page = 0;
  private readonly tl = new Timeline();
  private plan = schedule(COMICS[0]!.pages[0]!);
  private whole = false;
  private readonly image = s('image', { width: PAGE_W, height: PAGE_H });
  private readonly shade = s('path', { class: 'c-shade', 'fill-rule': 'evenodd' });
  private readonly svg = s('svg', { viewBox: FULL.join(' '), role: 'img', class: 'c-page' }, this.image, this.shade);
  private readonly count = h('p', { class: 'count' });
  private readonly title = h('h2');
  private readonly plain = h('p', { class: 'j-text', 'aria-live': 'polite' });
  private readonly script = h('ol', { class: 'c-script' });
  private readonly check = h('section', { class: 'c-check' });
  private readonly ask = h('section', { class: 'j-ask' });
  private readonly more = h('p', { class: 'c-more' });
  private readonly play = button('', () => this.toggle(), 'play');
  private readonly fit = button('Whole page', () => { this.whole = !this.whole; this.render(); });
  private readonly back = button('Back', () => this.step(-1));
  private readonly next = button('', () => this.step(1), 'primary');
  private lines: HTMLButtonElement[] = [];

  constructor(private readonly on: { open: (comic: number, page: number) => void; before: () => void; after: () => void; finish: (comic: number) => void }) {
    this.el = h('main', { class: 'journey comic' },
      h('div', { class: 'j-left' }, h('div', { class: 'j-stage' }, this.svg),
        h('section', { class: 'j-words' }, this.count, this.title, this.plain,
          h('div', { class: 'j-move' }, this.back, this.play, this.next, this.fit, h('span', { class: 'hint' }, reducedMotion() ? 'Select a line to see its panel' : '↻ Repeats until you select Next')))),
      h('aside', {}, h('section', { class: 'c-say' }, h('h3', {}, 'What they say'), h('p', { class: 'hint' }, 'Select a line to go to its panel.'), this.script), this.check, this.ask,
        h('section', { class: 'c-about' }, this.more, h('p', { class: 'hint' }, 'Teaching comic made with Gemini Notebook, based on ', outside(PAPER, 'Abukeshek, Al-Mhiqani, Parkinson, Khan and Bearfield (2026)'), ', shared under CC BY.'))));
  }

  private get current(): Page { return COMICS[this.comic]!.pages[this.page]!; }

  open(comic: number, page = 0): void {
    this.comic = Math.min(COMICS.length - 1, Math.max(0, comic));
    const c = COMICS[this.comic]!;
    this.page = Math.min(c.pages.length - 1, Math.max(0, page));
    const pg = this.current;
    this.image.setAttribute('href', file(this.comic, this.page));
    if (c.pages[this.page + 1]) new Image().src = file(this.comic, this.page + 1);
    this.svg.setAttribute('aria-label', `Comic page: ${pg.title}. The words are listed under What they say.`);
    setText(this.count, `${c.name}, page ${this.page + 1} of ${c.pages.length}`);
    setText(this.title, pg.title);
    setText(this.plain, pg.plain);
    this.lines = pg.panels.map((_, i) => button('', () => this.jump(i), 'c-line'));
    this.lines.forEach((b, i) => b.append(...pg.panels[i]!.say.map((t) => h('span', {}, t))));
    this.script.replaceChildren(...this.lines.map((b) => h('li', {}, b)));
    this.check.hidden = !pg.check;
    if (pg.check) this.check.replaceChildren(h('h3', {}, 'Check the story'), h('p', {}, pg.check.text), ...(pg.check.source ? [h('p', { class: 'hint' }, 'Source: ', outside(pg.check.source.href, pg.check.source.name))] : []));
    drawAsk(this.ask, `comic/${c.id}/${this.page}`, pg.ask);
    this.more.hidden = !pg.link;
    if (pg.link) this.more.replaceChildren('See it in the course: ', h('a', { href: pg.link.href }, pg.link.name));
    const last = this.page === c.pages.length - 1;
    setText(this.next, !last ? 'Next page' : COMICS[this.comic + 1] ? `Next: ${COMICS[this.comic + 1]!.name}` : 'Start the lab');
    this.next.classList.remove('ready');
    this.whole = false;
    this.plan = schedule(pg);
    this.tl.load(0, this.plan.end, this.plan.end);
    this.tl.repeat = !reducedMotion();
    this.tl.playing = !reducedMotion();
    this.el.querySelector('aside')!.scrollTop = 0;
    this.on.open(this.comic, this.page);
    this.render();
  }

  step(by: number): void {
    const pages = COMICS[this.comic]!.pages.length;
    if (by > 0 && this.page === pages - 1) {
      this.on.finish(this.comic);
      if (COMICS[this.comic + 1]) this.open(this.comic + 1); else this.on.after();
    } else if (by < 0 && this.page === 0) {
      if (this.comic > 0) this.open(this.comic - 1, COMICS[this.comic - 1]!.pages.length - 1); else this.on.before();
    } else this.open(this.comic, this.page + by);
  }

  /** Hold on one panel so it can be read. */
  private jump(i: number): void {
    this.whole = false;
    this.tl.seek(this.plan.starts[i]! + MOVE);
    this.render();
  }
  toggle(): void { this.whole = false; this.tl.toggle(); this.render(); }
  replay(): void { this.whole = false; this.tl.replay(); this.render(); }

  frame(dt: number): void {
    if (!this.tl.playing) return;
    if (this.tl.tick(dt).restarted) {
      this.next.classList.add('ready');
      if (this.page === COMICS[this.comic]!.pages.length - 1) this.on.finish(this.comic);
    }
    this.render();
  }

  private render(): void {
    const t = this.tl.t, { starts, end } = this.plan;
    const boxes = [FULL, ...this.current.panels.map((x) => x.box), FULL];
    const from = [0, ...starts, end - 2];
    let n = 0;
    while (n + 1 < from.length && t >= from[n + 1]!) n++;
    const k = n ? span(t, from[n]!, from[n]! + MOVE) : 1;
    const b = this.whole ? FULL : boxes[n]!.map((v, i) => mix(boxes[Math.max(0, n - 1)]![i]!, v, k)) as Box;
    const pad = 10;
    this.svg.setAttribute('viewBox', [b[0] - pad, b[1] - pad, b[2] + pad * 2, b[3] + pad * 2].map((v) => v.toFixed(1)).join(' '));
    this.shade.setAttribute('d', `M-900,-900H1900V1500H-900Z M${b[0].toFixed(1)},${b[1].toFixed(1)}h${b[2].toFixed(1)}v${b[3].toFixed(1)}h${(-b[2]).toFixed(1)}Z`);
    this.lines.forEach((l, i) => { if (!this.whole && i === n - 1) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    this.fit.setAttribute('aria-pressed', String(this.whole));
    setText(this.play, this.tl.playing ? '❚❚ Pause' : '▶ Play');
    this.play.setAttribute('aria-label', this.tl.playing ? 'Pause' : 'Play');
  }
}
