# -*- coding: utf-8 -*-
"""2026-12-13 회사소개서(SGCOMM_Performance.pdf) 1~8쪽 내용 반영.
- 회사 소개(WHO WE ARE) · 조직(기획부문 4팀 · 시스템부문 4팀) — about.html
- 거래처 16곳 — about.html · index.html 마퀴
- 팩스 032-446-2249 — 회사 정보 · 오시는 길 · 모든 쪽 바닥글
- 사업 분야 칩 보강 — service.html
- 대표 행사 6건 + 무대 디자인 시안 — portfolio.html (사진은 assets/img/ref/)
PDF 9~16쪽(2024 포스터 · 연도별 실적)은 고객 확인 전이라 넣지 않음.
여러 번 돌려도 같은 결과가 나오게 이미 반영된 곳은 건너뜀.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ['index.html', 'about.html', 'service.html', 'equipment.html', 'portfolio.html', 'notice.html', 'contact.html']
CSS_V_OLD, CSS_V_NEW = 'assets/style.css?v=1"', 'assets/style.css?v=20261213"'

CLIENTS = ['인천광역시', '인천경찰청', '인천공항', '해양경찰청', '인천환경공단', '인천광역시교육청',
           '연수구', '부평구', '인천 중구', '강화군', '인천경제자유구역청(IFEZ)', '기호일보',
           '이케아', '한국암웨이', '슈퍼셀', '유니시티']


def marq():
    lis = ''.join('<li>%s</li>' % c for c in CLIENTS)
    return '<div class="marq"><ul>%s</ul><ul aria-hidden="true">%s</ul></div>' % (lis, lis)


def sub1(text, old, new, label):
    if new in text:
        return text
    if text.count(old) != 1:
        sys.exit('찾는 곳이 %d번 나옴: %s' % (text.count(old), label))
    return text.replace(old, new)


WHO = '''<section class="sec ice">
  <div class="wrap">
    <div class="sh c rv"><p class="kicker">WHO WE ARE</p><h2>creative comes first,<br><em>SG communications</em></h2><p>SG커뮤니케이션즈는 젊고 열정적인 이벤트 커뮤니케이션 회사입니다. 차별화된 전략과 자유로운 크리에이티브로 오래 기억될 행사를 만듭니다.</p></div>
    <p class="who rv">이벤트 커뮤니케이션(축제 · 콘서트 · 기공식 · 준공식 · 체육대회 · 야유회 · OT · MT · 시상식 · 송년회 · 전시 · 프로모션), 엔터테인먼트(연예인 · 예술인 · 방송인 · 공연기획), 시스템(무대 · 음향 · 조명 · 특수효과 · 영상 · 행사용품) — 각 분야 전문가가 함께하는 <b>통합 이벤트 회사</b>입니다.</p>
    <div class="org rv" aria-label="조직">
      <p class="org-top">대표이사</p>
      <div class="org-cols">
        <div class="org-col plan">
          <h3>기획부문</h3>
          <p>새로운 문화 콘텐츠 개발과 쌓아 온 노하우로 축제 · 공연 · 문화행사를 기획하고, 목표에 맞는 전략과 실행 계획을 세워 기획 · 연출 · 운영을 대행합니다.</p>
          <ul><li>기획 1팀</li><li>기획 2팀</li><li>디자인팀</li><li>프로모션 사업팀</li></ul>
        </div>
        <div class="org-col sys">
          <h3>시스템부문</h3>
          <p>최신 장비와 운영 인력을 갖춰 연출 의도와 행사 내용에 맞게 음향 · 조명 · 무대 · 영상 · 트러스를 직접 운영하는 ONE-STOP 서비스를 합니다.</p>
          <ul><li>무대 사업팀</li><li>음향 사업팀</li><li>조명 · 트러스 사업팀</li><li>영상 사업팀</li></ul>
        </div>
      </div>
    </div>
  </div>
</section>

'''

REFS = [
    ('festival', 'FESTIVAL', '아시아문화페스티벌'),
    ('ceremony', 'CEREMONY', '인천로봇랜드 착공식'),
    ('seminar', 'SEMINAR', '유니시티 유니크패밀리 글로벌 세미나'),
    ('event', 'EVENT', '인천공항 협력사의 날'),
    ('concert', 'CONCERT', '박상민 콘서트 「겨울이야기」'),
    ('exhibition', 'EXHIBITION', '전국주민자치박람회'),
]


def refs_html():
    cards = ''.join(
        '<figure class="ref rv"><img src="assets/img/ref/%s.webp" alt="%s 현장 사진" loading="lazy" width="1240" height="207">'
        '<figcaption><small>%s</small>%s</figcaption></figure>' % (f, n, k, n) for f, k, n in REFS)
    designs = ''.join(
        '<img src="assets/img/ref/design%d.webp" alt="무대 · 시스템 디자인 시안 %d" loading="lazy" width="1450" height="224">' % (i, i)
        for i in (1, 2, 3))
    return '''<section class="sec">
  <div class="wrap">
    <div class="sh rv"><p class="kicker">REFERENCE</p><h2>대표 <em>행사 기록</em></h2><p>회사소개서에 실린 지난 대표 행사입니다. 축제 · 기념식 · 세미나 · 기업행사 · 콘서트 · 박람회까지 맡아 왔습니다.</p></div>
    <div class="refs">%s</div>
    <div class="box rv" style="margin-top:40px"><h3><span>SYSTEM &amp; RENTAL — 무대 · 음향 · 조명 · 영상 디자인 시안</span></h3><div class="designs">%s</div></div>
  </div>
</section>

''' % (cards, designs)


CSS = '''
/* 2026-12-13 회사소개서 반영: 회사 소개 · 조직 · 대표 행사 */
.who{max-width:880px;margin:0 auto 40px;text-align:center;font-size:17.5px;line-height:1.85;color:var(--text)}
.who b{color:var(--navy2)}
.org{max-width:980px;margin:0 auto}
.org-top{width:max-content;margin:0 auto;padding:14px 40px;border-radius:14px;background:var(--navy);color:#fff;font-size:19px;font-weight:800;position:relative}
.org-top::after{content:"";position:absolute;left:50%;top:100%;width:2px;height:28px;background:var(--line)}
.org-cols{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:28px}
.org-col{background:#fff;border:1px solid var(--line);border-radius:18px;padding:26px 24px;border-top:5px solid var(--blue)}
.org-col.sys{border-top-color:var(--sky)}
.org-col h3{font-size:21px;color:var(--navy2);margin-bottom:10px}
.org-col p{font-size:16px;line-height:1.75;color:var(--mute)}
.org-col ul{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.org-col li{padding:10px 12px;border-radius:10px;background:var(--ice2);border:1px solid var(--line);text-align:center;font-weight:700;color:var(--navy2);font-size:15.5px}
.refs{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.ref{margin:0;border-radius:16px;overflow:hidden;border:1px solid var(--line);background:#fff}
.ref img{display:block;width:100%;height:auto;aspect-ratio:6/1;object-fit:cover}
.ref figcaption{padding:14px 18px;font-size:17px;font-weight:800;color:var(--navy2)}
.ref figcaption small{display:block;font-family:var(--fe);font-size:12px;letter-spacing:.16em;color:var(--blue);margin-bottom:2px}
.designs{display:grid;gap:10px;margin-top:14px}
.designs img{display:block;width:100%;height:auto;border-radius:10px}
@media (max-width:760px){
  .org-cols,.refs{grid-template-columns:1fr}
  .ref img{aspect-ratio:3/1}
  .who{font-size:16.5px;text-align:left}
}
'''


def main():
    # 바닥글 팩스 · css 버전
    for name in PAGES:
        p = ROOT / name
        t = p.read_text(encoding='utf-8')
        t = sub1(t, '<li><b>담당 휴대폰</b><a href="tel:010-2224-7770">010-2224-7770</a></li>',
                 '<li><b>담당 휴대폰</b><a href="tel:010-2224-7770">010-2224-7770</a></li>\n        <li><b>팩스</b>032-446-2249</li>',
                 name + ' 바닥글')
        if CSS_V_OLD in t:
            t = t.replace(CSS_V_OLD, CSS_V_NEW)
        p.write_text(t, encoding='utf-8')

    # 거래처 마퀴
    for name in ['index.html', 'about.html']:
        p = ROOT / name
        t = p.read_text(encoding='utf-8')
        t = re.sub(r'<div class="marq">.*?</div>', marq(), t, count=1, flags=re.S)
        p.write_text(t, encoding='utf-8')

    # about.html
    p = ROOT / 'about.html'
    t = p.read_text(encoding='utf-8')
    if 'WHO WE ARE' not in t:
        anchor = '<section class="sec ice">\n  <div class="wrap two">'
        # 회사 소개를 하늘색 바탕으로 두고, 바로 뒤 회사 정보는 흰 바탕으로 바꿔 같은 색이 이어지지 않게
        t = sub1(t, anchor, WHO + '<section class="sec">\n  <div class="wrap two">', 'about 회사정보 앞')
    t = sub1(t, '<tr><th>하는 일</th><td>이벤트업 · 행사대행 · 행사용품 · 에이전시 · 엔터테인먼트</td></tr>',
             '<tr><th>하는 일</th><td>이벤트 커뮤니케이션 · 마케팅 · 프로모션 · 엔터테인먼트 · 시스템 · 디자인</td></tr>', 'about 하는 일')
    t = sub1(t, '<tr><th>상담</th><td>연중무휴 · 대표전화',
             '<tr><th>팩스</th><td>032-446-2249</td></tr>\n        <tr><th>상담</th><td>연중무휴 · 대표전화', 'about 표 팩스')
    t = sub1(t, '<dt>담당</dt><dd>이서구 · <a href="tel:010-2224-7770">010-2224-7770</a></dd>',
             '<dt>팩스</dt><dd>032-446-2249</dd>\n          <dt>담당</dt><dd>이서구 · <a href="tel:010-2224-7770">010-2224-7770</a></dd>', 'about 오시는 길 팩스')
    p.write_text(t, encoding='utf-8')

    # service.html 칩 보강
    p = ROOT / 'service.html'
    t = p.read_text(encoding='utf-8')
    t = sub1(t, '<span>포럼 · 토론회</span><span>전시</span>', '<span>포럼 · 토론회</span><span>세미나</span><span>전시</span>', 'service 세미나')
    t = sub1(t, '<span>공연기획</span>', '<span>공연기획</span><span>공연단체 · 모델</span><span>문화단체 육성</span>', 'service 엔터')
    t = sub1(t, '<span>천막 · 행사용품</span>', '<span>천막 · 의자 · 테이블 렌탈</span>', 'service 렌탈')
    p.write_text(t, encoding='utf-8')

    # portfolio.html 대표 행사
    p = ROOT / 'portfolio.html'
    t = p.read_text(encoding='utf-8')
    if 'class="refs"' not in t:
        anchor = '<section class="sec tight">'
        t = sub1(t, anchor, refs_html() + anchor, 'portfolio 필터 앞')
    p.write_text(t, encoding='utf-8')

    # css
    p = ROOT / 'assets/style.css'
    t = p.read_text(encoding='utf-8')
    if '.org-cols' not in t:
        t = t.rstrip('\n') + '\n' + CSS
    p.write_text(t, encoding='utf-8')
    print('반영 끝')


if __name__ == '__main__':
    main()
