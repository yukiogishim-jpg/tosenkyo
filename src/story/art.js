// 物語モードの絵。主人公はオーナーの絵（public/chara）、桐壺と影晴明は「仮の絵」（SVG で描く）。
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

// ---- 桐壺（仮）：炎のような髪、鉢巻に桐の紋、法被。下半身は霊らしく光にとける ----
const EYES = {
  normal: '<ellipse cx="160" cy="232" rx="15" ry="19" fill="#fff"/><ellipse cx="240" cy="232" rx="15" ry="19" fill="#fff"/><circle cx="163" cy="236" r="10" fill="#3a1d0f"/><circle cx="237" cy="236" r="10" fill="#3a1d0f"/><circle cx="166" cy="231" r="3.5" fill="#fff"/><circle cx="240" cy="231" r="3.5" fill="#fff"/>',
  smug: '<path d="M143 236 Q160 222 177 236" stroke="#2a140a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M223 236 Q240 222 257 236" stroke="#2a140a" stroke-width="7" fill="none" stroke-linecap="round"/>',
  angry: '<ellipse cx="160" cy="236" rx="14" ry="14" fill="#fff"/><ellipse cx="240" cy="236" rx="14" ry="14" fill="#fff"/><circle cx="163" cy="238" r="8" fill="#3a1d0f"/><circle cx="237" cy="238" r="8" fill="#3a1d0f"/>',
  serious: '<ellipse cx="160" cy="234" rx="15" ry="12" fill="#fff"/><ellipse cx="240" cy="234" rx="15" ry="12" fill="#fff"/><circle cx="162" cy="235" r="8.5" fill="#3a1d0f"/><circle cx="238" cy="235" r="8.5" fill="#3a1d0f"/>',
  surprised: '<circle cx="160" cy="232" r="19" fill="#fff"/><circle cx="240" cy="232" r="19" fill="#fff"/><circle cx="160" cy="232" r="6" fill="#3a1d0f"/><circle cx="240" cy="232" r="6" fill="#3a1d0f"/>',
  smile: '<path d="M143 238 Q160 218 177 238" stroke="#2a140a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M223 238 Q240 218 257 238" stroke="#2a140a" stroke-width="7" fill="none" stroke-linecap="round"/>',
  moved: '<ellipse cx="160" cy="234" rx="15" ry="17" fill="#fff"/><ellipse cx="240" cy="234" rx="15" ry="17" fill="#fff"/><circle cx="162" cy="237" r="9" fill="#3a1d0f"/><circle cx="238" cy="237" r="9" fill="#3a1d0f"/><circle cx="165" cy="232" r="4" fill="#fff"/><circle cx="241" cy="232" r="4" fill="#fff"/><path d="M146 252 q-4 14 0 22" stroke="#8fd3ff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M254 252 q4 14 0 22" stroke="#8fd3ff" stroke-width="5" fill="none" stroke-linecap="round"/>',
};
const BROWS = {
  normal: '<path d="M142 204 L178 210 M222 210 L258 204" stroke="#7a2a0c" stroke-width="8" stroke-linecap="round"/>',
  smug: '<path d="M142 206 L178 204 M222 204 L258 206" stroke="#7a2a0c" stroke-width="8" stroke-linecap="round"/>',
  angry: '<path d="M140 200 L180 218 M220 218 L260 200" stroke="#7a2a0c" stroke-width="9" stroke-linecap="round"/>',
  serious: '<path d="M142 210 L180 214 M220 214 L258 210" stroke="#7a2a0c" stroke-width="8" stroke-linecap="round"/>',
  surprised: '<path d="M144 196 Q160 188 178 196 M222 196 Q240 188 256 196" stroke="#7a2a0c" stroke-width="7" fill="none" stroke-linecap="round"/>',
  smile: '<path d="M142 204 Q160 198 178 204 M222 204 Q240 198 258 204" stroke="#7a2a0c" stroke-width="7" fill="none" stroke-linecap="round"/>',
  moved: '<path d="M142 212 L178 202 M222 202 L258 212" stroke="#7a2a0c" stroke-width="8" stroke-linecap="round"/>',
};
const MOUTH = {
  normal: '<path d="M182 282 Q200 294 218 282" stroke="#5a1c0a" stroke-width="6" fill="none" stroke-linecap="round"/>',
  smug: '<path d="M176 278 Q204 300 228 274" stroke="#5a1c0a" stroke-width="6" fill="#fff" stroke-linecap="round"/><path d="M206 284 l6 8 l5 -9" fill="#fff" stroke="#5a1c0a" stroke-width="2"/>',
  angry: '<path d="M178 276 Q200 268 222 276 Q216 310 200 310 Q184 310 178 276Z" fill="#7a1608" stroke="#5a1c0a" stroke-width="4"/><path d="M183 280 h34" stroke="#fff" stroke-width="5"/>',
  serious: '<path d="M186 286 h28" stroke="#5a1c0a" stroke-width="6" stroke-linecap="round"/>',
  surprised: '<ellipse cx="200" cy="290" rx="11" ry="14" fill="#7a1608" stroke="#5a1c0a" stroke-width="4"/>',
  smile: '<path d="M174 274 Q200 274 226 274 Q220 306 200 306 Q180 306 174 274Z" fill="#7a1608" stroke="#5a1c0a" stroke-width="4"/><path d="M180 277 h40" stroke="#fff" stroke-width="5"/><ellipse cx="200" cy="296" rx="10" ry="5" fill="#e46a5a"/>',
  moved: '<path d="M182 290 q6 -8 12 0 q6 8 12 0 q6 -8 12 0" stroke="#5a1c0a" stroke-width="5" fill="none" stroke-linecap="round"/>',
};
const EXTRA = {
  angry: '<path d="M262 168 l14 -4 l-4 14 m-10 -10 l10 10" stroke="#ff3b2f" stroke-width="5" fill="none" stroke-linecap="round"/>',
  surprised: '<path d="M300 150 l8 -22 M318 162 l18 -12 M292 140 l-2 -22" stroke="#fff3c0" stroke-width="5" stroke-linecap="round"/>',
  smug: '<path d="M300 210 l18 -6 l-6 18 z" fill="#fff3c0"/>',
};
const KIRI_CREST = '<g transform="translate(200 158)"><circle r="17" fill="#fdf6e6"/><path d="M0 -11 q-9 4 -9 13 q9 -2 9 -13 q0 11 9 13 q0 -9 -9 -13" fill="#6b3fa0"/><circle cx="-7" cy="-11" r="2.4" fill="#6b3fa0"/><circle cx="0" cy="-14" r="2.4" fill="#6b3fa0"/><circle cx="7" cy="-11" r="2.4" fill="#6b3fa0"/><path d="M0 2 v8" stroke="#6b3fa0" stroke-width="2.4"/></g>';

