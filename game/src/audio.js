// Sound: WebAudio oscillators only. No audio files, no network.
let audioCtx = null;
let masterGain = null;

function ensureAudio(state) {
  if (state && state.muted) return null;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.25;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (e) { return null; }
}

function tone(state, freq, startAt, dur, type, vol) {
  const ctx = ensureAudio(state);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(vol || 0.5, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + dur + 0.05);
}

function playClick(state) { tone(state, 660, 0, 0.08, 'triangle', 0.4); }
function playPickup(state) { tone(state, 520, 0, 0.1, 'triangle', 0.5); tone(state, 780, 0.08, 0.14, 'triangle', 0.5); }
function playRefuse(state) { tone(state, 180, 0, 0.18, 'sawtooth', 0.25); }
function playDrawer(state) { tone(state, 220, 0, 0.12, 'triangle', 0.4); tone(state, 330, 0.1, 0.16, 'triangle', 0.4); }
function playMusicBox(state) {
  const notes = [880, 1046, 1318, 1046, 880, 1174, 1318, 1568];
  notes.forEach(function (f, i) { tone(state, f, i * 0.22, 0.35, 'sine', 0.5); });
}
function playCuckoo(state) {
  tone(state, 988, 0, 0.16, 'sine', 0.6);
  tone(state, 784, 0.2, 0.22, 'sine', 0.6);
  tone(state, 988, 0.55, 0.16, 'sine', 0.6);
  tone(state, 784, 0.75, 0.22, 'sine', 0.6);
}
function playChime(state, count) {
  for (let i = 0; i < count; i++) {
    tone(state, 523, i * 0.9, 0.8, 'sine', 0.55);
    tone(state, 784, i * 0.9, 0.7, 'sine', 0.35);
  }
}
function playTick(state) { tone(state, 1200, 0, 0.04, 'square', 0.15); }
