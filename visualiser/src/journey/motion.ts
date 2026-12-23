// Small timing helpers. Every intro picture is a pure function of time, so it
// can pause, loop, jump and show a still version without extra code.
export const clamp = (k: number): number => Math.min(1, Math.max(0, k));
/** 0 before a, 1 after b, smooth in between. */
export const span = (t: number, a: number, b: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** Fades in at a, stays, and fades out before b. */
export const during = (t: number, a: number, b: number, fade = 0.25): number => Math.min(span(t, a, a + fade), 1 - span(t, b - fade, b));

/** Place a drawing. Fully faded drawings stop catching clicks. */
export function put(el: SVGElement, x: number, y: number, scale = 1, opacity = 1): void {
  el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`);
  fade(el, opacity);
}
export function fade(el: SVGElement, opacity: number): void {
  el.style.opacity = opacity.toFixed(3);
  el.style.visibility = opacity <= 0.001 ? 'hidden' : 'visible';
}
