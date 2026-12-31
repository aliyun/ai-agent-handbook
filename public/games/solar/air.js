import * as T from '../ridge/three.module.min.js'
import {road,rail} from './course.js'
const {sin,cos,PI}=Math
// Silk pennants shed waves outwards from fixed poles. Their forked ends and gold
// pinstripes read at speed, while the same wind drives the birds across the chasm.
export function air(scene,maps){
 const posts=[]
 for(const s of [17,61,225,325,549,640,680,870,966,1060,1268,1441,1790,1952,2045,2322,2450,2596,4114,4250,4347,4470,4502,4618,4795,4950,5007,5107,5250,5314]){
  for(let j of [-1,1]){
   const p=rail(s)
   posts.push({s,j,x:p.x+3.78*j,y:p.y,z:p.z})
  }
 }
 const max=12,w=14,h=5
 const p=new T.BufferAttribute(new Float32Array(max*(w+1)*(h+1)*3),3)
 const uv=[],ix=[],colors=[]
 for(let n=0;n<max;n++){
  for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
   const i=uv.length/2
   uv.push(x/w,y/h)
   const shade=y===0||y===h||x===1||x===w-1?[1.95,1.73,1.19]:[1.9,.089,.105]
   colors.push(...shade)
   if(x<w&&y<h)ix.push(i,i+1,i+w+1,i+1,i+w+2,i+w+1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',p);g.setIndex(ix);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const banners=new T.Mesh(g,new T.MeshBasicMaterial({map:maps.metal,vertexColors:true,side:T.DoubleSide}))
 const poles=new T.InstancedMesh(new T.CylinderGeometry(.061,.105,9.2,9),new T.MeshLambertMaterial({map:maps.metal}),max)
 const plinths=new T.InstancedMesh(new T.BoxGeometry(2.7,.34,.53),new T.MeshLambertMaterial({map:maps.wood}),max)
 const o=new T.Object3D()
 for(const obj of [banners,poles,plinths]){obj.frustumCulled=false;scene.add(obj)}
 const flights=[465,1020,1420,1830,2300,4190,4525,5060]
 const wings=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(10*8*3),3)
 wings.setAttribute('position',verts)
 const idx=[]
 for(let i=0;i<80;i+=8)idx.push(i,i+1,i+2,i+2,i+1,i+3,i+4,i+5,i+6,i+6,i+5,i+7)
 wings.setIndex(idx)
 const birds=new T.Mesh(wings,new T.MeshBasicMaterial({color:0x382426,side:T.DoubleSide}))
 birds.frustumCulled=false;scene.add(birds)
 return f=>{
  let n=0,k=0
  for(const pole of posts){
   const {s,x,y,z,j}=pole
   if(s-f.s< -7||s-f.s>159||n===max)continue
   o.position.set(x,y+3.68,z);o.updateMatrix();poles.setMatrixAt(n,o.matrix)
   o.position.set(x-1.23*j,y-.72,z);o.updateMatrix();plinths.setMatrixAt(n,o.matrix)
   for(let b=0;b<=h;b++)for(let a=0;a<=w;a++){
    const v=b/h,u=a/w,phase=9*u+s-8*f.t
    const d=u*(3.65-.97*Math.pow(u,3)*sin(PI*v))
    p.setXYZ(k++,x+j*d,y+7.74-v*1.95-.21*u+u*.14*sin(phase+v),z+.65*u*sin(phase+v*.73)+u*.38*sin(.34*s+f.t*3))
   }
   n++
  }
  g.setDrawRange(0,n*w*h*6);p.needsUpdate=true
  for(const obj of [poles,plinths]){obj.count=n;obj.instanceMatrix.needsUpdate=true;obj.visible=n>0}
  const at=flights.find(s=>s-f.s> -10&&s-f.s<182)
  birds.visible=!!at
  if(!at)return
  const r=road(at)
  for(let i=0;i<10;i++){
   const x=r.x-12+1.98*i+12*sin(1.2*f.t+i*.13),z=r.z+i*2.6,y=r.y+9.9+2.8*sin(i*9.5)+1.9*cos(i*.4+f.t)
   for(let b=0;b<=1;b++){
    const j=b*2-1,k=i*8+b*4,d=.54*sin(f.t*7+i*11.2)
    verts.setXYZ(k,x,y,z+.21);verts.setXYZ(k+1,x,y,z-.17);verts.setXYZ(k+2,x+j*.58,y+.18+d*.43,z)
    verts.setXYZ(k+3,x+j*1.12,y+d,z-.37)
   }
  }
  verts.needsUpdate=true
 }
}
