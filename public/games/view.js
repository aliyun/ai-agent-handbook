import {getRun,earned,report,crestSrc} from './traces.js'
import {collection} from './collection.js'
const $=id=>document.getElementById(id), audio=window.fieldAudio;
const ids=[1,2,3,4,5],paths=['','city','kunlun','sun','river','whale'];
const q=new URLSearchParams(location.search);
const jumpWorld=paths.indexOf(q.get('world')==='harbour'?'city':q.get('world')),chapterStart=[1,3,4,5].includes(jumpWorld)&&/^[234]$/.test(q.get('chapter'))?Number(q.get('chapter')):0;
const sceneTimes=['','00:00','00:45','01:30','02:15'];
let english=q.get('lang')==='en',id=paths.indexOf(q.get('world')==='harbour'?'city':q.get('world')),enabled=true;
if(id<1)id=2;
const loc=pair=>pair[+english],t=(cn,en)=>english?en:cn;
const pic=(n,f=0)=>'media/'+(n===1?'city'+f:n===3&&!f?'volcano':String(n)+f)+'.webp';
const svg=name=>'<svg aria-hidden="true"><use href="#s-'+name+'"></use></svg>';
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let mode='home',frame=0,value=0,loading=false,epoch=0,started=0,clock=0,heat=0,held=false,helping=false,points=0,lastSide=0,wrong=0,flash=0,turn=0,timer=0,tid=0,blank=false;
let label='',score='',lastHit=-500,done=new Set();
const on=(k,f)=>$(k).addEventListener('click',e=>{e.currentTarget.blur();f(e)});
const hide=(k,flag=true)=>$(k).hidden=Boolean(flag);
function put(k,s){$(k).textContent=s}
function button(k,icon,desc,bare=true){
 let el=$(k);el.innerHTML=(icon?svg(icon):'')+(bare?'':desc);el.setAttribute('aria-label',desc);if(bare)el.title=desc
}
function msg(line,time=2.2){clearTimeout(timer);hide('alert',!line);put('alert',line);if(line)timer=setTimeout(()=>hide('alert'),time*1000)}
function legend(){
 document.documentElement.lang=english?'en':'zh-Hans'
 const brand=t('智能体进化探险游戏','Agent Evolution Adventure')
 document.title=loc(worlds[id].name)+' · '+brand
 put('brandtitle',brand)
 put('brandcredit',t('阿里云 AgentLoop 出品','By Alibaba Cloud AgentLoop'))
 button('language','globe',t('EN','中'),false);$('language').setAttribute('aria-label',t('English','中文'))
 button('audio',enabled?'sound':'muted',enabled?t('静音','Mute'):t('开启声音','Unmute'))
 $('audio').setAttribute('aria-pressed',String(enabled))
 $('audio').title=enabled?t('静音 · 空间音效建议佩戴耳机','Mute · Headphones recommended for spatial audio'):t('开启空间音效','Enable spatial audio')
 hide('full',!document.fullscreenEnabled)
 button('full',document.fullscreenElement?'exit':'full',document.fullscreenElement?t('退出全屏','Exit fullscreen'):t('全屏','Fullscreen'))
 button('leave','close',t('返回选择','Worlds'))
 button('unhud','eye',t('隐藏界面','Hide controls'))
 button('dismiss','close',t('关闭','Close'))
}
let readingLog=false
function stored(){
 try{return Boolean(localStorage.getItem('kunlun.descent.v1'))}catch{return false}
}
on('collection',()=>{
 if(readingLog||mode!=='home')return
 readingLog=true;collection(id,english,worlds,n=>{hub(n);start()},()=>{readingLog=false;$('collection').focus()})
})
function showLast(){
 if(id===2)return openAudit(!stored())
 const last=getRun(id)
 if(!last||readingLog)return
 readingLog=true;report(last,english,{saved:true,close:()=>{readingLog=false;$('history').focus()},restart:()=>start()})
}
on('history',showLast)
async function openAudit(example=false,part=false,inspect=false){
 if(readingLog||id!==2)return
 readingLog=true
 try{
  const [{readLog},{showReport}]=await Promise.all([import('./ridge/audit.js'),import('./ridge/report.js')])
  const run=example?await fetch(part?'ridge/whiteout.json':'ridge/descent.json').then(r=>r.json()):readLog()
  if(!run)throw Error('no run')
  if(id!==2||mode!=="home"){readingLog=false;return}
  showReport(run,english,{saved:!example,example,inspect,switchRun:()=>openAudit(true,!part),close:()=>{readingLog=false;renderHub();$('history').focus()},restart:()=>start()})
 }catch{readingLog=false;renderHub();msg(t('未能读取上次记录','Could not open the last run'))}
}
const loaded={};
function ready(n,j){
 const k=pic(n,j);
 if(!loaded[k]){
   const im=new Image(); im.src=k;
   loaded[k]=im.decode().then(()=>im).catch(e=>{delete loaded[k];throw e})
 }
 return loaded[k]
}
function preload(n){for(const f of [1,2,3])ready(n,f).catch(()=>{})}
function drawArt(f){
 const url=pic(id,f)
 $('back').src=url;
 $('art').src=url;
 $('art').alt=loc(worlds[id].name)+' · '+loc(worlds[id].kind)
 $('stage').style.setProperty('--wash',worlds[id].color)
}
// Warm only the selected landscape, after the player has stopped browsing.
let preflight=0
function prepareLandscape(){
 clearTimeout(preflight)
 const opt=q.get('intro')
 if(navigator.connection?.saveData||opt==='0'||(reduced&&opt!=='1')||
    (id===jumpWorld&&chapterStart))return
 preflight=setTimeout(()=>{
  if(mode!=='home')return
  const img=new Image();img.fetchPriority='low'
  img.src='launch/'+id+'.webp'
 },360)
}
function renderHub(){
 prepareLandscape()
 const w=worlds[id];
 legend()
 const chapterNote=id===jumpWorld&&chapterStart?'   /   '+t('分段试玩','Chapter start')+'　·　'+sceneTimes[chapterStart]+' → 03:00':''
 put('type',loc(w.kind)+chapterNote)
 const owned=ids.filter(earned)
 $('collection').querySelector('img').src=crestSrc(id)
 $('collection').querySelector('span').textContent=t('藏印册','Seals')
 $('collection').querySelector('b').textContent=owned.length+'/5'
 $('collection').setAttribute('aria-label',t('打开藏印册','Open seal collection')+' '+owned.length+'/5')
 done=new Set(owned)
 put('title',loc(w.name));put('hook',loc(w.intro))
 button('start','play',loading?t('准备中…','Loading…'):id===1?t('跃出天台','Launch'):id===2?t('开始速降','Start descent'):id===3?t('启动矿车','Ride cart'):id===4?t('开始漂流','Start paddling'):t('展翼起飞','Take flight'),false)
 hide('history',id!==2&&!getRun(id));button('history','',id===2&&!stored()?t('报告样例','Sample report'):t('上次轨迹','Last trace'),false)
 button('journal','book',t('探险手记','Field notes'),false);
 Array.from($('deck').children).forEach((b,j)=>{
  let n=j+1,v=worlds[n];b.setAttribute('aria-pressed',String(id===n));b.setAttribute('aria-label',loc(v.name));
  b.querySelector('small').textContent=(done.has(n)?'✓ ':'')+'0'+n+' / '+loc(v.phase);
  b.querySelector('strong').textContent=loc(v.name)
 })
 $('deck').setAttribute('aria-label',t('五个世界','Five worlds'))
}
function unmask(){blank=false;document.body.classList.remove('immersed')}
function hub(n){
 epoch++;loading=held=helping=false;clearTimeout(tid);unmask();msg('')
 audio.stop();mode='home';frame=value=heat=points=lastSide=flash=0;id=n
 $('stage').dataset.view=mode;hide('act');hide('dive');$('dive').replaceChildren();hide('hub',false);
 hide('brand',false);['where','leave','unhud'].forEach(k=>hide(k))
 drawArt(0);renderHub();$('start').disabled=false
 const container=$('shelf'),tile=$('deck').children[id-1]
 if(container.scrollWidth>container.clientWidth+2)container.scrollLeft+=tile.getBoundingClientRect().left+tile.clientWidth/2-innerWidth/2
 if(!reduced)$('copy').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1}],{duration:335})
 preload(id)
}
function folder(n){
 for(let i of ids){
  let b=document.createElement('button')
  b.innerHTML='<img alt="" src="'+pic(i)+'"><span class="tile"><small></small><strong></strong></span>'
  b.onpointerenter=()=>preload(i);
  b.onclick=()=>{b.blur();hub(i)}
  $('deck').appendChild(b)
 }
 hub(n)
}
function logbook(){
 const w=worlds[id]
 put('logtop',t('Loopie 的探险手记','Loopie’s field notes')+'   /   0'+id)
 put('logtitle',loc(w.name));put('logcopy',loc(w.premise))
 $('contact').replaceChildren()
 hide('contact',false)
 hide('freeDive',id!==1)
 put('freeDive',t('自由潜游 · 原版','Free dive · Classic'))
 for(let i=0;i<4;i++){
  let img=new Image();img.alt=loc(w.scenes[i]);img.src=pic(id,i);$('contact').appendChild(img)
 }
 put('loglabel','Agent '+loc(w.phase))
 put('logDetail',loc(w.lesson))
 put('notes',id===1?t('上图为概念分镜。A / D 转向，按住空格或 S 拉升，W 或 ↑ 收翼俯冲。按 J 回看飞行记录。','Concept frames above. Bank with A / D, hold Space or S to flare, W or ↑ to dive. J opens your flight log.'):id===2?t('双板速降。空格腾跃，按住 ↑ 俯冲。P 暂停选段，J 打开轨迹。','Space jumps, ↑ tucks. P selects a chapter, J opens the trace.'):id===3?t('A / D 转向，空格腾跃，↑ 加速。第二段会经历垂直升降。按 J 回看拾取预测。','A / D steer, Space jumps and ↑ boosts. Chapter 2 includes a vertical drop. J opens the evaluation.'):id===4?t('A / D 转向，空格越浪，↑ 加速。按 J 看另一种转向速度的实验结果。','Steer with A / D, jump with Space and hold ↑ to boost. J opens the experiment.'):t('A / D 转向，按住空格拉升，↑ 收翼加速。第二段有垂直升降。按 J 查看飞行轨迹。','A / D to bank, hold Space to flare and ↑ to tuck. Chapter 2 has a vertical dive. J opens your flight trace.'))
 $('log').showModal()
}
on('freeDive',()=>{if(id===1){$('log').close();enterHarbour(true)}})
function enterHarbour(classic=false){
 mode='dive';$('stage').dataset.view=mode;hide('hub');hide('dive',false)
 const fr=document.createElement('iframe');fr.allow='autoplay; fullscreen';fr.allowFullscreen=true;fr.title=loc(worlds[id].name)
 fr.src=(id===1&&classic?'harbour':id===2?'ridge':'expedition')+'/index.html?scene='+id+(english?'&lang=en':'')+(enabled?'':'&mute=1')+(q.has('lite')?'&lite=1':'')+(q.has('stills')?'&stills=1':'')+(q.has('tour')?'&tour=1':'')+(/^[01]$/.test(q.get('intro'))?'&intro='+q.get('intro'):'')+(id===jumpWorld&&chapterStart?'&chapter='+chapterStart:'')
 fr.addEventListener('load',()=>fr.focus());$('dive').appendChild(fr);fr.focus()
}
window.addEventListener('message',e=>{
 if(mode!=='dive'||e.source!==$('dive').firstElementChild?.contentWindow||e.origin!==location.origin)return
 if(!['ridgeExit','harbourExit','expeditionExit'].includes(e.data?.type))return
 if('quiet' in e.data)enabled=!e.data.quiet
 hub(id);window.focus()
})
function start(){if(mode==='home'&&!readingLog)enterHarbour()}
on('language',()=>{english=!english;drawArt(frame);if(mode==='home')renderHub()})
on('audio',()=>{enabled=!enabled;if(!enabled)audio.stop();else if(mode==='play')audio.start(id);legend();if(mode==='home')msg(enabled?t('空间声已开启 · 建议佩戴耳机','Spatial sound on · Headphones recommended'):t('已关闭环境音','Sound off'),1.3)})
on('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen()}catch{msg(t('请使用浏览器的全屏模式。','Use browser fullscreen.'))}})
document.addEventListener('fullscreenchange',legend)
on('start',start);on('journal',logbook);on('dismiss',()=>$('log').close())
function accel(k){return k===' '||k==='enter'}
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase()
 if(readingLog||e.ctrlKey||e.altKey||e.metaKey||$('log').open||mode==='dive')return
 if(k==='escape')return
 if(e.repeat){if(accel(k))e.preventDefault();return}
 if(accel(k)&&e.target.closest?.('button,a[href]'))return
 if(k==='m')return $('audio').click()
 if(mode==='home'){
  if(accel(k)){e.preventDefault();start()}
  if(k==='arrowleft'||k==='arrowright'){e.preventDefault();hub((id+(k==='arrowleft'?3:5))%5+1)}
  if(/^[1-5]$/.test(k))hub(+k)
  return
 }
})
// Scene-local airborne particles. Each mote travels through a volume in front
// of the observer. The storyboard plates stay fixed for every shot.
const sky=$('weather'),ctx=sky.getContext('2d'),flakes=[];
let w=0,h=0,ts=0,lastPaint=0,acc=0,pushed=-1
function fit(){
 const d=Math.min(1.4,devicePixelRatio||1,1800/Math.max(1,sky.clientWidth))
 w=sky.clientWidth;h=sky.clientHeight;
 sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0)
}
new ResizeObserver(fit).observe(sky);fit()
function seed(p,open=false){
 p.x=Math.random()*2.8-1.4;p.y=Math.random()*1.85-.875;
 p.z=open?.19+Math.random()*1.85:2.04;p.a=Math.random();p.b=Math.random()
}
for(let i=0;i<285;i++){let p={};seed(p,true);flakes.push(p)}
function elements(dt){
 ctx.clearRect(0,0,w,h)
 if(reduced||mode==='dive'||blank)return
 const active=mode==='play',pwr=active?heat*.9+flash*1.65:.07
 const cap=Math.min(flakes.length,Math.floor((id===2?155:id===3?90:id===4?74:56)+105*pwr))
 const wh=w*.5,hh=h*.5,f=Math.max(wh,hh)
 const base=[0,.014,.14,.26,.12,.18][id]
 const tint=[0,'#daf6ff','#fff','#ffe0a0','#e6fcff','#ffcd67'][id]
 ctx.fillStyle=ctx.strokeStyle=tint
 for(let i=0;i<cap;i++){
  const p=flakes[i],z=p.z
  const px=p.x/z*f+wh, py=p.y/z*f+hh
  p.z-=(base+pwr*.81)*(.65+p.b)*dt
  p.x+=((id===2?.32:id===5?.116:.025)+turn*.28+Math.sin(clock*2+p.b*50)*.03)*dt
  p.y+=(id===4&&frame===2?-.66:id===4?.35:id===1?.92:id===2?.087:id===3?-.14:.1)*dt*(p.a+.45)
  if(p.z<.16){seed(p);continue}
  const x=p.x/p.z*f+wh,y=p.y/p.z*f+hh
  if(x<0||x>w||y<0||y>h)continue
  const a=Math.min(1,(2.04-p.z)*3,(p.z-.16)*4)*(.24+p.a*.59)*(active?.84:.58)
  ctx.globalAlpha=a
  const r=Math.min(4,(.5+p.a*1.5)/p.z)
  if(id===5){
   const a0=clock*3.4+p.a*140
   ctx.beginPath();ctx.ellipse(x,y,r*(.21+Math.abs(Math.sin(a0))),r*2.1,a0*.53,0,2*Math.PI);ctx.fill()
  }else if(id===1){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2.8,y+6*r);ctx.lineWidth=.51;ctx.stroke()
  }else if(id===4&&frame!==1){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=.72;ctx.stroke()
  }else{
   ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x+.2,y+.2);ctx.lineWidth=r*1.05;ctx.lineCap='round';ctx.stroke()
  }
 }
 ctx.globalAlpha=1
}
function tick(now){
 requestAnimationFrame(tick)
 if(document.hidden||mode==='dive'||$('log').open){ts=now;return}
 const dt=Math.max(0,Math.min(.1,(now-ts)*.001))
 ts=now;clock+=dt;acc+=dt
 if(flash>0||$('blink').style.opacity!=='0'){
   flash=Math.max(0,flash-dt*2.3)
   $('blink').style.opacity=reduced?'0':String(flash*flash*.52)
 }
 if(now-lastPaint>(mode==='play'?16:33)){elements(acc);lastPaint=now;acc=0}
}
folder(id);requestAnimationFrame(tick)
if(q.has('collection'))$('collection').click()
else if(q.has('trace')&&(id===2||getRun(id)))showLast()
else if(id===2&&['sample','chapter'].includes(q.get('audit')))openAudit(true,q.get('audit')==='chapter',q.get('seal')==='loopie')

