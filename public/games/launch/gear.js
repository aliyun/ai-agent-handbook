// Original expedition kit. Dimensions below are in millimetres. The immutable
// parts of each assembly are welded into material batches before the first frame.
import * as T from '../ridge/three.module.min.js'
import {mergeGeometries} from '../ridge/BufferGeometryUtils.js'
const {sin,cos,abs,PI,min,max}=Math
const V=(...p)=>new T.Vector3(...p)
const pigment=(shade,k)=>new T.Color(shade).multiplyScalar(k)
const palette=[
 null,
 [0x202733,0x36404b,0xed632d,0xd3461a],
 [0x162844,0x314f6d,0xfa5030,0xb12e20],
 [0x393734,0x53514c,0xe4a04a,0xb77026],
 [0xc4541d,0xef7129,0x2a3941,0x15242f],
 [0x182b46,0x344767,0xefba56,0xb88535]
]
// A single linear texture modulates the diffuse finish and produces the
// fine alternating yarns of ripstop. UVs use a fixed pitch across panels.
function weave(id){
 const n=128,data=new Uint8Array(n*n*4)
 let seed=99237
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const grain=seed/4294967296
  const thread=(x&2)===(y&2)?x%2:y%2
  let value=166+thread*33+grain*47-(x%32<2||y%32<2?27:0)
  if(id===3)value-=27*grain+13*sin(x*.147+y*.196)*sin(y*.295)
  data[i++]=value;data[i++]=value;data[i++]=value;data[i++]=255
 }
 const a=new T.DataTexture(data,n,n)
 a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4
 a.magFilter=T.LinearFilter;a.minFilter=T.LinearMipmapLinearFilter
 a.generateMipmaps=true;a.needsUpdate=true
 return a
}
function shop(id,fabric=false){
 const [shell,panel,edge,shadow]=palette[id]
 const pieces=new Map()
 const coat=(color,roughness=.58,metalness=.05,options={})=>new T.MeshStandardMaterial({color,roughness,metalness,...options})
 const tex=fabric?weave(id):null
 const canvas=(c,r=.74)=>coat(c,r,.01,tex?{map:tex,bumpMap:tex,bumpScale:.00045}:{})
 const mat={
  base:canvas(shell),panel:canvas(panel),web:canvas(0x1b2028,.63),binding:canvas(0x323841,.68),
  edge:canvas(edge,.57),shadow:canvas(shadow,.66),light:coat(0xd0ccba,.48),
  seam:coat(pigment(panel,1.75),.8),black:coat(0x090e13,.81),
  rubber:coat(0x191e22,.64),plastic:coat(0x2b343c,.39),alloy:coat(0x7a8284,.33,.54),
  glint:coat(0xd4dce0,.27,.41),bronze:coat(0xa28e66,.37,.36)
 }
 const add=(m,g)=>{
  if(!pieces.has(m))pieces.set(m,[])
  pieces.get(m).push(g)
 }
 // Chamfered shells retain a flat centre and a curved shoulder on each edge.
 function block(m,x,y,z,w,h,d,r=2,rz=0,ry=0,rx=0,bellow=0){
  const k=r>=18?12:r>4?6:3
  const a=w/2,b=h/2,c=d/2
  r=min(r,.99*a,.99*b,.99*c)
  const g=new T.BoxGeometry(w,h,d,k,k,k),p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal
  const clamp=(q,l)=>min(l,max(-l,q))
  const v=V()
  const count=k>=12?3:k>=6?2:1
  const edge0=1-count*2/k
  function blend(t,size){
   if(!r)return t
   const d=abs(t)/size
   return Math.sign(t)*(d>edge0?(size-r)+(d-edge0)*r/(1-edge0):(size-r)*d/edge0)
  }
  for(let i=0;i<p.count;i++){
   let u=p.getX(i),j=p.getY(i),s=p.getZ(i)
   uv.setXY(i,(abs(n.getX(i))>.5?s:u)/58,(abs(n.getY(i))>.5?s:j)/58)
   if(!r)continue
   u=blend(u,a);j=blend(j,b);s=blend(s,c)
   const U=clamp(u,a-r),J=clamp(j,b-r),S=clamp(s,c-r)
   v.set(u-U,j-J,s-S).normalize()
   const xx=u/a,yy=j/b
   const puff=bellow*(1-xx*xx)*(1-yy*yy)
   // The textile is gathered and tucked where sewn panels meet webbing.
   const cloth=fabric&&r>=18
   const fold=cloth?abs(xx)**2*(sin(15*yy+3*xx)+sin(9*yy-7*xx))*1.25:0
   const taper=cloth?1-.046*yy*yy-.05*yy-.014*cos(7*yy):1
   p.setXYZ(i,(U+r*v.x)*taper,J+r*v.y,S+r*v.z+puff+fold)
   n.setXYZ(i,v.x,v.y,v.z)
  }
  if(bellow||fabric&&r>=18)g.computeVertexNormals()
  if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
  add(m,g.translate(x,y,z))
 }
 function tube(m,pts,r=1,steps=0,closed=false){
  const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed)
  const g=new T.TubeGeometry(path,steps||max(4,(pts.length-1)*3),r,r>4?8:5,closed)
  const uv=g.attributes.uv
  const len=path.getLength()
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*len/58,uv.getY(i)*2*PI*r/58)
  add(m,g)
 }
 function disc(m,x,y,z,r,d,side=0){
  const g=new T.CylinderGeometry(r,r,d,r>14?48:12)
  if(side)g.rotateZ(PI/2);else g.rotateX(PI/2)
  add(m,g.translate(x,y,z))
 }
 function surface(m,nu,nv,fn){
  const points=[],uv=[],ind=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const p=fn(i/nu,j/nv)
   points.push(...p);uv.push(i/nu,j/nv)
   if(i<nu&&j<nv){
    const a=j*(nu+1)+i,b=a+nu+1
    ind.push(a,a+1,b,b,a+1,b+1)
   }
  }
  const g=new T.BufferGeometry()
  g.setIndex(ind);g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  add(m,g)
 }
 function finish(){
  const group=new T.Group()
  for(const [m,list] of pieces){
   const g=list.length===1?list[0]:mergeGeometries(list)
   if(!g)throw Error('Incompatible equipment geometry')
   g.scale(.001,.001,.001)
   group.add(new T.Mesh(g,m))
  }
  return group
 }
 return {mat,add,coat,block,tube,disc,surface,finish}
}
export function makeHelmet(id){
 const {mat:m,coat,block,tube,disc,surface,finish}=shop(id)
 const carbon=coat(id===5?0x1c2e45:id===3?0x5f523d:0x252e3a,.3,.20)
 const visor=coat(0x0e1d29,.14,.32)
 const lens=coat(0xf57a37,.25,.04,{emissive:0xff4117,emissiveIntensity:.56})
 // Latitude sections for chin, occiput and crown. Forward is negative Z.
 const profile=[
  [-126,4,4,-21],[-124,57,82,-21],[-115,78,115,-22],[-93,91,132,-15],
  [-67,102,136,-7],[-40,111,136,-3],[-9,116,138,1],[24,118,139,3],
  [48,113,134,5],[65,108,126,5],[90,94,112,5],[110,76,91,6],
  [125,51,64,7],[132,33,40,7],[136,13,18,7],[137,.1,.1,7]
 ]
 function shell(theta,y,offset=0){
  let i=1
  while(y>profile[i][0]&&i<profile.length-1)i++
  const a=profile[i-1],b=profile[i],u=(y-a[0])/(b[0]-a[0])
  const r=k=>a[k]+u*(b[k]-a[k])
  return [sin(theta)*(r(1)+offset),y,cos(theta)*(r(2)+offset)+r(3)]
 }
 const band=(m,y,n,d=1,start=-PI,end=PI,slope=()=>0)=>
  surface(m,64,max(1,Math.ceil(n/4)),(u,v)=>{
   const t=start+(end-start)*u
   return shell(t,y+n*v+slope(t),d)
  })
 surface(carbon,64,48,(u,v)=>shell(2*PI*u-PI,profile[0][0]+263*v))
 band(m.rubber,-122,9,1.6)
 band(m.black,-80,25,2)
 band(m.plastic,-72,13,3)
 band(m.rubber,-44,66,2.5,1.32,4.96)
 band(visor,-39,58,4.1,1.35,4.93)
 band(m.rubber,-17,29,1.35,-1.7,1.7,t=>7*abs(t))
 band(m.edge,-10,9,3,-1.61,1.61,t=>7*abs(t))
 band(m.light,2,1.6,3,-1.58,1.58,t=>7*abs(t))
 for(let s of [-1,1]){
  // Headset, pivot, aluminium visor fastener.
  disc(m.rubber,109*s,-14,0,33,14,1)
  disc(m.plastic,117*s,-14,0,25,6,1)
  disc(m.shadow,120*s,-14,0,21,3,1)
  disc(carbon,122*s,-14,0,15,2.4,1)
  disc(m.alloy,123*s,-14,0,5,2,1)
  // Recessed rear exhausts and subtle longitudinal shell ribs.
  for(let j=0;j<3;j++){
   const x=s*(.42+j*.091)
   const vent=(mat,w,low,high,lift)=>surface(mat,4,6,(u,v)=>{
    const y=low+(high-low)*v
    return shell(x+(u-.5)*w+.003*s*(y-44),y,lift)
   })
   vent(m.plastic,.086,26,62,1.6);vent(m.black,.065,28,60,2.4)
  }
  // Helmet crown profiles and rear diffuser bezels.
  tube(carbon,[26,45,65,82,102,118,127].map(y=>shell(.86*s,y,0)),3.15)
  tube(m.edge,[42,59,73,87,98,108].map(y=>shell(s*1.1,y,1.1)),1.55)
  tube(m.plastic,[52,71,83,98,111,123,130].map(y=>shell(s*.18,y,1)),1.15)
  disc(m.black,s*57,-64,116,4.4,5)
 }
 block(m.plastic,0,-3,139,42,43,11,4)
 block(m.black,0,-3,145,35,25,4,2)
 block(lens,0,0,148,26,4,3,1.5)
 for(let s of [-1,1])block(m.alloy,s*9,-9,147,7,1,1,0)
 // Rail mount is only present on the two flight helmets.
 if(id===1||id===5){
  block(m.black,0,135,-20,43,7,49,3)
  block(m.plastic,0,141,-20,37,6,45,2)
  for(let s of [-1,1])block(m.rubber,s*12,145,-20,6,5,39,2)
 }
 if(id===3){
  block(m.shadow,0,47,-132,89,39,24,8)
  block(m.light,0,47,-146,64,25,8,4)
 }
 return finish()
}
export function makePack(id,patchMap){
 const {mat:m,add,coat,block,tube,disc,surface,finish}=shop(id,true)
 const marine=id===4
 const highlight=coat(id===5?0xd7dbe7:0xbebba8,.52)
 const top=marine?173:184,low=marine?-240:-257
 // Air cells in the flotation vest, padded nylon in the other rigs.
 block(m.rubber,0,-38,28,318,453,66,28)
 block(m.base,0,-38,73,330,top-low,124,46)
 block(m.web,0,-26,112,287,411,45,22)
 // Tow handle with dark reinforcement at the crown.
 tube(m.web,[[-60,166,76],[-45,184,79],[-31,192,81],[31,192,81],[45,184,79],[60,166,76]],9,16)
 tube(m.binding,[[-36,190,82],[-20,192,83],[20,192,83],[36,190,82]],9.4)
 for(const s of [-1,1]){
  // Front-going harness legs disappear naturally around the shoulders.
  tube(m.web,[[s*115,67,89],[s*125,127,72],[s*130,161,40],[s*133,154,0]],17)
  block(m.binding,s*114,140,113,55,72,30,12,s*.11)
  block(m.edge,s*139,-46,88,49,marine?335:346,80,23,-s*.024)
  block(m.shadow,s*145,-38,109,37,302,40,15)
  // Side compression strap, D-ring, retention pull.
  for(const y of [-146,61]){
   block(m.web,s*151,y,81,34,31,117,8)
   block(m.plastic,s*154,y,137,27,34,14,5)
   block(m.black,s*154,y,145,21,21,3,1)
   block(m.binding,s*154,y,147,14,22,2,1)
   for(const j of [-1,1])block(m.alloy,s*154,y+j*10,147,18,1.7,2,.7)
  }
  tube(m.web,[[s*100,-213,112],[s*111,-245,98],[s*131,-256,81],[s*154,-254,37],[s*155,-232,1]],12)
 }
 // Padded yoke, bottom gusset, sloping shoulder trim and centre flap.
 block(m.panel,0,62,125,207,218,49,20,0,0,0,4.3)
 block(m.base,0,-130,118,206,202,56,24,0,0,0,6)
 block(m.web,0,-30,141,188,30,19,7,0,0,0,1.5)
 block(m.binding,0,-30,150,130,13,5,2)
 block(m.binding,0,150,138,139,28,22,10)
 block(m.web,0,149,149,117,13,7,3)
 for(const s of [-1,1]){
  tube(m.shadow,[[s*33,165,149],[s*72,155,152],[s*87,122,153],[s*88,16,153],[s*65,-15,153],[s*12,-16,153]],2.4,26)
  tube(m.edge,[[s*87,-201,132],[s*82,-169,144],[s*73,-114,149],[s*50,-78,149],[s*8,-61,152]],3.3,21)
  tube(m.seam,[[s*78,-201,136],[s*73,-169,148],[s*66,-118,149],[s*42,-81,151],[s*7,-68,153]],.86,18)
  tube(m.web,[[s*79,-51,146],[s*56,-63,148],[s*46,-75,149],[s*43,-106,150]],4.1,14)
  // Continuous webbing ties the top shell to the belt.
  block(m.black,s*110,-28,127,39,380,33,15,-s*.018)
  block(m.web,s*109,-33,142,32,363,10,4,-s*.018)
  for(const q of [-1,1]){
   tube(m.binding,[[s*(109+q*12),129,147],[s*(110+q*12),15,148],[s*(109+q*12),-73,147],[s*(105+q*12),-189,147]],1.12,11)
  }
  block(m.binding,s*108,-70,148,22,108,3,1)
  block(m.plastic,s*109,110,146,44,37,15,4,-s*.075)
  block(m.black,s*109,110,154,36,29,2,.85,-s*.075)
  block(m.web,s*109,111,155,25,29,3,1,-s*.075)
  for(const j of [-1,1])block(m.alloy,s*109,110+j*12,157,37,3,3,1.4,-s*.075)
  block(m.plastic,s*109,103,156,36,5,4,1.1,-s*.075)
  block(m.edge,s*109,79,150,28,14,6,3)
  block(m.shadow,s*109,77,153,25,2,2,.8)
  for(let j=0;j<7;j++)block(m.binding,s*109,50-j*9,149,23,2.5,3,1.2)
  // Quick release buckle and reinforced reflective tab.
  block(m.plastic,s*108,-46,149,41,49,14,5)
  block(m.black,s*108,-43,156,27,34,4,1.5)
  block(m.rubber,s*108,-43,158,21,30,3,1.4)
  for(let j=-1;j<=1;j++)block(m.plastic,s*108+j*5,-42,159,2,21,2,.8)
  block(m.alloy,s*108,-66,156,29,2,3,1)
  block(m.edge,s*108,-146,149,27,50,6,3)
  block(highlight,s*108,-145,152,26,6,2,.9)
  block(highlight,s*108,-153,152,26,2,2,.9)
 }
 // Protective pocket or recessed hook-and-loop utility panel.
 if(marine){
  block(m.shadow,0,-153,147,98,113,15,7)
  for(let i=0;i<5;i++)block(m.binding,0,-114-i*19,155,80,8,7,3.5)
 }else if(id===3){
  block(m.web,0,-158,144,116,107,21,10)
  block(m.edge,0,-130,153,109,24,11,5)
  for(const j of [-1,1])disc(m.alloy,j*35,-130,159,4,2)
 }else{
  block(m.binding,0,-146,146,36,126,14,6)
  block(m.web,0,-146,151,26,111,7,3)
  for(let i=0;i<4;i++)block(i===0?m.edge:m.plastic,0,-104-i*28,154,32,11,9,4)
 }
 // Pull-tab, cord and a small forged fitting, deliberately asymmetric.
 block(m.alloy,70,150,150,8,19,7,3,-.59)
 tube(m.black,[[69,148,153],[62,136,156],[53,119,156],[60,116,156],[72,145,153]],1.6,14)
 block(m.edge,56,117,156,11,13,6,2,-.5)
 for(let j=0;j<3;j++)block(m.black,56,115+2.3*j,159,6,1,1,.4,-.5)
 // Stitch marks follow the tension line of the overlapping panels.
 const thread=coat(pigment(0x827f72,.68),.86)
 function sew(poly,steps,r=.42){
  const p=new T.CatmullRomCurve3(poly.map(a=>V(...a)))
  const verts=[],coord=[],idx=[]
  for(let j=0;j<steps;j++){
   const a=p.getPointAt(j/steps),b=p.getPointAt((j+.58)/steps)
   const t=b.clone().sub(a),nx=t.y*r/t.length(),ny=-t.x*r/t.length(),k=j*4
   for(const c of [a,b])for(const q of [-1,1])verts.push(c.x+q*nx,c.y+q*ny,c.z)
   idx.push(k,k+1,k+2,k+1,k+3,k+2)
   coord.push(0,0,1,0,0,1,1,1)
  }
  const g=new T.BufferGeometry();g.setIndex(idx)
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(coord,2))
  g.computeVertexNormals();add(thread,g)
 }
 for(const s of [-1,1]){
  sew([[s*15,130,152],[s*53,127,153],[s*76,96,152],[s*76,21,152],[s*59,1,152],[s*12,-4,152]],46)
  sew([[s*8,-36,154],[s*60,-36,154],[s*87,-36,153]],15)
  sew([[s*10,-81,153],[s*39,-95,154],[s*65,-143,153],[s*69,-198,149]],28)
 }
 // A thin, separately lit merrowed edge keeps the sewn insignia in relief.
 disc(m.black,0,55,155,44.2,4.6)
 disc(m.binding,0,55,157.7,43.3,2)
 const rim=new T.TorusGeometry(42.15,.91,6,64);rim.translate(0,55,158.85);add(m.seam,rim)
 const ring=Array.from({length:49},(_,i)=>[42.5*cos(i*PI/24),55+42.5*sin(i*PI/24),159.8])
 sew(ring,83,.38)
 if(patchMap){
  const badge=coat(0xffffff,.72,0,{map:patchMap,alphaTest:.32,bumpMap:m.base.map,bumpScale:.00018})
  const g=new T.CircleGeometry(41.5,64)
  add(badge,g.translate(0,55,160))
 }
 return finish()
}
