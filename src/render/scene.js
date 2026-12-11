// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
import * as THREE from 'three';
import { $, rnd, pick } from '../util.js';
import { PILLOW, BT, LAUNCH } from '../sim/index.js';
/* ---------- 3D ---------- */
const gl = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0908); scene.fog = new THREE.Fog(0x0b0908, 2.5, 6.5);
const camera = new THREE.PerspectiveCamera(50, 1, .02, 30);
const CAM = new THREE.Vector3(0, .9, .66), LOOK = new THREE.Vector3(0, .1, -1.9);
const hemi = new THREE.HemisphereLight(0xffe2b0, 0x1a1208, .35); scene.add(hemi);
const spot = new THREE.SpotLight(0xffd59a, 2.4, 8, .42, .55, 1.2);
spot.position.set(.3, 3.2, -1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot); scene.add(spot.target);
const fill = new THREE.PointLight(0xff9a50, .5, 4); fill.position.set(0, .8, .6); scene.add(fill);
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
const std = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: .8 }, o));
const tat = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#b9a874'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,245,210' : '90,70,30'},${rnd(.05, .2)})`; g.fillRect(x, 0, 1.2, h); } }, [10 / .9, 10 / 1.8]);
const floorMat = std({ map: tat, roughness: .95 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.z = -1.5; floor.receiveShadow = true; scene.add(floor);
const heri = std({ color: 0x0e0c0a, roughness: .5 }); const heriG = new THREE.Group(); scene.add(heriG);
for (let i = -5; i <= 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.035, .004, 10), heri); m.position.set(i * .9 + .45, .002, -1.5); m.receiveShadow = true; heriG.add(m); }
for (let j = -3; j <= 3; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(10, .004, .035), heri); m.position.set(0, .002, j * 1.8 - .9); heriG.add(m); }
// 枕
const pTex = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#120e0b'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(214,170,90,.55)'; g.lineWidth = 2; for (let r = 0; r < 9; r++) for (let c = -1; c < 12; c++) { const x = c * 26 + (r % 2) * 13, y = 14 + r * 17; for (let k = 4; k <= 12; k += 4) { g.beginPath(); g.arc(x, y, k, Math.PI, 0); g.stroke(); } } g.strokeStyle = '#d6aa5a'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); });
const pm = std({ map: pTex, roughness: .25, metalness: .1 }), ptop = std({ color: 0x15100c, roughness: .2 });
const pillowMesh = new THREE.Mesh(new THREE.BoxGeometry(PILLOW.hx * 2, PILLOW.hy * 2, PILLOW.hz * 2), [pm, pm, ptop, ptop, pm, pm]); pillowMesh.castShadow = pillowMesh.receiveShadow = true; scene.add(pillowMesh);
// 蝶
const wingTex = canvasTex(256, 320, (g, w, h) => {
  const wing = s => { g.save(); g.translate(w / 2, h * .5); g.scale(s, 1); g.fillStyle = '#e0401f'; g.strokeStyle = '#e8c070'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, -10); g.bezierCurveTo(40, -160, 135, -150, 118, -60); g.bezierCurveTo(110, -20, 60, -5, 4, 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#b52a12'; g.beginPath(); g.moveTo(2, 8); g.bezierCurveTo(70, 10, 115, 60, 80, 120); g.bezierCurveTo(55, 150, 20, 100, 2, 40); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff3d8'; g.beginPath(); g.arc(75, -85, 14, 0, 7); g.fill(); g.restore(); };
  wing(1); wing(-1); g.fillStyle = '#111'; g.fillRect(w / 2 - 6, h * .5 - 70, 12, 140);
});
const btMesh = new THREE.Group();
[true, false].forEach(left => { const t = wingTex.clone(); t.needsUpdate = true; t.repeat.set(.5, 1); t.offset.set(left ? 0 : .5, 0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(BT.hx, BT.hy * 2), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, emissive: 0x401005, emissiveIntensity: .6 }));
  m.position.x = left ? -BT.hx / 2 : BT.hx / 2; m.castShadow = true; const h = new THREE.Group(); h.add(m); btMesh.add(h); (btMesh.userData.w = btMesh.userData.w || []).push(h); });
