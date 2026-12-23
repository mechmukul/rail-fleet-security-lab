// Loads and validates a recording (one JSON object per line).
// Bad data is rejected with its line number. Nothing is guessed or repaired.

export const EVENT_TYPES = [
  'enrolled', 'telemetry_ok', 'telemetry_refused', 'link_down', 'link_up',
  'renewed', 'renew_failed', 'renew_refused', 'expired', 'reprovisioned',
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** Events that put a new certificate on a train. */
export const ISSUING: readonly EventType[] = ['enrolled', 'renewed', 'reprovisioned'];

export interface RunInfo {
  kind: 'run';
  schema: 1;
  run: string;
  policy: 'strict' | 'lenient';
  lifetime_s: number;
  evidence: 'recorded' | 'illustration';
  recorded_at?: string;
  ca_version?: string;
}

export interface LabEvent {
  kind: 'event';
  id: number;
  /** Seconds since the run started. */
  t: number;
  actor: string;
  type: EventType;
  detail: string;
  source: string;
  line?: number;
  serial?: string;
  status?: number;
  /** Certificate expiry, in seconds since the run started. */
  valid_to?: number;
}

export interface Recording { run: RunInfo; events: LabEvent[]; duration: number }

/** The expired event is derived by the collector, so it must match the certificate. */
const EXPIRY_TOLERANCE_S = 2;

export function parseRecording(text: string, name = 'recording'): Recording {
  const rows = text.split('\n').map((raw, i) => ({ raw: raw.trim(), n: i + 1 })).filter((r) => r.raw);
  const fail = (n: number, why: string): never => { throw new Error(`${name}, line ${n}: ${why}`); };
  const parse = (raw: string, n: number): Record<string, unknown> => {
    let v: unknown;
    try { v = JSON.parse(raw); } catch { return fail(n, 'not valid JSON'); }
    if (typeof v !== 'object' || v === null || Array.isArray(v)) return fail(n, 'not a JSON object');
    return v as Record<string, unknown>;
  };

  const first = rows[0];
  if (!first) throw new Error(`${name}: empty file`);
  const r = parse(first.raw, first.n);
  if (r.kind !== 'run') fail(first.n, 'first line must describe the run');
  if (r.schema !== 1) fail(first.n, `unknown schema ${String(r.schema)}`);
  if (typeof r.run !== 'string' || !r.run) fail(first.n, 'missing run name');
  if (r.policy !== 'strict' && r.policy !== 'lenient') fail(first.n, 'policy must be strict or lenient');
  if (!isNum(r.lifetime_s) || r.lifetime_s <= 0) fail(first.n, 'lifetime_s must be a positive number');
  if (r.evidence !== 'recorded' && r.evidence !== 'illustration') fail(first.n, 'evidence must be recorded or illustration');
  const recorded = r.evidence === 'recorded';
  if (recorded && (typeof r.recorded_at !== 'string' || typeof r.ca_version !== 'string')) {
    fail(first.n, 'a recorded run needs recorded_at and ca_version');
  }

  const events: LabEvent[] = [];
  const validTo = new Map<string, number>();
  let lastId = -Infinity;
  let lastT = 0;
  for (const { raw, n } of rows.slice(1)) {
    const e = parse(raw, n);
    if (e.kind !== 'event') fail(n, 'expected an event');
    if (!isNum(e.id) || e.id <= lastId) fail(n, 'id must increase');
    if (!isNum(e.t) || e.t < lastT) fail(n, 't must be a number and must not go backwards');
    if (typeof e.actor !== 'string' || !e.actor) fail(n, 'missing actor');
    if (!(EVENT_TYPES as readonly unknown[]).includes(e.type)) fail(n, `unknown event type ${String(e.type)}`);
    if (typeof e.detail !== 'string') fail(n, 'missing detail');
    if (typeof e.source !== 'string' || !e.source) fail(n, 'missing source');
    if (recorded && e.source !== 'derived' && !isNum(e.line)) fail(n, 'a recorded event needs its log line number');
    const ev = e as unknown as LabEvent;
    if (ISSUING.includes(ev.type)) {
      if (!isNum(ev.valid_to) || ev.valid_to <= ev.t) fail(n, `${ev.type} needs a valid_to after t`);
      validTo.set(ev.actor, ev.valid_to as number);
    }
    if (ev.type === 'expired') {
      const due = validTo.get(ev.actor);
      if (due === undefined || Math.abs(due - ev.t) > EXPIRY_TOLERANCE_S) fail(n, 'expired does not match the certificate valid_to');
    }
    lastId = ev.id;
    lastT = ev.t;
    events.push(ev);
  }
  if (!events.length) throw new Error(`${name}: no events`);
  return { run: r as unknown as RunInfo, events, duration: lastT };
}

function isNum(v: unknown): v is number { return typeof v === 'number' && Number.isFinite(v); }
