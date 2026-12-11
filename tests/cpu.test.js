// CPU の狙い：元の HTML と同じ計算か、幕ごとの強さ
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as sim from '../src/sim/index.js';
import { STAGES } from '../src/game/stages.js';
import { cpuAim } from '../src/game/cpu.js';
import { runStage } from '../scripts/balance.js';

test('CPU の狙いの計算が元の HTML と同じ', () => {
  const html = fs.readFileSync(new URL('../legacy/TOSENKYO_TEST.html', import.meta.url), 'utf8');
  const code = html.slice(html.indexOf('function gaussR()'), html.indexOf('function say(')) + '\ncpuAim;';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  STAGES.forEach((S, st) => {
    for (let i = 0; i < 5; i++) {
      const wind = { x: (i - 2) * .7, z: (st - 1) * .9 };
      const px = S.px + (i - 2) * .05, pz = S.pz;
      const r1 = sim.mulberry32(99 + i), r2 = sim.mulberry32(99 + i);
      const M2 = Object.create(Math); M2.random = r2;
      const legacyAim = vm.runInNewContext(code, {
        Math: M2, STAGES, M: { st, wind }, G: { px, pz }, clamp,
        ITEM_PHYS: sim.ITEM_PHYS, PILLOW: sim.PILLOW, LAUNCH: sim.LAUNCH, WIND_ACC: sim.WIND_ACC, launchVel: sim.launchVel,
      });
      assert.equal(JSON.stringify(cpuAim(S, wind, px, pz, r1)), JSON.stringify(legacyAim()));
    }
  });
});

test('どの幕の CPU もそれなりに点を取る（1投平均 15〜120点）', () => {
  STAGES.forEach((S, i) => {
    const { avg } = runStage(S, 150, 500 + i);
    assert.ok(avg > 15 && avg < 120, `${S.name} ${S.foe}: 平均 ${avg.toFixed(1)}点`);
  });
});
