import {foundryLite} from './eruption.js'
// Canvas renderer for devices without a WebGL context. World coordinates,
// lens, rail banking and collectables come from the full 3D ride.
import {rushcanvas} from './rushcanvas.js'
import {inGap,gaps,shaft,storm} from './incidents.js'
import {weatherLite} from './weather.js'
import {coaster,rail,railPoint,road, wheels, enclosure, view} from './course.js'
const {sin,cos,tan,abs,min,max,PI,floor,ceil}=Math, tau=2*PI
const clamp=x=>min(1,max(0,x))
function ease(a,b,x){let r=clamp((x-a)/(b-a));return r*r*(3-2*r)}
function tile(w,h,draw){
 const node=document.createElement('canvas')
 node.width=w;node.height=h;draw(node.getContext('2d',{willReadFrequently:true}),w,h);return node
}
function tones(g,colors){for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);return g}
function ramp(c,x,y,z,w,colors){return tones(c.createLinearGradient(x,y,z,w),colors)}
function radial(c,x,y,r,colors){return tones(c.createRadialGradient(x,y,0,x,y,r),colors)}
function box(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function disk(c,color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function ring(c,color,x,y,r,b){c.lineWidth=b;c.strokeStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
function poly(c,color,...v){c.fillStyle=color;c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill()}
const warm=['#231415','#804221','#f8c979','#ae6d39','#341c13','#9b5728']
function glint(c,x,y,r){
 disk(c,radial(c,x,y,r,['#fffff7','#ffe696d5','#ff8c3644','#ff992402','#f3400600']),x,y,r)
 disk(c,'#fffce6',x,y,r*.079)
}
function texture(c,img,color,x,y,w,h,shade){
 if(img?.width)c.drawImage(img,x,y,w,h)
 else box(c,color,x,y,w,h)
 if(shade)box(c,shade,x,y,w,h)
}
function forge(metal,inner){
 return tile(960,960,(c,W,H)=>{
  c.translate(480,480)
  const brass=ramp(c,-410,0,390,-170,warm)
  function band(r,width){
   c.save();c.beginPath();c.arc(0,0,r,0,tau);c.arc(0,0,r-width,0,tau,true);c.clip()
   texture(c,metal,'#794020',-480,-480,960,960,ramp(c,-220,-210,240,230,['#240d0e66','#ffe9a245','#2c0d12aa','#6e2e1877']))
   c.restore()
   for(let rr of [r-2,r-7,r-width+8,r-width+2]){
    ring(c,'#211316',0,0,rr,4);ring(c,'#eaad5b',0,0,rr+1.5,1.25)
   }
  }
  if(!inner){
   for(let i=0;i<72;i++){
    c.rotate(tau/72)
    box(c,'#100f14',-11,-468,27,48)
    box(c,ramp(c,-11,0,11,0,warm),-11,-471,21,56)
    box(c,'#ffde95',-11,-471,21,2)
   }
   for(let i=0;i<12;i++){
    c.rotate(tau/12)
    box(c,'#1f1012',-14,-401,33,196)
    box(c,ramp(c,-17,0,18,0,warm),-17,-402,33,196)
    for(let j of [-344,-301,-232]){
     box(c,'#120d0d',-24,j,48,11)
     box(c,brass,-22,j,44,7)
    }
    if(i%3===1){
     ring(c,brass,0,-298,54,7)
     disk(c,radial(c,-7,-311,52,['#fff0a7','#c47728','#673319','#190e0c','#efc873']),0,-299,37)
    }else{
     poly(c,'#e6a151',-13,-283,0,-341,13,-283,0,-243)
     poly(c,'#582711',0,-341,13,-283,0,-243)
    }
   }
   band(439,62);band(359,12);band(240,21)
   for(let j=0;j<96;j++){
    c.rotate(tau/96)
    if(j%8===0){disk(c,'#22100f',0,-405,21);ring(c,brass,0,-405,22,5);glint(c,0,-406,48)}
    else {
     box(c,'#371907',-2,-429,6,29)
     box(c,'#fcb965',-2,-429,2,25)
     disk(c,'#2a130c',0,-392,5);disk(c,'#f1c686',0,-394,3)
    }
   }
  } else {
   for(let i=0;i<42;i++){
    c.rotate(tau/42)
    box(c,'#130c0a',-10,-203,26,46)
    box(c,ramp(c,-13,0,10,0,warm),-12,-206,22,46)
    box(c,'#fcd37c',-11,-206,20,3)
   }
   band(184,43)
   for(let i=0;i<42;i++){
    c.rotate(tau/42)
    disk(c,'#261614',0,-161,8);disk(c,'#d38a39',0,-163,5)
    if(i%7===0)glint(c,0,-162,48)
   }
   ring(c,'#ffc762',0,0,141,3)
  }
 })
}
function gallery(metal){
 return tile(640,640,(c,W,H)=>{
  c.translate(320,320)
  c.beginPath();c.arc(0,0,316,0,tau);c.arc(0,0,122,0,tau,true);c.clip()
  texture(c,metal,'#5d3b26',-320,-320,640,640,'#170e12c9')
  for(let i=0;i<32;i++){
   c.rotate(tau/32)
   box(c,'#191012',-6,-320,12,200)
   box(c,'#8c603e',-6,-320,2.4,200)
   if(i%4===1)box(c,'#604a39',-18,-280,36,120)
   for(let y of [155,209,250])disk(c,'#301712',0,-y,5)
  }
  for(let r of [126,135,171,279]){
   ring(c,'#120910',0,0,r,8);ring(c,'#995938',0,0,r+2,3);ring(c,'#d5965f',0,0,r+4,1)
  }
  for(let i=0;i<8;i++){
   c.rotate(tau/8);disk(c,'#180f0d',0,-149,11);ring(c,'#a18155',0,-149,12,2);glint(c,0,-148,43)
  }
 })
}
function pillar(stone,spike){
 return tile(228,960,(c,W,H)=>{
  c.translate(W*.5,0)
  const shade=ramp(c,-76,0,76,0,['#f5a0529d','#ffdfa11c','#65332658','#311521ae','#1d1016dc','#ffb55b61'])
  function block(x,y,r,h){
   texture(c,stone,'#8d4822',x-r,y,2*r,h,shade)
   box(c,'#f9dd9488',x-r,y,2*r,2);box(c,'#200e12cd',x-r,y+h-3,r*2,5)
  }
  if(spike){
   poly(c,'#e09648',-55,159,0,4,55,159)
   poly(c,'#612f1b',12,159,0,4,55,159)
   c.save();c.beginPath();c.moveTo(-55,154);c.lineTo(55,154);c.lineTo(99,960);c.lineTo(-99,960);c.clip()
   block(0,153,103,807)
   box(c,'#1306077d',15,154,96,806)
   for(let i=0;i<12;i++){
    let y=194+i*54
    if(i%3===0){ring(c,'#673919',-16,y,13,6);box(c,'#422419',-18,y+11,5,14)}
    else{poly(c,'#492415',-39,y,-19,y+18,6,y,-18,y+9);box(c,'#3a1d14',-36,y+19,39,4)}
    box(c,'#f2b46777',-36,y+23,39,1)
   }
   c.restore()
  } else {
   for(let i=0;i<8;i++)block(0,166+i*90,71,90)
   for(let x=-68;x<70;x+=13){
    box(c,'#3818125d',x,180,6,644);box(c,'#ffe8ba36',x+6,180,2,644)
   }
   block(0,7,113,29);block(0,37,104,23);block(0,61,99,71)
   for(let i=-4;i<=4;i++){
    let x=i*22
    poly(c,'#123738bd',x-10,62,x+10,62,x,127)
    poly(c,'#f4c56bd9',x-5,62,x+5,62,x,100)
   }
   block(0,132,91,19);block(0,152,79,36)
   for(let y of [164,173,231,791,809]){
    box(c,'#551c10',-79,y,158,9);box(c,ramp(c,-80,0,80,0,warm),-79,y+1,158,5)
   }
  }
  block(0,854,87,31);block(0,886,97,37);block(0,924,111,36)
 })
}
function city(stone,metal){
 return tile(430,940,(c,W,H)=>{
  const shade=ramp(c,0,0,W,0,['#ffae5658','#ffe69622','#591d1669','#190d1dc8'])
  texture(c,stone,'#975131',19,325,392,615,shade)
  box(c,ramp(c,0,310,0,H,['#34191c75','#4e1c0e16','#25131dc4']),19,325,392,615)
  for(let y of [353,485,628,748,862]){
   for(let j=0;j<6;j++){
    let x=59+j*63
    for(let k of [5,0]){
     let color=k?'#e3a557':'#291619'
     disk(c,color,x,y+28+k,18)
     box(c,color,x-18,y+27+k,36,65)
    }
    if((j*241+y)%7<4){
     box(c,'#eb773a',x-13,y+33,26,49)
     box(c,'#ffdf84',x-12,y+32,5,41)
     glint(c,x-5,y+43,28)
    }
    box(c,'#411914',x-32,y+4,5,97)
    box(c,'#fdc27c',x-27,y+4,2,97)
   }
   texture(c,stone,'#d59454',9,y-16,412,18,shade)
   box(c,'#341a14cc',10,y-2,409,7)
   box(c,'#ebbb7d',13,y-17,403,2)
  }
  box(c,'#4c2416',211,10,9,126)
  disk(c,'#eba958',215,63,22);disk(c,'#7a3d1b',215,91,13)
  c.save();c.beginPath();c.arc(215,296,179,PI,tau);c.lineTo(394,320);c.lineTo(36,320);c.clip()
  texture(c,metal,'#8e5732',27,111,376,220,radial(c,135,161,240,['#ffdc72bf','#e2872732','#27131bcb']))
  for(let i=-8;i<=8;i++){
   c.beginPath();c.moveTo(215,100);c.quadraticCurveTo(215+i*24,144,215+i*24,320);c.strokeStyle='#f3be72ad';c.lineWidth=4;c.stroke()
  }
  c.restore()
  for(let y of [298,307,316])box(c,ramp(c,15,0,411,0,warm),15,y,400,9)
 })
}
function cliff(rock,rng,i){
 return tile(448,928,(c,W,H)=>{
  c.beginPath();c.moveTo(-1,H)
  let y=78+rng()*71
  for(let x=0;x<W+7;x+=6){
   y=.76*y+.24*(93+42*sin(i+x*.031)+rng()*90)
   c.lineTo(x,y+((x-198)/250)**4*272+rng()*8)
  }
  c.lineTo(W,H);c.closePath();c.clip()
  texture(c,rock,'#af643e',0,0,W,536)
  texture(c,rock,'#9c4a2f',0,534,W,521)
  box(c,ramp(c,0,89,0,H,['#e88b2f33','#7b311b15','#3210198b','#542a27df','#301b21']),0,0,W,H)
  box(c,ramp(c,0,0,W,0,['#4c22269c','#f5a44b16','#48141332','#1c111654']),0,0,W,H)
  for(let j=0;j<22;j++){
   let x=rng()*W,h=214+rng()*680,dx=3+rng()*42
   poly(c,'#1c0b111e',x-3,140,x+dx,h,x-dx*.6,h*.8)
   poly(c,'#ffd58620',x,152,x+4,144,x+dx,h)
  }
  for(let j=0;j<18;j++){
   let x=rng()*W,w=3+rng()*147,y=128+rng()*470
   box(c,'#240c0f38',x,y,w,1.8);box(c,'#fdd29039',x,y+2,w,1)
  }
 })
}
function lintel(stone,metal){
 return tile(768,182,(c,W,H)=>{
  texture(c,stone,'#a05c2c',17,21,734,159,ramp(c,0,20,0,H,['#3f1b1222','#fabb5944','#25131b9e','#1c0e13e2']))
  texture(c,metal,'#cf8749',0,3,W,27,'#421b1561')
  for(let i=0;i<42;i++){
   let x=i*17+27
   poly(c,'#632a20ca',x,31,x+15,31,x+8,58)
   poly(c,'#edb262c3',x+5,31,x+10,31,x+7,56)
  }
  box(c,'#3d2118',20,122,728,6)
  for(let side of [-1,1]){
   c.save();c.translate(384,92);c.scale(side,1)
   for(let j=0;j<20;j++){
    let x=j*13+36
    poly(c,'#402014',x-6,14,x+8,15,x+69,-24,x+52,-25)
    poly(c,j%3?'#ad6432':'#356360',x,13,x+7,13,x+64,-23,x+53,-23)
    poly(c,'#ffc361',x-4,14,x+53,-24,x+53,-21)
   }
   c.restore()
  }
  disk(c,'#250e0b',384,87,47)
  ring(c,'#ffc86f',384,87,46,3)
  disk(c,radial(c,368,74,56,['#ffe29b','#ef8933','#56231a']),384,87,38)
 })
}
function pylon(hero,stone,metal){
 return tile(400,860,(c,W,H)=>{
  texture(c,stone,'#864729',7,39,W-14,H-39,'#411b1764')
  texture(c,metal,'#e79437',0,7,W,28,'#692e154a')
  for(let y of [37,43,543,550])box(c,'#512619',6,y,388,4)
  if(hero?.width)c.drawImage(hero,0,0,299,397,20,49,360,482)
  box(c,ramp(c,7,11,W,0,['#170d139a','#5c260d35','#f6a45516','#230a158e']),7,35,W-14,H)
  box(c,ramp(c,0,43,0,860,['#230e0e99','#21091300','#14071155','#2b171b']),3,38,W-6,H)
  for(let x of [32,76,120,164,208,252,296,340]){
   box(c,'#2e1c18a4',x,581,28,279)
   box(c,'#edbd7947',x,577,2,279)
  }
 })
}
function sleeper(rng,wood){
 return tile(512,57,(c,W,H)=>{
  box(c,ramp(c,0,0,0,H,['#563527','#ad6c44','#914e27','#824c2a','#572717','#1b0f13']),0,0,W,H)
  if(wood?.width)texture(c,wood,'#3c1d15',0,0,W,H,'#200f0d4d')
  for(let i=0;i<180;i++){
   let x=rng()*W,y=rng()*H
   box(c,i%3?'#1a0b091f':'#ffdf9340',x,y,3+rng()*123,rng()*2)
  }
  box(c,'#ffd08c85',0,2,W,2);box(c,'#231017a1',0,50,W,5)
  for(let x of [70,442]){
   box(c,'#201517',x-37,2,74,51)
   box(c,'#633a25',x-37,3,74,7)
   for(let dx of [-27,27]){
    disk(c,'#100f14',x+dx,27,9);disk(c,'#c48742',x+dx,25,7)
   }
  }
 })
}
function makeMedal(medal){
 return tile(320,320,(c,W,H)=>{
  glint(c,160,160,158)
  c.drawImage(medal,69,69,182,182)
 })
}
export function lightweight(canvas,assets,medal){
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 let seed=10716
 const rng=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const {sky,stone,rock,metal}=assets
 const melt=foundryLite(rock)
 const threats=rushcanvas(assets,road),dustFront=weatherLite(road)
 const cliffs=Array.from({length:5},(_,i)=>cliff(rock,rng,i))
 const column=pillar(stone,false), needle=pillar(stone,true), beam=lintel(stone,metal),dome=city(stone,metal)
 const large=forge(metal,false),small=forge(metal,true),tube=gallery(metal),wood=sleeper(rng,assets.wood),coin=makeMedal(medal),guard=pylon(assets.hero,stone,metal)
 // Pre-filter distant crowns and friezes once. This also avoids sub-pixel
 // masonry details shimmering against the sunset on a small display.
 const atlas=[...cliffs,column,needle,beam,dome,large,small,tube,wood,coin,guard]
 const levels=new Map(),retained=[]
 for(const image of atlas){
  const list=[image]
  if(image.height>=128){
   for(let j=1;j<=2;j++){
    const old=list[j-1],node=tile(max(1,old.width>>1),max(1,old.height>>1),(g,w,h)=>g.drawImage(old,0,0,w,h))
    list.push(node);retained.push(node)
   }
  }
  levels.set(image,list)
 }
 function level(image,size){
  const list=levels.get(image)
  if(!list||list.length<2)return image
  return size<image.height*.33?list[2]:size<image.height*.73?list[1]:image
 }
 const grit=Array.from({length:104},()=>[rng(),rng(),rng(),rng()])
 const structures=[]
 function put(u,side,up,image,width,height,flip=false){structures.push({u,side,up,image,width,height,flip})}
 for(let i=0;i<464;i++){
  let u=12*i
  if(u>2690&&u<4010||inGap(u)||u>1500&&u<1700)continue
  for(let j of [-1,1]){
   let a=9+7*sin(i*.12)+5*cos(i*.19+j)
   const edge=11+7*(1+sin(i*.25+j*2))
   const giant=u>1390&&u<2390
   const town=u>4050
   const cliffWidth=22+rng()*32,cliffHeight=51+20*rng()+14*cos(j+i*.36)
   const top=town?1:giant?3+48*sin(i*.14+j):a+8
   if(i%2===0)put(u+3,j*(edge+cliffWidth*.44),top,cliffs[floor(rng()*5)],cliffWidth,cliffHeight+max(0,top),j===1)
   if(town||u<1400&&i%5===1){
    const H=44+rng()*29
    put(u+2,j*(town?19+rng()*29:34+rng()*17),town?14+18*sin(j+i*3.1):11+rng()*26,dome,H*.43,H)
   }
   if((giant&&i%8===4)||i%23===4&&i>4||i===1){
     const H=giant?67:32
     put(u,j*(giant?21:12.8),H*.50,guard,.47*H,H,j>0)
    }
    if(!town&&giant&&i%7===1)put(u,j*17,30,needle,11,58)
   if((i%6<3&&i%23!==4&&i!==1)&&(!giant||i%12>5)){
    const rise=12+3*cos(floor(i/6)*2)
    put(u,j*6.8,rise,column,4.3,19.6)
    put(u,j*6.8,rise-19.2,column,5.4,34)
    if(i%6===0&&j===1&&u>84)put(u-.03,0,rise+2.92,beam,19,4.05)
   } else if(i%4===1&&i!==1)put(u,j*8.4,18,needle,5.5,30)
  }
 }
 // Two rows of basalt piers mark the lower shadow of the lifting towers.
 for(const start of [2019,2228]){
  for(let i=0;i<9;i++)for(const side of [-1,1]){
   const u=start+i*12+side*2
   put(u,side*31,14+8*sin(i+side),cliffs[(i+side+6)%5],46,84,side===1)
   if(!(i%2))put(u-2,side*8.7,8.5+2*sin(i+side),column,4.1,43)
  }
 }
 for(let u=2690;u<=4040;u+=11)structures.push({u,tunnel:true})
 for(let u=1524;u<=1676;u+=9)structures.push({u,tunnel:true})
 for(let a of wheels)structures.push({u:a.s,wheel:a})
 structures.sort((a,b)=>a.u-b.u)
 for(const a of structures)a.anchor=a.wheel?rail(a.u):road(a.u)
 // The geometry of sleepers comes from a fixed track, even when the
 // carriage slows almost to a stop at the lip.
 const rungs=[]
 for(let u=1890;u<2520;u+=1.2/coaster(u+.6/coaster(u).speed).speed)rungs.push(u)
 const heat=tile(320,320,(g,w,h)=>box(g,radial(g,160,160,160,['#fff0c8a1','#ffbc793b','#fc9c4900']),0,0,w,h))
 function draw(f){
  const w=canvas.width,h=canvas.height,half=w/2,mid=h/2
  const {s,t,targets=[],boost=0}=f
  const cam=view(f),F=mid/tan((cam.fov+clamp(1.15-w/h)*16)*PI/360),yc=cos(cam.yaw),ys=sin(cam.yaw),pc=cos(cam.pitch),ps=sin(cam.pitch)
  const dark=enclosure(s)+.48*shaft(s),quick=max(w,h)<838
  function project(x,y,d){
   x-=cam.x;y-=cam.y
   let z=d*yc-x*ys
   let depth=z*pc+y*ps, k=F/max(.25,depth)
   return {x:(x*yc+d*ys)*k, y:(z*ps-y*pc)*k,depth,k}
  }
  function P(p,l=0,dy=0){
   if(p.pitch){
    const v=railPoint(p,l,dy)
    return project(v.x,v.y,cam.z-v.z)
   }
   return project(p.x+l,p.y+dy,cam.z-p.z)
  }
  c.setTransform(1,0,0,1,0,0)
  c.save();c.translate(half,mid);c.rotate(cam.roll)
  const W=w+abs(sin(cam.roll))*h,H=h+abs(sin(cam.roll))*w
  const hat=coaster(s),vertical=hat.weight*ease(.21,.97,abs(ps))
  const horizon=max(-h*1.75,min(h*1.75,F*ps/max(.01,pc)))
  box(c,'#6a392b',-W*.5,-H*.5,W,H)
  if(sky?.width&&dark<1){
   const sh=max(h*1.7,W/(sky.width/sky.height)*1.35),sw=sh*sky.width/sky.height
   const sx=cam.yaw*F*.9
   c.drawImage(sky,max(W/2-sw,min(-W/2,sx-sw/2)),max(H/2-sh,min(-H/2,horizon-sh*.5)),sw,sh)
  }
  melt.mountain(c,f,cam,F,horizon,H,W)
  const floorGrad=ramp(c,0,horizon-.09*h,0,horizon+h*.65,['#faba7700','#fdc78998','#cd8765d1','#723d37','#3b2632'])
  box(c,floorGrad,-W*.5,horizon-.09*h,W,H+h+abs(horizon))
  if(dark>0){
   c.globalAlpha=dark
   box(c,radial(c,0,0,.68*h,['#301716','#140f14','#140d0e']),-W*.5,-H*.5,W,H)
   c.globalAlpha=1
  }
  if(hat.weight){
   // Reveal open sky through the two vertical drums. On the diving side
   // the molten floor grows towards the lens as real clearance runs out.
   c.save()
   if(ps>0){
    c.globalAlpha=vertical
    const y=F*(.124-pc)
    box(c,ramp(c,0,-H*.6,0,H*.6,['#203440','#915544','#efa74c']),-W*.5,-H*.5,W,H)
    c.globalAlpha=.37*vertical
    c.drawImage(sky,0,0,sky.width,sky.height*.31,-W*.5,-H*.5,W,H)
    c.globalAlpha=vertical
    glint(c,-.05*F,y,h*.85)
   }else if(ps<0)melt.basin(c,f,F,W,H,hat,cam)
   c.restore()
  }
  if(hat.rise<9)melt.channel(c,hat.weight?{s:-cam.z,t}:f,P,W,H)
  function wheel(q,a){
   const k=q.k,z=q.depth
   if(z<.42||k*6>Math.hypot(w,h)*.63+Math.hypot(q.x,q.y))return
   c.save();c.translate(q.x,q.y)
   if(a.tunnel){
    c.rotate(.20*sin(a.u*.042))
    const r=(a.u<2000?26:22)*k;c.drawImage(level(tube,2*r),-r,-r,2*r,2*r)
   }else{
    const v=a.wheel.variant
    const r=23.45*k,sg=v===1?-1:1
    c.rotate(t*sg*.19+a.u)
    c.drawImage(level(large,2*r),-r,-r,r*2,r*2)
    c.rotate(-.81*t*sg)
    c.drawImage(level(small,2*r),-r,-r,r*2,r*2)
    if(v!==1){
     c.rotate(-t*sg*.19-a.u+.81*t*sg)
     glint(c,0,-r*.57,r*.31);disk(c,'#231617',0,-r*.57,r*.121);ring(c,'#ffedad',0,-r*.57,r*.124,r*.012)
    }
   }
   c.restore()
  }
  let lo=0,hi=structures.length
  while(lo<hi){let m=(lo+hi)>>1;if(structures[m].u<s+(quick?192:320))lo=m+1;else hi=m}
  for(let i=lo-1;i>=0;i--){
   let a=structures[i],d=a.u-s
   if(d<.65&&!hat.weight)break
   if(hat.weight&&d< -87)break
   if(a.wheel||a.tunnel){
    if(d<.65)continue
    if(a.tunnel&&d>(quick?84:110))continue
    c.globalAlpha=(1-ease(a.tunnel?64:126,a.tunnel?120:205,d))*(a.anchor.pitch?ease(.15,.58,cos(cam.pitch-a.anchor.pitch)):1)
    wheel(P(a.anchor,0,2.5),a)
    continue
   }
   if((d>193&&!hat.weight)||a.image===column&&d>143||a.image===needle&&d>143)continue
   if(quick&&!hat.weight&&(d>132||a.image===dome&&d>90||a.image===column&&d>92||a.image===needle&&d>100))continue
   if(vertical>.55||a.u>2020&&a.u<2310&&a.image!==column&&!cliffs.includes(a.image))continue
   const p=a.anchor,q=P(p,a.side)
   if(hat.weight&&q.depth>217)continue
   if(q.depth<.72)continue
   const x=q.x-q.k*a.width*.5, y=q.y-q.k*a.up,sw=q.k*a.width,sh=q.k*a.height
   if(x>W*.5||x+sw<-W*.5||y>H*.5||y+sh<-H*.5)continue
   const farLimit=quick?(a.image===dome?90:a.image===column?92:a.image===needle?100:132):a.image===column||a.image===needle?143:193
   c.globalAlpha=ease(.7,3,q.depth)*(1-ease(14,farLimit,hat.weight?q.depth:d))*(1-ease(.04,.51,vertical))*(1-ease(14,98,hat.rise))
   if(a.image!==beam&&y+sh<H*.5&&sh>3){
    // A high climb exposes the bottom edge of a distant tower. Carry
    // the lower masonry down to the mist instead of leaving a cutout.
    const base=level(a.image,sh),bh=Math.max(1,Math.floor(base.height*.15))
    c.drawImage(base,0,base.height-bh,base.width,bh,x,y+sh-.66,sw,H*.5-y-sh+1)
   }
   if(a.flip){
    c.save();c.scale(-1,1);c.drawImage(level(a.image,sh),-x-sw,y,sw,sh);c.restore()
   }else c.drawImage(level(a.image,sh),x,y,sw,sh)
  }
  c.globalAlpha=1
  const ambient=radial(c,0,-.1*h,h*.78,dark>.5?['#ff902009','#280d0600','#0d070972']:['#ffd9ad47','#ec9f4e09','#21121a62'])
  if(dark<1){
   c.globalAlpha=(1-dark)*.93*(1-vertical)
   c.drawImage(heat,cam.yaw*F*.9+.14*W-.52*h,horizon-.69*h,1.04*h,1.04*h)
   c.globalAlpha=1
  }
  if(!quick)box(c,ambient,-W*.5,-H*.5,W,H)
  dustFront(c,f,P,w,h)
  melt.falls(c,f,P,w,h,quick)
  // Keep the near ties individually projected. Rails are continuous ribbons
  // connecting the same banked stations and never depend on frame count.
  if(s>1920&&s<2310){
   function beam3D(A,B,th,color){
    const p=P(A),q=P(B)
    if(p.depth<.48||q.depth<.48)return
    const x=q.x-p.x,y=q.y-p.y,m=th/max(.04,Math.hypot(x,y))
    poly(c,color,p.x-y*p.k*m,p.y+x*p.k*m,q.x-y*q.k*m,q.y+x*q.k*m,q.x+y*q.k*m,q.y-x*q.k*m,p.x+y*p.k*m,p.y-x*p.k*m)
   }
   for(const k of [2100,2268]){
    if(abs(k-s)>135)continue
    const {z,x}=rail(k)
    c.save()
    c.globalAlpha=ease(135,80,abs(k-s))*.92
    for(const side of [-1,1]){
     for(let ii=0;ii<14;ii++){
      const i=k===2100?13-ii:ii
      const R=(d,a)=>({x:x+side*6,y:-189+i*10+a,z:z+d})
      for(const d of [4,-4]){
       beam3D(R(d,0),R(d,10),.39,'#492421')
       beam3D(R(d,0),R(d,10),.14,'#ffa448')
      }
      beam3D(R(-4,0),R(4,0),.24,'#3d2220')
      beam3D(R(-4,10*(i%2)),R(4,10*(1-i%2)),.19,'#4a2421')
      const q=P(R(-4,0))
      if(q.depth>2)glint(c,q.x,q.y,q.k*.99)
     }
    }
    c.restore()
   }
  }
  const panels=[]
  function row(u){
   const p=rail(u)
   const q=P(p),taper=1-ease(70,168,u-s)*.984
   return {p,u,q,point:(w,up)=>P(p,w*taper,p.pitch?up*taper:(p.bank*w+up)*taper)}
  }
  const space=1.20,nearest=ceil((s+1.04)/space),far=nearest+144
  panels.push(row(s+.42))
  if(hat.weight){
   for(const a of rungs){
    if(a<s+.72)continue
    const segment=row(a)
    if(a>s+135||segment.q.depth<.53||segment.q.depth<panels[panels.length-1].q.depth)break
    panels.push(segment)
   }
  }else for(let i=nearest;i<far;i++){
   const n=i-nearest
   if(n<25||n<45&&i%2===0||i%4===0)panels.push(row(i*space))
  }
  // Create separate connected paths for both lips. No ribbon can span a break.
  const strips=[]
  let chain
  for(const a of panels){
   if(inGap(a.u)){chain=null;continue}
   if(!chain){chain=[];strips.push(chain)}
   chain.push(a)
  }
  function ribbon(a,ya,b,yb,color,skip=0){
   c.fillStyle=color;c.beginPath()
   for(const rows of strips){
    let i=0
    while(i<rows.length&&rows[i].u-s<skip)i++
    if(i>=rows.length-1)continue
    const p=rows[i].point(a,ya)
    c.moveTo(p.x,p.y)
    for(let j=i+1;j<rows.length;j++){const q=rows[j].point(a,ya);c.lineTo(q.x,q.y)}
    for(let j=rows.length-1;j>=i;j--){const q=rows[j].point(b,yb);c.lineTo(q.x,q.y)}
    c.closePath()
   }
   c.fill()
  }
  for(const g of gaps){
   if(!g.lift||s<g.a-180||s>g.b)continue
   for(let j=9;j>=0;j--){
    const u=g.a+3+6*j,v=(u-g.a)/60,t=clamp((s-g.a+32+v*41+6*sin(j*12.2))/94)*3
    if(u<s+2)continue
    const q=P(road(u),1.6*sin(j)*t,-4*g.lift*v*(1-v)-6.5*t*t)
    if(q.depth<1||abs(q.y)>H*.7)continue
    c.save();c.translate(q.x,q.y);c.rotate((j%2?1:-1)*t*.78)
    for(let a of [-1,1])box(c,'#542c17',q.k*a*1.3,-q.k*.79,q.k*.22,q.k*1.61)
    for(let a=-2;a<=2;a++)c.drawImage(wood,-1.93*q.k,q.k*a*.33,3.86*q.k,.22*q.k)
    c.restore()
   }
  }
  ribbon(-1.37,-.32,1.37,-.32,dark>.4?'#301c17':'#613e32',24)
  const glow=ramp(c,0,-.19*h,0,.53*h,dark>.5?['#e99c58','#ffcf8a','#754f3f','#b36937']:['#ffd4a1','#fff5d5','#eca768','#4d3939'])
  for(let side of [-1,1]){
   ribbon(side*1.71,-.68,side*.97,-.59,'#160e13')
   if(!quick)ribbon(side*1.53,-.25,side*1.69,-.72,'#4c2a20')
   ribbon(side*1.55,-.25,side*1.07,-.25,'#261719')
  }
  for(let i=panels.length-2;i>=1;i--){
   const a=panels[i],d=a.u-s
   if(inGap(a.u)||d>115||a.q.y>H*.6||a.q.y<-H*.6)continue
   const l=a.point(-1.87,-.13),r=a.point(1.87,-.13)
   const near=P(rail(a.u-.53/coaster(a.u).speed),0,-.13)
   let um=near.x-(l.x+r.x)*.5,v=near.y-(l.y+r.y)*.5
   if(d>19||v<.9){
    c.lineWidth=max(.7,v);c.strokeStyle='#5e3a2c';c.beginPath();c.moveTo(l.x,l.y);c.lineTo(r.x,r.y);c.stroke()
   }else{
    c.save()
    c.transform((r.x-l.x)/512,(r.y-l.y)/512,um/57,(v+1.3)/57,l.x,l.y)
    c.drawImage(wood,0,0);c.restore()
   }
  }
  for(let side of [-1,1]){
   ribbon(side*1.245,.005,side*1.216,-.213,'#301918')
   if(!quick)ribbon(side*1.2,-.154,side*1.214,-.175,'#a67440')
   if(!quick)ribbon(side*1.215,-.012,side*1.434,-.022,'#413438')
   ribbon(side*1.244,.01,side*1.407,.03,glow)
   ribbon(side*1.264,.01,side*1.292,.01,dark>.5?'#ffd497':'#fff3d1')
   if(!quick)ribbon(side*1.401,.017,side*1.42,-.073,'#21171b')
  }
  for(let i=floor((s+74)/12);i>s/12;i--){
   let u=i*12,d=u-s
   if(d<1.32||inGap(u))continue
   const a=row(u),b=row(u+.71)
   const l=a.point(-1.84,0),r=a.point(1.84,0),l2=b.point(-1.84,0),r2=b.point(1.84,0)
   poly(c,'#20141a59',l.x,l.y,r.x,r.y,r2.x,r2.y,l2.x,l2.y)
   for(let side of [-1,1]){
    let p=a.point(side*1.86,.11),n=a.point(side*1.86,-.24)
    c.strokeStyle='#241518';c.lineWidth=p.k*.086;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(n.x,n.y);c.stroke()
    if(i%2===0)glint(c,p.x,p.y,min(90,p.k*.37))
   }
  }
  threats(c,f,P,w,h)
  for(let i=targets.length-1;i>=0;i--){
   let a=targets[i],d=a.s-s
   if(a.hit||a.passed||d<.45||d>98)continue
   const p=rail(a.s),x=a.x*2.05,q=P(p,x,1.87+x*p.bank)
   if(q.depth<=.25)continue
   const r=min(h*.35,q.k*1.19)
   c.globalAlpha=ease(.46,1.72,d)*(1-ease(51,98,d));c.drawImage(level(coin,r*2),q.x-r,q.y-r,r*2,r*2)
  }
  c.restore()
  // Sand drifts through the lens in open air. Sparks pick up the speed
  // of the cart inside the engine.
  let n=floor(32+30*boost+41*dark)
  const life=1.5+.6*boost
  for(let i=0;i<n;i++){
   const a=grit[i],z=.08+((1000+a[2]-s*(.029+.013*a[3]))%1)
   const x=(a[0]-.5)*w/z,y=(a[1]-.5)*h/z
   if(abs(x)>half+3||abs(y)>mid+3)continue
   c.globalAlpha=(.26+.7*dark)*a[3]
   c.strokeStyle=dark>.62?'#ffe0a5':'#fff1c3';c.lineWidth=min(2,.65/z)
   c.beginPath();c.moveTo(half+x,mid+y);c.lineTo(half+x*(1+.013*life/z),mid+y*(1+.013*life/z));c.stroke()
  }
  c.globalAlpha=1
 }
 return {draw,dispose(){for(let a of [heat,...atlas,...retained])a.width=1;levels.clear()}}
}
