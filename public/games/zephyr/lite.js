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
import {windLite,shoulders} from './thermal.js'
import {view,road,flightPoint,effect} from './course.js'
import {works} from './works.js'
import {calflite} from './calflite.js'
export function lightweight(canvas,assets,medal){
 const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 const glow=mip(sheet(256,116,(c,w,h)=>{
  c.drawImage(assets.wisp,0,0,w,h)
  c.globalCompositeOperation='source-atop';c.fillStyle='rgba(244,166,88,.45)';c.fillRect(0,0,w,h)
 }))
 const ceiling=sheet(900,900,(c,w,h)=>{
  const g=c.createRadialGradient(.42*w,.38*h,0,.42*w,.38*h,.62*w)
  g.addColorStop(0,'#fffde2');g.addColorStop(.034,'#fff4cc')
  g.addColorStop(.14,'#a7dcee');g.addColorStop(.52,'#316795');g.addColorStop(1,'#163456')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const basin=sheet(1040,760,(c,w,h)=>{
  const g=c.createRadialGradient(w*.54,h*.54,0,w*.54,h*.54,w*.59)
  g.addColorStop(0,'#243f5b');g.addColorStop(.32,'#60677d');g.addColorStop(.64,'#cd9779');g.addColorStop(1,'#fff3c6')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<152;i++){
   const a=2.4*i,r=(.11+.38*(1+sin(6.73*i)))*w
   c.save();c.translate(w*.5+r*cos(a),h*.5+r*sin(a))
   c.rotate(a+1.91+.44*sin(i));c.globalAlpha=.35+.15*sin(13*i)
   c.drawImage(i%2?assets.wisp:glow(470),-220,-78,440,156);c.restore()
  }
 })
 const whale=calflite(g,assets,road),machinery=works(g,assets,road)
 const small={seal:mip(medal),glow}
 const vistas=['sky','dusk'].map(k=>sheet(1320,644,(c,w,h)=>c.drawImage(assets[k],0,0,w,h))),places=[]
 for(const k of ['pine','island','wisp','tower'])small[k]=mip(assets[k])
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
 // Everything is projected in the same world coordinate system as the
 // camera. No road ribbon, vanishing point, or wind effect tied to the HUD.
 for(let i=0;i<1150;i++){
  const s=i*5+cos(i*3)*2,j=i%2?1:-1,u=sin(i*45.1),v=cos(i*17)
  const opening=step(250,47,s)*124
  if(s<1115){
   const wall=s<175||s>440&&s<670||s>753&&s<840?-1:1
   const on=wall===j||s>295&&s<368
   const h=(on?29:8)+u*6+8*cos(i*.63)
   const ground=-7-opening+(on?3:0)
   const x=j*((on?20:21)+3*u)
   places.push([s,x,ground-8,'r'+i%7,21+5*v,max(7,h)])
   places.push([s,x,ground-56,'r'+(i+3)%7,27+5*v,59])
   if(i%3&&h>7)places.push([s,x,ground-8+h-2,'pine',11+u,13+3*u])
   if(on){
    const gap=2.6+1.7*v,foot=j*(8.9+2.15*u)
    places.push([s,foot,ground-8,'r'+(i+4)%7,gap+3.1,14+3.1*u])
    if(i%4===1)places.push([s,foot,ground+3+u*3.1,'pine',6,9+3*u])
   }
  }
  if(s>1060&&s<2600&&i%7===1){
   const side=i%2?1:-1
   places.push([s,side*(23+4*u),-44,'island',24+u*4,46+16*v])
  }
  if(i%21===1&&s<3820)places.push([s,j*(66+16*v),-39+u*22-opening,'island',48+17*u,60+20*v])
  if(s<4070&&i%3===1)places.push([s,j*(28+21*v),-70+7*v-opening,'wisp',120+12*u,52])
  if(i%6===2&&s>170&&s<3970){
   const close=step(2600,2200,s)+step(3550,3820,s)
   places.push([s,(i%4?1:-1)*(25+4*u),13*close-23+13*v,'wisp',35+7*u,16+4*u])
  }
  if(s>=4000&&i%2===1)places.push([s,(i%4===1?-1:1)*(25+v*3),-16,'tower',27+u*9,53+v*18])
  if(s>3980&&i%4===0)places.push([s,(i%8===0?1:-1)*(49+16*u),-26,'tower',43+u*13,75+v*27])
 }
 for(let j=-2;j<=2;j++)places.push([3974+j*2,21*j,-72+abs(j)*2,'wisp',105,45])
 places.push([350,0,11,'r4',31,15])
 for(let i=0;i<6;i++)places.push([348+i,(i-2.5)*4,21+cos(i*13)*1.5,'pine',7,10+sin(i)*4])
 places.sort((a,b)=>b[0]-a[0])
 function draw(f,fx=effect(f.s)){
  const W=canvas.width,H=canvas.height,cam=view(f,fx)
  const scale=H/(2*tan((cam.fov+clamp(1.15-W/H)*16)*PI/360)),half=W/2,mid=H/2
  const a=cos(cam.yaw),b=sin(cam.yaw),c=cos(cam.pitch),d=sin(cam.pitch),e=cos(cam.roll),h=sin(cam.roll)
  function point(x,y,s){
   const dx=x-cam.x,dy=y-cam.y,dz=s+cam.z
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
  const peak=span(2260,2300,2598,2660,f.s),pole=peak*step(.49,1.19,abs(cam.pitch))
  if(pole){
   g.save();g.translate(half,mid);g.rotate(cam.roll)
   const r=max(half,mid)*1.71
   g.globalAlpha=pole
   g.drawImage(cam.pitch>0?ceiling:basin,-r,-r+.31*r*cos(cam.pitch)*Math.sign(cam.pitch),r*2,r*2)
   g.restore()
   for(let i=0;i<34;i++){
    const a=i*2.41+f.t*.042,r=38+44*(1+cos(i*9.7))
    const x=r*cos(a),y=cam.pitch>0?68+15*cos(i):-212-22*sin(i*.38),z=(cam.pitch>0?2383:2483)+r*sin(a)
    stamp(point(x,y,z),i%2?'wisp':'glow',74+31*sin(i),35,pole*(cam.pitch>0?.28:.82),cam.roll+1.92+a+.71*sin(i),.5)
   }
  }
  if(fx.storm){g.fillStyle='rgba(14,30,56,'+(.57*fx.storm)+')';g.fillRect(0,0,W,H)}
  for(const [s,x,y,k,w,h] of places){
   const z=s+cam.z
   if(z>325)continue
   if(z<1.35)break
   stamp(project(s,x,y),k,w,h,step(k==='pine'||k[0]==='r'&&s<1130?148:325,66,z)*(k==='wisp'?.68:1)*step(1.35,4.65,z)*(1-pole*.94))
  }
  if(f.s>2090&&f.s<2670){
   for(const [x,y,z,w,h] of shoulders){
    const d=z+cam.z,k=step(318,140,d)*step(-21,15,d)
    stamp(point(x,y-.47*h,z),'island',w,h,k*(1-.91*pole),cam.roll,.5)

   }
   windLite(g,f,point)
  }
  if(f.s>=2480&&f.s<=3780)whale(f,point)
  function line(a,b,col,w){
   if(!a||!b)return
   g.lineWidth=max(.6,w);g.strokeStyle=col;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
  }
  if(f.s>3500){
   g.save()
   const p=project(3952,0,-37)
   if(p&&f.s<3950){
    g.translate(p.x,p.y);g.rotate(cam.roll);g.scale(p.r,p.r)
    g.globalAlpha=step(3530,3760,f.s)
    const blue=g.createLinearGradient(0,-13,0,14)
    blue.addColorStop(0,'#64728a');blue.addColorStop(1,'#22283a')
    g.fillStyle=blue
    for(const j of [-1,1]){
     g.save();g.scale(j,1);g.beginPath();g.moveTo(-.01,9)
     g.quadraticCurveTo(7,-3,21,-6);g.quadraticCurveTo(44,-10,51,-15)
     g.quadraticCurveTo(44,-2,24,5);g.quadraticCurveTo(7,8,0,14)
     g.fill();g.restore()
    }
   }
   g.restore()
   // Low clouds fill the gaps between rooflines. The lower terraces
   // move much faster than the far horizon during a dive.
   for(let s=floor((f.s+266)/7)*7;s>max(3915,f.s+1);s-=7){
    const v=sin(s*4.7),u=cos(s*.51),z=s-f.s,k=step(266,120,z)*step(2,8,z)
    stamp(project(s,13*v,-53+6*u),'glow',87+19*u,49+6*v,k*.88)
    const j=s%2?1:-1
    if(s>3990){
      stamp(project(s,j*(16+6*v),-25),'tower',14+3*u,20+u*4,k)
      stamp(project(s,j*(5+3.2*v),-38),'tower',18+9*v,24-6*u,k*.85)
      if(!(s%3))stamp(project(s,5*v,-26+3*u),'glow',32+3*v,14,k*.77)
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
   const q=flightPoint(m.s,m.x*2.62,-.13+.072*cos(3.2*f.t)+step(49,0,m.s-f.s)*(1.98*f.jump-.29*f.boost))
   const p=point(q.x,q.y,-q.z)
   if(!p)continue
   const r=max(4.5,p.r*.56)*min(1,(m.s-f.s)*.3)
   g.beginPath();g.arc(p.x,p.y,r,0,2*PI);g.fillStyle=m.wide?'#52f9db':'#ffc83c';g.fill()
   g.drawImage(small.seal(r*2),p.x-.92*r,p.y-.92*r,1.84*r,1.84*r)
  }
 }
 return {draw,size(w,h){canvas.width=w;canvas.height=h},dispose(){}}
}
