// Activities for the station and the train. Every answer is worked out from a small rule, never fixed text.
import { h, setText } from '../dom';
import type { Activity } from '.';
import { act, pick, slider, text, tick, verdict } from './ui';

/** The part of an address that somebody registered: the last two names, or three below endings such as co.uk. */
export function registered(address: string): string {
  const host = address.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').split(/[/?#:]/)[0]!.replace(/\.+$/, '');
  const names = host.split('.').filter(Boolean);
  return names.slice(/^(co|org|gov|ac)$/.test(names.at(-2) ?? '') ? -3 : -2).join('.');
}
export const OURS = 'railway.example';
export const address: Activity = {
  title: 'Whose address is it?', how: `The real ticket site belongs to ${OURS}. Choose an address, or type your own.`,
  mount(el) {
    const out = verdict(), field = text('Address', 'tickets.railway.example', () => show());
    const show = (): void => {
      const own = registered(field.input.value);
      if (own.split('.').length < 2) out.set('info', 'Type a full address.', 'For example tickets.railway.example');
      else if (own === OURS) out.set('good', `It belongs to ${own}.`, 'Whatever stands in front of it, only the railway can create it.');
      else out.set('bad', `It belongs to ${own}.`, 'Whoever registered that name controls the page. Words in front of it, or after the slash, can say anything.');
    };
    const tries = ['tickets.railway.example', 'railway.example.cheap-tickets.example', 'railway-tickets.example/new-street', 'shop.example/railway.example'];
    el.append(h('div', { class: 'pick' }, ...tries.map((x) => act(x, () => { field.input.value = x; show(); }, ''))), field.el, out.el, h('p', { class: 'hint' }, 'Read the end of the name first, just before the first slash. A real site can still be hacked, so this is one check and not the only one.'));
    show();
  },
};

export const STATIONS = 19;
/** Stations that show the wrong page, for a change nobody asked for. */
export const changed = (second: boolean, one: boolean, watch: boolean): number => (second ? 0 : one && watch ? 1 : STATIONS);
export const change: Activity = {
  title: 'Limit one account', how: `Someone uses a genuine administrator account to change the page at ${STATIONS} stations. Choose the rules, then see how far it gets.`,
  mount(el) {
    const on = { second: false, one: false, watch: false }, out = verdict(), dots = h('div', { class: 'dots', 'aria-hidden': 'true' }, ...Array.from({ length: STATIONS }, () => h('i')));
    const show = (): void => {
      const n = changed(on.second, on.one, on.watch);
      [...dots.children].forEach((d, i) => { d.className = i < n ? 'bad' : 'good'; });
      if (on.second) out.set('good', 'No station changes.', 'The change waits for a second person, and that person asks why. One account is no longer enough.');
      else if (n === 1) out.set('warn', 'One station changes, then it stops.', 'The first station acts as a test, and the watch notices before the others follow.');
      else out.set('bad', `All ${STATIONS} stations change.`, on.one ? 'Going one by one only helps if somebody looks before the next one.' : on.watch ? 'You hear about it quickly, but every station has already changed.' : 'The password was correct, so nothing stops it.');
    };
    el.append(tick('A second person must agree', false, (v) => { on.second = v; show(); }), tick('Change one station first, then wait', false, (v) => { on.one = v; show(); }), tick('Compare each page with the approved copy', false, (v) => { on.watch = v; show(); }), dots, out.el);
    show();
  },
};

