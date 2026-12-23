// The teaching layer: what each part is, the security ideas behind it, what it
// means for different people, and a decision to make at every step.
import type { EventType, LabEvent } from '../events';

export type PartId = 'train-01' | 'train-02' | 'train-03' | 'signal' | 'office' | 'ca' | 'tunnel' | 'certificate' | 'message' | 'depot';

export interface Part { name: string; what: string; like: string; trust: string; lost: string; real: string }
const TRAIN: Part = {
  name: 'Train', what: 'A vehicle with an onboard computer that sends messages to the back office.',
  like: 'A member of staff who shows a photo pass at every door.',
  trust: 'It holds a private key that should never leave the train, and a certificate that says whose key it is.',
  lost: 'Someone with a copied key can pretend to be this train until its certificate expires or is revoked.',
  real: 'In service, the key belongs in tamper-resistant hardware. In this lab it is a file.',
};
export const PARTS: Record<PartId, Part> = {
  'train-01': { ...TRAIN, name: 'Train 01' },
  'train-02': { ...TRAIN, name: 'Train 02' },
  'train-03': { ...TRAIN, name: 'Train 03' },
  signal: {
    name: 'Signal', what: 'The mobile or depot Wi-Fi link between trains and the ground.',
    like: 'A public phone line. Useful, but anyone might be listening.',
    trust: 'Nothing trusts the link itself. Both ends prove who they are and encrypt the traffic, so the network may be hostile.',
    lost: 'Messages stop, renewals stop, and certificates keep ageing.',
    real: 'Tunnels, rural gaps, sidings and long repairs all look the same from here: silence.',
  },
  office: {
    name: 'Back office', what: 'The ground system that receives data from the fleet.',
    like: 'A reception desk that checks every pass before opening the door.',
    trust: 'It accepts a train only if its certificate was signed by the fleet’s CA and is in date.',
    lost: 'An attacker here could read fleet data or send false instructions to many trains at once.',
    real: 'It sees every refused connection, so it is the first place to notice a problem.',
  },
  ca: {
    name: 'Certificate authority (CA)', what: 'The service that issues and renews every identity in the fleet.',
    like: 'The passport office for trains.',
    trust: 'Everyone trusts its signature. That makes it the most valuable target in the system.',
    lost: 'Whoever controls it can create a valid identity for any train.',
    real: 'The root key is kept offline and signs only an intermediate, which does the daily work.',
  },
  tunnel: {
    name: 'Tunnel', what: 'A place with no signal. It stands for any long gap in contact.',
    like: 'A phone with no coverage. It still works, but it cannot call anyone.',
    trust: 'Being out of contact is not a sign of attack, and it is not proof of safety either.',
    lost: 'If the gap is longer than the life left on the certificate, the train comes back locked out.',
    real: 'The longest gaps are often repairs, storage and sidings, not tunnels.',
  },
  certificate: {
    name: 'Certificate', what: 'A signed statement that ties a train’s name to its key, with a start and an end date.',
    like: 'A passport. It has a name, an issuer and an expiry date, and it is hard to forge.',
    trust: 'It is not a secret. The matching private key is, and the train proves it holds that key on every connection.',
    lost: 'Once it expires, the train is refused, even though nothing else has changed.',
    real: 'These last five minutes so you can watch a whole life. A real fleet would use days or weeks.',
  },
  message: {
    name: 'Message', what: 'Data from a train, such as a fault or a location, on its way to the back office.',
    like: 'A sealed letter, handed over only after both sides have shown their passes.',
    trust: 'It is encrypted, and any change on the way is detected.',
    lost: 'Refused messages leave the control room without up-to-date information about that train.',
    real: 'A train should store messages while it is out of contact and send them later.',
  },
  depot: {
    name: 'Depot visit', what: 'A person goes to the train and gives it a new one-time token, so it can enrol again.',
    like: 'Going to the passport office in person because the old passport ran out.',
    trust: 'Someone checks this is the right vehicle. That person is the security control.',
    lost: 'One visit is easy. Forty trains locked out at once can fill a depot for days.',
    real: 'The cost is staff time and trains out of use, so it belongs in the design from the start.',
  },
};

