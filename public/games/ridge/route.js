export const clamp=(a,lo=0,hi=1)=>Math.max(lo,Math.min(hi,a)), mix=(a,b,f)=>a+(b-a)*f
export function step(a,b,v){let p=clamp((v-a)/(b-a));return p*p*(3-2*p)}
export const span=(a,b,c,d,v)=>step(a,b,v)*(1-step(c,d,v))
const {sin,cos}=Math
// Distance, in metres. Ease the skier into a time-dilated crossing, slow on arrival.
export function at(t){
 if(t<=120)return 2260*t/120
 if(t<=135)return 2260+(t-120)*110/15
 const z=t-135
 return 2370+z*18.5-(z>39?9.25*(z-39)**2/6:0)
}
export const end=at(180)
// Compact profiles contribute zero displacement, slope and curvature at
// their edges. Preserve stations for the original pickups and audit.
function rippleAt(s,mid,radius){
 const u=(s-mid)/radius
 if(u<=-1||u>=1)return 0
 const v=1-u*u
 return v*v*v
}
export function bank(s){
 return clamp((2*center(s)-center(s-9)-center(s+9))*.061,-.159,.159)
}
export function center(s){
 const x=20*sin(s*.011)+7*sin(s*.022-1)+16*sin(s*.006-3)
 const bends=16*rippleAt(s,204,49)-15*rippleAt(s,287,54)
   -18*rippleAt(s,752,54)+17*rippleAt(s,850,51)
   +17*rippleAt(s,1155,50)-15*rippleAt(s,1472,54)
   -18*rippleAt(s,1893,56)+16*rippleAt(s,1990,48)
   +16*rippleAt(s,2770,50)
 return bends+x*(1-span(2070,2230,2600,2880,s))*(1-step(2920,3090,s))
}
function raw(s){
 const bowls=-23*rippleAt(s,374,72)-21*rippleAt(s,679,69)
   -32*rippleAt(s,1088,84)-24*rippleAt(s,1376,73)-26*rippleAt(s,1800,73)
 return bowls-s*.212+3.5*sin(.014*s)+1.25*sin(.037*s)+.34*sin(.087*s)+.1*sin(.108*s)+2.8*span(535,557,560,588,s)+3.2*span(1258,1284,1289,1324,s)+3.4*span(2180,2252,2260,2280,s)
}
export const ledge=raw(2260),catchY=ledge-174
export function ground(s){
 if(s<2260)return raw(s)
 if(s<2370){let f=(s-2260)/110;return ledge-174*f*f*(1.65-.65*f)}
 return catchY-21*rippleAt(s,2870,69)-.085*(s-2370)-.095*Math.max(0,s-2570)+step(2580,2680,s)*(1-step(2950,3100,s))*(3*sin(.016*s)+.47*sin(s*.046))
}
export function lane(s,x){
 let ax=Math.abs(x)
 return ground(s)-.013*x*x+(.12*sin(s*.18+x*.45)+.06*sin(s*.37+x*1.33)+.05*cos(s*.8-x*.94))*clamp(ax/7)
}
export function marks(){return [5.6,10.8,15,19.5,24,28,33,37,41,45.5,50,54,58,62.5,67,71,75.5,80,85,89,94,98,103,108,113,118,139,144,149,154,159,164,169,174].map((t,i)=>({s:at(t),x:i===18?2.65:([13,22,24].includes(i)?(i===22? -2.8:2.85):[0,-2.9,2.7,3.4,-2.9,-.6,3.4,-2.9,-3.2,0,3,1,-3.5][i%13]),t,hit:false,passed:false}))}
export const arches=[465,637,830,1034,1395,1552,2080,2692,2847,2980,3060,3118]
export const chapters=[
 [0,'风起雪脊','The knife-edge'],
 [25,'悬钟古道','The hanging bells'],
 [54,'蓝冰裂谷','Glacier passage'],
 [82,'白色风暴','Whiteout'],
 [112,'山神苏醒','A moving mountain'],
 [154,'问天金殿','Palace of the sun']
]
export function sample(t,offset=0){
 const s=at(t)+offset*span(.01,4,113,119.9,t)+offset*span(135,143,171,179,t)
 const cave=span(52,59,76,83,t)
 const storm=span(82,93,98,111,t)*(.87+.13*sin(t*1.49))*(1-.64*span(83,86.6,89.9,92.4,t))
 const air=span(120,121.35,133.6,135,t)
 return {t,s,cave,storm,air}
}

