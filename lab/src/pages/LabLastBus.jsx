import { useEffect, useRef, useState } from 'react'
import Room from '../components/Room'
import { useSoundPref } from '../sound'
import { createPlayer } from '../components/lastBus/player'
import wide from '../assets/lastBus/wide.mp4'
import tall from '../assets/lastBus/tall.mp4'
import wideStill from '../assets/loops/last-bus-still.jpg'
import tallStill from '../assets/lastBus/tall.jpg'
import movie from '../assets/loops/last-bus.mp4'
import poster from '../assets/loops/last-bus.jpg'
import './LabLastBus.css'

const sources = { wide: { url: wide, poster: wideStill }, tall: { url: tall, poster: tallStill } }
const notes = [
  [
    '물길',
    '바다를 가르는 파도와 노면에 비친 빛을 미리 그려 두었습니다. 화면을 누르면 길이 열리고, 고래가 오기 전에 놓으면 누른 만큼 되감깁니다.',
  ],
  ['정류장', '고래가 도착하면 숨을 고르며 기다립니다. 손을 놓으면 고래가 앞으로 헤엄쳐 떠나고 바다가 닫힙니다.'],
  [
    '두 개의 카메라',
    '가로 화면은 도로 끝의 새벽빛까지, 세로 화면은 정류장과 고래의 눈을 가까이 담았습니다. 기기에서는 화면에 맞는 영상 한 편을 재생합니다.',
  ],
]
const captions = {
  idle: '꾹 눌러 기다려 보세요.',
  opening: '조금만 더 기다려 보세요.',
  arrived: '손을 떼면 떠납니다.',
  missed: '물길이 닫힙니다.',
  leaving: '다시, 바다.',
}

export default function LabLastBus() {
  const film = useRef(),
    driver = useRef()
  const [on, toggle] = useSoundPref()
  const [phase, setPhase] = useState('idle')
  const [active, setActive] = useState(false)
  const [latched, setLatched] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (error) return
    const player = createPlayer(
      film.current,
      sources,
      setPhase,
      (down, latch) => {
        setActive(down)
        setLatched(latch)
      },
      () => setError(true),
    )
    driver.current = player
    return () => {
      driver.current = null
      player.dispose()
    }
  }, [error])
  useEffect(() => driver.current?.setSound(on), [on])
  return (
    <Room
      id="last-bus"
      className="last-bus"
      notes={notes}
      sound={
        !error && {
          on,
          toggle: () => {
            driver.current?.setSound(!on, true)
            toggle()
          },
        }
      }
      instruction={
        <span aria-live="polite">
          {error
            ? '장면을 불러올 수 없어 짧은 시연을 보여 드려요.'
            : phase === 'arrived' && latched
              ? '막차가 도착했습니다.'
              : captions[phase]}
        </span>
      }
      controls={
        error ? (
          <button className="room-pill" onClick={() => window.location.reload()}>
            다시 열기
          </button>
        ) : (
          <button
            className="room-pill wait"
            aria-pressed={active}
            onClick={() => driver.current?.wait(!active, true)}
          >
            {active ? '보내기' : '기다리기'}
          </button>
        )
      }
    >
      {error ? (
        <video
          className="bus-film"
          controls
          playsInline
          muted
          src={movie}
          poster={poster}
          aria-label="막차 무음 시연"
        />
      ) : (
        <video
          className="bus-screen"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          ref={film}
          tabIndex={0}
          aria-label="막차. 화면이나 스페이스 키를 꾹 누르면 바다가 갈라집니다. 기다리기 버튼으로도 조작할 수 있습니다."
          onContextMenu={(e) => e.preventDefault()}
        />
      )}
    </Room>
  )
}
