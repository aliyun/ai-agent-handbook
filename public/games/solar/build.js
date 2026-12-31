import * as T from '../ridge/three.module.min.js'
import {clamp,step,span,mix} from '../ridge/route.js'
import {rail,railPoint,coaster,heading,road,wheels,enclosure} from './course.js'
import {inGap} from './incidents.js'
import {temples} from './temples.js'
const {PI,sin,cos,floor,abs,min,max}=Math,TAU=PI*2
const rgb=x=>new T.Color(x)
const scl=(x,y=x,z=x)=>new T.Vector3(x,y,z)
const jig=k=>{const a=sin(k*31.917+.72)*7154.644;return a-floor(a)}
// Static repeated shapes share one instance buffer per finish. Refill a narrow
// window at 12 m intervals rather than rebuilding scene objects on every frame.
export function build(scene,maps){
 const updates=[],obj=new T.Object3D()
 function pool(geo,mat,range=285,cast=true){
  const list=[]
  let mesh
  updates.push(s=>{
   if(!mesh){
    list.sort((a,b)=>a.s-b.s)
    let n=0,l=0
    for(let r=0;r<list.length;r++){
     while(list[r].s-list[l].s>range+105)l++
     n=max(n,r-l+1)
    }
    mesh=new T.InstancedMesh(geo,mat,max(1,n))
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false;scene.add(mesh);mesh.castShadow=cast;mesh.receiveShadow=true
   }
   let k=0
   for(const item of list){
    if(item.s<s-58)continue
    if(item.s>s+range)break
    mesh.setMatrixAt(k,item.m);mesh.setColorAt(k,item.c);k++
   }
   mesh.count=k;mesh.visible=k!==0
   if(k){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  })
  return (s,dx,dy,size,color=0xffffff,yaw=0,pitch=0,roll=0)=>{
   const p=onTrack?rail(s):road(s),angle=p.pitch||0
   obj.position.set(p.x+dx,p.y+dy*cos(angle),p.z+dy*sin(angle))
   obj.rotation.set(pitch+angle,yaw,roll,'YXZ')
   if(typeof size==='number')obj.scale.setScalar(size);else obj.scale.copy(size)
   obj.updateMatrix()
   if(geo.userData.cliff){
    // Test the sculpted silhouette against the swept width of bends, including
    // intermediate triangle edges, with room for a leaning and jumping player.
    const a=new T.Vector3(),side=Math.sign(dx),verts=geo.attributes.position
    let push=0
    for(let i=0;i<verts.count;i++){
     a.fromBufferAttribute(verts,i).applyMatrix4(obj.matrix)
     if((a.x-p.x)*side>42)continue
     const q=road(-a.z)
     if(a.y<q.y-16||a.y>q.y+20)continue
     push=max(push,5.3-side*(a.x-q.x))
    }
    obj.position.x+=push*side;obj.updateMatrix()
   }
   list.push({s,m:obj.matrix.clone(),c:rgb(color)})
  }
 }
 const lit=(map,color=0xffffff,props={})=>new T.MeshLambertMaterial({map,color,...props})
 const unlit=color=>new T.MeshBasicMaterial({color})
 const copper=new T.MeshPhongMaterial({map:maps.metal,specular:0xd4a25f,shininess:18})
 const stone=lit(maps.stone),rust=lit(maps.metal,0x825d44),wood=lit(maps.wood)
 const block=new T.BoxGeometry(1,1,1)
 const foundation=block.clone()
 const uv=foundation.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.65,uv.getY(i)*9.5)
 const tie=pool(block,wood,127,false),bolt=pool(block,copper,61,false)
 const bracket=pool(block,rust,217,true),pier=pool(foundation,stone,245),lintel=pool(block,stone,218)
 const strap=pool(block,copper,167,false),light=pool(block,unlit(0xffca67),162,false)
 const lantern=pool(new T.IcosahedronGeometry(1,0),unlit(0xffcb76),110,false)
 const kit=temples(T,maps.stone,maps.metal)
 const carved=lit(maps.stone,0xffffff,{vertexColors:true,side:T.DoubleSide})
 const [column,obelisk,pylon,palace,guard]=['column','obelisk','pylon','palace','guard'].map(name=>pool(kit[name],carved,name==='guard'?245:213))
 const cliff=pool(makeMesa(0),lit(maps.rock,0xe7ddea,{vertexColors:true,side:T.DoubleSide}),285)
 const spire=pool(makeMesa(2),lit(maps.rock,0xeeeefa,{vertexColors:true,side:T.DoubleSide}),264)
 const knots=(s,r=26)=>wheels.some(w=>abs(w.s-s)<r)

 // Ties, straps and light markers follow the same moving cross-section as the rails.
 let onTrack=true
 for(let i=-12,s=-14.4;s<5712;i++){
  if(i>-12){
   if(s<1960||s>=2390)s=(Math.round(s/1.2)+1)*1.2
   else{
    const mid=s+.6/coaster(s).speed
    s+=1.2/coaster(mid).speed
    if(s>2390)s=Math.round(s/1.2)*1.2
   }
  }
  const {bank:b}=road(s),h=heading(s,1)
  if(inGap(s))continue
  tie(s,0,-.3,scl(3.72,.23,.39),jig(i)>.52?0xffead7:0xe0bd9b,0,h.pitch,b)
  for(const j of [-1,1]){
   bolt(s,j*1.52,-.146+b*j*1.52,scl(.19,.115,.26),0xffffff,0,h.pitch,b)
   if(i%4===0)strap(s,j*1.79,-.259+b*j*1.79,scl(.21,.24,.4),0xcab098,0,h.pitch,b)
   if(i%10===0){
    const d=2.02*j,k=b*d
    bracket(s,d,k-.18,scl(.18,1.51,.19),0xe0ba93,0,0,b)
    light(s,d-.46*b,k+.45,scl(.2,.14,.21))
    if(i%20===0)lantern(s,d-.58*b,k+.59,scl(.13,.25,.13))
   }
  }
  if(i%14===0){
   bracket(s,0,-1.04,scl(4.4,.53,.86),0xffeed8,0,0,b)
   for(let j of [-1,1]){
    bracket(s,j*.88,-3,scl(.38,5.45,.43),0xffedcb,0,0,.4*j)
    if(i%28===0&&(s<2048||s>2306))pier(s,j*1.28,-31.4,scl(1.6,60,2.8),0x977565)
   }
  }
 }
 onTrack=false
 // Twin counterweighted hoist towers. The trusses flank the vertical runs,
 // with enough space for the full lateral input and raised camera.
 for(const at of [2100,2268]){
  const z=-rail(at).z
  for(let j of [-1,1]){
   for(const d of [-4,4]){
    const x=6*j,face=z+d
    bracket(face,x,62,scl(.76,168,.76),0xeeb878)
    light(face,x-.41*j,70,scl(.055,141,.18))
    for(let n=0;n<13;n++){
     const y=5+n*10
     strap(face,x,y,scl(1.14,.74,1.18))
     lantern(face,x-.61*j,y,scl(.21,.36,.25))
    }
   }
   for(let n=0;n<13;n++){
    const y=5+n*10
    bracket(z,j*6,y,scl(.42,.64,8.4))
    bracket(z,j*6,y+5,scl(.4,.47,12.81),0xb59364,0,(n%2?1:-1)*.896)
   }
  }
 }
 // Tall pedestals give a parallax cue at the summit. Far peaks remain
 // below eye level, so a clear horizon appears as the train rolls over.
 for(const j of [-1,1]){
  for(let i=0;i<10;i++){
   const z=2038+i*29,x=j*(39+25*jig(108+i+13*j))
   const top=77+54*jig(i*13+j*17)
   spire(z,x,-30,scl(15,top+30,16),0xffcf98,i*.23)
   if(i%3===1){
    pier(z,x,top-91,scl(12,164,12),0xb48a76)
    strap(z,x,top-10,scl(13,1,13))
    obelisk(z,x,top-10,scl(1.67,2,1.67))
   }
  }
 }
 // Buttresses and contrasting rhythms of reliefs and carved pylons.
 for(let j of [-1,1]){
  for(let k=-4;k<270;k++){
   const s=k*21+j*4,u=jig(k+14*j),v=jig(k*5.1-j),w=jig(41*k+j)
   if(enclosure(s)>.55||s>1500&&s<1705)continue
   const city=s>4030,basin=s>1400&&s<2500
   const close=span(122,198,428,517,s)+span(722,781,905,1010,s)+span(1690,1800,1970,2030,s)+span(2330,2440,2590,2695,s)
   const near=close>.42&&!knots(s,25)
   let sweep=0
   if(near){
    const origin=road(s).x
    for(let dz=-25;dz<=25;dz+=4)sweep=max(sweep,(road(s+dz).x-origin)*j)
   }
   const d=near?max(18+u*8,13+sweep*.87):(city?65:42)+u*38
   const height=(near?107:city?63:basin?93:78)+v*53
   const top=(near?9+v*42:city?-17:basin?-36+v*45:-21+v*40)
   cliff(s,d*j,top-height,scl(near?10:18+12*w,height,16+v*9),w>.4?0xffe9d3:0xdaccca,u*.48)
   if(!city&&v>.27){
    spire(s,(near?25+sweep*.76:45+v*68)*j,-92,scl(9+w*8,80+w*75,15),0xf7ddc1,w*TAU)
   }
   if(city){
    for(let r=0;r<2;r++){
     if(r===1&&v<.46||r===0&&v>.84)continue
     const a=jig(17*k+8*r+j),b=jig(33*k+j+r)
     const x=(r*22+24+u*11)*j
     const h=.82+b*1.37
     const y=-34+r*2+a*14
     const sz=.58+u*.48
     palace(s,x,y,scl(sz,h,sz),b>.22?0xffe9d2:0xd0dfe6,-j*.4+b*.36)
     pier(s,x,y-28,scl(21,56,23),0xb48a76)
    }
   }
  }
  for(let s=31;s<5620;s+=96){
   if(enclosure(s)>.05||s>1470&&s<1735)continue
   const v=jig(s+j),h=heading(s)
   const city=s>=4030,k=knots(s,29)
   const a=s+11*j
   if(!k&&v>.33){
    const dx=(s<80?25:14+11*v)*j
    pylon(a,dx,-8,scl(1,1+v*.49,1),0xffecd1,-j*.52+h.yaw)
    pier(a,dx,-38,scl(19,60,13),0xb69679)
   }
   if(!city){
    const dx=(25+v*22)*j
    obelisk(s,dx,-18,1.15+v,0xfff3d7,-j*.32)
    pier(s,dx,-48,scl(12,60,13),0x9a7158)
   }
  }
 }
 for(const s of [11,137,538,706,946,1157,1293,1454,1820,1964,2272,2430,2612,4135,4396,4600,4900,5279,5432]){
  for(const j of [-1,1]){
   const h=heading(s),x=j*(s===11?12.8:16.5)
   guard(s,x,-10.5,s===11?1:.93+jig(s)*.41,0xffe1b2,h.yaw-j*.64)
   pier(s,x,-44,scl(17,67,17),0xc0ae9e)
   strap(s,x,-11.2,scl(17.8,1.36,17.7))
  }
 }
 for(let i=0;i<282;i++){
  const s=20*i+6
  if(knots(s,12)||enclosure(s)>.28||inGap(s)||s>1500&&s<1715||[345,745,1865,2480,4430,5330].some(d=>Math.abs(s-d)<32))continue
  if(s>2000&&s<2290)continue
  const arcade=s<64||s>538&&s<722||s>980&&s<1190||s>1275&&s<1450||s>2040&&s<2190||s>4230&&s<4400||s>4680&&s<4920||s>5210
  if(!arcade&&i%4!==1)continue
  let height=arcade?1:.7+jig(i)*.52
  for(const j of [-1,1]){
   const x=(arcade?6.25:7.5+jig(i)*3)*j
   const t=.7+height*.18
   if(arcade)column(s,x,-4,scl(t,height,t),0xffefd9,heading(s).yaw)
   else obelisk(s,x,-6,scl(.85,height,.85),0xffe4ce,-j*.27)
   pier(s,x,-38,scl(4.65,64,5),0xdfb68e)
   strap(s,x,-5.4,scl(5,2.45,5.3))
   bracket(s,x*.79,-.6,scl(3.56,.32,.54))
   strap(s,x*.67,.68,scl(.19,2.4,.19))
   lantern(s,x*.67,2.03,scl(.26,.58,.26))
  }
  if(arcade&&s>90&&i%3!==1){
   lintel(s,0,10.55,scl(16.4,1.73,2.3),0xffedd6)
   strap(s,0,11.7,scl(17.2,1.32,2.62))
   strap(s,0,9.6,scl(15.8,.32,2.41))
  }
 }
 // Sun tunnel ribs and continuous longitudinal firelight.
 const collar=pool(new T.TorusGeometry(10.9,.64,6,36),copper,170)
 const ring=pool(new T.TorusGeometry(10.27,.105,5,40),unlit(0xffab42),140,false)
 for(let i=0;i<84;i++){
  const s=2680+i*16
  collar(s,0,2.5,1)
  if(i%3===0)ring(s,0,2.5,1)
  for(const j of [-1,1]){
   strap(s,8.3*j,2.45,scl(.92,10.8,.74))
   for(const y of [-1,6])light(s,j*7.76,y,scl(.3,1.65,.85))
  }
 }
 // Suspended chains crest between bronze towers. Vertical hangers follow
 // the banked deck separately so they never float above the rail.
 const chain=pool(new T.CylinderGeometry(.065,.065,1,7),rust,155,false)
 const strand=(s,j,h,r)=>{
  const a=road(s)
  return new T.Vector3(a.x+r*j,a.y+h+r*j*a.bank,-s)
 }
 for(const start of [0,168,491,612,838,1096,1261,1350,1910,2312,2520,4030,4470,4760,5020,5265]){
  const r=start===1910||start===2312?3.02:2.58
  for(const j of [-1,1]){
   for(let k=0;k<=20;k++){
    const u=start+k*4,lo=road(u)
    const ht=n=>1.14+5.75*(1-n*.10)**2
    const h=ht(k),b=j*r*lo.bank
    if(k%2===0){
     const thick=k===0||k===20
     bracket(u,r*j,(h-.86)*.5+b,scl(thick?.28:.052,h+.86,thick?.29:.05))
     bracket(u,j*(r+1.34)*.5,b-.72,scl(r-.92,.19,.26))
     if(thick){
      strap(u,j*r,h+b-.23,scl(.44,.95,.44))
      lantern(u,j*r,h+b+.31,scl(.19,.39,.19))
     }
    }
    if(k===20)continue
    let a=strand(u,j,h,r),d=strand(u+4,j,ht(k+1),r),m=a.clone().lerp(d,.5),p=road(u+2)
    chain(u+2,j*r,m.y-p.y,scl(1,d.distanceTo(a),1),0xffe0b1,0,Math.atan2(-4,d.y-a.y),-Math.atan2(d.x-a.x,Math.hypot(4,d.y-a.y)))
   }
  }
 }
 const track=loft(scene,maps)
 let key=-Infinity
 return s=>{
  const next=floor(s/12)
  if(next===key)return
  key=next
  for(const update of updates)update(next*12)
  track(s)
 }
}
// Faulted, wind-cut canyon formations with a dark lower stratum.
function makeMesa(type){
 const p=[],ix=[],c=[],uv=[],n=18,m=19
 for(let i=0;i<=m;i++){
  const a=i/m
  for(let j=0;j<=n;j++){
   const u=j/n,b=TAU*u,k=j%n
   const ledge=.06*sin(i*1.9)+.043*cos(i*3.1+b*2)
   const r=(i===m?.04:i===m-1?.66:1)*(1.13-.38*a+.15*sin(5*b)+.19*cos(3*b+.4)+ledge+.1*jig(k*16.1+i)+type*.048*cos(7*b))*(type?1.3-.77*a:1)
   const y=a+.028*sin(b*2+type)*a+.03*jig(k+13*i)*a
   p.push(r*cos(b)+.13*sin(a*9+type),y,r*sin(b))
   uv.push(u*3,y*3.5)
   const shade=(.38+.67*step(.14,.99,a))*(.87+ledge+.17*jig(i*k))
   c.push(shade,shade*.98,shade)
   if(i<m&&j<n){
    const q=i*(n+1)+j
    ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)
   }
  }
 }
 const g=model(p,c,uv,ix);g.userData.cliff=true;return g
}
function model(p,c,uv,ix){
 const g=new T.BufferGeometry()
 for(const [name,list,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(list,n))
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
 return g
}

// Smooth ribbons are continuous between 120 m sections, with individual hard normals
// at the rail head, web and foot. A second loft makes the inside of the tunnel.
function loft(scene,maps){
 const mat=new T.MeshPhongMaterial({vertexColors:true,map:maps.rail,side:T.DoubleSide,specular:0xffe4bf,shininess:31})
 const brass=new T.MeshLambertMaterial({vertexColors:true,map:maps.metal,side:T.DoubleSide})
 const metalFace=new T.MeshLambertMaterial({vertexColors:true,map:maps.steel,side:T.DoubleSide})
 const spans=[]
 function strip(s,profiles,material,n=60,tile=5){
  const p=[],c=[],uv=[],ix=[]
  for(let i=0;i<=n;i++){
   const at=s+120*i/n,frame=rail(at)
   for(const [a,b,h,g,col,u=0,v=1] of profiles){
    const k=p.length/3
    const A=railPoint(frame,a,h),B=railPoint(frame,b,g)
    p.push(A.x,A.y,A.z,B.x,B.y,B.z)
    const shade=(.88+.10*sin(at*.48)+.12*jig(at))*(.84+.16*sin(.148*at))
    const {r,b:db,g:dg}=col
    for(let j=0;j<2;j++)c.push(r*shade,dg*shade,db*shade)
    uv.push(u,frame.arc/tile,v,frame.arc/tile)
    if(i<n&&!inGap(at+60/n)){
     const z=k+profiles.length*2
     ix.push(k,k+1,z,z,k+1,z+1)
    }
   }
  }
  const mesh=new T.Mesh(model(p,c,uv,ix),material)
  scene.add(mesh);mesh.receiveShadow=true;mesh.visible=false
  spans.push({s,mesh})
 }
 const rails=[],dark=rgb(0x947761),bright=rgb(0xeeffff).multiplyScalar(2.4),lip=rgb(0xffdaaa)
 const ties=[]
 for(let j of [-1,1]){
  const x=1.32*j,l=x-.1,r=x+.1
  rails.push([l,r,0,0,bright],[l-.02,l,-.032,0,lip],[r,r+.02,0,-.032,lip],[l-.02,l,-.17,-.032,dark],[r,r+.02,-.032,-.17,dark],[l-.06,r+.06,-.17,-.17,lip])
  ties.push([x-.16,x-.16,-.45,-.91,dark],[x+.16,x+.16,-.91,-.45,dark],[x-.16,x+.16,-.49,-.49,dark],[x-.22,x+.22,-.85,-.85,dark])
 }
 const barrel=[]
 for(let i=0;i<22;i++){
  const a=TAU*i/22,b=TAU*(i+1)/22,R=i%2?11.62:11.70
  barrel.push([R*cos(a),R*cos(b),2.5+R*sin(a),2.5+R*sin(b),rgb(i%2?0xad998b:0xd0a37e),i/4,(i+1)/4])
 }
 for(let s=-120;s<5680;s+=120){
  const shaped=s>=1920&&s<2400
  strip(s,rails,mat,shaped?166:64,4);strip(s,ties,metalFace,shaped?110:32,8)
  if(s>=2640&&s<4080)strip(s,barrel,brass,32,16)
 }
 return s=>{for(const e of spans)e.mesh.visible=e.s<s+236&&e.s>s-158}
}
