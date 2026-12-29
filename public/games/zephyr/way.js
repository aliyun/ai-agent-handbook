import {gap,road} from './course.js'
import {step,span,clamp} from '../ridge/route.js'
const {sin,cos,PI,max,min,abs}=Math
// Continuous banked ribbon. Sections absent from the physical structure follow the same
// endpoints as the flight path, so the next deck never slides under the rider.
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
 for(const [a,b,key,period,scale] of [[-20,1110,'gravel',4.9,1.7],[1110,1160,'wood',4.2,1],[1290,2360,'wood',4.2,1],[2490,3750,'wood',4.2,1],[3970,5600,'paving',6,2]]){
  const wood=key==='wood',soil=key==='gravel'
  const cols=Array.from({length:19},(_,n)=>(p,s)=>{
   const v=(n-9)/9,x=v*p.width,rough=soil?.021*sin(s*1.8+32*n)+.018*sin(s*.43+n*5):wood?.009*sin(s*13):0
   const rim=abs(v),shade=1-.49*rim**5-.12*cos(v*21)*(soil?1:0)
   return [x,rough-.047*v*v,v*.5,shade]
  })
  strip(a,b,key,cols,period,scale,soil?0xe2c699:wood?0xffe0bd:0xf7dfbc)
  if(soil)continue
  for(const d of [-1,1]){
   strip(a,b,key,[(p)=>[d*p.width,-.045,0,.83],p=>[d*p.width,-.71,.15,.49],p=>[0,-.69,1,.28]],6,1,0xbd986a,2)
   strip(a,b,'metal',[[.28,.03],[.04,.07],[-.025,.04],[-.02,-.33]].map(([x,y],j)=>p=>[d*(p.width-x),y,j/5,1]),3.8,1,0xf5bc66)
   if(!wood)continue
   for(const height of [.48,1.06]){
    const cable=Array.from({length:6},(_,i)=>(p,s)=>[d*(p.width-.13)+.043*cos(i*PI*.4),height+.043*sin(i*PI*.4)-.12*sin(s*PI/6)**2,i/6,1])
    strip(a,b,'wood',cable,1,1,0xc7a276)
   }
  }
 }
 // A vast curved back rises under the aqueduct. Carved stone piers run along its spine.
 const base=road(3970)
 strip(3890,5600,'skin',Array.from({length:55},(_,i)=>(p,s)=>{
  const t=(i-27)/27*PI,r=step(3890,3945,s)*6+step(3918,4050,s)*55+step(4040,4250,s)*27
  const bulk=step(3890,3974,s),x=r*sin(t)
  const y=(base.y-p.y)*(1-bulk)-2.91-29*(1-bulk)-r*(1-cos(t))*.66
  return [x,y+.37*sin(s*.106+9*t)+.22*cos(21*t+s*.28)-x*p.bank,t,1-.2*abs(t)]
 }),22,3,0x8595b1,2)
 // Tapering paired flukes give the landing a recognisable silhouette
 // from the descending rider's perspective.
 for(const side of [-1,1]){
  const geo=new T.BufferGeometry(),xyz=[],uv=[],ix=[],pivot=road(3915)
  for(let i=0;i<=42;i++)for(let j=0;j<=14;j++){
   const u=i/42,t=PI*j/7,u2=u*u,len=9*(1-u)**.62+6*sin(PI*u)
   const x=side*(u*47+1.23*sin(t)*sin(PI*u)),z=-(3916-19*u2+len*cos(t))
   const y=base.y-29+10*u2-4*sin(PI*u)+len*.19*sin(t)
   xyz.push(pivot.x+x,y,z);uv.push(2.2*u,t/5)
   if(i&&j){const n=i*15+j;ix.push(n-16,n-15,n,n-16,n,n-1)}
  }
  geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
  const fluke=new T.Mesh(geo,new T.MeshPhongMaterial({map:maps.skin,color:0x8194b2,specular:0x807568,side:T.DoubleSide}))
  scene.add(fluke)
 }
 const box=new T.BoxGeometry(),o=new T.Object3D(),pieces=[]
 const pile=(mat,cap,shadow=false)=>{
  const m=new T.InstancedMesh(box,mat,cap);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;scene.add(m);pieces.push(m);return m
 }
 const beam=pile(new T.MeshLambertMaterial({map:maps.wood,color:0x99633b}),430,true)
 const trim=pile(new T.MeshPhongMaterial({color:0xf3b753,map:maps.metal,shininess:31}),310)
 const light=pile(new T.MeshBasicMaterial({color:0xffef9e}),210)
 const pier=pile(new T.MeshLambertMaterial({map:maps.paving,color:0xae906a}),200)
 const place=(m,x,y,z,w,h,d,rot=0,yaw=0)=>{
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,yaw,rot,'YXZ');o.updateMatrix()
  if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,o.matrix)
 }
 // Dynamic fabric ribbon mesh, fixed to each high mast.
 const cloth=new T.BufferGeometry(),buf=new T.BufferAttribute(new Float32Array(90*12*6),3),idx=[]
 cloth.setAttribute('position',buf)
 for(let i=0;i<90;i++)for(let j=0;j<11;j++){const k=i*24+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
 cloth.setIndex(idx)
 const flags=new T.Mesh(cloth,new T.MeshBasicMaterial({color:0xffab32,side:T.DoubleSide}))
 flags.frustumCulled=false;scene.add(flags)
 const posts=[]
 for(let s=0;s<=5560;s+=6)if(!gap(s)){
  const p=road(s),bridge=s>=1110&&s<3970,city=s>=3970
  if(!city&&!bridge&&s%24)continue
  posts.push({...p,s,bridge,city})
 }
 let last=-1e3,active=[]
 return f=>{
  const s=f.s
  if(abs(last-s)>4){
   last=s
   for(const {obj,g,start,end,count,delta} of surfaces){
    const a=max(0,Math.floor((s-16-start)/delta)),b=min((end-start)/delta,Math.ceil((s+445-start)/delta))
    obj.visible=b>a;if(obj.visible)g.setDrawRange(a*count,(b-a)*count)
   }
   for(const m of pieces)m.count=0
   active=[]
   for(const p of posts){
    if(p.s<s-17||p.s>s+367)continue
    const {bridge,city,z,width,bank}=p
    if(bridge)place(beam,p.x,p.y-.37,z,width*2+.83,.39,.32,bank)
    if(city&&p.s%12===0)place(pier,p.x,p.y-3.1,z,width*2-.6,5.9,2.2,bank)
    for(const d of [-1,1]){
     const v=(width-.13)*d,x=p.x+v,y=p.y+v*bank
     const tall=city?false:bridge?p.s%42===0:(p.s%48===0)===(d>0)
     if(!city&&!bridge&&!tall)continue
     const h=tall?3.37:city?.88:1.26,w=city?.39:.21
     place(city?pier:beam,x,y+h*.5-.2,z,w,h+.42,w)
     place(trim,x,y+h-.17,z,w+.04,.16,w+.04)
     if(bridge||city)place(light,x,y+h+.035,z,w*.76,.074,w*.76)
     if(tall)active.push({x,y:y+h-.12,z,d})
    }
   }
   for(const m of pieces){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}
  }
  let n=0
  for(const {x,y,z,d} of active)for(let j=0;j<12;j++){
   const k=j/11,a=f.t*9+.2*z-8*k,dy=k*(.18*sin(a)-.54),dx=k*d*(2.2+.14*cos(a))
   buf.setXYZ(n++,x+dx,y+dy,z+k*1.51);buf.setXYZ(n++,x+dx,y+dy-.62*(1-.92*k),z+k*1.51)
  }
  cloth.setDrawRange(0,active.length*66);buf.needsUpdate=true
  flags.visible=n>0
 }
}
