# SG COMM 관리자 바로 반영 서버 설치 (10분, 한 번만)

대표님이 관리자 모드에서 고친 글 · 금액 · 사진을 **곧바로 홈페이지에 올려 주는** 작은 서버입니다.
구글 앱스 스크립트로 공짜로 돌아갑니다. 설치 전까지는 관리자 모드에서 고친 내용이
지금처럼 큰길브리지 메일로 오고, 큰길브리지가 `tools/apply_edits.py` 로 반영합니다.

설치는 큰길브리지 구글 계정(gilauto325)과 깃허브(brizymedia)에 로그인해야 해서 사람이(또는 어대리가) 합니다.

## 1단계 — 스크립트 만들기
1. <https://script.google.com> → **새 프로젝트**, 이름 `SG COMM 관리자 반영`
2. 원래 코드를 전부 지우고 이 폴더의 `Code.gs` 를 전부 붙여넣기 → 저장

## 2단계 — 스크립트 속성 3개
왼쪽 톱니바퀴(**프로젝트 설정**) → 맨 아래 **스크립트 속성** → 속성 추가

| 이름 | 값 |
|---|---|
| `ADMIN_PW` | 관리자 비밀번호 — 홈페이지 관리자 모드 비밀번호와 **같은 값** (내부 메모 참고) |
| `GITHUB_TOKEN` | 3단계에서 받는 토큰 |
| `GITHUB_REPO` | `brizymedia/sg-comm` |

## 3단계 — 깃허브 토큰
1. <https://github.com/settings/personal-access-tokens/new> (brizymedia 계정)
2. 이름 `sgcomm-admin`, 만료 1년(또는 없음)
3. Repository access: **Only select repositories → sg-comm**
4. Repository permissions → **Contents: Read and write**
5. Generate → `github_pat_…` 를 2단계 `GITHUB_TOKEN` 에 붙여넣기

## 4단계 — 배포
1. 편집기에서 함수 `권한받기` 를 골라 **실행** → 권한 승인
2. 함수 `점검` 실행 → 로그에 세 속성 「있음」, 「저장소 연결 정상」 확인
3. **배포 → 새 배포 → 웹 앱** · 실행: **나** · 액세스: **모든 사용자**
4. 나온 `https://script.google.com/macros/s/…/exec` 주소 복사

## 5단계 — 홈페이지에 주소 넣기
`assets/edit.js` 맨 위 `var ADMIN_ENDPOINT = '';` 따옴표 안에 그 주소를 넣고 푸시.
그러면 관리자 모드 막대가 「수정 내용 반영」으로 바뀌고 대화상자에 「사이트에 바로 반영」 단추가 생깁니다.

## 알아둘 것
- 고칠 수 있는 것은 **페이지에 이미 있는 글 · 사진**뿐(레이아웃 · 순서 · 새 칸 추가는 안 됨).
- 공지 · 블로그 목록 · 현장 사진 목록처럼 `assets/app.js` 배열에서 그려지는 칸은 관리자 모드에서 고칠 수 없습니다(그건 큰길브리지가).
- 커밋 메시지는 「관리자 모드 수정: 이서구 (N곳)」. 잘못 올라가면 git 에서 그 커밋을 되돌리면 됩니다.
- 비밀번호를 바꾸려면: 스크립트 속성 `ADMIN_PW` + 모든 페이지의 `<meta name="sgcomm-edit">` 해시(새 비번의 SHA-256)를 같이 바꿉니다.
