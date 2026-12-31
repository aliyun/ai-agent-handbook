import {shoulders} from './thermal.js'
// The windworks and the brass harbour. All moving parts are driven by chainage,
// so the blades and doors clear the flyer even on chapter jumps and replays.
export function aurelia(T,scene,maps,road){
 const {PI,sin,cos,min,max,abs,sqrt,hypot,floor,atan}=Math, TAU=2*PI
 const both=[-1,1],rnd=k=>{let n=sin(k*176.23+65.17)*41265.49;return n-floor(n)}
 const smooth=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
 const stone=new T.MeshLambertMaterial({map:maps.stone,vertexColors:true,side:T.DoubleSide})
 const brass=new T.MeshPhongMaterial({map:maps.metal,vertexColors:true,side:T.DoubleSide,shininess:31,specular:0xffce7a,emissive:0x130c04})
 const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const materials=[stone,brass,lamps],meshes=[],fixed=[],scratch=new T.Object3D()
 // Textures are already warm. Lift the blue channel for weathered ivory
 // stone, with a colder oxidized copper for the domes and blades.
 const ivory=[0,1.22,2.08,3.56],porcelain=[0,1.62,2.68,4.53],ash=[0,.62,1.13,1.8],shadow=[0,.078,.178,.31]
 const gilt=[1,3.43,3.54,2.19],gold=[1,4.7,5.8,4.75],patina=[1,.22,1.7,3.56],turquoise=[1,.4,2.55,5.8]
 const steel=[1,.29,.5,1.06],smoke=[0,.2,.34,.51],sail=[0,1.12,.105,.11],lit=[2,1,.72,.24],hot=[2,1,.96,.76],glass=[2,.46,.97,1]
 function motif(name,capacity,draw,casts=true){
  const bins=materials.map(()=>({p:[],c:[],uv:[],ix:[]}))
  function face(col,pts,low=.8,high=1.12,size=col[0]?2:4){
   const buf=bins[col[0]],i=buf.p.length/3,[a,b]=pts
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=hypot(x,y,z)||1
   for(let k=0;k<pts.length;k++){
    const v=pts[k],t=k<2?low:high,dx=v[0]-a[0],dy=v[1]-a[1],dz=v[2]-a[2],u=(x*dx+y*dy+z*dz)/len
    buf.p.push(...v);buf.c.push(col[1]*t,col[2]*t,col[3]*t)
    buf.uv.push(u/size+.073*a[0],sqrt(max(0,dx*dx+dy*dy+dz*dz-u*u))/size+.16*a[1])
    if(k>1)buf.ix.push(i,i+k-1,i+k)
   }
  }
  function box(col,x,y,z,w,h,d,top=1,k=.75,l=1.18){
   const level=(Y,t)=>[[x-w*t/2,Y,z+d*t/2],[x+w*t/2,Y,z+d*t/2],[x+w*t/2,Y,z-d*t/2],[x-w*t/2,Y,z-d*t/2]]
   const a=level(y,1),b=level(y+h,top)
   for(let i=0;i<4;i++)face(col,[a[i],a[(i+1)%4],b[(i+1)%4],b[i]],k,l)
   face(col,b,l,l);face(col,a.reverse(),k*.58,k*.58)
  }
  // Profiles revolve about Y. The third entry is the material of the
  // segment below each profile ring. Offset pairs make projecting cornices.
  function revolve(x,y,z,levels,n=12){
   for(let k=1;k<levels.length;k++){
    const [Y,R]=levels[k-1],[H,r,col,lo,hi]=levels[k]
    for(let j=0;j<n;j++){
     const a=TAU*(j-.5)/n,b=a+TAU/n
     const p=(t,h,w)=>[x+w*sin(t),y+h,z+w*cos(t)]
     face(col,[p(a,Y,R),p(b,Y,R),p(b,H,r),p(a,H,r)],lo,hi)
    }
   }
  }
  function arc(col,x,y,z,r,w,a=0,b=TAU,n=24,depth=0){
   const p=(t,R,d)=>[x+cos(t)*R,y+sin(t)*R,z-d]
   for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n
    face(col,[p(u,r,0),p(u,r+w,0),p(v,r+w,0),p(v,r,0)],1.1,1.22)
    if(depth){
     face(col,[p(v,r,0),p(u,r,0),p(u,r,depth),p(v,r,depth)],.89,.38)
     face(col,[p(u,r+w,0),p(v,r+w,0),p(v,r+w,depth),p(u,r+w,depth)],1.1,.64)
    }
   }
  }
  function girder(col,a,b,r,w=r){
   const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
   const ax=abs(v.z)<.9?new T.Vector3(0,0,1):new T.Vector3(1,0,0)
   const u=ax.cross(v).normalize(),t=v.clone().cross(u)
   function ring(pt,R){
    return [u,t,u.clone().negate(),t.clone().negate()].map(o=>[pt[0]+R*o.x,pt[1]+R*o.y,pt[2]+R*o.z])
   }
   const A=ring(a,r),B=ring(b,w)
   for(let i=0;i<4;i++)face(col,[A[i],A[(i+1)%4],B[(i+1)%4],B[i]])
  }
  draw({face,box,revolve,arc,girder})
  const parts=[]
  bins.forEach(({p,c,uv,ix},i)=>{
   if(!p.length)return
   const g=new T.BufferGeometry()
   for(const [type,arr,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(type,new T.Float32BufferAttribute(arr,n))
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
   const o=new T.InstancedMesh(g,materials[i],capacity)
   o.frustumCulled=false;o.visible=false;o.count=0;o.name='Aurelia · '+name
   o.castShadow=casts&&i!==2;o.receiveShadow=casts&&i!==2
   o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(o);parts.push(o);meshes.push(o)
  })
  return m=>{for(const o of parts)o.setMatrixAt(o.count++,m)}
 }
 function pose(x,y,z,size=1,yaw=0,spin=0,stretch=1){
  scratch.position.set(x,y,z);scratch.scale.set(size,size*stretch,size)
  scratch.rotation.set(0,yaw,spin,'YXZ');scratch.updateMatrix()
  return scratch.matrix
 }
 function place(fn,s,x,y,size=1,yaw=0,stretch=1,range=350,back=40){
  const p=road(s)
  fixed.push({fn,s,range,back,m:pose(p.x+x,p.y+y,-s,size,yaw,0,stretch).clone()})
 }
 // Ventilator blades. A slightly warped surface with a rubbed metal leading
 // edge, a recessed spine and a contrasting outer band makes the sweep readable.
 const rotor=motif('turbine',8,({face,arc,box})=>{
  for(let j=0;j<6;j++){
   const phi=TAU*j/6,c=cos(phi),s=sin(phi)
   const sections=[[1.16,0,.38,.03,.3],[3,.06,.69,.25,.58],[9,-.94,1.21,.63,.75],[15.9,-2.03,1.68,.42,.2],[17.42,-2.56,1.55,.17,.14],[18.25,-2.7,1.24,.08,.11]]
   const pt=(i,w)=>{const [r,d,a,z,k]=sections[i],v=d+a*w;return [r*c-v*s,r*s+v*c,z+k*w+.19*(1-w*w)]}
   const ribs=[-1,-.78,.5,.89,1]
   for(let i=1;i<sections.length;i++)for(let k=1;k<ribs.length;k++){
    const a=ribs[k-1],b=ribs[k]
    const col=k===4?gold:k===1?gilt:i===4?gold:i===5?sail:k===2?patina:turquoise
    face(col,[pt(i-1,a),pt(i,a),pt(i,b),pt(i-1,b)],.68,1.41)
   }
   const a=pt(5,-.75),b=pt(5,.8)
   face(lit,[a,b,[b[0]*1.01,b[1]*1.01,b[2]],[a[0]*1.01,a[1]*1.01,a[2]]],1,1)
  }
  arc(steel,0,0,1.56,0,2.45,0,TAU,20,2.6)
  arc(gold,0,0,1.61,1.85,.47)
  arc(lit,0,0,1.64,1.42,.13)
  arc(gilt,0,0,1.85,.01,1.2,0,TAU,16,.36)
  arc(hot,0,0,1.9,.01,.55,0,TAU,12)
  for(let k=0;k<8;k++)box(gold,2.07*cos(TAU*k/8),-.16+2.07*sin(TAU*k/8),1.65,.29,.29,.3)
 })
 const nacelle=motif('nacelle',8,({arc,girder,box,revolve})=>{
  for(const k of both){
   girder(steel,[4.5*k,-.8,0],[19.6*k,-14.9,-.6],.89,.5)
   girder(gilt,[4.8*k,-.45,1.15],[19.7*k,-14.76,.57],.18)
   girder(steel,[0,.6,-1.5],[18.95*k,11.6,-1.5],.37)
   for(let i=0;i<3;i++)girder(steel,[18.95*k,12,-1.5],[k*(30+7*i),38-i*4,-1.5],.13)
   revolve(k*19.65,-33,0,[[0,2.6],[17.7,1.38,ash],[18,1.68,gilt],[19,1.6,steel],[20.2,1.26,gold],[30,1.15,patina],[30.2,1.4,gilt],[31.1,1.32,steel],[31.4,1.02,gold],[45,.48,ivory],[45.5,.83,gold],[47,.08,gilt]],8)
  }
  arc(steel,0,0,.74,18.97,1.16,0,TAU,44,2.4)
  arc(gold,0,0,.85,19,.22,0,TAU,44)
  arc(lit,0,0,.87,19.6,.13,0,TAU,44)
  arc(steel,0,0,1,0,4.91,0,TAU,20,6)
  arc(gilt,0,0,1.12,3.72,1.13)
  for(let j=0;j<24;j++){
   const a=j*TAU/24
   girder(gilt,[18.98*cos(a),18.98*sin(a),.89],[20.54*cos(a),20.54*sin(a),.9],.26)
  }
  box(gilt,0,-4,-1,3,8,4)
 })
 // High skyline. Different silhouettes come from the two crown profiles.
 const needle=motif('spires',70,({revolve,box})=>{
  revolve(0,0,0,[[-48,6.4],[14,4.2,ash,.51,.94],[15,4.85,ivory],[16,4.85,gilt],[22,3.91,ivory],[22.5,4.73,gilt],[23.8,3.55,patina],[29,1.8,turquoise],[39,.07,gold]],8)
  for(const x of [-2.8,0,2.8])box(ivory,x,-6,4.42,.62,21,.95,.73)
  for(const x of [-1.85,0,1.85])box(shadow,x,16.6,4.27,.9,5,.59,.85)
 },false)
 const dome=motif('observatory',24,({revolve,arc,box,girder})=>{
  revolve(0,0,0,[[-35,7.1],[.15,6.9,ash,.5,.77],[.93,7.34,ivory],[1.23,7.44,gilt],[2.18,6.38,ivory],[9.8,6.14,ivory,.93,.62],[10.35,6.9,ash],[10.98,6.95,porcelain],[11.28,7,gilt],[12,5.41,ivory],[17.8,5.4,shadow],[18.1,6.24,porcelain],[18.56,6.5,gold],[20.2,6.28,patina],[22.55,5.4,turquoise],[24.35,3.13,turquoise],[25.15,1.06,gilt],[26.25,.65,gold],[30.2,.03,gilt]],14)
  for(let i=0;i<14;i++){
   const t=TAU*i/14,c=cos(t),s=sin(t)
   const a=(R,y)=>[R*c,y,R*s]
   girder(ivory,a(5.63,11.6),a(5.63,18.1),.49,.37)
   girder(gold,a(6.53,18.7),a(5.58,22.6),.132)
   girder(gilt,a(5.58,22.6),a(1.26,25.24),.14,.075)
   if(s<-.66)continue
   girder(ash,a(6.64,1.56),a(6.4,10.34),.42,.25)
   const b=t+.23
   girder(lit,[5.32*cos(b),12.8,5.32*sin(b)],[5.31*cos(b),16.55,5.31*sin(b)],.31)
  }
  for(let j=-1;j<=1;j++){
   const a=j*.74,c=cos(a),s=sin(a)
   const p=(x,y,z)=>[c*x+s*z,y,-s*x+c*z]
   const tile=(col,x1,x2,y1,y2,z)=>girder(col,p(x1,y1,z),p(x2,y2,z),.65)
   tile(shadow,0,2,0,7.77,6.36)
   for(const d of both)girder(ash,p(d*.86,2,6.46),p(d*.86,7.82,6.46),.25)
   girder(lit,p(0,3.3,7),p(0,7,7),.095)
  }
  arc(gold,0,7.82,6.68,.75,.3,0,PI,10,.4)
  for(const x of both)box(gilt,x*6.2,10.84,2.85,.71,2.62,.68,.06)
 })
 // Stacked bronze and limestone piers. The arch liners are made of
 // individual voussoirs, with copper seams between the stones.
 const bridge=motif('sky arcade',10,({box,arc,girder,revolve})=>{
  for(const j of both){
   const x=j*10.5
   box(ash,x,-31,0,6.67,36,5.8,.87)
   box(ivory,x,4.97,0,5.92,12.85,5.38,.88)
   for(const d of both){
    const u=x+d*2.28
    box(porcelain,u,-4,2.73,.74,18.72,.83,.83)
    for(const y of [1.1,4.29,5.36,13.82])box(gilt,u,y,2.74,1.06,.26,1.09)
   }
   box(shadow,x,6,2.6,2.66,7.6,.61,.94)
   box(patina,x,6.23,2.87,2.26,7.23,.35)
   box(gold,x,6.5,3.11,.13,6.46,.24)
   arc(gilt,x,9.58,3.22,.83,.19,0,TAU,14,.29)
   arc(lit,x,9.58,3.24,.04,.57,0,TAU,14)
   for(const [y,w,h,col] of [[.6,7,.61,ivory],[1.21,6.87,.24,gilt],[4.55,6.62,.62,porcelain],[5.16,6.88,.34,gilt],[14.18,6.5,.59,ash],[14.78,7,.52,ivory],[15.3,7.16,.33,gilt]]){
    box(col,x,y,0,w,h,w*.92)
   }
   revolve(x,16,0,[[0,3.91],[1.78,3.65,ivory],[2.18,3.97,gilt],[5.16,1.91,turquoise],[10.63,.49,patina],[12,.47,gold],[14.64,.03,gilt]],8)
   for(const z of both)girder(gilt,[x,18,z*2.75],[x,26.9,z*.24],.11)
  }
  for(let k=0;k<17;k++)arc(k===8?gilt:ivory,0,5,2.42,7.26,1.94,k*PI/17+.002,(k+1)*PI/17-.002,1,4.8)
  for(const [r,w,c] of [[7.16,.27,gilt],[7.67,.11,gold],[8.83,.17,gilt],[9,.32,porcelain]])arc(c,0,5,2.56,r,w,0,PI,24,.19)
  for(let i=0;i<9;i++){
   const a=(i+.5)*PI/9
   girder(gold,[7.72*cos(a),5+7.72*sin(a),2.55],[8.74*cos(a),5+8.74*sin(a),2.66],.17,.1)
  }
  box(ash,0,13.75,0,17,.9,4.92)
  box(porcelain,0,14.66,0,17,.62,5.52)
  box(gilt,0,15.28,0,17,.26,5.68)
  for(let i=-5;i<=5;i++)box(ivory,i*1.31,15.54,1.99,.55,1.96,.62,.71)
  box(gilt,0,17.5,1.99,16,.23,.81)
  for(const k of both)girder(gilt,[k*1.46,13.95,2.39],[k*7.64,9.73,2.58],.32)
  arc(steel,0,13.93,3,.001,2.25,0,TAU,20,.69)
  arc(gold,0,13.93,3.04,1.78,.32,0,TAU,20,.18)
  arc(lit,0,13.93,3.08,1.29,.16,0,TAU,20)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   girder(gilt,[.32*cos(a),13.93+.32*sin(a),3.05],[1.17*cos(a),13.93+1.17*sin(a),3.14],.19,.043)
  }
 })
 const door=motif('vanes of the lock',4,({box,girder,arc})=>{
  box(steel,0,-3,0,6,16,.98)
  box(patina,0,-1,.45,5.67,13.39,.43)
  for(const j of both){
   for(const x of [2.7,1.99])box(gilt,x*j,-1.47,.78,x>2?.32:.13,14,.47)
   box(hot,2.98*j,-.92,.5,.09,12.92,.13)
   for(const h of [1.2,8.8])girder(gilt,[j*1.9,h,.84],[0,h+2.4,.82],.24)
  }
  for(const y of [0,.76,10.86,11.55])box(gilt,0,y,.82,6,.29,.41)
  arc(steel,0,5.97,1.15,0,2.48,0,TAU,22,.24)
  arc(gilt,0,5.97,1.21,2.27,.27,0,TAU,22,.28)
  arc(lit,0,5.97,1.23,1.87,.075)
  for(let i=0;i<16;i++){
   const a=TAU*i/16
   girder(gold,[.33*cos(a),5.97+.33*sin(a),1.28],[1.57*cos(a),5.97+1.57*sin(a),1.26],.24,.018)
  }
  arc(hot,0,5.97,1.33,.001,.52,0,TAU,16)
 })
 const light=motif('harbour beacons',32,({revolve,arc,girder})=>{
  revolve(0,0,0,[[-23,1.18],[.17,.51,smoke],[.4,.62,ivory],[.61,.57,gilt],[.89,.38,ash],[1.54,.28,ivory],[1.64,.38,gilt],[2.53,.18,steel],[2.75,.39,gold],[3.37,.26,lit],[3.72,.055,gilt]],6)
  arc(gold,0,3.08,0,.55,.07,0,TAU,12,.1)
  for(const j of both)girder(steel,[0,2.05,0],[.56*j,3.04,0],.084,.04)
 },false)
 const banner=motif('pennants',16,({face,girder})=>{
  girder(gilt,[-1.5,0,0],[1.5,0,0],.101)
  for(let j=0;j<8;j++){
   const point=(i,w)=>[1.25*w+.061*i,-i*.87+.83*abs(w)*max(0,i-7),.32*sin(i*1.7+w)+.24*cos(w*5+i*.55)+.25*i]
   const cuts=[-1,-.87,.87,1]
   for(let n=0;n<3;n++){
    const a=cuts[n],b=cuts[n+1]
    face(n===1&&j<7?sail:gilt,[point(j,a),point(j,b),point(j+1,b),point(j+1,a)],1.18,.83)
   }
  }
  for(const d of both){
   girder(gold,[.22,-1.39,1.31],[.94*d+.22,-3.45,1.5],.078)
   girder(gold,[.94*d+.22,-3.45,1.5],[.32,-5.13,1.79],.078)
  }
  girder(gold,[.22,-2,1.31],[.34,-4.54,1.75],.31,.045)
 },false)
 const crown=motif('heliostat',3,({arc,girder,face})=>{
  const pt=(r,a,z=0)=>[r*cos(a),r*sin(a),z]
  arc(gilt,0,0,0,8.16,1.02,0,TAU,48,.81)
  arc(lit,0,0,.06,8.44,.26,0,TAU,48)
  arc(gold,0,0,.02,7.73,.19,0,TAU,48,.41)
  arc(gold,0,0,.02,10,.27,0,TAU,48,.51)
  for(let k=0;k<24;k++){
   const a=k*TAU/24,r=k%3===0?14.7:11.75
   girder(gold,pt(7.72,a,.11),pt(10.52,a,.19),.31,.23)
   for(const d of both)face(d>0?gold:gilt,[pt(10.14,a-d*.068),pt(10.14,a,.39),pt(r,a,.12)],.71,1.48)
   if(k%3===0)arc(hot,9.58*cos(a),9.58*sin(a),.75,0,.42,0,TAU,9)
  }
 })
 const glow=motif('ignition',1,({arc})=>{
  for(let i=0;i<4;i++)arc(i%2?lit:hot,0,0,.12,7.54+i*.57,.12,0,TAU,48)
 },false)
 // Smaller remote windmills flank the two central blade chambers.
 const fans=[[1510,-27,15,.72],[1590,32,13,.93],[1680,0,26.7,1],[1780,-32,18,1.18],[1880,36,9,1.24],[1970,-31,12,.95],[2120,0,26.7,1],[2250,36,13,1.1],[2340,-35,15,1]]
 for(const [s,x,y,size] of fans){
  place(nacelle,s,x,y,size,0,1,335)
  if(!x)for(const j of both){
   place(needle,s+1,j*21,-12,1.19,0,1.13)
   place(banner,s-6,j*21.4,9)
  }
 }
 // The observatory crowns the high islands, well above the storm layer.
 for(const [x,y,z,w,h] of shoulders.slice(0,5)){
  const k=.97*w/48
  place(needle,z,x-road(z).x,y-road(z).y-14,k,.7,1.09,325,160)
  place(dome,z+3,x-road(z+3).x+Math.sign(x)*8,y-road(z+3).y-12,.86*k,.28,.9,325,160)
 }
 // Observatory district. Buildings step away from the track so their
 // silhouette is legible against the cloud deck on both sides of a curve.
 for(let i=0;i<50;i++){
  const s=4030+i*31.7
  for(const j of both){
   const z=s+13*j+7*rnd(i*23+j),k=10*i+j
   if(i>1)place(needle,z,j*(31+18*rnd(k)),-15-rnd(k+1)*5,.84+1.04*rnd(k+3),rnd(k+4)*1.8,1.09+.41*rnd(k+5),375,80)
   if((i+j)%3===0||s>5330)continue
   const size=.82+.61*rnd(k+6)
   if(abs(z-4330)<20||abs(z-4910)<20)continue
   if(i%3===0||i%4===1)place(dome,z,j*(9.4+size*7.6),-7,size,-j*(.51+.56*rnd(k+7)),.91+.45*rnd(k),265)
   else place(needle,z,j*(8+size*7.45),-6,size,-j*.62,.95+.31*rnd(k),290)
  }
 }
 for(const s of [4000,4182,4330,4480,4610,4760,4910,5020,5100,5180]){
  place(bridge,s,0,0,1,0,1,300,18)
  for(const j of both)place(banner,s-4,10.5*j,13.8,1,0,1,155,12)
 }
 for(let s=3980;s<5450;s+=38.7){
  if([4330,4910,5370].some(x=>abs(s-x)<5.7))continue
  for(const j of both)place(light,s,j*(road(s).width+1.7),-1.37,1,0,1,126,9)
 }
 for(const j of both){
  place(dome,5370,j*20,0,1.43,-j*.54,1.14,364)
  place(needle,5340,j*14,0,1.09,0,1.22,380)
 }
 let last=-Infinity,near=[]
 return f=>{
  const s=f.s
  if(s<1150||s>2690&&s<3580){
   for(const o of meshes)o.visible=false
   return
  }
  for(const o of meshes)o.count=0
  if(abs(last-s)>6){
   near=fixed.filter(e=>e.s-s<e.range&&s-e.s<e.back)
   last=s
  }
  for(const e of near)e.fn(e.m)
  for(const [z,x,y,size] of fans){
   if(z-s>341||s-z>40)continue
   const p=road(z),theta=-PI/2+.138+(z===2120||x<0?-1:1)*(s-z)*.078/size
   rotor(pose(p.x+x,p.y+y,-z+2.21*size,size,0,theta))
  }
  for(const z of [4330,4910]){
   if(z-s>277||s-z>11)continue
   const p=road(z),d=s-z
   // The two halves slam together, then rebound into their guideways.
   const k=smooth(-112,-59,d)*(1-smooth(-47,-13,d)),after=smooth(2,10,d)
   const half=6.78-6.68*k-6.58*after-.31*Math.exp(-abs(d+13)*.23)*sin((d+13)*.91)
   for(const j of both)door(pose(p.x+j*(half+3),p.y,-z+.68))
  }
  if(s>5010){
   const p=road(5370),d=s-5370,turn=f.t*.37+smooth(-96,-8,d)*1.45
   crown(pose(p.x,p.y+5.74,-5370,1,0,turn))
   crown(pose(p.x,p.y+5.74,-5373.3,1.21,0,-turn*.88))
   crown(pose(p.x,p.y+5.74,-5377.8,1.52,0,turn*.65))
   if(d>-69)glow(pose(p.x,p.y+5.74,-5369.83,1+.23*smooth(-69,-1,d)))
  }
  for(const o of meshes){
   o.visible=o.count>0
   if(o.visible)o.instanceMatrix.needsUpdate=true
  }
 }
}
