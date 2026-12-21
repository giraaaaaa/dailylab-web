// One timeline in viewport heights. Each stop leaves space to interact before the next wipe.
function createTour(stage, seek) {
  const one = selector => stage.querySelector(selector)
  const worlds = [...stage.querySelectorAll('.world')]
  const dock = one('.dock')
  const stops = [1.42, 3.52, 5.14, 6.38]
  const clamp = n => Math.min(1, Math.max(0, n))
  const smooth = (x, a=0, b=1) => {
    const t = clamp((x-a)/(b-a))
    return t*t*(3-2*t)
  }
  let active = -1, time = 0, frozen = false
  const menu = one('.menu')
  const index = one('#index')
  function showMenu(show) {
    index.hidden = !show
    menu.setAttribute('aria-expanded', String(show))
  }
  menu.onclick = () => showMenu(index.hidden)
  stage.addEventListener('click', e => {
    if (!e.target.closest('.menu')) showMenu(false)
  })
  stage.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !index.hidden) { showMenu(false); menu.focus() }
  })
  stage.addEventListener('focusout', e => {
    if (!index.hidden && !index.contains(e.relatedTarget) && !menu.contains(e.relatedTarget)) showMenu(false)
  })
  function go(i) { seek(i<0 ? 1 : i>=4 ? 0 : 1+stops[i]/4.5) }
  dock.firstElementChild.onclick = () => go(active-1)
  dock.lastElementChild.onclick = () => go(active+1)
  function select(i) {
    active = i
    stage.classList.toggle('touring',i>=0)
    worlds.forEach((el,k)=>{el.inert = k!==i})
    dock.querySelectorAll('a').forEach((a,k)=>{
      if (k===i) a.setAttribute('aria-current','step')
      else a.removeAttribute('aria-current')
    })
    dock.lastElementChild.setAttribute('aria-label',i===3?'처음으로':'다음 장면')
    dock.lastElementChild.textContent=i===3?'↑':'→'
  }

  const train=createTrain(worlds[0])
  const room=createRoom(worlds[1])
  const experiments=[
    ['사건의 지평선','horizon','horizon-G6OJfQGZ.jpg','horizon-06rZvwy4.mp4'],
    ['접히는 도시','city','city-B1LKMBha.jpg','city-DLTCtQ2r.mp4'],
    ['유리 한 장','glass','glass-2tRgihNF.jpg','glass-eAmM6aXi.mp4'],
    ['측심','sounding','sounding-DhxGBHK8.jpg','sounding-D-KGZXZw.mp4'],
    ['태양','sol','sol-CZ9q0QVT.jpg','sol-exhibit-CiHNyPV4.mp4']
  ]
  const film=one('.fieldlab video')
  const selector=one('.selector')
  let selected=0, playing=false
  function play(run){
    if(run===playing)return
    playing=run
    if(run){
      if(!film.hasAttribute('src')) film.src='/lab/assets/'+experiments[selected][3]
      film.play().catch(()=>{})
    }else film.pause()
  }
  experiments.forEach(([label,id,poster],i)=>{
    const button=document.createElement('button')
    button.type='button'
    button.textContent='0'+(i+1)
    button.setAttribute('aria-label',label)
    button.setAttribute('aria-pressed',String(!i))
    button.onclick=()=>{
      if(selected===i)return
      selector.children[selected].setAttribute('aria-pressed','false')
      button.setAttribute('aria-pressed','true')
      selected=i
      one('.fieldlab h2').textContent=label
      one('.count').textContent='0'+(i+1)+' — 05'
      one('.visit').href='/lab/'+id
      play(false)
      film.poster='/lab/assets/'+poster
      film.removeAttribute('src')
      film.load()
      play(!frozen)
    }
    selector.append(button)
  })
  document.addEventListener('visibilitychange',()=>play(!document.hidden&&active===2&&!frozen))
  select(-1)
  function draw(p,clock,cursor,ms,paused,reduced){
    const t=(p-1)*4.5
    frozen=paused
    time=clock
    const x=paused?0:cursor[0]
    const cuts=[.72,2.57,4.38,5.92]
    const current=cuts.filter(v=>t>=v).length-1
    if(current!==active)select(current)
    play(current===2&&!frozen&&!document.hidden)
    worlds.forEach((el,i)=>{
      const visible=reduced?i===current:t>cuts[i]-.54&&t<(cuts[i+1]??8)+.54
      el.style.visibility=visible?'visible':'hidden'
      if(!visible)return
      const phase=reduced?stops[i]:t
      const u=reduced?1:smooth(t,cuts[i]-.54,cuts[i]+.54)
      // Stage the text between wipes so adjacent labels never overlap.
      const opacity=reduced?1:smooth(u,.62,1)*(1-smooth(t,(cuts[i+1]??9)-.52,(cuts[i+1]??9)-.12))
      for(const label of el.querySelectorAll('.caption,.selector,.commute'))label.style.opacity=opacity
      if(i===0)train.draw(time,paused)
      if(i===1)room.draw(time,phase,paused)
      // The carriage enters from the side. The room opens from the centre.
      if(i===0)el.style.clipPath=u===1?'none':'inset(0 '+((1-u)*100)+'% 0 0)'
      if(i===1)el.style.clipPath=u===1?'none':'inset(0 '+((1-u)*50)+'%)'
      if(i===2){
        if(u<1)el.style.clipPath='circle('+(u*74)+'vmax at 50% 46%)'
        film.style.transform='scale('+(1.04+.3*(1-u)+.15*smooth(phase,5.18,6.38))+') translateX('+(x*1.4)+'%)'
      }
      if(i===3)el.style.opacity=reduced?1:smooth(t,5.38,6.35)
    })
  }
  return {draw,go}
}

