import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useMedia } from '../components/support'
import { exhibit } from '../components/exhibition/exhibit'
import { MorphLink } from '../nav'
import { main } from '../rooms'
import './Lab.css'

const captions = {
  sol: ['Sol', '태양을 돌려 보고 거대한 분출을 일으켜 보세요.', '#ff9952', 1],
  horizon: ['Event Horizon', '빛이 휘는 길을 따라 블랙홀에 뛰어드세요.', '#f3d5ae', 0.62],
  sounding: ['Echo', '심해로 소리를 보내고 돌아온 신호를 들어보세요.', '#62e2ef', 0.12],
  glass: ['Glass', '한 점에서 시작한 균열이 어디까지 번질까요?', '#aabfff', 0.24],
  city: ['Folded City', '거리를 밀어 도시를 머리 위로 접어 보세요.', '#e3e1d9', 0],
}
const rooms = main.map((room) => {
  const [name, line, color, sky] = captions[room.id]
  return {
    ...room,
    name,
    line,
    color,
    sky,
    tint: color
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255),
  }
})
const number = (n) => String(n).padStart(2, '0')
const last = rooms.length - 1
// Store the scene against the history entry, including manual reloads after a room visit.
let firstVisit
function remembered(location) {
  if (location.key === 'default') return firstVisit
  try {
    const id = JSON.parse(sessionStorage.getItem('dl-exhibits') || '{}')[location.key]
    if (id && rooms.some((r) => r.id === id)) return id
  } catch {}
  return location.state?.from
}

function Arrow({ angle = 0 }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ transform: `rotate(${angle}deg)` }}
    >
      <path d="M3.5 12h17M13 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  )
}
function SymbolMark({ id }) {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" className="ex-symbol">
      {id === 'sol' ? (
        <>
          <circle cx="16" cy="16" r="7.2" />
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} transform={`rotate(${22.5 * i} 16 16)`} d={i % 2 ? 'M16 5v-2' : 'M16 5V1'} />
          ))}
        </>
      ) : id === 'horizon' ? (
        <g transform="rotate(-18 16 16)">
          <circle cx="16" cy="16" r="9" />
          <ellipse cx="16" cy="16" rx="15" ry="3.2" />
        </g>
      ) : id === 'sounding' ? (
        <path d="M2 14v4m4-8v12m4-14v16m4-20v24m4-17v10m4-13v16m4-13v10m4-7v4" />
      ) : id === 'glass' ? (
        <path d="M4 4h24v24H4zM4 4l11 10L28 9M15 14l4 6-4 8M19 20l9 4M15 14 4 20" />
      ) : (
        <path d="m16 2 13 7v14l-13 7-13-7V9zM3 9l13 7 13-7M16 16v14M3 16l13 7 13-7M10 5l13 7v14" />
      )}
    </svg>
  )
}

