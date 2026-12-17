import { useEffect, useReducer, useRef, useState } from 'react'
import Room from '../components/Room'
import { useSoundPref } from '../sound'
import { observe } from '../components/sol/runtime'
import { original, earthRatio } from '../components/sol/model'
import './LabSol.css'

const notes=[
  ['시점', '전경에서 드래그하면 태양이 회전합니다. 휠이나 두 손가락으로 확대하면 드래그로 표면을 훑을 수 있습니다. 전경 버튼으로 돌아오세요.'],
  ['지구 비교', '기본 태양의 지름은 지구의 약 109배입니다. 두 천체의 지름 비율만 맞췄습니다. 지구를 가까이 옮겨 놓아 실제 공전 거리는 반영하지 않습니다.'],
  ['태양 활동', '적도 쪽이 극보다 빨리 도는 모습을 압축해서 보여줍니다. 활동을 92% 이상으로 높이면 여러 방향으로 분출이 이어집니다. 분출과 가상 붕괴 버튼을 누르면 1배속으로 시작합니다.'],
  ['가상 실험', '질량과 표면 중력을 정하면 그 조합에 맞게 반지름을 바꿉니다. 온도는 빛깔에, 중력은 분출 범위에 영향을 줍니다. 붕괴는 상상으로 만든 연출입니다.'],
]
const presets=[['full','전경'],['limb','가장자리'],['surface','표면'],['earth','지구 비교']]
const speeds=[0,1,4,12]
const hints={
  full:'드래그로 회전하고 휠이나 두 손가락으로 확대하세요.',
  custom:'확대 후 드래그로 시점을 옮길 수 있어요.',
  surface:'드래그해 흑점 주변을 둘러보세요.',
  limb:'가장자리에서 솟는 플라스마를 관찰하세요.',
}
function Range({name,label,settings,min,max,step,unit,change}){
  const number=settings[name]
  return <label className="sol-range">
    <span>{label}</span><output>{unit==='%' ? Math.round(number*100) : number.toLocaleString('ko-KR')}{unit}</output>
    <input type="range" min={min} max={max} step={step} value={number} aria-label={label}
      onChange={e=>change({[name]:Number(e.target.value)})} />
  </label>
}
export default function LabSol(){
  const [on,toggle]=useSoundPref()
  const initial=useRef(on)
  const canvas=useRef(null)
  const controller=useRef(null)
  const [open,setOpen]=useState(false)
  const [{failed,settings,mode,zoom,collapsed},update]=useReducer((s,p)=>({...s,...p}),
    {failed:false,settings:original,mode:'full',zoom:1,collapsed:false})
  const act=(cmd,arg)=>controller.current?.act(cmd,arg)
  useEffect(()=>{
    controller.current=observe(canvas.current,update,initial.current)
    const key=e=>{
      if(e.key==='Escape')setOpen(false)
      if(e.target!==document.body || e.metaKey || e.ctrlKey || e.altKey)return
      if(e.key==='+' || e.key==='=')act('zoom',1.42)
      if(e.key==='-')act('zoom',1/1.42)
      if(e.key==='0')act('full')
    }
    window.addEventListener('keydown',key)
    return ()=>{controller.current.dispose();window.removeEventListener('keydown',key)}
  },[])
  const change=patch=>act('set',patch)
  const range={settings,change}
  const action=name=>{act(name);setOpen(false)}
  const hint=collapsed?'가상 붕괴 · 초기화하면 태양이 돌아옵니다.':mode==='earth'?
    '지름 비율 약 '+Math.round(earthRatio*Math.sqrt(settings.mass/settings.gravity))+' 대 1 · 거리는 축소했습니다.':hints[mode]
  const panel=<div className="sol-console">
    <div className="sol-tools">
      <button className="room-pill" aria-expanded={open} aria-controls="sol-panel" onClick={()=>setOpen(!open)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h5m4 0h7M2 14h9m4 0h3"/><circle cx="9" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>
        {open?'닫기':'실험 설정'}
      </button>
      {collapsed && <button className="room-pill" onClick={()=>action('reset')}>초기화</button>}
    </div>
    <section hidden={!open} id="sol-panel" aria-label="실험 설정">
      <div className="sol-row"><b>관측</b><button onClick={()=>action('reset')}>초기화</button></div>
      <Range {...range} name="activity" label="태양 활동" min={0} max={1} step={.01} unit="%" />
      <div className="sol-speed">{speeds.map(v=><button key={v} aria-pressed={settings.speed===v} onClick={()=>change({speed:v})}>{v?v+'×':'정지'}</button>)}</div>
      <div className="sol-row sol-rule"><b>가상 실험</b><span>태양 기준</span></div>
      <Range {...range} name="mass" label="질량" min={.25} max={3} step={.05} unit="×" />
      <Range {...range} name="kelvin" label="표면 온도" min={3000} max={12000} step={10} unit=" K" />
      <Range {...range} name="gravity" label="표면 중력" min={.25} max={3} step={.05} unit="×" />
      <button className="sol-collapse" onClick={()=>action('collapse')}>가상 붕괴</button>
    </section>
    {!open && <div className="sol-zoom">
      <button aria-label="확대" onClick={()=>act('zoom',1.55)}>+</button>
      <output>{zoom.toFixed(1)}×</output>
      <button aria-label="축소" onClick={()=>act('zoom',1/1.55)}>−</button>
    </div>}
  </div>
  const controls=<div className="sol-deck">
    <div className="sol-views">{presets.map(([id,label])=>
      <button key={id} aria-pressed={mode===id} onClick={()=>action(id)}>{label}</button>)}</div>
    <button className="sol-launch" onClick={()=>action('erupt')}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 16a8 8 0 0 1 11 0M5 11C1 1 16-1 13 10M9 8c0-5 10-7 8 1"/></svg>
      분출
    </button>
    <button className="sol-crush" onClick={()=>action('collapse')}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2l5 5m-5 0h5V2m11 0-5 5m0-5v5h5M2 18l5-5m0 5v-5H2m16 5-5-5m5 0h-5v5"/></svg>
      붕괴
    </button>
  </div>
  return <Room id="sol" className={'sol'+(open?' sol-adjusting':'')} notes={notes} notesTitle="태양 관측과 가상 실험"
    intro="SOL은 태양의 변화를 압축해서 그린 실시간 시뮬레이터입니다. 관측 영상이나 태양 활동 예보로 사용할 수 없습니다."
    instruction={failed?'그래픽 가속을 사용할 수 없어 정지 화면으로 표시합니다.':hint}
    sound={failed?null:{on,toggle:()=>{controller.current.audio(!on);toggle()}}}
    controls={failed?null:controls} hud={failed?null:panel}>
    <canvas ref={canvas} aria-label="회전과 확대가 가능한 태양. 더하기와 빼기 키로 확대 또는 축소하고 0으로 전경에 돌아갑니다." onPointerDown={()=>setOpen(false)} />
    {failed && <div className="sol-still" />}
  </Room>
}
