import * as T from '../ridge/three.module.min.js'
import {makeShot, ease} from './shot.js'
import {makeCpu} from './cpu.js'
import {createFoley} from './foley.js'
import {weather} from './air.js'

const duration=4.9
const names=[null,['霓湾夜航','Neon Bay'],['昆仑雪脊','Kunlun Ridge'],['赤沙日轮','The Sun Engine'],['逆流天河','The Rising River'],['云上鲸城','City of the Sky Whale']]
const notes=[null,['离开天台，跟上末班列车','Leave the roof and catch the last train'],['沿蓝旗滑向金殿','Follow the blue flags to the temple'],['越过熔河，穿过日轮','Cross the lava and ride through the dial'],['顺流而下，冲过石门','Ride the rapids through the stone gate'],['借上升气流追上巨鲸','Ride the updraft to the sky whale']]
const hues=['','#9de7ff','#ffd59a','#ffc269','#a2efcf','#ffdf98']
const css=`
:host{position:fixed;inset:0;z-index:9010;display:block;background:#08131d;color:white;overflow:hidden;font:600 16px/1.4 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;user-select:none;touch-action:manipulation;color-scheme:dark}
*{box-sizing:border-box}
#frame,#silk,canvas,#mist,#land{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#frame{opacity:0;overflow:hidden}
#land{object-fit:cover;transform:translateZ(0);overflow:hidden}
#silk{background:linear-gradient(180deg,#010a1761,transparent 21%,transparent 65%,#020b1778 95%,#020814a3)}
#mist{opacity:0;background:linear-gradient(175deg,var(--hue),#e2e6d7);mix-blend-mode:screen}
#head,#bar,#tip,#skip{position:absolute;display:flex;align-items:center}
#head,#bar,#tip{pointer-events:none}
#head,#tip,#bar{left:max(env(safe-area-inset-left),4.1vw)}
#head{top:max(env(safe-area-inset-top),5.3vh);gap:14px;line-height:1.1;text-shadow:0 2px 12px #031226da}
#head b{font-size:clamp(21px,2vw,35px);font-weight:680;letter-spacing:.08em}
#head i{font:650 clamp(17px,1.47vw,25px)/1.15 ui-monospace,monospace;letter-spacing:.035em;color:var(--hue);border-right:1px solid #ffffff82;padding-right:14px}
#bar{top:calc(max(env(safe-area-inset-top),5.3vh) + clamp(36px,3.4vw,54px));background:#e2eeff4a;height:2px;width:clamp(132px,12.7vw,222px)}
#bar span{width:100%;height:100%;background:var(--hue);transform-origin:left}
#tip,#skip{bottom:max(4.7vh,env(safe-area-inset-bottom),18px);min-height:44px}
#tip{font-size:clamp(15px,1.24vw,23px);letter-spacing:.065em;gap:10px;text-shadow:0 2px 8px #040811,0 0 12px #122130}
#tip svg{color:var(--hue);width:25px;height:25px}
#skip{right:max(4.1vw,env(safe-area-inset-right));border-radius:25px;padding:9px 18px 9px 12px;cursor:pointer;color:#fff;background:#06112075;border:1px solid #f5faff68;font:600 clamp(14px,1.13vw,21px)/1.3 system-ui,sans-serif;gap:10px;backdrop-filter:blur(6px)}
#skip:focus-visible{outline:2px solid var(--hue);outline-offset:4px}
#skip:hover{background:#061120bb}
#skip kbd{font:600 13px/1.45 system-ui;letter-spacing:.08em;border-radius:5px;border:1px solid #ffffff9c;padding:1px 7px}
#skip svg{display:none}
@media(pointer:coarse),(max-width:640px){#skip{padding-left:14px;gap:5px}#skip kbd{display:none}#skip svg{display:block}}
@media(max-width:610px){#tip{font-size:14px;letter-spacing:.02em;max-width:59vw;line-height:1.6}#tip svg{display:none}#head{top:max(24px,5.8vh)}#bar{top:calc(max(24px,5.8vh) + 37px)}}
`

function screenFor(canvas,id){
 let gl=null,renderer
 try{
  gl=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true,powerPreference:'high-performance'})
  const debug=gl?.getExtension('WEBGL_debug_renderer_info')
  const software=debug&&/SwiftShader|llvmpipe|software rasterizer|Microsoft Basic Render/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  if(gl&&!software)renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 }catch{}
 if(renderer){
  renderer.setClearColor(0,0)
  return {lite:false,size:(w,h)=>renderer.setSize(w,h,false),draw:(s,c)=>renderer.render(s,c),dispose(){renderer.dispose();renderer.forceContextLoss()}}
 }
 if(gl){
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  const c=document.createElement('canvas');canvas.replaceWith(c);canvas=c
 }
 const renderer2D=makeCpu(canvas,id)
 return {...renderer2D,lite:true,size(w,h){canvas.width=w;canvas.height=h}}
}

