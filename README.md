# 投扇興 ― 五十四帖の封印 ―

扇を投げて枕の上の蝶を落とし、源氏物語の「銘」で点を競う、スマホ向けの3D物理ゲーム。

- スマホで遊ぶ（プレビュー）：https://yukiogishim-jpg.github.io/tosenkyo/ （`main` に入ると自動で更新）
- 作業ルールと決まったこと：`CLAUDE.md`
- ストーリー：`docs/story.md`
- 移植前の元の版：`legacy/TOSENKYO_TEST.html`（参照用）

## 開発
```
npm install
npm run dev       # 開発サーバー
npm test          # テスト（元の版と物理が一致するか、出現率、CPU）
npm run balance   # 銘の出現率レポート（1幕700投ずつ）
npm run build     # dist/ に Web 版を作る
```

## フォルダ
- `src/sim/` 物理と銘の判定（Node でも動く）
- `src/game/` 幕（ステージ）と CPU の狙い
- `src/fx/` 予告カットイン
- `src/render/` three.js の場面・扇・蝶・枕・光の演出
- `src/audio/` 効果音の合成
- `src/ui/` 銘帳
- `src/main.js` 対戦の進行・操作・毎フレームの描画
