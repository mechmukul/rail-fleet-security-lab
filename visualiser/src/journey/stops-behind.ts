// Behind the train: why the work matters now, old equipment, the products, the
// safety wall and a real lockout. Company facts come from public pages, linked on screen.
import { s } from '../dom';
import { clamp, during, fade, mix, put, span } from './motion';
import { PRODUCTS } from './products';
import { badge, key, laptop, letter, office, panel, plate, train, walker, words } from './props';
import type { ProductId, Stop } from './types';

const rect = (x: number, y: number, width: number, height: number, cls: string, rx = 8): SVGRectElement => s('rect', { x, y, width, height, rx, class: cls });
const pop = (el: SVGElement, x: number, y: number, t: number, at: number, size = 1): void => put(el, x, y, mix(0.4, size, span(t, at, at + 0.35)), span(t, at, at + 0.25));
const SITE = 'https://petardsrailsolutions.com';

export const DATES: [when: string, a: string, b: string][] = [['Oct 2025', 'an order with', 'cyber rules'], ['Sep 2026', 'a public', 'pledge'], ['Oct 2026', 'a project with', 'a university'], ['Nov 2026', 'plans for', 'ageing parts']];
export const whyNow: Stop = {
  id: 'why', short: 'Why now', title: 'Why this matters now', seconds: 9, list: ['Petards in the news', 'From public announcements'],
  alt: 'A line with four dates, from an equipment order in October 2025 to a plan for ageing parts in November 2026.',
  modes: [{
    id: 'normal', label: 'Four dates',
    text: 'Petards makes the door, camera and counting systems you met on this journey. In about a year its public news moved from an order it describes as meeting cyber security rules to a whole project on certificates and secure remote updates.',
    note: 'The dates are facts. Reading them as one story is this course’s own view.',
    sources: [{ name: 'Order', href: 'https://www.petards.com/27-10-2025-contract-win/' }, { name: 'Pledge', href: `${SITE}/petards-signs-up-to-uk-cyber-resilience-pledge` }, { name: 'Project', href: `${SITE}/new-ktp-announcement` }, { name: 'Ageing parts', href: `${SITE}/managing-obsolescence-safeguarding-the-future-of-rail-technology` }],
    soc: [
      { at: 1.2, level: 'info', from: '27 October 2025', text: 'A train builder orders more equipment for an existing fleet. Petards says it complies with the latest international cyber security regulations' },
      { at: 3, level: 'info', from: '23 September 2026', text: 'Signs the UK Cyber Resilience Pledge, and says it is aligning product development with IEC 62443' },
      { at: 4.8, level: 'good', from: '5 October 2026', text: 'Announces a partnership with the University of Huddersfield on automated certificates and secure over-the-air updates' },
      { at: 6.6, level: 'info', from: '24 November 2026', text: 'Explains how it keeps equipment going when trains last 40 years or more' },
    ],
    ask: { question: 'Why is a retrofit harder to secure than a new train?', options: [
      { text: 'The new parts must work with older ones that were never designed for it.', ok: true, why: 'Right. You inherit the old limits, and the train still has to run while you change it.' },
      { text: 'Old trains are attacked more often.', why: 'Nothing here shows that. The difficulty is in fitting new protection to old equipment.' },
      { text: 'It is not. A certificate fixes both.', why: 'Some older equipment has nowhere safe to keep a key, as the next part shows.' },
    ] },
  }],
  build(root) {
    const X = (i: number): number => 85 + i * 157, Y = 215;
    const done = s('path', { class: 'b-done', d: '' }), rider = train();
    const nodes = DATES.map(([when, a, b], i) => {
      const g = s('g', { class: 'stage-dot' }, s('circle', { r: 17 }), words(when, 'i-label', 0, 50), words(a, 'i-small', 0, 74), words(b, 'i-small', 0, 94));
      put(g, X(i), Y);
      return g;
    });
    root.append(s('path', { class: 'floor', d: `M20,${Y} H620` }), done, ...nodes, rider);
    return (t) => {
      const x = mix(-20, X(3) + 20, clamp(t / 7));
      done.setAttribute('d', `M20,${Y} H${Math.max(20, x).toFixed(1)}`);
      put(rider, x, Y - 78 + x * 0.02, 0.75);
      nodes.forEach((n, i) => n.setAttribute('class', `stage-dot ${x >= X(i) - 8 ? 'on' : ''}`));
    };
  },
};

