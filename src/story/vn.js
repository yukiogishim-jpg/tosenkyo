// 会話シーンのしくみ（立ち絵が表情を変えて動く 2D の紙芝居）。
// 台本データ（prologue.js）を上から順に進める。画面をタップすると次へ。
import { HERO, kiriImg, KAGE_SVG } from './art.js';
import { sThunder, sTap, sPop, sCut, rainOn, rainOff, ensureAudio } from '../audio/sound.js';

const NAMES = { hero: null, kiri: '桐壺', kage: '影晴明' };

export function createVN(ctx) {
  const root = document.createElement('div');
  root.id = 'story';
  root.innerHTML = `
    <div class="bg"></div><canvas class="rain"></canvas>
    <div class="stage"></div>
    <div class="telop"></div>
    <div class="logo"><b>投扇興</b><small>― 五十四帖の封印 ―</small></div>
    <div class="box"><div class="nm"></div><div class="tx"></div><div class="nx">▼</div></div>
    <div class="choices"></div>
    <div class="cut"><div class="rays"></div><b></b><small></small></div>
    <div class="badge"></div>
    <form class="nameIn"><div class="pn"><p>名前を入れてください（6文字まで）</p><input maxlength="6" autocomplete="off" enterkeyhint="done"><button type="submit">決定</button></div></form>
    <div class="flash"></div>
    <button class="skip" type="button">スキップ ▶▶</button>`;
  document.body.appendChild(root);
  const q = s => root.querySelector(s);
  const bg = q('.bg'), stage = q('.stage'), telop = q('.telop'), logo = q('.logo'), box = q('.box'), nm = q('.nm'), tx = q('.tx');
  const choices = q('.choices'), cut = q('.cut'), badge = q('.badge'), nameIn = q('.nameIn'), flash = q('.flash'), skipBtn = q('.skip');
  const sprites = {};
  let waiter = null, typing = null, skipping = false, choiceRes = null;

  // ---- タップで進む ----
  root.addEventListener('pointerup', e => {
    if (e.target.closest('.nameIn') || e.target.closest('.choices') || e.target.closest('.skip')) return;
    ensureAudio();
    if (typing) { typing.finish(); return; }
    if (waiter) { const w = waiter; waiter = null; w(); }
  });
  skipBtn.addEventListener('click', () => { skipping = true; if (typing) typing.finish(); if (waiter) { const w = waiter; waiter = null; w(); } if (choiceRes) { choices.classList.remove('on'); const c = choiceRes; choiceRes = null; c(0); } });
  const tap = () => skipping ? Promise.resolve() : new Promise(r => { waiter = r; });
  const wait = ms => skipping ? Promise.resolve() : new Promise(r => setTimeout(r, ms));
  const retrigger = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // ---- 雨 ----
  const rc = q('.rain'), rg = rc.getContext('2d');
  let rainy = false, drops = [];
  function rainLoop() {
    if (!root.classList.contains('on')) { requestAnimationFrame(rainLoop); return; }
    const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    if (rc.width !== Math.round(W * d)) { rc.width = Math.round(W * d); rc.height = Math.round(H * d); }
    rg.setTransform(d, 0, 0, d, 0, 0); rg.clearRect(0, 0, W, H);
    if (rainy) {
      while (drops.length < 140) drops.push({ x: Math.random() * W * 1.2, y: Math.random() * -H, v: 900 + Math.random() * 600, l: 14 + Math.random() * 22 });
      rg.strokeStyle = 'rgba(190,210,255,.35)'; rg.lineWidth = 1.2; rg.beginPath();
      for (const p of drops) { p.y += p.v / 60; p.x -= p.v / 600; if (p.y > H) { p.y = -20; p.x = Math.random() * W * 1.2; } rg.moveTo(p.x, p.y); rg.lineTo(p.x - p.l * .12, p.y + p.l); }
      rg.stroke();
    }
    requestAnimationFrame(rainLoop);
  }
  requestAnimationFrame(rainLoop);
  function setRain(on) { rainy = on; if (on) rainOn(); else rainOff(); }

  // ---- 立ち絵 ----
  function spriteSrc(id, step) {
    if (id === 'hero') return HERO[step.pose || step.face || 'normal'] || HERO.normal;
    if (id === 'kiri') return kiriImg(step.face || 'normal');
    return KAGE_SVG;
  }
  function show(step) {
    const id = step.show;
    let el = sprites[id];
    const fresh = !el;
    if (fresh) { el = document.createElement('img'); el.className = 'sp ' + id; el.alt = ''; el.draggable = false; stage.appendChild(el); sprites[id] = el; }
    el.src = spriteSrc(id, step);
    el.dataset.pos = step.pos || el.dataset.pos || 'center';
    el.classList.toggle('small', !!step.small);
    // 2人並ぶときは左右に分ける（真ん中にいた方を、空いている側へ寄せて小さくする）
    if (el.dataset.pos !== 'center') {
      for (const [oid, o] of Object.entries(sprites)) if (oid !== id && o.dataset.pos !== 'right' && o.dataset.pos !== 'left' || oid !== id && o.dataset.pos === el.dataset.pos) { o.dataset.pos = el.dataset.pos === 'left' ? 'right' : 'left'; o.classList.add('small'); }
    }
    if (fresh || step.enter) { retrigger(el, 'in-' + (step.enter || 'fade')); if (step.enter === 'pop') sPop(); }
  }
  function hide(id) { const el = sprites[id]; if (!el) return; delete sprites[id]; el.classList.add('out'); setTimeout(() => el.remove(), 300); }
  function speak(who, step) {
    for (const [id, el] of Object.entries(sprites)) { el.classList.toggle('dim', !!who && id !== who); el.classList.toggle('talk', id === who); }
    const el = sprites[who];
    if (!el) return;
    if (step.face || step.pose) el.src = spriteSrc(who, step);
    if (step.move) retrigger(el, 'mv-' + step.move);
  }

  // ---- 文字を1文字ずつ ----
  function typeText(text) {
    return new Promise(res => {
      if (skipping) { tx.textContent = text; res(); return; }
      let i = 0; tx.textContent = '';
      const id = setInterval(() => { i++; tx.textContent = text.slice(0, i); if (i % 3 === 0) sTap(); if (i >= text.length) done(); }, 32);
      function done() { clearInterval(id); tx.textContent = text; typing = null; res(); }
      typing = { finish: done };
    });
  }
  const fill = s => s.replace(/\{name\}/g, ctx.name() || 'キミ');

  function fx(kind) {
    if (kind === 'thunder') { sThunder(); retrigger(flash, 'on'); retrigger(root, 'shake'); }
    if (kind === 'flash') { sPop(); retrigger(flash, 'on'); }
    if (kind === 'shake') retrigger(root, 'shake');
  }

  async function step(s) {
    if (s.bg) bg.className = 'bg ' + s.bg;
    if (s.rain != null) setRain(s.rain);
    if (s.fx) fx(s.fx);
    if (s.hide) hide(s.hide);
    if (s.show) show(s);
    if (s.telop) {
      box.classList.remove('on'); telop.textContent = s.telop; telop.classList.toggle('small', !!s.small); retrigger(telop, 'on');
      await wait(400); await tap(); telop.classList.remove('on'); await wait(200);
    }
    if (s.title) { box.classList.remove('on'); retrigger(logo, 'on'); sCut(false); await wait(800); await tap(); logo.classList.remove('on'); await wait(300); }
    if (s.say) {
      const who = s.who;
      nm.textContent = who === 'hero' ? (ctx.name() || '？？？') : (NAMES[who] || '');
      nm.style.display = who ? '' : 'none';
      box.className = 'box on ' + (who || 'narr');
      speak(who, s);
      await typeText(fill(s.say)); await tap();
    }
    if (s.choice) {
      box.classList.remove('on');
      const pickN = await new Promise(res => {
        if (skipping) { res(0); return; }
        choices.innerHTML = s.choice.map((c, i) => `<button type="button" data-i="${i}">${c.label}</button>`).join('');
        choices.classList.add('on');
        choiceRes = res;
        choices.onclick = e => { const b = e.target.closest('button'); if (!b || !choiceRes) return; sTap(); choices.classList.remove('on'); choiceRes = null; res(+b.dataset.i); };
      });
      for (const t of s.choice[pickN].then) await step(t);
    }
    if (s.cutin) {
      box.classList.remove('on'); cut.querySelector('b').textContent = s.cutin; cut.querySelector('small').textContent = s.sub || '';
      retrigger(cut, 'on'); sCut(true); retrigger(root, 'shake');
      await new Promise(r => setTimeout(r, 1500)); cut.classList.remove('on');
    }
    if (s.badge) { badge.textContent = s.badge; retrigger(badge, 'on'); sPop(); await wait(1600); badge.classList.remove('on'); }
    if (s.name) {
      box.classList.remove('on');
      const input = nameIn.querySelector('input');
      input.value = ctx.name() || '';
      nameIn.classList.add('on'); setTimeout(() => input.focus(), 50);
      const v = await new Promise(res => {
        nameIn.onsubmit = e => { e.preventDefault(); const t = input.value.trim().slice(0, 6); if (!t) { input.focus(); return; } input.blur(); res(t); };
      });
      nameIn.classList.remove('on'); ctx.setName(v);
    }
  }

  return {
    async run(steps) {
      skipping = false; root.classList.add('on'); skipBtn.style.display = '';
      for (const s of steps) {
        // スキップ中でも名前入力では止まる
        if (s.name) skipping = false;
        await step(s);
      }
      box.classList.remove('on'); skipping = false;
    },
    clear() { for (const id of Object.keys(sprites)) hide(id); box.classList.remove('on'); },
    hide() { root.classList.remove('on'); setRain(false); this.clear(); },
  };
}
