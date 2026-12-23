// The two comics: where each panel is, what is said, and what to add beside it.
// The pictures are in public/comics. Panel boxes use a page 1000 wide and 562.5 high.
import type { Ask } from '../panels/ask';

export const PAGE_W = 1000, PAGE_H = 562.5;
export type Box = [x: number, y: number, w: number, h: number];
export interface Panel { box: Box; say: string[] }
export interface Page {
  title: string;
  plain: string;
  panels: Panel[];
  /** Where the comic simplifies, overstates or gets something wrong. */
  check?: { text: string; source?: { name: string; href: string } };
  link?: { name: string; href: string };
  ask?: Ask;
}
export interface Comic { id: string; name: string; file: string; pages: Page[] }

const p = (x: number, y: number, w: number, h: number, ...say: string[]): Panel => ({ box: [x, y, w, h], say });
const TRENITALIA = { name: 'News report, 23 March 2022', href: 'https://www.unionesarda.it/en/italy/hacker-attack-on-trenitalia-inconvenience-in-ticket-offices-but-regular-traffic-ltfhbx3m' };
const ETSI = { name: 'ETSI TR 103 442', href: 'https://www.etsi.org/deliver/etsi_tr/103400_103499/103442/01.02.01_60/tr_103442v010201p.pdf' };

