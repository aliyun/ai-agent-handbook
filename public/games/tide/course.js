import {clamp,step,mix,span} from '../ridge/route.js'
const {sin,cos,PI,hypot,atan2,max,min,abs,exp}=Math
// Coordinates are metres down the river, with the height map shared by the water,
// the paddler, and everything attached to a bank. Positive Y points up.
export const beats=[
 [228,'surf','迎面破浪','Standing wave',1],
 [390,'timber','钻过倒下的巨榕','Falling banyan',-1],
 [549,'bank','榕峡急弯','Banyan switchback'],
 [616,'veil','穿过侧瀑','Through the spray',1],
 [850,'bridge','石桥崩解','Bridge collapse',-1],
 [1040,'fall','飞出断瀑','Over the lip'],
 [1145,'splash','扎进深潭','Plunge pool'],
 [1382,'bank','贴壁回旋','Cliff turn'],
 [1480,'veil','冲破水帘','Through the curtain',-1],
 [1680,'rise','沿瀑布逆流而上','Climbing the falls'],
 [1890,'launch','跃出瀑顶','Off the crest'],
 [1995,'splash','落回悬河','Back on the river'],
 [2210,'door','石门合拢','Closing temple doors'],
 [2420,'thunder','峡谷远雷','Distant thunder',1],
 [2550,'surf','冲出风暴浪墙','Storm breaker',-1],
 [2649,'bank','浪尖转向','Breaker turn'],
 [2815,'edge','河岸消失','The banks fall away'],
 [3180,'ray','巨鳐遮天','The eclipse',-1],
 [3430,'surf','横浪拍舷','Cross swell',1],
 [3550,'fall','坠入云海','Into the clouds'],
 [3680,'splash','穿云入水','Below the cloud'],
 [3930,'veil','山口水帘','Mountain curtain',1],
 [4180,'bank','绕过石塔','Tower switchback'],
 [4320,'wake','莲灯照亮两岸','Lotus lanterns light the banks'],
 [4540,'pillar','左侧石柱倾倒','Falling pillar',-1],
 [4640,'pillar','右侧石柱倾倒','Falling pillar',1],
 [4900,'breach','巨鳐破水','The breach',1],
 [5030,'dive','沉闸俯冲','Sluice dive'],
 [5170,'rise','冲上最后一道悬河','Final river climb'],
 [5280,'gate','脱离沉闸','Under the portcullis']
].map(([s,type,cn,en,side=0])=>({s,type,title:[cn,en],side}))
export const stations=[95,162,308,488,575,697,788,938,1239,1322,
 1400,1558,1645,1788,1850,2074,2136,2295,2496,2640,
 2765,2880,2980,3060,3261,3367,3490,3794,3885,4020,
 4145,4247,4405,4472,4718,4805,5002,5103,5180,5366]
