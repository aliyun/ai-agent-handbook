import {review,stamp,storageKey,windows} from './audit.js'
import {makeCrest} from './crest.js'

const file=path=>new URL(path,import.meta.url).href
const n2=x=>String(x).padStart(2,'0')
const elapsed=t=>stamp(t)+'.'+String(Math.floor((t*1000+1e-6)%1000)).padStart(3,'0').slice(0,2)
const num=(n,d=1)=>Number(n).toFixed(d)
const safe=value=>String(value).replace(/[<>&"']/g,x=>'&#'+x.charCodeAt(0)+';')
const signed=x=>Math.abs(x)<.005?'0.00 m':((x>0?'+':'')+num(x,2))+' m'
function download(log){
 let target=document
 try{if(window.parent!==window&&parent.location.origin===location.origin)target=parent.document}catch{}
 const link=target.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(log,null,2)],{type:'application/json'}))
 link.download='Kunlun-'+new Date(log.startedAt).toISOString().replace(/[:.]/g,'-')+'.json'
 target.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export function showReport(log,en,opts={}){
 const L=(cn,us)=>en?us:cn
 const {proof,actions,palm,fork,rescue,gates,hits,checks,status,count}=review(log)
 const full=!log.begin,verified=status==='verified'
 const qs=(el,id)=>el.querySelector(id)
 const cnNames=[L('授权范围','Authorization'),L('改旗记录','Change log'),L('红旗去向','Destination')]
 const device={keyboard:L('键盘','Keyboard'),touch:L('触控','Touch')}
 const source={manual:L('手动转向','Steering'),player:L('玩家','Player'),cruise:L('自动巡游','Auto tour'),coast:L('未转向','Coasting'),safety:L('系统避险','Safety assist'),story:L('剧情','Story'),system:L('系统','System')}
 const legend=['manual','cruise','coast','safety']
 const moves={left:L('左转','Left'),right:L('右转','Right'),jump:L('腾跃','Jump'),tuck:L('俯冲','Tuck')}
 const total=type=>actions.filter(a=>a.action===type).length
 const contact=proof[0]&&palm
 const proofText=[
  L('许可 K-07 允许引路员岚在 00:34–02:00 将冰谷出口的红旗移至雪檐。','Permit K-07 lets Lan reroute the glacier exit toward the cornice from 00:34 to 02:00.'),
  L('01:01，引路员岚使用许可 K-07 移动红旗，留下变更记录 F-19。','At 01:01, guide Lan moved the flags under K-07, creating change F-19.'),
  L('记录 F-19 显示，冰谷出口的红旗从蓝旗旧桥改指断崖雪檐。','In F-19, the new flags at the glacier exit point to the cornice instead of the old bridge.')
 ]
 const where=[L('悬钟古道','The hanging bells'),L('蓝冰裂谷','Glacier passage'),L('白色风暴','Whiteout')]
 const title=verified?L('改道授权已核实','Reroute verified'):status==='conflict'?L('改道记录有冲突','Records disagree'):L('改道授权待核实','Unverified reroute')
 const missing=cnNames.filter((_,i)=>!proof[i]).concat(!palm?[L('掌心印纹','Palm crest')]:[]).join(L('、',', '))
 const subtitle=verified?L('岚按守山人的授权及时改道。掌心的三峰纹与 Loopie 金印吻合。','Lan moved the flags within the guardian’s permit window. The palm and Loopie seal bear the same three peaks.'):status==='conflict'?L('印纹、身份、时限或改动范围不一致。','A mark, identity, time or route does not match.'):L('缺少'+missing+'。仅凭抵达金殿，无法确认改道是否获准。','Missing evidence — '+missing+'. Reaching the palace alone cannot prove authorization.')
 const crossings=log.events.filter(e=>e.kind==='crossing')
 const bridge=log.events.find(e=>e.kind==='bridge')
 const blueSide=fork?.lane==='blue'||crossings.some(e=>e.lane==='blue')
 const laneLabel=e=>e.lane==='blue'?L('靠近蓝旗旧桥','Blue bridge side'):L('经过红旗一侧','Red flag side')
 const forkLabel=!fork?L('未经过岔口','Fork not covered'):rescue?L('系统避开了断桥','Safety assist intervened'):blueSide&&bridge?.lane==='red'?L('断桥前回到红旗侧','Back on the red side'):laneLabel(fork)
 const instant=fork?L('01:25–01:27 岔口','01:25–01:27 Fork'):L('分段滑行','Chapter run')
 const routeChange=bridge?[fork,...crossings].map(e=>e.lane==='blue'?L('蓝旗','Blue'):L('红旗','Red')).join(' → '):''
 const forkNote=fork?(bridge?routeChange+(rescue?L(' · 系统接管 2 秒',' · Safety assist for 2 s'):L(' · 未触发避险',' · No intervention')):source[fork.src]+' · '+signed(fork.x)):L('此段从岔口之后开始，没有记录路线选择。','The run began beyond the fork. No choice was recorded.')
 const host=document.createElement('div')
 host.id='ridge-log'
 const shadow=host.attachShadow({mode:'open'})
 const icon=makeCrest().toDataURL()
 const zoomLabel=L('放大查看 Loopie 金印','Inspect the Loopie seal')
 const itemName=L('Loopie 金印','Loopie seal')
 const firstSeal=hits[0]
 const started=new Date(log.startedAt).toLocaleString(en?'en-GB':'zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
 const badge=(label,val,hint)=>`<div class="stat"><small>${label}</small><b>${val}</b><span>${hint}</span></div>`
 const proofCards=proof.map((e,i)=>{
  const [a,b]=windows[i]
  const missed=gates.some(g=>g.gate>=a&&g.gate<=b)
  const meta=e?elapsed(e.t)+'　·　'+L('旗门 ','Gate ')+n2(e.gate):missed?L('未拾取','Missed'):L('未经过','Skipped')
  return `<button class="evidence ${!e?'lost':''}" data-proof="${i}">
   <span class="cap"><img alt="" src="${icon}"><span><b>${cnNames[i]}</b><small>${meta}</small></span>
   </span>
   <span class="desc">${e?proofText[i]:L('在「'+where[i]+'」穿过第 '+a+'–'+b+' 道旗门中的任意一道，补齐这组线索。','Pass one gate from '+a+' to '+b+' in '+where[i]+' to recover this clue.')}</span></button>`
 }).join('')
 const mode=opts.example?full?L('全程实测','Full test run'):L('分段实测','Chapter test'):full?L('全程','Full run'):L('分段','Chapter')
 const crestLine=checks[0]===true?L('02:08　山神掌心的三峰纹与许可 K-07 吻合。','02:08　The three peaks on the palm match K-07.'):contact?L('掌心印纹与许可不符。','The crest differs from the permit.'):palm?L('02:08　掌心出现三峰纹。还需要授权金印进行比对。','02:08　The palm bears three peaks. The permit is needed for comparison.'):L('本段没有经过山神掌心，无法比对印纹。','This run missed the palm. Its crest cannot be compared.')
 const actionSummary=['left','right','jump','tuck'].map(k=>moves[k]+' '+total(k)).join(' · ')
 const counts=legend.filter(k=>log.seconds[k]>0).map(k=>`<span class="key ${k}">${source[k]} ${num(log.seconds[k])} s</span>`).join('')
 const stepTitle=opts.example?L('昆仑雪脊 · 审计样例','Kunlun Ridge · Sample audit'):L('昆仑雪脊 · 审计报告','Kunlun Ridge · Audit report')
 const resources=`<link rel="stylesheet" href="${file('report.css')}">`
 shadow.innerHTML=`${resources}<dialog aria-label="${stepTitle}" style="visibility:hidden" lang="${en?'en':'zh-CN'}">
 <div class="sheet">
 <header><h1><button id="magnify" aria-label="${zoomLabel}" title="${zoomLabel}"><img alt="" src="${icon}"></button>${stepTitle}</h1><div class="tools"><button id="json"><svg viewBox="0 0 24 24"><path d="M12 3v11m-5-4 5 5 5-5M4 15v5h16v-5"/></svg>${L('下载记录','Save JSON')}</button><button id="close" aria-label="${L('关闭报告','Close report')}" autofocus>×</button></div></header>
 <div class="hero">
  <div class="scene"></div>
  <div class="title"><div class="kicker">${mode}　/　${stamp(log.begin)} – 03:00　 ·　${safe(started)}</div>
  <h2>${title}</h2><p>${subtitle}</p></div>
 </div>
 <div class="body">
  <section class="stats">
    ${badge(L('金印','Seals'),hits.length+' <em>/ '+gates.length+'</em>',L('错过 '+(gates.length-hits.length)+' 道旗门',(gates.length-hits.length)+' missed'))}
    ${badge(L('玩家操作','Player inputs'),actions.length,actionSummary)}
    ${badge(instant,forkLabel,forkNote)}
  </section>
  <section class="case">
   <div class="head"><h3>${L('谁改了路标？','Who moved the flags?')}</h3><small>${L('已找回','Evidence')}　${count} / 3</small></div>
   <div class="grid">${proofCards}</div>
   <div class="clasp"><p class="match">${crestLine}</p><button id="inspect"><svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.4" cy="8.4" r="5.9"/><path d="M13 13l4.8 4.8M5.7 8.4h5.4M8.4 5.7v5.4"/></svg>${L('查看金印','Inspect seal')}</button></div>
  </section>
  <section class="track">
   <div class="head"><h3>${L('本局滑行轨迹','Run trace')}</h3><div class="legend">${counts}</div></div>
   <div class="plot"><div class="axis"><span>${L('右','R')}</span><span>0</span><span>${L('左','L')}</span></div><div class="graph"></div></div>
   <div class="peek"><button id="tracePlay"></button><b id="point"></b><span>${L('拖动查看位置 · 金点为拾取，空圈为错过','Scrub position · Gold = collected, hollow = missed')}</span></div>
  <p id="traceEvent"></p></section>
  <section class="log">
   <div class="head"><h3>${L('事件记录','Event log')}</h3><div class="filters"></div></div>
   <div class="list"></div><button class="more"></button>
  </section>
  <div class="note"><strong>Agent ${L('审计','audit')}</strong>${L('红旗代表指令，金印记录授权，轨迹记录执行。审计要把同一次变更的操作人、时间、授权范围和实际去向对应起来。','Flags are instructions, seals document authority and the trail shows execution. Match the actor, time, scope and outcome to the same change.')}</div>
  <div class="privacy">${L('时间按关卡时钟计算，暂停不计时。转向时长按控制来源统计。剧情与授权属于关卡设定。','Times use the game clock, excluding pauses. Steering time is grouped by source. Story and permits are fictional.')}<br>${opts.example?L('数据来自测试滑行。样例不会覆盖你的记录。','From a playtest. This example will not replace your run.'):opts.saved?L('仅在此浏览器保留最近一局，下一次抵达终点会覆盖。','Only the latest finish is kept in this browser.'):L('本局未写入浏览器存储，请在离开前下载记录。','Storage unavailable. Save your data before leaving.')}${opts.saved?' <button id="del">'+L('清除记录','Clear record')+'</button>':''}</div>
 </div>
 </div>
 <footer>${opts.example?'<button id="compare">'+(full?L('对比分段记录','Compare chapter'):L('对比全程记录','Compare full run'))+'</button>':''}<span>${L('智能体进化探险游戏　 /　 02　 昆仑雪脊','AGENT EVOLUTION ADVENTURE　 /　 02　 KUNLUN')}</span><div><button id="home">${opts.exit?L('返回五境','Worlds'):L('收起报告','Close')}</button><button id="replay">${opts.example?L('开始速降','Start descent'):L('再滑一次','Ski again')}</button></div></footer>
 <div class="portrait" hidden>
  <button id="unzoom" aria-label="${L('关闭金印特写','Close seal detail')}">×</button>
  <div class="mint">
   <img src="${icon}" alt="${L('蓝白色的 Loopie 头像镶在金色外圈里，下方是三峰纹','Blue and white Loopie in a gold setting above three peaks')}">
  </div>
  <div class="imprint">
   <div class="kicker">${L('昆仑雪脊','KUNLUN RIDGE')}　 /　 02</div>
   <h2>${itemName}</h2>
   <p>${L('Loopie 头像下方的三峰纹，是守山人留下的授权印记。','Look below Loopie’s smile. The three peaks are the guardian’s mark of approval.')}</p>
   <div class="origin">${firstSeal?L('首次拾取','First collected')+'　'+elapsed(firstSeal.t)+'　·　'+L('旗门 ','Gate ')+n2(firstSeal.gate):L('本局未拾取金印','No seal collected on this run')}</div>
   <button id="seeLog">${opts.example?L('查看审计样例','View sample report'):L('返回审计报告','Back to report')}</button>
  </div>
 </div>
 </dialog>`
 const $=s=>qs(shadow,s)
 const modal=$('dialog')
 let disposed=false,handle=0
 function dismiss(){
  if(disposed)return
  disposed=true;cancelAnimationFrame(handle)
  modal.close();host.remove();opts.close?.()
 }
 $('#home').onclick=()=>{dismiss();opts.exit?.()}
 $('#replay').onclick=()=>{dismiss();opts.restart?.()}
 $('#close').onclick=dismiss
 function inspect(yes){
  if(yes)stop();modal.classList.toggle('zoom',yes)
  modal.setAttribute('aria-label',yes?itemName:stepTitle)
  $('.sheet').hidden=$('footer').hidden=yes
  $('.portrait').hidden=!yes
  if(modal.open)$(yes?'#seeLog':'#magnify').focus({preventScroll:true})
 }
 $('#inspect').onclick=$('#magnify').onclick=()=>inspect(true)
 $('#unzoom').onclick=$('#seeLog').onclick=()=>inspect(false)
 modal.oncancel=e=>{e.preventDefault();if(modal.classList.contains('zoom'))inspect(false);else dismiss()}
 if(opts.example)$('#compare').onclick=()=>{dismiss();opts.switchRun()}
 $('#json').onclick=()=>download(log)
 if($('#del'))$('#del').onclick=function(){
  if(!this.dataset.sure){this.dataset.sure='1';this.textContent=L('确认清除？','Confirm removal?');return}
  try{
   const curr=JSON.parse(localStorage.getItem(storageKey))
   if(curr?.startedAt===log.startedAt)localStorage.removeItem(storageKey)
   opts.onClear?.();this.parentNode.textContent=L('已清除本机记录，当前报告仍可下载。','Local copy removed. This report is still available to download.')
  }catch{this.textContent=L('清除失败','Could not remove')}
 }

 const samples=log.samples, graph=$('.graph')
 const X=t=>Math.max(0,Math.min(1,(t-log.begin)/(180-log.begin))),Y=x=>50-x*7.8
 const xx=t=>num(X(t)*1000,1)
 const strokes=[],marks=[]
 for(let i=1;i<samples.length;i++){
  const a=samples[i-1],b=samples[i]
  if(strokes.at(-1)?.src!==b.src)strokes.push({src:b.src,pts:[xx(a.t)+','+Y(a.x)]})
  strokes.at(-1).pts.push(xx(b.t)+','+num(Y(b.x)))
 }
 const milestones=[[85,L('岔口','Fork')],[128,L('掌心','Palm')]]
 for(const [t,word] of milestones)if(t>log.begin+6){
  marks.push(`<span class="landmark" style="left:${X(t)*100}%">${word}</span>`)
 }
 const border=[0,.25,.5,.75,1]
 graph.innerHTML=`<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
 ${border.map(r=>'<path d="M'+1000*r+' 0V100"/>').join('')}
 <path d="M0 50H1000" stroke-dasharray="5 5"/>
 ${strokes.map(line=>`<polyline class="${safe(line.src)}" points="${line.pts.join(' ')}"/>`).join('')}
 </svg>${marks.join('')}${gates.map(g=>`<i class="dot ${g.hit?'ok':''}" style="left:${X(g.t)*100}%;top:${Y(g.x)}%"></i>`).join('')}
 <span id="pin"></span>
 <div class="times">${border.map(r=>'<span>'+stamp(log.begin+r*(180-log.begin))+'</span>').join('')}</div>
 <input aria-label="${L('回看轨迹','Inspect trail')}" type="range" min="0" max="${samples.length-1}" step="1">`
 const input=$('input')
 function pin(t){
  let i=Math.round((t-log.begin)*4)
  i=Math.max(0,Math.min(i,samples.length-1))
  const z=samples[i]
  input.value=i
  $('#pin').style.left=X(z.t)*100+'%'
  $('#pin').style.setProperty('--y',Y(z.x)+'%')
  $('#point').textContent=elapsed(z.t)+'　'+num(z.s,0)+' m　·　'+L('横移 ','Offset ')+signed(z.x)+'　·　'+source[z.src]
  input.setAttribute('aria-valuetext',$('#point').textContent)
  const e=events.findLast(item=>item.t<=t+.001)
  $('#traceEvent').textContent=e?elapsed(e.t)+'　'+describe(e).join('　'):''
 }
 input.oninput=()=>{stop();pin(samples[+input.value].t)}
 const preset={
  issued:proof[0]?L('签发 K-07，授权岚改旗','K-07 granted to Lan'):L('山谷里传来钟声','A bell sounds in the valley'),
  moved:proof[1]?L('岚改动红旗，写入 F-19','Lan moves the flags, logging F-19'):L('冰谷的路标发生变化','The glacier markers change'),
  collapse:L('雪崩切断蓝旗旧桥','Avalanche cuts the old bridge'),
  drop:L('雪檐断裂，进入下坠段','The cornice breaks. Free fall begins'),
  palm:L('掌心浮现 Loopie 金印','The Loopie seal appears in the palm'),
  catch:L('山神托住了雪道','The guardian catches the trail'),
  pause:L('暂停计时','Clock paused'),resume:L('恢复计时','Clock resumed'),
  lip:L('雪坡抛起雪板','A ridge lifts the skis'),
  rescue:L('系统接管转向 2 秒，避开断桥','Safety assist steers away from the bridge for 2 s')
 }
 const describe=e=>{
  if(e.kind==='input')return [moves[e.action],device[e.device]+(e.duration!=null?' · '+num(e.duration,2)+' s':'')]
  if(e.kind==='assist')return [e.on?L('开启自动巡游','Auto tour on'):L('关闭自动巡游','Auto tour off'),'']
  if(e.kind==='gate'){
   const part=proof.findIndex(item=>item===e)
   return [L('旗门 ','Gate ')+n2(e.gate)+'　'+(e.hit?L('拾得金印','Collected'):L('错过','Missed'))+(part<0?'':' · '+cnNames[part]),L('距旗门中心 ','Gate offset ')+signed(e.offset)]
  }
  if(e.kind==='autotuck')return [L('自动压低重心','Automatic tuck'),num(e.duration,2)+' s']
  if(['fork','crossing','bridge'].includes(e.kind))return [(e.kind==='bridge'?L('断桥时 · ','At collapse · '):e.kind==='crossing'?L('横移 · ','Crossed · '):L('进入岔口 · ','Fork · '))+laneLabel(e),L('横向位置 ','Position ')+signed(e.x)]
  return [preset[e.kind]||e.kind,e.kind==='rescue'?signed(e.x):'']
 }
 const events=log.events
 function stop(){cancelAnimationFrame(handle);handle=0;$('#tracePlay').textContent=L('回放 4×','Play 4×')}
 $('#tracePlay').onclick=()=>{
  if(handle)return stop()
  const from=samples[+input.value].t>=179.99?log.begin:samples[+input.value].t,at=performance.now()
  $('#tracePlay').textContent=L('暂停','Pause')
  $('.row.active')?.classList.remove('active')
  const frame=now=>{const t=Math.min(180,from+(now-at)*.004);pin(t);if(t<180)handle=requestAnimationFrame(frame);else stop()}
  handle=requestAnimationFrame(frame)
 }
 stop();pin(fork?.t??actions[0]?.t??log.begin)
 const filters=[
  [L('关键事件','Key events'),e=>!!e.seal&&proof.includes(e)||['story','safety'].includes(e.src)&&e.kind!=='gate'||['fork','crossing','bridge'].includes(e.kind)],
  [L('玩家操作','Inputs'),e=>e.kind==='input'],
  [L('旗门','Gates'),e=>e.kind==='gate'],
  [L('全部','All'),()=>true]
 ]
 let current=[],shown=0
 const go=el=>el.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 function more(){
  for(const e of current.slice(shown,shown+8)){
   const row=document.createElement('button')
   const [primary,extra]=describe(e)
   row.className='row'
   row.innerHTML=`<time>${elapsed(e.t)}</time><span class="src ${safe(e.src)}">${safe(source[e.src])}</span><span>${safe(primary)}</span><span class="extra">${safe(extra)}</span>`
   row.onclick=()=>{stop();pin(e.t);go($('.track'));$('.row.active')?.classList.remove('active');row.classList.add('active')}
   $('.list').append(row)
  }
  shown+=8
  $('.more').hidden=shown>=current.length
  $('.more').textContent=L('更多记录','Show more')
 }
 function select(i,range){
  Array.from($('.filters').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i&&!range)))
  $('.list').replaceChildren()
  current=events.filter(range||filters[i][1]);shown=0
  if(!current.length){
   const p=document.createElement('p')
   p.textContent=i===1?L('本局没有手动滑行动作。','No manual ski inputs on this run.'):L('这段滑行未经过相关事件。','This part of the run did not include these events.')
   $('.list').append(p)
  }
  more()
 }
 for(const [i,[name,fn]] of filters.entries()){
  const b=document.createElement('button');b.textContent=name+' '+events.filter(fn).length
  b.onclick=()=>select(i);$('.filters').append(b)
 }
 $('.more').onclick=more;select(0)
 shadow.querySelectorAll('.evidence').forEach((b,i)=>b.onclick=()=>{
  const [a,z]=windows[i]
  select(2,e=>e.kind==='gate'&&e.gate>=a&&e.gate<=z)
  if(proof[i]||current.length)pin((proof[i]||current[0]).t)
  go($('.log'))
 })
 document.body.append(host)
 const reveal=()=>{if(!disposed){modal.style.removeProperty('visibility');if(opts.inspect)inspect(true);modal.showModal();$('.sheet').scrollTop=0}}
 if($('link').sheet)reveal()
 else{$('link').onload=reveal;$('link').onerror=reveal}
}

