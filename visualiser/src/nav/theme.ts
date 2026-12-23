// Light and dark modes. index.html sets the first one before the page is drawn.
import { h } from '../dom';
import { save } from './store';

type Theme = 'light' | 'dark';
const current = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function themeButton(): HTMLButtonElement {
  const b = h('button', { type: 'button', class: 'theme' });
  const label = (): void => {
    const other = current() === 'light' ? 'dark' : 'light';
    b.textContent = other === 'dark' ? '☾ Dark' : '☀ Light';
    b.setAttribute('aria-label', `Switch to ${other} mode`);
  };
  b.addEventListener('click', () => {
    const to: Theme = current() === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = to;
    save('theme', to);
    label();
  });
  label();
  return b;
}
