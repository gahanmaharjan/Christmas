// Cozy instrumental Web Audio arrangement of "We Wish You a Merry Christmas"
// Soft music-box melody + warm mellow holiday chords, scheduled cleanly on AudioContext time.

type NoteEvent = {
  freq: number;
  beats: number;
  chord?: number[]; // optional accompaniment frequencies played at start of this event
};

// Frequencies (Hz) in G major (bright, warm, gentle range)
const N: Record<string, number> = {
  R: 0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  Gs4: 415.3,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
};

// Classic chords (soft warm lower-mid voicings)
const C_G = [N.G3, N.B3, N.D4];
const C_C = [N.G3, N.C4, N.E4];
const C_A7 = [N.A3, N.Cs4, N.E4];
const C_D7 = [N.A3, N.C4, N.Fs4];
const C_Em = [N.G3, N.B3, N.E4];
const C_Am = [N.A3, N.C4, N.E4];
const C_B7 = [N.B3, N.Fs4, N.A4];

// Complete "We Wish You a Merry Christmas" (3/4 waltz feel)
const MELODY: NoteEvent[] = [
  // Pickup: We
  {freq: N.D4, beats: 1},
  // Bar 1: wish you a
  {freq: N.G4, beats: 1, chord: C_G},
  {freq: N.G4, beats: 0.5},
  {freq: N.A4, beats: 0.5},
  {freq: N.G4, beats: 0.5},
  {freq: N.Fs4, beats: 0.5},
  // Bar 2: Mer-ry Christ-mas
  {freq: N.E4, beats: 1, chord: C_C},
  {freq: N.E4, beats: 1},
  {freq: N.E4, beats: 1},
  // Bar 3: we wish you a
  {freq: N.A4, beats: 1, chord: C_A7},
  {freq: N.A4, beats: 0.5},
  {freq: N.B4, beats: 0.5},
  {freq: N.A4, beats: 0.5},
  {freq: N.G4, beats: 0.5},
  // Bar 4: Mer-ry Christ-mas
  {freq: N.Fs4, beats: 1, chord: C_D7},
  {freq: N.D4, beats: 1},
  {freq: N.D4, beats: 1},
  // Bar 5: we wish you a
  {freq: N.B4, beats: 1, chord: C_G},
  {freq: N.B4, beats: 0.5},
  {freq: N.C5, beats: 0.5},
  {freq: N.B4, beats: 0.5},
  {freq: N.A4, beats: 0.5},
  // Bar 6: Mer-ry Christ-mas
  {freq: N.G4, beats: 1, chord: C_Em},
  {freq: N.E4, beats: 1},
  {freq: N.D4, beats: 0.5},
  {freq: N.D4, beats: 0.5},
  // Bar 7: and a hap-py New
  {freq: N.E4, beats: 1, chord: C_C},
  {freq: N.A4, beats: 1, chord: C_D7},
  {freq: N.Fs4, beats: 1},
  // Bar 8: Year!
  {freq: N.G4, beats: 2, chord: C_G},
  {freq: N.D4, beats: 1},

  // Bridge: Good tid-ings we
  {freq: N.G4, beats: 1, chord: C_G},
  {freq: N.G4, beats: 1},
  {freq: N.G4, beats: 1},
  // bring
  {freq: N.Fs4, beats: 2, chord: C_B7},
  {freq: N.Fs4, beats: 1},
  // to you and your
  {freq: N.G4, beats: 1, chord: C_Em},
  {freq: N.Fs4, beats: 1},
  {freq: N.E4, beats: 1},
  // kin!
  {freq: N.D4, beats: 2, chord: C_D7},
  {freq: N.A4, beats: 1},
  // We wish you a
  {freq: N.B4, beats: 1, chord: C_G},
  {freq: N.A4, beats: 1, chord: C_Am},
  {freq: N.G4, beats: 1, chord: C_G},
  // Mer-ry Christ-mas
  {freq: N.D5, beats: 1, chord: C_D7},
  {freq: N.D4, beats: 1},
  {freq: N.D4, beats: 0.5},
  {freq: N.D4, beats: 0.5},
  // and a hap-py New
  {freq: N.E4, beats: 1, chord: C_C},
  {freq: N.A4, beats: 1, chord: C_D7},
  {freq: N.Fs4, beats: 1},
  // Year! (rest gently before looping)
  {freq: N.G4, beats: 3, chord: C_G},
  {freq: N.R, beats: 1.5},
];

const BPM = 132;
const BEAT_SEC = 60 / BPM;

class ChristmasSongPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private noteIndex = 0;
  private nextNoteTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Autoplay may wait for next gesture.
      });
    }
    return this.ctx;
  }

  private scheduleMelodyNote(freq: number, startTime: number, durationSec: number): void {
    if (!this.ctx || !this.masterGain || freq <= 0) return;

    // Warm celesta / music-box fundamental
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.16, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.55, durationSec * 1.9));

    osc.connect(env);
    env.connect(this.masterGain);

    // Subtle bell overtone for festive sparkle
    const overtone = this.ctx.createOscillator();
    const overEnv = this.ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    overEnv.gain.setValueAtTime(0.0001, startTime);
    overEnv.gain.linearRampToValueAtTime(0.035, startTime + 0.012);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.32, durationSec * 0.9));

    overtone.connect(overEnv);
    overEnv.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + Math.max(0.65, durationSec * 2.0));
    overtone.stop(startTime + Math.max(0.38, durationSec * 1.0));
  }

  private scheduleChord(freqs: number[], startTime: number): void {
    if (!this.ctx || !this.masterGain) return;
    const duration = BEAT_SEC * 3.1;

    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(880, startTime);

      const peak = idx === 0 ? 0.048 : 0.032;
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(peak, startTime + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.1);
    });
  }

  private scheduler = (): void => {
    if (!this.isPlaying || !this.ctx) return;

    const lookAheadSec = 0.25;
    while (this.nextNoteTime < this.ctx.currentTime + lookAheadSec) {
      const event = MELODY[this.noteIndex];
      const dur = event.beats * BEAT_SEC;

      if (event.chord) {
        this.scheduleChord(event.chord, this.nextNoteTime);
      }
      if (event.freq > 0) {
        this.scheduleMelodyNote(event.freq, this.nextNoteTime, dur);
      }

      this.nextNoteTime += dur;
      this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    }

    this.timerId = window.setTimeout(this.scheduler, 60);
  };

  start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (this.isPlaying) return true;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.25);

    this.nextNoteTime = now + 0.06;
    this.scheduler();
    return true;
  }

  pause(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.2);
    }
  }

  reset(): void {
    this.pause();
    this.noteIndex = 0;
  }
}

export const christmasSong = new ChristmasSongPlayer();
