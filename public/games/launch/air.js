// Fine particles and an optically soft edge sit in front of the moving rig.
// Rain falls, snow tumbles in a crosswind, cinders rise from the canyon.
const {sin,cos,PI,min,max}=Math
const fract=n=>n-Math.floor(n)
export function weather(canvas,id){
 const g=canvas.getContext('2d')
 let seed=645*id
 const rand=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296
 const rain=id===1,snow=id===2,ash=id===3,spray=id===4
 const paths=Array.from({length:[0,364,328,158,116,92][id]},()=>[rand(),rand(),rand(),rand(),rand()])
 function glow(x,y,r,color,a){
  const flare=g.createRadialGradient(x,y,0,x,y,r)
  flare.addColorStop(0,color+a);flare.addColorStop(.24,color+'21');flare.addColorStop(1,color+'00')
  g.fillStyle=flare;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function wake(t,w,h,open,rise,push){
  const center=w*(.5+.078*min(1,1.6*h/w)*(1-rise))
  g.lineCap='round';g.lineWidth=h*.002
  for(let j=0;j<130;j++){
   const side=j%2===0?-1:1
   const tt=fract(j*.7324+t*(.75+.25*cos(877*j)))
   const speed=(.82+.18*sin(j*77))
   const x=center+h*side*(.16+(.2+tt*.6)*speed)
   const y=h*(.673+.294*tt-.09*sin(PI*tt)+.064*sin(j*54+tt)+push*.25)
   g.globalAlpha=open*(1-push)*sin(PI*tt)*.65
   g.strokeStyle='#dffefa'
   g.beginPath();g.moveTo(x,y);g.lineTo(x+side*(.004+.02*tt)*h,y+tt*h*.022)
   g.stroke()
  }
 }
 return (t,{open,rise,bend,push})=>{
  const {width:w,height:h}=canvas
  g.clearRect(0,0,w,h)
  g.globalAlpha=1
  if(spray)wake(t,w,h,open,rise,push)
  g.globalCompositeOperation='screen'
  const k=h/700
  for(const [x,y,z,a,b] of paths){
   const d=.12+.88*z*z
   let u=x,v=y
   if(rain){v+=t*(.64+1.34*d);u+=t*(.097+.126*d)}
   else if(snow){v+=t*(.19+.22*d)+sin(t*2+15*b)*.035;u+=t*(.12+.26*d)+.05*sin(t*3+12*y)}
   else if(ash){v-=t*(.1+.21*d);u+=t*d*.062+.022*sin(2*t+5*a)}
   else if(spray){u-=.05*t*d;v-=.14*t*d}
   else{u+=t*.106*d+.03*sin(2*t+a*10);v-=t*(.017+d*.046)}
   const px=(fract(u)-.5)*(w+44),py=(fract(v)-.5)*(h+180)
   const dx=px*(1+push*d*2),dy=py*(1+push*d*2)
   const X=w/2+dx,Y=h/2+dy
   const opacity=(.19+.72*a)*(.75+.25*sin(2.21*t+54*b))
   const rad=k*(.8+1.84*z*z)
   g.globalAlpha=opacity*(rain?.42:snow?.88:ash?.94:.49)
   const col=ash?(z>.3?'#ff741c':'#ffc470'):rain?'#c4e9ff':snow?'#f4faff':'#fff7d7'
   g.strokeStyle=col;g.fillStyle=col
   if(rain||push>.06){
    const l=rain?k*(5+d*28):0
    g.lineWidth=rain?max(.52,rad*.49):rad
    g.beginPath();g.moveTo(X,Y)
    g.lineTo(X+.142*l+push*.09*dx,Y+l+push*.09*dy);g.stroke()
   }else{
    g.beginPath();g.arc(X,Y,rad,0,PI*2);g.fill()
    if((ash||z>.94)&&a>.45)glow(X,Y,rad*5,col,'99')
   }
  }
  g.globalAlpha=1
  if(rain){
   glow(w*.19,h*.3,h*.61,'#538dda','46')
   const flash=Math.pow(max(0,1-Math.abs(t-2.89)*7),2)
   if(flash){g.fillStyle='rgba(200,225,255,'+(.12*flash)+')';g.fillRect(0,0,w,h)}
  }else{
   glow(w*(.074+.029*rise),h*(spray?.13:.36),h*(.63+.15*open),spray?'#dffff0':'#ffb05d',ash?'79':'63')
  }
  g.globalCompositeOperation='source-over'
  const shade=g.createRadialGradient(w*.5,h*.475,.16*h,w*.5,h*.475,.62*max(w,h))
  shade.addColorStop(0,'#04101e00');shade.addColorStop(.6,'#05091a12');shade.addColorStop(1,'#04081897')
  g.fillStyle=shade;g.fillRect(0,0,w,h)
 }
}
