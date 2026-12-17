import { useEffect, useRef, useState } from 'react'
import Room from '../components/Room'
import { useSoundPref } from '../sound'
import { createSun } from '../components/prominence/renderer'
import { magneticLoop, view, world, gesture } from '../components/prominence/simulation'
import { resonance } from '../components/prominence/audio'
import './LabProminence.css'

const notes = [
  ['손끝에서 시작하는 파동', '고리 양끝은 태양에 묶여 있습니다. 손가락에 가까운 가닥부터 움직이고, 나머지가 뒤늦게 휘어집니다. 가볍게 두드리면 빛이 양쪽으로 퍼집니다.'],
  ['마지막 순간의 속도', '멀리 당겨도 잠시 멈췄다가 놓으면 돌아옵니다. 놓기 직전에 손목을 튕기면 잡았던 자리가 갈라지고, 불씨가 손을 따라 날아갑니다.'],
  ['불꽃의 결', '태양 표면의 소용돌이는 여러 크기의 잡음을 겹쳐 그립니다. 그 위에 가느다란 곡선을 더해 가닥이 겹치는 곳일수록 밝게 빛납니다.'],
]

function mount(canvas, failed, soundOn) {
  const sim = magneticLoop()
  const sound = resonance()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let sun, camera, raf, last, pointer, demo, busy = false
  let quality = 1, slow = 0
  function schedule() {
    if (!raf && sun && !document.hidden) raf = requestAnimationFrame(frame)
  }
  function resize() {
    if (!sun) return
    const { clientWidth:w, clientHeight:h } = canvas
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio,2.5,Math.sqrt(2680000*quality/(w*h)))
    const width = Math.round(w*ratio), height = Math.round(h*ratio)
    if (camera && width === canvas.width && height === canvas.height && camera.aspect === w/h) return
    camera = view(w/h)
    last = null
    sun.resize(width,height,camera)
    schedule()
  }
  function frame(now) {
    raf = null
    if (!sun || !camera || document.hidden) return
    const elapsed = last ? (now-last)/1000 : 1/60
    if (last != null && !busy && elapsed < .031) { schedule(); return }
    last = now
    const dt = Math.min(.075,elapsed)
    if (demo) {
      const result = demo(dt)
      if (result !== 'moving') {
        sound.strike(result === 'burst')
        demo = null
      }
    }
    sim.advance(dt)
    const state = sim.state
    busy = state.held || state.since < 1.7 || state.age < 2.75 || state.heat > .04
    sun.draw(sim,quality)
    sound.tick(state)
    slow = elapsed > .052 ? slow+1 : Math.max(0,slow-2)
    if (slow > 24 && quality > .6 && (!reduce.matches || busy)) {
      quality = .58
      resize()
    }
    if (!reduce.matches || busy) schedule()
  }
  function wake() {
    if (soundOn) sound.unlock()
    canvas.parentElement.classList.add('is-live')
    busy = true
    if (!raf) last = null
    schedule()
  }
  function input(e) {
    const box = canvas.getBoundingClientRect()
    return world(camera,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
  }
  function down(e) {
    if (!sun || !camera || pointer != null || e.button !== 0) return
    demo = null
    pointer = e.pointerId
    canvas.setPointerCapture(pointer)
    wake()
    sim.press(...input(e),e.timeStamp/1000)
  }
  function move(e) {
    if (e.pointerId === pointer) sim.move(...input(e),e.timeStamp/1000)
  }
  function up(e) {
    if (e.pointerId !== pointer) return
    move(e)
    pointer = null
    sound.strike(sim.release(e.timeStamp/1000))
  }
  function cancel(e) {
    if (pointer == null || (e.pointerId != null && pointer !== e.pointerId)) return
    pointer = null
    sim.release(e.timeStamp/1000,true)
  }
  function visibility(e) {
    if (document.hidden) {
      cancel(e)
      sound.pause()
      cancelAnimationFrame(raf)
      raf = null
    } else {
      last = null
      if (soundOn) sound.unlock()
      schedule()
    }
  }
  function init() {
    camera = null
    try {
      sun = createSun(canvas)
      resize()
      failed(false)
    } catch (error) {
      console.warn(error)
      failed(true)
    }
  }
  function lost(e) {
    e.preventDefault()
    cancel(e)
    demo = null
    sound.close()
    sun = null
    failed(true)
  }
  init()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const handlers = { pointerdown:down, pointermove:move, pointerup:up, pointercancel:cancel,
    lostpointercapture:cancel, webglcontextlost:lost, webglcontextrestored:init }
  for(const [type,fn] of Object.entries(handlers)) canvas.addEventListener(type,fn)
  document.addEventListener('visibilitychange',visibility)
  reduce.addEventListener('change',schedule)
  return {
    play(fast) {
      if (!sun || pointer != null) return
      wake()
      demo = gesture(sim,fast)
    },
    audio(on) {
      soundOn = on
      if (on) wake()
      else sound.close()
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange',visibility)
      reduce.removeEventListener('change',schedule)
      for(const [type,fn] of Object.entries(handlers)) canvas.removeEventListener(type,fn)
      sun?.dispose()
      sound.close()
    },
  }
}

export default function LabProminence() {
  const canvas = useRef(null)
  const stage = useRef(null)
  const [on,toggle] = useSoundPref()
  const initial = useRef(on)
  const [failed,setFailed] = useState(false)
  useEffect(() => {
    stage.current = mount(canvas.current,setFailed,initial.current)
    return () => stage.current.dispose()
  },[])
  const controls = <div className="prominence-gestures">
    <button className="room-pill" onClick={() => stage.current.play(false)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13c3-14 6 14 10 0s6 6 8-2" /></svg>
      천천히 놓기
    </button>
    <button className="room-pill" onClick={() => stage.current.play(true)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M11 5h8v8M4 12l3-3m5 11 3-3" /></svg>
      세게 튕기기
    </button>
  </div>
  return <Room id="prominence" className="prominence" notes={notes} notesTitle="홍염이 끊어지는 순간"
    intro="태양의 가장자리에 떠오른 플라스마를 손으로 만질 수 있다면 어떨까요? 홍염의 모양에서 영감을 얻은 가상의 실험입니다."
    sound={failed ? null : { on, toggle:() => { stage.current.audio(!on); toggle() } }}
    instruction={failed ? '이 기기에서는 정지 화면으로 보여드립니다.' : '불꽃을 당겨 보세요. 빠르게 튕기면 끊어집니다.'}
    controls={failed ? null : controls}>
    <canvas ref={canvas} aria-label="태양에서 솟아오른 불꽃 고리. 직접 당기거나 아래 두 버튼으로 움직일 수 있습니다." />
    {failed && <div className="prominence-still" />}
  </Room>
}
