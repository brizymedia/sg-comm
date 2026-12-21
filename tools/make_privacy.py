# -*- coding: utf-8 -*-
"""
개인정보처리방침(privacy.html) — notice.html 의 머리글 · 바닥글을 빌려 만든다.
  python tools/make_privacy.py

내용은 이 홈페이지가 실제로 받는 정보에 맞춰 적었다(2026-12-22 기준, 바로기획 tools/privacy.py 를 옮김).
  · 견적 문의 폼(contact.html) · 자동 견적서(quote.html) · 전자계약서(contract.html) · 방문 통계(stats.js)
받는 칸 · 보관 방식 · 서버가 바뀌면 여기도 고치고 EFFECTIVE 를 바꾼 뒤 공지사항에 알릴 것.
보관 기간처럼 대표가 정하는 내용은 이서구 대표 확인을 받는다.
"""
import io, os, re

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOME = 'https://www.xn--9t4b29bmo8ba02bs2s.kr'
EFFECTIVE = '2026년 12월 22일'
NAME = 'SG COMM(에스지씨오엠엠)'
TEL = '032-441-2249'
EMAIL = 'sugoo99@naver.com'
CEO = '이서구'
ADDR = '인천광역시 미추홀구 구월로 30, 스페이스이모션 619호'

TITLE = '개인정보처리방침 | SG COMM'
DESC = 'SG COMM 홈페이지가 견적 문의 · 자동 견적서 · 전자계약에서 받는 개인정보의 항목, 이용 목적, 보관 기간, 맡기는 곳, 권리 행사 방법을 안내합니다.'

STYLE = '''<style>
.legal{max-width:880px;margin:0 auto;color:var(--text);font-size:16px;line-height:1.9}
.legal .eff{display:inline-block;padding:6px 14px;border-radius:99px;background:var(--ice);color:var(--mute);font-size:13.5px;margin-bottom:8px}
.legal .lead{font-size:17px;color:var(--ink);margin:10px 0 34px}
.legal h2{font-weight:900;font-size:22px;color:var(--navy);letter-spacing:-.02em;margin:44px 0 12px;padding-top:22px;border-top:1px solid var(--line)}
.legal h2 i{font-style:normal;font-family:var(--fe);color:var(--blue);font-size:15px;margin-right:10px}
.legal p{margin:0 0 12px}
.legal ul{margin:0 0 14px;padding-left:20px;list-style:disc}.legal li{margin:4px 0}
.legal b{color:var(--ink)}
.legal a{color:var(--blue);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.legal .tw{overflow-x:auto;margin:6px 0 16px;border:1px solid var(--line);border-radius:12px;background:#fff}
.legal table{border-collapse:collapse;width:100%;min-width:560px;font-size:14.5px;line-height:1.65}
.legal th,.legal td{padding:11px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}
.legal th{background:var(--ice2);color:var(--ink);font-weight:700;white-space:nowrap}
.legal tr:last-child td{border-bottom:0}
.legal .box{background:var(--ice2);border-radius:12px;padding:18px 22px;margin:8px 0 14px}
.legal .box p{margin:2px 0}
</style>'''

