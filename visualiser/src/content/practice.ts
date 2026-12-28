// The exercises. Certificate answers follow model.ts and the recorded run of 23 December 2026. tests/site.test.ts works them out again.
import { minimumLifetime, type RenewPoint } from '../model';
import type { Incident, Node, Practice, Readout, Scene, Spot, Sums, Tone } from '../site/types';
import { released } from '../try/ground';
import { QUICK } from './quick';

const r = (...x: Readout[]): Readout[] => x;

/** Train 02 on the left, the control room on the right, and one more thing between or below them. */
function line(alt: string, train: Partial<Node>, room: Partial<Node>, o: { cut?: boolean; carry?: 'letter' | 'certificate' | 'bad'; quiet?: boolean; more?: Node[]; links?: Scene['links'] } = {}): Scene {
  return { alt, nodes: [{ id: 'train', kind: 'train', x: 130, y: 120, label: 'Train 02', ...train }, { id: 'room', kind: 'depot', x: 510, y: 120, label: 'Control room', ...room }, ...(o.more ?? [])],
    links: [{ from: 'train', to: 'room', carry: o.carry ?? 'letter', cut: o.cut, quiet: o.quiet }, ...(o.links ?? [])] };
}
const thief = (sub: string, tone: Tone = 'bad'): Node => ({ id: 'thief', kind: 'laptop', x: 130, y: 300, label: 'A copy', sub, tone });
const thiefLine = (cut: boolean) => [{ from: 'thief', to: 'room', carry: 'bad' as const, cut }];

const locked: Incident = {
  kind: 'incident', id: 'an-honest-train-is-locked-out', title: 'An honest train is locked out', level: 'Easy', from: 'Into the Tunnel/incident/3', blurb: 'It was away for two weeks. Now it is back, healthy, and nobody lets it in.',
  story: ['Train 02 was without signal for **14 days**. Certificates here last **30 days**, and trains renew after two thirds, so only 10 days were left when the signal went.', 'The certificate has ended. The control room refuses the train, and the authority will not renew an ended certificate.'],
  question: 'How do you bring it back, and stop this from happening again?',
  scene: line('Train 02 asks to connect and the control room refuses it.', { sub: 'certificate ended', tone: 'bad' }, { sub: 'says no' }, { cut: true }), readouts: r(['Days left when it lost signal', '10'], ['Days away', '14', 'bad']),
  fixes: [
    { text: 'Turn off the certificate check for Train 02. We know it is honest.', result: 'no', head: 'Now anybody can be Train 02.', why: 'You know the train is honest. The control room only knows a **name**, and a laptop can send the same name. An exception for one train is an open door with a label on it.',
      scene: line('Train 02 and an unknown laptop are both accepted by name.', { sub: 'accepted by name', tone: 'warn' }, { sub: 'checks nothing', tone: 'bad' }, { more: [thief('accepted too')], links: thiefLine(false) }), readouts: r(['Train 02', 'Connected', 'good'], ['Proof asked', 'None', 'bad']) },
    { text: 'Let every train renew after its end date.', result: 'partly', head: 'The train returns. So could a stolen copy.', why: 'The lab tried this. The same ended certificate was refused by the strict authority and accepted by the lenient one, with no visit. But the late rule in step-ca has **no time limit**, so a certificate stolen last year is accepted too.',
      scene: line('Train 02 renews late. A stolen ended copy can do the same.', { sub: 'renewed late', tone: 'good' }, { sub: 'accepts ended ones', tone: 'warn' }, { carry: 'certificate', more: [thief('ended, also works', 'warn')], links: thiefLine(false) }), readouts: r(['Visits', '0', 'good'], ['How late is too late?', 'No limit', 'bad']) },
    { text: 'Visit once and enrol it with a new key. Then give the fleet certificates that last at least 42 days.', result: 'best', head: 'Yes. Repair the train, then repair the rule.', why: 'A one-time token and a new key bring this train back, as in the lab. The cause was the number. With 42 days, one third is **14 days**, just enough for this gap. Add some spare days for the next one.',
      scene: line('Train 02 has a new certificate and connects.', { sub: 'new key, 42 days', tone: 'good' }, { sub: 'strict, as before', tone: 'good' }, { carry: 'certificate' }), readouts: r(['Visits', '1', 'warn'], ['Covers a gap of', '14 days', 'good']) },
    { text: 'Give Train 02 a certificate that lasts ten years.', result: 'no', head: 'It never locks out, and never expires for a thief.', why: 'The end date is the protection that works when nobody notices a theft. With ten years, a copied key stays useful for ten years. Choose the life from the longest gap you expect, and not from the wish to be left alone.',
      scene: line('Train 02 connects. A copy of its certificate would work for years.', { sub: 'ends in ten years', tone: 'warn' }, { sub: 'accepts it' }, { carry: 'certificate', more: [thief('would work for years')], links: thiefLine(false) }), readouts: r(['Lockouts', 'None', 'good'], ['A stolen copy works for', 'Up to ten years', 'bad']) },
  ],
};

