// The course contents shown in the sidebar. Plain data, so tests can check it.
export type Where = 'journey' | 'comic' | 'offline';
/** `at` counts from 0 within the journey, the comics or the lab. */
export interface Lesson { where: Where; at: number; name: string }
export interface Folder { name: string; colour: string; lessons: Lesson[] }

const run = (where: Where, from: number, ...names: string[]): Lesson[] => names.map((name, n) => ({ where, at: from + n, name }));

export const COURSE: Folder[] = [
  { name: 'The Station', colour: '#d2a866', lessons: run('journey', 0, 'Buying a Ticket', 'Station Wi-Fi', 'The Ticket Gate') },
  { name: 'The Train', colour: '#7a68cf', lessons: run('journey', 3, 'Proving Identity', 'The Certificate', 'The Doors', 'On Board') },
  { name: 'Control Room', colour: '#3fa556', lessons: run('journey', 7, 'Into the Tunnel', 'The SOC') },
  { name: 'The Human Side', colour: '#2f86d0', lessons: run('journey', 9, 'The Research', 'Practising Safely') },
  { name: 'Behind the Train', colour: '#8a6d4f', lessons: run('journey', 11, 'Why Now', 'Old and New', 'The Equipment', 'The Safety Wall', 'A Real Lockout') },
  { name: 'The Comics', colour: '#c9568f', lessons: run('comic', 0, 'One Click', 'Ghost Tracks') },
  { name: 'Lab: The Fleet', colour: '#2b9c8c', lessons: run('offline', 0, 'Three Identities', 'Renewal') },
  { name: 'Lab: The Problem', colour: '#d6483f', lessons: run('offline', 2, 'Losing Signal', 'Locked Out') },
  { name: 'Lab: The Choices', colour: '#e5824a', lessons: run('offline', 4, 'Strict Renewal', 'Lenient Renewal', 'The Cost') },
  { name: 'Lab: The Answer', colour: '#dca431', lessons: run('offline', 7, 'Sizing the Lifetime', 'Your Own Fleet') },
];

export const LESSONS: Lesson[] = COURSE.flatMap((f) => f.lessons);
export const keyOf = (x: { where: Where; at: number }): string => `${x.where}/${x.at + 1}`;

/** The first lesson not finished yet, or undefined when all are done. */
export const nextUnfinished = (done: ReadonlySet<string>): Lesson | undefined => LESSONS.find((x) => !done.has(keyOf(x)));

/** Read saved progress, ignoring anything that is not a current lesson. */
export function readProgress(saved: string | null): Set<string> {
  const known = new Set(LESSONS.map(keyOf));
  try {
    const list: unknown = JSON.parse(saved ?? '[]');
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string' && known.has(x)) : []);
  } catch { return new Set(); }
}
