// One search box for lessons, exercises, blueprints and cheatsheets.
import { h, setText } from '../dom';
import { BLUEPRINTS } from '../content/blueprints';
import { SHEETS } from '../content/cheatsheets';
import { EXERCISES } from '../content/practice';
import { lessonEntries } from '../content/refs';
import { icon } from './icons';

export interface Hit { kind: string; title: string; text: string; href: string }
const plain = (x: string): string => x.toLowerCase().replaceAll('**', '');
export const INDEX: Hit[] = [
  ...lessonEntries(),
  ...EXERCISES.map((x) => ({ kind: 'Practice', title: x.title, text: x.blurb, href: `#/practice/${x.id}` })),
  ...BLUEPRINTS.flatMap((x) => x.stages.map((y, i) => ({ kind: 'Blueprint', title: `${x.title}: ${y.title}`, text: [...y.text, ...y.run.map((p) => `${p.name}. ${p.text}`)].join(' '), href: `#/blueprints/${x.id}/${i + 1}` }))),
  ...SHEETS.flatMap((x) => x.sections.flatMap((y) => y.cards.map((c) => ({ kind: 'Cheatsheet', title: `${x.title}: ${c.title}`, text: [...(c.points ?? []), ...(c.rows ?? []).flat(), ...(c.table?.rows.flat() ?? []), c.warn ?? ''].join(' '), href: `#/cheatsheets/${x.id}` })))),
];
/** Every word must appear. A match in the title counts more than one in the text. */
export function find(query: string, most = 12): Hit[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return INDEX.map((x) => { const a = plain(x.title), b = plain(x.text); return { x, n: words.every((w) => a.includes(w) || b.includes(w)) ? words.reduce((n, w) => n + (a.includes(w) ? 3 : 1), 0) : 0 }; })
    .filter((y) => y.n).sort((a, b) => b.n - a.n).slice(0, most).map((y) => y.x);
}

export function searchBox(): { button: HTMLButtonElement; open: () => void } {
  const input = h('input', { type: 'search', placeholder: 'Search the course', 'aria-label': 'Search the course', autocomplete: 'off' }), list = h('ul', { class: 'hits' }), note = h('p', { class: 'hint', role: 'status' });
  const box = h('dialog', { class: 'search', 'aria-label': 'Search' }, input, note, list);
  const show = (): void => {
    const hits = find(input.value);
    setText(note, input.value.trim() ? `${hits.length === 12 ? 'The first 12 results' : `${hits.length} result${hits.length === 1 ? '' : 's'}`}` : 'Lessons, exercises, blueprints and cheatsheets.');
    list.replaceChildren(...hits.map((x) => { const a = h('a', { href: x.href }, h('small', {}, x.kind), h('strong', {}, x.title), h('span', {}, x.text.replaceAll('**', '').slice(0, 110))); a.addEventListener('click', () => box.close()); return h('li', {}, a); }));
  };
  input.addEventListener('input', show);
  box.addEventListener('keydown', (e) => {
    e.stopPropagation();
    const all = [input, ...list.querySelectorAll('a')], i = all.indexOf(document.activeElement as HTMLInputElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]!.focus(); }
    else if (e.key === 'Enter' && i === 0) list.querySelector('a')?.click();
  });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  const open = (): void => { if (box.open) return; document.body.append(box); input.value = ''; show(); box.showModal(); input.focus(); };
  const button = h('button', { type: 'button', class: 'search-open', 'aria-label': 'Search the course' }, icon('search', 16), h('span', {}, 'Search'), h('kbd', { 'aria-hidden': 'true' }, '/'));
  button.addEventListener('click', open);
  return { button, open };
}
