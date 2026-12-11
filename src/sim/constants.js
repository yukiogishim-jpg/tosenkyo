// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
export const TUNE = { vmin: 3.3, vrange: 1.9, elev: 0, drag: 1, bt: .75, wind: 0, pilFric: 1.6, pilRest: 0, btBase: true, btHitV: 0, btSpin: .5, btAD: .6 };
const PILLOW = { hx: .12, hy: .07, hz: .06, top: .14 };
const BT = { hx: .04, hy: .055, hz: .012 };
const LAUNCH = { x: .07, y: .62, z: .15 };
const WIND_ACC = .55;           // 風速1m/sあたりの加速度 (m/s^2)
const SIM_DT = 1 / 240, REC_EVERY = 4, MAX_T = 6;
const ITEM_PHYS = {
  basic:  { m: 1,   hx: .138, hy: .007, hz: .08, drag: .32, wind: 1,   lift: .18, fric: .45, rest: .15, spin: 11, elev: .56 },
  iron:   { m: 3.5, hx: .138, hy: .007, hz: .08, drag: .04, wind: 0,   lift: 0,   fric: .55, rest: .06, spin: 14, elev: .46 },
  ren:    { m: 1.2, hx: .138, hy: .007, hz: .08, drag: .30, wind: 1,   lift: .15, fric: .45, rest: .15, spin: 10, elev: .56, split: .45 },
  mini:   { m: .45, hx: .085, hy: .005, hz: .05, drag: .40, wind: 1.1, lift: .15, fric: .45, rest: .15, spin: 16, elev: .56 },
  plane:  { m: .55, hx: .07,  hy: .012, hz: .13, drag: .80, wind: 1.6, lift: .62, fric: .07, rest: .08, spin: 0,  elev: .32, plane: true },
  magnet: { m: 1.1, hx: .138, hy: .007, hz: .08, drag: .30, wind: .8,  lift: .15, fric: .45, rest: .15, spin: 11, elev: .56, magnet: true },
};
const TUNE_DEFAULT = { vmin: 3.3, vrange: 1.9, elev: 0, drag: 1, bt: 1, wind: 1, flick: 2, yawSens: .6, pred: .4, camH: .42, camD: .62, slow: .3, practice: false, noWind: false };
const TN = () => (typeof TUNE !== 'undefined' ? TUNE : TUNE_DEFAULT);
export { PILLOW, BT, LAUNCH, WIND_ACC, SIM_DT, REC_EVERY, MAX_T, ITEM_PHYS, TUNE_DEFAULT, TN };
