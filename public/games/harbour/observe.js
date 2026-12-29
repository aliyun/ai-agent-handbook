import {recorder,report,crestSrc,award} from '../traces.js'
// The engine ticks in the inner frame. It pauses its clock for menus, visibility and worker stalls.
const rec=recorder(1),{run}=rec
let posterAt=null,t=0,pose=null,mode='',lastSite=-1,lastInput='',input=null,reading=false,visited=new Set(),found=false,hasTrace=false,lastLook=-1
const labels=[['铜镜接收','Receive'],['瞭望台解码','Decode'],['灯室定位','Locate'],['写入海图','Plot']]
const e=(src,k,title,d=['',''],data={})=>rec.event(t,src,k,title,d,data)
function sample(force=false,cut=false){
 if(!pose)return
 const [x,y,z,yaw,pitch]=pose
 rec.sample(t,x,z,mode,{depth:+(56-y).toFixed(2),yaw:+yaw.toFixed(3),pitch:+pitch.toFixed(3),...(cut?{break:true}:{})},force)
}
function stop(){
 if(input)input.duration=+(t-input.t).toFixed(3)
 input=null;lastInput=''
}
function site(i){
 if(i<0||lastSite===i)return
 lastSite=i;visited.add(i)
 sample(true)
 e('world','site',names[i],mode==='view'?['地标取景','Landmark view']:['进入地标范围','Landmark reached'],{site:i})
}
function update(){
 run.insight=found?['你在 WH-07 的灯室定位步骤找到了第一处中断。下方记录的是本局潜游和检查操作，WH-07 是模拟信号。','You inspected the first failure at Locate in simulated signal WH-07. Your actual dive and inspections are listed below.']:['按 J 查看模拟信号 WH-07，找到第一处中断即可收藏潮汐灯印。下方为你的实际潜游记录。','Press J and inspect the first failure in the simulated WH-07 signal to earn the Beacon. Your dive is recorded below.']
 if(mode==='view')run.insight=['当前设备使用地标取景。图中只标记实际切换过的取景点，虚线不计入潜游路程。','Landmark mode. Only visited viewpoints are plotted. Dashed jumps are not swimming.']
}
function mark(i){
 const badge=document.getElementById('sealIcon')
 badge.src=badge.src||crestSrc(1);badge.hidden=false
 if(i===2&&!found){
   found=true;run.won=true;award(1)
   e('world','reward',['拾得潮汐灯印','Beacon collected'],['WH-07 · 定位拒绝','WH-07 · Location rejected'],{hit:true})
 }
 badge.style.opacity=found?'1':'.58'
 badge.title=found?T('已收藏潮汐灯印','Beacon collected'):T('找到首次中断以收藏','Find the first failure')
}
function observe(kind,...args){
 if(posterAt!==null){
   const now=performance.now()
   if(!reading&&!log.open&&!document.hidden)t+=Math.max(0,(now-posterAt)/1000)
   posterAt=now
 }
 if(kind==='tick'){
  const [dt,next,tour,keys,sites]=args
  if(!hasTrace){hasTrace=true;e('system','start',['开始潜游','Dive started'])}
  t+=dt
  const source=tour?'auto':'player'
  const change=source!==mode
  if(change){
    stop()
    e(tour?'auto':'player','mode',tour?['自动巡游','Guided tour']:['自由潜游','Free dive'])
    mode=source
  }
  pose=next
  const {forward,side,up,fast,dx,dy}=keys
  const act=[forward>.05?['前进','Forward']:forward<-.05?['后退','Back']:null,side>.05?['右移','Right']:side<-.05?['左移','Left']:null,up>.05?['上浮','Ascend']:up<-.05?['下潜','Descend']:null,dx||dy?['转动视角','Look around']:null,fast?['加速','Boost']:null].filter(Boolean)
  const key=act.map(x=>x[0]).join(' · ')
  if(key!==lastInput){
    stop();lastInput=key
    if(key)input=e('player','swim',[key,act.map(x=>x[1]).join(' · ')],[],{forward,side,up,fast,dx,dy})
    sample(true)
  }
  sample(change)
  const i=sites.findIndex(s=>Math.hypot(s[0]-pose[0],s[1]-pose[1],s[2]-pose[2])<6.5)
  if(i>=0)site(i)
  else lastSite=-1
 }else if(kind==='jump'||kind==='still'){
  stop()
  const [i,p,poster,tour]=args
  if(!hasTrace){hasTrace=true;e('system','start',['开始探索','Exploration started'])}
  if(kind==='jump')e('player','visit',['切换地标','Change landmark'],names[i],{site:i})
  mode=poster?'view':tour?'auto':'player';pose=p
  if(poster)posterAt=performance.now()
  sample(true,true);if(poster)lastSite=-1;site(i)
 }else if(kind==='look'&&t-lastLook>.6){e('player','look',['拖动视角','Look around']);lastLook=t;sample(true)}
 else if(kind==='complete'){run.complete=true;e('world','finish',['巡游结束','Tour complete']);mode='player';stop();sample(true);update();rec.save()}
 else if(kind==='journal'){stop();sample(true);e('player','journal',['打开航海日志','Open dive log'],['模拟信号 WH-07','Simulated signal WH-07']);mark(-1);$('routeLog').textContent=T('轨迹与事件','Trace & events')}
 else if(kind==='inspect'){
   const j=args[0];e('player','inspect',labels[j],['检查 WH-07','Inspect WH-07'],{step:j});mark(j);update();rec.save()
 }else if(kind==='leave'){
   if(reading)return
   if(!hasTrace)return exitNow()
   stop();sample(true);e('system','exit',['结束潜游','End dive'])
   show(true)
 }
}
function show(end){
 if(reading)return
 reading=true;send({type:'freeze',paused:true});update()
 const saved=rec.save()
 report(run,en,{saved,live:!end,close:()=>{reading=false;if(end)exitNow();else $('routeLog').focus()},resume:()=>log.close()})
}
$('routeLog').onclick=()=>show(false)
log.addEventListener('close',()=>{if(posterAt!==null)posterAt=performance.now()})
document.addEventListener('visibilitychange',()=>{if(posterAt!==null)posterAt=performance.now()})
window.obs=observe
for(const a of pendingObs)observe(...a)
pendingObs.length=0
