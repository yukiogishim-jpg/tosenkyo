// 物語モードの進行：タイトル → プロローグ（会話）→ 桐壺とのチュートリアル戦 → 勝てば相棒に → 名前 → 章の地図
// 対戦そのもの（物理・銘・演出）は main.js のまま。ここは「いつ・どの相手と戦うか」と、会話・指南だけを受け持つ。
import './story.css';
import { createVN } from './vn.js';
import { KEY_ART, kiriSVG } from './art.js';
import { OPENING, TIPS, LOSE, AFTER } from './prologue.js';
import { TUTORIAL } from '../game/stages.js';
import { ensureAudio, rainOn, rainOff } from '../audio/sound.js';

// ---- 進み具合の保存（端末の中だけ） ----
const KEY = 'tsk_story';
const save = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

export const CHAPTERS = [
  { id: 'prologue', no: 'プロローグ', name: '雨の路地と『桐壺』の試練' },
  { id: 'c1', no: '第一章', name: '浅草　豪雨と下町の銘霊' },
  { id: 'c2', no: '第二章', name: '神楽坂　霧と幻惑の銘霊' },
  { id: 'c3', no: '第三章', name: 'お台場　暴風と嵐の銘霊' },
  { id: 'c4', no: '第四章', name: '新宿　地鳴りと混迷の銘霊' },
  { id: 'c5', no: '最終章', name: '決戦　『夢浮橋』と影晴明' },
];

