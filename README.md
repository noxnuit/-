# 겨를의 결

> 스쳐 지나가는 찰나의 선택들 속에서, 나도 몰랐던 나의 결을 발견하는 시간

열네 번의 순간적인 선택(더 끌리는 쪽)을 색·분위기·구도·표현 방식 등 9개 축으로 읽어 내고,
선택이 쌓일수록 변하는 **생성형 이미지**로 개인의 취향("결")을 시각화하는 웹 기반 인터랙티브 아트입니다.
결과는 결 카드(PNG), 폰/PC 배경화면(PNG), 움직이는 영상(mp4/webm)으로 저장할 수 있습니다.

작성: 이루나 (아트&테크놀로지) · Creative Capstone Project I · 지도교수 이선옥

![sample](images/sample-card-1.png)

## 실행 방법
- **바로 열기**: `index.html`을 더블클릭하면 브라우저에서 실행됩니다. (서버 불필요)
- **로컬 서버(선택)**: 이 폴더에서 `python3 -m http.server` 실행 후 `http://localhost:8000`
- 권장 브라우저: 최신 Chrome / Edge / Safari (키보드 1·2·3 숫자키로도 선택 가능)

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
js/config.js      설정 — 설문 링크(FORM_URL)
js/engine.js      유틸, 취향 프로필, 생성형 장면(파티클 흐름장)
js/rounds.js      14번의 선택지 정의
js/app.js         DOM, 메인 무대, 게임 진행
js/result.js      결과 화면, 결 카드·배경화면·영상 저장
js/main.js        버튼·키 연결 (마지막에 로드)
images/           favicon, 공유용 미리보기(og), 샘플 결 카드 3종
```
> JS 파일은 `index.html`에 적힌 순서(config → engine → rounds → app → result → main)대로 로드되어야 합니다.

## 고쳐 쓰기
- **설문 버튼**: `js/config.js`의 `FORM_URL=''`에 구글 폼 주소를 넣으면 결과 화면에 "소감 남기기" 버튼이 나타납니다.
- **선택지/문항**: `js/rounds.js`에서 수정합니다.
- **색감·분위기 등 시각 표현**: `js/engine.js`.

## 알려진 한계
- 폰트(Gowun Batang, Noto Sans KR)는 Google Fonts에서 불러오므로 인터넷 연결이 필요합니다. 오프라인이면 기본 서체로 대체됩니다.
- '소재' 축은 아직 구현되지 않았습니다. (현재 9개 축)
- 영상 저장 형식은 브라우저에 따라 mp4 또는 webm으로 달라집니다.
- 데스크톱 Chromium 기준으로 검증했고, 실제 모바일 기기 테스트는 추가로 필요합니다.