export type ConceptId = 'identity' | 'enrolment' | 'mutual' | 'chain' | 'short' | 'availability' | 'failsecure' | 'separation' | 'audit' | 'revocation' | 'tradeoff' | 'monitoring';
export interface Concept { name: string; protects: string; plain: string; here: string }
export const CONCEPTS: Record<ConceptId, Concept> = {
  identity: { name: 'Device identity', protects: 'Authenticity', plain: 'Every device proves who it is with something only it holds.', here: 'Each train has its own key and certificate, so one stolen identity is not the whole fleet.' },
  enrolment: { name: 'Secure enrolment', protects: 'Authenticity', plain: 'The first identity is the hardest, because the device has nothing to prove itself with yet.', here: 'A person authorises a token that works once. After that the train looks after itself.' },
  mutual: { name: 'Mutual authentication', protects: 'Authenticity and confidentiality', plain: 'Both sides check each other before any data moves.', here: 'The train checks the back office as well, so a fake back office learns nothing.' },
  chain: { name: 'Chain of trust', protects: 'Authenticity', plain: 'You trust one root, and it vouches for everything below it.', here: 'Trains and back office know only the root. They never need a list of each other.' },
  short: { name: 'Short-lived credentials', protects: 'Limits damage', plain: 'A credential that ends soon is worth less to a thief.', here: 'Expiry works even when nobody notices the theft.' },
  availability: { name: 'Availability', protects: 'Availability', plain: 'Security that locks out the rightful user has failed too.', here: 'Nobody attacked Train 02. A quiet tunnel was enough to cut it off.' },
  failsecure: { name: 'Fail secure', protects: 'Integrity', plain: 'When a check cannot be passed, the answer is no.', here: 'An expired certificate is refused, even though this train is genuine.' },
  separation: { name: 'Security apart from safety', protects: 'Safety', plain: 'A security failure must never stop a safety function.', here: 'Train 02 loses its data link and keeps running. Doors and brakes must not depend on this certificate.' },
  audit: { name: 'Audit trail', protects: 'Accountability', plain: 'Record who did what and when, so people can check afterwards.', here: 'Every event carries a time and a train, so you can rebuild what happened.' },
  revocation: { name: 'Revocation', protects: 'Limits damage', plain: 'Cancel an identity before its end date.', here: 'It only helps if someone notices the theft, and if the checker sees the cancellation.' },
  tradeoff: { name: 'Risk trade-off', protects: 'Balance', plain: 'Making one risk smaller often makes another bigger.', here: 'Longer certificates survive longer gaps, and also stay useful to a thief for longer.' },
  monitoring: { name: 'Early warning', protects: 'Availability', plain: 'Find the problem while there is still time to act.', here: 'A train close to expiry and out of contact should raise an alert before it is locked out.' },
};

export type RoleId = 'engineer' | 'operations' | 'manager';
export const ROLES: Record<RoleId, string> = { engineer: 'Engineer', operations: 'Operations', manager: 'Manager' };

/** Playback stops just after this event so the viewer can read what happened. */
export interface Moment { on: EventType; nth?: number; title: string; text: string }
export interface Option { text: string; ok?: boolean; why: string }
export interface Teach {
  part: PartId;
  moments: Moment[];
  concepts: ConceptId[];
  roles: Record<RoleId, string>;
  ask: { question: string; options: Option[] };
}

