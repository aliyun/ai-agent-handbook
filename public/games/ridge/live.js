import {report} from '../traces.js'
// The live view projects an immutable snapshot; the audit still owns the raw metre samples.
const names={
 left:['向左转向','Turn left'],right:['向右转向','Turn right'],tuck:['压低重心','Tuck'],jump:['腾跃','Jump'],
 moved:['路标发生变化','Flags moved'],issued:['签发许可','Permit issued'],collapse:['旧桥坍塌','Bridge collapse'],drop:['冲出雪檐','Off the cornice'],palm:['掌心出现','Palm revealed'],catch:['落上掌心','Palm landing'],
 fork:['进入岔路','Fork entered'],crossing:['切换路线','Route changed'],bridge:['岔路出口','Fork exit'],rescue:['自动避险','Safety override'],
 autotuck:['自动俯冲','Auto tuck'],lip:['雪檐腾空','Cornice lift'],assist:['切换巡游','Toggle tour'],pause:['暂停','Paused'],resume:['继续','Resumed']
}
export function live(log,time,en,opts){
 const samples=log.samples.map((p,j,a)=>{
  const q=a[j-1]||a[1]||p
  return {...p,speed:p.t===q.t?0:Math.abs((p.s-q.s)/(p.t-q.t))}
 })
 const events=log.events.map(e=>{
  const gate=e.kind==='gate'
  const title=gate?[e.hit?'拾得金印':'错过金印',e.hit?'Collected':'Missed']:names[e.action||e.kind]||[e.kind,e.kind]
  const detail=gate?['旗门 '+e.gate+' · 偏差 '+e.offset+' m','Gate '+e.gate+' · offset '+e.offset+' m']:e.lane?[e.lane==='blue'?'蓝旗':'红旗',e.lane]:e.kind==='assist'?[e.on?'开启':'关闭',e.on?'On':'Off']:['','']
  return {...e,origin:e.src,src:e.kind==='input'||e.kind==='assist'?'player':e.src==='system'||e.src==='safety'?'system':'world',kind:gate?'target':e.kind,title,detail}
 }).sort((a,b)=>a.t-b.t)
 events.unshift({t:log.begin,src:'system',kind:'start',title:['开始速降','Descent started'],detail:log.begin?['分段体验','Chapter run']:['全程','Full route']})
 report({...log,id:2,traceId:'L02-'+Date.parse(log.startedAt).toString(36).toUpperCase(),end:time,events,samples,
 insight:['手动转向、自动巡游和系统避险分别记录。抵达金殿后，可结合金印核对本次改道的授权。','Steering, cruising and safety assists are recorded separately. Finish to verify the reroute against the seals.']},en,{...opts,live:true})
}
