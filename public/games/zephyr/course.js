import {step,span,clamp} from '../ridge/route.js'
const {sin,cos,PI,min,max,hypot,atan2,exp}=Math
export const beats=[
 [163,'bank','云脊急弯','Cloud ridge turn'],
 [255,'dive','冲下云脊','Ridge descent'],
 [445,'rise','冲回山脊','Climb the ridge'],
 [610,'rock','岩壁崩落','Shearing cliff',-1],
 [980,'rock','碎石横穿车道','Rockfall',1],
 [1160,'fly','断崖起跳','Cliff launch'],
 [1290,'land','落上索桥','Suspension bridge'],
 [1405,'dive','下探云谷','Into the cloud valley'],
 [1510,'rise','顺风仰冲','Updraft climb'],
 [1680,'rotor','风轮擦顶','Wind shear',1],
 [1860,'dive','索桥俯冲','Cable dive'],
 [2120,'rotor','冲过第二座风轮','Second turbine',-1],
 [2167,'bank','索桥急弯','Bridge switchback'],
 [2290,'bolt','云海远雷','Thunder beyond the clouds',-1],
 [2360,'fly','飞越断桥','Broken span'],
 [2490,'land','落在云端','Cloud landing'],
 [2720,'shadow','云层里有巨影','Something in the clouds'],
 [2960,'song','听见鲸鸣','Whale call',1],
 [3160,'escort','与巨鲸同行','Alongside the sky whale',1],
 [3310,'over','巨鲸跃上云端','Whale above the clouds'],
 [3520,'dive','穿云追鲸','Cloud chase'],
 [3750,'fly','飞离最后的跳台','Last sky ramp'],
 [3970,'land','降落鲸背','Land on the whale'],
 [4138,'bank','绕过外城','Outer city turn'],
 [4330,'door','穿过合拢的城门','Closing gates'],
 [4620,'dive','钟楼长坡','Belfry plunge'],
 [4790,'rise','沿城墙仰冲','Rampart climb'],
 [4910,'door','闯过内城闸门','Inner portcullis'],
 [5100,'bank','日光环前的急弯','Last turn to the halo'],
 [5370,'halo','点亮日光环','Crown of light']
].map(([s,type,cn,en,side=0])=>({s,type,title:[cn,en],side}))
export const stations=[97,206,292,399,514,683,755,897,1060,1320,
 1413,1515,1605,1757,1851,1979,2050,2207,2561,2654,
 2760,2854,3001,3073,3250,3370,3497,3605,3704,4020,
 4150,4240,4410,4520,4660,4795,4990,5095,5210,5324]
