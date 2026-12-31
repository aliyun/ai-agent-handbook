import {shoulders} from './thermal.js'
// Mountain run. The same distance field feeds the crags, cliff shelves and
// their vegetation so a switchback never swings through the pilot's path.
export function aerie(T,scene,maps,road){
 const {PI,sin,cos,abs,floor,max,min,hypot,sqrt}=Math,tau=2*PI
 const sat=x=>max(0,min(1,x)),step=(a,b,x)=>(x=sat((x-a)/(b-a)),x*x*(3-2*x))
 const rise=(s,a,b,c,d)=>step(a,b,s)*step(d,c,s)
 const tint=x=>new T.Color(x)
 let seed=99407
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const cursor=new T.Object3D()
 const updates=[]
 function shape(p,c,u,i){
  const g=new T.BufferGeometry()
  g.setIndex(i)
  for(const [k,v,n] of [['position',p,3],['color',c,3],['uv',u,2]])if(v)g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  g.computeVertexNormals()
  return g
 }
 const lam=(map,extra={})=>new T.MeshLambertMaterial({map:map||null,side:T.DoubleSide,vertexColors:true,...extra})
 const mineral=lam(maps.rock,{emissive:0x080807})
 const turf=lam(maps.grass,{emissive:0x090b03})
 const needles=lam(null,{emissive:0x040602})
 // Small props use a compact sliding instance pool. Only a 6 m boundary
 // crossing refreshes buffers; there are no per-tree allocations on turns.
 const stores=[]
 function batch(geo,mat,reach,shadow=false,behind=32){
  const source=[]
  stores.push(()=>{
   source.sort((a,b)=>a[0]-b[0])
   const n=source.length
   const pos=new Float32Array(n),m=new Float32Array(n*16),c=new Float32Array(n*3)
   let cap=1
   for(let i=0,j=0;i<n;i++){
    const [s,matrix,color]=source[i]
    pos[i]=s;m.set(matrix,i*16);color.toArray(c,i*3)
    while(s-pos[j]>reach+behind+20)j++
    cap=max(cap,i-j+1)
   }
   source.length=0
   const o=new T.InstancedMesh(geo,mat,cap)
   o.frustumCulled=false;o.castShadow=shadow;o.receiveShadow=true
   o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage)
   scene.add(o)
   let old=-1,end=-1
   updates.push(s=>{
    let a=0,b=n
    while(a<b){const mid=(a+b)>>1;if(pos[mid]<s-behind)a=mid+1;else b=mid}
    b=a
    while(b<n&&pos[b]<s+reach)b++
    if(old===a&&end===b)return
    old=a;end=b;o.count=b-a;o.visible=!!o.count
    if(o.visible){
     o.instanceMatrix.array.set(m.subarray(16*a,16*b));o.instanceMatrix.needsUpdate=true
     o.instanceColor.array.set(c.subarray(3*a,3*b));o.instanceColor.needsUpdate=true
    }
   })
  })
  return (x,y,s,w,h,d,color,yaw=0,pitch=0,roll=0)=>{
   cursor.position.set(x,y,-s);cursor.rotation.set(pitch,yaw,roll,'YXZ')
   cursor.scale.set(w,h,d);cursor.updateMatrix()
   source.push([s,cursor.matrix.elements.slice(),typeof color==='number'?tint(color):color])
  }
 }
 // Overlapping ranges carve out two pronounced changes of cliff side. Keep
 // the opposite side open to the valley except at the narrow stone window.
 function ridge(j,s){
  if(j<0)return max(rise(s,-75,-25,123,214),rise(s,311,335,363,388),rise(s,431,517,631,707),rise(s,734,765,788,834))
  return max(rise(s,177,265,386,440),rise(s,688,710,728,746),rise(s,820,898,1006,1068))
 }
 function bank(j,s){
  const h=road(s),a=ridge(j,s),k=s+97*j
  const breadth=1.33+.52*sin(.063*k)+.27*sin(.18*k)+.17*sin(.31*k)+a*(1.91+.64*cos(k*.081))
  const lip=1.08*a-.47+.22*cos(.196*k)+.17*cos(.081*k)
  const apex=a*(31+12*sin(.047*k)+6*cos(.135*k)+3*sin(.51*k)+1.49*cos(1.12*k)+6*a)
  const y=h.y+j*h.width*h.bank-97*step(1121,1162,s)**2-155*step(240,64,s)-4.4*(1-a)-1.2
  return {x:h.x+j*(h.width+1.66+4*step(244,96,s)+2.8*(1-a)+.28*cos(k*.14)),y,w:h.width,a,lip,breadth,apex,k,slope:j*h.bank}
 }
 function sweep(soil){
  const p=[],c=[],uv=[],ix=[]
  const rings=soil?7:22,first=-48,last=1164
  for(let s=first;s<=last;s++)for(const j of [-1,1]){
   const b=bank(j,s),{x,y,a,lip,breadth,apex,k,slope,w}=b
   const start=p.length/3
   let L=0,X=0,Y=0
   const sun=.93+.095*sin(.27*k)+.06*cos(.12*k)+.048*cos(.92*k)
   for(let n=0;n<rings;n++){
    let dx,dy,light
    if(soil){
     const t=n/(rings-1)
     dx=t*(breadth+.24)-.2
     dy=(n?0:-.105)+t*(.19+slope)+lip*t*t+.12*sin(t*PI)*(.54+sin(.64*k)+cos(k*.23))+.085*(random()-.7)
     if(n===0)dy=-.119
     light=(.49+.51*sin(t*2.72)+.095*cos(k*.48+t*4))*(.88+.19*random())
    }else if(n<3){
     dx=breadth+[10,2.7,-.28][n]+(n<2?2.2*(random()-.5):0)
     dy=[-135,-24,-.42][n]+lip
     light=[.21,.51,.54][n]
    }else{
     const t=(n-3)/(rings-4)
     const f=sin(.29*k+1.37*t)*.78+.41*cos(.83*k+t*2.35)+.39*sin(k*1.84-t*5)+.23*sin(k*2.18+t*17)
     const lean=.62*cos(t*22+.04*k)+.27*sin(t*57+.21*k)
     const fault=(.63*f+.55*lean+.39*(random()-.5))*min(1,t*7)*(.41+sqrt(a)*1.74)
     dx=breadth-.36+max(-breadth+.7,1.15*t+9.3*t*t*t*a+fault)
     dy=lip+.08+slope+(apex+.25)*t+.56*sin(t*PI)*(sin(.23*k+t*2)+random()-.5)
     light=(.84+.18*t+.12*cos(k*.47+21*t)+.08*random()-.088*f)*(.82+.18*a)
     if(n===3)light=.56
     if(n===rings-2){dx+=2;dy+=a;light=1.18}
     if(n===rings-1){dx+=16;dy=-41;light=.44}
     dx=max(0,dx)
    }
    if(n)L+=hypot(dx-X,dy-Y)
    if(!soil&&n===3)L=0
    X=dx;Y=dy
    p.push(x+j*dx,y+dy,-s)
    const lum=light*sun
    if(soil){
     const dry=.5+.31*cos(k*.114)+.17*sin(k*.56)
     c.push(lum*(.9+.3*dry),lum*(1.12-.03*dry),lum*(.93-.16*dry))
     uv.push(dx/3.24,s/3.24)
    }else{
     const moss=n>2&&n<6?.42:0
     c.push(lum*(1.24-moss),lum*(1.19+moss*.3),lum*(1.11-.33*moss))
     uv.push(s/8.25,n<3?(dy+lip)/9:((dy-lip)*.82+.18*L)/8.67)
    }
    if(n&&s>first){
     const A=start+n-1,B=A+1,C=A-rings*2,D=C+1
     if(j>0)ix.push(C,D,A,D,B,A)
     else ix.push(C,A,D,D,A,B)
    }
   }
  }
  const g=shape(p,c,uv,ix)
  const o=new T.Mesh(g,soil?turf:mineral)
  o.frustumCulled=false;o.castShadow=!soil;o.receiveShadow=true;scene.add(o)
  updates.push(s=>{
   const L=max(s-24,first),R=min(s+312,last),stride=(rings-1)*12
   o.visible=L<R
   if(o.visible)g.setDrawRange((L-first)*stride,(R-L)*stride)
  })
 }
 sweep(true);sweep(false)
 // Fractured granite outcrops. The waviness follows the rock's vertical
 // bedding and thin ledges accumulate a little moss at their upper edges.
 function massif(N,M,profile,repeat){
  const p=[],c=[],uv=[],ix=[]
  for(let k=0;k<=M;k++){
   const t=k/M
   for(let h=0;h<=N;h++){
    const a=tau*(h%N)/N,e=sin(5*a+1.3*t),l=cos(3*a-.9*t)
    const r=profile[k]*(1+.123*e+.097*l+.094*sin(11*a+13*t)+.053*cos(14*a-4*t))
    const x=r*cos(a)+.073*sin(8*t),z=r*sin(a)+.054*t
    const y=t-.5+.064*profile[k]*(sin(4*a+3*t)+.43*sin(8*a-4*t))
    p.push(x,y,z)
    const light=(.72+.54*t+.128*e+.08*l)*(.95+.07*cos(20*t+2*a))
    const moss=repeat>1?step(.79,.94,t):0
    c.push(light*(1.14-.52*moss),light*(1+.1*moss),light*(.94-.42*moss))
    uv.push(h*repeat/N,(y+.5)*repeat*.76)
    if(k&&h){
     const b=k*(N+1)+h,d=b-N-1
     ix.push(d-1,b-1,d,d,b-1,b)
    }
   }
  }
  return shape(p,c,uv,ix)
 }
 const big=massif(15,13,[0,.43,.69,.83,.85,.92,.84,.96,1,.83,.78,.63,.55,0],5)
 const loose=massif(9,6,[0,.77,.97,1,.95,.58,0],1.5)
 const chip=massif(6,3,[0,1,.8,0],.83)
 const peak=batch(big,mineral,355,true,63)
 const block=batch(loose,mineral,169,true)
 const flint=batch(chip,mineral,82)
 const billboard=(map,reach)=>{
  const geo=new T.PlaneGeometry(1,1)
  return batch(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.4}),reach,false,63)
 }
 const thicket=billboard(maps.pine,272),isle=billboard(maps.island,366)
 const forestPalette=[0xdadfc3,0xc9d2bf,0xf4efda,0xafd0bd,0xc9d7c2]
 function copse(x,y,s,j,w,h){
  const t=random()*1.2-.35
  const m=forestPalette[floor(random()*forestPalette.length)]
  thicket(x,y+h*.37,s,w,h,1,m,-j*t)
  thicket(x-.14*w*j,y+h*.32,s-.14*w,w*.88,h*.79,1,m,-j*(t+1.39))
 }
 // Stagger crossed sprays of needles, with independent yaw across each stand.
 const pine=batch(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:maps.pine,side:T.DoubleSide,alphaTest:.24}),154,true)
 function tuft(heads){
  const p=[],c=[],ix=[]
  function point(x,y,z,r,g,b){p.push(x,y,z);c.push(r,g,b);return p.length/3-1}
  for(let i=0;i<24;i++){
   const a=i*2.4+.68*random(),r=random()*.29
   const x=cos(a)*r,z=sin(a)*r
   const h=.45+.79*random(),w=.028+random()*.046,drift=.19+.58*random()
   const dx=w*cos(a),dz=w*sin(a)
   const X=x*1.85+drift*.31,Z=z*1.85
   const base=point(x+dz,0,z-dx,.042,.064,.012)
   point(x-dz,0,z+dx,.046,.091,.017)
   point(x*1.29+dz*.63,h*.61,z*1.29-dx*.63,.22,.366,.054)
   point(x*1.29-dz*.63,h*.61,z*1.29+dx*.63,.24,.367,.053)
   point(X,h,Z,.46,.486,.087)
   ix.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4)
   if(heads&&i%3===0){
    const white=i%2===0,b=white?.71:.03
    const id=point(X,h+.112,Z,1,.58,.062)
    for(let k=0;k<5;k++){
     const a=k*tau/5
     point(X+.1*cos(a),h+.084,Z+.1*sin(a),1.25,white?1.1:.58,b)
     ix.push(id,id+k+1,id+(k+1)%5+1,base+4,id+k+1,id+(k+1)%5+1)
    }
   }
  }
  return shape(p,c,null,ix)
 }
 const grass=batch(tuft(false),needles,63)
 const flowers=batch(tuft(true),needles,56)
 for(const j of [-1,1]){
  // Groups of converging ridges give frequent near/far scale cues.
  for(let s=-15;s<1118;s+=11+random()*18){
   const b=bank(j,s)
   if(b.a<.17)continue
   const size=4+random()*7
   const h=(b.apex+17+random()*17)
   const x=b.x+j*(size*1.36+6+random()*4)
   peak(x,b.y+b.apex+.4*size-h*.5,s,size,h,size*1.3,0xeee2c9,tau*random(),.05,-.07*j)
   copse(x-j*size*.29,b.y+b.apex-size*.42,s,j,size*1.75,size*1.41)
  }
  for(let s=-30;s<1110;s+=3.59+random()*3.72){
   const b=bank(j,s)
   if(b.a>.087||random()<.24){
    const w=.59+random()**1.8*2.3
    const h=w*(1.31+random()*.71+b.a)
    const x=b.x+j*(w*1.13+.48+random())
    block(x,b.y+.21*h-.35,s,w,h,w*(.75+.39*random()),0xe6e3c8,tau*random(),.09,.13*random()-.067)
   }
   if(b.a>.13&&random()<.54)copse(b.x+j*(b.breadth+1.56),b.y-.39,s,j,5.44+random()*4,7+random()*6)
   if(random()<(b.a>.13?.64:.24)){
    const h=3.56+9.2*random(),w=min(h*(.67+.32*random()),(b.w-2.63+b.breadth*.37)*2.34)
    const x=b.x+j*(.61+b.breadth*.37)
    const a=random()*.67-.1
    pine(x+j*w*.1,b.y+.43*h,s,w,h,1,forestPalette[floor(random()*5)],-j*a,.018*cos(s),-.042*j)
    pine(x+j*w*.09,b.y+.37*h,s+.27,w*.89,h*.88,1,0xadbdb2,-j*(a+1.32),0,.019*j)
   }
  }
  for(let s=-13;s<1121;s+=.44+random()*.68){
   const b=bank(j,s)
   const t=random()*.82,dist=max(.01,t*b.breadth-.18)
   const x=b.x+j*dist,y=b.y+t*(.19+b.slope)+b.lip*t*t
   const scale=.15+.76*random()**1.8
   const colors=[0xfaeebb,0xb4c78a,0xced99c,0xfcd47f]
   const fn=random()<.18?flowers:grass
   fn(x,y-.12,s,scale*1.3,scale,scale,colors[floor(random()*4)],tau*random())
   if(random()<.61){
    const q=.079+.43*random()**2
    flint(x+j*q,y-.064,s-.13,q,q*(.65+random()),q*.74,0xbebcb5,tau*random(),-.23,.18*random())
   }
  }
 }
 // A natural window over the first change of ridge. All lower blocks are
 // tilted away from the pass; the lintel leaves ample clearance for jumps.
 const arch=road(350)
 for(const j of [-1,1]){
  peak(arch.x+j*12.4,arch.y+1,350,5.5,32,5.9,0xbac5b1,.13*j,.04,.18*j)
  for(let i=0;i<7;i++){
   const s=345+i*1.85,p=road(s)
   block(p.x+j*(9.1+random()*3.7),p.y+6.41+3.11*random(),s,3.76,5.86+random()*4,3.24,0xc3c4ad,.21,-.19,.39*j)
  }
  copse(arch.x+j*9.93,arch.y+12.72,350,j,15,14)
 }
 block(arch.x,arch.y+14,350,13.6,8.6,5.7,0xddd6c2,.081,.02,.104)
 copse(arch.x,arch.y+16.55,350,1,11,6.3)
 // Broken mountain chains at altitude. Far ones are painterly silhouettes;
 // closer outcrops have real tapered rock roots and a sparse tree canopy.
 for(let s=24;s<3870;s+=39+random()*57){
  const j=random()<.5?-1:1,p=road(s)
  const pass=s<1145,fly=s>2460&&s<3650
  if(fly&&random()<.59)continue
  const w=12+random()*(pass?31:15)
  const gap=w*1.41+28+random()*45+(fly?33:0)
  const x=p.x+j*gap
  const h=(pass?5.8:2.28)*w
  const top=p.y-134*step(245,33,s)+(pass?random()*57-29:random()*47-8)-(fly?39:0)
  peak(x,top-h*.5,s,w,h,w*(.8+.46*random()),0xeae6d8,tau*random(),.049,-.062*j)
  copse(x,top-.088*h,s,j,w*1.49,w*.91)
  for(let k=0;k<5;k++){
   const a=k*2.4,b=(.067+.32*random())*w
   const q=top-(.26+random()*.52)*h
   block(x+w*.94*cos(a),q,s+.87*w*sin(a),b,2.7*b,b,0xe3e7df,tau*random(),.32,.24)
  }
  if(s>1010){
   const d=34+random()*48
   isle(p.x-j*(99+d*.74),p.y+random()*71-33-(fly?61:0),s+38,d,d*(.76+.51*random()),1,0xfcf9f7,j*.45)
  }
 }
 // Floating cliff spurs frame the entrance and the turbine field.
 for(const [a,b] of [[40,126],[1160,1540],[1740,2060],[2180,2590],[3580,3840]]){
  for(let s=a;s<b;s+=23+random()*24){
   const p=road(s),j=random()<.5?-1:1,r=4.7+random()*5.3
   const x=p.x+j*(12+r*1.86+10*random()),height=34+random()*47
   const y=p.y+23*random()-12
   peak(x,y-height*.49,s,r,height,r*.88,0xd5d5c0,random()*1.8)
   copse(x,y-r*.41,s,j,r*1.47,r*1.3)
   for(let m=0;m<8;m++){
    const u=PI*.25*m,o=(.24+random()*.32)*r
    block(x+r*.83*cos(u),y-r*(.82+random()*1.8),s+.71*r*sin(u),o,o*2.87,o,0xcdd2c3,m*.34)
   }
  }
 }
 // Elevated islands flank the two vertical wind chimneys.
 for (const [x,y,z,w,h] of shoulders){
  peak(x,y-h*.5,z,w*.48,h,w*.46,0xeae0c5,.32,-.017,.032)
  copse(x,y-.13*h,z,1,w,.46*w)
  for(let n=0;n<6;n++){
   const a=n*2.4
   block(x+w*.39*cos(a),y-h*(.29+.029*n),z+w*.38*sin(a),w*.14,w*.45,w*.16,0xcecbc1,a,.32,.12)
  }
 }
 stores.forEach(build=>build())
 // The two rockslides are locked to impact distance, including when the
 // rider boosts through them. Debris is already clear when the camera arrives.
 function pool(g,m,n){
  const o=new T.InstancedMesh(g,m,n)
  o.frustumCulled=false;o.visible=false
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o)
  return o
 }
 function put(o,x,y,s,w,h,d,yaw=0,pitch=0,roll=0){
  cursor.position.set(x,y,-s);cursor.rotation.set(pitch,yaw,roll,'YXZ')
  cursor.scale.set(w,h,d);cursor.updateMatrix()
  o.setMatrixAt(o.count++,cursor.matrix)
 }
 const slide=pool(loose,mineral,18),chips=pool(chip,mineral,96)
 slide.receiveShadow=slide.castShadow=chips.receiveShadow=true
 const n=64,rgba=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  const x=(i%n+.5)/n*2-1,y=(floor(i/n)+.5)/n*2-1
  const s=.86+.094*sin(9*x+3*y)*sin(11*y-6*x)+.07*random()
  const k=.77+.14*y+.09*random()
  rgba.set([249*k,234*k,213*k,230*step(s,0,hypot(x,y))],4*i)
 }
 const mask=new T.DataTexture(rgba,n,n)
 mask.magFilter=mask.minFilter=T.LinearFilter;mask.colorSpace=T.SRGBColorSpace;mask.needsUpdate=true
 const mist=pool(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mask,transparent:true,opacity:.59,depthWrite:false}),52)
 const seeds=Array.from({length:96},()=>Array.from({length:8},random))
 const effects=[slide,chips,mist]
 let previous=-Infinity
 return f=>{
  const s=f.s,key=floor(s/6)*6
  if(previous!==key){
   previous=key
   for(const update of updates)update(key)
  }
  const j=s<742?-1:1,at=j<0?610:980
  const d=at-s
  if(d>157||d< -25){
   for(const o of effects)o.visible=false
   return
  }
  for(const o of effects)o.count=0
  const p=road(at),q=road(at+5)
  const u=sat((113-d)/89),r=max(0,(24-d)/27)
  const x=j*(12.5-10.36*u-15.64*r),z=at+3.7*sin(PI*u)-3.2*r
  const y=4.6+(j>0?21:27)*(1-u*u)+r*(7.7-8.3*r)
  put(slide,p.x+x,p.y+y,z,4.83,9.66,4.56,u*2.1+r*3,u*.91+r*.7,j*(u*1.74+r*2.49))
  for(let i=0;i<96;i++){
   const [a,b,c,g,h,k,l,m]=seeds[i]
   const impact=i<54?(25+a*49):(18+a*7)
   const age=(impact-d)/29
   const scatter=i>=54
   if(age<(scatter?0:-2.04)||age>2)continue
   const x0=(scatter?1.6:11)*j
   const t=max(0,age),fall=sat(1+age*.5)
   const dx=scatter?x0+j*(b-.66)*t*22:x0-j*(fall*(6+5*b)+t*(14*c+8))
   const H=scatter?.47:1.03
   const y0=H+(1-fall*fall)*(18+g*16)+(8+13*h)*t-15*t*t
   const atZ=at+(scatter?3:13)*(k-.5)+l*t*6
   const w=(scatter?.09:.16)+(i<14?1.93:.59)*m*m
   if(atZ-s<5&&abs(dx)<4.8&&y0<6)continue
   put(i<14?slide:chips,p.x+dx,p.y+y0,atZ,w,w*1.76,w*.81,7*l*age,3*t+11*c,j*age*5.21)
  }
  const yaw=-Math.atan2(q.x-p.x,5)
  for(let i=0;i<52;i++){
   const [a,b,c,g,h,k,l]=seeds[i]
   const t=(i<21?66-34*a-d:26-8*a-d)/39
   if(t<=0||t>1.7)continue
   const size=(2.8+11*c)*step(0,.34,t)*step(1.7,.82,t)
   const x=(i<21?8.6:1.3)+t*16*(b-.72)
   const y=(i<21?3.1:1)+t*(.67+6*h)
   put(mist,p.x+j*x,p.y+y,at+11*(k-.5),size,size*.79,1,yaw,0,l*6+t*g)
  }
  for(const o of effects){o.visible=!!o.count;o.instanceMatrix.needsUpdate=true}
 }
}
