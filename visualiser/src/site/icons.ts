// Small line icons from Lucide (ISC licence, see public/icons-licence.txt).
import { ArrowLeft, ArrowRight, Ban, BookOpen, Bug, Check, Clock, FileText, Hash, House, KeyRound, LayoutGrid, ListChecks, Map, MessagesSquare, Package, Pause, Play, Radio, RotateCcw, Search, ShieldCheck, Siren, SlidersHorizontal, Sigma, Split, Target, TrainFront, TriangleAlert, Undo2, Wrench } from 'lucide';
import { s } from '../dom';

const ICONS = {
  back: ArrowLeft, go: ArrowRight, ban: Ban, learn: BookOpen, bug: Bug, check: Check, clock: Clock, file: FileText, number: Hash, home: House, key: KeyRound, sheets: LayoutGrid, quiz: ListChecks, blueprint: Map,
  talk: MessagesSquare, parcel: Package, pause: Pause, play: Play, signal: Radio, replay: RotateCcw, search: Search, shield: ShieldCheck, siren: Siren, sliders: SlidersHorizontal, sum: Sigma, split: Split, target: Target,
  train: TrainFront, warn: TriangleAlert, undo: Undo2, practice: Wrench,
};
export type IconName = keyof typeof ICONS;

export function icon(name: IconName, size = 18): SVGSVGElement {
  return s('svg', { class: 'icon', width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    ...ICONS[name].map(([tag, attrs]) => s(tag as 'path', attrs as Record<string, string>)));
}
/** An icon in a small coloured tile. */
export const tileIcon = (name: IconName, colour: Hue = 'blue'): SVGSVGElement => { const i = icon(name); i.classList.add('tile-icon', `hue-${colour}`); return i; };
export type Hue = 'blue' | 'green' | 'amber' | 'red' | 'violet';
