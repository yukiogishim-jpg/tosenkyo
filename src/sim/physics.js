// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
import CANNON from 'cannon';
import { PILLOW, BT, LAUNCH, WIND_ACC, SIM_DT, REC_EVERY, MAX_T, ITEM_PHYS, TN } from './constants.js';
import { judge } from './mei.js';
/* ===== 投扇興 3D 物理（事前計算） ===== */
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function launchVel(item, power, yaw) {
  const ip = ITEM_PHYS[item], T = TN();
  const sp = T.vmin + power * T.vrange;
  const el = ip.elev + T.elev;
  return { x: Math.sin(yaw) * Math.cos(el) * sp, y: Math.sin(el) * sp, z: -Math.cos(yaw) * Math.cos(el) * sp };
}
/* P: {item, power, yaw, wind:{x,z}, px, pz, tol}  */
function simulate(P, seed, record) {
  const rng = mulberry32(seed >>> 0);
  const world = new CANNON.World();
  world.gravity.set(0, -9.8, 0);
  world.broadphase = new CANNON.NaiveBroadphase();
  world.solver.iterations = 10;
  world.allowSleep = true;
  const mFloor = new CANNON.Material('floor'), mPil = new CANNON.Material('pillow'), mBt = new CANNON.Material('bt');
  const ip0 = ITEM_PHYS[P.item];
  const mats = {};
  const fanMat = key => {
    if (mats[key]) return mats[key];
    const ip = ITEM_PHYS[key], m = new CANNON.Material(key);
    world.addContactMaterial(new CANNON.ContactMaterial(m, mFloor, { friction: TN().floorFric != null ? TN().floorFric : ip.fric, restitution: ip.rest }));
    world.addContactMaterial(new CANNON.ContactMaterial(m, mPil, { friction: TN().pilFric != null ? TN().pilFric : ip.fric + .1, restitution: TN().pilRest != null ? TN().pilRest : ip.rest + .05 }));
    world.addContactMaterial(new CANNON.ContactMaterial(m, mBt, { friction: .5, restitution: .2 }));
    return (mats[key] = m);
  };
  world.addContactMaterial(new CANNON.ContactMaterial(mBt, mFloor, { friction: .55, restitution: .2 }));
  world.addContactMaterial(new CANNON.ContactMaterial(mBt, mPil, { friction: .45, restitution: .2 }));
  const floor = new CANNON.Body({ mass: 0, material: mFloor });
  floor.addShape(new CANNON.Plane());
  floor.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
  floor.kind = 'floor'; world.addBody(floor);
  const pil = new CANNON.Body({ mass: 0, material: mPil });
  pil.addShape(new CANNON.Box(new CANNON.Vec3(PILLOW.hx, PILLOW.hy, PILLOW.hz)));
  pil.position.set(P.px, PILLOW.hy, P.pz); pil.kind = 'pillow'; world.addBody(pil);
  const bt = new CANNON.Body({ mass: TN().btM || .3, material: mBt });
  const BASE = !!TN().btBase;
  if (BASE) {
    // 重心を台座に置いた蝶（立って着地しやすい）
    bt.addShape(new CANNON.Box(new CANNON.Vec3(BT.hx, BT.hy * .85, BT.hz)), new CANNON.Vec3(0, BT.hy * .85 + .012, 0));
    bt.addShape(new CANNON.Box(new CANNON.Vec3(.032, .006, .024)), new CANNON.Vec3(0, 0, 0));
    bt.position.set(P.px, PILLOW.top + .006, P.pz);
  } else {
    bt.addShape(new CANNON.Box(new CANNON.Vec3(BT.hx, BT.hy, BT.hz)));
    bt.position.set(P.px, PILLOW.top + BT.hy, P.pz);
  }
  bt.allowSleep = true; bt.sleepSpeedLimit = .06; bt.sleepTimeLimit = .2;
  bt.angularDamping = TN().btAD != null ? TN().btAD : .3; bt.linearDamping = .05; bt.kind = 'bt';
  world.addBody(bt); bt.sleep();

  const fans = [], tracks = [], events = [];
  let tNow = 0, boost = null;
  const addFan = (key, pos, vel, av) => {
    const ip = ITEM_PHYS[key];
    const b = new CANNON.Body({ mass: ip.m, material: fanMat(key) });
    b.addShape(new CANNON.Box(new CANNON.Vec3(ip.hx, ip.hy, ip.hz)));
    b.position.set(pos.x, pos.y, pos.z);
    b.velocity.set(vel.x, vel.y, vel.z);
    b.angularVelocity.set(av.x, av.y, av.z);
    b.allowSleep = true; b.sleepSpeedLimit = .05; b.sleepTimeLimit = .25;
    b.angularDamping = .25; b.linearDamping = 0;
    b.kind = 'fan'; b.item = key; b.airborne = true; b.id = tracks.length;
    if (ip.plane) { const yaw = Math.atan2(vel.x, -vel.z); b.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), -yaw); }
    b.addEventListener('collide', e => {
      const o = e.body; let v = 0;
      try { v = Math.abs(e.contact.getImpactVelocityAlongNormal()); } catch (_) {}
      b.airborne = false;
      if (o.kind === 'bt' && !b.hitBt && bt.position.y > PILLOW.top && b.velocity.length() > (TN().btHitV || 0)) {
        b.hitBt = true; boost = { fan: b };
      }
      if (v > .25) events.push({ t: tNow, k: o.kind, v, id: b.id });
    });
    world.addBody(b); fans.push(b); tracks.push({ item: key, born: tNow });
    return b;
  };
  bt.addEventListener('collide', e => {
    if (e.body.kind === 'floor') {
      let v = 0; try { v = Math.abs(e.contact.getImpactVelocityAlongNormal()); } catch (_) {}
      if (v > .2) events.push({ t: tNow, k: 'btfloor', v });
    }
  });
  // 手ぶれ（実力のゆらぎ）
  const jit = P.noJitter ? 0 : 1;
  const yaw = P.yaw + gauss(rng) * .010 * jit;
  const power = P.power * (1 + gauss(rng) * .012 * jit);
  const v0 = launchVel(P.item, power, yaw);
  addFan(P.item, LAUNCH, v0, { x: ip0.plane ? 0 : -3 + gauss(rng), y: ip0.spin * (1 + gauss(rng) * .1), z: 0 });

  const frames = [];
  const wm = Math.hypot(P.wind.x, P.wind.z);
  let gust = { x: P.wind.x, z: P.wind.z };
  let calm = 0, tImp = -1, minD = 9, tMin = 0;
  const steps = Math.round(MAX_T / SIM_DT);
  let s = 0;
  for (; s < steps; s++) {
    tNow = s * SIM_DT;
    if (s % 24 === 0) {
      const sig = (.18 + wm * .1) * (TN().gust || 1);
      gust = { x: P.wind.x + gauss(rng) * sig, z: P.wind.z + gauss(rng) * sig };
    }
    for (const f of fans) {
      if (f.sleepState === 2) continue;
      const ip = ITEM_PHYS[f.item], v = f.velocity;
      const d = ip.drag * TN().drag * SIM_DT;
      v.x -= v.x * d; v.y -= v.y * d; v.z -= v.z * d;
      if (f.airborne) {
        v.x += gust.x * WIND_ACC * ip.wind * SIM_DT;
        v.z += gust.z * WIND_ACC * ip.wind * SIM_DT;
        const hs = Math.hypot(v.x, v.z);
        v.y += 9.8 * ip.lift * Math.min(hs / 5, 1) * SIM_DT;
        if (ip.plane) { const yy = Math.atan2(v.x, -v.z); const pitch = Math.atan2(v.y, hs); const q = new CANNON.Quaternion(); q.setFromEuler(pitch, -yy, 0, 'YXZ'); f.quaternion.copy(q); f.angularVelocity.set(0, 0, 0); }
        if (ip.magnet && bt.sleepState === 2) {
          const dx = bt.position.x - f.position.x, dy = bt.position.y - f.position.y, dz = bt.position.z - f.position.z, dd = Math.hypot(dx, dy, dz);
          if (dd < .45 && dd > .01) { const a = 14 * (1 - dd / .45); v.x += dx / dd * a * SIM_DT; v.y += dy / dd * a * SIM_DT; v.z += dz / dd * a * SIM_DT; }
        }
      }
      if (ip.split && !f.didSplit && tNow >= ip.split) {
        f.didSplit = true;
        const sp = { x: v.x, y: v.y, z: v.z };
        world.remove(f); f.removed = true;
        tracks[f.id].dead = tNow;
        for (const k of [-1, 0, 1]) {
          const ang = k * .16, c = Math.cos(ang), sn = Math.sin(ang);
          const nv = { x: sp.x * c - sp.z * sn, y: sp.y + k * k * .15, z: sp.x * sn + sp.z * c };
          addFan('mini', { x: f.position.x + k * .07, y: f.position.y, z: f.position.z }, nv, { x: gauss(rng), y: 16 * (k || 1), z: 0 });
        }
        events.push({ t: tNow, k: 'split' });
      }
    }
    for (let i = fans.length - 1; i >= 0; i--) if (fans[i].removed) fans.splice(i, 1);
    if (bt.sleepState !== 2) {
      bt.velocity.x += gust.x * WIND_ACC * .15 * SIM_DT;
      bt.velocity.z += gust.z * WIND_ACC * .15 * SIM_DT;
    }
    world.step(SIM_DT);
    if (boost) {
      const f = boost.fan, bb = TN().bt, k = Math.min(.25 * ITEM_PHYS[f.item].m, 1.0) * bb;
      bt.wakeUp();
      bt.velocity.x += f.velocity.x * k + gauss(rng) * .15;
      bt.velocity.z += f.velocity.z * k - .25;
      bt.velocity.y += (.9 + .2 * ITEM_PHYS[f.item].m) * Math.sqrt(bb);
      const sp = TN().btSpin != null ? TN().btSpin : 1; bt.angularVelocity.set((-6 - 2 * rng()) * sp, gauss(rng) * 3 * sp, gauss(rng) * 4 * sp);
      events.push({ t: tNow, k: 'hit', v: Math.hypot(f.velocity.x, f.velocity.z) });
      if (tImp < 0) tImp = tNow;
      boost = null;
    }
    for (const f of fans) {
      const d = Math.hypot(f.position.x - bt.position.x, f.position.y - bt.position.y, f.position.z - bt.position.z);
      if (d < minD) { minD = d; tMin = tNow; }
    }
    if (record && s % REC_EVERY === 0) frames.push(snap(fans, bt, tracks));
    // 収束判定
    let moving = bt.sleepState !== 2 && bt.velocity.length() > .03;
    for (const f of fans) if (f.sleepState !== 2 && (f.velocity.length() > .04 || f.airborne)) moving = true;
    if (tNow > .5 && !moving) { calm += SIM_DT; if (calm > .25) break; } else calm = 0;
    if (tNow > 3.2) { for (const f of fans) { f.velocity.scale(.985, f.velocity); f.angularVelocity.scale(.97, f.angularVelocity); } }
  }
  if (record) frames.push(snap(fans, bt, tracks));
  const r = judge(fans, bt, P);
  return { r: r.r, mei: r.mei, frames, events, T: s * SIM_DT, tImp: tImp >= 0 ? tImp : tMin, minD, tracks, fell: r.fell };
}
function snap(fans, bt, tracks) {
  const o = { b: [bt.position.x, bt.position.y, bt.position.z, bt.quaternion.x, bt.quaternion.y, bt.quaternion.z, bt.quaternion.w], f: {} };
  for (const f of fans) o.f[f.id] = [f.position.x, f.position.y, f.position.z, f.quaternion.x, f.quaternion.y, f.quaternion.z, f.quaternion.w];
  return o;
}
export { mulberry32, gauss, launchVel, simulate, snap };
