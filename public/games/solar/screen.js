import {furnace} from './basalt.js'
import {coaster,road,enclosure} from './course.js'
import {response} from './incidents.js'
import {impactOverlay} from './weather.js'
import {lightweight} from './dunes.js'
import {realtime} from './world.js'
const W=1254,H=621,TAU=Math.PI*2,{sin,min,max}=Math
function tile(w,h,paint){
 const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d',{willReadFrequently:true}));return c
}
function path(c,p,close=true){
 c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(close)c.closePath()
}
const poses=[
 [829,497,0,0,0],[828,498,1,0,0],[857,501,30,5,1],[836,499,7,3,1]
]
function cut(image,stage){
 const [x,y,dx,dy]=poses[stage]
 const rb=stage===2?27:stage===3?9:0
 const hands=[0,535,76,504,93,475,123,450,153,423,182,416,214,410,236,407,259,415,283,421,296,437,294,458,920+rb,458+dy,926+rb,436,940+rb,421,972+rb,415,1006+rb,409,1035+rb,417,1077+rb,446,1104+rb,477,1135+rb,502,W,554,W,H,0,H]
 // Glove silhouette, cast-iron nose and lower grab rail.
 const cart=tile(W,H-368,c=>{
   c.translate(0,-368)
   c.save();path(c,hands);c.clip();c.drawImage(image,0,0,W,H);c.restore()
   c.globalCompositeOperation='destination-out'
   path(c,[302,502+dy,788+dx,502+dy,788+dx,528+dy,539+dx,528+dy,445+dx,535+dy,279+dx,544+dy,243+dx,551+dy,285+dx,526+dy]);c.fill()
   path(c,[880+dx,502+dy,901+rb,502+dy,924+rb,532+dy,949+rb,550+dy,882+dx,540+dy]);c.fill()
   c.globalCompositeOperation='source-over'
   const top=x+17; c.beginPath();c.arc(top,y-94,16,0,TAU);c.moveTo(top-7,y-93);c.lineTo(top+7,y-93);c.lineTo(x+7,y+3);c.lineTo(x-7,y+3);c.closePath();c.clip();c.drawImage(image,0,0,W,H)
 })
 return cart
}

