// Stops 1 to 3: the ticket, the station Wi-Fi and the gate.
import { s, setText } from '../dom';
import { during, mix, put, span } from './motion';
import { badge, code, key, laptop, letter, panel, phone, plate, walker, words } from './props';
import type { Stop } from './types';

const floor = (y = 385): SVGElement => s('path', { class: 'floor', d: `M20,${y} H620` });
const pop = (el: SVGElement, x: number, y: number, t: number, at: number, size = 1): void => put(el, x, y, mix(0.4, size, span(t, at, at + 0.35)), span(t, at, at + 0.25));

export const ticket: Stop = {
  id: 'ticket', short: 'Ticket', title: 'Buying a ticket at Birmingham New Street', seconds: 8,
  alt: 'A passenger buys a ticket on a phone or at the ticket office.',
  modes: [
    {
      id: 'online', label: 'Buy online',
      text: 'You are going from New Street to University. You buy in an app, either the train company’s own or a seller such as Trainline. Your payment goes out and a ticket with a code comes back.',
      soc: [
        { at: 0.5, level: 'info', from: 'App', text: 'Sign-in from a known phone' },
        { at: 3.4, level: 'info', from: 'Payments', text: 'Payment approved' },
        { at: 5.4, level: 'good', from: 'Tickets', text: 'Ticket issued. Nothing to do' },
      ],
    },
    {
      id: 'office', label: 'Buy at the ticket office',
      text: 'You ask a person and pay at the counter. It feels different, but the ticket still comes from a computer system behind the glass. Both routes depend on it.',
      soc: [
        { at: 1.8, level: 'info', from: 'Ticket office', text: 'Staff member signed in' },
        { at: 4.2, level: 'info', from: 'Payments', text: 'Payment approved' },
        { at: 5.4, level: 'good', from: 'Tickets', text: 'Paper ticket printed. Nothing to do' },
      ],
    },
    {
      id: 'fake', label: 'What if: a fake website', bad: true,
      text: 'A search result leads to a copy of a ticket site. You pay, the thief gets your card details and no ticket arrives. The railway’s own systems were never touched.',
      soc: [
        { at: 1, level: 'warn', from: 'Brand watch', text: 'New web address that looks like ours' },
        { at: 4.4, level: 'warn', from: 'Customer team', text: '3 people paid but have no ticket' },
        { at: 6, level: 'bad', from: 'SOC', text: 'Linked: the same web address in every report' },
      ],
      ask: { question: 'You are the SOC analyst. What first?', options: [
        { text: 'Ask for the site to be taken down and warn customers.', ok: true, why: 'Right. You cannot patch someone else’s site, but you can shorten its life and stop more people paying.' },
        { text: 'Restart the ticket system.', why: 'It is working. The attack is outside your network.' },
        { text: 'Close it. It is not our system.', why: 'Your passengers are the victims, and they will contact you.' },
      ] },
    },
    {
      id: 'down', label: 'What if: the system goes down', bad: true,
      text: 'The ticket system stops answering. The app and the counter both fail together, and a queue forms. Staff need a practised way to keep people moving.',
      soc: [
        { at: 1.2, level: 'warn', from: 'Tickets', text: 'No reply from the ticket system' },
        { at: 3, level: 'bad', from: 'App and office', text: 'Both sales routes failing' },
        { at: 5.5, level: 'info', from: 'Station', text: 'Staff moved to the manual process' },
      ],
      ask: { question: 'Is this an attack or a fault?', options: [
        { text: 'It must be an attack.', why: 'It might be. Deciding too early can send the whole team the wrong way.' },
        { text: 'I do not know yet. Keep sales moving, save the logs and check both.', ok: true, why: 'Right. Service comes back first, and the evidence is still there when you look for the cause.' },
        { text: 'It must be a fault. Wipe it and start again.', why: 'If it was an attack, you have just erased the evidence.' },
      ] },
    },
  ],
  build(root, mode) {
    const you = walker('you');
    root.append(floor());
    if (mode === 'online' || mode === 'fake') {
      const bad = mode === 'fake';
      const p = phone();
      const service = bad ? laptop() : panel(150, 90);
      const label = words(bad ? 'a thief' : 'ticket service', `i-label ${bad ? 'i-bad' : ''}`);
      const shop = words(bad ? 'Tickets 80% off!' : 'New Street', 'on-phone', 0, -78);
      const to = words(bad ? 'today only' : 'to University', 'on-phone', 0, -54);
      const pay = plate('Pay', bad ? 'bad' : 'good');
      const wait = words('paying…', 'on-phone', 0, 20);
      const c = code(74);
      const none = words('No ticket', 'on-phone i-bad', 0, 20);
      p.screen.append(shop, to, pay, wait, c, none);
      const out = letter(bad ? 'bad' : ''), back = letter('good'), end = badge(!bad);
      const web = words(bad ? 'new-street-tickets.example' : '', 'i-small i-warn');
      root.append(you, p.el, service, label, web, out, back, end);
      put(p.el, 290, 215, 1.15); put(service, 530, 180, bad ? 1.1 : 1);
      put(label, 530, bad ? 265 : 187); put(web, 290, 40);
      return (t) => {
        put(you, mix(50, 130, span(t, 0, 1)), 350, 1.15);
        put(pay, 0, 20, mix(1, 0.86, during(t, 1.8, 2.3)), 1 - span(t, 2.2, 2.5));
        put(wait, 0, 0, 1, during(t, 2.5, 5.2));
        put(out, mix(370, 500, span(t, 2.4, 3.6)), mix(215, 180, span(t, 2.4, 3.6)), 1, during(t, 2.4, 3.8));
        put(back, mix(500, 370, span(t, 4, 5.2)), mix(190, 225, span(t, 4, 5.2)), 1, bad ? 0 : during(t, 4, 5.4));
        put(c, 0, 25, mix(0.6, 1, span(t, 5.2, 5.7)), bad ? 0 : span(t, 5.2, 5.6));
        put(none, 0, 0, 1, bad ? span(t, 5.2, 5.6) : 0);
        pop(end, 372, 100, t, 5.7, 1.2);
      };
    }
    const down = mode === 'down';
    const clerk = walker('staff');
    const desk = s('g', { class: 'desk' }, s('rect', { x: -130, y: -10, width: 260, height: 95, rx: 6 }), s('rect', { x: -130, y: -175, width: 260, height: 165, class: 'window' }), words('Ticket office', 'i-label', 0, -190));
    const till = panel(76, 50, down ? 'bad' : ''), tillText = words('', 'i-small');
    const paper = s('g', { class: 'paper' }, s('rect', { x: -46, y: -27, width: 92, height: 54, rx: 5 }), words('University', 'on-paper', -10, -6), words('valid today', 'on-paper', -10, 13));
    const coin = s('circle', { r: 11, class: 'coin' });
    const line = [walker(), walker(), walker()];
    const end = badge(!down);
    root.append(clerk, desk, till, tillText, ...line, you, coin, paper, end);
    put(clerk, 400, 260, 1.15); put(desk, 400, 300); put(till, 485, 262); put(tillText, 485, 267);
    return (t) => {
      put(you, mix(40, 235, span(t, 0, 1.8)), 350, 1.15);
      line.forEach((w, i) => put(w, mix(-40, 175 - i * 58, span(t, 2 + i * 0.7, 3.4 + i * 0.7)), 350, 1.1, down ? 0.75 * span(t, 2 + i * 0.7, 2.6 + i * 0.7) : 0));
      put(coin, mix(265, 370, span(t, 2.4, 3.6)), 285, 1, down ? 0 : during(t, 2.3, 3.9));
      setText(tillText, down ? (t > 1.2 ? 'no reply' : 'ready') : t > 4 ? 'issued' : 'ready');
      put(paper, mix(400, 285, span(t, 4.4, 5.4)), mix(280, 262, span(t, 4.4, 5.4)), 1, down ? 0 : span(t, 4.3, 4.6));
      pop(end, down ? 485 : 285, down ? 205 : 210, t, down ? 1.4 : 5.6, 1.2);
    };
  },
};

