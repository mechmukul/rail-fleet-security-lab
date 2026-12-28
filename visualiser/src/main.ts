import './style.css';
import './site/site.css';
import { clock, h, reducedMotion, setText } from './dom';
import type { Recording } from './events';
import { STEPS, TITLE, type Step } from './lessons/offline';
import { momentTimes, PARTS, TEACH, type Moment, type PartId } from './lessons/teach';
import { COMICS } from './comic/comics';
import { ComicView } from './comic/view';
import { InfoCard } from './panels/card';
import { LearnPanel } from './panels/learn';
import { LifetimePanel } from './panels/lifetime';
import { JOURNEY, STOPS } from './journey/stops';
import type { Where } from './nav/course';
import { credit, Sidebar } from './nav/sidebar';
import { themeButton } from './nav/theme';
import { JourneyView } from './journey/view';
import { RECORDINGS } from './recordings';
import { Scene } from './scene/scene';
import { blueprints } from './site/blueprints';
import { cheatsheets } from './site/cheatsheets';
import { Menu, type Section } from './site/menu';
import type { Page } from './site/parts';
import { practice } from './site/practice';
import { searchBox } from './site/search';
import { Shift } from './shift/view';
import { StartScreen } from './start/start';
import { stateAt, timeLeft } from './state';
import { Timeline } from './timeline';

const WATCHED = 'train-02';
const SPEEDS = [1, 2, 0.5];

const legend: Partial<Record<PartId, HTMLButtonElement>> = {};
const tl = new Timeline();
const scene: Scene = new Scene(inspect);
const learn = new LearnPanel((p) => { scene.select(p); for (const [id, b] of Object.entries(legend)) b.setAttribute('aria-pressed', String(id === p)); });
const model = new LifetimePanel();
const card = new InfoCard(closeCard);
/** True when opening a card paused the playback, so closing it resumes. */
let pausedByCard = false;
const sidebar = new Sidebar(), menu = new Menu(), search = searchBox();
const shift = new Shift(() => exercises.finish('a-shift-in-the-soc'));
const exercises = practice({ 'a-shift-in-the-soc': shift });
const pages: Record<Exclude<Section, 'learn'>, Page> = { practice: exercises, blueprints: blueprints(), cheatsheets: cheatsheets() };
let section: Section = 'learn';
/** Where the viewer was in the lessons, for the Learn button. */
let learnAt = '#/journey/1';
const journey = new JourneyView((i) => show('journey', i), () => comics.open(0), (i) => sidebar.finish('journey', i));
const comics = new ComicView({ open: (c, p) => show('comic', c, true, p), before: () => journey.open(STOPS.length - 1), after: () => go(0), finish: (c) => sidebar.finish('comic', c) });
const start = new StartScreen(credit('start-credit'), {
  page: (n) => { document.title = 'Rail Fleet Security Lab'; history.replaceState(null, '', `#/start/${n + 1}`); course.inert = true; },
  leave: (to) => { if (to === 'lab') go(0); else journey.open(0); },
});
let index = 0;
let rec: Recording = RECORDINGS['offline-strict'];
let stops: { t: number; moment: Moment }[] = [];
let stopAtMoments = true;
/** True when the viewer paused, so packets freeze where they are. */
let frozen = false;

const btn = (text: string, label: string, on: () => void, cls = ''): HTMLButtonElement => {
  const b = h('button', { type: 'button', 'aria-label': label, class: cls }, text);
  b.addEventListener('click', on);
  return b;
};

const evidence = h('p', { class: 'evidence' });
const readout = (label: string) => { const v = h('strong'); return { v, el: h('div', { class: 'readout' }, h('span', {}, label), v) }; };
const rOnline = readout('Trains online');
const rLeft = readout('Train 02 certificate');
const rVisits = readout('Depot visits');

for (const id of ['message', 'certificate', 'depot'] as const) {
  legend[id] = btn(PARTS[id].name, `Explain ${PARTS[id].name.toLowerCase()}`, () => inspect(id, legend[id]!), `key-${id}`);
}
const key = h('div', { class: 'legend' }, h('span', {}, 'Select any object to learn about it'), ...Object.values(legend));
const readouts = h('div', { class: 'readouts' }, rOnline.el, rLeft.el, rVisits.el, key);

