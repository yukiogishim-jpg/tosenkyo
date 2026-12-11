// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
// 対戦の進行・操作・演出の再生・毎フレームの描画。
import './style.css';
import * as THREE from 'three';
import { $, rnd, clamp } from './util.js';
import { PILLOW, BT, LAUNCH, WIND_ACC, ITEM_PHYS, TUNE, MEI, MEI_TIER, launchVel, simulate } from './sim/index.js';
import { ensureAudio, toggleMute, sWhoosh, sThud, sKnock, sKaishin, sSnap, sStretch, sSlow, sReveal, sTickT, sTimeUp, sHit } from './audio/sound.js';
import { renderer, scene, camera, CAM, LOOK, spot, pillowMesh, btMesh, makeFan, sea, seaBase, applyLook, held, aGeo, aim3, ring, ring2, glow, FX, fxScene, fxCam, fxMat, ensureRT, getRT, burst, updP } from './render/scene.js';
import { decidePre } from './fx/pre.js';
import { showCut } from './fx/cutin.js';
import { TIME_LIMIT, THROWS, STAGES } from './game/stages.js';
import { initStory } from './story/index.js';
import { cpuAim } from './game/cpu.js';
import { got, updMeiBtn } from './ui/book.js';
$('mute').addEventListener('click', () => { const muted = toggleMute(); $('mute').textContent = muted ? '音なし' : '音あり'; });
const M = { st: 0, S: STAGES[0], round: 1, turn: 'p', p: 0, c: 0, wind: { x: 0, z: 0 }, log: [], onEnd: null, hooks: null };
// 物語モード用：対戦中の出来事を知らせる（桐壺の指南など）。対戦の結果には一切関わらない
const hook = (name, data) => { if (M.hooks && M.hooks[name]) M.hooks[name](data); };
const throwsN = () => M.S.throws || THROWS;
const G = { timer: TIME_LIMIT, lastSec: TIME_LIMIT, yc: [0, 0, 0, 0, 0], hits: 0, score: 0, throws: 0, streak: 0, best: 0, px: 0, pz: -2, state: 'aim', TH: null, hs: 0, shake: 0 };
try { G.best = +localStorage.getItem('tsk_test_best') || 0; } catch (e) {}
function place() { pillowMesh.position.set(G.px, PILLOW.hy, G.pz); btMesh.position.set(G.px, PILLOW.top + .006, G.pz); btMesh.quaternion.set(0, 0, 0, 1); spot.target.position.set(G.px, 0, G.pz); }
function hud() {
  $('hits').textContent = M.p; $('stk').textContent = M.c; $('cName').textContent = M.S.foe;
  $('sideP').classList.toggle('act', M.turn === 'p'); $('sideC').classList.toggle('act', M.turn === 'c');
  $('round').textContent = `${M.round} / ${throwsN()}投目`;
  const w = Math.hypot(M.wind.x, M.wind.z);
  $('wVal').textContent = w < .05 ? '無風' : `${w.toFixed(1)} m/s`;
  const ws = document.querySelector('#wind svg'); ws.style.transform = `rotate(${Math.atan2(M.wind.z, M.wind.x) * 180 / Math.PI}deg)`; ws.style.opacity = w < .05 ? .2 : 1;
}
function newWind() {
  const S = M.S;
  if (!S.wind && !S.windVar) { M.wind = { x: 0, z: 0 }; return; }
  const base = S.wind ? (S.baseA != null ? S.baseA : (S.baseA = Math.random() * Math.PI * 2)) : Math.random() * Math.PI * 2;
  const mag = S.wind + Math.random() * S.windVar, a = base + (S.wind ? rnd(-.6, .6) : 0);
  M.wind = { x: Math.cos(a) * mag, z: Math.sin(a) * mag };
}
function showTurn(txt, me) { const e = $('turn'); e.textContent = txt; e.className = 'on' + (me ? ' me' : ''); clearTimeout(showTurn.t); showTurn.t = setTimeout(() => e.className = '', 900); }
function startStage(i, opts = {}) {
  const S = typeof i === 'number' ? STAGES[i] : i;
  M.st = typeof i === 'number' ? i : -1; M.S = S; M.onEnd = opts.onEnd || null; M.hooks = opts.hooks || null;
  M.round = 1; M.turn = 'p'; M.p = 0; M.c = 0; M.log = [];
  S.baseA = null;
  Object.assign(TUNE, { wind: 1, gust: S.gust, floorFric: S.floorFric });
  applyLook(S.look); G.px = S.px; G.pz = S.pz;
  $('cAct').textContent = S.act; $('cStage').textContent = S.name; $('cGim').innerHTML = S.gim;
  $('cFoe').textContent = S.foe; $('cRank').textContent = S.rank;
  $('cRule').innerHTML = `交互に${throwsN()}投ずつ、銘の点の合計で勝負。<br>あなたが先攻。投げるまでの制限時間は${TIME_LIMIT}秒。`;
  $('res').classList.remove('on');
  if (opts.noCard) $('card').classList.remove('on'); else $('card').classList.add('on');
  G.state = 'card'; place(); newWind(); hud();
  if (opts.noCard) beginTurn();
}
function beginTurn() {
  place(); newWind(); hud();
  if (M.turn === 'p') { G.state = 'aim'; G.timer = TIME_LIMIT; G.lastSec = TIME_LIMIT; showTurn('あなたの番', true); hook('aimStart', { round: M.round }); }
  else { G.state = 'cpu'; G.cpuT = 1.1; showTurn(`${M.S.foe}の番`); hook('cpuTurn', { round: M.round }); }
}
function nextTurn() {
  if (G.TH) scene.remove(G.TH.mesh); G.TH = null;
  if (M.turn === 'p') M.turn = 'c'; else { M.turn = 'p'; M.round++; }
  if (M.round > throwsN()) { endMatch(); return; }
  beginTurn();
}
function endMatch() {
  G.state = 'end'; const S = M.S, win = M.p > M.c, draw = M.p === M.c;
  if (M.onEnd) { const f = M.onEnd; M.onEnd = null; M.hooks = null; G.state = 'story'; setTimeout(() => f({ win, draw, p: M.p, c: M.c }), 600); return; }
  $('rAct').textContent = `${S.act}　${S.name}`;
  $('rTitle').textContent = draw ? '引き分け' : win ? '勝ち' : '負け';
  $('rP').textContent = M.p; $('rC').textContent = M.c; $('rCN').textContent = S.foe;
  $('rLog').innerHTML = M.log.map(l => `${l.who === 'p' ? 'あなた' : S.foe}：${l.name}（${l.pts}）`).join('　');
  const last = M.st === STAGES.length - 1;
  $('rGo').style.display = win && !last ? 'block' : 'none';
  $('rAgain').textContent = win && last ? '最初から' : 'もう一度';
  if (win && last) $('rTitle').textContent = '完全勝利';
  $('res').classList.add('on');
  if (win) { sReveal(4); } else sTimeUp();
}
$('cGo').addEventListener('click', e => { e.stopPropagation(); ensureAudio(); $('card').classList.remove('on'); beginTurn(); });
$('rGo').addEventListener('click', e => { e.stopPropagation(); ensureAudio(); startStage(M.st + 1); });
$('rAgain').addEventListener('click', e => { e.stopPropagation(); ensureAudio(); const last = M.st === STAGES.length - 1 && M.p > M.c; startStage(last ? 0 : M.st); });
function say(main, sub) { const m = $('msg'); m.innerHTML = `${main}${sub ? `<small>${sub}</small>` : ''}`; m.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => m.classList.remove('on'), 900); }

