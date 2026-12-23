// Saved choices. Storage can be blocked, in which case they last until reload.
export function load(name: string): string | null {
  try { return localStorage.getItem(`rail-lab.${name}`); } catch { return null; }
}
export function save(name: string, value: string): void {
  try { localStorage.setItem(`rail-lab.${name}`, value); } catch { /* not saved */ }
}