MAIN = STYLE + f'''
<section class="phead" style="background-image:url(assets/img/works/w28.webp)">
  <div class="wrap">
    <p class="crumb"><a href="index.html">홈</a> · <b>개인정보처리방침</b></p>
    <h1>개인정보처리방침</h1>
    <p>SG COMM 이 문의 · 견적 · 계약 과정에서 받는 정보를 어떻게 쓰고 언제 지우는지 알려 드립니다.</p>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="legal">
      <span class="eff">시행일 {EFFECTIVE}</span>
      <p class="lead">{NAME}(이하 "회사")은 「개인정보 보호법」에 따라 고객의 개인정보를 보호하고, 이와 관련한 문의를 빠르게 처리하기 위해 아래와 같이 개인정보처리방침을 정해 공개합니다.</p>

      <h2><i>01</i>받는 개인정보 항목</h2>
      <p>회사는 행사 상담과 계약에 필요한 최소한의 정보만 받습니다. 회원가입은 없습니다.</p>
      <div class="tw"><table>
        <thead><tr><th>받는 곳</th><th>꼭 받는 항목</th><th>적어 주시면 받는 항목</th></tr></thead>
        <tbody>
          <tr><td><b>견적 문의 폼</b></td><td>성함, 연락처</td><td>기관 · 회사 · 단체 이름, 행사 종류 · 날짜 · 장소 · 예상 인원, 필요한 장비 · 서비스, 하실 말씀</td></tr>
          <tr><td><b>자동 견적서</b></td><td>성함, 연락처</td><td>기관 · 회사 이름, 이메일, 행사명 · 행사일 · 장소 · 예상 인원, 메모, 고르신 견적 품목</td></tr>
          <tr><td><b>전자계약서</b></td><td>단체 · 회사 이름, 담당자(서명자) 성함, 연락처, 이메일, 전자 서명과 서명 시각</td><td>주소, 사업자등록번호</td></tr>
          <tr><td><b>전화 · 문자 · 이메일 상담</b></td><td>연락 주신 번호 또는 이메일 주소</td><td>상담 중에 알려 주신 행사 내용</td></tr>
        </tbody>
      </table></div>
      <p>홈페이지를 볼 때는 방문 통계를 위해 <b>방문한 쪽, 들어온 경로, 기기 종류, 화면 폭, 언어, 브라우저에 저장해 둔 무작위 번호</b>가 기록됩니다. 이 기록에는 이름 · 전화번호 · IP 주소가 들어 있지 않아 누구인지 알아볼 수 없습니다.</p>

      <h2><i>02</i>개인정보를 쓰는 목적</h2>
      <ul>
        <li>행사 상담, 견적 안내, 문의에 대한 회신</li>
        <li>행사 계약의 체결과 이행, 서명한 계약서의 전달</li>
        <li>세금계산서 · 거래명세서 발행 등 정산</li>
        <li>홈페이지 이용 현황 파악(누구인지 알아볼 수 없는 통계)</li>
      </ul>
      <p>받은 정보는 위 목적으로만 쓰며, 목적이 바뀌면 미리 동의를 받습니다. 광고 문자나 메일을 보내는 데 쓰지 않습니다.</p>

      <h2><i>03</i>보관 기간</h2>
      <div class="tw"><table>
        <thead><tr><th>구분</th><th>보관 기간</th></tr></thead>
        <tbody>
          <tr><td><b>문의 · 견적 상담 정보</b></td><td>상담이 끝나면 지체 없이 지웁니다. 계약으로 이어지면 아래 계약 정보와 같이 보관합니다.</td></tr>
          <tr><td><b>계약서 · 거래 기록</b></td><td>「국세기본법」 등 관계 법령에 따라 <b>5년</b> 보관한 뒤 지웁니다.</td></tr>
          <tr><td><b>방문 통계</b></td><td>누구인지 알아볼 수 없는 통계로만 보관합니다.</td></tr>
        </tbody>
      </table></div>
      <p>보관 기간이 지나기 전이라도 지워 달라고 하시면 법령상 보관 의무가 있는 것을 빼고 바로 지웁니다.</p>

      <h2><i>04</i>제3자 제공</h2>
      <p>회사는 받은 개인정보를 <b>다른 곳에 제공하거나 팔지 않습니다.</b> 다만 고객이 미리 동의했거나 법령에 따라 수사기관 등이 적법한 절차로 요구한 경우에는 예외로 합니다.</p>

      <h2><i>05</i>처리를 맡기는 곳과 해외 보관</h2>
      <p>회사는 홈페이지와 문의 · 계약 시스템을 운영하기 위해 아래 업체에 일을 맡기고 있습니다.</p>
      <div class="tw"><table>
        <thead><tr><th>맡은 곳</th><th>맡은 일</th><th>보관 위치</th></tr></thead>
        <tbody>
          <tr><td><b>주식회사 브리지미디어</b><br>(큰길브리지)</td><td>홈페이지 제작 · 운영, 문의 접수와 전자계약 시스템 관리</td><td>국내</td></tr>
          <tr><td><b>Google LLC</b></td><td>문의 접수 · 전자계약 서버(Google Apps Script), 계약서 보관(Google Drive), 알림 메일 발송</td><td>미국 등 구글 데이터센터</td></tr>
          <tr><td><b>GitHub, Inc.</b></td><td>홈페이지 호스팅(접속 기록이 남을 수 있습니다)</td><td>미국</td></tr>
        </tbody>
      </table></div>
      <p>문의 폼 · 자동 견적서 · 전자계약서에 적으신 내용은 보내는 순간 암호화된 통신(HTTPS)으로 구글 서버에 전달되어 저장되고, 회사가 정한 보관 기간(03) 동안만 보관됩니다. 해외 보관을 원하지 않으시면 폼 대신 <b>전화({TEL})</b>로 상담하실 수 있습니다.</p>

      <h2><i>06</i>지우는 방법</h2>
      <ul>
        <li>전자 파일은 되살릴 수 없는 방법으로 지웁니다(저장소에서 삭제 후 휴지통 비우기).</li>
        <li>종이 문서는 잘게 자르거나 태워서 없앱니다.</li>
      </ul>

      <h2><i>07</i>고객의 권리와 행사 방법</h2>
      <p>고객은 언제든지 자신의 개인정보에 대해 열람 · 정정 · 삭제 · 처리 정지를 요청할 수 있습니다.</p>
      <p>전화(<a href="tel:{TEL}">{TEL}</a>)나 이메일(<a href="mailto:{EMAIL}">{EMAIL}</a>)로 요청하시면 본인 확인 뒤 <b>10일 안에</b> 처리하고 결과를 알려 드립니다. 대리인이 요청할 때는 위임장을 함께 보내 주세요.</p>

      <h2><i>08</i>안전하게 지키기 위한 조치</h2>
      <ul>
        <li>홈페이지와 서버 사이의 모든 통신을 암호화(HTTPS)합니다.</li>
        <li>문의 · 견적 · 계약 내용을 보는 관리자 화면은 암호로 잠가 두고, 대표와 담당자만 봅니다.</li>
        <li>개인정보를 다루는 사람을 최소한으로 두고, 필요 없는 정보는 받지 않습니다.</li>
      </ul>

      <h2><i>09</i>쿠키 등 자동 수집 장치</h2>
      <p>이 홈페이지는 광고나 추적을 위한 쿠키를 쓰지 않습니다. 방문 통계를 위해 브라우저 저장소에 무작위 번호 하나를 저장하며, 브라우저 설정에서 「사이트 데이터 삭제」를 하시면 지워집니다.</p>

      <h2><i>10</i>만 14세 미만 아동</h2>
      <p>회사는 만 14세 미만 아동의 개인정보를 받지 않습니다. 행사 문의와 계약은 보호자나 담당 선생님 이름으로 해 주세요.</p>

      <h2><i>11</i>개인정보 보호책임자</h2>
      <div class="box">
        <p><b>SG COMM 대표 {CEO}</b></p>
        <p>전화 <a href="tel:{TEL}">{TEL}</a></p>
        <p>이메일 <a href="mailto:{EMAIL}">{EMAIL}</a></p>
        <p>주소 {ADDR}</p>
      </div>

      <h2><i>12</i>권익 침해 구제 방법</h2>
      <p>개인정보 침해로 도움이 필요하시면 아래 기관에 상담이나 신고를 하실 수 있습니다.</p>
      <ul>
        <li>개인정보침해신고센터 (한국인터넷진흥원) — 국번 없이 118 · <a href="https://privacy.kisa.or.kr" target="_blank" rel="noopener">privacy.kisa.or.kr</a></li>
        <li>개인정보분쟁조정위원회 — 1833-6972 · <a href="https://www.kopico.go.kr" target="_blank" rel="noopener">www.kopico.go.kr</a></li>
        <li>대검찰청 — 국번 없이 1301 · <a href="https://www.spo.go.kr" target="_blank" rel="noopener">www.spo.go.kr</a></li>
        <li>경찰청 — 국번 없이 182 · <a href="https://ecrm.police.go.kr" target="_blank" rel="noopener">ecrm.police.go.kr</a></li>
      </ul>

      <h2><i>13</i>방침이 바뀔 때</h2>
      <p>이 방침은 <b>{EFFECTIVE}</b>부터 적용됩니다. 내용이 바뀌면 시행 7일 전부터 <a href="notice.html">공지사항</a>에 알립니다.</p>
    </div>
  </div>
</section>
'''


def main():
    s = io.open(os.path.join(SITE, 'notice.html'), encoding='utf-8').read()
    s = re.sub(r'<title>[^<]*</title>', '<title>' + TITLE + '</title>', s, count=1)
    s = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + DESC, s, count=1)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>' + TITLE, s, count=1)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>' + DESC, s, count=1)
    s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>' + HOME + '/privacy.html', s, count=1)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>' + HOME + '/privacy.html', s, count=1)
    s = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', '', s, flags=re.S)   # 공지 페이지 구조화 데이터는 빼기
    a = s.index('<main id="main">'); b = s.index('</main>') + len('</main>')
    s = s[:a] + '<main id="main">\n' + MAIN + '</main>' + s[b:]
    s = s.replace(' aria-current="page"', '')
    io.open(os.path.join(SITE, 'privacy.html'), 'w', encoding='utf-8', newline='\n').write(s)
    print('privacy.html 만듦')


if __name__ == '__main__':
    main()
