// 物語モードの絵。主人公と桐壺はオーナーの絵（public/chara）、影晴明は「仮の絵」（SVG で描く）。
// 本番の絵が決まったら、この表の中身を差し替えるだけでよい。
const BASE = import.meta.env.BASE_URL;

export const HERO = {
  normal: `${BASE}chara/hero_normal.webp`,
  throw: `${BASE}chara/hero_throw.webp`,
  fire: `${BASE}chara/hero_fire.webp`,
  trouble: `${BASE}chara/hero_trouble.webp`,
};
export const KEY_ART = `${BASE}chara/hero_key.webp`;

const svgURL = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

// ---- 桐壺：オーナーの絵。表情ちがいの絵が届いたら、ここに足す（台本の face 名で選ばれる） ----
export const KIRI = {
  normal: `${BASE}chara/kiri_normal.webp`,
};
export const kiriImg = (face = 'normal') => KIRI[face] || KIRI.normal;
export const KIRI_FACE = `${BASE}chara/kiri_face.webp`;  // 対戦中の指南に出す顔

// ---- 影晴明（仮）：顔を見せない黒い影。烏帽子と長い袖、赤い目だけが光る ----
export const KAGE_SVG = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">
<defs><radialGradient id="sm" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#5a1a7a" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="200" cy="300" rx="200" ry="260" fill="url(#sm)"/>
<path d="M170 40 Q200 20 236 46 L246 140 L162 140 Z" fill="#050208"/>
<ellipse cx="204" cy="190" rx="58" ry="66" fill="#050208"/>
<path d="M60 560 Q40 380 120 280 Q200 240 280 280 Q360 380 340 560 Z" fill="#050208"/>
<path d="M120 300 Q20 380 10 500 L110 470 Z M280 300 Q380 380 390 500 L290 470 Z" fill="#0b0410"/>
<path d="M176 192 l22 6 M210 198 l22 -6" stroke="#ff2a3a" stroke-width="6" stroke-linecap="round"/>
<circle cx="190" cy="196" r="4" fill="#ff8a8a"/><circle cx="220" cy="196" r="4" fill="#ff8a8a"/>
<g transform="translate(200 400)" stroke="#7a2aa0" stroke-width="3" fill="none" opacity=".8"><path d="M0 -42 L24.7 34 L-40 -13 L40 -13 L-24.7 34 Z"/><circle r="46"/></g>
<text x="372" y="548" font-size="20" fill="#fff" fill-opacity=".45" font-family="sans-serif" text-anchor="end">仮</text>
</svg>`);
