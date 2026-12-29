// The drowned fleet. All moving threats are tied to metres along the current,
// so a boost changes timing without leaving iron or timbers in the pilot's path.
const {PI,sin,cos,hypot,abs,min,max,sqrt,floor,atan2}=Math
const tau=PI*2,both=[-1,1]
const err=i=>{let n=sin(i*3889.75+42.66)*28967.3;return n-floor(n)}
const smooth=(a,b,x)=>{let u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
function swing(d){
 return 1.01-1.87*smooth(-89,-9,d)+.16*smooth(-6,27,d)
}
const ribs=Array.from({length:24},(_,i)=>2050+i*11)
const ships=[
 [1268,-1,.72,-.29],[1334,1,.86,.15],[1381,-1,.77,.66],
 [1454,1,.61,-.5],[1548,-1,.94,.32],[1601,1,1.35,.46],
 [1693,-1,1.26,-.26],[1738,1,.76,.1],[1873,-1,.86,.62],
 [1906,1,1.06,-.35],[1982,-1,.61,.35],[2362,1,.71,-.45],
 [2418,-1,1.25,.23],[2489,1,1.04,.13],[2544,-1,.6,.56]
]
// Anchor lurch, hull collapse and the fragments that fan out at the breach.
function splinter(i,s){
 const side=i%2?-1:1,r=err(891+i),p=err(i+4),m=err(72+i)
 const t=(s-2181)/83-p*.13
 if(t<=0||t>=1)return null
 const x=side*(5.4+7*t+3.4*r-(7+2*p)*sin(PI*t)+9.1*smooth(.48,.74,t))
 const y=9.1+3*r+3.9*sin(PI*t)-21*t*t
 const z=2247+14*m-21*t
 return [x,y,z,(1-t*t)*(.48+1.12*r),p*6+t*8,3*r+t*12]
}
export function galley(T,scene,maps,road){
 const wood=new T.MeshLambertMaterial({map:maps.wood,vertexColors:true,side:T.DoubleSide,emissive:0x030708})
 const brass=new T.MeshPhongMaterial({map:maps.metal,vertexColors:true,side:T.DoubleSide,shininess:32,specular:0xdcac62,emissive:0x060805})
 const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const materials=[wood,brass,lamps],meshes=[],fixed=[],scratch=new T.Object3D()
 const oak=[0,1.74,2.68,3.28],old=[0,.71,1.28,1.84],wet=[0,.28,.64,1.24],bark=[0,2.38,4.38,5.63]
 const gilt=[1,3.48,3.57,2.89],gold=[1,4.86,5.55,3.94],moss=[1,.22,1.89,2.77],steel=[1,.53,1.54,3.02],iron=[1,.18,.44,.71]
 const glow=[2,1,.49,.073],light=[2,1,.89,.54],aqua=[2,.2,.86,1]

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
     const a=tau*(j-.5)/n,b=a+tau/n
     const p=(t,h,w)=>[x+w*sin(t),y+h,z+w*cos(t)]
     face(col,[p(a,Y,R),p(b,Y,R),p(b,H,r),p(a,H,r)],lo,hi)
    }
   }
  }
  function arc(col,x,y,z,r,w,a=0,b=tau,n=24,depth=0){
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
   o.frustumCulled=false;o.visible=false;o.count=0;o.name='Fleet · '+name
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
 function place(fn,s,x,y,size=1,yaw=0,spin=0,range=327,back=52){
  const p=road(s)
  fixed.push({fn,s,range,back,m:pose(p.x+x,p.y+y,-s,size,yaw,spin).clone()})
 }
 // Streaks of verdigris, repeated strakes and a curled prow catch the
 // filtering light. The eye faces the current on both sides of the bow.
 const vessel=motif('trireme',12,({face,box,revolve,arc,girder})=>{
  const pt=(n,v,j,shell=0)=>{
   const k=n/10,c=1-k*k
   return [k*(27+2*v),.31+3.7*(1-c)**2+v*9+1.3*max(0,k)**5,j*(.17+5.9*c*(.14+sqrt(max(.003,v))*.91)+shell)]
  }
  const strakes=[wet,old,old,oak,oak,moss,gilt,old,bark]
  const heights=[0,.15,.29,.49,.64,.70,.77,.8,.953,1]
  for(let n=-10;n<10;n++){
   for(const j of both){
    for(let k=0;k<strakes.length;k++){
     const a=heights[k],b=heights[k+1],col=strakes[k]
     if(k>6&&n<-5&&n>-9&&err(n+k*j)>.46)continue
     face(col,[pt(n,a,j),pt(n+1,a,j),pt(n+1,b,j,.088),pt(n,b,j,.088)],.52+.07*err(k+n),1.36)
    }
    if(n>-9&&n<8){
     const a=pt(n+.15,.818,j,.19),b=pt(n+.85,.818,j,.19)
     face(wet,[a,b,pt(n+.85,.902,j,.19),pt(n+.15,.902,j,.19)],.08,.13)
     if((n+13)%4===0)face(glow,[a,b,pt(n+.86,.841,j,.22),pt(n+.15,.841,j,.22)])
     if(n%2===0){
      const [x,y,z]=pt(n,.73,j,.14)
      girder(gilt,[x,y,z],[x,y+1.6,z],.12)
      girder(oak,[x,y+.85,z],[x-5.8,y-4.55,z+j*6.2],.105,.086)
      girder(bark,[x-5.8,y-4.55,z+j*6.2],[x-7.34,y-5.66,z+j*7.74],.31,.23)
     }
    }
   }
   face(oak,[pt(n,1,1),pt(n+1,1,1),pt(n+1,1,-1),pt(n,1,-1)])
   face(wet,[pt(n,0,-1),pt(n+1,0,-1),pt(n+1,0,1),pt(n,0,1)])
  }
  for(const j of both){
   girder(gilt,[j*26.9,3.69,0],[j*29,13.72,0],.64,.52)
   arc(gilt,26*j,14.1,.53,2.61,.83,j<0?.34:0,j<0?PI:PI-.34,13,1)
   arc(glow,26*j,14.1,.562,2.84,.069,j<0?.34:0,j<0?PI:PI-.34,13)
   girder(moss,[j*23,14.91,0],[j*21.88,16.7,0],.32,.06)
   for(let i=0;i<6;i++)girder(gilt,[j*(25+i*.7),17-.15*abs(i-2.4),0],[j*(25.5+i*.73),17.99-.12*abs(i-2.4),0],.17,.05)
   const q=(x,y)=>[x,y,((28-x)*.405+.52)*j]
   face(gold,[q(19,9),q(23,8.65),q(26,10.3),q(22,10.65)])
   face(iron,[q(20,9.19),q(23,8.94),q(25.2,10.1),q(22.5,10.24)].map(a=>[a[0],a[1],a[2]+j*.08]))
   box(glow,22.73,9.14,j*2.93,.94,.86,.18)
  }
  girder(gilt,[25.8,5.61,0],[35.85,5.05,0],1.19,.07)
  // Two masts, broken yard, ratlines and worn sail panel.
  for(const x of [-9,12]){
   const h=x<0?32:24
   girder(oak,[x,9,0],[x-2.2,h,0],.54,.19)
   girder(gilt,[x-2.2,h-.6,0],[x-2.2,h+.23,0],.39,.27)
   girder(old,[x-10,h-3.41,-3.7],[x+8,h-5.2,3.8],.28,.23)
   for(const j of both){
    for(const k of [-1,1])girder(old,[x-2,h-1,0],[x+9.4*j,10,4.41*k],.05)
   }
   for(let i=0;i<9;i++){
    const r=err(i*3+x),y=h-3.41-i*.199,a=x-10+i*2,z=-3.7+i*.83
    if(r<.29)continue
    const b=max(10.4,y-4.3-r*7)
    face(i===2||i===7?moss:bark,[[a,y,z],[a+2,y-.2,z+.83],[a+1.6,b+1,z+2.66],[a-.45,b,z+2]],1.31,.71)
   }
  }
  for(let i=0;i<6;i++)revolve(-19,11+i*1.58,0,[[0,.44],[1.48,.38,i===5?glow:oak]],6)
  box(oak,-18,10,0,7.4,3.04,5,.91)
  box(gilt,-18,13.02,0,7.95,.31,5.26)
  for(let i=0;i<5;i++)box(glow,-21+i*1.49,11.33,2.53,.52,.86,.19)
 })
 // Long chain, ring, curved shank and hammered flukes. Origin is the
 // suspension point, so the entire assembly swings as a rigid pendulum.
 const anchor=motif('anchor',1,({girder,arc,box,face})=>{
  for(let i=0;i<25;i++){
   const y=-i*.84
   if(i%2===0)arc(steel,0,y,.14,.38,.18,0,tau,10,.29)
   else girder(gilt,[0,y+.57,0],[0,y-.58,0],.19)
  }
  arc(iron,0,-21.58,.34,1.05,.51,0,tau,21,.69)
  arc(gilt,0,-21.58,.39,1.24,.14,0,tau,21)
  girder(steel,[0,-22.7,0],[0,-33.2,0],.72,.83)
  box(old,0,-24.5,0,9.2,.91,1.13,.99)
  for(const s of [-23.4,-26.3,-27.03,-31.9])box(gilt,0,s,0,1.6,.28,1.49)
  for(const j of both){
   box(steel,j*4.63,-24.61,0,.61,1.29,1.4)
   const b=[5.23*j,-30.52,0]
   girder(iron,[0,-32.9,0],[j*2.71,-32.62,0],.81,.69)
   girder(steel,[j*2.69,-32.62,0],b,.73,.63)
   const fin=[[3.3*j,-30.2,.3],[j*6.09,-31.79,.26],[j*7.14,-27.05,.15]]
   face(steel,fin,.56,1.61);face(gilt,[fin[2],fin[1],[5.69*j,-31.8,.4]],.79,1.6)
   girder(gilt,[j*3.32,-30.21,.35],[j*7.13,-27.03,.22],.16,.08)
  }
  arc(gilt,0,-30,.94,.45,.36,0,tau,16,.49)
  arc(aqua,0,-30,.97,.002,.43,0,tau,16)
 })
 const anchorPivot=road(1510),sinker=road(1820)
 // Place distant collapsed remains clear of every possible turn. The near
 // hulls use a broadside yaw; their longest dimension runs along the lane.
 for(const [s,j,size,spin] of ships){
  const yaw=PI*.5*j+.34*sin(s)
  let edge=0
  const base=road(s)
  for(let z=-40;z<43;z+=4)edge=max(edge,j*(road(s+z*size).x-base.x))
  place(vessel,s,j*(edge+6+24.3*size),-6-2*size,size,yaw,spin)
 }
 // Hanging galley above the swinging anchor; its yard is the pivot.
 place(vessel,1510,1,32,1.42,-.13,.066)

 // A split flagship. Ribs bend outwards below deck, with grooves,
 // corroded bronze collars, suspended lanterns and headroom in the crown.
 const rib=motif('hull frame',25,({girder,arc,box,revolve})=>{
  for(const j of both){
   const pairs=[[5,-4],[7.65,-1.87],[8.66,1.6],[8.5,6.6],[6.27,9.55],[2.4,11.5]]
   for(let i=1;i<pairs.length;i++){
    const a=pairs[i-1],b=pairs[i]
    girder(oak,[a[0]*j,a[1],0],[b[0]*j,b[1],0],.81,.85)
    girder(moss,[(a[0]-.51)*j,a[1],.52],[(b[0]-.51)*j,b[1],.52],.21)
    girder(gilt,[a[0]*j,a[1],.64],[b[0]*j,b[1],.64],.14)
   }
   girder(old,[j*9.31,-3.64,.21],[j*6.3,8.48,.21],.32)
   for(const x of [7.93,8.41,8.85])box(gilt,j*x,3.23,0,.21,.71,1.38)
   for(let i=0;i<3;i++)girder(old,[j*(5.4+i*1.24),9.15,.1],[j*(6.3+i*.58),5.12,.22],.065)
   box(gilt,j*7,4.84,0,3,.26,.89)
   girder(old,[j*7.78,2.5,0],[j*5.87,4.95,0],.16)
   girder(iron,[j*5.73,4.95,0],[j*5.73,3.48,0],.064)
   revolve(j*5.73,2.18,0,[[0,.055],[.3,.44,gilt],[.45,.6,steel],[.53,.53,gold],[1.26,.36,glow],[1.38,.51,gilt],[1.72,.038,steel]],7)
   box(light,j*5.73,2.77,.41,.24,.61,.13)
   arc(gilt,6.96*j,6.44,.31,.48,.17,0,tau,14,.61)
   arc(aqua,6.96*j,6.44,.36,.01,.23,0,tau,12)
  }
  box(oak,0,10.09,0,15.6,.71,1.45)
  box(old,0,9.82,0,15.98,.37,1.23)
  for(const j of both)box(gold,j*2.6,9.77,0,.56,1.17,1.59)
 })
 const orn=motif('winged sun',4,({box,girder,arc,face})=>{
  arc(gilt,0,10.22,1.32,.01,2.15,0,tau,24,1)
  arc(glow,0,10.22,1.39,1.76,.16,0,tau,24)
  arc(steel,0,10.22,1.43,.18,1.32,0,tau,24)
  arc(aqua,0,10.22,1.45,.01,.6,0,tau,24)
  for(const j of both){
   for(let i=0;i<7;i++){
    const a=i*.77+1.46,b=a+.73,y=9.57+.19*a
    face(i%2===0?gold:moss,[[a*j,y,1.36],[j*b,y+.12,1.31],[(b+2.21)*j,y+2.66,1.26],[(a+2.21)*j,y+2.49,1.19]],.58,1.62)
    girder(gilt,[j*b,y+.12,1.31],[(b+2.21)*j,y+2.66,1.26],.062)
    box(old,(10.41+.7*i)*j,-5.31,0,.63,15+2.41*err(i+j),1.31)
   }
   girder(gilt,[8.7*j,12.69,.2],[8.1*j,6,.2],.25)
  }
 })
 for(let i=0;i<ribs.length;i++){
  const s=ribs[i],yaw=-Math.atan((road(s+3).x-road(s-3).x)/6)
  place(rib,s,0,0,1,yaw,.058*cos(.3*s),230,15)
  if(i%8===0||i===23)place(orn,s,0,0,1,yaw,.042*cos(.3*s),245)
 }
 const mid=road(2176)
 const hull=motif('riven deck',1,({face,girder})=>{
  const p=(s,x,y)=>{
   const a=road(s)
   return [x+a.x-mid.x,y+a.y-mid.y,2176-s]
  }
  for(let i=0;i<50;i++){
   const s=2048+i*5.15,z=s+5.15
   for(const j of both){
    for(let k=0;k<5;k++){
     const h=k*2.11-2.74,r=err(j*133+k*99+i*25)
     if(r<.12||s>2220&&s<2254||i===0&&j<0&&k<4)continue
     const x=j*(9.1+.27*k)
     face(k===2?oak:old,[p(s,x,h),p(z,x,h),p(z,x+.18*j,h+2.08),p(s,x+.18*j,h+2.09)],.55+r*.21,1.29)
    }
    if(err(i*j+18)>.18)face(old,[p(s,j*10,6.94),p(z,j*10,6.94),p(z,j*4.9,11.48),p(s,j*4.9,11.48)])
    if(err(49*i+j)>.4)face(wet,[p(s,0,11.92),p(z,0,11.92),p(z,j*5,11.61),p(s,j*5,11.61)])
    face(wet,[p(s,0,-2.97),p(z,0,-2.97),p(z,9.63*j,-2.99),p(s,9.63*j,-2.99)])
    girder(gilt,p(s,j*5.6,-2.68),p(z,j*5.6,-2.68),.127)
    if(err(i+j*31)>.74)girder(bark,p(s,8*j,1),p(z,6.7*j,1.9+3.2*err(i)),.29,.07)
   }
  }
 })
 place(hull,2176,0,0,1,0,0,395,154)
 const splints=motif('sundered hull',55,({girder})=>{
  girder(bark,[0,-1.18,0],[0,1.31,0],.18,.085)
  girder(old,[-.081,.6,0],[.15,1.78,0],.088,.014)
 },false)
 let last=-1e5,near=[]
 return f=>{
  const s=f.s
  if(s<882||s>2678){
   if(last!==-1e5){last=-1e5;for(const o of meshes)o.visible=false}
   return
  }
  for(const o of meshes)o.count=0
  if(abs(s-last)>4){near=fixed.filter(a=>s>a.s-a.range-7&&s<a.s+a.back+7);last=s}
  for(const {fn,m} of near)fn(m)
  if(s>=1184&&s<1560)anchor(pose(anchorPivot.x+1,anchorPivot.y+32,-1510,1,.09,swing(s-1510)))
  if(s>=1492&&s<1885){
   const k=smooth(1695,1829,s),fall=1-k
   const roll=.045+.43*fall-.15*smooth(1823,1871,s)
   vessel(pose(sinker.x-14*fall,sinker.y+7.6+18*fall,-1820,1.64,.034,roll))
  }
  if(s>2176&&s<2300)for(let i=0;i<54;i++){
   const q=splinter(i,s)
   if(!q)continue
   const [x,y,z,r,yaw,angle]=q,p=road(z)
   splints(pose(p.x+x,p.y+y,-z,r,yaw,angle))
  }
  for(const o of meshes){o.visible=!!o.count;if(o.count)o.instanceMatrix.needsUpdate=true}
 }
}

