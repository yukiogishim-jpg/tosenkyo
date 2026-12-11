// テスト用の道具：元の HTML（legacy/TOSENKYO_TEST.html）の物理と判定をそのまま Node で動かす
import fs from 'node:fs';
import vm from 'node:vm';
import CANNON from 'cannon';

export function loadLegacySim() {
  const html = fs.readFileSync(new URL('../legacy/TOSENKYO_TEST.html', import.meta.url), 'utf8');
  const start = html.indexOf('var TUNE =');
  const end = html.indexOf('const rnd = (a, b)');
  if (start < 0 || end < 0) throw new Error('legacy の物理部分が見つからない');
  const code = html.slice(start, end) + '\n;({ TUNE, simulate, launchVel, MEI, MEI_TIER, ITEM_PHYS });';
  return vm.runInNewContext(code, { CANNON, Math });
}

// 結果を比べやすい形にする（位置は全部、完全一致で比べる）
export function digest(res) {
  return JSON.stringify({ mei: res.mei, fell: res.fell, T: res.T, tImp: res.tImp, minD: res.minD, events: res.events, frames: res.frames });
}
