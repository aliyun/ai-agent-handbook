import {step,span,clamp} from '../ridge/route.js'
const {sin,cos,abs,min,max,floor,hypot,PI,tan}=Math
function sheet(w,h,fn){
 const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d',{willReadFrequently:true}),w,h);return a
}
function mip(img){
 const levels=[img]
 while(img.width>70){img=sheet(img.width>>1,img.height>>1,(c,w,h)=>c.drawImage(img,0,0,w,h));levels.push(img)}
 return w=>levels[clamp(floor(Math.log2(levels[0].width/max(w,1))),0,levels.length-1)]
}
import {view,road,gap,effect} from './course.js'
import {works} from './works.js'
import {calflite} from './calflite.js'
export function lightweight(canvas,assets,medal){
 const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 const whale=calflite(g,assets,road),machinery=works(g,assets,road)
 const small={seal:mip(medal)}
 const vistas=['sky','dusk'].map(k=>sheet(1320,644,(c,w,h)=>c.drawImage(assets[k],0,0,w,h))),places=[]
 for(const k of ['pine','island','wisp','tower'])small[k]=mip(assets[k])
 const tile=k=>{
  const t=sheet(512,512,c=>{
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    c.save();c.translate(i*512,j*512);c.scale(1-i*2,1-j*2)
    c.drawImage(assets[k],0,0,256,256);c.restore()
   }
   if(k==='wood'){c.fillStyle='#13092724';c.fillRect(0,0,512,512)}
  })
  return new Uint32Array(t.getContext('2d').getImageData(0,0,512,512).data.buffer)
 }
 const planks=tile('wood'),dirt=tile('gravel'),grass=tile('grass'),city=tile('paving')
 for(let i=0;i<7;i++)small['r'+i]=mip(sheet(340,264,c=>{
  c.beginPath()
  for(let n=0;n<23;n++){
   const a=n*PI*2/23,r=1+.12*cos(i+n*39)
   c.lineTo(170+149*cos(a)*r,145+128*sin(a)*r)
  }
  c.clip();c.drawImage(assets.rock,37*i,28*i,360,350,0,0,340,264)
  const v=c.createLinearGradient(0,0,150,260);v.addColorStop(0,'#ffc6647a');v.addColorStop(.51,'#29252746');v.addColorStop(.94,'#100c1ae8')
  c.fillStyle=v;c.fillRect(0,0,340,264)
 }))
 for(let i=0;i<1130;i++){
  const s=i*5+cos(i*3)*2,j=i%2?1:-1,u=sin(i*45.1),v=cos(i*17),p=road(s)
  if(s<1115){
   const wall=s<175||s>440&&s<670||s>753&&s<840?-1:1
   if(wall===j||s>295&&s<368)places.push([s,j*(13+2*u),-4,'r'+i%7,15+3*u,20+6*v])
   if(i%3)places.push([s,j*(8+2*v),-1.06,'pine',7+u,9+3*u])
   places.push([s,j*(p.width+.77),-.51,'r'+(i+4)%7,2.5+v,1.5+u])
  }
  if(i%27===1&&s>810&&s<3700)places.push([s,j*(57+16*v),-39+u*22,'island',48+17*u,60+20*v])
  if(i%8===1&&s>1010)places.push([s,j*(34+30*v),-53+6*v,'wisp',133,58])
  if(s>4030&&i%3===1)places.push([s,j*(21+v*3),-9,'tower',29+u*9,44+v*12])
 }
 for(let j=-2;j<=2;j++)places.push([3964+j*2,22*j,-48+abs(j)*2,'wisp',105,45])
 places.push([3971,0,-42,'r3',62,40])
 places.push([3974,0,-41,'r0',49,39])
 places.push([3968,0,-61,'wisp',148,45])
 places.push([350,0,9,'r4',31,15])
 places.sort((a,b)=>b[0]-a[0])
 const slab=document.createElement('canvas'),ctx=slab.getContext('2d',{willReadFrequently:true})
 let sw=0,sh=0,block,pixels
 function draw(f,fx=effect(f.s)){
  const W=canvas.width,H=canvas.height,cam=view(f,fx)
  const scale=H/(2*tan((cam.fov+clamp(1.15-W/H)*16)*PI/360)),half=W/2,mid=H/2
  const a=cos(cam.yaw),b=sin(cam.yaw),c=cos(cam.pitch),d=sin(cam.pitch),e=cos(cam.roll),h=sin(cam.roll)
  function point(x,y,s){
   const dx=x-cam.x,dy=y-cam.y,dz=s-f.s
   const X=a*dx+b*dz,Z=a*dz-b*dx,Y=c*dy-d*Z,D=d*dy+c*Z
   if(D<=.27)return null
   const r=scale/D
   return {x:half+r*(X*e+Y*h),y:mid+r*(X*h-Y*e),r}
  }
  function project(s,x=0,y=0){const p=road(s);return point(p.x+x,p.y+y,s)}
  function stamp(pos,key,w,ht,alpha=1,spin=cam.roll,anchor=1){
   if(!pos||alpha<=0)return
   w*=pos.r;ht*=pos.r
   if(pos.x<-w*.77||pos.x>W+w*.77||pos.y<-.41*ht&&anchor===1||pos.y>H+ht*1.22)return
   g.save();g.translate(pos.x,pos.y);g.rotate(spin);g.globalAlpha=alpha
   g.drawImage(small[key](w),-w*.5,-ht*anchor,w,ht);g.restore()
  }
  g.fillStyle='#fff0ce';g.fillRect(0,0,W,H)
  g.save();g.translate(half,mid);g.rotate(cam.roll)
  // Pad the sky for the fully rotated viewport, also on wide displays.
  const padX=abs(e)*half+abs(h)*mid+2,padY=abs(h)*half+abs(e)*mid+2
  const w=max(W*1.68,H*2.99,2*padX),height=max(H*1.93,w*.5,2*padY)
  const sx=w*.5-padX,sy=height*.5-padY
  const dx=clamp(cam.yaw*w*.325,-sx,sx),dy=clamp(cam.pitch*H*0.73,-sy,sy)
  if(fx.dusk<1)g.drawImage(vistas[0],dx-w/2,dy-height/2,w,height)
  if(fx.dusk){g.globalAlpha=fx.dusk;g.drawImage(vistas[1],dx-w/2,dy-height/2,w,height)}
  g.restore()
  if(fx.storm){g.fillStyle='rgba(14,30,56,'+(.57*fx.storm)+')';g.fillRect(0,0,W,H)}
  for(const [s,x,y,k,w,h] of places){
   const z=s-f.s
   if(z>325)continue
   if(z<1.35)break
   stamp(project(s,x,y),k,w,h,step(k==='pine'||k[0]==='r'&&s<1130?148:325,66,z)*(k==='wisp'?.66:1))
  }
  if(f.s>=2480&&f.s<=3780)whale(f,point)
  // Rasterize short track spans in a reusable pixel slab with a mirrored
  // texture cycle. Each row follows the current slope; sky jumps stay open.
  const ratio=min(1,556/max(W,H)),rw=Math.ceil(W*1.32*ratio),rh=Math.ceil(H*1.48*ratio)
  if(rw!==sw||rh!==sh){
   sw=slab.width=rw;sh=slab.height=rh;block=ctx.createImageData(sw,sh)
   pixels=new Uint32Array(block.data.buffer)
  }
  pixels.fill(0)
  let prev=null
  for(let z=290;z>.16;z-=z>68?4:z>30?2:z>12?.82:z>5?.38:.107){
   const s=f.s+z
   if(gap(s)){prev=null;continue}
   const p=road(s),q=point(p.x,p.y,s)
   if(!q){prev=null;continue}
   const X=q.x-half,Y=q.y-mid,x=(X*e+Y*h)*ratio+.5*sw,y=(Y*e-X*h)*ratio+.5*sh,k=q.r*p.width*ratio
   if(prev&&min(prev.y,y)<sh&&max(y,prev.y)>=0){
    const lo=max(0,floor(min(y,prev.y))),hi=min(sh,1+floor(max(y,prev.y)))
    for(let j=lo;j<hi;j++){
     const r=clamp((j-prev.y)/(y-prev.y||.01))
     const m=prev.s+(s-prev.s)*r,x0=prev.x+(x-prev.x)*r,w0=prev.k+(k-prev.k)*r
     const alpine=m<1110,bridge=!alpine&&m<3970,u=alpine?dirt:bridge?planks:city
     const width=w0*(alpine?1.57:1)
     const l=max(0,floor(x0-width)),hiX=min(sw,1+floor(x0+width)),t=alpine?.94+.032*cos(m*.83):2
     const row=((m*(alpine?52:bridge?51:43))&511)<<9
     let iv=j*sw+l,sc=1/w0
     const shadow=(.9+.065*cos(m*.128)+.055*sin(m*.27))*(1-.36*fx.storm)*(1-.19*fx.over)
     for(let i=l;i<hiX;i++){
      const v=(i-x0)*sc,vv=abs(v)
      const tex=vv>t?grass:u
      const col=tex[row+((v*(bridge?130:247)+256)&511)]
      const v2=v*v,shade=min(.997,max(.36,shadow*(1-.32*v2*v2)))
      pixels[iv++]=(col&255)*shade|(((col>>8)&255)*shade)<<8|(((col>>16)&255)*shade)<<16|0xff000000
     }
    }
   }
   prev={x,y,k,s}
  }
  ctx.putImageData(block,0,0);g.save();g.translate(half,mid);g.rotate(cam.roll);g.drawImage(slab,-sw*.5/ratio,-sh*.5/ratio,sw/ratio,sh/ratio);g.restore()
  function line(a,b,col,w){
   if(!a||!b)return
   g.lineWidth=max(.6,w);g.strokeStyle=col;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
  }
  for(const j of [-1,1]){
   let last=null
   for(let s=floor((f.s+182)/6)*6;s>f.s+.45;s-=6){
    if(gap(s)){last=null;continue}
    const p=road(s),x=p.width*j,bridge=s>=1110&&s<3970,flag=bridge?s%42===0:s<1110&&s%48===0&&j===-1
    const base=point(p.x+x,p.y-.13,s),top=point(p.x+x,p.y+1.08,s)
    if(!base||!top)continue
    if(bridge||flag||s>=3970){
     if(s>=3970&&s%12)continue
     const pole=flag?point(p.x+x,p.y+3.22,s):top
     line(base,pole,'#4a2719',base.r*.192)
     line(top,{x:top.x,y:top.y+.155*base.r},'#ffda86',base.r*.21)
     if(bridge&&last)line(top,last,'#58371f',base.r*.061)
     if(flag&&pole){
      const peak=pole.r*(.52+.24*sin(s+f.t*7))
      g.fillStyle='#ffae2d';g.beginPath();g.moveTo(pole.x,pole.y);g.lineTo(pole.x+j*2*pole.r,pole.y+peak)
      g.lineTo(pole.x,pole.y+.68*pole.r);g.fill()
     }
     last=top
    }
   }
  }
  machinery(f,project)
  for(const [s,j] of [[610,-1],[980,1]])if(f.s>s-99&&f.s<s+3){
   for(let k=16;k>=0;k--){
    const t=clamp((f.s-s+90-k*1.46)/64),w=k===0?8:1.93+1.52*cos(k)
    const node=project(s+sin(k)*6,j*(11-t*23+sin(k*8)*4),16-22*t*t+3*sin(k*4))
    stamp(node,'r'+k%7,w,w*.83,step(1,.71,t),j*(t*3.32+k),.5)
   }
  }
  if(fx.lightning>.01)for(let i=0;i<29;i++)line(project(2380,-92+sin(i*7)*3,i*3),project(2380,-92+sin((i+1)*7)*3,i*3+3),'rgba(243,252,255,'+fx.lightning*1.5+')',1.65)
  for(const m of f.targets){
   if(!m.open||m.s<f.s+1||m.s>f.s+139)continue
   const p=project(m.s,m.x*2.62,1.48+.072*cos(3.2*f.t))
   if(!p)continue
   const r=max(4.5,p.r*.56)*min(1,(m.s-f.s)*.3)
   g.beginPath();g.arc(p.x,p.y,r,0,2*PI);g.fillStyle=m.wide?'#52f9db':'#ffc83c';g.fill()
   g.drawImage(small.seal(r*2),p.x-.92*r,p.y-.92*r,1.84*r,1.84*r)
  }
 }
 return {draw,size(w,h){canvas.width=w;canvas.height=h},dispose(){}}
}
