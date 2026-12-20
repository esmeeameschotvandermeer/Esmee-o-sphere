/* Mic: listening to a real instrument (piano, keyboard or guitar) through the phone's microphone.
   Used by the piano and the guitar in Unolinguo. Everything runs on the phone: the sound is never
   recorded or sent anywhere, only the pitch is worked out, about 30 times a second.
   - TTMic.start() asks for the microphone (once) and starts listening; false when it can't.
   - TTMic.use({ frame, note }) sets who gets the results: frame(f) every time (for the tuner),
     note(n) once when a new note starts (n.midi). Only one user at a time.
   - onset() is called when the sound suddenly gets much louder (a strum, a clap).
   - TTMic.chroma() gives how strong each of the 12 notes (C, C#, ... B) sounds right now, for chords.
   - TTMic.mute(ms) ignores the mic for a while, so the app's own sounds don't count as playing.
   In the Android app the microphone permission (RECORD_AUDIO) must be in the app's manifest. */
(() => {
'use strict';

let ctx = null, stream = null, src = null, an = null, buf = null, fbuf = null, raf = 0, on = false, starting = null;
let user = {}, muteUntil = 0, frameNo = 0;
// note-start detection
let last = null, cand = null, candN = 0, floor = 1, lastFire = 0, quietN = 0;
let env = 0, lastOnset = 0; // loudness follower for strums (onset)

const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));

async function start() {
  if (on) return true;
  if (starting) return starting;
  if (!supported()) return false;
  starting = (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') await ctx.resume();
      src = ctx.createMediaStreamSource(stream);
      an = ctx.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0.6;
      src.connect(an);
      buf = new Float32Array(an.fftSize); fbuf = new Float32Array(an.frequencyBinCount);
      on = true; last = null; cand = null;
      loop();
      return true;
    } catch (e) {
      stop();
      return false;
    } finally { starting = null; }
  })();
  return starting;
}
function stop() {
  on = false; cancelAnimationFrame(raf);
  try { if (src) src.disconnect(); } catch (e) { /* gone */ }
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null; src = null; an = null;
}

/* Pitch by YIN (de Cheveigné & Kawahara): finds the period of the sound in the last ~40 ms. */
function yin(x, sr, fmin = 60, fmax = 1400) {
  const W = 1024, tmin = Math.floor(sr / fmax), tmax = Math.min(Math.floor(sr / fmin), x.length - W - 1);
  const d = new Float32Array(tmax + 1);
  for (let tau = 1; tau <= tmax; tau++) {
    let s = 0;
    for (let i = 0; i < W; i++) { const v = x[i] - x[i + tau]; s += v * v; }
    d[tau] = s;
  }
  // cumulative mean normalised difference
  let run = 0; d[0] = 1;
  for (let tau = 1; tau <= tmax; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
  let tau = -1;
  for (let t = tmin; t <= tmax; t++) {
    if (d[t] < 0.15) { while (t + 1 <= tmax && d[t + 1] < d[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  // parabolic interpolation around the dip
  const a = d[tau - 1] ?? d[tau], b = d[tau], c = d[tau + 1] ?? d[tau];
  const den = a + c - 2 * b, shift = den ? (a - c) / (2 * den) : 0;
  return { freq: sr / (tau + shift), clarity: 1 - b };
}

function loop() {
  if (!on) return;
  raf = requestAnimationFrame(loop);
  if (++frameNo % 2) return; // about 30 times a second is plenty
  an.getFloatTimeDomainData(buf);
  let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  const now = performance.now(), muted = now < muteUntil;
  let f = null;
  if (rms > 0.006) f = yin(buf, ctx.sampleRate);
  const midi = f ? 69 + 12 * Math.log2(f.freq / 440) : null;
  const res = { rms, freq: f ? f.freq : 0, clarity: f ? f.clarity : 0, midi: midi == null ? null : Math.round(midi), cents: midi == null ? 0 : Math.round((midi - Math.round(midi)) * 100), muted };
  if (user.frame) user.frame(res);
  // a strum or a hit: the sound gets much louder at once
  if (!muted && user.onset && rms > 0.015 && rms > env * 2.5 && now - lastOnset > 250) { lastOnset = now; user.onset({ rms }); }
  env = env * 0.8 + rms * 0.2;
  if (muted) { last = null; cand = null; floor = rms; return; }
  // note starts: a clear pitch that is new, or the same pitch played again (the sound gets much louder)
  if (!f || f.clarity < 0.8) {
    if (++quietN > 4) { last = null; floor = Math.min(floor, rms || 1); }
    cand = null; return;
  }
  quietN = 0;
  floor = Math.min(floor * 1.02 + 0.0001, Math.max(rms, 0.0005));
  const m = res.midi, again = m === last && rms > floor * 2.2 && now - lastFire > 180;
  if (m !== last || again) {
    if (cand === m) candN++; else { cand = m; candN = 1; }
    if (candN >= 2) {
      last = m; cand = null; lastFire = now; floor = rms;
      if (user.note) user.note({ midi: m, freq: f.freq, cents: res.cents, rms });
    }
  }
}

function chroma() {
  const out = new Float32Array(12); if (!on) return out;
  an.getFloatFrequencyData(fbuf);
  const sr = ctx.sampleRate, n = an.fftSize;
  for (let k = 3; k < fbuf.length; k++) {
    const f = k * sr / n; if (f < 70 || f > 2000) continue;
    const mag = Math.pow(10, fbuf[k] / 20); if (!isFinite(mag)) continue;
    const pc = ((Math.round(69 + 12 * Math.log2(f / 440)) % 12) + 12) % 12;
    out[pc] += mag * mag;
  }
  const tot = out.reduce((a, b) => a + b, 0) || 1;
  return out.map(x => x / tot);
}

window.TTMic = {
  supported, start, stop, chroma,
  get on() { return on; },
  use(u) { user = u || {}; last = null; cand = null; },
  mute(ms) { muteUntil = Math.max(muteUntil, performance.now() + ms); },
};
})();
