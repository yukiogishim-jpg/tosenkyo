// 銘の出現率レポート（npm run balance）
//   node scripts/balance.js [投げる回数]   既定は 1幕あたり 700投
// 「狙いが合った投げ」＝ 風を完全に読んだ最適な強さ・向きに、人の手もとのぶれ程度の誤差を足した投げ。
// 物理・判定・CPU はゲーム本体と同じコード（src/sim, src/game）を使う。
import { TUNE, MEI, MEI_TIER, mulberry32, simulate } from '../src/sim/index.js';
import { STAGES } from '../src/game/stages.js';
import { cpuAim } from '../src/game/cpu.js';

const N = +process.argv[2] || 700;
const KEYS = Object.keys(MEI);

export function runStage(S, n, seed, aim = {}) {
  const rand = mulberry32(seed);
  Object.assign(TUNE, { wind: 1, gust: S.gust, floorFric: S.floorFric });
  const count = Object.fromEntries(KEYS.map(k => [k, 0]));
  let pts = 0, baseA = null;
  for (let i = 0; i < n; i++) {
    let wind = { x: 0, z: 0 };
    if (S.wind || S.windVar) {   // ゲームの newWind() と同じ決め方
      const base = S.wind ? (baseA ??= rand() * Math.PI * 2) : rand() * Math.PI * 2;
      const mag = S.wind + rand() * S.windVar, a = base + (S.wind ? -.6 + rand() * 1.2 : 0);
      wind = { x: Math.cos(a) * mag, z: Math.sin(a) * mag };
    }
    const skill = { ...S, ...aim };
    const a = cpuAim(skill, wind, S.px, S.pz, rand);
    const r = simulate({ item: 'basic', power: a.p, yaw: a.y, wind, px: S.px, pz: S.pz, tol: 0 }, (rand() * 2 ** 31) | 0, false);
    count[r.mei]++; pts += MEI[r.mei].pts * 10;
  }
  return { count, avg: pts / n };
}

const pct = (c, n) => (c / n * 100).toFixed(1).padStart(5) + '%';
function report(title, S, aim, seed) {
  const { count, avg } = runStage(S, N, seed, aim);
  const missing = KEYS.filter(k => !count[k]);
  console.log(`\n■ ${title}（${N}投）　1投の平均 ${avg.toFixed(1)}点`);
  for (const k of KEYS) console.log(`  ${MEI[k].name.padEnd(4, '　')} ${String(MEI[k].pts).padStart(3)}点  ${pct(count[k], N)}  (${count[k]})`);
  console.log(`  出た銘 ${KEYS.length - missing.length} / ${KEYS.length}` + (missing.length ? `　出なかった銘：${missing.map(k => MEI[k].name).join('・')}` : '　（全種出た）'));
  return { count, avg, missing };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('投扇興 銘の出現率レポート');
  // 狙いが合った投げ（人がしっかり狙ったくらいのぶれ）
  STAGES.forEach((S, i) => report(`${S.act} ${S.name}：狙いが合った投げ`, S, { sp: .03, sy: .02, read: 1 }, 1000 + i));
  // CPU（その幕の相手の腕前そのまま）
  STAGES.forEach((S, i) => report(`${S.act} ${S.name}：CPU ${S.foe}`, S, {}, 2000 + i));
}
