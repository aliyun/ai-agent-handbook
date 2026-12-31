import {prepareLaunch} from '../launch/gate.js'
import {newAudit} from './audit.js'
import {makeCrest} from './crest.js'
import {live} from './live.js'
import {showReport} from './report.js'
let audit,saved=false,reading=false
import {at,clamp,mix,span,step,sample,marks,chapters,ground,center,lane} from './route.js'
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),en=q.get('lang')==='en',L=(zh,us)=>en?us:zh
const stampIcon=makeCrest().toDataURL('image/png')
 $('insignia').src=stampIcon
 $('insignia').alt=L('Loopie 金印','Loopie seal')
 const pickup=document.createElement('img')
 pickup.src=stampIcon;pickup.alt=''
const labels=[L('K-07 准许改道','Permit K-07'),L('引路员岚　01:01','Lan · 01:01'),L('新路通往雪檐','To the cornice')]
const actions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ShiftLeft:'tuck',ShiftRight:'tuck',KeyW:'tuck',ArrowUp:'tuck'}
function proof(){
 $('proof').hidden=false
 $('proof').firstElementChild.textContent=L('线索 ','Clues ')+audit.found.size+' / 3'
 Array.from($('proof').querySelectorAll('i')).forEach((el,i)=>el.classList.toggle('lit',audit.found.has(i)))
}
function openLog(){
 if(reading)return
 if(state==='run')pause()
 if(state==='pause'){
  reading=true
  live(audit.log,time,en,{close:()=>{reading=false;$('report').focus()},resume})
  return
 }
 if(state!=='over')return
 reading=true
 showReport(audit.log,en,{saved,onClear:()=>{saved=false},restart:()=>start(),exit,close:()=>{reading=false;$('report').focus()}})
}
const vol=window.skiAudio
const hand=document.querySelectorAll('#arms img')
let canvas=$('scene'),engine,state='load',time=0,last=0,dt=0,side=0,vel=0,tuck=0,delta=0,hop=0,hopV=0,impact=0,combo=0,hits=0,prev=-1,caption='',quiet=q.has('mute'),assist=false,skip=false,simple=false,hideHUD=false,bellTimer=0
const targets=marks()
let prepared={},force3D=false,slowFrames=0,switching=false;let keys=new Set(),touch=new Map()
const label=(key,name)=>{$(key).title=name;$(key).setAttribute('aria-label',name)}
const fmt=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0')
const cue=name=>{if(!quiet&&state==='run')vol.cue(name)}
document.documentElement.lang=en?'en':'zh-CN'
document.title=$('location').textContent=$('waitText').textContent=L('昆仑雪脊','Kunlun Ridge')
const mobile=matchMedia('(pointer:coarse)').matches
const lines=[
[0,4.72,mobile?L('左右转向 · ↑ 腾跃 · ⇈ 俯冲','Steer with ‹ › · ↑ Jump · ⇈ Tuck'):L('A / D 转向　空格腾跃　按住 ↑ 俯冲','A / D to steer · Space to jump · Hold ↑ to tuck')],
[6.1,10.3,L('穿过成对的红旗，收集 Loopie 金印。','Ski between red flags to collect Loopie seals.')],
[16.4,20.7,L('谁动了路标？三段金印里藏着线索。','Who moved the flags? Three sets of seals hold clues.')],
[25.2,29,L('风停了。谁在敲钟？','The wind stopped. Who rang the bell?')],
[33.9,36.9,L('钟声落下，第一道印记亮了。','The first seal lights up with the bell.')],
[53.8,57.5,L('顺着冰壁之间的蓝光走。','Follow the blue light between the ice walls.')],
[66.7,69.8,L('断坡。准备腾跃！','A lip ahead. Get ready to jump!')],
[58.7,62,L('下一组金印，记着谁动了红旗。','The next seals hold the guide’s name.')],
[79.8,84.8,L('左边蓝旗通往金殿，红旗却指向断崖。','Blue leads to the palace on the left. Red leads off a cliff.')],
[87.4,91.2,L('雪崩！蓝旗下的旧桥断了。','Avalanche! The old bridge is breaking up.')],
[93,96.6,L('跟紧红旗。最后的线索就在前面。','Stay with the red flags for the last clue.')],
[107.1,111.8,L('有人把最后两面旗插在了断崖边。','Someone planted the last flags on a cliff.')],
[115.7,118.9,L('雪檐要断了，压低重心！','The cornice is breaking. Tuck in!')],
[123.2,125.6,L('下面有什么在动……','Something’s moving below us…')],
[128.2,131.8,L('看，掌心里也是 Loopie 的金印。','Look. The same Loopie seal in its palm.')],
[136.4,139.9,L('刚才接住我们的，是那座山。','The mountain caught us.')],
[147.4,151,L('沿着金色的护腕往前滑。','Follow the gold bands on its arm.')],
[157,160.9,L('云层上面，传来了第三声钟响。','A third bell, above the clouds.')],
[173.5,178.9,L('金殿到了。沿途的记录能对上吗？','At the palace. Do the records agree?')]
]
const cues=[[24.7,'bell'],[33.5,'bell'],[54.6,'crack'],[81.4,'crack'],[87,'crack'],[95.5,'crack'],[109.75,'bell'],[117,'crack'],[119.88,'jump'],[125.7,'giant'],[134.95,'land'],[142.7,'giant'],[156.7,'bell'],[175.7,'bell']]
function soundLabel(){
 label('sound',quiet?L('开启声音','Sound on'):L('静音','Mute'))
 $('bar').setAttribute('d',quiet?'M16 9L22 15M22 9L16 15':'M15 8Q19 12 15 16M18 5Q25 12 18 19')
}
function resetInput(){audit?.reset(time);keys.clear();touch.clear()}
function audioOn(){if(!quiet)try{vol.start()}catch{quiet=true;soundLabel()}}
function sound(){quiet=!quiet;soundLabel();if(quiet)vol.stop();else if(state==='run')audioOn()}
function exit(){
 state='gone';vol.stop()
 if(window.parent!==window)parent.postMessage({type:'ridgeExit',finished:time>=180&&!skip,quiet},location.origin)
 else location.href='../'+(en?'?lang=en':'')
}
function pause(){if(state!=='run')return;state='pause';audit.event(time,'pause','system');resetInput();vol.stop();menu()}
function menu(){
 $('mode').textContent=simple?L('切换 3D','Try 3D'):L('切换轻量画面','Lightweight');
 const end=state==='over'
 $('ui').hidden=true;$('panel').hidden=false
 $('cap').textContent=end?L('02　/　昆仑雪脊　·　审计','02　/　KUNLUN RIDGE · AUDIT'):L('智能体进化探险游戏　/　昆仑雪脊','AGENT EVOLUTION ADVENTURE　/　KUNLUN')
 $('heading').textContent=end?(skip?L('抵达金殿','At the palace'):L('越过昆仑','Beyond Kunlun')):L('稍作停留','Take a breath')
 $('report').hidden=false;$('report').textContent=end?L('查看审计报告','Audit report'):L('轨迹与事件','Trace & events')
 $('detail').textContent=end?L((skip?'分段体验':'全程 03:00')+'　·　拾得 '+hits+' 枚金印，找到了 '+audit.found.size+' 组线索。审计报告已生成。',(skip?'Chapter run':'Full descent · 03:00')+' · '+hits+' seals · '+audit.found.size+' clues. Your audit report is ready.'):L('穿过红旗收集金印，查清谁改了路线。通关后可查看本局的操作记录与审计报告。'+(mobile?'点两侧按钮转向，↑ 腾跃，⇈ 俯冲。':'左右键转向，空格腾跃，按住 ↑ 俯冲，H 隐藏界面。')+'下方可从任一段开始。','Collect seals to investigate the reroute. Finish to review the audit. Steer with arrows, jump with Space, tuck with ↑. Press H to hide controls. Choose a chapter below.')
 $('resume').textContent=end?L('再滑一次','Ski again'):L('继续滑行','Resume')
 $('again').hidden=end;$('again').textContent=L('从头开始','Restart')
 $('home').textContent=L('返回五境','Worlds')
 $('format').textContent=(simple?L('轻量画面','Lightweight'):L('3D 雪道','3D'))+'　·　'+fmt(time)+' / 03:00'
 $('change').textContent=assist?L('切换手动滑行','Steer manually'):L('开启自动巡游','Auto tour')
 $('resume').focus({preventScroll:true})
}
function resume(){if(switching)return;if(state==='pause')audit.event(time,'resume','system');clearTimeout(bellTimer);resetInput();audioOn();last=performance.now();state='run';$('panel').hidden=true;$('ui').hidden=false;$('resume').blur();window.focus();slowFrames=0}
function start(t=0){
 if(switching)return;
 reading=false;resetInput();state='start';audit=newAudit(t,assist);proof();saved=false
 time=t;skip=t>0;hits=combo=impact=side=vel=tuck=delta=hop=hopV=0;prev=-1;caption=''
 for(const a of targets){a.hit=false;a.passed=a.t<t}
 audit.sample(t,sample(t).s,0,assist?'cruise':'coast',0)
 $('hit').getAnimations().forEach(a=>a.cancel());$('hit').textContent='';hideHUD=false;$('hud').style.opacity=1;$('hud').style.pointerEvents=''
 $('max').textContent='/ '+targets.filter(a=>!a.passed).length
 $('count').textContent=0;$('msg').textContent='';$('msg').style.opacity=0
 resume();update(0)
}
function finish(){cue('finish');state='over';resetInput();saved=audit.finish();if(!skip&&hits>0){try{localStorage.setItem('loopie.seal.2',new Date().toISOString())}catch{}}bellTimer=setTimeout(()=>vol.stop(),6400);menu();openLog()}
function jump(device){
 if(hopV||hop||time>119.35&&time<135||state!=='run')return
 hopV=7.1;cue('jump');audit.key('jump','jump',device,time)
}
function collect(section){
 combo++;hits++;cue('gate')
 $('count').textContent=hits
 const special=section>=0
 if(special)proof()
 $('hit').classList.toggle('clue',special)
 $('hit').replaceChildren(pickup,special?labels[section]:combo<2?'+1':L('连穿 ','STREAK ')+combo)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  pickup.animate([{transform:'scale(.75) rotate(-12deg)'},{transform:'scale(1.1) rotate(4deg)',offset:.55},{transform:'scale(1)'}],{duration:350,easing:'ease-out'})
 $('hit').animate([{opacity:0,transform:'translate(-50%,12px)'},{opacity:1,offset:.19},{opacity:1,offset:.62},{opacity:0,transform:'translate(-50%,-9px)'}],{duration:special?2390:1070})
}
function update(dt){
 const old=time,oldS=sample(old,delta).s,oldSide=side,oldHop=hop;time=Math.min(180,time+dt)
 let before=old
 const k=(...which)=>which.some(key=>keys.has(key)||[...touch.values()].includes(key))
 const hasTurn=k('KeyD','ArrowRight','KeyA','ArrowLeft')
 const direction=Number(k('KeyD','ArrowRight'))-Number(k('KeyA','ArrowLeft'))
 const auto=assist&&!hasTurn
 const tuckKey=k('ArrowUp','KeyW','ShiftLeft','ShiftRight')
 const source=hasTurn?'manual':auto?'cruise':'coast'
 for(let a=dt;a>.00001;a-=1/90){
  let h=Math.min(1/90,a),u=Math.min(time,time-a+h)
  const metres=sample(u,delta).s
  const protect=audit.log.protectedUntil>before
  const src=protect?'safety':source
  const lowered=tuckKey||auto&&u>111&&u<120
  let axis=direction
  if(protect)axis=clamp(-side*.47-vel*.05,-1,1)
  else if(auto){
   const ahead=targets.find(g=>!g.passed)
   const aim=ahead&&ahead.s-metres<48?ahead.x:0
   axis=clamp((aim-side)*.42-vel*.046,-1,1)
  }
  audit.autoTuck(u,lowered&&!tuckKey)
  tuck=mix(tuck,+lowered,1-Math.exp(-4*h))
  delta+=(tuck*7-delta*.58)*h
  vel=mix(vel,axis*(time>120&&time<135?2.75:7.5),1-Math.exp(-h*7.75))
  side+=h*vel
  if(Math.abs(side)>5.2){
   if(Math.abs(vel)>3&&impact<.2){cue('hit');impact=.39}
   side=clamp(side,-5.2,5.2);vel=0
  }
  if(hopV||hop){
   hopV-=12.35*h;hop+=h*hopV
   if(hop<=0){hop=hopV=0;impact=.59;cue('land')}
  }
  audit.cross(before,u,side,source)
  before=u
  const travelled=sample(u,delta).s
  audit.sample(u,travelled,side,src,h)
  for(const m of targets)if(!m.passed&&travelled>=m.s){
   m.passed=true
   m.hit=Math.abs(m.x-side)<=2.5
   const section=audit.gate(u,targets.indexOf(m),side,m,src)
   if(m.hit)collect(section);else combo=0
  }
  impact*=Math.exp(-h*4.8)
 }
 for(const [p,n] of cues)if(old<p&&time>=p){cue(n);if(n==='land')impact=1}
 if((old<29.7&&time>=29.7||old<68.28&&time>=68.28)&&!hopV){hopV=5.4;audit.event(time,'lip','system')}
 const f=sample(time,delta)

 const air=Math.max(f.air,clamp(hop/2)),steer=vel/7.5
 // The speedometer uses the three-dimensional distance along the track.
 const a=time>old?oldS:f.s,b=time>old?f.s:sample(Math.min(180,time+.02),delta).s
 const kmh=time>=180?0:3.6*Math.hypot(b-a,center(b)-center(a)+side-oldSide,lane(b,side)-lane(a,oldSide)+hop-oldHop)/(time>old?time-old:.02)
 const speed=clamp(kmh/100)
 Object.assign(f,{dt,steer,tuck,speed,air,impact,x:side,jump:hop,targets})
 if(!quiet)vol.update(f)
 engine.draw(f)
 const ch=chapters.findLastIndex(v=>time>=v[0])
 if(prev!==ch){prev=ch;$('section').textContent='0'+(ch+1)+'　/　'+chapters[ch][en?2:1]}
 for(const i of [0,1]){
  let flip=i?1:-1
  hand[i].style.transform='translate('+(steer*12+flip*air*6)+'%,'+(Math.sin(time*6.4+i)*2.1+tuck*13+flip*steer*18-air*42+impact*11)+'%) scaleX('+(-flip)+') rotate('+(-5+air*12-steer*flip*14)+'deg)'
  hand[i].style.transformOrigin=i?'50% 70%':'50% 70%'
 }
 $('haze').style.opacity=Math.min(1,.24*f.storm+.24*impact+span(133.65,134.88,135.06,135.88,time)*.7+.43*span(97,98.4,98.5,100,time))
 const current=(audit.log.protectedUntil&&time>=87&&time<90.3)?L('雪崩！已自动避开断桥。','Avalanche! Safety assist steered clear.'):lines.find(l=>l[0]<=time&&time<l[1])?.[2]||''
 if(current!==caption){caption=current;if(current)$('msg').textContent=current;$('msg').style.opacity=current?1:0}
 $('speed').textContent=Math.round(kmh)
 $('complete').style.transform='scaleX('+time/180+')'
 $('clock').textContent=fmt(time)
 if(time>=180)finish()
}
function loop(now){
 if(state==='run'){
  let elapsed=Math.min(180-time,Math.max(0,(now-last)/1000));last=Math.max(now,last)
  
  if(elapsed>.15)slowFrames+=elapsed>.8?4:1;else slowFrames=Math.max(0,slowFrames-1)
  if(!force3D&&!simple&&slowFrames>3&&!switching){
   switching=true
   light(prepared).then(()=>{switching=false;last=performance.now();requestAnimationFrame(loop)})
   return
  }
  update(elapsed)
 }
 requestAnimationFrame(loop)
}
function bind(){
 soundLabel();label('frame',L('全屏','Fullscreen'));label('pause',L('暂停与选段','Pause and chapters'));label('exit',L('返回五境','Worlds'))
 for(const [id,name] of [['left',L('左转','Left')],['right',L('右转','Right')],['fast',L('俯冲','Tuck')],['jump',L('腾跃','Jump')]])label(id,name)
 $('mode').onclick=async()=>{
   if(switching)return;switching=true
   const b=$('mode');b.textContent=L('切换中…','Switching…')
   try{
    if(simple){
     const {create3D}=await import('./world.js')
     const c=document.createElement('canvas');c.id='scene'
     const newEngine=create3D(c,prepared,targets)
     canvas.replaceWith(c);canvas=c;engine=newEngine;simple=false;force3D=true
     canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();light(prepared).then(menu)})
    }else{await light(prepared)}
    menu()
   }catch(e){console.warn(e);b.textContent=L('3D 不可用','3D unavailable')}
   finally{switching=false}
 }
 $('pause').onclick=pause;$('exit').onclick=$('home').onclick=$('recover').onclick=exit
 $('resume').onclick=()=>state==='over'?start():resume()
 $('again').onclick=()=>start()
 $('report').onclick=openLog
 $('change').onclick=()=>{assist=!assist;if(state==='pause')audit.event(time,'assist','player',{on:assist});menu()}
 $('sound').onclick=()=>{sound();$('sound').blur()}
 if(!document.fullscreenEnabled)$('frame').hidden=true
 $('frame').onclick=async()=>{try{if(parent.document.fullscreenElement)await parent.document.exitFullscreen();else await parent.document.documentElement.requestFullscreen()}catch{}$('frame').blur()}
 for(const [a,cn,us] of chapters){
  const b=document.createElement('button');b.innerHTML='<i>'+fmt(a)+'</i>'+L(cn,us)
  b.onclick=()=>start(a);$('cuts').appendChild(b)
  if(a){const mark=document.createElement('em');mark.style.left=(a/1.8)+'%';$('course').appendChild(mark)}
 }
 for(const [id,k] of [['left','ArrowLeft'],['right','ArrowRight'],['fast','ArrowUp'],['jump','Space']]){
  const b=$(id)
  b.onpointerdown=e=>{if(state!=='run')return;e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,k);if(k==='Space')jump('touch');else audit.key(e.pointerId,actions[k],'touch',time)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{touch.delete(e.pointerId);audit?.up(e.pointerId,time)}
 }
 addEventListener('keydown',e=>{
  const c=e.code
  if(reading||e.altKey||e.metaKey||e.ctrlKey||state==='load'||state==='gone')return
  if(c==='KeyJ'&&!e.repeat){e.preventDefault();openLog();return}
  if(c==='Escape'||c==='KeyP'){
   e.preventDefault();if(e.repeat)return
   if(state==='pause')resume();else if(state==='run')pause();else if(state==='over')exit()
   return
  }
  if(state!=='run')return
  if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(c))return
  if(['Space','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(c))e.preventDefault()
  if(e.repeat||keys.has(c))return
  keys.add(c);if(actions[c])audit.key(c,actions[c],'keyboard',time)
  if(c==='Space')jump('keyboard')
  if(c==='KeyM')sound()
  if(c==='KeyH'){hideHUD=!hideHUD;$('hud').style.opacity=hideHUD?0:1;$('hud').style.pointerEvents=hideHUD?'none':''}
 })
 addEventListener('keyup',e=>{keys.delete(e.code);audit?.up(e.code,time)});addEventListener('blur',resetInput)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 addEventListener('resize',()=>engine?.resize())
}
const opening=prepareLaunch(2,{q,en,quiet})
async function boot(){
 bind()
 const imgs={}
 await Promise.all(['sky','temple','guardian','atlas','glove','cornice'].map(async k=>{
  const i=new Image();i.src=k+'.webp'
  try{await i.decode();imgs[k]=i}catch(err){if(k!=='cornice')throw err}
 }))
 prepared=imgs
 const warm={...sample(0),dt:0,x:0,speed:.6,steer:0,tuck:0,impact:0,jump:0,targets}
 let software=false
 try{
  const test=document.createElement('canvas').getContext('webgl2')
  if(test){
   const ext=test.getExtension('WEBGL_debug_renderer_info')
   software=ext&&/swiftshader|llvmpipe|software rasterizer/i.test(test.getParameter(ext.UNMASKED_RENDERER_WEBGL))
   test.getExtension('WEBGL_lose_context')?.loseContext()
  }else software=true
 }catch{}
 if(!software&&!q.has('lite')&&!mobile)try{
   const {create3D}=await import('./world.js')
   engine=create3D(canvas,imgs,targets)
   // Warm terrain, cloth and lighting before starting the clock.
   const gl=canvas.getContext('webgl2')
   const check=()=>{engine.draw(warm);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
   engine.resize(436,246)
   check()
   const stamp=performance.now()
   check()
   if(performance.now()-stamp>142)await light(imgs)
   else engine.resize()
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();light(imgs)})
 }catch(e){console.warn('Switching renderer',e);engine?.dispose?.();engine=null}
 if(!engine)await light(imgs)
 if(opening)await opening.handoff(()=>engine.draw(warm))
 $('wait').hidden=true;start()
 last=performance.now()
 if(document.hidden)pause()
 requestAnimationFrame(loop)
}
async function light(imgs){
 const {fallback}=await import('./fallback.js')
 const c=document.createElement('canvas');canvas.replaceWith(c);canvas=c;canvas.id='scene'
 engine?.dispose?.();simple=true;engine=fallback(canvas,imgs)
}
boot().catch(err=>{opening?.cancel();console.error(err);$('wait').hidden=false;$('waitText').textContent=L('场景未能载入','Could not load scene');$('boot').hidden=true;$('recover').hidden=false})

