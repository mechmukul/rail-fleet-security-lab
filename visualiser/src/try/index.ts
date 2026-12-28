// Something to operate at every stop, by the id of the stop.
import { crossing, gap, guess, join, match, order, plans, recovery, rehearse } from './ground';
import { address, allowList, challenge, change, gatekeeper, release, theft } from './station';
export interface Activity { title: string; how: string; mount: (el: HTMLElement) => void }

export const ACTIVITIES: Record<string, Activity> = {
  ticket: address, wifi: change, gate: gatekeeper, identity: challenge, passport: theft, doors: release, onboard: allowList, tunnel: gap,
  soc: join, research: guess, twin: rehearse, why: order, ages: plans, equipment: match, wall: crossing, lockout: recovery,
};