btMesh.children.forEach(c => c.position.y += BT.hy * .85 + .012);
const stand = new THREE.Mesh(new THREE.BoxGeometry(.064, .012, .048), std({ color: 0x15100c, roughness: .3, emissive: 0x3a2a10, emissiveIntensity: .4 })); stand.castShadow = true; btMesh.add(stand);
const bellMat = std({ color: 0xd6aa5a, metalness: .8, roughness: .3 });
[-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.SphereGeometry(.008, 10, 8), bellMat); b.position.set(s * .036, .012, .006); btMesh.add(b); });
scene.add(btMesh);
// 扇
const fanTex = canvasTex(512, 256, (g, w, h) => { const cx = 256, cy = 256, R = 254, a0 = -Math.PI * 5 / 6, a1 = -Math.PI / 6;
  g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d9381e'; g.beginPath(); g.arc(cx, cy, R, a0, a1); g.arc(cx, cy, R * .8, a1, a0, true); g.closePath(); g.fill();
  g.fillStyle = '#d6aa5a'; g.beginPath(); g.arc(cx, cy - R * .6, 30, 0, 7); g.fill();
  g.strokeStyle = '#9b7b45'; g.lineWidth = 2; for (let k = 0; k <= 14; k++) { const a = a0 + k / 14 * (a1 - a0); g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); } });
let fanGeoC = null;
function fanGeo() { if (fanGeoC) return fanGeoC; const R = .16, N = 14, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const phi = -Math.PI / 3 + i / N * (2 * Math.PI / 3), hgt = (i % 2 ? .006 : -.002);
    [.3, 1].forEach((rf, j) => { const r = R * rf; pos.push(r * Math.sin(phi), j ? hgt : hgt * .3, -r * Math.cos(phi) + R / 2); uv.push(.5 + r * Math.sin(phi) / (2 * R), r * Math.cos(phi) / R); });
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return (fanGeoC = g); }
const fanMat = new THREE.MeshStandardMaterial({ map: fanTex, side: THREE.DoubleSide, roughness: .6, emissive: 0x331a08, emissiveIntensity: .5 });
const fanTexC = canvasTex(512, 256, (g, w, h) => { const cx = 256, cy = 256, R = 254, a0 = -Math.PI * 5 / 6, a1 = -Math.PI / 6;
  g.fillStyle = '#eef4fb'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1e4c8a'; g.beginPath(); g.arc(cx, cy, R, a0, a1); g.arc(cx, cy, R * .8, a1, a0, true); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(30,76,138,.7)'; g.lineWidth = 5; for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = a0 + .1; a < a1 - .1; a += .05) { const rr = R * (.5 + k * .09) + Math.sin(a * 22) * 6; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); }
  g.strokeStyle = '#6a7d95'; g.lineWidth = 2; for (let k = 0; k <= 14; k++) { const a = a0 + k / 14 * (a1 - a0); g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); } });
