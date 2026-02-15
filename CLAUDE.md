# CLAUDE.md

このファイルは、Claude Code (claude.ai/code) がこのリポジトリで作業する際のガイドです。

## プロジェクト概要

HTML、CSS、JavaScript のみで構成された静的なポートフォリオサイト。ビルドツール、パッケージマネージャー、フレームワークは使用していない。

## 開発

ローカルでプレビューするには、`index.html` をブラウザで開くか、任意の静的ファイルサーバーを使用する：

```
python3 -m http.server 8000
```

## 構成

- `index.html` — メインページのマークアップ
- `style.css` — スタイル
- `script.js` — クライアント側の動作