export function initStory(api) {
  const vn = createVN({ name: () => save.name, setName: n => { save.name = n; store(); } });

  // ---- タイトル ----
  const title = document.createElement('div');
  title.id = 'title';
  document.body.appendChild(title);
  function renderTitle() {
    const started = !!save.prologue;
    title.innerHTML = `
      <div class="key" style="background-image:url('${KEY_ART}')"></div>
      <div class="logo"><b>投扇興</b><small>― 五十四帖の封印 ―</small></div>
      <div class="menu">
        ${started ? '<button class="main" data-a="cont">つづきから</button><button data-a="new">プロローグをもう一度</button>'
                  : '<button class="main" data-a="new">物語をはじめる</button>'}
        <button data-a="free">自由対戦（三幕）</button>
      </div>
      <div class="ver">試作版</div>`;
  }
  title.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    ensureAudio();
    title.classList.remove('on');
    if (b.dataset.a === 'new') startPrologue();
    if (b.dataset.a === 'cont') showMap();
    if (b.dataset.a === 'free') api.startFree();
  });
  function showTitle() { api.idle(); battleRain(false); tip.classList.remove('on'); vn.hide(); chap.classList.remove('on'); renderTitle(); title.classList.add('on'); }
  document.getElementById('toTitle').addEventListener('click', e => { e.stopPropagation(); showTitle(); });

  // ---- 章の地図 ----
  const chap = document.createElement('div');
  chap.id = 'chap';
  document.body.appendChild(chap);
  function showMap() {
    api.idle();
    const nm = save.name ? `${save.name}と桐壺の旅` : '五十四帖の旅';
    chap.innerHTML = `<h2>章の地図</h2><div class="sub">${esc(nm)}　銘霊帳 ${save.prologue ? 1 : 0} / 54</div>` +
      CHAPTERS.map((c, i) => {
        const done = c.id === 'prologue' && save.prologue, next = i === 1 && save.prologue;
        return `<button class="ch ${done ? 'done' : next ? 'next' : i > 0 ? 'lock' : ''}" data-id="${c.id}"><i>${c.no}</i><span>${c.name}</span><em>${done ? '済' : next ? 'つぎ' : i > 0 ? '準備中' : ''}</em></button>`;
      }).join('') + '<button class="back">タイトルへ</button><div class="toast"></div>';
    chap.classList.add('on');
  }
  chap.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('back')) { showTitle(); return; }
    if (b.dataset.id === 'prologue') { chap.classList.remove('on'); startPrologue(); return; }
    const t = chap.querySelector('.toast');
    t.textContent = b.dataset.id === 'c1' ? '第一章は、つぎの更新で遊べるようになります。' : 'この章は、まだ準備中です。';
    t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
  });

  // ---- 対戦中の雨（見た目だけ。物理には関わらない） ----
  const rc = document.createElement('canvas'); rc.id = 'brain'; document.body.appendChild(rc);
  const rg = rc.getContext('2d'); let drops = [];
  function rainFrame() {
    if (rc.classList.contains('on')) {
      const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
      if (rc.width !== Math.round(W * d)) { rc.width = Math.round(W * d); rc.height = Math.round(H * d); }
      rg.setTransform(d, 0, 0, d, 0, 0); rg.clearRect(0, 0, W, H);
      while (drops.length < 90) drops.push({ x: Math.random() * W * 1.2, y: Math.random() * -H, v: 900 + Math.random() * 500, l: 12 + Math.random() * 18 });
      rg.strokeStyle = 'rgba(190,210,255,.22)'; rg.lineWidth = 1; rg.beginPath();
      for (const p of drops) { p.y += p.v / 60; p.x -= p.v / 700; if (p.y > H) { p.y = -20; p.x = Math.random() * W * 1.2; } rg.moveTo(p.x, p.y); rg.lineTo(p.x - p.l * .1, p.y + p.l); }
      rg.stroke();
    }
    requestAnimationFrame(rainFrame);
  }
  requestAnimationFrame(rainFrame);
  function battleRain(on) { rc.classList.toggle('on', on); if (on) rainOn(.06); else rainOff(); }

  // ---- 桐壺の指南（対戦中、画面の上に小さく出る。タッチの邪魔はしない） ----
  const tip = document.createElement('div');
  tip.id = 'tip'; tip.innerHTML = '<img alt=""><p></p>';
  document.body.appendChild(tip);
  let tipT = 0;
  function showTip(key, data = {}, ms = 5200) {
    const t = TIPS[key]; if (!t) return;
    tip.querySelector('img').src = kiriSVG(t.face);
    tip.querySelector('p').textContent = t.text.replace('{hint}', data.hint || '');
    tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), ms);
  }

  // ---- プロローグ ----
  async function startPrologue() {
    api.idle();
    await vn.run(OPENING);
    tutorial();
  }
  function tutorial() {
    vn.hide(); battleRain(true);
    const once = {};
    const first = k => (once[k] ? false : (once[k] = true));
    api.startBattle(TUTORIAL, {
      hooks: {
        aimStart: ({ round }) => { if (round === 1 && first('start')) showTip('start', {}, 7000); if (round === 2 && first('kai')) showTip('kaishinTip', {}, 8000); },
        pull: () => { if (once.start && first('pull')) setTimeout(() => showTip('pull'), 300); },
        yaw: () => { if (once.pull && first('yaw')) showTip('yaw', {}, 3500); },
        timer5: () => { if (first('t5')) showTip('timer5', {}, 3500); },
        reveal: ({ who }) => { if (who === 'p' && first('mei')) setTimeout(() => showTip('mei', {}, 5500), 1500); },
        tenarai: ({ who, hint }) => { if (who === 'p') setTimeout(() => showTip('tenarai', { hint }, 4500), 900); },
        cpuTurn: () => { if (first('cpu')) showTip('cpu', {}, 3200); },
        kaishin: () => { if (first('kaishinOk')) setTimeout(() => showTip('kaishin', {}, 3500), 400); },
      },
      onEnd: async r => {
        tip.classList.remove('on'); battleRain(false); api.idle();
        if (r.win) {
          await vn.run(AFTER);
          save.prologue = true; store();
          vn.hide(); showMap();
        } else {
          await vn.run(LOSE);
          tutorial();
        }
      },
    });
  }

  showTitle();
}

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