const stolen: Incident = {
  kind: 'incident', id: 'a-stolen-certificate-is-in-use', title: 'A stolen certificate is in use', level: 'Medium', from: 'The Certificate/incident/2', blurb: 'Train 02 is in Birmingham. It is also calling from somewhere else.',
  story: ['Two senders use the certificate name **Train 02** at the same time. One of them is at New Street, where you can see it. The other has an unknown address.', 'The train has renewed several times, so there are older certificates with the same name that have not ended yet.'],
  question: 'What stops the copy?',
  scene: line('Train 02 and a copy both reach the control room.', { sub: 'at New Street' }, { sub: 'sees two of them', tone: 'warn' }, { more: [thief('unknown address')], links: thiefLine(false) }), readouts: r(['Senders called Train 02', '2', 'bad'], ['Certificates still valid', 'More than one', 'warn']),
  fixes: [
    { text: 'Cancel the newest certificate of Train 02.', result: 'no', head: 'You stopped the wrong one.', why: 'This happened in the lab. After the train’s newest certificate was cancelled, the **older copy still renewed** and the honest train was refused. Cancelling works on one certificate, and not on a name.',
      scene: line('The real train is refused and the copy still connects.', { sub: 'refused: revoked', tone: 'bad' }, { sub: 'let the copy in', tone: 'bad' }, { cut: true, more: [thief('renewed')], links: thiefLine(false) }), readouts: r(['Real train', 'Locked out', 'bad'], ['Copy', 'Still works', 'bad']) },
    { text: 'Wait. Certificates here are short, and the copy will end soon.', result: 'no', head: 'It would end, if it did not renew.', why: 'Someone who holds the certificate **and its key** can ask for the next one, just as the train does. A short life only helps when renewal is refused to the thief.',
      scene: line('The copy renews before its end date.', { sub: 'at New Street' }, { sub: 'renews both', tone: 'warn' }, { more: [thief('has a new date')], links: thiefLine(false) }), readouts: r(['Copy ends', 'Not while it renews', 'bad'], ['Time lost', 'Every day', 'warn']) },
    { text: 'Refuse the name Train 02 everywhere, cancel every certificate it still has, and enrol the train again with a new key.', result: 'best', head: 'Yes. End the old identity completely.', why: 'First the name is refused, so neither sender gets in. Then all old certificates go, because one forgotten copy is enough. The real train proves itself to a **person** and starts with a new key that the thief does not have. Check with operations first that the train can run without its connection.',
      scene: line('Train 02 has a new key and connects. The copy is refused.', { sub: 'new key', tone: 'good' }, { sub: 'old ones cancelled', tone: 'good' }, { carry: 'certificate', more: [thief('refused', '')], links: thiefLine(true) }), readouts: r(['Real train', 'Back after a visit', 'good'], ['Copy', 'Refused', 'good']) },
    { text: 'Disconnect the whole fleet until the thief is found.', result: 'partly', head: 'The copy is out. So is everybody else.', why: 'It works, and it costs you sight of every train on a day when you need it. You know the name of the problem, so keep the answer as small as the problem.',
      scene: line('No sender reaches the control room.', { sub: 'cut off', tone: 'warn', away: true }, { sub: 'sees nothing', tone: 'bad' }, { cut: true, more: [thief('cut off', '')], links: thiefLine(true) }), readouts: r(['Copy', 'Out', 'good'], ['Trains you can see', '0', 'bad']) },
  ],
};