// The small-screen route shares all world positions, collision envelopes and
// trigger functions. Pre-bake the frame and anchor relief for CPU rendering.
export function galleylite(g,assets,road){
 function chain(source){
  const levels=[source]
  while(source.width>92){
   const a=document.createElement('canvas');a.width=source.width>>1;a.height=source.height>>1
   a.getContext('2d').drawImage(source,0,0,a.width,a.height)
   source=a;levels.push(a)
  }
  return w=>levels[max(0,min(levels.length-1,floor(Math.log2(levels[0].width/max(1,w)))))]
 }
 function bake(w,h,x,y,n,draw){
  const a=document.createElement('canvas');a.width=w*n;a.height=h*n
  const c=a.getContext('2d');c.setTransform(n,0,0,-n,x*n,y*n)
  const line=(pts,fill,k,stroke)=>{
   c.beginPath()
   for(const p of pts)c.lineTo(...p)
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=k;c.strokeStyle=stroke;c.stroke()}
  }
  const grd=(a,b,A,B,colors)=>{
   const grad=c.createLinearGradient(a,b,A,B)
   colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s));return grad
  }
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  draw(c,line,grd,dot)
  const mip=chain(a)
  return (p,roll,weight=1)=>{
   if(!p)return
   const k=p.r*weight
   g.save();g.translate(p.x,p.y);g.rotate(roll)
   g.drawImage(mip(k*w),-k*x,-k*y,k*w,k*h);g.restore()
  }
 }
 const iron='#152733',teal='#2e665d',gold='#cb9146',lime='#ffeba2'
 const seal=bake(16,35,8,1,24,(c,line,grd,dot)=>{
  const metal=grd(-.85,0,.85,0,['#0d1b22','#638b85','#355763','#101e28'])
  c.lineJoin='round'
  for(let i=0;i<24;i++){
   c.strokeStyle=i%2?'#316467':'#a3966e';c.lineWidth=.22
   c.beginPath();c.ellipse(0,-.85*i,i%2?.14:.45,.62,0,0,tau);c.stroke()
  }
  dot(0,-21.52,1.5,iron);dot(0,-21.52,1.23,gold);dot(0,-21.52,1.04,'#123746')
  line([[-.72,-22.5],[-.8,-32.7],[.86,-32.7],[.76,-22.5]],metal,.094,gold)
  line([[-5,-24],[5,-24]],null,1.18,iron);line([[-5,-23.51],[5,-23.51]],null,.094,gold)
  for(const j of both){
   c.save();c.scale(j,1)
   line([[0,-33.88],[3.41,-33.29],[5.43,-31.61],[6.03,-31.87],[7.1,-27.05],[3,-29.87],[4.34,-30.33],[2.68,-31.98],[0,-32.39]],grd(0,-33,1,-28,[iron,'#26626a',iron]),.12,gold)
   line([[4.39,-30.33],[7.1,-27.02],[3,-29.87]],'#a27746')
   line([[4.46,-23.31],[4.46,-24.64]],null,.38,gold)
   c.restore()
  }
  for(const v of [-26,-26.68,-31.8])line([[-.86,v],[.86,v]],null,.19,gold)
  dot(0,-29.5,.85,iron);dot(0,-29.5,.7,gold);dot(0,-29.5,.48,'#9ffbff')
 })
 const arch=bake(24,19,12,14,32,(c,line,grd,dot)=>{
  for(const j of both){
   c.save();c.scale(j,1)
   const p=[[5,-4],[7.67,-1.84],[8.61,1.6],[8.5,6.6],[6.27,9.55],[2.4,11.5]]
   c.lineJoin='round'
   line(p,null,2.16,'#142631');line(p,null,1.84,grd(4,-2,9,9,['#17282e','#6f4935','#23383b','#a47e48']))
   if(assets.wood){
    c.save();c.globalAlpha=.57;c.beginPath()
    for(const [x,y] of p)c.lineTo(x+1,y)
    for(const [x,y] of p.slice().reverse())c.lineTo(x-.89,y)
    c.closePath();c.clip();c.drawImage(assets.wood,3,-4,7,16);c.restore()
   }
   line(p,null,.34,teal);line(p,null,.114,gold)
   const halo=()=>{const a=c.createRadialGradient(5.73,3,.08,5.73,3,2.17);a.addColorStop(0,'#ffbe40e0');a.addColorStop(1,'#fd932100');return a}
   line([[6.3,9.5],[5.73,3]],null,.126,iron);line([[8.42,4.93],[5.66,4.93]],null,.39,gold)
   line([[8.06,1.98],[5.66,4.93]],null,.28,'#402f25')
   dot(5.73,3,2.17,halo());dot(5.73,3,.61,iron);dot(5.73,3,.48,gold);dot(5.73,3,.38,lime)
   dot(7.52,6.33,.66,iron);dot(7.52,6.33,.48,gold);dot(7.52,6.33,.31,'#6ac4bb')
   c.restore()
  }
  line([[-8,10.27],[8,10.27]],null,1.12,'#482f23');line([[-8,9.83],[8,9.83]],null,.14,gold)
  dot(0,10.15,1.64,iron);dot(0,10.15,1.37,gold);dot(0,10.15,1.06,teal);dot(0,10.15,.44,'#c0f8da')
 })
 const ship=assets.ship&&chain(assets.ship)
 return (f,project)=>{
  const s=f.s
  if(s<940||s>2620)return
  const local=(z,x,y)=>{
   const p=project(z,x,y)
   return p&&p.r>.005?p:null
  }
  const tilt=(z,x,y,p)=>{
   const right=local(z,x+1,y)
   return right?atan2(right.y-p.y,right.x-p.x):0
  }
  const boat=(z,x,y,w,roll)=>{
   const d=z-s
   if(d<1||d>337||!ship)return
   const p=local(z,x,y)
   if(!p)return
   const a=w*p.r
   if(p.x+a*1.1<0||p.x-a*1.1>g.canvas.width)return
   g.save();g.globalAlpha=smooth(337,62,d)*.92
   g.translate(p.x,p.y);g.rotate(tilt(z,x,y,p)-roll)
   g.drawImage(ship(a),-a*.5,-a*.494,a,a*.54);g.restore()
  }
  for(let i=ships.length-1;i>=0;i--){
   const [z,j,k,a]=ships[i];boat(z,j*(6+21*k),-6,34*k,.53*a)
  }
  const t=1-smooth(1695,1829,s)
  boat(1820,-14*t,7.6+18*t,103,.045+.43*t-.15*smooth(1823,1871,s))
  boat(1510,1,32,89,.066)
  if(s>1198&&s<1509.81){
   const p=local(1510,1,32)
   if(p){
    g.save();g.globalAlpha=smooth(1198,1410,s)
    seal(p,tilt(1510,1,32,p)-swing(s-1510));g.restore()
   }
  }
  if(s<1760||s>2310)return
  for(let i=ribs.length-1;i>=0;i--){
   const z=ribs[i],d=z-s
   if(d>253||d<1)continue
   const p=local(z,0,0)
   if(!p)continue
   g.save();g.globalAlpha=smooth(253,77,d)
   if(i<ribs.length-1)for(const side of both){
    const q=7.55*side
    const wall=[local(z,q,-4),local(z+11,q,-4),local(z+11,q,8.66),local(z,q,8.66)]
    if(wall.every(Boolean)){
     g.beginPath();for(const a of wall)g.lineTo(a.x,a.y)
     g.fillStyle=i%4===0?'#1226347b':'#111c25da';g.fill()
     for(let k=0;k<3;k++){
      const a=local(z,q,k*3-.31),b=local(z+11,q,k*3-.31)
      if(a&&b){
       g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)
       g.lineWidth=max(.5,p.r*.24);g.strokeStyle=k===1?'#977852':'#563e2f';g.stroke()
      }
     }
    }
   }
   arch(p,tilt(z,0,0,p)-.058*cos(z*.3));g.restore()
  }
  if(s>2176&&s<2300)for(let i=0;i<47;i++){
   const q=splinter(i,s)
   if(!q)continue
   const [x,y,z,r,yaw,angle]=q,p=local(z,x,y)
   if(!p||z-s<.95)continue
   const a=p.r*r
   g.save();g.translate(p.x,p.y);g.rotate(yaw+angle)
   g.fillStyle=i%3===0?'#bc8653':'#48392a'
   g.fillRect(-.13*a,-1.1*a,.26*a,2.2*a);g.restore()
  }
 }
}
