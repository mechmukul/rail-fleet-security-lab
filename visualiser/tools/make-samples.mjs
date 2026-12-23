// Writes hand-made SAMPLE recordings, marked "illustration". They stand in until
// the lab produces real ones. Times follow the step CLI's documented behaviour
// (5 minute certificates, renewal before 2/3 of validity, a retry each minute).
import { writeFileSync } from 'node:fs';

const LIFE = 300;
const dir = new URL('../src/recordings/', import.meta.url);

function build({ run, policy, end, script }) {
  let serial = 1000;
  const list = [];
  const add = (t, actor, type, detail, extra = {}) => list.push({ t, actor, type, detail, ...extra });
  const issue = (t, actor, type, detail) => add(t, actor, type, detail, { valid_to: t + LIFE });

  issue(0, 'train-01', 'enrolled', 'one-time token accepted');
  issue(2, 'train-02', 'enrolled', 'one-time token accepted');
  issue(4, 'train-03', 'enrolled', 'one-time token accepted');
  for (const [actor, times] of [['train-01', [168, 340, 511]], ['train-03', [179, 350, 522]]]) {
    for (const t of times) if (t <= end) issue(t, actor, 'renewed', 'renewed on schedule');
  }
  issue(172, 'train-02', 'renewed', 'renewed on schedule');
  script({ add, issue });

  // Routine telemetry, only while a train has signal and an accepted certificate.
  const blocked = (actor, t) => {
    if (actor !== 'train-02') return false;
    const down = list.find((e) => e.type === 'link_down').t;
    const back = list.find((e) => e.t > down && ['renewed', 'reprovisioned'].includes(e.type) && e.actor === actor).t;
    const up = list.find((e) => e.type === 'link_up').t;
    const expired = list.some((e) => e.type === 'expired');
    return t >= down && t < (expired ? back : up);
  };
  ['train-01', 'train-02', 'train-03'].forEach((actor, i) => {
    for (let t = 10 + i * 6; t <= end; t += 20) if (!blocked(actor, t)) add(t, actor, 'telemetry_ok', 'accepted over mTLS', { status: 200 });
  });

  list.sort((a, b) => a.t - b.t);
  const out = [{ kind: 'run', schema: 1, run, policy, lifetime_s: LIFE, evidence: 'illustration' }];
  list.forEach((e, i) => {
    if (e.valid_to) e.serial = String(++serial);
    out.push({ kind: 'event', id: i + 1, source: e.type === 'expired' ? 'derived' : 'sample', ...e });
  });
  writeFileSync(new URL(`${run}.jsonl`, dir), out.map((o) => JSON.stringify(o)).join('\n') + '\n');
}

const goesDark = ({ add }) => {
  add(215, 'train-02', 'link_down', 'signal lost');
  add(342, 'train-02', 'renew_failed', 'no connection to CA');
};
const darkPastExpiry = (s) => {
  goesDark(s);
  s.add(402, 'train-02', 'renew_failed', 'no connection to CA');
  s.add(462, 'train-02', 'renew_failed', 'no connection to CA');
  s.add(472, 'train-02', 'expired', 'certificate reached its end date');
  s.add(522, 'train-02', 'renew_failed', 'no connection to CA');
  s.add(540, 'train-02', 'link_up', 'signal back');
  s.add(548, 'train-02', 'telemetry_refused', 'back office refused expired certificate', { status: 400 });
};

build({ run: 'offline-short', policy: 'strict', end: 460, script: (s) => {
  goesDark(s);
  s.add(380, 'train-02', 'link_up', 'signal back');
  s.issue(402, 'train-02', 'renewed', 'renewed on the next retry');
} });
build({ run: 'offline-strict', policy: 'strict', end: 690, script: (s) => {
  darkPastExpiry(s);
  s.add(582, 'train-02', 'renew_refused', 'certificate expired', { status: 401 });
  s.issue(640, 'train-02', 'reprovisioned', 'new one-time token used at depot');
} });
build({ run: 'offline-lenient', policy: 'lenient', end: 640, script: (s) => {
  darkPastExpiry(s);
  s.issue(582, 'train-02', 'renewed', 'late renewal accepted');
} });
