import {coaster} from './hat.js'
import {furnace} from './basalt.js'
import {clamp,span,step} from '../ridge/route.js'
import {response,beats} from './incidents.js'
const {sin,cos,abs,PI,floor,max,min,hypot}=Math
const hash=n=>{const q=sin(97.231*n+.54)*46189.7;return q-floor(q)}
let cache
// Generate a ragged, rim-lit dust element. Different world layers drift toward
// the valley at different velocities. The player can pass between the billows.
export function plume(){
 if(cache)return cache
 const side=160,c=document.createElement('canvas')
 c.width=c.height=side
 const g=c.getContext('2d',{willReadFrequently:true}),pixels=g.createImageData(side,side)
 const grid=Float32Array.from({length:16384},(_,i)=>hash(i))
 function noise(x,y){
  const i=floor(x),j=floor(y),k=j*128+i
  let a=x-i,b=y-j
  a*=a*(3-2*a);b*=b*(3-2*b)
  return (grid[k]*(1-a)+grid[k+1]*a)*(1-b)+(grid[k+128]*(1-a)+grid[k+129]*a)*b
 }
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const u=x/side,v=y/side,q=u*2-1,r=v*2-1
  let f=0
  for(let k=0;k<=5;k++){
   const sc=3*(1<<k)
   f+=noise(u*sc+3,v*sc+8)*(.57/(1<<k))
  }
  const dist=hypot(q,r),h=1-dist+.52*(f-.72)
  const rim=clamp(1-h*4)*(.42-.46*r+.28*q)
  const l=clamp(.12+.54*f-.15*r+.66*rim)
  const a=step(0,.29,h)*step(1,.82,dist)*(.66+.34*f)
  pixels.data.set([244*l+19,174*l+9,80*l+6+46*rim,255*a],4*(y*side+x))
 }
 g.putImageData(pixels,0,0)
 return cache=c
}
function front(f,render){
 const s=f.s
 if(s<4320||s>4930)return
 // North wall rolls sideways across the tracks and breaks over the palace roofs.
 for(let i=35;i>=0;i--){
  const n=hash(43*i+1),b=hash(i+3),a=hash(i+8)
  const station=4540+i*11+26*n,d=station-s
  if(d<14||d>225)continue
  const t=(s-4495-(station-4540)*.49)/196
  const x=-110+145*t+66*n,y=24+46*b+11*sin(t*3+i)
  const r=68+44*a
  const opacity=span(14,51,152,225,d)*span(4310,4460,4800,4920,s)*.95
  render(x,y,station,r,.1*sin(i)-t*.33,opacity)
 }
}
export function sandfront(T,scene,road){
 const geo=new T.PlaneGeometry(1,1),map=new T.CanvasTexture(plume())
 map.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide})
 const clouds=new T.InstancedMesh(geo,mat,36),obj=new T.Object3D()
 clouds.frustumCulled=false
 clouds.renderOrder=1
 const alpha=new T.InstancedBufferAttribute(new Float32Array(36),1)
 geo.setAttribute('strength',alpha)
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float strength; varying float opacityScale;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nopacityScale=strength;')
  shader.fragmentShader='varying float opacityScale;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=opacityScale;')
 }
 scene.add(clouds)
 return (f,cam)=>{
  clouds.count=0
  front(f,(x,y,s,r,rot,a)=>{
   const p=road(s)
   obj.position.set(p.x+x,p.y+y,-s)
   obj.quaternion.copy(cam.quaternion);obj.rotateZ(rot)
   obj.scale.set(1.36*r,r,1);obj.updateMatrix()
   alpha.setX(clouds.count,a);clouds.setMatrixAt(clouds.count++,obj.matrix)
  })
  clouds.visible=clouds.count>0
  if(clouds.visible){clouds.instanceMatrix.needsUpdate=true;alpha.needsUpdate=true}
 }
}
export function weatherLite(road){
 const sprite=plume()
 return (c,f,P,w,h)=>{
  front(f,(x,y,s,r,rot,a)=>{
   const q=P(road(s),x,y),R=q.k*r
   if(q.depth<12||abs(q.x)>.65*w+R||abs(q.y)>.8*h+R)return
   c.save();c.globalAlpha=a;c.translate(q.x,q.y);c.rotate(-rot)
   c.drawImage(sprite,-.68*R,-.5*R,1.36*R,R);c.restore()
  })
 }
}
// A light, shared lens pass: sand passing the rider, hot fragments, flash of
// daylight after the storm. Only paint the extra canvas during an incident.
export function impactOverlay(hands){
 const overlay=document.createElement('canvas'),cloud=plume()
 hands.before(overlay)
 overlay.style.cssText='background:transparent;pointer-events:none'
 overlay.hidden=true
 const g=overlay.getContext('2d')
 const debris=Array.from({length:144},(_,i)=>[hash(34*i+1),hash(i*17+2),hash(i*31+6),hash(i+3)])
 const rim=g.createRadialGradient(0,0,0,0,0,1)
 rim.addColorStop(0,'#ff7b1391');rim.addColorStop(.35,'#ff6d0f3a');rim.addColorStop(1,'#ff400000')
 function paint(f,lite,scrape=0,bank=0,velocity=0){
  const s=f.s
  const e=beats.find(e=>s>=e.s-105&&s<=e.s+50&&e.type!=='sand')
  const {air,weather,flash}=response(s),gap=span(1502,1535,1638,1672,s)
  const hat=coaster(s),hot=furnace(s)*(1-.88*step(15,78,hat.rise))
  if(!e&&!hat.weight&&weather<.001&&air<.01&&!gap&&scrape<.21&&hot<.11){overlay.hidden=true;return}
  overlay.hidden=false
  const w=lite?555:884,h=Math.min(1480,Math.round(innerHeight*w/Math.max(1,innerWidth)))
  if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
  g.clearRect(0,0,w,h);g.save()
  // A bright contact plume switches sides with the load on the outer
  // wheel. Free flight kills contact, landing briefly lights both sides.
  for(const side of [-1,1]){
   const load=clamp(flash*.76+scrape*clamp(.55+side*(bank*2.1-f.steer*.39)))
   const sx=w*(.5+side*.252-.047*f.x),sy=h*(.83+.24*bank*side)
   if(hot>.08){
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.44*hot
    g.translate(sx,sy);g.scale(w*.41,h*.58);g.fillStyle=rim
    g.fillRect(-1,-1,2,2);g.restore()
   }
   if(load<.16)continue
   const count=floor((lite?26:45)*load)
   for(let i=0;i<count;i++){
    const [a,b,c,d]=debris[i+(side>0?45:0)]
    const u=(s*(.111+.089*a)+b)%1
    const drift=side*(.095+.22*d)*w,dy=(.11+.38*c)*load*h
    const x=sx+drift*u,y=sy-dy*(2.8*u-2.2*u*u)
    const streak=.035+.033*velocity
    g.globalAlpha=step(1,.48,u)*clamp(load*1.6)
    g.lineWidth=.45+1.55*a;g.strokeStyle=i%3?'#ff941d':'#fff4b6'
    g.beginPath();g.moveTo(x,y);g.lineTo(x+drift*streak,y-dy*(2.8-4.4*u)*streak);g.stroke()
   }
  }
  if(hot>.11){
   for(let i=0;i<(lite?32:77);i++){
    const [a,b,c,d]=debris[i]
    const v=(s*(.026+.019*a)+b)%1
    const x=w*(.5+(c-.5)*(v*1.53+.11)),y=h*(.42+(d-.49)*(v*1.86+.1)-v*.12)
    const r=(.32+v*v*2.1)*min(h,w)/470
    g.globalAlpha=hot*span(0,.24,.86,1,v)*.88
    g.fillStyle=i%3===0?'#2f1a1c':i%2?'#ff8121':'#ffd87a'
    g.fillRect(x,y,r,r*(1.08+.6*sin(i+s*.41)))
   }
  }
  g.globalAlpha=1
  if(weather>.001){
   g.fillStyle='rgba(68,37,46,'+weather*.39+')'
   g.fillRect(0,0,w,h)
   for(let i=0;i<7;i++){
    const pos=(s*.0045+i*.312)%1
    const radius=h*(.86+.46*hash(17+i))
    g.globalAlpha=weather*(.25+.3*hash(i))
    g.drawImage(cloud,2*w*pos-.46*w-radius*.5,h*(i%2?.95:.05)-radius*.5,radius*1.38,radius)
   }
  }
  const d=e?s-e.s:0
  const stone=e&&(e.type==='pillar'||e.type==='rock')
  const spark=e&&['land','gate','jaw','blade','break'].includes(e.type)
  const strength=e?span(-41,-8,6,46,d):0
  if(stone&&strength>0){
   for(let j of [-1,1]){
    const k=1.05+step(-34,34,d)*1.1
    g.globalAlpha=strength*(lite?.61:.46)
    g.drawImage(cloud,w*(.5+j*.54)-h*k*.48,h*(.49+.12*j)-h*k*.5,h*k,h*k)
   }
  }
  if(flash>0){
   g.globalAlpha=.19*flash;g.fillStyle='#fff1b0';g.fillRect(0,0,w,h)
  }
  const rush=max(hat.weight*step(1.4,2.8,hat.speed)*.82,gap*.63,weather,air*.8,spark||stone?strength:0)
  if(rush>.01){
   const n=lite?69:144
   for(let i=0;i<n;i++){
    const [a,b,c,r]=debris[i],u=(s*(.017+.041*c)+r)%1
    let x,y,vx,vy
    if(weather>.02){
     x=w*(u*1.4-.2);y=h*(b+(u-.5)*.45*(r-.45))
     vx=w*(.006+.021*c);vy=vx*(r-.45)*.42
    }else{
     const ph=b*PI*2,l=u*u+.027
     vx=cos(ph)*w;vy=sin(ph)*h
     x=w*.5+l*vx;y=h*.5+l*vy
     vx*=l*(.034+.07*r);vy*=l*(.034+.07*r)
    }
    if(x<0||x>w||y<0||y>h||u<.31&&!weather)continue
    g.globalAlpha=rush*(.17+.54*a)*min(1,2*u)
    g.strokeStyle=spark?'#ffcb64':weather&&i%3===0?'#261719':weather?'#ff984a':'#ffefc1'
    g.lineWidth=(spark?1.74:1)*(.44+u*r)
    g.beginPath();g.moveTo(x,y);g.lineTo(x+vx,y+vy);g.stroke()
   }
  }
  g.restore()
 }
 paint.dispose=()=>overlay.remove()
 return paint
}
