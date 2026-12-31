import {flightPoint} from './course.js'
import {step,span} from '../ridge/route.js'
const {sin,cos,PI}=Math,turn=PI*2
// Two wind chimneys laid across a valley. Each barrel is a stack of
// independently driven annular rotors, open through the full bore.
export const iris=[2336,2355,2374,2519,2536,2554].map((s,i)=>({
 ...flightPoint(s),s,sign:i<3?1:-1,k:[1.45,1.13,1,1.32,1.08,1][i],
 spin:(i%2?-1:1)*(.53+.08*i),phase:i*.93
}))
export const shoulders=[[-54,8,2412,48,98],[55,20,2460,44,81],[-58,42,2500,48,114],
 [41,-7,2525,43,86],[90,36,2521,65,114],[-100,13,2535,64,93],
 [33,-96,2482,41,92],[-54,-110,2470,51,119]]
export function rotor(T,scene,maps){
 const ring=new T.Group()
 const shell=new T.MeshPhongMaterial({map:maps.metal,vertexColors:true,side:T.DoubleSide,shininess:52,specular:0xffe4ab,emissive:0x19140c})
 const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const stem=[.29,.58,.91],copper=[3.82,3.31,2.05],teal=[.16,2.4,4.89],steel=[.09,.26,.45],stripe=[1.41,2.12,3.09]
 const pulse=[.98,.78,.28],frost=[.45,.91,.98]
 const meshes=[]
 const bins=[shell,lamps].map(m=>({m,p:[],c:[],ix:[],uv:[]}))
 function face(col,pts,scale=1){
  const b=bins[+(col===pulse||col===frost)],i=b.p.length/3
  for(let j=0;j<pts.length;j++){
   const p=pts[j],l=scale*(j<2?.81:1.2)
   b.p.push(...p);b.c.push(col[0]*l,col[1]*l,col[2]*l)
   b.uv.push(.19*p[0]+.16*p[2],.19*p[1]+.12*p[2])
   if(j>=2)b.ix.push(i,i+j-1,i+j)
  }
 }
 // Local z faces the approaching pilot.
 const pt=(r,t,z)=>[r*cos(t),r*sin(t),z]
 function hoop(c,r,R,z,Z,count=64){
  for(let i=0;i<count;i++){
   const a=turn*i/count,b=turn*(i+1)/count
   face(c,[pt(r,a,z),pt(R,a,Z),pt(R,b,Z),pt(r,b,z)])
  }
 }
 hoop(steel,7.6,7.6,-2.1,1.2)
 hoop(teal,7.55,7.65,1.21,1.46)
 hoop(pulse,7.54,7.72,1.48,1.48)
 hoop(copper,7.71,8.18,1.48,1.28)
 hoop(stem,8.18,9.03,1.26,1.26)
 hoop(copper,9.03,9.22,1.26,.84)
 hoop(stem,9.22,9.22,.84,-1.85)
 hoop(copper,7.59,8.84,-2.07,-2.07)
 hoop(frost,7.54,7.54,-1.68,-1.46)
 hoop(copper,7.51,7.51,.53,.69)
 hoop(teal,14.77,15.51,.08,.08)
 hoop(copper,15.51,15.73,.11,.11)
 hoop(steel,15.73,15.73,.11,-.89)
 for(let i=0;i<24;i++){
  const a=turn*i/24
  const blade=(k,n)=>pt([9.1,10.7,14.95][k],a+[0,.048,.157][k]+n*[.171,.19,.158][k],[-.53,-.93,-.41][k]+n*[.96,1.94,1.17][k])
  for(let k=0;k<2;k++)for(const [lo,hi,col] of [[0,.12,copper],[.12,.64,teal],[.64,.95,stripe],[.95,1,copper]]){
   face(col,[blade(k,lo),blade(k,hi),blade(k+1,hi),blade(k+1,lo)])
  }
  const end=a+.12
  face(i%3?pulse:frost,[pt(8.43,a,1.29),pt(8.77,a,1.29),pt(8.77,end,1.29),pt(8.43,end,1.29)])
  if(i%3)continue
  face(copper,[pt(15.61,a-.045,-.15),pt(21.3,a,-1.6),pt(15.61,a+.045,-.15)])
  face(pulse,[pt(15.23,a-.024,.16),pt(17.33,a,-.09),pt(15.23,a+.024,.16)])
 }
 for(const b of bins){
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(b.ix);g.computeVertexNormals()
  const m=new T.InstancedMesh(g,b.m,iris.length)
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  meshes.push(m);ring.add(m)
 }
 const rotor=new T.Object3D()
 const drops=new T.BufferGeometry(),amount=240,pos=new T.BufferAttribute(new Float32Array(amount*6),3)
 drops.setAttribute('position',pos)
 const stream=new T.LineSegments(drops,new T.LineBasicMaterial({color:0xa6edff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 stream.frustumCulled=false;ring.add(stream)
 scene.add(ring)
 return f=>{
  const {s,t}=f
  ring.visible=s>2088&&s<2670
  if(!ring.visible)return
  let n=0
  for(const o of iris){
   if(s>o.s+110||s<o.s-249)continue
   rotor.position.set(o.x,o.y,o.z);rotor.scale.setScalar(o.k)
   rotor.rotation.set(o.sign*PI*.5,0,o.spin*t+o.phase,'YXZ')
   rotor.updateMatrix()
   for(const m of meshes)m.setMatrixAt(n,rotor.matrix)
   n++
  }
  for(const m of meshes){m.count=n;m.instanceMatrix.needsUpdate=true}
  for(let i=0;i<amount;i++){
   const p=iris[i%2?1:4],theta=turn*i*.381966+t*.73,r=5.96+8*(.5+.5*cos(i*221))
   const y=-136+(i*74.692+t*(14+6*sin(i*77)))%161
   pos.setXYZ(2*i,p.x+r*cos(theta),y,p.z+r*sin(theta))
   pos.setXYZ(2*i+1,p.x+r*cos(theta+.041),y+1.74,p.z+r*sin(theta+.041))
  }
  pos.needsUpdate=true
  stream.material.opacity=.56*span(2280,2320,2564,2596,s)
 }
}

// Perspective-projected vanes and cylindrical liners for software graphics.
export function windLite(g,f,point){
 const {s,t}=f
 if(s<2170||s>2620)return
 const polygon=(p,c)=>{
  if(p.some(v=>!v))return
  g.beginPath();g.moveTo(p[0].x,p[0].y)
  for(let k=1;k<p.length;k++)g.lineTo(p[k].x,p[k].y)
  g.closePath();g.fillStyle=c;g.fill()
 }
 g.save()
 for(let i=iris.length-1;i>=0;i--){
  const o=iris[i]
  if(s>o.s+3||s<o.s-154)continue
  const pitch=o.spin*t+o.phase
  g.globalAlpha=step(154,69,o.s-s)*step(-3,1,o.s-s)
  const pt=(r,a,z)=>point(o.x+o.k*r*cos(a+pitch),o.y-o.sign*o.k*z,-o.z-o.sign*o.k*r*sin(a+pitch))
  const N=32
  for(let j=0;j<N;j++){
   const a=j*turn/N,b=(j+1)*turn/N,h=.5+.5*cos(a+pitch)
   const band=(r,R,z,Z,c)=>polygon([pt(r,a,z),pt(R,a,Z),pt(R,b,Z),pt(r,b,z)],c)
   const gold=h>.38?'#cea55e':'#85663f'
   band(7.57,7.57,-1.7,1.15,'#27394a')
   band(7.56,7.56,-1.53,-1.41,'#9beaf9')
   band(7.57,9.32,1.15,.85,gold)
   band(7.53,7.83,1.21,1.16,'#ffeb9a')
   band(8.14,8.97,1.22,1,'#314650')
   band(15.26,15.76,0,0,gold)
   polygon([pt(9.12,a,-.27),pt(9.12,a+.134,.5),pt(15.4,a+.26,.7),pt(15.4,a+.14,-.5)],h>.55?'#4598a5':'#275361')
   polygon([pt(9.12,a+.104,.49),pt(9.12,a+.134,.52),pt(15.4,a+.26,.73),pt(15.4,a+.23,.7)],'#f1dbb1')
   if(j%4===0)polygon([pt(15.6,a-.051,.21),pt(20.95,a,-1.2),pt(15.6,a+.051,.21)],gold)
   polygon([pt(8.32,a,1.27),pt(8.77,a,1.23),pt(8.77,a+.096,1.23),pt(8.32,a+.096,1.27)],j%4?'#f8c271':'#8ae6f5')
  }
 }
 g.restore()
}
