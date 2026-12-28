// The Cheatsheets section: an overview, and one page for each sheet.
import { h } from '../dom';
import { SHEETS } from '../content/cheatsheets';
import { lessonHref } from '../content/refs';
import { icon, tileIcon } from './icons';
import { groupHead, itemHead, pageHead, rich, seeRow, tile, type Page } from './parts';
import type { Card, Sheet } from './types';

const folderMark = (colour: string): HTMLElement => { const i = h('i', { class: 'folder-dot', 'aria-hidden': 'true' }); i.style.background = colour; return i; };

/** `lesson` is the lesson of the section. Links to any other lesson say its name. */
function card(c: Card, lesson?: string): HTMLElement {
  const el = h('section', { class: `sheet-card ${c.wide ? 'wide' : ''}` }, h('h4', {}, c.title));
  if (c.points) el.append(h('ul', {}, ...c.points.map((x) => h('li', {}, ...rich(x)))));
  if (c.rows) el.append(h('dl', { class: 'dotted' }, ...c.rows.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, ...rich(b))))));
  if (c.table) {
    const { head, rows, see } = c.table;
    el.append(h('div', { class: 'table-wrap', tabindex: 0, role: 'region', 'aria-label': c.title }, h('table', {}, h('thead', {}, h('tr', {}, ...head.map((x) => h('th', { scope: 'col' }, x)), ...(see ? [h('th', { scope: 'col' }, 'See it')] : []))),
      h('tbody', {}, ...rows.map((r, i) => h('tr', {}, ...r.map((x, n) => (n ? h('td', {}, ...rich(x)) : h('th', { scope: 'row' }, ...rich(x)))), ...(see ? [h('td', { class: 'see-cell' }, ...(see[i]?.length ? [seeRow(see[i]!, true)] : []))] : [])))))));
  }
  if (c.warn) el.append(h('p', { class: 'warn-note' }, icon('warn', 16), h('span', {}, ...rich(c.warn))));
  if (c.links) el.append(h('p', { class: 'basis' }, 'Source: ', ...c.links.flatMap(([name, href], n) => [...(n ? [', '] : []), h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, `${name} ↗`)])));
  if (c.see?.length) el.append(seeRow(c.see, c.see.some((r) => !lesson || !r.startsWith(`${lesson}/`))));
  return el;
}

function sheet(x: Sheet): HTMLElement[] {
  return [
    itemHead('Cheatsheets', '#/cheatsheets', x.folder ? 'One folder' : 'Across the course', x.title, x.folder ? folderMark(x.folder) : tileIcon(x.icon, x.hue)),
    h('p', { class: 'lead' }, x.blurb),
    h('h3', { class: 'group-head' }, x.flow.title, h('small', {}, x.flow.note)),
    h('ol', { class: 'flow' }, ...x.flow.steps.map(([name, text]) => h('li', {}, h('strong', {}, name), h('span', {}, text)))),
    ...x.sections.flatMap((sec) => {
      const head = groupHead(sec.title, '', sec.icon, sec.hue);
      if (sec.lesson) head.append(h('a', { class: 'lesson-link', href: lessonHref(sec.lesson) }, `Lesson: ${sec.lesson}`, icon('go', 14)));
      return [head, h('div', { class: 'cards' }, ...sec.cards.map((c) => card(c, sec.lesson)))];
    }),
  ];
}

export function cheatsheets(): Page {
  const el = h('main', { class: 'page' });
  const tiles = (list: Sheet[]) => h('div', { class: 'tiles four' }, ...list.map((x) => tile(`#/cheatsheets/${x.id}`, [x.folder ? folderMark(x.folder) : tileIcon(x.icon, x.hue)], x.title, x.blurb, [`${x.sections.reduce((n, y) => n + y.cards.length, 0)} cards`])));
  return {
    el,
    open([id]) {
      const x = SHEETS.find((y) => y.id === id);
      el.replaceChildren(...(x ? sheet(x) : [
        pageHead('Cheatsheets', 'The course on a page', 'The ideas, the choices and the numbers, for when you know them but want them in front of you. Cards link back to the step that shows it moving.'),
        h('h3', { class: 'group-head' }, 'By folder'), tiles(SHEETS.filter((y) => y.folder)), h('h3', { class: 'group-head' }, 'Across the course'), tiles(SHEETS.filter((y) => !y.folder)),
      ]));
      el.scrollTop = 0;
      return x ? `${x.title} · Cheatsheet` : 'Cheatsheets';
    },
  };
}
