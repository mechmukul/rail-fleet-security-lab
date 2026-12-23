// Stops 4 to 7: the train proves itself, its certificate, the doors and on board.
import { s, setText } from '../dom';
import { clamp, during, fade, mix, put, span } from './motion';
import { authority, badge, camera, card, key, laptop, letter, office, panel, passing, plate, train, walker, words } from './props';
import type { Stop } from './types';

const pop = (el: SVGElement, x: number, y: number, t: number, at: number, size = 1.2): void => put(el, x, y, mix(0.4, size, span(t, at, at + 0.35)), span(t, at, at + 0.25));

export const identity: Stop = {
  id: 'identity', short: 'Train ID', title: 'Your train arrives, and is checked too', seconds: 9.5,
  alt: 'The control room asks a sender to sign a number. The train can. A laptop pretending to be the train cannot.',
  modes: [
    {
      id: 'normal', label: 'The real train',
      text: 'The board says Train 02. The control room does not take its word for it. It sends a new number, and only the real train holds the key that can sign it. The key itself never travels.',
      note: 'Simplified. Real connections sign a record of the whole conversation, with fresh random values from both sides.',
      soc: [
        { at: 1, level: 'info', from: 'Back office', text: 'A sender says it is Train 02' },
        { at: 6.4, level: 'good', from: 'Back office', text: 'Signature correct. Train 02 connected' },
      ],
    },
    {
      id: 'incident', label: 'What if: a laptop pretends', bad: true,
      text: 'A laptop sends the same words: “I am Train 02”. A name proves nothing. It can copy the name and repeat the number, but it has no key, so it cannot sign.',
      soc: [
        { at: 1, level: 'info', from: 'Back office', text: 'A sender says it is Train 02' },
        { at: 6.4, level: 'warn', from: 'Back office', text: 'No valid signature. Refused' },
        { at: 7.4, level: 'bad', from: 'SOC', text: 'The real Train 02 is connected somewhere else' },
      ],
      ask: { question: 'The laptop was refused. Is the job finished?', options: [
        { text: 'Yes. It was blocked.', why: 'The door held, but someone knew the name to use and where to knock.' },
        { text: 'No. Find out where it came from and what else it tried.', ok: true, why: 'Right. A refused attempt is free information about an attacker.' },
        { text: 'Disconnect the real Train 02.', why: 'It did nothing wrong. That would do the attacker’s work for them.' },
      ] },
    },
  ],
  build(root, mode) {
    const bad = mode === 'incident';
    const who = bad ? laptop() : train(), room = office().el, k = key();
    const claim = plate('I am Train 02'), ask = plate('Sign this: 7431'), reply = plate(bad ? '7431, no signature' : '7431, signed', bad ? 'bad' : 'good');
    const end = badge(!bad), say = words(bad ? 'Refused' : 'It is Train 02', `i-label ${bad ? 'i-bad' : 'i-good'}`);
    const locked = words(bad ? 'no key' : 'the key stays here', 'i-small');
    root.append(room, who, k, locked, claim, ask, reply, end, say, words('control room', 'i-small', 510, 345));
    put(room, 510, 235, 1.25);
    return (t) => {
      put(who, mix(bad ? 140 : -60, 140, span(t, 0, 1)), 250, 1.2);
      put(claim, mix(150, 400, span(t, 1.3, 2.5)), mix(150, 110, span(t, 1.3, 2.5)), 1, during(t, 0.9, 2.9));
      put(ask, mix(400, 170, span(t, 3, 4)), mix(110, 150, span(t, 3, 4)), 1, during(t, 2.9, 5));
      const work = during(t, 4, 5.2);
      put(k, 140, mix(355, 345, work), mix(1.3, 1.8, work), bad ? 0 : 1);
      put(locked, 140, bad ? 360 : 395);
      put(reply, mix(170, 400, span(t, 5.2, 6.3)), mix(150, 110, span(t, 5.2, 6.3)), 1, span(t, 4.9, 5.2));
      pop(end, 510, 105, t, 6.4, 1.3);
      put(say, 510, 65, 1, span(t, 6.6, 7));
    };
  },
};