export const TICKETS = [
  { name: 'Your ticket, first time', good: true, forged: false, old: false, used: false },
  { name: 'A ticket made at home', good: false, forged: true, old: false, used: false },
  { name: 'A real ticket from last week', good: false, forged: false, old: true, used: false },
  { name: 'A photo of a used ticket', good: false, forged: false, old: false, used: true },
];
export const opens = (x: (typeof TICKETS)[number], issued: boolean, date: boolean, once: boolean): boolean => !((issued && x.forged) || (date && x.old) || (once && x.used));
export const gatekeeper: Activity = {
  title: 'Be the gate', how: 'Choose the questions your gate asks. Then see who gets through.',
  mount(el) {
    const on = { issued: false, date: false, once: false }, out = verdict(), rows = TICKETS.map((x) => { const mark = h('b'); return { x, mark, el: h('li', {}, mark, h('span', {}, x.name)) }; });
    const show = (): void => {
      let wrong = 0;
      for (const { x, mark, el: li } of rows) {
        const through = opens(x, on.issued, on.date, on.once), ok = through === x.good;
        if (!ok) wrong++;
        setText(mark, through ? 'opens' : 'refused');
        li.dataset.tone = ok ? 'good' : 'bad';
      }
      if (wrong) out.set('bad', `${wrong} false ${wrong === 1 ? 'ticket gets' : 'tickets get'} through.`, 'Ask another question.'); else out.set('good', 'Only your ticket opens the gate.', 'Three questions, three different tricks. A train is asked the first two in the same way.');
    };
    el.append(tick('Did we issue it?', false, (v) => { on.issued = v; show(); }), tick('Is it in date?', false, (v) => { on.date = v; show(); }), tick('Is this its first use?', false, (v) => { on.once = v; show(); }), h('ul', { class: 'results' }, ...rows.map((r) => r.el)), out.el);
    show();
  },
};

export type Sender = 'train' | 'name' | 'recording';
/** `fresh` means the control room asks for a new number each time. */
export const accepted = (who: Sender, ask: 'nothing' | 'same' | 'fresh'): boolean => who === 'train' || ask === 'nothing' || (who === 'recording' && ask === 'same');
export const challenge: Activity = {
  title: 'Ask the right question', how: 'You run the control room. Decide what you ask, and who is calling.',
  mount(el) {
    const s: { ask: 'nothing' | 'same' | 'fresh'; who: Sender } = { ask: 'nothing', who: 'name' }, out = verdict();
    const show = (): void => {
      const ok = accepted(s.who, s.ask);
      if (s.who === 'train') out.set('good', 'Accepted. It is Train 02.', s.ask === 'nothing' ? 'True, but you did not check. You would have accepted anyone.' : 'It signed your number, and only this train can do that.');
      else if (ok) out.set('bad', 'Accepted, and it is not Train 02.', s.ask === 'nothing' ? 'You believed a name. Ask for something that only the train can do.' : 'The laptop recorded the train’s answer yesterday and played it back. The question was the same, so the old answer fits.');
      else out.set('good', 'Refused.', s.who === 'recording' ? 'The recorded answer belongs to another number.' : 'It has no key, so it cannot sign.');
    };
    el.append(pick('What do you ask?', [['nothing', 'Only the name'], ['same', 'Sign the number 1234, every time'], ['fresh', 'Sign a new number']], s.ask, (v) => { s.ask = v; show(); }).el,
      pick('Who is calling?', [['train', 'The real train'], ['name', 'A laptop that knows the name'], ['recording', 'A laptop with a recording']], s.who, (v) => { s.who = v; show(); }).el, out.el);
    show();
  },
};

/** Days a copy is useful, when it is stolen `age` days into a life of `life` days. `noticed` is days until it is cancelled. */
export const useful = (life: number, age: number, noticed: number | null): number => Math.max(0, Math.min(life - age, noticed ?? Infinity));
export const theft: Activity = {
  title: 'How long does the thief have?', how: 'A certificate and its key are copied. The train is 10 days into its certificate. Move the sliders. Here, an ended certificate cannot be renewed.',
  mount(el) {
    const AGE = 10, s = { life: 90, noticed: false, days: 5 }, out = verdict(), bar = h('i'), word = h('span'), after = slider('Days until it is cancelled', 0, 60, s.days, (n) => `${n} days`, (n) => { s.days = n; show(); });
    const show = (): void => {
      after.hidden = !s.noticed;
      const n = useful(s.life, AGE, s.noticed ? s.days : null);
      bar.style.width = `${(n / 355) * 100}%`; bar.className = 'risk'; setText(word, `${n} days`);
      const ended = n === s.life - AGE;
      out.set(n <= 7 ? 'good' : n <= 30 ? 'warn' : 'bad', `The copy works for up to ${n} more days.`, s.noticed && !ended ? 'Someone noticed and cancelled it. This is faster than waiting, but it needs a person, and a system that checks the cancelled list.' : 'Nobody had to notice. The end date did this alone.');
    };
    el.append(slider('Certificate life', 11, 365, s.life, (n) => `${n} days`, (n) => { s.life = n; show(); }), tick('Someone notices the theft', false, (v) => { s.noticed = v; show(); }), after, h('div', { class: 'meter' }, h('span', {}, 'Useful to the thief', word), h('div', {}, bar)), out.el,
      h('p', { class: 'hint' }, 'If the thief can renew before the end date, the clock starts again. Then only cancelling helps.'));
    show();
  },
};

