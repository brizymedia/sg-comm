# -*- coding: utf-8 -*-
"""about.html 에 「연도별 주요 행사」 칸을 만들어 넣는다(다시 돌리면 그 칸만 새로 바뀜).
자료: tools/performance_data.py (회사소개서 PDF 9~16쪽), 2024 포스터 assets/img/ref/posters2024.webp
"""
import html, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from performance_data import P, NOTES, GROUPS

ROOT = pathlib.Path(__file__).resolve().parent.parent
START, END = '<!-- PERF:START -->', '<!-- PERF:END -->'
e = html.escape


def item(x):
    if isinstance(x, tuple):
        name, host = x
        return '<li>%s%s</li>' % (e(name), ('<small>%s</small>' % e(host)) if host else '')
    return '<li>%s</li>' % e(x)


def build():
    total = sum(len(v) for v in P.values())
    blocks = []
    for i, (label, years) in enumerate(GROUPS):
        n = sum(len(P[y]) for y in years)
        inner = ''
        for y in years:
            note = ('<p class="pf-note">%s</p>' % e(NOTES[y])) if y in NOTES else ''
            inner += '<div class="pf-year"><h3>%s<span>%d건</span></h3>%s<ul>%s</ul></div>' % (
                y, len(P[y]), note, ''.join(item(x) for x in P[y]))
        blocks.append('<details class="pf-grp%s"%s><summary><b>%s</b><span>%d건</span></summary>%s</details>' % (
            ' one' if len(years) == 1 else '', ' open' if i == 0 else '', label, n, inner))
    return '''%s
<section class="sec" id="performance" style="scroll-margin-top:80px">
  <div class="wrap">
    <div class="sh rv"><p class="kicker">PERFORMANCE</p><h2>2009년부터 <em>%d건이 넘는 행사</em></h2><p>인천광역시 · 구청 · 공공기관 · 기업 행사를 해마다 맡아 왔습니다. 연도를 누르면 목록이 열립니다.</p></div>
    <figure class="posters rv"><img src="assets/img/ref/posters2024.webp" alt="2024년 주요 행사 포스터 21장 — 크리스마스 트리 축제, 구민의 날, 신송도해변축제, 승기천 물사랑 음악회 등" loading="lazy" width="1734" height="1008"><figcaption>2024 주요 행사 포스터</figcaption></figure>
    <div class="pf-list">%s</div>
  </div>
</section>
%s''' % (START, total // 10 * 10, ''.join(blocks), END)


CSS = '''
/* 2026-12-13 연도별 주요 행사 */
.posters{margin:0 0 34px;border-radius:18px;overflow:hidden;border:1px solid var(--line);background:#fff}
.posters img{display:block;width:100%;height:auto}
.posters figcaption{padding:12px 18px;font-size:15px;font-weight:700;color:var(--mute)}
.pf-list{display:grid;gap:12px}
.pf-grp{border:1px solid var(--line);border-radius:16px;background:#fff;overflow:hidden}
.pf-grp summary{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 22px;cursor:pointer;list-style:none;font-size:20px;color:var(--navy2)}
.pf-grp summary::-webkit-details-marker{display:none}
.pf-grp summary b{font-family:var(--fe);font-weight:800}
.pf-grp summary span{margin-left:auto;font-size:15px;font-weight:700;color:var(--blue)}
.pf-grp summary::after{content:"";width:10px;height:10px;border-right:2.5px solid var(--blue);border-bottom:2.5px solid var(--blue);transform:rotate(45deg);margin:-4px 4px 0 6px;transition:transform .25s}
.pf-grp[open] summary{background:var(--ice2);border-bottom:1px solid var(--line)}
.pf-grp[open] summary::after{transform:rotate(-135deg);margin-top:4px}
.pf-year{padding:20px 22px 6px}
.pf-grp.one .pf-year h3{display:none}
.pf-year+.pf-year{border-top:1px dashed var(--line)}
.pf-year h3{font-family:var(--fe);font-size:22px;color:var(--navy);margin-bottom:12px;display:flex;align-items:baseline;gap:10px}
.pf-year h3 span{font-size:14px;color:var(--mute);font-weight:700}
.pf-note{margin:-4px 0 12px;padding:10px 14px;border-radius:10px;background:#FFF7E6;color:#7A5300;font-size:15px}
.pf-year ul{columns:3 260px;column-gap:28px;padding-bottom:14px}
.pf-year li{break-inside:avoid;padding:6px 0 6px 14px;position:relative;font-size:15.5px;line-height:1.55;color:var(--text)}
.pf-year li::before{content:"";position:absolute;left:0;top:15px;width:5px;height:5px;border-radius:50%;background:var(--sky)}
.pf-year li small{display:block;font-size:13.5px;color:var(--blue);font-weight:600}
@media (max-width:760px){.pf-grp summary{font-size:18px;padding:16px 18px}.pf-year{padding:16px 18px 4px}}
'''


def main():
    p = ROOT / 'about.html'
    t = p.read_text(encoding='utf-8')
    block = build()
    if START in t:
        t = re.sub(re.escape(START) + '.*?' + re.escape(END), lambda m: block, t, flags=re.S)
    else:
        anchor = '<section class="clients" aria-label="함께한 곳">'
        if t.count(anchor) != 1:
            sys.exit('about.html 에서 거래처 칸을 못 찾음')
        t = t.replace(anchor, block + '\n' + anchor)
    p.write_text(t, encoding='utf-8')
    c = ROOT / 'assets/style.css'
    s = c.read_text(encoding='utf-8')
    if '.pf-grp' not in s:
        c.write_text(s.rstrip('\n') + '\n' + CSS, encoding='utf-8')
    print('total', sum(len(v) for v in P.values()))


if __name__ == '__main__':
    main()
