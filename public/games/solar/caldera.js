import {bed,clinker,fountain,vents,rand,furnace} from './basalt.js'
import {coaster,road,enclosure} from './course.js'
import {step,span,clamp} from '../ridge/route.js'
const {sin,cos,abs,max,min,PI,floor}=Math
export function caldera(T,scene,maps,glow){
 const map=new T.CanvasTexture(clinker())
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=3
 // Gaps split around islands of dull clinker. The two moving samples have
 // different velocities and independent relief. Noise is in the same
 // red/green range as our baked atlas, converted to linear after emission.
 const magma=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{stone:{value:map},clock:{value:0},mist:{value:scene.fog.color},density:{value:.008}},
  vertexShader:`
  attribute vec2 heat; varying vec2 vHeat; varying vec2 vUv; varying float dist;
  void main(){
   vHeat=heat; vUv=uv;
   vec3 p=position; vec4 mv=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*mv;dist=length(mv.xyz);
  }`,
  fragmentShader:`
  uniform sampler2D stone;
  uniform float clock,density;uniform vec3 mist;
  varying vec2 vHeat; varying vec2 vUv; varying float dist;
  void main(){
   float a=vHeat.y;
   vec2 q=vUv;
   q.y-=clock*(.044+.62*a);
   vec3 ripple=texture2D(stone,vUv*1.7+vec2(clock*.013,clock*.058)).rgb;
   q.x+=.006*ripple.r+.012*sin(.77*q.y+clock*.59);
   q.y+=.021*ripple.g+.048*sin(2.7*q.x-.52*clock);
   vec3 texel=texture2D(stone,q).rgb;
   float hot=vHeat.x;
   float flicker=.93+.17*ripple.r+.07*sin(clock*4.+q.x*12.+q.y*4.);
   float cracks=smoothstep(.27,.67,texel.r+ripple.g*.37+.19*hot);
   float edge=smoothstep(.42,.97,texel.r)*ripple.r;
   vec3 skin=pow(texel,vec3(2.2));
   vec3 pool=vec3(1.3,.108,.002)*cracks + vec3(.36,.38,.08)*edge + vec3(.23,.036,.008);
   vec3 molten=mix(skin*vec3(.153,.11,.095)+vec3(.009,.007,.006),skin*1.61+pool*(.37+.45*a),hot*flicker);
   molten+=pow(max(0.,hot),5.)*(.22+ripple.g*.75)*vec3(.49,.062,.001);
   float fog=1.-exp(-density*density*dist*dist);
   gl_FragColor=vec4(mix(molten,mist,fog),1.);
   #include <colorspace_fragment>
  }`
 })
 magma.addEventListener('dispose',()=>map.dispose())
 // Static sections are split by station to keep GPU fill proportional to sight range.
 const sections=[]
 function patch(s,n,m,fn){
  const p=[],ix=[],uv=[],heat=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const [x,y,z,u,v,k,a]=fn(i,j)
   p.push(x,y,z);uv.push(u,v);heat.push(k,a)
   if(i<n&&j<m){
    const l=i*(m+1)+j
    ix.push(l,l+1,l+m+1,l+1,l+m+2,l+m+1)
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,k] of [['position',p,3],['uv',uv,2],['heat',heat,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,k))
  g.setIndex(ix);g.computeBoundingSphere()
  const mesh=new T.Mesh(g,magma)
  mesh.visible=false;scene.add(mesh);sections.push({s,mesh})
 }
 for(let s=-120;s<5570;s+=120){
  let r,b,at
  patch(s,60,18,(i,j)=>{
   if(!j){at=s+i*2;r=road(at);b=bed(at)}
   const u=j/9-1,x=u*b.w,axis=sin(at*.041)*2.35+cos(at*.13)*.49
   const edge=abs(x-axis),outside=step(.6,.99,abs(u))
   const w=step(b.w,.5,edge)
   const height=.19*sin(x*1.19+at*.83)+.22*sin(at*.19+x*2.02)
    +outside*(.95+.81*cos(at*.37)+.27*cos(x))
   const k=clamp(b.a*(.43+w*.54+.10*sin(x*.73+at*.19))*(1-outside))
   return [r.x+x,r.y+b.y+height,-at,x/10,at/15,k,0]
  })
 }
 // Pipe mouths continue into the wall. Irregular basalt columns hold each lip
 // away from the track while arcing jets descend into a splash pool.
 const rocks=[],boxes=[],vessels=[]
 for(const vent of vents){
  const {s,p,sign,d,h,foot,w,tube}=vent
  const lip=tube?1.5:2.85
  const base=(x,y,z)=>[p.x+sign*x,p.y+y,-s+z]
  if(!tube){
   for(let i=0;i<13;i++){
    const offset=(i-6)*1.52,r=rand(i+s+.4)
    const height=h+15+9*rand(i+s*2)-(i-6)**2*.36
    const top=abs(i-6)<3?h-1:h-3-abs(i-6)*2.1+9*r
    rocks.push([...base(d+lip+4+4*r,top-height*.5,offset),1.9+r*1.35,height,1.45+r,rand(s+4*i)])
   }
  }
  const top=tube?h:h-.2
  boxes.push([...base(d+lip,top-.53,0),tube?3.4:6.4,1.1,w*1.32])
  for(let j of [-1,1])boxes.push([...base(d+lip,top+.07,j*w*.581),tube?3.6:6.6,.96,.54])
  patch(s,18,10,(i,j)=>{
   const a=i/18,z=j/10-.5,t=a*a
   const x=d+lip-a*(lip+2.85)-.25*sin(9*z+s)*a
   const y=top+.33+((foot-1)-top)*t+.21*sin(s+j*2)*a
   return [...base(x,y,z*w*(1-.27*a+.11*sin(a*6))+.12*sin(i*3+j)),z*w/5,h*t/13+a*.34,clamp(1.05-z*z*1.57),1]
  })
  vessels.push({...vent,position:base(d-2.6,foot+1.5,0)})
 }
 function instances(geo,material,list){
  const mesh=new T.InstancedMesh(geo,material,list.length),obj=new T.Object3D()
  const tone=new T.Color()
  list.forEach(([x,y,z,w,h,r,a=0],i)=>{
   obj.position.set(x,y,z);obj.scale.set(w,h,r);obj.rotation.set(0,PI*a,.047*(a-.5));obj.updateMatrix()
   mesh.setMatrixAt(i,obj.matrix)
   mesh.setColorAt(i,tone.setRGB(.56+.32*a,.55+.24*a,.6+.26*a))
  })
  scene.add(mesh)
 }
 instances(new T.CylinderGeometry(.84,1,1,7),new T.MeshLambertMaterial({map:maps.rock,color:0x65484c}),rocks)
 instances(new T.BoxGeometry(),new T.MeshPhongMaterial({map:maps.metal,color:0x694940,specular:0xe77f43}),boxes)
 const obj=new T.Object3D(),tone=new T.Color()
 const jets=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffffff}),354)
 jets.frustumCulled=false;scene.add(jets)
 const flares=Array.from({length:5},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,color:0xff6416,blending:T.AdditiveBlending}))
  scene.add(sprite);return sprite
 })
 const poolLight=new T.PointLight(0xff4507,0,22,1.65)
 scene.add(poolLight)
 const cone=volcano(T,scene,maps,glow)
 return function update(f){
  const {s,t}=f
  magma.uniforms.clock.value=t
  magma.uniforms.density.value=scene.fog.density
  for(const a of sections)a.mesh.visible=a.s-s<=258&&a.s-s>=-178
  const hot=furnace(s),b=road(s+7),l=bed(s+7),pulse=1+.15*sin(12*t)+.071*sin(22*t+1.3)
  poolLight.position.set(b.x+sin(t)*2,b.y+l.y+1.78,-s-7)
  poolLight.intensity=148*hot*pulse
  jets.count=0
  let k=0
  for(const v of vessels){
   const d=v.s-s
   if(d< -14||d>153)continue
   if(k<flares.length){
    const a=flares[k++];a.visible=true;a.position.set(...v.position)
    const r=(v.tube?8:14)*pulse
    a.scale.set(r,r,1);a.material.opacity=.88*span(-8,1,70,143,d)
   }
   const n=d>76?20:64
   for(let i=0;i<n&&jets.count<354;i++){
    const {x,y,z,u,r}=fountain(v,t,i)
    const size=.026+.106*r*r
    obj.position.set(v.p.x+x,v.p.y+y,v.p.z+z)
    obj.scale.set(size,size*(1+abs(1-2*u)*3),size)
    obj.rotation.set((u-.5)*.64,0,-v.sign*.25*sin(7*u+i));obj.updateMatrix()
    jets.setMatrixAt(jets.count,obj.matrix)
    jets.setColorAt(jets.count++,tone.setRGB(1.3,.09+.73*(1-u),.011+.25*(1-u)**2))
   }
  }
  for(;k<flares.length;k++)flares[k].visible=false
  jets.visible=jets.count>0
  if(jets.count){jets.instanceMatrix.needsUpdate=jets.instanceColor.needsUpdate=true}
  cone(f)
 }
}
// The caldera is a distant world-space landmark. Fissures follow the slopes,
// and cinders travel out from its rim under gravity. Its angular size grows
// as the tram emerges from the dark foundry.
function volcano(T,scene,maps,glow){
 const obj=new T.Group(),p=[],uv=[],c=[],ix=[],m=60,n=200
 const angle=k=>k/n*PI*2
 const fissure=Array.from({length:28},(_,i)=>[rand(i+1)*2*PI,.2+.81*rand(40+i),.003+.013*rand(i+3)])
 for(let i=0;i<=m;i++){
  const v=i/m,q=1-v
  for(let j=0;j<=n;j++){
   const a=angle(j)
   const rim=3.7*sin(a*5)+1.7*cos(a*9.0)+.81*sin(a*21)
   const t=a+q*.04*sin(v*13+sin(a*7))+.015*sin(v*25+3*a)
   const fluting=sin(t*20)+.66*cos(t*55)+.47*sin(95*t)+.38*sin(7*t)
   const r=18+126*q**1.32+(.2+q)*fluting*5+2*rand(i+(j%n)*54)
   const y=119*v-48+rim*(.48+.52*v)+1.65*rand(i*12+j%n)
   p.push(r*cos(a),y,r*sin(a));uv.push(j/n*9,i/m*3)
   let light=0
   for(let k=0;k<fissure.length;k++){
    const [u,L,w]=fissure[k]
    const dist=abs(t-u+.012*sin(11*v+u)*sin(q*18))
    light=max(light,step(w+.03,.0,dist)*step(L,L-.15,q))
   }
   const k=.54+.2*sin(t*31)+.12*fluting+.12*sin(a*94)+.21*rand(11*i+j%n)
   c.push(k*.6,k*.47,k*.53,light)
   if(i<m&&j<n){const v=i*(n+1)+j;ix.push(v,v+n+1,v+1,v+1,v+n+1,v+n+2)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('strata',new T.Float32BufferAttribute(c,4));g.setIndex(ix)
 const mat=new T.ShaderMaterial({uniforms:{rock:{value:maps.rock},wave:{value:0},burst:{value:0}},
 vertexShader:`attribute vec4 strata; varying vec4 rockTint; varying vec2 tex;
 void main(){rockTint=strata;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec4 rockTint; varying vec2 tex;uniform sampler2D rock;uniform float wave,burst;
 void main(){
  vec3 albedo=texture2D(rock,tex).rgb;
  float light=rockTint.a*(.79+.16*sin((wave*.8+tex.y)*8.+tex.x*6.));
  vec3 c=rockTint.rgb*(albedo*1.34+.034)+vec3(.043,.021,.032);
  c+=vec3(1.,.151,.006)*light*(.6+burst*2.3);
  c+=vec3(.31,.045,.011)*smoothstep(2.59,3.,tex.y);
  c=mix(c,vec3(.66,.345,.224),.14+.86*(1.-smoothstep(.33,2.19,tex.y)));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`,side:T.DoubleSide})
 obj.add(new T.Mesh(g,mat))
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff7715,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}))
 halo.position.set(0,72,19);obj.add(halo)
 const positions=new T.BufferAttribute(new Float32Array(175*6),3)
 const geo=new T.BufferGeometry();geo.setAttribute('position',positions)
 const ash=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xff9a1f,transparent:true,fog:false,depthWrite:false,blending:T.AdditiveBlending}))
 ash.frustumCulled=false;obj.add(ash);scene.add(obj)
 const smoke=smokeMap(T)
 const clouds=Array.from({length:12},(_,i)=>{
  const a=new T.Sprite(new T.SpriteMaterial({map:smoke,transparent:true,depthWrite:false,fog:false}))
  obj.add(a);return a
 })
 return f=>{
  const {s,t}=f
  const crown=coaster(s)
  obj.visible=s<1500||s>3910||crown.rise>8
  if(!obj.visible)return
  const h=road(s),burst=span(4050,4470,5030,5360,s),scale=.86+.26*burst
  obj.position.set((s<1500?88:39)+h.x*.58,h.y+sin(s*.002)*5,-s-305)
  if(crown.weight>0){
   const k=step(8,70,crown.rise)
   obj.position.set(56,-233,-2465)
   obj.scale.setScalar(2.27*k)
  }else obj.scale.setScalar(scale)
  mat.uniforms.wave.value=t;mat.uniforms.burst.value=burst
  halo.scale.set(105+91*burst,56+101*burst+5*sin(15*t),1);halo.material.opacity=.68+.2*burst+.09*sin(t*9)
  for(let i=0;i<12;i++){
   const a=clouds[i],v=(i/12+t*.16)%1,r=(49+87*v)*(1+.25*burst)
   a.position.set(v*(74+24*sin(t*.13))+11*cos(i),70+v*115,-14+sin(i)*13)
   a.scale.set(r*1.16,r,1)
   a.material.opacity=span(.0,.12,.61,1,v)*.84
   a.material.rotation=t*.2+i
   a.material.color.setRGB(.22+.94*(1-v)**3,.26,.32)
  }
  for(let i=0;i<175;i++){
   const a=rand(i)*PI*2,v=(t*(.32+rand(i+2)*.36)+rand(i+.4))%1,h=(8+48*burst)*(.41+.7*rand(i+18)),d=(14+53*burst)*(.48+.52*rand(i*18))
   for(let j=0;j<2;j++){
    const u=v+j*.033
    positions.setXYZ(2*i+j,(8+d*u)*cos(a),71+4*h*u*(1-u)-u*u*28,(8+d*u)*sin(a))
   }
  }
  positions.needsUpdate=true
 }
}
import {plume} from './weather.js'
function smokeMap(T){
 const m=new T.CanvasTexture(plume());m.colorSpace=T.SRGBColorSpace;return m
}
