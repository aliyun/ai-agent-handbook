import {gaps} from './incidents.js'
import {road,heading} from './course.js'
import {clamp,step} from '../ridge/route.js'
const {sin,cos,PI}=Math
// The span fractures from the centre outwards. Each steel beam keeps its
// original length while its ends drop and spin around the centre of mass.
export function collapse(T,scene,maps){
 const deck=new T.Group()
 scene.add(deck)
 function pool(material,n){
  const o=new T.InstancedMesh(new T.BoxGeometry(),material,n)
  o.frustumCulled=false;deck.add(o);return o
 }
 const sleepers=pool(new T.MeshLambertMaterial({map:maps.wood}),50)
 const rails=pool(new T.MeshPhongMaterial({map:maps.metal,specular:0xfab272}),24)
 const splinters=pool(new T.MeshLambertMaterial({map:maps.wood}),80)
 const marker=pool(new T.MeshBasicMaterial({color:0xffab3b}),24)
 const joint=new T.Object3D(),piece=new T.Object3D(),m=new T.Matrix4()
 function put(pool,x,y,z,w,h,d){
  piece.position.set(x,y,z);piece.rotation.set(0,0,0);piece.scale.set(w,h,d)
  piece.updateMatrix();m.multiplyMatrices(joint.matrix,piece.matrix);pool.setMatrixAt(pool.count++,m)
 }
 const rig=new T.Group()
 scene.add(rig)
 const base=new T.MeshPhongMaterial({map:maps.metal,specular:0xe4a855,side:T.DoubleSide})
 const fringe=new T.MeshBasicMaterial({color:0xffb444})
 // Line the plunge with riveted copper plates and intermittent break lights.
 // Orient each cross section perpendicular to the local tangent of the fall.
 const verts=[],uvs=[],ix=[]
 const frames=[]
 const n=32,steps=56
 for(let i=0;i<=steps;i++){
  const s=1520+i*3,p=road(s),h=heading(s)
  const q=new T.Quaternion().setFromEuler(new T.Euler(h.pitch,h.yaw,0,'YXZ'))
  const center=new T.Vector3(p.x,p.y+2.5,-s)
  frames.push({s,center,q})
  for(let j=0;j<=n;j++){
   const a=j*PI*2/n,r=16.1+.51*cos(8*a)+.3*sin(i*PI*.5)
   const v=new T.Vector3(r*cos(a),r*sin(a),0).applyQuaternion(q).add(center)
   verts.push(v.x,v.y,v.z);uvs.push(j/4,i/4)
   if(i<steps&&j<n){
    const a=i*(n+1)+j
    ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)
   }
  }
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 shell.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 shell.setIndex(ix);shell.computeVertexNormals()
 rig.add(new T.Mesh(shell,new T.MeshLambertMaterial({map:maps.metal,color:0xad9985,side:T.DoubleSide})))
 const edges=new T.InstancedMesh(new T.BoxGeometry(.28,.32,2.4),fringe,8*steps)
 const ribs=new T.InstancedMesh(new T.BoxGeometry(.89,1.25,3.8),base,8*steps)
 const axis=new T.Vector3(0,0,1)
 for(let i=0;i<steps;i++){
  const {center,q}=frames[i]
  for(let j=0;j<8;j++){
   const a=PI*j/4,index=8*i+j
   for(const o of [edges,ribs]){
    const r=o===ribs?12.6:11.95
    piece.position.set(r*cos(a),r*sin(a),-1.5).applyQuaternion(q).add(center)
    piece.quaternion.copy(q);piece.rotateOnAxis(axis,a)
    piece.scale.set(1,1,o===edges&&i%4===0?.02:1)
    piece.updateMatrix();o.setMatrixAt(index,piece.matrix)
   }
  }
 }
 rig.add(edges,ribs)
 const rotors=[]
 for(let i=0;i<=9;i++){
  const s=1524+16*i,a=road(s),h=heading(s)
  const k=new T.Group(),r=new T.Group()
  k.position.set(a.x,a.y+2.5,-s);k.rotation.set(h.pitch,h.yaw,0,'YXZ')
  k.add(r);rig.add(k)
  const radius=10.4+.74*cos(i*1.86)
  r.add(new T.Mesh(new T.TorusGeometry(radius,.68,6,44),base))
  r.add(new T.Mesh(new T.TorusGeometry(radius-.71,.087,5,48),fringe))
  const teeth=new T.InstancedMesh(new T.BoxGeometry(1.1,3,1.18),base,24)
  for(let j=0;j<24;j++){
   const a=PI/12*j
   piece.position.set(-sin(a)*(radius-1.15),cos(a)*(radius-1.15),0)
   piece.scale.setScalar(1);piece.rotation.set(0,0,a);piece.updateMatrix();teeth.setMatrixAt(j,piece.matrix)
  }
  r.add(teeth)
  rotors.push(r)
 }
 return f=>{
  rig.visible=f.s>1260&&f.s<1710
  if(rig.visible)for(let i=0;i<rotors.length;i++)rotors[i].rotation.z=f.t*(i%2?.32:-.43)
  const g=gaps.find(g=>g.lift&&f.s>=g.a-254&&f.s<g.b+12)
  deck.visible=!!g
  if(!g)return
  const s=f.s
  for(const o of deck.children)o.count=0
  for(let j=0;j<10;j++){
   const u=g.a+3+6*j,q=(u-g.a)/60
   // The broken bridge itself used to be straight. The flight curves above it.
   const rise=4*g.lift*q*(1-q)
   const pos=road(u),b=road(g.b),a=road(g.a)
   const t=clamp((s-g.a+32+q*41+6*sin(j*12.2))/31,0,4)
   const v=t*t
   const sign=j%2?1:-1
   const ang=sin(13*j+.78)
   joint.position.set(pos.x+1.62*ang*t,pos.y-rise-6.5*v,-u+.73*ang*t)
   joint.rotation.set(Math.atan((a.y-b.y)/60)+t*.61*ang,t*sign*.34,sign*t*(.86+ang*.35),'YXZ')
   joint.updateMatrix()
   for(const i of [-1,1]){
    put(rails,i*1.32,-.1,0,.19,.23,6.06)
    put(marker,i*1.88,-.14,-2.36,.125,.16,.26)
   }
   for(let i=-2;i<=2;i++)put(sleepers,0,-.32,i*1.2,3.74,.25,.43)
   for(let k=0;k<8;k++){
    const a=k*31.9+j*47
    put(splinters,(k%2?1:-1)*(1.6+t*(1.6+sin(a)*1.52)),t*(2+cos(a)*1.86),k*.68-2.6,.11,.1+.31*Math.abs(sin(a)),.17+.75*Math.abs(cos(a)))
   }
  }
  for(const o of deck.children)o.instanceMatrix.needsUpdate=true
 }
}
