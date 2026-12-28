// A shift in the SOC: a queue of alerts, a clock, and one question at the end.
import { h, setText } from '../dom';
import { icon } from '../site/icons';
import { Stage } from '../site/stage';
import type { Readout, Scene } from '../site/types';
import { act, verdict, type Tone } from '../try/ui';
import { COST, deal, MINUTES, type Choice, type Source } from './alerts';

const PLACE: Record<Source, string> = { ticket: 'Tickets', gate: 'Ticket gates', wifi: 'Station Wi-Fi', train: 'Trains', camera: 'Cameras', office: 'Office' };
const CHOICES: [Choice, string][] = [['close', 'Close it'], ['plan', 'Plan it for working hours'], ['act', 'Act now']];
const WORD: Record<Choice, string> = { close: 'close it', plan: 'plan it', act: 'act now' };
const room = (from?: Source, tone: Tone = 'warn'): Scene => ({
  alt: from ? `Signals from six places reach the SOC. The current alert comes from: ${PLACE[from]}.` : 'Signals from six places reach the SOC.',
  nodes: [{ id: 'soc', kind: 'soc', x: 320, y: 190, label: 'You' }, ...([['ticket', 'phone', 95, 80], ['gate', 'gate', 95, 285], ['wifi', 'mast', 320, 62], ['train', 'train', 540, 80], ['camera', 'camera', 540, 275], ['office', 'depot', 320, 318]] as const).map(([id, kind, x, y]) => ({ id, kind, x, y, label: PLACE[id], size: 0.72, tone: id === from && tone !== 'info' ? tone : '' as const }))],
  links: (Object.keys(PLACE) as Source[]).map((id) => ({ from: id, to: 'soc', carry: id === from ? 'bad' as const : 'letter' as const, quiet: Boolean(from) && id !== from })),
});

export class Shift {
  readonly stage = new Stage();
  readonly el: HTMLElement;
  private readonly side = h('div', { class: 'item-side', 'aria-live': 'polite' });
  private hand = deal(Math.random);
  private at = 0;
  private left = MINUTES;
  private answers: Choice[] = [];
  private looked = new Set<number>();

  constructor(private readonly onDone: () => void) {
    this.el = h('div', { class: 'item-grid' }, h('div', { class: 'item-left' }, this.stage.el), h('aside', { class: 'item-panel' }, this.side));
    this.begin();
  }

  private numbers(): Readout[] { return [['Minutes left', String(this.left), this.left < 20 ? 'bad' : this.left < 45 ? 'warn' : 'good'], ['Alerts waiting', String(this.hand.alerts.length - this.at)]]; }

  private begin(): void {
    this.hand = deal(Math.random);
    this.at = 0; this.left = MINUTES; this.answers = []; this.looked.clear();
    this.stage.set(room(), this.numbers(), true);
    this.side.replaceChildren(h('h3', { class: 'big' }, 'Your shift begins'), h('p', {}, `Nine alerts are waiting and you have ${MINUTES} minutes. The same alert can be harmless or serious, and it does not say which.`),
      h('ul', { class: 'not-yet' }, h('li', {}, h('strong', {}, `Look closer: ${COST.look} minutes.`), ' You learn one more fact.'), h('li', {}, h('strong', {}, `Close: ${COST.close} minute. Plan: ${COST.plan} minutes.`)), h('li', {}, h('strong', {}, `Act now: ${COST.act} minutes.`), ' You call people, and they stop what they are doing.')),
      h('p', {}, 'Three of the nine are parts of one story. Keep them in mind, because you will be asked at the end.'), act('Take the first alert', () => this.alert()));
  }

