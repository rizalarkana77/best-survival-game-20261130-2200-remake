// Tidebound sound: every noise is synthesized live with WebAudio — surf,
// gulls at dawn, a hollow thock on driftwood, a splash in the pools, a low
// shark pulse. No audio files, no network. M toggles mute.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playGather(kind) {
  if (kind === 'pool') tone(520, 0.16, 'sine', 0.12, 240);
  else if (kind === 'scrap' || kind === 'coral') tone(210, 0.12, 'square', 0.07, 130);
  else tone(160, 0.13, 'triangle', 0.14, 90);
}

export function playBuild() { tone(120, 0.2, 'triangle', 0.16, 70); }
export function playEat() { tone(340, 0.14, 'sine', 0.1, 480); }
export function playBite() { tone(90, 0.3, 'sawtooth', 0.14, 55); }
export function playDawn() { tone(660, 0.22, 'sine', 0.07, 880); setTimeout(() => tone(880, 0.18, 'sine', 0.06, 990), 140); }
export function playSail() { tone(392, 0.3, 'sine', 0.1, 523); setTimeout(() => tone(523, 0.4, 'sine', 0.1, 784), 200); }