const site = (alt: string, real: Partial<Node>, copy: Partial<Node>, people: Partial<Node>, toCopy: boolean, cutCopy = false): Scene => ({
  alt, nodes: [{ id: 'real', kind: 'server', x: 490, y: 90, label: 'railway.example', ...real }, { id: 'copy', kind: 'server', x: 490, y: 275, label: 'railway-tickets.example', ...copy }, { id: 'people', kind: 'phone', x: 130, y: 185, label: 'Passengers', ...people }],
  links: [{ from: 'people', to: 'real', carry: 'letter' }, { from: 'people', to: 'copy', carry: 'bad', quiet: !toCopy, cut: cutCopy }],
});
const copied: Incident = {
  kind: 'incident', id: 'the-ticket-site-is-copied', title: 'The ticket site is copied', level: 'Easy', from: 'Buying a Ticket/fake/1', blurb: 'Your site is healthy. Somebody else’s copy of it is taking card details.',
  story: ['Three passengers call. They paid for a ticket and received nothing. All three used **railway-tickets.example**. Your address is **railway.example**.', 'Your own systems show no problem, because none of them was touched.'],
  question: 'What do you do first?',
  scene: site('Passengers reach the real site and a copy of it.', { tone: 'good', sub: 'healthy' }, { tone: 'bad', sub: 'takes card details' }, {}, true), readouts: r(['Your alarms', 'None'], ['Calls from passengers', '3', 'bad']),
  fixes: [
    { text: 'Take our own ticket site down until we know more.', result: 'no', head: 'The only honest shop is now closed.', why: 'Nothing is wrong with your site. When it is gone, people search for another one, and the copy is easy to find.',
      scene: site('The real site is down and passengers use the copy.', { tone: 'bad', sub: 'closed by us' }, { tone: 'bad', sub: 'busier than before' }, {}, true), readouts: r(['Real tickets sold', '0', 'bad'], ['Copy', 'Still open', 'bad']) },
    { text: 'Email all customers a link where they can check their account.', result: 'no', head: 'The thief will send the same email tomorrow.', why: 'You would teach people to click a link in a worried email. Tell them which address to **type**, and never ask for card details in a message.',
      scene: site('Passengers receive two emails that look the same.', { tone: 'good', sub: 'sends a link' }, { tone: 'bad', sub: 'sends a link too' }, { sub: 'which is real?', tone: 'warn' }, true), readouts: r(['Copy', 'Still open', 'bad'], ['Emails that look right', '2', 'warn']) },
    { text: 'Put a warning on the station screens.', result: 'partly', head: 'Useful, but only for people at the station.', why: 'People buy tickets at home. The warning should be where they buy, and somebody still has to get the copy removed.',
      scene: site('A warning reaches some passengers. The copy is still open.', { tone: 'good', sub: 'healthy' }, { tone: 'bad', sub: 'still open' }, { sub: 'some are warned', tone: 'warn' }, true), readouts: r(['People warned', 'Some', 'warn'], ['Copy', 'Still open', 'bad']) },
    { text: 'Report the copy to its host and to the company that registered the name, warn passengers on our own site, and tell the bank.', result: 'best', head: 'Yes. Remove it, warn people, protect the cards.', why: 'You cannot switch off somebody else’s server, but its **host** can. The bank can watch or stop the cards that were used. Tell the three callers to contact their bank as well, and keep their reports, because the next copy will look similar.',
      scene: site('The copy is removed and passengers use the real site.', { tone: 'good', sub: 'shows a warning' }, { sub: 'removed' }, { sub: 'warned', tone: 'good' }, false, true), readouts: r(['Copy', 'Removed by its host', 'good'], ['Cards', 'Watched by the bank', 'good']) },
  ],
};

