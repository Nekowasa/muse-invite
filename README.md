# Muse 招待コード掲示板（GitHub Pages）

GitHub Pages で動く、Muse 招待コードの共有掲示板です。
トップに管理人のコードを固定表示し、みんなの投稿は GitHub Issues から自動で読み込んで表示します（サーバー代・裏側の管理は不要です）。

## ファイル構成

- `index.html` … 掲示板ページ本体（これ1枚で動きます）
- `.github/ISSUE_TEMPLATE/share-invite-code.yml` … 投稿用フォームの定義

## 設置手順

1. GitHub で **Nekowasa** アカウントに、名前が **muse-invite** のリポジトリを **Public** で新規作成する（README などの初期ファイルは付けない）
2. このフォルダの中身を、フォルダ構成そのままでリポジトリへアップロードする
   - `index.html` はリポジトリの直下
   - `.github/ISSUE_TEMPLATE/share-invite-code.yml` もそのままの場所に置く（GitHub の Web 画面では `.github` フォルダが作りにくい場合は、ファイル作成画面でパスを `.github/ISSUE_TEMPLATE/share-invite-code.yml` と入力すると自動でフォルダができます）
3. リポジトリの **Settings → Pages** を開き、**Build and deployment** の Source を **Deploy from a branch**、Branch を **main** / **/ (root)** にして Save する
4. 数分待つと公開されます。URL は **https://nekowasa.github.io/muse-invite/**
5. 公開されたら、Issues の画面でラベル **invite-code** があることを確認する（テンプレートから投稿すると自動で付きます。ラベル自体が無い場合は Issues → Labels から `invite-code` を新規作成してください）

## 運用

- **管理人コードの使用回数が増えたら**：`index.html` の先頭にある設定（`CONFIG`）の `adminUsed` の数字を書き換えてコミットします。残り回数の表示が追随します
- **投稿を消したいとき**：対象の Issue を Close すると、ページの一覧から消えます（表示対象は Open の Issue だけです）
- **投稿の並び**：新しい投稿が上に来ます

## 方式の切り替えについて

投稿の受け方（現在は GitHub Issues 方式）は、`index.html` の「データ読み込み層」と書かれた部分と投稿ボタンのリンク先だけで決まっています。
匿名フォーム方式（Google Apps Script などの受け口）に変える場合は、その部分だけを差し替えます。ページのデザイン・管理人コードの固定表示・説明文はそのまま使えます。
ただし、Issues に貯まった過去の投稿は自動では移行しません（件数が少ないうちは手作業で移せます）。
