import {span,step,clamp} from '../ridge/route.js'
// World stations, not wall-clock cues. Every arrival is driven by the player's
// current position. Timing is identical in both graphics modes.
export const gaps=[
 {a:990,b:1050,lift:5.4},
 {a:1515,b:1627.5,lift:0},
 {a:4965,b:5025,lift:7}
]
export const inGap=s=>s>990&&s<1050||s>1515&&s<1627.5||s>4965&&s<5025
export const storm=s=>span(4515,4695,4820,4928,s)
export const shaft=s=>span(1480,1545,1675,1732,s)
export const beats=[
 [345,'rock','西崖崩塌','West wall rockfall',-1],
 [745,'pillar','石柱横倒','Falling colossus',1],
 [990,'break','熔河断桥','Lava bridge snaps'],
 [1050,'land','落回悬轨','Back on the rails'],
 [1515,'dive','坠入熔岩竖井','Into the volcanic shaft'],
 [1627.5,'land','竖井接轨','Shaft landing'],
 [1865,'rock','巨石越轨','Boulder crossing',1],
 [2049,'lift','垂直升轨','Vertical lift'],
 [2190,'crest','日轮之巅','Above the sun wheel'],
 [2250,'plunge','垂直俯冲','Vertical plunge'],
 [2303,'recover','谷底拉起','Pullout'],
 [2480,'pillar','石柱坠落','Pillar collapse',-1],
 [2840,'jaw','铸炉铜锁合拢','Foundry locks'],
 [3050,'blade','日晷摆过','Swinging sundial',1],
 [3550,'jaw','铜锁交错','Interlocking locks'],
 [3790,'blade','反向日晷','Reverse sundial',-1],
 [3990,'gate','日轮闸降落','Lowering sun gate'],
 [4430,'rock','石雨穿城','Falling masonry',-1],
 [4650,'sand','火山灰浪','Volcanic ash front'],
 [4965,'break','喷发断桥','Eruption breaks the viaduct'],
 [5025,'land','重回高架','Viaduct landing'],
 [5330,'gate','越过最后一道闸','Through the last gate']
].map(([s,type,zh,en,side=0])=>({s,type,title:[zh,en],side}))
const {sin,cos,exp,PI}=Math
export function response(s){
 const weather=storm(s)
 let air=0,tilt=0,thump=0,shiver=0,duck=0,pressure=0,flash=0
 for(const {a,b,lift} of gaps){
  if(s<a-8||s>b)continue
  const u=clamp((s-a)/(b-a))
  air=sin(PI*u)
  tilt=air*(lift?.1:.15)*cos(PI*u)
 }
 for(const e of beats){
  const d=e.s-s
  if(d>144||d< -52)continue
  const k=e.type
  const hard=k==='rock'||k==='pillar'
  const w=k==='gate'?d+7:k==='land'?d:d-3
  if(w<=0&&!['lift','crest','plunge'].includes(k)){
   const intensity=k==='recover'?.42:k==='land'?1.15:hard?.92:k==='blade'?.31:.63
   const shape=exp(w*.093)*intensity*(k==='recover'?step(0,-4,w):1)
   thump+=shape*sin(-w*.51)
   shiver+=shape
   if(k==='land')flash=shape
  }
  if(hard||k==='break')shiver+=.39*span(111,43,1,-6,d)
  if(k==='gate'||k==='pillar'||k==='blade')duck=span(34,8,-1,-22,d)
  pressure=Math.max(pressure,span(58,13,0,-37,d))
 }
 const gust=sin(s*.13)*sin(s*.043)
 return {air,tilt,thump,duck,pressure,flash,weather,
  shake:shiver*(.62*sin(1.39*s)+.38*sin(2.42*s)),
  gust:weather*gust}
}