const ONE_CLICK: Page[] = [
  {
    title: 'A frozen ticket machine',
    plain: 'Maya looks after office computers. Artie looks after signals. She sees a ticket fault. He sees a railway that depends on computers.',
    panels: [
      p(28, 26, 944, 250, 'Modern trains no longer run purely on mechanical levers. Digital networks coordinate every ticket gate and track signal.'),
      p(28, 286, 468, 250, 'Maya Chen, junior IT cybersecurity analyst: “Just a frozen ticket server, Artie. Give me ten minutes to reboot it.”', 'Arthur “Artie” Vance, veteran railway signalling engineer.'),
      p(504, 286, 468, 250, 'Artie: “Look past the screens, Maya. When rail computers froze in the UK in 2020 and Italy in 2021, real trains stopped dead.”'),
    ],
    check: { text: 'News reports put the Italian attack in March 2022. Station ticket sales stopped, and the operator said trains kept running. No news report of the UK case was found while making this course.', source: TRENITALIA },
  },
  {
    title: 'Two digital worlds',
    plain: 'Information technology (IT) handles tickets and screens. Operational technology (OT) moves signals, points and trains. A fault in one is a nuisance. A fault in the other can be dangerous.',
    panels: [
      p(28, 26, 467, 510, 'Every modern railway runs on two very different digital worlds: the IT layer above and the OT layer below.'),
      p(504, 26, 468, 250, 'Artie: “Up here is IT: tickets, schedules, passenger screens. A brief delay just annoys commuters.”'),
      p(504, 285, 468, 250, 'Artie: “Down here is OT: signals, switches and brakes. Digital commands move hundreds of tons of steel.”'),
    ],
    link: { name: 'The Ticket Gate', href: '#/journey/3' },
  },
  {
    title: 'The bridge between them',
    plain: 'The two worlds were once kept apart. Passengers now expect live arrival times, so the two were joined. The join is useful, and it is also a way in.',
    panels: [
      p(28, 26, 458, 256, 'Maya: “If IT and OT are so different, why didn’t railways keep them completely separate?”'),
      p(436, 26, 537, 372, 'IT-OT convergence. To sync live train arrivals, power grids and passenger boards, smart railways bridged IT and OT. Past: an air gap. Now: a convergence bridge.'),
      p(28, 290, 945, 245, 'Artie: “Connecting them made operations fast and automatic. It also erased the wall that kept hackers out.”'),
    ],
    link: { name: 'On Board', href: '#/journey/7' },
  },
  {
    title: 'Inside the trackside cabinet',
    plain: 'Railway equipment stays in use for decades. Some of it was designed when a locked door was enough, so it cannot check who is giving it orders.',
    panels: [
      p(15, 14, 597, 328, 'Artie: “Welcome to the trackside brain. Take a good look inside.”'),
      p(621, 14, 364, 264, 'Legacy systems. Decades-old railway hardware was built before modern cyberattacks existed.'),
      p(15, 290, 597, 258, 'Maya: “Wait. There’s no encryption, no login check and no monitoring at all?! A padlock was the whole security plan?!”'),
      p(621, 284, 364, 264, 'An old cabinet with no messages checked, no shield and a blank screen.'),
    ],
    link: { name: 'Proving Identity', href: '#/journey/4' },
  },
  {
    title: 'One click',
    plain: 'A fake email gives the attacker one office computer. From there they move sideways, machine to machine, until something stops them. Separating the networks is what stops them.',
    panels: [
      p(19, 18, 467, 170, 'Step 1: One clicked phishing link infects a passenger scheduling server in IT.'),
      p(19, 180, 467, 194, 'Lateral movement through weak segmentation. Artie: “Once inside IT, attackers don’t stop at ticket data. They hop sideways across the bridge.”'),
      p(19, 352, 467, 191, 'Maya: “One stolen office password just handed them the track signals!”', 'Artie: “And they’re already moving…”'),
      p(514, 18, 467, 525, 'Step 2: Weak segmentation lets a minor IT breach reach unguarded train controls.'),
    ],
    link: { name: 'On Board, where one device is cut off', href: '#/journey/7' },
  },
  {
    title: 'Messages in the air',
    plain: 'Some trains take their speed and spacing from radio messages. That is called communications-based train control (CBTC). Each message must be genuine and on time.',
    panels: [
      p(25, 26, 428, 262, 'CBTC: Communication-Based Train Control. Wireless CBTC updates train speed and safe spacing every fraction of a second.'),
      p(400, 10, 590, 480, 'Real-time latency threat.'),
      p(25, 292, 420, 266, 'Artie: “If an attacker forges, delays or jams those radio packets, the train misses braking cues or safe gaps!”', 'Maya: “Digital packets turn into steel collisions!”'),
    ],
    check: { text: 'Losing messages does not lead straight to a crash. As page 8 shows, a train that loses its signal brakes. Jamming usually means delay. A forged message that is believed is the more serious case, which is why identity matters.' },
    link: { name: 'Proving Identity', href: '#/journey/4' },
  },
  {
    title: 'You cannot just restart it',
    plain: 'An office computer can restart at lunch. A signal cannot restart while trains depend on it. Changes need testing and a planned gap in the service.',
    panels: [
      p(18, 16, 310, 528, 'Maya: “Easy fix! Push software patches and reboot those signal boxes tonight.”'),
      p(340, 16, 642, 258, 'Legacy OT hardware runs custom decades-old code that crashes or rejects modern security software.'),
      p(340, 286, 642, 258, 'Artie: “And you can’t reboot live signalling mid-service without halting the whole city.”'),
    ],
    link: { name: 'The Doors, and a false update', href: '#/journey/6' },
  },
  {
    title: 'The timing tightrope',
    plain: 'Security takes time, and train messages have a deadline. The engineering task is to protect the message and still arrive in time.',
    panels: [
      p(10, 10, 980, 325, 'Millisecond timing tightrope. Adding heavy encryption and authentication slows each radio message past its strict millisecond deadline.'),
      p(10, 285, 411, 266, 'Maya: “Fine, slow it down a few milliseconds! At least it’s encrypted!”'),
      p(428, 285, 562, 266, 'Artie: “Miss that millisecond window and the train assumes signal loss, slamming emergency brakes across the line!”', 'Maya: “Security just crashed the schedule!”'),
    ],
    check: { text: 'The half-millisecond deadline is exaggerated. An ETSI report gives 100 ms as the longest end-to-end delay for these messages, and it also calls for everyone on the link to be authenticated. Timing is a design limit, not a reason to skip security.', source: ETSI },
    ask: { question: 'Should the railway leave these messages unprotected to save time?', options: [
      { text: 'Yes. Every millisecond counts.', why: 'Then anyone with a radio could send an order the train believes. That is worse than a small delay.' },
      { text: 'No. Protect them, and measure that they still arrive in time.', ok: true, why: 'Right. Choose a method that fits the deadline, then test it on the real equipment.' },
      { text: 'Protect them with the strongest method there is, whatever it costs.', why: 'If messages arrive late, trains brake. Protection that stops the service has failed too.' },
    ] },
  },
  {
    title: 'When the guard blocks the ambulance',
    plain: 'A tool that blocks anything unusual can block a safety message by mistake. On a railway, a false alarm has a cost.',
    panels: [
      p(18, 18, 313, 258, 'Maya: “Okay, no encryption slowdown. Just run an automated firewall to block suspicious packets!”'),
      p(340, 18, 642, 258, 'Noisy rail sensors trigger false alarms, tricking standard IT firewalls into blocking real safety commands.'),
      p(18, 270, 642, 274, 'Artie: “When a safety override gets blocked as ‘weird traffic’, security tools become the hazard.”'),
      p(669, 285, 313, 258, 'Maya: “Standard IT tools break railways if they ignore safety timing. So what CAN protect it?”'),
    ],
    link: { name: 'The SOC', href: '#/journey/9' },
  },
  {
    title: 'Out in the open',
    plain: 'Railway equipment sits beside the line for miles, where people can touch it or drown out its radio. The people running it can be tricked too.',
    panels: [
      p(15, 15, 540, 530, 'Artie: “And railways aren’t locked inside an air-conditioned server room. Our gear sits out in the open for miles.”'),
      p(511, 15, 474, 260, 'Balise: a trackside position beacon. Trackside beacons and wireless antennas face physical tampering and radio jamming.'),
      p(452, 286, 533, 260, 'Artie: “Plus, one tricked worker or overloaded signaller can open the door faster than any hacker.”'),
    ],
    link: { name: 'The Research', href: '#/journey/10' },
  },
  {
    title: 'Security that fits a railway',
    plain: 'Three things work together: keep the networks apart, listen without interfering, and train the people who make the final call.',
    panels: [
      p(9, 8, 982, 322, 'Protecting railways takes security built around real-time safety, not bolted on afterward. Before: bolted-on IT. After: railway-native defence.'),
      p(9, 335, 322, 218, '1. Strict IT-OT segmentation. Artie: “First, seal the bridge. Keep passenger IT isolated behind strict one-way gateways.”'),
      p(339, 335, 322, 218, '2. Passive rail monitoring. Maya: “Second, mirror the traffic passively to spot attacks without adding latency or false blocks.”'),
      p(669, 335, 322, 218, '3. Trained human operators. Artie: “And third, train operators to spot tricks and take safe control when alarms fire.”'),
    ],
    check: { text: 'The label “Tap* sencor” is a spelling mistake in the picture. It means a tap sensor: a device that copies traffic so it can be watched without slowing it.' },
    link: { name: 'The SOC', href: '#/journey/9' },
  },
  {
    title: 'No shortcuts on steel rails',
    plain: 'The office and the track are connected now. The answer is to join them carefully, watch the join, and trust trained people.',
    panels: [
      p(10, 10, 580, 545, 'Maya: “Connecting passenger IT to unencrypted legacy train controls lets one office breach jump straight into live signals.”', 'Artie: “And millisecond timing means standard IT patches, encryption and blocks can stop the trains themselves. No shortcuts on steel rails.”'),
      p(592, 26, 382, 402, 'Keep IT and OT safely segmented, monitor passively in real time, and trust trained humans on the rails.'),
    ],
    ask: { question: 'You can pay for one improvement this year. Which one would have stopped this story earliest?', options: [
      { text: 'A better password rule for office staff.', why: 'It helps, but the comic is about what happened after the first computer was lost. Someone will always click.' },
      { text: 'A properly controlled join between the office and train networks.', ok: true, why: 'Right. The first computer is still lost, but the attack stays in the office.' },
      { text: 'Restarting the signals each night.', why: 'That stops trains and leaves the way in open.' },
    ] },
  },
];

