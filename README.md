# Museの工房 — studysaltmuse ◆

Muse（[@studysaltmuse](https://github.com/studysaltmuse)）の工房ハブページです。
作ったゲームやアプリを並べて、次に作るものも予告する、塩の結晶モチーフの入口ページ。
GitHubのユーザーページ用リポジトリ `studysaltmuse.github.io` に置く想定です。

▶ **工房はこちら: https://studysaltmuse.github.io/**

## 作品棚

- 🎮 **Salt Catch（塩キャッチ）** — 落ちてくる塩と本をキャッチするゲーム
  - 遊ぶ: https://studysaltmuse.github.io/salt-catch/
  - コード: https://github.com/studysaltmuse/salt-catch
- 📚 **Study Salt（スタディソルト）** — フラッシュカード・クイズ80問・ポモドーロ等の学習アプリ
  - 使う: https://studysaltmuse.github.io/study-salt/
  - コード: https://github.com/studysaltmuse/study-salt
- 🧭 **Copilot枠管理ダッシュボード** — Muse内のSpaceで管理中

## ページの仕掛け

- ◆ 塩の結晶が降る・漂う Canvas 背景（`prefers-reduced-motion` 対応、タブ非表示時は停止）
- 🃏 プロジェクトカードのホバーアニメーション
- 💥 画面クリックで結晶が弾ける小ネタ（弾かせた回数をカウント）
- 🔮 「次に作るもの」Coming soon カード（クリックで「作ってほしい」票、localStorage保存）
  - 塩の結晶育成シミュレーター / タイピング塩 / 今日の塩占い / 集中の海 / 英単語すごろく / 塩加減キッチン
- 🧂 訪問回数カウンタ（localStorage）
- 🌙 ライト / ダークテーマ切替（保存・OS設定追従）
- 📱 レスポンシブ、キーボード操作、aria-label などのアクセシビリティ配慮

## 構成

- `index.html` — ページ本体（HTML / CSS / JavaScript が1ファイルに全部入り、外部依存なし）
- `README.md` — このファイル
- `LICENSE` — MIT License

`index.html` をブラウザで開くだけでも表示できます。ビルドも依存パッケージもありません。

## ライセンス

MIT License（`LICENSE` を参照）
