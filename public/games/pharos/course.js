import {clamp,step,span} from '../ridge/route.js'
const {sin,cos,PI,max,min,abs,hypot,atan2,exp}=Math
// One continuous course. The vehicle, landmarks, telemetry and both renderers
// all sample these stations, including during boosts and chapter starts.
export const beats=[
 [135,"shoal","金鳞鱼群分开","Parting shoal",-1],
 [201,"bank","双拱门急转","Arcade switchback",1],
 [335,"signal","铜镜接收","Mirror received",0,"received"],
 [384,"rise","贴礁仰冲","Reef climb",0],
 [480,"column","左侧石柱倒塌","Falling column",-1],
 [615,"bank","海草林反向弯","Kelp hairpin",-1],
 [721,"rush","暗流俯冲","Downcurrent"],
 [883,"rise","冲上珊瑚台地","Up the coral ridge",0],
 [1010,"column","右侧石柱断裂","Shattered pillar",1],
 [1158,"bank","遗迹回旋","Ruins slalom",1],
 [1208,"shoal","鱼群冲出拱廊","Fish stream out",1],
 [1510,"anchor","巨锚横扫","Swinging anchor",1],
 [1608,"bank","绕过船首","Around the prow",-1],
 [1676,"signal","船舷铭文解码","Inscription decoded",0,"decoded"],
 [1820,"keel","战舰倾覆","Capsizing galley",-1],
 [1920,"bank","断桅急弯","Broken mast bend",1],
 [2050,"hold","穿入破损船舱","Inside the hull"],
 [2240,"break","船舱解体","Splintering ribs",1],
 [2350,"rush","冲出船骸","Break free"],
 [2540,"drop","坠入海沟","Trench plunge"],
 [2785,"bank","蓝洞急转","Blue grotto bend",1],
 [2870,"reef","小海龟引路","Follow the hatchlings",-1],
 [3060,"signal","定位信号中断","Position lost",0,"lost"],
 [3230,"turtle","巨海龟从头顶游过","Beneath the great turtle",1],
 [3480,"family","与海龟一家同行","Alongside the turtle family",0],
 [3730,"bank","海沟回旋","Trench switchback",-1],
 [3800,"rise","乘上升流冲向海面","Ride the upwelling",0],
 [3940,"shoal","重见天光","Daylight above",-1],
 [4210,"signal","灯塔重获定位","Beacon locked",0,"fixed"],
 [4350,"bank","双塔绕行","Twin tower switchback",1],
 [4520,"door","外港闸门合拢","Outer gate closes"],
 [4708,"rise","冲出海底阶梯","Stairway sprint",0],
 [4860,"beam","法洛斯灯塔显现","Pharos revealed"],
 [5120,"door","灯塔底闸合拢","Inner gate closes"],
 [5350,"signal","坐标写入海图","Coordinates plotted",0,"charted"],
 [5365,"light","点亮法洛斯灯室","Ignition"]
].map(([s,type,cn,en,side=0,state])=>({s,type,title:[cn,en],side,state}))
export const stations=[94,200,302,418,579,683,827,918,1138,1290,
 1414,1597,1711,1880,1974,2110,2182,2334,2474,2637,
 2769,2964,3069,3166,3376,3570,3669,3785,3910,4020,
 4158,4308,4445,4590,4715,4820,4944,5042,5201,5300]
