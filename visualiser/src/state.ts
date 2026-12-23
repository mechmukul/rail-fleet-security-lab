// Fleet state at time t, rebuilt from events every time. Jumping to a moment
// and playing up to it therefore always give the same picture.
import { ISSUING, type LabEvent, type Recording } from './events';

export type Status = 'waiting' | 'trusted' | 'offline' | 'offline-expired' | 'locked-out';

export interface Train {
  name: string;
  linkUp: boolean;
  refused: boolean;
  serial?: string;
  validTo?: number;
  expired: boolean;
  visits: number;
}

export interface Fleet { t: number; trains: Train[]; online: number; visits: number }

export function stateAt(rec: Recording, t: number): Fleet {
  const trains = new Map<string, Train>();
  for (const e of rec.events) {
    if (e.type === 'enrolled' && !trains.has(e.actor)) {
      trains.set(e.actor, { name: e.actor, linkUp: true, refused: false, expired: false, visits: 0 });
    }
  }
  for (const e of rec.events) {
    if (e.t > t) break;
    const tr = trains.get(e.actor);
    if (tr) apply(tr, e);
  }
  const list = [...trains.values()].sort((a, b) => a.name.localeCompare(b.name));
  return {
    t,
    trains: list,
    online: list.filter((x) => statusOf(x) === 'trusted').length,
    visits: list.reduce((n, x) => n + x.visits, 0),
  };
}

function apply(tr: Train, e: LabEvent): void {
  if (ISSUING.includes(e.type)) {
    tr.serial = e.serial;
    tr.validTo = e.valid_to;
    tr.expired = false;
    tr.refused = false;
  }
  switch (e.type) {
    case 'reprovisioned': tr.visits += 1; break;
    case 'link_down': tr.linkUp = false; break;
    case 'link_up': tr.linkUp = true; break;
    case 'expired': tr.expired = true; break;
    case 'telemetry_ok': tr.refused = false; break;
    case 'telemetry_refused': case 'renew_refused': tr.refused = true; break;
  }
}

export function statusOf(tr: Train): Status {
  if (tr.validTo === undefined) return 'waiting';
  if (!tr.linkUp) return tr.expired ? 'offline-expired' : 'offline';
  return tr.expired || tr.refused ? 'locked-out' : 'trusted';
}

export function timeLeft(tr: Train, t: number): number | undefined {
  return tr.validTo === undefined ? undefined : Math.max(0, tr.validTo - t);
}
