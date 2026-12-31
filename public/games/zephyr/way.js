import {road} from './course.js'
import {step,span,clamp} from '../ridge/route.js'
const {sin,cos,PI,max,min,abs}=Math
// The moving route is a flight path. Only the distant whale carries a
// physical surface below the pilot. Sculpted flukes frame the ascent.
export function way(T,scene,maps){
 const surfaces=[]
 function strip(start,end,key,profile,period,scale,tint,delta=1){
  const g=new T.BufferGeometry(),pos=[],uv=[],rgb=[],indices=[],N=profile.length
  const mat=new T.MeshPhongMaterial({map:maps[key],vertexColors:true,side:T.DoubleSide,color:tint,specular:key==='paving'?0x715537:0x1c1512,shininess:key==='paving'?19:6})
  for(let s=start,i=0;s<=end;s+=delta,++i){
   const p=road(s),shade=.9+.086*sin(s*.19)+.046*cos(s*.52)-.1*Math.pow(sin(.061*s),8)
   for(let j=0;j<N;j++){
    const [x,y,u,l]=profile[j](p,s),b=i*N+j,v=l*shade
    pos.push(p.x+x,p.y+y+x*p.bank,-s);uv.push(u*scale,s/period);rgb.push(v,v,v)
    if(i&&j)indices.push(b-N-1,b-N,b,b-N-1,b,b-1)
   }
  }
  for(const [k,a,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
  g.setIndex(indices);g.computeVertexNormals()
  const obj=new T.Mesh(g,mat);obj.receiveShadow=true;obj.frustumCulled=false;scene.add(obj)
  surfaces.push({obj,g,start,end,delta,count:6*(N-1)})
 }
 const base=road(3970)
 strip(3890,5600,'skin',Array.from({length:55},(_,i)=>(p,s)=>{
  const t=(i-27)/27*PI,r=step(3890,3945,s)*6+step(3918,4050,s)*55+step(4040,4250,s)*27
  const bulk=step(3890,3974,s),x=r*sin(t)
  const y=(base.y-p.y)*(1-bulk)-10.7-29*(1-bulk)-r*(1-cos(t))*.66
  return [x,y+.37*sin(s*.106+9*t)+.22*cos(21*t+s*.28)-x*p.bank,t,1-.2*abs(t)]
 }),22,3,0x8595b1,2)
 for(const side of [-1,1]){
  const geo=new T.BufferGeometry(),xyz=[],uv=[],ix=[],pivot=road(3915)
  for(let i=0;i<=42;i++)for(let j=0;j<=14;j++){
   const u=i/42,t=PI*j/7,u2=u*u,len=9*(1-u)**.62+6*sin(PI*u)
   const x=side*(u*47+1.23*sin(t)*sin(PI*u)),z=-(3916-19*u2+len*cos(t))
   const y=base.y-40+9*u2-4*sin(PI*u)+len*.19*sin(t)
   xyz.push(pivot.x+x,y,z);uv.push(2.2*u,t/5)
   if(i&&j){const n=i*15+j;ix.push(n-16,n-15,n,n-16,n,n-1)}
  }
  geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
  const fluke=new T.Mesh(geo,new T.MeshPhongMaterial({map:maps.skin,color:0x8194b2,specular:0x807568,side:T.DoubleSide}))
  scene.add(fluke)
 }
 // Moving layers of clouds intercepting the trajectory at several heights.
 const seed=k=>{const n=sin(k*431.2+11.3)*40022.189;return n-Math.floor(n)}
 const sheets=[]
 for(let i=0;i<1000;i++){
  const s=i*5.8+seed(i)*2.7,p=road(s)
  const deck=s<168?112*step(170,0,s):0
  const close=s<200||s>1140&&s<2640||s>3450&&s<4100
  const side=(i&1)?1:-1,width=16+seed(i*3.2)*26
  if(s<3940){
   const open=s>2700&&s<3520
   const x=p.x+side*(width*(.22+.15*seed(i*.018))+4.4+seed(-i)*16)
   const h=width*(.27+.21*seed(i*8))
   const y=p.y+2.7+sin(i*17)*10-(open?25:0)-(close?0:28)-deck
   sheets.push({s,x,y,width,h,yaw:side*(.23+seed(i*18)*.72),roll:.18*cos(i)})
   if(i%2===0)sheets.push({s,x:p.x+12*sin(i),y:p.y-23-deck-13*seed(-i*3),width:103,h:44,yaw:.15*cos(i*3),roll:.18*sin(i*2)})
  }
 }
 const vapour=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:maps.wisp,transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide
 }),72)
 vapour.frustumCulled=false;vapour.renderOrder=-9;scene.add(vapour)
 const pivot=new T.Object3D()
 // Flocks travel with the stream, then part to let the flyer through.
 const groups=[[195,-1],[483,1],[1190,-1],[1730,-1],[2490,1],[2900,-1],[3750,1],[4290,1],[5160,-1]]
 const verts=new T.BufferAttribute(new Float32Array(24*8*3),3),wings=new T.BufferGeometry(),idx=[],colors=[]
 for(let j=0;j<24;j++){
  const k=j*8
  for(const i of [0,1,2,3,4,5,6,7]){
   const v=i===3||i===4?.18:i===1||i===6?.57:.84
   colors.push(v,v*.96,v*.82)
  }
  for(const v of [0,1,2,2,1,3,2,3,4,4,3,5,4,5,6,6,5,7])idx.push(v+k)
 }
 wings.setIndex(idx);wings.setAttribute('position',verts);wings.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const birds=new T.Mesh(wings,new T.MeshLambertMaterial({color:0xfff6cd,side:T.DoubleSide,vertexColors:true}))
 birds.frustumCulled=false;scene.add(birds)
 function flock(s,t){
  const g=groups.find(p=>p[0]-s<197&&p[0]-s>-109)
  birds.visible=!!g
  if(!g)return
  const [where,wind]=g
  const u=clamp((s-where+197)/306)
  const z=where+(s-where)*.36
  const p=road(z),x=p.x+wind*(8+13*cos(4.71*u)-15*step(.58,.95,u)),y=p.y+13-11*sin(PI*u)+10*step(.65,1,u)
  for(let j=0;j<24;j++){
   const sz=(.88+.42*seed(237*j))*step(0,.19,u)*step(1,.89,u)
   const side=(j&1)?1:-1,m=j*.63
   const xx=x+side*m*.86+sin(t+j)*.95,yy=y+.66*sin(t+j*.5)+2.31*cos(j*76.8)+.53*m
   const zz=-z+m*1.22+sin(j*13)*3
   const flap=sin(t*10+j*.77)*(.2+.12*cos(j*4.73)),bank=wind*.15*sin(u*PI*3)+.14*sin(j*26)
   const row=(i,a,b,c)=>verts.setXYZ(j*8+i,xx+a*sz,yy+sz*(b+a*bank),zz+c*sz)
   row(0,-.86,flap,.14);row(1,-.44,.26*flap,-.07);row(2,-.37,.28*flap,.096)
   row(3,0,0,-.23);row(4,0,0,.15);row(5,.37,.28*flap,.096);row(6,.44,.26*flap,-.07);row(7,.86,flap,.14)
  }
  verts.needsUpdate=true
 }
 // Rain catching the late sun, curving upward as the thermal takes hold.
 const trails=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(135*6),3)
 trails.setAttribute('position',points)
 const spray=new T.LineSegments(trails,new T.LineBasicMaterial({color:0xffe7ae,transparent:true,opacity:.49,blending:T.AdditiveBlending,depthWrite:false}))
 spray.frustumCulled=false;scene.add(spray)
 const thermal=Array.from({length:135},(_,i)=>{
  const s=3680+seed(i*2)*308,p=road(s)
  return {s,p,spin:seed(i)*PI*2,speed:8+seed(i+87)*18,r:7+seed(i+5)*19}
 })
 return (f,fx)=>{
  const {s,t}=f
  for(const {obj,g,start,end,count,delta} of surfaces){
    const a=max(0,Math.floor((s-36-start)/delta)),b=min((end-start)/delta,Math.ceil((s+445-start)/delta))
    obj.visible=b>a;if(obj.visible)g.setDrawRange(a*count,(b-a)*count)
  }
  let i=0
  for(let k=sheets.length-1;k>=0;k--){
   const b=sheets[k],d=b.s-s
   if(d>202)continue
   if(d< -19)break
   const r=step(-19,14,d)*step(202,118,d)
   pivot.position.set(b.x+1.9*sin(b.s+t*.39),b.y+.74*cos(t*.6+13*k),-b.s)
   pivot.scale.set(b.width*r,b.h*r,1);pivot.rotation.set(-.19,b.yaw,b.roll,'YXZ')
   pivot.updateMatrix();vapour.setMatrixAt(i++,pivot.matrix)
  }
  vapour.count=i;vapour.visible=i>0;vapour.instanceMatrix.needsUpdate=true
  const a=fx.dusk,b=fx.storm
  vapour.material.color.setRGB(1-.63*b,1-.21*a-.52*b,1-.42*a-.27*b)
  spray.visible=s>3560&&s<3980
  if(spray.visible){
   for(let k=0;k<thermal.length;k++){
    const q=thermal[k],x=q.p.x+q.r*cos(q.spin+t*.91),y=q.p.y-23+(k*13.8+t*q.speed)%47
    points.setXYZ(k*2,x,y,-q.s);points.setXYZ(k*2+1,x+.16*sin(q.spin+t*.91),y-q.speed*.061,-q.s+.34)
   }
   points.needsUpdate=true;spray.material.opacity=.54*span(3560,3700,3910,3980,s)
  }
  flock(s,t)
 }
}