const fanMatC = new THREE.MeshStandardMaterial({ map: fanTexC, side: THREE.DoubleSide, roughness: .6, emissive: 0x0a1a33, emissiveIntensity: .5 });
function makeFan(cpu) { const g = new THREE.Group(); const m = new THREE.Mesh(fanGeo(), cpu ? fanMatC : fanMat); m.castShadow = true; g.add(m); return g; }
// 舞台の見た目
const plankTex = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,${rnd(30, 42)}%,${rnd(24, 32)}%)`; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 32 + 31, w, 1); for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,220,170' : '30,15,5'},.08)`; g.fillRect(Math.random() * w, i * 32 + Math.random() * 31, rnd(20, 90), 1); } } }, [10, 12]);
const sandTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9c497'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,245,220' : '120,95,55'},${rnd(.08, .3)})`; g.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2); } for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(150,120,70,.25)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, k * 44 + 20 + Math.sin(x / 30 + k) * 6); g.stroke(); } }, [12, 12]);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(30, 12, 60, 20), new THREE.MeshStandardMaterial({ color: 0x2c6f9c, roughness: .25, metalness: .3, emissive: 0x0b2a44, emissiveIntensity: .5, flatShading: true }));
sea.rotation.x = -Math.PI / 2; sea.position.set(0, -.02, -9.5); sea.visible = false; scene.add(sea);
const seaBase = sea.geometry.attributes.position.array.slice();
const sun = new THREE.DirectionalLight(0xfff2d8, 0); sun.position.set(-2, 4, 1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -3, near: .5, far: 10 }); sun.target.position.set(0, 0, -2); scene.add(sun); scene.add(sun.target);
function applyLook(look) {
  sea.visible = look === 'beach'; heriG.visible = look === 'zashiki';
  if (look === 'zashiki') { scene.background.set(0x0b0908); scene.fog.color.set(0x0b0908); scene.fog.near = 2.5; scene.fog.far = 6.5; floorMat.map = tat; hemi.intensity = .35; spot.intensity = 2.4; sun.intensity = 0; fill.intensity = .5; }
  if (look === 'engawa') { scene.background.set(0x3a2214); scene.fog.color.set(0x3a2214); scene.fog.near = 2.5; scene.fog.far = 8; floorMat.map = plankTex; hemi.color.set(0xffc890); hemi.intensity = .55; spot.intensity = 1.4; sun.color.set(0xffa860); sun.intensity = .8; fill.intensity = .4; }
  if (look === 'beach') { scene.background.set(0x9cc8e4); scene.fog.color.set(0xb8dcef); scene.fog.near = 4; scene.fog.far = 16; floorMat.map = sandTex; hemi.color.set(0xffffff); hemi.groundColor.set(0x8a7a5a); hemi.intensity = .85; spot.intensity = 0; sun.color.set(0xfff2d8); sun.intensity = 1.2; fill.intensity = 0; }
  floorMat.needsUpdate = true;
}
const dotTex = canvasTex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
// 手もとの扇と狙いの点線
const held = makeFan(); held.scale.setScalar(.72); held.position.set(LAUNCH.x, LAUNCH.y, LAUNCH.z); scene.add(held);
const aGeo = new THREE.BufferGeometry(); aGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(40 * 3), 3));
const aim3 = new THREE.Points(aGeo, new THREE.PointsMaterial({ size: .035, color: 0xffffff, map: dotTex, transparent: true, opacity: 1, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
aim3.frustumCulled = false; aim3.visible = false; scene.add(aim3);
// 衝撃波の輪
const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
ring.rotation.x = -Math.PI / 2; scene.add(ring);
const ring2 = ring.clone(); ring2.material = ring.material.clone(); scene.add(ring2);
// 光の粒
const PN = 260, pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 3), P = [];
for (let i = 0; i < PN; i++) P.push({ life: 9, max: 0 });
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .035, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
pts.frustumCulled = false; scene.add(pts);
let pI = 0;
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xffd36b, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
scene.add(glow);
/* ポストエフェクト：フラッシュ・色収差・放射ブラー */
const FX = { flash: 0, ca: 0, blur: 0 };
let rt = null;
const fxScene = new THREE.Scene(), fxCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fxMat = new THREE.ShaderMaterial({
  uniforms: { tD: { value: null }, uF: { value: 0 }, uCA: { value: 0 }, uB: { value: 0 }, uC: { value: new THREE.Vector2(.5, .5) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D tD; uniform float uF, uCA, uB; uniform vec2 uC; varying vec2 vUv;
    void main(){ vec2 d = vUv - uC; vec3 a = vec3(0.);
      for (int i = 0; i < 12; i++) { float s = 1. - uB * float(i) / 12.;
        a.r += texture2D(tD, uC + d * s * (1. + uCA)).r; a.g += texture2D(tD, uC + d * s).g; a.b += texture2D(tD, uC + d * s * (1. - uCA)).b; }
      vec3 c = a / 12.; c += c * uF * .8; c = mix(c, vec3(1., .97, .9), clamp(uF, 0., 1.) * .8);
      gl_FragColor = linearToOutputTexel(vec4(c, 1.)); }`,
  depthTest: false, depthWrite: false });
fxScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fxMat));
function ensureRT() { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); if (rt && rt.width === s.x && rt.height === s.y) return; if (rt) rt.dispose();
  rt = (renderer.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget) ? new THREE.WebGLMultisampleRenderTarget(s.x, s.y) : new THREE.WebGLRenderTarget(s.x, s.y); }
function burst(x, y, z, n, sp, cols) { for (let i = 0; i < n; i++) { const p = P[pI]; const k = pI * 3; pI = (pI + 1) % PN;
  const a = Math.random() * 6.28, b = Math.random() * 3.14 - 1.57, s = rnd(.3, 1) * sp;
  Object.assign(p, { x, y, z, vx: Math.cos(a) * Math.cos(b) * s, vy: Math.abs(Math.sin(b)) * s + sp * .4, vz: Math.sin(a) * Math.cos(b) * s, life: 0, max: rnd(.5, 1.1) });
  const c = pick(cols); pCol[k] = c[0]; pCol[k + 1] = c[1]; pCol[k + 2] = c[2]; } pGeo.attributes.color.needsUpdate = true; }
function updP(dt) { for (let i = 0; i < PN; i++) { const p = P[i]; if (p.life < p.max) { p.life += dt; p.vy -= 3 * dt; p.vx *= .97; p.vz *= .97; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.life < p.max ? Math.max(p.y, .01) : -9; pPos[i * 3 + 2] = p.z; } else pPos[i * 3 + 1] = -9; } pGeo.attributes.position.needsUpdate = true; }

export { renderer, scene, camera, CAM, LOOK, spot, pillowMesh, btMesh, makeFan, sea, seaBase, applyLook, held, aGeo, aim3, ring, ring2, glow, FX, fxScene, fxCam, fxMat, ensureRT, burst, updP };
export const getRT = () => rt;