const play = btn('', 'Play or pause', togglePlay, 'primary play');
const bigPlay = btn('▶ Paused. Select to continue', 'Continue playing', togglePlay, 'big-play');
const keyToggle = h('input', { type: 'checkbox' });
keyToggle.checked = true;
keyToggle.addEventListener('change', () => { stopAtMoments = keyToggle.checked; });

const noteTitle = h('h3');
const noteText = h('p');
const noteCount = h('span', { class: 'hint' });
const noteGo = btn('Continue', 'Continue playing', togglePlay, 'primary');
const note = h('div', { class: 'note', role: 'status' }, noteTitle, noteText, h('div', { class: 'note-row' }, noteCount, noteGo));
const speed = btn('1×', 'Playback speed', () => {
  tl.speed = SPEEDS[(SPEEDS.indexOf(tl.speed) + 1) % SPEEDS.length]!;
  speed.textContent = `${tl.speed}×`;
});
const scrub = h('input', { type: 'range', min: 0, max: 1000, step: 1, 'aria-label': 'Position in this step' });
scrub.addEventListener('input', () => { dropCard(); scene.clear(); note.hidden = true; frozen = false; tl.seek(tl.from + ((tl.to - tl.from) * Number(scrub.value)) / 1000); });
const now = h('span', { class: 'now' });
const keyLabel = h('label', { class: 'key', title: 'Stop and explain when something important happens' }, keyToggle, 'Stop to explain');
const transport = h('div', { class: 'transport' }, play, btn('↺', 'Replay this step', replay), scrub, now, speed, keyLabel);

const tagEl = h('span', { class: 'tag-chip' });
const count = h('span', { class: 'count' });
const title = h('h2');
const body = h('div', { class: 'body' });
const repeats = h('p', { class: 'repeats' }, '↻ This scene repeats until you select Next.');
const back = btn('Back', 'Previous step', () => go(index - 1));
const next = btn('', 'Next step', advance, 'primary');

const stage = h('div', { class: 'stage' });
const view = h('div', { class: 'view' }, scene.svg, note, bigPlay, card.el);
const subtitle = h('p', { class: 'lesson' });

const lab = h('main', {},
    h('div', { class: 'left' }, stage),
    h('aside', {}, h('section', { class: 'guide', 'aria-live': 'polite' }, h('div', { class: 'meta' }, count, tagEl), title, body, h('div', { class: 'move' }, back, next), repeats), learn.el));
const course = h('div', { class: 'course' },
  h('header', {}, sidebar.menu, h('h1', {}, h('a', { href: '#/start/1', title: 'Back to the start screen' }, 'Rail Fleet Security Lab')), menu.el, subtitle, evidence, h('div', { class: 'tools' }, search.button, themeButton())),
  h('div', { class: 'shell' }, sidebar.el, sidebar.shade, journey.el, comics.el, lab, ...Object.values(pages).map((p) => p.el)),
  credit('page-credit'));
document.querySelector('#app')!.append(course, start.el);


function step(): Step { return STEPS[index]!; }

/** Show one of the four sections. The lessons choose their own page in show(). */
function enter(to: Section): void {
  if (section !== to) scrollTo(0, 0);
  section = to;
  menu.show(to);
  sidebar.use(to === 'learn');
  subtitle.hidden = to !== 'learn';
  for (const [id, p] of Object.entries(pages)) p.el.hidden = id !== to;
  if (to === 'learn') return;
  start.close();
  course.inert = false;
  dropCard();
  tl.playing = false;
  journey.el.hidden = comics.el.hidden = lab.hidden = evidence.hidden = true;
}

/** Switch between the journey, the comics and the lab. */
function show(which: Where, i: number, updateHash = true, page = 0): void {
  enter('learn');
  start.close();
  course.inert = false;
  journey.el.hidden = which !== 'journey';
  comics.el.hidden = which !== 'comic';
  lab.hidden = which !== 'offline';
  if (which !== 'offline') {
    dropCard();
    tl.playing = false;
    evidence.hidden = true;
    document.title = `${which === 'journey' ? STOPS[i]!.title : COMICS[i]!.name} · Rail Fleet Security Lab`;
  }
  setText(subtitle, which === 'journey' ? (i < JOURNEY.length ? 'A journey from Birmingham New Street' : 'Behind the train') : which === 'comic' ? 'Two short stories' : TITLE);
  sidebar.show(which, i);
  learnAt = `#/${which}/${i + 1}${page ? `/${page + 1}` : ''}`;
  if (updateHash) history.replaceState(null, '', learnAt);
}

