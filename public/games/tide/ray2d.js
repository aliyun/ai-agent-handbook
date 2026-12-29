import {road} from './course.js'
const {abs,min,max,sin,cos,PI,hypot,atan2}=Math
const mix=(a,b,k)=>a+(b-a)*k
function rise(a,b,x){let k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const flights=[91,303,615,1040,1295,1560,1890,2470,2690,2880,3410,3670,3925,4225,4750,5130,5440]
function flock(ctx,f,project,W,H){
 const at=flights.find(v=>v-f.s> -28&&v-f.s<155)
 if(!at)return
 for(let i=7;i>=0;i--){
  const sign=i%2?1:-1,d=at+3.77*i-f.s
  const lift=rise(94-i*2.7,-4,d),span=at>2670&&at<4060?1.9:1
  const k=at+i*3.77+20*lift
  const x=sign*span*(.97+.35*i+3.7*lift)
  const y=1.2+sin(i*37+at)*.74+lift*(2.9+1.7*cos(13*i))+(span-1)*4
  const beat=f.t*(10.54+sin(i*4.65))+i*9.47
  const glide=.37+.63*rise(-.45,.28,cos(.93*f.t+.34*i))
  const pos=project(k,x,y+.095*cos(beat))
  if(!pos||pos.k<.3||pos.k>W*.8)continue
  const size=pos.k*(1.12+.18*cos(32*i))
  if(pos.x< -size*2||pos.x>W+size*2||pos.y< -size*2||pos.y>H+size*2)continue
  ctx.save();ctx.translate(pos.x,pos.y);ctx.scale(sign*size,size);ctx.rotate(.17*sin(f.t+i)-.21)
  ctx.strokeStyle='#374955';ctx.lineWidth=.028
  for(let j of [-1,1]){
   ctx.beginPath();ctx.moveTo(-.06,j*.036);ctx.lineTo(-.64,.14+j*.04);ctx.stroke()
   const wrist=.82*sin(beat)*glide,tip=1.04*sin(beat-1.13)*glide
   const ex=1.23-.19*tip*tip,ey=-.47*wrist-.75*tip
   ctx.save();ctx.scale(j,1)
   ctx.beginPath();ctx.moveTo(0,-.09)
   ctx.quadraticCurveTo(.32,-.22-.29*wrist,.58,-.13-.54*wrist)
   ctx.quadraticCurveTo(.85,-.08-.52*wrist,ex,ey)
   for(let l=0;l<5;l++){
    ctx.lineTo(ex-.17-.056*l,ey+.04*l);ctx.lineTo(ex-.056*l,ey+.04*l+.03)
   }
   ctx.quadraticCurveTo(.58,.14-.56*wrist,0,.06)
   ctx.closePath();ctx.fillStyle=j>0?'#e3e7de':'#fffdf6';ctx.fill()
   ctx.restore()
  }
  ctx.fillStyle='#fffdf2';ctx.beginPath();ctx.ellipse(0,0,.28,.125,-.28,0,2*PI);ctx.fill()
  ctx.strokeStyle='#fffdf2';ctx.lineWidth=.092;ctx.beginPath();ctx.moveTo(.12,-.07);ctx.quadraticCurveTo(.26,-.22,.19,-.26);ctx.quadraticCurveTo(.19,-.34,.35,-.34);ctx.stroke()
  ctx.beginPath();ctx.ellipse(.34,-.34,.1,.068,0,0,2*PI);ctx.fill()
  ctx.fillStyle='#eca537';ctx.beginPath();ctx.moveTo(.4,-.35);ctx.lineTo(.68,-.31);ctx.lineTo(.38,-.29);ctx.fill()
  ctx.restore()
 }
}
// Reconstruct the local perspective basis from four world probes. All ribs,
// gill marks and whiskers then use the same projected geometry as the river.
function perspective(project,s){
 const origin=road(s),next=road(s+24)
 const q=[project(s,0,0),project(s,12,0),project(s,0,12),project(s+24,origin.x-next.x,origin.y-next.y)]
 if(q.some(a=>!a||!a.k))return null
 const a=q.map(p=>[p.x/p.k,p.y/p.k,1/p.k])
 return (x,y,z)=>{
  const i=(x-origin.x)/12,j=(y-origin.y)/12,l=(-z-s)/24,b=1-i-j-l
  const interp=k=>a[0][k]*b+a[1][k]*i+a[2][k]*j+a[3][k]*l
  const k=1/max(.002,interp(2))
  return {x:interp(0)*k,y:interp(1)*k,k}
 }
}
export function ray2d(ctx,f,project,W,H){
 flock(ctx,f,project,W,H)
 const s=f.s,lake=s>4400,d=(lake?4900:3180)-s
 if(d>(lake?155:265)||d<(lake?-23:-54))return
 const world=perspective(project,s+52)
 if(!world)return
 const cross=road(lake?4900:3180),phase=f.t*1.61+(lake?2.04:0)
 const away=rise(6,-115,d)
 let x,y,z,pitch,yaw,bank
 if(lake){
  const arc=rise(146,69,d),sink=1-rise(170,117,d)
  x=cross.x+6+d*(.22+.13*arc)
  y=cross.y-11+arc*32+4.9*sin(PI*rise(112,0,d))+43*away-15*sink+.84*sin(phase)
  z=-4900+.074*d+33*away
  pitch=-.65*sin(arc*PI)-.37*away;yaw=-1.74-.48*away;bank=.25*sin(d*.028)
 }else{
  const near=rise(305,170,d),lead=road(s+42),eye=road(s)
  const approach=rise(193,66,d),track=road(3180+.39*d)
  const along=mix(track.x,eye.x+(lead.x-eye.x)*min(2.5,d/30),.56*(1-approach))
  x=mix(along-.14*d,cross.x-5-.21*d,approach)
  y=mix(eye.y+17+15*sin(d*.042),cross.y+19+4*away+10*rise(0,-54,d),approach)-62*(1-near)+1.22*sin(phase)
  z=-3180-.39*d
  pitch=-.07+.13*sin(d*.035);yaw=.38;bank=.09+.24*sin(d*.022)
 }
 function point(X,Y,Z){
  const a=abs(X)/38,w=rise(.085,.65,a),wave=phase-2.85*a+.059*Z
  Y+=w*a*(10.75*sin(wave)+3.3+1.4*cos(2*wave))
  X*=1-w*a*(.078*sin(wave)**2+.024)
  Z+=w*1.7*cos(wave)*a
  const r=X*cos(bank)-Y*sin(bank),u=Y*cos(bank)+X*sin(bank)
  const q=Z*cos(pitch)+u*sin(pitch)
  return world(x+r*cos(yaw)+q*sin(yaw),y+u*cos(pitch)-Z*sin(pitch),z-r*sin(yaw)+q*cos(yaw))
 }
 function path(list,fill,stroke,width){
  ctx.beginPath();ctx.moveTo(list[0].x,list[0].y)
  for(let j=1;j<list.length-1;j++){
   const p=list[j],next=list[j+1]
   ctx.quadraticCurveTo(p.x,p.y,(p.x+next.x)*.5,(p.y+next.y)*.5)
  }
  const end=list[list.length-1];ctx.lineTo(end.x,end.y)
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 function dot(p,r,c){
  if(p.x< -W||p.x>2*W||p.y< -H||p.y>2*H)return
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(p.x,p.y,max(.27,p.k*r),0,2*PI);ctx.fill()
 }
 ctx.save()
 ctx.lineCap="round";ctx.lineJoin="round"
 ctx.globalAlpha*=rise(lake?155:265,lake?96:105,d)*rise(lake?-17:-54,lake?-4:-35,d)
 if(lake&&d>52){
  const a=world(cross.x-70,cross.y,-4900),b=world(cross.x+70,cross.y,-4900)
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(b.x,-H);ctx.lineTo(a.x,-H);ctx.closePath();ctx.clip()
 }
 const body=point(0,0,0),tail=[point(0,0,-13)]
 for(let i=1;i<=15;i++){
  const z=-13-i*3.6,a=rise(-16,-63,z)
  const p=point(8*a*sin(.083*z+f.t*1.12),a*(3.1*cos(.114*z+f.t*1.4)+3.6),z)
  tail.push(p);path(tail.slice(-2),null,'#173743',max(.4,p.k*(.97-i*.059)))
 }
 const close=lake?1:-1
 for(let sign of [-close,close]){
  const leading=[],trailing=[],band=[]
  for(let i=0;i<=20;i++){
   const a=i/20,X=sign*a*38
   const fz=10.9-20*max(0,(a-.135)/.865)**.84,bz=-18.6+9.5*a**.47-2.35*sin(a*PI)
   leading.push(point(X,0,fz))
   trailing.push(point(X,0,bz))
   band.push(point(X,-.22,mix(fz,bz,.19)))
  }
  const tip=leading[20]
  const grad=ctx.createLinearGradient(body.x,body.y,tip.x,tip.y)
  grad.addColorStop(0,'#b5d5d7');grad.addColorStop(.22,'#9ec8ca');grad.addColorStop(.57,'#4b8694');grad.addColorStop(.93,'#123949');grad.addColorStop(1,'#0c2935')
  path([...leading,...trailing.reverse()],grad,'#284e58',.45)
  ctx.save();ctx.clip()
  path([...leading,...band.reverse()],'#19495e')
  path(leading,null,'#a3e2da',max(.48,body.k*.07))
  for(let i=0;i<86;i++){
   const a=.24+.72*((i*.618)%1)
   const fz=10.9-20*max(0,(a-.135)/.865)**.84,bz=-18.6+9.5*a**.47-2.35*sin(a*PI)
   const p=point(a*38*sign,-.29,mix(fz,bz,i<26?.12+.05*sin(i*.93):.24+.65*((i*.42)%1)))
   dot(p,i<26?.102:.067+.051*sin(i*23),i<26?'#f8eaba':'#c9e4dcad')
  }
  ctx.restore()
 }
 const mantle=ctx.createRadialGradient(body.x,body.y,.1,body.x,body.y,max(1,body.k*16))
 mantle.addColorStop(0,'#a6c7c8');mantle.addColorStop(.63,'#91bfc5d9');mantle.addColorStop(1,'#6b979d4d')
 path([point(-6,0,9),point(0,-2,13),point(6,0,9),point(9,-2,1),point(3,-1,-14),point(0,0,-18),point(-6,-1,-12),point(-9,-2,3),point(-6,0,9)],mantle)
 for(let sign of [-1,1]){
  for(let i=0;i<5;i++){
   const Z=4-i*1.39
   path([point(sign*1.6,-2.7,Z),point(sign*4,-2.4,Z-1.8),point(sign*6,-1.61,Z-.5)],null,'#244e59',max(.4,body.k*.24))
  }
  const o=point(sign*7.3,.5,8.8)
  dot(o,1.12,'#153b47');dot(o,.66,'#fbc871');dot(o,.45,'#072732');dot(point(sign*7.31,.68,9.1),.145,'#fffad8')
  const lip=[point(sign*4.7,0,8),point(sign*4,-2.5,13),point(sign*6.5,-1,17)]
  path([point(sign*3.3,1,7),point(sign*2.4,-2.6,13),point(sign*6.5,-.57,17),point(sign*7.2,-1.5,17),point(sign*5.4,-2,13),point(sign*5.9,1,7)],'#235364','#79b2b6',body.k*.17)
  path(lip,null,'#98c7c7',body.k*.32)
 }
 ctx.restore()
}