export const passport: Stop = {
  id: 'passport', short: 'Certificate', title: 'The train has a ticket of its own', seconds: 10,
  alt: 'A certificate authority builds a certificate and gives it to the train. A stolen copy stops working on its end date.',
  modes: [
    {
      id: 'normal', label: 'A normal day',
      text: 'Your ticket came from a seller the gate trusts, and it ends today. The train carries a certificate: a name, a key, an end date, and a seal from an office everyone trusts. It renews by itself, long before the end.',
      note: 'The certificate carries the public half of the key, which is safe to share. The private half stays on the train.',
      soc: [
        { at: 3.6, level: 'good', from: 'Certificate authority', text: 'New certificate for Train 02' },
        { at: 6.6, level: 'info', from: 'Certificate authority', text: 'Fleet check: none ending this week' },
      ],
    },
    {
      id: 'incident', label: 'What if: it is stolen', bad: true,
      text: 'A thief copies the certificate and its private key from an old unit. Nobody notices. The copy works, until the end date passes. A short life limits the damage even when no one is watching.',
      note: 'The end date limits the damage. It does not undo what the thief did before it.',
      soc: [
        { at: 2.2, level: 'info', from: 'Back office', text: 'Train 02 connected' },
        { at: 4.4, level: 'warn', from: 'Back office', text: 'Train 02 connected from two places' },
        { at: 7.4, level: 'good', from: 'Back office', text: 'Copy refused: certificate has ended' },
      ],
      ask: { question: 'The warning says Train 02 is in two places. What now?', options: [
        { text: 'Wait for the end date.', why: 'It will stop then, but the thief has all the time in between.' },
        { text: 'Cancel that certificate and give the real train a new key.', ok: true, why: 'Right. Cancelling is faster than waiting. The end date is the safety net for thefts nobody spots.' },
        { text: 'Cancel every certificate in the fleet.', why: 'One identity is affected. Cutting off every train creates a much bigger incident.' },
      ] },
    },
  ],
  build(root, mode) {
    if (mode === 'normal') {
      const ca = authority(), tr = train(), c = card(), ok = badge(true);
      root.append(ca, tr, c.el, ok, words('certificate authority', 'i-small', 105, 215), words('Train 02', 'i-small', 530, 385));
      put(ca, 105, 130, 1.3); put(tr, 530, 295, 1.15);
      return (t) => {
        const go = span(t, 5, 6.4);
        put(c.el, mix(mix(105, 310, span(t, 0.3, 1.2)), 530, go), mix(mix(130, 200, span(t, 0.3, 1.2)), 165, go), mix(mix(0.2, 1.5, span(t, 0.3, 1.2)), 0.85, go), span(t, 0.2, 0.5));
        fade(c.name, span(t, 1.4, 1.8)); fade(c.key, span(t, 2, 2.4)); fade(c.end, span(t, 2.6, 3)); fade(c.crack, 0);
        c.seal.setAttribute('transform', `translate(62 32) scale(${mix(2.4, 1, span(t, 3.2, 3.6))})`);
        fade(c.seal, span(t, 3.2, 3.5));
        pop(ok, 610, 110, t, 6.6);
      };
    }
    const lap = laptop(), room = office().el, c = card(), mail = letter('bad');
    const yes = badge(true), no = badge(false), day = words('', 'i-label'), X0 = 70, X1 = 570, END = 0.62;
    const at = (d: number): number => mix(X0, X1, d);
    const bar = s('g', { class: 'days' }, s('path', { class: 'floor', d: `M${X0},350 H${X1}` }), s('rect', { x: at(0.1), y: 343, width: at(END) - at(0.1), height: 14, rx: 7, class: 'risk' }), words('stolen', 'i-small i-bad', at(0.1), 385), words('end date', 'i-small i-good', at(END), 385), s('path', { class: 'flag', d: `M${at(END)},330 V368` }));
    const now = s('circle', { r: 10, cy: 350, class: 'now-dot' });
    root.append(lap, room, c.el, mail, yes, no, bar, now, day, words('the thief', 'i-label i-bad', 130, 285), words('back office', 'i-small', 520, 275));
    put(lap, 130, 200, 1.1); put(room, 520, 175, 1.1);
    return (t) => {
      const d = clamp((t - 0.6) / 8.6), over = d >= END;
      now.setAttribute('cx', String(at(d)));
      fade(c.crack, 0);
      put(c.el, 215, 90, 0.9);
      c.el.setAttribute('class', `pass ${over ? 'dead' : ''}`);
      const lap2 = (t % 2.1) / 2.1;
      put(mail, mix(200, 430, clamp(lap2 * 1.5)), 200, 1, t < 0.8 ? 0 : during(lap2, 0.02, 0.75, 0.08));
      pop(yes, 440, 120, t, 2, 1.2);
      if (over) put(yes, 440, 120, 1, 0);
      pop(no, 440, 120, t, 6.4, 1.3);
      setText(day, over ? 'The copy no longer works' : 'The copy works');
      day.setAttribute('class', `i-label ${over ? 'i-good' : 'i-bad'}`);
      put(day, 320, 320);
    };
  },
};

