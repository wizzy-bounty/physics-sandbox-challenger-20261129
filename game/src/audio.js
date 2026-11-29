// Tiny WebAudio synth: no audio files, every blip is generated.
let ctx = null;
function ensureContext() {
  if (!ctx && typeof window !== 'undefined' && window.AudioContext) {
    ctx = new window.AudioContext();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}
export const sfx = {
  place() { tone(520, 0.08, 'sine', 0.05); },
  erase() { tone(240, 0.08, 'sine', 0.04); },
  launch() { tone(330, 0.18, 'sawtooth', 0.05); },
  boost() { tone(760, 0.12, 'square', 0.04); },
  shield() { tone(640, 0.1, 'triangle', 0.05); },
  crash() { tone(120, 0.3, 'sawtooth', 0.07); },
  deliver() { tone(880, 0.22, 'sine', 0.06); },
};
