import {step,span,clamp} from '../ridge/route.js'
const {sin,cos,PI,min,max,hypot,atan2,exp}=Math
export const beats=[
 [163,'bank','劈云急转','Cloud ridge turn'],
 [255,'dive','俯冲石窗','Dive through the arch'],
 [445,'rise','贴壁拉升','Climb the ridge'],
 [610,'rock','岩壁崩落','Shearing cliff',-1],
 [980,'rock','碎石穿越航线','Rockfall',1],
 [1160,'fly','穿入云墙','Fly into the cloud bank'],
 [1290,'land','冲出云墙','Clear the clouds'],
 [1405,'dive','下探云谷','Into the cloud valley'],
 [1510,'rise','顺风仰冲','Updraft climb'],
 [1680,'rotor','风轮擦顶','Wind shear',1],
 [1860,'dive','俯冲风谷','Wind valley dive'],
 [2120,'rotor','冲过第二座风轮','Second turbine',-1],
 [2167,'bank','风塔急转','Turn at the turbine'],
 [2240,'bolt','云海远雷','Thunder beyond the clouds',-1],
 [2292,'rise','乘雷暴上升气流','Ride the storm thermal'],
 [2338,'fly','垂直冲上云顶','Vertical climb'],
 [2447,'crest','云顶悬停','Weightless at the crest'],
 [2473,'dive','俯冲风眼','Dive into the eye'],
 [2519,'plunge','垂直坠入云井','Vertical plunge'],
 [2598,'land','拉平冲出云墙','Level out into the clear'],
 [2720,'shadow','云层里有巨影','Something in the clouds'],
 [2960,'song','听见鲸鸣','Whale call',1],
 [3160,'escort','与巨鲸同行','Alongside the sky whale',1],
 [3310,'over','巨鲸跃上云端','Whale above the clouds'],
 [3520,'dive','穿云追鲸','Cloud chase'],
 [3750,'fly','乘上升气流','Ride the thermal'],
 [3970,'land','掠过鲸尾','Skim the fluke'],
 [4138,'bank','绕过外城','Outer city turn'],
 [4330,'door','穿过合拢的城门','Closing gates'],
 [4620,'dive','钟楼俯冲','Belfry plunge'],
 [4790,'rise','沿城墙仰冲','Rampart climb'],
 [4910,'door','闯过内城闸门','Inner portcullis'],
 [5100,'bank','日光环前的急弯','Last turn to the halo'],
 [5370,'halo','点亮日光环','Crown of light']
].map(([s,type,cn,en,side=0])=>({s,type,title:[cn,en],side}))
export const stations=[97,206,292,399,514,683,755,897,1060,1320,
 1413,1515,1605,1757,1851,1979,2050,2207,2561,2654,
 2760,2854,3001,3073,3250,3370,3497,3605,3704,4020,
 4150,4240,4410,4520,4660,4795,4990,5095,5210,5324]