/* ---------- 引いて弾く ---------- */
const trail = $('trail'), tg = trail.getContext('2d');
let down = false, sx = 0, sy = 0, cx = 0, cy = 0, aimS = { power: 0, yaw: 0, good: false };
function readSling() {
  const pull = Math.max(0, cy - sy), dx = cx - sx;
  aimS.power = clamp(pull / (innerHeight * .3), 0, 1);
  aimS.yaw = clamp(Math.atan2(-dx, Math.max(30, pull)) * .9, -.45, .45);
}
const app = $('app');
app.addEventListener('pointerdown', e => { ensureAudio(); if (e.target.id === 'mute' || e.target.id === 'toTitle' || e.target.closest('#meiBtn') || e.target.closest('#book') || e.target.closest('.ov')) return; e.preventDefault(); if (G.state !== 'aim') return; down = true; G.downT = performance.now(); sx = cx = e.clientX; sy = cy = e.clientY; try { app.setPointerCapture(e.pointerId); } catch (_) {} });
app.addEventListener('pointermove', e => { if (!down) return; cx = e.clientX; cy = e.clientY; readSling(); updAim(); sStretch(aimS.power); if (aimS.power > .15) hook('pull'); if (Math.abs(aimS.yaw) > .12) hook('yaw'); });
app.addEventListener('pointerup', () => {
  if (!down) return; down = false; aim3.visible = false;
  if (G.state !== 'aim' || aimS.power < .08) { aimS.power = 0; return; }
  const ph = ((performance.now() - G.downT) % 1000) / 1000, kai = ph < .09 || ph > .93;
  if (kai) { const k = $('kaishin'); k.className = ''; void k.offsetWidth; k.className = 'on'; sKaishin(); hook('kaishin'); }
  sSnap(aimS.power); throwFan(aimS.power, aimS.yaw, kai); aimS.power = 0;
});
app.addEventListener('pointercancel', () => { down = false; aim3.visible = false; aimS.power = 0; });
function updAim() {
  if (aimS.power < .05) { aim3.visible = false; return; }
  const v = launchVel('basic', aimS.power, aimS.yaw), ip = ITEM_PHYS.basic, arr = aGeo.attributes.position.array, dt = 1 / 60;
  let x = LAUNCH.x, y = LAUNCH.y, z = LAUNCH.z, vx = v.x, vy = v.y, vz = v.z, n = 0, md = 9, steps = 0;
  const pts = [];
  for (let i = 0; i < 200; i++) { vy -= 9.8 * dt; const d = ip.drag * dt; vx -= vx * d; vy -= vy * d; vz -= vz * d; vx += M.wind.x * WIND_ACC * ip.wind * dt; vz += M.wind.z * WIND_ACC * ip.wind * dt; vy += 9.8 * ip.lift * Math.min(Math.hypot(vx, vz) / 5, 1) * dt;
    x += vx * dt; y += vy * dt; z += vz * dt; pts.push([x, y, z]); md = Math.min(md, Math.hypot(x - G.px, y - (PILLOW.top + BT.hy), z - G.pz)); if (y < .02) break; }
  const show = Math.floor(pts.length * .45);
  for (let i = 0; i < show && n < 40; i += 2) { arr.set(pts[i], n * 3); n++; }
  for (let i = n; i < 40; i++) arr[i * 3 + 1] = -9;
  aGeo.attributes.position.needsUpdate = true; aim3.visible = true;
  aimS.good = md < .09; aim3.material.color.set(aimS.good ? 0xffc83a : 0xffffff);
}
function drawTrail() {
  const d = Math.min(devicePixelRatio || 1, 2); if (trail.width !== Math.round(innerWidth * d)) { trail.width = Math.round(innerWidth * d); trail.height = Math.round(innerHeight * d); }
  tg.setTransform(d, 0, 0, d, 0, 0); tg.clearRect(0, 0, innerWidth, innerHeight);
  if (!down || aimS.power < .02) return;
  // ゴムひも
  const p = aimS.power, col = aimS.good ? '255,200,58' : '255,236,200';
  tg.lineCap = 'round'; tg.shadowColor = `rgba(${col},.9)`; tg.shadowBlur = 16;
  tg.strokeStyle = `rgba(${col},.9)`; tg.lineWidth = 6 - p * 3;
  tg.beginPath(); tg.moveTo(sx - 26, sy); tg.quadraticCurveTo(cx, cy + 8, sx + 26, sy); tg.stroke();
  tg.fillStyle = `rgba(${col},1)`; tg.beginPath(); tg.arc(cx, cy, 10 + p * 6, 0, 7); tg.fill();
  tg.fillStyle = 'rgba(255,255,255,.8)'; [sx - 26, sx + 26].forEach(x => { tg.beginPath(); tg.arc(x, sy, 5, 0, 7); tg.fill(); });
  // 力の輪
  tg.shadowBlur = 0; tg.lineWidth = 5; tg.strokeStyle = 'rgba(255,255,255,.2)'; tg.beginPath(); tg.arc(sx, sy, 44, 0, 7); tg.stroke();
  tg.strokeStyle = aimS.good ? '#ffc83a' : '#ff6a3d'; tg.beginPath(); tg.arc(sx, sy, 44, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); tg.stroke();
  tg.fillStyle = '#fff'; tg.font = '700 13px serif'; tg.textAlign = 'center'; tg.fillText(aimS.good ? 'ねらい◎' : `${Math.round(p * 100)}`, sx, sy - 54);
  // 会心の輪：縮む輪が力の輪に重なった瞬間に離すと会心
  const ph = ((performance.now() - G.downT) % 1000) / 1000, rr = 44 + (1 - ph) * 70, hitW = ph < .09 || ph > .93;
  tg.lineWidth = hitW ? 5 : 2.5; tg.strokeStyle = hitW ? 'rgba(255,255,255,1)' : `rgba(255,230,160,${.25 + ph * .6})`;
  if (hitW) { tg.shadowColor = '#fff'; tg.shadowBlur = 20; }
  tg.beginPath(); tg.arc(sx, sy, ph > .93 ? 44 : rr, 0, 7); tg.stroke(); tg.shadowBlur = 0;
}

