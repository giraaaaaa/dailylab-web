import { useEffect, useRef, useState } from 'react'
import Room from '../components/Room'
import { gallery } from '../components/shadow/gallery'
import './LabShadow.css'

const notes = [
  ['한 조각에 두 동물', '사슴과 새를 같은 높이로 놓고 아주 얇게 440층으로 자릅니다. 각 층에서 두 그림의 너비가 직각으로 겹치는 부분만 남겨 쌓으면 이 조각이 됩니다.'],
  ['조명의 방향', '조각은 고정되어 있습니다. 빛이 회전하면 각 층이 가리는 구간을 새 방향에서 계산해 두 벽에 이어 그립니다. 가운데에서 멈추면 어느 동물도 아닌 그림자가 보입니다.'],
  ['시선의 이동', '빛을 따라 두 벽 사이를 천천히 이동합니다. 두 끝에서 한 번씩 멈춰 조각의 어느 부분이 날개와 뿔을 만드는지 찾아보세요.'],
]

export default function LabShadow(){
  const ref=useRef(null)
  const slider=useRef(null)
  const go=useRef(null)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    const canvas=ref.current
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    let room
    try{room=gallery(canvas)} catch(e){ console.warn(e);setFailed(true);return }
    let t=0,frame=0,startX=0,startT=0,id=null
    function paint(value){
      t=Math.max(0,Math.min(1,value))
      room.draw(t)
      slider.current.value=String(Math.round(t*90))
      slider.current.setAttribute('aria-valuetext',Math.round(t*90)+'도')
    }
    function move(value,animate){
      cancelAnimationFrame(frame)
      if(!animate||media.matches)return paint(value)
      const from=t,begin=performance.now(),time=300+Math.abs(from-value)*1420
      function update(now){
        const s=Math.min(1,Math.max(0,(now-begin)/time))
        paint(from+(value-from)*s*s*(3-2*s))
        if(s<1)frame=requestAnimationFrame(update)
      }
      frame=requestAnimationFrame(update)
    }
    go.current=move
    function down(e){
      if(!e.isPrimary||e.button!==0)return
      cancelAnimationFrame(frame)
      startX=e.clientX;startT=t;id=e.pointerId
      canvas.setPointerCapture(id)
    }
    function drag(e){
      if(e.pointerId===id)move(startT+(e.clientX-startX)/(.59*canvas.clientWidth),false)
    }
    function up(e){
      if(e.pointerId!==id)return
      id=null
      if(e.type==='pointercancel')return
      if(Math.abs(e.clientX-startX)<3)move(t<.5?1:0,true)
      else if(t<.15||t>.85)move(Math.round(t),true)
    }
    const observer=new ResizeObserver(()=>{room.resize();paint(t)})
    observer.observe(canvas)
    canvas.addEventListener('pointerdown',down)
    canvas.addEventListener('pointermove',drag)
    canvas.addEventListener('pointerup',up)
    canvas.addEventListener('pointercancel',up)
    paint(0)
    return ()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown',down)
      canvas.removeEventListener('pointermove',drag)
      canvas.removeEventListener('pointerup',up)
      canvas.removeEventListener('pointercancel',up)
      room.dispose()
      go.current=null
    }
  },[])
  return <Room id="shadow" tone="light" className="shadow-gallery"
    notesTitle="하나의 조각, 두 방향" notes={notes}
    instruction={failed?'그래픽 가속을 켜면 조명을 움직일 수 있습니다.':'화면을 좌우로 밀어 빛을 돌려보세요.'}
    controls={!failed&&<div className="shadow-track">
      <button onClick={()=>go.current?.(0,true)}>사슴</button>
      <input ref={slider} type="range" aria-label="빛의 각도" min="0" max="90" defaultValue="0"
        onInput={e=>go.current?.(Number(e.target.value)/90,false)} />
      <button onClick={()=>go.current?.(1,true)}>새</button>
    </div>}>
    <canvas ref={ref} aria-label="조명을 돌리면 사슴과 새의 그림자를 만드는 주홍빛 조각" />
    {failed&&<div className="shadow-fallback" />}
  </Room>
}