export const flights=[[1160,1290,17],[2360,2490,13],[3750,3970,8]]
export const gap=s=>s>1160&&s<1290||s>2290&&s<2418||s>2470&&s<2608||s>3750&&s<3970
export function at(t){
 const a=t*PI/22.5
 return 30*t+20*sin(a)+6*sin(2*a)-26*span(3,8,9,16,t)-27*span(56,61,62,70,t)
 -26*span(91,98,101,109,t)-29*span(112,116,117,124,t)-25*span(144,153,154,162,t)
}
// All axes are in metres. Gentle arcs flatten as the whale passes the pilot.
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
 let y=116*step(156,-24,s)+level*(1.4*cos(.039*s)+.8*sin(.059*s)+.17*sin(.12*s))-18*step(-40,170,s)-77*step(242,397,s)+52*step(404,516,s)-33*step(556,677,s)
 -19*step(540,825,s)-32*step(882,1070,s)+14*step(1080,1193,s)-31*step(1190,1400,s)
 -38*step(1355,1450,s)+78*step(1452,1580,s)-84*step(1810,2010,s)+47*step(2050,2280,s)-28*step(2360,2590,s)
 +51*step(2590,2900,s)-76*step(3460,3640,s)-33*step(3640,3746,s)+111*step(3750,3950,s)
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
  const u=(s-a)/(b-a);air=sin(u*PI);tilt=(a===3750?.059:-.085)*air+.048*sin(2*PI*u)
 }
 if(s>2286&&s<2610)air=span(2286,2337,2376,2418,s)+span(2470,2518,2556,2610,s)
 for(const e of beats){
  const d=s-e.s
  if(d< -40||d>56)continue
  if(['door','rotor','rock'].includes(e.type))duck=span(-35,-11,0,24,d)
  if(d>=0){
   const k=(e.type==='land'?.17:['door','rock','rotor'].includes(e.type)?.41:.08)*exp(-d/13)
   shake+=k*(.59*sin(d*1.15)+.41*cos(d*1.81));impact+=k*sin(.25*d)
  }
 }
 const look=span(2990,3120,3204,3310,s),over=span(3170,3284,3350,3470,s)
 const white=max(.72*span(29,63,85,145,s),.73*span(1192,1214,1234,1268,s),.48*span(2309,2321,2324,2336,s),.54*span(2570,2581,2585,2599,s),.65*span(3520,3560,3580,3640,s),.62*span(3758,3788,3803,3850,s))
 const lightning=.22*span(2227,2240,2246,2268,s)
 return {air,tilt,duck,shake,impact,white,look,over,lightning,storm:span(1620,2020,2298,2406,s)+.44*span(2513,2570,2590,2680,s),dusk:step(2180,3090,s)+.31*span(2290,2410,2490,2680,s),city:step(3840,3990,s)}
}
// Local lift is separate from the long-range height profile. The camera
// glides above the whale's curved back and clears the rim of every arch.
export function lift(s){
 return 1.92+1.36*span(-50,175,1070,1230,s)+.91*sin(s*.015)*span(385,540,1110,1140,s)
   +1.36*span(1120,1210,2280,2480,s)+.67*sin(s*.031)*span(1230,1310,2210,2360,s)
   +2.4*step(3700,3970,s)+1.27*span(4030,4100,4200,4310,s)+1.15*step(4960,5300,s)
}
export function view(f,fx=effect(f.s)){
 const {air,tilt,duck,shake,look,over,storm}=fx
 const s=f.s,p=road(s),a=road(s+13),b=road(s-3),dx=a.x-b.x,side=2.62*f.x
 const jump=f.jump*(1-.79*duck),gust=(1-.72*look)*(.47+.65*storm+.33*air+.35*f.boost)
 const sway=gust*(.095*sin(.063*s)+.043*sin(.17*s)+.02*sin(f.t*13.3))
 const slope=atan2(a.y-b.y+lift(s+13)-lift(s-3),hypot(16,dx))
 const cam={x:p.x+side+.062*shake+.071*gust*sin(f.t*4.81),y:p.y+lift(s)+side*p.bank+2.43*jump-.48*duck-.35*f.boost+sway,z:-s,
 yaw:-atan2(dx,16)-.067*f.steer+.014*side+.014*shake-.103*look,
 pitch:slope-.071-.16*step(126,0,s)+.16*look+.24*over+.109*span(2680,2810,2900,3010,s)+.013*gust*sin(.13*s)+tilt+.09*duck+.094*jump-.045*f.boost+.06*step(5290,5390,s),
 roll:1.87*p.bank-.105*f.steer+.023*gust*sin(.091*s)+.031*shake+.059*air*sin(s*.038)+.036*storm*cos(s*.074),
 fov:71+7*f.boost+5*clamp((f.speed-25)/20)+4*air+3*step(-.14,-.8,slope)-2.5*jump-4*look}
 const w=weight(s)
 if(!w)return cam
 const path=thermalPath(s),rise=sin(path.pitch),crown=span(2416,2448,2455,2481,s)
 const centerPoint=offset(path,side+.032*sin(f.t*8),2.43*jump-.35*f.boost+.71*sway)
 const pitch=path.pitch-.14*step(2414,2468,s)*step(2505,2475,s)+
   (1-Math.abs(rise))*(.066*jump-.053*f.boost+.015*sin(f.t*4.27))
 const shot={...centerPoint,pitch,yaw:path.yaw-.049*f.steer,
  roll:-.158*f.steer-.19*rise+.04*sin(f.t*4)+.22*span(2440,2470,2482,2503,s),
  fov:75-13*crown+3*f.boost-2*jump+7*Math.abs(rise)+6*max(0,-rise)}
 for(const key in shot)cam[key]+=(shot[key]-cam[key])*w
 return cam
}

