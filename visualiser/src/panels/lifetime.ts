// The sliders: how long a certificate must live to survive a gap in signal.
import { h, s, setText } from '../dom';
import { assess, daysLeftAtRenewal, minimumLifetime, type Outcome, type Settings } from '../model';

const SAY: Record<Outcome, { word: string; tone: string }> = {
  safe: { word: '✓ Always survives this gap', tone: 'good' },
  timing: { word: '! Depends when the signal drops', tone: 'warn' },
  expires: { word: '✕ Always expires in the dark', tone: 'bad' },
};
const days = (n: number): string => `${Number.isInteger(n) ? n : n.toFixed(1)} ${n === 1 ? 'day' : 'days'}`;

export class LifetimePanel {
  readonly el = h('div', { class: 'model' });
  private readonly v: Settings = { gapDays: 14, lifetimeDays: 30, renew: '2/3', policy: 'strict' };
  private readonly verdict = h('p', { class: 'verdict', role: 'status' });
  private readonly why = h('p', { class: 'why' });
  private readonly chart = s('svg', { viewBox: '0 0 760 170', class: 'chart', role: 'img' });

  constructor() {
    this.el.append(this.verdict, this.why, this.chart, h('div', { class: 'controls' },
      this.slider('Longest time without signal', 60, 'gapDays'),
      this.slider('Certificate lifetime', 180, 'lifetimeDays'),
      this.choice('Renew after', 'renew', [['1/2', 'half its life'], ['2/3', 'two thirds']]),
      this.choice('Late renewal', 'policy', [['strict', 'strict: refused'], ['lenient', 'lenient: allowed']])));
    this.draw();
  }

  private slider(label: string, max: number, key: 'gapDays' | 'lifetimeDays'): HTMLElement {
    const out = h('output', {}, days(this.v[key]));
    const input = h('input', { type: 'range', min: 1, max, value: this.v[key], 'aria-label': label, 'aria-valuetext': days(this.v[key]) });
    input.addEventListener('input', () => {
      this.v[key] = Number(input.value);
      setText(out, days(this.v[key]));
      input.setAttribute('aria-valuetext', days(this.v[key]));
      this.draw();
    });
    return h('label', { class: 'field' }, h('span', {}, label, out), input);
  }

  private choice<K extends 'renew' | 'policy'>(label: string, key: K, options: [Settings[K], string][]): HTMLElement {
    const buttons = options.map(([value, text]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(this.v[key] === value) }, text);
      b.addEventListener('click', () => {
        this.v[key] = value;
        for (const x of buttons) x.setAttribute('aria-pressed', String(x === b));
        this.draw();
      });
      return b;
    });
    return h('div', { class: 'field', role: 'group', 'aria-label': label }, h('span', {}, label), h('div', { class: 'seg' }, ...buttons));
  }

  private draw(): void {
    const v = this.v;
    const result = assess(v);
    const left = daysLeftAtRenewal(v.lifetimeDays, v.renew);
    this.el.dataset.tone = SAY[result].tone;
    setText(this.verdict, SAY[result].word);
    const late = v.policy === 'strict'
      ? 'A train that comes back expired needs a depot visit.'
      : 'A train that comes back expired renews itself, and so could a stolen one.';
    setText(this.why, result === 'safe'
      ? `At least ${days(left)} of life remain when renewal is due, enough for a gap of ${days(v.gapDays)}. Add a margin for retries.`
      : `Only ${days(left)} of life remain when renewal is due. A gap of ${days(v.gapDays)} needs a lifetime of at least ${days(minimumLifetime(v.gapDays, v.renew))}. ${late}`);

    const renewAt = v.lifetimeDays - left;
    const end = renewAt + v.gapDays;
    const x = (d: number): number => 20 + (d / Math.max(v.lifetimeDays, end)) * 720;
    const bar = (from: number, to: number, y: number, cls: string) => s('rect', { x: x(from), y, width: x(to) - x(from), height: 26, rx: 4, class: cls });
    const mark = (d: number) => s('line', { x1: x(d), x2: x(d), y1: 32, y2: 136, class: 'c-mark' });
    this.chart.setAttribute('aria-label', `Renewal due on day ${renewAt.toFixed(0)}, certificate ends on day ${v.lifetimeDays}, worst case signal returns on day ${end.toFixed(0)}`);
    this.chart.replaceChildren(
      s('text', { x: 20, y: 22, class: 'c-label' }, 'certificate life'),
      s('text', { x: 740, y: 22, class: 'c-day', 'text-anchor': 'end' }, `ends on day ${v.lifetimeDays}`),
      bar(0, v.lifetimeDays, 32, 'c-life'), bar(renewAt, v.lifetimeDays, 32, 'c-left'),
      s('text', { x: 20, y: 90, class: 'c-label' }, 'worst case without signal'),
      bar(renewAt, Math.min(end, v.lifetimeDays), 100, 'c-gap'),
      ...(end > v.lifetimeDays ? [bar(v.lifetimeDays, end, 100, 'c-over')] : []),
      mark(renewAt), mark(v.lifetimeDays),
      s('text', { x: 740, y: 90, class: 'c-day', 'text-anchor': 'end' }, `back on day ${end.toFixed(0)}`),
      s('text', { x: Math.max(100, Math.min(660, x(renewAt))), y: 154, class: 'c-day', 'text-anchor': 'middle' }, `renewal due, day ${renewAt.toFixed(0)}`));
  }
}
