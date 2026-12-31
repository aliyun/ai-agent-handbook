// Flight path in metres. Station increases into -Z. Roof heights and the tide
// are in one world frame so that near misses depend on the pilot's inputs.
const {cos,sin,atan,hypot,PI}=Math
export const clamp=(u,a=0,b=1)=>Math.max(a,Math.min(b,u))
export function smooth(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const span=(a,b,c,d,s)=>smooth(a,b,s)*smooth(d,c,s)
export function at(t){
 const n=Math.min(3,Math.floor(t/45)),u=(t-n*45)/45,r=2*PI*u
 return t*30+([36,-19,32,-15][n])*sin(r)-17*sin(2*r)
}
export const stations=Array.from({length:4},(_,i)=>[4,8,12,16,20,24,28,32,36,41].map(t=>at(t+i*45))).flat()
export const beats=[
 [18,'jump',1,'离开起跳台','Rooftop launch'],
 [335,'signal',1,'定位锁定','Position acquired','fixed'],
 [430,'arch',-1,'穿过玻璃连廊','Under the skywalk'],
 [771,'thunder',1,'右侧塔顶闪电','Lightning on the east tower'],
 [948,'arch',1,'双塔狭缝','Thread the twin towers'],
 [1275,'arch',-1,'掠过屋顶天线','Over the antenna'],
 [1580,'train',1,'右侧列车驶入','Maglev on the right'],
 [1887,'arch',-1,'穿过高架桥墩','Inside the viaduct'],
 [2112,'spray',1,'车尾水雾','Through the wake'],
 [2350,'train',-1,'对向列车交会','Oncoming train passes'],
 [2570,'arch',-1,'飞出环线','Clear of the ring line'],
 [2825,'thunder',-1,'雷暴逼近','Storm approaching'],
 [3060,'signal',-1,'定位信号中断','Position signal lost','lost'],
 [3200,'arch',1,'贴着塔身俯冲','Down the tower face'],
 [3550,'arch',1,'穿过避雷环','Through the storm ring'],
 [3720,'thunder',-1,'左侧天际闪电','Lightning to port'],
 [3945,'spray',-1,'越过防波堤','Over the breakwater'],
 [4210,'signal',1,'定位恢复','Signal restored','fixed'],
 [4360,'bridge',1,'穿过第一座桥塔','First bridge tower'],
 [4670,'bridge',-1,'穿过第二座桥塔','Second bridge tower'],
 [4845,'spray',-1,'掠过水面','Skimming the water'],
 [5150,'arch',1,'沿灯塔拉升','Climbing the beacon'],
 [5385,'finish',-1,'抵达海湾信标','Bay beacon reached']
].map(([s,type,side,cn,en,state])=>({s,type,title:[cn,en],side,state}))
const knots=[[0,428],[12,428],[206,186],[345,192],[508,152],[700,93],[856,127],[1010,87],[1180,116],[1430,48],[1510,37],[1685,36],[1795,48],[1913,36],[2070,37],[2210,26],[2380,36],[2570,38],[2800,142],[3010,222],[3080,221],[3320,48],[3485,76],[3600,54],[3800,23],[4010,12],[4140,35],[4340,41],[4490,55],[4670,38],[4784,36],[4860,4.4],[4950,5.4],[5070,24],[5280,137],[5490,148]]
const table=new Float32Array(5901)
for(let i=0,j=1;i<table.length;i++){
 if(i>knots[j][0]&&j<knots.length-1)j++
 const [s,y]=knots[j-1],[end,h]=knots[j]
 table[i]=y+(h-y)*smooth(s,end,i)
}
function height(s){
 const u=clamp(s,0,5899),i=u|0
 return table[i]+(table[i+1]-table[i])*(u-i)
}
export function road(s){
 const k=1-span(1210,1500,2600,2900,s)-span(3800,4230,4750,5060,s)
 const x=(47*sin((s-70)*.009)+18*sin(s*.022)+9*cos(s*.032))*k
 return {x,y:height(s),z:-s}
}
export const crosswind=(s,t)=>(.09+.56*span(2680,2990,3480,3920,s))*sin(1.3*t+.019*s)
export const altitude=(s,lift=0,tuck=0)=>height(s)+5.6*lift-1.72*tuck*smooth(13,30,s)
export const bankWidth=6.5
export function pose(f){
 const {s,t,x,steer,jump,boost}=f,p=road(s),a=road(s-3),b=road(s+10),c=road(s+25)
 const slope=(b.x-a.x)/13
 const yaw=-atan(slope)-.068*steer+.028*x
 const pitch=atan((b.y-a.y)/(13*hypot(1,slope)))+.052*jump-.048*boost+.006*sin(t*3.4)
 const roll=clamp(-.28*steer-.075*x-.44*((c.x-b.x)/15-slope),-.52,.52)
 const y=altitude(s,jump,boost)
 return {x:p.x+x*bankWidth,y,z:p.z,roll,yaw,pitch,
  fov:76+f.pace*12+boost*7+3*Math.abs(steer)}
}
export const storm=s=>.26+.16*span(530,650,920,1400,s)+.74*span(2260,2760,3630,4160,s)-.21*smooth(4070,4920,s)
export const flash=s=>[771,2825,3720].reduce((a,n)=>a+span(n-13,n-10,n-9,n+4,s),0)
export const water=s=>s>3840
export const effect=s=>({rain:storm(s),flash:flash(s),sea:water(s)})
