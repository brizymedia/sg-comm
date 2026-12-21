/**
 * SG COMM 블로그 — _blog/posts/*.json 을 홈페이지 글로 만든다
 * ──────────────────────────────────────────────────────
 *   blog/               글 목록 (최신순, 24개씩 → blog/page/2/)
 *   blog/<지역>/        지역별 모음 (예: blog/songdo/)
 *   blog/<글주소>/      글 하나
 *   rss.xml             블로그 RSS
 *   sitemap.xml · llms.txt 는 NOINDEX = false 일 때만 블로그 부분을 갱신한다(시안 동안엔 건드리지 않는다)
 *
 * 원본은 _blog/ 에 둔다. 밑줄로 시작하는 폴더는 GitHub Pages(Jekyll)가 공개하지 않는다.
 * blog/ 는 매번 지우고 새로 만든다 — 결과 HTML 을 손으로 고치지 말고 원본 JSON 이나 이 템플릿을 고친다.
 * 머리글 · 바닥글 · 상담 띠(callband)는 notice.html 에서 빌려 온다.
 * 지금은 brizymedia.github.io/sg-comm/ 아래, 곧 도메인 루트로 옮긴다. 그래서 글 JSON 의 '/…' 주소는
 * 페이지 깊이에 맞춰 '../' 상대 주소로 바꾼다 — 두 곳 모두에서 링크가 산다. canonical · og · rss 는 SITE 기준 절대 주소.
 * (이벤투스 scripts/build-blog.mjs 를 SG COMM 에 맞게 옮긴 것)
 *
 * 실행:  node scripts/build-blog.mjs      글 형식 · 규칙: _blog/GUIDE.md   ·   검사: node scripts/blog-check.mjs
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SITE = 'https://www.xn--9t4b29bmo8ba02bs2s.kr';   // 에스지씨오엠엠.kr (루트)
const OLD_SITE = 'https://www.xn--9t4b29bmo8ba02bs2s.kr';          // 틀(notice.html) 안의 옛 주소 — 블로그에서는 SITE 로 바꾼다
export const NOINDEX = false;   // ← 도메인 연결 · 검색 등록 때 false 로 바꾸고 다시 빌드한다(robots meta 를 빼고 sitemap · llms.txt 도 갱신)
export const BRAND = 'SG COMM 에스지씨오엠엠';
const 쪽당 = 24;

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 글 안에서는 **굵게** 와 [글자](주소) 만 쓴다. 주소는 / 로 시작하거나 https:// 여야 한다. */
export function 인라인(글) {
  return esc(글)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g, (m, t, u) =>
      u.startsWith('/') ? `<a href="${u}">${t}</a>` : `<a href="${u}" target="_blank" rel="noopener">${t}</a>`);
}
export const 글자만 = (글) => String(글 ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
export const 날짜글 = (d) => { const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[1]}년 ${+m[2]}월 ${+m[3]}일` : String(d || ''); };
export const 글주소 = (slug) => `/blog/${encodeURIComponent(slug)}/`;

export function 지역표(ROOT) {
  const j = JSON.parse(readFileSync(resolve(ROOT, '_blog', 'regions.json'), 'utf8'));
  const 표 = new Map(j.지역.map((r) => [r.slug, r]));
  표.set('common', { slug: 'common', 이름: '행사 준비 공통', 서비스페이지: '', 이동: '', 비중: 0 });
  return 표;
}

/** photos.json 의 묶음을 사진 한 장씩 풀어 경로 → 정보 로 */
export function 사진목록(ROOT) {
  const j = JSON.parse(readFileSync(resolve(ROOT, '_blog', 'photos.json'), 'utf8'));
  const 표 = new Map();
  j.묶음.forEach((g, i) => { (g.path || []).forEach((p) => 표.set(p, { ...g, path: p, 묶음번호: i })); });
  return 표;
}

export function 글읽기(ROOT) {
  const 폴더 = resolve(ROOT, '_blog', 'posts');
  if (!existsSync(폴더)) return [];
  return readdirSync(폴더).filter((f) => f.endsWith('.json')).map((f) => {
    const p = JSON.parse(readFileSync(resolve(폴더, f), 'utf8'));
    Object.defineProperty(p, '_파일', { value: f, enumerable: false });
    return p;
  }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug < b.slug ? -1 : 1));
}

/** 본문 글자 — 읽는 시간·검사·중복 비교에 쓴다 */
export function 본문글(p) {
  const 조각 = [p.lead, ...(p.points || [])];
  for (const s of p.sections || []) {
    조각.push(s.h2);
    for (const b of s.blocks || []) {
      if (b.p) 조각.push(b.p);
      if (b.tip) 조각.push(b.tip);
      if (b.ul) 조각.push(...b.ul);
      if (b.ol) 조각.push(...b.ol);
      if (b.table) 조각.push(...(b.table.head || []), ...(b.table.rows || []).flat());
    }
  }
  for (const f of p.faq || []) 조각.push(f.q, f.a);
  return 조각.map(글자만).join('\n');
}

export function 글이미지들(p) {
  const 목록 = p.cover ? [p.cover] : [];
  for (const s of p.sections || []) for (const b of s.blocks || []) if (b.img) 목록.push(b.img);
  return 목록;
}

/* 사이트 style.css 위에 블로그 본문만 얹는다(색은 사이트 변수: 남색 · 하늘색, 빨강 없음) */
const CSS = `
.bl-art{width:min(780px,100% - 40px);margin:0 auto;padding:48px 0 24px}
.bl-meta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 22px}
.bl-meta a,.bl-meta span{font-size:13.5px;font-weight:700;padding:6px 13px;border-radius:999px;background:var(--ice2);color:var(--mute);border:1px solid var(--line)}
.bl-meta a{background:var(--ice);color:var(--blue);border-color:var(--ice)}.bl-meta a:hover{background:#d8ecfb}
.bl-lead{font-size:18.5px;line-height:1.85;color:var(--ink);margin:0 0 26px}.bl-lead a{color:var(--blue);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.bl-art figure{margin:0 0 30px}.bl-art figure img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:var(--r);background:var(--ice2)}
.bl-art figure.cover img{aspect-ratio:16/9}
.bl-art figcaption{font-size:14.5px;color:var(--mute);margin-top:8px;line-height:1.6}
.bl-points{background:var(--ice);border-radius:var(--r);padding:20px 24px;margin:0 0 28px}
.bl-points b{display:block;font-family:var(--fe);font-size:12px;letter-spacing:.2em;color:var(--blue);margin-bottom:8px}
.bl-points ul{margin:0;padding-left:18px;list-style:disc}.bl-points li{line-height:1.75;margin:4px 0;color:var(--ink)}
.bl-toc{border-left:3px solid var(--sky);padding:2px 0 2px 16px;margin:0 0 36px}
.bl-toc b{font-size:13.5px;color:var(--mute)}.bl-toc ol{margin:6px 0 0;padding-left:0;list-style:none}.bl-toc li{line-height:1.9}.bl-toc a:hover{color:var(--blue)}
.bl-body h2,.bl-faq h2{font-size:24px;line-height:1.4;letter-spacing:-.025em;margin:46px 0 14px;font-weight:800;color:var(--ink);scroll-margin-top:calc(var(--hd) + 16px)}
.bl-body p,.bl-faq p{font-size:17px;line-height:1.9;color:var(--text);margin:0 0 18px}
.bl-body ul,.bl-body ol{margin:0 0 20px;padding-left:22px;color:var(--text)}.bl-body ul{list-style:disc}.bl-body ol{list-style:decimal}.bl-body li{line-height:1.85;margin:5px 0}
.bl-body b{color:var(--ink)}.bl-body a,.bl-faq a{color:var(--blue);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.bl-tbl{overflow-x:auto;margin:0 0 22px;border:1px solid var(--line);border-radius:var(--r);background:#fff}
.bl-tbl table{border-collapse:collapse;width:100%;font-size:15.5px;min-width:520px}
.bl-tbl th,.bl-tbl td{padding:10px 13px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line);line-height:1.6}
.bl-tbl th{background:var(--ice2);font-weight:800;white-space:nowrap;color:var(--ink)}.bl-tbl tbody tr:last-child td{border-bottom:0}
.bl-tip{background:var(--ice2);border:1px solid var(--line);border-left:4px solid var(--sky);border-radius:var(--r);padding:14px 18px;margin:0 0 22px;font-size:16px;line-height:1.8;color:var(--ink)}
.bl-tip::before{content:'현장 메모';display:block;font-size:12px;font-weight:800;letter-spacing:.08em;color:var(--blue);margin-bottom:3px}
.bl-faq details{background:#fff;border:1px solid var(--line);border-radius:var(--r);margin:0 0 8px;padding:0 16px}
.bl-faq summary{cursor:pointer;font-weight:700;padding:14px 0;line-height:1.6;color:var(--ink)}.bl-faq details p{margin:0 0 14px}
.bl-src{margin-top:32px;font-size:14.5px;color:var(--mute);line-height:1.7}.bl-src ul{padding-left:18px;margin:6px 0 0;list-style:disc}.bl-src a{text-decoration:underline}
.bl-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}
.bl-card{display:block;background:#fff;border:1px solid var(--line);border-radius:var(--r2);overflow:hidden;transition:transform .3s,box-shadow .3s}
.bl-card:hover{transform:translateY(-4px);box-shadow:var(--shadow)}
.bl-card img{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:var(--ice2)}
.bl-card .in{padding:15px 17px 18px}.bl-card .r{font-size:12.5px;font-weight:800;color:var(--blue);margin-bottom:6px}
.bl-card .t{font-size:17px;font-weight:800;line-height:1.45;letter-spacing:-.02em;color:var(--ink)}
.bl-card .s{font-size:14.5px;color:var(--mute);line-height:1.6;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bl-chips{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 28px}
.bl-chips a{font-size:14.5px;font-weight:700;padding:8px 15px;border-radius:999px;background:#fff;border:1px solid var(--line);color:var(--text)}
.bl-chips a[aria-current]{background:var(--navy);color:#fff;border-color:var(--navy)}.bl-chips small{font-weight:600;margin-left:4px;opacity:.65}
.bl-pager{display:flex;gap:7px;justify-content:center;margin-top:32px}
.bl-pager a,.bl-pager span{padding:8px 14px;border-radius:8px;border:1px solid var(--line);font-weight:700;font-size:14px;background:#fff}.bl-pager span{background:var(--navy);color:#fff}
.bl-intro{max-width:780px;color:var(--mute);font-size:17px;line-height:1.8;margin:0 0 24px}.bl-intro a{color:var(--blue);font-weight:700;text-decoration:underline}
.bl-more .sh{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;max-width:none}
@media (max-width:600px){.bl-art{padding-top:32px}.bl-lead{font-size:17px}.bl-body h2,.bl-faq h2{font-size:21px}.bl-body p,.bl-faq p{font-size:16px}.bl-more .sh{display:block}}
@media (prefers-reduced-motion:reduce){.bl-card{transition:none}.bl-card:hover{transform:none}}
`.trim().replace(/\n/g, '');

/** notice.html 의 머리글 · 바닥글, 그리고 main 안의 상담 띠 */
function 틀(ROOT) {
  const s = readFileSync(resolve(ROOT, 'notice.html'), 'utf8');
  const 머리끝 = s.indexOf('<main id="main">');
  const 꼬리시작 = s.indexOf('</main>') + '</main>'.length;
  if (머리끝 < 0 || 꼬리시작 < 7) throw new Error('notice.html 에서 <main id="main"> … </main> 을 찾지 못했다');
  const i = s.indexOf('<section class="callband"');
  const 띠 = i < 0 ? '' : s.slice(i, s.indexOf('</section>', i) + '</section>'.length);
  return [s.slice(0, 머리끝), s.slice(꼬리시작), 띠];
}

/** 사이트 루트 기준 주소('/…')와 틀의 상대 주소('index.html', url(assets/…))를 그 페이지 깊이에 맞춘다 */
function 주소맞춤(html, 깊이) {
  const 앞 = '../'.repeat(깊이);
  return html
    .replace(/(href|src)="(?!https?:|mailto:|tel:|sms:|#|\.\.\/|\/\/|data:)([^"]*)"/g, (m, a, u) => `${a}="${앞}${u.replace(/^\//, '')}"`)
    .replace(/url\((?!https?:|data:|\.\.\/|\/\/)([^)]*)\)/g, (m, u) => `url(${앞}${u.replace(/^\//, '')})`);
}

export function buildBlog(옵션 = {}) {
  const ROOT = 옵션.ROOT;
  const 사진주소 = (path) => SITE + String(path).split('/').map(encodeURIComponent).join('/');   // 절대 주소(og · JSON-LD 용)
  const 작은사진 = (path) => String(path).replace(/\/works\/w(\d+)\.webp$/, '/works/t$1.webp');
  const 지역 = 지역표(ROOT);
  const posts = 글읽기(ROOT);
  const 제이슨 = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
  const [틀머리0, 틀꼬리, 띠] = 틀(ROOT);
  const 틀머리 = 틀머리0.split(OLD_SITE).join(SITE);

  rmSync(resolve(ROOT, 'blog'), { recursive: true, force: true });

  /* 페이지 하나 — 경로는 '/blog/…/' */
  const 쓰기 = (경로, { 제목, 설명, 키워드 = '', 이미지, 종류 = 'website', 더넣기 = '' }, 본문) => {
    const 실경로 = decodeURIComponent(경로);
    const 깊이 = 실경로.split('/').filter(Boolean).length;
    const 주소 = SITE + 경로;
    let 머리 = 틀머리
      .replace(/<title>[^]*?<\/title>/, `<title>${esc(제목)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(설명)}`)
      .replace(/(<meta name="keywords" content=")[^"]*/, `$1${esc(키워드)}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(설명)}`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(제목)}`)
      .replace(/(<meta property="og:type" content=")[^"]*/, `$1${종류}`)
      .replace(/(<link rel="canonical" href=")[^"]*/, `$1${주소}`)
      .replace(/(<meta property="og:url" content=")[^"]*/, `$1${주소}`)
      .replace(/(<meta property="og:image" content=")[^"]*/, `$1${esc(이미지)}`)
      .replace(/<meta property="og:image:(width|height)"[^>]*>\n?/g, '')
      .replace(/<meta name="sgcomm-edit"[^>]*>\n?/, '')                               // 사장님 수정 모드는 기본 페이지에만
      .replace(/<meta name="robots"[^>]*>\n?/, NOINDEX ? '<meta name="robots" content="noindex,nofollow">\n' : '')
      .replace('<a href="blog/">블로그</a>', '<a class="act" href="blog/" aria-current="page">블로그</a>')
      .replace('<a href="blog/">블로그<small>', '<a class="act" href="blog/" aria-current="page">블로그<small>')
      .replace('</head>', `<link rel="alternate" type="application/rss+xml" title="${esc(BRAND)} 행사 준비 블로그" href="/rss.xml">\n${더넣기}\n<style>${CSS}</style>\n</head>`);
    const 꼬리 = 틀꼬리.replace(/<script src="assets\/edit\.js[^"]*"><\/script>\n?/, '');
    const html = 주소맞춤(머리 + '<main id="main">\n' + 본문 + '\n</main>' + 꼬리, 깊이);
    const d = resolve(ROOT, '.' + 실경로);
    mkdirSync(d, { recursive: true });
    writeFileSync(resolve(d, 'index.html'), html, 'utf8');
  };

  const 머리띠 = ({ 사진, 제목, 소개, 경로줄 }) => `<section class="phead" style="background-image:url(${esc(사진)})">
  <div class="wrap">
    <p class="crumb"><a href="/index.html">홈</a> · ${경로줄}</p>
    <h1>${제목}</h1>${소개 ? `\n    <p>${소개}</p>` : ''}
  </div>
</section>`;

  const 카드 = (p) => {
    const r = 지역.get(p.region);
    return `<a class="bl-card" href="${글주소(p.slug)}">
      <img src="${esc(작은사진(p.cover.path))}" alt="${esc(p.cover.alt)}" loading="lazy" decoding="async" width="640" height="400">
      <div class="in"><div class="r">${esc(r && p.region !== 'common' ? r.이름 : '공통')} · ${esc(날짜글(p.date))}</div><div class="t">${esc(p.title)}</div><div class="s">${esc(p.description)}</div></div>
    </a>`;
  };

  const 개수 = new Map();
  posts.forEach((p) => 개수.set(p.region, (개수.get(p.region) || 0) + 1));
  const 칩 = (현재) => `<nav class="bl-chips" aria-label="지역별 글">
    <a href="/blog/"${현재 === '' ? ' aria-current="page"' : ''}>전체<small>${posts.length}</small></a>
    ${[...지역.values()].filter((r) => 개수.get(r.slug)).map((r) =>
      `<a href="/blog/${r.slug}/"${현재 === r.slug ? ' aria-current="page"' : ''}>${esc(r.slug === 'common' ? '공통' : r.이름)}<small>${개수.get(r.slug)}</small></a>`).join('\n    ')}
  </nav>`;

  /* ── 글 페이지 ── */
  const 이미지html = (im, 표지) => `<figure${표지 ? ' class="cover"' : ''}>
    <img src="${esc(im.path)}" alt="${esc(im.alt)}" ${표지 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1400" height="${표지 ? 788 : 1050}">
    <figcaption>${인라인(im.caption)}</figcaption>
  </figure>`;
  const 블록 = (b) => {
    if (b.p) return `<p>${인라인(b.p)}</p>`;
    if (b.tip) return `<div class="bl-tip">${인라인(b.tip)}</div>`;
    if (b.ul) return `<ul>${b.ul.map((x) => `<li>${인라인(x)}</li>`).join('')}</ul>`;
    if (b.ol) return `<ol>${b.ol.map((x) => `<li>${인라인(x)}</li>`).join('')}</ol>`;
    if (b.table) return `<div class="bl-tbl"><table><thead><tr>${b.table.head.map((h) => `<th scope="col">${인라인(h)}</th>`).join('')}</tr></thead><tbody>${
      b.table.rows.map((row) => `<tr>${row.map((c) => `<td>${인라인(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (b.img) return 이미지html(b.img, false);
    return '';
  };

  for (const p of posts) {
    const r = 지역.get(p.region) || { 이름: '', 서비스페이지: '' };
    const 지역글 = p.region !== 'common';
    const 경로 = 글주소(p.slug);
    const 분 = Math.max(1, Math.round(본문글(p).length / 500));
    const 관련 = [...posts.filter((o) => o !== p && o.region === p.region),
                  ...posts.filter((o) => o !== p && o.region !== p.region && o.topic === p.topic),
                  ...posts.filter((o) => o !== p && o.region !== p.region && o.topic !== p.topic)].slice(0, 3);

    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '블로그', item: SITE + '/blog/' },
        { '@type': 'ListItem', position: 3, name: 지역글 ? r.이름 + ' 행사 준비' : '행사 준비 공통', item: `${SITE}/blog/${p.region}/` },
        { '@type': 'ListItem', position: 4, name: p.title, item: SITE + 경로 } ] },
      { '@type': 'BlogPosting', '@id': SITE + 경로, headline: p.title, description: p.description,
        image: 글이미지들(p).map((im) => 사진주소(im.path)),
        datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'ko',
        keywords: [p.keyword.main, ...(p.keyword.sub || [])].join(', '),
        author: { '@type': 'Organization', name: BRAND, url: SITE + '/' },
        publisher: { '@id': SITE + '/#business' },
        mainEntityOfPage: { '@type': 'WebPage', '@id': SITE + 경로 },
        ...(지역글 ? { spatialCoverage: { '@type': 'Place', name: `${r.도} ${r.시군}` } } : {}) },
      ...((p.faq || []).length ? [{ '@type': 'FAQPage', '@id': SITE + 경로 + '#faq',
        mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: 글자만(f.a) } })) }] : []),
    ] };

    const 본문 = 머리띠({ 사진: p.cover.path, 제목: esc(p.title), 소개: '',
        경로줄: `<a href="/blog/">블로그</a> · <a href="/blog/${p.region}/">${esc(지역글 ? r.이름 : '공통')}</a>` }) + `
<article class="bl-art">
  <div class="bl-meta">
    <span>${esc(날짜글(p.date))}</span>
    <a href="/blog/${p.region}/">${esc(지역글 ? r.이름 : '공통')} 글 모음</a>
    <span>읽는 시간 약 ${분}분</span>
  </div>
  <p class="bl-lead">${인라인(p.lead)}</p>
  ${이미지html(p.cover, true)}
  <div class="bl-points"><b>KEY POINTS · 이 글의 요점</b><ul>${p.points.map((x) => `<li>${인라인(x)}</li>`).join('')}</ul></div>
  <nav class="bl-toc" aria-label="목차"><b>목차</b><ol>${p.sections.map((s, i) => `<li><a href="#s${i + 1}">${esc(s.h2)}</a></li>`).join('')}</ol></nav>
  <div class="bl-body">
${p.sections.map((s, i) => `<h2 id="s${i + 1}">${esc(s.h2)}</h2>\n${s.blocks.map(블록).join('\n')}`).join('\n')}
  </div>
  ${(p.faq || []).length ? `<section class="bl-faq" id="faq"><h2>자주 묻는 질문</h2>${p.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${인라인(f.a)}</p></details>`).join('')}</section>` : ''}
  ${(p.sources || []).length ? `<div class="bl-src"><b>확인한 자료</b> (${esc(날짜글(p.updated || p.date))} 기준)<ul>${p.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join('')}</ul></div>` : ''}
</article>
${관련.length ? `<section class="sec tight ice bl-more"><div class="wrap"><div class="sh"><div><p class="kicker">MORE GUIDES</p><h2>같이 보면 좋은 <em>글</em></h2></div><a class="btn btn-line" href="/blog/">전체 보기</a></div><div class="bl-cards">${관련.map(카드).join('\n')}</div></div></section>` : ''}
${띠}`;
    쓰기(경로, { 제목: `${p.title} | ${BRAND}`, 설명: p.description, 키워드: [p.keyword.main, ...(p.keyword.sub || [])].join(', '),
      이미지: 사진주소(p.cover.path), 종류: 'article',
      더넣기: `<meta property="article:published_time" content="${p.date}">\n${제이슨(ld)}` }, 본문);
  }

  /* ── 목록 (blog/, blog/page/N/) ── */
  const 대표이미지 = posts[0] ? 사진주소(posts[0].cover.path) : `${SITE}/assets/img/og.jpg`;
  const 쪽수 = Math.max(1, Math.ceil(posts.length / 쪽당));
  for (let n = 1; n <= 쪽수; n++) {
    const 조각 = posts.slice((n - 1) * 쪽당, n * 쪽당);
    const 경로 = n === 1 ? '/blog/' : `/blog/page/${n}/`;
    const 쪽나눔 = 쪽수 > 1 ? `<nav class="bl-pager" aria-label="쪽 이동">${Array.from({ length: 쪽수 }, (_, i) => i + 1).map((k) =>
      k === n ? `<span aria-current="page">${k}</span>` : `<a href="${k === 1 ? '/blog/' : `/blog/page/${k}/`}">${k}</a>`).join('')}</nav>` : '';
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '블로그', item: SITE + '/blog/' } ] },
      { '@type': 'Blog', '@id': SITE + '/blog/', name: `${BRAND} 행사 준비 블로그`, inLanguage: 'ko', publisher: { '@id': SITE + '/#business' },
        blogPost: 조각.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: SITE + 글주소(p.slug), datePublished: p.date, image: 사진주소(p.cover.path) })) } ] };
    const 본문 = 머리띠({ 사진: '/assets/img/works/w33.webp', 제목: '행사 준비 블로그',
        소개: '축제 · 기념식 · 체육대회 · 공연을 맡은 담당자가 무대 · 음향 · 조명 · LED 전광판을 준비하며 먼저 확인할 것들을 정리합니다.',
        경로줄: `<b>블로그</b>${n > 1 ? ` · <b>${n}쪽</b>` : ''}` }) + `
<section class="sec tight"><div class="wrap">
  <p class="bl-intro">행사 날짜가 정해지면 장소 · 전원 · 동선 · 날씨를 장비보다 먼저 봐야 당일이 매끄럽습니다. 장비 구성은 <a href="/equipment.html">보유 장비 · 렌탈</a>에, 실제 현장은 <a href="/portfolio.html">현장 사진</a>에, 준비 요령은 이 블로그에 씁니다.</p>
  ${칩('')}
  ${posts.length ? `<div class="bl-cards">${조각.map(카드).join('\n')}</div>` : '<p class="bl-intro">첫 글을 준비하고 있습니다.</p>'}
  ${쪽나눔}
</div></section>
${띠}`;
    쓰기(경로, {
      제목: n === 1 ? `행사 준비 블로그 — 인천 행사대행 · 무대 · 음향 · LED 전광판 준비 정보 | ${BRAND}` : `행사 준비 블로그 ${n}쪽 | ${BRAND}`,
      설명: '인천 · 수도권에서 축제 · 기념식 · 기공식 · 체육대회 · 학교 행사를 준비하는 담당자를 위한 글. 무대 크기, 음향 구성, LED 전광판 크기, 우천 · 강풍 대비까지 현장 기준으로 정리합니다.',
      키워드: '인천 행사대행, 인천 음향 렌탈, 인천 무대 렌탈, LED 전광판 렌탈, 체육대회 대행, 기념식 진행',
      이미지: 대표이미지, 더넣기: 제이슨(ld) }, 본문);
  }

  /* ── 지역 모음 (blog/<지역>/) ── */
  const 허브 = [];
  for (const r of 지역.values()) {
    const 목록 = posts.filter((p) => p.region === r.slug);
    if (!목록.length) continue;                       // 글이 없는 지역은 만들지 않는다
    const 경로 = `/blog/${r.slug}/`;
    const 공통 = r.slug === 'common';
    const 허브제목 = 공통 ? '행사 준비 공통 정보' : `${r.이름} 행사 준비 정보`;
    const 소개 = 공통
      ? '지역과 상관없이 행사 준비에 두루 쓰이는 글입니다. 장비 구성은 <a href="/equipment.html">보유 장비 · 렌탈</a>에 있습니다.'
      : `${esc(r.이름)}에서 행사를 준비하는 담당자를 위한 글입니다.${r.이동 ? ` SG COMM 사무실은 ${esc(r.이동)}입니다.` : ''} 다른 현장은 <a href="/portfolio.html">현장 사진</a>에 있습니다.`;
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '블로그', item: SITE + '/blog/' },
        { '@type': 'ListItem', position: 3, name: 허브제목, item: SITE + 경로 } ] },
      { '@type': 'CollectionPage', '@id': SITE + 경로, name: 허브제목, inLanguage: 'ko',
        hasPart: 목록.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: SITE + 글주소(p.slug) })) } ] };
    const 본문 = 머리띠({ 사진: 목록[0].cover.path, 제목: esc(허브제목), 소개: '',
        경로줄: `<a href="/blog/">블로그</a> · <b>${esc(공통 ? '공통' : r.이름)}</b>` }) + `
<section class="sec tight"><div class="wrap">
  <p class="bl-intro">${소개}</p>
  ${칩(r.slug)}
  <div class="bl-cards">${목록.map(카드).join('\n')}</div>
</div></section>
${띠}`;
    쓰기(경로, {
      제목: `${허브제목} — 무대 · 음향 · 조명 · LED 전광판 | ${BRAND}`,
      설명: 공통 ? '지역과 상관없이 행사 준비에 두루 필요한 내용. LED 전광판 크기, 체육대회 준비, 기념식 식순, 축제 무대 안전, 우천 대비, 학교 행사 음향을 현장 기준으로 정리한 글 모음입니다.'
        : `${r.이름}에서 열리는 축제 · 기념식 · 기공식 · 공연을 준비할 때 확인할 것들. 무대 · 음향 · 조명 · LED 전광판과 현장 조건을 정리한 글 모음입니다.`,
      이미지: 사진주소(목록[0].cover.path), 더넣기: 제이슨(ld) }, 본문);
    허브.push({ loc: 경로, lastmod: 목록[0].updated || 목록[0].date });
  }

  const 블로그주소 = posts.length ? [
    { loc: '/blog/', lastmod: posts[0].updated || posts[0].date },
    ...허브,
    ...posts.map((p) => ({ loc: 글주소(p.slug), lastmod: p.updated || p.date })),
  ] : [];

  if (!NOINDEX) {
    /* ── sitemap.xml — /blog/ 부분만 바꾼다 ── */
    const sm = resolve(ROOT, 'sitemap.xml');
    if (existsSync(sm)) {
      let xml = readFileSync(sm, 'utf8');
      xml = xml.replace(/\s*<url><loc>[^<]*\/blog\/[^<]*<\/loc>[^]*?<\/url>/g, '');
      const 추가 = 블로그주소.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>\n`).join('');
      xml = xml.replace(/\s*<\/urlset>\s*$/, '\n' + 추가 + '</urlset>\n');
      writeFileSync(sm, xml, 'utf8');
    }
    /* ── llms.txt — 「## 블로그」 절을 다시 쓴다 ── */
    const ll = resolve(ROOT, 'llms.txt');
    if (existsSync(ll) && posts.length) {
      let t = readFileSync(ll, 'utf8').replace(/\r\n/g, '\n');
      const 절 = `## 블로그 (행사 준비 정보)\n- [행사 준비 블로그](${SITE}/blog/): 인천 행사대행 · 무대 · 음향 · LED 전광판 준비 체크리스트\n` +
        posts.map((p) => `- [${p.title}](${SITE}${글주소(p.slug)}): ${p.description}`).join('\n') + '\n';
      t = /^## 블로그[^]*?(?=^## |\s*$)/m.test(t) ? t.replace(/^## 블로그[^]*?(?=^## |\s*$)/m, 절) : t.trimEnd() + '\n\n' + 절;
      writeFileSync(ll, t, 'utf8');
    }
  }

  /* ── rss.xml ── */
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${esc(BRAND)} 행사 준비 블로그</title><link>${SITE}/blog/</link><description>인천 · 수도권 축제 · 기념식 · 체육대회 담당자를 위한 무대 · 음향 · 조명 · LED 전광판 준비 글</description><language>ko</language>
${posts.slice(0, 50).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}${글주소(p.slug)}</link><guid>${SITE}${글주소(p.slug)}</guid><description>${esc(p.description)}</description><pubDate>${new Date(p.date + 'T09:00:00+09:00').toUTCString()}</pubDate></item>`).join('\n')}
</channel></rss>
`;
  writeFileSync(resolve(ROOT, 'rss.xml'), rss, 'utf8');

  return { posts, 블로그주소 };
}

/* 혼자 실행할 때 */
const 이파일 = fileURLToPath(import.meta.url);
if (process.argv[1] && resolve(process.argv[1]) === 이파일) {
  const ROOT = resolve(dirname(이파일), '..');
  const { posts, 블로그주소 } = buildBlog({ ROOT });
  console.log(`blog/: 글 ${posts.length}개 · 블로그 주소 ${블로그주소.length}개 · rss.xml 갱신 · ${NOINDEX ? 'noindex 켜짐(sitemap · llms.txt 그대로)' : 'noindex 꺼짐(sitemap · llms.txt 갱신)'}`);
}