export const COACH = 20;
/** How many of the coaches stand completely at the platform. */
export const atPlatform = (coaches: number, metres: number): number => Math.min(coaches, Math.floor(metres / COACH));
export const release: Activity = {
  title: 'Which doors may open?', how: `Each coach is ${COACH} metres long and has one door in this example. The platform list tells the train how long the platform is.`,
  mount(el) {
    const s = { coaches: 6, metres: 85, fake: false, check: false }, out = verdict(), row = h('div', { class: 'coaches', 'aria-hidden': 'true' });
    const show = (): void => {
      const safe = atPlatform(s.coaches, s.metres), told = s.fake && !s.check ? 400 : s.metres, open = atPlatform(s.coaches, told), falls = open - safe;
      row.replaceChildren(...Array.from({ length: s.coaches }, (_, i) => h('i', { class: i < open ? (i < safe ? 'good' : 'bad') : '' }, String(i + 1))));
      if (falls) out.set('bad', `${falls} ${falls === 1 ? 'door opens' : 'doors open'} with no platform.`, 'The false list says that the platform is 400 metres long, and the train believed it.');
      else if (s.fake && s.check) out.set('good', `The false list is refused. ${open} doors open.`, 'The seal is wrong, so the train uses its last good list.');
      else out.set('good', open === s.coaches ? `All ${open} doors open.` : `${open} open, ${s.coaches - open} stay shut.`, s.fake ? 'The list is false, but this time it did no harm. That was luck.' : 'The train compares its own length with the platform.');
    };
    el.append(slider('Coaches', 2, 12, s.coaches, (n) => String(n), (n) => { s.coaches = n; show(); }), slider('Platform', 40, 260, s.metres, (n) => `${n} m`, (n) => { s.metres = n; show(); }),
      tick('Someone sends a false platform list', false, (v) => { s.fake = v; show(); }), tick('The train checks the seal on the list', false, (v) => { s.check = v; show(); }), row, out.el);
    show();
  },
};

export const CALLS = [
  { name: 'Video store on the train', need: true }, { name: 'Clock server', need: true }, { name: 'Update server of the fleet', need: true },
  { name: 'Door control', need: false }, { name: 'An unknown address', need: false },
];
export const allowList: Activity = {
  title: 'Write the allowed list', how: 'A camera may only talk to the addresses you tick. Give it what it needs, and nothing else.',
  mount(el) {
    const on = CALLS.map(() => true), out = verdict();
    const show = (): void => {
      const missing = CALLS.filter((x, i) => x.need && !on[i]), extra = CALLS.filter((x, i) => !x.need && on[i]);
      if (extra.length) out.set('bad', `Open to ${extra.length} it does not need.`, `${extra.map((x) => x.name).join(' and ')}: a camera has no reason to talk there, so an attacker inside it would.`);
      else if (missing.length) out.set('warn', 'Safe, but something will stop working.', `It still needs: ${missing.map((x) => x.name.toLowerCase()).join(', ')}.`);
      else out.set('good', 'Three addresses, and nothing more.', 'Now one line in the log is enough to show a problem, because anything else is wrong by definition.');
    };
    el.append(...CALLS.map((x, i) => tick(x.name, true, (v) => { on[i] = v; show(); })), out.el);
    show();
  },
};
