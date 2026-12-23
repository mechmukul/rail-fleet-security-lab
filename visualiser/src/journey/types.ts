import type { Ask } from '../panels/ask';

export type Level = 'info' | 'good' | 'warn' | 'bad';
/** A line on the SOC screen, shown from this second of the loop. */
export interface SocEvent { at: number; level: Level; from: string; text: string }
/** One way a stop can play out: a normal day or a "what if". */
export interface Mode {
  id: string;
  label: string;
  bad?: boolean;
  text: string;
  soc: SocEvent[];
  ask?: Ask;
  /** Where the event is real, or where the picture is simplified. */
  note?: string;
  sources?: { name: string; href: string }[];
}
export type Draw = (t: number) => void;
export interface Stop {
  id: string;
  short: string;
  title: string;
  seconds: number;
  alt: string;
  modes: Mode[];
  products?: ProductId[];
  /** Heading and hint for the side list, when it is not the SOC screen. */
  list?: [title: string, hint: string];
  build: (root: SVGGElement, mode: string) => Draw;
}
export type ProductId = 'dco' | 'asdo' | 'pteye' | 'cctv' | 'count' | 'eyebos';
