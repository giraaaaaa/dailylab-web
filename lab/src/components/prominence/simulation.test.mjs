import test from 'node:test'
import assert from 'node:assert/strict'
import { magneticLoop, spine, view, world, gesture } from './simulation.js'

test('rotated view maps a touch back to the exact point on the loop', () => {
  for (const aspect of [.46,.65,.8,1,1.6,2.1]) {
    const v = view(aspect)
    for(let i=0;i<=64;i++){
      const [x,y] = spine(i/64)
      const u = .5+.5*(v.c*x-v.s*y)*v.scale/aspect
      const h = .5-.5*(v.s*x+v.c*y)*v.scale
      assert.ok(u>0 && h>0 && u<1 && h<1)
      const [a,b] = world(v,u,h)
      assert.ok(Math.hypot(x-a,y-b)<1e-6)
    }
  }
})

test('drag has a local response, two fixed ends and a damped return', () => {
  const sim = magneticLoop()
  const [x,y] = spine(.5)
  sim.press(x,y,0)
  sim.move(x+.56,y-.31,.31)
  sim.advance(.6)
  assert.ok(sim.field[128]>.46 && sim.field[129]<-.22)
  assert.ok(sim.field[128]>sim.field[48])
  assert.equal(sim.release(.73),false)
  sim.advance(.13)
  assert.ok(sim.field[128]>.01)
  assert.equal(sim.field[0],0)
  assert.equal(sim.field[257],0)
  sim.advance(3)
  assert.ok(sim.field.every(x => Math.abs(x)<.002))
})

test('a fast throw carries the grab location and direction into the eruption', () => {
  for (const sign of [-1,1]) {
    const sim = magneticLoop()
    const [x,y] = spine(sign===1 ? .25 : .75)
    sim.press(x,y,0)
    sim.advance(.3)
    sim.move(x+sign*.4,y+.14,.4)
    sim.advance(.046)
    assert.equal(sim.release(.45),true)
    assert.equal(sim.state.cut,sign===1 ? .25 : .75)
    assert.ok(sim.state.direction[0]*sign>.9)
    assert.ok(sim.state.direction[1]>0)
    assert.equal(sim.state.age,0)
    sim.advance(3)
    assert.ok(sim.state.age>2.65)
    assert.ok(sim.field.every(Number.isFinite))
  }
})

test('tap, interrupted drag and flick followed by a pause never erupt', () => {
  for(const [dist,delay,cancel] of [[.06,.01,false],[.47,.02,true],[.63,.5,false]]) {
    const sim = magneticLoop()
    sim.press(...spine(.5),0)
    const [x,y]=spine(.5)
    sim.move(x+dist,y,.09)
    assert.equal(sim.release(.09+delay,cancel),false)
    assert.equal(sim.state.held,false)
    sim.advance(.21)
    assert.ok(sim.field[4*44+2]>.5)
  }
})

test('keyboard gestures trigger the same release decisions at different frame rates', () => {
  for(const fps of [14,24,30,60,120]){
    for(const fast of [false,true]){
      const sim = magneticLoop()
      const draw = gesture(sim,fast)
      let status
      for(let i=0;i<2*fps;i++){
        status = draw(1/fps)
        sim.advance(1/fps)
        if(status!=='moving') break
      }
      assert.equal(status,fast?'burst':'return')
    }
  }
})