export const doors: Stop = {
  id: 'doors', short: 'Doors', title: 'The doors open, but not all of them', seconds: 8.5, products: ['asdo', 'dco', 'pteye'],
  alt: 'A train longer than the platform opens only the doors that are at the platform.',
  modes: [
    {
      id: 'normal', label: 'A normal day',
      text: 'This train is longer than the platform. The system works out where it is, looks up the platform length and opens only the doors that are safe. The driver checks the edge on camera before leaving.',
      soc: [
        { at: 2.2, level: 'info', from: 'Train 02', text: 'Position confirmed at the platform' },
        { at: 3.2, level: 'good', from: 'Train 02', text: 'Doors 1 to 3 released, door 4 held' },
      ],
    },
    {
      id: 'incident', label: 'What if: a false update', bad: true,
      text: 'The list of platform lengths is updated remotely. Someone sends a false list that would open every door. In this twin each update carries a seal, like the certificate. The seal is wrong, so the train keeps its last good list.',
      note: 'Invented scenario. It shows how signed updates should behave, not how any product works inside.',
      soc: [
        { at: 2, level: 'info', from: 'Train 02', text: 'Platform list update offered' },
        { at: 3.8, level: 'bad', from: 'Train 02', text: 'Seal check failed. Update refused' },
        { at: 5, level: 'good', from: 'Train 02', text: 'Still using the last good list' },
      ],
      ask: { question: 'The false update was refused. What does the SOC need to know next?', options: [
        { text: 'Whether any other train was offered the same update.', ok: true, why: 'Right. One refusal is good news. The question is whether the rest of the fleet refused it too.' },
        { text: 'Nothing. The train is safe.', why: 'This train is. You have not checked the others.' },
        { text: 'How to open door 4.', why: 'Door 4 is held because there is no platform there.' },
      ] },
    },
  ],
  build(root, mode) {
    const bad = mode === 'incident';
    const Y = 250;
    const body = s('g', { class: 'side' }, s('rect', { x: 30, y: Y - 95, width: 580, height: 120, rx: 16 }), s('rect', { x: 30, y: Y - 8, width: 580, height: 9, class: 'band' }));
    const cam = camera(), xs = [95, 235, 375, 515];
    const leaves = xs.map((x) => {
      const l = s('rect', { x: 0, y: Y - 70, width: 24, height: 92, class: 'leaf' }), r = s('rect', { x: 0, y: Y - 70, width: 24, height: 92, class: 'leaf' });
      body.append(s('rect', { x: x - 24, y: Y - 70, width: 48, height: 92, class: 'gap' }), l, r);
      return [l, r] as const;
    });
    for (const x of [165, 305, 445]) body.append(s('rect', { x: x - 24, y: Y - 68, width: 48, height: 40, rx: 5, class: 'pane-side' }));
    const slab = s('rect', { x: 0, y: Y + 27, width: 455, height: 28, class: 'slab' });
    const folk = [walker('you'), walker(), walker()];
    const tags = xs.map((_, i) => words(i < 3 ? 'open' : 'held shut', `i-small ${i < 3 ? 'i-good' : 'i-warn'}`));
    const sat = s('g', { class: 'sat' }, s('rect', { x: -9, y: -9, width: 18, height: 18, rx: 3 }), s('path', { d: 'M-34,-6 h20 v12 h-20 Z M14,-6 h20 v12 h-20 Z' }));
    const beam = s('path', { class: 'beam', d: `M320,60 L320,${Y - 98}` });
    const lap = laptop(), update = plate('platform list', 'bad'), no = badge(false);
    root.append(body, slab, words('platform', 'i-small', 412, Y + 47), words('no platform here', 'i-small i-warn', 535, Y + 80), ...tags, ...folk, beam, sat, lap, update, no, cam);
    put(cam, 590, Y - 78, 0.8);
    put(sat, 320, 45, 1.1, bad ? 0 : 1);
    put(lap, 90, 80, 0.8, bad ? 1 : 0);
    return (t) => {
      fade(beam, bad ? 0 : during(t, 0.6, 2.4));
      put(update, mix(170, 320, span(t, 0.9, 2)), mix(80, 112, span(t, 0.9, 2)), 1, bad ? 1 - span(t, 4, 4.5) : 0);
      if (bad) pop(no, 440, 112, t, 3.6); else put(no, 0, 0, 1, 0);
      const start = bad ? 5 : 3;
      leaves.forEach(([l, r], i) => {
        const o = i < 3 ? span(t, start, start + 0.7) : 0;
        l.setAttribute('x', String(xs[i]! - 24 - o * 21));
        r.setAttribute('x', String(xs[i]! + o * 21));
        put(tags[i]!, xs[i]!, Y - 104, 1, span(t, start + 0.5, start + 0.9));
      });
      folk.forEach((f, i) => {
        const k = span(t, start + 0.8 + i * 0.25, start + 2.2 + i * 0.25);
        put(f, xs[i]! - 45 + 45 * k, mix(355, 262, k), mix(1.1, 0.8, k), 1 - span(t, start + 2.2 + i * 0.25, start + 2.7 + i * 0.25));
      });
    };
  },
};

