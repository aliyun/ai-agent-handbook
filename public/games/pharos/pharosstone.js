// Harbour of Alexandria. Distances refer to the track centre in metres.
// Meshes use a single material per instance batch. Several denser elements
// (capitals, sea fan colonies, reliefs) have shorter visibility intervals.
export function pharosstone(T,scene,maps,road){
 const {PI,sin,cos,min,max,abs,sqrt,hypot,floor,atan,exp}=Math,TAU=2*PI
 const both=[-1,1],rnd=k=>{let n=sin(k*176.23+65.17)*41265.49;return n-floor(n)}
 const smooth=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
 const stone=new T.MeshLambertMaterial({map:maps.block||maps.stone,vertexColors:true,side:T.DoubleSide})
 const brass=new T.MeshPhongMaterial({map:maps.metal,vertexColors:true,side:T.DoubleSide,shininess:22,specular:0xa0804c,emissive:0x130b03})
 const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const basalt=new T.MeshLambertMaterial({map:maps.rock||maps.stone,vertexColors:true,side:T.DoubleSide})
 const materials=[stone,brass,lamps,basalt],meshes=[],fixed=[],scratch=new T.Object3D()
 const ash=[0,.62,.76,.79],chalk=[0,1.34,1.54,1.47],stoneLight=[0,.99,1.22,1.18],dark=[0,.088,.17,.22],weed=[0,.11,.37,.25],brown=[0,.53,.26,.13]
 const gilt=[1,3.98,4.07,2.93],bronze=[1,1.34,1.31,.83],turquoise=[1,.36,2.22,2.81],patina=[1,.25,1.18,1.51]
 const amber=[2,1,.45,.073],hot=[2,1,.95,.63],blue=[2,.15,.95,1],silt=[3,.61,.85,.76],shell=[3,1.63,1.82,1.58]
 function motif(name,capacity,draw,casts=true){
  const bins=materials.map(()=>({p:[],c:[],uv:[],ix:[]}))
  function face(col,pts,low=.8,high=1.12,size=col[0]===0?5.2:3){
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
   o.frustumCulled=false;o.visible=false;o.count=0;o.name='Pharos · '+name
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
 function heading(s){return -atan((road(s+4).x-road(s-4).x)/8)}
 // Circular segmented vault, each voussoir with its own recess and rough lip.
 function vault(api,x,y,z,r,w,d,n,damaged=false){
  const {face}=api
  for(let i=0;i<n;i++){
   const a=i*PI/n+.003,b=(i+1)*PI/n-.003,k=rnd(i*7.13+x+29)
   if(damaged&&(i===1||i===n-5||i===n-6))continue
   const A=r-.12*k,B=r+w+.08*sin(7*i),front=z+.21*k,back=z-d
   const q=(t,R,Z)=>[x+R*cos(t),y+R*sin(t),Z]
   const p=[q(a,A,front),q(a,B,front),q(b,B,front),q(b,A,front)]
   const Q=[q(a,A,back),q(a,B,back),q(b,B,back),q(b,A,back)]
   face(k<.25?ash:k>.85?chalk:stoneLight,p,.63+.27*k,1.07+.23*k)
   for(let j=0;j<4;j++){const l=(j+1)%4
    face(j===1?weed:ash,[p[l],p[j],Q[j],Q[l]],j===1?1.1:.94,.27)
   }
   if(i%5!==4)face(chalk,[q(a,B-.24,front+.1),q(a,B,front+.1),q(b,B,front+.1),q(b,B-.24,front+.1)],.89,1.36)
  }
 }
 function colony({face,girder},x,y,z,a){
  // Silty tufts and ragged marine growth hanging off the ledges.
  for(let i=0;i<7;i++){
   const k=rnd(x+a+16*i),X=x+(k-.5)*a*2,h=a*(.32+1.4*rnd(i*19+1.32+x))
   const j=.21*a*sin(i*2)
   face(i%3?weed:ash,[[X,y,z],[X+.19*a,y,z],[X+j+.083*a,y-h*.43,z+.035],[X+j,y-h,z-.23],[X+j-.063*a,y-h*.43,z+.03]],1.32,.36,.9)
  }
  for(let i=0;i<3;i++){
   const X=x+(.4-i*.39)*a,Z=z+.012+i*.022
   girder(i%2?brown:shell,[X,y,Z],[X+.23*a*cos(6+x+i),y+.38*a+.16*sin(i),Z+.09],.096*a,.072*a)
  }
 }
 const arch=motif('limestone arch',13,api=>{
  const {box,face}=api
  for(const j of both){
   const x=8.27*j
   box(ash,x,-15,0,3.46,19.9,3.78,.83,.16,.96)
   for(let k=0;k<6;k++){
    const y=k*1.51-4.2
    box(k%3?stoneLight:chalk,x,y,1.78,3.08-.034*k,1.48,.88+.29*rnd(k+1),.98,.63,1.24)
   }
   box(chalk,x,4.75,.27,4,.51,4.75,1.04,.33,1.18)
   box(ash,x,5.22,.25,3.8,.49,4.45,.93)
   box(ash,x*1.73,-11,0,6.35,24,3,.66,.12,.92)
   box(stoneLight,x*1.73,12.4,0,4.94,.82,4.08,1.04)
   box(stoneLight,x*1.32,11.27,-.5,5.69,3.08,3.1,.92)
   colony(api,x,4.81,2.68,1.32)
   colony(api,x*1.8,12.78,2.12,1.67)
   for(let i=0;i<13;i++){
    const X=x+1.01*j*cos(i*1.7),y=-1+5.8*rnd(i+3)
    const R=.06+.19*rnd(i*11)
    face(i%3?shell:weed,[[X-R,y,2.42],[X,y+R,2.48],[X+R,y,2.41],[X,y-R,2.61]],.9,1.33)
   }
  }
  vault(api,0,5.52,2,6.68,3.04,4,17)
  box(chalk,0,14.84,0,23.1,1.57,4.21,.98)
  box(ash,0,16.43,0,23.77,.47,4.94,.96)
  colony(api,2.4,15.56,2.51,1.63)
  colony(api,-6.1,12.33,2.23,1.6)
 })
 const arcade=motif('aqueduct',34,api=>{
  const {box}=api
  for(const j of both){
   box(ash,j*9,-32,0,4,41,4,.79,.16,.94)
   box(chalk,j*9,7,0,4.41,1.3,4.34,.94)
  }
  vault(api,0,8.28,1.81,7.55,3.09,3.64,11,true)
  box(ash,0,17.22,0,22,2.29,3.32,.99)
  box(stoneLight,0,19.46,0,22.2,.72,3.83,1.03)
 })
 const column=motif('fluted columns',58,api=>{
  const {box,revolve,face}=api
  box(ash,0,-8,0,3.12,8,3.22,.87,.11,.79)
  box(chalk,0,0,0,2.98,.44,3.11,.98)
  const levels=[[.43,1.44],[.74,1.32,ash],[.86,1.14,chalk],[1,1.19,stoneLight],[1.17,1.02,chalk]]
  revolve(0,0,0,levels,10)
  // Narrow hollows in the shaft read as fluting rather than painted stripes.
  for(let i=0;i<28;i++){
   const pt=(y,j)=>{const a=TAU*j/28,r=(j%2?.921:1.061)*(1-y*.013)
    return [r*cos(a),y,r*sin(a)]}
   face(stoneLight,[pt(1.14,i),pt(1.14,i+1),pt(13,i+1),pt(13,i)],i%2?.37:.61,i%2?.8:1.33)
  }
  revolve(0,0,0,[[12.86,.94],[13.12,1.04,ash],[13.23,1.21,chalk],[13.42,1.09,ash],[14.45,1.56,stoneLight],[14.7,1.58,chalk]],10)
  box(ash,0,14.65,0,3.4,.59,3.38,.97)
  box(stoneLight,0,15.26,0,3.69,.32,3.56,1.02)
  colony(api,0,14.7,1.76,1.38)
 })
 const broken=motif('cracked drums',49,api=>{
  const {box,revolve,face}=api
  box(ash,0,-8,0,3.12,8,3.22,.87,.11,.79)
  box(chalk,0,0,0,2.98,.44,3.11,.98)
  revolve(0,0,0,[[.4,1.38],[.84,1.3,ash],[1.06,1.06,chalk]],9)
  const rim=i=>{const a=i*TAU/11;return [1.01*cos(a)+.04*sin(2*a),5.9+.57*cos(2*a)+.31*sin(5*a),1.02*sin(a)]}
  for(let i=0;i<11;i++){
   const a=rim(i),b=rim(i+1)
   face(stoneLight,[[a[0],1.05,a[2]],[b[0],1.05,b[2]],b,a],.46,1.22)
   face(ash,[a,b,[0,5.8,0]],.91,.81)
  }
  colony(api,0,5.73,.95,.89)
 })
 const lamp=motif('beacon bowls',54,({revolve,box,face})=>{
  box(ash,0,-11,0,1.17,11,1.22,.83,.22,.88)
  revolve(0,0,0,[[-.3,.44],[.05,.76,bronze],[.22,.78,gilt],[.5,.63,turquoise],[.56,.54,gilt],[.75,.01,amber]],8)
  for(let i=0;i<5;i++){
   const a=i*TAU/5,X=cos(a)*.43,Z=sin(a)*.43
   face(i%2?hot:amber,[[-X,.53,-Z],[X,.53,Z],[.135*cos(9*i),1.17+.42*sin(2*i),.18*sin(9*i)]],1.4,.94)
  }
 })
 // Colossal guardians with a mortuary mask, nemes and crossed arms.
 const king=motif('Ptolemaic guardians',6,api=>{
  const {revolve,box,face,girder,arc}=api
  box(ash,0,-18,0,10.4,20,8,.9,.12,.63)
  box(stoneLight,0,2,0,10.81,1.4,8.63,.93)
  box(ash,0,3.1,-1.32,7.16,24.21,2.6,.81)
  box(ash,0,3.2,0,7.8,11.7,5.4,.82)
  for(const j of both){
   box(stoneLight,1.9*j,3.17,2.1,3,1.26,5.4,.91)
   girder(stoneLight,[1.91*j,4.04,2.18],[1.54*j,11,1.8],1.47,1.81)
  }
  box(ash,0,10.1,1.1,7.6,4.92,5.72,.77)
  box(bronze,0,14.94,1.1,6.21,.52,4.88)
  box(stoneLight,0,15.23,.71,5.64,6.49,4.75,1.39)
  for(const j of both){
   girder(ash,[j*3.74,20.64,.86],[j*3.87,16.12,2.67],1.54,1.25)
   girder(stoneLight,[j*3.87,16.12,2.67],[-j*1.92,20.58,4+j*.36],1.12,.91)
   girder(bronze,[-j*.12,19.31,3.52+j*.3],[-j*.81,19.9,3.71+j*.3],1.15,1.09)
   girder(ash,[-j*1.62,20.3,4+j*.36],[-j*2.27,21.25,4.42+j*.36],.91,.78)
   box(ash,j*3.84,20.15,.3,2.84,1.51,4.2,.74)
   girder(gilt,[j*2.33,20.55,4.35],[j*3.11,23.2,4.67],.15,.12)
  }
  for(let i=0;i<3;i++)arc(i%2?turquoise:bronze,0,22.88,3.97,2.02+i*.49,.45,PI*1.12,PI*1.88,18,.19)
  // Anatomical profile rises from chin to brow and the broad royal crown.
  const rows=[[21,.76,2.25],[21.38,1.38,2.5],[22.26,1.82,2.62],[23.86,2.35,2.78],[24.47,2.42,2.42],[25.03,2.48,2.78],[26.39,2.53,2.41],[27.83,1.62,1.62],[28.5,.32,.26]]
  for(let r=1;r<rows.length;r++)for(let j=0;j<18;j++){
   const point=(i,k)=>{const [y,w,d]=rows[i],a=k*TAU/18;return [w*sin(a),y,1.45+d*cos(a)]}
   face(stoneLight,[point(r-1,j),point(r-1,j+1),point(r,j+1),point(r,j)],r===5?.48:.76,1.11)
  }
  for(const j of both){
   const p=(x,y,z)=>[j*x,y,z]
   face(dark,[p(.41,24.36,4.18),p(1.06,24.07,4),p(1.86,24.48,3.58),p(1.05,24.66,4.16)])
   face(amber,[p(.58,24.37,4.21),p(.99,24.26,4.11),p(1.57,24.43,3.84),p(.97,24.51,4.2)])
   girder(ash,p(.26,24.96,4.26),p(1.99,25.14,3.66),.23,.18)
   face(chalk,[p(0,25.17,4.19),p(.55,23.34,4.17),p(0,23.52,5.07)])
   face(ash,[p(0,23.22,4.09),p(.55,23.34,4.17),p(0,23.52,5.07)])
   girder(ash,p(.03,22.48,4.27),p(.95,22.52,3.82),.21,.09)
   const edge=(i,x)=>{const t=i/15
    return p((2.04+.49*sin(t*PI))+(x?.9+1.37*t:0),28.85-9.87*t,2.23+1.67*t-.39*x)}
   for(let i=0;i<15;i++)face(i%2?patina:ash,[edge(i,0),edge(i,1),edge(i+1,1),edge(i+1,0)],.64,1.43)
   girder(ash,p(2.57,26.3,.43),p(3.43,20.17,1.31),1.53,1.83)
   colony(api,3.37*j,19.47,4.08,.93)
  }
  box(ash,0,26.15,.84,5.91,2.94,4.95,.78)
  box(bronze,0,25.82,1.23,5.25,.58,5.92)
  girder(ash,[0,21.53,3.81],[0,19.17,4.76],.77,.38)
  revolve(0,28.82,.96,[[0,1.83],[.46,1.71,bronze],[2.65,.89,ash],[3.18,.11,gilt]],12)
  arc(gilt,0,26.23,4.21,.31,.36,0,TAU,14,.22)
  arc(amber,0,26.23,4.25,.01,.33,0,TAU,14)
 })
 const gate=motif('copper gate',4,({box,arc,face,girder})=>{
  box(patina,0,-4.83,.1,6.87,18.3,1.17)
  for(const j of both){
   box(bronze,j*3.27,-4.82,.83,.36,18.28,.33)
   box(gilt,j*2.92,-4.82,.71,.12,18.28,.27)
   for(let i=0;i<7;i++){
    const y=i*2.48-4.33
    box(i%2?turquoise:patina,j*1.44,y,.76,2.61,2.38,.16)
    girder(bronze,[j*.35,y+.25,.97],[j*2.58,y+2.04,.97],.08)
   }
  }
  for(let i=0;i<5;i++)box(bronze,0,-3.38+3.97*i,.87,6.81,.26,.23)
  for(const [col,r,w] of [[bronze,.02,2.63],[gilt,2.34,.21],[amber,2.22,.075],[turquoise,.18,1.46],[gilt,.94,.19],[hot,.01,.47]])
   arc(col,0,2.85,1.68-r*.067,r,w,0,TAU,32,col===bronze?.48:0)
  for(let i=0;i<18;i++){
   const a=i*TAU/18,pt=(r,d)=>[r*cos(a+d),2.85+r*sin(a+d),1.71]
   face(gilt,[pt(.99,-.12),pt(2.06,0),pt(.99,.12)])
  }
 })
 const tower=motif('Pharos',1,api=>{
  const {box,revolve,arc,girder,face}=api
  for(const j of both){
   box(ash,j*12.65,-19,0,11.38,36,18,.93,.22,.95)
   box(stoneLight,j*12.34,-17,7.72,9,34,3.77,.88)
   for(let i=0;i<6;i++)box(chalk,j*12.64,1+i*2.32,9.75,9.16,.32,.35)
   box(ash,j*9.96,16.36,-1.63,5.44,18,5.66,.92)
   box(gilt,j*9.96,33.62,-1.63,5.83,.57,6.21)
  }
  box(ash,0,15.55,0,34.2,3.51,18.67,.99)
  box(chalk,0,18.82,0,35.3,1.37,19.12)
  box(stoneLight,0,20,0,25.63,20.35,16.88,.89)
  box(ash,0,40.13,0,25.66,.89,17.9)
  box(chalk,0,40.9,0,26.85,1.43,18.73)
  for(const j of both){
   for(let i=0;i<5;i++){
    const baseY=20.65+3.86*i
    box(dark,j*6.11,baseY,8.64-i*.16,1.36,2.44,.41)
    box(bronze,j*6.11,baseY+.16,8.91-i*.16,.62,1.88,.18)
   }
   for(let i=0;i<4;i++){
    const x=j*(7.84+1.42*i)
    box(chalk,x,17.6,9.75,.65,2,.98,.83)
   }
   for(let m=0;m<2;m++)box(chalk,j*11.36,42.31,(m-.5)*13.7,1.44,3.15,1.56,.63)
   colony(api,9*j,20.14,9.66,2.4)
  }
  arc(bronze,0,27,8.96,.06,3.88,0,TAU,28,.77)
  arc(gilt,0,27,9.28,3.16,.38)
  arc(amber,0,27,9.52,.09,1.16)
  revolve(0,42.2,0,[[0,10.71],[1.23,9.82,ash],[16.52,8.22,stoneLight],[17.77,9.48,chalk],[18.64,9.48,gilt],[19.1,8.31,ash],[23.46,7.15,stoneLight],[23.71,8.34,gilt],[24.45,8.45,chalk]],8)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   girder(chalk,[9.52*sin(a),43.41,9.52*cos(a)],[7.93*sin(a),59,7.93*cos(a)],.58,.55)
   girder(bronze,[5.81*sin(a),66.62,5.81*cos(a)],[5.83*sin(a),77.62,5.83*cos(a)],.53,.42)
   if(i===0)face(hot,[[-2.73,66.6,.5],[2.73,66.6,.5],[.11,76.15,-.58]])
  }
  revolve(0,66.55,0,[[0,4.81],[3,5.25,amber],[7.4,4.77,hot],[11,.05,amber]],16)
  revolve(0,77.2,0,[[0,7.07],[.89,6.51,gilt],[5.32,1.68,turquoise],[6.06,1.16,gilt],[9.43,.09,gilt]],12)
 })
 const ribs=motif('lighthouse vault',12,api=>{
  const {box}=api
  for(const j of both){
   box(ash,j*10.8,-16,0,4.08,25,5.1,.94,.22,1.14)
   box(chalk,j*10.8,8.46,0,5.05,1.44,6.66)
   box(stoneLight,j*13.63,-10,-4,5.36,31,21,.96,.08,.67)
   box(ash,j*9.11,15,-4,9.9,6,21)
   colony(api,j*10.13,8.78,3.41,1.62)
  }
  box(dark,0,20,-5,27,2,23)
  vault(api,0,9.75,3.11,8.87,3.41,5.32,19)
 })
 const lens=motif('lens',4,({arc,face,girder})=>{
  arc(gilt,0,0,.12,7.92,.65,0,TAU,48,.69)
  arc(amber,0,0,.27,7.77,.19,0,TAU,48)
  arc(turquoise,0,0,0,10.74,.49,0,TAU,48,.5)
  arc(blue,0,0,.26,10.82,.1,0,TAU,48)
  for(let j=0;j<30;j++){
   const a=j*TAU/30,pt=(r,d)=>[r*cos(a+d),r*sin(a+d),.2]
   face(j%5?bronze:hot,[pt(8.46,-.072),pt(8.64,.048),pt(10.98,0)])
   girder(gilt,pt(8.26,-.06),pt(11.16,-.047),.15)
  }
 })
 const debris=motif('limestone chips',37,({box})=>box(silt,0,-.55,0,1.29,1,.94,.66))
 // The landmark lantern sends a narrow fan through the high water. No
 // opacity on the route centre so steering stays readable as it passes.
 const tip=road(5120),beacon=new T.Group()
 scene.add(beacon);beacon.position.set(tip.x,tip.y+71.76,-5120)
 const geo=new T.BufferGeometry(),pos=[],rgba=[]
 for(let j=0;j<20;j++){
  const a=j*TAU/20,b=(j+1)*TAU/20
  for(const [u,r,z] of [[a,2,0],[b,2,0],[b,21,142],[a,2,0],[b,21,142],[a,21,142]]){
   pos.push(r*cos(u),r*.72*sin(u),z)
   rgba.push(1,.76,.28,z===0?.19:0)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const shaft=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}))
 beacon.add(shaft)
 for(const s of [99,262,406,663,732,760,932,1160,1225,4100,4240,4380,4520,4705,4770,5112,5260]){
  const scale=[4520,5112].includes(s)?1.06:.98+.2*rnd(s)
  place(arch,s,0,0,scale,heading(s),1,305,26)
 }
 for(const [s,j] of [[169,-1],[325,1],[709,-1],[899,1],[1179,1],[4024,-1],[4185,1],[4438,-1],[4438,1],[4701,-1],[4870,1],[5031,1],[5031,-1],[5302,1],[5302,-1]]){
  const size=1.07+.65*rnd(s)
  place(king,s,j*(10.1+size*6.7),-5.4,size,heading(s)-j*.87,1.08,267,30)
 }
 for(const [start,end] of [[-5,1300],[3959,5081]]){
  for(let i=0;i<=(end-start)/21;i++)for(const j of both){
   const k=i*11+j,s=start+21*i+1.97*sin(k)+j*3.36,r=rnd(k*67.1)
   const intact=(r>.49||s>4100&&r>.21)
   const size=.74+1.18*rnd(k-1.3),stretch=intact?.76+r*.69:.44+r*1.61
   place(intact?column:broken,s,j*(9.31+r*8),-4.6,size,.78*sin(i),stretch,217,24)
   if(i%3!==0&&j<0||i%2===0&&j>0){
    const r2=rnd(s*j)
    place(arcade,s,j*(54+33*r2),-13+17*cos(i),1.83+rnd(i)*1.96,heading(s)-j*.98,1+r2*.65,318,104)
   }
  }
 }
 for(const [start,end,sep] of [[10,1261,52],[3984,5120,34],[5135,5450,18]]){
  for(let s=start;s<end;s+=sep){
   for(const j of both)place(lamp,s,j*(6.31+.48*sin(s)),.4+.31*sin(.06*s+j),.79+rnd(s)*.28,heading(s),1,146,12)
  }
 }
 place(tower,5120,0,0,1,heading(5120),1,437,37)
 for(const s of [5140,5158,5176,5194,5212,5230,5248,5280,5300,5320,5390,5410,5430,5450,5470]){
  place(ribs,s,0,0,1,heading(s),1,142,20)
 }
 let last=-1e4,near=[]
 return f=>{
  const s=f.s
  beacon.visible=s>4760&&s<5170
  if(beacon.visible){
   shaft.rotation.y=sin(f.t*1.38)*1.26
   shaft.rotation.x=.18+.093*sin(f.t*.84)
   shaft.material.opacity=smooth(4760,4890,s)
  }
  if(s>1360&&s<3600){
   for(const o of meshes)o.visible=false
   return
  }
  for(const o of meshes)o.count=0
  if(abs(s-last)>4){
   near=fixed.filter(o=>s>o.s-o.range&&s<o.s+o.back)
   last=s
  }
  for(const o of near)o.fn(o.m)
  for(const [z,j] of [[480,-1],[1010,1]]){
   const d=s-z
   if(d< -249||d>30)continue
   const p=road(z),u=smooth(-96,-8,d),r=u*(.62+.38*u)
   const x=p.x+9.94*j,y=p.y-3.58-3*smooth(-21,-2,d)
   column(pose(x,y,-z,1.23,0,j*r*1.643,1.29))
   if(d> -74)for(let i=0;i<31;i++){
    const k=rnd(i*2+j),h=2.9+19*rnd(i+19)
    const t=smooth(-71+k*19,-6+k*3,d)
    const a=x-j*h*(r+.17*sin(4*i)*t)+j*t*1.6
    const b=p.y-4.51+h*cos(r*1.63)+3.2*sin(t*PI)-5.2*t*t
    const c=-z+(7*sin(i*3.32)+.7)*t
    debris(pose(a,b,c,(.19+.79*k)*smooth(-74,-51,d),t*12.4+k,t*8.22+1.4*i,1.36))
   }
  }
  for(const z of [4520,5120]){
   const d=s-z
   if(d< -225||d>15)continue
   const p=road(z),yaw=heading(z)
   const k=smooth(-112,-55,d)*(1-smooth(-45,-12,d))
   const x=10.57-7.11*k-.19*exp(-abs(d+12)*.22)*sin((d+12)*.76)
   for(const j of both)gate(pose(p.x+j*x*cos(yaw),p.y,-z-j*x*sin(yaw),1,yaw))
  }
  if(s>5130)for(let k=0;k<3;k++){
   const z=5365+k*5.21,p=road(z),d=s-z
   if(d>32)continue
   const t=(1+k*.32)*(1+.25*smooth(-42,-6,d))
   lens(pose(p.x,p.y+3.34,-z,t,heading(z),(k===1?-1:1)*(f.t*.32+smooth(-75,-4,d)*1.79)))
  }
  for(const o of meshes){
   o.visible=o.count>0
   if(o.visible)o.instanceMatrix.needsUpdate=true
  }
 }
}