const cameras = (alt: string, tones: [Tone, Tone, Tone], subs: [string, string, string], stranger: 'open' | 'cut' | 'none', store: Partial<Node> = {}): Scene => ({
  alt, zones: [{ x: 14, y: 14, w: 440, h: 384, label: 'On the train' }],
  nodes: [...[1, 2, 3].map((n, i): Node => ({ id: `cam${n}`, kind: 'camera', x: 100, y: 78 + i * 116, label: `Camera ${n}`, sub: subs[i], tone: tones[i] })), { id: 'store', kind: 'store', x: 345, y: 185, label: 'Video store', ...store }, ...(stranger === 'none' ? [] : [{ id: 'stranger', kind: 'question' as const, x: 550, y: 330, label: 'Unknown\naddress' }])],
  links: [...[1, 2, 3].map((n, i) => ({ from: `cam${n}`, to: 'store', carry: 'letter' as const, quiet: subs[i] !== 'recording', cut: subs[i] === 'cut off' })), ...(stranger === 'none' ? [] : [{ from: 'cam3', to: 'stranger', carry: 'bad' as const, cut: stranger === 'cut' }])],
});
const ok3: [Tone, Tone, Tone] = ['good', 'good', 'bad'];
const camera: Incident = {
  kind: 'incident', id: 'a-camera-misbehaves', title: 'A camera misbehaves', level: 'Easy', from: 'On Board/incident/2', blurb: 'The picture is fine. The network traffic is not.',
  story: ['Camera 3 on a moving train sends data to an address that is not on its list. Its picture looks normal.', 'The on-board network was divided last year, so each camera can be cut off alone.'],
  question: 'What do you do while the train is running?',
  scene: cameras('Three cameras record. Camera 3 also sends data to an unknown address.', ok3, ['recording', 'recording', 'recording'], 'open'), readouts: r(['Cameras recording', '3 of 3', 'good'], ['Unknown connections', '1', 'bad']),
  fixes: [
    { text: 'Restart camera 3. That usually helps.', result: 'partly', head: 'Quiet for a few minutes.', why: 'A restart can remove the traces you need. If the attacker changed the stored software, the camera comes back with the same problem.',
      scene: cameras('Camera 3 has restarted and contacts the unknown address again.', ok3, ['recording', 'recording', 'recording'], 'open'), readouts: r(['Unknown connections', '1, again', 'bad'], ['Traces in memory', 'Lost', 'warn']) },
    { text: 'Shut down the whole on-board network.', result: 'no', head: 'One camera was the problem. Now everything is.', why: 'You lose all pictures and the train’s reports, and you may touch systems that people on the train need. The network was divided so that you never have to do this.',
      scene: cameras('All cameras are cut off.', ['bad', 'bad', 'bad'], ['cut off', 'cut off', 'cut off'], 'cut', { tone: 'bad', sub: 'receives nothing' }), readouts: r(['Cameras recording', '0 of 3', 'bad'], ['Unknown connections', '0', 'good']) },
    { text: 'Cut off camera 3 alone, keep its logs, and look for the same address on other trains.', result: 'best', head: 'Yes. Small, quick, and you can still learn from it.', why: 'The train carries on with two cameras. The logs show when it began. The last part is easy to forget: the same model is probably on **many trains**, and one search shows whether they talk to that address too.',
      scene: cameras('Camera 3 is cut off. Two cameras still record.', ['good', 'good', ''], ['recording', 'recording', 'cut off'], 'cut', { sub: 'logs kept', tone: 'good' }), readouts: r(['Cameras recording', '2 of 3', 'warn'], ['Unknown connections', '0', 'good']) },
    { text: 'Leave it and watch for a week. The picture is good.', result: 'no', head: 'A week is a long time to be a door.', why: 'Someone may use the camera to reach its neighbours. Watching can make sense when experts plan it, with a limit. It is not a plan to do nothing.',
      scene: cameras('Cameras 2 and 3 now contact the unknown address.', ['good', 'warn', 'bad'], ['recording', 'recording', 'recording'], 'open'), readouts: r(['Cameras to check', '2 now', 'bad'], ['Data that left', 'Unknown', 'bad']) },
  ],
};

