// Synthesised sound: no audio files, just WebAudio oscillators shaped per
// family — flame crackles low, frost rings high, aurora chimes, tide rolls.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playSound(kind, fam) {
  if (muted) return;
  if (kind === 'play') {
    if (fam === 'flame') tone(180, 0.22, 'sawtooth', 0.05, 70);
    else if (fam === 'frost') tone(1320, 0.3, 'sine', 0.06, 1760);
    else if (fam === 'aurora') { tone(880, 0.35, 'sine', 0.06); tone(1318, 0.4, 'sine', 0.045, null, 0.07); }
    else tone(392, 0.35, 'triangle', 0.07, 294);
  } else if (kind === 'hit') tone(120, 0.15, 'square', 0.05, 60);
  else if (kind === 'hurt') tone(90, 0.3, 'sawtooth', 0.08, 45);
  else if (kind === 'blocked') tone(660, 0.12, 'triangle', 0.05);
  else if (kind === 'beam') { tone(220, 0.7, 'sawtooth', 0.05, 1760); tone(440, 0.7, 'sine', 0.06, 2349, 0.05); }
  else if (kind === 'constellation') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'sine', 0.06, null, i * 0.08));
  else if (kind === 'foeDown') [392, 523, 659].forEach((f, i) => tone(f, 0.45, 'triangle', 0.07, null, i * 0.1));
  else if (kind === 'freeze' || kind === 'gust') tone(1568, 0.35, 'sine', 0.05, 1046);
  else if (kind === 'foeWard') tone(523, 0.25, 'triangle', 0.05, 784);
  else if (kind === 'denied') tone(160, 0.12, 'square', 0.04);
  else if (kind === 'win') [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.6, 'sine', 0.07, null, i * 0.13));
  else if (kind === 'loss') [392, 330, 262, 196].forEach((f, i) => tone(f, 0.7, 'triangle', 0.07, null, i * 0.16));
}
