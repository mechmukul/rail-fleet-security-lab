// Stops 8 to 11: the tunnel, the SOC, the research and the way into the lab.
import { s, setText } from '../dom';
import { box, iso, line, poly } from '../scene/iso';
import { during, mix, put, span } from './motion';
import { authority, badge, office, person, plate, ring, train, trainBody, walker, words } from './props';
import type { Stop } from './types';

/** Days of certificate life left when the train loses signal, and its full life. */
export const LEFT = 5;
const LIFE = 15;
export const getsBackIn = (daysDark: number): boolean => daysDark < LEFT;
const DARK: Record<string, number> = { normal: 3, incident: 8 };

export const tunnel: Stop = {
  id: 'tunnel', short: 'Tunnel', title: 'Into the tunnel, and out of contact', seconds: 9,
  alt: 'A train passes through a tunnel without signal. If the gap is too long its certificate ends and the gate stays shut.',
  modes: [
    {
      id: 'normal', label: 'A short gap',
      text: 'New Street’s lines leave through tunnels, and your phone loses signal. So does the train. Its certificate was due for renewal with 5 days left. It is back in 3, renews itself, and you never know.',
      note: 'A real tunnel takes minutes. Here it stands for any gap: a repair, storage or a remote line.',
      soc: [
        { at: 1.8, level: 'info', from: 'Train 02', text: 'Out of contact, 5 days left' },
        { at: 3.6, level: 'good', from: 'Train 02', text: 'Back, and renewed' },
      ],
    },
    {
      id: 'incident', label: 'What if: a long gap', bad: true,
      text: 'This time the train is away for 8 days. Its certificate ends in the dark. It comes back healthy and is refused. Nobody attacked it and nothing broke. The rule that keeps thieves out has shut out an honest train.',
      soc: [
        { at: 1.8, level: 'info', from: 'Train 02', text: 'Out of contact, 5 days left' },
        { at: 4.2, level: 'warn', from: 'Certificate check', text: 'Train 02’s certificate has ended' },
        { at: 7.2, level: 'bad', from: 'Back office', text: 'Train 02 refused' },
      ],
      ask: { question: 'When could the SOC have prevented this?', options: [
        { text: 'When the train was refused.', why: 'By then it is already locked out and someone has to visit it.' },
        { text: 'When it went quiet with only 5 days left.', ok: true, why: 'Right. Both facts were known on the first day. An alert that joins them gives you 5 days to act.' },
        { text: 'It could not.', why: 'Nothing was hidden. Two ordinary facts were never put side by side.' },
      ] },
    },
  ],
  build(root, mode) {
    const dark = DARK[mode]!, ok = getsBackIn(dark), K = 0.88, OX = -318, OY = 45;
    const world = s('g', { transform: `translate(${OX} ${OY}) scale(${K})` });
    const long = 1.2 + dark * 0.78, exit = 3 + long;
    const unit = s('g', { class: 'unit good' }, trainBody(2.6));
    const arm = s('line', { class: 'arm' }), [px, py] = iso(15.5, -0.5);
    const clock = ring(28), days = words('', 'i-plate', 0, 6), face = s('g', {}, clock.el, days);
    const status = words('', 'i-label'), end = badge(ok), lost = words('no signal', 'i-label i-warn');
    world.append(line([iso(-3, 0.2), iso(19, 0.2)], 'rail'), line([iso(-3, 1), iso(19, 1)], 'rail'), box(15.4, -4.4, 18, -2, 0, 2.6, 'office'), unit,
      s('g', { class: 'tunnel on' }, box(3, -0.5, exit, 1.7, 0, 2), poly([iso(exit, -0.1), iso(exit, 1.3), iso(exit, 1.3, 1.6), iso(exit, -0.1, 1.6)], 'mouth')),
      s('path', { class: 'post', d: `M${px},${py} V${py - 30}` }), arm);
    root.append(world, lost, face, status, end);
    const at = (x: number, y: number, z: number): [number, number] => { const [a, b] = iso(x, y, z); return [a * K + OX, b * K + OY]; };
    const into = 1.6, out = into + dark * 0.5, stop = out + 1.1;
    return (t) => {
      const inside = Math.min(1, Math.max(0, (t - into) / (out - into)));
      const x = (t < into ? mix(-1.6, 0.4, t / into) : t < out ? mix(0.4, exit, inside) : mix(exit, 12.7, span(t, out, stop))) + (ok ? 2.6 * span(t, stop + 0.9, stop + 2.2) : 0);
      const [dx, dy] = iso(x, 0), [ox, oy] = iso(0, 0);
      unit.setAttribute('transform', `translate(${dx - ox} ${dy - oy})`);
      const renewed = ok ? span(t, out + 0.2, out + 0.8) : 0;
      const left = mix(Math.max(0, LEFT - inside * dark), LIFE, renewed);
      clock.set(left / LIFE);
      setText(days, String(Math.ceil(left)));
      const [cx, cy] = at(x + 1.3, 0.6, 3.1);
      put(face, Math.max(60, cx), Math.max(70, cy - 14));
      setText(status, left <= 0 ? 'certificate ended' : renewed > 0.5 ? 'renewed' : t < into ? 'renewal due' : 'days left');
      status.setAttribute('class', `i-label ${left <= 0 ? 'i-bad' : renewed > 0.5 ? 'i-good' : 'i-warn'}`);
      put(status, Math.min(555, Math.max(75, cx)), Math.max(24, cy - 54));
      unit.setAttribute('class', `unit ${left <= 0 ? 'bad' : t > into && t < out ? 'warn' : 'good'}`);
      const [tx, ty] = at(3 + long / 2, 1.7, 0);
      put(lost, tx - 45, ty + 38, 1, during(t, into, out + 0.3));
      const lift = ok ? span(t, stop + 0.3, stop + 0.8) * 1.25 : 0;
      const [ax, ay] = iso(15.5, -0.5, 1.1), [bx, by] = iso(15.5, -0.5 + 2.2 * Math.cos(lift), 1.1 + 2.4 * Math.sin(lift));
      for (const [n, v] of [['x1', ax], ['y1', ay], ['x2', bx], ['y2', by]] as const) arm.setAttribute(n, String(v));
      arm.setAttribute('class', `arm ${lift > 0.2 ? 'open' : ''}`);
      const [gx, gy] = at(15.5, 3.4, 0);
      put(end, gx, gy + 6, mix(0.5, 1.3, span(t, stop, stop + 0.4)), span(t, stop, stop + 0.3));
    };
  },
};

