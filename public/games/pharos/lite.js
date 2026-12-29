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
import {view,road,deep,effect} from './course.js'
import {pharosflat} from './pharosflat.js'
import {podLite} from './family.js'
import {galleylite} from './galley.js'
export function lightweight(canvas,assets,medal){
 const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 const city=pharosflat(g,assets,road),ships=galleylite(g,assets,road),family=podLite(g,assets)
 const small={seal:mip(medal)},sky=sheet(1250,735,(c,w,h)=>{
   c.drawImage(assets.sky,0,235,w,500)
   c.translate(0,235);c.scale(1,-1);c.drawImage(assets.sky,0,0,w,500)
  }),places=[]
 for(const k of ['reef','kelp','arch'])small[k]=mip(assets[k])
 const sand=sheet(512,512,c=>{
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    c.save();c.translate(i*512,j*512);c.scale(1-i*2,1-j*2)
    c.drawImage(assets.sand,0,0,256,256);c.restore()
   }
 })
 const glimmer=mip(sheet(120,120,c=>{
  const v=c.createRadialGradient(60,60,2,60,60,60)
  v.addColorStop(0,'#fff2c0f7');v.addColorStop(.2,'#ffd05088');v.addColorStop(1,'#ffa61e00')
  c.fillStyle=v;c.fillRect(0,0,120,120)
 }))
 const seabed=new Uint32Array(sand.getContext('2d').getImageData(0,0,512,512).data.buffer)
 for(let i=0;i<8;i++)small['r'+i]=mip(sheet(400,360,c=>{
   c.beginPath()
   for(let n=0;n<39;n++){
    const a=2*n*PI/39,r=1+.081*cos(17*i+n*19)+.068*sin(n*2.5+17*i)
    c.lineTo(198+177*cos(a)*r,200+179*sin(a)*r)
   }
   c.clip();c.drawImage(assets.rock,35*i,19*i,400,360,0,0,400,360)
   const v=c.createLinearGradient(80,0,178,335);v.addColorStop(0,'#13ada548');v.addColorStop(.35,'#0a3f5395');v.addColorStop(.98,'#021520fb')
   c.fillStyle=v;c.fillRect(0,0,400,360)
   c.globalCompositeOperation='destination-in'
   const foot=c.createLinearGradient(0,270,0,360)
   foot.addColorStop(0,'#000');foot.addColorStop(1,'#0000')
   c.fillStyle=foot;c.fillRect(0,0,400,360)
 }))
 const shadow=sheet(96,48,c=>{
  c.scale(2,1);const v=c.createRadialGradient(24,24,1,24,24,24)
  v.addColorStop(0,'#001114e1');v.addColorStop(.7,'#00131a82');v.addColorStop(1,'#00192300')
  c.fillStyle=v;c.fillRect(0,0,48,48)
 })
 const fish=mip(sheet(160,68,c=>{
  const grad=c.createLinearGradient(0,6,0,61);grad.addColorStop(0,'#615733');grad.addColorStop(.45,'#fffcd7');grad.addColorStop(.65,'#f6a433');grad.addColorStop(1,'#0d364e')
  c.fillStyle=grad;c.beginPath();c.moveTo(0,4);c.lineTo(52,29);c.lineTo(1,63);c.lineTo(13,31);c.fill()
  c.beginPath();c.moveTo(23,32);c.bezierCurveTo(60,22,102,-18,159,30);c.bezierCurveTo(107,73,78,48,23,32);c.fill()
  c.fillStyle='#05363b';c.beginPath();c.arc(134,27,6,0,2*PI);c.fill()
 }))
 const bed=s=>-3.33-4.7*deep(s)+.31*sin(.15*s)
 for(let i=0;i<=1120;i++){
   const s=i*5+sin(i*7.3)*2,j=i%2?1:-1,v=cos(i*36),u=sin(i*45.1),q=deep(s),y=bed(s)
   if(s>2010&&s<2300||s>5315)continue
   const cliff=cos(.014*s)*j>-.42
   if(s<1300||s>4020){
    if(i%7===2&&(s<4750||s>5140))places.push([s,j*(26+4*v),-7,'arch',24+6*u,25+6*u])
   }
   if(cliff&&!(s>2800&&s<3700&&j>0))
    places.push([s,j*(20+2*u+16*q),y-6,'r'+(i%8),23+2*v,24+7*v+7*u])
   places.push([s,j*(10+v+5*q),y-1.05,'r'+(i+3)%8,6+v*3,3+1.15*u+3*q])
   if(!q||i%7===0)places.push([s-1.25,j*(6+1.5*v+q*3),y-.23,i%3?'kelp':'reef',2.4+v,2.8+1.18*v])
   if(i%3===0)places.push([s+1.73,j*(4.8+u),y-.4,'r'+(i+2)%8,2+v,1+.25*u])
 }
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
  const haze=min(.97,.78*fx.abyss+.62*fx.dark+.34*fx.inside)
  g.fillStyle='#010b20';g.fillRect(0,0,W,H)
  if(haze<.96){
   const w=max(W*1.51,H*3.03),hh=max(H*1.19,w*.418)
   const dx=clamp(cam.yaw*w*.29,-w*.16,w*.16),dy=clamp(cam.pitch*H*.62,-hh*.19,hh*.22)
   g.save();g.translate(half,mid);g.rotate(cam.roll*.56)
   g.globalAlpha=1-haze
   g.drawImage(sky,dx-w*.5,dy-hh*.847,w,hh*1.47);g.restore()
  }
  for(const [s,x,y,k,w,h] of places){
   const z=s-f.s
   if(z>147)continue
   if(z<1.01)break
   if(w<13||z<3.4)continue
   stamp(project(s,x,y),k,w,h,step(3.4,8,z)*step(147,29,z)*(k==='arch'?.75:.96))
  }
  family(f,point,cam)
  // Draw sloped sections of the seabed in camera space. A mirrored texture,
  // moving focus light, and depth extinction share the same scanline.
  const ratio=min(1,600/max(W,H)),rw=Math.ceil(W*1.32*ratio),rh=Math.ceil(H*1.48*ratio)
  if(rw!==sw||rh!==sh){
   sw=slab.width=rw;sh=slab.height=rh;block=ctx.createImageData(sw,sh)
   pixels=new Uint32Array(block.data.buffer)
  }
  pixels.fill(0)
  let prev=null
  for(let z=143;z>.16;z-=z>68?4:z>30?2:z>12?.82:z>5?.38:.107){
   const s=f.s+z
   const p=road(s),q=point(p.x,p.y+bed(s),s)
   if(!q){prev=null;continue}
   const X=q.x-half,Y=q.y-mid,x=(X*e+Y*h)*ratio+.5*sw,y=(Y*e-X*h)*ratio+.5*sh,k=q.r*ratio
   if(prev&&min(prev.y,y)<sh&&max(y,prev.y)>=0){
    const lo=max(0,floor(min(y,prev.y))),hi=min(sh,1+floor(max(y,prev.y)))
    for(let j=lo;j<hi;j++){
     const r=clamp((j-prev.y)/(y-prev.y||.01))
     const m=prev.s+(s-prev.s)*r,x0=prev.x+(x-prev.x)*r,w0=prev.k+(k-prev.k)*r
     const dist=m-f.s,far=step(128,14,dist),row=((m*26)&511)<<9
     const tint=1-.33*fx.dark-.46*fx.abyss
     const fade=tint*(.85+.15*sin(m*.31+f.t)+.05*cos(m*1.13-f.t*2))
     const left=max(0,floor(x0-23*w0)),right=min(sw,1+floor(x0+23*w0))
     const rc=4+5*far,gc=33*tint,bc=53*tint+13
     let iv=j*sw+left
     for(let i=left;i<right;i++){
      const v=(i-x0)/w0,vv=abs(v),tex=seabed[row+((v*25+260)&511)]&255
      const rim=max(0,1-abs(v)*.064),val=tex*fade*(.37+.58*far)*(.38+.62*rim*rim)
      pixels[iv++]=(rc+val*.29)|((gc+val*.74)<<8)|((bc+val*.61)<<16)|((255*far*min(1,(23-vv)*.17))<<24)
     }
    }
   }
   prev={x,y,k,s}
  }
  ctx.putImageData(block,0,0);g.save();g.translate(half,mid);g.rotate(cam.roll);g.drawImage(slab,-sw*.5/ratio,-sh*.5/ratio,sw/ratio,sh/ratio);g.restore()
  for(const [s,x,y,k,w,h] of places){
   const z=s-f.s
   if(z>88)continue
   if(z<.97)break
   if(w>=13||z<1.96)continue
   const root=project(s,x,bed(s))
   if(root&&z>1.25&&z<64){
    const r=root.r*w
    g.save();g.translate(root.x,root.y);g.rotate(cam.roll);g.globalAlpha=step(64,16,z)
    g.drawImage(shadow,-.78*r,-.16*r,1.56*r,r*.34);g.restore()
   }
   stamp(project(s,x,y),k,w,h,step(1.96,4.6,z)*step(88,23,z)*(1-.62*fx.abyss),cam.roll+(k==='kelp'?.09*sin(s+f.t*2):0))
  }
  for(let s=floor((f.s+85)/9)*9;s>f.s+1;s-=9){
   if(s>2015&&s<2315)continue
   for(let j=-1;j<=1;j+=2){
    const p=project(s,j*(4+.3*cos(s)),-1.28)
    if(!p)continue
    const r=max(1,p.r*.063)
    g.fillStyle='#1cfcff2e';g.beginPath();g.arc(p.x,p.y,r*2.3,0,PI*2);g.fill()
    g.fillStyle='#b6fffb';g.beginPath();g.arc(p.x,p.y,r,0,PI*2);g.fill()
   }
  }
  ships(f,project);city(f,project)
  for(const s of [135,357,672,880,1208,1717,1935,2400,2910,3180,3579,3940,4292,4675,5095]){
   if(s<f.s-9||s>f.s+110)continue
   for(let i=0;i<66;i++){
    const j=i%3?1:-1,z=s+8*sin(56*i),dist=z-f.s
    if(dist<1.1)continue
    const b=project(z,j*(3.2+4.6*sin(i*32.55)+7*step(23,0,dist)),3+2.46*sin(i*31.2)+.61*sin(2*f.t+i))
    if(!b)continue
    const r=max(2,b.r*(.57+.23*sin(2*i)))
    g.save();g.translate(b.x,b.y);g.rotate(cam.roll+.12*cos(f.t*3+i));g.scale(j*(.89+.11*sin(f.t*23+i)),1)
    g.globalAlpha=step(105,19,dist);g.drawImage(fish(r),-.5*r,-r*.2,r,r*.4);g.restore()
   }
  }
  for(const m of f.targets){
   if(!m.open||m.s<f.s+1||m.s>f.s+139)continue
   const p=project(m.s,m.x*2.62,1.48+.072*cos(3.2*f.t))
   if(!p)continue
   const r=max(5.5,p.r*.64)*min(1,(m.s-f.s)*.3)
   const r2=r*(3.48+.61*sin(f.t*4))
   g.drawImage(glimmer(2*r2),p.x-r2,p.y-r2,r2*2,r2*2)
   g.beginPath();g.arc(p.x,p.y,r,0,2*PI);g.fillStyle=m.wide?'#52f9db':'#ffc83c';g.fill()
   g.drawImage(small.seal(r*2),p.x-.92*r,p.y-.92*r,1.84*r,1.84*r)
  }
 }
 return {draw,size(w,h){canvas.width=w;canvas.height=h},dispose(){}}
}
