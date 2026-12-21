/**
 * SG COMM 홈페이지 · 관리자 바로 반영 서버
 * ────────────────────────────────────────────────────────────
 * 대표님이 관리자 모드(수정 모드)에서 고친 글 · 사진을 받아
 * 홈페이지 저장소(brizymedia/sg-comm, main 가지)에 곧바로 커밋합니다.
 * 커밋되면 GitHub Pages 가 1~2분 안에 사이트를 다시 올립니다.
 *
 * 안전장치
 *   - 관리자 비밀번호(ADMIN_PW)가 맞아야만 움직입니다. 틀리면 2초 늦게 거절.
 *   - 고칠 수 있는 것은 「지금 페이지에 이미 있는 글」뿐입니다. 원래 글(old)을 원본에서
 *     찾지 못하면 그 항목은 건너뜁니다. <head> · <script> 안은 절대 건드리지 않습니다.
 *   - 새 글은 굵게 · 줄바꿈 · 링크 같은 글자 꾸밈만 남기고 나머지 태그 · 속성은 지웁니다.
 *   - 사진은 assets/img/ 안에 이미 있는 파일만 같은 이름으로 바꿉니다(최대 4MB).
 *   - 정해진 7개 페이지만 고칩니다.
 *
 * 설치 방법은 같은 폴더의 README.md 를 보세요.
 * 비밀번호 · 토큰은 이 파일에 적지 말고 「스크립트 속성」에 넣습니다.
 *   ADMIN_PW       관리자 비밀번호 (홈페이지 관리자 모드 비밀번호와 같은 값)
 *   GITHUB_TOKEN   GitHub 토큰 (sg-comm 저장소 Contents 읽기 · 쓰기)
 *   GITHUB_REPO    brizymedia/sg-comm
 */

var PAGES = ['index.html', 'about.html', 'service.html', 'equipment.html', 'portfolio.html', 'notice.html', 'contact.html'];
var BRANCH = 'main';
var INLINE = { b: 1, em: 1, i: 1, small: 1, br: 1, strong: 1, span: 1, a: 1, time: 1, u: 1 };
var MAX_IMG = 4 * 1024 * 1024;

function 설정(k) {
  var v = PropertiesService.getScriptProperties().getProperty(k);
  if (!v) throw new Error('스크립트 속성에 ' + k + ' 가 없습니다. README 2단계를 확인해 주세요.');
  return v;
}

/* 권한 요청 창을 띄우기 위한 함수 — 편집기에서 한 번 실행 */
function 권한받기() {
  UrlFetchApp.fetch('https://api.github.com/rate_limit', { muteHttpExceptions: true });
  Logger.log('권한 확인 완료 — 이제 배포를 새 버전으로 다시 해 주세요.');
}

/* 설치 점검 — 편집기에서 실행하면 로그에 결과 */
function 점검() {
  ['ADMIN_PW', 'GITHUB_TOKEN', 'GITHUB_REPO'].forEach(function (k) {
    Logger.log(k + ': ' + (PropertiesService.getScriptProperties().getProperty(k) ? '있음' : '── 없음 ──'));
  });
  var r = gh('GET', '/git/ref/heads/' + BRANCH);
  Logger.log('저장소 연결 정상 — main 최신 커밋 ' + r.object.sha.slice(0, 7));
}

