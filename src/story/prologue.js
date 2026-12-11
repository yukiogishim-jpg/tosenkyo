// プロローグの台本データ（docs/prologue_script.md と同じ内容）。
// 台詞を直すときはここを書き換える。{name} はプレイヤーが決めた名前に置き換わる。
//   bg: 背景  rain: 雨（true/false）  telop: 大きな文字  show/hide: 立ち絵
//   say: 台詞（who: hero/kiri/kage/null, face: 表情, move: 動き）
//   choice: 選択肢  cutin: 勝負のカットイン  fx: 画面効果  name: 名前入力
// 動き（move）：bounce 跳ねる / shake 揺れる / zoom 寄る / tremble 震える / jump 飛び上がる

export const OPENING = [
  { bg: 'black', rain: true },
  { telop: '東京。\n雨が、もう四十日やまない。' },
  { telop: '「隅田川の水位が、観測史上最高に……」\n「都内各地で、原因不明の突風……」', small: true },
  { title: true },
  { bg: 'alley', rain: true },
  { show: 'hero', pose: 'trouble', pos: 'center', enter: 'left' },
  { say: 'はぁ、はぁ……なんなんだよ、この雨……！', who: 'hero', face: 'trouble', move: 'shake' },
  { bg: 'shrine' },
  { say: '……ん？　扇？', who: 'hero', face: 'normal' },
  { say: '（祠の中に、黒い枕と赤い蝶の置物。そして、閉じた扇がひとつ）', who: null },
  { say: '（扇に、そっと手をのばす——）', who: null },
  { fx: 'thunder' },
  { hide: 'hero' },
  { show: 'kiri', face: 'smug', pos: 'center', enter: 'pop' },
  { say: 'やっと来たでやんすね！　この扇に触れるたぁ、ただ者じゃねえでやんす！', who: 'kiri', face: 'smug', move: 'jump' },
  { show: 'hero', pose: 'trouble', pos: 'left', enter: 'left', small: true },
  { say: 'うわっ！？　しゃべった！', who: 'hero', face: 'trouble', move: 'shake' },
  { say: '僕は桐壺。源氏物語、五十四帖の一番手。この祠を守る番人でやんす！', who: 'kiri', face: 'smug', move: 'bounce' },
  { choice: [
    { label: '……おばけ？', then: [
      { say: '誰がおばけでやんすか！　銘霊！　め・い・れ・い、でやんす！', who: 'kiri', face: 'angry', move: 'jump' },
      { say: 'ご、ごめん……', who: 'hero', face: 'trouble' },
    ] },
    { label: '番人って？', then: [
      { say: 'よくぞ聞いてくれたでやんす！　扇の技『銘』を守る精霊、それが僕ら銘霊でやんす！', who: 'kiri', face: 'smile', move: 'bounce' },
    ] },
  ] },
  { say: '……この雨、おかしいと思わねえでやんすか', who: 'kiri', face: 'serious', move: 'zoom' },
  { say: '……思うよ。四十日もやまないなんて、ふつうじゃない', who: 'hero', face: 'normal' },
  { say: '封印が破られて、僕の仲間が五十三体、東京じゅうに散っちまった。雨も風も、あいつらが暴れてるせいでやんす', who: 'kiri', face: 'serious' },
  { say: '止められるのは、扇を投げる者だけ。……けど、半端なやつに扇は渡せねえでやんす', who: 'kiri', face: 'serious' },
  { say: 'おめえさんの一投、僕に見せてもらうでやんす！', who: 'kiri', face: 'angry', move: 'shake', fx: 'shake' },
  { show: 'hero', pose: 'fire', pos: 'left', small: true },
  { say: '……よくわかんないけど、おれでいいなら、やってやる！', who: 'hero', face: 'fire', move: 'bounce' },
  { cutin: '投扇勝負', sub: 'vs 桐壺' },
];

