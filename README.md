# dailylab.app

Daily Lab 사이트 — 오늘(Today) 앱 소개와 실험실. Vercel 정적 배포(`public/`이 루트, 빌드 없음).

| 경로 | 파일 | 용도 | 색인 |
|------|------|------|------|
| `/` | `public/index.html` | Daily Lab 홈. 잡아당기는 젤리 워드마크 + 오늘(`/today`)·실험실(`/lab`) 입구 | O |
| `/today` | `public/today/index.html` | 오늘 앱 한국어 랜딩 | O |
| `/today/en` | `public/today/en/index.html` | 오늘 앱 영어 랜딩 (옛 `/en`은 308로 이동) | O |
| `/ad` | `public/ad/index.html` | 광고 유입 전용 랜딩 (`?v=` 소재 매칭) | X (`noindex, follow`) |
| `/privacy`, `/terms` | `public/*.html` | 법적 고지 | O |
| `/pocketset/privacy`, `/pocketset/terms`, `/pocketset/delete-account` | `public/pocketset/*.html` | 포켓세트(이전 이름 드릴비) 앱의 방침·약관·계정 삭제 안내. 앱과 스토어 등록정보가 이 주소를 연다. 옛 주소 `/drillbee/*`는 이쪽으로 영구 이동 | O |
| `/hf/*` | HyperFrames 컴포지션 | 영상 원본(플레이어가 iframe으로 재생) | X |

## 홈 워드마크 (`/`)

`public/assets/home.js`가 WebGL2 셰이더 한 장으로 "Daily Lab"을 탄성 막처럼 그린다. 잡아당기면 늘어나고(늘어난 곳만 포인트 색), 놓으면 출렁이며 돌아오고, 링크를 누르면 그쪽으로 빨려 들어간 뒤 이동한다.

- 글자 모양은 `<h1>`이 놓인 자리 그대로 캔버스에 래스터화해 거리장(SDF)으로 만든다. 레이아웃·크기는 전부 `home.css`가 정한다.
- 변위장은 CPU 스프링 격자(파동 방정식)로 풀고, 화면 메시의 꼭짓점을 그만큼 밀어 그린다. 움직일 게 없으면 루프가 멈춘다.
- WebGL2가 없거나 준비 전이면 `<h1>`이 그대로 보인다. '동작 줄이기'면 부풀기·출렁임 없이 바로 정지 상태.
- 색·글꼴은 홈과 실험실이 같이 쓰는 `assets/tokens.css`(`--dl-*`)에서 온다. `home.js`의 `THEMES`도 같은 값이어야 한다(평면 글자 → 젤리로 바뀌는 첫 프레임이 겹쳐야 함).
- 워드마크 폰트는 Geist Black을 "Daily Lab" 글자만 남겨 서브셋한 것(`assets/fonts/geist-black-dl.woff2`, OFL). 글자를 바꾸면 다시 서브셋한다.
- `/assets/*`는 7일 캐시라 `home.css`·`home.js`를 고치면 `index.html`의 `?v=` 숫자를 올린다.
- 공유 이미지 `img/og-home.jpg`는 이 화면을 캡처한 것.
- 홈 전용 파비콘은 `img/icons/dailylab.svg`(회색 바탕·검정 젤리 D·파란 반사광). PNG(32·180·512px)와 ICO(16·32·48px)를 함께 제공한다. 공용 `favicon.ico`와 오늘 앱의 아이콘은 유지한다.

## 실험실 (`/lab`)

웹 기술 실험 모음(블랙홀 레이트레이서, 유리 깨기, 불가능한 방, 접히는 도시, 우물, 김 서린 거울, 주파수, 벽지 한 겹 등). 홈(`/`)의 '실험실' 입구로 들어온다.
소스는 `lab/`(Vite + React)에 있고, 빌드 결과를 `public/lab/`에 커밋한다 — 사이트 배포에는 여전히 빌드 단계가 없다.

```bash
cd lab
npm install
npm run dev      # http://localhost:5173/lab/
npm test         # 물리·기하 단위 테스트
npm run build    # → ../public/lab (커밋)
```

`vercel.json`의 `/lab/:path*` 리라이트가 하위 경로(`/lab/horizon` 등)를 `/lab`(= `public/lab/index.html`)으로 보낸다. `cleanUrls`가 켜져 있어서 목적지를 `/lab/index.html`로 쓰면 운영에서 404가 난다.

