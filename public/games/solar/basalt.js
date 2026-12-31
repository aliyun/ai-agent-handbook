// A shared geological section for the foundry. Distances are stations in the
// existing ride. The hot channel follows the ravine, not the bank of the rails.
import {road,enclosure} from './course.js'
import {step,span,clamp} from '../ridge/route.js'
const {abs,max,min,sin,cos,PI,floor}=Math
const frac=x=>x-floor(x)
export const rand=x=>frac(sin(x*91.773+.83)*3318.44)
export function furnace(s){
 return max(.68*span(-70,24,336,464,s),.91*span(478,544,633,706,s),
  .94*span(803,928,1082,1225,s),span(1354,1488,1824,2078,s),.92*span(1815,2000,2355,2460,s),
  .84*span(2215,2320,2519,2611,s),.94*span(2600,2730,3990,4080,s),
  .67*span(4107,4196,4320,4483,s),span(4411,4570,5059,5272,s))
}
export function bed(s){
 const a=furnace(s),tube=enclosure(s)
 const cut=span(975,1018,1022,1065,s)*5.5+span(1490,1546,1580,1646,s)*19+span(4950,4992,4998,5040,s)*7
 return {y:-3.25-cut-(1-a)*14-.51*sin(s*.053)-.37*sin(s*.112)-1.4*tube,
  w:9+18*(1-tube)+66*span(2018,2150,2240,2360,s)+2.5*sin(s*.072),a}
}
export const vents=[
 [68,1,16],[222,-1,22],[538,1,14],[623,-1,19],[957,-1,13],[1042,1,18],
 [1473,1,21],[1527,-1,32],[1589,1,21],[1649,-1,28],[1764,1,12],[1926,-1,20],
 [2352,-1,16],[2444,1,22],[2582,1,15],
 [2780,1,6],[2939,-1,7],[3029,1,7],[3200,-1,7],[3419,1,7],[3615,-1,6],
 [3678,1,7],[3878,-1,7],[3936,1,6],
 [4205,1,16],[4375,-1,19],[4538,1,25],[4679,-1,20],[4799,1,22],[4893,-1,29],
 [4975,1,24],[5017,-1,17],[5118,1,12]
].map(([s,sign,h])=>{
 const p=road(s),tube=enclosure(s)>.5
 const w=tube?1.6:2.4+rand(s+1)*2.8,d=tube?6.2:8+rand(s)*3
 const foot=bed(s).y
 return {s,sign,h,w,d,foot,p,tube}
})
// Periodic ridge noise is baked once. Domain warping breaks the Voronoi
// edges into torn cooling plates, and an independent octave traces hairlines.
let source
export function clinker(){
 if(source)return source
 const N=256,cv=document.createElement('canvas')
 cv.width=cv.height=N
 const g=cv.getContext('2d'),pix=g.createImageData(N,N)
 const data=Float32Array.from({length:32768},(_,i)=>rand(i+117))
 function noise(x,y,n){
  x*=n;y*=n;let a=floor(x),b=floor(y),u=x-a,v=y-b
  const i=a&(n-1),j=(a+1)&(n-1),k=(b&(n-1))*128,l=((b+1)&(n-1))*128
  u*=u*(3-2*u);v*=v*(3-2*v)
  return (data[k+i]*(1-u)+data[k+j]*u)*(1-v)+(data[l+i]*(1-u)+data[l+j]*u)*v
 }
 function seam(x,y,n){
  x*=n;y*=n
  const q=floor(x),r=floor(y)
  let first=9,second=9
  for(let j=r-1;j<=r+1;j++)for(let i=q-1;i<=q+1;i++){
   const k=(j&(n-1))*128+(i&(n-1))
   const dx=x-i-.12-.76*data[k],dy=y-j-.12-.76*data[16384+k],d=dx*dx+dy*dy
   if(d<first){second=first;first=d}else if(d<second)second=d
  }
  return Math.sqrt(second)-Math.sqrt(first)
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,coarse=noise(u,v,4),fine=noise(u,v,64),grain=noise(u,v,128)
  const dx=.11*noise(u,v,8)+.029*noise(u,v,16)+.014*noise(u,v,32)+.005*fine
  const dy=.085*noise(v,u,8)+.022*noise(v,u,16)+.01*noise(v,u,32)+.005*grain
  const edge=seam(u+dx,v+dy,8),hair=seam(u+dx,v+dy,16)
  const fill=clamp((coarse-.52)*2.75+.41*noise(v,u,16)+.23*(fine-.5))
  const hot=clamp(.15*fill+max(fill*.85,step(.29+.16*fill,.003,edge)*(.44+.68*fill),.44*step(.113,0,hair)*fine)+.16*(grain-.5))
  const briquette=9+12*coarse+23*fine+16*grain
  const i=(y*N+x)*4
  pix.data[i]=briquette+251*step(.11,.60,hot)
  pix.data[i+1]=briquette*.75+182*step(.42,.99,hot)
  pix.data[i+2]=briquette*.77*(1-hot)+82*step(.76,1,hot)
  pix.data[i+3]=255
 }
 g.putImageData(pix,0,0)
 return source=cv
}
// Droplets have a shared physical trajectory in both renderers. A hot surge
// precedes the final track break, throwing a high fan clear of the line.
export function fountain(v,t,i){
 const r=rand(i+v.s),j=rand(i*2+7),u=frac(i*.618+t*(.64+j*.27)),q=4*u*(1-u)
 const high=v.s>=4538&&v.s<=5017
 const top=(v.tube?5.8:high?18:11)*(.4+.6*r)*(.76+.24*sin(3*t+i*.04))
 const x=v.sign*(v.d-1.6-.8*r-u*j*1.95)
 const y=v.foot+q*top
 const z=(r-.5)*v.w+u*(j-.5)*5
 return {x,y,z,r,u,top}
}