const STAGES = ['Notice', 'Check', 'Contain', 'Recover', 'Learn'];
const PILE: [string, string][] = [['One copied ticket', 'refused at a gate'], ['Train 02 is quiet', '5 days left'], ['Unknown sender', 'claims to be Train 02']];
export const soc: Stop = {
  id: 'soc', short: 'The SOC', title: 'The people who watched your journey', seconds: 9, products: ['eyebos'],
  alt: 'A security operations centre takes signals from every stop, and works through five stages: notice, check, contain, recover and learn.',
  modes: [
    {
      id: 'normal', label: 'How a SOC works',
      text: 'Every stop sent signals here, to the security operations centre (SOC). Its people notice, check, contain, recover and learn. Tools collect the signals. Deciding what they mean is human work.',
      soc: [
        { at: 1, level: 'info', from: 'Notice', text: 'Signals arrive from every stop' },
        { at: 2.6, level: 'info', from: 'Check', text: 'Is it real? What does it affect?' },
        { at: 4.1, level: 'warn', from: 'Contain', text: 'Stop it spreading, keep trains safe' },
        { at: 5.6, level: 'good', from: 'Recover', text: 'Bring the service back' },
        { at: 7.1, level: 'info', from: 'Learn', text: 'Fix the cause, share what you learned' },
      ],
    },
    {
      id: 'incident', label: 'Your shift: three alerts', bad: true,
      text: 'Three alerts arrive together and there is one of you. None is marked urgent. Which one matters most depends on knowing the railway as well as the technology.',
      soc: [
        { at: 0.8, level: 'warn', from: 'Gate 7', text: 'Copied ticket refused' },
        { at: 1.6, level: 'warn', from: 'Train 02', text: 'Quiet since this morning, 5 days left' },
        { at: 2.4, level: 'bad', from: 'Back office', text: 'Unknown sender claims to be Train 02' },
      ],
      ask: { question: 'Which do you open first?', options: [
        { text: 'The copied ticket.', why: 'It was refused and affects one journey. It can wait.' },
        { text: 'The two about Train 02, together.', ok: true, why: 'Right. A train goes quiet and then someone claims its name. It may be chance, but it is the pair you cannot leave.' },
        { text: 'Whichever came first.', why: 'Order of arrival says nothing about harm.' },
      ] },
    },
  ],
  build(root, mode) {
    const staff = [walker('staff'), walker('staff'), walker('staff')];
    const desk = s('path', { class: 'floor', d: 'M90,385 H550' });
    root.append(...staff, desk);
    staff.forEach((p, i) => put(p, 190 + i * 130, 345, 1.1));
    if (mode === 'normal') {
      const X = (i: number): number => 70 + i * 125;
      const nodes = STAGES.map((n, i) => s('g', { class: 'stage-dot' }, s('circle', { r: 34 }), words(String(i + 1), 'i-plate', 0, 7), words(n, 'i-label', 0, 62)));
      const dot = s('circle', { r: 11, class: 'now-dot' });
      const back = s('path', { class: 'return', d: `M${X(4)},100 C${X(4)},20 ${X(0)},20 ${X(0)},100` });
      root.prepend(s('path', { class: 'floor', d: `M${X(0)},150 H${X(4)}` }), back);
      root.append(...nodes, dot);
      nodes.forEach((n, i) => put(n, X(i), 150));
      return (t) => {
        const k = Math.min(4, Math.max(0, (t - 1) / 1.5)), a = Math.floor(k);
        const p = Math.min(4, a + span(k - a, 0.6, 1));
        put(dot, X(p), 104);
        nodes.forEach((n, i) => n.setAttribute('class', `stage-dot ${p >= i - 0.05 && t > 0.8 ? 'on' : ''}`));
        back.style.opacity = String(span(t, 7.3, 8.2));
      };
    }
    const cards = PILE.map(([a, b]) => s('g', { class: 'alert' }, s('rect', { x: -96, y: -52, width: 192, height: 104, rx: 9 }), s('circle', { cx: -72, cy: -28, r: 8 }), words(a, 'i-alert', 0, 5), words(b, 'i-small', 0, 32)));
    const link = s('path', { class: 'return', d: 'M320,202 C330,258 520,258 530,202' });
    root.append(link, ...cards);
    return (t) => {
      cards.forEach((c, i) => { const k = span(t, 0.6 + i * 0.8, 1.1 + i * 0.8); put(c, 108 + i * 212, mix(60, 145, k), 1, k); });
      link.style.opacity = String(span(t, 5, 6));
    };
  },
};

