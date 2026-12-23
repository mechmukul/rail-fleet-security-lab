import { gate, ticket, wifi } from './stops-station';
import { doors, identity, onboard, passport } from './stops-train';
import { research, soc, tunnel, twin } from './stops-people';
import type { Stop } from './types';

/** The journey, in order. */
export const STOPS: Stop[] = [ticket, wifi, gate, identity, passport, doors, onboard, tunnel, soc, research, twin];