function doGet() {
  var ready = {};
  ['ADMIN_PW', 'GITHUB_TOKEN', 'GITHUB_REPO'].forEach(function (k) { ready[k] = !!PropertiesService.getScriptProperties().getProperty(k); });
  return out({ ok: true, name: 'SG COMM 관리자 바로 반영 서버', version: '2026-12-21a', ready: ready });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var req = JSON.parse(e.postData.contents);
    if (!req || typeof req.pw !== 'string' || req.pw !== 설정('ADMIN_PW')) {
      Utilities.sleep(2000);
      return out({ ok: false, error: '비밀번호가 맞지 않습니다.' });
    }
    if (req.action === 'check') return out({ ok: true });
    if (req.action !== 'apply' || !req.payload || !req.payload.pages) return out({ ok: false, error: '요청 형식이 맞지 않습니다.' });

    lock.waitLock(30000);
    var pl = req.payload, report = [], files = {}, changed = {}, blobs = [];
    var ref = gh('GET', '/git/ref/heads/' + BRANCH), headSha = ref.object.sha;

    Object.keys(pl.pages).forEach(function (page) {
      if (PAGES.indexOf(page) < 0) { report.push({ page: page, ok: false, msg: '고칠 수 없는 페이지' }); return; }
      var pg = pl.pages[page] || {};
      (pg.texts || []).forEach(function (t) {
        if (!files[page]) files[page] = readFile(page, headSha);
        var r = applyText(files[page], t);
        if (r.ok) { files[page] = r.src; changed[page] = 1; }
        report.push({ page: page, ok: r.ok, msg: r.msg, text: strip(t.new).slice(0, 60) });
      });
      (pg.images || []).forEach(function (im) {
        var r = imageBlob(im, headSha);
        if (r.ok) blobs.push(r.entry);
        report.push({ page: page, ok: r.ok, msg: r.msg, image: im.src });
      });
    });

    var tree = [];
    Object.keys(files).forEach(function (page) {
      if (!changed[page]) return;
      var b = gh('POST', '/git/blobs', { content: Utilities.base64Encode(files[page], Utilities.Charset.UTF_8), encoding: 'base64' });
      tree.push({ path: page, mode: '100644', type: 'blob', sha: b.sha });
    });
    tree = tree.concat(blobs);
    if (!tree.length) return out({ ok: false, error: '반영할 수 있는 변경이 없습니다.', report: report });

    var base = gh('GET', '/git/commits/' + headSha);
    var newTree = gh('POST', '/git/trees', { base_tree: base.tree.sha, tree: tree });
    var who = String(pl.who || '대표님').slice(0, 30);
    var commit = gh('POST', '/git/commits', {
      message: '관리자 모드 수정: ' + who + ' (' + report.filter(function (x) { return x.ok; }).length + '곳)',
      tree: newTree.sha, parents: [headSha]
    });
    gh('PATCH', '/git/refs/heads/' + BRANCH, { sha: commit.sha });
    return out({ ok: true, commit: commit.sha.slice(0, 7), report: report });
  } catch (err) {
    return out({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* ── 글 바꾸기 ── */
function applyText(src, t) {
  if (src === null) return { ok: false, msg: '페이지를 읽지 못함' };
  var old = String(t.old || ''), nw = clean(String(t.new || '')), occ = parseInt(t.occ, 10) || 0;
  if (!old.trim()) return { ok: false, msg: '원래 글이 비어 있음' };
  if (!strip(nw)) return { ok: false, msg: '새 글이 비어 있음 — 글을 지우려면 큰길브리지에 말씀해 주세요' };
  var bodyAt = src.indexOf('<body');
  var hits = [], m;
  var i = -1;
  while ((i = src.indexOf(old, i + 1)) >= 0) if (i > bodyAt && !insideScript(src, i)) hits.push({ s: i, e: i + old.length });
  if (!hits.length) {
    var re = loose(old);
    while ((m = re.exec(src))) { if (m.index > bodyAt && !insideScript(src, m.index)) hits.push({ s: m.index, e: m.index + m[0].length }); if (re.lastIndex === m.index) re.lastIndex++; }
  }
  if (!hits.length) return { ok: false, msg: '원래 글을 찾지 못함 (그새 페이지가 바뀌었을 수 있음)' };
  var h = hits[occ < hits.length ? occ : 0];
  return { ok: true, src: src.slice(0, h.s) + nw + src.slice(h.e), msg: '반영' };
}
function insideScript(src, at) {
  var o = src.lastIndexOf('<script', at), c = src.lastIndexOf('</script>', at);
  var so = src.lastIndexOf('<style', at), sc = src.lastIndexOf('</style>', at);
  return o > c || so > sc;
}
function loose(old) {
  var parts = old.trim().split(/\s+/).map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
  return new RegExp(parts.join('\\s+'), 'g');
}
/* 새 글 청소: 글자 꾸밈 태그만, 속성은 href(안전한 주소) · class · target · rel 만 */
function clean(h) {
  h = h.replace(/<(script|style|iframe|object|embed|svg|math)[\s\S]*?<\/\1\s*>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  return h.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, function (all, tag, attrs) {
    tag = tag.toLowerCase();
    if (!INLINE[tag]) return '';
    if (all.charAt(1) === '/') return '</' + tag + '>';
    var keep = '';
    attrs.replace(/([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g, function (x, name, q, v1, v2, v3) {
      var v = v1 !== undefined ? v1 : (v2 !== undefined ? v2 : v3);
      name = name.toLowerCase();
      if (name === 'href') { if (/^\s*(javascript|data|vbscript):/i.test(v)) return; }
      else if (name !== 'class' && name !== 'target' && name !== 'rel') return;
      keep += ' ' + name + '="' + String(v).replace(/"/g, '&quot;') + '"';
    });
    return '<' + tag + keep + '>';
  });
}
function strip(h) { return String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }

/* ── 사진 바꾸기 ── */
function imageBlob(im, headSha) {
  var path = String(im.src || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!/^assets\/img\/[A-Za-z0-9_\/.-]+\.(webp|jpe?g|png)$/i.test(path) || path.indexOf('..') >= 0) return { ok: false, msg: '바꿀 수 없는 사진 위치' };
  var m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(String(im.data || ''));
  if (!m) return { ok: false, msg: '사진 데이터가 없음' };
  if (m[2].length * 0.75 > MAX_IMG) return { ok: false, msg: '사진이 너무 큼(4MB 넘음)' };
  try { gh('GET', '/contents/' + encodeURI(path) + '?ref=' + headSha); } catch (e) { return { ok: false, msg: '원래 없는 사진 파일' }; }
  var b = gh('POST', '/git/blobs', { content: m[2], encoding: 'base64' });
  return { ok: true, msg: '사진 교체', entry: { path: path, mode: '100644', type: 'blob', sha: b.sha } };
}

/* ── GitHub ── */
function readFile(path, ref) {
  try {
    var r = gh('GET', '/contents/' + encodeURI(path) + '?ref=' + ref);
    var blob = gh('GET', '/git/blobs/' + r.sha);
    return Utilities.newBlob(Utilities.base64Decode(blob.content.replace(/\n/g, ''))).getDataAsString('UTF-8');
  } catch (e) { return null; }
}
function gh(method, path, body) {
  var opt = {
    method: method, muteHttpExceptions: true, contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + 설정('GITHUB_TOKEN'), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
  };
  if (body) opt.payload = JSON.stringify(body);
  var res = UrlFetchApp.fetch('https://api.github.com/repos/' + 설정('GITHUB_REPO') + path, opt);
  var code = res.getResponseCode();
  if (code >= 300) throw new Error('GitHub ' + code + ' ' + path.split('?')[0] + ': ' + res.getContentText().slice(0, 200));
  return JSON.parse(res.getContentText());
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
