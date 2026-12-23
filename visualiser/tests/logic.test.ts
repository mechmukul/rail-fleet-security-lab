import { describe, expect, it } from 'vitest';
import { parseRecording, type Recording } from '../src/events';
import { assess, minimumLifetime } from '../src/model';
import { stateAt, statusOf, timeLeft } from '../src/state';
import { Timeline } from '../src/timeline';
import { RECORDINGS as recs } from '../src/recordings';
import { CONCEPTS, momentTimes, TEACH } from '../src/lessons/teach';
import { STOPS } from '../src/journey/stops';
import { equipment, LOCKED, STRANDED } from '../src/journey/stops-behind';
import { PRODUCTS } from '../src/journey/products';
import { getsBackIn, SHARES } from '../src/journey/stops-people';
import { STEPS } from '../src/lessons/offline';
import { COMICS, PAGE_H, PAGE_W, schedule } from '../src/comic/comics';
import { keyOf, LESSONS, nextUnfinished, readProgress } from '../src/nav/course';

const t2 = (r: Recording, t: number) => stateAt(r, t).trains.find((x) => x.name === 'train-02')!;

const RUN = '{"kind":"run","schema":1,"run":"x","policy":"strict","lifetime_s":300,"evidence":"illustration"}';
const REAL = '{"kind":"run","schema":1,"run":"x","policy":"strict","lifetime_s":300,"evidence":"recorded","recorded_at":"2026-12-27T10:00:00Z","ca_version":"1"}';
const ev = (o: object) => JSON.stringify({ kind: 'event', id: 1, t: 0, actor: 'train-01', type: 'link_up', detail: '', source: 'sample', ...o });
const bad = (...lines: string[]) => () => parseRecording(lines.join('\n'), 'f');

describe('loader', () => {
  it('rejects malformed input and names the line', () => {
    expect(bad('')).toThrow(/empty/);
    expect(bad(RUN)).toThrow(/no events/);
    expect(bad(ev({}))).toThrow(/line 1: first line/);
    expect(bad(RUN, '{oops')).toThrow(/line 2: not valid JSON/);
    expect(bad(RUN, 'null')).toThrow(/line 2: not a JSON object/);
    expect(bad(RUN, ev({ type: 'mystery' }))).toThrow(/unknown event type mystery/);
    expect(bad(RUN, ev({ t: 5 }), ev({ id: 2, t: 4 }))).toThrow(/line 3: t must/);
    expect(bad(RUN, ev({}), ev({}))).toThrow(/line 3: id must increase/);
    expect(bad(RUN, ev({ type: 'renewed' }))).toThrow(/valid_to/);
    expect(bad(RUN, ev({ type: 'enrolled', valid_to: 300 }), ev({ id: 2, t: 200, type: 'expired' }))).toThrow(/does not match/);
  });
  it('requires log line numbers on recorded runs', () => {
    expect(bad(REAL, ev({ source: 'ca' }))).toThrow(/log line number/);
    expect(bad(REAL, ev({ source: 'ca', line: 3 }))).not.toThrow();
    expect(bad(REAL.replace(',"ca_version":"1"', ''), ev({ line: 1 }))).toThrow(/ca_version/);
  });
  it('bundled samples never claim to be recordings', () => {
    for (const r of Object.values(recs)) expect(r.run.evidence).toBe('illustration');
  });
});

describe('state', () => {
  it('strict: goes dark, expires, is locked out, needs one visit', () => {
    const r = recs['offline-strict'];
    expect(statusOf(t2(r, 200))).toBe('trusted');
    expect(statusOf(t2(r, 300))).toBe('offline');
    expect(statusOf(t2(r, 500))).toBe('offline-expired');
    expect(statusOf(t2(r, 600))).toBe('locked-out');
    expect(statusOf(t2(r, r.duration))).toBe('trusted');
    expect(stateAt(r, r.duration).visits).toBe(1);
    expect(stateAt(r, 500).online).toBe(2);
    expect(timeLeft(t2(r, 500), 500)).toBe(0);
  });
  it('lenient and short gaps recover without a visit', () => {
    for (const k of ['offline-lenient', 'offline-short'] as const) {
      const s = stateAt(recs[k], recs[k].duration);
      expect(s.online).toBe(3);
      expect(s.visits).toBe(0);
    }
    expect(recs['offline-short'].events.some((e) => e.type === 'expired')).toBe(false);
  });
});

