import { useRef, useEffect, useState } from 'react'
import Room from '../components/Room'
import { useSoundPref } from '../sound'
import { survey } from '../components/sounding/survey'
import { transducer } from '../components/sounding/audio'
import { initSonar } from '../components/sounding/renderer'
import './LabSounding.css'

const notes = [
  ['발신', '수면 아래로 세 번 신호를 보내세요. 발신한 곳에서 가까운 지형부터 반사파가 밝아집니다.'],
  ['응답', '잠수정이 보낸 세 신호 사이의 간격을 기억합니다. 멀리서 돌아오는 소리는 한 옥타브 낮습니다. 너무 긴 정적은 같은 비율로 줄입니다.'],
  ['시선', '눈의 홍채는 원형으로 뻗은 섬유를 모아 그렸습니다. 눈동자는 손끝을 뒤늦게 좇고, 반사광은 그 자리에 남습니다.'],
]
const guide = {
  send:'원하는 곳에 세 번 신호를 보내세요.',
  listen:'오른쪽에서 신호가 돌아옵니다.',
  ready:'같은 박자예요. 한 번 더 보내세요.',
  opening:'…',
  watching:'손끝을 움직여 보세요.',
}
const label = { send:'탐사음 보내기', listen:'응답 수신 중', ready:'마지막 신호 보내기', opening:'수신 중', watching:'다시 탐사' }

export default function LabSounding() {
  const canvas = useRef(null)
  const controls = useRef(null)
  const [{stage, count, heard}, setStatus] = useState({ stage:'send', count:0, heard:0 })
  const [failed, setFailed] = useState(false)
  const [on, toggle] = useSoundPref()
  const audio = useRef(null)
  const audible = useRef(on)
  useEffect(() => {
    audible.current = on
    if (!on) audio.current?.stop()
  }, [on])
  useEffect(() => {
    const el = canvas.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const model = survey()
    const sound = transducer()
    audio.current = sound
    let device, frame = 0, seconds = 0, last = performance.now(), painted = -1000
    let quality = 1, slow = 0, pending = true, active = true, key = ''
    const gaze = [0, 0], target = [-.84, -.62]
    function time(ms) {
      seconds += Math.max(0, ms - last) / 1000
      last = Math.max(last, ms)
      return seconds
    }
    function request() {
      if (!frame && device && !document.hidden) frame = requestAnimationFrame(tick)
    }
    function resize() {
      if (!device) return
      const { width, height } = el.getBoundingClientRect()
      device.resize(width, height, quality)
      pending = true
      request()
    }
    function tick(ms) {
      frame = 0
      const gap = ms - painted
      const still = reduced.matches
      if (!pending && gap < (active ? 15 : 48)) { request(); return }
      const scene = model.sample(time(ms), gaze, still)
      const status = scene.stage + scene.count + scene.heard
      const changed = status !== key
      if (changed) {
        key = status
        setStatus({stage: scene.stage, count: scene.count, heard: scene.heard})
      }
      if (audible.current) scene.audio.forEach(sound.play)
      if (still && !(changed || pending)) {
        if (scene.stage === 'listen' || scene.stage === 'opening') request()
        return
      }
      active = scene.active
      if (!still && active && gap < 240 && quality > .73) {
        slow = gap > 45 ? slow + 1 : Math.max(0, slow - 1)
        if (slow > 16) { quality *= .84; slow = 0; resize() }
      }
      if (scene.stage==='watching') {
        const ease = still ? 1 : 1 - Math.exp(-gap / 128)
        gaze[0] += (target[0]-gaze[0])*ease
        gaze[1] += (target[1]-gaze[1])*ease
      } else {
        gaze[0]=-.82
        gaze[1]=-.65
      }
      painted = ms
      pending = false
      device.draw(seconds,scene,still)
      if (!still || scene.stage === 'listen' || scene.stage === 'opening') request()
    }
    function hide() {
      if (document.hidden) {
        cancelAnimationFrame(frame)
        frame = 0
        sound.stop()
      } else { last = performance.now(); pending = true; request() }
    }
    function lost(e) {
      e.preventDefault()
      cancelAnimationFrame(frame)
      frame = 0
      device = null
      setFailed(true)
      sound.stop()
    }
    function init() {
      try {
        device = initSonar(el)
        if (!device) { setFailed(true); return }
        resize()
        setFailed(false)
      } catch (e) { console.warn(e); device?.dispose(); device = null; setFailed(true) }
    }
    function look(x,y) {
      target[0]=x
      target[1]=y
      if(reduced.matches){pending=true;request()}
    }
    function cast(x,y){
      if (!device) return
      look(x,y)
      const ping = model.emit(x,y,time(performance.now()))
      if (!ping) return
      if (audible.current) sound.play(ping)
      pending=true
      request()
    }
    function reset(){
      model.reset()
      sound.stop()
      pending=true
      request()
    }
    controls.current={look,cast,reset}
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    document.addEventListener('visibilitychange', hide)
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', init)
    reduced.addEventListener('change', resize)
    init()
    return () => {
      controls.current = null
      observer.disconnect()
      document.removeEventListener('visibilitychange', hide)
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', init)
      reduced.removeEventListener('change', resize)
      cancelAnimationFrame(frame)
      device?.dispose()
      sound.stop()
    }
  }, [])
  const point = (e, action) => {
    if (!e.isPrimary || (action==='cast' && e.button !== 0)) return
    const b=e.currentTarget.getBoundingClientRect()
    controls.current?.[action](2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height)
  }
  const watching=stage==='watching'
  const pending=stage==='listen'||stage==='opening'
  return <Room id="sounding" className={'sounding sonar-'+(stage==='send'?'transmit':stage)} sound={failed ? null : { on, toggle }}
    notes={notes} notesTitle="소리로 그린 지형"
    instruction={failed ? '그래픽 가속을 켜면 직접 탐사할 수 있습니다.' : guide[stage]}
    controls={!failed && <button className="room-pill sonar-send" disabled={pending}
        onClick={() => watching ? controls.current?.reset() : controls.current?.cast(0,-.08)}>
      <span aria-live="polite">{label[stage]}</span>
      {!watching && <span className="beats" aria-label={stage==='send'?'발신 '+count+'회':'응답 '+heard+'회'}>
        {[0,1,2].map(i=><i key={i} className={i<heard?'answer':i<count?'sent':''}/>)}
      </span>}
    </button>}>
    <canvas ref={canvas} onPointerDown={e=>point(e,'cast')} onPointerMove={e=>point(e,'look')}
      aria-label="손끝에서 퍼진 탐사음이 지형을 비춥니다." />
    {failed && <div className="sonar-off" />}
  </Room>
}
