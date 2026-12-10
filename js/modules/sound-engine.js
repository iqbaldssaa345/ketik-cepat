// Lazy-Loaded Mechanical Keyboard Synthesizer (Web Audio API — Zero Network Overhead)

let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export const SOUND_PROFILES = {
  thock: { name: 'Thocky Cream', pitch: 155, clickFreq: 1100, decay: 0.045, noiseAmt: 0.14 },
  clicky: { name: 'Cherry MX Blue', pitch: 340, clickFreq: 3200, decay: 0.032, noiseAmt: 0.25 },
  tactile: { name: 'Holy Panda', pitch: 210, clickFreq: 1850, decay: 0.04, noiseAmt: 0.18 },
  typewriter: { name: 'Mesin Tik Klasik', pitch: 120, clickFreq: 2600, decay: 0.055, noiseAmt: 0.3 },
  soft: { name: 'Soft Minimal', pitch: 180, clickFreq: 800, decay: 0.028, noiseAmt: 0.06 }
};

let noiseBuf = null;
function getNoiseBuffer(c) {
  if (noiseBuf) return noiseBuf;
  const len = Math.floor(c.sampleRate * 0.05);
  noiseBuf = c.createBuffer(1, len, c.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

export function playKeySound(type, profileId = 'thock', volume = 0.6) {
  const c = ensureCtx();
  if (!c) return;
  const now = c.currentTime;
  const prof = SOUND_PROFILES[profileId] || SOUND_PROFILES.thock;
  const vol = Math.max(0.02, Math.min(1, volume)) * 0.28;

  if (type === false) {
    // Subtle low error thud
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
    g.gain.setValueAtTime(vol * 0.9, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.095);
    return;
  }

  // Body thock
  const osc = c.createOscillator();
  const g = c.createGain();
  const jitter = 0.94 + Math.random() * 0.12;
  osc.type = 'sine';
  osc.frequency.setValueAtTime((type === 'back' ? prof.pitch * 0.8 : prof.pitch) * jitter, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + prof.decay);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + prof.decay);
  osc.connect(g).connect(c.destination);
  osc.start(now);
  osc.stop(now + prof.decay + 0.005);

  // Switch snap transient
  const src = c.createBufferSource();
  src.buffer = getNoiseBuffer(c);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(prof.clickFreq * jitter, now);
  bp.Q.setValueAtTime(2.2, now);
  const ng = c.createGain();
  ng.gain.setValueAtTime(vol * prof.noiseAmt * 3.2, now);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
  src.connect(bp).connect(ng).connect(c.destination);
  src.start(now);
  src.stop(now + 0.025);
}

export function playCompleteChime(volume = 0.5) {
  const c = ensureCtx();
  if (!c) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = c.currentTime;
  const vol = Math.max(0.05, Math.min(1, volume)) * 0.12;
  notes.forEach((freq, i) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    const t = now + i * 0.055;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.36);
  });
}