export const flights=[[1160,1290,17],[2360,2490,13],[3750,3970,36]]
export const gap=s=>s>1160&&s<1290||s>2360&&s<2490||s>3750&&s<3970
export function at(t){
 const a=t*PI/22.5
 return 30*t+20*sin(a)+6*sin(2*a)-26*span(3,8,9,16,t)-27*span(56,61,62,70,t)
 -26*span(91,98,101,109,t)-29*span(112,116,117,124,t)-25*span(144,153,154,162,t)
}
// All axes are in metres. Gentle arcs flatten as the whale passes the rider.
// Compact bends join the original course with continuous curvature, including the exits.
function bow(s,c,r){const x=(s-c)/r;return x<=-1||x>=1?0:(1-x*x)**3}
function center(s){
 const close=span(2660,2940,3370,3590,s)
 const arc=.98-.78*close-.49*step(3660,3810,s)
 const bends=18*bow(s,163,61)-17*bow(s,494,59)+17*bow(s,745,65)-17*bow(s,1420,67)
  +17*bow(s,1865,62)-18*bow(s,2167,69)+19*bow(s,4138,65)-21*bow(s,4466,69)+19*bow(s,4730,62)-16*bow(s,5100,69)
 return bends+arc*(12*sin(.017*s+.2)+5.1*sin(.032*s-2)+2.3*cos(.044*s))+(1-close)*14*sin(.0061*s)
}
function altitude(s){
 const level=1-max(span(1060,1150,1290,1370,s),span(2270,2360,2490,2580,s),span(2930,3010,3360,3480,s),span(3660,3740,3970,4080,s))
 let y=level*(1.4*cos(.039*s)+.8*sin(.059*s)+.17*sin(.12*s))-18*step(-40,170,s)-77*step(242,397,s)+52*step(404,516,s)-33*step(556,677,s)
 -19*step(540,825,s)-32*step(882,1070,s)+14*step(1080,1193,s)-31*step(1190,1400,s)
 -38*step(1355,1450,s)+78*step(1452,1580,s)-84*step(1810,2010,s)+47*step(2050,2280,s)-28*step(2360,2590,s)
 +51*step(2590,2900,s)-76*step(3460,3640,s)+24*step(3660,3830,s)-38*step(3780,4020,s)
 +19*step(4120,4320,s)-93*step(4560,4710,s)+72*step(4737,4864,s)+20*step(5190,5380,s)
 for(const [a,b,h] of flights)if(s>a&&s<b){const u=(s-a)/(b-a);y+=16*h*u*u*(1-u)*(1-u)}
 return y
}
export function road(s){
 const x=center(s),width=4.23+.29*sin(s*.031)-.65*span(1110,1160,3730,3970,s)+1.63*step(3880,3990,s)
 return {x,y:altitude(s),z:-s,bank:clamp((2*x-center(s-12)-center(s+12))*.047,-.17,.17),width}
}
export function effect(s){
 let air=0,tilt=0,duck=0,shake=0,impact=0
 for(const [a,b] of flights)if(s>a&&s<b){
  const u=(s-a)/(b-a);air=sin(u*PI);tilt=-.128*air+.048*sin(2*PI*u)
 }
 for(const e of beats){
  const d=s-e.s
  if(d< -40||d>56)continue
  if(['door','rotor','rock'].includes(e.type))duck=span(-35,-11,0,24,d)
  if(d>=0){
   const k=(e.type==='land'?1:['door','rock','rotor'].includes(e.type)?.61:.08)*exp(-d/13)
   shake+=k*(.59*sin(d*1.15)+.41*cos(d*1.81));impact+=k*sin(.25*d)
  }
 }
 const look=span(2990,3120,3204,3310,s),over=span(3170,3284,3350,3470,s)
 const white=max(.73*span(1192,1214,1234,1268,s),.8*span(2401,2422,2439,2480,s),.65*span(3520,3560,3580,3640,s),.82*span(3800,3834,3853,3895,s))
 const lightning=.22*span(2227,2240,2246,2268,s)
 return {air,tilt,duck,shake,impact,white,look,over,lightning,storm:span(1620,2020,2450,2650,s),dusk:step(2180,3090,s),city:step(3840,3990,s)}
}
export function view(f,fx=effect(f.s)){
 const {air,tilt,duck,shake,impact,look,over,storm}=fx
 const s=f.s,p=road(s),a=road(s+13),b=road(s-3),dx=a.x-b.x,side=2.62*f.x
 const jump=f.jump*(1-air)*(1-duck),grit=(1-air)*(1-.78*look)
 const sway=grit*(.027*sin(.19*s)+.016*sin(.517*s)+.018*cos(.96*s)+.016*sin(f.t*9.3))
 const slope=atan2(a.y-b.y,hypot(16,dx))
 return {x:p.x+side+.042*shake,y:p.y+1.64+side*p.bank+1.48*jump-.25*duck-.27*impact+sway,z:-s,
 yaw:-atan2(dx,16)-.058*f.steer+.016*side+.014*shake-.11*look,
 pitch:slope-.112+.14*span(3860,3912,3952,3970,s)+.09*span(1220,1253,1277,1290,s)+.18*look+.24*over+.116*span(2680,2810,2900,3010,s)+.015*grit*sin(.15*s)+tilt+.112*duck-.069*impact-.063*jump+.14*step(5240,5375,s),
 roll:1.62*p.bank-.089*f.steer+.011*grit*sin(.091*s)+.039*shake+.061*air*sin(s*.048)+.023*storm*cos(s*.074),
 fov:69+6*f.boost+5*clamp((f.speed-24)/20)+6*air+2*jump-2*look}
}
