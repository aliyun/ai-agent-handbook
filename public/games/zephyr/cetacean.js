// Cloud whale. The shoulder is the origin and the animal swims down local -Z.
// All detail, from the lip grooves to the city, travels in the same rigid frame.
const {sin,cos,PI,abs,min,max,sqrt,exp,pow}=Math,turn=PI*2
function rise(a,b,x){let t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function curve(path,x){
 let j=1
 while(j<path.length-1&&x>path[j][0])j++
 const b=path[j-1],c=path[j],a=path[max(0,j-2)],d=path[min(path.length-1,j+1)]
 const h=c[0]-b[0],t=max(0,min(1,(x-b[0])/h)),r=t*(1-t),w=t*t*(3-2*t)
 return c.map((v,i)=>b[i]+w*(v-b[i])+r*h*((1-t)*(v-a[i])/(c[0]-a[0])-t*(d[i]-b[i])/(d[0]-b[0])))
}
const shape=[[-28,0,0,-.24,0],[-27,3.7,1.58,-.25,.21],[-25,6.3,3.4,.1,.32],
 [-20,8.6,5.6,.68,.36],[-12,10.3,8.4,1.1,-1.41],[-6,11.65,10.2,1.23,-2.53],
 [0,12.43,11.52,1.29,-3.34],[9,12.9,12.6,1.14,-1.25],[18,12.19,12.34,.75,0],
 [28,10.7,10.5,.09,0],[36,8.6,8.9,0,0],[44,6.2,6.55,-.5,0],[52,4,4.55,-.9,0],
 [59,2.8,3,-.8,0],[66,2.37,1.73,.5,0],[69,1.2,.98,1,0],[71,0,0,1,0]]
function surface(z,a,extension=0){
 const [,rx,ry,y,bias]=curve(shape,z),c=cos(a),s=sin(a)
 const throat=rise(18,-9,z)*rise(-.025,-.19,c)*rise(-27.9,-21,z)
 const furrow=throat*(.5+.5*cos(a*54-.18*z))**3
 const lip=rise(-.075,0,-abs(c))*rise(.54,-2,z)
 const r=extension-.24*furrow-.38*lip+.072*sin(a*17+z*.17)*rise(46,28,z)*rise(-28,-20,z)
 return [s*(rx+r),y+c*(ry+r)+s*s*bias,z]
}
function batch(T,root){
 let xyz=[],uv=[],rgb=[],idx=[],col=new T.Color()
 function point(x,y,z,c,u=.5,v=.5){
  xyz.push(x,y,z);uv.push(u,v);col.set(c);rgb.push(col.r,col.g,col.b)
 }
 function grid(n,m,vertex,flip=false){
  const i0=xyz.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   point(...vertex(i/n,j/m,i,j))
   if(i<n&&j<m){
    const k=i0+j*(n+1)+i,b=k+n+1
    if(flip)idx.push(k,b,k+1,b,b+1,k+1)
    else idx.push(k,k+1,b,b,k+1,b+1)
   }
  }
 }
 function bulb(x,y,z,rx,ry,rz,c,N=8){
  grid(N,N/2,(u,v)=>{
   const a=u*turn,r=sin(v*PI)
   return [x+rx*cos(a)*r,y-ry*cos(v*PI),z+rz*sin(a)*r,c,u,v]
  },true)
 }
 function cable(path,r,c,n=16,sides=6){
  const V=(p)=>new T.Vector3(...p)
  const up=new T.Vector3(0,1,0)
  let x,y,p
  grid(sides,n,(u,v,i)=>{
   if(!i){
    p=V(path(v))
    const tangent=V(path(v+.001)).sub(V(path(v-.001))).normalize()
    x=new T.Vector3().crossVectors(abs(tangent.y)>.95?new T.Vector3(1,0,0):up,tangent).normalize()
    y=new T.Vector3().crossVectors(tangent,x)
   }
   const w=typeof r==='function'?r(v):r
   const q=p.clone().addScaledVector(x,w*cos(u*turn)).addScaledVector(y,w*sin(u*turn))
   return [q.x,q.y,q.z,c,u,v*6]
  })
 }
 function seal(material){
  const g=new T.BufferGeometry()
  for(const [name,p,k] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(p,k))
  g.setIndex(idx);g.computeVertexNormals()
  const mesh=new T.Mesh(g,material);mesh.frustumCulled=false
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  return g
 }
 return {grid,bulb,cable,seal}
}
// The paired pectorals carry their own joint, then lag progressively at their
// tips. A second wave travels down the peduncle into both lobes of the fluke.
function swim(T,g,wing){
 const P=g.attributes.position,N=g.attributes.normal
 const a=P.array.slice(),normal=N.array.slice(),indices=[],params=[]
 P.setUsage(T.DynamicDrawUsage);N.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<a.length;i+=3){
  const x=abs(a[i]),z=a[i+2]
  const weight=wing?max(0,x-9):max(0,z-24)
  if(!weight)continue
  const angle=wing?-.042*x-.018*z:-.057*z-.033*x
  const w=wing?.31*weight:.0061*weight*weight
  indices.push(i)
  params.push(w*sin(angle),w*cos(angle),wing?.31:.0122*weight)
 }
 const attr=new Float32Array(params)
 return phase=>{
  const s=sin(phase),c=cos(phase)
  for(let j=0;j<indices.length;j++){
   const i=indices[j],k=j*3
   const dy=attr[k]*c+attr[k+1]*s,perp=attr[k+1]*c-attr[k]*s
   const slope=dy*attr[k+2]/(sqrt(attr[k]**2+attr[k+1]**2)+1e-4)
   const side=a[i]>0?1:-1
   P.array[i+1]=a[i+1]+dy
   const x=wing?slope-.042*perp:-.033*perp,z=wing?-.018*perp:slope-.057*perp
   N.array[i]=normal[i]-side*x*normal[i+1];N.array[i+2]=normal[i+2]-z*normal[i+1]
  }
  P.needsUpdate=N.needsUpdate=true
 }
}
function animal(T,root,maps){
 const hide=batch(T,root),trim=batch(T,root),wings=batch(T,root),light=batch(T,root)
 const slate=0x243746,deep=0x122337,ice=0xd7e9de,bright=0xffcc71
 const color=new T.Color(),ink=new T.Color(0x19354f),pale=new T.Color(0xe8ead9)
 let seed=9137
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 // More ribs at the snout. The pleating is sculpted into the underside itself.
 hide.grid(176,111,(u,v)=>{
  const z=-28+99*v**1.41,a=(u-.5)*turn,c=cos(a)
  const jaw=rise(4,-3,z),b=rise(-.045-.16*(1-jaw),-.25-.51*(1-jaw),c+.072*sin(7*a+z*.36)+.028*sin(27*a-z*.45))
  const ventral=b*rise(68,27,z)
  const furrow=rise(18,-9,z)*rise(-.025,-.19,c)*(.5+.5*cos(a*54-.18*z))**3
  const lit=.9+.086*sin(2.8*a+.1*z)+.03*cos(a*15+z*.77)
  color.copy(ink).lerp(pale,ventral).multiplyScalar(lit-.38*furrow).multiplyScalar(1.75)
  if(abs(c)<.024&&jaw>.29)color.set(0x0a1722)
  else if(abs(c)<.052&&c<0&&jaw>.5)color.set(0xe4ddc7)
  return [...surface(z,a),color,4*u,z*.052]
 },true)
 // Scalloped tail edges and the swept-back dorsal sickle.
 for(const sign of [-1,1]){
  hide.grid(24,37,(u,v)=>{
   const a=u*turn,r=sin(PI*v),k=1-v**2
   const w=6.3*sqrt(k)*(1+.34*sin(PI*v))+.27*cos(v*113)*r
   const z=66+15*v**1.55+cos(a)*w-2*rise(.16,0,v)*cos(a)
   return [sign*v*23.7,1.07+sin(a)*1.44*k+2.4*v*v-.53*r,z,sin(a)<-.15?(v>.84?ice:0xb5bbc2):0x315275,v,z*.065]
  },sign<0)
  wings.grid(26,48,(u,v)=>{
   const a=u*turn,r=sin(PI*v),w=sqrt(max(0,1-v**2))*(4.55-1.27*v+.59*cos(v*9.8))
   const edge=cos(a)<0?.46*cos(58*v)*r:0
   const x=9.5+28.4*v+1.63*sin(4*v)
   const z=8+v*21.8+v*v*4+w*cos(a)+edge
   const y=-2.65+2.06*sqrt(1-v)*sin(a)-3.72*r+4.19*v*v-.23*cos(a*2)
   const flash=v+.24*sin(a*2+v*7)-.17*cos(a)-.1*sin(65*v)
   return [sign*x,y,z,sin(a)<-.08||flash>.27?0xf2e9d0:0x1b3955,v*1.9,cos(a)*.45+v*.66]
  },sign<0)
  for(let j=0;j<22;j++){
   const v=.24+.72*random(),x=9.5+28.4*v+1.63*sin(4*v),z=8+v*21.8+v*v*4
   const y=-2.65+2.06*sqrt(1-v)-3.72*sin(PI*v)+4.19*v*v+.21
   wings.bulb(sign*x,y,z,.25,.075,.28,slate,6)
  }
 }
 hide.grid(16,10,(u,v)=>{
  const r=1-v,a=u*turn
  return [1.38*r*sin(a),7.56+6.21*v,35.8+7.8*v*v+cos(a)*5*r**1.68,0x204869,u,v]
 })
 // Paired arcs of rostral tubercles, and the lower lip's smaller barnacles.
 for(const sign of [-1,1]){
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
   const z=-27+1.83*i+random()*.65,a=sign*(.14+j*.55+.082*sin(i*.9)+random()*.087)
   const [x,y]=surface(z,a),r=.2+.29*random()
   trim.bulb(x,y,z,r,r*.83,r*1.26,slate)
   if(random()>.4)trim.bulb(x+.64*r*sin(a),y+.68*r*cos(a),z,.38*r,.34*r,.47*r,0xb6ac8c,6)
  }
  for(let i=0;i<70;i++){
   const a=sign*(1.67+random()*.31),z=-26+25*random(),[x,y]=surface(z,a,.09),r=.04+.13*random()**2
   trim.bulb(x,y,z,r*.63,r,r*1.35,random()>.68?0x46525e:0xb7b19b,6)
  }
  trim.cable(t=>surface(-27.91+t*27,sign*1.57,.22),t=>.036+.14*sin(t*PI),0x08131e,42,7)
  // Fine scars around the jaw and pale freckles on the mantle.
  for(let i=0;i<210;i++){
   const z=-22+random()*44,a=sign*(.34+random()*1.17),[x,y]=surface(z,a,.04)
   const r=.024+.117*random()**2
   trim.bulb(x,y,z,r*.42,r*.58,r*1.26,random()>.5?0x5d8799:0x89aeb8,4)
  }
  for(let i=0;i<13;i++){
   const z=-17+random()*25,a=sign*(.85+.35*random())
   trim.cable(t=>surface(z+t*2.4,a+.06*t+.006*sin(t*8),.052),t=>.024*sin(t*PI),0xaac2bf,9,3)
  }
  // Recessed orbital folds, wet black cornea and a muted blue iris.
  const x=12.24,ey=-.79
  for(let i=0;i<4;i++){
   const h=1.08+i*.31
   trim.cable(t=>{
    const a=t*turn,c=cos(a),k=sin(a)
    return [sign*(x+.46-.14*i+.12*k+.26*min(0,c)),ey+h*k+.16*c,1.43*h*c]
   },t=>(.17-.026*i)*(1.1+.34*sin(t*turn)),i===0?0x101a24:i===1?0x465867:slate,36,7)
  }
  trim.bulb(sign*x,ey,0,1.04,1.27,1.62,0x081622,24)
  const striae=Array.from({length:80},()=>random())
  light.grid(80,10,(u,r,i)=>{
   const a=u*turn,d=r*.79
   const c=r<.52?0x080d16:r<.57?0x325269:r>.86?0x162634:striae[i%80]>.42?0x365869:0x27424e
   return [sign*(x+1.12-.28*r*r),ey+sin(a)*d,1.17*cos(a)*d,c]
  },sign<0)
  light.bulb(sign*(x+1.12),ey+.28,.32,.068,.135,.25,0xffffea)
  light.bulb(sign*(x+1.08),ey+.15,.6,.06,.054,.067,0xffdda1)
  for(let i=0;i<22;i++){
   const z=2.8+i*.91,a=sign*(1.45-.13*sin(i*.34)),[px,py]=surface(z,a,.094)
   const r=.026+.07*sin(PI*i/22)
   light.bulb(px,py,z,r,r,.15,bright,6)
  }
 }
 const mat=new T.MeshPhongMaterial({map:maps.skin,side:T.DoubleSide,vertexColors:true,specular:0x748690,shininess:33,emissive:0x03060a})
 if(maps.skin)mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb *= vec3(.19) + 1.72 * texture2D(map,vMapUv).rgb + .23 * texture2D(map,vMapUv*3.7).rgb;')
 }
 const tail=swim(T,hide.seal(mat),false),fins=swim(T,wings.seal(mat),true)
 trim.seal(new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x879392,shininess:48}))
 light.seal(new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 return t=>{tail(t*1.47);fins(t*1.19+.6)}
}
function citadel(T,root,maps){
 const stone=batch(T,root),brass=batch(T,root)
 const gold=0xffcc70,bronze=0xb76e2a,wall=0xfff1cc,blue=0x1a666f,shade=0x243c49
 // The whale wears two broad inlaid saddlery straps. Arches bridge the rims.
 for(let z of [3.92,20.3]){
  brass.grid(92,6,(u,v)=>{
   const a=(u-.5)*turn,at=z+(v-.5)*1.63+1.85*cos(a*2)
   return [...surface(at,a,.14),v<.18||v>.83?gold:0x514036,u*27,v]
  },true)
  for(let sign of [-1,1])for(let i=0;i<12;i++){
   const a=sign*(.73+.114*i),[x,y,b]=surface(z+1.85*cos(2*a),a,.24)
   brass.bulb(x,y,b,.139,.16,.156,gold,6)
  }
 }
 function level(batch,x,y,z,r,R,h,c,n=10){
  batch.grid(n,1,(u,v)=>[x+sin(turn*u)*(r+(R-r)*v),y+h*v,z+cos(turn*u)*(r+(R-r)*v),c,u*4,v])
 }
 function tower(x,z,r,h){
  const top=13.2+h
  level(stone,x,9,z,r*1.15,r,h+4.2,wall)
  level(brass,x,top-.26,z,r,r*1.14,.32,bronze)
  level(stone,x,top,z,r*.76,r*.76,r*1.52,shade)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   level(stone,x+r*.94*cos(a),top,z+r*.94*sin(a),r*.082,r*.086,1.55*r,wall,5)
  }
  level(brass,x,top+r*1.53,z,r*1.16,r*1.04,.19*r,gold)
  level(brass,x,top+r*1.71,z,r*1.11,r*.67,.57*r,blue)
  level(brass,x,top+r*2.26,z,r*.68,r*.13,r*1.53,blue)
  level(brass,x,top+r*3.7,z,r*.16,.03,1.67*r,gold,6)
  brass.bulb(x,top+r*4,z,.21*r,.22*r,.21*r,gold)
 }
 level(stone,0,11,13,8.8,10.4,2.27,wall,24)
 level(brass,0,13.18,13,10.52,10.52,.38,bronze,24)
 level(stone,0,13.52,13,10.55,.01,.05,wall,24)
 tower(0,13,3.16,7)
 for(let i=0;i<11;i++){
  const a=turn*i/11,x=7.61*sin(a),z=13+7.61*cos(a)
  tower(x,z,1.29+.34*cos(i*8),2.14+3.52*(i%3===0?1:0)+.94*cos(i*2))
  brass.cable(t=>[x*t,26.7-8*t-2*sin(t*PI),13+(z-13)*t],.032,gold)
 }
 for(let side of [-1,1]){
  brass.cable(t=>[side*(6+5.4*t),18.1-6.8*sin(t*1.65),5.81-.6*t],.098,bronze)
  brass.cable(t=>[side*(6+5.4*t),18.1-6.8*sin(t*1.65),20.6+.44*t],.098,bronze)
 }
 stone.seal(new T.MeshPhongMaterial({vertexColors:true,map:maps.stone,side:T.DoubleSide,specular:0x725642}))
 brass.seal(new T.MeshPhongMaterial({vertexColors:true,map:maps.metal,side:T.DoubleSide,specular:0xffda83,shininess:22,emissive:0x231609}))
}
// Measured in a moving frame aligned with the middle of the ridge. Keyframes
// give shoulder position (right, above, forward) and yaw, pitch, roll in degrees.
const passage=[
 [2420,-172,-54,267,-66,9,7],
 [2560,-131,-13,184,-74,11,1],
 [2690,-66,17,120,-90,8,-8],
 [2800,6,24,99,-101,3,-6],
 [2880,47,21,86,-128,-1,12],
 [2950,61,16,70,-177,-5,17],
 [3020,42,13,74,-246,-2,6],
 [3080,27,15,66,-266,5,7],
 [3130,16,15,58,-278,10,12],
 [3165,9,17,54,-283,12,15],
 [3200,4,20,51,-291,12,17],
 [3250,-4,26,49,-302,11,9],
 [3310,-11,33,54,-321,8,8],
 [3385,-21,36,79,-349,5,7],
 [3460,-18,26,115,-364,-7,-3],
 [3540,0,12,170,-371,-9,-10],
 [3650,22,8,229,-367,0,-6],
 [3770,6,-60,402,-351,-10,1],
 [3860,3,-151,591,-342,-16,4]
]
export function cetacean(T,scene,maps,road){
 const root=new T.Group();root.visible=false;scene.add(root)
 const animate=animal(T,root,maps)
 citadel(T,root,maps)
 const shade={x:0,y:0,z:0,span:43}
 return f=>{
  const s=f.s,t=f.t
  root.visible=s>=2420&&s<3850
  if(!root.visible)return null
  const [,x,y,d,yaw,pitch,roll]=curve(passage,s)
  const here=road(s),ahead=road(s+46),near=rise(3050,3120,s)*rise(3270,3190,s)
  const heading=Math.atan2(ahead.x-here.x,46)*(1-near)*.69
  const drift=1.63-.99*near
  const pitchOffset=(ahead.y-here.y)*.013*min(120,d)
  root.position.set(here.x+x*cos(heading)+d*sin(heading),here.y+1.64+y+pitchOffset+drift*sin(t*1.28),-s+x*sin(heading)-d*cos(heading))
  root.rotation.set(pitch*PI/180+.031*sin(1.47*t),yaw*PI/180-heading,roll*PI/180+.034*cos(.76*t),'YXZ')
  animate(t)
  shade.x=root.position.x;shade.y=root.position.y;shade.z=root.position.z
  return shade
 }
}
