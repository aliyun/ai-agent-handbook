// Both renderers visit the same group of turtles in metre coordinates.
import {step,span} from '../ridge/route.js'
import {road} from './course.js'
import {turtle} from './chelonia.js'
const {sin,cos,PI,max,min}=Math
export function convoy(f,emit){
 const {s,t}=f
 if(s<2650||s>=3840)return
 const swim=(i,z,x,y,k,yaw,pitch,roll,side=false)=>{
   if(z-s< -64||z-s>338)return
   const p=road(z)
   emit(i,p.x+x,p.y+y,z,k,yaw,pitch,roll,side)
 }
 const u=step(2870,3340,s)
 // The first adult passes high over the diver in a long, shallow arc.
 if(s<3360){
  const z=3235+(3235-s)*.16
  swim(0,z,35-52*u,17+15*step(3140,3240,s)+sin(.8*t),2.54,-.23-.21*u,.06-.18*u,.085*cos(.7*t))
 }
 // A second turtle crosses the trench in profile and turns into the current.
 const v=step(3220,3690,s)
 if(s>3070)swim(1,3513+v*120,66-100*v,14+4*v+11*step(3550,3630,s)+2*cos(t*.71),1.96,-1.85-.36*v,-.1,.27*sin(4*v),true)
 for(let i=0;i<4;i++){
  const fwd=step(2650,3030,s),d=44+i*8+7*sin(t*.48+i*1.55)
  const z=s+d+92*(1-fwd)+262*step(3555+i*19,3840,s)
  const x=14*sin(.011*(s-2800)+i*1.3)+3*cos(i*5+t*.65)+40*(1-fwd)
  const y=6+i*1.6+1.4*sin(t*1.6+i)+6*span(3060,3170,3260,3350,s)
  swim(i+2,z,x,y,.225+.025*i,PI-.57*cos(.011*(s-2800)+i*1.3),.1+.06*cos(i+t),.16*sin(t+i),true)
 }
}
export function pod(T,scene,maps){
 const elder=turtle(T,maps),next=turtle(T,maps),young=turtle(T,maps)
 const school=[elder.root,next.root,young.root,...[1,2,3].map(()=>young.root.clone())]
 for(const root of school){root.visible=false;scene.add(root)}
 const place=(i,x,y,z,k,yaw,pitch,roll)=>{
  const root=school[i];root.visible=true;root.position.set(x,y,-z)
  root.scale.setScalar(k);root.rotation.set(pitch,yaw,roll,'YXZ')
 }
 const mirror=(a,b)=>{for(let i=0;i<a.children.length;i++){
   const u=a.children[i],v=b.children[i]
   v.position.copy(u.position);v.quaternion.copy(u.quaternion)
   if(u.children.length)mirror(u,v)
 }}
 return f=>{
  for(const root of school)root.visible=false
  convoy(f,place)
  if(elder.root.visible)elder.swim(f.t*.98,1.3)
  if(next.root.visible)next.swim(f.t,3.9)
  if(school.slice(2).some(o=>o.visible)){
   young.swim(f.t*2.53,.4)
   for(let i=3;i<6;i++)if(school[i].visible)mirror(young.root,school[i])
  }
 }
}
export function podLite(g,assets){
 const items=[]
 return (f,point,cam)=>{
  items.length=0
  convoy(f,(i,x,y,z,k,yaw,pitch,roll,side)=>{
   const p=point(x,y,z),d=z-f.s
   if(!p||d<6)return
   const size=p.r*k*512/13
   const opacity=step(275,48,d)*step(7,31,d)
   if(!opacity||p.x+size<0||p.x-size>g.canvas.width||p.y+size<0)return
   items.push({i,p,d,size,roll,side,opacity})
  })
  items.sort((a,b)=>b.d-a.d)
  for(const {i,p,size,roll,side,opacity} of items){
   const frame=(f.t*(i<2?1.37:3.3)+i*2)%8
   g.save();g.translate(p.x,p.y);g.rotate(cam.roll-roll)
   if(i>1&&i%2)g.scale(-1,1)
   const paint=(j,alpha)=>{
     g.globalAlpha=alpha*opacity
     g.drawImage(assets[side?'turtle-side':'turtle-front'],j%4*512,Math.floor(j/4)*384,512,384,-size*.5,-size*.375,size,size*.75)
   }
   const a=Math.floor(frame),k=frame-a
   if(i<2){paint(a,1-k*k);paint((a+1)%8,k)}else paint(a,1)
   g.restore()
  }
 }
}
