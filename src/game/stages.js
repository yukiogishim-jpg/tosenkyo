// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
const TIME_LIMIT = 15, THROWS = 5;
const STAGES = [
  { act: '第一幕', name: '座敷', look: 'zashiki', gim: '静かな夜の座敷。風はない。', foe: '小春', rank: '見習いの舞妓', sp: .07, sy: .06, read: 0, wind: 0, windVar: 0, gust: 1, floorFric: null, px: 0, pz: -2 },
  { act: '第二幕', name: '縁側', look: 'engawa', gim: '夕暮れの縁側。<b>風向きと強さが毎投変わる。</b>', foe: '宗右衛門', rank: '風流な隠居', sp: .045, sy: .04, read: .7, wind: 0, windVar: 2.2, gust: 1.3, floorFric: .3, px: .1, pz: -2.1 },
  { act: '第三幕', name: '海辺', look: 'beach', gim: '浜辺の勝負。<b>強い海風と突風</b>。砂の上は扇が滑らない。', foe: '鉄蔵', rank: '漁師の親方', sp: .03, sy: .028, read: .95, wind: 2.4, windVar: 1.2, gust: 2.4, floorFric: 1.3, px: -.08, pz: -2.2 },
];
export { TIME_LIMIT, THROWS, STAGES };

// 物語モード：プロローグのチュートリアル戦（相手は桐壺）。3投ずつ、手加減あり（小春より少し弱い）
export const TUTORIAL = {
  act: 'プロローグ', name: '雨の路地', look: 'zashiki', gim: '', foe: '桐壺', rank: '第一帖の番人',
  sp: .09, sy: .08, read: 0, wind: 0, windVar: 0, gust: 1, floorFric: null, px: 0, pz: -2, throws: 3,
};