export function launch(id,{en=false,quiet=false,ready,signal}){
 if(signal.aborted)return Promise.resolve()
 const box=document.createElement('aside'),dom=box.attachShadow({mode:'open'})
 box.id='prologue'
 box.setAttribute('aria-label',en?'Opening sequence':'出发动画')
 box.style.setProperty('--hue',hues[id])
 const i=Number(en)
 dom.innerHTML=`<style>${css}</style>
  <div id="frame"><img alt="" id="land" decoding="async"><canvas id="3d"></canvas><canvas id="air"></canvas><div id="mist"></div><div id="silk"></div>
  <div id="head"><i>0${id}</i><b>${names[id][i]}</b></div><div id="bar"><span></span></div>
  <div id="tip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.4"/><path d="m16.7 7.3-2.9 6.5-6.5 2.9 2.9-6.5z" fill="currentColor" stroke="none"/></svg>${notes[id][i]}</div></div>
  <button id="skip" aria-label="${en?'Skip opening':'跳过开场'}"><kbd>${en?'SPACE':'空格'}</kbd><svg aria-hidden="true" width="19" height="18" viewBox="0 0 20 18" fill="currentColor"><path d="m3 3 9 6-9 6zM13 3h2v12h-2z"/></svg><span>${en?'Skip':'跳过'}</span></button>`
 const el=x=>dom.getElementById(x)
 const image=el('land'),frame=el('frame'),air=el('air'),mist=el('mist')
 const bar=dom.querySelector('#bar span'),skip=el('skip'),tip=el('tip')
 const tickWeather=weather(air,id)
 image.src=new URL(id+'.webp',import.meta.url).href
 document.body.append(box)
 let renderer,shot,fx,done,t0=null,request=0,t=0,started=false,skipping=false,closed=false,hasFrame=false
 let w=0,h=0,oldFocus=document.activeElement
 const finish=new Promise(resolve=>{done=resolve})
 const clean=()=>{
  if(closed)return
  closed=true
  cancelAnimationFrame(request);fx?.stop()
  signal.removeEventListener('abort',clean)
  document.removeEventListener('visibilitychange',visibility)
  removeEventListener('keydown',key,true)
  removeEventListener('pagehide',clean)
  box.remove()
  if(oldFocus?.isConnected)oldFocus.focus({preventScroll:true})
  done()
  try{shot?.dispose();renderer?.dispose()}catch{}
 }
 function next(){
  if(closed||skipping)return
  skipping=true;fx?.stop();skip.disabled=true
  if(hasFrame){clean();return}
  skip.hidden=true;skip.style.display='none'
  tip.textContent=en?'Preparing the route…':'正在准备路线…'
  // The underlying loader remains visible when a player skips very early.
  if(!started){box.style.visibility='hidden';document.getElementById('wait').hidden=false}
 }
 function key(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(['Space','Escape','Enter'].includes(e.code)&&!e.repeat)next()
  if(e.code!=='Tab'){e.stopImmediatePropagation();e.preventDefault()}
 }
 function visibility(){
  t0=null
  if(document.hidden){fx?.stop();fx=null}
  else if(started&&!closed&&!skipping&&!quiet&&t<duration)fx=createFoley(id)
 }
 signal.addEventListener('abort',clean,{once:true})
 addEventListener('keydown',key,true)
 addEventListener('pagehide',clean,{once:true})
 document.addEventListener('visibilitychange',visibility)
 skip.onclick=next
 skip.focus({preventScroll:true})
 ready.then(ok=>{
  hasFrame=ok
  if(!ok||skipping)clean()
 })
 function run(now){
  if(closed||skipping)return
  try{
   if(document.hidden){t0=null;request=requestAnimationFrame(run);return}
   if(t0===null)t0=now
   // Separate this clock from the fixed-step game and hold the final pose
   // if assets for the underlying course are not silent-frame ready yet.
   t=Math.min(duration,t+Math.max(0,(now-t0)*.001))
   t0=now
   if(!hasFrame&&t>4.49)t=4.49
   if(w!==innerWidth||h!==innerHeight){
    w=Math.max(1,innerWidth);h=Math.max(1,innerHeight)
    const scale=Math.min(devicePixelRatio||1,(renderer.lite?1024:1960)/Math.max(w,h),Math.sqrt((renderer.lite?514000:2080000)/(w*h)))
    renderer.size(Math.round(w*scale),Math.round(h*scale))
    air.width=Math.round(w*scale);air.height=Math.round(h*scale)
   }
   const step=shot.sample(t,w,h)
   renderer.draw(shot.scene,shot.cam)
   const {open,rise,push}=step
   tickWeather(t,step)
   const rack=1-ease(.73,2.76,t)
   image.style.filter='blur('+(rack*5.4+.22+push*2.6).toFixed(1)+'px) brightness('+(1-.19*rack)+')'
   image.style.transform='translate3d('+((1-rise)*1.75-push*1.31)+'%,'+(-1.15*open+push*2.1)+'%,0) scale('+(1.065+.044*rack+.112*push)+')'
   image.style.objectPosition=([0,45,46,41,46,34][id])+'% 50%'
   frame.style.opacity=String(.36+.64*ease(0,.29,t))
   tip.style.opacity=String(ease(.31,.94,t)*(1-ease(3.7,4.43,t)))
   mist.style.opacity=String(.26*ease(4.1,4.63,t))
   box.style.opacity=String(1-ease(4.46,duration,t))
   bar.style.transform='scaleX('+t/duration+')'
   fx?.tick(t)
   if(t>=duration){clean();return}
   request=requestAnimationFrame(run)
  }catch(err){console.warn('Opening renderer',err);clean()}
 }
 image.decode().then(()=>{
  if(closed||skipping)return
  renderer=screenFor(el('3d'),id)
  shot=makeShot(id,renderer.lite)
  if(!quiet&&!document.hidden)fx=createFoley(id)
  started=true
  request=requestAnimationFrame(run)
 }).catch(err=>{console.warn('Opening setup',err);clean()})
 return finish
}
