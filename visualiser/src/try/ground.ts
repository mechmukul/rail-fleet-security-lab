// Activities for the control room, the people and what lies behind the train.
import { h, setText } from '../dom';
import { DATES, KIT, LOCKED } from '../journey/stops-behind';
import { SHARES } from '../journey/stops-people';
import { PRODUCTS } from '../journey/products';
import type { ProductId } from '../journey/types';
import type { Activity } from '.';
import { act, pick, slider, tick, verdict } from './ui';

export type Return = 'renews' | 'renews late' | 'visit';
export const comesBack = (left: number, away: number, late: boolean): Return => (away < left ? 'renews' : late ? 'renews late' : 'visit');
export const gap: Activity = {
  title: 'Send a train into the dark', how: 'Choose how many days the certificate has left, and how long the train is away.',
  mount(el) {
    const s = { left: 5, away: 3, late: false }, out = verdict();
    const show = (): void => {
      const x = comesBack(s.left, s.away, s.late), over = s.away - s.left;
      if (x === 'renews') out.set('good', `Back with ${s.left - s.away} ${s.left - s.away === 1 ? 'day' : 'days'} left. It renews itself.`, 'Nobody notices anything, and that is the aim.');
      else if (x === 'renews late') out.set('warn', 'Ended, but it may renew late.', 'The honest train is back without a visit. A stolen copy of its key would get the same friendly answer.');
      else out.set('bad', 'Refused. Someone has to visit it.', over ? `Its certificate ended ${over} ${over === 1 ? 'day' : 'days'} before it came back.` : 'It ended on the day it came back. There is no spare time.');
    };
    el.append(slider('Days left when the signal goes', 1, 30, s.left, (n) => `${n}`, (n) => { s.left = n; show(); }), slider('Days without signal', 1, 30, s.away, (n) => `${n}`, (n) => { s.away = n; show(); }), tick('Allow renewal after the end date', false, (v) => { s.late = v; show(); }), out.el);
    show();
  },
};

export const FACTS = [
  { text: 'Train 02 has been silent since this morning', about: 'Train 02' }, { text: 'Gate 7 refused a copied ticket', about: 'gate' }, { text: 'An unknown sender says it is Train 02', about: 'Train 02' },
  { text: 'The Wi-Fi in one coach is slow', about: 'Wi-Fi' }, { text: 'A new member of staff forgot a password', about: 'staff' },
];
export const joins = (a: number, b: number): boolean => a !== b && FACTS[a]!.about === FACTS[b]!.about;
export const join: Activity = {
  title: 'Join two facts', how: 'Five lines from one morning. Select the two that belong together.',
  mount(el) {
    let chosen: number[] = [];
    const out = verdict();
    const rows = FACTS.map((f, i) => act(f.text, () => { chosen = chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen.slice(-1), i]; show(); }, 'option'));
    const show = (): void => {
      rows.forEach((b, i) => b.setAttribute('aria-pressed', String(chosen.includes(i))));
      if (chosen.length < 2) out.set('info', chosen.length ? 'One more.' : 'Choose two lines.');
      else if (joins(chosen[0]!, chosen[1]!)) out.set('good', 'Yes. Both are about Train 02.', 'A train goes quiet, and then somebody uses its name. It may be chance. You check before you believe that.');
      else out.set('warn', 'These two have nothing in common.', 'Look for the same train, the same account or the same address in two lines.');
    };
    el.append(...rows, out.el);
    show();
  },
};

export const guess: Activity = {
  title: 'Guess the share', how: 'Before you look at the numbers: how much of the research is about each subject?',
  mount(el) {
    let at = SHARES[0]!, mine = 25;
    const out = verdict(), wait = (): void => out.set('info', 'Make a guess, then check.');
    el.append(pick('Subject', SHARES.map((x) => [x.id, x.topic] as [string, string]), at.id, (id) => { at = SHARES.find((x) => x.id === id)!; wait(); }).el, slider('Your guess', 0, 100, mine, (n) => `${n}%`, (n) => { mine = n; wait(); }),
      act('Check', () => { const off = Math.abs(mine - at.percent); out.set(off <= 5 ? 'good' : 'warn', `${at.topic}: ${at.percent}%.`, off <= 5 ? 'Very close.' : `You were ${Math.round(off)} points away. ${mine > at.percent ? 'There is less research than you expected.' : 'There is more research than you expected.'}`); }), out.el);
    wait();
  },
};

