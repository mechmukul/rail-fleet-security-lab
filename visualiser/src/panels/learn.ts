// The tabbed panel beside the scene: explain, ideas, your role, decide, log.
import { clock, h, setText } from '../dom';
import type { EventType, LabEvent } from '../events';
import { CONCEPTS, PARTS, ROLES, TEACH, WHY, type PartId, type RoleId } from '../lessons/teach';
import { statusOf, timeLeft, type Fleet, type Status } from '../state';

const NOW: Record<Status, string> = {
  waiting: 'Not enrolled yet. It has no identity.',
  trusted: 'Trusted. Its messages are accepted.',
  offline: 'No signal, so it cannot renew. Its certificate is still ageing.',
  'offline-expired': 'No signal, and its certificate has expired. It will be refused when it returns.',
  'locked-out': 'It has signal, but its certificate is not accepted. It is locked out.',
};
export const EVENT_NAMES: Record<EventType, string> = {
  enrolled: 'enrolled', telemetry_ok: 'message accepted', telemetry_refused: 'message refused',
  link_down: 'signal lost', link_up: 'signal back', renewed: 'certificate renewed',
  renew_failed: 'renewal failed', renew_refused: 'renewal refused', expired: 'certificate expired',
  reprovisioned: 'enrolled again',
};
const BAD: EventType[] = ['telemetry_refused', 'renew_failed', 'renew_refused', 'expired', 'link_down'];

type Tab = 'explain' | 'ideas' | 'role' | 'decide' | 'log';
const TABS: Record<Tab, string> = { explain: 'Explain', ideas: 'Ideas', role: 'My role', decide: 'Decide', log: 'Log' };

/** What a part is doing at this moment, in one or two short sentences. */
export function describeNow(part: PartId, f: Fleet): string {
  const tr = f.trains.find((x) => x.name === part);
  const cut = f.trains.filter((x) => !x.linkUp).length;
  const locked = f.trains.filter((x) => statusOf(x) === 'locked-out').length;
  const two = f.trains.find((x) => x.name === 'train-02');
  const life = two && timeLeft(two, f.t);
  if (tr) {
    const left = timeLeft(tr, f.t);
    return NOW[statusOf(tr)] + (left ? ` ${clock(left)} left on its certificate.` : '');
  }
  switch (part) {
    case 'signal': return cut ? `${cut} train cannot be reached.` : 'All trains can be reached.';
    case 'office': return locked ? `Refusing ${locked} train.` : `Accepting messages from ${f.online} of ${f.trains.length} trains.`;
    case 'tunnel': return two?.linkUp ? 'Empty. Train 02 has signal.' : 'Train 02 is inside and cannot reach anyone.';
    case 'certificate': return life === undefined ? 'Train 02 has no certificate yet.' : life > 0 ? `Train 02 has ${clock(life)} left.` : 'Train 02’s certificate has expired.';
    case 'message': return `Accepted from ${f.online} of ${f.trains.length} trains.`;
    case 'depot': return f.visits ? `${f.visits} visit needed so far.` : 'No visits needed so far.';
    default: return cut ? `Waiting. ${cut} train cannot ask for a renewal.` : 'Reachable by every train with signal.';
  }
}

export class LearnPanel {
  readonly el: HTMLElement;
  private readonly buttons = {} as Record<Tab, HTMLButtonElement>;
  private readonly panes = {} as Record<Tab, HTMLElement>;
  private readonly live = h('p', { class: 'live' });
  private readonly rows = h('tbody');
  private readonly sourceHead = h('th', {}, 'Source');
  private tab: Tab = 'explain';
  private step = 0;
  private part: PartId = 'train-02';
  private role: RoleId = 'engineer';
  private fleet?: Fleet;
  private rowKey = '';
  /** First answer per step, true when it was right. */
  private readonly first = new Map<number, boolean>();
  private readonly chosen = new Map<number, number>();

