// The water-clock. Independent mechanisms and ruins share the same station
// coordinate; skipping to a chapter or changing speed never changes a clearance.
export function templeRush(T,scene,maps,road){
 const {sin,cos,PI,max,min,pow,sqrt,abs,hypot,exp,floor}=Math,tau=2*PI
 const sat=x=>min(1,max(0,x)),step=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
 const hash=i=>{let x=sin(i*18.611+3.48)*27869.31;return x-floor(x)}
 const stone=new T.MeshPhongMaterial({map:maps.stone,vertexColors:true,specular:0x39392b,shininess:25,side:T.DoubleSide})
 const bark=new T.MeshLambertMaterial({map:maps.bark,vertexColors:true,side:T.DoubleSide})
 const gold=new T.MeshPhongMaterial({map:maps.metal,vertexColors:true,specular:0xffdf82,shininess:24,emissive:0x48260a,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({color:0xffdb86,side:T.DoubleSide})
 const skin=new T.MeshPhongMaterial({map:maps.idol||maps.stone,vertexColors:true,specular:0x382815,shininess:17,side:T.DoubleSide})
 const eyes=new T.MeshBasicMaterial({color:0x453216,side:T.DoubleSide})
 const all=[],matrix=new T.Object3D()
 const tint=new Map(),white=0xfff9e7,wall=0xe6dfcc,moss=0x89a343,dark=0x6a624e,bronze=0xfbc76a,bright=0xffedac
 const both=[-1,1]
 // Build reusable relief meshes in local coordinates. Darker vertex bands
 // under the projecting cornices stand in for contact shadows.
 function motif(name,make,limit=24){
  const bins=[stone,gold,bark,light,skin,eyes].map(m=>({m,p:[],c:[],uv:[],ix:[]}))
  const vertex=(b,p,col,g,u,v)=>{
   let c=tint.get(col)
   if(!c){c=new T.Color(col);tint.set(col,c)}
   b.p.push(...p);b.c.push(c.r*g,c.g*g,c.b*g);b.uv.push(u,v)
  }
  function quad(points,col=wall,k=1,l=k,mat=0,tex=4){
   const b=bins[mat],i=b.p.length/3,[p,q]=points
   const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],n=hypot(x,y,z)||1
   for(let j=0;j<points.length;j++){
    const P=points[j],dx=P[0]-p[0],dy=P[1]-p[1],dz=P[2]-p[2],d=(dx*x+dy*y+dz*z)/n
    vertex(b,P,col,j<2?k:l,.29+p[0]*.065+d/tex,.2+p[1]*.041+sqrt(max(0,dx*dx+dy*dy+dz*dz-d*d))/tex)
    if(j>1)b.ix.push(i,i+j-1,i+j)
   }
  }
  // Base y, center x/z and full extents. The top may taper.
  function slab(x,y,z,w,h,d,c=wall,k=.79,l=1.17,m=0,top=1){
   const corners=(a,b,H)=>[[x-a,H,z+b],[x+a,H,z+b],[x+a,H,z-b],[x-a,H,z-b]]
   const a=corners(w/2,d/2,y),b=corners(w*.5*top,d*.5*top,y+h)
   for(let i=0;i<4;i++)quad([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],c,k,l,m)
   quad(b,c,l*1.08,l*1.08,m);quad(a.reverse(),c,k*.65,k*.65,m)
  }
  function disc(x,y,z,rx,ry,rz,c,m=1,k=1.55,n=14){
   for(let i=0;i<n;i++){
    const a=tau*i/n,b=a+tau/n
    quad([[x+rx*cos(a),y+ry*sin(a),z],[x+rx*cos(b),y+ry*sin(b),z],[x,y,z+rz]],c,k*.68,k,m,1.4)
   }
  }
  function ring(x,y,z,r,w,c=bright,n=22,m=1){
   for(let i=0;i<n;i++){
    const a=tau*i/n,b=a+tau/n
    const p=(u,t)=>[x+cos(t)*u,y+sin(t)*u,z]
    quad([p(r-w,a),p(r,a),p(r,b),p(r-w,b)],c,1.35,1.8,m,1.16)
   }
  }
  function tube(points,c,mat=0,n=7){
   const b=bins[mat],u=new T.Vector3(1,0,0),v=new T.Vector3(),t=new T.Vector3()
   let length=0
   for(let k=0;k<points.length;k++){
    const p=points[k],a=points[max(0,k-1)],q=points[min(points.length-1,k+1)]
    t.set(q[0]-a[0],q[1]-a[1],q[2]-a[2]).normalize()
    if(abs(u.dot(t))>.97)u.set(0,1,0)
    v.crossVectors(t,u).normalize();u.crossVectors(v,t).normalize()
    length+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])
    for(let j=0;j<=n;j++){
     const b0=tau*j/n,r=p[3]*(j%2?.94:1),X=r*cos(b0),Y=r*sin(b0),index=b.p.length/3
     vertex(b,[p[0]+u.x*X+v.x*Y,p[1]+u.y*X+v.y*Y,p[2]+u.z*X+v.z*Y],c,.83+.32*sin(b0),j/n*(n>8?2:1),length/3)
     if(j&&k)b.ix.push(index-n-2,index-n-1,index,index-n-2,index,index-1)
    }
   }
  }
  make({slab,disc,tube,quad,ring,bins,vertex})
  const parts=[]
  for(const {m,p,c,uv,ix} of bins)if(p.length){
   const g=new T.BufferGeometry()
   for(const [key,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
   const o=new T.InstancedMesh(g,m,limit)
   o.name='Temple · '+name;o.count=0;o.frustumCulled=false;o.visible=false
   o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(o);all.push(o);parts.push(o)
  }
  return (x,y,z,sz=1,rx=0,ry=0,rz=0,sx=sz,sy=sz)=>{
   matrix.position.set(x,y,z);matrix.scale.set(sx,sy,sz)
   matrix.rotation.set(rx,ry,rz,'YXZ');matrix.updateMatrix()
   for(const o of parts)o.setMatrixAt(o.count++,matrix.matrix)
  }
 }
 // A corbelled spire with alternating carved courses and weathered setbacks.
 function lotus({slab,disc},x,y,z,r,n=6){
  for(let j=0;j<n;j++){
   const a=1-j/n,b=r*a**.73,h=r*(.36+.16*a)
   slab(x,y,z,2*b,h*.76,2*b,wall,.68,1.28,0,.85)
   slab(x,y+h*.74,z,1.94*b,h*.26,1.94*b,j===0||j===n-2?bronze:white,.73,1.52,j===0||j===n-2?1:0)
   for(const sign of both)slab(x+.88*b*sign,y+h*.13,z+.88*b,.38*b,.88*h,.38*b,wall,.62,1.28,0,.52)
   y+=h
  }
  slab(x,y,z,r*.31,r*.75,r*.31,bright,1.08,1.87,1,.035)
  disc(x,y+.75*r,z,r*.082,r*.11,.1,bright)
 }
 const tower=motif('rain spire',api=>{
  const {slab}=api
  for(let i=0;i<4;i++)slab(0,-6+i*2,0,13-i,1.97,13-i,i===3?moss:wall,.6,1)
  slab(0,2,0,7.8,7.9,7.8,wall,.87,.53)
  slab(0,2.1,4,2.6,5,.47,0x322b1e)
  for(const j of both){
   for(const v of [1.59,3.24])slab(j*v,2,4,.46,7.9,1.01,white,.72,.89)
   for(const k of [3.8,7.7])slab(j*3.2,k,3.9,.91,.3,1.24,bronze,1.12,1.32,1)
  }
  for(let i=0;i<3;i++)slab(0,8.8+.56*i,0,8.3+i*.62,.55,8.3+i*.62,wall,.55,1.05)
  lotus(api,0,10.46,0,4.48)
 },30)
 // Broken river terraces, stacked courses with visibly staggered seams.
 const wallbank=motif('landing',({slab})=>{
  for(let j=0;j<6;j++){
   const n=j%2?4:5
   for(let i=0;i<n;i++)slab((i-(n-1)*.5)*9/n,j*.94-2,0,9/n-.043,.918,18-j*1.7,j===5?moss:wall,.57,.94+.29*hash(i+j*48))
  }
 })
 function pier({slab},x,h,wide=4){
  slab(x,-7,0,wide,h+7,wide,wall,.87,.65)
  for(const z of [-1,1])for(const j of both)slab(x+wide*.39*j,-3,z*wide*.5,.56,h+3,.62,white,.85,1.18)
  for(const [y,w,d,c] of [[-1.6,1.18,2.2,wall],[.6,1.29,.52,moss],[1.12,1.15,.41,white],[1.55,1.1,.12,bronze],[h-2.8,1.11,.38,wall],[h-2.4,1.18,.13,bronze],[h-2.23,1.22,.84,white],[h-1.4,1.31,1.4,wall]])slab(x,y,0,w*wide,d,w*wide,c,.69,1.25,c===bronze?1:0)
 }
 const portal=motif('vault',api=>{
  const {slab,quad,ring,disc,tube}=api
  for(const j of both) {
   pier(api,8.66*j,9.7,4.8)
   lotus(api,j*8.66,12,0,2.84,4)
   for(let i=0;i<3;i++)slab(j*7.4,8.4+i*.81,0,4+i*.86,.79,5.5,wall,.58,1.22)
  }
  for(let i=0;i<11;i++){
   const a=PI*i/11+.002,b=PI*(i+1)/11-.002
   const p=(t,r,z)=>[r*cos(t),5.87+r*sin(t),z]
   const f=[p(a,5.88,3.18),p(a,7.3,3.18),p(b,7.3,3.18),p(b,5.88,3.18)]
   quad(f,white,.9,1.2)
   for(const [r,w] of [[5.92,.12],[6.89,.18]])quad([p(a,r,3.22),p(a,r+w,3.22),p(b,r+w,3.22),p(b,r,3.22)],bright,1.24,1.65,1)
   quad([p(b,5.88,3.18),p(a,5.88,3.18),p(a,5.88,-2.85),p(b,5.88,-2.85)],wall,.48,.68)
   disc(...p((a+b)/2,6.42,3.19),.21,.21,.16,bright)
  }
  for(let i=0;i<3;i++)slab(0,10.87+i*.51,0,22+i,.5,5.8+.12*i,wall,.61,1.15)
  lotus(api,0,12.32,0,3.31,5)
  disc(0,12.1,3.25,1.12,1.12,.24,dark,0)
  ring(0,12.1,3.5,1.05,.11)
  disc(0,12.1,3.52,.52,.63,.38,bright,3)
  for(let i=0;i<17;i++){
   let x=hash(i)*20-10,y=12.34,l=min((abs(x)>4?6:3.6),.57+hash(i*7)*6)
   tube([[x,y,2.8,.13],[x+.18,y-.4,3.45,.117],[x-.23,y-l*.69,3.36,.079],[x+.16,y-l,3.47,.018]],moss,0,4)
  }
 })
 // The gatekeepers are sculpted as continuous reliefs. The inner parts of the
 // eyelids, brow ridge, nose, and cut of the mouth are modelled in stone.
 function facePoint(X,Y){
  const x=abs(X),y=Y
  const g=(u,w,v,h)=>exp(-((x-u)*(x-u)/(w*w)+(y-v)*(y-v)/(h*h)))
  const eye=(x-.405)/.25
  const crease=.14+.038*eye-.039*eye*eye
  const smile=-.49+.082*(x/.46)**2
  const chisel=g(.38,.37,.13,.187),lip=g(0,.416,smile,.038)
  const jaw=.95-.31*step(-.26,-1.06,y)
  const z=.5-.2*(y+.03)**2-.52*(x/jaw)**2
    +.12*g(.56,.28,-.105,.19) +.14*g(0,.38,-.8,.17)
    +.14*g(.39,.385,.29+.08*sin(x*3.4),.095)-.12*chisel
    +.113*g(.385,.195,.137,.107)-.033*g(.39,.24,crease,.026)
    +.24*g(0,.136,.023,.36)+.266*g(0,.16,-.169,.13)+.159*g(.158,.092,-.218,.09)
    -.079*g(.114,.079,-.26,.034)+.105*g(0,.46,-.44,.224)
    +.146*g(.15,.227,smile+.046,.073)+.167*g(0,.29,smile-.058,.077)-.098*lip
  const shade=1.26-.51*chisel-.47*lip-.49*g(.123,.09,-.26,.038)-.26*step(.71,1,x)
  return [4*X,9.04+4.97*y,3.65+3.13*z,shade]
 }
 const guardian=motif('keeper',api=>{
  const {slab,disc,ring,bins,vertex}=api
  const b=bins[4],N=54,M=62
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const x=2*i/N-1,y=2*j/M-1,[X,Y,Z,k]=facePoint(x,y),idx=b.p.length/3
   vertex(b,[X,Y,Z],white,k,maps.idol?(341+87*x)/651:X/10,maps.idol?1-(247-101*y)/700:Y/11)
   if(i&&j)b.ix.push(idx-N-2,idx-N-1,idx,idx-N-2,idx,idx-1)
  }
  slab(0,-7,-.75,9.42,21.12,7.38,wall,.66,.89)
  for(let i=0;i<4;i++)slab(0,i*1.44-2,-.58,11.6-i*.57,1.41,11-i*.49,i===1?moss:wall,.57,1.15)
  for(let j of both){
   slab(j*4.37,3.2,2.75,1.12,10.72,1.31,white,.7,1.38)
   disc(j*4.27,8.83,3.43,.82,2.08,.86,wall,0)
   disc(j*4.27,7.89,4.06,.39,.39,.45,bright)
   ring(j*4.27,6.55,4.18,1.19,.181)
   ring(j*4.27,6.55,4.24,.863,.113)
   for(let i=0;i<9;i++)slab(j*3.86,3.84+i*1.1,3.57,.51,1.01,.55,i===8?bronze:white,.61,1.27,i===8?1:0)
   for(let i=0;i<18;i++){
    const p=t=>{
     const x=.405+.23*t,y=.14+.038*t-.039*t*t
     const [X,Y,Z]=facePoint(x,y)
     return [X*j,Y,Z+.172]
    }
    const t=i/9-1,a=p(t),b=p(t+1/9)
    const up=(q,v)=>[q[0],q[1]+.185*(1-v*v),q[2]]
    api.quad([a,b,up(b,t+1/9),up(a,t)],bright,1.85,2,5)
   }
  }
  disc(0,11.99,4.99,.274,.41,.28,bright)
  slab(0,12.55,0,10.19,1.85,9.9,wall,.81,1.34)
  for(let i=-5;i<=5;i++){
   slab(i*.906,12.73,4.99,.824,1.46,.41,white,.77,1.31)
   disc(i*.906,13.42,5.25,.25,.39,.103,i%2?bright:bronze)
  }
  slab(0,14.34,0,10.94,.47,10.94,bronze,.86,1.32,1)
  lotus(api,0,14.81,0,5.34)
  for(const j of both)for(let i=0;i<9;i++){
   const x=j*(3.62+i*.24),y=14.89-.61*(i%2),d=2.83+hash(i*37+j)*6
   api.tube([[x,y,5.18,.108],[x+j*.41,y-1,5.67,.19],[x+j*.87,y-.63*d,5.35,.113],[x+j*.51,y-d,5.52,.028]],moss,0,5)
  }
 },6)
 const pillar=motif('falling stela',api=>{
  const {slab,disc}=api
  for(let j=0;j<10;j++){
   const u=3.31-.061*j
   slab(0,j*1.85,0,u,1.843,u,j===9?moss:wall,.62,1.42,0,.988)
   slab(0,j*1.85+.17,u*.50,u*.53,1.5,.17,white,.81,1.21)
   disc(0,j*1.85+.95,u*.5+.13,.42,.48,.22,j%3===0?bright:wall,j%3===0?1:0)
  }
  for(let i=0;i<4;i++){
   const w=3.11+i*.52
   slab(0,18+i*.53,0,w,.51,w,i===1?bronze:white,.79,1.23,i===1?1:0)
  }
  for(let i of [1.49,3.08,15.9])slab(0,i,0,3.54,.26,3.54,bright,.81,1.33,1)
  lotus(api,0,20.1,0,1.94,4)
 })
 // Stone voussoirs and layered parapets disconnect from the piers in turn.
 const bridge=motif('piers',api=>{
  for(const j of both){
   pier(api,j*12.35,13.42,5.28)
   lotus(api,j*12.35,13.42,0,2.71,4)
  }
 })
 const block=motif('broken arch',({slab,disc})=>{
  slab(0,0,0,2.19,2.98,4.45,wall,.56,1.32)
  slab(0,2.98,0,2.19,.72,5.06,white,.56,1.12)
  slab(0,3.7,0,2.24,.23,5.16,bronze,.93,1.4,1)
  slab(0,3.93,0,2.18,.52,5.31,moss,.54,1.09)
  slab(0,4.45,1.68,1.32,1.57,1.19,wall,.86,.75,0,.79)
  slab(0,6,1.68,1.49,.71,1.35,white,.66,1.07,0,.41)
  disc(0,1.64,2.26,.754,.82,.38,white,0)
  disc(0,1.64,2.65,.39,.52,.22,bright)
 })
 const shard=motif('masonry',({slab})=>slab(0,-.5,0,.9,1.13,1.25,wall,.68,1.11,0,.56),160)
 const frame=motif('gatehouse',api=>{
  const {slab,disc}=api
  for(const j of both){
   pier(api,j*9.42,14.18,5.39)
   lotus(api,j*9.42,15.58,0,3.4,5)
   slab(j*11,0,-1.65,8.22,12.85,5.96,wall,.68,.72)
   for(let i=0;i<7;i++){
    slab(j*9.4,1.81+i*1.52,3.04,3.21,1.42,.59,white,.73,1.33)
    disc(j*9.4,2.47+i*1.52,3.39,.48,.56,.38,bright)
   }
  }
  for(let i=0;i<4;i++)slab(0,13.53+i*.58,0,24+i,.564,6+i*.29,i===2?bronze:white,.49,1.14,i===2?1:0)
  lotus(api,0,15.83,0,4.13,7)
 })
 function rosette({disc,ring,quad},x,y,z,r){
  disc(x,y,z,r,r,.11,0x5d5543,0,1,32)
  ring(x,y,z+.228,r*.986,r*.043,bright,32)
  ring(x,y,z+.245,r*.788,r*.057,bronze,32)
  for(let i=0;i<12;i++){
   const p=(d,q,h=0)=>[x+cos((i+q)*PI/6)*r*d,y+sin((i+q)*PI/6)*r*d,z+.267+h]
   quad([p(.217,0),p(.462,-.398),p(.72,0),p(.476,0,.28)],bright,1.04,1.67,1)
   quad([p(.217,0),p(.476,0,.28),p(.72,0),p(.462,.398)],bronze,.76,1.39,1)
  }
  disc(x,y,z+.491,r*.223,r*.223,.22,bright,3)
 }
 const doors=motif('twin locks',api=>{
  const {slab,disc}=api
  slab(0,-3,0,7.96,16.73,1.76,wall,.83,1.14)
  for(let i=0;i<6;i++){
   slab(0,i*2.28,.91,5.29,2.23,.39,white,.58,1.33)
   for(let j of both)disc(j*3.35,i*2.28+1,1.15,.27,.33,.26,bright)
  }
  for(let j of both)for(let k of [2.75,3.81])slab(j*k,-1,1,.23,14.81,.42,bright,.85,1.46,1)
  for(let y of [.43,10.4,11.14])slab(0,y,1.37,7.89,.29,.47,bronze,.79,1.42,1)
  rosette(api,0,5.7,1.46,3.12)
 })
 const gate=motif('falling lock',api=>{
  const {slab,disc}=api
  for(let i=0;i<5;i++)slab(0,1.75*i,0,14.89,1.71,2.24,white,.72,1.29)
  for(let i=-5;i<=5;i++){
   const x=i*1.29
   slab(x,0,1.14,1.18,8.21,.37,wall,.72,.93)
   slab(x,1.44,1.37,.16,6.46,.31,bronze,.95,1.73,1)
   disc(x,.88,1.49,.41,.47,.27,bright)
  }
  for(let i of [.07,1.78,7.82])slab(0,i,1.38,14.48,.38,.68,bright,.84,1.54,1)
  rosette(api,0,4.93,1.91,3.71)
 })
 // A crown breaks away from its roots, twisting about the fractured bole.
 const tree=motif('falling banyan',({tube,quad})=>{
  const stem=[[0,0,0,1.8],[.81,2,.38,1.32],[.31,5,.18,1.37],[-.21,7,-.23,1.16],[.44,9,.07,1.12],[1.1,12,.57,1.05],[.93,16,-.06,.93],[.56,19,-.21,.74],[-.54,22,.11,.61],[-.1,26,-1.23,.21]]
  tube(stem,white,2,14)
  for(let j=0;j<8;j++){
   const u=j*tau/8
   tube(stem.map(([x,y,z,r],i)=>[x+cos(u+y*.2)*r*.93,y,z+sin(u+y*.2)*r*.93,.05+.215*(1-i*.085)]),j%3?wall:moss,2,5)
  }
  for(let j=0;j<10;j++){
   const y=9+j*1.33,z=(j%2?1:-1)*(2+hash(j)*3.83),x=-hash(j+6)*4.27
   tube([[.52,y,0,.47],[x*.57,y+2.36,z*.51,.31],[x,y+4,z,.24],[x-1,y+7,z*.97,.065]],wall,2)
   tube([[x*.57,y+2.36,z*.51,.31],[x-2.6,y+6,z*1.28,.06]],wall,2,5)
   for(let k=0;k<15;k++){
    const a=hash(k*4+j)*tau,p=[x-cos(a),y+5+hash(j+k*3)*3,z+sin(a)]
    quad([p,[p[0]-1,p[1]-.22,p[2]-.44],[p[0]-2+sin(a),p[1]+.3,p[2]-1],[p[0]-.5,p[1]+.85,p[2]-.56]],moss,.51,1.59)
   }
  }
 })
 const stump=motif('split trunk',({tube})=>{
  for(let j=0;j<14;j++){
   const a=tau*j/14
   tube([[cos(a)*3.13,-8,sin(a)*4,.91],[cos(a)*1.3,-2,sin(a)*1.31,.75],[cos(a),hash(j)*3,sin(a),.21]],wall,2,6)
  }
 })

 // All transforms are station-relative. Keep the river empty from 4770–5040,
 // where the ray overtakes the kayak.
 const statues=[[39,-1,.82],[180,1,1],[693,-1,.96],[1249,1,.94],[1850,-1,1.23],[2170,1,.9],[2380,-1,.72],[4120,-1,.87],[4320,0,1.94],[5108,0,1.08],[5378,0,.84]]
 const arches=[[83,1.09],[584,1.17],[997,1.01],[1224,1.11],[4102,1.12],[4356,1.15],[4460,1.07],[4715,1.2],[5166,1.09],[5421,1.12]]
 const city=[]
 for(let s of [48,120,196,699,1207,1297,1846,2118,2189,2390,4100,4153,4217,4288,4346,4408,4482,4546,4608,4674,4713,5070,5120,5183,5230,5310,5381,5434]){
  const lake=s>4000
  for(let j of both) {
   let w=hash(s+18*j)
   if(!lake&&w<.42)continue
   const scale=.72+w*(lake?1.02:.64)
   city.push([s+j*7,j,17+w*7,scale])
   if(lake&&w<.67)city.push([s+21,j,41+w*11,scale*1.69])
  }
 }
 const terraces=[]
 for(let s of [42,160,688,1253,1846,2184,4112,4248,4300,4371,4516,4565,4644,4702,5090,5151,5252,5341,5383]){
  for(let j of both)terraces.push([s+hash(s*j)*3,j])
 }
 const lining=[]
 for(let i=0;i<10;i++){
  const s=4490+i*22
  if(abs(s-4540)>14&&abs(s-4640)>14)lining.push(s)
 }
 for(let s of [4195,4222,4249,5210,5238,5320,5350])lining.push(s)
 const landmarks=[]
 function mark(s,draw,ahead=258){
  const p=road(s)
  landmarks.push({s,draw,p,ahead})
 }
 // Paired lanterns open in sequence along the waterline.
 const lamp=motif('lotus lantern',({quad,disc,slab})=>{
  slab(0,-.36,0,.85,.55,.85,bronze,.7,1.1,1,1.7)
  for(let i=0;i<8;i++){
   const a=tau*i/8
   const q=(da,r,h)=>[r*cos(a+da),h,r*sin(a+da)]
   quad([q(0,.17,.14),q(-.38,.77,.43),q(0,1,.94),q(.38,.77,.43)],bright,1,1.7,1)
   quad([q(0,.25,.22),q(-.19,.81,.5),q(0,1,.87),q(.19,.81,.5)],bright,1,1,3)
  }
  disc(0,1.06,0,.38,.73,.42,bright,3)
  disc(0,1.06,0,.38,.73,-.42,bright,3)
 },32)
 for(let s=4272;s<=4450;s+=13)mark(s,({x,y,z,bank},d)=>{
  const v=step(94,46,d)
  if(v>0)for(const j of both)lamp(x+j*6.12,y+.28+bank*j*6.12,z,v,0,0,bank)
 },102)
 for(const [s,j,x,r] of city)mark(s,({x:X,y,z})=>tower(X+j*max(x,10+r*6.63),y-1,z,r,0,-j*.38,.035*sin(s)))
 for(const [s,j] of terraces)mark(s,({x,y,z})=>wallbank(x+j*15,y,z,.93,0,-j*PI*.5),147)
 for(const [s,r] of arches)mark(s,({x,y,z})=>portal(x,y,z,r))
 for(const [s,j,r] of statues)mark(s,({x,y,z})=>{
  const off=(j===0?8.65:7.45)+r*5.36
  for(const h of both)if(!j||j===h)guardian(x+h*off,y-.27,z,r,.058,-h*(j?.65:.485))
 })
 for(const s of lining)mark(s,({x,y,z})=>{
  for(const j of both){
   const scale=.57+hash(s*j)*.23
   pillar(x+j*8.74,y-2,z,scale,0,-j*.24,.024*cos(s))
  }
 },169)
 // Fracture dust includes small chips tumbling into the channel at both banks.
 function chips(x,y,z,d,n,start=68,spread=30,r=6.3){
  if(d>start)return
  for(let i=0;i<n;i++){
   const a=hash(13*i),b=hash(i+491),c=hash(i+6),u=(start-d-spread*c)/34
   if(u<0)continue
   const h=y+u*(2+4*a-6.44*u)+3*(c-.5)
   if(h<-4)continue
   const X=r+a*2+u*(b*3.3-1.43)
   shard(x+(i%2?-1:1)*max(5.42,X),h,z+7.3*(b-.5)+1.3*u,.096+.51*b*b,3*u+i,u*5.27+a,i*.4+u*(a-.5)*7)
  }
 }
 mark(390,({x,y,z},d)=>{
  const t=sat((76-d)/82)
  const fall=.19+1.17*t**2.27+.31*step(6,-17,d)
  stump(x-9.44,y+5.49,z)
  tree(x-9.44,y+5.49,z,1,-.068,.078,-fall+.02*sin(d*.45)*step(96,74,d)*(1-t))
  chips(x,y+8,z,d,49,63,36,7)
 })
 mark(850,({x,y,z},d)=>{
  bridge(x,y,z)
  for(let i=-4;i<=4;i++){
   // Outer parapets hit the water first; the centre keystone is last.
   const a=abs(i),t=max(0,((a<3?26.4+1.08*a-.62*i:33+3.18*a*a+4*sin(i*2.81))-d)/32)
   const Y=y+9.11-4.52*t*t
   const X=x+2.22*i+i*.265*t
   const K=a<=2?max(y+5.87-5*step(-4,-17,d),Y):Y
   if(K<y-12)continue
   block(X,K,z-.91*t*sin(i),1,.062*t*cos(i),.19*t*sin(i),-.16*t*i)
  }
  chips(x,y+10,z,d,88,77,57,5.92)
 })
 mark(2210,({x,y,z},d)=>{
  frame(x,y,z)
  const opening=6.15-5.82*step(114,53,d)+4.37*step(36,4,d)
  const rumble=.12*sin(d*.76)*step(112,69,d)*step(-2,22,d)
  for(let j of both)doors(x+j*(opening+4),y+rumble,z,.97)
  chips(x,y+10.72,z,d,43,62,47,5.81)
 })
 for(let [s,j] of [[4540,-1],[4640,1]])mark(s,({x,y,z},d)=>{
  const t=sat((83-d)/87)
  const angle=.075+1.08*pow(t,2.27)+.63*step(8,-18,d)
  pillar(x+j*11.27,y+4.73,z,1.03,.026,0,j*angle)
  pillar(x+j*11.27,y-12,z,1.19,0,0,0,1.23,.792)
  pillar(x-j*9.4,y-1,z,.79,0,j*.24)
  chips(x,y+9,z,d,54,71,56)
 })
 mark(5280,({x,y,z},d)=>{
  frame(x,y,z)
  const t=sat((78-d)/75)
  const h=13.21-7.89*t*t+.41*step(4,0,d)*step(-5,0,d)-6.41*step(-6,-19,d)
  gate(x,y+h,z)
  chips(x,y+8,z,d,59,64,51)
 })
 return f=>{
  for(const o of all)o.count=0
  for(const l of landmarks){
   const d=l.s-f.s
   if(d<=l.ahead&&d>=-25)l.draw(l.p,d)
  }
  for(const o of all){
   o.visible=o.count>0
   if(o.visible)o.instanceMatrix.needsUpdate=true
  }
 }
}
