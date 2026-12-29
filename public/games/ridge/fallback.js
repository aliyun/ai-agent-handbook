import {makeCrest,crestLite} from './crest.js'
import {forkLite} from './fork.js'
const medal=makeCrest()
// Reduced renderer. The route, controls, timing and pass widths are shared
// with the WebGL renderer. The surface uses perspective texture strips.
import {ground,center,bank as rollAt,arches,span,step,clamp,mix,catchY,end} from './route.js'
const {sin,cos,min,max,abs,PI,floor}=Math, tau=2*PI
function sheet(w,h,paint){
 const node=document.createElement('canvas');node.width=w;node.height=h
 paint(node.getContext('2d'),w,h);return node
}
function ramp(c,x,y,a,b,colors){
 const g=c.createLinearGradient(x,y,a,b)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function poly(c,col,points){
 c.beginPath()
 points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.closePath();c.fillStyle=col;c.fill()
}
function stroke(c,color,r,...pts){
 c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 c.strokeStyle=color;c.lineWidth=r;c.stroke()
}
function disk(c,color,x,y,r){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
}
function bell(c,x,y,u){
 c.save();c.translate(x,y);c.scale(u,u)
 stroke(c,'#422620',2,[0,-14],[0,3])
 disk(c,'#be7b33',0,2,3)
 c.fillStyle=ramp(c,-13,0,13,0,['#633b24','#fbc961','#ab6428','#563317','#b7823c'])
 c.beginPath();c.moveTo(-14,24);c.bezierCurveTo(-6,12,-13,5,0,3);c.bezierCurveTo(13,5,6,12,14,24);c.fill()
 stroke(c,'#fdc36c',1.8,[-9,13],[9,13])
 stroke(c,'#332321',2,[-14,24],[14,24]);disk(c,'#402520',0,26,3)
 c.restore()
}
function drawArch(c){
 function beam(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 const trim='#d69348'
 for(let s of [-1,1]){
  const x=448+s*250
  beam(x-22,441,44,155,ramp(c,x-22,0,x+22,0,['#676b7c','#283346','#4c5260']))
  beam(x-26,480,52,10,'#919bab');beam(x-27,474,54,6,'#e1e7ef')
  beam(x-16,282,32,192,ramp(c,x-16,0,x+16,0,['#5b231c','#dc5634','#8f291e','#491a1b']))
  for(let y of [295,300,455,467])beam(x-18,y,36,4,trim)
  bell(c,x-s*46,303,1.96)
  beam(x+57*s,287,3,70,'#351821')
  const light=c.createRadialGradient(x+57*s-2,357,1,x+57*s,357,20)
  light.addColorStop(0,'#ffe68b');light.addColorStop(.55,'#ff571c');light.addColorStop(1,'#881511')
  disk(c,light,x+57*s,357,19);beam(x+57*s-6,338,12,4,'#efc475');beam(x+57*s-5,376,10,4,trim)
  beam(x+57*s-1,379,3,30,'#a52718')
 }
 function level(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  beam(-319,10,638,64,'#572120');beam(-328,55,656,12,'#14353c');beam(-323,72,646,4,trim)
  for(let i=-7;i<=7;i++){
   beam(i*40-15,32,30,28,'#213e47')
   beam(i*40-20,22,40,7,'#a43a20')
   beam(i*40-14,47,28,2,trim);disk(c,'#f2ae5b',i*40,48,4)
  }
  function roof(shift){
   c.beginPath();c.moveTo(-431,-41+shift);c.quadraticCurveTo(0,49+shift,431,-41+shift)
   c.quadraticCurveTo(353,-49+shift,248,-98+shift)
   c.lineTo(-248,-98+shift);c.quadraticCurveTo(-353,-49+shift,-431,-41+shift)
   c.closePath();c.fill()
  }
  c.fillStyle='#122635';roof(27)
  c.fillStyle=ramp(c,0,-100,0,8,['#566579','#c8d7e4','#e9eff7']);roof(0)
  for(let i=-27;i<=27;i++){
   let u=i/27,ey=4-u*u*44
   stroke(c,'#26395660',2,[u*246,-98],[u*425,ey])
   disk(c,'#876333',u*425,ey+12,4)
  }
  beam(-260,-103,520,6,trim);beam(-247,-107,494,5,'#faf1d6')
  for(let s of [-1,1]){
   const corner=(x,y)=>[s*x,y]
   stroke(c,'#cf9344',7,corner(228,-100),corner(261,-101),corner(279,-120))
   stroke(c,'#ebb450',6,corner(240,-102),corner(366,-57),corner(419,-44),corner(445,-61))
   bell(c,413*s,-17,.9)
  }
  c.restore()
 }
 level(448,149,.73);level(448,223,1)
 c.fillStyle='#263846';c.fillRect(411,249,74,54)
 c.strokeStyle='#d49241';c.lineWidth=3;c.strokeRect(411,249,74,54)
 disk(c,'#ffc768',448,276,13);disk(c,'#6c3624',448,276,8)
}
export function fallback(canvas,imgs){
 const g=canvas.getContext('2d',{alpha:false})
 let seed=14817,w=0,h=0
 const rnd=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
 const atlas=imgs.atlas
 function tex(c,stone,x,y,w,h){
  if(atlas&&atlas.width){const r=atlas.width/2;c.drawImage(atlas,stone?r:0,0,r,atlas.height,x,y,w,h)}
  else{c.fillStyle=stone?'#58697b':'#d4e2f2';c.fillRect(x,y,w,h)}
 }
 const guardian=sheet(1100,1100,(c,W,H)=>{
  c.drawImage(imgs.guardian,0,0,W,H)
  c.globalCompositeOperation='destination-in'
  c.fillStyle=ramp(c,0,H*.64,0,H,['#ffffff','#ffffffde','#ffffff00'])
  c.fillRect(0,0,W,H)
 })
 const palm=sheet(680,980,(c,W,H)=>{
  function carve(x,y,w,h,a){
   c.save();c.translate(x,y);c.rotate(a)
   c.beginPath();c.roundRect(-w/2,-w*.5,w,h,.49*w);c.clip()
   tex(c,true,-.5*w,-w*.5,w,h)
   c.fillStyle=ramp(c,-w*.5,0,w*.5,0,['#a1b9d7ab','#ebf7fd4d','#d5d4c521','#142d5167','#172a3cbd'])
   c.fillRect(-w*.5,-w*.5,w,h)
   if(w<200){
    for(let j of [.31,.58]){
     const z=h*j
     stroke(c,'#06102199',7,[-w*.5,z-8],[0,z],[w*.5,z-8])
     stroke(c,'#deeafb99',3,[-w*.5,z-4],[0,z+4],[w*.5,z-4])
    }
   }
   c.restore()
  }
  carve(349,222,310,510,0)
  for(let i=0;i<4;i++)carve(201+87*i,491,91,[362,518,566,500][i],.23-i*.16)
  carve(210,325,116,367,.68)
  carve(329,393,368,449,.07)
  c.globalCompositeOperation="source-atop"
  for(let y of [119,185]){
   c.fillStyle=ramp(c,180,0,510,0,['#98602b','#ffdf93','#bb7832','#865739','#442d1c'])
   c.fillRect(175,y,342,19)
   stroke(c,'#60462f',5,[175,y+19],[517,y+19])
  }
  const dust=c.createRadialGradient(317,287,28,317,287,182)
  dust.addColorStop(0,'#e9f6fefa');dust.addColorStop(1,'#d6edfd00')
  c.fillStyle=dust;c.fillRect(140,127,383,387)
 })
 const slope=sheet(768,1024,(c,x,y)=>{
  tex(c,false,0,0,x,y)
  c.fillStyle=ramp(c,0,0,x,0,['#fffafa83','#fff5dc55','#f6faff39','#acbcd753','#5876a459','#192e5075'])
  c.fillRect(0,0,x,y)
  // Ski tracks cut into snow, with a narrow powder ridge on their sunward edge.
  for(let a of [-112,-86,-11,12,152,181]){
   for(let [l,k,o] of [[18,'#6689b31d',0],[7,'#5275973c',1],[3,'#ffffffb9',-4],[2,'#8896a2a9',5]]){
    c.beginPath()
    for(let j=0;j<=y;j+=8)c.lineTo(x/2+a+o+sin(j*tau/y)*19+sin(j*2*tau/y)*3+1.1*rnd(),j)
    c.lineWidth=l;c.strokeStyle=k;c.stroke()
   }
  }
  for(let i=0;i<7800;i++){
   c.fillStyle=i%3?'#ffffff66':'#48618f47'
   c.fillRect(rnd()*x,rnd()*y,rnd()*2+.7,rnd()**3*9+1)
  }
 })
 const arch=sheet(896,596,drawArch)
 const cliffs=Array.from({length:5},(_,idx)=>sheet(384,640,(c,W,H)=>{
  c.beginPath();c.moveTo(0,H);let f=63+rnd()*68
  for(let x=0;x<=W;x+=12){
   f=f*.75+.25*(50+27*cos(x*.041+idx)+48*rnd())
   c.lineTo(x,f+15*rnd()+330*(2*x/W-1)**4)
  }
  c.lineTo(W,H);c.closePath();c.clip()
  tex(c,true,0,0,W,H)
  c.fillStyle=ramp(c,0,0,0,H,['#f7faffef','#ced8eb33','#2243776b','#172a49ab','#07182ae6'])
  c.fillRect(0,0,W,H)
  for(let j=0;j<16;j++){
   let x=rnd()*W,r=10+rnd()*50
   poly(c,'#0a24462c',[[x,0],[x+r,H],[x-rnd()*22,H]])
   stroke(c,'#ffffff33',1+rnd()*3,[x,0],[x+r*.43,H*.5],[x+r,H])
  }
 }))
 const ski=sheet(132,500,(c,W,H)=>{
  c.beginPath();c.moveTo(2,H);c.bezierCurveTo(20,303,-9,53,11,27)
  c.quadraticCurveTo(66,-28,121,27);c.bezierCurveTo(140,53,112,313,130,H)
  c.closePath();c.clip()
  c.fillStyle=ramp(c,0,0,W,0,['#0c2437','#efe5d7','#a3200f','#db421e','#b52e11','#6b241f','#222b37'])
  c.fillRect(0,0,W,H)
  for(const x of [28,103])c.fillStyle='#f4a362',c.fillRect(x,91,2,380)
  for(let i=0;i<3;i++)stroke(c,'#ebc999',4,[43,111+i*17],[66,90+i*17],[89,111+i*17])
  c.globalAlpha=.89
  for(let j=0;j<1100;j++){
   const v=rnd()**1.7
   disk(c,j%3?'#e6ebf4':'#b3c7da',j%2?W-v*32:v*32,rnd()*H,2+rnd()*3)
  }
  c.fillStyle=ramp(c,0,0,0,H,['#ffd6ab3b','#00000000','#0916288a']);c.fillRect(0,0,W,H)
 })
 const flakes=Array.from({length:235},()=>[rnd(),rnd(),rnd(),rnd()])
 function resize(){
  const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight
  const scale=min(devicePixelRatio||1,1.3,1450/max(width,height))
  w=canvas.width=Math.round(width*scale);h=canvas.height=Math.round(height*scale)
 }
 resize()
 function draw(f){
  const {s,t,x,steer=0,tuck=0,speed=.5,air=0,impact=0,storm=0,cave=0,jump=0,targets=[]}=f
  const eyeY=ground(s)+1.92-tuck*.4+jump,eyeX=center(s)+x
  const yaw=(center(s+13)-center(s-3))/16-.118*span(86.2,87.4,89,90.3,t)
  const tilt=span(117.9,119.4,136.8,139,t)
  const incline=Math.atan2(ground(min(s+14,s<2260?2260:4000))-ground(s),14*Math.hypot(1,yaw))
  const pitch=mix(.121-incline-.062*step(.03,.31,incline),.242+.835*span(119.4,125.7,132.3,136.8,t),tilt)+.015*tuck+.015*impact
  const F=h*(.87-.085*speed-.039*tuck-.063*clamp((-incline-.28)/.42)*(1-tilt)),up=sin(pitch),ahead=cos(pitch)
  const bank=rollAt(s)-steer*.063+.003*sin(3*t)+impact*.017*sin(34*t)
  function P(u,l=0,dy=0){
   const z=u-s,drop=eyeY-(u<2370&&u>=2260?catchY:ground(u))-dy
   const k=F/max(.42,z*ahead+drop*up)
   return {x:w*.5+(center(u)+l-eyeX-z*yaw)*k,y:h*.5+(drop*ahead-z*up)*k,k}
  }
  g.setTransform(1,0,0,1,0,0)
  g.fillStyle='#17304b';g.fillRect(0,0,w,h)
  g.save()
  g.translate(w*.5,h*.5);g.rotate(bank);g.translate(-w*.5,-h*.5)
  // Distant strata, sun and spindrift.
  const ratio=imgs.sky.width/imgs.sky.height,S=max(h*(1.75+.71*air),w*1.62/ratio)
  const skyY=clamp(h*.326-S*.36-.39*h*air-h*(pitch-.242)*.6*(1-tilt),h*1.25-S,-h*.25)
  const skyX=clamp((w-S*ratio)*.32-.22*h*yaw,w*1.17-S*ratio,-w*.17)
  g.drawImage(imgs.sky,skyX,skyY,S*ratio,S)
  const glow=g.createLinearGradient(0,0,0,h)
  glow.addColorStop(0,'#e1f1ff05');glow.addColorStop(.5,'#f6eedd3b');glow.addColorStop(1,'#11346853')
  g.fillStyle=glow;g.fillRect(-.2*w,-.2*h,w*1.4,h*1.4)
  function tower(u,l,breadth){
   const p=P(u,l);if(u-s<3||u-s>430)return
   const a=p.k*breadth
   g.globalAlpha=1-step(175,430,u-s)
   g.drawImage(imgs.temple,p.x-a*.5,p.y-.54*a,a,a*.98);g.globalAlpha=1
  }
  tower(264,88,145);tower(774,-87,128);tower(1044,75,110);tower(2090,-86,90);tower(1800,-66,92)
  if(t>114&&t<156){
   const scale=h*mix(.71,2.28,step(118,149,t)),entry=step(115.4,124,t)
   const cx=w*.32-(step(133,155,t)**2)*h*1.58-x*4
   g.globalAlpha=entry*(1-step(146,156,t))
   g.drawImage(guardian,cx-.62*scale,h*(.255+.68*(1-entry))-.39*scale,scale,scale)
   g.globalAlpha=1
  }
  if(t>144){
   const p=P(end+92),a=p.k*165
   g.globalAlpha=step(144,154,t)
   g.drawImage(imgs.temple,p.x-.5*a,p.y-.313*a,a,.98*a)
   g.globalAlpha=1
  }
  const outcrop=span(420,515,805,846,s)
  for(let i=floor((s+216)/19);i>=floor(s/19);i--){
   const u=i*19,d=u-s
   if(d<5||u>2070&&u<2620)continue
   const steep=span(924,1010,1500,1590,u)
   for(const side of [-1,1]){
    const crag=cliffs[(i+(side<0?3:1))%cliffs.length]
    const p=P(u,side*(11+4*sin(i*2.7+side)+13*(1-steep)))
    const height=steep*(31+10*sin(i*2.5+side))+1+8*sin(i+side)+outcrop*7
    const W=p.k*(23+10*cos(i*5))
    const H=p.k*(max(28,height+17))
    const xx=side<0?p.x-W:p.x,yy=p.y-height*p.k
    if(xx>w*1.08||xx+W<-.08*w||yy>h*1.1)continue
    g.globalAlpha=(1-step(82,220,d))*.98
    g.drawImage(crag,xx,yy,W,H)
    if(yy+H<h*1.25)g.drawImage(crag,0,497,384,143,xx,yy+H-1,W,h*1.26-yy-H)
   }
  }
  g.globalAlpha=1
  if(cave>.01){
   g.fillStyle='rgba(17,66,102,'+(.55*cave)+')';g.fillRect(-.2*w,-.2*h,1.4*w,1.4*h)
  }
  if(t>119.5&&s<2370){
   const p=P(2370),k=p.k
   g.save();g.globalAlpha=span(119.5,121,133.4,134.96,t)
   const w0=82*k,h0=110*k
   g.drawImage(palm,p.x-w0*.5,p.y-h0*.32,w0,h0)
   crestLite(g,medal,f,P)
   g.restore()
  }
  // Perspective-correct row placement, with denser samples nearest the lens.
  function road(lo,hi){
   if(hi<=lo)return
   const pts=[]
   for(let u=lo;;){
    const p=P(u),arm=span(2369,2371,2580,2650,u)
    const breadth=7.32+arm*3.04+.32*sin(u*.44)+.25*cos(u*.81)
    const radius=p.k*breadth
    // A second section behind a crest must not punch a hole in the
    // foreground. Keep the visible strip monotonic in screen space.
    if(!pts.length||p.y<pts[pts.length-1].Y)
     pts.push({u,X:p.x,Y:p.y,R:radius,K:p.k,arm})
    if(u===hi)break
    const next=mix(.017,2.42,clamp((u-s)**1.72/1380))
    u=min(hi,u+next,(floor(u/24)+1)*24)
   }
   if(pts.length<2)return
   // Banked corners can expose the near clip edge. Extend the first
   // texture row to cover it only when the player is grounded.
   if(lo-s<3&&tilt<.32)pts[0].Y=max(pts[0].Y,h*1.23)
   const left=pts.map(p=>[p.X-p.R,p.Y]),right=pts.map(p=>[p.X+p.R,p.Y])
   const far=pts[pts.length-1]
   // Outer silhouette drops sharply off both sides.
   for(let side of [-1,1]){
    const edge=side===1?right:left
    const skirt=edge.map(([xx,yy],i)=>[xx+side*pts[i].K*8,yy+pts[i].K*18]).reverse()
    poly(g,ramp(g,0,far.Y,0,h,['#869bb1','#46596e','#0c2036']),[...edge,...skirt])
   }

   g.save()
   g.beginPath()
   for(const e of left)g.lineTo(...e)
   for(let i=right.length-1;i>=0;i--)g.lineTo(...right[i])
   g.closePath();g.clip()
   g.fillStyle='#d0dced';g.fillRect(-w*.2,-h*.2,w*1.4,h*1.4)
   for(let i=pts.length-2;i>=0;i--){
    const a=pts[i],b=pts[i+1],v=a.Y-b.Y
    if(v<=0||a.Y<-h*.24||b.Y>h*1.24)continue
    const U=(a.u%24)/24,D=min(1-U,(b.u-a.u)/24)
    const R=(a.K+b.K)*5.43
    g.drawImage(slope,0,max(0,1024*(1-U-D)),768,max(.5,1024*D),a.X-R,b.Y-1,R*2,v+1.6)
   }
   const palette=ramp(g,0,far.Y,0,max(far.Y+1,h),['#d6ecffb6','#5e7cb32b','#5279a713','#4d67912a'])
   g.fillStyle=palette;g.fillRect(-w*.2,-h*.2,w*1.4,h*1.4)
   if(cave>0){g.fillStyle='rgba(25,87,141,'+(.67*cave)+')';g.fillRect(-w*.2,-h*.2,w*1.4,h*1.4)}
   // Metal edging on the giant's bracer.
   if(hi>2370&&lo<2650){
    const bracer=pts.filter(p=>p.arm>.001)
    for(let side of [-1,1]){
     const strip=u=>bracer.map(p=>[p.X+side*(1-(1-u)*p.arm)*p.R,p.Y])
     if(bracer.length>1){
      for(const [u,v,c] of [[.60,1,'#23394c'],[.67,.70,'#dba356'],[.72,.73,'#f3cd86'],[.88,.92,'#8f6541']]){
       poly(g,c,strip(u).concat(strip(v).reverse()))
      }
     }
    }
   }
   function shad(u,l,ww,h){
    if(u<lo||u>hi||u-s<2.1)return
    const path=[[u,l],[u,l+ww],[u-h*.25,l+ww+h],[u-h*.25,l+h]]
    poly(g,'#24487642',path.map(([v,y])=>{let p=P(max(s+1.5,v),y);return[p.x,p.y]}))
   }
   for(const a of arches){
    shad(a,-11,22,2.8);shad(a-2,-8,.91,9);shad(a,-7.6,.44,7.2)
   }
   for(const item of targets)for(let side of [-1,1])shad(item.s,item.x+side*2.5,.097,4.58)
   for(let a=hi-hi%12;a>lo;a-=12)shad(a,-6.84,.14,5.1)
   g.restore()
  }
  let close=s+max(.14,(1.01-.86*step(.42,.78,pitch)*(1-tilt)+jump*.45)*(1-.3*air)-.85*span(134,134.8,135.8,137.6,t)),far=s+194
  if(far>2370){g.globalAlpha=step(131.9,134.8,t);road(max(2370,close),far);g.globalAlpha=1}
  if(close<2260)road(close,min(far,2259.997))
  forkLite(g,f,P,w,h)
  function pole(a,l,target){
   const p=P(a,l),k=p.k*(target?1:.71)
   if(p.x<-.5*w||p.x>1.5*w||p.y<-.3*h||p.y-k*3.9>1.3*h)return
   const X=p.x,base=p.y,top=base-k*3.07,dx=k*(.11*sin(a)),t0=t*8+a
   stroke(g,'#3a2927',max(1,.079*k),[X,base],[X+dx,top])
   if(k>6)stroke(g,'#f6c97f',.018*k,[X+dx-.026*k,top],[X-.026*k,base])
   disk(g,'#ecb550',X+dx,top,max(1,.078*k))
   const len=target?1.36:2.31,ht=target?.78:.55
   const dir=target?Math.sign(l-target.x):1
   const ribbon=(p,up)=>[X+dx+dir*k*p*len,top+k*(.11+.13*p+.1*p*sin(t0+p*4)+(up?0:ht*(1-.55*p)))]
   poly(g,target?'#d52b0e':'#a72e19',[ribbon(0,1),ribbon(.45,1),ribbon(1,1),ribbon(.76,0),ribbon(1.08,0),ribbon(.46,0),ribbon(0,0)])
   stroke(g,'#ffc173',max(.55,.032*k),ribbon(0,1),ribbon(.45,1),ribbon(1,1))
   if(target){
    const xx=X+dx+dir*.44*k,yy=top+.45*k
    stroke(g,'#fff1b8',max(.75,.064*k),[xx+dir*.13*k,yy-.13*k],[xx,yy],[xx+dir*.13*k,yy+.13*k])
   }
  }
  const objs=[]
  for(let u=floor(s/12)*12+12;u<far;u+=12){
   if((u<1578||u>1660)&&(u<2260||u>2370))objs.push({u,type:0})
  }
  for(let a of arches)if(a>s&&a<far)objs.push({u:a,type:1})
  for(let a of targets)if(a.s>s&&a.s<far)objs.push({u:a.s,type:2,a})
  objs.sort((a,b)=>b.u-a.u)
  for(const {u,type,a} of objs){
   const d=u-s
   if(d<1.53)continue
   if(d>23&&!(s<2370&&u>=2260)){
    let hidden=false
    for(let z=8;z<d-4;z+=6){
     const h=eyeY+(ground(u)+3.7-eyeY)*z/d
     if(ground(s+z)>h){hidden=true;break}
    }
    if(hidden)continue
   }
   g.globalAlpha=(1-step(65,190,d))*(1-.58*storm)*(u>2350?step(129,135,t):1.0)
   if(type===0){
    pole(u,-6.86)
    if(u>2380||cave>.1)pole(u,6.86)
   }else if(type===1){
    const p=P(u),k=p.k
    if(k*9>p.y+h*.4&&k*6>w*.8)continue
    g.drawImage(arch,p.x-k*13.63,p.y-k*17.1,k*27.26,k*18.12)
   }else if(type===2){
    const v=P(u,a.x),k=v.k
    g.globalAlpha*=1-step(65,112,d)
    for(const off of [2.5,-2.5])pole(u,a.x+off,a)
    stroke(g,'#ffe28b',max(1,k*.041),[v.x-2.46*k,v.y],[v.x+2.46*k,v.y])
    g.save()
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
    const r=.59*k*step(1.54,6.1,d)
    g.drawImage(medal,v.x-r,v.y-1.30*k-r,r*2,r*2)
    g.restore()
   }
  }
  g.globalAlpha=1;g.restore()
  if(t>134.28&&t<135.8){g.fillStyle="rgba(239,248,255,"+(.78*span(134.28,134.95,135,135.8,t))+")";g.fillRect(0,0,w,h)}
  if(storm>.005){
   g.fillStyle='rgba(226,239,248,'+.62*storm+')';g.fillRect(0,0,w,h)
   const avalanche=g.createRadialGradient(w*.09,h*.51,0,w*.09,h*.51,h*.83)
   avalanche.addColorStop(0,'rgba(247,251,255,'+storm*.78+')')
   avalanche.addColorStop(1,'rgba(230,247,255,0)')
   g.fillStyle=avalanche;g.fillRect(0,0,w,h)
  }
  for(let a of [-1,1]){
   const size=min(h,w*1.15)
   g.save()
   g.translate(w*.5+size*(a*.056+steer*.047),h*.737+size*(.009*sin(t*6+a)+.038*tuck+.035*impact-.093*air))
   g.rotate(-a*(.048+.11*air)+steer*.13+a*.007*cos(8*t))
   g.drawImage(ski,-size*.05,0,size*.10,size*.422)
   g.restore()
  }
  for(let j=0;j<44+storm*145+air*40;j++){
   const [px,py,pz,v]=flakes[j],z=.18+((pZ(pz,t,s,v))%1),xx=w*(.5+(px-.5)/z),yy=h*(.5+(py-.5)/z)+.06*h*sin(t*v*2)
   const R=(.42+v*1.2)/z
   stroke(g,'rgba(255,255,255,'+(.25+.57*v)+')',R,[xx,yy],[xx+(xx-w*.5)*.023/z+storm*11,yy+(yy-h*.5)*.019/z])
  }
  const vignette=g.createRadialGradient(w*.5,h*.5,h*.22,w*.5,h*.5,Math.hypot(w,h)*.54)
  vignette.addColorStop(0,'#030e2000');vignette.addColorStop(1,'#03162f75')
  g.fillStyle=vignette;g.fillRect(0,0,w,h)
 }
 function pZ(z,t,s,v){return 1500+z-s*(.023+.012*v)-t*.09*v}
 return {resize,draw}
}