/** Open the card for an object, and hold playback while it is being read. */
function inspect(id: PartId, from: Element): void {
  if (tl.playing) { tl.playing = false; frozen = true; pausedByCard = true; }
  learn.pick(id);
  view.classList.add('has-card');
  card.open(id, from, stateAt(rec, tl.t));
  render();
}

function dropCard(): void {
  card.close();
  view.classList.remove('has-card');
  pausedByCard = false;
}

function closeCard(): void {
  const resume = pausedByCard;
  dropCard();
  if (resume) { tl.playing = true; frozen = false; }
  render();
}

function go(i: number, updateHash = true): void {
  dropCard();
  index = Math.min(STEPS.length - 1, Math.max(0, i));
  const st = step();
  show('offline', index, updateHash);
  document.title = `${st.title} · Rail Fleet Security Lab`;

  scene.clear();
  note.hidden = true;
  frozen = false;
  stops = [];
  if (st.clip) {
    rec = RECORDINGS[st.clip.run];
    stops = momentTimes(TEACH[index]!.moments, rec.events, st.clip.from, st.clip.to);
    tl.load(st.clip.from, st.clip.to, st.clip.play, stops.map((x) => x.t));
    if (reducedMotion() || !st.clip.play) tl.seek(st.clip.to);
    else tl.playing = true;
    tl.repeat = Boolean(st.clip.play) && !reducedMotion();
  } else tl.load(0, 0, 0);
  scene.focus(st.focus);

  stage.replaceChildren(...(st.model ? [model.el] : [readouts, view, transport]));
  transport.hidden = !st.clip?.play;
  keyLabel.hidden = !stops.length;
  repeats.hidden = !st.clip?.play || reducedMotion();
  next.classList.remove('ready');
  learn.load(index, !st.model);

  const real = Boolean(st.clip) && rec.run.evidence === 'recorded';
  evidence.className = `evidence ${real ? 'real' : ''}`;
  setText(evidence, st.model ? 'Calculated from the lifetime rule' : real ? `Recorded in the lab, ${rec.run.recorded_at}` : '');
  evidence.hidden = !evidence.textContent;

  setText(count, `Step ${index + 1} of ${STEPS.length}`);
  setText(tagEl, st.tag);
  tagEl.dataset.tag = st.tag;
  setText(title, st.title);
  body.replaceChildren(...st.body.map((p) => h('p', {}, p)));
  if (st.needsAuthor) body.append(h('p', { class: 'todo' }, 'Recommendation not written yet.'));
  body.scrollTop = 0;
  if (!reducedMotion()) for (const el of [title, body]) el.animate([{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });

  back.disabled = index === 0;
  setText(next, STEPS[index + 1] ? `Next: ${STEPS[index + 1]!.short}` : 'Go to Practice');
  render();
}

/** Moving on counts as finishing the step. */
function advance(): void {
  sidebar.finish('offline', index);
  if (index < STEPS.length - 1) go(index + 1); else location.hash = '#/practice';
}

function replay(): void { dropCard(); scene.clear(); note.hidden = true; frozen = false; tl.replay(); }

function togglePlay(): void {
  dropCard();
  const wasPlaying = tl.playing;
  tl.toggle();
  frozen = wasPlaying;
  note.hidden = true;
  if (!wasPlaying && tl.t === tl.from) scene.clear();
  render();
}

function showMoment(t: number): void {
  const n = stops.findIndex((x) => x.t === t);
  const m = stops[n]?.moment;
  if (!m) return;
  setText(noteTitle, m.title);
  setText(noteText, m.text);
  setText(noteCount, `Key moment ${n + 1} of ${stops.length}`);
  // Later laps show the note as a caption and keep moving.
  noteGo.hidden = tl.playing;
  note.hidden = false;
}

function put(r: { v: HTMLElement; el: HTMLElement }, text: string, tone: string, flash = true): void {
  r.el.dataset.tone = tone;
  if (setText(r.v, text) && flash && !reducedMotion()) r.v.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 250 });
}

