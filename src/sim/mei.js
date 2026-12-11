// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
import CANNON from 'cannon';
import { PILLOW, TN } from './constants.js';
/* 源氏物語形式の銘定（形で判定） */
const MEI = {
  yume:     { name: '夢浮橋', read: 'ゆめのうきはし', pts: 100, how: '蝶が立ったまま、扇が枕と蝶にかかって浮く' },
  kiri:     { name: '桐壺',   read: 'きりつぼ',       pts: 75,  how: '扇が枕に乗り、落ちた蝶が立っている' },
  mio:      { name: '澪標',   read: 'みおつくし',     pts: 45,  how: '扇が枕に乗り、蝶は倒れている' },
  uki:      { name: '浮舟',   read: 'うきふね',       pts: 30,  how: '蝶が扇の上に立つ' },
  kobai:    { name: '紅梅',   read: 'こうばい',       pts: 20,  how: '蝶が立ち、扇が枕と蝶に支えられて立つ' },
  takekawa: { name: '竹河',   read: 'たけかわ',       pts: 15,  how: '蝶が落ち、扇が両端を上げて立つ' },
  hananoen: { name: '花宴',   read: 'はなのえん',     pts: 13,  how: '蝶が枕から宙吊りになる' },
  suma:     { name: '須磨',   read: 'すま',           pts: 10,  how: '蝶が落ち、そばで扇が枕にもたれる' },
  yugiri:   { name: '夕霧',   read: 'ゆうぎり',       pts: 8,   how: '蝶の上に扇が被さる' },
  yugao:    { name: '夕顔',   read: 'ゆうがお',       pts: 8,   how: '蝶が落ち、扇が蝶の下に入る' },
  usugumo:  { name: '薄雲',   read: 'うすぐも',       pts: 8,   how: '扇が枕にもたれ、蝶が扇の下にある' },
  asagao:   { name: '朝顔',   read: 'あさがお',       pts: 7,   how: '蝶が扇の骨の上に乗る' },
  suzumushi:{ name: '鈴虫',   read: 'すずむし',       pts: 7,   how: '蝶が扇の骨の下にある' },
  agemaki:  { name: '総角',   read: 'あげまき',       pts: 5,   how: '蝶が落ち、扇が親骨で立つ' },
  matsukaze:{ name: '松風',   read: 'まつかぜ',       pts: 5,   how: '蝶が枕の上で倒れる' },
  miyuki:   { name: '行幸',   read: 'みゆき',         pts: 3,   how: '蝶が落ち、扇が枕にもたれる' },
  fujibakama:{ name: '藤袴',  read: 'ふじばかま',     pts: 3,   how: '蝶は残り、扇が要を上にして枕にもたれる' },
  sekiya:   { name: '関屋',   read: 'せきや',         pts: 2,   how: '蝶は残り、扇が枕にもたれる' },
  hanachiru:{ name: '花散里', read: 'はなちるさと',   pts: 1,   how: '蝶が落ち、扇・蝶・枕がばらばら' },
  tenarai:  { name: '手習',   read: 'てならい',       pts: 0,   how: '蝶は倒れず、扇が畳に落ちる' },
};
const MEI_TIER = pts => pts >= 75 ? 4 : pts >= 20 ? 3 : pts >= 7 ? 2 : pts >= 1 ? 1 : 0;
function judge(fans, bt, P) {
  const px = P.px, pz = P.pz, top = PILLOW.top;
  const bp = bt.position;
  const bUp = bt.quaternion.vmult(new CANNON.Vec3(0, 1, 0));
  const fell = bp.y < top;
  const upright = bUp.y > .8, uprightL = bUp.y > .6;
  const distBox = (x, y, z) => { const dx = Math.max(Math.abs(x - px) - PILLOW.hx, 0), dy = Math.max(y - top, 0, -y), dz = Math.max(Math.abs(z - pz) - PILLOW.hz, 0); return Math.hypot(dx, dy, dz); };
  const BASEJ = !!TN().btBase;
  const bc = BASEJ ? new CANNON.Vec3(bp.x + bUp.x * .05, bp.y + bUp.y * .05, bp.z + bUp.z * .05) : bp;
  const hanging = fell && bp.y > (BASEJ ? .03 : .05) && distBox(bp.x, bp.y, bp.z) < .04 && bUp.y < .9;
  let best = null;
  const pickM = k => { if (!best || MEI[k].pts > MEI[best].pts) best = k; };
  for (const f of fans) {
    const fp = f.position;
    const n = f.quaternion.vmult(new CANNON.Vec3(0, 1, 0));      // 扇の面の向き
    const zAx = f.quaternion.vmult(new CANNON.Vec3(0, 0, 1));    // 要の方向
    const tilt = Math.abs(n.y);                                   // 1=平ら 0=垂直
    const overPil = Math.abs(fp.x - px) < PILLOW.hx + .05 && Math.abs(fp.z - pz) < PILLOW.hz + .05;
    const onPillow = overPil && fp.y > top - .01 && tilt > .6;
    const nearPil = distBox(fp.x, fp.y, fp.z) < .07;
    const lean = !onPillow && nearPil && tilt < .93 && fp.y > .015 && fp.y < top + .03;
    const standing = tilt < .5 && fp.y > .03 && !lean;
    const pivotUp = zAx.y > .3;
    const dxz = Math.hypot(fp.x - bp.x, fp.z - bp.z), dxc = Math.hypot(fp.x - bc.x, fp.z - bc.z);
    // 扇の座標系での蝶の位置（要に近いか）
    const rel = new CANNON.Vec3(bc.x - fp.x, bc.y - fp.y, bc.z - fp.z);
    const relZ = rel.dot(zAx);
    const nearRib = relZ > .035;
    if (uprightL && fp.y > (fell ? .05 : top + .008) && tilt < .985 && dxz < .2 && (fell ? distBox(fp.x, fp.y, fp.z) < .09 : true)) pickM('yume');
    if (onPillow && fell && uprightL) pickM('kiri');
    if (onPillow && fell) pickM('mio');
    if (uprightL && bp.y > fp.y + (BASEJ ? .003 : .015) && dxz < .14 && fp.y < top) pickM('uki');
    if (uprightL && lean && dxz < .17) pickM('kobai');
    if (fell && standing) pickM(pivotUp ? 'agemaki' : 'takekawa');
    if (hanging) pickM('hananoen');
    if (fell && lean && Math.hypot(fp.x - bp.x, fp.z - bp.z) < .25) pickM('suma');
    if (fell && !uprightL && dxc < .12 && fp.y > bc.y && fp.y - bc.y < .1) pickM(nearRib ? 'suzumushi' : 'yugiri');
    if (fell && !uprightL && dxc < .12 && bc.y > fp.y && bc.y - fp.y < .1) pickM(nearRib ? 'asagao' : 'yugao');
    if (lean && dxc < .15 && bc.y < fp.y + .02) pickM('usugumo');
    if (fell && lean) pickM('miyuki');
    if (!fell && lean) pickM(pivotUp ? 'fujibakama' : 'sekiya');
  }
  if (!best) {
    if (!fell && bUp.y < .5) best = 'matsukaze';
    else best = fell ? 'hanachiru' : 'tenarai';
  } else if (!fell && bUp.y < .5 && MEI[best].pts < MEI.matsukaze.pts) best = 'matsukaze';
  const m = MEI[best];
  return { r: MEI_TIER(m.pts), fell, mei: best };
}

export { MEI, MEI_TIER, judge };
