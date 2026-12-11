// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
import { $ } from '../util.js';
import { MEI, MEI_TIER } from '../sim/index.js';
const MEI_ORDER = Object.keys(MEI);
const got = {};
try { Object.assign(got, JSON.parse(localStorage.getItem('tsk_mei') || '{}')); } catch (e) {}
function meiCount() { return MEI_ORDER.filter(k => got[k]).length; }
function updMeiBtn() { $('meiBtn').textContent = `銘帳 ${meiCount()} / ${MEI_ORDER.length}`; }
function renderBook() {
  $('bookSub').textContent = `集めた銘 ${meiCount()} / ${MEI_ORDER.length}　（点の高い銘ほど出にくい）`;
  $('bookList').innerHTML = MEI_ORDER.map(k => { const m = MEI[k], g = got[k] || 0, tr = MEI_TIER(m.pts);
    return `<div class="row ${g ? 'got' : ''} t${tr}"><b>${g ? m.name : '？？？'}</b><span class="p">${m.pts}点</span><span class="h">${m.how}</span><span class="c">${g ? g + '回' : ''}</span></div>`; }).join('');
}
$('meiBtn').addEventListener('click', e => { e.stopPropagation(); renderBook(); $('book').classList.add('on'); });
$('bookClose').addEventListener('click', e => { e.stopPropagation(); $('book').classList.remove('on'); });
updMeiBtn();
export { MEI_ORDER, got, updMeiBtn };