/* ---------- 投げる・再生 ---------- */
function throwFan(power, yaw, kai) {
  const res = simulate({ item: 'basic', power, yaw, wind: { x: M.wind.x, z: M.wind.z }, px: G.px, pz: G.pz, tol: 0, noJitter: !!kai }, (Math.random() * 2 ** 31) | 0, true);
  const fell = res.fell;
  const hitEv = res.events.find(e => e.k === 'hit');
  const land = res.events.find(e => e.k === 'floor' || e.k === 'pillow');
  const tEnd = res.T;
  G.TH = { res, t: 0, ev: 0, fell, tEnd, tLand: land ? land.t : res.T, tier: MEI_TIER(MEI[res.mei].pts), tHit: hitEv ? hitEv.t : -1, hitDone: !hitEv, mesh: makeFan(M.turn === 'c'), power, yaw, who: M.turn, pre: null };
  G.TH.pre = decidePre(G.TH.tier);
  scene.add(G.TH.mesh); G.state = 'fly'; G.throws++; held.visible = false;
  sWhoosh(power); $('hint').classList.add('hide'); hud();
}
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
function tr(o, A, B, a) { o.position.set(A[0] + (B[0] - A[0]) * a, A[1] + (B[1] - A[1]) * a, A[2] + (B[2] - A[2]) * a); q1.set(A[3], A[4], A[5], A[6]); q2.set(B[3], B[4], B[5], B[6]); o.quaternion.copy(q1).slerp(q2, a); }
function play(dt) {
  const T = G.TH, fr = T.res.frames;
  // 当たる直前はスロー
  let ts = 1;
  if (T.pre && !T.preDone && T.t > .16) { T.preDone = true; showCut(T.pre); G.shake = .03; G.cut = .95; return; }
  if (!T.hitDone && T.tHit - T.t < .2) { ts = .22; if (!T.slowSnd) { T.slowSnd = true; sSlow(); } }
  else if ((T.hitDone && T.tHit >= 0) || T.t > T.tLand) {
    // 当たった後・着地後は早送り、良い銘が決まる直前だけ「ため」
    ts = 1.8;
    if (T.tier >= 2 && T.tEnd - T.t < .5) { ts = .35; if (!T.tame) { T.tame = true; sSlow(); } }
  }
  G.zoom = ts < 1 ? Math.min(1, (G.zoom || 0) + dt * 4) : G.zoom;
  T.t += dt * ts;
  while (T.ev < T.res.events.length && T.res.events[T.ev].t <= T.t) { const e = T.res.events[T.ev++]; if (e.k === 'floor') sThud(e.v); else if (e.k === 'pillow') sKnock(e.v); }
  if (!T.hitDone && T.t >= T.tHit) { T.hitDone = true; onHit(); return; }
  const fi = clamp(T.t * 60, 0, fr.length - 1), i = Math.floor(fi), a = fi - i, A = fr[i], B = fr[Math.min(i + 1, fr.length - 1)];
  tr(btMesh, A.b, B.b, a);
  const k = Object.keys(A.f)[0]; if (k != null) tr(T.mesh, A.f[k], (B.f[k] || A.f[k]), a);
  if (T.t >= T.tEnd && !T.done) { T.done = true; finish(); }
}
function onHit() {
  G.hs = .09 + Math.min(G.streak, 6) * .012;   // ヒットストップ
  G.after = () => {
    const s = G.streak + 1, big = Math.min(s, 6);
    sHit(s); G.shake = .035 + big * .008;
    FX.flash = .7; FX.ca = .012 + big * .003; FX.blur = .08 + big * .02;
    const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = 'on';
    const words = ['', '命中', '二連', '三連続', '四連続', '五連続', '神投げ'];
    const h = $('hit'); h.querySelector('b').textContent = s >= 6 ? '神投げ' : words[s] || `${s}連続`;
    h.querySelector('small').textContent = s >= 2 ? (s >= 6 ? `${s}連続` : 'つづけて当てよう') : '';
    h.className = ''; void h.offsetWidth; h.className = 'on' + (s >= 3 ? ' rb' : '');
    $('bezel').className = 'on ' + (s >= 3 ? 'rb' : 'gold'); clearTimeout(G.bzT); G.bzT = setTimeout(() => $('bezel').className = '', 700 + big * 120);
    const b = btMesh.position;
    burst(b.x, b.y, b.z, 80 + big * 20, 1.7 + big * .15, s >= 3 ? [[1, .3, .3], [1, .75, .25], [1, 1, .3], [.3, 1, .5], [.3, .7, 1], [.8, .3, 1]] : [[1, .85, .4], [1, .45, .2], [1, 1, .9], [1, .3, .6]]);
    ring.position.set(b.x, .015, b.z); ring.userData.t = 0; ring2.position.set(b.x, .02, b.z); ring2.userData.t = -.12;
    ring.material.color.set(s >= 3 ? 0xff7ae0 : 0xffd36b); ring2.material.color.set(0xffffff);
    glow.userData.t = 0; glow.material.color.set(s >= 3 ? 0xff9af0 : 0xffd36b);
    G.punch = 1;
  };
}
function finish() {
  const T = G.TH;
  if (T.res.mei === 'tenarai') {
    G.streak = 0; M.log.push({ who: T.who, name: '手習', pts: 0 }); hud();
    const fr = T.res.frames[T.res.frames.length - 1], k = Object.keys(fr.f)[0], f = fr.f[k];
    const dx = f ? f[0] - G.px : 0, dz = f ? f[2] - G.pz : 0, cm = Math.round(Math.max(0, T.res.minD - .06) * 100);
    let main = '手習' + (cm <= 6 ? '　おしい！' : ''), sub;
    if (Math.abs(dx) > .13 && Math.abs(dx) > Math.abs(dz) * .7) sub = dx > 0 ? '右にそれた → 少し左へ' : '左にそれた → 少し右へ';
    else if (dz > .1) sub = '手前 → もう少し速く'; else if (dz < -.15) sub = '奥 → もう少しゆっくり'; else sub = `あと${cm}cm`;
    if (T.who === 'p') say(main, sub); else say(`${M.S.foe}：手習`, '0点');
    hook('tenarai', { who: T.who, hint: sub });
    G.state = 'reset'; G.rt = -.3;
  } else {
    G.next = true; G.state = 'reveal';
    const r = T.tier;
    G.hs = [0, .05, .12, .22, .32][r];
    G.after = () => reveal(T.res.mei);
  }
}
function reveal(key) {
  const m = MEI[key], r = MEI_TIER(m.pts);
  G.streak++; G.hits++; if (G.streak > G.best) { G.best = G.streak; try { localStorage.setItem('tsk_test_best', G.best); } catch (e) {} }
  const mult = 1, pts = Math.round(m.pts * 10);
  if (G.TH.who === 'p') M.p += pts; else M.c += pts; M.log.push({ who: G.TH.who, name: m.name, pts }); hud();
  const isNew = G.TH.who === 'p' && !got[key]; if (G.TH.who === 'p') got[key] = (got[key] || 0) + 1; try { localStorage.setItem('tsk_mei', JSON.stringify(got)); } catch (e) {} updMeiBtn();
  $('ykT').textContent = (isNew ? '新しい銘！　' : '') + m.how;
  $('ykN').textContent = m.name; $('ykR').textContent = m.read; $('ykP').textContent = `${G.TH.who === 'p' ? 'あなた' : M.S.foe}　+${pts}点`;
  const y = $('yk'); y.className = ''; void y.offsetWidth; y.className = 'on r' + Math.max(1, r);
  sReveal(Math.max(1, r));
  hook('reveal', { key, who: G.TH.who, tier: r });
  const b = btMesh.position;
  if (r >= 2) {
    FX.flash = r >= 3 ? 1 : .6; FX.ca = [0, 0, .015, .03, .05][r]; FX.blur = [0, 0, .08, .18, .28][r]; G.shake = [0, 0, .03, .05, .09][r]; G.punch = 1;
    const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = 'on';
    ring.position.set(b.x, .015, b.z); ring.userData.t = 0; ring2.position.set(b.x, .02, b.z); ring2.userData.t = -.1;
    ring.material.color.set(r === 4 ? 0xffffff : r === 3 ? 0xff5ad8 : 0xffd36b);
    glow.userData.t = 0; glow.material.color.set(r === 3 ? 0xff7ae0 : 0xffd36b);
    $('bezel').className = 'on ' + (r === 4 ? 'rb' : r === 3 ? 'mg' : 'gold'); clearTimeout(G.bzT); G.bzT = setTimeout(() => $('bezel').className = '', 900 + r * 250);
    const cols = r === 4 ? [[1, .3, .3], [1, .75, .25], [1, 1, .3], [.3, 1, .5], [.3, .7, 1], [.8, .3, 1]] : r === 3 ? [[1, .3, .8], [1, .8, .3], [1, 1, 1]] : [[1, .85, .4], [1, 1, .9]];
    burst(b.x, b.y + .05, b.z, 60 + r * 40, 1.4 + r * .3, cols);
  } else burst(b.x, b.y + .05, b.z, 30, 1, [[1, .85, .4], [1, .6, .5]]);
  G.state = 'reset'; G.rt = -1.1;
}
function resetTurn() { nextTurn(); return;
  if (G.TH) scene.remove(G.TH.mesh); G.TH = null;
  if (G.next) { G.next = false; G.px = +rnd(-.22, .22).toFixed(3); G.pz = +rnd(-2.3, -1.75).toFixed(3); }
  place(); G.state = 'aim'; G.timer = TIME_LIMIT; G.lastSec = TIME_LIMIT;
}

