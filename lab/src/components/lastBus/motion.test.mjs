import { waterPass, section } from './passes.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { newTrip, hold, step, travel } from './motion.js'
import { collection } from '../../collection.js'

function run(s, duration, hz = 60) {
  for (let i = 0; i < Math.round(duration * hz); i++) step(s, 1 / hz)
}

test('waiting stops the whale until departure, then closes and resets', () => {
  for (const hz of [15, 30, 60, 120]) {
    const s = newTrip()
    hold(s, true)
    run(s, 5.1, hz)
    assert.equal(s.phase, 'arrived')
    assert.equal(s.open, 1)
    assert.equal(travel(s), 0)
    run(s, 7, hz)
    assert.equal(travel(s), 0)
    hold(s, false)
    run(s, 0.5, hz)
    assert.equal(s.phase, 'leaving')
    assert.ok(travel(s) < 0)
    run(s, 4, hz)
    assert.deepEqual(s, newTrip())
  }
})
test('releasing before the stop lets the whale pass without reversing', () => {
  const s = newTrip()
  hold(s, true)
  run(s, 3.8)
  const z = travel(s)
  hold(s, false)
  assert.equal(travel(s), z)
  run(s, 0.4)
  assert.equal(s.phase, 'missed')
  assert.ok(travel(s) < z)
  run(s, 3)
  assert.deepEqual(s, newTrip())
})
test('short tap, cancellation and second touch keep water continuous', () => {
  const s = newTrip()
  hold(s, true)
  hold(s, false)
  step(s, 0.02)
  assert.deepEqual(s, newTrip())
  hold(s, true)
  run(s, 0.86)
  hold(s, false)
  run(s, 0.2)
  const width = s.open
  hold(s, true)
  assert.equal(s.open, width)
  run(s, 5)
  assert.equal(s.phase, 'arrived')
  hold(s, false)
  run(s, 2.2)
  const z = travel(s)
  hold(s, true)
  run(s, 0.1)
  assert.ok(travel(s) < z)
  run(s, 7)
  assert.equal(s.phase, 'arrived')
})
test('featured rooms form a closed tour and retired URLs stay reachable', () => {
  const featured = ['sol', 'horizon', 'sounding', 'glass', 'city']
  const retired = ['prominence', 'shadow', 'last-bus', 'mirror', 'tiles', 'surface', 'portal', 'well', 'radio', 'wallpaper']
  const { main, neighbors } = collection([...featured, ...retired].map(id => ({ id })))
  assert.deepEqual(main.map(room => room.id), featured)
  for (const { id } of main) {
    const { prev, next } = neighbors(id)
    assert.ok(main.includes(prev) && main.includes(next))
    assert.equal(neighbors(next.id).prev.id, id)
  }
  for (const id of retired) {
    assert.equal(neighbors(id).room.id, id)
    assert.equal(neighbors(id).next, main[0])
    assert.equal(neighbors(id).prev, main.at(-1))
  }
})

test('flat sea and blurred reflections never submit invisible particle systems', () => {
  assert.deepEqual(waterPass(0, false), {
    mesh: 'ocean',
    road: false,
    bubbles: false,
    spray: false,
    spindrift: false,
  })
  for (const opening of [0.18, 0.47, 0.9, 1]) {
    assert.deepEqual(waterPass(opening, true), {
      mesh: 'mirror',
      road: false,
      bubbles: false,
      spray: false,
      spindrift: false,
    })
  }
  assert.equal(waterPass(0.52, false).spindrift, true)
  assert.equal(waterPass(1, false).spindrift, false)
  assert.equal(waterPass(1, false).bubbles, true)
})

test('every adaptive mesh includes both shoreline joints exactly once', () => {
  for (const kind of ['ocean', 'breaking', 'standing', 'mirror']) {
    const list = section(kind)
    for (const landmark of [0, 1, 2, 3]) assert.equal(list.filter((x) => x === landmark).length, 1)
    assert.ok(list.every((x, i) => !i || x > list[i - 1]))
  }
})

test('backwash retains momentum when interrupted and settles after the tide', () => {
  const s = newTrip()
  hold(s, true)
  run(s, 0.9)
  hold(s, false)
  run(s, 0.19)
  const before = s.backwash
  assert.ok(before > 0 && before < 1)
  hold(s, true)
  assert.equal(s.backwash, before)
  run(s, 0.12)
  assert.ok(s.backwash < before)
  hold(s, false)
  run(s, 4)
  assert.deepEqual(s, newTrip())
})

import { switchTrack, advanceTrack, timeline, openingAmount } from './playback.js'

test('the reverse cut starts at the same frame and can be interrupted again', () => {
  for (let i = 2; i < 150; i++) {
    const at = timeline.open + i / timeline.fps
    const back = switchTrack('opening', false, at)
    assert.equal(back.phase, 'missed')
    assert.ok(Math.abs(openingAmount('opening', at) - openingAmount('missed', back.at)) < 1e-7)
    assert.ok(Math.abs(switchTrack('missed', true, back.at).at - at) < 1e-7)
  }
  assert.equal(switchTrack('opening', false, 3).phase, 'idle')
})
test('the player loops at sea and on arrival, and leaves on a separate track', () => {
  assert.deepEqual(advanceTrack('idle', 3, false), { phase: 'idle', at: 0 })
  assert.deepEqual(switchTrack('idle', true, 1), { phase: 'opening', at: 3 })
  assert.deepEqual(advanceTrack('opening', 8, true), { phase: 'arrived' })
  assert.deepEqual(advanceTrack('arrived', 12, true), { phase: 'arrived', at: 8 })
  assert.deepEqual(switchTrack('arrived', false, 9.5), { phase: 'leaving', at: 12 })
  assert.deepEqual(advanceTrack('leaving', 16.5, false), { phase: 'idle', at: 0 })
  assert.deepEqual(advanceTrack('leaving', 16.5, true), { phase: 'opening', at: 3 })
  assert.deepEqual(advanceTrack('missed', 21.5, false), { phase: 'idle', at: 0 })
})
