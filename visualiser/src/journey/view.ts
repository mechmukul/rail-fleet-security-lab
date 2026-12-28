// One stop of the journey: the picture, its steps, and two tabs to learn and to try.
import { h, reducedMotion, s, setText } from '../dom';
import { drawAsk } from '../panels/ask';
import { Timeline } from '../timeline';
import { ACTIVITIES } from '../try';
import { MAKER, PRODUCTS } from './products';
import { JOURNEY_STEPS, type Step } from './steps';
import { BEHIND, JOURNEY, STOPS } from './stops';
import type { Draw, Level, Mode, Stop } from './types';

const ICON: Record<Level, string> = { info: '·', good: '✓', warn: '!', bad: '✕' };
const SPEEDS = [1, 0.5, 2];
type TabId = 'learn' | 'try';

const button = (text: string, on: () => void, cls = ''): HTMLButtonElement => {
  const b = h('button', { type: 'button', class: cls }, text);
  b.addEventListener('click', on);
  return b;
};

export class JourneyView {
  readonly el: HTMLElement;
  index = 0;
  private mode!: Mode;
  private steps: Step[] = [];
  private at = 0;
  /** True once the viewer has been sent to the activity of this stop. */
  private tried = false;
  private draw: Draw = () => undefined;
  private readonly tl = new Timeline();
  private readonly root = s('g');
  private readonly svg = s('svg', { viewBox: '0 0 640 410', role: 'img', class: 'j-picture' }, this.root);
  private readonly count = h('p', { class: 'count' });
  private readonly title = h('h2');
  private readonly modes = h('div', { class: 'j-modes', role: 'group', 'aria-label': 'Ways this can go' });
  private readonly rail = h('ol', { class: 'rail-steps', 'aria-label': 'Steps' });
  private readonly what = h('p', { class: 'what' });
  private readonly why = h('p', { class: 'whybox' });
  private readonly play = button('', () => this.toggle(), 'play');
  private readonly back = button('Back', () => this.step(-1));
  private readonly next = button('', () => this.step(1), 'primary');
  private readonly speed = button('1×', () => { this.tl.speed = SPEEDS[(SPEEDS.indexOf(this.tl.speed) + 1) % SPEEDS.length]!; this.showSpeed(); });
  private readonly whole = h('input', { type: 'checkbox' });

  private readonly tabs: Record<TabId, HTMLButtonElement> = { learn: this.tab('learn', 'Learn'), try: this.tab('try', 'Try it') };
  private readonly summary = h('p');
  private readonly note = h('p', { class: 'hint' });
  private readonly sources = h('p', { class: 'hint j-sources' });
  private readonly listTitle = h('h3');
  private readonly listHint = h('p', { class: 'hint' });
  private readonly log = h('ol', { class: 'j-log' });
  private readonly socBox = h('section', { class: 'j-soc' }, this.listTitle, this.listHint, this.log);
  private readonly kit = h('section', { class: 'j-kit' });
  private readonly activity = h('div', { class: 'activity' });
  private readonly ask = h('section', { class: 'j-ask' });
  private readonly panes: Record<TabId, HTMLElement> = {
    learn: this.pane('learn', 'Learn', h('h3', {}, 'The short version'), this.summary, this.note, this.sources, this.socBox, this.kit),
    try: this.pane('try', 'Try it', this.activity, this.ask),
  };
  private lines: HTMLElement[] = [];

  constructor(private readonly onOpen: (i: number) => void, private readonly onDone: () => void, private readonly onSeen: (i: number) => void) {
    this.whole.addEventListener('change', () => this.render());
    this.el = h('main', { class: 'journey' },
      h('div', { class: 'j-left' }, h('div', { class: 'j-stage' }, this.svg),
        h('section', { class: 'j-words' }, h('div', { class: 'j-head' }, this.count, this.title), this.modes, this.rail,
          h('div', { class: 'explain', 'aria-live': 'polite' }, this.what, this.why),
          h('div', { class: 'j-move' }, this.back, this.play, this.next, this.speed, h('label', { class: 'key' }, this.whole, 'Play all steps')))),
      h('aside', { class: 'tabbed' }, h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Lesson panels' }, ...Object.values(this.tabs)), ...Object.values(this.panes)));
    this.showSpeed();
    this.openTab('learn');
  }

  private get stop(): Stop { return STOPS[this.index]!; }

  private tab(id: TabId, name: string): HTMLButtonElement {
    const b = button(name, () => this.openTab(id));
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', `pane-${id}`);
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.stopPropagation();
      const to = id === 'learn' ? 'try' : 'learn';
      this.openTab(to);
      this.tabs[to].focus();
    });
    return b;
  }
  private pane(id: TabId, name: string, ...kids: HTMLElement[]): HTMLElement { return h('div', { id: `pane-${id}`, class: 'tab-pane', role: 'tabpanel', 'aria-label': name }, ...kids); }
  private openTab(id: TabId): void {
    for (const x of Object.keys(this.tabs) as TabId[]) {
      this.tabs[x].setAttribute('aria-selected', String(x === id));
      this.tabs[x].tabIndex = x === id ? 0 : -1;
      this.panes[x].hidden = x !== id;
    }
  }
  private showSpeed(): void { setText(this.speed, `${this.tl.speed}×`); this.speed.setAttribute('aria-label', `Speed ${this.tl.speed} times. Select to change`); }

