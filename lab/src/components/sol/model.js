export const novaTime=6.65
export const eruptionEnd=9.6

// The core falls faster than the outer envelope, leaving
// material between the two radii until the short dark interval.
export function collapseRadii(age) {
  const k=clamp((age-.24)/5.41,0,1)
  const plunge=ease(k**1.66)
  const remnant=.029*ease(clamp((age-novaTime)/.53,0,1))
  const radius=1-.996*plunge+remnant
  const envelope=1-.996*ease(k**5.2)+remnant
  return {radius,envelope,plunge}
}

// The surface shader uses the inverse of these transforms. Latitude sets the
// viewing tilt. Spin depends on stellar latitude, not on the screen position.
export function project([x,y,z],yaw,tilt,spin) {
  const a=yaw+spin/(1+.44*y*y)
  const depth=x*Math.sin(a)+z*Math.cos(a)
  return [x*Math.cos(a)-z*Math.sin(a), y*Math.cos(tilt)+depth*Math.sin(tilt),
    depth*Math.cos(tilt)-y*Math.sin(tilt)]
}
export function anchor([x,y,z],yaw,tilt,spin) {
  const h=y*Math.cos(tilt)-z*Math.sin(tilt)
  const depth=y*Math.sin(tilt)+z*Math.cos(tilt)
  const a=yaw+spin/(1+.44*h*h)
  return [x*Math.cos(a)+depth*Math.sin(a),h,depth*Math.cos(a)-x*Math.sin(a)]
}

const direction=(angle,z)=>[Math.cos(angle)*Math.sqrt(1-z*z),Math.sin(angle)*Math.sqrt(1-z*z),z]
const loops=[[.72,.04,1],[-.74,.22,.56],[2.09,-.18,.42],[-2.64,.03,.71],
  [1.38,-.8,.82],[-.14,-.92,.56],[-1.39,-.42,.51],[2.69,.62,.44]]
  .map(([a,z,k])=>[...anchor(direction(a,z),0,.08,0),k])

export const original = { mass:1, kelvin:5770, gravity:1, activity:.73, speed:1 }
export const earthRatio = 109
export const earthPosition = [.76,.748]
export const clamp = (x,a,b) => Math.max(a,Math.min(x,b))
const ease = x => x*x*(3-2*x)
const mix = (a,b,t) => a+(b-a)*t