/** Studies by topic from the paper's abstract, in the order the dots are drawn. */
export const SHARES: { id: string; topic: string; percent: number }[] = [
  { id: 'people', topic: 'Awareness and training', percent: 7 },
  { id: 'control', topic: 'Control systems', percent: 51.8 },
  { id: 'network', topic: 'Networks', percent: 14 },
  { id: 'data', topic: 'Data protection', percent: 12.3 },
  { id: 'other', topic: 'Other approaches', percent: 14.9 },
];
export const PAPER = 'Mays Abukeshek, Mohammed Al-Mhiqani, Simon Parkinson, Saad Khan and George Bearfield. “Cybersecurity in intelligent railway systems: Taxonomy, research trends, challenges, and future directions”. Computers and Electrical Engineering 132 (2026) 110994.';
const people = 'Dr Saad Khan and colleagues reviewed 114 studies of railway cyber security. Only 7% were about awareness and training. They say technical safeguards alone cannot cover every risk. You have just made decisions that no tool could make for you.';

export const research: Stop = {
  id: 'research', short: 'People', title: 'The part that is often missing', seconds: 7,
  alt: 'One hundred dots stand for the reviewed studies. Seven of them, for awareness and training, turn into people.',
  modes: SHARES.map((x) => ({
    id: x.id, label: x.topic, note: PAPER, soc: [],
    text: x.id === 'people' ? people : `${x.topic}: ${x.percent}% of the 114 studies. Awareness and training: 7%.`,
  })),
  build(root, mode) {
    const from = SHARES.slice(0, SHARES.findIndex((x) => x.id === mode)).reduce((a, x) => a + Math.round(x.percent), 0);
    const to = from + Math.round(SHARES.find((x) => x.id === mode)!.percent);
    const share = words(`${SHARES.find((x) => x.id === mode)!.percent}%`, 'i-huge', 320, 80);
    const all = Array.from({ length: 100 }, (_, i) => {
      const dot = s('circle', { r: 8.5, class: 'study' }), one = mode === 'people' && i >= from && i < to ? person() : undefined;
      root.append(dot, ...(one ? [one] : []));
      return { dot, one, on: i >= from && i < to };
    });
    root.append(share, words('Each dot is 1 in 100 of the studies', 'i-small', 320, 390));
    return (t) => {
      all.forEach(({ dot, one, on }, i) => {
        const x = 54 + (i % 20) * 28, y = 150 + Math.floor(i / 20) * 46, k = span(t, 0.1 + i * 0.014, 0.5 + i * 0.014), lit = on ? span(t, 2.2, 2.8) : 0;
        dot.setAttribute('class', `study ${lit > 0.5 ? 'on' : ''}`);
        const turn = one ? span(t, 3.4, 4.2) : 0;
        put(dot, x, y, k * (1 + 0.25 * lit) * (1 - turn), k);
        if (one) put(one, x, y, mix(0.3, 1.25, turn), turn);
      });
      share.style.opacity = String(span(t, 2.3, 2.9));
    };
  },
};

