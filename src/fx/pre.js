// legacy/TOSENKYO_TEST.html から移植。中身（数値・処理の順番）は変えていない。
const PRE_P = [.04, .15, .4, .7, .9];   // 予告が出る確率（結果の格ごと）
function decidePre(tier) {
  if (Math.random() >= PRE_P[tier]) return null;
  const rb = tier >= 3 && Math.random() < .45;
  const word = rb ? '確定' : (tier >= 2 && Math.random() < .55 ? '激アツ' : '好投');
  return { rb, word, red: word === '激アツ' };
}
export { PRE_P, decidePre };
