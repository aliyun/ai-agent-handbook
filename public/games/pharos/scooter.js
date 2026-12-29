import {road} from './course.js'
import {step} from '../ridge/route.js'
const {cos,sin,min,max,PI}=Math
function pane(w,h,fn){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv
}
export function cockpit(canvas,assets){
 const c=canvas.getContext('2d')
 const fleck=pane(48,48,g=>{
  const v=g.createRadialGradient(24,24,2,24,24,23)
  v.addColorStop(0,'#dffbff00');v.addColorStop(.71,'#dff6ff0d');v.addColorStop(.87,'#b6f5ffc4');v.addColorStop(1,'#78cce900')
  g.fillStyle=v;g.fillRect(0,0,48,48);g.beginPath();g.arc(24,24,19,3.77,4.68);g.strokeStyle='#e9ffff';g.lineWidth=2.5;g.stroke()
 })
 const shafts=pane(940,510,(g,w,h)=>{
  for(let i=0;i<52;i++){
   const x=w*(.21+.32*cos(i*1.77)+.19*sin(i*.45)),width=4+33*(cos(i*19)**2)
   const grad=g.createLinearGradient(x,0,x+70,h)
   grad.addColorStop(0,'#b3f6ff22');grad.addColorStop(.49,'#82fcff0e');grad.addColorStop(1,'#27ebff00')
   g.fillStyle=grad;g.beginPath();g.moveTo(x,0);g.lineTo(x+width,0);g.lineTo(1.39*x+82+width*1.99,h);g.lineTo(1.39*x+82,h);g.fill()
  }
 })
 const seeds=Array.from({length:132},(_,i)=>[cos(39.5*i)*.5+.5,(i*.618)%1,.15+.85*sin(i*1.34)**2])
 return (f,fx,lite=false)=>{
  const W=canvas.width,H=canvas.height,{s,t,steer,jump,boost}=f
  const {blast,shake,abyss,look,inside,surge,blaze,pulse,duck,dark}=fx
  const bend=road(s).bank,velocity=step(23,54,f.speed)
  c.clearRect(0,0,W,H)
  c.save()
  if(inside<.999){
   c.globalCompositeOperation='screen'
   c.globalAlpha=.54*max(0,1-abyss*.76-inside-dark*.54)
   c.drawImage(shafts,W*(.069*cos(t*.61)-.074-.062*steer-.18*bend),-H*.095,1.19*W,1.12*H)
  }
  c.restore()
  const jolt=.017*shake+.006*cos(t*11.4)
  c.save()
  c.translate(.5*W-.028*W*steer,H*(1.105+jolt+.031*duck+.036*look+.014*surge+.014*boost-.041*jump+.009*sin(t*3.86)))
  c.rotate(-.064*steer+.011*cos(s*.097)+.018*shake-.043*fx.plunge+.25*bend+.023*fx.rise)
  const w=max(1.055*W,min(1.75*W,H*1.87)),h=min(w/3,H*.446)
  c.drawImage(assets.scooter,-w*.5,-h,w,h)
  c.restore()
  if(inside+abyss+dark>.02){
   c.fillStyle='rgba(0,14,34,'+(.16*inside+.176*abyss+.061*dark)+')'
   c.fillRect(0,0,W,H)
  }
  const cx=W*(.5+steer*.043-.21*bend),cy=H*(.48+jump*.056+.041*fx.plunge-.04*fx.rise)
  c.strokeStyle='#a8f0fd';c.lineWidth=1.1
  for(let i=0;i<(lite?70:132);i++){
   const [u,v,b]=seeds[i],l=(u+.016*s)%1,k=.026+.68*l*l,A=2*PI*v
   const x=cos(A)*k*W,y=sin(A)*k*H-.04*l*H
   c.globalAlpha=l*(.21+.53*b)*(1-.59*look)
   if(i%7===0||i%3===0&&surge>.55){
    const r=(.0012+.019*l*l*l*b)*H
    c.drawImage(fleck,cx+x-r,cy+y-r,r*2,r*2)
   }else{
    const r=(.006+.035*boost+.024*surge+.016*blast+.037*velocity*l*l)*b
    c.beginPath();c.moveTo(cx+x,cy+y);c.lineTo(cx+x*(1+r),cy+y*(1+r));c.stroke()
   }
  }
  c.globalAlpha=1
  if(blast>.01||blaze>.01||pulse>.02){
   const g=c.createRadialGradient(cx,cy,0,cx,cy,.92*H)
   g.addColorStop(0,blaze?'#fff9baa8':blast?'#e3e2c467':'#76faf424');g.addColorStop(1,blaze?'#ffbc330a':'#86d3ca00')
   c.fillStyle=g;c.globalAlpha=max(blast,blaze*.87,pulse*.59);c.fillRect(0,0,W,H);c.globalAlpha=1
  }
 }
}
