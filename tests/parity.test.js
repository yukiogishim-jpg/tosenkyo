// 移植前（legacy の HTML）と移植後（src/sim）の物理・銘の判定が、同じ入力でまったく同じ結果になるか
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/sim/index.js';
import { STAGES } from '../src/game/stages.js';
import { loadLegacySim, digest } from './helpers.js';

const legacy = loadLegacySim();

test('物理と銘の判定が元の HTML と完全に一致する', () => {
  const rand = sim.mulberry32(20261211);
  let n = 0;
  for (const S of STAGES) {
    const tune = { wind: 1, gust: S.gust, floorFric: S.floorFric };
    Object.assign(sim.TUNE, tune); Object.assign(legacy.TUNE, tune);
    for (let i = 0; i < 40; i++) {
      const a = rand() * Math.PI * 2, mag = S.wind + rand() * S.windVar;
      const P = {
        item: 'basic', power: .3 + rand() * .55, yaw: (rand() - .5) * .5,
        wind: { x: Math.cos(a) * mag, z: Math.sin(a) * mag }, px: S.px, pz: S.pz, tol: 0, noJitter: rand() < .2,
      };
      const seed = (rand() * 2 ** 31) | 0;
      const record = i % 4 === 0;
      const A = sim.simulate(P, seed, record), B = legacy.simulate(P, seed, record);
      assert.equal(digest(A), digest(B), `${S.name} ${i}投目で食い違い`);
      n++;
    }
  }
  assert.equal(n, 120);
});

test('銘の表（名前・点・説明）が元の HTML と同じ', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(sim.MEI)), JSON.parse(JSON.stringify(legacy.MEI)));
  for (const p of [0, 1, 7, 20, 75, 100]) assert.equal(sim.MEI_TIER(p), legacy.MEI_TIER(p));
});
