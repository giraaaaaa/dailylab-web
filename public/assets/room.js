// Camera anchors come from Blender. All signal values are illustrative.
function createRoom(scene){
  const stage=scene.querySelector('.apartment')
  const canvas=stage.querySelector('canvas'), ctx=canvas.getContext('2d')
  const spots=[...stage.querySelectorAll('button')]
  const modes=[...scene.querySelectorAll('.room-mode button')]
  const readout=scene.querySelector('.reading')
  const data={
    table:['테이블',-43,'강함',47,'보통'],
    sofa:['소파',-56,'양호',55,'높음'],
    desk:['책상',-67,'보통',35,'조용함']
  }
  const tau=2*Math.PI
  let mode=0,selected='desk',time=0,paused=false,change=-6
  function update(){
    change=time
    scene.classList.toggle('acoustic',!!mode)
    modes.forEach((el,i)=>el.setAttribute('aria-pressed',String(mode===i)))
    spots.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.spot===selected)))
    const row=data[selected]
    readout.children[0].textContent=row[0]
    readout.children[1].textContent=mode?row[3]+' dB':'−'+(-row[1])+' dBm'
    readout.children[2].textContent=row[mode?4:2]
    scene.querySelector('h3').textContent=mode?'창밖 소리가 가장 잦아드는 곳은?':'와이파이가 가장 잘 닿는 곳은?'
    paint()
  }
  modes.forEach((el,i)=>el.onclick=()=>{mode=i;update()})
  for(const el of spots){
    const [x,y]=roomCamera[el.dataset.spot]
    el.style.left=x*100+'%'
    el.style.top=y*100+'%'
    el.onclick=()=>{selected=el.dataset.spot;update()}
  }
  function paint(){
    const size=Math.min(1700,Math.ceil(stage.clientWidth*Math.min(devicePixelRatio,2)))
    if(!size)return
    if(size!==canvas.width)canvas.width=canvas.height=size
    const k=size/1000
    ctx.setTransform(k,0,0,k,0,0)
    ctx.clearRect(0,0,1000,1000)
    const ink=mode?'255,185,88':'55,255,233'
    const color=a=>'rgba('+ink+','+a+')'
    const [x,y]=roomCamera[mode?'window':'router'].map(n=>n*1000)
    const phase=paused?0:time
    ctx.globalCompositeOperation='lighter'
    function halo(x,y,r,alpha){
      const glow=ctx.createRadialGradient(x,y,0,x,y,r)
      glow.addColorStop(0,color(alpha))
      glow.addColorStop(.23,color(alpha*.48))
      glow.addColorStop(1,color(0))
      ctx.fillStyle=glow
      ctx.fillRect(x-r,y-r,r*2,r*2)
    }
    function orbit(x,y,r,flat,alpha){
      ctx.beginPath()
      ctx.ellipse(x,y,r,r*flat,0,0,tau)
      ctx.strokeStyle=color(alpha)
      ctx.lineWidth=1.65
      ctx.stroke()
    }
    halo(x,y,98,.6)
    for(let i=0;i<5;i++){
      const f=(phase*.34+i/5)%1
      orbit(x,y,12+107*f,.52,.8*(1-f)**2)
    }
    ctx.lineCap='round'
    for(const name of Object.keys(data)){
      const [u,v]=roomCamera[name].map(n=>n*1000)
      const active=selected===name
      const strength=active?1:.33
      const arch=(name==='desk'?195:name==='sofa'?143:67)*(mode?.62:1)
      const steps=76
      function strand(t,j){
        const w=Math.sin(Math.PI*t)
        const a=t*5.4+j*2.4-phase*.87
        return [x+(u-x)*t+Math.cos(a)*w*11,
          y+(v-y)*t-arch*w+w*(Math.sin(a)*18+6*Math.sin(t*12+j+phase*1.5))]
      }
      for(let j=-1;j<(active?11:4);j++){
        ctx.beginPath()
        for(let i=0;i<=steps;i++)ctx.lineTo(...strand(i/steps,j))
        ctx.lineWidth=j<0?16:j?1.14:2
        ctx.strokeStyle=color(strength*(j<0?.046:j?.28:.72))
        ctx.stroke()
      }
      for(let i=0;i<(active?32:11);i++){
        const f=(phase*(.28+.029*(i%6))+i*.618)%1
        const [a,b]=strand(f,i)
        const opacity=strength*Math.sin(Math.PI*f)**.35
        if(i%4===0)halo(a,b,12,opacity*.46)
        ctx.fillStyle='rgba(235,255,252,'+opacity+')'
        ctx.beginPath()
        ctx.arc(a,b,i%4===0?2.72:1.41,0,tau)
        ctx.fill()
      }
      if(active){
        halo(u,v,68,.56)
        const beat=paused?.34:(time-change)%1.64/1.64
        orbit(u,v,20+beat*57,.51,(1-beat)*.84)
      }
    }
    ctx.globalCompositeOperation='source-over'
  }
  return {draw(now,phase,freeze){
    paused=freeze
    time=now
    const zoom=freeze?1:1+Math.min(1,Math.max(0,phase-3.62))*.2
    stage.style.scale=zoom
    paint()
  }}
}
