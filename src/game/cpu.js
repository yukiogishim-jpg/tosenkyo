// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
import { ITEM_PHYS, PILLOW, LAUNCH, WIND_ACC, launchVel } from '../sim/index.js';
import { clamp } from '../util.js';
/* CPUの狙い：同じ物理で弾道を読み、腕前に応じてぶれる */
function gaussR(rand) { let u = 0; while (!u) u = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand()); }
// S: 幕, wind: いまの風, px/pz: 枕の位置, rand: 乱数（省略時は Math.random）
function cpuAim(S, wind, px, pz, rand = Math.random) {
  const ip = ITEM_PHYS.basic, w = { x: wind.x * S.read, z: wind.z * S.read };
  const ty = PILLOW.top + .06, dt = 1 / 60;
  const y0 = Math.atan2(px - LAUNCH.x, LAUNCH.z - pz);
  let best = { d: 9, p: .5, y: y0 };
  for (let p = .25; p <= .85; p += .01) for (let y = y0 - .3; y <= y0 + .3; y += .01) {
    const v = launchVel('basic', p, y); let x = LAUNCH.x, yy = LAUNCH.y, z = LAUNCH.z, vx = v.x, vy = v.y, vz = v.z, md = 9;
    for (let i = 0; i < 120; i++) { vy -= 9.8 * dt; const d = ip.drag * dt; vx -= vx * d; vy -= vy * d; vz -= vz * d; vx += w.x * WIND_ACC * ip.wind * dt; vz += w.z * WIND_ACC * ip.wind * dt; vy += 9.8 * ip.lift * Math.min(Math.hypot(vx, vz) / 5, 1) * dt;
      x += vx * dt; yy += vy * dt; z += vz * dt; const dd = Math.hypot(x - px, yy - ty, z - pz); if (dd < md) md = dd; if (yy < .02) break; }
    if (md < best.d) best = { d: md, p, y };
  }
  return { p: clamp(best.p + gaussR(rand) * S.sp, .1, 1), y: clamp(best.y + gaussR(rand) * S.sy, -.45, .45) };
}
export { cpuAim };
