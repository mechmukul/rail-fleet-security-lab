// Pieces shared by the pages: headings, tiles, bold text and links to lesson steps.
import { h } from '../dom';
import { lessonLink } from '../content/refs';
import { icon, tileIcon, type Hue, type IconName } from './icons';
import type { Ref } from './types';

/** Turns **words** into bold words. Everything stays plain text, never markup. */
export const rich = (text: string): (Node | string)[] => text.split('**').map((x, i) => (i % 2 ? h('strong', {}, x) : x));

/** A small button that opens the lesson step a card is about. */
export function see(ref: Ref, long = false): HTMLAnchorElement {
  const { href, name, step } = lessonLink(ref);
  return h('a', { class: 'see', href, title: `Open ${name}${step && `, ${step}`}` }, icon('play', 11), long || !step ? `${name}${step && ` · ${step}`}` : step);
}
export const seeRow = (refs: Ref[], long = false): HTMLElement => h('p', { class: 'see-row' }, 'See it', ...refs.map((r) => see(r, long)));

export const pageHead = (section: string, title: string, blurb: string, ...side: HTMLElement[]): HTMLElement =>
  h('div', { class: 'page-head' }, h('div', {}, h('p', { class: 'crumb' }, section), h('h2', {}, title), h('p', { class: 'lead' }, blurb)), ...side);
/** The heading of one item, with a way back to its section. */
export const itemHead = (section: string, href: string, group: string, title: string, mark: Element, ...side: HTMLElement[]): HTMLElement =>
  h('div', { class: 'item-head' }, h('div', {}, h('p', { class: 'crumb' }, h('a', { href }, icon('back', 14), section), group ? ` / ${group}` : ''), h('h2', {}, mark, title)), h('div', { class: 'tags' }, ...side));
export const tag = (text: string, hue: Hue = 'amber'): HTMLElement => h('span', { class: `tag-pill hue-${hue}` }, text);
export const groupHead = (name: string, note: string, mark: IconName, hue: Hue): HTMLElement => h('h3', { class: 'group-head' }, tileIcon(mark, hue), name, h('small', {}, note));

export function tile(href: string, top: (Node | string)[], title: string, blurb: string, foot: (Node | string)[]): HTMLAnchorElement {
  return h('a', { class: 'tile', href }, ...(top.length ? [h('span', { class: 'tile-top' }, ...top)] : []), h('strong', {}, title), h('span', { class: 'tile-blurb' }, blurb), h('span', { class: 'tile-foot' }, ...foot, icon('go', 16)));
}
/** What every section page can do. */
export interface Page { el: HTMLElement; /** Show an address below this section. Returns the title for the browser tab. */ open: (path: string[]) => string; frame?: (dt: number) => void; key?: (e: KeyboardEvent) => void }
