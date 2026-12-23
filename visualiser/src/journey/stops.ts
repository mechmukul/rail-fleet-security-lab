import { gate, ticket, wifi } from './stops-station';
import { doors, identity, onboard, passport } from './stops-train';
import { research, soc, tunnel, twin } from './stops-people';
import { ages, equipment, lockout, wall, whyNow } from './stops-behind';
import type { Stop } from './types';

/** The passenger's journey, then what lies behind it. */
export const JOURNEY: Stop[] = [ticket, wifi, gate, identity, passport, doors, onboard, tunnel, soc, research, twin];
export const BEHIND: Stop[] = [whyNow, ages, equipment, wall, lockout];
export const STOPS: Stop[] = [...JOURNEY, ...BEHIND];
