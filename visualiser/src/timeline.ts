// Playback clock for one step of the story. It knows nothing about trains.
/** Seconds to rest on the final picture before the clip repeats. */
export const END_PAUSE = 2.5;

export class Timeline {
  t = 0;
  from = 0;
  to = 0;
  playing = false;
  speed = 1;
  /** Play the clip again and again until told otherwise. */
  repeat = false;
  /** Rest on the final picture for as long as this is set. */
  holdEnd = false;
  /** How many times the clip has started again. */
  laps = 0;
  private waited = 0;
  private rate = 1;
  private stops: number[] = [];

  /** Show the lab time range from..to over playSeconds of real time. */
  load(from: number, to: number, playSeconds: number, stops: number[] = []): void {
    this.from = from;
    this.to = to;
    this.t = from;
    this.rate = playSeconds > 0 ? (to - from) / playSeconds : 0;
    this.stops = [...stops].sort((a, b) => a - b);
    this.playing = false;
    this.laps = 0;
    this.waited = 0;
  }

  /**
   * Advance by real seconds. Returns the lab time range covered, the key moment
   * reached if any, and whether the clip just went back to its start.
   */
  tick(realSeconds: number, useStops = false): { before: number; after: number; stop?: number; restarted?: boolean } {
    const before = this.t;
    if (!this.playing) return { before, after: before };
    if (before >= this.to) {
      if (!this.repeat) { this.playing = false; return { before, after: before }; }
      if (!this.holdEnd) this.waited += realSeconds * this.speed;
      if (this.waited < END_PAUSE) return { before, after: before };
      this.waited = 0;
      this.laps++;
      this.t = this.from;
      return { before: this.from, after: this.from, restarted: true };
    }
    let after = Math.min(this.to, before + realSeconds * this.rate * this.speed);
    const stop = this.stops.find((s) => s > before && s <= after);
    if (stop !== undefined) after = stop;
    this.t = after;
    // Key moments halt only the first time round. After that they pass as captions.
    if (stop !== undefined && useStops && this.laps === 0) this.playing = false;
    else if (after >= this.to && !this.repeat) this.playing = false;
    return { before, after, stop };
  }

  toggle(): void {
    if (!this.playing && this.t >= this.to) { this.t = this.from; this.waited = 0; }
    this.playing = !this.playing;
  }

  replay(): void { this.t = this.from; this.playing = true; this.laps = 0; this.waited = 0; }

  seek(t: number): void {
    this.t = Math.min(this.to, Math.max(this.from, t));
    this.playing = false;
  }
}