  private alert(): void {
    const x = this.hand.alerts[this.at]!, fact = h('div');
    this.stage.set(room(x.from), this.numbers(), true);
    this.stage.mark([x.from], 'lit');
    const choices = CHOICES.map(([id, name]) => act(`${name} (${COST[id]} min)`, () => this.decide(id), 'option'));
    const look = act(`Look closer (${COST.look} min)`, () => {
      this.left -= COST.look; this.looked.add(this.at); look.hidden = true;
      this.stage.set(room(x.from), this.numbers(), true);
      const v = verdict(); v.set('info', 'You found out:', x.fact); fact.replaceChildren(v.el);
      this.check(choices);
    });
    this.side.replaceChildren(h('p', { class: 'crumb' }, `Alert ${this.at + 1} of ${this.hand.alerts.length} · ${PLACE[x.from]}`), h('p', { class: 'big-q' }, x.text), look, fact, h('h3', { class: 'ask-line' }, 'What do you do?'), ...choices);
    this.side.scrollTop = 0;
    look.disabled = this.left < COST.look + COST.close;
    this.check(choices);
  }
  /** An answer that takes longer than the time left cannot be chosen. */
  private check(choices: HTMLButtonElement[]): void { choices.forEach((b, i) => { b.disabled = COST[CHOICES[i]![0]] > this.left; }); }

  private decide(c: Choice): void {
    this.left -= COST[c];
    this.answers.push(c);
    this.at++;
    if (this.at < this.hand.alerts.length && this.left >= COST.close) this.alert(); else this.join();
  }

  private join(): void {
    const chosen = new Set<number>(), done = act('Hand over the shift', () => this.report(chosen)), count = h('p', { class: 'hint' });
    const show = (): void => { rows.forEach((b, i) => b.setAttribute('aria-pressed', String(chosen.has(i)))); setText(count, `${chosen.size} of 3 selected.`); done.disabled = chosen.size !== 3; };
    const rows = this.hand.alerts.map((x, i) => act(`${x.text}${this.looked.has(i) ? ` ${x.fact}` : ''}`, () => { if (!chosen.delete(i) && chosen.size < 3) chosen.add(i); show(); }, 'option'));
    this.stage.set(room(), this.numbers(), true);
    this.side.replaceChildren(h('h3', { class: 'big' }, 'One last question'), h('p', {}, 'Which three alerts belong to one story?'), ...rows, count, done);
    this.side.scrollTop = 0;
    show();
  }

  private report(chosen: Set<number>): void {
    const { alerts, story } = this.hand, right = alerts.filter((x, i) => this.answers[i] === x.right).length, joined = alerts.every((x, i) => x.story === chosen.has(i)), missed = alerts.filter((x, i) => x.right === 'act' && this.answers[i] !== 'act').length;
    this.onDone();
    const a = verdict(), b = verdict();
    a.set(right === alerts.length ? 'good' : missed ? 'bad' : 'warn', `${right} of ${alerts.length} right, ${this.left} minutes left.`, missed ? `${missed} serious ${missed === 1 ? 'alert is' : 'alerts are'} still waiting for somebody.` : right === alerts.length ? 'The next team starts with an empty queue.' : 'Nothing serious was missed. Some people were called for nothing, or some work has no owner.');
    b.set(joined ? 'good' : 'warn', joined ? `You saw it: ${story.title.toLowerCase()}.`.replace('train 02', 'Train 02') : `The story was: ${story.title.toLowerCase()}.`.replace('train 02', 'Train 02'), story.end);
    this.side.replaceChildren(h('h3', { class: 'big' }, 'Your handover'), a.el, b.el, h('ul', { class: 'results shift-list' }, ...alerts.map((x, i) => {
      const mine = this.answers[i], ok = mine === x.right;
      return h('li', { 'data-tone': ok ? 'good' : 'warn' }, h('b', { 'aria-hidden': 'true' }, ok ? '✓' : '✕'), h('span', {}, h('strong', {}, x.text), ` ${x.fact} `, h('em', {}, ok ? `Right: ${WORD[x.right]}.` : `You chose: ${mine ? WORD[mine] : 'no time left'}. Better: ${WORD[x.right]}.`), ` ${x.why}`));
    })), act('Take another shift', () => this.begin()), h('a', { class: 'button', href: '#/cheatsheets/the-control-room' }, 'Cheatsheet: Control Room', icon('go', 16)));
    this.side.scrollTop = 0;
  }
}