// チュートリアル戦で、その場その場に出る桐壺の指南
export const TIPS = {
  start: { face: 'smile', text: '画面に指を置いて、下へ引くでやんす。引いた長さが強さ。離したら飛ぶでやんす！' },
  pull: { face: 'normal', text: '光る点線が扇の通り道でやんす。蝶の近くを通ると金色になって『ねらい◎』！' },
  yaw: { face: 'normal', text: '横にずらすと、反対側へ曲がるでやんす' },
  timer5: { face: 'surprised', text: '赤くなったら急ぐでやんす！　時間切れは0点でやんすよ！' },
  mei: { face: 'smug', text: '今のが『銘』！　扇と蝶と枕の止まった形で決まるでやんす。むずかしい形ほど点が高えでやんす！' },
  tenarai: { face: 'serious', text: '手習……蝶が倒れなかったでやんす。{hint}' },
  cpu: { face: 'smug', text: '次は僕の番でやんす！　よーく見とくでやんす！' },
  kaishinTip: { face: 'serious', text: '引いてる間、外から輪っかが縮んでくるでやんす。力の輪にぴったり重なった瞬間に離すと『会心』！　手ぶれがなくなるでやんす！' },
  kaishin: { face: 'smile', text: 'それでやんす！　その呼吸、忘れるんじゃねえでやんすよ！' },
};

export const LOSE = [
  { bg: 'shrine', rain: true },
  { show: 'kiri', face: 'smile', pos: 'center', enter: 'pop' },
  { say: 'まだまだでやんすね！　もう一回、来いでやんす！', who: 'kiri', face: 'smile', move: 'bounce' },
  { cutin: '再勝負', sub: 'vs 桐壺' },
];

export const AFTER = [
  { bg: 'shrine', rain: true },
  { show: 'kiri', face: 'surprised', pos: 'center', enter: 'pop' },
  { say: '……まっすぐな、いい一投でやんした', who: 'kiri', face: 'moved', move: 'tremble' },
  { show: 'hero', pose: 'normal', pos: 'left', enter: 'left', small: true },
  { say: 'へへっ。おれ、こういうのは負けたくないんだ', who: 'hero', face: 'normal', move: 'bounce' },
  { say: '気に入った！　今日から僕は、おめえさんの相棒でやんす！', who: 'kiri', face: 'smile', move: 'jump' },
  { hide: 'kiri', fx: 'flash' },
  { say: '（桐壺が光になって、扇に飛びこんだ。扇に、桐の模様が浮かぶ）', who: null },
  { badge: '銘霊帳　1 / 54' },
  { show: 'kiri', face: 'serious', pos: 'right', enter: 'pop', small: true },
  { say: '封印を解いたのは、影晴明ってやつでやんす', who: 'kiri', face: 'serious' },
  { bg: 'dark', rain: false },
  { hide: 'hero' }, { hide: 'kiri' },
  { show: 'kage', pos: 'center', enter: 'fade' },
  { say: '……ほう。一帖、取り戻したか。だが、残りは五十三。', who: 'kage', move: 'zoom' },
  { say: 'この都の物語は、我が書き換える', who: 'kage' },
  { hide: 'kage' },
  { bg: 'shrine', rain: true, fx: 'thunder' },
  { show: 'kiri', face: 'angry', pos: 'right', enter: 'pop', small: true },
  { say: 'あの野郎……！　五十四帖ぜんぶ取り戻して、東京の空を晴らすでやんす！', who: 'kiri', face: 'angry', move: 'shake' },
  { show: 'hero', pose: 'fire', pos: 'left', enter: 'left', small: true },
  { say: '五十四……上等だ。全部まとめて、おれが鎮めてやる！', who: 'hero', face: 'fire', move: 'bounce' },
  { say: 'そういや、まだ聞いてなかったでやんすね。おめえさん、名は？', who: 'kiri', face: 'normal', move: 'zoom' },
  { name: true },
  { say: '{name}……いい名でやんす！　よろしく頼むでやんすよ、相棒！', who: 'kiri', face: 'smile', move: 'jump' },
  { hide: 'hero' }, { hide: 'kiri' },
  { bg: 'dawn', rain: false },
  { telop: '第一章　浅草\n― 豪雨と下町の銘霊 ―' },
];
