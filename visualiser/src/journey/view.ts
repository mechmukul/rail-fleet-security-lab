// The full-screen journey: picture, SOC screen, choices and controls.
import { h, reducedMotion, s, setText } from '../dom';
import { drawAsk } from '../panels/ask';
import { Timeline } from '../timeline';
import { MAKER, PRODUCTS } from './products';
import { BEHIND, JOURNEY, STOPS } from './stops';
import type { Draw, Level, Mode, Stop } from './types';

const ICON: Record<Level, string> = { info: '·', good: '✓', warn: '!', bad: '✕' };

const button = (text: string, on: () => void, cls = '', label = text): HTMLButtonElement => {
  const b = h('button', { type: 'button', class: cls, 'aria-label': label }, text);
  b.addEventListener('click', on);
  return b;
};

export class JourneyView {
  readonly el: HTMLElement;
  index = 0;
  private mode!: Mode;
  private draw: Draw = () => undefined;
  private readonly tl = new Timeline();
  private readonly root = s('g');
  private readonly svg = s('svg', { viewBox: '0 0 640 410', role: 'img', class: 'j-picture' }, this.root);
  private readonly count = h('p', { class: 'count' });
  private readonly title = h('h2');
  private readonly text = h('p', { class: 'j-text', 'aria-live': 'polite' });
  private readonly note = h('p', { class: 'hint' });
  private readonly sources = h('p', { class: 'hint j-sources' });
  private readonly listTitle = h('h3');
  private readonly listHint = h('p', { class: 'hint' });
  private readonly modes = h('div', { class: 'j-modes', role: 'group', 'aria-label': 'Ways this can go' });
  private readonly log = h('ol', { class: 'j-log' });
  private readonly socBox: HTMLElement;
  private readonly ask = h('section', { class: 'j-ask' });
  private readonly kit = h('section', { class: 'j-kit' });
  private readonly side: HTMLElement;
  private readonly play = button('', () => this.toggle(), 'play');
  private readonly back = button('Back', () => this.step(-1));
  private readonly next = button('', () => this.step(1), 'primary');
  private lines: HTMLElement[] = [];

  constructor(private readonly onOpen: (i: number) => void, private readonly onDone: () => void, private readonly onSeen: (i: number) => void) {
    this.socBox = h('section', { class: 'j-soc' }, this.listTitle, this.listHint, this.log);
    this.side = h('aside', {}, this.socBox, this.ask, this.kit);
    this.el = h('main', { class: 'journey' },
      h('div', { class: 'j-left' }, h('div', { class: 'j-stage' }, this.svg),
        h('section', { class: 'j-words' }, this.count, this.title, this.modes, this.text, this.note, this.sources,
          h('div', { class: 'j-move' }, this.back, this.play, this.next, h('span', { class: 'hint' }, reducedMotion() ? '' : '↻ Repeats until you select Next')))),
      this.side);
  }

  open(i: number): void {
    this.index = Math.min(STOPS.length - 1, Math.max(0, i));
    const st = STOPS[this.index]!;
    setText(this.count, this.index < JOURNEY.length ? `Your journey, stop ${this.index + 1} of ${JOURNEY.length}` : `Behind the train, part ${this.index - JOURNEY.length + 1} of ${BEHIND.length}`);
    setText(this.title, st.title);
    this.svg.setAttribute('aria-label', st.alt);
    const [listTitle, listHint] = st.list ?? ['What the SOC sees', 'Security operations centre'];
    setText(this.listTitle, listTitle);
    setText(this.listHint, listHint);
    this.modes.replaceChildren(...(st.modes.length > 1 ? st.modes.map((m) => {
      const b = button(m.label, () => this.choose(m), m.bad ? 'what-if' : '');
      b.dataset.id = m.id;
      return b;
    }) : []));
    this.modes.hidden = st.modes.length < 2;
    this.back.disabled = this.index === 0;
    const after = STOPS[this.index + 1];
    setText(this.next, after ? `Next: ${after.short}` : 'Next: The comics');
    this.next.setAttribute('aria-label', this.next.textContent!);
    this.next.classList.remove('ready');
    this.drawKit(st);
    this.tl.playing = !reducedMotion();
    this.choose(st.modes[0]!);
    this.onOpen(this.index);
  }

  private choose(m: Mode): void {
    const st = STOPS[this.index]!, run = this.tl.playing || !reducedMotion();
    this.mode = m;
    for (const b of this.modes.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.id === m.id));
    setText(this.text, m.text);
    setText(this.note, m.note ?? '');
    this.note.hidden = !m.note;
    this.sources.hidden = !m.sources;
    if (m.sources) this.sources.replaceChildren('Sources: ', ...m.sources.flatMap((x, i) => [i ? ', ' : '', h('a', { href: x.href, target: '_blank', rel: 'noopener noreferrer' }, `${x.name} ↗`)]));
    this.root.replaceChildren();
    this.draw = st.build(this.root, m.id);
    this.socBox.hidden = !m.soc.length;
    this.lines = m.soc.map((e) => h('li', { 'data-tone': e.level }, h('b', { 'aria-hidden': 'true' }, ICON[e.level]), h('span', {}, h('strong', {}, `${e.from}:`), ` ${e.text}`)));
    this.log.replaceChildren(...this.lines);
    drawAsk(this.ask, `${st.id}/${m.id}`, m.ask);
    this.side.hidden = this.socBox.hidden && this.ask.hidden && this.kit.hidden;
    this.el.classList.toggle('wide', Boolean(this.side.hidden));
    this.tl.load(0, st.seconds, st.seconds);
    this.tl.repeat = !reducedMotion();
    if (run) this.tl.playing = true; else this.tl.seek(st.seconds);
    this.render();
  }

  private drawKit(st: Stop): void {
    this.kit.hidden = !st.products;
    if (!st.products) return;
    this.kit.replaceChildren(h('h3', {}, 'Equipment at this stop'), h('p', { class: 'hint' }, `Made by ${MAKER}. Select one to see what it does.`), ...st.products.map((id) => {
      const p = PRODUCTS[id];
      return h('details', { name: 'kit' }, h('summary', {}, p.name), h('p', {}, p.does), h('p', { class: 'fit' }, h('strong', {}, 'Where security fits: '), p.security));
    }));
  }

  step(by: number): void {
    if (by > 0) this.onSeen(this.index);
    if (by > 0 && this.index === STOPS.length - 1) this.onDone(); else this.open(this.index + by);
  }
  toggle(): void { this.tl.toggle(); this.render(); }
  replay(): void { this.tl.replay(); this.render(); }

  frame(dt: number): void {
    if (!this.tl.playing) return;
    if (this.tl.tick(dt).restarted) { this.next.classList.add('ready'); this.onSeen(this.index); }
    this.render();
  }

  private render(): void {
    const t = this.tl.t;
    this.draw(t);
    this.mode.soc.forEach((e, i) => {
      const on = t >= e.at;
      this.lines[i]!.classList.toggle('on', on);
      if (on) this.lines[i]!.classList.add('seen'); // stays readable when the loop starts again
    });
    if (setText(this.play, this.tl.playing ? '❚❚ Pause' : '▶ Play')) this.play.setAttribute('aria-label', this.tl.playing ? 'Pause' : 'Play');
  }
}
