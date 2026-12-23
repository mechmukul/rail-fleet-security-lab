// Bundled into the build so the demo needs no network.
import { parseRecording, type Recording } from './events';
import short from './recordings/offline-short.jsonl?raw';
import strict from './recordings/offline-strict.jsonl?raw';
import lenient from './recordings/offline-lenient.jsonl?raw';

export type RunName = 'offline-short' | 'offline-strict' | 'offline-lenient';
export const RECORDINGS: Record<RunName, Recording> = {
  'offline-short': parseRecording(short, 'offline-short'),
  'offline-strict': parseRecording(strict, 'offline-strict'),
  'offline-lenient': parseRecording(lenient, 'offline-lenient'),
};