  constructor(private readonly onPart: (p: PartId) => void) {
    const bar = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Learn about this step' });
    this.el = h('section', { class: 'learn' }, bar);
    for (const id of Object.keys(TABS) as Tab[]) {
      const b = h('button', { type: 'button', role: 'tab', id: `tab-${id}`, 'aria-controls': `pane-${id}` }, TABS[id]);
      b.addEventListener('click', () => this.open(id));
      this.buttons[id] = b;
      this.panes[id] = h('div', { class: 'pane', role: 'tabpanel', id: `pane-${id}`, 'aria-labelledby': `tab-${id}` });
      bar.append(b);
      this.el.append(this.panes[id]);
    }
    this.panes.log.append(
      h('p', { class: 'hint' }, 'Choose an event to see why it happened. Routine messages are hidden.'),
      h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Time'), h('th', {}, 'Train'), h('th', {}, 'Event'), this.sourceHead)), this.rows));
    this.open('explain');
  }

  /** True while someone is reading the log, which a restart would wipe. */
  get reading(): boolean { return this.tab === 'log' && !this.buttons.log.hidden; }

  open(tab: Tab): void {
    this.tab = tab;
    for (const id of Object.keys(TABS) as Tab[]) {
      this.buttons[id].setAttribute('aria-selected', String(id === tab));
      this.panes[id].hidden = id !== tab;
    }
  }

  load(step: number, railway: boolean): void {
    this.step = step;
    this.rowKey = '';
    this.buttons.explain.hidden = !railway;
    this.buttons.log.hidden = !railway;
    this.drawIdeas();
    this.drawRole();
    this.drawDecide();
    this.pick(TEACH[step]!.part, false);
    if (!railway && (this.tab === 'explain' || this.tab === 'log')) this.open('ideas');
    else if (railway && this.tab === 'ideas') this.open('explain');
    for (const p of Object.values(this.panes)) p.scrollTop = 0;
  }

  pick(part: PartId, show = true): void {
    this.part = part;
    const p = PARTS[part];
    this.panes.explain.replaceChildren(
      h('p', { class: 'hint' }, 'Select anything in the picture to learn about it.'),
      h('h3', {}, p.name), this.live, h('p', {}, p.what),
      h('dl', {}, h('dt', {}, 'Why it is trusted'), h('dd', {}, p.trust), h('dt', {}, 'If it goes wrong'), h('dd', {}, p.lost), h('dt', {}, 'In real service'), h('dd', {}, p.real)));
    this.onPart(part);
    this.drawLive();
    if (show) this.open('explain');
  }

  update(fleet: Fleet, events: LabEvent[], recorded: boolean): void {
    this.fleet = fleet;
    this.sourceHead.hidden = !recorded;
    this.drawLive();
    const seen = events.filter((e) => e.t <= fleet.t && e.type !== 'telemetry_ok').reverse();
    const key = `${events.length}:${seen[0]?.id ?? 0}`;
    if (key === this.rowKey) return;
    this.rowKey = key;
    this.rows.replaceChildren(...seen.map((e) => {
      const b = h('button', { type: 'button', class: `row ${BAD.includes(e.type) ? 'bad' : ''}` }, EVENT_NAMES[e.type]);
      const tr = h('tr', {}, h('td', {}, clock(e.t)), h('td', {}, e.actor.replace('train-', '')), h('td', {}, b), ...(recorded ? [h('td', {}, e.line === undefined ? e.source : `${e.source}:${e.line}`)] : []));
      const why = h('tr', { class: 'because' }, h('td', { colspan: 4 }, WHY[e.type]));
      why.hidden = true;
      b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', () => { why.hidden = !why.hidden; b.setAttribute('aria-expanded', String(!why.hidden)); });
      return [tr, why];
    }).flat());
  }

  private drawLive(): void {
    if (this.fleet) setText(this.live, `Right now: ${describeNow(this.part, this.fleet)}`);
  }

  private drawIdeas(): void {
    this.panes.ideas.replaceChildren(...TEACH[this.step]!.concepts.map((id) => {
      const c = CONCEPTS[id];
      return h('article', { class: 'idea' }, h('h3', {}, c.name, h('small', {}, c.protects)), h('p', {}, c.plain), h('p', { class: 'here' }, `Here: ${c.here}`));
    }));
  }

  private drawRole(): void {
    const say = h('p', { class: 'say', 'aria-live': 'polite' }, TEACH[this.step]!.roles[this.role]);
    const buttons = (Object.keys(ROLES) as RoleId[]).map((id) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(id === this.role) }, ROLES[id]);
      b.addEventListener('click', () => {
        this.role = id;
        for (const x of buttons) x.setAttribute('aria-pressed', String(x === b));
        setText(say, TEACH[this.step]!.roles[id]);
      });
      return b;
    });
    this.panes.role.replaceChildren(h('p', { class: 'hint' }, 'What this step means for the work you do.'), h('div', { class: 'seg', role: 'group', 'aria-label': 'Your role' }, ...buttons), say);
  }

  private drawDecide(): void {
    const { question, options } = TEACH[this.step]!.ask;
    const reply = h('p', { class: 'reply', role: 'status' });
    const buttons = options.map((o, i) => {
      const b = h('button', { type: 'button', class: 'option' }, o.text);
      b.addEventListener('click', () => {
        if (!this.first.has(this.step)) this.first.set(this.step, Boolean(o.ok));
        this.chosen.set(this.step, i);
        show();
      });
      return b;
    });
    const score = h('p', { class: 'hint' });
    const review = h('div');
    const show = (): void => {
      const i = this.chosen.get(this.step);
      buttons.forEach((b, n) => { b.dataset.result = n === i ? (options[n]!.ok ? 'right' : 'wrong') : ''; });
      reply.hidden = i === undefined;
      if (i !== undefined) {
        const o = options[i]!;
        reply.dataset.tone = o.ok ? 'good' : 'warn';
        setText(reply, o.ok ? `✓ ${o.why}` : `✕ ${o.why} Try another answer.`);
      }
      setText(score, `Right first time: ${[...this.first.values()].filter(Boolean).length} of ${this.first.size} answered, ${TEACH.length} in all.`);
      if (this.step === TEACH.length - 1 && i !== undefined) review.replaceChildren(...this.review());
    };
    this.panes.decide.replaceChildren(h('h3', {}, question), ...buttons, reply, review, score);
    show();
  }

  /** On the last step, send people back to the ideas they found hard. */
  private review(): Node[] {
    const missed = [...this.first].filter(([, ok]) => !ok).map(([n]) => n);
    const names = [...new Set(missed.map((n) => CONCEPTS[TEACH[n]!.concepts[0]!].name))];
    return [
      h('h3', {}, 'Explain it back'),
      h('p', {}, 'Tell a colleague, in your own words, why a healthy train can be locked out and how you would prevent it.'),
      ...(missed.length ? [h('p', {}, `Worth another look: ${names.join(', ')} (step ${missed.map((n) => n + 1).join(', ')}).`)] : []),
    ];
  }
}
