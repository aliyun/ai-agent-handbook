import {road,span,clamp} from './course.js'
export const orange=0xff903c,ice=0x7de6ff,metal=0x142433,dark=0x0b111b,white=0xffe3a7
export function random(seed=7123){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
}
// Each cuboid is kept in world space. The same layout drives the lightweight
// projected view and the batched WebGL city. 's' looks down negative Z.
export function district(){
 const r=random(),blocks=[],lights=[],rods=[],facades=[]
 const box=(x,y,s,w,h,d,c=metal,id=-1)=>blocks.push({x,y,s,w,h,d,c,id})
 const point=(x,y,s,c,k=5)=>lights.push({x,y,s,c,k})
 const wire=(a,b,w,c)=>rods.push({a,b,w,c})
 const palette=[0xbba886,0x9496a0,0xcac9c6,0x8b9eaa,0x8e8381]
 function tower(x,s,w,d,h,near){
  const color=palette[~~(r()*palette.length)],id=~~(4*r()),lamp=r()<.5?ice:orange
  box(x,h*.5,s,w,h,d,color,id)
  facades.push(blocks[blocks.length-1])
  box(x,h+.55,s,w+1,1.1,d+.96,metal)
  box(x,h+2,s,w*.72,4,d*.6,0x172338)
  if(r()<.62){
   box(x,h+6,s,w*.26,8,d*.28,dark)
   box(x,h+13,s,.36,23,.36,0x344453)
   point(x,h+24,s,0xff4d32,5)
  }
  if(!near)return
  const sign=x<road(s).x?1:-1
  for(let j of [-1,1]){
   const a=x+sign*w*.5,b=s+j*d*.5
   box(a,h*.5,b,1.05,h,1.1,0x202c3e)
   box(a+sign*.6,h*.51,b,.17,h*.96,.22,lamp)
   box(x,h+.64,b,w,.26,.14,lamp)
   point(a,h+1,b,0xff3f1a,3)
   for(let i=0;i<3;i++)box(x+(i-1)*w*.23,h+2,s+j*d*.38,w*.11,3,d*.15,0x2b343d)
  }
  for(let k=16;k<h;k+=28+8*r()){
   box(x,k,s,w+.86,.87,d+.9,dark)
   if(r()<.39)box(x,k+.19,s,w+.9,.11,d+.96,white)
  }
 }
 for(let side of [-1,1]){
  for(let j=0;j<4;j++){
   for(let s=-28;s<6120;){
    const d=17+j*18+r()*(j?40:13),w=16+j*14+r()*18
    s+=d*.5
    const p=road(s),sea=s>3820&&s<5050
    let edge=0
    for(let i=-d*.5;i<d*.5+4;i+=2)edge=Math.max(edge,side*(road(s+i).x-p.x))
    const h=j===0?Math.max(21,p.y+(r()-.32)*123):45+r()*(170+j*60)
    const clearance=(sea?163:9.8)+edge+(j?[0,38,104,191][j]+r()*24:4*r())+(s>1380&&s<2710?11:0)
    if(!sea||j>0)tower(p.x+side*(clearance+w*.5),s,w,d,h,j===0)
    s+=d*.5+3+r()*12
   }
  }
 }
 // Edge of the launch platform; a two-metre eye height.
 const start=road(0)
 box(start.x,414,-4,65,24,32,0x1d323f)
 for(let j of [-1,1]){
  box(start.x+j*4,426.03,1,.22,.12,22,orange)
  for(let i=0;i<4;i++)point(start.x+j*4,426.12,i*3,orange,1.45)
 }
 for(let i=0;i<17;i++)box(start.x,426.05,i*.71,11,.05,.035,dark)
 for(let s of [430,677,948,1275,1887,2570,2960,3420,3810,5150]){
  let {x,y}=road(s),h=y+14
  for(let j=-7;j<=7;j++)h=Math.max(h,road(s+j).y+12)
  box(x,h,s,98,6.2,10,0xffc887,0)
  for(let j of [-1,1]){
   box(x,h+j*3.1,s,99,.43,11,dark)
   box(x,h+j*2.8,s-5.21,96,.14,.15,j<0?orange:ice)
   box(x+j*11,h-4.3,s-5,.37,2.1,.46,orange)
   point(x+j*9,h-3,s-5.24,orange,5.1)
  }
  for(let k=-20;k<21;k+=4)wire([x+k,h-3,s-5.2],[x+k+4,h+3,s-5.2],.22,metal)
 }
 // Two separated maglev lanes. Travelling along the first carriages then
 // past the counter-running headlight gives a reference for relative speed.
 for(let j of [-1,1]){
  const x=j*12.6
  box(x,29,2025,5,2.4,1130,metal)
  box(x-j*2.52,29.5,2025,.16,.24,1130,ice)
  box(x,30.5,2025,3,.33,1130,0x37424a)
  for(let s=1470;s<2590;s+=32){
   box(x,14,s,2.6,28,2.6,0x23394a)
   box(x,29,s,5.1,2,1.26,dark)
   point(x-j*2.75,29.7,s,ice,2.35)
  }
 }
 // Storm shielding at the exit from the vertical district.
 for(let s of [3488,3520,3550]){
  const {x,y}=road(s)
  for(let j=0;j<24;j++){
   const pos=(n,r)=>[x+Math.cos(n*Math.PI/12)*r,y+2+Math.sin(n*Math.PI/12)*r,s]
   wire(pos(j,14),pos(j+1,14),1.25,metal)
   wire(pos(j,13.2),pos(j+1,13.2),.24,j%4===0?ice:orange)
   if(j%3===0)point(...pos(j,13.2),orange,3.9)
  }
 }
 // A steel cable-stayed crossing seen from the deck, then a plunge to the bay.
 box(0,27,4515,32,3.3,536,0x172939)
 for(let j of [-1,1]){
  for(let k=0;k<4;k++)box(j*(2+k*3.6),28.7,4515,.16,.08,536,k===3?orange:0x668698)
  for(let s=4260;s<4783;s+=17){
   box(14*j,31,s,.18,7,.18,0x364f62)
   point(j*14,34.5,s,white,4)
   box(j*14,34.45,s,1.2,.11,.2,white)
  }
  for(let s of [4360,4670]){
   wire([j*25,-2,s],[j*9,123,s],5.7,0x454853)
   wire([j*22,-2,s-3.1],[j*6,123,s-3.1],.6,white)
   box(0,102,s,26,6,5,0x3a4556)
   box(0,99,s-2.55,26,.27,.3,orange)
   point(j*8.8,126,s,orange,11)
   for(let k=-11;k<=11;k++)if(k){
    const q=s+k*10
    wire([10*j,70+Math.abs(k)*4,s],[15*j,28.6,q],.32,0x7b8387)
    wire([10*j,70+Math.abs(k)*4,s-.21],[15*j,28.6,q-.21],.082,orange)
    point(15*j,29,q,orange,3)
   }
  }
 }
 // Marker buoys, airport beacon and traffic light paths.
 for(let s=3880;s<5120;s+=33)for(let j of [-1,1]){
  const x=road(s).x+j*(12+5*r())
  box(x,1.6,s,1,3.2,1,0x8f4126);point(x,3.25,s,j<0?0xff5522:0x37ffca,5)
 }
 const end=road(5415)
 for(let j of [-1,1]){
  const x=end.x+25*j
  tower(x,5415,18,22,171,true)
  for(let i=0;i<5;i++){
   box(x+3*(i-2),174,5415,1.2,61-14*Math.abs(i-2),1,orange)
   point(x+3*(i-2),174+30-7*Math.abs(i-2),5415,white,13)
  }
 }
 return {blocks,lights,rods,facades}
}
export const trainS=(s,side)=>side>0?1580+(.69*(s-1580)):2350-1.05*(s-2350)