실험마다 방이 하나씩 있다(`/lab/tiles`, `/surface`, `/horizon`, `/portal`, `/city`, `/glass`, `/well`, `/mirror`, `/radio`, `/wallpaper`). 방은 `lab/src/components/Room.jsx` 공통 틀을 쓴다. 실험이 화면 전체를 쓰고, 그 위 같은 자리에 실험실로·소리·원리(위), 제목·안내·조작·이전/다음(아래)이 뜬다. 원리 설명은 '원리' 시트 안에 있다. 목록 순서와 이전/다음 순서는 `lab/src/rooms.js` 하나로 정한다.

목록(`/lab`)은 실험마다 칸 하나인 선반이고, 칸에는 그 방을 녹화한 소리 없는 반복 영상이 돈다(화면에 보일 때만 재생, '동작 줄이기'면 첫 장면만). 목록에서는 3D를 돌리지 않는다. 칸을 누르면 그 영상이 화면 가득 커지며 방이 되고(View Transition, `lab/src/nav.jsx`), 방끼리·방에서 목록으로 돌아갈 때도 이어진다. 방을 고쳐 모습이 바뀌면 영상을 다시 뜬다.

```bash
cd lab
npm run build && npm run preview   # 다른 터미널에 띄워 둔다(http://localhost:4173/lab)
npm run loops                      # 전부, 또는 npm run loops glass city
npm run build                      # 새 영상을 넣어 다시 빌드
```

녹화는 헤드리스 Chrome(`--remote-debugging-pipe`, 포트 방식은 WebGL이 꺼짐)과 ffmpeg를 쓴다. 방마다 무엇을 얼마나 뜰지는 `lab/scripts/record-loops.mjs`의 `PLANS`에 있다. 소리 설정은 모든 방이 같이 쓰고(기본 꺼짐), 이 브라우저에 기억된다.

3D 방은 GPU를 아껴 쓴다: 움직이는 것이 없으면 그리지 않고, 그림자·반사는 바뀔 때만 다시 굽고, 프레임이 늦으면 해상도를 스스로 낮춘다. 재질은 모두 코드로 그려서 이미지 내려받기가 없다.

효과음은 로컬 생성 모델(Stable Audio)로 만든 원본을 잘라·페이드·정규화하고, 배경음은 끝을 처음에 겹쳐 이음매 없는 루프로 만든 m4a다(`lab/src/assets/sfx`). 소리 파일은 소리를 켰을 때만 내려받는다. 재생은 방들이 같이 쓰는 Web Audio 엔진 `lab/src/components/sfx.js`가 맡는다(높낮이·세기·좌우·잔향을 바꿔 매번 다르게, 질감 소리는 손 빠르기에 맞춰 조각으로). 주파수 방의 잡음·휘파람은 그 자리에서 합성하고, 숫자 방송은 브라우저 한국어 음성이 읽는다.

몇몇 방은 이 브라우저에 흔적을 남긴다(localStorage `dl-well`, `dl-mirror`, `dl-radio`, `dl-wallpaper`). 우물은 건져 올린 물건, 거울은 등 뒤 문이 열린 정도, 벽지는 지난번에 뜯은 자리(작은 PNG)를 기억하고, 주파수의 '눈금 끝 너머' 방송은 다른 방의 흔적을 읽는다. 서버로는 아무것도 보내지 않는다.

