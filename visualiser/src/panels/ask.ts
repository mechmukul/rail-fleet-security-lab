// One question with a reason for every answer. Used by the journey and the comics.
import { h, setText } from '../dom';

export interface Choice { text: string; ok?: boolean; why: string }
export interface Ask { question: string; options: Choice[] }

const answered = new Map<string, number>();

export function drawAsk(el: HTMLElement, id: string, ask: Ask | undefined): void {
  el.hidden = !ask;
  if (!ask) return;
  const reply = h('p', { class: 'reply', role: 'status' });
  const all = ask.options.map((o, i) => {
    const b = h('button', { type: 'button', class: 'option' }, o.text);
    b.addEventListener('click', () => { answered.set(id, i); show(); });
    return b;
  });
  const show = (): void => {
    const i = answered.get(id);
    all.forEach((b, n) => { b.dataset.result = n === i ? (ask.options[n]!.ok ? 'right' : 'wrong') : ''; });
    reply.hidden = i === undefined;
    if (i === undefined) return;
    const o = ask.options[i]!;
    reply.dataset.tone = o.ok ? 'good' : 'warn';
    setText(reply, `${o.ok ? '✓' : '✕'} ${o.why}`);
  };
  el.replaceChildren(h('h3', {}, ask.question), ...all, reply);
  show();
}