export const RETURNS = [
  { q: 'Will a train that was away for 14 days get back in?', model: true, why: 'This follows from the certificate rules, so a model can answer it.' },
  { q: 'How many visits does a lost region cause?', model: true, why: 'Count the trains whose certificates end in the gap. A model is good at counting.' },
  { q: 'Will the night shift notice the alert?', model: false, why: 'Only people can show you. Practise it with the real team.' },
  { q: 'Do the doors still open safely after this change?', model: false, why: 'A model can help to prepare. The answer needs a test on real equipment, with the safety team.' },
];
export const rehearse: Activity = {
  title: 'Model, or real test?', how: 'A model cannot answer everything. Where would you look for each answer?',
  mount(el) {
    const mine: (boolean | undefined)[] = RETURNS.map(() => undefined), out = verdict();
    const rows = RETURNS.map((x, i) => {
      const reply = h('p', { class: 'reply', hidden: '' });
      const p = pick<'none' | 'model' | 'real'>(x.q, [['model', 'A model can answer'], ['real', 'Needs people or real equipment']], 'none', (v) => { mine[i] = v === 'model'; reply.hidden = false; const ok = mine[i] === x.model; reply.dataset.tone = ok ? 'good' : 'warn'; setText(reply, `${ok ? '✓' : '✕'} ${x.why}`); show(); });
      return h('div', { class: 'quiz' }, p.el, reply);
    });
    const show = (): void => { const n = mine.filter((v) => v !== undefined).length, ok = RETURNS.filter((x, i) => mine[i] === x.model).length; if (n < RETURNS.length) out.set('info', `${n} of ${RETURNS.length} answered.`); else out.set(ok === RETURNS.length ? 'good' : 'warn', `${ok} of ${RETURNS.length} right.`, 'Use the model for rules and numbers. Use people for people, and real equipment for safety.'); };
    el.append(...rows, out.el);
    show();
  },
};

export const order: Activity = {
  title: 'Put the year in order', how: 'Select the four events in the order they happened.',
  mount(el) {
    const names = DATES.map(([when, a, b]) => ({ when, name: `${a} ${b}` })), mixed = [2, 0, 3, 1];
    let at = 0;
    const out = verdict();
    const rows = mixed.map((n) => { const b = act(names[n]!.name, () => { if (n === at) { b.disabled = true; setText(b, `${names[n]!.when}: ${names[n]!.name}`); at++; if (at === names.length) out.set('good', 'That is the order.', 'A rule in an order, a public pledge, a project, and a plan for old parts.'); else out.set('info', `Right. ${names.length - at} to go.`); } else if (n > at) out.set('warn', 'Something else came before that.', 'Watch the train pass the dates once more if you like.'); }, 'option'); return b; });
    out.set('info', 'Which came first?');
    el.append(...rows, out.el);
  },
};

export type Plan = 'own' | 'gateway' | 'nothing';
export const UNITS = [{ id: 'old', name: 'Older unit: nowhere to keep a key' }, { id: 'mid', name: 'Middle unit: key in a file' }, { id: 'new', name: 'Newest unit: key in a chip' }] as const;
export const suits = (unit: (typeof UNITS)[number]['id'], plan: Plan): boolean => (unit === 'old' ? plan === 'gateway' : plan === 'own');
export const plans: Activity = {
  title: 'A plan for each age', how: 'Choose how each unit proves who it is.',
  mount(el) {
    const mine: Plan[] = ['own', 'own', 'own'], out = verdict();
    const show = (): void => {
      const old = mine[0]!, silent = mine.filter((x) => x === 'nothing').length, extra = mine.slice(1).filter((x) => x === 'gateway').length;
      if (silent) out.set('bad', `${silent} ${silent === 1 ? 'unit proves' : 'units prove'} nothing.`, 'Anyone could speak in its name. Choose something, even if it is not perfect.');
      else if (old === 'own') out.set('bad', 'The older unit cannot do it.', 'It has nowhere safe to keep a key. What could hold the key for it?');
      else if (extra) out.set('warn', 'It works, with a gateway too many.', 'Units that can hold their own key do not need one. Each gateway is one more device to look after.');
      else out.set('good', 'Each unit gets what it can use.', 'Now write down who owns the gateway, and when the older unit will be replaced.');
    };
    el.append(...UNITS.map((u, i) => pick<Plan>(u.name, [['own', 'Own certificate'], ['gateway', 'Gateway in front'], ['nothing', 'Leave it']], 'own', (v) => { mine[i] = v; show(); }).el), out.el);
    show();
  },
};

