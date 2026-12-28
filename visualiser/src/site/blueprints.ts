// The Blueprints section: whole systems that grow as you move along the scale.
import { h, setText } from '../dom';
import { BLUEPRINTS } from '../content/blueprints';
import { icon, tileIcon } from './icons';
import { itemHead, pageHead, rich, see, tag, tile, type Page } from './parts';
import { Stage } from './stage';
import type { Blueprint } from './types';

export function blueprints(): Page {
  const el = h('main', { class: 'page' }), stage = new Stage((id) => light(id));
  const side = h('div', { class: 'item-side', 'aria-live': 'polite' }), scale = h('div', { class: 'scale', role: 'group', 'aria-label': 'Size' }), back = h('button', { type: 'button' }), next = h('button', { type: 'button', class: 'primary' });
  let now: Blueprint | undefined, at = 0;
  const go = (i: number): void => { if (now && now.stages[i]) location.hash = `#/blueprints/${now.id}/${i + 1}`; };
  back.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => { if (now && at === now.stages.length - 1) location.hash = '#/blueprints'; else go(at + 1); });

  function light(id: string): void {
    stage.mark([id], 'lit');
    for (const c of side.querySelectorAll<HTMLElement>('[data-part-card]')) { const on = c.dataset.partCard === id; c.classList.toggle('lit', on); if (on) c.scrollIntoView({ block: 'nearest' }); }
  }
  function show(x: Blueprint, i: number): void {
    at = i;
    const st = x.stages[i]!, more = x.stages[i + 1];
    stage.set(st.scene, st.readouts);
    side.replaceChildren(h('p', { class: 'crumb' }, `Stage ${i + 1} of ${x.stages.length} · ${st.at}`), h('h3', { class: 'big' }, st.title), ...st.text.map((p) => h('p', {}, ...rich(p))),
      h('h4', {}, 'What you run'), ...st.run.map((p) => {
        const c = h('section', { class: 'part-card' }, h('div', { class: 'part-head' }, h('strong', {}, p.name), ...(p.see ? [see(p.see, true)] : [])), h('p', {}, ...rich(p.text)));
        if (p.node) { c.dataset.partCard = p.node; const b = h('button', { type: 'button', class: 'find' }, 'Show in the picture'); b.addEventListener('click', () => { light(p.node!); stage.el.scrollIntoView({ block: 'nearest' }); }); c.append(b); }
        return c;
      }),
      ...(st.notYet.length ? [h('h4', {}, 'Not yet'), h('ul', { class: 'not-yet' }, ...st.notYet.map(([name, why]) => h('li', {}, h('strong', {}, name), ` ${why}`)))] : []),
      ...(st.moveOn ? [h('p', { class: 'warn-note' }, icon('go', 16), h('span', {}, h('strong', {}, 'Time for the next stage when: '), st.moveOn))] : []),
      h('p', { class: 'basis' }, x.basis), h('p', { class: 'basis' }, 'Read more: ', ...x.sources.flatMap(([name, href], n) => [...(n ? [', '] : []), h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, name)])));
    side.scrollTop = 0;
    scale.replaceChildren(h('span', { class: 'scale-name' }, x.unit), ...x.stages.map((y, n) => { const b = h('button', { type: 'button', class: n < i ? 'done' : '' }, h('i'), y.at); if (n === i) b.setAttribute('aria-current', 'step'); b.addEventListener('click', () => go(n)); return b; }));
    back.disabled = i === 0;
    setText(back, 'Smaller');
    setText(next, more ? `Grow to: ${more.at}` : 'All blueprints');
  }
  return {
    el,
    open([id, n]) {
      const x = BLUEPRINTS.find((y) => y.id === id), same = Boolean(x) && x === now;
      now = x;
      el.classList.toggle('item', Boolean(x));
      if (!x) {
        el.replaceChildren(pageHead('Blueprints', 'Whole systems, at every size', 'Move along the scale and the picture grows: what to add at each size, why, and what can wait. These are reference designs, based on public guidance. Nobody ran them here: the lab tried the certificates of one simulated train.'),
          h('div', { class: 'tiles' }, ...BLUEPRINTS.map((y) => tile(`#/blueprints/${y.id}/1`, [tileIcon(y.icon, y.hue)], y.title, y.blurb, [`${y.stages.length} stages: ${y.stages[0]!.at} to ${y.stages.at(-1)!.at}`]))));
        el.scrollTop = 0;
        return 'Blueprints';
      }
      if (!same) el.replaceChildren(itemHead('Blueprints', '#/blueprints', '', x.title, tileIcon(x.icon, x.hue), ...x.tags.map((t) => tag(t))),
        h('div', { class: 'item-grid' }, h('div', { class: 'item-left' }, stage.el, scale), h('aside', { class: 'item-panel' }, side, h('div', { class: 'item-move' }, back, next))));
      const i = Math.min(x.stages.length, Math.max(1, Number(n) || 1)) - 1;
      show(x, i);
      return `${x.title} · Blueprint`;
    },
    frame(dt) { if (now) stage.frame(dt); },
    key(e) { if (!now) return; if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1); else if (e.key === ' ') { e.preventDefault(); stage.toggle(); } },
  };
}
