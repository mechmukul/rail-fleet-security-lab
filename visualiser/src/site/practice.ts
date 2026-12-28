// The Practice section: an overview, and a page for each kind of exercise.
import { h, setText } from '../dom';
import { lessonLink } from '../content/refs';
import { EXERCISES } from '../content/practice';
import { load, save } from '../nav/store';
import { icon, tileIcon, type Hue, type IconName } from './icons';
import { groupHead, itemHead, pageHead, rich, see, tag, tile, type Page } from './parts';
import { Stage } from './stage';
import type { Incident, Practice, Quick, Spot, Sums, Verdict } from './types';

export const GROUPS: Record<Practice['kind'], [name: string, note: string, icon: IconName, hue: Hue]> = {
  free: ['Run it yourself', 'No script. Every shift is different.', 'sliders', 'violet'],
  incident: ['Fix the incident', 'Something has gone wrong. Pick an answer and watch what it causes.', 'siren', 'red'],
  spot: ['Spot the weak point', 'The picture is the question. Select the part that gives way.', 'target', 'amber'],
  sums: ['Do the math', 'Short sums from daily work, with new numbers every time.', 'sum', 'blue'],
  quick: ['Quick check', 'Five questions on one folder, with a reason for every answer.', 'quiz', 'green'],
};
const TONE: Record<Verdict, string> = { best: 'good', partly: 'warn', no: 'bad' };
const ORDER = Object.keys(GROUPS) as Practice['kind'][];
export const IN_ORDER = ORDER.flatMap((k) => EXERCISES.filter((x) => x.kind === k));

