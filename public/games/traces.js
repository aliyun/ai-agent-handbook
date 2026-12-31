import {makeCrest} from './ridge/crest.js'
export const seals=[null,['潮汐灯印','Beacon'],['昆仑金印','Three Peaks'],['赤铜日印','Copper Sun'],['碧玉流印','Jade Current'],['星银鲸印','Silver Fluke']]
export const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const fix=n=>+n.toFixed(3)
const key=id=>'loopie.path.v2.'+id
// An initial position lock can precede a loss; only a later lock restores it.
export function signalOutage({events,begin,initialSignal}){
 const loss=events.find(e=>e.kind==='signal'&&e.state==='lost')
 const lostAt=loss?.t??(initialSignal==='lost'?begin:Infinity)
 const recovery=events.find(e=>e.kind==='signal'&&e.state==='fixed'&&e.t>=lostAt)
 return {loss,lostAt,recovery,restoredAt:recovery?.t??Infinity}
}
export function getRun(id){
 try{
  const r=JSON.parse(localStorage.getItem(key(id)))
  if(r?.id===id&&r.events?.length&&Array.isArray(r.samples)&&r.version===2)return r
 }catch{}
}
export function earned(id){
 try{
  if(localStorage.getItem('loopie.seal.'+id))return true
  if(id===2){
   const run=JSON.parse(localStorage.getItem('kunlun.descent.v1'))
   if(run&&run.begin===0&&run.end===180&&run.events.some(e=>e.kind==='gate'&&e.hit))return award(2)
  }
 }catch{}
 return false
}
export function award(id){
 try{localStorage.setItem('loopie.seal.'+id,new Date().toISOString());return true}catch{return false}
}
export function recorder(id,begin=0){
 const run={id,version:2,traceId:'L0'+id+'-'+Date.now().toString(36).toUpperCase(),startedAt:new Date().toISOString(),begin,end:begin,complete:false,won:false,
  units:id===1?{t:'active dive seconds',x:'world X (m)',s:'world Z (m)',depth:'depth (m)',yaw:'radians'}:{t:'game seconds',s:'course metres',x:'lateral movement (-1 left to +1 right)',speed:'m/s'},
  samples:[],events:[]}
 let next=begin
 function sample(t,x,s,src,data={},force=false){
  run.end=fix(t)
  if(!force&&t+.00001<next)return
  const p={t:fix(t),x:fix(x),s:fix(s),src,...data}
  if(run.samples.at(-1)?.t===p.t&&!data.break)run.samples.pop()
  run.samples.push(p)
  next=t+.245
 }
 function event(t,src,kind,title,detail=['',''],more={}){
  const item={t:fix(t),src,kind,title,detail,...more}
  run.events.push(item)
  run.end=Math.max(run.end,item.t)
  return item
 }
 function save(){
  if(!run.events.length)return false
  run.savedAt=new Date().toISOString()
  if(run.won&&!earned(id))award(id)
  try{localStorage.setItem(key(id),JSON.stringify(run));return true}catch{return false}
 }
 return {run,event,sample,save}
}
const icons={}
export const crestSrc=id=>icons[id]||=(makeCrest(id).toDataURL('image/webp',.95))
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function report(run,en,opts={}){
 const L=(a,b)=>en?b:a, text=p=>safe(p?.[+en]??'')
 const {id,samples:pts,events:ev,begin,end}=run
 const jet=id===1&&run.mode==='jet'
 const flying=jet||id===5&&run.mode==='wingsuit'&&pts.some(p=>Number.isFinite(p.altitude))
 const phase=[null,jet?['飞行轨迹','Flight path']:['潜游轨迹','Dive path'],['滑行轨迹','Ski path'],['滑行轨迹','Cart path'],['漂流轨迹','Kayak path'],flying?['飞行轨迹','Flight path']:['骑行轨迹','Bike path']]
 const title=[null,jet?['霓湾 · 观测记录','Neon Bay · Observation']:['沉港 · 观测记录','Harbour · Observation'],['雪脊 · 滑行记录','Ridge · Live trace'],['日轮 · 评估报告','Sun · Evaluation'],['天河 · 实验报告','River · Experiment'],['鲸城 · 优化报告','Sky · Optimization']]
 const now=opts.live, manual=ev.filter(e=>e.src==='player'), picks=ev.filter(e=>e.kind==='target'&&e.hit)
 const shell=document.createElement('div'),sh=shell.attachShadow({mode:'open'})
 document.body.append(shell)
 const srcNames={manual:['手动转向','Steering'],safety:['自动避险','Safety'],cruise:['自动巡游','Auto tour'],player:['手动','Player'],system:['系统','System'],world:['环境','World'],auto:['巡游','Tour'],coast:['惯性','Coast'],assist:['辅助','Assist'],view:['取景','View']}
 const src=n=>text(srcNames[n])
 const accent=['','#7be5e7','#bce0ff','#ffd28b','#88e7c0','#b1c9ff'][id]
 const metric=(label,value)=>`<span><b>${safe(value)}</b>${label}</span>`
 const inspect=run.insight||['','']
 const scooter=id===1&&run.mode==='scooter',dive=id===1&&!scooter&&!jet,tracked=scooter||jet
 const {lostAt,restoredAt}=tracked?signalOutage(run):{}
 const lostSpan=tracked&&lostAt<Math.min(restoredAt,end)
 const riverTrial=id===4&&pts.some(p=>Number.isFinite(p.variantX))
 const routeEvents=(tracked||id===3||id===4||id===5)&&ev.some(e=>e.kind==='incident')
 sh.innerHTML=`<style>
 :host{all:initial}*{box-sizing:border-box}dialog{--gold:#ffdb91;--tone:${accent};color-scheme:dark;padding:0;max-width:none;max-height:94dvh;width:min(970px,96vw);margin:auto;border:1px solid #95bed747;border-radius:22px;background:linear-gradient(140deg,#142d3d,#0b1826 47%,#081320);color:#edf7ff;box-shadow:0 24px 100px #0009;font:15px/1.55 system-ui,"PingFang SC",sans-serif;overscroll-behavior:contain}dialog::backdrop{background:#020b16bb;backdrop-filter:blur(8px)}
 h2,h3,p{margin:0}button,input{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
 button{border:1px solid #b3cfec3b;background:#ffffff07;border-radius:30px;font-weight:600;padding:8px 15px;white-space:nowrap}button:hover,button.on{background:#ffffff1c;border-color:var(--tone)}button:focus-visible,input:focus-visible{outline:2px solid var(--gold);outline-offset:1px}
 .area{padding:0 clamp(16px,3vw,32px) 20px}header,footer,.row,.bar,.read,.actions{display:flex;align-items:center;gap:10px}header,footer,.bar,.read{justify-content:space-between;flex-wrap:wrap}header,footer{padding:16px clamp(16px,3vw,32px);background:#0e2131fa;z-index:2}header{border-bottom:1px solid #c4d5e51f;position:sticky;top:0}footer{border-top:1px solid #c4d5e51f;position:sticky;bottom:0}h2{font-size:clamp(19px,2vw,25px);letter-spacing:.02em}h3{font-size:17px}small,.muted{color:#adc3d5;font-size:12px}header small,.num,.elapsed{font:12px/1.45 ui-monospace,monospace;letter-spacing:.04em;color:var(--tone)}.coin{width:54px;height:54px;filter:drop-shadow(0 2px 8px #050c15)}.hero{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:16px 0}.hero p{font-size:14px;max-width:60ch}.hero strong{display:block;color:var(--gold);font-size:15px;margin-bottom:4px}.metrics{display:flex;gap:25px;flex-shrink:0}.metrics span{font-size:12px;color:#bcd0df}.metrics b{display:block;font:600 22px/1.4 ui-monospace,monospace;color:#fff}
 .cross{font-size:22px;line-height:1;padding:8px 12px}#route{padding:14px 16px 9px;border:1px solid #b5d4f127;background:#05132088;border-radius:15px;scroll-margin:100px 0}.read{gap:6px;margin-top:4px;padding:0 2px}.trail{position:relative;margin-top:8px;min-height:104px;height:clamp(94px,16vh,155px);background:linear-gradient(#ffffff09 1px,transparent 1px) 0 50%/100% 33%,linear-gradient(90deg,#ffffff09 1px,transparent 1px) 0 0/8.33333% 100%;cursor:crosshair;touch-action:none}.trail svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.point{position:absolute;transform:translate(-50%,-50%);width:8px;height:8px;background:var(--tone);box-shadow:0 0 0 2px #081725;border-radius:50%;pointer-events:none}.point.miss{background:#ff956e}.point.gold{background:var(--gold)}.point.goal{background:none;border:1.5px solid #f9f9f9bf;box-shadow:none;width:15px;height:15px}.pin{width:13px;height:13px;border:2px solid white;box-shadow:0 0 0 4px #ffffff32,0 0 12px #d1fafa;z-index:1}.cursor{position:absolute;height:100%;top:0;border-left:1px dashed white;pointer-events:none}
 .ctrl{margin:8px 0 4px;display:flex;align-items:center;gap:10px}.ctrl button{font-size:12px;min-width:62px;padding:4px 8px}.ctrl input{min-width:50px;flex:1;accent-color:var(--tone);margin:0;touch-action:none}.caption{color:var(--tone);font-size:13px;min-height:20px}.tabs{display:flex;gap:6px;overflow-x:auto;padding:2px}.tabs button{padding:5px 11px;font-size:13px;color:#c9d7e7}.tabs button.on{color:var(--tone)}.filters{margin:17px 0 8px}.evs{overflow-y:auto;max-height:clamp(150px,24vh,280px);padding-right:4px;scrollbar-color:#638098 transparent}
 .evs button{display:grid;grid-template-columns:80px 60px minmax(110px,1fr) 1.7fr;align-items:center;gap:10px;text-align:left;white-space:normal;border:0;border-bottom:1px solid #ffffff18;border-radius:0;padding:10px 8px;width:100%;font-size:13px;background:transparent;font-weight:500}.evs button:hover,.evs button.active{background:#aad5fb13}.evs button.active{box-shadow:inset 3px 0 var(--tone)}.evs em{color:#c0d6e6;font:12px system-ui}.evs .player,.evs .ok{color:var(--gold)}.evs .miss{color:#ffaf8f}.evs p{padding:15px 0;font-size:13px;color:#b1c5d7}
 .main{background:var(--gold);color:#121c27;border-color:transparent}.main:hover{background:#fff1ca}.footnote{color:#adc3d5;font-size:12px;max-width:46%} .actions{gap:6px;flex-wrap:wrap}
 @media(max-width:700px){.hero{flex-wrap:wrap;gap:10px}.hero p{font-size:13px}.metrics{gap:22px}.metrics b{font-size:17px}.coin{width:38px;height:38px}.evs button{grid-template-columns:65px 53px 1fr;gap:4px}.evs button small{grid-column:2/4}.evs button .num{font-size:11px}header,footer{padding:11px 14px}.area{padding-inline:14px}#route{padding:11px}.footnote{max-width:none}.row{gap:6px}.tabs button{padding:5px 8px}header small{font-size:10px}button{padding:7px 11px;font-size:13px}.trail{height:110px}.actions{gap:4px}footer{position:static}.filters{gap:5px}dialog{max-height:96dvh;border-radius:16px}}
 @media(max-height:530px){header,footer{position:static}.trail{height:105px}}
 </style><dialog aria-labelledby="heading"><header><div class="row"><img class="coin" alt="Loopie" src="${crestSrc(id)}"><div><small>AGENTLOOP　/　${safe(run.traceId)}</small><h2 id="heading">${text(title[id])}</h2></div></div><button class="cross" aria-label="${L('关闭','Close')}">×</button></header>
 <div class="area"><section class="hero"><p><strong>${run.won?L('已收藏 · ','Collected · ')+text(seals[id]):now?L('本局进行中','Run in progress'):run.complete?L('已完成','Finished'):L('分段记录','Partial run')}</strong>${text(inspect)}</p>
 <div class="metrics">${metric(L('有效时长','Active time'),clock(end-begin))}${metric(L('手动操作','Inputs'),manual.length)}${metric(dive?L('到达地标','Landmarks'):L('拾取印记','Seals'),dive?new Set(ev.filter(e=>e.kind==='site').map(e=>e.site)).size:picks.length)}</div></section>
 <section id="route"><div class="bar"><h3>${text(phase[id])}</h3><small>${dive?L('俯视图 · 虚线表示切换地标','Plan view · dashed lines are jumps'):jet?L('实线为转向，虚线为海拔，阴影为失联时段','Steering, dashed altitude and shaded signal loss'):flying?L('实线为转向，虚线为相对起点的高度','Solid for steering, dashed for height relative to takeoff'):scooter?L('实线为转向，虚线为深度，金色命中，橙色错过','Solid for steering, dashed for depth. Gold hits, orange misses.')+(lostSpan?L(' · 阴影为失联时段',' · Shaded while offline'):''):riverTrial?L('上方为右侧 · 实线为本次轨迹，白色虚线为转向加快 20% 的模拟','Right is up · solid for actual, white dashes for +20% steering'):L('上方为右侧 · 空圈为目标，金色命中，橙色错过','Right is up · rings are targets, gold hits, orange misses')}</small></div>
 <div class="trail"></div><div class="read"><span class="num" id="position"></span><span class="muted" id="status"></span></div>
 <div class="ctrl"><button id="play"></button><span class="elapsed">${clock(begin)}</span><input type="range" min="0" max="${Math.max(0,end-begin)}" step=".01" value="0" aria-label="${L('回看轨迹','Inspect trail')}"><span class="elapsed">${clock(end)}</span></div><p class="caption"></p></section>
 <div class="bar filters"><h3>${L('事件记录','Event log')} <small>${ev.length}</small></h3><div class="tabs"></div></div><div class="evs"></div></div>
 <footer><span class="footnote">${opts.saved?L('记录仅保留在本机，每关保留最近一局。','Latest run per world, on this device only.'):L('当前记录尚未写入本机，可导出保存。','Not saved locally. Export to keep this trace.')}</span>
 <div class="actions"><button id="json">${L('导出 JSON','Export JSON')}</button>${opts.home?'<button id="home">'+L('返回五境','Worlds')+'</button>':''}<button class="main">${now?L('继续探索','Continue'):opts.restart?L('再来一局','Play again'):L('完成','Done')}</button></div></footer></dialog>`
 const $=s=>sh.querySelector(s),dialog=$('dialog'),track=$('.trail'),slider=$('input'),list=$('.evs')
 let handle=0,cur=begin,current=-1,rows=new Map()
 function stop(){cancelAnimationFrame(handle);handle=0;$('#play').textContent=L('回放','Play')+' 4×'}
 function close(fn){stop();dialog.close();shell.remove();opts.close?.();fn?.()}
 dialog.oncancel=e=>{e.preventDefault();close()}
 $('.cross').onclick=()=>close()
 $('.main').onclick=()=>close(now?opts.resume:opts.restart)
 if(opts.home)$('#home').onclick=()=>close(opts.home)
 $('#json').onclick=()=>{
   const u=URL.createObjectURL(new Blob([JSON.stringify(run,null,2)],{type:'application/json'})),a=document.createElement('a')
   a.href=u;a.download=run.traceId+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)
 }
 const bounds=k=>{let lo=Infinity,hi=-Infinity;for(const p of pts){lo=Math.min(lo,p[k]);hi=Math.max(hi,p[k])}return [lo,hi]}
 const [x0,x1]=bounds('x'),[s0,s1]=bounds('s')
 const X=p=>dive?50+90*(p.x-(x1+x0)/2)/Math.max(x1-x0,3):1+98*(p.t-begin)/Math.max(.001,end-begin)
 const Y=p=>dive?50+85*(p.s-(s1+s0)/2)/Math.max(s1-s0,3):50-(id===2?7.8:41)*p.x
 const P=p=>[X(p)*10,Y(p)].map(a=>fix(a)).join(',')
 const path=(a,b,color,dash=false)=>`<path d="M${P(a)} L${P(b)}" stroke="${color}" stroke-width="${dash?1.3:2.1}" stroke-linecap="round" vector-effect="non-scaling-stroke" ${dash?'stroke-dasharray="4 5"':''}/>`
 const nearest=(arr,t)=>{let a=0,b=arr.length-1;while(a<b){const mid=(a+b+1)>>1;if(arr[mid].t<=t)a=mid;else b=mid-1}return a}
 const at=t=>{const i=nearest(pts,t),a=pts[i],b=pts[i+1];if(!b||b.break||t<=a.t)return a
 const w=(t-a.t)/(b.t-a.t)
 return {...a,t,x:a.x+(b.x-a.x)*w,s:a.s+(b.s-a.s)*w,...scooter?{depth:a.depth+(b.depth-a.depth)*w,speed:a.speed+(b.speed-a.speed)*w}:flying?{altitude:a.altitude+(b.altitude-a.altitude)*w}:{}}}
 function mark(p,cls){const dot=document.createElement('i');dot.className='point '+cls;dot.style.left=X(p)+'%';dot.style.top=Y(p)+'%';track.append(dot);return dot}
 if(pts.length){
  const items=[]
  for(let j=1;j<pts.length;j++)items.push(path(pts[j-1],pts[j],['auto','cruise'].includes(pts[j].src)?'#759dc8':pts[j].src==='safety'?'#ff956e':accent,pts[j].break))
  if(scooter){
   let depthPath='M'
   const key=p=>({t:p.t,x:(.5-p.depth/210)*1.55})
   depthPath+=pts.map(p=>P(key(p))).join(' L')
   items.unshift('<path d="'+depthPath+'" stroke="#81b9d5" stroke-width="1.4" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>')
  }
  if(flying&&pts.length>1){
   const [minY,maxY]=bounds('altitude'),range=Math.max(1,maxY-minY)
   const profile=pts.map(p=>P({t:p.t,x:1.9*((p.altitude-minY)/range-.5)})).join(' L')
   items.unshift('<path d="M'+profile+'" stroke="#ffcf86" stroke-width="1.4" stroke-dasharray="5 4" opacity=".85" fill="none" vector-effect="non-scaling-stroke"/>')
  }
  if(lostSpan){
   const x=10*X({t:lostAt}),x2=10*X({t:Math.min(restoredAt,end)})
   items.unshift('<rect x="'+x+'" width="'+(x2-x)+'" y="0" height="100" fill="#fa815d" opacity=".14"/><path d="M'+x+',0 V100 M'+x2+',0 V100" stroke="#ff9165" stroke-width="1" opacity=".85" vector-effect="non-scaling-stroke"/>')
  }
  if(riverTrial){
   let ref='',startSection=true
   const ends=new Set(ev.filter(e=>e.kind==='target').map(e=>e.t))
   for(let j=0;j<pts.length;j++){
    const a=pts[j]
    if(startSection&&j>0)ref+='M'+P(pts[j-1])
    const q={...a,x:Number.isFinite(a.variantX)?a.variantX:a.x}
    ref+=(j===0?'M':'L')+P(q)
    startSection=ends.has(a.t)
   }
   items.push('<path d="'+ref+'" fill="none" stroke="#f4f9ff" stroke-width="1.35" stroke-dasharray="5 4" opacity=".88" vector-effect="non-scaling-stroke"/>')
  }
  for(const e of ev)if(e.kind==='target'&&Number.isFinite(e.aim)){
   const p=at(e.t);items.push(path(p,{...p,x:e.aim},'#e1eef180',true))
  }
  track.innerHTML=`<svg viewBox="0 0 1000 100" preserveAspectRatio="none">${items.join('')}</svg><div class="cursor"></div>`
  for(const e of ev)if(e.kind==='target'&&Number.isFinite(e.aim))mark({...at(e.t),x:e.aim},'goal')
  for(const e of ev)if(e.kind==='site'||e.kind==='target')mark(at(e.t),e.hit===false?'miss':'gold')
 }else track.textContent=L('这段记录只有事件，没有可用的坐标。','No position samples are available for this section.')
 const pin=pts.length&&mark(pts[0],'pin')
 function timeLabel(t){return clock(t)+'.'+Math.floor((t+.00001)%1*10)}
 function seek(t,index=null,follow=false){
  cur=Math.max(begin,Math.min(end,t));slider.value=cur-begin
  const p=pts.length?at(cur):null
  if(p){
    pin.style.left=X(p)+'%';pin.style.top=Y(p)+'%'
    $('.cursor').style.left=X(p)+'%'
    $('#position').textContent=timeLabel(cur)+'　'+(dive?'X '+p.x.toFixed(1)+'　Z '+p.s.toFixed(1):Math.round(p.s)+' m　'+(id===2?p.x.toFixed(2)+' m':Math.abs(p.x)<.025?L('居中','Centre'):(p.x<0?L('左 ','L '):L('右 ','R '))+Math.round(Math.abs(p.x)*100)+'%'))
    $('#status').textContent=src(p.src)+'　'+(dive?(p.src==='view'?L('地标取景','Landmark'):L('深度 ','Depth ')+Number(p.depth).toFixed(1)+' m'):Number(p.speed*3.6).toFixed(1)+' km/h')+(scooter?'　'+L('深度 ','Depth ')+Number(p.depth).toFixed(1)+' m':'')
  }
  if(jet&&p)$('#status').textContent+='　'+L('海拔 ','Altitude ')+p.altitude.toFixed(1)+' m'
  if(!jet&&flying&&p)$('#status').textContent+='　'+L('相对高度 ','Rel. height ')+(p.altitude>0?'+':'')+p.altitude.toFixed(1)+' m'
  if(tracked&&p){
    const outage=cur>=lostAt&&cur<restoredAt
    $('#status').style.color=outage?'#ffb385':''
    $('#status').textContent+='　WH-07 '+(outage?L('无信号','LOST'):p.s<335?L('搜索中','SCAN'):L('在线','LIVE'))
  }
  const i=index??(cur<ev[0]?.t?-1:nearest(ev,cur))
  if(i!==current||index!==null){
   rows.get(current)?.classList.remove('active');current=i
   const b=rows.get(i);b?.classList.add('active')
   if(b&&follow)list.scrollTop=b.offsetTop-list.firstElementChild.offsetTop-list.clientHeight*.25
   const e=ev[i]
   $('.caption').textContent=e?timeLabel(e.t)+'　'+(e.title[+en]||'')+'　'+(e.detail[+en]||''):''
  }
 }
 function jump(t,i){stop();seek(t,i);if($('#route').getBoundingClientRect().top<$('header').getBoundingClientRect().bottom)$('#route').scrollIntoView({block:'start',behavior:'smooth'})}
 slider.oninput=()=>{stop();seek(begin+Number(slider.value),null,true)}
 function fromPointer(e){
  if(!pts.length)return
  const r=track.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  let t=begin+(end-begin)*(x-.01)/.98
  if(dive){
   let best=Infinity
   for(const p of pts){const d=((X(p)/100-x)*r.width)**2+((Y(p)/100-y)*r.height)**2;if(d<best){best=d;t=p.t}}
  }
  stop();seek(t,null,true)
 }
 track.onpointerdown=e=>{track.setPointerCapture(e.pointerId);fromPointer(e)}
 track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId))fromPointer(e)}
 $('#play').onclick=()=>{
  if(handle)return stop()
  if(cur>=end)seek(begin)
  const st=performance.now(),from=cur
  $('#play').textContent=L('暂停','Pause')
  function play(now){seek(from+(now-st)*.004,null,true);if(cur>=end)stop();else handle=requestAnimationFrame(play)}
  handle=requestAnimationFrame(play)
 }
 const groups=[[L('全部','All'),e=>true],[L('我的操作','My inputs'),e=>e.src==='player'],[L('关键事件','Key events'),e=>e.src!=='player'&&e.src!=='system'],[L('系统','System'),e=>e.src==='system']]
 if(tracked)groups.splice(1,0,[L('信号 WH-07','WH-07'),e=>e.kind==='signal'])
 if(id===5&&ev.some(e=>e.assisted===true))groups.splice(1,0,[L('额外拾取','Extra pickups'),e=>e.assisted===true])
 if(routeEvents)groups.splice(1,0,[L('沿途事件','Route events'),e=>e.kind==='incident'])
 function filter(k){
  list.replaceChildren();rows.clear()
  Array.from($('.tabs').children).forEach((b,j)=>{b.classList.toggle('on',k===j);b.setAttribute('aria-pressed',k===j)})
  ev.forEach((e,i)=>{
   if(!groups[k][1](e))return
   const b=document.createElement('button')
   const duration=e.duration?' · '+e.duration.toFixed(2)+'s':''
   b.innerHTML=`<span class="num">${timeLabel(e.t)}</span><em class="${e.src==='player'?'player':''}">${src(e.src)}</em><span class="${e.hit===false?'miss':e.hit?'ok':''}">${text(e.title)}</span><small>${text(e.detail)}${duration}</small>`
   b.onclick=()=>jump(e.t,i)
   list.append(b);rows.set(i,b)
  })
  if(!rows.size)list.innerHTML='<p>'+L('本组尚无事件。','No events in this group yet.')+'</p>'
  rows.get(current)?.classList.add('active');list.scrollTop=0
 }
 groups.forEach(([label,fn],i)=>{const b=document.createElement('button');b.textContent=label+' '+ev.filter(fn).length;b.onclick=()=>filter(i);$('.tabs').append(b)})
 filter(0);stop();seek(begin);dialog.showModal();dialog.scrollTop=0
}
