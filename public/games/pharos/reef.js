import {road,deep,hall} from './course.js'
import {step,span} from '../ridge/route.js'
const {sin,cos,PI,max,min,abs,floor}=Math
const ridge=(s,d)=>.5+.25*sin(s*.022+d*1.9)+.25*cos(s*.016-d*1.31)
export function bed(s,x){
 const t=abs(x),d=x<0?-1:1
 const shelf=step(4.4,11.7,t)
 return -3.1+.29*sin(.51*x+s*.086)+.22*cos(s*.21-.72*x)+.11*sin(1.7*x-.49*s)
  -deep(s)*(4.1+1.8*cos(s*.063))*(1-shelf)
  +shelf*(.55+1.93*ridge(s,d)+.61*sin(1.34*x+.28*s))-.92*hall(s)
}
export function reef(T,scene,maps){
 const time={value:0},dark={value:0}
 const caustics=(map,color)=>{
  const m=new T.MeshLambertMaterial({map,color,side:T.DoubleSide,vertexColors:true})
  m.onBeforeCompile=sh=>{
   sh.uniforms.shimmer=time;sh.uniforms.tint=dark
   sh.vertexShader='varying vec3 oceanPos;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n oceanPos=position;')
   sh.fragmentShader='varying vec3 oceanPos;uniform float shimmer,tint;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=oceanPos.xz;
    float k=shimmer;
    q+=.4*vec2(sin(q.y*.38+k),cos(q.x*.67+k*1.24));
    float wave=sin(q.y*2.3+sin(q.x*1.59+k)*1.78+.88*k)+cos(q.x*2.2-sin(.91*q.y+.9*k)*1.41-k);
    float flash=pow(max(0.,1.-abs(wave)*1.23),3.);
    float lighting=.83+.2*sin(q.x*.45+q.y*.11+k*.39)+.09*sin(q.y*.7+k*.82)+flash*.97;
    diffuseColor.rgb*=mix(vec3(.91,1.04,1.08)*lighting,vec3(.28,.49,.65),tint);
   `)
  };return m
 }
 const beach=caustics(maps.sand,0x8ed0c8),wall=caustics(maps.rock,0xa5b8a9)
 const windows=[]
 for(const side of [0,-1,1]){
  const xyz=[],uv=[],rgb=[],idx=[],columns=side?23:48
  const first=-24,end=5780
  for(let s=first,i=0;s<=end;s+=2,i++){
   const p=road(s),mass=ridge(s,side),open=span(1210,1370,2360,2530,s)
   for(let j=0;j<columns;j++){
    const t=j/(columns-1)
    let x=(t-.5)*23,y=bed(s,x),z=0,l=1-.66*step(4,11,abs(x))
    if(side){
     const amp=.32*sin(.8*s+42*t)+.25*cos(.3*s+29*t)+.14*sin(1.97*s+12*t)
     const rise=31*mass**1.5+8-7*open+deep(s)*11-15*span(2810,3030,3650,3770,s)
     x=side*(11.48+12*t+2.83*sin(s*.11+13*t)*t+1.94*amp+6*open+deep(s)*9)
     y=-5+t*rise+.79*amp+1.1*cos(.22*s+9*t)-step(.84,1,t)*rise*.63
     if(j===0){x=side*9.6;y=-8}
     z=amp*1.71;l=.46+.38*t+.3*amp+.29*step(.67,.77,t)
    }
    const v=l*(.92+.11*cos(s*.18+.25*x))
    xyz.push(p.x+x,p.y+y,-s+z);rgb.push(v*.91,v,v*.97)
    uv.push(side?t*3.2:x*.158,s*(side?.102:.141))
    if(i&&j){const k=i*columns+j;idx.push(k-columns-1,k-columns,k,k-columns-1,k,k-1)}
   }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(idx)
  for(const [n,data,c] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(n,new T.Float32BufferAttribute(data,c))
  geo.computeVertexNormals()
  const obj=new T.Mesh(geo,side?wall:beach);obj.frustumCulled=false;obj.receiveShadow=true;scene.add(obj)
  const stride=(columns-1)*6
  windows.push(s=>geo.setDrawRange(max(0,floor((s-first-12)*.5))*stride,165*stride))
 }
 let seed=1441
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const cursor=new T.Object3D(),plane=new T.PlaneGeometry(),solid=new T.DodecahedronGeometry(1,1)
 const r=solid.attributes.position
 for(let i=0;i<r.count;i++){
  const x=r.getX(i),y=r.getY(i),z=r.getZ(i)
  const k=.94+.091*sin(x*6+y*4)+.079*sin(z*6+x*3)+.049*cos(y*2+z*3)
  r.setXYZ(i,x*k,y*k,z*k)
 }
 solid.computeVertexNormals()
 const batches=[]
 function field(geo,material,reach,cap,shadow=false){
  const mesh=new T.InstancedMesh(geo,material,cap),entries=[]
  mesh.frustumCulled=false;mesh.castShadow=shadow;mesh.receiveShadow=true
  scene.add(mesh)
  batches.push(s=>{
   let n=0
   for(const [z,m] of entries)if(z>s-18&&z<s+reach&&n<cap)mesh.setMatrixAt(n++,m)
   mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true
  })
  return (s,x,y,w,h,d,rx,ry,rz)=>{
   const p=road(s)
   cursor.position.set(p.x+x,p.y+y,-s)
   cursor.scale.set(w,h,d);cursor.rotation.set(rx,ry,rz,'YXZ');cursor.updateMatrix()
   entries.push([s,cursor.matrix.clone()])
  }
 }
 const coral=k=>new T.MeshBasicMaterial({map:maps[k],side:T.DoubleSide,alphaTest:.43,color:k==='arch'?0x5997a1:0xe4f9e6})
 const reef=field(plane,coral('reef'),136,188)
 const kelp=field(plane,coral('kelp'),105,310)
 const arch=field(plane,coral('arch'),284,65)
 const rock=field(solid,new T.MeshLambertMaterial({map:maps.rock,color:0x7d9791}),140,352,true)
 const plank=field(new T.BoxGeometry(),new T.MeshLambertMaterial({map:maps.block,color:0xabbb9d}),136,155,true)
 const glint=field(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0x9efbfa}),135,185)
 for(let i=0;i<7050;i++){
  const s=i*.79+random()*.68,d=i%2?1:-1,low=deep(s),x=d*(5.26+random()*5+low*3)
  const y=bed(s,x)-.16
  if(hall(s)>.3)continue
  const w=.3+1.34*random()**2
  if(i%3===0)rock(s,x,y,w,w*.85,w*1.38,.35,random()*5,random()*.68)
  if(i%5===1){
   const v=1.4+random()*3.82
   rock(s,x+3.7*d,y-.28,v,v*1.47,v,.24,random()*3,random()*.52)
  }
  if(i%4===1&&low<.3){
   const v=1.1+2.45*random()
   reef(s,x,y+v*.29,v,v*(.7+random()*.3),1,0,-d*(.23+random()*.69),.13*d)
  }
  if(random()<.43&&low<.45){
   const v=1.34+3.2*random()
   kelp(s,x,y+v*.37,v*.52,v,1,-.04,-d*.85,.11*d)
  }
  if(i%9===0&&s<1220||i%7===0&&s>3970){
   const u=3.8+1.3*random()
   plank(s,d*u,bed(s,d*u)+.01,1.7,.4,1.6,.13,random(),-.24*d)
  }
  if(i%29===0&&(s<1200||s>4020)){
   const h=22+random()*16
   arch(s,d*(31+random()*10),h*.33,h,h,1,0,-d*.32,0)
  }
  if(low>.1||i%8===0){
   const dist=low>.1?4.52:5.09,g=.048+random()*.08
   glint(s,d*(dist+random()),(low?-2.2:-1.36)+.42*cos(s*.2),g,g*.8,g,0,0,0)
  }
 }
 let last=-1e3
 return (f,fx)=>{
  const s=f.s;time.value=f.t;dark.value=fx.abyss*.91+.23*fx.dark
  if(abs(s-last)<3)return
  last=s;for(const fn of windows)fn(s);for(const fn of batches)fn(s)
 }
}
export function shoal(T,scene){
 const pos=[],col=[]
 const tri=(a,b,c,r,g,bv)=>{pos.push(...a,...b,...c);for(let i=0;i<3;i++)col.push(r,g,bv)}
 // Lateral fins, keeled body and forked tail, with the nose on local +X.
 for(let i=0;i<8;i++){
  const a=i*PI/4,b=a+PI/4
  const P=t=>[.08,.117*cos(t),.064*sin(t)]
  const q=.47+.4*cos(a)
  tri([.37,0,0],P(a),P(b),.92,q,.18)
  tri([-.24,0,0],P(a),P(b),.74,q,.13)
 }
 for(const j of [-1,1]){
  tri([-.17,0,0],[-.4,.12*j,0],[-.35,0,0],.9,.52,.15)
  tri([.1,0,0],[-.15,-.07,.14*j],[-.1,0,0],.82,.7,.4)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),174)
 m.frustumCulled=false;scene.add(m)
 const obj=new T.Object3D(),groups=[135,357,672,880,1208,1717,1935,2400,2910,3180,3579,3940,4292,4675,5095]
 return f=>{
  let n=0
  for(const s of groups){
   const d=s-f.s;if(d>213||d< -22)continue
   const p=road(s),j=s%2?1:-1
   for(let i=0;i<77;i++){
    const u=i*.715+f.t*2.47,z=sin(i*74)*6,k=i%2===0?1:-1
    const x=sin(i*4.87)*4.15+cos(i*.29)*2.2+sin(u)*.38+j*d*.092
    const flee=step(39,1,d+z),sz=.5+.49*sin(i*5.1)**2
    obj.position.set(p.x+x+(x>0?1:-1)*flee*6,p.y+2.37+1.75*sin(i*51)+.49*sin(u)+flee*1.8,p.z-z)
    obj.rotation.set(0,(d>32?j>0:x<0?true:false)?PI+.21*sin(u*4):.21*cos(u*4),.15*sin(u))
    obj.scale.setScalar(sz);obj.updateMatrix();m.setMatrixAt(n++,obj.matrix)
   }
  }
  m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true
 }
}
