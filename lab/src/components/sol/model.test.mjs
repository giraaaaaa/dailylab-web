import test from 'node:test'
import assert from 'node:assert/strict'
import { collapseRadii, anchor, project, novaTime, eruptionEnd, system, original, earthRatio, earthPosition } from './model.js'

const near=(x,y,eps=1e-5)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y)

test('cursor zoom holds the selected surface position fixed',()=>{
  const s=system()
  const point=[-.08,.16]
  const coordinates=()=>point.map((p,i)=>(p-s.state().offset[i])/s.state().radius)
  const before=coordinates()
  s.zoom(3,...point)
  coordinates().forEach((value,i)=>near(value,before[i]))
  s.zoom(100)
  assert.ok(s.zoomLevel<21)
  s.zoom(.0001)
  assert.ok(s.zoomLevel>.4)
})

test('rotation at a distance, panning up close, and time controls are independent',()=>{
  const s=system()
  const from=s.state()
  s.drag(.17,.04)
  assert.notEqual(s.state().longitude,from.longitude)
  assert.notEqual(s.state().latitude,from.latitude)
  s.settings.speed=0
  s.preset('surface')
  s.advance(2)
  near(s.state().clock,0)
  assert.ok(s.zoomLevel>9)
  const center=s.state().offset
  s.drag(-.05,0)
  near(s.state().offset[0],center[0]-.05)
  s.settings.speed=4
  s.advance(.25)
  near(s.state().clock,1)
})

test('Earth marker preserves its physical scale and stays in frame when mass changes',()=>{
  const s=system()
  s.preset('earth')
  s.advance(2)
  const r=s.state().radius/s.state().earth
  near(s.state().earth,earthRatio)
  s.settings.mass=2.25
  s.advance(4)
  const v=s.state()
  near(v.earth,109*1.5)
  near(v.radius/v.earth,r)
  near(v.offset[0]+v.radius*earthPosition[0],0)
  near(v.offset[1]+v.radius*earthPosition[1],.035)
})

test('stellar size uses mass and surface gravity, temperature changes the palette',()=>{
  const s=system()
  const r=s.state().radius
  Object.assign(s.settings,{gravity:2,mass:.5,kelvin:11540})
  s.advance(4)
  near(s.state().radius,.5*r)
  near(s.state().temp,2)
})

test('activity triggers repeated eruptions, pause stops them and reset clears the sandbox',()=>{
  const s=system()
  s.settings.activity=1
  s.advance(6)
  near(s.state().eruption,0)
  const angle=s.state().bearing
  s.advance(6)
  near(s.state().bearing,angle)
  s.advance(eruptionEnd-6+.1)
  assert.notEqual(s.state().bearing,angle)
  s.settings.speed=0
  s.advance(3)
  near(s.state().eruption,0)
  s.settings.speed=1
  s.collapse()
  s.advance(3)
  assert.ok(s.state().radius>0 && s.state().radius<.389)
  s.advance(3)
  assert.ok(s.state().radius<.004)
  s.reset()
  s.advance(2)
  assert.equal(s.state().collapse,-1)
  assert.deepEqual(s.settings,original)
  near(s.zoomLevel,1)
})

test('interrupted camera flights and extreme sandbox settings stay finite',()=>{
  const s=system()
  for(let i=0;i<180;i++){
    s.settings.gravity=i%2 ? .25 : 3
    s.settings.mass=i%3?3:.25
    s.preset(['full','limb','earth','surface'][i%4])
    s.advance(1/24)
    if(i%5===0)s.erupt()
    const v=s.state()
    assert.ok([v.radius,...v.offset,v.earth].every(Number.isFinite))
    assert.ok(v.radius>0)
  }
})
test('solar coordinates round-trip at the poles and at the longitude boundary',()=>{
  for(const tilt of [0,-1.44,1.44]){
    for(const yaw of [-Math.PI,.37,Math.PI]){
      for(const p of [[0,1,0],[0,-1,0],[0,0,-1],[.36,.48,.8]]){
        const view=project(p,yaw,tilt,7.4)
        const local=anchor(view,yaw,tilt,7.4)
        local.forEach((v,i)=>near(v,p[i]))
      }
    }
  }
})

test('a visible prominence and the source of an ongoing eruption rotate out of view together',()=>{
  const s=system()
  s.erupt()
  s.advance(1.45)
  const start=s.state()
  const site=Array.from(start.sites.slice(0,3))
  assert.ok(start.launch[2]>0 && site[2]>0)
  const root=anchor(start.launch,start.longitude,start.latitude,start.spin)
  s.drag(start.radius*Math.PI,0)
  const turned=s.state()
  assert.ok(turned.sites[2]<0 && turned.launch[2]<0)
  anchor(turned.launch,turned.longitude,turned.latitude,turned.spin).forEach((v,i)=>near(v,root[i]))
  s.drag(-turned.radius*Math.PI,0)
  s.state().sites.slice(0,3).forEach((v,i)=>near(v,site[i]))
})

test('manual eruption selects the rotated active side and pulls back before recovery',()=>{
  const s=system()
  s.drag(.61,.025)
  s.erupt()
  assert.ok(Math.abs(s.state().bearing-.72)>.15)
  s.advance(.82)
  const close=s.state().radius
  s.advance(3.8)
  assert.ok(s.state().radius<close*.35)
  s.advance(5.2)
  near(s.zoomLevel,1)
  assert.equal(s.moving,false)
})

test('pause holds the eruption and its camera, while preset navigation remains available',()=>{
  const s=system()
  s.erupt()
  s.advance(.24)
  s.settings.speed=0
  const before=s.state()
  s.advance(2)
  assert.deepEqual(s.state().offset,before.offset)
  near(s.state().eruption,before.eruption)
  assert.equal(s.moving,false)
  s.preset('full')
  s.advance(2)
  near(s.zoomLevel,1)
})

test('collapse contracts, pauses in darkness, expands a remnant and stops rendering',()=>{
  const s=system()
  s.collapse()
  s.advance(novaTime-.4)
  const core=s.state().radius
  s.advance(1.5)
  assert.ok(s.state().radius>6*core)
  s.advance(22)
  near(s.state().collapse,14.68)
  s.preset('full')
  s.advance(2)
  near(s.state().radius,.389)
  near(s.state().collapse,-1)
})

test('the surface sinks continuously, with trailing gas catching up before the flash',()=>{
  let previous=collapseRadii(-1)
  near(previous.radius,1)
  near(previous.envelope,1)
  for(let frame=0;frame<=novaTime*120;frame++){
    const current=collapseRadii(frame/120)
    assert.ok(current.radius>0 && current.radius<=current.envelope)
    for(const key of ['radius','envelope']){
      const change=previous[key]-current[key]
      assert.ok(change>=0 && change<.009)
    }
    previous=current
  }
  assert.ok(collapseRadii(1.6).radius<.99)
  assert.ok(collapseRadii(4).envelope-collapseRadii(4).radius>.4)
  near(previous.radius,.004)
  near(previous.envelope,previous.radius)
})

test('the two falling layers share scale, clock, pause and reset',()=>{
  for(const fps of [24,60,120]){
    const s=system()
    s.settings.mass=.64
    s.advance(5)
    const initial=s.state().radius
    s.collapse()
    for(let i=0;i<3*fps;i++)s.advance(1/fps)
    s.settings.speed=0
    s.advance(1)
    near(s.state().collapse,3)
    for(const key of ['radius','envelope'])near(s.state()[key],initial*collapseRadii(3)[key])
    s.reset()
    s.advance(1)
    near(s.state().envelope,.389)
    near(s.state().radius,.389)
  }
})
