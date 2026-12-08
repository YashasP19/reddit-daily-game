/**
 * Tiny synthesized sound effects (Web Audio, no files). Browsers only allow audio
 * after a user gesture, so everything is triggered from taps/clicks.
 */

type Ctx = AudioContext;

let ctx: Ctx | null = null;
let muted = false;

try {
  muted = localStorage.getItem('po-muted') === '1';
} catch {
  // storage can be unavailable inside the Reddit frame; default to sound on
}

const getCtx = (): Ctx | null => {
  if (muted) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
};

const tone = (
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = 'sine',
  gain = 0.08,
  slideTo?: number
) => {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
};

export const isMuted = (): boolean => muted;

export const setMuted = (value: boolean): void => {
  muted = value;
  try {
    localStorage.setItem('po-muted', value ? '1' : '0');
  } catch {
    // ignore
  }
};

/** A card moved. */
export const tick = (): void => tone(520, 0, 0.05, 'triangle', 0.05);

/** Guess locked in. */
export const lock = (): void => {
  tone(220, 0, 0.09, 'square', 0.04, 160);
  tone(330, 0.07, 0.09, 'square', 0.04);
};

/** After a guess: rising chirps, one per correct slot. */
export const chirps = (correct: number): void => {
  if (correct === 0) {
    tone(200, 0.12, 0.2, 'sawtooth', 0.04, 140);
    return;
  }
  for (let i = 0; i < correct; i++) {
    tone(440 * 2 ** (i / 6), 0.12 + i * 0.08, 0.12, 'triangle', 0.07);
  }
};

export const win = (): void => {
  [523, 659, 784, 1047].forEach((f, i) =>
    tone(f, 0.15 + i * 0.12, 0.22, 'triangle', 0.09)
  );
  tone(1047, 0.7, 0.5, 'sine', 0.06);
};

export const lose = (): void => {
  [392, 330, 262].forEach((f, i) =>
    tone(f, 0.15 + i * 0.2, 0.3, 'sawtooth', 0.045, f * 0.93)
  );
};

/** Tapping the hen. */
export const cluck = (): void => {
  tone(700, 0, 0.07, 'square', 0.05, 380);
  tone(640, 0.09, 0.07, 'square', 0.05, 340);
  tone(760, 0.2, 0.1, 'square', 0.05, 420);
};
