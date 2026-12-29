// In the approach direction, X is the station of impact. Triggered motion is
// evaluated from X-s, so seeking, boosting or replaying cannot desync the shot.
export function rockslide(T,scene,maps,road){
 const {abs,sin,cos,pow,max,min,floor,PI}=Math,tau=2*PI
 const clamp=x=>max(0,min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
 const v=new T.Vector3(),unit=new T.Object3D()
 let seed=2193
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const group=new T.Group()
 scene.add(group);group.visible=false
 const material=(map,extra={})=>new T.MeshLambertMaterial({map,...extra})
 const mineral=material(maps.rock,{vertexColors:true})
 const cutstone=material(maps.stone,{vertexColors:true,side:T.DoubleSide})
 const copper=new T.MeshPhongMaterial({map:maps.metal,vertexColors:true,specular:0xd1945c,shininess:18,side:T.DoubleSide})
 function mesh(geo,mat,parent=group){
  const o=new T.Mesh(geo,mat);parent.add(o);o.receiveShadow=true;return o
 }
 function pool(geo,mat,count){
  const o=new T.InstancedMesh(geo,mat,count)
  o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(o);return o
 }
 // The same deterministic deformation is applied to coincident vertices.
 // Planar mapping on each fracture face avoids seams across the poles.
 function shell(n){
  const g=new T.IcosahedronGeometry(1,n)
  const {position:p,uv}=g.attributes
  const color=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const r=1+.11*sin(x*6+z*5)*cos(y*7)+.079*sin(14*x-10*y-7*z)+.055*sin(z*17-4*x*y)
   p.setXYZ(i,clamp(.5+.56*x*r)*1.85-.925,clamp(.51+.56*y*r)*1.77-.88,clamp(.48+.48*z*r)*1.94-.94)
  }
  g.computeVertexNormals()
  for(let i=0;i<p.count;i+=3){
   a.fromBufferAttribute(p,i)
   b.fromBufferAttribute(p,i+1).sub(a)
   c.fromBufferAttribute(p,i+2).sub(a)
   b.cross(c).normalize()
   const ny=abs(b.y)>.66,nx=abs(b.x)>.67
   const light=.7+.28*rnd()+.08*sin(a.y*15)
   for(let k=i;k<i+3;k++){
    v.fromBufferAttribute(p,k)
    uv.setXY(k,(nx?v.z:v.x)*.51+.42,(ny?v.z:v.y)*.49+.5)
    color.push(light,light*.94,light*.91)
   }
  }
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  return g
 }
 const hero=mesh(shell(4),mineral),rocks=pool(shell(1),mineral,132)
 const shaft=new T.Group()
 group.add(shaft)
 // A fluted sanctuary column with stepped rings, lapis accents and a lotus crown.
 function lathe(parent,mat,sides,profiles,fluting=0){
  const pos=[],uv=[],col=[],ix=[]
  for(let k=0;k<profiles.length-1;k++){
   const [low,r1,hue]=profiles[k],[high,r2]=profiles[k+1],shade=new T.Color(hue)
   const base=pos.length/3,metal=mat===copper
   for(let j=0;j<=sides;j++){
    const phi=tau*j/sides,w=1-fluting*(j%2),l=(j%2?.82:1)*(metal?1.72:1)
    for(let i=0;i<2;i++){
     const radius=w*(i?r2:r1),y=i?high:low
     pos.push(radius*sin(phi),y,radius*cos(phi))
     uv.push(3*j/sides,metal?i:y/5)
     const gain=l*(i?1:.79)
     col.push(gain*shade.r,gain*shade.g,gain*shade.b)
    }
    const q=base+j*2
    if(j<sides)ix.push(q,q+2,q+1,q+1,q+2,q+3)
   }
  }
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setIndex(ix);g.computeVertexNormals()
  return mesh(g,mat,parent)
 }
 const sand=0xffe1b8,deep=0x694c44,gold=0xffdc93,blue=0x4eafa9
 const stoneProfile=[[0,2.45,deep],[.3,2.59,sand],[1.7,2.47,sand],[2.2,2.13,sand]]
 const bands=[]
 for(let i=0;i<6;i++){
  const y=2.25+i*3.95,r=2.16-.042*i
  stoneProfile.push([y,r,deep],[y+.12,r-.12,sand],[y+3.79,r-.135,deep],[y+3.94,r-.03,sand])
  if(i===0||i===5)bands.push([y,r+.21,gold],[y+.32,r+.22,blue],[y+.7,r+.15,gold],[y+1.23,r+.14,blue],[y+1.48,r+.09,gold],[y+1.57,r+.11,deep],[y+1.62,1.15,deep])
 }
 stoneProfile.push([26,2.02,sand],[26.75,2.14,blue],[27.5,2.51,sand],[28.6,3.55,sand],[29,3.76,sand],[30.1,3.55,sand],[31.05,3.9,deep],[31.36,3.79,sand],[31.4,0])
 bands.push([26,1.16,deep],[26.03,2.16,gold],[26.32,2.24,blue],[26.59,2.24,gold],[26.75,2.19,deep],[26.76,1.15,deep],
  [28.65,1.15,deep],[28.68,3.85,gold],[28.96,3.96,blue],[29.4,3.95,gold],[30.1,3.9,blue],[30.38,3.91,gold],[30.82,3.95,deep],[30.83,.8])
 lathe(shaft,cutstone,48,stoneProfile,.051)
 lathe(shaft,copper,48,bands,.014)
 const plinths=new T.Group()
 group.add(plinths)
 for(let j of [-1,1]){
  const tower=new T.Group();plinths.add(tower);tower.position.x=j*14
  lathe(tower,cutstone,12,[[-66,5,deep],[-8,3.73,sand],[.1,3.2,deep],[1.7,3.8,sand],[2.4,3.74,sand],[4.2,3.94,sand],[4.24,0]])
  lathe(tower,copper,12,[[1,3.91,gold],[1.5,3.97,blue],[1.75,3.93,gold],[2.65,4.11,deep],[2.8,3.8]])
 }
 const base=lathe(plinths,cutstone,12,[[4,2.8,sand],[5.4,2.7,deep],[6,2.99,blue],[6.34,2.84,deep],[6.45,2.8,sand],[6.45,0]])
 // Soft erosive edges and a sunlit rim keep airborne sand translucent.
 const size=96,data=new Uint8Array(size*size*4)
 const noise=new Float32Array(64*64)
 for(let i=0;i<noise.length;i++)noise[i]=rnd()
 function sample(u,v){
  const x=floor(u),y=floor(v),i=y*64+x,a=ease(u-x),b=ease(v-y)
  return ((1-a)*noise[i]+a*noise[i+1])*(1-b)+((1-a)*noise[i+64]+a*noise[i+65])*b
 }
 for(let i=0;i<size*size;i++){
  const x=i%size/size,y=floor(i/size)/size
  const n=.5*sample(6*x,6*y)+.29*sample(13*x,13*y)+.15*sample(26*x,26*y)+.06*sample(57*x,57*y)
  const r=Math.hypot(x-.5,y-.5)*2
  const alpha=ease((.64+.5*n-r)*2.6)*(.47+.52*n)*ease((1-r)*7)
  const l=min(1,.52+.33*y+.21*n+.094*r)
  data.set([255*l,217*l,177*l,alpha*255],i*4)
 }
 const mask=new T.DataTexture(data,size,size)
 mask.colorSpace=T.SRGBColorSpace;mask.magFilter=T.LinearFilter;mask.minFilter=T.LinearFilter
 mask.needsUpdate=true
 const dust=pool(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mask,transparent:true,depthWrite:false,opacity:.57}),76)
 dust.renderOrder=2
 const vars=Array.from({length:140},()=>Array.from({length:10},rnd))
 const tints=[0xffe3bd,0xd3b397,0xd9ccbb,0xa36e52,0xfff5e1,0xf2ae74].map(n=>new T.Color(n))
 function place(o,x,y,z,rx,ry,rz,w,h,d,tint){
  unit.position.set(x,y,z)
  unit.rotation.set(rx,ry,rz,'YXZ')
  unit.scale.set(w,h,d)
  unit.updateMatrix()
  o.setMatrixAt(o.count,unit.matrix)
  o.setColorAt(o.count++,tint)
 }
 const sites=[
  [345,-1,false],[745,1,true],[1865,1,false],[2480,-1,true],[4430,-1,false]
 ].map(([s,side,column])=>({s,side,column,p:road(s)}))
 let yaw=0
 function puff(x,y,z,width,spin,tint){
  if(width<.12)return
  place(dust,x,y,z,0,yaw,spin,width,width*.81,1,tint)
 }
 function debris(x,y,z,w,i,t){
  if(w<.02)return
  const [a,b,c]=vars[i]
  place(rocks,x,y,z,t*4+a*8,t*3+b*7,t*8+c*4,w*(.72+.46*a),w*(.55+.46*b),w*(.6+.38*c),tints[i%6])
 }
 return f=>{
  const s=f.s
  let e
  for(let k=0;k<sites.length;k++){
   const a=sites[k]
   if(s>=a.s-185&&s<a.s+25){e=a;break}
  }
  group.visible=!!e
  if(!e)return
  const {column,side:j,p}=e,d=e.s-s
  const eye=road(s),front=road(s+6)
  yaw=-Math.atan2(front.x-eye.x,6)
  rocks.count=dust.count=0
  plinths.visible=shaft.visible=column
  hero.visible=!column
  const fall=clamp(1-d/106),after=max(0,-d)/31
  const tip=clamp((140-d)/131)
  const fallAngle=.08+1.49*tip**2.5
  // The impact at the far abutment is followed by a short compression and recoil.
  const settle=max(0,9-d)
  const bounce=.036*sin(settle*.41)*Math.exp(-.108*settle)
  if(column){
   plinths.position.set(p.x,p.y,p.z)
   base.position.x=j*14
   shaft.position.set(p.x+j*14,p.y+6.5,p.z)
   shaft.rotation.z=j*(fallAngle+bounce)
  }else{
   const hx=j*(23-31.8*fall-6.5*after)
   hero.position.set(p.x+hx,p.y+18-13.9*fall**2+3.5*after-5.2*after*after,p.z-.4)
   hero.rotation.set(fall*1.63,2.18*fall,2.67*j*(fall+after*.63))
   hero.scale.set(4.73,4.23,4.62)
  }
  // Staggered precursor slides on the approach. The front moves toward the car
  // as each later fracture lets go. Falling fragments land outside the deck.
  for(let i=0;i<72;i++){
   const [a,b,c,h,k,l,m,n]=vars[i]
   const bank=column&&i%4===0?-j:j
   const duration=46+c*44
   const start=(column?140:159)-95*a
   const t=(start-d)/duration
   if(t<0||t>1.28)continue
   const ds=(column?6:17)-62*(1-a)+11*(b-.5)
   const src=road(e.s+ds)
   const x=src.x+bank*((column?11:15)+6*k-t*(6+5*m))
   const y=src.y+(column?15:19)+12*h-32*t*t
   const z=src.z+2*t*(m-.5)
   const r=(column?.87:1.35)*(.12+2.2*l*l*l)*ease(t*8)
   debris(x,y,z,r,i,t)
   if(i%3===0&&y>src.y-9){
    puff(x+j*1.35,y+2.3,z-.8,(3+5*k)*ease(5*t),a*8+t,tints[i%3])
   }
  }
  // A fan of smaller bodies follows the crossing block. The trail goes over
  // the player rather than through the camera when steering to either edge.
  if(!column){
   for(let i=72;i<96;i++){
    const [a,b,c,h,k,l]=vars[i]
    const t=(106-d-a*17)/(92+30*b)
    if(t<0||t>1.25)continue
    const x=p.x+j*(22+6*c-(29+6*c)*t)
    const y=p.y+15+10*h-11*t*t
    const z=p.z-4-14*k
    debris(x,y,z,(.26+1.31*l*l)*ease(8*t),i,t)
   }
   for(let i=0;i<17;i++){
    const [a,b,c,h,k]=vars[i]
    const t=clamp(fall-a*.35)
    puff(p.x+j*(23.5-30*t+6*(b-.5)),p.y+18-13*t*t+5*(c-.4),p.z-4-7*h,
     (5.4+6.2*k)*ease((154-d)*.021),a*6+fall,tints[i%3])
   }
  }else{
   for(let i=0;i<12;i++){
    const [a,b,c]=vars[i]
    const t=clamp((137-d-a*48)/51)
    puff(p.x+j*(14+5*(b-.5)),p.y+5.3+4*t+2*c,p.z+3.7*(c-.5),
     (3.3+5*c)*ease(3*t),a*7+t,tints[i%3])
   }
  }
  // Brittle pieces and lit dust burst from the opposite parapet as the mass
  // clears the line. First a spray of stone, then a billowing wake.
  const crash=column?11:7
  for(let i=96;i<132;i++){
   const [a,b,c,h,k,l]=vars[i]
   const t=(crash-d-9*a)/29
   if(t<0)continue
   const x=p.x-j*((column?13:8)+2*(b-.5)-t*(2+8*c))
   const y=p.y+(column?4.3:1.2)+(1+9*h)*t-5*t*t
   const z=p.z+t*(k*13-10)
   debris(x,y,z,.13+.67*l*l,i,t)
  }
  for(let i=17;i<46;i++){
   const [a,b,c,h,k]=vars[i]
   const t=(crash+7-d-10*a)/27
   if(t<0)continue
   const x=p.x-j*((column?12:8)-4.6*t+6*(b-.5))
   const y=p.y+(column?4:1)+5*t*c+3*(h-.6)
   puff(x,y,p.z-1-8*k,(5+7*h)*ease(t*2.1),a*6+t,tints[i%3])
  }
  dust.material.opacity=.52*ease((d+25)/19)
  for(const m of [rocks,dust]){
   m.visible=!!m.count
   if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
}