export const TEACH: Teach[] = [
  {
    part: 'train-02', concepts: ['identity', 'enrolment', 'mutual'],
    moments: [
      { on: 'enrolled', title: 'A token becomes an identity', text: 'The train used a one-time token to ask for its first certificate. The token is now spent and useless to anyone who finds it.' },
      { on: 'telemetry_ok', title: 'Both sides checked', text: 'The back office checked the train’s certificate and the train checked the back office. Only then did the message go through.' },
    ],
    roles: {
      engineer: 'Generate the key on the train and send only the request. The private key should never cross the network.',
      operations: 'Fitting a new unit includes giving it a one-time token. Treat the token like a key to the vehicle.',
      manager: 'Each train can be trusted, or cut off, on its own. One lost unit does not mean replacing the whole fleet’s keys.',
    },
    ask: { question: 'A contractor finds yesterday’s enrolment token on a sticky note. Train 02 has already used it. How worried are you?', options: [
      { text: 'Very. They can enrol a fake train.', why: 'Not with this one. The token was for one use and Train 02 has used it.' },
      { text: 'The token is spent, but find out why it was written down.', ok: true, why: 'Right. The control worked. The habit is still a risk, because next time the token may be unused.' },
      { text: 'Not at all. Nothing to do.', why: 'This token is harmless, but an unused one on a note would not be. The process needs fixing.' },
    ] },
  },
  {
    part: 'ca', concepts: ['short', 'chain', 'audit'],
    moments: [{ on: 'renewed', nth: 2, title: 'Renewing early, on purpose', text: 'Train 02 asked while its certificate was still good, and used it to prove who it was. The unused time is the safety margin.' }],
    roles: {
      engineer: 'Renewal reuses the current certificate as proof. No password or token has to be stored on the train.',
      operations: 'Nothing for you to do, and that is the aim. A renewal you never notice is a good one.',
      manager: 'Automation removes a repeating manual job, and the outages that follow when someone forgets it.',
    },
    ask: { question: 'Why not wait until the last minute to renew?', options: [
      { text: 'The CA gets slower near expiry.', why: 'The CA does not care how old the certificate is, as long as it is valid.' },
      { text: 'If the signal drops at that minute, there is no time left to retry.', ok: true, why: 'Right. Early renewal leaves time for retries. That spare time is what the next step uses up.' },
      { text: 'Old certificates are easier to break.', why: 'The key is as strong on its last day as its first. The danger is running out of time.' },
    ] },
  },
  {
    part: 'train-02', concepts: ['availability', 'separation', 'monitoring'],
    moments: [
      { on: 'link_down', title: 'Signal lost', text: 'Nothing is wrong with the train or its certificate. It simply cannot reach anyone.' },
      { on: 'renew_failed', title: 'First renewal fails', text: 'This is the first real warning. There are still about two minutes of life left, but only if signal returns.' },
      { on: 'expired', title: 'The certificate expires', text: 'No attacker, no fault, no alarm on the train. From this moment its identity no longer counts.' },
    ],
    roles: {
      engineer: 'Keep retrying, log every failure on the train, and keep safety functions independent of this link.',
      operations: 'A silent train is not only missing data. It is also using up its identity. Ask how long it has left.',
      manager: 'The question for the fleet is how long a train can be out of contact. That number drives the design.',
    },
    ask: { question: 'You are in the control room. Train 02 went quiet and its first renewal is overdue. What is most useful to know now?', options: [
      { text: 'How long its certificate has left, and when signal is expected back.', ok: true, why: 'Right. Those two numbers tell you whether it will recover alone or needs a plan.' },
      { text: 'Who is attacking it.', why: 'Possible, but a coverage gap is far more common. Check the simple cause first, and keep the logs.' },
      { text: 'Nothing. It will sort itself out.', why: 'It will, if signal returns in time. If not, you learn about it when the train is already locked out.' },
    ] },
  },
  {
    part: 'office', concepts: ['failsecure', 'availability', 'audit'],
    moments: [
      { on: 'telemetry_refused', title: 'Refused at the door', text: 'The back office sees an expired certificate. It cannot tell a late train from a copied identity, so it says no.' },
      { on: 'renew_refused', title: 'Refused by the CA as well', text: 'Renewal needs a valid certificate. The train needs the very thing it is asking for.' },
    ],
    roles: {
      engineer: 'Read the status and the reason. “Certificate expired” and “unknown issuer” need very different responses.',
      operations: 'The train is healthy but untrusted. Restarting it will not help.',
      manager: 'This is the cost of a strict rule meeting an ordinary event. It needs a planned way out.',
    },
    ask: { question: 'A colleague suggests turning off certificate checks for an hour so Train 02 can reconnect. What do you say?', options: [
      { text: 'Good idea, it is only an hour.', why: 'For that hour anyone could connect as any train, and you would have no way to tell afterwards.' },
      { text: 'No. Fix this one train’s identity and leave the check on.', ok: true, why: 'Right. The problem is one identity. Removing the check exposes the whole fleet.' },
      { text: 'Only if it is done at night.', why: 'The time of day does not change who can connect.' },
    ] },
  },
  {
    part: 'ca', concepts: ['enrolment', 'failsecure', 'audit'],
    moments: [{ on: 'reprovisioned', title: 'A person restores trust', text: 'Someone confirmed this is the real Train 02 and gave it a new one-time token. Trust was rebuilt by a person, not assumed.' }],
    roles: {
      engineer: 'Make re-enrolment a short, tested script. It will be used under pressure.',
      operations: 'Check you are at the right vehicle before using the token. You are the security control here.',
      manager: 'Count the visits. This cost grows with every train caught in the same outage.',
    },
    ask: { question: 'A regional outage locks out 40 trains under the strict policy. What do you run short of first?', options: [
      { text: 'Certificates.', why: 'The CA can issue thousands. That is not the limit.' },
      { text: 'People and time at the depot.', ok: true, why: 'Right. Each train needs a person. Strict is safe for each train and slow for a fleet.' },
      { text: 'Encryption strength.', why: 'Nothing about the outage makes the encryption weaker.' },
    ] },
  },
  {
    part: 'ca', concepts: ['availability', 'tradeoff', 'audit'],
    moments: [{ on: 'renewed', nth: 1, title: 'Late, but accepted', text: 'The certificate had already expired. The CA checked the signature and the name, ignored the end date, and issued a new one.' }],
    roles: {
      engineer: 'This is one setting on the CA. Record who turned it on and why.',
      operations: 'Trains recover by themselves, so a late renewal should still be reported. It may be the only sign of trouble.',
      manager: 'You save the visits and accept a new risk in return. The next step shows what it is.',
    },
    ask: { question: 'What did the CA stop checking to make this work?', options: [
      { text: 'Whether the certificate was still in date.', ok: true, why: 'Right. It still checks that the fleet’s CA issued it and that it has not been revoked.' },
      { text: 'Whether the train is on the fleet list.', why: 'It still needs a certificate that this CA signed.' },
      { text: 'Everything.', why: 'Only the end date is ignored. Signature and revocation still count.' },
    ] },
  },
  {
    part: 'ca', concepts: ['tradeoff', 'revocation', 'short'], moments: [],
    roles: {
      engineer: 'step-ca will not limit lateness for you. Decide which component does, and test it.',
      operations: 'Report a missing or stolen unit at once. Under this policy your report is what stops it.',
      manager: 'You are choosing between more depot visits and more reliance on people reporting losses quickly.',
    },
    ask: { question: 'A unit was stolen a month ago and nobody reported it. Its certificate has expired. Under the lenient policy, what happens if the thief connects it?', options: [
      { text: 'Refused, because it expired.', why: 'That is the strict policy. Lenient ignores the end date.' },
      { text: 'It renews and becomes a trusted train again.', ok: true, why: 'Right. Nobody revoked it, so the CA has no reason to say no. Reporting is part of the defence.' },
      { text: 'The CA notices it was stolen.', why: 'The CA knows only what people tell it.' },
    ] },
  },
  {
    part: 'ca', concepts: ['short', 'tradeoff', 'availability'], moments: [],
    roles: {
      engineer: 'Lifetime must be at least the longest gap divided by the share of life left at renewal, plus a margin.',
      operations: 'You know the longest gap better than anyone. Include repairs and storage, not only tunnels.',
      manager: 'The certificate lifetime is a business decision about how long trains can be away.',
    },
    ask: { question: 'Trains can be away for 14 days and renew at two thirds of life. A supplier proposes 30 day certificates. Your answer?', options: [
      { text: 'Fine. 30 is more than 14.', why: 'It looks that way, but after renewal is due only 10 days are left. Try it on the sliders.' },
      { text: 'Too short, unless renewal happens earlier.', ok: true, why: 'Right. Use at least 42 days, or renew while 14 or more days remain.' },
      { text: 'Use 10 years and forget about it.', why: 'It survives any gap, and a stolen certificate then works for years.' },
    ] },
  },
  {
    part: 'ca', concepts: ['tradeoff', 'monitoring', 'separation', 'audit'], moments: [],
    roles: {
      engineer: 'Build the alert first: which trains will expire before we next expect to hear from them?',
      operations: 'Agree who acts on that alert, and what they do in the first hour.',
      manager: 'Ask for three numbers: longest gap, certificate lifetime, and visits needed if a region goes dark.',
    },
    ask: { question: 'You are handing this system to a new team. What matters most for them to take away?', options: [
      { text: 'The exact step-ca commands.', why: 'Useful, but commands change. They can look those up.' },
      { text: 'Why the lifetime was chosen, and what to do when a train comes back late.', ok: true, why: 'Right. With the reasoning they can adapt when the fleet changes. Without it they can only copy.' },
      { text: 'That security is handled, so they need not think about it.', why: 'People notice losses, approve tokens and act on alerts. They are part of the system.' },
    ] },
  },
];

