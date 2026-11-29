/**
 * Muse 招待コード掲示板 - 投稿受付・一覧配信（Google Apps Script）
 *
 * 使い方:
 *   1. 個人の Google アカウントで空のスプレッドシートを作成する
 *   2. そのシートの「拡張機能 > Apps Script」を開き、このコードを貼る
 *   3. 「デプロイ > 新しいデプロイ > ウェブアプリ」で、
 *      実行ユーザー「自分」、アクセスできるユーザー「全員」にして公開する
 *   4. 発行された URL（.../exec）を掲示板ページの CONFIG.gasUrl に入れる
 *
 * データは同じスプレッドシートの「posts」シートに貯まります。
 * 問題のある投稿は、シートの行を削除すれば掲示板から消えます。
 */

var SHEET_NAME = 'posts';
var CODE_COOLDOWN_MIN = 20; // 同じコードの再投稿クールダウン（分）
var GLOBAL_PER_MIN = 3;     // 全体の流量制限（1分あたりの最大投稿数）
var MAX_POSTS = 100;        // 一覧で返す最大件数

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['timestamp', 'code', 'name']);
  }
  return sh;
}

function doGet(e) {
  var sh = getSheet_();
  var values = sh.getDataRange().getValues();
  var posts = [];
  for (var i = values.length - 1; i >= 1; i--) {
    var code = String(values[i][1] || '').trim();
    if (!code) continue;
    posts.push({
      code: code,
      name: String(values[i][2] || ''),
      ts: new Date(values[i][0]).getTime()
    });
    if (posts.length >= MAX_POSTS) break;
  }
  var body = JSON.stringify({ ok: true, posts: posts });
  var cb = e && e.parameter && e.parameter.callback;
  if (cb) {
    return ContentService
      .createTextOutput(cb + '(' + body + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(body)
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = (e && e.parameter) || {};
    if (String(p.website || '') !== '') {
      return resultPage_('NG'); // ハニーポット（bot対策の隠し欄）
    }
    var code = String(p.code || '').trim().toUpperCase();
    var name = String(p.name || '').trim().slice(0, 20);

    if (!/^[A-Z0-9]{6}$/.test(code)) {
      return resultPage_('NG');
    }

    var sh = getSheet_();
    var values = sh.getDataRange().getValues();
    var now = Date.now();
    var recentGlobal = 0;
    for (var i = 1; i < values.length; i++) {
      var c = String(values[i][1] || '').trim().toUpperCase();
      if (c === code) {
        return resultPage_('DUP'); // すでに掲載されているコード
      }
      if (now - new Date(values[i][0]).getTime() < 60 * 1000) recentGlobal++;
    }

    // 削除済みコードのすぐの再投稿を防ぐクールダウン
    var cache = CacheService.getScriptCache();
    if (cache.get('cd_' + code)) {
      return resultPage_('COOLDOWN');
    }
    if (recentGlobal >= GLOBAL_PER_MIN) {
      return resultPage_('BUSY');
    }

    sh.appendRow([new Date(), code, name]);
    cache.put('cd_' + code, '1', CODE_COOLDOWN_MIN * 60);

    // 管理人（スクリプトのオーナー）へ新規投稿をメールで知らせる
    try {
      var to = Session.getActiveUser().getEmail();
      if (to) {
        MailApp.sendEmail(
          to,
          '[Muse掲示板] 新しい投稿: ' + code,
          'コード: ' + code + '\n名前: ' + (name || '(なし)') +
          '\n\n問題があればスプレッドシートの行を削除してください。'
        );
      }
    } catch (err) { /* 通知メールは失敗しても投稿は成立させる */ }

    return resultPage_('OK');
  } finally {
    lock.releaseLock();
  }
}

// フォーム送信（iframe）向けの簡易応答ページ。結果の判定はページ側が一覧再取得で行う
function resultPage_(status) {
  return HtmlService.createHtmlOutput(
    '<html><body><script>window.name="' + status + '";</script></body></html>'
  );
}