export const FORTY = { trains: 40, technicians: 4, minutes: 60 };
const lastHour = `${released(FORTY.trains, FORTY.technicians, FORTY.minutes)} hours`;
const many = (alt: string, trains: Partial<Node>, room: Partial<Node>, o: { cut?: boolean; tech?: string; thief?: string } = {}): Scene => ({
  alt, nodes: [{ id: 'fleet', kind: 'fleet', x: 140, y: 125, label: 'Forty trains', ...trains }, { id: 'ca', kind: 'authority', x: 500, y: 115, label: 'Authority', ...room }, ...(o.tech ? [{ id: 'tech', kind: 'person' as const, x: 320, y: 300, label: 'Four technicians', sub: o.tech }] : []), ...(o.thief ? [{ id: 'thief', kind: 'laptop' as const, x: 500, y: 310, label: 'A stolen copy', sub: o.thief, tone: 'bad' as const }] : [])],
  links: [{ from: 'fleet', to: 'ca', carry: 'certificate', cut: o.cut }, ...(o.tech ? [{ from: 'tech', to: 'fleet', carry: 'certificate' as const }] : []), ...(o.thief ? [{ from: 'thief', to: 'ca', carry: 'bad' as const }] : [])],
});
const forty: Incident = {
  kind: 'incident', id: 'forty-trains-at-once', title: 'Forty trains at once', level: 'Medium', from: 'A Real Lockout/incident/3', blurb: 'A region was offline for nine days. This morning, forty honest trains are strangers.',
  story: ['A mobile network failed in one region. **Forty trains** lost contact, and all their certificates ended before it came back.', `You have ${FORTY.technicians} technicians. In this example, one visit takes an hour with travel.`, 'The list of the forty trains is known, and nothing points to a theft.'],
  question: 'What is the best way back?',
  scene: many('Forty trains ask for new certificates and the authority refuses.', { tone: 'bad', sub: 'certificates ended' }, { sub: 'strict' }, { cut: true }), readouts: r(['Trains connected', '0 of 40', 'bad'], ['Visits needed today', '40', 'bad']),
  fixes: [
    { text: 'Send the technicians, one train after another.', result: 'partly', head: `Safe. The last train is back after ${lastHour}.`, why: 'Each train gets a new key from a person, and that is the strongest answer for **one** train. For forty it is a queue. The numbers in the lockout lesson were 22 trains, and people remember that day.',
      scene: many('Technicians visit the trains one by one.', { tone: 'warn', sub: 'one by one' }, { sub: 'strict' }, { cut: true, tech: 'one hour each' }), readouts: r(['Last train back', lastHour, 'bad'], ['Risk', 'Low', 'good']) },
    { text: 'Accept late renewal for these forty names, for a few hours, while the SOC watches. Then close it and lengthen the certificates.', result: 'best', head: 'Yes. A small door, open for a short time.', why: 'The exception has a list, a time limit and somebody watching. step-ca can only switch late renewal on or off, so the list needs an **extra check in front of it**. Prepare that before you need it. Afterwards, choose a certificate life that covers a nine day gap.',
      scene: many('The forty trains renew late and connect.', { tone: 'good', sub: 'renewed late' }, { sub: 'forty names, few hours', tone: 'good' }), readouts: r(['Trains connected', '40 of 40', 'good'], ['Exception ends', 'Today', 'good']) },
    { text: 'Turn off certificate checks for everyone until tomorrow.', result: 'no', head: 'Everybody is a train today.', why: 'All forty connect, and so can any laptop that knows a name. Attackers read about outages too. A day without checks is also hard to repair, because you cannot say later who was real.',
      scene: many('All senders are accepted without a check.', { tone: 'warn', sub: 'not checked' }, { sub: 'accepts anyone', tone: 'bad' }, { thief: 'accepted' }), readouts: r(['Trains connected', '40 of 40', 'good'], ['Senders checked', '0', 'bad']) },
    { text: 'Allow late renewal for the whole fleet and leave it on. Then this never happens again.', result: 'partly', head: 'True. And no old certificate ever dies again.', why: 'This rule is comfortable every day and expensive on one day. In step-ca it has **no limit**, so each ended certificate ever stolen becomes useful. If you use it, add a limit and cancel what is lost.',
      scene: many('The forty trains renew, and so does an old stolen copy.', { tone: 'good', sub: 'renewed late' }, { sub: 'accepts any age', tone: 'warn' }, { thief: 'also renewed' }), readouts: r(['Trains connected', '40 of 40', 'good'], ['Late limit', 'None', 'bad']) },
  ],
};

