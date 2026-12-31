import {prepareLaunch} from '../launch/gate.js'
import {beats as cityBeats,altitude,storm as rainLevel,pose} from '../city/course.js'
import {beats as skyBeats,effect as skyEffect,gap} from '../zephyr/course.js'
import {beats as riverBeats,effect as riverEffect,inAir} from '../tide/course.js'
import {beats,inGap,storm} from '../solar/incidents.js'
import {furnace} from '../solar/basalt.js'
import {makeRun,names} from './sim.js'
import {clock,report} from '../traces.js'
import {makeCrest} from '../ridge/crest.js'

const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),en=q.get('lang')==='en'
const L=(a,b)=>en?b:a,loc=p=>p[+en],id=[1,3,4,5].includes(+q.get('scene'))?+q.get('scene'):3
const w=worlds[id],name=loc(w.name),audio=window.fieldAudio,touch=matchMedia('(pointer:coarse)').matches
const help=L('自动前进，左右转向，顺路收集印记。','Glide automatically. Steer left or right to pick up seals.')
const controlsNote=id===5?(touch?L('左右转向，按住 ↑ 展翼拉升，⇈ 收翼加速。','Steer left or right. Hold ↑ to climb, ⇈ to tuck.'):L('A / D 转向，按住空格展翼拉升，↑ 收翼加速。J 查看航迹，H 隐藏界面。','A / D to bank, hold Space to flare, ↑ to tuck. J for your flight path, H to hide controls.')):id===1?(touch?L('左右转向，按住 ↑ 拉升，⇈ 俯冲。','Tap left or right to steer, hold ↑ to climb, ⇈ to dive.'):L('A / D 转向，按住空格或 S 拉升，W 或 ↑ 俯冲。J 查看航迹与信号，H 隐藏界面。','A / D steer, hold Space or S to flare, W or ↑ to dive. J opens the trace, H hides the HUD.')):touch?L('点两侧箭头转向，↑ 腾跃，⇈ 加速。','Use the arrows to steer, ↑ to jump and ⇈ to speed up.'):L('A / D 转向，空格腾跃，按住 ↑ 加速。J 查看轨迹，H 隐藏界面。','A / D to steer, Space to jump, hold ↑ to speed up. J opens the trace. H hides the HUD.')
const put=(id,value)=>{const e=$(id),s=String(value);if(e.textContent!==s)e.textContent=s}
const label=(key,text)=>{$(key).setAttribute('aria-label',text);$(key).title=text}
let sim,screen,quiet=q.has('mute'),auto=q.has('tour'),lite=q.has('lite')||touch,reading=false,immersed=false,saved=false
let state='loading',last=0,lastHits=0,chapter=-1,caption='',lastHud=-1,prevHit=null
const held=new Map(),medal=makeCrest(id)
document.documentElement.lang=L('zh-Hans','en')
document.title=name
const path=[
 'M25 3v6m0 26v6M4 22h6m30 0h5M10 7l5 5m20 20 5 5M10 37l5-5m20-20 5-5 M37 22a12 12 0 1 1-24 0 12 12 0 1 1 24 0 M31 14a9 9 0 1 0 3 12',
 'M24 2Q19 10 12 19T13 34M24 2Q29 10 36 19T35 34 M3 31q7-6 14 0t14 0 14 0 M3 38q7-6 14 0t14 0 14 0',
 'M24 24C20 10 13 19 3 10q2 14 15 16l3 9m3-11c4-14 11-5 21-14q-2 14-15 16l-3 9M24 2v10m-5-5h10M9 39q7-4 15 0t15 0'
]
$('emblem').innerHTML='<path d="'+(id===1?'M3 14L18 20L24 4L30 20L45 14L36 31L28 30L24 43L20 30L12 31Z M24 8V38':path[id-3])+'"/>'
put('location',name);put('waitText',name)
$('wait').style.backgroundImage='linear-gradient(#06162965,#061629c9),url(../media/'+(id===1?'city0':id===3?'volcano':id+'0')+'.webp)'
$('insignia').src=medal.toDataURL('image/webp',.92);$('insignia').alt='Loopie'
$('hit').querySelector('img').src=$('insignia').src
for(const [node,a,b] of [
 ['trace','轨迹与事件记录','Trace and events'],['pause','暂停与选段','Pause and chapters'],['exit','返回五境','Worlds'],['frame','全屏','Fullscreen'],
 ['left','左转','Turn left'],['right','右转','Turn right'],['jump',id===1?'拉升':id===4?'越浪':id===5?'展翼拉升':'腾跃',id===1?'Flare':id===5?'Flare':'Jump'],['fast',id===1?'俯冲':id===5?'收翼加速':'加速',id===1?'Dive':id===5?'Tuck':'Boost']
])label(node,L(a,b))
$('frame').hidden=!document.fullscreenEnabled
function sound(){
 label('sound',quiet?L('开启声音','Unmute'):L('静音','Mute'))
 $('bar').setAttribute('d',quiet?'M16 9L22 15M22 9L16 15':'M15 8Q19 12 15 16M18 5Q25 12 18 19')
 if(quiet)audio.stop();else if(state==='run')audio.start(id)
}
sound()
const images=names[id].map((pair,i)=>{
 const image=new Image();image.src='../media/'+(id===1?'city':id)+i+'.webp'
 const b=document.createElement('button')
 b.innerHTML='<i>'+clock(i*45)+'</i>'+loc(pair)
 b.style.backgroundImage='linear-gradient(0deg,#041427d9,#04142710),url('+(id===3&&i===0?'../media/volcano.webp':image.src)+')'
 b.onclick=()=>start(45*i);$('cuts').append(b);return image
})
function clearInput(){
 held.clear()
 sim?.move(0);sim?.action('coast');sim?.action('release')
 for(const b of document.querySelectorAll('.held'))b.classList.remove('held')
}
function menu(){
 $('ui').hidden=true;$('panel').hidden=false
 const over=state==='over'
 put('cap','AGENTLOOP　/　0'+id+'　'+name+'　·　'+loc(w.phase))
 put('heading',over?L('抵达终点','Finished'):L('稍作停留','Take a breath'))
 put('detail',over?L('沿途收集了 '+sim.f.hits+' 枚印记。可以打开报告，查看本次旅程的轨迹和事件。','You collected '+sim.f.hits+' seals. Open the report to review your route and events.'):help+' '+controlsNote)
 put('resume',over?L('再来一局','Play again'):L('继续','Resume'))
 put('report',over?L('查看报告','Report'):L('轨迹与事件','Trace & events'))
 put('home',L('返回五境','Worlds'));put('again',L('从头开始','Restart'))
 $('again').hidden=over
 put('change',auto?L('关闭自动巡游','Turn off auto tour'):L('开启自动巡游','Start auto tour'))
 const stats=screen.stats
 put('format',clock(sim.f.t)+' / 03:00'+(stats?'　·　'+L('绘制 ','Draw ')+stats.count+' fps　'+stats.width+'×'+stats.height:''))
 {
  lite=screen.lite;$('mode').hidden=!screen.can3D
  put('format',$('format').textContent+'　·　'+(lite?L('轻量','Lite'):'3D'))
  put('mode',lite?L('实时 3D','Real-time 3D'):L('轻量画质','Lightweight'))
 }
 Array.from($('cuts').children).forEach((b,i)=>b.classList.toggle('active',i===sim.f.stage))
 $('resume').focus()
}
function resume(){
 if(state==='over')return start()
 if(state==='paused')sim.event('system','resume',['继续','Resume'])
 clearInput()
 $('panel').hidden=true;$('ui').hidden=false
 $('hud').style.opacity=immersed?'0':'1'
 $('hud').inert=immersed
 $('proof').hidden=!auto;put('proof',L('自动巡游','Auto tour'))
 document.activeElement?.blur();window.focus()
 state='run';screen.reset()
 if(!quiet)audio.start(id)
 last=performance.now()
}
function pause(){
 if(state!=='run'||reading)return
 sync(performance.now())
 if(state!=='run')return
 state='paused';clearInput();audio.stop()
 sim.event('system','pause',['暂停','Pause'])
 menu()
}
function start(begin=0){
 if(!screen||reading)return
 if(sim&&state==='paused')sim.record()
 prevHit?.cancel();immersed=false
 sim=makeRun(id,begin,auto);lastHits=0;passed=0;prevStation=sim.f.s;lastHud=-1;chapter=-1;state='start'
 put('max','/ '+sim.f.targets.length)
 $('wait').hidden=true;resume();render(true)
 last=performance.now();screen.reset()
}
function home(){
 if(reading)return
 if(sim&&state!=='over'){clearInput();sim.event('system','exit',['返回五境','Exit']);sim.record()}
 state='off';audio.stop();screen?.dispose()
 if(parent!==window)parent.postMessage({type:'expeditionExit',quiet},location.origin)
 else location.href='../?world='+['','city','','sun','river','whale'][id]+(en?'&lang=en':'')
}
function review(){
 if(reading||!sim)return
 if(state==='run')pause()
 if(reading)return
 if(state!=='over')saved=sim.record()
 reading=true;$('panel').hidden=true
 report(sim.run,en,{live:state!=='over',saved,home,close:()=>{reading=false;$('panel').hidden=false;$('resume').focus()},resume,restart:()=>start()})
}
function sync(now){
 if(state!=='run'||now<=last)return
 const dt=(now-last)/1000
 last=now;sim.advance(dt)
 if(sim.f.t>=180){
  state='over';audio.stop();clearInput();saved=sim.record(true);menu();review()
 }
}
let passed=0,prevStation=0
function render(force=false){
 const f=sim.f
 screen.draw(f)
 if(id===3){
  if(!quiet){
   audio.surface(inGap(f.s),storm(f.s))
   for(const {s,type,side} of beats){
    const warn=s-(type==='rock'||type==='sand'?121:type==='land'?0:type==='pillar'?98:66)
    if(warn<s&&prevStation<warn&&f.s>=warn)audio.incident(type,true,side)
    if(prevStation<s&&f.s>=s)audio.incident(type,false,side)
   }
  }
  prevStation=f.s
  if(f.passed>passed&&!quiet&&!inGap(f.s)&&!beats.some(e=>Math.abs(f.s-e.s)<36)){
   if([1,5,12,19,23].includes(f.passed)&&sim.run.begin===0)audio.reveal()
   else audio.cue('gate')
  }
  passed=f.passed
 }
 if(id===4){
  if(!quiet){
   const r=riverEffect(f.s)
   audio.rapid(inAir(f.s),r.storm,r.quiet)
   for(const {s,type,side} of riverBeats){
    const warn=s-(['breach','ray','bridge','thunder'].includes(type)?107:type==='splash'?0:70)
    if(warn<s&&prevStation<warn&&f.s>=warn)audio.flood(type,true,side)
    if(prevStation<s&&f.s>=s)audio.flood(type,false,side)
   }
  }
  prevStation=f.s
 }
 if(id===1){
  if(!quiet){
   for(const {s,type,side,state:signal} of cityBeats){
    if(prevStation<s&&f.s>=s)audio.city(type,false,side,signal)
   }
  }
  prevStation=f.s
 }
 if(id===5){
  if(!quiet){
   const a=skyEffect(f.s)
   audio.rapid(gap(f.s),a.storm,a.look)
   for(const {s,type,side} of skyBeats){
    if(['rock','rotor','door','bolt'].includes(type)&&prevStation<s-69&&f.s>=s-69)audio.sky(type,true,side)
    if(prevStation<s&&f.s>=s)audio.sky(type,false,side)
   }
  }
  prevStation=f.s
 }
 if(f.stage!==chapter){

  chapter=f.stage;put('section','0'+(chapter+1)+'　/　'+loc(names[id][chapter]))
 }
 if(immersed){if(f.hits>lastHits&&!quiet)audio.cue('pickup');lastHits=f.hits;return}
 if(f.hits>lastHits){
  prevHit?.cancel()
  if(!quiet)audio.cue('pickup')
  $('hit').querySelector('b').textContent=f.combo>1?L('连收 ×','Streak ×')+f.combo:'+1'
  prevHit=$('hit').animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0',offset:.19},{opacity:1,offset:.58},{opacity:0,translate:'0 -16px'}],{duration:960})
  $('score').animate([{scale:1.14},{scale:1}],{duration:320})
 }
 lastHits=f.hits;put('count',f.hits)
 if(!force&&f.t-lastHud<.05)return
 lastHud=f.t
 put('clock',clock(f.t));put('speed',Math.round(f.speed*3.6))
 $('complete').style.transform='scaleX('+f.t/180+')'
 let line=''
 if(f.t<sim.run.begin+(sim.run.begin>0?2.3:4.7))line=auto?L('正在自动巡游，转向可暂时接管。','Auto tour · steer to take control.'):touch?L('自动前进　·　左右转向收集印记','Glide forward · steer to collect seals'):id===1?L('A / D 转向　　空格拉升　　↑ 俯冲','A / D to steer　 Space to climb　 ↑ to dive'):id===5?L('A / D 转向　　按住空格拉升　　↑ 收翼加速','A / D to bank　 Hold Space to climb　 ↑ to tuck'):L('A / D 转向　　空格腾跃　　按住 ↑ 加速','A / D to steer　 Space to jump　 Hold ↑ to boost')
 else if(id===1){
  const d=[430,1670,3060,4360][f.stage]-f.s
  if(d>98&&d<176)line=loc(w.scenes[f.stage])
 }else if(id===3){
  // Keep the danger itself clear of navigation captions.
  const d=f.s%1350
  if(f.stage===0&&d>190&&d<262||f.stage===1&&d>86&&d<153||f.stage===2&&d>14&&d<81||f.stage===3&&d>240&&d<318)line=loc(w.scenes[f.stage])
 }else if(id===4){
  const gap=[390,1680,3180,4900][f.stage]-f.s
  if(gap>83&&gap<169)line=loc(w.scenes[f.stage])
 }else{
  const d=[610,1680,2960,4330][f.stage]-f.s
  if(d>90&&d<172)line=loc(w.scenes[f.stage])
 }
 if(id===1){
  const lost=f.s>=3060&&f.s<4210
  put('sonar',Math.round(altitude(f.s,f.jump,f.boost))+' m　·　WH-07 '+(lost?L('无信号','LOST'):f.s<335?L('搜索中','SCAN'):L('在线','LIVE')))
  $('sonar').classList.toggle('offline',lost)
 }
 if(caption!==line||force){caption=line;put('msg',line);$('msg').style.opacity=line?'1':'0'}
}
function tick(){
 requestAnimationFrame(tick)
 if(state!=='run'||document.hidden)return
 sync(performance.now())
 if(state==='run'){
  if(!quiet){audio.drive(sim.f.pace);audio.motion(sim.f,id===3?furnace(sim.f.s):0,id===1?{...pose(sim.f),rain:rainLevel(sim.f.s)}:sim.f.profile??undefined,id===1?cityBeats:id===3?beats:id===4?riverBeats:skyBeats)}
  render()
 }
}
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'fast',KeyW:'fast',ShiftLeft:'fast',ShiftRight:'fast'}
function steer(device){
 let dir=0
 for(const type of held.values())if(type==='left'||type==='right')dir=type==='left'?-1:1
 sim.move(dir,device)
}
function down(k,key,device){
 if(state!=='run'||held.has(k))return
 sync(performance.now());if(state!=='run')return
 held.set(k,key);$(key).classList.add('held')
 if(key==='left'||key==='right')steer(device)
 else {const n=sim.run.events.length;sim.action(key==='fast'?'boost':'jump',device);if(!quiet&&key==='jump'&&sim.run.events.length>n&&id!==1&&id!==5)audio.cue('jump')}
}
function up(k){
 if(!held.has(k))return
 sync(performance.now());if(state!=='run')return
 const key=held.get(k);held.delete(k)
 if(![...held.values()].includes(key)){
  $(key).classList.remove('held')
  if(key==='fast')sim.action('coast')
  if(key==='jump')sim.action('release')
 }
 if(key==='left'||key==='right')steer(typeof k==='string'?'keyboard':'touch')
}
for(const b of $('touch').children){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId,b.id,'touch')}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>up(e.pointerId)
}
$('pause').onclick=pause;$('resume').onclick=resume;$('again').onclick=()=>start();$('home').onclick=$('exit').onclick=$('recover').onclick=home
$('trace').onclick=$('report').onclick=review
$('change').onclick=()=>{auto=!auto;if(state!=='over')sim.cruise();menu()}
$('sound').onclick=()=>{quiet=!quiet;sound();$('sound').blur()}
$('frame').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}$('frame').blur()}
$('mode').onclick=()=>{lite=!lite;screen.change(lite);menu()}
addEventListener('keydown',e=>{
 if(reading||e.altKey||e.metaKey||e.ctrlKey||!sim||e.repeat)return
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();state==='run'?pause():state==='paused'?resume():home();return}
 if(e.code==='KeyJ'){e.preventDefault();review();return}
 if(state!=='run')return
 if(e.code==='KeyH'){immersed=!immersed;$('hud').inert=immersed;$('hud').style.opacity=immersed?'0':'1';lastHits=sim.f.hits}
 if(e.code==='KeyM')$('sound').click()
 if(id===1&&e.code==='KeyS'){e.preventDefault();down(e.code,'jump','keyboard');return}
 if(e.code in map){
  if(e.target.tagName==='BUTTON'&&e.code==='Space')return
  e.preventDefault();down(e.code,map[e.code],'keyboard')
 }
})
addEventListener('keyup',e=>up(e.code))
addEventListener('blur',()=>{if(state==='run')clearInput()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('resize',()=>{screen?.resize();if(sim)screen.draw(sim.f)})
document.addEventListener('pointerdown',e=>{
 if(immersed){immersed=false;$('hud').style.opacity='1';$('hud').inert=false}
})
const opening=prepareLaunch(id,{q,en,quiet})
try{
 await Promise.all(images.map(i=>i.decode()))
 if(id===1){const s=document.createElement('div');s.id='sonar';$('hud').appendChild(s)}
 screen=id===1?await (await import('../city/screen.js')).cityDisplay(images,medal,lite):id===4?await (await import('../tide/screen.js')).riverDisplay(images,medal,q.has('lite')):id===3?await (await import('../solar/screen.js')).solarDisplay(images,medal,lite):await (await import('../zephyr/screen.js')).skyDisplay(images,medal,lite)
 if(opening){
  // This throwaway pose never advances, records inputs or writes a trace.
  const still=makeRun(id,0,auto).f
  await opening.handoff(()=>screen.draw(still))
 }
 start(/^[234]$/.test(q.get('chapter'))?(Number(q.get('chapter'))-1)*45:0);requestAnimationFrame(tick)
}catch(e){
 opening?.cancel()
 console.error(e);put('waitText',L('场景加载失败，请重新进入。','Please reopen this world.'))
 $('recover').hidden=false
}
