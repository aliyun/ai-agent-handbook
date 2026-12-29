// Small renderer for the same stonework and the same clearance timings.
// Each sprite is painted once in local metres then projected from its station.
import {road} from './course.js'
export function rush2d(ctx,assets){
 const {max,min,PI,cos,sin,abs,floor,pow}=Math,tau=PI*2
 const sat=x=>min(1,max(0,x)),step=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
 const hash=i=>{let x=sin(i*18.611+3.48)*27869.31;return x-floor(x)}
 let g
 function sprite(x,y,w,h,paint,res=23){
  const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(Math.ceil(w*res),Math.ceil(h*res)):document.createElement('canvas')
  c.width=Math.ceil(w*res);c.height=Math.ceil(h*res)
  g=c.getContext('2d',{willReadFrequently:true})
  g.setTransform(c.width/w,0,0,-c.height/h,-x*c.width/w,(y+h)*c.height/h)
  paint()
  return {c,x,y,w,h}
 }
 const shade=(x,y,X,Y,colors)=>{
  const grad=g.createLinearGradient(x,y,X,Y)
  colors.forEach((c,j)=>grad.addColorStop(j/(colors.length-1),c));return grad
 }
 const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const gilting=(x,y,w,h)=>fill(x,y,w,h,shade(x,y,x,y+h,['#432308','#d9a34c','#896120','#ffe599']))
 function photo(img,x,y,w,h){
  if(!img)return fill(x,y,w,h,'#706451')
  g.save();g.translate(x,y+h);g.scale(1,-1);g.drawImage(img,0,0,w,h);g.restore()
 }
 function slab(x,y,w,h,c=false){
  if(c){gilting(x,y,w,h);return}
  photo(assets.stone,x,y,w,h)
  fill(x,y,w,h,shade(x,y,x,y+h,['#061a13a6','#ece6c209','#120a0070']))
  fill(x,y,w,h,shade(x,y,x+w,y,['#070e10d7','#63763f13','#ffefac20','#eed88842']))
  fill(x,y,w,.074,'#10100699')
  fill(x,y+h-.044,w,.044,'#fffaca72')
 }
 function path(points){
  g.beginPath();g.moveTo(...points[0])
  for(let i=1;i<points.length;i++)g.lineTo(...points[i])
  g.closePath()
 }
 const round=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()}
 function rose(x,y,r){
  round(x,y,r,'#211d10')
  round(x,y,r*.975,shade(x,y-r,x,y+r,['#603010','#e6b860','#60441a','#fff5b1']))
  round(x,y,r*.89,'#1a2d21')
  for(let i=0;i<12;i++){
   const p=(d,t)=>[x+r*d*cos((i+t)*PI/6),y+r*d*sin((i+t)*PI/6)]
   path([p(.16,0),p(.51,.38),p(.82,0),p(.51,-.38)])
   g.fillStyle=i%2?'#e2a945':'#c18230';g.fill()
   path([p(.16,0),p(.51,.38),p(.82,0)]);g.fillStyle='#ffea9b';g.fill()
  }
  round(x,y,r*.238,'#ffd164');round(x,y,r*.149,'#fff6ba')
 }
 function vines(x,y,w,h){
  for(let i=0;i<41;i++){
   const a=x+w*hash(i),l=h*(.07+.9*hash(i+48))
   g.beginPath();g.moveTo(a,y);g.lineTo(a+.12,y-.36*l);g.lineTo(a-.09,y-l)
   g.strokeStyle='#323912';g.lineWidth=.051;g.stroke()
   for(let n=0;n<8;n++)round(a+.08*sin(n),y-n*l/8,.043+.091*hash(n+13*i),['#445426','#525621','#272d10','#72852f'][n%4])
  }
 }
 function post(x,y,w,h){
  slab(x-w*.5,y,w,h)
  for(let j of [-1,1])slab(x+j*w*.35-.24,y,.48,h)
  for(let [q,a,b,c] of [[0,1.28,1],[1,1.17,.5],[1.5,1.1,.17,1],[h-2.3,1.08,.44],[h-1.86,1.24,.17,1],[h-1.69,1.27,.75],[h-.94,1.35,.94]])slab(x-w*a*.5,y+q,w*a,b,c)
 }
 function lotus(x,y,r){
  for(let i=0;i<5;i++){
   let w=r*(1-i*.17)
   slab(x-w,y,w*2,.94);gilting(x-w-.07,y+.84,2*w+.14,.17);y+=1
  }
  path([[x-.41,y],[x,y+1.8],[x+.41,y]]);g.fillStyle='#d6a845';g.fill()
 }
 const arch=sprite(-13,-.6,26,21.2,()=>{
  for(let j of [-1,1]){post(j*8.64,-.45,4.82,12.4);lotus(j*8.64,12.34,2.84)}
  for(let i=0;i<3;i++)slab(-11.55-.2*i,10.81+.57*i,23.1+.4*i,.56)
  for(let i=0;i<11;i++){
   const a=PI*i/11+.002,b=PI*(i+1)/11-.002
   const p=(t,r)=>[r*cos(t),5.87+r*sin(t)]
   path([p(a,5.88),p(a,7.32),p(b,7.32),p(b,5.88)])
   g.save();g.clip();slab(min(p(a,7.32)[0],p(b,7.32)[0],p(b,5.88)[0])-.17,min(p(a,5.88)[1],p(b,5.88)[1])-.14,4.47,3.71);g.restore()
   for(let r of [5.94,7.1]){
    g.beginPath();g.arc(0,5.87,r,a,b);g.lineWidth=.092;g.strokeStyle='#d2ae54';g.stroke()
   }
   round(...p((a+b)/2,6.47),.196,'#d5ae49')
  }
  lotus(0,12.24,3.1);rose(0,12,1.18)
  for(let j of [-1,1])vines(j*8.44-2.56,12.4,5.24,6.35)
  vines(-6,12.4,12,2.89)
 })
 const pillar=sprite(-2.55,-.3,5.1,27.8,()=>{
  post(0,0,3.21,20.1);lotus(0,20.1,1.94)
  for(let i=0;i<8;i++)slab(-1.06,1.75+i*1.92,2.12,1.88)
  vines(-1.95,19.76,4,3.17)
 },29)
 const brick=sprite(-1.13,0,2.26,6.95,()=>{
  slab(-1.11,0,2.22,3.12);slab(-1.11,3.09,2.22,.82);gilting(-1.11,3.74,2.22,.2)
  slab(-1.11,3.94,2.22,.53);slab(-.59,4.47,1.19,1.57);slab(-.72,6,1.44,.75)
  rose(0,1.64,.73);vines(-1.1,4.65,2.2,1.85)
 },45)
 const jamb=sprite(-13.4,-.36,26.8,23.2,()=>{
  for(let j of [-1,1]){post(j*9.43,-.33,5.34,14.55);lotus(9.43*j,15.64,3.4)}
  for(let i=0;i<4;i++)slab(-12-.4*i,13.46+.58*i,24+.8*i,.57,i===2)
  lotus(0,15.63,4.13)
  for(let j of [-1,1])vines(j*9.4-2.49,15.47,5,7)
 })
 const door=sprite(-4,0,8,14.19,()=>{
  for(let i=0;i<4;i++)slab(-4,i*3.53,8,3.55)
  for(let j of [-1,1])for(let k of [2.76,3.82])gilting(j*k-.09,0,.18,14)
  for(let y of [.38,10.43,11.14])gilting(-4,y,8,.3)
  rose(0,5.7,3.12)
 })
 const gate=sprite(-7.45,0,14.9,9,()=>{
  for(let i=0;i<5;i++)slab(-7.43,i*1.75,14.86,1.75)
  for(let i=-5;i<=5;i++){gilting(i*1.29-.08,1.46,.16,6.46);rose(i*1.29,.93,.4)}
  for(let y of [.08,1.78,7.82])gilting(-7.24,y,14.48,.38)
  rose(0,4.93,3.56)
 })
 const tree=sprite(-10,-3,13,34,()=>{
  function bark(points,x,y,w,h){
   g.save();path(points);g.clip();photo(assets.bark,x,y,w,h)
   fill(x,y,w,h,shade(x,y,x+w,y,['#0a120bc2','#40351b54','#eddc8739']));g.restore()
  }
  bark([[-1.82,-3],[2,-3],[1.72,3],[1.28,7],[2.16,12],[1.62,19],[.3,27],[-1.3,27],[-.43,16],[-.89,10],[-1.54,7]],-1.85,-3,4.2,31)
  for(let i=0;i<6;i++){
   let y=7+i*2.4,x=-4.1-3*hash(i)
   bark([[.83,y],[x,y+5],[x-1,y+8],[x+.47,y+5.35],[.77,y+1.69]],x-1.08,y,2.26-x,9)
   for(let k=0;k<43;k++)round(x+hash(i+k*5)*3,y+5+hash(k+102*i)*3,.13+.4*hash(k),['#1b2810','#525a21','#303d15','#66762c'][k%4])
  }
 })

 const stump=sprite(-3.52,-.42,7,8.91,()=>{
  path([[-3.5,-.4],[-2.1,1],[-1.59,3],[-2,8],[-1,7.32],[-.8,8.32],[0,6.69],[.51,7.82],[.87,7.1],[1.52,8.22],[1.68,1.71],[3.4,-.4]])
  g.clip();photo(assets.bark,-3.52,-.42,7,9)
  fill(-3.52,-.42,7,9,shade(-3.52,0,3.48,0,['#172111bc','#24211188','#fdae311b']))
  vines(-2,6.81,3.68,5.26)
 })
 const chip=sprite(-.52,-.52,1.04,1.04,()=>{
  path([[-.4,-.5],[.5,-.27],[.27,.47],[-.3,.38],[-.5,.04]]);g.clip()
  slab(-.5,-.5,1,1)
 },42)
 const events=[]
 const mark=(s,draw)=>events.push({s,draw})
 const lamp=sprite(-2,-.5,4,3.8,()=>{
  const v=g.createRadialGradient(0,1.05,.12,0,1.05,1.86)
  v.addColorStop(0,'#ffffccff');v.addColorStop(.45,'#ffbc397c');v.addColorStop(1,'#ff802900')
  fill(-2,-.5,4,3.8,v)
  gilting(-.52,-.34,1.04,.5)
  g.fillStyle='#fff3ab'
  g.beginPath();g.ellipse(0,1.06,.38,.73,0,0,PI*2);g.fill()
  for(let i=-2;i<=2;i++){
   g.fillStyle=i%2?'#faab2f':'#ffd860'
   g.beginPath();g.ellipse(i*.27,.51,.22,.55,-i*.46,0,PI*2);g.fill()
  }
 },54)
 for(let s=4272;s<=4450;s+=13)mark(s,(put,d)=>{
  const v=step(94,46,d)
  if(v>0)for(const j of [-1,1])put(lamp,j*6.12,.28,0,v)
 })
 for(const [s,r] of [[83,1.09],[584,1.17],[997,1.01],[1224,1.11],[4102,1.12],[4356,1.15],[4460,1.07],[4715,1.2],[5166,1.09],[5421,1.12]])mark(s,put=>{
  put(arch,0,0,0,r,2.4,.76)
  put(arch,0,0,0,r,-2.39)
 })
 mark(390,(put,d)=>{
  const t=sat((76-d)/82)
  const fall=.19+1.17*t**2.27+.31*step(6,-17,d)
  put(stump,-9.44,0)
  put(tree,-9.44,5.49,-fall+.02*sin(d*.45)*step(96,74,d)*(1-t))
 })
 mark(850,(put,d)=>{
  for(let j of [-1,1])put(pillar,j*11,-.27,0,.73)
  for(let i=-4;i<=4;i++){
   const a=abs(i),t=max(0,((a<3?26.4+1.08*a-.62*i:33+3.18*a*a+4*sin(i*2.81))-d)/32)
   const y=9.11-4.52*t*t
   const Y=a<=2?max(5.87-5*step(-4,-17,d),y):y
   if(Y>=-1)put(brick,2.22*i+i*.265*t,Y,-.16*t*i,1,.91*t*sin(i))
  }
 })
 mark(2210,(put,d)=>{
  const opening=6.15-5.82*step(114,53,d)+4.37*step(36,4,d)
  const rumble=.12*sin(d*.76)*step(112,69,d)*step(-2,22,d)
  for(let j of [-1,1])put(door,j*(opening+4),-.18+rumble,0,.97)
  put(jamb,0,0,0,1,-2.91)
 })
 for(let s of [4195,4222,4249,4490,4512,4578,4600,4666,4688,5210,5238,5320,5350])mark(s,put=>{
  for(let j of [-1,1])put(pillar,8.74*j,-.41,.024*cos(s),.57+hash(s*j)*.23)
 })
 for(let [s,j] of [[4540,-1],[4640,1]])mark(s,(put,d)=>{
  const t=sat((83-d)/87)
  const angle=.075+1.08*pow(t,2.27)+.63*step(8,-18,d)
  put(pillar,-j*9.4,-.38,0,.79)
  put(pillar,j*11.27,-.36,0,.4)
  put(pillar,j*11.27,4.73,j*angle,1.03)
 })
 mark(5280,(put,d)=>{
  const t=sat((78-d)/75)
  const h=13.21-7.89*t*t+.41*step(4,0,d)*step(-5,0,d)-6.41*step(-6,-19,d)
  put(gate,0,h)
  put(jamb,0,0,0,1,-2.91)
 })
 events.sort((a,b)=>b.s-a.s)
 return (f,project,W,H)=>{
  for(let {s,draw} of events){
   const d=s-f.s
   if(d>194||d< -2.5)continue
   const fog=step(194,54,d)
   // Hide distant masonry below the intervening crest during the last dive.
   let crest=0
   if(s>=4980&&d>12){
    const eye=road(f.s).y+1.32,base=road(s).y
    for(const u of [.14,.26,.42,.58,.77,.9])crest=max(crest,eye+(road(f.s+d*u).y-eye)/u-base)
   }
   function put(o,x=0,y=0,angle=0,scale=1,z=0,alpha=1){
    if(d+z<1.05)return
    const p=project(s+z,x,y)
    if(!p||p.k<=0)return
    const k=p.k*scale
    const sz=k*max(o.w,o.h)
    if(p.x+sz<0||p.y+sz<0||p.x-sz>W||p.y-sz>H)return
    const q=project(s+z,x+1,y)
    const roll=q?Math.atan2(q.y-p.y,q.x-p.x):0
    ctx.save()
    ctx.globalAlpha*=fog*alpha
    ctx.translate(p.x,p.y);ctx.rotate(roll-angle)
    if(crest>0){
     ctx.beginPath();ctx.rect(-60*k,-120*k,120*k,max(0,120*k-(crest-y)*p.k));ctx.clip()
    }
    ctx.drawImage(o.c,o.x*k,-(o.y+o.h)*k,o.w*k,o.h*k)
    ctx.restore()
   }
   draw(put,d)
   if([390,850,2210,4540,4640,5280].includes(s)&&d<69){
    for(let i=0;i<31;i++){
     const a=hash(i+68),b=hash(i+302),c=hash(i+17),u=(69-d-42*a)/32
     if(u<0)continue
     const x=(5.73+c*2.7)*(i%2?1:-1),y=8+u*(2+4*b-6.14*u)+2*c
     if(y>.21)put(chip,x,y,i+4.71*u,.17+.55*b,2.71*(c-.5))
    }
   }
  }
 }
}