/* ---------- ループ ---------- */
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < .7 ? 40 : 32; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize(); startStage(0);
// 最初はタイトル画面。「自由対戦」はいままでの3幕、「物語」はプロローグから
initStory({
  startFree() { ensureAudio(); startStage(0); },
  startBattle(stage, opts) { ensureAudio(); startStage(stage, Object.assign({ noCard: true }, opts)); },
  idle() {
    G.state = 'story'; G.hs = 0; G.after = null; G.cut = 0; M.onEnd = null; M.hooks = null;
    if (G.TH) scene.remove(G.TH.mesh); G.TH = null; down = false; aim3.visible = false; aimS.power = 0; held.visible = false;
    ['card', 'res', 'yk', 'hit', 'msg', 'turn', 'cutG'].forEach(id => $(id).classList.remove('on')); $('yk').className = ''; $('hit').className = ''; $('cutG').className = '';
  },
});
camera.position.copy(CAM); camera.lookAt(LOOK);
let last = performance.now(), tt = 0;
function loop(n) {
  const dt = Math.min((n - last) / 1000, 1 / 20); last = n;
  if (G.hs > 0) { G.hs -= dt; if (G.hs <= 0 && G.after) { const f = G.after; G.after = null; f(); } drawTrail(); requestAnimationFrame(loop); return; }
  tt += dt;
  // 投げるまでの制限時間
  const tEl = $('timer');
  if (G.state === 'aim' && !$('book').classList.contains('on')) {
    G.timer -= dt; const sec = Math.ceil(Math.max(0, G.timer));
    $('tNum').textContent = sec; $('tArc').style.strokeDashoffset = (157.1 * (1 - Math.max(0, G.timer) / TIME_LIMIT)).toFixed(1);
    tEl.className = sec <= 5 ? 'warn' : '';
    if (sec !== G.lastSec) { G.lastSec = sec; if (sec <= 5 && sec > 0) sTickT(sec <= 3); if (sec === 5) hook('timer5'); }
    if (G.timer <= 0) {
      if (down && aimS.power >= .08) { down = false; aim3.visible = false; sSnap(aimS.power); throwFan(aimS.power, aimS.yaw); aimS.power = 0; say('時間切れ', '引いていた強さで投げた'); }
      else { down = false; aim3.visible = false; aimS.power = 0; sTimeUp(); M.log.push({ who: 'p', name: '時間切れ', pts: 0 }); say('時間切れ', '0点'); G.state = 'reset'; G.rt = -.4; }
    }
  } else tEl.className = 'off';
  if (G.state === 'cpu') { G.cpuT -= dt; if (G.cpuT <= 0) { const a = cpuAim(M.S, M.wind, G.px, G.pz); sSnap(a.p); throwFan(a.p, a.y); } }
  if (G.state === 'beach' ) {}
  if (sea.visible) { const pa = sea.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.array[i * 3 + 2] = seaBase[i * 3 + 2] + Math.sin(tt * 1.4 + seaBase[i * 3] * .8 + seaBase[i * 3 + 1] * .6) * .06; pa.needsUpdate = true; sea.geometry.computeVertexNormals(); }
  if (G.cut > 0) G.cut -= dt; else if (G.state === 'fly') play(dt);
  else if (G.state === 'reset') { G.rt += dt; if (G.rt > (G.TH && G.TH.fell ? .55 : .25)) resetTurn(); }
  if (G.state === 'aim') { const w = btMesh.userData.w; w[0].rotation.y = -.25 - Math.sin(tt * 5) * .2; w[1].rotation.y = .25 + Math.sin(tt * 5) * .2; }
  // 手もとの扇：引くほど手前へ・傾く
  held.visible = G.state === 'aim' || G.state === 'card';
  if (held.visible) { const p = down ? aimS.power : 0; held.position.set(LAUNCH.x - Math.sin(aimS.yaw) * p * .1, LAUNCH.y - p * .08, LAUNCH.z + p * .14); held.rotation.set(p * .5, -aimS.yaw, Math.sin(tt * 2) * .03); }
  // 衝撃波・発光
  [ring, ring2].forEach(r => { if (r.userData.t == null) return; r.userData.t += dt; const k = r.userData.t; if (k < 0) { r.material.opacity = 0; return; } const s = .05 + k * 1.3; r.scale.setScalar(s); r.material.opacity = Math.max(0, .9 - k * 1.6); if (k > .7) r.userData.t = null; });
  if (glow.userData.t != null) { glow.userData.t += dt; const k = glow.userData.t; glow.position.copy(btMesh.position); glow.scale.setScalar(.25 + Math.sin(k * 25) * .03); glow.material.opacity = Math.max(0, 1 - k / 1.2); if (k > 1.2) glow.userData.t = null; }
  // カメラ：スロー中は蝶へ寄る、命中で押し込み
  camera.position.copy(CAM);
  const tgt = btMesh.position;
  const zoom = G.zoom || 0;
  if (G.state === 'aim') G.zoom = (G.zoom || 0) * Math.exp(-dt * 5);
  G.punch = (G.punch || 0) * Math.exp(-dt * 6);
  if (G.TH && G.TH.hitDone) {
    // 命中後：落ちた場所を上から見下ろす
    const fm = G.TH.mesh.position, mid = new THREE.Vector3().copy(tgt).add(fm).multiplyScalar(.5); mid.y = Math.min(mid.y, .1);
    G.top = Math.min(1, (G.top || 0) + dt * 2.2); const e = G.top * G.top * (3 - 2 * G.top);
    G.camP = G.camP || camera.position.clone(); const sep = Math.hypot(tgt.x - fm.x, tgt.z - fm.z), hh = clamp(1.3 + sep * 3.2, 1.3, 2.6); G.camP.lerp(new THREE.Vector3(mid.x, hh, mid.z + hh * .42), 1 - Math.exp(-dt * 3.5));
    camera.position.lerp(G.camP, e); G.lookP = (G.lookP || mid.clone()).lerp(mid, 1 - Math.exp(-dt * 5));
    camera.lookAt(new THREE.Vector3().copy(LOOK).lerp(tgt, zoom * .7).lerp(G.lookP, e));
  } else {
    G.top = 0; G.camP = null; G.lookP = null;
    camera.position.lerp(new THREE.Vector3(tgt.x, tgt.y + .35, tgt.z + .75), zoom * .45 + G.punch * .15);
    camera.lookAt(new THREE.Vector3().copy(LOOK).lerp(tgt, zoom * .7 + G.punch * .3));
  }
  if (G.shake > .0005) { camera.position.x += rnd(-1, 1) * G.shake; camera.position.y += rnd(-1, 1) * G.shake; camera.rotateZ(rnd(-1, 1) * G.shake * 1.5); G.shake *= Math.exp(-dt * 9); }
  updP(dt); drawTrail();
  if (FX.flash > .004 || FX.ca > .0006 || FX.blur > .003) {
    ensureRT(); renderer.setRenderTarget(getRT()); renderer.render(scene, camera); renderer.setRenderTarget(null);
    const v = tgt.clone().project(camera); fxMat.uniforms.uC.value.set(v.x * .5 + .5, v.y * .5 + .5);
    fxMat.uniforms.tD.value = getRT().texture; fxMat.uniforms.uF.value = FX.flash; fxMat.uniforms.uCA.value = FX.ca; fxMat.uniforms.uB.value = FX.blur;
    renderer.render(fxScene, fxCam);
  } else renderer.render(scene, camera);
  FX.flash *= Math.exp(-dt * 6); FX.ca *= Math.exp(-dt * 3.5); FX.blur *= Math.exp(-dt * 4.5);
  requestAnimationFrame(loop);
}
$('loading').style.display = 'none';
requestAnimationFrame(loop);