export function kiriSVG(face = 'normal') {
  const f = EYES[face] ? face : 'normal';
  return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">
<defs>
<radialGradient id="au" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#ffcf6a" stop-opacity=".55"/><stop offset=".6" stop-color="#ff8a3d" stop-opacity=".18"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
<linearGradient id="hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd25a"/><stop offset=".45" stop-color="#ff7a2a"/><stop offset="1" stop-color="#c23a12"/></linearGradient>
<linearGradient id="coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d4aa8"/><stop offset=".7" stop-color="#22357a"/><stop offset="1" stop-color="#22357a" stop-opacity="0"/></linearGradient>
<linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2c4"/><stop offset="1" stop-color="#f5c49c"/></linearGradient>
</defs>
<ellipse cx="200" cy="260" rx="200" ry="270" fill="url(#au)"/>
<path d="M88 560 Q96 420 130 360 L270 360 Q304 420 312 560 Z" fill="url(#coat)"/>
<path d="M150 360 L200 470 L250 360 Z" fill="#fdf6e6" opacity=".95"/>
<path d="M130 360 L176 470 M270 360 L224 470" stroke="#e8b84a" stroke-width="10" fill="none" opacity=".9"/>
<text x="148" y="440" font-size="26" fill="#fdf6e6" font-family="serif" font-weight="900" transform="rotate(-10 148 440)">桐</text>
<path d="M120 380 Q70 420 84 470" stroke="#22357a" stroke-width="34" fill="none" stroke-linecap="round"/>
<path d="M280 380 Q330 410 322 456" stroke="#22357a" stroke-width="34" fill="none" stroke-linecap="round"/>
<circle cx="86" cy="474" r="20" fill="url(#skin)"/><circle cx="320" cy="462" r="20" fill="url(#skin)"/>
<rect x="178" y="318" width="44" height="46" rx="12" fill="url(#skin)"/>
<path d="M118 238 Q114 136 200 128 Q286 136 282 238 Q280 318 200 334 Q120 318 118 238Z" fill="url(#skin)"/>
<path d="M104 196 L80 120 L136 150 L132 70 L178 120 L200 40 L222 118 L268 68 L264 150 L322 118 L298 196 Q296 150 268 146 L200 150 L132 146 Q104 150 104 196Z" fill="url(#hair)" stroke="#a52e0c" stroke-width="3"/>
<path d="M112 168 Q200 140 288 168 L286 186 Q200 160 114 186Z" fill="#fdf6e6"/>
<path d="M286 172 q30 6 46 28 M286 180 q24 14 30 40" stroke="#fdf6e6" stroke-width="9" fill="none" stroke-linecap="round"/>
${KIRI_CREST}
<ellipse cx="146" cy="268" rx="16" ry="8" fill="#ff8a7a" opacity=".45"/><ellipse cx="254" cy="268" rx="16" ry="8" fill="#ff8a7a" opacity=".45"/>
${BROWS[f]}${EYES[f]}${MOUTH[f]}${EXTRA[f] || ''}
<g fill="#ffe7a0" opacity=".8"><circle cx="60" cy="300" r="4"/><circle cx="340" cy="250" r="5"/><circle cx="330" cy="520" r="3"/><circle cx="70" cy="520" r="4"/></g>
<text x="372" y="548" font-size="20" fill="#fff" fill-opacity=".55" font-family="sans-serif" text-anchor="end">仮</text>
</svg>`);
}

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