export const WHY: Record<EventType, string> = {
  enrolled: 'The train swapped a one-time token for its first certificate.',
  telemetry_ok: 'Both sides proved who they are, so the message was accepted.',
  telemetry_refused: 'The certificate was out of date, so the back office closed the connection.',
  link_down: 'The train lost its connection. Its certificate is still valid for now.',
  link_up: 'The connection is back. That alone does not restore trust.',
  renewed: 'The CA accepted the current certificate as proof and issued a new one.',
  renew_failed: 'The train tried to renew but could not reach the CA. It will try again.',
  renew_refused: 'The request reached the CA, which said no because the certificate had expired.',
  expired: 'The end date passed. Nothing logs this moment, so it is worked out from the certificate.',
  reprovisioned: 'A person approved a new one-time token and the train enrolled again.',
};

/** Lab times to stop at, found from the events so they survive a new recording.
 *  An event at the very start is skipped, because playback is already there. */
export function momentTimes(moments: Moment[], events: LabEvent[], from: number, to: number): { t: number; moment: Moment }[] {
  return moments.map((moment) => {
    const hits = events.filter((e) => e.type === moment.on && e.t > from && e.t <= to);
    const hit = hits[(moment.nth ?? 1) - 1];
    if (!hit) throw new Error(`No "${moment.on}" event between ${from}s and ${to}s for "${moment.title}"`);
    return { t: hit.t, moment };
  }).sort((a, b) => a.t - b.t);
}