export const wifi: Stop = {
  id: 'wifi', short: 'Wi-Fi', title: 'Joining the station Wi-Fi', seconds: 8,
  alt: 'A phone joins the station Wi-Fi and sees a welcome page, which is then changed by a misused administrator account.',
  modes: [
    {
      id: 'normal', label: 'A normal day',
      text: 'While you wait, you join the free Wi-Fi. A welcome page asks you to accept the terms. That page is run by a supplier, not by the station staff around you.',
      soc: [
        { at: 1, level: 'info', from: 'Wi-Fi', text: '412 people connected' },
        { at: 4, level: 'good', from: 'Wi-Fi', text: 'Welcome page matches the approved copy' },
      ],
    },
    {
      id: 'incident', label: 'What if: the page is changed', bad: true,
      text: 'This one really happened. In September 2024 the Wi-Fi welcome page at 19 stations, New Street among them, was replaced with an offensive message. A genuine administrator account was misused.',
      note: 'Real event: 25 September 2024. The supplier said no personal data was affected. The SOC lines beside it are an illustration of what could be seen.',
      soc: [
        { at: 1.6, level: 'warn', from: 'Wi-Fi supplier', text: 'Administrator changed the welcome page' },
        { at: 3.2, level: 'bad', from: 'Change records', text: 'No approved change for today' },
        { at: 5, level: 'bad', from: 'Stations', text: 'Same page reported at many stations' },
      ],
      ask: { question: 'The account and password were correct. What gives it away?', options: [
        { text: 'Nothing. A correct password means it is fine.', why: 'A correct password shows which account was used, not whether the action was right.' },
        { text: 'The change had no approval and hit every station at once.', ok: true, why: 'Right. With insiders you look for actions that do not fit, not for a broken lock.' },
        { text: 'The Wi-Fi was slow.', why: 'It was working normally, which is why this is hard to spot.' },
      ] },
    },
  ],
  build(root, mode) {
    const bad = mode === 'incident';
    const you = walker('you'), p = phone(), admin = walker(bad ? 'rogue' : 'staff'), k = key();
    const mast = s('g', { class: 'spot' }, s('circle', { cy: 0, r: 7 }), ...[20, 36, 52].map((r) => s('path', { d: `M${-r},${-r * 0.55} A${r * 1.1},${r * 1.1} 0 0 1 ${r},${-r * 0.55}` })));
    const good = s('g', {}, words('Welcome', 'on-phone big', 0, -40), words('Free station Wi-Fi', 'on-phone', 0, -10), plate('Accept', 'good'));
    (good.lastChild as SVGElement).setAttribute('transform', 'translate(0 40)');
    const wrong = s('g', {}, panel(124, 224, 'bad'), words('Page', 'on-phone big', 0, -20), words('replaced', 'on-phone big', 0, 10));
    p.screen.append(good, wrong);
    const order = letter(bad ? 'bad' : 'good');
    root.append(floor(), you, p.el, mast, admin, k, words(bad ? 'administrator account' : 'Wi-Fi supplier', 'i-small', 530, 405), order);
    put(p.el, 270, 220, 1.15); put(admin, 530, 335, 1.15);
    const waves = [...mast.querySelectorAll('path')];
    return (t) => {
      put(you, 110, 350, 1.15);
      put(mast, 420, 100, 1.2);
      waves.forEach((w, i) => { w.style.opacity = String(0.25 + 0.75 * Math.max(0, Math.sin(t * 3 - i))); });
      put(k, 585, 300, 1, bad ? span(t, 0.4, 0.8) : 0);
      put(order, mix(520, 425, span(t, 1.2, 2.4)), mix(280, 120, span(t, 1.2, 2.4)), 1, during(t, 1.1, 2.6));
      put(good, 0, 0, 1, bad ? 1 - span(t, 2.8, 3.2) : span(t, 2.4, 2.9));
      put(wrong, 0, 0, 1, bad ? span(t, 2.8, 3.2) : 0);
    };
  },
};

