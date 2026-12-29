// In the local frame the animal swims along +Z. Both sides of the disc,
// the gill slits and mobile lobes share one surface deformation.
const {sin,cos,PI,abs,min,max,pow}=Math,tau=2*PI;
const sat=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u
function rise(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
function hide(){
 // Skin atlas, upper disc then pale ventral side. The mottling is locked to
 // the skin, never to the camera. UVs follow the wing chord at every rib.
 let seed=612
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const w=864,h=288,pixels=new Uint8ClampedArray(w*h*8)
 const field=Float32Array.from({length:4096},()=>random()-.5)
 const noise=(a,b)=>{
  const i=a|0,j=b|0
  return mix(mix(field[(i+64*j)&4095],field[(i+1+64*j)&4095],a-i),
   mix(field[(i+64*(j+1))&4095],field[(i+1+64*(j+1))&4095],a-i),b-j)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=abs(2*x/w-1),b=y/h,k=4*(x+w*y),j=k+4*w*h
  const n=noise(x*.026,y*.022),d=noise(x*.086,y*.089),r=random()-.5
  const marble=sin(b*33-a*9+3*n)*(1+sin(a*20+b*6+n))
  const f=25*n+14*d+r*13+marble*5+9*noise(x*.27,y*.27)
  const shoulder=rise(.16,.1,abs(b-.28-a*.4-.06*n))*rise(.07,.17,a)*rise(.55,.2,a)
  const edge=rise(.13,.006,b)+.8*rise(.87,1,b)+.3*rise(.72,1,a)
  const light=rise(.016,.004,abs(b-.09-.027*sin(a*34)-.026*n))*rise(.16,.27,a)
  pixels[k]=10+f*.44+shoulder*81+edge*24+light*148
  pixels[k+1]=45+f*.86+shoulder*131+edge*73+light*138
  pixels[k+2]=66+f+shoulder*122+edge*89+light*110
  pixels[k+3]=255
  const mantle=rise(.54,.91,a+.072*n+.06*sin(7*b))*.75+.33*rise(.12,0,b)+.7*rise(.86,1,b+n*.08)
  const ridge=rise(.11,.017,abs(a-.265-.05*sin(6*b)+n*.038))*.44
  pixels[j]=197+f-168*(mantle+ridge)
  pixels[j+1]=221+f-129*(mantle+ridge)
  pixels[j+2]=217+f-98*(mantle+ridge)
  pixels[j+3]=255
 }
 function dot(x,y,s,r,g,b){
  const a=Math.ceil(s*2.7)
  for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++){
   const at=4*((x|0)+i+((y|0)+j)*w),d=(i*i+j*j)/(s*s)
   if(d>6)continue
   const t=rise(1.4,.6,d)*.76+rise(6,0,d)*.24
   pixels[at]=mix(pixels[at],r,t);pixels[at+1]=mix(pixels[at+1],g,t);pixels[at+2]=mix(pixels[at+2],b,t)
  }
 }
 for(let i=0;i<2400;i++){
  const a=random()*.945+.02,b=random()*.89+.05,x=(1+a*(i&1?1:-1))*.5*w
  if(b>.1+a*.6||random()>.57)dot(x,b*h,(random()**2*2.3+.58)*(1.1-a*.48),181,238,234)
  if(a<.32&&b>.49||a>.33&&random()>.82)dot(x,(b+1)*h,random()**2*2.7+.62,26,58,66)
 }
 for(let i=0;i<35;i++)for(let sign of [-1,1]){
  const a=i*.021+.226,x=(1+sign*a)*.5*w,b=.18+.05*cos(39*a)
  dot(x,b*h,3.9-2*a,239,246,192)
  dot(x,(1+b)*h,3.5-2*a,255,242,191)
 }
 for(let i=0;i<6;i++)pixels.fill(255,i*w*4,i*w*4+24)
 return {data:new Uint8Array(pixels.buffer),w,h:2*h}
}
function clay(T){
 const position=[],idx=[],uv=[],colors=[],rgb=new T.Color()
 function row(m,n,vertex,flip=false){
  const base=position.length/3
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   const [x,y,z,c=0xffffff,u=0,v=0]=vertex(i/m,j/n,i,j)
   position.push(x,y,z)
   rgb.set(c);colors.push(rgb.r,rgb.g,rgb.b);uv.push(u,v)
   if(i===m||j===n)continue
   const a=base+j*(m+1)+i,b=a+1,d=a+m+1,e=d+1
   if(flip)idx.push(a,d,b,b,d,e);else idx.push(a,b,d,b,e,d)
  }
 }
 function egg(x,y,z,dx,dy,dz,c,n=12){
  row(n,Math.max(4,n/2),(u,v)=>{
   const r=sin(v*PI)
   return [x+cos(tau*u)*r*dx,y-cos(v*PI)*dy,z+sin(tau*u)*r*dz,c]
  },true)
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return {g,ref:Float32Array.from(position),p:g.getAttribute('position')}
 }
 return {row,egg,finish}
}
// Tight typed-array loops keep the many flapping surfaces on one dynamic draw.
function relight(g){
 const n=g.attributes.normal,p=g.attributes.position.array,a=n.array,k=g.index.array
 a.fill(0)
 for(let t=0;t<k.length;t+=3){
  const i=k[t]*3,j=k[t+1]*3,l=k[t+2]*3
  const x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2]
  const X=p[l]-p[i],Y=p[l+1]-p[i+1],Z=p[l+2]-p[i+2]
  const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X
  a[i]+=nx;a[i+1]+=ny;a[i+2]+=nz
  a[j]+=nx;a[j+1]+=ny;a[j+2]+=nz
  a[l]+=nx;a[l+1]+=ny;a[l+2]+=nz
 }
 // Three's material vertex shaders normalize after the modelView transform.
 n.needsUpdate=true
}
function ray(T,scene,road){
 const {row,egg,finish}=clay(T)
 const span=38
 const front=a=>10.9-20*pow(max(0,(a-.135)/.865),.84)
 const back=a=>-18.6+9.5*pow(a,.47)-2.35*sin(a*PI)
 function rib(a,v){
  const chord=front(a)-back(a)
  const depth=(.9+2.72*Math.exp(-a*a*21))*pow(1-a,.46)
  const arc=pow(max(0,sin(PI*v)),.62)
  return {z:front(a)-v*chord,thick:depth*arc*(1.2-.52*v), y:(1-a)*.66*arc}
 }
 for(let side of [-1,1]){
  row(96,30,(u,v)=>{
   const a=abs(u*2-1),r=rib(a,v)
   return [span*(u*2-1),r.y+side*r.thick,r.z,0xffffff,.005+.99*u,(side>0?0:.5)+.006+.488*v]
  },side<0)
 }
 // The inside edges of the paired cephalic fins unfurl into a fluted funnel.
 for(let sign of [-1,1]){
  row(16,20,(u,v)=>{
   const arc=(u-.5)*(2.2+2*v)+.46+.54*v
   const k=(1.95-.78*v)*rise(1,.89,v)**.35
   return [sign*(4.46+v*1.9-.92*sin(v*PI)+sin(arc)*k),-.26-.43*v+cos(arc)*k-1.1*sin(v*PI),6+11.4*v,
    u>.89?0x9fdbce:u<.34?0xa1cfcc:0x16485a]
  },sign>0)
  egg(sign*6.85,.32,7.64,1.2,1.12,1.8,0x153e4c)
  egg(sign*7.46,.48,8.4,.92,.91,1.05,0x071d27)
  egg(sign*7.86,.52,9.02,.68,.68,.6,0xf5c956)
  egg(sign*8.1,.55,9.31,.5,.52,.44,0x011121)
  egg(sign*8.26,.79,9.64,.135,.125,.1,0xd4fff8,8)
  // Paired curved branchial slots on the underside of the head.
  for(let i=0;i<5;i++)row(16,3,(u,v)=>{
   const a=.033+.121*u+.016*sin(i*.77)
   const t=.235+i*.057+.048*sin(u*PI)+.016*(v-.5)*sin(u*PI)
   const {y,z,thick}=rib(a,t)
   return [a*span*sign,y-thick-.115,z,v<.3?0x457981:0x113742]
  })
 }
 row(32,6,(u,v)=>{
  const q=sin(u*PI)
  return [9.75*(u-.5),-.19-.88*v*q+.2*(1-q),10.99-.03*v,v<.15?0x5d9798:v>.87?0xe1d3a1:0x061a25]
 })
 // Stout tail root, thin lash and two lobes of a short swept-back dorsal fin.
 row(12,56,(u,v)=>{
  const r=(1.47*Math.exp(-v*11)+.32*(1-v)+.059)*rise(1,.95,v)
  return [r*sin(tau*u),r*cos(tau*u)-.13,-12-55*v,v<.06?0x1f4953:0x0c3446]
 })
 row(10,12,(u,v)=>{
  return [.96*sin(tau*u)*(1-v),.5+4.7*v,-12-7.7*v+cos(tau*u)*(5*(1-v)**1.65+.23),u>.83?0x486574:0x143945]
 })
 const {g,p,ref}=finish(),atlas=hide()
 const map=new T.DataTexture(atlas.data,atlas.w,atlas.h)
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 const creature=new T.Mesh(g,new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,
   shininess:25,specular:0x648a94,emissive:0x091919}))
 creature.visible=false;creature.frustumCulled=false;creature.castShadow=true
 scene.add(creature)
 // A travelling wave loads the leading edge first, then the tips and trailing edge.
 // Recompute normals in the same mesh; only animate while the creature is visible.
 const shadow={x:0,y:0,z:0,span}
 return f=>{
  const s=f.s
  const lake=s>4400,d=(lake?4900:3180)-s
  if(d>(lake?187:328)||d< (lake?-48:-80)){creature.visible=false;return null}
  creature.visible=true
  const t=f.t,phase=t*1.61+(lake?2.04:0)
  for(let i=0;i<p.count;i++){
   const k=i*3,x=ref[k],a=abs(x)/span,z=ref[k+2]
   let y=ref[k+1],X=x,Y=y,Z=z
   if(a>.085){
    const wave=phase-2.85*a+.059*z
    const w=rise(.085,.65,a)
    Y+=w*a*(10.75*sin(wave)+3.3+1.4*cos(2*wave))+.44*sin(phase*1.4+x*.3)*rise(10,17,z)
    X*=1-w*a*(.078*sin(wave)**2+.024)
    Z+=w*1.7*cos(wave)*a
   }
   if(z< -16){
    const w=rise(-16,-63,z)
    X+=8*w*sin(.083*z+t*1.12)
    Y+=w*(3.1*cos(.114*z+t*1.4)+3.6)
   }
   p.setXYZ(i,X,Y,Z)
  }
  p.needsUpdate=true;relight(g)
  // Two distinct strokes. The first ray dives from the clouds directly at the
  // prow. At the lake it breaks the surface side-on, banks, and climbs away.
  const cross=road(lake?4900:3180)
  const away=rise(6,-115,d)
  if(!lake){
   const near=rise(305,170,d),lead=road(s+42),eye=road(s)
   const approach=rise(193,66,d)
   const off=.39*d
   const track=road(3180+off)
   const along=mix(track.x,eye.x+(lead.x-eye.x)*min(2.5,d/30),.56*(1-approach))
   const x=mix(along-.14*d,cross.x-5-.21*d,approach)
   const y=mix(eye.y+17+15*sin(d*.042),cross.y+19+4*away+10*rise(0,-54,d),approach)-62*(1-near)
   creature.position.set(x,y+1.22*sin(phase),-3180-off)
   creature.rotation.set(-.07+.13*sin(d*.035),.38,.09+.24*sin(d*.022),'YXZ')
  }else{
   const arc=rise(146,69,d),sink=1-rise(170,117,d)
   const x=cross.x+6+d*(.22+.13*arc)
   const y=cross.y-11+arc*32+4.9*sin(PI*rise(112,0,d))+43*away-15*sink
   const z=-4900+.074*d+33*away
   creature.position.set(x,y+.84*sin(phase),z)
   creature.rotation.set(-.65*sin(arc*PI)-.37*away,-1.74-.48*away,.25*sin(d*.028),'YXZ')
  }
  shadow.x=creature.position.x;shadow.y=creature.position.y;shadow.z=creature.position.z
  return shadow
 }
}
function egrets(T,scene,road){
 // A close flock takes off from a shoal. The individual wing strokes lag from
 // shoulder to wrist, fanning the primaries out on each recovery stroke.
 const {row,egg,finish}=clay(T)
 const white=0xfffdf0,blue=0xb6cdd1,ochre=0xffa829,ink=0x28303b
 const stops=[91,303,615,1040,1295,1560,1890,2470,2690,2880,3410,3670,3925,4225,4750,5130,5440]
 const n=8
 for(let i=0;i<n;i++){
  egg(0,0,0,.133,.138,.422,white,8)
  egg(0,.232,.38,.077,.078,.127,white,6)
  row(6,8,(u,v)=>{
   const r=.049+.027*(1-v)
   return [r*sin(u*tau),.24*v+r*cos(u*tau),.16+.25*v+.059*sin(v*PI*2),white]
  })
  row(5,1,(u,v)=>[(1-v)*.035*cos(u*tau),.242-.051*v+(1-v)*.034*sin(u*tau),.455+.272*v,ochre])
  for(let sign of [-1,1]){
   row(4,1,(u,v)=>[sign*(.024+.029*v)+.015*cos(u*tau),-.073+.036*v+.015*sin(u*tau),-.24-.52*v,ink])
   row(10,4,(u,v)=>{
    const a=PI*u,leading=.234+.16*sin(a)-.14*u,r=.49-.098*u
    const z=leading-v*r*pow(max(0,1-u**5),.5)-u*u*.06
    return [sign*(.058+1.02*u),.089+.11*sin(PI*v)+.018*u,z,v<.67?white:blue]
   },sign<0)
   for(let j=0;j<6;j++){
    row(1,2,(u,v)=>{
     const w=(u-.5)*.11*(1-.62*v)
     return [sign*(.87-.052*j+v*(.37+.015*j)+w*j*.21),.142-.067*v,.146-.055*j+w-.053*j*v-.054*v,white]
    },sign<0)
   }
  }
 }
 const {g,p,ref}=finish(),stride=p.count/n
 // A little self-light preserves the white silhouettes in the shaded canyon.
 const birds=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x383e42}))
 birds.frustumCulled=false;scene.add(birds)
 return f=>{
  const at=stops.find(v=>v-f.s> -32&&v-f.s<174)
  birds.visible=!!at
  if(!at)return
  for(let i=0;i<n;i++){
   const sign=i%2?1:-1,d=at+3.77*i-f.s
   const lift=rise(94-i*2.7,-4,d),span=at>2670&&at<4060?1.9:1
   const k=at+i*3.77+20*lift,bank=road(k)
   const x=bank.x+sign*span*(.97+.35*i+3.7*lift)
   const y=bank.y+1.2+sin(i*37+at)*.74+lift*(2.9+1.7*cos(13*i))+(span-1)*4
   const theta=PI-sign*(.19+.32*lift+.23*sin(i*4.3))
   const c=cos(theta),b=sin(theta),scale=1.12+.18*cos(32*i)
   const beat=f.t*(10.54+sin(i*4.65))+i*9.47
   const glide=.37+.63*rise(-.45,.28,cos(.93*f.t+.34*i))
   for(let j=i*stride;j<(i+1)*stride;j++){
    const X=ref[j*3],Y=ref[j*3+1],Z=ref[j*3+2],a=abs(X)
    const wing=max(0,a-.125),angle=glide*.98*sin(beat-.99*wing)+.24*(1-glide)
    const sideways=scale*(X-signum(X)*wing*(1-cos(angle)))
    const up=scale*(Y+wing*sin(angle)+.12*Z)
    p.setXYZ(j,x+sideways*c+scale*Z*b,y+up+.095*cos(beat),-k+scale*Z*c-sideways*b)
   }
  }
  p.needsUpdate=true;relight(g)
 }
}
const signum=Math.sign
export function wildlife(T,scene,maps,road){
 const birds=egrets(T,scene,road),guardian=ray(T,scene,road)
 return f=>{
  birds(f)
  return guardian(f)
 }
}
