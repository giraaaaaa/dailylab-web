import {test} from 'node:test'
import assert from 'node:assert/strict'
import {survey,answerTimes} from './survey.js'

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6)
test('return preserves intervals and pitch coordinates; replies are delivered once',()=>{
  const m=survey()
  for(const t of [0,.26,1.34])assert.equal(m.emit(.5,t/2,t).kind,'ping')
  const s=m.sample(2.23)
  assert.equal(s.heard,1)
  near(s.audio[0].start,2.22)
  assert.equal(m.sample(2.23).audio.length,0)
  const rest=m.sample(3.65).audio
  near(rest[0].start-s.audio[0].start,.26)
  near(rest[1].start-rest[0].start,1.08)
  near(rest[1].y,.67)
})
test('long silent gaps preserve rhythm ratios',()=>{
 const [a,b,c]=answerTimes([0,4,12].map(start=>({start})))
 near(c-a,3.6);near((c-b)/(b-a),2)
})
test('fourth tap only reveals the eye after the return. Reset clears it',()=>{
 const m=survey()
 m.emit(0,0,0)
 assert.equal(m.emit(0,0,.08),null)
 m.emit(.4,.1,.5);m.emit(-.1,.1,1)
 assert.equal(m.emit(0,0,2.48),null)
 assert.equal(m.sample(3.7).stage,'ready')
 assert.equal(m.emit(0,0,4).kind,'open')
 assert.equal(m.sample(5).stage,'opening')
 assert.equal(m.sample(6).stage,'watching')
 assert.equal(m.emit(0,0,6).kind,'blink')
 assert.equal(m.emit(0,0,6.12),null)
 m.reset()
 assert.equal(m.sample(10).count,0)
 assert.equal(m.sample(10).stage,'send')
 assert.deepEqual(m.sample(10).audio,[])
})
test('reduced motion skips the animated lid and tracks deliberate inputs',()=>{
 const m=survey()
 for(const t of [0,.2,.4,3])m.emit(0,0,t)
 const s=m.sample(3,[.3,.9],true)
 assert.equal(s.reveal,3)
 assert.equal(s.flinch,10)
 assert.deepEqual(s.gaze,[.3,.9])
})