색·글꼴은 `public/assets/tokens.css`를 빌드할 때 묶어 넣는다. 그 파일을 고치면 실험실도 다시 빌드해서 커밋한다. 목록은 시스템 다크 모드를 따르고, 실험 방은 작품처럼 늘 같은 색이다(방 틀은 `--dl-*` 대신 고정값). 장면 색은 흑백에 코발트(#2A4BFF) 한 군데만 쓴다. 사건의 지평선은 원반 색이 물리 계산이라 예외.

## 영상 (HyperFrames)

영상은 [HyperFrames](https://hyperframes.heygen.com)로 만든 HTML 컴포지션이다. 사이트에서는 `<hyperframes-player>`로 HTML을 그대로 재생하고, 광고 매체 업로드·구조화 데이터용으로 MP4도 렌더해 `public/video/`에 둔다.

| 프로젝트 | 크기 | 길이 | 변수 |
|----------|------|------|------|
| `public/hf/promo` | 1920×1080 | 20s | `lang` (`ko`/`en`) |
| `public/hf/ad` | 1080×1920 | 15s | `lang`, `hook`, `hook2`, `cta` |
| `public/hf/og` | 1200×630 | 정지 | `lang` |

웹 플레이어에서는 같은 값을 쿼리로 넘긴다: `/hf/promo/?lang=en`, `/hf/ad/?hook=...&hook2=...`.

```bash
cd public/hf/promo
npx hyperframes lint                     # 구조 검사
npx hyperframes preview                  # Studio에서 편집
npx hyperframes snapshot --at 1,6,10,15  # 프레임 확인
npx hyperframes render --quality delivery --crf 26 -o ../../video/promo-ko.mp4
npx hyperframes render --quality delivery --crf 26 --variables '{"lang":"en"}' -o ../../video/promo-en.mp4
```

광고 소재 A/B (세로 9:16, Reels/Shorts/TikTok):

```bash
cd public/hf/ad
npx hyperframes render --quality delivery --crf 26 \
  --variables '{"hook":"잘 잔 날엔\n기분도 좋았을까?","hook2":"AI가 패턴을 찾아줘요 💡"}' \
  -o ../../video/ad-vertical-sleep.mp4
```

렌더된 소재 ↔ 랜딩 메시지 매칭:

| 영상 | 광고 링크 |
|------|-----------|
| `video/ad-vertical-ko.mp4` | `/ad?v=lonely&utm_source=...&utm_campaign=...` (기본값) |
| `video/ad-vertical-tired.mp4` | `/ad?v=tired&...` |
| `video/ad-vertical-sleep.mp4` | `/ad?v=sleep&...` |
| `video/ad-vertical-habit.mp4` | `/ad?v=habit&...` |

OG 이미지(`img/og-ko.jpg`, `img/og-en.jpg`)는 `hf/og`를 `npx hyperframes snapshot --at 0.5`로 찍어 JPG로 변환한 것이다.

**폰트**: 컴포지션은 영상에 쓰인 글자만 담은 Pretendard 서브셋(`assets/pretendard-hf.woff2`)을 쓴다. 문구를 바꾸면 새 글자가 시스템 폰트로 떨어지므로 서브셋을 다시 만든다:

```bash
pip install fonttools brotli
# chars.txt = 컴포지션·광고 페이지에 등장하는 모든 문자
pyftsubset PretendardVariable.woff2 --text-file=chars.txt --flavor=woff2 --layout-features='*' --output-file=pretendard-hf.woff2
```

## 광고 추적

`assets/site.js`가 `utm_*`, `gclid`, `fbclid`, `ttclid`를 세션에 저장하고 스토어 버튼 클릭 시 `store_click` 이벤트를 GA4(`gtag`)·Meta Pixel(`fbq`, Lead)·GTM(`dataLayer`) 중 설치된 곳으로 보낸다. App Store 링크에는 `ct=<utm_campaign>`이 붙는다(App Analytics 캠페인 측정은 `pt` 제공자 토큰 추가 필요). 태그 스니펫은 아직 없으니 광고 집행 전 `<head>`에 추가.

안드로이드 방문자는 CTA가 자동으로 비공개 베타(테스터 그룹) 링크로 바뀐다. 프로덕션 출시 후 `data-store="android"` 링크를 Play 스토어 URL로 교체.

## SEO 체크리스트 (배포 후 할 일)

- [ ] Google Search Console·네이버 서치어드바이저에 `https://www.dailylab.app` 등록 → `index.html` 주석의 인증 메타 채우기 → `sitemap.xml` 제출
- [ ] Vercel 도메인 설정에서 `dailylab.app` → `www.dailylab.app` 리다이렉트를 307 → **308(영구)** 로 변경
- [ ] [리치 결과 테스트](https://search.google.com/test/rich-results)로 FAQ·VideoObject·SoftwareApplication 확인
- [ ] 카카오톡 공유 캐시 초기화: [카카오 개발자 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)
- [ ] 안드로이드 정식 출시 시 JSON-LD `operatingSystem`에 Android 추가, FAQ·CTA 문구 갱신


## 실험 개편 (2026-10-21)

타일·막·포털의 첫 개편 기록은 `docs/lab-rework-result.md`에 있다. 세 방의 추가 개편은 보류했다.

접히는 도시는 팝업 모형을 폐기하고 거리 내부 시점으로 다시 만들었다. 연결된 12개 구역의 도로와 건물이 먼 쪽부터 솟아 머리 위로 접힌다. 드래그·휠·방향키로 직접 조작하거나, 6초 접힘과 자동 왕복 시연을 볼 수 있다. 콘크리트·창문·가로등·실시간 그림자와 이동 속도에 따른 저음 효과음을 적용했다. 기본 무음과 공통 소리 설정을 따른다.

새 도시의 목록 영상·포스터는 실제 렌더링을 기록한 것이다. `?capture=1`은 기록용으로 방 틀만 투명하게 만든다. 이번 구현과 검증 범위는 `docs/city-rebuild-result.md`, 화면은 `docs/city-rebuild-preview/`에 있다.