describe('timeline and story', () => {
  it('playing a step ends in the same state as jumping to its end', () => {
    for (const s of STEPS) {
      if (!s.clip) continue;
      const r = recs[s.clip.run];
      const tl = new Timeline();
      tl.load(s.clip.from, s.clip.to, s.clip.play);
      tl.playing = true;
      for (let i = 0; i < 5000 && tl.playing; i++) tl.tick(1 / 60);
      expect(tl.playing).toBe(false);
      expect(stateAt(r, tl.t)).toEqual(stateAt(r, s.clip.to));
      expect(s.clip.to).toBeLessThanOrEqual(r.duration);
    }
  });
  it('stops exactly on each key moment, then carries on to the end', () => {
    STEPS.forEach((s, i) => {
      if (!s.clip) return;
      const want = momentTimes(TEACH[i]!.moments, recs[s.clip.run].events, s.clip.from, s.clip.to).map((x) => x.t);
      const tl = new Timeline();
      tl.load(s.clip.from, s.clip.to, s.clip.play, want);
      const hit: number[] = [];
      for (let n = 0; n < 5000 && tl.t < tl.to; n++) {
        tl.playing = true;
        const r = tl.tick(1 / 60, true);
        if (r.stop !== undefined) { hit.push(r.stop); expect(tl.playing).toBe(false); }
      }
      expect(hit).toEqual(want);
    });
  });
  it('repeats until told otherwise, halting for key moments only on the first lap', () => {
    const tl = new Timeline();
    tl.load(0, 10, 1, [5]);
    tl.repeat = tl.playing = true;
    const log: string[] = [];
    for (let i = 0; i < 900; i++) {
      const r = tl.tick(1 / 60, true);
      if (r.stop !== undefined) log.push(tl.playing ? 'caption' : 'halt');
      if (r.restarted) log.push('restart');
      tl.playing = true;
    }
    expect(log.slice(0, 5)).toEqual(['halt', 'restart', 'caption', 'restart', 'caption']);
    tl.load(0, 10, 1); expect(tl.laps).toBe(0);
  });
  it('holds the final picture while asked to', () => {
    const tl = new Timeline();
    tl.load(0, 10, 1);
    tl.repeat = tl.holdEnd = tl.playing = true;
    for (let i = 0; i < 1200; i++) tl.tick(1 / 60);
    expect([tl.t, tl.laps]).toEqual([10, 0]);
    tl.holdEnd = false;
    for (let i = 0; i < 160; i++) tl.tick(1 / 60);
    expect(tl.laps).toBe(1);
  });
  it('seek stays inside the step', () => {
    const tl = new Timeline();
    tl.load(10, 20, 5);
    tl.seek(99); expect(tl.t).toBe(20);
    tl.seek(-1); expect(tl.t).toBe(10);
  });
});

describe('lifetime rule', () => {
  const base = { gapDays: 14, renew: '2/3', policy: 'strict' } as const;
  it('14 day gap: 30 days depends on timing, 42 is safe, 13 expires', () => {
    expect(assess({ ...base, lifetimeDays: 30 })).toBe('timing');
    expect(assess({ ...base, lifetimeDays: 41 })).toBe('timing');
    expect(assess({ ...base, lifetimeDays: 42 })).toBe('safe');
    expect(assess({ ...base, lifetimeDays: 13 })).toBe('expires');
    expect(assess({ ...base, lifetimeDays: 28, renew: '1/2' })).toBe('safe');
  });
  it('the minimum lifetime is the exact boundary for every gap', () => {
    for (const renew of ['1/2', '2/3'] as const) for (let gapDays = 1; gapDays <= 60; gapDays++) {
      const m = minimumLifetime(gapDays, renew);
      expect(assess({ ...base, renew, gapDays, lifetimeDays: m })).toBe('safe');
      expect(assess({ ...base, renew, gapDays, lifetimeDays: m - 1 })).not.toBe('safe');
    }
  });
});