const ERAS = [['Older', 'nowhere to keep a key'], ['Middle', 'key kept in a file'], ['Newest', 'key locked in a chip']] as const;
export const ages: Stop = {
  id: 'ages', short: 'Old and new', title: 'One railway, many ages of equipment', seconds: 8.5, list: ['What this unit can do', 'Invented examples'],
  alt: 'A long bar for the life of a train sits above short bars for its electronics. Below are an older, a middle and a newest unit.',
  modes: [
    {
      id: 'old', label: 'An older unit',
      text: 'A train can serve for 40 years or more, but its electronics age much sooner. An older unit may have nowhere safe to keep a key. So a small gateway stands in front of it, holds the key and does the talking.',
      note: 'Petards says six generations of its systems are still in service. The three units here are invented, and do not describe any of them.',
      sources: [{ name: 'Petards: six generations', href: `${SITE}/` }, { name: 'Petards: train and part life', href: `${SITE}/managing-obsolescence-safeguarding-the-future-of-rail-technology` }],
      soc: [{ at: 1, level: 'bad', from: 'Own identity', text: 'No. A gateway proves it instead' }, { at: 2.4, level: 'warn', from: 'Updates', text: 'By hand, at the depot' }, { at: 3.8, level: 'info', from: 'Plan', text: 'Protect it now, and set a date to replace it' }],
    },
    {
      id: 'mid', label: 'A middle one',
      text: 'This unit can hold a certificate and renew it, but the key sits in an ordinary file. Someone who takes the unit apart could copy it. Short lifetimes and quick reporting limit the damage.',
      soc: [{ at: 1, level: 'good', from: 'Own identity', text: 'Yes, and it renews itself' }, { at: 2.4, level: 'warn', from: 'Key', text: 'Could be copied by someone with the unit' }, { at: 3.8, level: 'info', from: 'Plan', text: 'Keep its certificates short' }],
    },
    {
      id: 'new', label: 'The newest',
      text: 'This unit has a chip that makes the key and never lets it out. It also checks each update before installing it. This is the target, but only new equipment starts here.',
      soc: [{ at: 1, level: 'good', from: 'Own identity', text: 'Yes, with a key that cannot be copied out' }, { at: 2.4, level: 'good', from: 'Updates', text: 'Checked before they are installed' }, { at: 3.8, level: 'info', from: 'Plan', text: 'Make this the rule for new orders' }],
    },
    {
      id: 'incident', label: 'What if: one rule for all', bad: true,
      text: 'A new rule says every unit must have its own certificate by Friday. The newest passes and the middle one copes. The older one cannot do it at all, so a healthy unit is now breaking the rule.',
      soc: [{ at: 1.6, level: 'good', from: 'Newest', text: 'Meets the rule' }, { at: 2.6, level: 'good', from: 'Middle', text: 'Meets the rule' }, { at: 3.6, level: 'bad', from: 'Older', text: 'Cannot meet it' }],
      ask: { question: 'What would you do about the older unit?', options: [
        { text: 'Put a gateway in front of it, write down why, and plan its replacement.', ok: true, why: 'Right. The risk is reduced, someone owns it, and it has an end date.' },
        { text: 'Leave it out of the rule and say nothing.', why: 'Then nobody knows about the gap, and nobody will close it.' },
        { text: 'Take the train out of service.', why: 'That may be right for a serious danger. Here it stops a working train over something you can reduce.' },
      ] },
    },
  ],
  build(root, mode) {
    const parts = [0, 1, 2, 3].map((i) => rect(40 + i * 142, 82, 134, 22, 'b-part', 5));
    const at = { old: 0, mid: 1, new: 2 }[mode] ?? -1;
    const units = ERAS.map(([name, limit], i) => {
      const g = s('g', { class: `b-unit ${i === at ? 'on' : ''}` }, rect(-78, -50, 156, 100, '', 10), words(name, 'i-label', 0, -20));
      if (i) { const k = key(); put(k, 0, 14, 1.1); if (i === 2) g.append(rect(-32, -4, 64, 36, 'b-chip', 5)); g.append(k); }
      root.append(g, words(limit, 'i-small', 115 + i * 205, 352));
      put(g, 115 + i * 205, 280);
      return g;
    });
    const gateway = s('g', { class: 'b-gate' }, rect(-46, -17, 92, 34, '', 6), words('gateway', 'i-small', 0, 5)), mail = letter('good');
    const marks = [badge(false), badge(true), badge(true)];
    root.prepend(rect(40, 42, 560, 26, 'b-life', 5), words('one train, 40 years or more', 'b-on', 320, 61), ...parts, words('its electronics, replaced along the way', 'i-small', 320, 128));
    root.append(gateway, mail, ...marks);
    return (t) => {
      parts.forEach((p, i) => { p.style.opacity = String(0.2 + 0.8 * span(t, 0.3 + i * 0.8, 0.9 + i * 0.8)); });
      put(gateway, 115, 206, 1, mode === 'old' ? span(t, 1, 1.5) : 0);
      const x = 115 + Math.max(0, at) * 205, k = ((t + 1) % 2.6) / 2.6;
      put(mail, x, mix(160, mode === 'old' ? 190 : 225, k), 0.7, at < 0 ? 0 : during(k, 0.02, 0.98, 0.15) * span(t, 1.4, 1.8));
      marks.forEach((m, i) => { if (at < 0) pop(m, 115 + i * 205, 206, t, 3.6 - i, 1); else put(m, 0, 0, 1, 0); });
      units.forEach((u, i) => fade(u, at < 0 || i === at ? 1 : 0.55));
    };
  },
};

