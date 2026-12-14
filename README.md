# 겨를의 결

> 스쳐 지나가는 찰나의 선택들 속에서, 나도 몰랐던 나의 결을 발견하는 시간

일곱 번의 순간적인 선택(더 끌리는 쪽)을 색·분위기·구도·표현 방식 등 9개 축으로 읽어 내고,
선택이 쌓일수록 변하는 **생성형 이미지**로 개인의 취향("결")을 시각화하는 웹 기반 인터랙티브 아트입니다.
결과는 결 카드(PNG), 폰/PC 배경화면(PNG), 움직이는 영상(mp4/webm)으로 저장하고,
스토리용 이미지(9:16)로 인스타그램·카카오톡에 공유할 수 있습니다.

작성: 이루나 (아트&테크놀로지) · Creative Capstone Project I · 지도교수 이선옥

![sample](images/sample-card-1.png)

## 실행 방법
- **바로 열기**: `index.html`을 더블클릭하면 브라우저에서 실행됩니다. (서버 불필요)
- **로컬 서버(선택)**: 이 폴더에서 `python3 -m http.server` 실행 후 `http://localhost:8000`
- 권장 브라우저: 최신 Chrome / Edge / Safari (키보드 1·2·3 숫자키로 선택, ← 또는 Backspace로 이전 단계)

## GitHub Pages로 배포하기
1. GitHub에서 새 저장소(Repository)를 만든다. (Public)
2. **이 폴더 안의 모든 파일과 폴더**(`index.html`, `css`, `js`, `images`, `README.md`)를 한 번에 드래그해서 업로드한다.
   - `index.html`이 저장소 **맨 바깥(루트)** 에 있어야 합니다. 폴더 하나로 감싸서 올리지 마세요.
3. 저장소 `Settings → Pages → Build and deployment`에서 Source를 `Deploy from a branch`, Branch를 `main` / `(root)`로 선택하고 Save.
4. 1~2분 뒤 `https://<내아이디>.github.io/<저장소이름>/` 주소로 접속된다.

## 폴더 구조
```
index.html        첫 화면 (이름 바꾸지 말 것)
css/style.css     화면 스타일
js/config.js      설정 — 설문 링크(FORM_URL), 공유 주소(SITE_URL), 이름(MAKER)
js/engine.js      유틸, 취향 프로필, 생성형 장면(파티클 흐름장)
js/rounds.js      일곱 번의 선택지 정의
js/app.js         DOM, 메인 무대, 게임 진행(뒤로 가기 포함)
js/result.js      결과 화면, 결 카드·배경화면·영상·스토리 이미지, 소감 기록, SNS 공유
js/main.js        버튼·키 연결 (마지막에 로드)
images/           favicon, 공유용 미리보기(og), 샘플 결 카드 3종
```
> JS 파일은 `index.html`에 적힌 순서(config → engine → rounds → app → result → main)대로 로드되어야 합니다.

## 일곱 번의 선택
| 단계 | 읽는 것 | 움직이는 값 |
|---|---|---|
| 1 | 색의 기운 | hue · sat · light · spread |
| 2 | 분위기 (번짐 / 경계의 깊이) | bgDark · soft · flow · grain |
| 3 | 형태 (결의 윤곽) | formO · formL · formS |
| 4 | 밀도와 크기 (결의 촘촘함) | density · scale |
| 5 | 시선이 머무는 자리 | focus |
| 6 | 여운과 질감 (남는 자취) | trail · grain |
| 7 | 마지막 직관 | 위 값들을 한 번 더 밀어 준다 |

- 1단계에서만 선택지 위에 "지금, 더 끌리는 쪽 · 색감"이 뜨고, 2단계부터는 `번짐 / 경계의 깊이`처럼 시적인 키워드만 아주 작게 남습니다.
- 잘못 눌렀을 때를 위해 2단계부터 왼쪽 위 `←` 버튼(또는 ←·Backspace 키)으로 직전 단계로 돌아갈 수 있고, 그 선택은 점수와 기록에서 완전히 지워집니다.
- 빨리 고를수록 그 선택이 조금 더 강하게 반영됩니다.

## 결과 화면
- **결 카드 · 배경화면 · 영상**: PNG/MP4(WEBM)로 저장
- **소감 한 줄**: 오늘의 결에 대한 짧은 기록. `기록 남기기`로 이 기기(localStorage)에 남고, `복사`로 클립보드에 담깁니다. 적은 소감은 스토리 이미지에도 함께 들어갑니다.
- **공유**: `인스타그램 스토리`는 9:16 스토리 이미지를 만들어 Web Share API로 넘기고(모바일), 지원하지 않는 환경에서는 이미지를 저장한 뒤 스토리에 올리는 방법을 안내합니다. `카카오톡 공유`는 공유 시트로 보내거나 결과 요약·링크를 복사합니다.
- **설문 배너**: 결과 하단에서 스모어 설문(`https://smore.im/form/GrUY7zs4Zw`)으로 새 탭 이동.

## 고쳐 쓰기
- **설문 링크**: `js/config.js`의 `FORM_URL`(비우면 배너가 숨겨집니다), 공유에 쓰이는 `SITE_URL`, 카드에 새겨지는 `MAKER`.
- **선택지/문항**: `js/rounds.js`에서 수정합니다. (`el` = 취향 요소, `hint` = 2단계 이후 작게 남는 키워드, `show` = 한 번에 보여 줄 후보 수)
- **색감·분위기 등 시각 표현**: `js/engine.js`.

## 알려진 한계
- 폰트(Gowun Batang, Noto Sans KR)는 Google Fonts에서 불러오므로 인터넷 연결이 필요합니다. 오프라인이면 기본 서체로 대체됩니다.
- '소재' 축은 아직 구현되지 않았습니다. (현재 9개 축)
- 영상 저장 형식은 브라우저에 따라 mp4 또는 webm으로 달라집니다.
- 카카오톡 공유는 별도 앱 키 없이 기기의 공유 시트(Web Share API)와 요약 복사로 동작합니다. 카카오 SDK를 붙이면 피드형 카드로 보낼 수 있습니다.
- Web Share API는 HTTPS(또는 localhost)에서만 동작합니다. GitHub Pages 주소는 해당됩니다.
- 데스크톱 Chromium(1280·1440·820)과 모바일 뷰포트(390·360)에서 검증했고, 실제 모바일 기기 테스트는 추가로 필요합니다.
