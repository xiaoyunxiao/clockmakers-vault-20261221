// Tiny WebAudio synth: no audio files, every sound is generated.
let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }

function tone(freq, { type = "sine", dur = 0.15, gain = 0.12, delay = 0, slide = 0 } = {}) {
  if (!enabled) return;
  try {
    const ac = ensureContext();
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  click:  () => tone(660, { type: "triangle", dur: 0.06, gain: 0.05 }),
  pickup: () => { tone(880, { dur: 0.1, gain: 0.08 }); tone(1320, { dur: 0.14, gain: 0.07, delay: 0.07 }); },
  gear:   () => { tone(1568, { type: "triangle", dur: 0.12, gain: 0.08 }); tone(2093, { dur: 0.18, gain: 0.06, delay: 0.08 }); },
  error:  () => tone(140, { type: "sawtooth", dur: 0.22, gain: 0.07, slide: -50 }),
  unlock: () => {
    tone(220, { type: "square", dur: 0.08, gain: 0.06 });
    tone(523, { dur: 0.16, gain: 0.1, delay: 0.09 });
    tone(784, { dur: 0.24, gain: 0.1, delay: 0.18 });
  },
  dial:   () => tone(320, { type: "square", dur: 0.05, gain: 0.045 }),
  keypad: () => tone(1046, { type: "sine", dur: 0.09, gain: 0.07 }),
  chime:  () => {
    for (let i = 0; i < 4; i++) {
      tone(659, { dur: 0.7, gain: 0.1, delay: i * 0.42 });
      tone(988, { dur: 0.5, gain: 0.05, delay: i * 0.42 });
    }
  },
  creak:  () => tone(90, { type: "sawtooth", dur: 0.9, gain: 0.05, slide: 70 }),
  win:    () => [523, 659, 784, 1046, 1318].forEach((f, i) =>
    tone(f, { type: "triangle", dur: 0.5, gain: 0.11, delay: i * 0.16 })),
};