const wifi: Spot = {
  kind: 'spot', id: 'station-wifi', title: 'The station Wi-Fi', level: 'Easy', from: 'Station Wi-Fi/incident/1', blurb: 'Many parts, one welcome page. Which part can change all stations at once?',
  story: ['The welcome page is the same at 19 stations. The labels show who can change what, and how they sign in.'], question: 'Which part would you repair first?',
  scene: { alt: 'Two accounts can change the welcome page, which goes to 19 stations and to phones.', nodes: [{ id: 'supplier', kind: 'person', x: 95, y: 85, label: 'Supplier account', sub: 'all 19, password only' }, { id: 'staff', kind: 'person', x: 95, y: 270, label: 'Station staff', sub: 'one station, two steps' }, { id: 'page', kind: 'server', x: 300, y: 175, label: 'Welcome page', sub: 'approved copy kept' }, { id: 'mast', kind: 'mast', x: 450, y: 175, label: 'Station Wi-Fi', sub: '19 stations' }, { id: 'phone', kind: 'phone', x: 570, y: 175, label: 'Your phone' }],
    links: [{ from: 'supplier', to: 'page', carry: 'letter' }, { from: 'staff', to: 'page', carry: 'letter' }, { from: 'page', to: 'mast', carry: 'letter' }, { from: 'mast', to: 'phone', carry: 'letter' }] },
  targets: ['supplier'],
  about: { supplier: 'One password opens **all 19 stations**, and nobody else has to agree. Add a second sign-in step, a second person for changes, and one station first.', staff: 'This account reaches one station and needs a second step to sign in. A mistake here stays small.', page: 'A copy of the approved page is kept, so a change can be noticed and put back quickly.', mast: 'It sends what it receives. It is where the problem shows, but not where it starts.', phone: 'The passenger can only see the result.' },
  done: 'Look for the account that can change the most with the least effort.',
};
const doors: Spot = {
  kind: 'spot', id: 'the-door-system', title: 'The door system', level: 'Medium', from: 'The Doors/incident/2', blurb: 'The train checks the seal on every list. Almost.',
  story: ['The door system uses a list of platform lengths. A false list could open a door with no platform.', 'Follow each way in. The labels show what is checked.'], question: 'Which way in is not checked?',
  scene: { alt: 'Three sources feed the door system, which releases the doors.', nodes: [{ id: 'railway', kind: 'list', x: 95, y: 75, label: 'Railway list', sub: 'sealed, checked' }, { id: 'laptop', kind: 'laptop', x: 95, y: 215, label: 'Workshop laptop', sub: 'writes the list directly' }, { id: 'place', kind: 'mast', x: 300, y: 75, label: 'Where am I?', sub: 'two sources compared' }, { id: 'system', kind: 'computer', x: 335, y: 240, label: 'Door system', sub: 'keeps the last good list' }, { id: 'doors', kind: 'doors', x: 545, y: 215, label: 'Doors', sub: 'open when released' }],
    links: [{ from: 'railway', to: 'system', carry: 'certificate' }, { from: 'laptop', to: 'system', carry: 'letter' }, { from: 'place', to: 'system', carry: 'letter' }, { from: 'system', to: 'doors', carry: 'letter' }] },
  targets: ['laptop'],
  about: { railway: 'This list has a seal, and the train checks it before using the list.', laptop: 'It writes **straight into the system**, so the seal is never checked. A mistake or a borrowed laptop could change the doors. The same check must apply to every way in.', place: 'Two sources are compared. If they disagree, the train does not trust either of them alone.', system: 'It keeps the last good list, so it can refuse a bad one safely.', doors: 'They do what they are told. The decision is made earlier.' },
  done: 'A check protects one way in. Count the ways in before you count the checks.',
};
const link: Spot = {
  kind: 'spot', id: 'office-to-train', title: 'From the office to the train', level: 'Medium', from: 'Proving Identity/normal/2', blurb: 'Four senders say who they are. One proof is weaker than it looks.',
  story: ['Four senders connect to the control room. Each label shows how the sender proves its name.'], question: 'Which one could a recording imitate?',
  scene: { alt: 'Four senders connect to a control room with different proofs.', nodes: [{ id: 'room', kind: 'depot', x: 320, y: 185, label: 'Control room' }, { id: 't1', kind: 'train', x: 115, y: 75, label: 'Train 01', sub: 'signs a new number', size: 0.85 }, { id: 't2', kind: 'train', x: 525, y: 75, label: 'Train 02', sub: 'signs the day’s number', size: 0.85 }, { id: 't3', kind: 'train', x: 115, y: 285, label: 'Train 03', sub: 'signs a new number', size: 0.85 }, { id: 'old', kind: 'computer', x: 525, y: 285, label: 'Old unit', sub: 'its gateway signs for it' }],
    links: ['t1', 't2', 't3', 'old'].map((from) => ({ from, to: 'room', carry: 'letter' as const })) },
  targets: ['t2'],
  about: { t1: 'It signs a number that was never used before. A recording of yesterday’s answer does not fit.', t2: 'The number stays the same **all day**. Someone who records the morning answer can play it again in the afternoon.', t3: 'A new number each time, like Train 01.', old: 'The gateway holds the key and signs new numbers. The part behind it is still weak, but a recording does not help here.', room: 'It decides what to ask. That is exactly what has to change for one of the trains.' },
  done: 'A signature only proves something when the question was new.',
};

