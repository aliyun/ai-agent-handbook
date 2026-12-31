// Software mode uses the same river bed, vent placements, fountain physics,
// and seamless crust texture as the 3D version.
import {furnace,bed,clinker,rand,vents,fountain} from './basalt.js'
import {coaster} from './hat.js'
import {road} from './course.js'
import {step,span,clamp} from '../ridge/route.js'
import {plume} from './weather.js'
const {PI,abs,sin,cos,floor,max,min}=Math
function tile(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h);return c
}
function glow(c){
 const grad=c.createRadialGradient(64,64,0,64,64,64)
 for(const [a,v] of [[0,'#fffed0'],[.11,'#ffbf3a'],[.37,'#fa560aa5'],[.67,'#e724031f'],[1,'#ee100000']])grad.addColorStop(a,v)
 c.fillStyle=grad;c.fillRect(0,0,128,128)
}
function cone(c,w,h){
 const wall=c.createLinearGradient(0,0,0,h)
 wall.addColorStop(0,'#862f21');wall.addColorStop(.22,'#492a28');wall.addColorStop(.65,'#80493c');wall.addColorStop(1,'#cd846322')
 c.fillStyle=wall
 const drift=i=>(.28*rand(81+i)+.35*sin(i*.031)+.18*sin(i*.12)+.14*cos(i*.064))
 for(let j of [-1,1]){
  c.beginPath();c.moveTo(w*.5,h)
  for(let i=0;i<w*.5;i++){
   const y=28+(max(0,i-43)/340)**.84*240+drift(i+j*17)*21
   c.lineTo(384+j*i,y)
  }
  c.lineTo(w*(j>0?1:0),h);c.closePath();c.fill()
 }
 for(let i=0;i<188;i++){
  const sign=i%2?1:-1,t=rand(i+9),v=rand(i*9),cinder=i%7===0
  c.beginPath()
  const x=384+47*sign*t
  for(let j=0;j<=32;j++){
   const u=(j/32)*(.54+.46*v)
   c.lineTo(x+sign*(t*199*u**1.25+5*rand(i+j*401)+7*sin(i+u*12)*u),48+215*u)
  }
  c.strokeStyle=cinder?'#ff5712b8':(i%3?'#1b14261a':'#fbba640e');c.lineWidth=cinder?1.3+v:rand(i+35)*12;c.stroke()
 }
}
export function foundryLite(rock){
 const vein=clinker(),glint=tile(128,128,glow)
 const melt=tile(512,512,(g,w,h)=>{
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)g.drawImage(vein,i*256,j*256)
  g.globalCompositeOperation='lighter';g.fillStyle='#9a120263';g.fillRect(0,0,w,h)
 })
 const peak=tile(768,268,cone),smoke=plume()
 const ventsImage=tile(224,458,(g,w,h)=>{
  g.fillStyle='#2f181a';g.fillRect(0,0,w,h)
  g.globalAlpha=.53
  g.drawImage(rock,0,0,w,h);g.globalAlpha=1
  for(let i=0;i<22;i++){
   const x=i*11
   g.fillStyle=i%2?'#1b0f1c88':'#ffc06123'
   g.fillRect(x,0,3+rand(i)*10,h)
  }
 })
 function mountain(g,f,cam,F,horizon,H,W){
  const s=f.s,t=f.t
  const top=coaster(s);if(s>=1500&&s<=3910&&top.rise<39)return
  const burst=span(4050,4470,5030,5360,s)
  const az=Math.atan2((s<1500?88:39)-cam.x*.42,305)+cam.yaw
  if(abs(az)>1.35)return
  const r=F*(.86+.26*burst+1.4*step(41,98,top.rise))/305/max(.6,cos(az)),cx=Math.tan(az)*F,cy=horizon-71*r+top.rise*F/305
  if(cy>H*.7||cy+110*r< -H*.6||abs(cx)>W*.5+150*r)return
  g.save();g.translate(cx,cy);g.scale(r,r)
  for(let i=0;i<10;i++){
   const v=(i*.1+t*.171)%1
   g.globalAlpha=span(0,.15,.55,1,v)*.81
   const sz=57+88*v
   g.drawImage(smoke,74*v+9*sin(i)-sz*.5,-115*v-sz*.5,sz*1.19,sz)
  }
  g.globalAlpha=.92;g.drawImage(peak,-151,-12,302,133)
  g.globalCompositeOperation='lighter';g.globalAlpha=.65+.16*sin(t*7)
  g.drawImage(glint,-75,-44,150,91)
  g.strokeStyle='#ff8517';g.lineWidth=1
  g.beginPath()
  for(let i=0;i<70;i++){
   const u=(rand(i)+t*(.33+.46*rand(i+9)))%1,h=(.38+.62*rand(i*3))*(12+54*burst)
   const x=(2*rand(i+83)-1)*(16+61*burst)
   g.moveTo(x*u,-4*h*u*(1-u));g.lineTo(x*(u+.045),-4*h*(u+.045)*(.955-u))
  }
  g.stroke();g.restore()
 }
 // Join bank edges before drawing the cooling crust. This keeps the
 // silhouette closed even when a steep bank turns away behind the player.
 const pool=tile(768,512,g=>{
  for(let j=0;j<3;j++)for(let i=0;i<2;i++)g.drawImage(vein,256*j,256*i)
 })
 function channel(g,f,P,w,h){
  const {s,t}=f
  const strength=furnace(s+12)
  if(strength<.03)return
  const left=[],right=[]
  for(let u=s+65;u>s+.7;u-=2){
   const p=road(u),b=bed(u)
   const r=min(10,b.w*.85)*step(66,34,u-s)
   const l=P(p,-r,b.y),a=P(p,r,b.y)
   if(l.depth<.86||a.depth<.86)break
   left.push(l);right.unshift(a)
  }
  if(left.length<2)return
  g.save();g.beginPath()
  for(const p of left)g.lineTo(p.x,p.y)
  for(const p of right)g.lineTo(p.x,p.y)
  g.closePath();g.clip()
  const offset=((s*5.44+t*11)%256)
  const fade=g.createLinearGradient(0,-h*.2,0,h*.31)
  fade.addColorStop(0,'#4e241efb');fade.addColorStop(.56,'#5922158a');fade.addColorStop(1,'#70151040')
  g.globalAlpha=strength*.94
  g.drawImage(pool,0,256-offset,768,256,-w*.5,-h*.5,w,h)
  g.fillStyle=fade;g.fillRect(-w*.5,-h*.5,w,h)
  g.restore()
 }
 function falls(g,f,P,w,h,quick){
  const {s,t}=f
  g.save()
  for(let j=vents.length-1;j>=0;j--){
   const v=vents[j],d=v.s-s
   if(d<1||d>134)continue
   const waterfall=P(v.p,v.sign*v.d,v.h),floorP=P(v.p,v.sign*(v.d-2.6),v.foot)
   if(floorP.depth<1||waterfall.depth<1)continue
   const size=v.w*waterfall.k,base=waterfall.y,height=floorP.y-base
   const x=waterfall.x
   if(height<.55||height>h*4||abs(x)>w*.56+size||base>h*.65||floorP.y< -h*.58)continue
   const op=span(3,11,61,118,d)*step(w*.38,w*.11,size)*step(h*1.7,h*.76,height)
   g.globalAlpha=op
   if(!v.tube){
    g.drawImage(ventsImage,x-size*1.12,base,size*2.24,max(height*1.81,h-base))
   }
   g.fillStyle='#52251a';g.fillRect(x-size*.84,base-.14*size,size*1.68,size*.17)
   g.fillStyle='#ffbc50';g.fillRect(x-size*.62,base-.016*size,size*1.24,size*.042)
   const skew=max(-.33,min(.33,(floorP.x-x)/height))
   g.save();g.transform(1,0,skew,1,x,base)
   const drift=(256-(t*136)%256)
   g.drawImage(vein,36,drift*.47,125,125,-size*.5,0,size,height)
   g.globalCompositeOperation='lighter'
   g.globalAlpha=.53*op
   g.drawImage(melt,106,(drift*1.6)%256,96,173,-size*.32,0,size*.74,height)
   g.globalAlpha=.56*op;g.drawImage(glint,-size*1.72,-height*.14,size*3.44,height*1.4)
   g.restore();g.globalCompositeOperation='lighter'
   g.globalAlpha=op*.85;g.drawImage(glint,x+skew*height-size*1.65,floorP.y-size*1.64,size*3.3,size*3.2)
   for(let i=0;i<(quick?18:32);i++){
    const a=fountain(v,t,i)
    const q=P(v.p,a.x,a.y)
    const r=max(.5,q.k*(.025+.104*a.r))
    g.fillStyle=i%3?'#ff8217':'#ffd36e';g.fillRect(q.x,q.y,r*1.2,r*(1+abs(a.u-.5)*5))
   }
   g.globalCompositeOperation='source-over'
  }
  g.restore()
 }
 // Looking straight down into a caldera: each scan strip hits the same
 // horizontal lava plane, so the floor grows continuously as height falls.
 const cauldron=tile(1152,1152,(g,w,h)=>{
  g.fillStyle='#332127';g.fillRect(0,0,w,h)
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   g.save();g.translate(i*232+116,j*232+116)
   g.rotate(PI*.5*((i*3+j)%4));g.drawImage(vein,-117,-117,234,234);g.restore()
  }
  for(let i=0;i<240;i++){
   const k=(i+.5)*2.39,r=32+641*rand(i),size=(.18+rand(i*6))*min(299,23+r*.53)
   g.globalAlpha=.24+rand(i*2+90)*.4
   g.drawImage(smoke,w*.5+cos(k)*r-size*.5,h*.5+sin(k)*r-size*.5,size,size)
  }
  g.globalAlpha=1
  const tint=g.createRadialGradient(576,576,18,576,576,576)
  for(const [a,c] of [[0,'#ffaf3088'],[.17,'#db4f1240'],[.43,'#50171d7d'],[.66,'#4b251cd4'],[.86,'#391c26fc'],[1,'#361d28']])tint.addColorStop(a,c)
  g.fillStyle=tint;g.fillRect(0,0,w,h)
 })
 function basin(g,f,F,w,h,hat,cam){
  const opacity=span(2214,2238,2298,2304,f.s)*step(6,24,hat.rise)
  if(opacity<.001)return
  const u=sin(cam.pitch),v=cos(cam.pitch),dy=max(1,Math.ceil(h/206))
  const D=y=>(cam.y+198)/max(.0001,y/F*v-u)
  const V=(y,d)=>576-3.6*(cam.z+2212-d*(v+y/F*u))
  const wobble=2.8*sin(f.t*1.56)
  g.save()
  const edge=F*u/max(.01,v),top=Math.ceil(max(-h*.51,edge))
  const horizon=g.createLinearGradient(0,edge,0,edge+h*.49)
  horizon.addColorStop(0,'#361d2800');horizon.addColorStop(1,'#361d28')
  g.globalAlpha=opacity
  g.fillStyle=horizon;g.fillRect(-.51*w,top,w*1.02,h*.52-top)
  for(let y=top;y<h*.51;y+=dy){
   const d=D(y),z=V(y,d)+wobble
   if(z>1152||z<0||d>410)continue
   const size=F/d/3.6,x=(19-cam.x)*F/d
   g.globalAlpha=opacity*step(400,245,d)*step(0,8,z)
   const z2=V(y+dy,D(y+dy))+wobble
   const a=max(0,576-(w*.52+x)/size),b=min(1152,576+(w*.52-x)/size)
   g.drawImage(cauldron,a,z2,b-a,max(.75,z-z2),x+(a-576)*size,y,(b-a)*size,dy)
  }
  g.restore()
 }
 return {mountain,channel,falls,basin}
}
