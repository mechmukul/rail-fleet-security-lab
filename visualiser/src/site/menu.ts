// The four sections of the course, across the top of the page.
import { h } from '../dom';
import { icon, type IconName } from './icons';

export type Section = 'learn' | 'practice' | 'blueprints' | 'cheatsheets';
const SECTIONS: [Section, string, IconName][] = [['learn', 'Learn', 'learn'], ['practice', 'Practice', 'practice'], ['blueprints', 'Blueprints', 'blueprint'], ['cheatsheets', 'Cheatsheets', 'sheets']];

export class Menu {
  private readonly links = new Map(SECTIONS.map(([id, name, mark]) => [id, h('a', { href: `#/${id}` }, icon(mark, 16), name)] as const));
  readonly el = h('nav', { class: 'top-menu', 'aria-label': 'Sections' }, ...this.links.values());
  show(at: Section): void { for (const [id, a] of this.links) { if (id === at) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } }
}