// Horizontal travel is integrated independently of altitude. The flyer goes
// straight up, drifts over the lip, then drops dead vertically. The last
// straight rejoins the original course at the exact station and heading.
const ax=[2216,2244,2298,2337,2376,2434,2447,2454,2468,2518,2556,2608,2654,2688]
const forward=[1,1.75,1.75,0,0,1.39,.17,.17,1.27,0,0,0,0,1]
// Solve for the exit glide speed. A cubic ease integrates to the mean
// of the endpoint speeds, so the two columns always reconnect exactly.
let remaining=ax.at(-1)-ax[0]
for(let i=1;i<ax.length;i++)remaining-=(ax[i]-ax[i-1])*(forward[i]+forward[i-1])*.5
forward[11]=forward[12]=remaining/((ax[13]+ax[12]-ax[11]-ax[10])*.5)
const forwardAt=[ax[0]]
for(let i=1;i<ax.length;i++)forwardAt[i]=forwardAt[i-1]+(ax[i]-ax[i-1])*(forward[i]+forward[i-1])*.5
const integral=x=>x*x*x*(1-.5*x)
function line(s){
 let i=0
 while(i<ax.length-2&&s>ax[i+1])i++
 const n=ax[i+1]-ax[i],t=clamp((s-ax[i])/n)
 return forwardAt[i]+n*(forward[i]*t+(forward[i+1]-forward[i])*integral(t))
}
function ascent(s,a,b,c,d){
 if(s<=a)return 0
 if(s<b)return integral((s-a)/(b-a))*(b-a)
 if(s<c)return s-(a+b)*.5
 const n=d-c,t=clamp((s-c)/n)
 return c-(a+b)*.5+n*(t-integral(t))
}
const climb=1.76,drop=(climb*ascent(2440,2290,2333,2376,2440)+27)/ascent(2614,2465,2511,2556,2614)
function columnY(s){
 return -138+climb*ascent(s,2290,2333,2376,2440)-drop*ascent(s,2465,2511,2556,2614)
}
function thermalX(u){
 // Straighten the heading along each shaft. Side drift at the lip moves
 // the far gate into view before the horizon rolls away.
 const h=span(2307,2385,2490,2560,u)
 return (1-h)*center(u)+h*(6-11*step(2407,2483,u))
}
function thermalPath(s){
 const u=line(s),x=thermalX(u),y=columnY(s)
 const yaw=-atan2(thermalX(u+.25)-thermalX(u-.25),.5)
 const vz=(line(s+.25)-line(s-.25))/.5,vy=(columnY(s+.25)-columnY(s-.25))/.5
 const flat=vz/cos(yaw)
 return {x,y,z:-u,pitch:atan2(vy,flat),yaw,velocity:hypot(flat,vy)}
}
const weight=s=>span(2216,2284,2616,2688,s)
export function coaster(s){
 const w=weight(s)
 if(!w)return {pitch:0,weight:0,speed:1}
 const p=thermalPath(s),a=road(s-.25),b=road(s+.25)
 let v=p.velocity
 if(w<1){
  const x=flightPoint(s-.25),y=flightPoint(s+.25)
  v=2*hypot(x.x-y.x,x.y-y.y,x.z-y.z)
 }
 return {weight:w,pitch:p.pitch,speed:v/hypot(1,2*(b.y-a.y),2*(b.x-a.x))}
}
function offset(p,x,y){
 const a=cos(p.yaw),b=sin(p.yaw),d=sin(p.pitch)
 return {x:p.x+a*x+b*y*d,y:p.y+cos(p.pitch)*y,z:p.z-b*x+a*y*d}
}
// Scale the normal offsets with orientation, so pulling up never moves the
// player through a ring earlier than its logged station.
export function flightPoint(s,x=0,y=0){
 const w=weight(s),r=road(s)
 const p={x:r.x+x,y:r.y+lift(s)+x*r.bank+y,z:-s}
 if(!w)return p
 const q=offset(thermalPath(s),x,y)
 return {x:p.x+(q.x-p.x)*w,y:p.y+(q.y-p.y)*w,z:p.z+(q.z-p.z)*w}
}