export const KIT: Record<ProductId, { x: number; y: number; label: string; wrong: string; helps: string }> = {
  dco: { x: 95, y: 128, label: 'DCO', wrong: 'The picture freezes, or comes from another train', helps: 'Prove which camera sent it, and show the driver when it is not live' },
  asdo: { x: 235, y: 128, label: 'ASDO', wrong: 'A false platform list is sent', helps: 'Check who signed the list before using it, and keep the last good one' },
  pteye: { x: 375, y: 236, label: 'PTeye', wrong: 'The camera is altered and misses an incident', helps: 'Its own identity, and software that is checked when it starts' },
  cctv: { x: 165, y: 172, label: 'CCTV', wrong: 'One of many cameras is taken over', helps: 'Keep devices apart, so that one can be cut off' },
  count: { x: 515, y: 172, label: 'Counting', wrong: 'False numbers reach the planners', helps: 'Compare with ticket sales, and question sudden jumps' },
  eyebos: { x: 540, y: 330, label: 'eyeBOS', wrong: 'Someone signs in with a stolen password', helps: 'A second sign-in step, limited roles and a record that is read' },
};
export const equipment: Stop = {
  id: 'equipment', short: 'Equipment', title: 'Six products, six questions', seconds: 7, list: ['What to think about', 'This course’s own view'],
  alt: 'A train with five marked places for equipment, and a building below for the fleet portal. The chosen one is lit.',
  modes: (Object.keys(KIT) as ProductId[]).map((id) => ({
    id, label: KIT[id].label, text: `${PRODUCTS[id].name}. ${PRODUCTS[id].does} ${PRODUCTS[id].security}`,
    note: 'What each product does comes from the maker’s public website. The risks are general ones, not faults found in any product.',
    sources: [{ name: 'Petards Rail', href: `${SITE}/` }],
    soc: [{ at: 1, level: 'warn' as const, from: 'Could go wrong', text: KIT[id].wrong }, { at: 2.6, level: 'good' as const, from: 'What helps', text: KIT[id].helps }],
  })),
  build(root, mode) {
    const Y = 215;
    const body = s('g', { class: 'side' }, rect(30, Y - 95, 580, 120, '', 16), rect(30, Y - 8, 580, 9, 'band', 0));
    for (const x of [95, 235, 375, 515]) body.append(rect(x - 24, Y - 70, 48, 92, 'leaf', 0));
    for (const x of [165, 305, 445]) body.append(rect(x - 24, Y - 68, 48, 40, 'pane-side', 5));
    const room = office().el, link = s('path', { class: 'return', d: 'M320,250 C320,330 400,335 480,332' }), mail = letter('good');
    root.append(body, rect(0, Y + 27, 640, 12, 'slab', 0), link, room, mail, words('on the ground', 'i-small', 540, 398));
    put(room, 540, 330, 0.55);
    const dots = (Object.keys(KIT) as ProductId[]).map((id) => { const g = s('g', { class: `b-dot ${id === mode ? 'on' : ''}` }, s('circle', { r: 13, class: 'halo' }), s('circle', { r: 11 })); root.append(g); return { g, k: KIT[id], on: id === mode }; });
    const now = KIT[mode as ProductId], name = plate(now.label);
    root.append(name);
    put(name, now.y === 236 ? 460 : Math.min(560, now.x), now.y < 200 ? 74 : now.y < 300 ? 272 : 270);
    return (t) => {
      dots.forEach(({ g, k, on }) => { put(g, k.x, k.y); g.firstElementChild!.setAttribute('r', String(on ? 14 + 12 * ((t % 1.75) / 1.75) : 11)); (g.firstElementChild as SVGElement).style.opacity = String(on ? 0.6 * (1 - (t % 1.75) / 1.75) : 0); });
      const k = (t % 3.5) / 3.5;
      put(mail, mix(330, 480, k), mix(275, 330, Math.sqrt(k)), 0.65, during(k, 0.02, 0.98, 0.1));
    };
  },
};

