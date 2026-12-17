import { collection } from './collection'
import shadowLoop from './assets/loops/shadow.mp4'
import shadowPoster from './assets/loops/shadow.jpg'
import solLoop from './assets/loops/sol-exhibit.mp4'
import solPoster from './assets/loops/sol-exhibit.jpg'
import solStill from './assets/loops/sol-still.jpg'
import prominenceLoop from './assets/loops/prominence.mp4'
import prominencePoster from './assets/loops/prominence.jpg'
import soundingLoop from './assets/loops/sounding.mp4'
import soundingPoster from './assets/loops/sounding.jpg'
import soundingStill from './assets/loops/sounding-still.jpg'
import lastBusLoop from './assets/loops/last-bus.mp4'
import lastBusPoster from './assets/loops/last-bus.jpg'
import lastBusStill from './assets/loops/last-bus-still.jpg'
import tilesLoop from './assets/loops/tiles.mp4'
import tilesPoster from './assets/loops/tiles.jpg'
import tilesStill from './assets/loops/tiles-still.jpg'
import surfaceLoop from './assets/loops/surface.mp4'
import surfacePoster from './assets/loops/surface.jpg'
import surfaceStill from './assets/loops/surface-still.jpg'
import horizonLoop from './assets/loops/horizon.mp4'
import horizonPoster from './assets/loops/horizon.jpg'
import portalLoop from './assets/loops/portal.mp4'
import portalPoster from './assets/loops/portal.jpg'
import cityLoop from './assets/loops/city.mp4'
import cityPoster from './assets/loops/city.jpg'
import glassLoop from './assets/loops/glass.mp4'
import glassPoster from './assets/loops/glass.jpg'
import wellLoop from './assets/loops/well.mp4'
import wellPoster from './assets/loops/well.jpg'
import mirrorLoop from './assets/loops/mirror.mp4'
import mirrorPoster from './assets/loops/mirror.jpg'
import radioLoop from './assets/loops/radio.mp4'
import radioPoster from './assets/loops/radio.jpg'
import wallpaperLoop from './assets/loops/wallpaper.mp4'
import wallpaperPoster from './assets/loops/wallpaper.jpg'

/* 실험실의 방 목록. 목록과 순환 순서는 collection.js에서 정한다.
   loop·poster는 목록 칸에 쓰는 녹화 영상과 첫 장면, still은 방이 열릴 때 장면이 그려지기 전까지 깔아 두는 그림
   (타일·탄성 막은 칸용 영상을 물건 쪽으로 잘라 두어서 방에선 자르지 않은 장면을 따로 쓴다).
   영상은 각 방을 헤드리스 Chrome으로 몇 초씩 녹화한 것(README 참고). */
export const ROOMS = [
  { id: 'sol', title: '태양', feel: '지구 109개가 나란히.', loop: solLoop, poster: solPoster, still: solStill,
    summary: '태양을 돌려 보고 표면 가까이에서 분출을 관찰하세요.', tags: ['WebGL 2', '차등 자전', '절차적 텍스처'] },
  { id: 'prominence', title: '홍염', feel: '태양을 뜯어내는 순간.', loop: prominenceLoop, poster: prominencePoster,
    summary: '홍염을 당겼다가 빠르게 튕겨 우주로 날려 보내세요.', tags: ['자기장', '스프링', '가산 혼합'] },
  { id: 'shadow', title: '그림자 두 마리', feel: '빛이 닿는 각도.', loop: shadowLoop, poster: shadowPoster,
    summary: '조명을 움직여 조각 안에 숨은 두 동물을 찾습니다.', tags: ['입체 조각', '투영', '실루엣'] },
  { id: 'sounding', title: '측심', feel: '누가 답했을까.', loop: soundingLoop, poster: soundingPoster, still: soundingStill,
    summary: '탐사음을 보낸 뒤 어둠 속에서 같은 박자가 돌아옵니다.', tags: ['음파', '잔상', '깊이 버퍼'] },
  { id: 'last-bus', title: '막차', feel: '조금만 더 기다려.', loop: lastBusLoop, poster: lastBusPoster, still: lastBusStill,
    summary: '바다 한가운데 정류장에서 막차를 기다립니다.', tags: ['사전 렌더링', '구간 재생', '수면 변형'] },
  { id: 'horizon', title: '사건의 지평선', feel: '휘고, 빨려들고.', loop: horizonLoop, poster: horizonPoster,
    summary: '블랙홀 곁을 지나는 빛이 어떻게 휘는지 픽셀마다 실시간으로 계산합니다.', tags: ['광선 추적', '도플러 빔', '시간 지연'] },
  { id: 'tiles', title: '자석 타일', feel: '딸깍, 착.', loop: tilesLoop, poster: tilesPoster, still: tilesStill,
    summary: '쓸어 넘기거나, 한 칸을 잡아 당겨보세요.', tags: ['관성', '스프링 복원'] },
  { id: 'surface', title: '탄성 막', feel: '쭉, 탱글.', loop: surfaceLoop, poster: surfacePoster, still: surfaceStill,
    summary: '표면을 잡고 위로 당겼다가 놓아보세요.', tags: ['탄성 격자', '고정된 가장자리'] },
  { id: 'glass', title: '유리 한 장', feel: '쩍, 와장창.', loop: glassLoop, poster: glassPoster,
    summary: '톡 치면 금이 가고, 꾹 눌렀다 놓을수록 세게 칩니다.', tags: ['보로노이 파괴', '굴절', '효과음'] },
  { id: 'portal', title: '불가능한 방', feel: '옮기고, 건너고.', loop: portalLoop, poster: portalPoster,
    summary: '공 하나가 문을 건너면, 아래가 옆이 됩니다.', tags: ['포털 렌더링', '경계 클리핑', '중력 전환'] },
  { id: 'city', title: '접히는 도시', feel: '위가, 아래가 되는 곳.', loop: cityLoop, poster: cityPoster,
    summary: '거리를 밀면 도시가 솟아올라 머리 위로 접혀옵니다.', tags: ['연결된 지형', '인스턴싱', '실시간 그림자'] },
  { id: 'well', title: '우물', feel: '퐁, 그리고 한참.', loop: wellLoop, poster: wellPoster,
    summary: '두레박을 내리고 손잡이를 돌려 끌어올리세요. 가끔 물 말고 다른 것이 딸려 옵니다.', tags: ['도르래 물리', '소리 지연', '등불 하나'] },
  { id: 'mirror', title: '김 서린 거울', feel: '뽀득, 주르륵.', loop: mirrorLoop, poster: mirrorPoster,
    summary: '닦으면 등 뒤가 비칩니다. 다시 서리면, 저쪽에서 쓴 것이 드러납니다.', tags: ['진짜 반사', 'GPU 김 격자', '물방울 렌즈'] },
  { id: 'radio', title: '주파수', feel: '지직, 딸깍.', loop: radioLoop, poster: radioPoster,
    summary: '다이얼을 돌려 방송을 찾아보세요. 눈금이 끝난 곳에도 무언가 나옵니다.', tags: ['원통 다이얼', '합성 잡음', '음성 합성'] },
  { id: 'wallpaper', title: '벽지 한 겹', feel: '찌익, 바스락.', loop: wallpaperLoop, poster: wallpaperPoster,
    summary: '한 겹 뜯으면 그 아래 또 한 겹. 맨 아래에는 누가 무언가를 적어 두었습니다.', tags: ['종이 말림', '겹 마스크', '절차적 무늬'] },
].map((room) => ({ ...room, path: `/${room.id}`, still: room.still ?? room.poster }))

export const { main, neighbors } = collection(ROOMS)