const IDS = Object.keys(KIT) as ProductId[];
export const match: Activity = {
  title: 'Match the protection', how: 'Read what goes wrong, then choose what helps most.',
  mount(el) {
    let at = 0;
    const out = verdict(), q = h('p', { class: 'big-line' }), options = h('div'), next = act('Another one', () => { at = (at + 1) % IDS.length; show(); });
    const show = (): void => {
      const id = IDS[at]!, list = [0, 2, 5].map((n) => IDS[(at + n) % IDS.length]!).sort((a, b) => (a < b ? -1 : 1));
      setText(q, `${KIT[id].label}: ${KIT[id].wrong}.`);
      out.set('info', 'What helps most?');
      options.replaceChildren(...list.map((x) => act(KIT[x].helps, () => { if (x === id) out.set('good', 'Yes.', PRODUCTS[id].security); else out.set('warn', 'That helps somewhere else.', `It fits this better: ${KIT[x].wrong.toLowerCase()}.`); }, 'option')));
    };
    el.append(q, options, out.el, next);
    show();
  },
};

export const MESSAGES = [
  { name: 'Door status, going out', ok: true, why: 'Reading does not change anything on the safety side.' }, { name: 'Signed platform list, going in after a check', ok: true, why: 'The doors need it, and the safety team agreed how it is checked.' },
  { name: 'Any software, going in when it is ready', ok: false, why: 'New software on the safety side needs its own proof that it is safe.' }, { name: 'Open and close orders from the security side', ok: false, why: 'Then a mistake or an attacker there could move the doors.' },
];
export const crossing: Activity = {
  title: 'Guard the crossing', how: 'Tick the messages that may pass between the security side and door control.',
  mount(el) {
    const on = MESSAGES.map(() => false), out = verdict();
    const show = (): void => {
      const open = MESSAGES.find((m, i) => on[i] && !m.ok), shut = MESSAGES.find((m, i) => !on[i] && m.ok);
      if (open) out.set('bad', `Too open: ${open.name.toLowerCase()}.`, open.why); else if (shut) out.set('warn', `Missing: ${shut.name.toLowerCase()}.`, shut.why); else out.set('good', 'Two messages, both agreed.', 'Everything else is refused, including things that nobody has thought of yet.');
    };
    el.append(...MESSAGES.map((m, i) => tick(m.name, false, (v) => { on[i] = v; show(); })), out.el);
    show();
  },
};

/** Hours until the last train moves, when each technician releases one train after another. */
export const released = (trains: number, technicians: number, minutes: number): number => (Math.ceil(trains / technicians) * minutes) / 60;
const hours = (n: number): string => `${Number(n.toFixed(1))} ${n === 1 ? 'hour' : 'hours'}`;
export const recovery: Activity = {
  title: 'Twenty-two trains, how many laptops?', how: 'The 22 locked trains are real. The minutes for each train and the number of technicians are yours to try.',
  mount(el) {
    const s = { people: 4, minutes: 45, driver: false }, out = verdict();
    const show = (): void => {
      if (s.driver) out.set('good', 'Every driver restarts their own train.', 'They all start at the same time, and it takes about 10 minutes. Nobody has to travel.');
      else { const n = released(LOCKED, s.people, s.minutes); out.set(n <= 1 ? 'good' : n <= 3 ? 'warn' : 'bad', `The last train moves after ${hours(n)}.`, `${LOCKED} trains and ${s.people} ${s.people === 1 ? 'technician' : 'technicians'}: ${Math.ceil(LOCKED / s.people)} trains for the busiest one.`); }
    };
    el.append(slider('Technicians', 1, 22, s.people, (n) => String(n), (n) => { s.people = n; show(); }), slider('Minutes for each train, with travel', 10, 120, s.minutes, (n) => `${n} min`, (n) => { s.minutes = n; show(); }), tick('The driver is allowed to restart the train', false, (v) => { s.driver = v; show(); }), out.el);
    show();
  },
};