export const wall: Stop = {
  id: 'wall', short: 'Safety wall', title: 'A wall between safety and security', seconds: 9, list: ['What each side sees', 'Invented example'],
  alt: 'Doors and the driver’s screen are on one side of a wall. Certificates, updates and logs are on the other. One guarded crossing joins them.',
  modes: [
    {
      id: 'normal', label: 'A normal day',
      text: 'Door control changes rarely, because each change must be shown to be safe. Security must change often, because new weaknesses keep appearing. So they are kept apart, with one guarded crossing. Here, door status may go out and nothing comes back in.',
      note: 'Security standards call the two sides zones and the crossing a conduit (IEC 62443). A few updates must cross, such as the platform list at the Doors stop. Those need checks agreed with the safety team.',
      soc: [{ at: 1.4, level: 'info', from: 'Security side', text: 'New certificate and update installed' }, { at: 3.6, level: 'good', from: 'Crossing', text: 'Door status allowed out' }, { at: 6, level: 'good', from: 'Safety side', text: 'Nothing changed' }],
    },
    {
      id: 'incident', label: 'What if: a bad update', bad: true,
      text: 'An update on the security side is faulty and starts sending messages it should not. The crossing refuses them. The doors never notice, and the faulty update is taken back out.',
      soc: [{ at: 1.4, level: 'warn', from: 'Security side', text: 'Update is misbehaving' }, { at: 3.4, level: 'bad', from: 'Crossing', text: 'Unexpected message refused' }, { at: 5.4, level: 'good', from: 'Security side', text: 'Previous version restored' }, { at: 6.6, level: 'good', from: 'Safety side', text: 'Doors worked throughout' }],
      ask: { question: 'Who should agree what may use the crossing?', options: [
        { text: 'Safety and security staff together, in writing.', ok: true, why: 'Right. Each side sees dangers the other can miss, and the written reason is needed when something changes.' },
        { text: 'The security team alone.', why: 'They may not see what a message could do to the doors.' },
        { text: 'Whoever writes the software.', why: 'They should be asked, but the decision needs people who answer for safety and for security.' },
      ] },
    },
  ],
  build(root, mode) {
    const bad = mode === 'incident';
    const left = [0, 1].map((i) => rect(0, 150, 36, 104, `b-leaf n${i}`, 2));
    const stack = ['certificates', 'updates', 'logs'].map((w, i) => { const g = s('g', { class: 'b-row' }, rect(-80, -20, 160, 40, '', 6), words(w, 'i-small', 0, 5)); put(g, 495, 130 + i * 58); return g; });
    const status = plate('doors closed', 'good'), good = letter('good'), odd = letter('bad'), stop = badge(false), back = words('previous version restored', 'i-small i-good', 495, 330);
    root.append(rect(20, 50, 262, 310, 'b-zone safe', 14), rect(358, 50, 262, 310, 'b-zone', 14), words('safety', 'i-label', 151, 84), words('security', 'i-label', 489, 84),
      rect(108, 146, 88, 112, 'b-frame', 4), ...left, words('door control', 'i-small', 151, 290), ...stack,
      rect(306, 50, 28, 218, 'b-wall', 3), rect(306, 332, 28, 28, 'b-wall', 3), s('path', { class: 'b-cross', d: 'M282,300 H358' }), words('one crossing', 'i-small', 320, 392), good, odd, status, stop, back);
    return (t) => {
      // The doors keep opening and closing whatever happens on the other side.
      const o = 34 * (0.5 - 0.5 * Math.cos((t / 9) * Math.PI * 4));
      left[0]!.setAttribute('x', (116 - o * 0.2).toFixed(1)); left[0]!.setAttribute('width', (36 - o * 0.85).toFixed(1));
      left[1]!.setAttribute('x', (152 + o * 0.85).toFixed(1)); left[1]!.setAttribute('width', (36 - o * 0.85 + o * 0.2).toFixed(1));
      put(good, mix(600, 565, span(t, 0.4, 1.4)), mix(30, 188, span(t, 0.4, 1.4)), 0.8, bad ? 0 : during(t, 0.4, 2.2));
      put(status, mix(151, 480, span(t, 3, 5)), 300, 0.8, bad ? 0 : during(t, 2.8, 6.4));
      put(odd, mix(480, 372, span(t, 1.8, 3.2)), mix(188, 300, span(t, 1.8, 3.2)), 0.9, bad ? during(t, 1.4, 4.8) : 0);
      if (bad) pop(stop, 320, 300, t, 3.3, 1); else put(stop, 0, 0, 1, 0);
      stack[1]!.setAttribute('class', `b-row ${bad && t > 1.2 && t < 5.4 ? 'bad' : ''}`);
      fade(back, bad ? span(t, 5.4, 5.9) : 0);
    };
  },
};

