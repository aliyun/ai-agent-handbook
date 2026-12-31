import {district,trainS,orange,ice,white,random} from './district.js'
import {pose,road,bankWidth,effect,smooth,clamp,span} from './course.js'
const {abs,sin,cos,max,min,PI,tan,hypot,floor}=Math
const ink=n=>'#'+n.toString(16).padStart(6,'0')
function sheet(w,h,fn){
 const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
 c.width=w;c.height=h
 fn(c.getContext('2d'),w,h)
 return c.transferToImageBitmap?.()||c
}
export function lightweight(canvas,assets,medal){
 const g=canvas.getContext('2d',{alpha:false}),{blocks,lights,rods}=district(),rnd=random()
 const panes=[]
 for(let i=0;i<4;i++){
  const source=assets['glass'+i],a=document.createElement('canvas')
  const levels=[]
  for(const n of [256,64]){
   a.width=n;a.height=n
   const c=a.getContext('2d',{willReadFrequently:true})
   c.drawImage(source,0,0,n,n)
   levels.push(new Uint32Array(c.getImageData(0,0,n,n).data.buffer))
  }
  panes.push(levels)
 }
 const paneCanvas=document.createElement('canvas')
 let pixels,frame,layer,ds,rw,rh,scan,base
 function rasterStart(){
  const k=min(1,Math.sqrt(206000/(W*H)))
  rw=max(1,floor(W*k));rh=max(1,floor(H*k));ds=rw/W
  if(!frame||frame.width!==rw||frame.height!==rh){
   paneCanvas.width=rw;paneCanvas.height=rh
   layer=paneCanvas.getContext('2d',{willReadFrequently:true})
   frame=layer.createImageData(rw,rh)
   pixels=new Uint32Array(frame.data.buffer);base=new Float32Array(rw*rh)
   scan=new Float32Array(rh*8)
  }
  pixels.fill(0);base.fill(0)
 }
 const glows=new Map()
 function glowMap(k){
  if(!glows.has(k))glows.set(k,sheet(80,80,c=>{
   let a=c.createRadialGradient(40,40,0,40,40,40)
   a.addColorStop(0,'#fffefa');a.addColorStop(.05,ink(k));a.addColorStop(.14,ink(k)+'88')
   a.addColorStop(.42,ink(k)+'32');a.addColorStop(1,ink(k)+'00')
   c.fillStyle=a;c.fillRect(0,0,80,80)
  }))
  return glows.get(k)
 }
 // Secondary architectural trim is integrated into the tower draw, to
 // leave budget for the moving trains, cables and specular reflections.
 const pieces=blocks.filter(b=>b.id===-1&&(b.s<14||b.d>=200||b.s>=3830&&b.s<5060&&abs(b.x)<80||b.h<.5&&b.w>70||b.w>85||b.w<=.5&&b.h===3.2||b.s>1450&&b.s<2600&&abs(abs(b.x)-12.6)<1.5))
 const skyline=blocks.filter(b=>b.id>=0).sort((a,b)=>a.s-b.s)
 const rainLights=Array.from({length:260},()=>[rnd(),rnd(),rnd(),rnd()])
 let W,H,cx,cy,focal,cam,ax,ay,az,bx,by,bz,dx,dy,dz
 function camera(f){
  W=canvas.width;H=canvas.height;cx=W/2;cy=H/2
  cam=pose(f)
  focal=cy/tan((cam.fov+clamp(1.12-W/H)*15)*PI/360)
  const a=cos(cam.yaw),b=sin(cam.yaw),c=cos(cam.pitch),d=sin(cam.pitch),e=cos(cam.roll),h=sin(cam.roll)
  ax=a*e+h*d*b;ay=h*c;az=b*e-h*d*a
  bx=a*h-e*d*b;by=-e*c;bz=b*h+e*d*a
  dx=-b*c;dy=d;dz=a*c
 }
 function node(x,y,z){
  x-=cam.x;y-=cam.y;z+=cam.z
  return {x:x*ax+y*ay+z*az,y:x*bx+y*by+z*bz,d:x*dx+y*dy+z*dz}
 }
 function cut(a,b){
  const k=(.42-a.d)/(b.d-a.d)
  return {x:a.x+k*(b.x-a.x),y:a.y+k*(b.y-a.y),d:.42}
 }
 function at(p){
  const r=focal/p.d
  return {x:cx+r*p.x,y:cy+r*p.y,r}
 }
 function stroke(p,q,color,width){
  if(p.d<.42){if(q.d<.42)return;p=cut(p,q)}else if(q.d<.42)q=cut(q,p)
  const a=at(p),b=at(q)
  if(max(a.x,b.x)<-5||min(a.x,b.x)>W+5||max(a.y,b.y)<-5||min(a.y,b.y)>H+5)return
  const w=width*2*focal/(p.d+q.d)
  if(w<.22)return
  g.lineWidth=max(.58,w);g.strokeStyle=color
  g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
 }
 function line(a,b,color,width){stroke(node(...a),node(...b),color,width)}
 function light(p,color,r){
  if(p.d<=1.35)return
  const q=at(p),w=clamp(q.r*r,1.3,.26*H)
  if(q.x< -w||q.x>W+w||q.y< -w||q.y>H+w)return
  if(w<15){
   const z=max(.9,.19*w)
   g.fillStyle=ink(color)+'28';g.fillRect(q.x-z*1.6,q.y-z*1.6,z*3.2,z*3.2)
   g.fillStyle=ink(color);g.fillRect(q.x-z*.5,q.y-z*.5,z,z)
   return
  }
  if(typeof OffscreenCanvas==='function'){
   g.drawImage(glowMap(color),q.x-w/2,q.y-w/2,w,w)
  }else{
   const a=g.createRadialGradient(q.x,q.y,0,q.x,q.y,w/2)
   a.addColorStop(0,'#fffcef');a.addColorStop(.12,ink(color));a.addColorStop(.35,ink(color)+'45');a.addColorStop(1,ink(color)+'00')
   g.fillStyle=a;g.fillRect(q.x-w/2,q.y-w/2,w,w)
  }
 }
 function poly(A,B,C,D,col){
  const pts=[A,B,C,D],cross=[]
  let p=D,l=1e7,r=-1e7,t=1e7,b=-1e7
  for(const q of pts){
   if((q.d<.42)!==(p.d<.42))cross.push(at(cut(p,q)))
   if(q.d>=.42)cross.push(at(q))
   p=q
  }
  for(const v of cross){l=min(l,v.x);r=max(r,v.x);t=min(t,v.y);b=max(b,v.y)}
  if(r<0||b<0||l>W||t>H||b-t<.25||r-l<.25)return false
  g.beginPath()
  for(const v of cross)g.lineTo(v.x,v.y)
  g.closePath();g.fillStyle=col;g.fill()
  return true
 }
 // Perspective-correct wall scan conversion. The same depth buffer also
 // occludes distant rooftops. Only the bounded glass layer uses CPU pixels.
 function panel(A,B,C,D,id,v,shade,color){
  const p=[A,B,C,D]
  let l=rw,r=0,t=rh,b=0
  for(let i=0;i<4;i++){
   const a=p[i]
   a.u=i===1||i===2?1:0;a.v=i>=2?v:0
   if(a.d<.5){l=0;r=rw;t=0;b=rh;continue}
   const z=focal*ds/a.d,x=cx*ds+a.x*z,y=cy*ds+a.y*z
   l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)
  }
  if(r<0||l>=rw||b<0||t>=rh)return
  let start=rh,end=0
  const out=[]
  for(let i=0;i<4;i++){
   let a=p[i],b=p[(i+1)%4]
   if((a.d<.5)!==(b.d<.5)){
    const f=(.5-a.d)/(b.d-a.d)
    out.push({x:a.x+f*(b.x-a.x),y:a.y+f*(b.y-a.y),d:.5,u:a.u+f*(b.u-a.u),v:a.v+f*(b.v-a.v)})
   }
   if(b.d>=.5)out.push(b)
  }
  if(!out.length)return
  for(const q of out){
   q.iz=1/q.d;q.sx=(cx+q.x*focal*q.iz)*ds;q.sy=(cy+q.y*focal*q.iz)*ds
   start=min(start,Math.ceil(q.sy));end=max(end,Math.ceil(q.sy))
  }
  start=max(start,0);end=min(end,rh)
  for(let i=start;i<end;i++){scan[i*8]=1e6;scan[i*8+4]=-1e6}
  let a=out[out.length-1]
  for(const b of out){
   const s=max(start,Math.ceil(min(a.sy,b.sy))),e=min(end,Math.ceil(max(a.sy,b.sy)))
   const dt=1/(b.sy-a.sy)
   for(let y=s;y<e;y++){
    const k=(y-a.sy)*dt,x=a.sx+k*(b.sx-a.sx),i=y*8,j=i+(x<scan[i]?0:4)
    if(j===i){scan[i+4]=scan[i];scan[i+5]=scan[i+1];scan[i+6]=scan[i+2];scan[i+7]=scan[i+3]}
    scan[j]=x;scan[j+1]=a.iz+k*(b.iz-a.iz)
    scan[j+2]=(1-k)*a.u*a.iz+k*b.u*b.iz
    scan[j+3]=(1-k)*a.v*a.iz+k*b.v*b.iz
   }
   a=b
  }
  const fog=clamp(shade,0,.92),mul=256-Math.round(256*fog)
  const tint=(floor(38*fog)|floor(65*fog)<<8|floor(85*fog)<<16)|0xff000000
  const flat=0xff000000|color>>16|color&0xff00|(color&255)<<16
  const far=(r-l)<96,tex=id<0?null:panes[id][+far],n=far?64:256,mask=n-1
  for(let y=start;y<end;y++){
   const j=8*y,x0=scan[j],x1=scan[j+4],k=1/(x1-x0)
   const left=max(0,Math.ceil(x0)),right=min(rw,Math.ceil(x1))
   const dw=(scan[j+5]-scan[j+1])*k,du=(scan[j+6]-scan[j+2])*k,dv=(scan[j+7]-scan[j+3])*k
   let w=scan[j+1]+dw*(left-x0),u=scan[j+2]+du*(left-x0),v0=scan[j+3]+dv*(left-x0)
   for(let i=rw*y+left,stop=rw*y+right;i<stop;i++,w+=dw,u+=du,v0+=dv){
    if(w<=base[i])continue
    base[i]=w
    if(!tex){pixels[i]=flat;continue}
    const z=n/w,c=tex[((v0*z)&mask)*n+((u*z)&mask)]
    pixels[i]=tint+((((c&0xff00ff)*mul)>>>8)&0xff00ff)+((((c&0xff00)*mul)>>>8)&0xff00)
   }
  }
 }
 function box(b,depth){
  const {x,y,s,w,h,d,id}=b,lo=x-w/2,hi=x+w/2,base=y-h/2,top=y+h/2,start=s-d/2,end=s+d/2
  const facade=id>=0,shade=ink(b.c)
  const A=node(lo,top,start),B=node(hi,top,start),C=node(hi,top,end),D=node(lo,top,end)
  const E=node(lo,base,start),F=node(hi,base,start),G=node(hi,base,end),I=node(lo,base,end)
  function wall(a,b1,c,d1,side){
   if(!facade){poly(a,b1,c,d1,shade);return}
   panel(a,b1,c,d1,id,h>18?h/34:.24,(side?.15:0)+.84*smooth(38,450,depth),0)
  }
  if(cam.x>hi)wall(B,C,G,F,true)
  if(cam.x<lo)wall(D,A,E,I,true)
  if(-cam.z<start)wall(A,B,F,E,false)
  if(-cam.z>end)wall(C,D,I,G,false)
  if(facade){
   if(cam.y>top){
    panel(A,B,C,D,-1,0,0,0x213649)
    if(h<8)return
    const xt=x+w*.22,zt=s+d*.17
    panel(node(x-w*.26,top+2,s-d*.29),node(xt,top+2,s-d*.29),node(xt,top+2,zt),node(x-w*.26,top+2,zt),-1,0,0,0x0e1924)
   }else if(cam.y<base)panel(E,F,G,I,-1,0,0,0x101c25)
  }else if(cam.y>top)poly(A,B,C,D,shade)
  else if(cam.y<base)poly(E,F,G,I,shade)
 }
 const bg=sheet(1344,672,(c,w,h)=>c.drawImage(assets.sky,0,0,w,h))
 function background(f,fx){
  const {s}=f
  g.save();g.translate(cx,cy);g.rotate(cam.roll)
  const reach=hypot(cx,cy)+3,w=max(3.8*focal,2.3*W,2.9*reach),h=.5*w
  const x=clamp(w*(-.58+.28*cam.yaw),reach-w,-reach)
  const y=clamp(cam.pitch*focal,-reach,reach)
  g.fillStyle='#213a4e';g.fillRect(-reach,-reach,2*reach,2*reach)
  g.drawImage(bg,x,min(-reach,y-.785*h),w,h)
  const sky=g.createLinearGradient(0,y-reach,0,y+.13*H)
  sky.addColorStop(0,'#19384f26');sky.addColorStop(.78,'#172d4557');sky.addColorStop(1,'#274356e0')
  g.fillStyle=sky;g.fillRect(-reach,-reach,2*reach,2*reach)
  const bay=span(3730,3880,5040,5140,s)
  const horizon=clamp(tan(cam.pitch)*focal,-reach,reach-1)
  const sea=g.createLinearGradient(0,horizon,0,reach)
  sea.addColorStop(0,bay>.5?'#4b7185':'#29485d');sea.addColorStop(.37,'#0f2a40');sea.addColorStop(1,'#0a1522')
  g.fillStyle=sea;g.fillRect(-reach,horizon,reach*2,reach-horizon)
  if(bay>.01){
   g.globalAlpha=bay
   for(let i=0;i<rainLights.length;i++){
    const [a,b,k,l]=rainLights[i]
    const p=(b+s*.0032)%1,R=p*p,xx=(a-.5)*2*reach,yy=horizon+R*(reach-horizon)
    g.fillStyle=abs(xx+.36*cx)<.19*W?'#ffc37899':i%3?'#658fa55e':'#b0e8ff80'
    g.fillRect(xx,yy,(.008+.079*k)*H*R+3,1+R*l*3)
   }
  }
  g.restore()
 }
 function vehicles(f){
  const {s}=f
  if(s<1420||s>2660)return
  for(const j of [-1,1]){
   const z=trainS(s,j)
   if(z<1510||z>2530||abs(s-z)>=398)continue
   const x=12.6*j,i=x-j*2.19
   for(let k=0;k<9;k++){
    const m=z+j*(9.8-k*18.4)
    if(m<s-14)continue
    box({x,s:m,y:33.32,w:4.32,h:5.35,d:18,c:0x6a8397,id:-1},m-s)
    const p=(h,u)=>node(i,h,m+u)
    poly(p(35,-8.8),p(35,8.8),p(33.2,8.8),p(33.2,-8.8),'#061c2d')
    for(let l=-7;l<8;l+=2){
     const col=(l+k)%4?'#ffc879':'#275367'
     poly(p(34.7,l-.79),p(34.7,l+.79),p(33.38,l+.79),p(33.38,l-.79),col)
    }
    stroke(p(31.8,-9),p(31.8,9),'#ff8025',.22)
    stroke(p(35.22,-9),p(35.22,9),'#b7fbff',.15)
   }
   for(const side of [-1,1])light(node(x+side*1.22,32.7,z+j*19),j<0?white:orange,9)
  }
 }
 // Adjacent lanes and beacons on the ground convey the scale in a dive.
 function street(f){
  const s=f.s
  if(s>3800&&s<5070)return
  for(let z=floor((s+330)/15)*15;z>s;z-=15){
   const a=road(z),b=road(z+15)
   for(const j of [-1,1]){
    line([a.x+j*7,1,z],[b.x+j*7,1,z+15],j<0?'#e88d4e':'#4ec6ff',.8)
    for(let k=0;k<3;k++){
     const u=z+(k*5+j*f.t*15+15*floor(f.t))%15
     light(node(a.x+j*(1+k*2),1.15,u),j<0?0xff5231:white,5.8)
    }
   }
  }
 }
 function draw(f,fx=effect(f.s)){
  camera(f)
  background(f,fx);street(f)
  const s=f.s,queue=[]
  for(const b of skyline){
   const z=b.s-s
   if(z>462)break
   if(z< -68)continue
   const d=hypot(z,b.x-cam.x)
   if(d>456)continue
   const p=node(b.x,b.y,b.s),r=.5*(b.w+b.d)+b.h*.5
   if(p.d< -r)continue
   queue.push({b,d})
  }
  queue.sort((a,b)=>a.d-b.d)
  rasterStart()
  for(const {b,d} of queue)box(b,d)
  layer.putImageData(frame,0,0);g.drawImage(paneCanvas,0,0,W,H)
  for(const b of pieces){
   const z=b.s-s
   if(z< -b.d*.5-4||z>365+b.d*.5)continue
   if(max(b.w,b.d,b.h)>180){
    for(let k=-.5*b.d;k<.5*b.d;k+=28){
     const n=min(28,.5*b.d-k)
     if(z+k< -n||z+k>334)continue
     box({...b,s:b.s+k+.5*n,d:n},z+k)
    }
   }else box(b,z)
  }
  for(const o of rods){
   if(o.a[2]<s-16||o.a[2]>s+340)continue
   line(o.a,o.b,ink(o.c),o.w)
  }
  vehicles(f)
  for(const p of lights){
   const d=p.s-s
   if(d<0||d>300)continue
   light(node(p.x,p.y,p.s),p.c,p.k*1.48)
   if(fx.sea&&p.y<6){
    stroke(node(p.x,.17,p.s),node(p.x,.14,p.s-6-3*sin(p.s+3*f.t)),ink(p.c)+'84',.4)
   }
  }
  g.fillStyle='rgba(18,45,66,'+(.1*fx.rain)+')';g.fillRect(0,0,W,H)
  if(fx.flash){g.fillStyle='rgba(206,235,255,'+(.57*fx.flash)+')';g.fillRect(0,0,W,H)}
  const m=f.next||f.targets?.find(v=>v.open&&v.s>s)
  if(!m||m.s-s<=1||m.s-s>=140)return
  const a=road(m.s),d=m.s-s,p=node(a.x+m.x*bankWidth,a.y+1.5+(5.6*f.jump-1.72*f.boost)*smooth(66,0,d),m.s)
  if(p.d<1)return
  const q=at(p),r=max(4,.83*q.r*(1+max(0,d-24)*.022)*min(1,d*.23))
  g.drawImage(glowMap(orange),q.x-4*r,q.y-4*r,r*8,r*8)
  g.beginPath();g.arc(q.x,q.y,r,0,2*PI);g.fillStyle='#f6c24f';g.fill()
  g.drawImage(medal,q.x-r*.94,q.y-r*.94,r*1.88,r*1.88)
 }
 return {draw,size(w,h){canvas.width=w;canvas.height=h},dispose(){bg.close?.();for(const q of glows.values())q.close?.();glows.clear()}}
}
