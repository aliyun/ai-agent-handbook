// Riparian forest. All placements are functions of distance along the stream.
// The shoreline is continuous even where the water banks; rock, twig and
// epiphyte batches share station windows and have no per-frame allocations.
export function canopy(T,scene,maps,centerline,waterline) {
 const {sin,cos,sqrt,PI,floor,max,min,abs,hypot}=Math, tau=2*PI
 let seed=235807
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const mix=(a,b,x)=>a+(b-a)*x
 // Cache the swept corridor once. One-metre chords interpolate to within
 // a few millimetres on the sharpest turns without recomputing the course.
 const curve=Array.from({length:5901},(_,i)=>{
   const s=i-150,h=centerline(s)
   if(waterline&&((s>1040&&s<1145)||(s>1890&&s<1995)||(s>3550&&s<3680)))return {...h,y:waterline(s),level:h.y}
   return {...h,level:h.y}
 })
 const road=s=>{
   const k=floor(s),t=s-k,a=curve[k+150],b=curve[k+151]
   if(!a||!b)return centerline(s)
   if(!t)return a
   return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),level:mix(a.level,b.level,t),bank:mix(a.bank,b.bank,t),width:mix(a.width,b.width,t)}
 }
 const step=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
 const air=s=>step(2640,2740,s)*step(4080,3950,s)
 const gold=s=>step(4020,4280,s)
 const lake=s=>step(4730,4810,s)*step(5100,5020,s)
 const v=(...args)=>new T.Vector3(...args)
 const color=h=>new T.Color(h)
 const ranges=[]
 const lam=(map,extra={})=>new T.MeshLambertMaterial({map:map||null,side:T.DoubleSide,...extra})
 const geometry=(p,c,u,i)=>{
   const g=new T.BufferGeometry()
   for(const [k,a,n] of [['position',p,3],['color',c,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
   g.setIndex(i); g.computeVertexNormals()
   return g
 }
 function ribbon(g,m,locations,range,cast=false){
   const obj=new T.Mesh(g,m)
   obj.frustumCulled=false;obj.castShadow=cast;obj.receiveShadow=true;scene.add(obj)
   ranges.push(s=>{
     let l=0,r=locations.length
     const start=s-36,stop=s+range
     while(l<r){const mid=(l+r)>>1; if(locations[mid][0]<start)l=mid+1;else r=mid}
     let end=l
     while(end<locations.length&&locations[end][0]<stop)end++
     const a=l<locations.length?locations[l][1]:g.index.count,b=end<locations.length?locations[end][1]:g.index.count
     g.setDrawRange(a,b-a);obj.visible=b>a
   })
 }
 const pivot=new T.Object3D()
 // Prepack station buckets so entering a bend only streams matrices and tints.
 function scatter(geo,mat,range,cast=false){
   const cells=new Map()
   let inst
   ranges.push(s=>{
     if(!inst){
       let cap=1
       const head=floor(range/10)
       for(let n=0;n<=540;n++){
         let count=0
         for(let j=n-4;j<=n+head;j++)count+=cells.get(j)?.n||0
         cap=max(cap,count)
       }
       for(const bucket of cells.values())bucket.data=new Float32Array(bucket.data)
       inst=new T.InstancedMesh(geo,mat,cap)
       inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
       inst.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage)
       inst.frustumCulled=false;inst.castShadow=cast;inst.receiveShadow=true
       scene.add(inst)
     }
     let count=0
     const a=inst.instanceMatrix.array,b=inst.instanceColor.array
     for(let j=s/10-4;j<=(s+range)/10;j++){
       const bucket=cells.get(j)
       if(!bucket)continue
       const list=bucket.data
       for(let k=0;k<list.length;k+=19){
         let q=count*16
         for(let t=0;t<16;t++)a[q++]=list[k+t]
         b[count*3]=list[k+16];b[count*3+1]=list[k+17];b[count*3+2]=list[k+18];count++
       }
     }
     inst.visible=!!count;inst.count=count
     if(count){inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true}
   })
   return (x,y,s,dx,dy,dz,shade,yaw=0,pitch=0,roll=0)=>{
     const j=floor(s/10)
     let bucket=cells.get(j)
     if(!bucket)cells.set(j,bucket={n:0,data:[]})
     pivot.position.set(x,y,-s);pivot.rotation.set(pitch,yaw,roll,'YXZ')
     pivot.scale.set(dx,dy,dz);pivot.updateMatrix()
     // Swept width check at each near leaf tip and gravel edge.
     const p=geo.attributes.position
     if(p.count<=32&&s<5580){
       const h=road(s),side=Math.sign(x-h.x),extent=max(dx,dy,dz)
       if(abs(x-h.x)<4.5+2*extent&&y-h.level<7+2*extent){
         const a=pivot.matrix.elements
         let nudge=0
         for(let i=0;i<p.count;i++){
           const xx=p.getX(i),yy=p.getY(i),zz=p.getZ(i)
           const q=road(s-(a[2]*xx+a[6]*yy+a[10]*zz))
           const py=y+a[1]*xx+a[5]*yy+a[9]*zz
           if(py>q.level+6.5||py<q.level-2)continue
           const px=x+a[0]*xx+a[4]*yy+a[8]*zz
           nudge=max(nudge,4.1-side*(px-q.x))
         }
         a[12]+=nudge*side
       }
     }
     const c=typeof shade==='number'?color(shade):shade
     bucket.data.push(...pivot.matrix.elements,c.r,c.g,c.b);bucket.n++
   }
 }
 // A continuous, asymmetric river cut. Bedding, talus and dark wet lower
 // strata are generated separately rather than stretching one tall texture.
 const stone=lam(maps.rock,{vertexColors:true})
 function cliff(){
   const p=[],c=[],uv=[],i=[],loc=[]
   const ds=1.8
   for(let r=-33;r<=3170;r++){
     const s=r*ds,h=road(s),a=air(s),city=gold(s),sprawl=lake(s)
     loc.push([s,i.length])
     for(const j of [-1,1]){
       const k=j*37+s, facet=(.52+.24*sin(k*.028)+.21*sin(k*.087)+.16*cos(k*.052))
       const crest=3.4+max(0,facet)**1.8*(city?22:s<1340?42:64)
       const out=8+3*sin(k*.075)+1.2*sin(k*.29)
       const lip=1.24+.36*cos(k*.3)+.8*rand()
       const rise=(1-a)*(1-.68*sprawl)
       const tilt=max(.5,crest*rise)
       const ht=h.y+j*h.width*h.bank-115*a*a
       const w=h.width+14*a+(.65*sin(k*.47)+.63*cos(k*.18)+.41*rand())
       const shade=.8+.18*sin(k*.28)+.16*sin(k*.063)+.14*rand()
       const section=[
         [-1.4,-9,.11],[-1,-.6,.27],[-.4,.14,.5],[.45,lip*.63,.68],[1.6,lip,.75],
         [3.3,lip+.5,.78],[3.6,tilt*.25+1.8,.56],[2.25,tilt*.43+1.9,.59],
         [4.7,tilt*.58+2,.73],[5.4,tilt*.68+2,.8],[out,tilt*.9+2,.82],
         [out+3,tilt+1.5,1],[out+9,tilt+.6,.89],[out+27,-33,.28]
       ]
       if(a===1)continue
       const prev=air(s-ds)
       let d=0
       for(let t=0;t<section.length;t++){
         const [dx,y,l]=section[t]
         const n=p.length/3
         const far=t>=5
         const x=max(4.7,w+dx+(far?2.1:.8)*(rand()-.45))
         const y0=y+ht+(far?1.4:.28)*(rand()-.5)
         p.push(h.x+j*x,y0,-s)
         const lum=shade*l*(.84+.3*rand())
         c.push(lum*(t>=3&&t<6?.73:1),lum*(t>=3&&t<6?1.24:1),lum*(t<=2?1.1:.87))
         if(t)d+=hypot(dx-section[t-1][0],y-section[t-1][1])
         uv.push(s/12,d/12)
         if(r> -33&&prev<1&&t){
           const q=n-section.length*2
           if(j<0)i.push(q-1,n-1,n,q-1,n,q)
           else i.push(q-1,n,n-1,q-1,q,n)
         }
       }
     }
   }
   ribbon(geometry(p,c,uv,i),stone,loc,218,true)
 }
 cliff()
 // Weathered rock silhouettes, low outcrops and the inverted roots of islands.
 const rockGeo=(segments,layers,profile,repeat,point)=>{
   const p=[],c=[],u=[],i=[]
   for(let l=0;l<=layers;l++){
     const t=l/layers,offset=.09*sin(t*9),ring=1+.08*cos(l*3)
     for(let k=0;k<=segments;k++){
       const a=(k%segments)/segments*tau
       const r=profile[l]*ring*(.94+.11*sin(a*3+t)+.083*cos(a*5)+.11*sin(a*13+17*l))
       p.push(r*cos(a)+offset,t+.054*sin(a*4+l+2)*profile[l],r*sin(a))
       const lum=(.37+.75*step(.1,.89,t))*(.76+.19*ring+.13*sin(a*4+l))
       c.push(lum*(point&&t>.7?.8:1),lum*(point&&t>.75?1.18:1),lum*.91)
       u.push(k/segments*repeat,t*repeat*.79)
       const v=l*(segments+1)+k
       if(k<segments&&l<layers)i.push(v,v+segments+1,v+1,v+1,v+segments+1,v+segments+2)
     }
   }
   return geometry(p,c,u,i)
 }
 const high=scatter(rockGeo(13,10,[0,.43,.58,.8,.99,1,.92,.99,.92,.81,0],4,true),stone,242,true)
 const boulder=scatter(rockGeo(9,5,[.1,.92,1,.97,.69,0],1.4,false),stone,129,true)
 const pebble=scatter(rockGeo(6,3,[.13,1,.86,0],1,false),stone,75)
 // Distinct tree crowns use a noisy, cut-out broadleaf silhouette, with
 // bright upper leaves to make the top of the forest read against the sky.
 function broadleaf(){
   if(typeof document==='undefined')return maps.leaf
   const b=document.createElement('canvas');b.width=b.height=384
   const g=b.getContext('2d')
   for(let k=0;k<175;k++){
     const a=rand()*tau,r=sqrt(rand()),x=188+146*r*cos(a),y=197+140*r*sin(a)
     const tint=(.43+rand()*.42)*(1.4-y/440)
     for(let t=0;t<36;t++){
       const angle=rand()*tau,ring=rand()*32
       const l=tint*(.67+.48*rand())
       g.fillStyle='rgb('+floor(l*203)+','+floor(l*248)+','+floor(l*163)+')'
       g.beginPath()
       g.ellipse(x+cos(angle)*ring,y+sin(angle)*ring,3.3+rand()*7,1.3+rand()*4,angle-.61*rand(),0,tau)
       g.fill()
     }
   }
   const tex=new T.CanvasTexture(b);tex.colorSpace=T.SRGBColorSpace
   return tex
 }
 const saved=seed, crownMap=broadleaf()
 seed=saved
 const foliage=map=>lam(map,{alphaTest:.39,emissive:0x071006})
 const crown=scatter(new T.PlaneGeometry(1,1),foliage(crownMap),179)
 const frondGeo=new T.PlaneGeometry(1,1,1,3)
 const xyz=frondGeo.attributes.position
 for(let i=0;i<xyz.count;i++){
   const y=xyz.getY(i)+.5
   xyz.setXYZ(i,xyz.getX(i),1.32*y-.68*y*y,y*y*.71)
 }
 frondGeo.computeVertexNormals()
 const frond=scatter(frondGeo,foliage(maps.leaf||crownMap),103)
 const twig=scatter(new T.PlaneGeometry(1,1),foliage(maps.leaf||crownMap),93)
 const bloom=scatter(new T.OctahedronGeometry(1),lam(null,{emissive:0x301300}),59)
 function clump(x,y,s,w,h,n=4){
   const tan=rand()
   const shade=color(tan<.25?0x6d9148:tan<.56?0x89af56:tan<.77?0xa1b764:0x53773b).multiplyScalar(1.66)
   for(let k=0;k<n;k++){
     const a=tau*k/n
     crown(x+cos(a)*w*.19,y+h*(rand()*.42-.14),s+sin(a)*w*.21,w*(.79+.29*rand()),h*(.87+.25*rand()),1,shade,PI*k/n+rand()*.42,rand()*.91-.4,rand()*.9-.45)
   }
 }
 function fern(x,y,s,w,n){
   const angle=tau*rand(),tint=rand()
   const shade=color(tint<.22?0xc5ea86:tint<.5?0xfbffbc:tint<.75?0xb8dfa9:0xd7ffed).multiplyScalar(1.22+.26*rand())
   for(let a=0;a<n;a++){
     const t=angle+a*2.4
     const h=w*(.67+.48*rand())
     frond(x,y,s,h*(.67+.3*rand()),h,h,shade,t,rand()*.92-.4,.44*rand()-.22)
   }
   if(w<2.4&&tint<.12)for(let k=0;k<5;k++){
     const u=w*k*.076
     bloom(x+w*.1*sin(k*PI),y+.53*w+u,s+u*.48,w*.052,w*.123,w*.06,k>2?0xffb428:0xe14812,0,.38,(-1)**k*.53)
   }
 }
 // Bending trunks, buttress roots and lianas share one clipped bark mesh.
 // All coordinates are local to each tree, so a rapidly climbing river can't
 // accidentally bend the trees to match the slope of the waterfall.
 function forest(){
   const p=[],c=[],uv=[],ii=[],loc=[]
   const tube=(points,rad,n=5,steps=points.length-1,tint=1)=>{
     const line=new T.CatmullRomCurve3(points)
     let ax=v(.35,0,1),prev=null,travel=0
     const length=points.length-1
     for(let k=0;k<=steps;k++){
       const u=k/steps,q=line.getPoint(u),tg=line.getTangent(u)
       if(prev)travel+=prev.distanceTo(q)
       prev=q
       const az=tg.clone().cross(ax).normalize()
       ax=az.clone().cross(tg).normalize()
       const h=min(length-1,floor(length*u)),r=mix(rad[h],rad[h+1],u*length-h)
       for(let m=0;m<=n;m++){
         const angle=(m%n)/n*tau+.14*sin(k*.7)
         const R=r*(1+.11*sin(3*angle+k*.3)+.075*sin(k*.7+angle))
         const pt=q.clone().addScaledVector(ax,R*cos(angle)).addScaledVector(az,R*sin(angle))
         p.push(pt.x,pt.y,pt.z)
         const l=(.68+.21*sin(angle*3)+.23*rand())*tint
         c.push(l,l*1.05,l*.95)
         uv.push(m/n,travel/(2*rad[0]+.12))
         if(m&&k){
           const a=p.length/3-1,b=a-n-1
           ii.push(b-1,b,a,b-1,a,a-1)
         }
       }
     }
   }
   // Liana roots are attached at sampled points on the same cubic as the bough.
   function vine(origin,maxLength,islet=false){
     const length=(.33+.67*rand())*maxLength
     if(length<.65)return
     const points=[]
     const radius=(islet?.104:.075)*(.51+rand())
     for(let k=0;k<5;k++){
       const p=origin.clone()
       p.x+=sin(k*1.91)*k*.06;p.z+=sin(k*.56)*k*.093;p.y-=k*length*.25
       points.push(p)
       if(k<4&&rand()<.74)twig(p.x,p.y,-p.z,.4+rand()*.57,.65+.34*rand(),1,0xdaffb2,rand()*PI,.12,PI+.5-rand())
     }
     tube(points,[radius*1.4,radius,radius*.81,radius*.62,.009],3,4,.83)
   }
   function tree(s,j,base,scale,arch,islet=false){
     const P=(x,y,z)=>v(base.x-j*x*scale,base.y+y*scale,base.z-z*scale)
     const twist=rand()*1.4-.7
     const trunk=[P(-.4,-1.85,0),P(.41,1.23,.3),P(.82,3.8,twist),P(.28,6.5,.17),
                  P(1.4,8.8,-twist),P(3,10.4,-.58),P(3.7,12,-1.3)]
     tube(trunk,[2.15,1.56,1.17,1.04,.77,.42,.13].map(t=>t*scale),8,11)
     for(let x=0;x<4;x++){
       const z=(x%2?1:-1)
       const d=(1+rand()*.7)*z
       const points=[trunk[2],P(.4+rand(),2,d),P(rand()*1.5,.61,d*1.49),P(.75+rand(),-2.22,d*2.42)]
       tube(points,[.42,.65,.44,.09].map(t=>t*scale),5,5)
     }
     const branch=arch?min(16,(abs(base.x-road(s).x)+3)/scale):4.5+rand()*1.72
     for(let k=0;k<3;k++){
       const dx=k===0?branch:k===1?-3.13:1.1
       const dz=k===0?twist:k===1?3.4:-5.4
       const limb=[trunk[3+(k%2)],P(dx*.44,8.8,dz*.19),P(dx*.65,10.2,dz*.46),P(dx*.9,10.6+rand()*1.7,dz*.93),P(dx,12.2+rand()*3,dz)]
       tube(limb,[.89,.72,.52,.36,.063].map(t=>t*scale),5,6)
       const t=limb[4]
       clump(t.x,t.y,-t.z,scale*(7.4+rand()*3),scale*6,5)
       fern(limb[1].x,limb[1].y+.22*scale,-limb[1].z,scale*2.3,4)
       const line=new T.CatmullRomCurve3(limb)
       for(let m=0;m<(k===0?8:3);m++){
         const o=line.getPoint(.14+.72*rand())
         const reach=road(-o.z)
         const center=abs(o.x-reach.x)<5.8
         const limit=o.y-reach.y-(center?6.93:1.1)
         vine(o,min(7*scale,limit))
       }
     }
     if(islet)for(let k=0;k<7;k++)vine(P(rand()*3,-.34,rand()*6-3),10*scale,true)
   }
   for(let s=14;s<5590;s+=s<1450?19+rand()*23:23+rand()*29){
     const h=road(s),a=air(s),r=rand()
     const j=rand()<.5?-1:1
     if(a>.02||lake(s)>.1)continue
     if((s>990&&s<1350)||(s>1660&&s<2010)||(s>2480&&s<2630))continue
     loc.push([s,ii.length])
     const arch=(s===14||r<.65)&&![390,850,2210].some(d=>abs(s-d)<25)
     const w=max(9.15,h.width+2.15)
     const scale=arch?1.2+rand()*.31:.81+rand()*.48
     const base=v(h.x+j*w,h.y+.34+j*h.width*h.bank,-s)
     tree(s,j,base,scale,arch)
     if(s<815&&r>.74) tree(s,-j,v(h.x-j*w,h.y+.24-j*h.width*h.bank,-s),1.13,false)
   }
   // A second grove climbs on roots exposed beneath each high island.
   const islandLoc=[]
   for(let s=2650;s<4060;s+=28+rand()*20){
     const j=rand()<.5?-1:1
     const h=road(s)
     const x=h.x+j*(35+rand()*32)
     const y=h.y+11+rand()*22
     const w=6+rand()*8
     high(x,y-3*w,s,w,w*3,w*(.8+rand()*.4),0xd0dfc7,rand()*tau)
     clump(x,y-.15*w,s,w*2.4,w*.96,8)
     islandLoc.push([s,ii.length])
     if(rand()<.45)tree(s,j,v(x,y-.32*w,-s),.64+rand()*.5,false,true)
     for(let d=0;d<9;d++){
       const t=tau*rand()
       vine(v(x+cos(t)*w,y-.65*w,-s+sin(t)*w),w*(1.5+rand()),true)
     }
   }
   // Island trees were authored in a second pass. Sort draw spans without
   // reindexing vertices, so the clipping window stays monotonic.
   const spans=loc.concat(islandLoc)
   for(let i=0;i<spans.length;i++)spans[i].push(spans[i+1]?.[1]??ii.length)
   spans.sort((a,b)=>a[0]-b[0])
   const sorted=[]
   for(const a of spans){
     const old=a[1];a[1]=sorted.length
     for(let t=old;t<a[2];t++)sorted.push(ii[t])
   }
   ribbon(geometry(p,c,uv,sorted),lam(maps.bark,{vertexColors:true}),spans,137,true)
 }
 forest()
 // Vary densities with the exposed side of the wall and the open lake.
 for(const j of [-1,1]){
   for(let s=-47;s<5630;s+=15+rand()*14){
     const h=road(s),a=air(s),city=gold(s),b=lake(s)
     const dx=h.width+16+rand()*25+26*city+48*b+16*a
     const rise=14+rand()**1.6*66+18*sin(s*.044+j)
     const top=h.y+rise*(1-.53*city)-a*(40+rand()*40)
     const w=7+rand()*15
     const height=62+rise
     const x=h.x+j*max(w+22,dx)
     high(x,top-height,s,w,height,w*.89,rand()<.41?0xe8f1ff:0xdef5d8,rand()*tau)
     clump(x,top-.11*height,s,w*2,w*.78,5)
     clump(x+j*w*.53,top-.22*height,s+.5*w,w*1.9,w*.98,4)
   }
   for(let s=-39;s<5560;s+=3.1+rand()*4.1){
     const h=road(s),a=air(s)
     if(a>.01)continue
     const k=s+37*j
     const facet=.52+.24*sin(k*.028)+.21*sin(k*.087)+.16*cos(k*.052)
     const crest=(3.4+max(0,facet)**1.8*(gold(s)?22:s<1340?42:64))*(1-.68*lake(s))
     const x=h.x+j*(h.width+2.9+3.4*rand())
     const y=h.y+h.bank*j*h.width
     clump(x,y+1.4,s,5.1+rand()*4.5,3.6+3*rand(),3)
     clump(h.x+j*(h.width+5.7+3*sin(k*.075)+rand()*4),y+.89*crest+1.53,s,10+rand()*7,5+rand()*5,4)
     if(rand()>.6)clump(x+j*3,y+min(.6*crest+1.1,6.4)+rand()*1.6,s,8.7,5.1,3)
     fern(h.x+j*(max(6,h.width)+rand()),y+.75,s,1.7+rand()*2,5)
   }
   for(let s=-32;s<5550;s+=2.3+rand()*3.8){
     const h=road(s),a=air(s)
     if(a>.03||lake(s)>.4&&rand()<.45)continue
     const r=.58+rand()**1.8*2.6
     const depth=.74+rand()*.87
     const x=h.x+j*max(4.58+r*1.55,h.width+r*.42+.53*sin(s*.23+j)-.75)
     const y=h.y+j*h.bank*h.width
     boulder(x,y-r*.76,s,r,r*(1.1+rand()*1.37),r*depth,rand()<.42?0xcecfb2:0xb3cac8,tau*rand(),.13*rand(),.39*rand()-.18)
     if(rand()<.59)fern(x+j*.44*r,y+r*.77,s,1.13+rand()*.82,4)
     for(let t=0;t<3;t++){
       const ws=s+rand()*3-1.5,q=road(ws)
       const dx=max(4.81,q.width-.3-1.73*rand())
       const rr=.19+.84*rand()
       pebble(q.x+j*(dx+.41*rr),q.y+q.bank*dx*j-.55*rr,ws,rr,rr*1.14,rr*.86,0xa2b2ad,tau*rand())
     }
   }
 }
 let last=-1
 return f=>{
   const key=floor(f.s/10)*10
   if(last===key)return
   last=key
   for(const refresh of ranges)refresh(key)
 }
}
