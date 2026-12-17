import { BufferGeometry, Float32BufferAttribute } from 'three'

// Horizontal intervals sliced from two profiles. These are construction
// drawings for a single hull, never displayed as the cast shadow.
const stag = `
M23 229 Q19 218 25 210 L30 197 L28 176 Q21 155 28 139
Q20 137 15 128 L8 112 Q20 114 32 124
Q52 110 80 115 C113 119 125 112 136 90 L145 70
Q132 71 122 57 Q137 55 150 63 L158 55
Q172 52 181 63 L207 78 Q208 84 201 90 L191 89 Q180 87 175 90 L163 88
Q158 105 157 125 Q158 148 138 159
L130 180 L141 211 L151 219 L150 224 L139 224 L132 216
L118 183 L115 165 L110 172 L106 210 L116 225 L115 229 L102 229
L97 222 L98 166 Q80 163 62 155 L50 177 L64 196 L71 214 L80 220 L80 225 L68 225
L61 217 L54 200 L38 183 L37 173 L38 183 L40 200 L30 216 L34 223 L40 226 L40 229 Z
M165 58 Q169 47 181 46 Q179 54 165 60Z
M146 70 Q142 61 132 56 C110 45 98 41 93 21 Q100 32 110 35
Q105 29 107 14 Q110 28 120 38 L130 42 Q123 28 125 19 Q134 40 141 43 L153 49
Q138 21 151 3 Q146 25 159 38 Q167 29 165 14 Q176 27 163 45 L165 54 L156 62 Z
M156 58 Q163 48 172 41 Q190 26 181 5 Q196 21 183 39 Q208 25 207 10
Q214 25 200 37 Q211 35 220 26 Q216 41 190 45 Q174 48 168 59Z`

const wing = `M192 115
Q165 91 136 82 C104 73 50 28 2 1 Q19 23 53 49
L10 31 Q24 53 65 71 L17 60 Q34 79 76 91 L30 85 Q52 104 88 108
L44 107 Q60 122 109 124 L66 132 Q98 144 127 139 L100 147 Q125 155 148 150
L134 157 Q155 164 176 155 L186 154 L190 174 L159 212 Q181 226 207 229 L207 119 Z`
const bird = wing + `
M198 118 Q188 110 191 97 Q201 79 218 89 L227 96 Q239 97 240 108
L225 104 L213 111 L217 126 L201 142 Z`

const rows = 440
export function sliceProfiles(){
  function cut(path,width,mirror){
    const c=document.createElement('canvas')
    c.width=720; c.height=rows
    const ctx=c.getContext('2d',{willReadFrequently:true})
    ctx.scale(c.width/(mirror?414:224),rows/228)
    ctx.translate(0,-1)
    ctx.fill(new Path2D(path))
    if(mirror)ctx.fill(new Path2D('M194 98 L220 100 L214 119 L227 135 L207 157 L182 131 Z'))
    if(mirror){ctx.translate(414,0);ctx.scale(-1,1);ctx.fill(new Path2D(wing))}
    const raw=ctx.getImageData(0,0,c.width,rows).data
    return Array.from({length:rows},(_,i)=>{
      const line=[]
      let start=-1
      for(let j=0;j<=c.width;j++){
        if(j<c.width && raw[(i*c.width+j)*4+3]>75){
          if(start<0)start=j
        }else if(start>=0){
          const lo=width*(start/c.width-.5), hi=width*(j/c.width-.5)
          line.push(mirror?[lo,hi]:[-hi,-lo])
          start=-1
        }
      }
      return line
    })
  }
  const x=cut(bird,3.42,true), z=cut(stag,2.45,false)
  return x.map((xs,i)=>xs.flatMap(([a,b])=>z[i].map(([c,d])=>[a,b,c,d])))
}

// Exposed horizontal faces between unequal scan lines. Internal faces are
// omitted to keep the vertex count bounded even around branching antlers.
function difference(base,other){
  let free=[base]
  for(const [x,X,z,Z] of other){
    const next=[]
    for(const [a,b,c,d] of free){
      if(x>=b||X<=a||z>=d||Z<=c){next.push([a,b,c,d]);continue}
      const l=Math.max(a,x),r=Math.min(b,X)
      if(a<l)next.push([a,l,c,d])
      if(r<b)next.push([r,b,c,d])
      if(c<z)next.push([l,r,c,z])
      if(Z<d)next.push([l,r,Z,d])
    }
    free=next
    if(!free.length)break
  }
  return free
}

export function sculpture(lines){
  const p=[],idx=[]
  function plane(a,b,c,d){
    const k=p.length/3
    p.push(...a,...b,...c,...d)
    idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  const height=2.24
  lines.forEach((line,i)=>{
    const y=height*(.5-i/rows),Y=y-height/rows
    for(const block of line){
      const [a,b,c,d]=block
      for(const x of [a,b]) plane([x,y,c],[x,y,d],[x,Y,d],[x,Y,c])
      for(const z of [c,d]) plane([a,y,z],[b,y,z],[b,Y,z],[a,Y,z])
      for(const [j,h] of [[i-1,y],[i+1,Y]]){
        for(const [l,r,m,n] of difference(block,lines[j]||[])){
          plane([l,h,m],[r,h,m],[r,h,n],[l,h,n])
        }
      }
    }
  })
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setIndex(idx); g.computeVertexNormals()
  return g
}