export const mist=s=>span(3584,3628,3639,3669,s)
export const gale=s=>span(2170,2310,2570,2710,s)
export const cloud=s=>span(2620,2740,3745,3985,s)
export const dusk=s=>step(3905,4100,s)
export const quiet=s=>span(4665,4770,4900,5060,s)
export const flights=[[1040,1145],[1890,1995],[3550,3680]]
export function inAir(s){return s>1040&&s<1145||s>1890&&s<1995||s>3550&&s<3680}
export function at(t){
 const k=2*PI/45,a=t*k
 return 30*t+21*sin(a)+[0,9,-5,4][min(3,Math.floor(t/45))]*(1-cos(a))+6*sin(2*a)
 -31*span(28,34,35,42,t)-23*span(52,56,58,67,t)-39*span(111,118,119,126,t)-22*span(151,159,162,171,t)
}
const flat=s=>max(span(251,337,405,502,s),span(724,795,861,958,s),span(963,1039,1147,1227,s),span(1590,1700,2000,2090,s),span(2090,2150,2223,2280,s),span(2944,3060,3190,3300,s),span(3420,3540,3680,3805,s),step(4088,4250,s))
// Compact bends join the original course with continuous curvature, including the exits.
function bow(s,c,r){const x=(s-c)/r;return x<=-1||x>=1?0:(1-x*x)**3}
function center(s){
 const k=1-.85*flat(s)
 const bends=17*bow(s,549,74)-17*bow(s,677,65)+18*bow(s,1382,66)-17*bow(s,2297,66)
  +18*bow(s,2649,75)-16*bow(s,3374,65)+20*bow(s,4180,69)-19*bow(s,4412,71)+21*bow(s,5110,78)
 return bends+(16*sin(.015*s)+7*sin(s*.027-.4)+3.4*sin(.039*s+3.63))*k+17*sin(.006*s)*(1-step(4056,4760,s))
}
function descent(s,a,b,h,r){
 const u=clamp((s-a)/(b-a)),v=clamp((s-b)/r)
 return h*(u*u+v*(2-v)*r/(b-a))
}
function altitude(s){
 const w=1-flat(s)
 const turbulence=w*(1.78*sin(s*.041)+.91*cos(s*.062)+.32*sin(s*.093)+.24*cos(s*.167))
 const leap=clamp((s-1890)/105)
 const lip=clamp((s-1770)/120)
 return turbulence-22*step(0,366,s)-18*step(420,695,s)-23*step(727,976,s)-descent(s,1040,1145,67,100)
 +5*step(1230,1660,s)+127*step(1640,1820,s)+88*(lip*lip*(1.8-.8*lip))
 +107*leap-76*leap*leap-24*step(1954,2130,s)+42*step(2120,2380,s)
 -52*step(2380,2560,s)+89*step(2580,2875,s)-38*step(2950,3090,s)
 +27*step(3220,3370,s)-descent(s,3550,3680,101,124)
 -56*step(4980,5098,s)+56*step(5124,5255,s)-17*step(3890,4090,s)+.3*sin(.018*s)*(1-step(4520,4750,s))
}
export function road(s){
 const x=center(s),f=flat(s),m=quiet(s)
 const bank=clamp((2*x-center(s-12)-center(s+12))*.047,-.16,.16)
 const width=8.4+1.72*sin(s*.029)+.76*cos(s*.07)-1.8*cloud(s)+m*26+1.8*dusk(s)
 return {x,y:altitude(s),z:-s,bank,width}
}
// Water peels away below the ballistic centreline at the lip.
export function waterline(s){
 let d=0
 for(const [a,b] of flights)if(s>a&&s<b){
  const t=(s-a)/(b-a)
  d=(a===1890?32:a===3550?66:41)*sin(PI*t)**1.52
 }
 return altitude(s)-d
}
export function effect(s){
 let air=0,tilt=0,duck=0,impact=0,shake=0,blast=0,lift=0,wave=0
 for(const [a,b] of flights)if(s>=a&&s<=b){
  const t=(s-a)/(b-a)
  air=sin(PI*t)
  tilt=.108*sin(2*PI*t)-(a===1890?.025:.108)*air
 }
 for(const e of beats){
   const d=s-e.s,k=e.type
   if(d< -73||d>59)continue
   if(k==='surf'){wave+=span(-29,-6,1,27,d);lift+=1.22*span(-19,-2,0,19,d)}
   if(['timber','pillar','door','gate','bridge'].includes(k))duck=span(-32,-8,1,24,d)
   if(k==='splash'||k==='veil'||k==='surf'||k==='breach'){
    const off=k==='veil'?-6:k==='breach'?-53:0
    blast=max(blast,span(off-4,off+1,off+5,off+26,d)*(k==='splash'?1:.79))
   }
   if(d>=0&&d<42){
    const strength=(k==='splash'?1:k==='surf'||k==='bridge'?.58:duck?.41:.08)*exp(-d/13)
    impact+=strength*sin(.34*d);shake+=strength*(.68*sin(d*1.15)+.32*cos(d*1.88))
   }
 }
 const ray=max(span(3075,3142,3174,3218,s),span(4815,4862,4899,4932,s))
 const lightning=.24*span(2390,2410,2417,2446,s)
 return {air,tilt,duck,impact,shake,blast:blast*(1-.46*ray),lift,wave,ray,lightning,storm:gale(s),white:mist(s),dusk:dusk(s),quiet:quiet(s)}
}
export function view(f,fx=effect(f.s)){
 const s=f.s,p=road(s),a=road(s+12),b=road(s-3),dx=a.x-b.x
 const {air,tilt,duck,shake,wave,ray,lift,impact,storm,quiet}=fx
 const current=(1-.93*air)*(1-.86*quiet)
 const side=f.x*2.62, jump=f.jump*(1-.9*air)*(1-duck)
 const sway=.024*sin(s*.38)+.036*cos(.191*s)+.019*sin(.632*s)+.036*sin(f.t*4.65)
 const slope=atan2(a.y-b.y,hypot(15,dx))
 return {x:p.x+side+current*.055*sin(s*.148)+.088*shake,y:p.y+1.32+side*p.bank+lift+1.58*jump+current*sway-.2*impact-.22*duck,z:-s,
  yaw:-atan2(dx,15)-.052*f.steer+.014*side+.015*shake,
  pitch:slope-.083+.019*current*sin(s*.155)+tilt+.246*ray+.164*duck+.117*span(4240,4280,4319,4340,s)-.058*impact-.046*jump+wave*.104*cos((s-4)*.051),
  roll:1.74*p.bank-.087*f.steer+.017*current*sin(s*.097)+.038*shake+.05*wave+.035*storm*sin(s*.059)+.05*air*cos(s*.049),
  fov:68+6*f.boost+4*clamp((f.speed-22)/20)+7*air+2*jump+3*storm-5*quiet}
}