export default function Lab() {
  const root = useRef(null),
    controls = useRef(null),
    menu = useRef(null)
  const location = useLocation()
  const [initial] = useState(() => {
    const id = remembered(location)
    return Math.max(
      0,
      rooms.findIndex((r) => r.id === id),
    )
  })
  const [index, setIndex] = useState(initial)
  const [pause, setPause] = useState(null)
  const [open, setOpen] = useState(false)
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  const paused = pause ?? reduce
  const room = rooms[index]
  const jump = (i) => controls.current.jump((i + rooms.length) % rooms.length)
  useLayoutEffect(() => {
    document.title = '실험실 · Daily Lab'
    controls.current = exhibit(root.current, rooms, initial, setIndex)
    return () => controls.current.dispose()
  }, [initial])
  useLayoutEffect(() => {
    if (location.key === 'default') {
      firstVisit = room.id
      return
    }
    try {
      const history = JSON.parse(sessionStorage.getItem('dl-exhibits') || '{}')
      history[location.key] = room.id
      sessionStorage.setItem(
        'dl-exhibits',
        JSON.stringify(Object.fromEntries(Object.entries(history).slice(-32))),
      )
    } catch {}
  }, [location.key, room.id])
  useLayoutEffect(() => {
    controls.current.settings(paused, reduce, open)
  }, [paused, reduce, open])
  return (
    <main ref={root} className={'exhibit ex-' + room.id} style={{ '--tone': room.color }} aria-label="실험실">
      <div className="ex-stage" aria-hidden="true">
        {rooms.map((item, i) => (
          <div className="ex-layer" key={item.id}>
            <img src={item.poster} alt="" fetchPriority={i === initial ? 'high' : 'low'} />
            <video muted loop playsInline disablePictureInPicture preload="none" />
          </div>
        ))}
        <canvas />
      </div>
      <div className="ex-rail" aria-hidden="true" tabIndex={-1}>
        {rooms.map((r) => (
          <div key={r.id} />
        ))}
      </div>
      <header className="ex-header">
        <a className="ex-logo" href="/" aria-label="Daily Lab 홈">
          <svg viewBox="0 0 52 36" width="42" height="31" aria-hidden="true">
            <path d="M2 23C17 -19 35 55 50 13M2 18C19 -27 33 63 50 18M2 13C21 -31 31 67 50 23M2 28C15 -11 37 47 50 8" />
          </svg>
          Daily Lab
        </a>
        <div className="ex-actions">
          <button
            className="ex-toggle"
            aria-label={paused ? '영상 재생' : '영상 일시정지'}
            onClick={() => setPause(!paused)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              {paused ? <path d="M6 3.5v13L16 10Z" /> : <path d="M7 4v12M13 4v12" strokeWidth="2.5" />}
            </svg>
          </button>
          <button
            className="ex-list"
            aria-haspopup="dialog"
            onClick={() => {
              menu.current.showModal()
              setOpen(true)
            }}
          >
            <svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M1 1h6v6H1zm10 0h6v6h-6zM1 11h6v6H1zm10 0h6v6h-6z" fill="currentColor" stroke="none" />
            </svg>
            실험 목록
          </button>
        </div>
      </header>
      <section className="ex-caption" aria-live="polite" aria-atomic="true">
        <div key={index} className="ex-intro">
          <span className="ex-name" lang="en">
            <SymbolMark id={room.id} />
            {room.name}
          </span>
          <h1>{room.title}</h1>
          <p>{room.line}</p>
        </div>
        <MorphLink className="ex-enter" to={room.path} aria-label={room.title + ' 실험 시작'}>
          실험 시작 <Arrow angle={-45} />
        </MorphLink>
      </section>
      <footer className="ex-footer">
        <nav className="ex-track" aria-label="실험 선택">
          <span>{number(index + 1)}</span>
          {rooms.map((item, i) => (
            <button
              key={item.id}
              aria-label={item.title}
              aria-current={index === i ? 'step' : undefined}
              onClick={() => jump(i)}
            >
              <span>{item.title}</span>
            </button>
          ))}
          <span>{number(rooms.length)}</span>
        </nav>
        <button className="ex-scroll" onClick={() => jump(index === last ? 0 : index + 1)}>
          {index === last ? '처음으로' : '스크롤'}
          <Arrow angle={index === last ? -90 : 90} />
        </button>
        <div className="ex-arrows">
          <button aria-label="이전 실험" onClick={() => jump(index - 1)}>
            <Arrow angle={180} />
          </button>
          <button aria-label="다음 실험" onClick={() => jump(index + 1)}>
            <Arrow />
          </button>
        </div>
      </footer>
      <dialog
        ref={menu}
        aria-label="실험 목록"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close()
        }}
      >
        <div className="ex-menu">
          <div className="ex-menu-bar">
            실험 목록
            <button aria-label="닫기" onClick={() => menu.current.close()}>
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 4l16 16M4 20 20 4" />
              </svg>
            </button>
          </div>
          {rooms.map((item, i) => (
            <button
              key={item.id}
              style={{ '--tone': item.color }}
              aria-current={index === i ? 'step' : undefined}
              onClick={() => {
                jump(i)
                menu.current.close()
              }}
            >
              <small>{number(i + 1)}</small>
              <SymbolMark id={item.id} />
              {item.title}
              <Arrow />
            </button>
          ))}
          <a href="mailto:dailylab.apps@gmail.com">
            문의 <Arrow angle={-45} />
          </a>
        </div>
      </dialog>
    </main>
  )
}