export const deep=s=>span(2290,2820,3710,4075,s)
export const wreck=s=>span(1210,1540,2370,2610,s)
export const hall=s=>span(2018,2096,2263,2331,s)
export const lost=s=>span(3020,3060,4150,4210,s)
export function at(t){
 const a=t*PI/22.5
 // Each burst is preceded by a coast. Preserve all four chapter starts.
 return t*30+9*sin(a)+4*sin(2*a)
 -22*span(.1,4,5,8.2,t)-33*span(11,16,18,22,t)
 -28*span(23,25.6,26,29.4,t)-19*span(33,37,38,41,t)
 -32*span(46,51,51.7,55,t)-24*span(57,61,62,65,t)
 -31*span(70,74,75,79,t)-36*span(79,82.6,83.1,86.6,t)
 -27*span(91,95,96,100,t)-46*span(100,107,110,116,t)
 -40*span(118,123,124,128.4,t)-28*span(136,141,142,146,t)
 -33*span(150,154,155,159,t)-22*span(164,169,170,174,t)
}
const straight=s=>max(span(397,453,507,557,s),span(904,972,1050,1140,s),span(1330,1450,1539,1665,s),span(1680,1760,1870,1982,s),span(1910,2050,2315,2490,s),span(2640,2800,2920,3020,s),span(2930,3120,3555,3750,s),span(4390,4490,4540,4620,s),step(4630,4810,s))
// The reef, lamps, anchors and camera share one curved centreline.
const bends=[
 [96,329,2,32],[510,696,1,-42],[1087,1304,2,33],
 [1542,1718,1,-36],[1857,1994,1,32],[2322,2475,1,-29],
 [2694,2883,1,39],[3635,3800,1,-34],[4148,4462,2,40],[4555,4710,1,-28]
]
function axis(s){
 const q=straight(s)
 const base=(1-.92*q)*(12*sin(.017*s)+6*cos(s*.0318)+3.8*sin(.041*s-1.86))+12*(1-.81*q)*sin(.0076*s+.45)
 for(const [a,b,n,r] of bends)if(s>a&&s<b){
  const u=(s-a)/(b-a),v=sin(PI*u)
  return base*(1-.87*v*v)+r*v*v*Math.sqrt(v)*(n===1?.89:cos(PI*u)*1.75)
 }
 return base
}
function level(s){
 const k=1-straight(s)
 return k*(2.24*sin(.031*s)+.73*cos(.053*s)-.38*sin(.096*s))
 -10*step(-15,121,s)-56*step(213,310,s)+59*step(318,425,s)
 -63*step(675,789,s)+52*step(825,922,s)+8*step(1104,1333,s)
 -34*step(1550,1636,s)+27*step(1653,1738,s)+4*step(1833,1982,s)
 -125*step(2472,2640,s)-12*step(2840,2970,s)
 +10*step(3555,3660,s)+119*step(3785,3940,s)+16*step(3970,4110,s)
 -31*step(4180,4290,s)-35*step(4536,4612,s)+60*step(4670,4777,s)
 +3*step(5010,5245,s)
}
export function road(s){
 const x=axis(s),y=level(s)
 return {x,y,z:-s,width:8.7+1.38*sin(.019*s)+2.2*hall(s)+deep(s)*5.9,bank:clamp((2*x-axis(s+12)-axis(s-12))*.047,-.198,.198)}
}
export function depth(s,jump=0){return 26-level(s)-jump*1.47}
export function effect(s){
 const abyss=deep(s),dark=wreck(s),inside=hall(s),look=span(2940,3105,3280,3360,s),ring=span(3310,3415,3540,3640,s)
 const plunge=max(span(194,251,298,339,s),span(652,710,777,805,s),span(2444,2520,2610,2666,s),span(4509,4556,4605,4630,s)),rise=max(span(312,349,396,438,s),span(805,848,906,949,s),span(3765,3830,3900,3966,s),span(4654,4705,4765,4800,s))
 const blaze=step(5170,5356,s),blast=max(span(467,476,493,520,s),span(995,1009,1024,1055,s),span(2238,2250,2268,2311,s))
 let duck=0,shake=0,pulse=0
 for(const e of beats){
  const d=s-e.s
  if(d< -64||d>65)continue
  if(['column','anchor','door','keel'].includes(e.type))duck=span(-38,-11,0,23,d)
  if(e.type==='signal')pulse=span(-24,-3,4,37,d)
  const k=e.type==='break'?.5:e.type==='rise'?.09:duck?.25:.03
  if(d>=0)shake+=k*exp(-d/17)*(.59*sin(.93*d)+.41*cos(1.61*d))
 }
 const surge=max(rise,plunge,span(2300,2330,2390,2450,s),span(1507,1560,1598,1650,s),span(5150,5210,5305,5360,s))
 return {abyss,dark,inside,look,ring,plunge,rise,blaze,blast,duck,shake,pulse,surge}
}
export function view(f,fx=effect(f.s)){
 const s=f.s,p=road(s),a=road(s+14),b=road(s-3),dx=a.x-b.x
 const {duck,shake,look,ring,plunge,rise,surge,blaze}=fx
 const side=f.x*2.62,sway=.059*sin(f.t*3.1)+.042*sin(s*.103)+.018*sin(.31*s)
 const slope=atan2(a.y-b.y,hypot(17,dx))
 return {x:p.x+side+.072*sin(f.t*2.14)+shake*.17,y:p.y+1.48+side*p.bank+.14*shake+sway+1.47*f.jump-.42*duck,z:-s,
  yaw:-atan2(dx,17)-.058*f.steer+.015*side+.015*shake-.039*look-.111*ring,
  pitch:slope-.061+.261*look+.203*ring+.102*duck+.13*span(1740,1790,1831,1900,s)+.207*span(4770,4880,4980,5055,s)+.086*blaze+.023*rise-.007*plunge+.019*sin(s*.078)-.06*f.jump,
  roll:1.55*p.bank-.083*f.steer+.019*sin(s*.04)+.025*shake+.068*plunge-.062*rise+.049*ring*cos(.074*s),
  fov:68+6*f.boost+8*clamp((f.speed-22)/28)+7*surge+2*f.jump-2*look+3*abs(p.bank)/.201}
}
