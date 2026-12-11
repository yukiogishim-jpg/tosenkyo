// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
import { clamp } from '../util.js';
/* ---------- 音 ---------- */
let actx = null, master = null, nb = null, muted = false;
function ensureAudio() {
  try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; actx = new AC(); master = actx.createGain(); master.gain.value = .8; master.connect(actx.destination);
      nb = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (actx.state === 'suspended') actx.resume();
  } catch (e) {}
}
const can = () => actx && !muted;
function env(g, t, p, a, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function osc(type, f0, f1, t, dur, peak, att = .003) { const o = actx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * .6); const g = actx.createGain(); env(g, t, peak, att, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + att + dur + .05); }
function noise(t, type, f, q, p, dur, f1) { const s = actx.createBufferSource(); s.buffer = nb; const fl = actx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = actx.createGain(); env(g, t, p, Math.min(.04, dur * .2), dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random() * .4); s.stop(t + dur + .1); }
const T0 = () => actx.currentTime;
function sWhoosh(s) { if (can()) noise(T0(), 'bandpass', 500, 1.4, .45 * s + .12, .4, 2600); }
function sThud(v) { if (!can()) return; const t = T0(), a = clamp(v / 3, .1, .7); osc('sine', 160, 80, t, .14, .5 * a); noise(t, 'lowpass', 700, .5, .25 * a, .06); }
function sKnock(v) { if (!can()) return; const t = T0(), a = clamp(v / 3, .15, 1); osc('triangle', 980, 560, t, .09, .5 * a, .002); noise(t, 'highpass', 2500, .7, .2 * a, .03); }
function sCut(rb) { if (!can()) return; const t = T0();
  const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(rb ? 2400 : 1600, t + .45);
  const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(6000, t + .4);
  const g = actx.createGain(); env(g, t, .3, .02, .7); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + .8);
  osc('sine', 110, 30, t + .2, 1, 1, .002); noise(t + .2, 'lowpass', 400, .7, .8, .5);
  [2780, 4170, 5320].forEach((fq, i) => osc('sine', fq, fq, t + .22 + i * .04, 1, .15 / (i + 1), .002));
  if (rb) [1046.5, 1318.5, 1568, 2093].forEach((fq, i) => osc('triangle', fq, fq, t + .3 + i * .06, .5, .2, .004)); }
function sKaishin() { if (!can()) return; const t = T0(); osc('triangle', 1568, 1568, t, .25, .25, .002); osc('triangle', 2349, 2349, t + .06, .35, .2, .002); }
function sSnap(p) { if (!can()) return; const t = T0(); noise(t, 'highpass', 3000, .8, .5, .03); osc('triangle', 1400, 500, t, .07, .35 * (.5 + p), .001); noise(t + .01, 'bandpass', 700, 1.2, .35 * p + .1, .3, 2600); }
let lastTick = 0;
function sStretch(p) { if (!can()) return; const t = T0(); if (t - lastTick < .045) return; lastTick = t; osc('sine', 300 + p * 900, 300 + p * 900, t, .03, .05, .002); }
function sSlow() { if (!can()) return; const t = T0(); osc('sine', 90, 40, t, .5, .5, .01); noise(t, 'lowpass', 500, .5, .25, .45, 150); }
function sReveal(r) { if (!can()) return; const t = T0() + .01;
  osc('sine', 430, 150, t, .5, .9, .004); noise(t, 'bandpass', 1300, 1.2, .3, .05);
  if (r >= 3) { osc('sine', 120, 26, t, 1, 1, .002); noise(t, 'lowpass', 380, .7, .8, .6); }
  const sc = [659.26, 783.99, 880, 1046.5, 1318.5, 1568, 1760, 2093];
  const n = [0, 3, 4, 6, 8][r]; for (let i = 0; i < n; i++) osc('triangle', sc[i], sc[i], t + .08 + i * (r === 4 ? .06 : .08), .6, .22, .004);
  if (r === 4) [2780, 4170, 5320, 6600].forEach((f, i) => osc('sine', f, f, t + .1 + i * .04, 1.4, .15 / (i + 1), .002)); }
function sTickT(urgent) { if (!can()) return; const t = T0(); osc('square', urgent ? 1500 : 1000, urgent ? 1500 : 1000, t, .04, urgent ? .12 : .05, .001); }
function sTimeUp() { if (!can()) return; const t = T0(); osc('sawtooth', 300, 90, t, .5, .25, .005); }
function sHit(streak) {
  if (!can()) return; const t = T0() + .004, up = Math.min(streak, 8);
  osc('sine', 120, 30, t, .8, 1, .002); noise(t, 'lowpass', 400, .7, .8, .5);
  [2780, 4170, 5320].forEach((f, i) => osc('sine', f * (1 + up * .04), f * (1 + up * .04), t + .02 + i * .03, 1.1, .15 / (i + 1), .002));
  const sc = [659.26, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  osc('triangle', sc[up], sc[up], t + .05, .5, .25, .004); osc('triangle', sc[up] * 1.5, sc[up] * 1.5, t + .12, .5, .15, .004);
  [1046.5, 1318.5, 1568, 2093].slice(0, 2 + Math.min(up, 2)).forEach(f => [-9, 0, 9].forEach(dn => { const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * (1 + up * .03); o.detune.value = dn; const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; const g = actx.createGain(); env(g, t + .03, .04, .004, 1.1); o.connect(hp); hp.connect(g); g.connect(master); o.start(t + .03); o.stop(t + 1.3); }));
  osc('sine', 1700, 5200, t + .02, .6, .12, .004);
}
// ----- 物語モード用 -----
function sThunder() { if (!can()) return; const t = T0(); noise(t, 'lowpass', 1800, .6, .9, .25, 300); osc('sine', 70, 28, t + .05, 1.4, .9, .01); noise(t + .1, 'lowpass', 300, .7, .7, 1.6, 80); }
function sTap() { if (!can()) return; const t = T0(); osc('triangle', 1800, 1800, t, .02, .03, .001); }
function sPop() { if (!can()) return; const t = T0(); osc('sine', 300, 900, t, .12, .3, .004); osc('triangle', 1200, 1200, t + .05, .1, .08, .002); }
let rainSrc = null;
function rainOn(level = .12) {
  if (!actx || rainSrc) return;
  const s = actx.createBufferSource(); s.buffer = nb; s.loop = true;
  const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = .4;
  const g = actx.createGain(); g.gain.value = muted ? 0 : level;
  s.connect(f); f.connect(g); g.connect(master); s.start(); rainSrc = { s, g, level };
}
function rainOff() { if (!rainSrc) return; try { rainSrc.g.gain.setTargetAtTime(0, actx.currentTime, .3); rainSrc.s.stop(actx.currentTime + 1.5); } catch (e) {} rainSrc = null; }
export { sThunder, sTap, sPop, rainOn, rainOff };
export function toggleMute() { ensureAudio(); muted = !muted; if (rainSrc) rainSrc.g.gain.value = muted ? 0 : rainSrc.level; return muted; }
export { ensureAudio, sWhoosh, sThud, sKnock, sCut, sKaishin, sSnap, sStretch, sSlow, sReveal, sTickT, sTimeUp, sHit };
