import {effect} from './course.js'
import {cockpit} from './bike.js'
import {realtime} from './world.js'
import {lightweight} from './lite.js'
const {min,max}=Math
const handheld=matchMedia('(pointer:coarse)').matches
export async function textures(){
 const assets={}
 await Promise.all(['sky','dusk','wing','grass','gravel','skin','paving','pine','island','tower','whale','wisp','wood','metal','stone','rock'].map(async key=>{
  const im=new Image();im.src=new URL((['wood','metal','stone'].includes(key)?'../solar/':key==='rock'?'../tide/':'')+key+'.webp',import.meta.url)
  await im.decode();assets[key]=im
 }))
 return assets
}
export async function skyDisplay(images,medal,preferred){
 const assets=await textures()
 let scene=document.getElementById('scene'),engine,ready=true,lite=false,last=null,stats=null
 const hands=document.createElement('canvas')
 hands.className='wingsuit'
 hands.style.cssText='position:absolute;inset:0;pointer-events:none;background:transparent'
 scene.after(hands)
 const paint=cockpit(hands,assets)
 document.body.classList.add('in-whale')

 let start=0,count=0,quality=1,slow=0,fast=0,needsSize=false,adapt=true,poor=0
 function resize(){
  const w=max(1,innerWidth),h=max(1,innerHeight)
  const limit=min(devicePixelRatio||1,(lite?1190:handheld?1290:1960)/max(w,h),Math.sqrt((lite?752000:handheld?995000:2020000)/(w*h)))
  const scale=max(min(limit,(lite?680:875)/max(w,h)),limit*quality)
  const cw=max(1,Math.round(w*scale)),ch=max(1,Math.round(h*scale))
  const pw=min(lite?1120:1690,max(w,h)*(devicePixelRatio||1))/max(1,w,h);if(hands.width!==Math.round(w*pw)||hands.height!==Math.round(h*pw)){hands.width=Math.round(w*pw);hands.height=Math.round(h*pw)}
  if(cw!==scene.width||ch!==scene.height){
   if(engine?.size)engine.size(cw,ch)
   else {scene.width=cw;scene.height=ch}
  }
 }
 function reset(){count=slow=fast=poor=0;start=performance.now()}
 function render(f){
  const fx=effect(f.s)
  last=f;engine.draw(f,fx)
  paint(f,fx,lite)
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
  dispose(){ready=false;engine?.dispose();hands.remove()}}
}
