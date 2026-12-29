// All times below are seconds on the descent clock, which stops during pauses.
export const storageKey='kunlun.descent.v1'
export const windows=[[8,11],[14,18],[21,26]]
export const seals=[
 {part:'permit',ref:'K-07',authorized:'Lan',from:34,until:120,area:'glacier-exit',allowTo:'cornice',mark:'three-peaks',ability:'move-flags'},
 {part:'change',ref:'K-07',actor:'Lan',when:61,action:'move-flags',changeId:'F-19'},
 {part:'route',changeId:'F-19',area:'glacier-exit',from:'old-bridge',to:'cornice',flag:'red'}
]
const story=[[34,'issued'],[61,'moved'],[87,'collapse'],[120,'drop'],[128,'palm'],[135,'catch']]
const round=n=>Math.round(n*1000)/1000
export const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
export function review(log){
 const by=kind=>log.events.filter(e=>e.kind===kind)
 const gates=by('gate'),actions=by('input'),proof=seals.map(s=>gates.find(e=>e.hit&&e.seal?.part===s.part))
 const [permit,change,route]=proof.map(e=>e?.seal)
 const palm=by('palm')[0],fork=by('fork')[0],rescue=by('rescue')[0]
 const checks=[
  permit&&palm?permit.mark===palm.mark:null,
  permit&&change?change.actor===permit.authorized&&change.ref===permit.ref&&change.when>=permit.from&&change.when<=permit.until&&change.action===permit.ability:null,
  route&&permit&&change?route.changeId===change.changeId&&route.area===permit.area&&route.to===permit.allowTo:null
 ]
 const status=checks.includes(false)?'conflict':checks.includes(null)?'missing':'verified'
 return {proof,actions,palm,fork,rescue,gates,hits:gates.filter(e=>e.hit),checks,status,count:proof.filter(Boolean).length}
}
export function readLog(){
 try{
  const a=JSON.parse(localStorage.getItem(storageKey))
  if(a?.version===1&&a.end===180&&Array.isArray(a.samples)&&a.samples.length&&Array.isArray(a.events))return a
 }catch{}
 return null
}
export function newAudit(begin,cruise){
 const log={version:1,level:'Kunlun Ridge',startedAt:new Date().toISOString(),begin,initialCruise:cruise,
  units:{t:'game seconds',s:'course metres',x:'metres right of trail centre',duration:'game seconds'},
  events:[],samples:[],seconds:{manual:0,cruise:0,coast:0,safety:0}}
 const down=new Map(),found=new Set()
 let next=begin,fork=null,lane=null,automaticTuck=null
 function event(t,kind,src,data={}){
  const e={t:round(t),kind,src,...data}
  log.events.push(e)
  return e
 }
 function key(id,action,device,t){
  if(!down.has(id)){
   const item=event(t,'input','player',{action,device})
   if(action!=='jump')down.set(id,item)
  }
 }
 function up(id,t){
  const item=down.get(id)
  if(item)item.duration=Math.max(0,round(t-item.t))
  down.delete(id)
 }
 function reset(t){for(const id of down.keys())up(id,t)}
 function gate(t,index,x,target,src){
  const n=index+1,section=windows.findIndex(([a,b])=>a<=n&&n<=b)
  const data={gate:n,hit:target.hit,x:round(x),aim:target.x,offset:round(x-target.x)}
  if(target.hit&&section>=0)data.seal={...seals[section]}
  event(t,'gate',src,data)
  if(!data.seal||found.has(section))return -1
  found.add(section)
  return section
 }
 function cross(old,t,x,src){
  for(const [at,kind] of story)if(old<at&&at<=t){
   event(at,kind,'story',kind==='palm'?{mark:'three-peaks',owner:'guardian'}:{})
  }
  if(old<85&&t>=85){
   lane=x< -1.4?'blue':'red'
   fork=event(85,'fork',src,{x:round(x),lane})
  }
  if(fork&&old<87){
   const current=x< -1.4?'blue':'red'
   if(current!==lane){
    lane=current
    event(Math.min(t,87),'crossing',src,{x:round(x),lane})
   }
   if(t>=87){
    event(87,'bridge',src,{x:round(x),lane})
    if(lane==='blue'){
     event(87,'rescue','safety',{x:round(x),until:89});log.protectedUntil=89
    }
   }
  }
 }
 function autoTuck(t,on){
  if(!automaticTuck&&on)automaticTuck=event(t,'autotuck','cruise')
  if(automaticTuck&&!on){automaticTuck.duration=round(t-automaticTuck.t);automaticTuck=null}
 }
 function sample(t,s,x,src,h){
  log.seconds[src]+=h
  if(t>=next-1e-7||t===180){
   log.samples.push({t:round(t),s:round(s),x:round(x),src})
   next+=.25
  }
 }
 function finish(){
  reset(180)
  for(const k in log.seconds)log.seconds[k]=round(log.seconds[k])
  log.end=180
  log.finishedAt=new Date().toISOString()
  log.events.sort((a,b)=>a.t-b.t)
  try{localStorage.setItem(storageKey,JSON.stringify(log));return true}catch{return false}
 }
 return {log,found,event,key,up,reset,gate,cross,sample,autoTuck,finish}
}
