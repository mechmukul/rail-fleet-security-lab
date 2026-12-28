import recorded from '../../recordings/2026-12-23-by-hand.jsonl?raw';
import { describe, expect, it } from 'vitest';
import { BLUEPRINTS } from '../src/content/blueprints';
import { SHEETS } from '../src/content/cheatsheets';
import { EXERCISES, FORTY } from '../src/content/practice';
import { refExists } from '../src/content/refs';
import { JOURNEY_STEPS } from '../src/journey/steps';
import { STOPS } from '../src/journey/stops';
import { assess, daysLeftAtRenewal, minimumLifetime } from '../src/model';
import { LESSONS } from '../src/nav/course';
import { careful, COST, deal, MINUTES, SINGLES, STORIES } from '../src/shift/alerts';
import { find, INDEX } from '../src/site/search';
import type { Incident, Scene, Sums } from '../src/site/types';
import { released } from '../src/try/ground';
import { ACTIVITIES } from '../src/try';

const all = { BLUEPRINTS, SHEETS, EXERCISES };
/** Every string in the content, with the name of the field it came from. */
const strings = (x: unknown, key = ''): [string, string][] => (typeof x === 'string' ? [[key, x]] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => strings(v, Array.isArray(x) ? key : k)) : []);
const scenes: [string, Scene][] = [
  ...EXERCISES.flatMap((x): [string, Scene][] => (x.kind === 'incident' ? [[x.id, x.scene], ...x.fixes.map((f, i): [string, Scene] => [`${x.id}/${i}`, f.scene])] : x.kind === 'spot' ? [[x.id, x.scene]] : [])),
  ...BLUEPRINTS.flatMap((b) => b.stages.map((y, i): [string, Scene] => [`${b.id}/${i + 1}`, y.scene])),
];

describe('sections', () => {
  it('has the planned number of pages, with unique ids', () => {
    expect([EXERCISES.length, BLUEPRINTS.length, SHEETS.length]).toEqual([18, 3, 10]);
    for (const list of Object.values(all)) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
  });
  it('links only to lesson steps that exist', () => {
    const refs = [...strings(EXERCISES), ...strings(BLUEPRINTS), ...strings(SHEETS)].filter(([k, v]) => k === 'see' || (k === 'from' && v.includes('/'))).map(([, v]) => v).concat(EXERCISES.map((x) => x.from));
    expect(refs.length).toBeGreaterThan(150);
    expect(refs.filter((x) => !refExists(x))).toEqual([]);
    for (const s of SHEETS) for (const x of s.sections) if (x.lesson) expect(LESSONS.map((l) => l.name)).toContain(x.lesson);
  });
  it('uses plain text without dashes or loose bold marks', () => {
    for (const [, text] of [...strings(all), ...strings(JOURNEY_STEPS), ...strings([SINGLES, STORIES])]) { expect(text).not.toMatch(/[—–]/); expect(text.split('**').length % 2, text).toBe(1); }
  });
  it.each(scenes)('picture %s joins objects that exist and stay inside', (_, scene) => {
    const ids = scene.nodes.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of scene.links ?? []) { expect(ids).toContain(l.from); expect(ids).toContain(l.to); }
    for (const n of scene.nodes) { expect(n.x).toBeGreaterThan(30); expect(n.x).toBeLessThan(610); expect(n.y).toBeLessThan(345); }
  });
});


describe('lessons', () => {
  it('cut every way through a stop into steps that end with the picture', () => {
    const keys = STOPS.flatMap((x) => x.modes.map((m) => `${x.id}/${m.id}`));
    expect(Object.keys(JOURNEY_STEPS).sort()).toEqual([...keys].sort());
    for (const x of STOPS) for (const m of x.modes) {
      const ends = JOURNEY_STEPS[`${x.id}/${m.id}`]!.map(([t]) => t);
      expect(ends, `${x.id}/${m.id}`).toEqual([...ends].sort((a, b) => a - b)); expect(new Set(ends).size).toBe(ends.length);
      expect(ends.at(-1), `${x.id}/${m.id}`).toBe(x.seconds);
    }
  });
  it('have something to try at every stop', () => { expect(Object.keys(ACTIVITIES).sort()).toEqual(STOPS.map((x) => x.id).sort()); });
});

