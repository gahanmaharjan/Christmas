// Gentle Web Audio celesta / music-box chime synthesizer with zero external assets.

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay blocks until next gesture.
    });
  }
  return audioCtx;
}

function playBellTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  volume: number,
): void {
  const now = ctx.currentTime + startOffset;

  // Fundamental sine for warmth
  const mainOsc = ctx.createOscillator();
  const mainGain = ctx.createGain();
  mainOsc.type = 'sine';
  mainOsc.frequency.setValueAtTime(frequency, now);

  mainGain.gain.setValueAtTime(0.0001, now);
  mainGain.gain.linearRampToValueAtTime(volume, now + 0.02);
  mainGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  mainOsc.connect(mainGain);
  mainGain.connect(ctx.destination);

  // Subtle crystalline harmonic overtone
  const overtone = ctx.createOscillator();
  const overtoneGain = ctx.createGain();
  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(frequency * 2.0, now);

  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.linearRampToValueAtTime(volume * 0.16, now + 0.015);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

  overtone.connect(overtoneGain);
  overtoneGain.connect(ctx.destination);

  mainOsc.start(now);
  overtone.start(now);
  mainOsc.stop(now + duration + 0.05);
  overtone.stop(now + duration * 0.5 + 0.05);
}

// Warm major-9th ascending holiday melody progression across the 6 notes
const NOTE_CHORDS: number[][] = [
  [523.25, 659.25], // C5, E5
  [587.33, 739.99], // D5, F#5
  [659.25, 783.99], // E5, G5
  [698.46, 880.0], // F5, A5
  [783.99, 987.77], // G5, B5
  [880.0, 1174.66], // A5, D6
];

export function playNoteChime(index: number, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const chord = NOTE_CHORDS[index % NOTE_CHORDS.length];
  playBellTone(ctx, chord[0], 0, 1.9, 0.07);
  playBellTone(ctx, chord[1], 0.09, 2.2, 0.05);
  playBellTone(ctx, chord[0] * 2, 0.18, 1.4, 0.025);
}

export function playFinaleChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  // Shimmering Cmaj9 cascading music-box arpeggio
  const arp = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98];
  arp.forEach((freq, i) => {
    playBellTone(ctx, freq, i * 0.11, 2.8 + i * 0.12, 0.058 - i * 0.004);
  });
}

export function playSparkleTap(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  playBellTone(ctx, 1046.5, 0, 0.65, 0.032);
}
