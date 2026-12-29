// The tram's progress through each mechanism drives the escapement. All motions,
// including the sparks, are deterministic on seek, pause and acceleration.
export function rushforge(T,scene,maps,road,heading){
 const {sin,cos,PI,hypot,max,min}=Math,tau=2*PI
 const smooth=(a,b,t)=>{const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
 const bronze=new T.MeshPhongMaterial({map:maps.metal,vertexColors:true,specular:0xaa6c3d,shininess:24,side:T.DoubleSide})
 const polish=new T.MeshPhongMaterial({vertexColors:true,specular:0xffe3ae,shininess:48,side:T.DoubleSide})
 const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const tint=(hex,k=1)=>new T.Color(hex).multiplyScalar(k).toArray()
 const plate=tint(0xffdfac,1.66),shade=tint(0xa17c5d),iron=tint(0x402c28),blue=tint(0x14474b)
 const gold=tint(0xea9d42),rim=tint(0xffecb4),hot=tint(0xff9e22,1.22),fire=tint(0xffef97,1.65)
 const mount=(parent,label)=>{
  const node=new T.Group()
  node.name=label;parent.add(node);return node
 }
 const rig=mount(scene,'Sun engine traps')
 rig.visible=false
 const jawBase=mount(rig,'Interlocking locks'),swing=mount(rig,'Pendulum'),fall=mount(rig,'Sun seal')
 // One batch per finish on each independently moving piece.
 function batch(parent){
  const bins=[bronze,polish,lamps].map(mat=>({mat,p:[],c:[],uv:[],ix:[]}))
  function face(pts,color,finish){
   const b=bins[finish],i=b.p.length/3
   const [p,q]=pts,x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],L=hypot(x,y,z)||1
   for(let n=0;n<pts.length;n++){
    const a=pts[n],u=a[0]-p[0],v=a[1]-p[1],w=a[2]-p[2],d=(u*x+v*y+w*z)/L
    b.p.push(...a);b.c.push(...color)
    b.uv.push(d/3.3,Math.sqrt(max(0,u*u+v*v+w*w-d*d))/3.3)
    if(n>1)b.ix.push(i,i+n-1,i+n)
   }
  }
  // Convex polygons in the gate plane. Reverse clockwise paths for normals.
  function prism(path,z,depth,col=plate,m=0){
   const a=path.map(([x,y])=>[x,y,z])
   if((a[1][0]-a[0][0])*(a[2][1]-a[0][1])<(a[1][1]-a[0][1])*(a[2][0]-a[0][0]))a.reverse()
   face(a,col,m)
   if(!depth)return
   const b=a.map(([x,y])=>[x,y,z-depth])
   for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length
    face([a[j],b[j],b[k],a[k]],m===0?shade:m===1?gold:col,m)
   }
   face(b.reverse(),col,m)
  }
  function box(x,y,z,w,h,d,c,m=0){
   const u=w/2,v=h/2
   prism([[x-u,y-v],[x+u,y-v],[x+u,y+v],[x-u,y+v]],z,d,c,m)
  }
  function disc(x,y,z,r,c,m=1,d=.08,n=16){
   prism(Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n),y+r*sin(i*tau/n)]),z,d,c,m)
  }
  function sun(x,y,z,r){
   disc(x,y,z,r,iron,1,.29,32)
   disc(x,y,z+.08,r*.96,gold,1,.1,32)
   disc(x,y,z+.15,r*.88,blue,1,.09,32)
   for(let i=0;i<16;i++){
    const a=tau*i/16
    const pt=(l,b=0)=>[x+r*l*cos(a+b),y+r*l*sin(a+b)]
    prism([pt(.46,-.15),pt(.84),pt(.46,.15)],z+.23,.08,i%2?gold:rim,1)
   }
   disc(x,y,z+.28,r*.52,hot,2,.12,32)
   disc(x,y,z+.33,r*.426,iron,1,.08,32)
   disc(x,y,z+.4,r*.24,fire,2,.1,16)
  }
  function finish(){
   for(const b of bins){
    if(!b.p.length)continue
    const g=new T.BufferGeometry()
    for(const [k,a,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
    g.setIndex(b.ix);g.computeVertexNormals();g.computeBoundingSphere()
    parent.add(new T.Mesh(g,b.mat))
   }
  }
  return {prism,box,disc,sun,finish}
 }
 const jaws=[-1,1].map(sign=>{
  const panel=mount(jawBase,'Bronze lock')
  const {box,prism,sun,disc,finish}=batch(panel)
  box(sign*3.45,4.4,.54,6.91,10,2.18,plate)
  for(const dx of [.16,1.02,4.75,5.48]){
   box(dx*sign,4.4,.78,.32,10.14,2.66,iron,1)
   box(dx*sign,4.4,.88,.2,10.03,.17,dx===.16?hot:gold,dx===.16?2:1)
  }
  for(let i=0;i<6;i++){
   const y=.86+i*1.78+(sign===1?.89:0)
   if(y>9.21)break
   box(sign*3.02,y,.75,3.55,1.56,.29,shade)
   box(sign*3.02,y,.825,3.45,1.41,.11,plate)
   box(sign*3.02,y+.65,.91,3.45,.066,.11,gold,1)
   for(const dx of [.62,4.33,5.14])disc(dx*sign,y,.97,.13,rim,1,.16,8)
   box(-sign*.64,y,.5,1.31,1.23,1.9,plate)
   disc(-sign*1.32,y,.57,.69,rim,1,1.9,24)
   disc(-sign*1.32,y,.63,.52,blue,1,.1,24)
   disc(-sign*1.32,y,.69,.24,fire,2,.1,16)
   for(const s of [-1,1])prism([[sign*2.2,y],[sign*3.7,y+s*.49],[sign*3.7,y+s*.26]],.94,.12,rim,1)
  }
  sun(sign*2.55,3.51,1.04,1.36)
  finish();return panel
 })
 const blade=mount(swing,'Swinging sundial')
 blade.position.y=10.6
 {
  const {box,prism,sun,disc,finish}=batch(blade)
  box(0,-3.6,.34,.81,7.9,.86,plate)
  for(const j of [-1,1]){
   box(j*.43,-3.7,.45,.18,7.6,1.03,gold,1)
   box(j*.32,-3.7,.415,.047,7.6,.12,hot,2)
  }
  for(let i=0;i<7;i++){
   const y=-i-.35
   box(0,y,.52,1.06,.19,1.14,iron,1)
   disc(0,y,.64,.115,rim,1,.18,8)
  }
  const y=-7.8
  disc(0,y,.54,2.08,plate,0,1.12,48)
  disc(0,y,.63,2.05,gold,1,.12,48)
  disc(0,y,.72,1.93,rim,1,.12,48)
  disc(0,y,.78,1.82,blue,1,.09,48)
  for(let i=0;i<24;i++){
   const a=tau*i/24
   if(i%3===0){
    const pt=(r,h)=>[r*cos(a+h),y+r*sin(a+h)]
    prism([pt(1.35,-.044),pt(1.35,.044),pt(1.76,.044),pt(1.76,-.044)],.82,.09,gold,1)
   }else disc(1.6*cos(a),y+1.6*sin(a),.83,.06,fire,2,.08,10)
  }
  sun(0,y,.88,1.18);sun(0,0,.8,1.22)
  finish()
 }
 const grille=mount(fall,'Portcullis')
 {
  const {box,prism,sun,disc,finish}=batch(grille)
  for(let i=-7;i<=7;i++){
   const x=i*1.05
   box(x,6.23,.38,.49,9.77,1.05,plate)
   box(x,6.1,.47,.11,9.46,.14,gold,1)
   box(x,1.66,.55,.81,.41,1.27,iron,1)
   box(x,1.67,.61,.83,.12,1.35,hot,2)
   box(x,.97,.38,.66,1.1,.94,plate)
   disc(x,.455,.45,.42,rim,1,1.04,20)
   disc(x,.455,.51,.29,blue,1,.09,16)
   disc(x,.455,.55,.16,hot,2,.07,12)
  }
  for(const y of [2.78,6.76,10.18]){
   box(0,y,.87,16.46,1.49,2.17,plate)
   box(0,y+.66,.99,16.64,.19,2.43,gold,1)
   box(0,y-.66,.99,16.64,.19,2.43,gold,1)
   for(let i=-7;i<=7;i++)disc(i*1.05,y,1.06,.126,rim,1,.24,8)
  }
  for(const j of [-1,1]){
   box(7.96*j,5.77,1.01,.88,10.3,2.46,shade)
   box(7.97*j,5.77,1.15,.21,10.26,.19,hot,2)
   for(let i=0;i<10;i++){
    const x=1.54+i*.56
    prism([[j*x,3.63],[j*(x+.5),3.63],[j*(x+.78),2.23+i*.10],[j*(x+.28),2.14+i*.1]],1.21,.29,i%2?gold:rim,1)
   }
  }
  sun(0,2.88,1.26,1.96)
  finish()
 }
 // A pair of amber pin lights in the guides gives a warning through the tunnel
 // haze. Vertex falloff avoids full-screen postprocessing and extra light passes.
 const guides=mount(rig,'Brake shoes')
 {
  const {box,disc,finish}=batch(guides)
  for(const j of [-1,1]){
   box(j*8.08,2.47,1.28,1.55,15.94,3.71,shade)
   for(const dx of [7.37,8.75])box(j*dx,2.47,1.49,.2,15.9,4.1,gold,1)
   for(let k=0;k<6;k++){
    const y=-2.84+k*2.31
    box(j*8.08,y,1.64,1.72,.53,4.3,plate)
    disc(j*8.08,y,1.89,.32,iron,1,.25)
    disc(j*8.08,y,1.95,.21,fire,2,.08)
   }
  }
  box(0,10.61,.54,17.4,1.04,2.46,plate)
  finish()
 }
 const n=108,geometry=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(n*6),3)
 const colors=[]
 for(let i=0;i<n;i++)colors.push(1,.169,.019,1,.915,.315)
 geometry.setAttribute('position',p);geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const spark=new T.LineSegments(geometry,new T.LineBasicMaterial({vertexColors:true,depthWrite:false,blending:T.AdditiveBlending,transparent:true}))
 spark.frustumCulled=false;rig.add(spark)
 const hash=x=>{const k=sin(57.864*x+.2)*672.17;return k-Math.floor(k)}
 const scatter=Array.from({length:n},(_,i)=>[i%2?1:-1,hash(i),hash(i+132),hash(i*2+11)])
 const halo=new T.BufferGeometry(),hp=[0,0,0],hc=[1,.63,.12,1],ix=[]
 for(let j=0;j<=24;j++){
  hp.push(cos(tau*j/24),sin(tau*j/24),0);hc.push(1,.15,.018,0)
  if(j!==0)ix.push(0,j,j+1)
 }
 halo.setAttribute('position',new T.Float32BufferAttribute(hp,3))
 halo.setAttribute('color',new T.Float32BufferAttribute(hc,4));halo.setIndex(ix)
 const glow=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,fog:false,blending:T.AdditiveBlending})
 const flare=[-1,1].map(()=>{const m=new T.Mesh(halo,glow);rig.add(m);return m})
 const events=[[2840,0],[3050,1],[3550,0],[3790,-1],[3990,2],[5330,3]]
 let active=-1
 return f=>{
  const i=events.findIndex(([s])=>s-f.s<=146&&s-f.s>=-20)
  rig.visible=i!==-1
  if(i<0)return
  const [s,kind]=events[i],d=s-f.s,axe=Math.abs(kind)===1,door=kind>=2
  if(active!==i){
   active=i
   const base=road(s),h=heading(s)
   rig.position.set(base.x,base.y,base.z)
   rig.rotation.set(h.pitch,h.yaw,Math.atan(base.bank),'YXZ')
   jawBase.visible=kind===0;swing.visible=axe;fall.visible=door
   const size=kind===3?1.42:1
   fall.scale.setScalar(size);guides.scale.setScalar(size)
  }
  const u=smooth(111,36,d),impact=smooth(28,14,d)*smooth(-9,1,d)
  const pulse=.5+.5*sin(d*.53)
  lamps.color.setRGB(1,.43+.57*pulse,.48+.52*pulse)
  glow.opacity=smooth(145,98,d)*(.47+.33*pulse+.16*impact)
  spark.material.opacity=Math.min(1,impact+.4*u)
  const gap=5.7-4.25*(smooth(75,45,d)-smooth(22,6,d))
  const angle=kind*sin((18-max(0,d))*PI/41)
  const tip=4.1+(kind===3?11.3:7.6)*(1-smooth(72,-2,d))-4*smooth(-5,-15,d)
  let x=gap,y=3.4,z=1.33
  if(axe){
   blade.rotation.z=angle
   x=sin(angle)*7.8;y=10.6-cos(angle)*7.8;z=1.55
  }else if(door){
   grille.position.y=tip/fall.scale.y;x=3.18*fall.scale.x;y=tip+1.52*fall.scale.y;z=1.65*fall.scale.z
  }else{
   jaws[0].position.x=-gap;jaws[1].position.x=gap
  }
  for(let k=0;k<2;k++){
   const j=k*2-1,m=flare[k]
   m.position.set(axe?x+j*2.07*cos(angle):j*x,axe?y+j*2.07*sin(angle):y,z)
   m.scale.setScalar((1.3+1.4*pulse)*(.65+.35*u))
  }
  for(let k=0;k<n;k++){
   const [j,a,b,c]=scatter[k],t=(a+(146-d)*.049)%1
   const ox=axe?x+j*1.96*cos(angle):j*(door?5.91:gap-.3)
   const oy=axe?y+j*1.96*sin(angle):door?tip+1.6:1.12+b*5.4
   const vx=(axe?Math.sign(kind):j)*(1+b*2.07),vy=c*6.72-2.54,vz=2.14+b*3.7
   for(let l=0;l<2;l++){
    const q=t+l*(1-t)*.115
    p.setXYZ(k*2+l,ox+q*vx,oy+q*vy-4.75*q*q,z+q*vz)
   }
  }
  p.needsUpdate=true
 }
}