export const onboard: Stop = {
  id: 'onboard', short: 'On board', title: 'On board, surrounded by small computers', seconds: 9, products: ['cctv', 'count', 'eyebos'],
  alt: 'Cameras and counters on the train send data to a fleet screen. One camera starts contacting an unknown address.',
  modes: [
    {
      id: 'normal', label: 'A normal day',
      text: 'You sit down. Cameras record, a counter adds you to the total, and the train reports its health to the ground. You notice none of it. Each of these is a computer that someone has to look after for decades.',
      soc: [
        { at: 1.6, level: 'info', from: 'Train 02', text: 'All cameras healthy' },
        { at: 3.4, level: 'info', from: 'Train 02', text: '86 people on board' },
        { at: 5, level: 'good', from: 'Fleet screen', text: 'Talking only to known addresses' },
      ],
    },
    {
      id: 'incident', label: 'What if: a camera misbehaves', bad: true,
      text: 'The picture still looks normal, but one camera has begun sending data to an address nobody recognises. The SOC cuts off that one device. The train, the doors and the other cameras carry on.',
      note: 'Invented scenario with an unnamed camera.',
      soc: [
        { at: 1.8, level: 'warn', from: 'Train 02', text: 'Camera 3 contacting an unknown address' },
        { at: 3.6, level: 'bad', from: 'SOC', text: 'Not on its list of allowed addresses' },
        { at: 5.6, level: 'good', from: 'SOC', text: 'Camera 3 isolated. Train still in service' },
      ],
      ask: { question: 'Why not take the whole train out of service?', options: [
        { text: 'Because one device can be cut off without touching anything safety related.', ok: true, why: 'Right, if the network was designed that way. Keeping devices apart is what makes a small response possible.' },
        { text: 'Because cameras do not matter.', why: 'They do. The footage may be evidence, and the camera could be a way in.' },
        { text: 'Because it would look bad.', why: 'Safety decides that, not appearance. Operations and safety staff must be part of the decision.' },
      ] },
    },
  ],
  build(root, mode) {
    const bad = mode === 'incident';
    const car = s('g', { class: 'side cabin' }, s('rect', { x: 20, y: 60, width: 380, height: 270, rx: 18 }), ...[70, 190, 310].map((x) => s('rect', { x: x - 25, y: 150, width: 84, height: 66, rx: 6, class: 'pane-side' })), s('path', { class: 'floor', d: 'M20,312 H400' }));
    const outside = [70, 190, 310].map((x, i) => passing(x - 25, 150, 84, 66, `window-${i}`));
    car.append(...outside.map((o) => o.el));
    const cams = [camera(), camera(), camera()], folk = [walker(), walker('you'), walker()];
    const map = s('g', {}, panel(180, 130), s('path', { class: 'route', d: 'M-70,30 L-20,-10 L25,12 L70,-30' }));
    const dots = [[-45, 10], [2, 1], [48, -10]].map(([x, y]) => s('circle', { cx: x!, cy: y!, r: 7, class: 'unit-dot' }));
    map.append(...dots);
    const count = words('', 'i-label'), mail = [letter('good'), letter('good')], leak = letter('bad'), odd = s('g', {}, panel(130, 64, 'bad'), words('unknown', 'i-label i-bad', 0, 6));
    const cut = badge(false), off = words('isolated', 'i-small i-warn');
    root.append(car, ...folk, ...cams, map, words('fleet screen', 'i-small', 520, 205), count, odd, ...mail, leak, cut, off);
    put(map, 520, 115); put(odd, 535, 320, 1, bad ? 1 : 0);
    cams.forEach((c, i) => put(c, 80 + i * 130, 85, 0.85));
    folk.forEach((f, i) => put(f, 85 + i * 115, 280, 1));
    return (t) => {
      outside.forEach((o, i) => o.set(t + 0.6 * i));
      setText(count, `${t < 2 ? 85 : 86} on board`);
      put(count, 210, 350);
      mail.forEach((m, i) => { const k = ((t + i * 1.4) % 2.8) / 2.8; put(m, mix(210, 440, k), mix(105, 115, k), 0.8, during(k, 0.02, 0.98, 0.1)); });
      const live = bad && t > 1.2 && t < 5.2, k = ((t - 1.2) % 1.3) / 1.3;
      put(leak, mix(345, 475, k), mix(110, 310, k), 0.8, live ? during(k, 0.02, 0.98, 0.1) : 0);
      cams[2]!.setAttribute('class', `camera ${bad && t > 1.6 ? 'bad' : ''}`);
      if (bad) pop(cut, 372, 150, t, 5.2, 1); else put(cut, 0, 0, 1, 0);
      put(off, 340, 50, 1, bad ? span(t, 5.4, 5.8) : 0);
      dots.forEach((d, i) => { d.style.opacity = String(0.55 + 0.45 * Math.sin(t * 2.5 + i)); });
    };
  },
};