  /** Open a stop at its start, at its end, or at one step of one version. */
  open(i: number, at: { end?: boolean; mode?: string; step?: number } = {}): void {
    this.index = Math.min(STOPS.length - 1, Math.max(0, i));
    const st = this.stop;
    this.tried = false;
    this.onOpen(this.index);
    setText(this.count, this.index < JOURNEY.length ? `Your journey, stop ${this.index + 1} of ${JOURNEY.length}` : `Behind the train, part ${this.index - JOURNEY.length + 1} of ${BEHIND.length}`);
    setText(this.title, st.title);
    this.svg.setAttribute('aria-label', st.alt);
    const [listTitle, listHint] = st.list ?? ['What the SOC sees', 'Security operations centre'];
    setText(this.listTitle, listTitle);
    setText(this.listHint, listHint);
    this.modes.replaceChildren(...st.modes.map((m) => {
      const b = button(m.label, () => this.choose(m), m.bad ? 'what-if' : '');
      b.dataset.id = m.id;
      return b;
    }));
    this.modes.hidden = st.modes.length < 2;
    this.drawKit(st);
    const a = ACTIVITIES[st.id]!, box = h('div');
    this.activity.replaceChildren(h('h3', {}, a.title), h('p', { class: 'how' }, a.how), box);
    a.mount(box);
    this.openTab('learn');
    this.choose(st.modes.find((y) => y.id === at.mode) ?? st.modes[0]!, at.end ? Infinity : (at.step ?? 1) - 1);
  }

  private choose(m: Mode, step = 0): void {
    const st = this.stop, asked = m.ask ? m : st.modes.find((x) => x.ask);
    this.mode = m;
    this.steps = JOURNEY_STEPS[`${st.id}/${m.id}`]!;
    for (const b of this.modes.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.id === m.id));
    setText(this.summary, m.text);
    setText(this.note, m.note ?? '');
    this.note.hidden = !m.note;
    this.sources.hidden = !m.sources;
    if (m.sources) this.sources.replaceChildren('Sources: ', ...m.sources.flatMap((x, i) => [i ? ', ' : '', h('a', { href: x.href, target: '_blank', rel: 'noopener noreferrer' }, `${x.name} ↗`)]));
    this.root.replaceChildren();
    this.draw = st.build(this.root, m.id);
    this.socBox.hidden = !m.soc.length;
    this.lines = m.soc.map((e) => h('li', { 'data-tone': e.level }, h('b', { 'aria-hidden': 'true' }, ICON[e.level]), h('span', {}, h('strong', {}, `${e.from}:`), ` ${e.text}`)));
    this.log.replaceChildren(...this.lines);
    drawAsk(this.ask, `${st.id}/${asked?.id ?? ''}`, asked?.ask);
    this.rail.replaceChildren(...this.steps.map(([, name], i) => h('li', {}, button(`${i + 1}. ${name}`, () => this.goTo(i)))));
    this.goTo(Math.min(this.steps.length - 1, Math.max(0, step || 0)));
  }

  private drawKit(st: Stop): void {
    this.kit.hidden = !st.products;
    if (!st.products) return;
    this.kit.replaceChildren(h('h3', {}, 'Equipment at this stop'), h('p', { class: 'hint' }, `Made by ${MAKER}. Select one to see what it does.`), ...st.products.map((id) => {
      const p = PRODUCTS[id];
      return h('details', { name: 'kit' }, h('summary', {}, p.name), h('p', {}, p.does), h('p', { class: 'fit' }, h('strong', {}, 'Where security fits: '), p.security));
    }));
  }

  private goTo(i: number): void {
    this.at = i;
    const [until, , what, why] = this.steps[i]!, from = i ? this.steps[i - 1]![0] : 0;
    [...this.rail.children].forEach((li, n) => { const b = li.firstElementChild!; if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('done', n < i); });
    setText(this.what, what);
    this.why.replaceChildren(h('strong', {}, 'Why it matters: '), why);
    this.tl.load(from, until, until - from);
    this.tl.repeat = !reducedMotion();
    if (reducedMotion()) this.tl.seek(until); else this.tl.playing = true;
    this.next.classList.remove('ready');
    this.back.disabled = this.index === 0 && i === 0;
    this.nameNext();
    this.render();
  }

  private nameNext(): void {
    const more = this.steps[this.at + 1], after = STOPS[this.index + 1];
    setText(this.next, more ? `Next step: ${more[1]}` : !this.tried ? 'Now try it yourself' : after ? `Next: ${after.short}` : 'Next: The comics');
  }

  /** Next goes through the steps, then to the activity, then to the next stop. */
  step(by: number): void {
    if (by < 0) {
      if (this.at > 0) this.goTo(this.at - 1);
      else if (this.index > 0) this.open(this.index - 1, { end: true });
      return;
    }
    if (this.at < this.steps.length - 1) { this.goTo(this.at + 1); return; }
    this.onSeen(this.index);
    if (!this.tried) {
      this.tried = true;
      this.openTab('try');
      this.nameNext();
      this.activity.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (this.index === STOPS.length - 1) this.onDone(); else this.open(this.index + 1);
  }
  toggle(): void { this.tl.toggle(); this.render(); }
  replay(): void { this.tl.replay(); this.render(); }

  frame(dt: number): void {
    if (!this.tl.playing) return;
    if (this.tl.tick(dt).restarted) {
      if (this.whole.checked) { this.goTo((this.at + 1) % this.steps.length); return; }
      this.next.classList.add('ready');
    }
    this.render();
  }

  private render(): void {
    const t = this.tl.t;
    this.draw(t);
    this.mode.soc.forEach((e, i) => {
      const on = t >= e.at;
      this.lines[i]!.classList.toggle('on', on);
      if (on) this.lines[i]!.classList.add('seen'); // stays readable when the step plays again
    });
    setText(this.play, this.tl.playing ? '❚❚ Pause' : '▶ Play');
  }
}