describe('cheatsheets', () => {
  it('have six steps each and complete tables', () => {
    for (const x of SHEETS) {
      expect(x.flow.steps, x.id).toHaveLength(6);
      for (const c of x.sections.flatMap((s) => s.cards)) if (c.table) { for (const row of c.table.rows) expect(row, c.title).toHaveLength(c.table.head.length); if (c.table.see) expect(c.table.see, c.title).toHaveLength(c.table.rows.length); }
    }
  });
  it('quote the answers that were recorded', () => {
    const rows = recorded.trim().split('\n').map((x) => JSON.parse(x) as Record<string, unknown>);
    expect(rows).toHaveLength(11);
    const codes = rows.map((x) => JSON.stringify(x));
    for (const [code, word] of [['401', 'expired'], ['401', 'revoked'], ['400', 'already']]) expect(codes.some((x) => x.includes(code!) && x.includes(word!)), `${code} ${word}`).toBe(true);
    expect(codes.filter((x) => x.includes('201')).length).toBeGreaterThanOrEqual(6);
  });
});

describe('practice', () => {
  it('has one best fix and a reason for everything', () => {
    for (const x of EXERCISES) {
      if (x.kind === 'incident') expect(x.fixes.filter((f) => f.result === 'best'), x.id).toHaveLength(1);
      if (x.kind === 'quick') { expect(x.questions, x.id).toHaveLength(5); for (const q of x.questions) { expect(q.options).toHaveLength(3); expect(q.right).toBeLessThan(3); } }
      if (x.kind === 'spot') { for (const t of x.targets) expect(x.about[t]).toBeDefined(); expect(Object.keys(x.about).sort()).toEqual(x.scene.nodes.map((n) => n.id).sort()); }
    }
    for (const x of EXERCISES.filter((e): e is Incident => e.kind === 'incident')) expect(x.fixes).toHaveLength(4);
  });
  it('puts the right answers in different places', () => {
    const places = EXERCISES.flatMap((x) => (x.kind === 'quick' ? x.questions.map((q) => q.right) : []));
    expect([0, 1, 2].map((n) => places.filter((x) => x === n).length)).toEqual([10, 10, 10]);
  });
  it('agrees with the lifetime rule', () => {
    expect(daysLeftAtRenewal(30, '2/3')).toBe(10); expect(minimumLifetime(14, '2/3')).toBe(42);
    expect(assess({ gapDays: 14, lifetimeDays: 42, renew: '2/3', policy: 'strict' })).toBe('safe');
    expect(assess({ gapDays: 14, lifetimeDays: 41, renew: '2/3', policy: 'strict' })).not.toBe('safe');
    expect(assess({ gapDays: 14, lifetimeDays: 28, renew: '2/3', policy: 'strict' })).not.toBe('safe');
    expect(released(FORTY.trains, FORTY.technicians, FORTY.minutes)).toBe(10);
  });
  it('makes sums with sensible answers every time', () => {
    for (const x of EXERCISES.filter((e): e is Sums => e.kind === 'sums')) for (let i = 0; i < 400; i++) for (let n = 0; n < x.rounds; n++) {
      const q = x.make(Math.random, n);
      expect(Number.isInteger(q.answer) && Number(q.answer) >= 0, q.text).toBe(true); expect(q.how).toContain(String(q.answer));
      expect(`${q.text}${q.how}`).not.toMatch(/[—–]|undefined|NaN/);
    }
  });
});

describe('the SOC shift', () => {
  it('deals nine alerts with three that belong together, and leaves enough time', () => {
    for (let i = 0; i < 500; i++) {
      const { story, alerts } = deal(Math.random);
      expect(alerts).toHaveLength(9); expect(new Set(alerts.map((x) => x.id)).size).toBe(9);
      expect(alerts.filter((x) => x.story).map((x) => x.id).sort()).toEqual(story.alerts.map((x) => x.id).sort());
      expect(careful(alerts), alerts.map((x) => x.id).join()).toBeLessThanOrEqual(MINUTES);
    }
    expect(COST.look).toBeGreaterThan(COST.close);
  });
  it('has alerts that can be harmless or serious', () => { expect(SINGLES.filter((x) => x.cases.length === 2 && x.cases.some((c) => c.right === 'act') && x.cases.some((c) => c.right !== 'act')).length).toBeGreaterThanOrEqual(4); });
});

describe('search', () => {
  it('finds every kind of page', () => {
    expect(new Set(INDEX.map((x) => x.kind))).toEqual(new Set(['Lesson', 'Comic', 'Lab', 'Practice', 'Blueprint', 'Cheatsheet']));
    expect(find('offline root').some((x) => x.href.startsWith('#/blueprints/certificates-for-a-fleet'))).toBe(true);
    expect(find('gateway').length).toBeGreaterThan(1); expect(find('   ')).toEqual([]); expect(find('zebra')).toEqual([]);
  });
});
