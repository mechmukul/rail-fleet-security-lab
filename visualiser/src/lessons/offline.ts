// Scene 1: the train that went dark. Text and time ranges only.
import type { RunName } from '../recordings';

export type Focus = 'fleet' | 'train' | 'ca';
export interface Step {
  short: string;
  tag: 'Setup' | 'Problem' | 'Technique' | 'Trade-off' | 'Solution' | 'Recap';
  title: string;
  body: string[];
  focus: Focus;
  clip?: { run: RunName; from: number; to: number; play: number };
  /** Show the lifetime sliders instead of the railway. */
  model?: boolean;
  /** The author still has to write their own recommendation here. */
  needsAuthor?: boolean;
}

export const TITLE = 'The train that went dark';

export const STEPS: Step[] = [
  {
    short: 'Identity', tag: 'Setup', title: 'Three trains, three identities', focus: 'fleet',
    body: [
      'Each train holds its own certificate, issued by the fleet’s certificate authority (CA). It is how the back office knows which train is talking.',
      'Every message is checked in both directions. No valid certificate, no connection.',
    ],
    clip: { run: 'offline-strict', from: 0, to: 70, play: 9 },
  },
  {
    short: 'Renewal', tag: 'Setup', title: 'Renewing before it matters', focus: 'ca',
    body: [
      'Certificates here last five minutes, so a whole life fits in one demo. A real fleet would use days or weeks.',
      'Each train renews by itself before two thirds of the life has passed. The current certificate proves who is asking, so nobody has to visit.',
    ],
    clip: { run: 'offline-strict', from: 70, to: 200, play: 10 },
  },
  {
    short: 'Tunnel', tag: 'Problem', title: 'Into the tunnel', focus: 'train',
    body: [
      'Train 02 loses signal. It keeps running, but it cannot reach the CA. It tries to renew once a minute and fails every time.',
      'Its certificate does not know about tunnels. The clock keeps counting down to zero.',
    ],
    clip: { run: 'offline-strict', from: 200, to: 535, play: 14 },
  },
  {
    short: 'Locked out', tag: 'Problem', title: 'Back in signal, locked out', focus: 'ca',
    body: [
      'Signal returns, but the certificate expired in the dark. The back office refuses the train.',
      'The CA refuses too: renewal needs a valid certificate, and that is the one thing the train no longer has. It cannot fix itself.',
    ],
    clip: { run: 'offline-strict', from: 535, to: 600, play: 9 },
  },
  {
    short: 'Strict', tag: 'Technique', title: 'Strict: send someone to the depot', focus: 'ca',
    body: [
      'Under a strict policy an expired train is treated like a new one. Someone gives it a fresh one-time token and it enrols again.',
      'This is the safest answer for one train. For a hundred trains after a long outage, it is a hundred visits.',
    ],
    clip: { run: 'offline-strict', from: 600, to: 690, play: 9 },
  },
  {
    short: 'Lenient', tag: 'Technique', title: 'Lenient: let it renew late', focus: 'ca',
    body: [
      'Same outage, different policy. The CA is set to accept a renewal from an expired certificate.',
      'The train tries again within a minute of getting signal back and recovers with no visit.',
    ],
    clip: { run: 'offline-lenient', from: 535, to: 636, play: 10 },
  },
  {
    short: 'The cost', tag: 'Trade-off', title: 'What lenient costs', focus: 'ca', needsAuthor: true,
    body: [
      'Once late renewal is allowed, step-ca’s default check has no time limit. A certificate that expired last year is accepted like one that expired a minute ago.',
      'So a stolen unit’s old identity stays useful until someone revokes it. Any limit on lateness has to be added somewhere else.',
    ],
    clip: { run: 'offline-lenient', from: 560, to: 636, play: 8 },
  },
  {
    short: 'Lifetime', tag: 'Solution', title: 'Size the lifetime to the gap', focus: 'fleet', model: true, needsAuthor: true,
    body: [
      'The worst moment to lose signal is just before renewal. With renewal at two thirds, only one third of the life is left to cover the gap.',
      'A 30 day certificate leaves 10 days. If a train can be away for 14, that is not enough. It takes 42 days, or an earlier renewal.',
    ],
  },
  {
    short: 'Your fleet', tag: 'Recap', title: 'Try your own fleet', focus: 'fleet', model: true,
    body: [
      'Renew early, size the lifetime to the longest gap, and decide in advance what happens to a train that still comes back late.',
      'Longer lives survive longer gaps, but a stolen certificate also works for longer. Move the sliders and find your balance.',
    ],
  },
];