const int = (random: () => number, from: number, to: number): number => from + Math.floor(random() * (to - from + 1));
const life: Sums = {
  kind: 'sums', id: 'the-shortest-safe-life', title: 'The shortest safe life', level: 'Easy', from: 'Sizing the Lifetime', blurb: 'How long must a certificate last, if a train can disappear for days?', rounds: 4,
  make(random, round) {
    const days = int(random, 2, 30), renew: RenewPoint = round % 2 ? '1/2' : '2/3', answer = minimumLifetime(days, renew), half = renew === '1/2';
    return { text: `Trains renew when **${half ? 'half' : 'two thirds'}** of the life has passed. A train can be away for **${days} days**, and the signal can go just before it renews. What is the shortest life that covers this?`, unit: 'days', answer,
      how: `${half ? 'Half' : 'One third'} of the life is left when the signal goes. ${days} times ${half ? 2 : 3} is ${answer}. Add some spare days in real life.` };
  },
};
const left: Sums = {
  kind: 'sums', id: 'days-left', title: 'How many days are left?', level: 'Easy', from: 'Into the Tunnel/normal/2', blurb: 'The signal goes at the worst moment. Work out what is left when it returns.', rounds: 4,
  make(random, round) {
    const third = int(random, 3, 30), total = third * 3, away = round % 2 ? third + int(random, 1, 10) : int(random, 1, third - 1), rest = Math.max(0, third - away);
    return { text: `A certificate lasts **${total} days**. The train renews after two thirds, but the signal goes just before. It stays away for **${away} days**. How many days are left when it returns? Write 0 if it has ended.`, unit: 'days', answer: rest,
      how: `One third of ${total} is ${third}. ${rest ? `${third} minus ${away} is ${rest}, so the train renews itself.` : `${away} days is longer than that, so it ended on the way. The answer is 0.`}` };
  },
};
const visits: Sums = {
  kind: 'sums', id: 'depot-visits', title: 'How many depot visits?', level: 'Medium', from: 'Locked Out', blurb: 'A region loses signal. Count the trains that need a person afterwards.', rounds: 4,
  make(random) {
    const n = [int(random, 2, 20), int(random, 2, 20), int(random, 2, 20)] as const, days = [int(random, 2, 4), int(random, 6, 9), int(random, 12, 20)] as const, away = [5, 10, 11, 21][int(random, 0, 3)]!, answer = n.reduce((a, x, i) => a + (days[i]! < away ? x : 0), 0);
    return { text: `A region is offline for **${away} days**. At the start, **${n[0]} trains** have ${days[0]} days left, **${n[1]}** have ${days[1]} days and **${n[2]}** have ${days[2]} days. Ended certificates cannot renew. How many visits?`, unit: 'visits', answer,
      how: `Count the groups with fewer than ${away} days left: ${n.filter((_, i) => days[i]! < away).join(' plus ')} is ${answer}.` };
  },
};

const shift: Practice = { kind: 'free', id: 'a-shift-in-the-soc', title: 'A shift in the SOC', level: 'Medium', from: 'The SOC/incident/1', blurb: 'Nine alerts and ninety minutes. Decide what to look at, what to close and what belongs together.' };
export const EXERCISES: Practice[] = [shift, locked, stolen, copied, camera, forty, wifi, doors, link, life, left, visits, ...QUICK];