/** Read finished exercises, ignoring anything that does not exist now. */
export function readDone(saved: string | null): Set<string> {
  const known = new Set(EXERCISES.map((x) => x.id));
  try { const list: unknown = JSON.parse(saved ?? '[]'); return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string' && known.has(x)) : []); } catch { return new Set(); }
}
const button = (text: string, on: () => void, cls = ''): HTMLButtonElement => { const b = h('button', { type: 'button', class: cls }, text); b.addEventListener('click', on); return b; };
const box = (tone: string, head: string, why: string): HTMLElement => h('div', { class: 'verdict-box', role: 'status', 'data-tone': tone }, h('strong', {}, head), h('span', {}, ...rich(why)));

/** `free` holds the pages the project builds itself, by exercise id. */
export function practice(free: Record<string, { el: HTMLElement; stage: Stage }>): Page & { finish: (id: string) => void } {
  const el = h('main', { class: 'page' }), done = readDone(load('practice'));
  const finish = (id: string): void => { if (done.has(id)) return; done.add(id); save('practice', JSON.stringify([...done])); for (const m of el.querySelectorAll<HTMLElement>('.done-mark')) m.hidden = false; };
  let moving: Stage | undefined;

  const shell = (x: Practice, left: HTMLElement[], ...side: (Node | string)[]): void => {
    const [name, , mark, hue] = GROUPS[x.kind], after = IN_ORDER[(IN_ORDER.indexOf(x) + 1) % IN_ORDER.length]!, lesson = lessonLink(x.from);
    const ok = h('span', { class: 'tag-pill hue-green done-mark' }, icon('check', 13), 'Done'); ok.hidden = !done.has(x.id);
    el.classList.toggle('item', left.length > 0);
    const panel = h('aside', { class: 'item-panel' }, h('div', { class: 'item-side' }, ...side), h('div', { class: 'item-move' }, h('a', { class: 'button', href: lesson.href }, `Lesson: ${lesson.name}`), h('a', { class: 'button primary', href: `#/practice/${after.id}` }, 'Next exercise', icon('go', 16))));
    el.replaceChildren(itemHead('Practice', '#/practice', name, x.title, tileIcon(mark, hue), ok, tag(x.level, 'blue')), left.length ? h('div', { class: 'item-grid' }, h('div', { class: 'item-left' }, ...left), panel) : h('div', { class: 'item-single' }, panel));
  };

  function incident(x: Incident): void {
    const stage = moving = new Stage(), reply = h('div'), undo = button('Undo and try another', () => reset());
    const options = x.fixes.map((f, i) => button(`${'ABCDE'[i]}. ${f.text}`, () => {
      options.forEach((b, n) => { b.dataset.result = n === i ? (f.result === 'best' ? 'right' : 'wrong') : ''; b.setAttribute('aria-pressed', String(n === i)); });
      stage.set(f.scene, f.readouts);
      reply.replaceChildren(box(TONE[f.result], f.head, f.why), button('Show the picture', () => stage.el.scrollIntoView({ block: 'start' }), 'narrow-only'));
      undo.hidden = false;
      reply.scrollIntoView({ block: 'nearest' });
      if (f.result === 'best') finish(x.id);
    }, 'option'));
    const reset = (): void => { stage.set(x.scene, x.readouts); reply.replaceChildren(); undo.hidden = true; for (const b of options) { b.dataset.result = ''; b.setAttribute('aria-pressed', 'false'); } };
    reset();
    shell(x, [stage.el], h('h3', {}, 'What happened'), ...x.story.map((p) => h('p', {}, ...rich(p))), h('h3', { class: 'ask-line' }, x.question), ...options, reply, undo, h('p', { class: 'hint' }, 'Try them all. The picture shows what each answer causes.'));
  }

  function spot(x: Spot): void {
    const found = new Set<string>(), count = h('p', { class: 'hint' }), reply = h('div');
    const choose = (id: string): void => {
      if (!x.about[id]) return;
      const hit = x.targets.includes(id), n = x.scene.nodes.find((y) => y.id === id)!;
      if (hit) found.add(id);
      stage.mark([...found], 'found'); stage.mark(hit ? [] : [id], 'missed');
      for (const c of chips) { c.setAttribute('aria-pressed', String(c.dataset.id === id)); c.classList.toggle('found', found.has(c.dataset.id!)); }
      const all = found.size === x.targets.length;
      reply.replaceChildren(box(hit ? 'good' : 'warn', hit ? `Yes: ${n.label.replace('\n', ' ')}` : `Not this one: ${n.label.replace('\n', ' ')}`, x.about[id]!), ...(all ? [box('good', 'Found.', x.done)] : []));
      reply.scrollIntoView({ block: 'nearest' });
      tell();
      if (all) finish(x.id);
    };
    const stage = moving = new Stage(choose);
    const chips = x.scene.nodes.filter((n) => x.about[n.id]).map((n) => { const b = button(n.label.replace('\n', ' '), () => choose(n.id)); b.dataset.id = n.id; b.setAttribute('aria-pressed', 'false'); return b; });
    const tell = (): void => { setText(count, `Found ${found.size} of ${x.targets.length}. Select a part of the picture, or a name above.`); };
    stage.set(x.scene, []); tell();
    shell(x, [stage.el], h('h3', {}, 'The question'), ...x.story.map((p) => h('p', {}, ...rich(p))), h('h3', { class: 'ask-line' }, x.question), h('div', { class: 'chips' }, ...chips), count, reply);
  }

  function sums(x: Sums): void {
    moving = undefined;
    let round = 0, right = 0;
    const area = h('div', { class: 'quiz-area' });
    const ask = (): void => {
      const q = x.make(Math.random, round), reply = h('div'), next = button(round === x.rounds - 1 ? 'See my result' : 'Next sum', () => { round++; if (round < x.rounds) ask(); else end(); }, 'primary');
      next.hidden = true;
      let answered = false;
      const check = (mine: string): void => {
        if (answered || !mine.trim()) return;
        answered = true;
        const ok = typeof q.answer === 'number' ? Number(mine.replace(',', '.')) === q.answer : mine === q.answer;
        if (ok) right++;
        reply.replaceChildren(box(ok ? 'good' : 'warn', ok ? 'Correct.' : `Not quite. The answer is ${q.answer}${q.unit ? ` ${q.unit}` : ''}.`, q.how));
        next.hidden = false; next.focus();
      };
      const input = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': `Your answer in ${q.unit}` });
      const form = h('form', { class: 'sum-form' }, input, h('span', {}, q.unit), h('button', { type: 'submit', class: 'primary' }, 'Check'));
      form.addEventListener('submit', (e) => { e.preventDefault(); check(input.value); });
      area.replaceChildren(h('p', { class: 'count' }, `Sum ${round + 1} of ${x.rounds}`), h('p', { class: 'big-q' }, ...rich(q.text)), q.options ? h('div', {}, ...q.options.map((o) => button(o, () => check(o), 'option'))) : form, reply, next);
      if (!q.options) input.focus({ preventScroll: true });
    };
    const end = (): void => { finish(x.id); area.replaceChildren(box(right === x.rounds ? 'good' : 'warn', `${right} of ${x.rounds} correct.`, right === x.rounds ? 'You could do these in a meeting.' : 'New numbers are ready when you are.'), button('Again, with new numbers', () => { round = right = 0; ask(); }, 'primary')); };
    ask();
    shell(x, [], h('p', {}, x.blurb), area);
  }

  function quick(x: Quick): void {
    moving = undefined;
    let at = 0, right = 0;
    const missed: string[] = [], area = h('div', { class: 'quiz-area' });
    const ask = (): void => {
      const q = x.questions[at]!, reply = h('div'), next = button(at === x.questions.length - 1 ? 'See my result' : 'Next question', () => { at++; if (at < x.questions.length) ask(); else end(); }, 'primary');
      next.hidden = true;
      let answered = false;
      const options = q.options.map(([text, why], i) => button(text, () => {
        const ok = i === q.right;
        if (!answered) { answered = true; if (ok) right++; else missed.push(q.see); }
        options.forEach((b, n) => { b.dataset.result = n === i ? (ok ? 'right' : 'wrong') : ''; });
        reply.replaceChildren(box(ok ? 'good' : 'warn', ok ? 'Right.' : 'No.', why), h('p', { class: 'see-row' }, 'See it', see(q.see, true)));
        next.hidden = false;
      }, 'option'));
      area.replaceChildren(h('p', { class: 'count' }, `Question ${at + 1} of ${x.questions.length}`), h('p', { class: 'big-q' }, q.q), ...options, reply, next);
    };
    const end = (): void => { finish(x.id); area.replaceChildren(box(right === x.questions.length ? 'good' : 'warn', `${right} of ${x.questions.length} at the first try.`, missed.length ? 'These steps cover the ones you missed.' : 'You know this folder.'), ...(missed.length ? [h('p', { class: 'see-row' }, ...[...new Set(missed)].map((r) => see(r, true)))] : []), button('Again', () => { at = right = 0; missed.length = 0; ask(); }, 'primary')); };
    ask();
    shell(x, [], area);
  }

  const overview = (): void => {
    moving = undefined;
    el.classList.remove('item');
    el.replaceChildren(pageHead('Practice', 'Put it to work', 'Short exercises on what the lessons taught. Nothing here can break anything. Your results stay in this browser.', h('span', { class: 'tag-pill hue-green' }, icon('check', 14), `${done.size} of ${EXERCISES.length} done`)),
      ...ORDER.flatMap((k) => { const [name, note, mark, hue] = GROUPS[k]; return [groupHead(name, note, mark, hue), h('div', { class: 'tiles' }, ...IN_ORDER.filter((x) => x.kind === k).map((x) => tile(`#/practice/${x.id}`, [], x.title, x.blurb, [...(done.has(x.id) ? [h('span', { class: 'is-done' }, icon('check', 14), 'Done')] : []), `${lessonLink(x.from).name} · ${x.level}`])))]; }));
  };
  return {
    el, finish,
    open([id]) {
      const x = EXERCISES.find((y) => y.id === id);
      el.scrollTop = 0;
      if (!x) overview();
      else if (x.kind === 'incident') incident(x);
      else if (x.kind === 'spot') spot(x);
      else if (x.kind === 'sums') sums(x);
      else if (x.kind === 'quick') quick(x);
      else { moving = free[x.id]!.stage; el.classList.add('item'); el.replaceChildren(itemHead('Practice', '#/practice', GROUPS.free[0], x.title, tileIcon('sliders', 'violet')), free[x.id]!.el); }
      return x ? `${x.title} · Practice` : 'Practice';
    },
    frame(dt) { moving?.frame(dt); },
    key(e) { if (moving && e.key === ' ') { e.preventDefault(); moving.toggle(); } },
  };
}
