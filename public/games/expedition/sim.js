import {at as diveAt,road as diveRoad,beats as diveBeats,stations as diveSeals,depth} from '../pharos/course.js'
import {at as skyAt,road as skyRoad,beats as skyBeats,stations as skySeals} from '../zephyr/course.js'
import {at as waterAt,road as riverRoad,beats as riverBeats,stations} from '../tide/course.js'
import {at,stageAt,wheels,road} from '../solar/course.js'
import {beats} from '../solar/incidents.js'
import {recorder} from '../traces.js'
export const names=[null,
 [['沉没拱廊','Drowned arcade'],['沉船墓场','Galley graveyard'],['海龟领航','Turtle passage'],['灯塔回声','Echo of Pharos']],null,
 [['崩塌悬桥','The broken span'],['轮心坠落','Into the wheel'],['日晷迷阵','Sundial maze'],['沙暴围城','City in the storm']],
 [['崩桥峡谷','The falling bridge'],['逆流天瀑','Inverted falls'],['云上巨影','Shadow above the clouds'],['镜湖沉门','The sinking gate']],
 [['风起草脊','Windward ridge'],['风轮断桥','Broken skyway'],['巨鲸现身','Leviathan'],['鲸背之城','The city on its back']]]
const clamp=(x,lo=-1,hi=1)=>Math.min(hi,Math.max(lo,x))
const round=n=>+n.toFixed(3)
const p=n=>Math.round(n*100)+'%'
const rate=120, radius=.44
// Soft bends instead of a meter. Nearby pickups form lines through each landscape.
const lanes=[
 [0,0,-.52,-.65,-.25,.27,.62,.55,0,-.32],
 [0,.55,.65,.36,0,-.45,-.62,-.31,.12,.5],
 [0,-.55,-.65,-.18,.37,.61,.26,-.3,-.55,0],
 [0,.48,.6,.14,-.31,-.6,-.28,.34,.5,0]
]
const routes={1:[0,3,2,1],3:[0,1,2,3],4:[1,2,3,0],5:[2,3,0,1]}
const gap=[3.6,7.7,11.2,14.6,19.5,24.3,28.2,32.1,36.6,41.3]
const sq=x=>x*x
export function makeRun(id,begin=0,auto=false){
 const rec=recorder(id,begin),{run}=rec
 run.autoStart=auto
 const sub=id===1,sun=id===3,river=id===4,bike=id===5
 const targets=routes[id].flatMap((j,k)=>lanes[j].map((x,i)=>({i:10*k+i,t:45*k+gap[i],x,open:true}))).filter(m=>m.t>=begin)
 const f={t:begin,stage:begin/45,dt:0,x:0,steer:0,targets,next:targets[0],jump:0,pace:.6,action:0,s:0,speed:0,side:1,shake:0,hits:0,combo:0,auto,boost:0}
 // Seals have fixed world stations even when a burst brings the cart there early.
 if(sub){
  run.mode='scooter'
  run.units={t:'game seconds',s:'course metres',x:'lateral movement (-1 left to +1 right)',depth:'metres below surface',speed:'m/s'}
  f.s=diveAt(begin)
  run.initialSignal=f.s>=3060&&f.s<4210?'lost':f.s<335?'search':'live'
  for(const m of targets)m.s=diveSeals[m.i]
 }
 if(sun){
  f.s=at(begin); f.passed=0
  // Leave a sightline through the jaws, landslides and take-off points.
  const stations=[122,230,396,499,591,669,806,902,1105,1230,
    1422,1687,1781,1929,2045,2188,2285,2375,2535,2614,
    2745,2903,2978,3112,3231,3350,3458,3624,3705,3866,
    4145,4248,4345,4480,4590,4700,4805,4885,5100,5212]
  for(const m of targets)m.s=stations[m.i]
 }
 if(river){
  f.s=waterAt(begin)
  for(const m of targets)m.s=stations[m.i]
 }
 if(bike){
  f.s=skyAt(begin)
  for(const m of targets)m.s=skySeals[m.i]
 }
 const timeline=sub?diveBeats:bike?skyBeats:river?riverBeats:beats,route=sub?diveRoad:bike?skyRoad:river?riverRoad:road,station=sub?diveAt:bike?skyAt:river?waterAt:at
 const history=new Float64Array(170)
 let incident=timeline.findIndex(b=>b.s>=f.s)
 let offset=0,wheelIndex=sun?wheels.findIndex(w=>w.s>f.s):0
 const event=(src,kind,title,detail=['',''],meta={})=>rec.event(f.t,src,kind,title,detail,meta)
 let dir=0,input=null,boost=null,lastHop=-5,index=0,stepNo=0,requested=begin,tour=false,axis=0
 let resetVariant=false,velocity=0,shadowV=0,shadowX=0,lastTarget=null,paddle=0,finished=false
 const src=()=>tour?'auto':dir||boost||f.t-lastHop<.85?'player':'coast'
 const snap=force=>rec.sample(f.t,f.x,f.s,src(),{stage:f.stage,speed:round(f.speed),jump:round(f.jump),steer:round(f.steer),boost:round(f.boost),...sub?{depth:round(depth(f.s,f.jump))}:{},...river?{variantX:round(shadowX)}:{}},force)
 function action(action,device='keyboard'){
  if(finished)return
  if(action==='jump'&&f.t-lastHop>.92){
   lastHop=f.t
   event('player','jump',sub?['上浮','Rise']:river?['越浪','Ride a wave']:['腾跃','Jump'],[],{device})
  }else if(action==='boost'&&!boost){
   boost=event('player','boost',['加速','Boost'],[],{device})
  }else if(action==='coast'&&boost){
   boost.duration=round(f.t-boost.t);boost=null
  }else return
  snap(true)
 }
 function move(next,device='keyboard'){
  if(finished||next===dir)return
  if(input)input.duration=round(f.t-input.t)
  input=null;dir=next
  if(dir)input=event('player','steer',dir<0?['左转','Left turn']:['右转','Right turn'],[],{direction:dir,device,x:round(f.x)})
  tour=f.auto&&!dir;snap(true)
 }
 function cruise(){
  if(finished)return
  f.auto=!f.auto;tour=f.auto&&!dir
  event('player','toggle',f.auto?['开启自动巡游','Auto tour on']:['关闭自动巡游','Auto tour off'])
  snap(true)
 }
 function checkpoint(m){
  const off=f.x-m.x,error=Math.abs(off)
  // The optional magnetic catch expands towards the edge after a miss in the final world.
  const extra=bike?(lastTarget&&lastTarget.hit===false?.14:0):0
  const caught=error<=radius+extra
  const data={no:m.i+1,x:round(f.x),aim:m.x,offset:round(off),hit:caught,control:src(),radius:radius+extra}
  if(sub){data.station=m.s;data.depth=round(depth(f.s,f.jump))}
  m.hit=caught;m.open=false
  if(bike&&targets[index+1])targets[index+1].wide=!caught
  if(caught){f.hits++;f.combo++}else f.combo=0
  let detail=caught?['连收 '+f.combo+' 枚','Streak '+f.combo]:['横向偏差 '+p(error),'Offset '+p(error)]
  if(sun){
   Object.assign(data,{positionOnly:m.positionOnly,withVelocity:m.withVelocity,predictionTime:round(f.t-.7),station:round(m.s)})
   const a=m.positionOnly===caught,b=m.withVelocity===caught
   detail=['位置预测'+(a?'正确':'有误')+' · 加入转向'+(b?'正确':'有误'),'Position '+(a?'correct':'wrong')+' · motion '+(b?'correct':'wrong')]
  }
  if(river){
   const variant=Math.abs(shadowX-m.x)<=radius
   Object.assign(data,{station:m.s,variantX:round(shadowX),variant,steeringRatio:1.2})
   detail=['实划'+(caught?'命中':'错过')+' · 转向加快 20% 的模拟'+(variant?'命中':'错过'),'Actual '+(caught?'hit':'miss')+' · +20% steering simulation '+(variant?'hit':'miss')]
   resetVariant=true
  }
  if(bike){
   data.station=m.s;data.baseRadius=radius;data.assisted=extra>0&&caught&&error>radius
   detail=[(data.assisted?'扩大范围后额外拾得':extra>0?'扩大吸附范围':'默认吸附范围')+' · 横向偏差 '+p(error),(data.assisted?'Recovered by wider reach':extra>0?'Wider reach':'Normal reach')+' · offset '+p(error)]
  }
  event('world','target',caught?['拾得印记','Seal collected']:['错过印记','Seal missed'],detail,data)
  lastTarget=m;index++;f.next=targets[index];snap(true)
 }
 function section(){event('world','chapter',names[id][f.stage],['第 '+(f.stage+1)+' 段','Chapter '+(f.stage+1)],{stage:f.stage})}
 function speed(){
  const dt=1/rate,prev=f.s
   // Hold to open a gap, then coast. Taper the extra distance for the timed finish.
   offset+=(12*f.boost*(1-offset/93)-.067*offset*(1-f.boost))*dt
   const u=clamp((f.t-154)/26,0,1)
   f.s=station(f.t)+offset*(1-u*u*(3-2*u))
   const a=route(prev),b=route(f.s)
   f.speed=f.t===begin?(station(f.t+dt)-station(f.t))/dt:Math.hypot(b.x-a.x,b.y-a.y,f.s-prev)/dt
   f.pace=clamp(.35+(f.speed-18)/37,.35,1)
 }
 function step(){
  // Fixed input integration and exact crossing times, even on a slow display.
  if(resetVariant){shadowX=f.x;shadowV=velocity;resetVariant=false}
  const dt=1/rate
  f.t=begin+(++stepNo)/rate
  {
   f.boost+=((boost?1:0)-f.boost)*.035
   speed()
   const cue=timeline[incident]
   if(cue&&f.s>=cue.s){
    const km=Math.round(f.speed*3.6)
    const note=cue.s+' m · '+km+' km/h'
    const signal=cue.type==='signal',label=signal?'WH-07 · '+note:note
    event('world',signal?'signal':'incident',cue.title,[label,label],{station:cue.s,speed:round(f.speed),incident:cue.type,x:round(f.x),control:src(),...sub?{depth:round(depth(f.s,f.jump))}:{},...signal?{signal:'WH-07',state:cue.state,simulated:true}:{}})

    incident++;snap(true)
   }
   const w=sun&&wheels[wheelIndex]
   if(w&&f.s>=w.s){
    wheelIndex++;f.passed++
    event('world','wheel',['穿越日轮','Solar gate crossed'],[w.s+' 米',w.s+' m'],{station:w.s,speed:round(f.speed)})
   }
  }
  const chapter=stageAt(f.s)
  if(chapter!==f.stage){f.stage=chapter;section()}
  const m=f.next
  tour=f.auto&&!dir
  const remain=m?(m.s-f.s)/Math.max(15,f.speed):10
  axis=tour&&m&&remain<2.8?clamp((m.x-f.x)*1.7-velocity*.16):dir
  const pace=river?1.37:1.48
  velocity+=(axis*pace-velocity)*(axis?.092:.133)
  f.x=clamp(f.x+velocity*dt)
  if(Math.abs(f.x)>=1)velocity=0
  f.steer+=(axis-f.steer)*.075
  const hop=f.t-lastHop
  f.jump=hop>=.9?0:Math.max(0,4*(hop/.9)*(1-hop/.9))
  if(river){
   shadowV+=(axis*pace*1.2-shadowV)*(axis?.092:.133)
   shadowX=clamp(shadowX+shadowV*dt)
   if(Math.abs(shadowX)>=1)shadowV=0
  }
  paddle+=dt*(.83+.32*f.boost)
  f.side=Math.floor(paddle)%2?1:-1
  f.action=river||bike?sq(Math.sin(Math.PI*paddle)):f.boost*.65
  if(sun){
   // A rolling forecast every step retains the exact t-0.7 sample even across a boost.
   const k=stepNo%85*2,old=(stepNo+1)%85*2
   history[k]=f.x;history[k+1]=clamp(f.x+velocity*.7)
   if(m&&f.s>=m.s){
    m.positionOnly=Math.abs(history[old]-m.x)<=radius
    m.withVelocity=Math.abs(history[old+1]-m.x)<=radius
    checkpoint(m)
   }
  }else if(m&&remain<=1e-6)checkpoint(m)
  if(stepNo%30===0)snap(true)
 }
 function advance(seconds){
  if(finished||!Number.isFinite(seconds)||seconds<0)return
  requested=Math.min(180,requested+seconds)
  const target=Math.floor((requested-begin)*rate+1e-6)
  const old=f.t
  while(stepNo<target)step()
  f.dt=f.t-old
 }
 function summary(){
  const rows=run.events.filter(e=>e.kind==='target')
  if(sub){
   const outage=run.events.find(e=>e.state==='lost'),lock=run.events.find(e=>e.state==='fixed')
   const record=run.samples.reduce((a,b)=>a.depth>b.depth?a:b)
   const time=outage?(Math.max(0,(lock?.t??run.end)-outage.t)).toFixed(1):0
   const note=!outage&&!lock&&run.initialSignal==='lost'?'本段开始时 WH-07 已失联，仍在等待恢复。':outage?(lock?'WH-07 在 '+Math.round(outage.depth)+' 米深处失联，'+time+' 秒后恢复。':'WH-07 失联已持续 '+time+' 秒。'):lock?'本段从信号中断后开始，已重新定位。':'本段没有记录到信号中断。'
   const msg=!outage&&!lock&&run.initialSignal==='lost'?'WH-07 was offline when this chapter began and is still searching.':outage?(lock?'WH-07 went offline at '+Math.round(outage.depth)+' m and reconnected '+time+' s later.':'WH-07 has been offline for '+time+' s.'):lock?'This section started after the outage and logged its recovery.':'No signal loss recorded in this section.'
   run.insight=[note+'最深下潜 '+Math.round(record.depth)+' 米。信号为模拟情节，轨迹来自本局。',msg+' Maximum depth '+Math.round(record.depth)+' m. Simulated signal, actual run data.']
   return
  }
  const total=rows.length
  if(!total){run.insight=['沿途的转向和拾取会记录在这里。','Your turns and pickups will appear here.'];return}
  const hits=rows.filter(e=>e.hit).length
  if(sun){
   const correct=k=>rows.filter(e=>e[k]===e.hit).length
   const a=correct('positionOnly'),b=correct('withVelocity')
   run.insight=['提前 0.7 秒预测能否拾到印记。只看位置，'+total+' 次中猜对 '+a+' 次。再考虑转向速度，猜对 '+b+' 次。','Pickup forecasts 0.7 seconds ahead. Position alone was right '+a+'/'+total+' times. Adding steering velocity was right '+b+'/'+total+' times.']
  }else if(river){
   const b=rows.filter(e=>e.variant).length
   run.insight=['实划拾得 '+hits+' 枚。每段从相同位置出发，沿用同样的操作，只把转向速度提高 20%，模拟拾得 '+b+' 枚。','Collected '+hits+' seals. Replaying your inputs from each segment’s original position with 20% faster steering yielded '+b+'.']
  }else{
   const more=rows.filter(e=>e.assisted).length,opps=rows.filter(e=>e.radius>radius).length
   run.insight=opps?['本次拾得 '+hits+' 枚。同一条骑行轨迹按默认范围能拾得 '+(hits-more)+' 枚。错过后，下一枚的吸附范围扩大约 32%，共触发 '+opps+' 次，多收 '+more+' 枚。','After a miss, the next seal gets a wider reach. This activated '+opps+' times and recovered '+more+' seals.']:['本段未触发额外吸附，拾取范围保持不变。','No extra reach was used for this section.']
  }
 }
 function record(finish=false){
  if(finished)return rec.save()
  move(0);action('coast');snap(true)
  if(finish&&f.t===180){
   finished=true;run.complete=begin===0;run.won=run.complete&&f.hits>0
   event('system','finish',['抵达终点','Finish'],['收集 '+f.hits+' 枚','Collected '+f.hits])
  }
  summary();return rec.save()
 }
 tour=auto
 speed();event('system','begin',['出发','Start'],begin?['分段体验','Chapter run']:['全程','Full route'])
 section();snap(true)
 return {f,run,record,move,action,cruise,event,advance}
}