/** From Ofgem's report of January 2020, paragraphs 2.6 and 2.7. */
export const STRANDED = 29, LOCKED = 22;
const REPORTS = [{ name: 'Ofgem, January 2020', href: 'https://www.ofgem.gov.uk/sites/default/files/docs/2020/01/9_august_2019_power_outage_report.pdf' }, { name: 'Operator’s report, September 2019', href: 'https://www.ofgem.gov.uk/sites/default/files/docs/2019/09/eso_technical_report_-_appendices_-_final.pdf' }];
export const lockout: Stop = {
  id: 'lockout', short: 'A real lockout', title: 'The day healthy trains locked themselves out', seconds: 9.5, list: ['9 August 2019', 'A real event, simplified'],
  alt: 'The power supply dips and a train shuts itself down. On older software the driver restarts it. On newer software it waits for a technician. Of 29 stranded trains, 22 needed a technician.',
  modes: [
    {
      id: 'normal', label: 'Older software',
      text: 'A disturbance on the national grid made the power supply dip for a moment. Some Thameslink and Great Northern trains protected themselves by shutting down. On the older software the driver could restart the train, which took about 10 minutes.',
      note: 'This was not a cyber attack.', sources: REPORTS,
      soc: [{ at: 1.6, level: 'warn', from: 'Power', text: 'Supply falls below 49 hertz' }, { at: 2.6, level: 'warn', from: 'Train', text: 'Shuts down to protect itself' }, { at: 4.2, level: 'info', from: 'Driver', text: 'Restarts the train' }, { at: 6.2, level: 'good', from: 'Train', text: 'Moving again' }],
    },
    {
      id: 'incident', label: 'Newer software', bad: true,
      text: 'A newer version had removed that restart, so only a technician with a laptop could release the train. The power came back within minutes, but 22 of the 29 stranded trains had to wait for one. In all, 371 services were cancelled.',
      note: 'This was not a cyber attack. Earlier reports counted about 60 affected trains. The figures here are from the later Ofgem report.', sources: REPORTS,
      soc: [{ at: 1.6, level: 'warn', from: 'Power', text: 'Supply falls below 49 hertz' }, { at: 2.6, level: 'warn', from: 'Train', text: 'Shuts down to protect itself' }, { at: 4.2, level: 'bad', from: 'Driver', text: 'Cannot restart it' }, { at: 6.6, level: 'info', from: 'Technician', text: 'On the way with a laptop' }],
      ask: { question: 'What does this teach us about certificates?', options: [
        { text: 'Before an update goes out, test how a train recovers as well as how it runs.', ok: true, why: 'Right. A protection that no one on the spot can undo turns a short fault into a long one. The lab at the end has the same problem.' },
        { text: 'Trains should never protect themselves.', why: 'The protection had a purpose. The trouble was the way back.' },
        { text: 'Nothing. It was about electricity.', why: 'The cause was. But an expired certificate can strand a healthy train in the same way.' },
      ] },
    },
  ],
  build(root, mode) {
    const bad = mode === 'incident';
    const wave = (t: number): number => (t < 1.2 ? 0 : t < 1.9 ? span(t, 1.2, 1.9) : 1 - span(t, 2.4, 4)) * 46;
    const trace = s('path', { class: 'b-trace' }), unit = train(), tech = s('g', {}, walker('staff')), lap = laptop(), no = badge(false), yes = badge(true);
    const say = plate('no restart', 'bad'), again = plate('driver restarts it', 'good');
    const grid = Array.from({ length: STRANDED }, (_, i) => rect(30 + i * 20.2, 352, 15, 20, 'b-tally', 3));
    const mine = (i: number): boolean => (bad ? i >= STRANDED - LOCKED : i < STRANDED - LOCKED);
    root.append(s('g', { transform: 'translate(490 95)' }, panel(250, 130)), s('path', { class: 'b-limit', d: 'M375,122 H605' }), words('49 hertz', 'i-small', 572, 142), trace, words('power supply', 'i-small', 490, 182),
      s('path', { class: 'floor', d: 'M20,300 H620' }), unit, tech, lap, no, yes, say, again, ...grid,
      words(bad ? `${LOCKED} of ${STRANDED} stranded trains waited for a technician` : `${STRANDED - LOCKED} of ${STRANDED} stranded trains were restarted by the driver`, 'i-label', 320, 400));
    return (t) => {
      const pts = Array.from({ length: 47 }, (_, i) => { const at = (i / 46) * 8; return at <= t ? `${(378 + i * 4.8).toFixed(1)},${(92 + wave(at)).toFixed(1)}` : ''; }).filter(Boolean);
      trace.setAttribute('d', `M${pts.join(' L')}`);
      const go = bad ? 0 : span(t, 6.2, 9.2) * 190, x = mix(40, 150, span(t, 0, 2.6)) + go;
      put(unit, x, 235 + (x - 150) * 0.06, 1.15);
      if (bad) pop(no, 215, 150, t, 2.7, 0.9); else { put(no, 215, 150, 0.9, during(t, 2.7, 5.9)); }
      put(yes, 215 + go, 150, 0.9, bad ? 0 : span(t, 6, 6.4));
      put(say, 130, 90, 1, bad ? span(t, 4.2, 4.6) : 0); put(again, 130, 90, 1, bad ? 0 : during(t, 4.2, 7.4));
      const w = mix(620, 330, span(t, 6.4, 9.2));
      put(tech, w, 262, 1, bad ? span(t, 6.2, 6.6) : 0); put(lap, w + 42, 262, 0.35, bad ? span(t, 6.2, 6.6) : 0);
      grid.forEach((g, i) => g.setAttribute('class', `b-tally ${mine(i) && t > 4.4 + (bad ? i - 7 : i) * 0.08 ? (bad ? 'bad' : 'good') : ''}`));
    };
  },
};