function render(): void {
  if (!step().clip) return;
  const f = stateAt(rec, tl.t);
  scene.update(f);
  put(rOnline, `${f.online} of ${f.trains.length}`, f.online === f.trains.length ? 'good' : 'warn');
  const watched = f.trains.find((x) => x.name === WATCHED);
  const left = watched && timeLeft(watched, f.t);
  put(rLeft, left === undefined ? 'none yet' : left > 0 ? `${clock(left)} left` : 'expired', left === undefined ? 'idle' : left <= 0 ? 'bad' : left < 100 ? 'warn' : 'good', false);
  put(rVisits, String(f.visits), f.visits ? 'warn' : 'idle');

  setText(play, tl.playing ? '❚❚ Pause' : '▶ Play');
  setText(now, clock(tl.t));
  const span = tl.to - tl.from;
  if (document.activeElement !== scrub || tl.playing) scrub.value = String(span ? ((tl.t - tl.from) / span) * 1000 : 0);

  bigPlay.hidden = !frozen;
  learn.update(f, rec.events, rec.run.evidence === 'recorded');
  if (card.isOpen) card.update(f);
}

let last = performance.now();
function loop(ms: number): void {
  // Cap the gap so a hidden tab does not jump ahead when it comes back.
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = ms;
  requestAnimationFrame(loop);
  if (start.isOpen) return;
  if (section !== 'learn') { pages[section].frame?.(dt); return; }
  if (!journey.el.hidden) return journey.frame(dt);
  if (!comics.el.hidden) return comics.frame(dt);
  const wasPlaying = tl.playing;
  tl.holdEnd = learn.reading;
  const { before: a, after: b, stop, restarted } = tl.tick(dt, stopAtMoments);
  if (restarted) { scene.clear(); note.hidden = true; next.classList.add('ready'); sidebar.finish('offline', index); }
  if (wasPlaying && step().clip && (restarted || a !== b)) {
    for (const e of rec.events) if ((e.t > a || (a === tl.from && e.t === a)) && e.t <= b) scene.show(e);
  }
  if (stop !== undefined) showMoment(stop);
  if (wasPlaying || a !== b) render();
  scene.frame(dt, frozen);
}

addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !start.isOpen) { e.preventDefault(); search.open(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (start.isOpen) { start.key(e); return; }
  if (e.key === 'Escape' && card.isOpen) return closeCard();
  if (e.key === 'Escape' && sidebar.isDrawerOpen) return sidebar.closeDrawer();
  const on = e.target instanceof Element ? e.target : document.body;
  const slider = on.matches('input');
  if (on.matches('input:not([type=checkbox], .transport input), [role=tab], [role=region]')) return;
  if (e.key === '/') { e.preventDefault(); search.open(); return; }
  if (section !== 'learn') { if (e.key !== ' ' || !on.matches('button, a, input')) pages[section].key?.(e); return; }
  const story = !journey.el.hidden ? journey : !comics.el.hidden ? comics : undefined;
  if (story) {
    if (e.key === 'ArrowRight') story.step(1);
    else if (e.key === 'ArrowLeft') story.step(-1);
    else if (e.key.toLowerCase() === 'r') story.replay();
    else if (e.key === ' ' && !on.matches('button, summary, a, input')) { e.preventDefault(); story.toggle(); }
    return;
  }
  if (e.key === 'ArrowRight' && !slider) advance();
  else if (e.key === 'ArrowLeft' && !slider) go(index - 1);
  else if (e.key.toLowerCase() === 'r' && step().clip?.play) replay();
  else if (e.key === ' ' && !on.matches('button, [role=button], input[type=checkbox]') && step().clip?.play) { e.preventDefault(); play.click(); }
});
scrub.addEventListener('input', render);

function route(): void {
  const [name = '', ...path] = location.hash.replace(/^#\//, '').split('/'), i = (Number(path[0]) || 1) - 1;
  if (name in pages) {
    const to = name as Exclude<Section, 'learn'>;
    enter(to);
    document.title = `${pages[to].open(path)} · Rail Fleet Security Lab`;
  } else if (name === 'learn') location.replace(learnAt);
  else if (name === 'offline') go(i, false);
  else if (name === 'comic') comics.open(i, (Number(path[1]) || 1) - 1);
  else if (name === 'journey') journey.open(i, { mode: path[1], step: Number(path[2]) || 1 });
  else { if (journey.el.hidden && comics.el.hidden && lab.hidden) journey.open(0); start.open(i === 1 ? 1 : 0); }
}
addEventListener('hashchange', route);
route();
requestAnimationFrame(loop);