export const gate: Stop = {
  id: 'gate', short: 'Gate', title: 'Through the ticket gate', seconds: 8,
  alt: 'A passenger scans a ticket and the gate opens. A second person with a copy of the same ticket is refused.',
  modes: [
    {
      id: 'normal', label: 'A normal day',
      text: 'The gate asks three things. Did someone we trust issue this ticket? Is it still in date? Has it been used already? Remember these questions. The train is about to be asked the same kind.',
      soc: [
        { at: 2.6, level: 'info', from: 'Gate 4', text: 'Ticket scanned: issued by us, valid today' },
        { at: 3.4, level: 'good', from: 'Gate 4', text: 'Opened' },
      ],
    },
    {
      id: 'incident', label: 'What if: the ticket is copied', bad: true,
      text: 'Someone took a photo of your ticket. The copy is perfect, so looking at it tells you nothing. The gate refuses it only because it remembers the first scan.',
      soc: [
        { at: 2.6, level: 'info', from: 'Gate 4', text: 'Ticket scanned: accepted' },
        { at: 5.8, level: 'warn', from: 'Gate 7', text: 'Same ticket, 40 seconds later: refused' },
        { at: 6.8, level: 'info', from: 'SOC', text: 'One case. Watching for a pattern' },
      ],
      ask: { question: 'One copied ticket was refused. What should the SOC do?', options: [
        { text: 'Close the station.', why: 'The control worked. The response should match the size of the problem.' },
        { text: 'Record it, and raise it if many more appear.', ok: true, why: 'Right. One is a ticket matter. Hundreds could mean the codes are being stolen somewhere.' },
        { text: 'Ignore it completely.', why: 'Then you would never see the pattern building.' },
      ] },
    },
  ],
  build(root, mode) {
    const bad = mode === 'incident';
    const you = walker('you'), other = walker('rogue');
    const posts = s('g', { class: 'gate' }, s('rect', { x: -62, y: -20, width: 34, height: 105, rx: 6 }), s('rect', { x: 28, y: -20, width: 34, height: 105, rx: 6 }), s('circle', { cx: -45, cy: -6, r: 6, class: 'eye' }));
    const left = s('path', { class: 'paddle', d: 'M0,0 H27 V46 H0 Z' }), right = s('path', { class: 'paddle', d: 'M0,0 H-27 V46 H0 Z' });
    const mine = code(34), copy = code(34, 'copied'), ok = badge(true), no = badge(false);
    const asks = ['Issued by us?', 'In date?', 'Not used yet?'].map((x) => plate(x));
    root.append(floor(), posts, left, right, other, copy, you, mine, ...asks, ok, no);
    put(posts, 340, 300);
    return (t) => {
      const open = during(t, 3.4, 5.1, 0.35);
      put(left, 312, 305, 1); put(right, 368, 305, 1);
      left.setAttribute('transform', `translate(312 305) scale(${mix(1, 0.12, open)} 1)`);
      right.setAttribute('transform', `translate(368 305) scale(${mix(1, 0.12, open)} 1)`);
      const x = t < 3.6 ? mix(40, 235, span(t, 0, 1.8)) : mix(235, 540, span(t, 3.6, 5.4));
      put(you, x, 350, 1.15);
      put(mine, mix(x + 25, 285, span(t, 1.6, 2.2)), mix(320, 262, span(t, 1.6, 2.2)), 1, 1 - span(t, 3.4, 3.7));
      const ox = mix(-60, 235, span(t, 4, 5.4));
      put(other, ox, 350, 1.15, bad ? span(t, 3.9, 4.3) : 0);
      put(copy, mix(ox + 25, 285, span(t, 5.3, 5.8)), mix(320, 262, span(t, 5.3, 5.8)), 1, bad ? span(t, 4, 4.4) : 0);
      asks.forEach((a, i) => {
        const at = 2 + i * 0.4;
        const fail = bad && i === 2 && t > 5.8;
        a.setAttribute('class', `plate ${fail ? 'bad' : t > at + 0.2 ? 'good' : ''}`);
        put(a, 130 + i * 190, 80, 1, span(t, at, at + 0.3));
      });
      pop(ok, 340, 200, t, 3.3, 1.3);
      if (bad && t > 5.8) { put(ok, 340, 200, 1, 0); pop(no, 340, 200, t, 5.9, 1.3); } else put(no, 340, 200, 1, 0);
    };
  },
};
