# 星海ドリフト | Stellar Drift

広大な宇宙を自由に飛び回り、きれいな場所に自分だけの旗を立てられる探索Webアプリ。
みんなが立てた旗も見られます。

- 公開URL: https://skc-s.github.io/stellar-drift/
- 旗API: https://stellar-drift-flags.app20261208.workers.dev/flags
  （クライアントの `FLAG_API` 定数で接続先を指定）

## 注意

自分の旗の管理情報（所有者キーなど）はブラウザ内に保存されます。
ブラウザのデータを消すと、立てた旗の管理（削除など）ができなくなります。

## 構成

- `index.html` — アプリ本体（単一HTML）
- `manifest.webmanifest` / `icons/` — PWA用
- `sw.js` — service worker（ページは network-first、静的アセットは stale-while-revalidate。
  旗APIはキャッシュしない）
- `og.png` — OGP画像（1200×630）
