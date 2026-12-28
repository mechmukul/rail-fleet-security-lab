// Small controls shared by the activities. Each one is a normal form control, so a keyboard works too.
import { h, setText } from '../dom';

export type Tone = 'good' | 'warn' | 'bad' | 'info';
let made = 0;

export function pick<T extends string>(label: string, options: [id: T, text: string][], start: T, on: (id: T) => void): { el: HTMLElement; set: (id: T) => void } {
  const buttons = options.map(([id, text]) => { const b = h('button', { type: 'button' }, text); b.addEventListener('click', () => { set(id); on(id); }); return b; });
  const set = (id: T): void => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i]![0] === id)));
  set(start);
  return { set, el: h('div', { class: 'field', role: 'group', 'aria-label': label }, h('span', { class: 'field-name' }, label), h('div', { class: 'pick' }, ...buttons)) };
}

export function slider(label: string, min: number, max: number, start: number, say: (n: number) => string, on: (n: number) => void): HTMLElement {
  const id = `slide-${++made}`, input = h('input', { id, type: 'range', min, max, step: 1, value: start }), out = h('output', { for: id }, say(start));
  const show = (): void => { const n = Number(input.value); setText(out, say(n)); input.setAttribute('aria-valuetext', say(n)); };
  input.addEventListener('input', () => { show(); on(Number(input.value)); });
  show();
  return h('div', { class: 'field' }, h('label', { for: id, class: 'field-name' }, label, out), input);
}

export function tick(label: string, start: boolean, on: (yes: boolean) => void): HTMLElement {
  const input = h('input', { type: 'checkbox' });
  input.checked = start;
  input.addEventListener('change', () => on(input.checked));
  return h('label', { class: 'tick-line' }, input, h('span', {}, label));
}

export function text(label: string, start: string, on: (value: string) => void): { el: HTMLElement; input: HTMLInputElement } {
  const id = `text-${++made}`, input = h('input', { id, type: 'text', value: start, autocomplete: 'off', spellcheck: 'false' });
  input.addEventListener('input', () => on(input.value));
  return { input, el: h('div', { class: 'field' }, h('label', { for: id, class: 'field-name' }, label), input) };
}

export function act(name: string, on: () => void, cls = 'primary'): HTMLButtonElement {
  const b = h('button', { type: 'button', class: cls }, name);
  b.addEventListener('click', on);
  return b;
}

/** The answer box under an activity. */
export function verdict(): { el: HTMLElement; set: (tone: Tone, head: string, why?: string) => void } {
  const head = h('strong'), why = h('span'), el = h('div', { class: 'verdict-box', role: 'status', 'data-tone': 'info' }, head, why);
  return { el, set: (tone, a, b = '') => { el.dataset.tone = tone; setText(head, a); setText(why, b); } };
}
