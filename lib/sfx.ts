// Tiny WebAudio synth. No audio files at all, so sound costs zero bytes of downloads.
// This module is only loaded (dynamic import) the first time a sound plays.

export type SoundName = 'blip' | 'shift' | 'cash' | 'radio' | 'light' | 'go' | 'click' | 'error';

let ctx: AudioContext | null = null;

function ac(): AudioContext {
  if (!ctx) {
    const C =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new C();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function out(c: AudioContext, gain: number, at: number, dur: number): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  g.connect(c.destination);
  return g;
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, delay = 0, freqEnd?: number) {
  const c = ac();
  const at = c.currentTime + delay;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, at + dur);
  o.connect(out(c, gain, at, dur));
  o.start(at);
  o.stop(at + dur + 0.02);
}

function noise(dur: number, gain: number, delay = 0, filter = 2000) {
  const c = ac();
  const at = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = filter;
  src.connect(f);
  f.connect(out(c, gain, at, dur));
  src.start(at);
}

export function play(name: SoundName): void {
  switch (name) {
    case 'blip': // short engine blip: rev up and back
      tone(70, 0.18, 'sawtooth', 0.05, 0, 210);
      tone(210, 0.16, 'sawtooth', 0.035, 0.16, 90);
      break;
    case 'shift': // gear shift: clunk + rpm drop
      noise(0.04, 0.12, 0, 900);
      tone(260, 0.14, 'sawtooth', 0.03, 0.02, 150);
      break;
    case 'cash': // cash register
      noise(0.06, 0.08, 0, 5000);
      tone(1568, 0.18, 'sine', 0.08, 0.05);
      tone(2093, 0.3, 'sine', 0.07, 0.12);
      break;
    case 'radio': // team radio beep
      noise(0.12, 0.05, 0, 1800);
      tone(1000, 0.07, 'square', 0.03, 0.1);
      tone(1000, 0.07, 'square', 0.03, 0.22);
      break;
    case 'light':
      tone(440, 0.09, 'sine', 0.05);
      break;
    case 'go':
      tone(880, 0.16, 'sine', 0.07);
      break;
    case 'click':
      tone(1800, 0.03, 'square', 0.02);
      break;
    case 'error':
      tone(180, 0.18, 'square', 0.035, 0, 120);
      break;
  }
}
