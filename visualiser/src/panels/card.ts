// The information card that opens beside an object when it is selected.
import { h, setText } from '../dom';
import { PARTS, type PartId } from '../lessons/teach';
import type { Fleet } from '../state';
import { describeNow } from './learn';

export class InfoCard {
  readonly el = h('div', { class: 'card', role: 'dialog', tabindex: -1 });
  private readonly live = h('dd');
  private part?: PartId;
  private opener?: Element;

  constructor(private readonly onClose: () => void) {
    this.el.hidden = true;
    this.el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.onClose(); } });
  }

  get isOpen(): boolean { return !this.el.hidden; }

  open(part: PartId, from: Element, fleet: Fleet): void {
    const p = PARTS[part];
    this.part = part;
    this.opener = from;
    const close = h('button', { type: 'button', class: 'card-close', 'aria-label': 'Close' }, '✕');
    close.addEventListener('click', () => this.onClose());
    this.el.setAttribute('aria-label', p.name);
    this.el.replaceChildren(close, h('h3', {}, p.name), h('p', {}, p.what),
      h('dl', {}, h('dt', {}, 'Think of it as'), h('dd', {}, p.like), h('dt', {}, 'Right now'), this.live, h('dt', {}, 'If it goes wrong'), h('dd', {}, p.lost)));
    this.update(fleet);
    this.el.hidden = false;
    this.place(from);
    this.el.focus({ preventScroll: true });
  }

  update(fleet: Fleet): void { if (this.part) setText(this.live, describeNow(this.part, fleet)); }

  close(): void {
    if (this.el.hidden) return;
    const hadFocus = this.el.contains(document.activeElement);
    this.el.hidden = true;
    if (hadFocus && this.opener instanceof SVGElement && this.opener.isConnected) this.opener.focus({ preventScroll: true });
    else if (hadFocus && this.opener instanceof HTMLElement) this.opener.focus({ preventScroll: true });
  }

  /** Beside the object, on whichever side has room, and always inside the picture. */
  private place(from: Element): void {
    const box = this.el.parentElement!.getBoundingClientRect();
    const at = from.getBoundingClientRect();
    const w = this.el.offsetWidth;
    const hgt = this.el.offsetHeight;
    const right = at.right - box.left + 12;
    const left = at.left - box.left - w - 12;
    const x = right + w <= box.width - 8 ? right : left >= 8 ? left : box.width - w - 8;
    const y = at.top - box.top + at.height / 2 - hgt / 2;
    this.el.style.left = `${Math.max(8, x)}px`;
    this.el.style.top = `${Math.max(8, Math.min(box.height - hgt - 8, y))}px`;
  }
}