// A scale model and a cinematic sandbox. Radius follows g = GM / R² in solar units.
// The eruption and implosion are art directed, not stellar evolution predictions.
export function system() {
  const settings={...original}
  let radius=.389, x=0, y=.026, spin=0, tilt=.08, time=0, blast=10, bearing=.72
  let earth=false, collapseAge=-1, path=null, longitude=0, targetSize=1
  let autoplay=0, tracking=false, source=loops[0], sequence=0
  const sites=new Float32Array(4*loops.length)
  function track(t) {
    if(!tracking)return
    const k=clamp((t-.82)/3.55,0,1)
    const out=1-(1-k)**2.25
    const back=ease(clamp((t-6.2)/3.4,0,1))
    const size=Math.sqrt(settings.mass/settings.gravity)
    const length=clamp(1/Math.sqrt(settings.gravity),.73,1.38)
    const dist=mix(.705,.178/length,out)
    const shift=mix(-.48,-.291,out)*(1-back)
    radius=mix(dist/size,.389/Math.max(1,size),back)
    x=shift*Math.cos(bearing)
    y=.021+shift*Math.sin(bearing)
    if(t>=eruptionEnd)tracking=false
  }
  function camera(r,px,py,duration) {
    path={ from:[radius,x,y], to:[r,px,py], elapsed:0, duration }
  }
  // Invert the latitude/longitude transform in disc.glsl to target a visible active region.
  function activeRegion(duration) {
    let best=-2, center=[0,0]
    for(let i=0;i<10;i++) {
      const tau=Math.PI*2
      const lat=tau*(.044*Math.sin(i*3.73+.82)+.019*Math.cos(i*12.2))
      const rotation=longitude+(spin+duration*settings.speed*.014)/(1+.44*Math.sin(lat)**2)
      const lon=tau*(.166+i*.381966)-rotation
      const dx=Math.cos(lat)*Math.sin(lon)
      const dy=Math.sin(lat), dz=Math.cos(lat)*Math.cos(lon)
      const facing=dz*Math.cos(tilt)-dy*Math.sin(tilt)
      if(facing>best){
        center=[dx,dy*Math.cos(tilt)+dz*Math.sin(tilt)]
        best=facing
      }
    }
    return best>.34 ? center : [0,0]
  }
  function preset(name, instant=false) {
    const duration=instant ? .001 : 1.68
    tracking=false
    collapseAge=-1
    earth=name==='earth'
    if(earth) camera(2.73,-2.73*targetSize*earthPosition[0],-2.73*targetSize*earthPosition[1]+.035,duration)
    else if(name==='surface'){
      const [u,v]=activeRegion(duration)
      camera(3.82,-3.82*targetSize*u,-3.82*targetSize*v+.026,duration)
    } else if(name==='limb') camera(1.21/targetSize,-.858,-.721,duration)
    else camera(.389/Math.max(1,targetSize),0,.026,duration)
  }
  function zoom(factor,ax=0,ay=0) {
    path=null
    tracking=false
    const next=clamp(radius*factor,.188,8)
    x=ax+(x-ax)*next/radius
    y=ay+(y-ay)*next/radius
    radius=next
    constrain()
  }
  function constrain(){
    const limit=radius*targetSize*(earth ? 1.09 : 1)+.18
    const k=Math.max(1,Math.hypot(x,y)/limit)
    x/=k
    y/=k
  }
  function drag(dx,dy,pan=false) {
    if(!tracking || pan)path=null
    if(pan || (radius>.62 && !tracking)) {
      tracking=false
      x+=dx
      y+=dy
      constrain()
    } else {
      longitude-=dx/radius
      tilt=clamp(tilt+dy/radius,-1.44,1.44)
    }
  }
  function activeBearing(){
    // Prefer a substantial arcade near the visible limb. Move the ignition
    // slightly toward the viewer so its heated base remains visible.
    let best=-Infinity, angle=.72
    for(const site of loops){
      const [x,y,z]=project(site,longitude,tilt,spin)
      const rank=site[3]-.88*Math.abs(z-.12)
      if(z>-.2 && z<.65 && rank>best){
        angle=Math.atan2(y,x)
        best=rank
      }
    }
    return angle
  }
  function erupt(angle=activeBearing(), reframe=true) {
    collapseAge=-1
    autoplay=0
    sequence++
    blast=0
    bearing=angle
    // Activate a patch on the near side once. Subsequent drags rotate that
    // same patch, including the head of the ejection, behind the star.
    source=anchor(direction(angle,.245),longitude,tilt,spin)
    if(reframe) {
      tracking=true
      earth=false
      const r=.705/Math.sqrt(settings.mass/settings.gravity)
      camera(r,-.48*Math.cos(angle),.021-.48*Math.sin(angle),.82)
    }
  }
  function collapse() {
    tracking=false
    camera(.389/Math.max(1,targetSize),0,.026,.63)
    earth=false
    blast=10
    collapseAge=0
  }
  function advance(dt) {
    if(path){
      path.elapsed+=dt*(tracking || collapseAge>=0 ? settings.speed : 1)
      const k=ease(Math.min(1,path.elapsed/path.duration))
      const [r,px,py]=path.from
      const [r2,qx,qy]=path.to
      const next=r*Math.pow(r2/r,k)
      const t=Math.abs(r2-r)<.00001?k:(next-r)/(r2-r)
      radius=next
      x=mix(px,qx,t)
      y=mix(py,qy,t)
      if(k===1)path=null
    }
    const elapsed=settings.speed*dt
    time+=elapsed
    spin+=elapsed*.014
    blast+=elapsed
    if(collapseAge>=0)collapseAge=Math.min(14.68,collapseAge+elapsed)
    if(tracking && blast>=.82){
      path=null
      track(blast)
    }
    const size=Math.sqrt(settings.mass/settings.gravity)
    const delta=(size-targetSize)*(1-Math.exp(-dt*5))
    if(earth) {
      for(let i=0;i<2;i++){
        if(path)path.to[i+1]-=earthPosition[i]*path.to[0]*delta
      }
      x-=earthPosition[0]*radius*delta
      y-=earthPosition[1]*radius*delta
    }
    targetSize+=delta
    if(settings.activity>.91 && collapseAge<0){
      autoplay+=elapsed
      if(autoplay>5.6 && blast>=eruptionEnd){
        autoplay=0
        erupt(bearing+2.41,false)
      }
    }else autoplay=0
  }
  function reset() {
    Object.assign(settings,original)
    sequence=0
    blast=10
    collapseAge=-1
    longitude=0
    targetSize=1
    spin=0
    tilt=.08
    time=0
    autoplay=0
    preset('full')
  }
  function state() {
    const phase=collapseRadii(collapseAge)
    const scale=targetSize*phase.radius
    for(let i=0;i<loops.length;i++){
      const site=loops[i]
      sites.set(project(site,longitude,tilt,spin),4*i)
      sites[4*i+3]=site[3]
    }
    return { launch:project(source,longitude,tilt,spin), sites, sequence,
      radius:radius*scale, offset:[x,y], clock:time, longitude, spin, latitude:tilt,
      envelope:radius*targetSize*phase.envelope,
      temp:settings.kelvin/5770+phase.plunge**6*2., gravity:settings.gravity,
      activity:settings.activity, eruption:blast, bearing,
      earth:earth?earthRatio*scale:0, collapse:collapseAge }
  }
  return { settings, preset, zoom, drag, advance, erupt, collapse, reset, state,
    get zoomLevel(){return radius/.389}, get moving(){
      return tracking || collapseAge>=0 ? settings.speed>0 && (!!path || tracking) : !!path
    } }
}