// A transparent close-up of the hands and control bar sits on the lens.
// The entire view through the bar, including between the fingers and cart, is live.
export async function solarDisplay(images,medal,preferred){
 const assets={hero:images[0]}
 await Promise.all(['rock','metal','wood','stone','sky'].map(async key=>{
  const im=new Image();im.src=new URL(key+'.webp',import.meta.url)
  await im.decode();assets[key]=im
 }))
 let scene=document.getElementById('scene'),engine,ready=true,lite=false,last=null,stats=null
 const hands=document.createElement('canvas')
 hands.className='driver';hands.width=W;hands.height=253
 hands.style.cssText='position:absolute;width:113%;left:-6.5%;height:min(42vh,26vw);top:auto;bottom:-3.2vh;pointer-events:none;background:transparent;transform-origin:50% 80%;will-change:transform'
 scene.after(hands)
 const effects=impactOverlay(hands)
 // A source-atop mask keeps the moving reflected light on the grips and iron,
 // not on the lens. Cache only a handful of material response states.
 const original=cut(assets.hero,0),base=hands.getContext('2d')
 const bounce=base.createLinearGradient(0,0,0,253)
 bounce.addColorStop(0,'#ff8b43');bounce.addColorStop(.43,'#ff6317')
 bounce.addColorStop(.64,'#f64c025a');bounce.addColorStop(1,'#ff410800')
 let lastHeat=-1

 document.body.classList.add('in-sun')
 let start=0,count=0,quality=1,slow=0,fast=0,needsSize=false,adapt=true,poor=0
 function resize(){
  const w=max(1,innerWidth),h=max(1,innerHeight)
  const limit=min(devicePixelRatio||1,(lite?1070:1980)/max(w,h),Math.sqrt((lite?632000:2020000)/(w*h)))
  const scale=max(min(limit,(lite?680:875)/max(w,h)),limit*quality)
  const cw=max(1,Math.round(w*scale)),ch=max(1,Math.round(h*scale))
  if(cw!==scene.width||ch!==scene.height){
   if(engine?.size)engine.size(cw,ch)
   else {scene.width=cw;scene.height=ch}
  }
 }
 function reset(){count=slow=fast=poor=0;start=performance.now()}
 function render(f){
  last=f;engine.draw(f)
  const p=road(f.s),hat=coaster(f.s)
  const {air,thump,shake,duck,gust,weather,flash}=response(f.s)
  const velocity=Math.max(0,min(1,(f.speed-17)/38))
  const load=(1-air)*(1-f.jump*.79)
  const rough=(.49+.37*velocity+.12*sin(f.s*.027)+.29*weather)*load
  const scrape=min(1,Math.abs(f.steer*.48-p.bank*3.15)+velocity*.13)*load
  effects(f,lite,scrape,p.bank,velocity)
  const hue=Math.round(min(1,furnace(f.s)*(1-.89*Math.min(1,hat.rise/91))*(.69+.16*sin(9*f.t)+.1*sin(14*f.t))+.21*scrape+.36*flash)*13)
  if(hue!==lastHeat){
   base.clearRect(0,0,W,H-368)
   base.drawImage(original,0,0)
   if(hue){
    base.save();base.globalCompositeOperation='source-atop';base.globalAlpha=hue*.034
    base.fillStyle=bounce;base.fillRect(0,0,W,H-368);base.restore()
   }
   lastHeat=hue
  }
  const j=(sin(.44*f.s)*.14+sin(f.s*1.17)*.096+.133*sin(f.s*5.236)*scrape)*rough+.91*shake+2.04*thump
  const x=-f.x*4.05+f.steer*.76+shake*.52+.54*gust
  const y=.93+1.5*hat.g+1.28*sin(hat.pitch)+sin(.124*f.s)*.33+j+.68*f.jump+.81*f.boost-2.62*air+duck*.88
  const r=-p.bank*(7.3+velocity*3.5)+1.23*f.steer+.12*sin(.29*f.s)+1.65*shake+.96*gust
  hands.style.transform=`translate3d(${x.toFixed(2)}%,${y.toFixed(2)}vh,0) rotate(${r.toFixed(2)}deg)`
  const dark=Math.round(10*enclosure(f.s)+5*weather-2*flash)
  if(hands.dataset.d!==String(dark)){
   hands.dataset.d=dark;hands.style.filter=dark?'brightness('+(1-.032*dark)+') saturate(1.35)':'none'
  }
 }
 function replace(){
  const c=document.createElement('canvas');c.id='scene';scene.replaceWith(c);scene=c
 }
 function change(mode,manual=true){
  if(manual)adapt=false
  if(engine){engine.dispose();engine=null;replace()}
  lite=mode;quality=1;stats=null
  if(!lite&&ready){
   try{
    const gl=scene.getContext('webgl2',{antialias:navigator.hardwareConcurrency>=6,alpha:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:adapt})
    const info=gl?.getExtension('WEBGL_debug_renderer_info')
    // Skip a software-only GL driver on automatic startup. Never persist device details.
    if(adapt&&info&&/SwiftShader|llvmpipe|software rasterizer|Microsoft Basic Render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))){
     gl.getExtension('WEBGL_lose_context')?.loseContext();replace()
    }else if(gl){
     engine=realtime(scene,assets,medal,gl)
     scene.addEventListener('webglcontextlost',e=>{
      if(e.currentTarget!==scene||!ready)return
      e.preventDefault();ready=false;change(true)
     })
    }else if(!adapt)ready=false
   }catch(e){console.error(e);ready=false;replace()}
  }
  if(!engine){lite=true;engine=lightweight(scene,assets,medal)}
  resize()
  if(last)render(last)
  reset()
 }
 function draw(f){
  if(needsSize){resize();needsSize=false}
  try{render(f)}catch(err){
   if(lite)throw err
   console.error(err);ready=false;change(true)
  }
  const now=performance.now(),span=now-start
  count++
  if(span>1130){
   const fps=1000*count/span
   stats={count:Math.round(fps),width:scene.width,height:scene.height}
   slow=fps<39?slow+1:0;fast=fps>56?fast+1:0
   poor=fps<18?poor+1:0
   if(adapt&&!lite&&(poor>=3||fps<5&&poor>=2)){change(true,false);return}
   if(slow>0&&quality>.49){quality=max(.48,quality*(fps<23?.71:.86));needsSize=true}
   else if(fast>=4&&quality<1){quality=min(1,quality+.06);fast=0;needsSize=true}
   count=0;start=now
  }
 }
 change(preferred,false)
 return {draw,reset,resize,change,get lite(){return lite},get can3D(){return ready},get stats(){return stats},
  dispose(){ready=false;engine?.dispose();effects.dispose();hands.remove()}}
}
