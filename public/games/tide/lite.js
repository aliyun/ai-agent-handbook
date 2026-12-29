import {road,view,waterline,cloud,quiet,effect} from './course.js'
import {step,span,clamp} from '../ridge/route.js'
import {rush2d} from './rush2d.js'
import {ray2d} from './ray2d.js'
const {sin,cos,abs,min,max,floor,hypot,PI,tan}=Math
function sheet(w,h,fn){
 const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d',{willReadFrequently:true}),w,h);return a
}
function mip(img){
 const levels=[img]
 while(img.width>70){img=sheet(img.width>>1,img.height>>1,(c,w,h)=>c.drawImage(img,0,0,w,h));levels.push(img)}
 return w=>levels[clamp(floor(Math.log2(levels[0].width/max(w,1))),0,levels.length-1)]
}
// A perspective projection of the same river. The meanders, turns, jump heights,
// chapter gates and pickups don't change when WebGL is unavailable.
export function lightweight(canvas,assets,medal){
 const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),ruins=rush2d(g,assets)
 const small={}
 for(const k of ['leaf','idol','tree','cliff','island'])small[k]=mip(assets[k])
 const seal=mip(medal)
 const strip=sheet(768,768,(c,w,h)=>{
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   c.save();c.translate(i*256+(i%2)*256,j*256+(j%2)*256);c.scale(i%2?-1:1,j%2?-1:1)
   c.drawImage(assets.rapids,0,0,256,256);c.restore()
  }
  c.fillStyle='#077c9180';c.fillRect(0,0,w,h);c.globalCompositeOperation='screen';c.globalAlpha=.5
  c.drawImage(assets.rapids,0,0,w,h)
 })
 const lake=sheet(768,768,(c,w,h)=>{
  c.drawImage(assets.dusk,0,521,assets.dusk.width,344,0,0,w,h)
 })
 // Software mode shades one perspective span at a time in the same reusable
 // pixel slab. No per-row matrix state or texture copies.
 const pixels=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,768,768).data.buffer)
 const streams=pixels(strip),still=pixels(lake)
 const slab=document.createElement('canvas'),slabCtx=slab.getContext('2d',{willReadFrequently:true})
 let sw,sh,buffer,pix
 const waterfall=sheet(320,512,(c,w,h)=>{
  c.globalAlpha=.75;c.drawImage(assets.rapids,0,0,w,h)
  for(let i=0;i<206;i++){
   c.fillStyle='rgba(220,255,255,'+(.15+Math.random()*.7)+')';c.fillRect(Math.random()*320,Math.random()*964-482,1+Math.random()*5,440)
  }
  c.globalCompositeOperation='destination-in'
  const grad=c.createLinearGradient(0,0,w,0);grad.addColorStop(0,'#fff0');grad.addColorStop(.23,'#ffff');grad.addColorStop(.76,'#ffff');grad.addColorStop(1,'#fff0')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
 })
 const rocks=Array.from({length:8},(_,i)=>sheet(300,216,(c,w,h)=>{
  c.beginPath();c.moveTo(4,168);c.lineTo(19,104);c.lineTo(52,69+22*cos(i));c.lineTo(105,23+17*sin(i))
  c.lineTo(184,16+13*sin(19*i));c.lineTo(226,44);c.lineTo(290,116);c.lineTo(300,195);c.lineTo(240,212);c.lineTo(50,205);c.clip()
  c.drawImage(assets.rock,33+(i%3)*72,50+i*14,360,286,0,0,w,h)
  const h1=c.createLinearGradient(0,0,0,216);h1.addColorStop(0,'#edffbc66');h1.addColorStop(.62,'#39462f11');h1.addColorStop(.94,'#03151bec');h1.addColorStop(1,'#092825')
  c.fillStyle=h1;c.fillRect(0,0,w,h)
 }))
 const banks=[]
 const rnd=n=>sin(278.44*n)*2206.62-floor(sin(278.44*n)*2206.62)
 for(let i=0;i<1640;i++){
  const s=i*3.5+1.4*rnd(i),p=road(s),sign=i%2?-1:1,v=rnd(i+38),a=rnd(i+9),w=cloud(s),z=waterline(s)-p.y
  if(w>.52){
   if(i%9===0)banks.push([s,sign*(34+26*a),-43+37*v,'island',32+v*36,1])
   if(i%3===0)banks.push([s,sign*(p.width+2.9),-27+z,'waterfall',10,2.62])
   continue
  }
  const lo=i%3===0
  if(lo){
   const b=(s>4040&&i%4!==1||i%27===0)?'idol':a<.67?'cliff':'tree'
   const wid=b==='idol'?20+v*8:32+23*v
   banks.push([s,sign*(p.width+.45*wid+6),z-6,b,wid,(b==='idol'?1.58:1.04)+a*.58])
  }
  if(i%2===floor(i/2)%2&&a>.21&&s<4000)banks.push([s,sign*(p.width+9),z-.88,'tree',18+v*11,.8+v*.54])
  banks.push([s,sign*(p.width+.75),z-1.39+sign*p.bank*p.width,'r'+(i%8),8.4+4*v,.38+v*.37])
  if(i%5!==2)banks.push([s,sign*(p.width-.51),z+.25+sign*p.bank*p.width,'leaf',1.96+v*3,.5+a*.55])
 }
 for(const side of [-1,1])banks.push([4320,side*17,-2,'idol',24,1.73])
 banks.sort((a,b)=>b[0]-a[0])
 function draw(f,fx=effect(f.s)){
  const W=canvas.width,H=canvas.height,cam=view(f,fx)
  const scale=H/(2*tan((cam.fov+clamp(1.15-W/H)*16)*PI/360)),half=W/2,mid=H/2
  const a=cos(cam.yaw),b=sin(cam.yaw),c=cos(cam.pitch),d=sin(cam.pitch),e=cos(cam.roll),h=sin(cam.roll)
  function point(x,y,s){
   const dx=x-cam.x,dy=y-cam.y,dz=s-f.s
   const X=a*dx+b*dz,Z=a*dz-b*dx,Y=c*dy-d*Z,D=d*dy+c*Z
   if(D<=.27)return null
   const k=scale/D
   return {x:half+k*(X*e+Y*h),y:mid+k*(X*h-Y*e),k}
  }
  function project(s,x=0,y=0){
   const p=road(s)
   return point(p.x+x,p.y+y,s)
  }
  g.fillStyle=cam.pitch>.01?'#70b6df':'#c1e0f1';g.fillRect(0,0,W,H)
  g.save();g.translate(half,mid);g.rotate(cam.roll)
  // Pad the sky for the fully rotated viewport, also on wide displays.
  const padX=abs(e)*half+abs(h)*mid+2,padY=abs(h)*half+abs(e)*mid+2
  const w=max(W*1.68,H*2.99,2*padX),height=max(H*1.93,w*.5,2*padY)
  const sx=w*.5-padX,sy=height*.5-padY
  const dx=clamp(cam.yaw*w*.325,-sx,sx),dy=clamp(cam.pitch*H*0.63,-sy,sy)
  g.drawImage(assets.sky,dx-w/2,dy-height/2,w,height)
  if(fx.dusk){g.globalAlpha=fx.dusk;g.drawImage(assets.dusk,dx-w/2,clamp(dy-height*.056,-sy,sy)-height*.5,w,height)}
  g.restore()
  const scaleW=min(1,512/max(W,H)),sizeW=Math.ceil(W*1.28*scaleW),sizeH=Math.ceil(H*1.48*scaleW)
  if(sizeW!==sw||sizeH!==sh){
   slab.width=sw=sizeW;slab.height=sh=sizeH
   buffer=slabCtx.createImageData(sw,sh);pix=new Uint32Array(buffer.data.buffer)
  }
  pix.fill(0)
  let prev=null
  for(let r=198;r>.18;r-=r>55?4:r>19?1.55:r>8?.8:r>3?.29:.117){
   const s=f.s+r,p=road(s),radius=p.width+.71
   let rise=0
   for(const m of [228,2550,3430])rise+=1.24*span(m-19,m-2,m,m+19,s)
   const y=waterline(s)+rise+(.058*cos(s*.8-f.t*2.1)+.039*sin(s*1.85-f.t*3.8))*(1-fx.quiet)
   const q=point(p.x,y,s)
   if(!q)continue
   const dx=q.x-half,dy=q.y-mid
   const x=(dx*e+dy*h)*scaleW+sw*.5,Y=(-dx*h+dy*e)*scaleW+sh*.5,k=q.k*radius*scaleW
   if(prev&&min(prev.Y,Y)<sh&&max(prev.Y,Y)>=0){
    const lo=max(0,floor(min(prev.Y,Y))),hi=min(sh,1+floor(max(prev.Y,Y)))
    for(let j=lo;j<hi;j++){
     const l=clamp((j-prev.Y)/(Y-prev.Y||.001))
     const cx=prev.x+(x-prev.x)*l,width=prev.k+(k-prev.k)*l
     const i0=max(0,floor(cx-width)),i1=min(sw,Math.ceil(cx+width))
     const m=f.s+r+(prev.r-r)*(1-l)
     const tx=384+sin(m*.25+f.t)*35
     const off=768*((m*36-f.t*106+8192)&511)
     const vv=768*clamp(floor((j/sh-.433)*1780+64+sin(j*.25+f.t)*6),0,758)
     const sc=min(276/width,2.9),wave=(j*31+f.t*67)&15
     let idx=j*sw+i0,u=(i0-cx)*sc+tx
     // Interpolate both surfaces in each pixel. The evening light rolls
     // over the whole lake as the canyon opens, with no alternating bands.
     const blend=Math.round(fx.quiet*256)
     if(blend>0){
      const a=680/sw,vx=29+4*sin(j*.8+f.t*3.2)+.21*wave
      for(let i=i0;i<i1;i++,u+=sc){
       const gold=still[vv+floor(i*a+vx)]
       if(blend===256){pix[idx++]=gold;continue}
       const teal=streams[off+floor(u)]
       const rb=(((teal&0xff00ff)*(256-blend)+(gold&0xff00ff)*blend)>>>8)&0xff00ff
       const green=(((teal&0xff00)*(256-blend)+(gold&0xff00)*blend)>>>8)&0xff00
       pix[idx++]=rb|green|0xff000000
      }
     }else{
      for(let i=i0;i<i1;i++,u+=sc)pix[idx++]=streams[off+floor(u)]
     }
    }
   }
   prev={x,Y,k,r}
  }
  slabCtx.putImageData(buffer,0,0)
  g.save();g.translate(half,mid);g.rotate(cam.roll);g.drawImage(slab,-sw*.5/scaleW,-sh*.5/scaleW,sw/scaleW,sh/scaleW);g.restore()
  for(const [s,x,y,key,size,aspect] of banks){
   const dist=s-f.s
   if(dist>146)continue
   if(dist< -7)break
   if(dist>64&&(key==='leaf'||key[0]==='r'&&x>0||key==='waterfall'))continue
   const p=project(s,x,y)
   if(!p)continue
   const w=size*p.k,h=w*aspect
   if(w>W*5||p.x+w*.76<0||p.x-w*.76>W||p.y-h>H||p.y< -w*.45)continue
   const img=key==='waterfall'?waterfall:key[0]==='r'?rocks[+key[1]]:small[key](w)
   g.save();g.globalAlpha=step(146,30,dist)
   if(key==='waterfall')g.globalAlpha*=.59
   g.translate(p.x,p.y);g.rotate(cam.roll);if(x>0)g.scale(-1,1)
   g.drawImage(img,-w*.5,-h,w,h);g.restore()
  }
  ruins(f,project,W,H)
  ray2d(g,f,project,W,H)
  for(const s of [616,1480,3930]){
   const z=s-f.s
   if(z>98||z<1)continue
   const p=project(s)
   if(!p)continue
   const w=p.k*21
   g.save();g.globalAlpha=step(98,15,z)*.82;g.translate(p.x,p.y);g.rotate(cam.roll)
   g.drawImage(waterfall,-.56*w,(-1.46+.31*sin(f.t*4))*w,1.12*w,w*1.81);g.restore()
  }
  if(fx.storm+fx.white+fx.ray>0){
   g.fillStyle='rgba(2,28,55,'+(.53*fx.storm+.32*fx.ray)+')';g.fillRect(0,0,W,H)
   if(fx.white){g.fillStyle='rgba(221,249,255,'+fx.white*.72+')';g.fillRect(0,0,W,H)}
  }
  for(const m of f.targets){
   const dist=m.s-f.s
   if(!m.open||dist<.64||dist>108)continue
   const p=project(m.s,m.x*2.62,1.45+road(m.s).bank*m.x*2.62+.08*sin(f.t*3.1))
   if(!p)continue
   const rad=min(H*.24,p.k*.59*(1+.009*max(0,dist-24)))
   g.save();g.globalAlpha=step(108,54,dist)*step(.54,2.04,dist)
   g.drawImage(seal(rad*2),p.x-rad,p.y-rad,rad*2,rad*2);g.restore()
  }
 }
 return {draw,size(w,h){canvas.width=w;canvas.height=h},dispose(){}}
}
