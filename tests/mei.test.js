// 銘の出現率：点の高い銘ほど出にくいこと、同じ入力なら同じ結果になること
import test from 'node:test';
import assert from 'node:assert/strict';
import { MEI, simulate, TUNE } from '../src/sim/index.js';
import { STAGES } from '../src/game/stages.js';
import { runStage } from '../scripts/balance.js';

test('同じ入力と乱数のたねなら、同じ結果になる（決定論）', () => {
  Object.assign(TUNE, { wind: 1, gust: 1.3, floorFric: .3 });
  const P = { item: 'basic', power: .55, yaw: .02, wind: { x: .8, z: -.4 }, px: .1, pz: -2, tol: 0 };
  const a = simulate(P, 12345, true), b = simulate(P, 12345, true);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
});

test('座敷で狙って400投：低い銘が大半、夢浮橋はまれ、いろいろな銘が出る', () => {
  const n = 400, { count } = runStage(STAGES[0], n, 7, { sp: .03, sy: .02, read: 1 });
  const r = k => count[k] / n;
  assert.ok(r('tenarai') + r('hanachiru') > .6, '手習＋花散里が6割以上');
  assert.ok(r('yume') < .05, '夢浮橋は5%未満');
  const kinds = Object.keys(MEI).filter(k => count[k]).length;
  assert.ok(kinds >= 10, `10種以上出る（実際 ${kinds}種）`);
});