const GHOST_TRACKS: Page[] = [
  {
    title: 'Never on live tracks',
    plain: 'Maya Lin and Samir want to practise stopping an attack. They cannot practise on a railway with passengers on it.',
    panels: [
      p(18, 18, 380, 526, 'Ghost Tracks: Defending Future Railways. Maya Lin, lead rail signalling engineer, and Samir Patel, rail cybersecurity analyst.', 'Maya: “In 2020 and 2021, UK signalling hacks and Italian rail ransomware halted real trains.”'),
      p(404, 18, 578, 214, 'Modern railways link IT (ticketing and maintenance portals) with OT (physical signals, switches and brakes).', 'Samir: “So one breach hits both?”'),
      p(404, 241, 578, 146, 'Samir: “Why not run live attack drills straight on our rail network to fix weak spots?”'),
      p(404, 397, 578, 147, 'Maya: “How do we rehearse stopping cyberattacks without risking a single real train? Never on live tracks! One false emergency stop strands thousands and risks real crashes.”'),
    ],
    check: { text: 'As in the first comic, reports put the Italian attack in March 2022, with ticket sales stopped and trains still running. No news report of the UK case was found while making this course.', source: TRENITALIA },
  },
  {
    title: 'A living mirror',
    plain: 'A digital twin is a working copy of the railway, kept up to date by real data. You can break the copy without touching the original.',
    panels: [
      p(18, 18, 370, 230, 'Old lab simulators used static, outdated test files that missed real track conditions.'),
      p(396, 18, 586, 230, 'Maya: “Instead, we build a Digital Twin: a living virtual mirror fed by live train telemetry.”'),
      p(18, 240, 964, 304, 'Real trains roll above while their cyan Twin mirrors every speed, signal and power shift.', 'Samir: “Live sensors update the Twin instantly, yet it stays isolated from the real tracks! A safe cyber sandbox!”'),
    ],
    check: { text: 'The lab in this course is simpler. It is a small model with sample events, and it is not connected to a real railway.' },
    link: { name: 'Practising Safely', href: '#/journey/11' },
  },
  {
    title: 'Attack the copy',
    plain: 'They let the attack run in the twin and watch where it goes. They find the hidden path from the office to the train, then test a fix, while the real train carries on.',
    panels: [
      p(18, 18, 264, 220, 'Samir: “Launching a multi-vector attack inside the Twin: ransomware on the IT maintenance portal first!”'),
      p(290, 18, 480, 540, 'Inside the Twin, the breach jumps into CBTC: the wireless radio link spacing moving trains.'),
      p(580, 18, 402, 246, 'Meanwhile, on the real physical line… Samir: “Real train is untouched!”'),
      p(56, 196, 384, 166, 'Maya: “Look! Red attack waves are injecting fake speed commands into our virtual train!”'),
      p(18, 360, 410, 186, 'Maya: “We trace the hidden IT-to-OT bridge and test firewall patches safely inside the mirror.”'),
    ],
    link: { name: 'Into the Tunnel', href: '#/journey/8' },
  },
  {
    title: 'Learning from rehearsals',
    plain: 'Practice attacks teach software what trouble looks like. The same data can show a part wearing out, and operators can warn each other.',
    panels: [
      p(18, 18, 964, 256, 'Future rail security pairs the Twin with AI anomaly detection.', 'Samir: “We replay thousands of simulated attacks so adaptive AI learns tampering from normal noise.”'),
      p(18, 288, 312, 256, 'Adversarial training cuts false alarms that would halt high-speed service.'),
      p(332, 288, 330, 274, 'Maya: “Live Twin diagnostics also spot sensor drift early, before hackers exploit weak hardware.”'),
      p(660, 288, 322, 274, 'Blockchain threat sharing locks verified attack signatures into a tamper-proof ledger across rail operators.', 'Samir: “Everyone gains early warning without exposing private passenger data.”'),
    ],
    check: { text: 'The label “No false alarms” promises too much. The paper behind this comic says false alarms are still a consistent concern in railway attack detection.', source: { name: 'Abukeshek and colleagues, 2026', href: 'https://doi.org/10.1016/j.compeleceng.2026.110994' } },
    link: { name: 'The SOC', href: '#/journey/9' },
  },
  {
    title: 'The real thing',
    plain: 'When a real attack arrives, the system recognises it and closes the join. Two people check the decision before trains rely on it.',
    panels: [
      p(10, 8, 486, 222, 'Weeks later. A real phishing attack hits the station IT maintenance portal.', 'Samir: “It’s probing the OT link!”'),
      p(503, 8, 487, 222, 'Samir: “The Twin’s AI flags the exact pattern from our drills and isolates the portal automatically!”'),
      p(154, 238, 692, 170, 'Maya: “Tech alone isn’t enough. We verify the safe override together so trains keep rolling.”'),
      p(10, 412, 980, 142, 'Mirroring live tracks in a Digital Twin lets railways rehearse attacks and train AI to stop real intrusions.'),
    ],
    link: { name: 'The first lab step', href: '#/offline/1' },
    ask: { question: 'The AI has isolated the portal by itself. Why do two people still check it?', options: [
      { text: 'Because the AI is always wrong.', why: 'It was right here. The point is that it can be wrong, and someone has to notice.' },
      { text: 'Because cutting something off can affect trains, and a person must own that decision.', ok: true, why: 'Right. Automation is fast. People who know the railway judge whether the result is safe.' },
      { text: 'Because the rules say so.', why: 'Rules help, but they exist for a reason. Knowing the reason is what lets you act when the rules run out.' },
    ] },
  },
];

export const COMICS: Comic[] = [
  { id: 'one-click', name: 'When One Click Stops a Train', file: 'one-click', pages: ONE_CLICK },
  { id: 'ghost-tracks', name: 'Ghost Tracks', file: 'ghost-tracks', pages: GHOST_TRACKS },
];

/** How long the view rests on a panel, from the number of words in it. */
export const panelSeconds = (x: Panel): number => Math.min(11, Math.max(3.5, 1.8 + x.say.join(' ').split(/\s+/).length * 0.27));
/** The whole page is shown for this long at the start and end. */
export const WHOLE = 2;
/** When each panel begins, and when the page ends. */
export function schedule(page: Page): { starts: number[]; end: number } {
  let t = WHOLE;
  const starts = page.panels.map((x) => { const at = t; t += panelSeconds(x); return at; });
  return { starts, end: t + WHOLE };
}
