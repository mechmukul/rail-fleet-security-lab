// Turns "Lesson/version/step" into an address and a name.
import { COMICS } from '../comic/comics';
import { JOURNEY_STEPS } from '../journey/steps';
import { STOPS } from '../journey/stops';
import { STEPS } from '../lessons/offline';
import { keyOf, LESSONS } from '../nav/course';
import type { Hit } from '../site/search';
import type { Ref } from '../site/types';

const lesson = (name: string) => LESSONS.find((x) => x.name === name);
export const lessonHref = (name: string): string => { const x = lesson(name); return x ? `#/${keyOf(x)}` : '#/learn'; };
export function lessonLink(ref: Ref): { href: string; name: string; step: string } {
  const [name = '', mode = '', step = ''] = ref.split('/'), where = lesson(name)?.where, href = lessonHref(name);
  return where === 'journey' && step ? { href: `${href}/${mode}/${step}`, name, step: `step ${step}` } : where === 'comic' && step ? { href: `${href}/${step}`, name, step: `page ${step}` } : { href, name, step: '' };
}
export function refExists(ref: Ref): boolean {
  const [name = '', mode, step] = ref.split('/'), x = lesson(name);
  if (x?.where === 'journey') return Boolean(JOURNEY_STEPS[`${STOPS[x.at]!.id}/${mode}`]?.[Number(step) - 1]);
  return x?.where === 'comic' ? mode === 'page' && Boolean(COMICS[x.at]!.pages[Number(step) - 1]) : Boolean(x) && mode === undefined;
}
export const lessonEntries = (): Hit[] => LESSONS.flatMap((x): Hit[] => {
  if (x.where === 'offline') { const y = STEPS[x.at]!; return [{ kind: 'Lab', title: `${x.name}: ${y.title}`, text: y.body.join(' '), href: `#/${keyOf(x)}` }]; }
  if (x.where === 'comic') return COMICS[x.at]!.pages.map((p, i) => ({ kind: 'Comic', title: `${x.name}: ${p.title}`, text: COMICS[x.at]!.name, href: `#/${keyOf(x)}/${i + 1}` }));
  return STOPS[x.at]!.modes.flatMap((m) => JOURNEY_STEPS[`${STOPS[x.at]!.id}/${m.id}`]!.map(([, title, what, why], i) => ({ kind: 'Lesson', title: `${x.name}: ${title}`, text: `${what} ${why}`, href: `#/${keyOf(x)}/${m.id}/${i + 1}` })));
});
