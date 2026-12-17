// Sonification follows the simulation clock, including pauses and restarts.
export function sonify(){
  let ctx, volume, low, high, rumble, ring, bass, harmonic, cutoff
  function unlock(){
    if(!window.AudioContext)return
    if(ctx){
      ctx.resume().catch(()=>{})
      return
    }
    ctx=new AudioContext()
    volume=ctx.createGain()
    volume.gain.value=0
    volume.connect(ctx.destination)
    function bus(){
      const gain=ctx.createGain()
      gain.gain.value=0
      gain.connect(volume)
      return gain
    }
    function note(dest,hz){
      const wave=ctx.createOscillator()
      wave.frequency.value=hz
      wave.connect(dest)
      wave.start()
      return wave
    }
    low=bus()
    high=bus()
    ring=bus()
    rumble=bus()
    bass=note(low,52)
    note(low,52.34)
    note(low,104.12)
    harmonic=note(high,157)
    note(high,208.41)
    note(ring,311.13)
    note(ring,466.25)
    note(ring,623)
    const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    cutoff=ctx.createBiquadFilter()
    cutoff.type='lowpass'
    cutoff.Q.value=.32
    source.connect(cutoff).connect(rumble)
    source.start()
  }
  function tick({collapse,eruption,activity},speed){
    if(!ctx)return
    const t=ctx.currentTime
    const rise=Math.max(0,Math.min(1,collapse/5.63))
    const age=collapse-6.65
    const burst=age>=0?Math.exp(-age*1.18):0
    const jet=eruption<1.02 ? eruption*.83 : Math.exp(-.61*(eruption-1.02))
    const remnant=age<0?0:Math.exp(-age*.29)
    const pressure=burst+.58*jet
    const gap=collapse>5.54 && age<0
    const wind=age>0 ? .02:.11*rise
    const goal=(param,v,tau=.064)=>param.setTargetAtTime(v,t,tau)
    goal(volume.gain,speed===0 || gap ? 0 : .48,gap ? .042:.022)
    goal(bass.frequency,52+rise*28+pressure*74-(age>0?42:0),.091)
    goal(harmonic.frequency,157+rise*156+jet*34)
    goal(low.gain,.046+.148*pressure+wind)
    goal(high.gain,.013+.026*rise+.021*jet,.115)
    goal(ring.gain,.003+remnant*.043+.012*jet,.17)
    goal(cutoff.frequency,216+activity*185+wind*5900+pressure*3440,.045)
    goal(rumble.gain,.085+wind+pressure*.77+remnant*.17,.037)
  }
  return {
    unlock,tick,
    pause(){ctx?.suspend().catch(()=>{})},
    close(){ctx?.close().catch(()=>{});ctx=null},
  }
}
