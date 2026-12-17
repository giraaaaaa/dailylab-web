import { telescope } from './renderer'
import { system, clamp } from './model'
import { sonify } from './sound'

export function observe(canvas, report, soundOn) {
  const sim=system()
  const sound=sonify()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pointers=new Map()
  let sun, raf, last, changed=true, zoomGoal=1, focus=[0,0], slow=0, budget=2250000
  let ending=false, settle=0, lastZoom=0
  const notify=(patch)=>report(patch)
  function request(){
    if (!raf && sun && !document.hidden) raf=requestAnimationFrame(frame)
  }
  function interact(){
    if(soundOn)sound.unlock()
    canvas.parentElement.classList.add('sol-start')
    changed=true
    request()
  }
  function size(){
    if(!sun)return
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w || !h)return
    const scale=Math.min(2.5,devicePixelRatio,Math.sqrt(budget/(w*h)))
    const width=Math.round(w*scale),height=Math.round(h*scale)
    if(width!==canvas.width || height!==canvas.height)sun.resize(width,height)
    last=null
    changed=true
    request()
  }
  function frame(now) {
    raf=null
    if(!sun || document.hidden)return
    const elapsed=last==null?1/60:Math.max(.001,(now-last)/1000)
    const moving=sim.moving || pointers.size || zoomGoal!==1 || changed
    if(last!=null && !moving && elapsed<.031){request();return}
    last=now
    const dt=Math.min(.13,elapsed)
    if(zoomGoal!==1){
      const dz=Math.abs(Math.log(zoomGoal))<.003 ? zoomGoal : zoomGoal**(1-Math.exp(-dt*16))
      sim.zoom(dz,...focus)
      zoomGoal/=dz
    }
    sim.advance(dt)
    const level=Math.round(sim.zoomLevel*10)/10
    if(lastZoom!==level){notify({zoom:level});lastZoom=level}
    const state=sim.state()
    sound.tick(state,sim.settings.speed)
    ending=state.collapse>=14.66
    sun.draw(state)
    changed=false
    if(!reduced.matches && settingsRunning()) {
      slow=elapsed>.061 ? slow+1 : Math.max(0,slow-2)
      if(slow>16 && budget>900000){
        slow=0
        budget=Math.round(budget*.59)
        size()
      }
    }
    settle=Math.max(0,settle-dt)
    if(sim.moving || zoomGoal!==1 || settle>0 || settingsRunning())request()
    else last=null
  }
  function settingsRunning(){
    const {eruption,collapse}=sim.state()
    return sim.settings.speed>0 && !ending &&
      (!reduced.matches || eruption<9.6 || collapse>=0)
  }
  function coords(e) {
    const rect=canvas.getBoundingClientRect()
    const d=Math.min(rect.width,rect.height)
    return [(e.clientX-rect.left-rect.width*.5)/d,(rect.height*.5-e.clientY+rect.top)/d]
  }
  function adjust(factor,point){
    interact()
    focus=point
    zoomGoal=clamp(zoomGoal*factor,.19,5)
    notify({mode:'custom'})
  }
  function wheel(e){
    e.preventDefault()
    adjust(Math.exp(clamp(-e.deltaY*(e.deltaMode ? .045 : .002),-.51,.51)),coords(e))
  }
  function down(e) {
    if(!sun || e.button!==0 || pointers.size>=2)return
    interact()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,coords(e))
  }
  function move(e) {
    const old=pointers.get(e.pointerId)
    if(!old)return
    const next=coords(e)
    if(pointers.size===2){
      const other=[...pointers.values()].find(p=>p!==old)
      const distance=p=>Math.hypot(p[0]-other[0],p[1]-other[1])
      const ratio=distance(next)/Math.max(.01,distance(old))
      sim.zoom(clamp(ratio,.67,1.5),(other[0]+old[0])/2,(other[1]+old[1])/2)
      sim.drag((next[0]-old[0])*.5,(next[1]-old[1])*.5,true)
      notify({mode:'custom'})
    }else{
      sim.drag(next[0]-old[0],next[1]-old[1],e.shiftKey)
    }
    pointers.set(e.pointerId,next)
    changed=true
    request()
  }
  function up(e){pointers.delete(e.pointerId)}
  function visibility(){
    if(document.hidden){
      cancelAnimationFrame(raf)
      raf=null
      pointers.clear()
      sound.pause()
    }else{
      last=null
      if(soundOn)sound.unlock()
      request()
    }
  }
  function lost(e) {
    e.preventDefault()
    pointers.clear()
    sound.close()
    sun=null
    notify({failed:true})
  }
  function init(){
    try{
      sun=telescope(canvas)
      sun.resize(canvas.width,canvas.height)
      size()
      notify({failed:false})
    }catch(error){
      console.warn(error)
      notify({failed:true})
    }
  }
  init()
  const observer=new ResizeObserver(size)
  observer.observe(canvas)
  const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,
    wheel,webglcontextlost:lost,webglcontextrestored:init}
  for(const [key,fn] of Object.entries(events))canvas.addEventListener(key,fn,{passive:false})
  document.addEventListener('visibilitychange',visibility)
  reduced.addEventListener('change',request)
  return {
    act(mode,value) {
      interact()
      zoomGoal=1
      if(mode==='zoom'){
        adjust(value,[0,0])
        return
      }
      if(mode==='set'){
        Object.assign(sim.settings,value)
        settle=1.6
      } else if(mode==='reset'){
        sim.reset()
        settle=1.7
        notify({mode:'full',collapsed:false})
      } else if(mode==='erupt' || mode==='collapse'){
        sim.settings.speed=1
        if(mode==='collapse')sim.collapse()
        else sim.erupt()
        notify({mode:'custom',collapsed:mode==='collapse'})
      } else {
        sim.preset(mode,reduced.matches)
        focus=[0,0]
        notify({mode,collapsed:false})
      }
      notify({settings:{...sim.settings}})
    },
    audio(on){
      soundOn=on
      if(on) interact()
      else sound.close()
    },
    dispose(){
      cancelAnimationFrame(raf)
      observer.disconnect()
      document.removeEventListener('visibilitychange',visibility)
      reduced.removeEventListener('change',request)
      for(const [key,fn] of Object.entries(events))canvas.removeEventListener(key,fn)
      sun?.dispose()
      sound.close()
    },
  }
}