export const twin: Stop = {
  id: 'twin', short: 'Practise', title: 'A safe place to practise', seconds: 6,
  alt: 'A small model of the railway with three questions above it.',
  modes: [{
    id: 'normal', label: '',
    text: 'A digital twin is a working model of something real, so you can rehearse an incident without risk to anyone. The lab at the end of this course is a small one. It takes a single problem from your journey, the honest train that was locked out, and lets you explore it properly.',
    note: 'A full digital twin stays connected to the real railway. This model is not connected to anything.',
    soc: [],
  }],
  build(root) {
    const parts = [train(), train(), office().el, authority()];
    const asks = ['What happens to a train that comes back late?', 'How long should a certificate last?', 'Can you explain why to someone else?'].map((q) => plate(q));
    root.append(s('path', { class: 'link', d: 'M190,250 L320,310 L455,250 M190,350 L320,310 L455,360' }), ...parts, ...asks);
    const spots: [number, number][] = [[150, 250], [150, 350], [500, 235], [500, 360]];
    return (t) => {
      parts.forEach((p, i) => put(p, spots[i]![0], spots[i]![1], mix(0.6, 0.95, span(t, i * 0.2, 0.7 + i * 0.2)), span(t, i * 0.2, 0.5 + i * 0.2)));
      asks.forEach((a, i) => put(a, 320, 40 + i * 48, 1, span(t, 1.4 + i * 0.9, 2 + i * 0.9)));
    };
  },
};
