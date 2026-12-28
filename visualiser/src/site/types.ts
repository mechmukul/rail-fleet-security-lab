// The shape of everything in Practice, Blueprints and Cheatsheets. Content files hold plain data in these shapes.
import type { Hue, IconName } from './icons';

/** A lesson step, written "Lesson name/version/step", for example "The Certificate/incident/2". Comics are "One Click/page/3", and a lab lesson is only its name. */
export type Ref = string;
export type Tone = '' | 'good' | 'warn' | 'bad';
export type Readout = [label: string, value: string, tone?: Tone];

export type Kind = 'train' | 'fleet' | 'depot' | 'server' | 'computer' | 'safe' | 'store' | 'gate' | 'soc' | 'bench' | 'list' | 'person' | 'rogue' | 'certificate' | 'camera' | 'phone' | 'authority' | 'mast' | 'doors' | 'laptop' | 'key' | 'question';
export interface Node { id: string; kind: Kind; x: number; y: number; label: string; sub?: string; tone?: Tone; /** Out of contact. */ away?: boolean; size?: number }
export interface Link { from: string; to: string; carry?: 'letter' | 'certificate' | 'bad'; cut?: boolean; /** Drawn, but nothing travels. */ quiet?: boolean }
export interface Zone { x: number; y: number; w: number; h: number; label: string; tone?: Tone }
export interface Scene { alt: string; nodes: Node[]; links?: Link[]; zones?: Zone[] }

interface Exercise { id: string; title: string; blurb: string; /** The lesson that teaches it. */ from: Ref; level: 'Easy' | 'Medium' }
export type Verdict = 'best' | 'partly' | 'no';
export interface Fix { text: string; result: Verdict; head: string; why: string; scene: Scene; readouts: Readout[] }
export interface Incident extends Exercise { kind: 'incident'; story: string[]; question: string; scene: Scene; readouts: Readout[]; fixes: Fix[] }
export interface Spot extends Exercise { kind: 'spot'; story: string[]; question: string; scene: Scene; targets: string[]; about: Record<string, string>; done: string }
export interface Sum { text: string; unit: string; answer: number | string; options?: string[]; how: string }
export interface Sums extends Exercise { kind: 'sums'; rounds: number; make: (random: () => number, round: number) => Sum }
export interface Question { q: string; options: [text: string, why: string][]; /** Which option is right, from 0. */ right: number; see: Ref }
export interface Quick extends Exercise { kind: 'quick'; questions: Question[] }
/** Opens its own page, built by the project. */
export interface Free extends Exercise { kind: 'free' }
export type Practice = Incident | Spot | Sums | Quick | Free;

export interface Part { node?: string; name: string; text: string; see?: Ref }
export interface Stage { at: string; title: string; text: string[]; scene: Scene; readouts: Readout[]; run: Part[]; notYet: [name: string, why: string][]; moveOn?: string }
export interface Blueprint { id: string; title: string; blurb: string; icon: IconName; hue: Hue; tags: string[]; unit: string; basis: string; sources: [name: string, href: string][]; stages: Stage[] }

/** Text between ** and ** is shown in bold. */
export interface Card { title: string; wide?: boolean; points?: string[]; rows?: [string, string][]; table?: { head: string[]; rows: string[][]; see?: Ref[][] }; warn?: string; see?: Ref[]; links?: [name: string, href: string][] }
export interface Sheet { id: string; title: string; blurb: string; icon: IconName; hue: Hue; /** Colour of the folder in the course, for sheets about one folder. */ folder?: string; flow: { title: string; note: string; steps: [string, string][] }; sections: { title: string; icon: IconName; hue: Hue; lesson?: string; cards: Card[] }[] }
