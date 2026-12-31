import {coaster} from './hat.js'
export {coaster}
import {response,shaft} from './incidents.js'
import {step,span,clamp} from '../ridge/route.js'
const {sin,cos,atan,atan2,hypot,PI}=Math
// Station coordinates are common to the rail loft, camera, both renderers and telemetry.
// Nominal station 1350 m at each chapter cut. Bank follows signed curvature.
export const wheels=[82,395,815,1210,1490,1578,1660,1740,2112,2266,2510,2690,2880,3118,3355,3495,3705,3920,4050,4420,4840,5150,5365].map((s,i)=>({s,variant:[0,1,2,0,1,2,0,1,0,2,1,2,1,2,1,2,1,2,0,1,2,1,0][i]}))
export const enclosure=s=>span(2650,2740,3950,4040,s)
const tau=PI*2/45
export function at(t){
 const n=Math.min(3,Math.floor(t/45)),a=t*tau
 const z=t*30 + 15*sin(a)+5*sin(2*a)+[17,56,21,25][n]*(1-cos(a))
 // Creep over the lip, then release the train through the shaft.
 return z-26*span(1380,1510,1545,1720,z)
}
export function stageAt(s){return Math.min(3,Math.max(0,Math.floor(s/1350)))}
function rawX(s){
 const a=step(72,243,s)
 return (1-.76*step(5090,5325,s))*a*(23*sin(s*.0137-.8)+9.8*sin(s*.026+1.8)+27*sin(s*.0072)+3.4*cos(s*.038))
}
// Local curves keep both ends at the original position, tangent and curvature.
function bowl(s,c,r){
 const u=(s-c)/r
 if(u<=-1||u>=1)return 0
 return (1-u*u)**3
}
function xAt(s){
 // The unsupported cart follows a tangent through the break.
 const u=span(881,989,1053,1153,s),v=span(1382,1504,1630,1766,s),w=span(4856,4960,5031,5140,s)
 const chicane=-25*bowl(s,3180,78)+24*bowl(s,3315,78)
 const plain=span(1875,1950,2400,2490,s)
 return plain*19+(1-plain)*(chicane+rawX(s)*(1-u-v-w)+u*(2+.12*(s-990))+v*(-6+.025*(s-1515))+w*(13-.13*(s-4965)))
}
function yAt(s){
 const w=s<0?0:step(76,208,s)
 const u=span(882,989,1051,1140,s),v=span(1380,1503,1630,1786,s),e=span(4860,4960,5032,5156,s)
 const fall=clamp((s-1515)/112.5),brake=clamp((s-1627.5)/137.5)
 const chute=69.3*fall*fall+84.7*brake*(2-brake)
 // The deck ends before take-off. These short arcs represent the airborne path.
 const a=clamp((s-990)/60),b=clamp((s-4965)/60)
 const lip=(start,accel)=>{
  const z=s-start
  if(z< -24||z>=0)return 0
  return accel*z*(1+z/24)**2
 }
 const flight=u*(21.6*a*(1-a))+e*(28*b*(1-b))+lip(990,.36)+lip(4965,28/60)
 const dips=-43*bowl(s,580,103)-42*bowl(s,3648,107)-40*bowl(s,4670,101)
 const plain=span(1875,1950,2400,2490,s)
 return -194*plain+(1-plain)*(dips-.035*s+flight+w*(1-u-v-e)*(5.8*sin(s*.017)+2.75*sin(s*.035+.2)+1.2*cos(s*.054))
   -31*step(280,480,s)+38*step(800,1125,s)+15*step(1300,1475,s)
   -chute+59*step(1840,2060,s)-89*step(2210,2485,s)
   +34*step(2650,3030,s)-35*step(3090,3290,s)+55*step(3470,3840,s)
   +28*step(3930,4090,s)-46*step(4150,4410,s)+25*step(4610,4790,s)
   -32*step(4910,5090,s)+41*step(5150,5420,s))
}
export function road(s){
 const x=xAt(s)
 const bank=clamp((2*x-xAt(s-13)-xAt(s+13))*.128,-.285,.285)
 return {x,y:yAt(s),z:-s,bank}
}
// Scenery and magma follow the ravine floor. Track, camera and all
// pickups use this elevated frame instead, including the rotated local up.
export function rail(s){
 const p=road(s),a=coaster(s)
 return {...p,y:p.y+a.rise,z:a.z,pitch:a.pitch,rise:a.rise,arc:a.arc}
}
export function railPoint(p,x,y){
 const up=y+x*p.bank
 return {x:p.x+x,y:p.y+up*cos(p.pitch),z:p.z+up*sin(p.pitch)}
}
export function heading(s,lead=4){
 const a=road(s-lead),b=road(s+lead)
 return {yaw:-atan2(b.x-a.x,2*lead),pitch:atan2(b.y-a.y,hypot(2*lead,b.x-a.x))}
}
export function view(f){
 const s=f.s,p=road(s),ahead=road(s+11),dx=ahead.x-p.x
 const kick=response(s)
 const {air,tilt,shake,thump,pressure,duck,gust}=kick
 const side=f.x*2.05,j=f.jump*(1-.94*air)*(1-.86*duck)
 const calm=1-.9*air
 const ripple=.009*sin(s*.94)+.014*sin(.59*s)+.022*sin(s*.28)
 const dive=step(.13,.75,(p.y-ahead.y)/11)
 const hat=coaster(s)
 if(hat.weight>0){
  const a=rail(s),u=hat.weight,pitch=a.pitch
  const b=coaster(s+4)
  const q=railPoint(a,side+.014*sin(.34*s)+.06*shake,1.94+j*(1.25-.58*u)+ripple*(1-.64*u)+.14*shake-.19*thump)
  const y=sin(pitch),grip=clamp((hat.speed-1)/1.5)
  return {...q,yaw:(-atan(dx/11)+.011*gust)*(1-u)+(-f.steer*.032+side*.011+.012*shake)*cos(pitch),
   pitch:pitch+.45*(b.pitch-pitch)-.081-.017*j+.002*sin(s*.32)-.033*thump-.022*shake+
      u*(.081*y*y+.05*hat.g-.105*step(3,9,hat.rise)*cos(pitch)),
   roll:p.bank*.80-.078*f.steer+.006*sin(.17*s)+.034*shake,
   fov:67+7.5*Math.abs(p.bank)+4.3*pressure+f.boost*7.5+1.8*j+2.6*clamp((f.speed-25)/13)+u*(10*grip-4*step(120,138,hat.rise)-5*y)}
 }
 return {x:p.x+side+.014*sin(.34*s)+.06*shake+.08*gust,z:-s,y:p.y+1.94+1.25*j+p.bank*side+ripple*calm+.14*shake-.19*thump-.29*duck,
 yaw:-atan(dx/11)-f.steer*.032+side*.011+.012*shake+.011*gust,
 pitch:atan2(ahead.y-p.y,hypot(11,dx))-.081-.017*j+.002*sin(s*.32)+tilt-.033*thump-.022*shake+.058*duck-.055*shaft(s),
 roll:p.bank*.80-.078*f.steer+.006*sin(.17*s)+.034*shake+.053*gust+.042*air*sin(s*.072),
 fov:67+7.5*Math.abs(p.bank)+4.3*pressure+6.1*air+f.boost*7.5+3.6*dive+1.8*j+2.6*clamp((f.speed-25)/13)}
}
