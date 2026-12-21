# -*- coding: utf-8 -*-
"""
도메인 www.에스지씨오엠엠.kr(www.xn--9t4b29bmo8ba02bs2s.kr) 연결 + 검색 공개.
  python tools/go_live.py

  1) CNAME 파일
  2) 옛 주소 https://brizymedia.github.io/sg-comm → 새 주소 (모든 html · xml · txt · js · json · py · mjs)
  3) 공개 페이지 noindex 해제 — 업무 화면(admin · office · upload · contract · statement · schedule)은 그대로 둔다
  4) 블로그 빌드 스크립트의 NOINDEX 끄기 (다시 빌드는 node scripts/build-blog.mjs)
  5) robots.txt · sitemap.xml 다시 쓰기
여러 번 돌려도 같은 결과.
"""
import io, os, re, glob, datetime

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD = 'https://brizymedia.github.io/sg-comm'
NEW = 'https://www.xn--9t4b29bmo8ba02bs2s.kr'
PRIVATE = {'admin.html', 'office.html', 'upload.html', 'contract.html', 'statement.html', 'schedule.html'}
SKIP_DIRS = ('.git', 'node_modules', 'apps-script')
TODAY = datetime.date.today().isoformat()


def files():
    for root, dirs, fs in os.walk(SITE):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for f in fs:
            if f.endswith(('.html', '.xml', '.txt', '.js', '.json', '.mjs', '.md')) and f != 'go_live.py':
                yield os.path.join(root, f)


def main():
    io.open(os.path.join(SITE, 'CNAME'), 'w', encoding='utf-8', newline='\n').write('www.xn--9t4b29bmo8ba02bs2s.kr\n')
    n = 0
    for p in files():
        s = io.open(p, encoding='utf-8').read()
        t = s.replace(OLD + '/', NEW + '/').replace(OLD, NEW)
        rel = os.path.relpath(p, SITE).replace('\\', '/')
        if rel.endswith('.html') and os.path.basename(rel) not in PRIVATE or rel.startswith('blog/'):
            t = re.sub(r'\s*<meta name="robots" content="noindex,nofollow">', '', t)
        if t != s:
            io.open(p, 'w', encoding='utf-8', newline='\n').write(t); n += 1
    b = os.path.join(SITE, 'scripts', 'build-blog.mjs')
    if os.path.exists(b):
        s = io.open(b, encoding='utf-8').read()
        s2 = re.sub(r'const NOINDEX = true', 'const NOINDEX = false', s)
        if s2 != s: io.open(b, 'w', encoding='utf-8', newline='\n').write(s2)
    robots = ('User-agent: *\nAllow: /\n' + ''.join('Disallow: /' + x + '\n' for x in sorted(PRIVATE)) +
              '\nSitemap: ' + NEW + '/sitemap.xml\n')
    io.open(os.path.join(SITE, 'robots.txt'), 'w', encoding='utf-8', newline='\n').write(robots)
    sitemap()
    print('바뀐 파일', n, '개 · CNAME · robots · sitemap 완료')


def sitemap():
    urls = ['', 'about.html', 'service.html', 'equipment.html', 'portfolio.html', 'notice.html', 'contact.html', 'quote.html', 'privacy.html']
    urls = [u for u in urls if u == '' or os.path.exists(os.path.join(SITE, u))]
    for p in sorted(glob.glob(os.path.join(SITE, 'blog', '**', 'index.html'), recursive=True)):
        rel = os.path.relpath(os.path.dirname(p), SITE).replace('\\', '/') + '/'
        urls.append(rel)
    from urllib.parse import quote
    body = ''.join('  <url><loc>' + NEW + '/' + quote(u, safe='/.-_') + '</loc><lastmod>' + TODAY + '</lastmod></url>\n' for u in urls)
    io.open(os.path.join(SITE, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '</urlset>\n')
    print('sitemap', len(urls), '쪽')


if __name__ == '__main__':
    main()
