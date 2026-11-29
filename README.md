# Muse 招待コード掲示板（GitHub Pages）

GitHub Pages で動く、Muse 招待コードの共有掲示板です。
トップに管理人のコードを固定表示し、みんなの投稿はページ内の匿名フォームから受け付けます。受け口は Google Apps Script（GAS）、保存先は管理人の Google スプレッドシートです。

- 公開URL: https://nekowasa.github.io/muse-invite/
- 投稿方式: コード必須・名前任意・文章なし。同じコードの再投稿は20分クールダウン、掲載済みコードは重複投稿不可

## ファイル構成

- `index.html` … 掲示板ページ本体（これ1枚で動きます）
- `gas/Code.gs` … GAS のコード原本（デプロイは管理人の個人 Google アカウント側）
- `.github/ISSUE_TEMPLATE/share-invite-code.yml` … 旧方式（GitHub Issues）の名残。現在は未使用

## 設置メモ

- Pages は `gh-pages` ブランチから配信。`index.html` の変更は `main` と `gh-pages` の両方へ push する
- GAS はスプレッドシートに紐づくスクリプトとして作成し、ウェブアプリ（実行: 自分／アクセス: 全員）でデプロイする
- GAS の URL は `index.html` の `CONFIG.gasUrl` に入れる。再デプロイで URL が変わったら差し替える

## 運用

- **管理人コードの使用回数が増えたら**：`index.html` の `CONFIG.adminUsed` を書き換えて両ブランチへ push する
- **投稿を消したいとき**：スプレッドシート（シート名 `posts`）の該当行を削除すると一覧から消える
- **新しい投稿の検知**：投稿があると GAS から管理人のメールへ通知が届く
- **投稿の並び**：新しい投稿が上に来ます

## 方式の履歴

- 2026-11-29 昼: GitHub Issues 方式で公開（投稿に GitHub アカウントが必要だった）
- 2026-11-29 夜: GAS 匿名フォーム方式へ切替（アカウント不要に）。Issues 側の投稿はテスト1件のみで移行対象なし
