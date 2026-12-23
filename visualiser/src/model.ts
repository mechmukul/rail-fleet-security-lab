// The lifetime rule behind the sliders.
// Worst case: signal drops just before a renewal was due, so only the life
// left after the renewal point is available to cover the gap.

export type RenewPoint = '1/2' | '2/3';
export interface Settings { gapDays: number; lifetimeDays: number; renew: RenewPoint; policy: 'strict' | 'lenient' }
export type Outcome = 'safe' | 'timing' | 'expires';

// Whole-number parts keep results exact (42 * 1 / 3 is 14, not 13.999...).
const LEFT: Record<RenewPoint, [number, number]> = { '1/2': [1, 2], '2/3': [1, 3] };

export function daysLeftAtRenewal(lifetimeDays: number, renew: RenewPoint): number {
  const [n, d] = LEFT[renew];
  return (lifetimeDays * n) / d;
}

export function assess(s: Settings): Outcome {
  if (s.gapDays <= daysLeftAtRenewal(s.lifetimeDays, s.renew)) return 'safe';
  return s.gapDays <= s.lifetimeDays ? 'timing' : 'expires';
}

/** Shortest lifetime that always survives the gap, before any safety margin. */
export function minimumLifetime(gapDays: number, renew: RenewPoint): number {
  const [n, d] = LEFT[renew];
  return Math.ceil((gapDays * d) / n);
}