describe('teaching layer', () => {
  it('every stop can be played, and every "what if" asks for a decision', () => {
    expect(STOPS).toHaveLength(16);
    for (const st of STOPS) {
      for (const m of st.modes) {
        expect(m.text.length).toBeGreaterThan(20);
        for (const e of m.soc) expect(e.at).toBeLessThan(st.seconds);
        expect([...m.soc].sort((x, y) => x.at - y.at)).toEqual(m.soc);
        if (m.bad) expect(m.ask).toBeDefined();
        if (m.ask) expect(m.ask.options.filter((o) => o.ok)).toHaveLength(1);
      }
      for (const p of st.products ?? []) expect(PRODUCTS[p]).toBeDefined();
    }
  });
  it('the lockout numbers match the regulator’s report', () => {
    expect([STRANDED, LOCKED]).toEqual([29, 22]);
  });
  it('the equipment lesson covers every product once', () => {
    expect(equipment.modes.map((m) => m.id).sort()).toEqual(Object.keys(PRODUCTS).sort());
  });
  it('the paper’s shares fill exactly one hundred dots', () => {
    expect(SHARES.reduce((n, x) => n + x.percent, 0)).toBeCloseTo(100);
    expect(SHARES.reduce((n, x) => n + Math.round(x.percent), 0)).toBe(100);
  });
  it('a train gets back in only while its certificate lasts', () => {
    expect([3, 4, 5, 8].map(getsBackIn)).toEqual([true, true, false, false]);
  });
  it('every step has ideas, all three roles and one right answer', () => {
    expect(TEACH.length).toBe(STEPS.length);
    for (const t of TEACH) {
      expect(t.concepts.length).toBeGreaterThan(0);
      expect(Object.values(t.roles).every((r) => r.length > 20)).toBe(true);
      expect(t.ask.options.filter((o) => o.ok).length).toBe(1);
      expect(t.ask.options.every((o) => o.why)).toBe(true);
    }
    const used = new Set(TEACH.flatMap((t) => t.concepts));
    expect([...used].sort()).toEqual(Object.keys(CONCEPTS).sort());
  });
  it('a missing key moment is an error, not a silent gap', () => {
    expect(() => momentTimes([{ on: 'expired', title: 'x', text: '' }], [], 0, 9)).toThrow(/No "expired"/);
  });
});

describe('course sidebar', () => {
  it('lists every stop and every lab step once, in order', () => {
    const all = [...STOPS.map((_, i) => `journey/${i + 1}`), ...COMICS.map((_, i) => `comic/${i + 1}`), ...STEPS.map((_, i) => `offline/${i + 1}`)];
    expect(LESSONS.map(keyOf)).toEqual(all);
  });
  it('finds the next unfinished lesson', () => {
    expect(nextUnfinished(new Set(['journey/1', 'journey/3']))?.at).toBe(1);
    expect(nextUnfinished(new Set(LESSONS.map(keyOf)))).toBeUndefined();
  });
  it('ignores saved progress that is damaged or out of date', () => {
    expect([...readProgress('["journey/2","journey/99",4]')]).toEqual(['journey/2']);
    for (const x of [null, '{', '{}']) expect(readProgress(x).size).toBe(0);
  });
});

describe('comics', () => {
  it('has every page, with panels that fit on it and words for each', () => {
    expect(COMICS.map((c) => c.pages.length)).toEqual([12, 5]);
    for (const page of COMICS.flatMap((c) => c.pages)) {
      for (const { box: [x, y, w, h], say } of page.panels) {
        expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0);
        expect(x + w).toBeLessThanOrEqual(PAGE_W); expect(y + h).toBeLessThanOrEqual(PAGE_H);
        expect(say.join('').length).toBeGreaterThan(10);
      }
      const { starts, end } = schedule(page);
      expect([...starts, end]).toEqual([...starts, end].sort((a, b) => a - b));
      if (page.ask) expect(page.ask.options.filter((o) => o.ok)).toHaveLength(1);
      if (page.link) expect(LESSONS.map((l) => `#/${keyOf(l)}`)).toContain(page.link.href);
    }
  });
  it('ends each comic with a decision', () => {
    for (const c of COMICS) expect(c.pages.at(-1)!.ask).toBeDefined();
  });
});