// A fixed carriage and moving scenery keep the reading surface steady.
function createTrain(scene){
  const canvas=scene.querySelector('.skyline canvas')
  const ctx=canvas.getContext('2d')
  const buttons=[...scene.querySelectorAll('.line button')]
  const text=scene.querySelector('.announcement')
  const trips=[
    ['Can I get a coffee, please?','커피 한 잔 주시겠어요?'],
    ['When is the report due?','보고서 마감이 언제인가요?'],
    ['What did you think of the guest speaker?','초청 강연자는 어땠나요?']
  ]
  let selected=0,paused=false,now=0,changed=-10
  buttons.forEach((button,i)=>{
    button.onclick=()=>{
      if(selected===i)return
      buttons[selected].setAttribute('aria-pressed','false')
      selected=i
      button.setAttribute('aria-pressed','true')
      scene.style.setProperty('--stop',i)
      text.firstElementChild.textContent=trips[i][0]
      text.lastElementChild.textContent=trips[i][1]
      if(!paused){
        changed=now
        text.animate([{opacity:.05,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
          {duration:440,easing:'ease-out'})
      }else draw(now,true)
    }
  })
  const W=1120,H=364
  canvas.width=W
  canvas.height=H
  // Foreground roofs pass much faster than the lights in the distance.
  const random=n=>Math.abs(Math.sin(n*664.1)*761.37)%1
  function draw(t,frozen){
    now=t
    paused=frozen
    scene.classList.toggle('static',frozen)
    ctx.clearRect(0,0,W,H)
    for(let i=0;i<108;i++){
      const x=random(i)*W,y=H-18-45*random(i+4)
      ctx.fillStyle='rgba(255,225,169,'+(.35+.3*Math.sin(t*2+i))+')'
      ctx.fillRect(x,y,2.1,2)
    }
    for(let i=0;i<26;i++){
      const x=((i*72+1872-(t*47)%1872)%1872)-80
      if(x>W)continue
      const h=5+random(i)*35
      ctx.fillStyle='#211e39b0'
      ctx.fillRect(x,H-h,73,h)
      ctx.fillRect(x+9,H-h-7,19,8)
      ctx.fillRect(x+12,H-h-14,1.5,10)
      for(let j=0;j<21;j++)if(random(i*45+j)>.66){
        ctx.fillStyle='#ffc884a0'
        ctx.fillRect(x+7+(j%7)*9,H-5-Math.floor(j/7)*8,3,3)
      }
    }
    ctx.fillStyle='#191427a3'
    ctx.fillRect(0,H-14,W,3)
    for(let j=0;j<6;j++)ctx.fillRect(j*250-(t*162)%250,H-14,6,14)
    const dt=t-changed
    if(!frozen&&dt>=0&&dt<.95){
      const x=W*(1.1-1.65*dt)
      const shade=ctx.createLinearGradient(x-128,0,x+150,0)
      shade.addColorStop(0,'#30233100')
      shade.addColorStop(.46,'#21192b88')
      shade.addColorStop(.7,'#482c4366')
      shade.addColorStop(1,'#21192b00')
      ctx.fillStyle=shade
      ctx.fillRect(x-128,0,278,H)
    }
  }
  return {draw}
}
