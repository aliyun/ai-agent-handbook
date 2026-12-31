import {pose,span,smooth} from './course.js'
import {random} from './district.js'
const {PI,sin,cos,abs,max,min}=Math
export function cockpit(canvas,{arms}){
 const g=canvas.getContext('2d'),r=random(53)
 const drops=Array.from({length:410},()=>[r()-.5,r()-.5,r(),r()])
 return (f,fx,lite)=>{
  const {t,s,boost,jump,steer,pace}=f,w=canvas.width,h=canvas.height
  const exposure=fx.rain,ratio=w/h,glide=pose(f)
  g.clearRect(0,0,w,h)
  const sx=w*(.5-glide.yaw*.085-steer*.085),sy=h*(.53+glide.pitch*.16)
  const fog=g.createRadialGradient(w*.5,h*.5,h*.2,w*.5,h*.5,.61*max(w,h))
  fog.addColorStop(0,'#04142600');fog.addColorStop(1,'#010817a9')
  g.fillStyle=fog;g.fillRect(0,0,w,h)
  g.strokeStyle='rgba(200,230,252,'+(.12+.23*exposure)+')'
  g.lineWidth=max(.65,.00073*h);g.beginPath()
  for(let i=0,n=(lite?135:390)*exposure;i<n;i++){
   const [a,b,k,seed]=drops[i],d=(k+s*.049)%1
   const x=a*w*1.6,y=b*h*1.6,z=.59+.91*d*d
   const len=(.006+.04*seed)*(.24+d)*(.7+pace*.35+boost*.24)
   g.moveTo(sx+x*z,sy+y*z);g.lineTo(sx+x*(z+len)-4,sy+y*(z+len)+len*h*.38)
  }
  g.stroke()
  // Shoulder pivots follow banking and pressure. Leave the centre clear for gates.
  const scale=min(w*.56,h*.84),rw=scale*.90,rh=scale*1.016
  for(let j of [-1,1]){
   g.save()
   const y=h*(1.11+.051*boost-.06*jump-.082*j*steer+.009*sin(4*t+j)+.004*sin(27*t))
   g.translate(w*(.5+j*.49),y)
   g.rotate(.053*steer+j*(-.12+.046*boost-.078*jump+.019*sin(3*t+j)))
   g.drawImage(arms,j<0?0:arms.width/2,0,arms.width/2,arms.height,j<0?-rw*.25:-rw*.75,-rh*.68,rw,rh*.91)
   g.restore()
  }
  const mist=span(2060,2100,2116,2160,s)+span(4760,4845,4894,4990,s)
  for(let i=0;i<min(62,16+34*exposure+12*mist);i++){
   let [a,b,k,p]=drops[i]
   if(abs(a)<.19&&abs(b)<.23)continue
   const age=(k+t*(.39+p*.22))%1,y=(.5+b+.12*age*age)*h,x=(.5+a+age*.03*steer)*w
   const d=(.0014+.0035*p)*h
   g.globalAlpha=Math.sin(age*PI)*(.18*exposure+.3*mist)
   g.fillStyle='#001726';g.beginPath();g.ellipse(x,y,d,d*1.33,.4,0,PI*2);g.fill()
   g.strokeStyle='#d8f8ff';g.lineWidth=max(1,d*.39);g.beginPath();g.arc(x,y,d,2.88,4.92);g.stroke()
  }
  g.globalAlpha=1
  if(mist>0||fx.flash>0){
   g.fillStyle='rgba(209,239,250,'+(.16*mist+.10*fx.flash)+')';g.fillRect(0,0,w,h)
  }
 }
}
