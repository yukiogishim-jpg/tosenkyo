// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
import { $, rnd } from '../util.js';
import { sCut } from '../audio/sound.js';
/* ---------- 予告カットイン ---------- */
(() => { const box = $('streaks'); let h = ''; for (let i = 0; i < 18; i++) h += `<i style="left:${rnd(-20, 80)}%;top:${rnd(10, 90)}%;width:${rnd(60, 180)}px;--r:${rnd(-35, -20)}deg;animation-delay:${rnd(0, .5).toFixed(2)}s;animation-duration:${rnd(.3, .6).toFixed(2)}s"></i>`; box.innerHTML = h; })();
function showCut(pre) {
  const c = $('cutG'); $('cutT').innerHTML = `<span class="bk">${pre.word}</span><span class="fg">${pre.word}</span>`; $('cutS').textContent = pre.rb ? '高 得 点 確 定' : pre.word === '激アツ' ? '銘 の 予 感' : 'い い 投 げ';
  c.className = ''; void c.offsetWidth; c.className = 'on' + (pre.rb ? ' rb' : pre.red ? ' red' : '');
  sCut(pre.rb);  // 画面の揺れ（G.shake = .03）は呼び出し側で設定
}

export { showCut };
