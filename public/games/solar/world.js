import {caldera} from './caldera.js'
import {furnace} from './basalt.js'
import * as T from '../ridge/three.module.min.js'
import {step,mix,clamp} from '../ridge/route.js'
import {rail,railPoint,coaster,view,heading,road,enclosure,wheels} from './course.js'
import {buildWheel} from './orrery.js'
import {build} from './build.js'
import {air} from './air.js'
import {rockslide} from './rockslide.js'
import {rushforge} from './rushforge.js'
import {collapse} from './collapse.js'
import {storm,shaft} from './incidents.js'
import {sandfront} from './weather.js'
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const color=h=>new T.Color(h)
function tex(image,count=2){
 const m=new T.Texture(image)
 m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping
 m.anisotropy=count;m.needsUpdate=true
 return m
}
// Only the horizon is infinitely far. Its direction follows the lens, including banking.
function horizon(scene,image){
 const map=tex(image);map.wrapS=T.MirroredRepeatWrapping;map.wrapT=T.ClampToEdgeWrapping
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{dome:{value:map},turn:{value:new T.Matrix3()},angle:{value:new T.Vector2()},night:{value:0}},
  vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=vec4(v,1.,1.);}`,
  fragmentShader:`varying vec2 v;uniform mat3 turn;uniform float night;uniform vec2 angle;uniform sampler2D dome;
  void main(){
   vec3 r=normalize(turn*vec3(v*angle,-1.));
   vec2 st=vec2(.49+atan(r.x,-r.z)/3.28,.463+asin(clamp(r.y,-1.,1.))/1.53);
   vec3 col=texture2D(dome,st).rgb;
   col=mix(col,vec3(.795,.466,.285),.19+.33*smoothstep(.08,.56,-r.y));
   // Soften the pole of the sky panorama and put a sun beyond the lift aperture.
   vec3 high=texture2D(dome,.49+r.xz*.29).rgb;
   float arc=length(r-vec3(-.047,.992,-.113));
   col=mix(col,mix(vec3(.20,.16,.21),high,.47),smoothstep(.61,.976,r.y));
   col+=vec3(1.,.66,.28)*(.66*exp(-arc*5.)+2.5*exp(-arc*28.)+3.1*(1.-smoothstep(.036,.041,arc)));
   col=mix(col,vec3(.33,.119,.044),smoothstep(.17,.49,-r.y));
   col=mix(col,vec3(.018,.009,.008),night);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`,depthWrite:false,depthTest:false
 }))
 sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky)
 return (cam,n)=>{
  const u=sky.material.uniforms,a=Math.tan(cam.fov*PI/360)
  u.turn.value.setFromMatrix4(cam.matrixWorld)
  u.angle.value.set(a*cam.aspect,a);u.night.value=n
 }
}
function aura(){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64)
 for(const [x,h] of [[0,'#fff9bd'],[.13,'#ffdd8ed9'],[.36,'#ffb13675'],[1,'#ff811600']])r.addColorStop(x,h)
 g.fillStyle=r;g.fillRect(0,0,128,128)
 return tex(c)
}
function seals(scene,medal,glow){
 const medalMap=tex(medal)
 const slots=Array.from({length:3},()=>{
  const root=new T.Group()
  const disk=new T.Mesh(new T.CircleGeometry(.63,48),new T.MeshBasicMaterial({map:medalMap,transparent:true,alphaTest:.14,side:T.DoubleSide}))
  const rim=new T.Mesh(new T.TorusGeometry(.592,.044,7,42),new T.MeshPhongMaterial({color:0xffbc45,emissive:0xba5808,specular:0xffdc7c}))
  const shine=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}))
  root.add(disk,rim,shine);scene.add(root)
  return {root,shine,disk}
 })
 return (f,camera)=>{
  let i=0
  for(const m of f.targets){
   const d=m.s-f.s
   if(!m.open||d<.45||d>158||i>=slots.length)continue
   const {root,shine,disk}=slots[i++],p=rail(m.s),x=m.x*2.05
   root.visible=true
   root.position.copy(railPoint(p,x,1.87+.085*sin(f.t*3.2)))
   root.quaternion.copy(camera.quaternion)
   root.rotateY(.39*sin(f.t*3.7))
   root.scale.setScalar((1+.008*max(0,d-26))*min(1,.24+.29*d))
   shine.scale.setScalar(3.7+.24*sin(f.t*4))
   shine.position.z=-.1
   shine.material.opacity=step(158,84,d)*(.91+.085*cos(f.t*4))
  }
  for(;i<slots.length;i++)slots[i].root.visible=false
 }
}
// Motes move in world space. The embers near the rail have a short luminous tail.
function embers(scene){
 const n=460,p=new T.BufferAttribute(new Float32Array(n*6),3),g=new T.BufferGeometry()
 g.setAttribute('position',p)
 const o=new T.LineSegments(g,new T.LineBasicMaterial({color:0xffe6ad,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}))
 o.frustumCulled=false;scene.add(o)
 const v=Array.from({length:n},(_,i)=>[Math.random()*64,(Math.random()-.5)*19,Math.random()*14-4,Math.random()])
 return (f,dark)=>{
  o.material.opacity=.31+.32*dark+.12*f.boost
  const a=rail(f.s),b=rail(f.s+34),dY=(b.y-a.y)/34,dZ=(b.z-a.z)/34
  for(let i=0;i<n;i++){
   const [z,x,y,r]=v[i],d=(z+6400-f.s*(1.03+r*.08))%64
   const near=i<88,h=near?d*.29:d
   const dx=near?(x>0?1:-1)*(1.97+r*1.26):x+.26*sin(f.t+z)
   const X=a.x+dx+(b.x-a.x)*h/34,Y=a.y+(near?-.33+.18*y+.23*cos(4*f.t+z):y)*cos(a.pitch)+(b.y-a.y)*h/34
   const dz=h*dZ+(near?-.33+.18*y+.23*cos(4*f.t+z):y)*sin(a.pitch)
   const str=(near?.08+.34*r:.02+r*.11)*(1+f.boost)
   p.setXYZ(2*i,X,Y,a.z+dz)
   p.setXYZ(2*i+1,X+.01,Y+.016+dY*str,a.z+dz+dZ*str)
  }
  p.needsUpdate=true
 }
}
function machines(scene,maps){
 const gates=[0,1,2].map(i=>buildWheel(T,i,maps.metal))
 for(const a of gates)scene.add(a.group)
 const flanks=[buildWheel(T,1,maps.metal),buildWheel(T,2,maps.metal)]
 for(const a of flanks)scene.add(a.group)
 function place(a,s,x,y,ry,t,scale){
  const b=rail(s),h=heading(s)
  a.group.visible=true
  a.group.position.set(b.x+x,b.y+y,b.z)
  a.group.rotation.set(ry?0:h.pitch+b.pitch,ry+h.yaw,0,'YXZ')
  a.group.scale.setScalar(scale)
  a.animate(t)
 }
 return f=>{
  for(const a of gates)a.group.visible=false
  for(let i=wheels.length-1;i>=0;i--){
   const {s,variant:k}=wheels[i],d=s-f.s
   if(d< -30||d>266)continue
   place(gates[k],s,0,0,0,f.t+k*18,s>2640&&s<4080?.75:1)
  }
  for(let i=0;i<2;i++){
   const g=flanks[i],first=2718+i*64
   const s=first+128*max(0,Math.ceil((f.s-36-first)/128))
   if(s>3990||s-f.s>72){g.group.visible=false;continue}
   const sign=i?-1:1
   place(g,s,sign*9,2,-sign*PI/2,sign*f.t*1.85,.58)
  }
 }
}
export function realtime(canvas,assets,medal,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.085,480)
 const maxA=min(6,renderer.capabilities.getMaxAnisotropy())
 const maps=Object.fromEntries(['stone','metal','wood','rock'].map(k=>[k,tex(assets[k],3)]))
 maps.rock.wrapS=maps.rock.wrapT=T.MirroredRepeatWrapping
 maps.rail=tex(assets.metal,maxA);maps.steel=tex(assets.metal,maxA)
 maps.rail.repeat.set(.24,.11);maps.rail.offset.set(.21,.56)
 maps.wood.anisotropy=maxA
 scene.fog=new T.FogExp2(0xeeb780,.0069)
 const hemi=new T.HemisphereLight(0xdbe6ff,0xc6a7aa,1.85)
 const sun=new T.DirectionalLight(0xffdaa4,2.55)
 const rim=new T.DirectionalLight(0xffb565,1.58)
 rim.position.set(-2,1.5,-6)
 scene.add(hemi,sun,sun.target,rim)
 const lamp=new T.PointLight(0xff912c,0,31,1.5)
 scene.add(lamp)
 const haze=color(0xecc6a9),smoke=color(0x432420)
 const sky=horizon(scene,assets.sky)
 const wind=air(scene,maps),course=build(scene,maps),rotors=machines(scene,maps)
 const glow=aura(),tokens=seals(scene,medal,glow),dust=embers(scene)
 const slide=rockslide(T,scene,maps,road),forge=rushforge(T,scene,maps,road,heading)
 const fracture=collapse(T,scene,maps),squall=sandfront(T,scene,road)
 const lava=caldera(T,scene,maps,glow)
 const umber=color(0x56373a),heated=color(0xb8664a),coal=color(0x361f24)
 const bounce=color(0xff4821),sand=color(0xc6a7aa)
 const shadows=maxA>=4&&navigator.hardwareConcurrency>=6
 if(shadows){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-49,right:49,top:45,bottom:-45,near:1,far:260})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.055;sun.shadow.radius=2
 }
 let lastShadow=-Infinity
 function draw(f){
  const s=f.s,windwall=storm(s),d=enclosure(s)+.61*shaft(s),c=view(f)
  camera.aspect=canvas.width/canvas.height
  camera.fov=c.fov+clamp(1.15-camera.aspect)*16
  camera.position.set(c.x,c.y,c.z);camera.rotation.set(c.pitch,c.yaw,c.roll,'YXZ')
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const hat=coaster(s),altitude=step(0,122,hat.rise)
  const hot=furnace(s)*(1-altitude*.91)
  sky(camera,max(d,.10*hot+.43*windwall))
  scene.fog.density=.0069+.009*d+.021*windwall-.0025*altitude
  scene.fog.color.copy(haze).lerp(heated,.67*hot).lerp(coal,d).lerp(umber,windwall)
  hemi.groundColor.copy(sand).lerp(bounce,hot*.82)
  lava(f)
  hemi.intensity=1.64-.71*d-.73*windwall
  sun.intensity=2.52-1.42*d-1.55*windwall-.47*hot;rim.intensity=1.73-1.15*d-.9*windwall
  lamp.position.set(c.x,c.y+2*cos(hat.pitch)+6*sin(hat.pitch),c.z-6*cos(hat.pitch)+2*sin(hat.pitch))
  lamp.intensity=d*(175+53*sin(s*.39)+13*sin(s*.67)) + 24
  if(abs(s-lastShadow)>22){
   lastShadow=s
   const p=rail(s+24)
   sun.target.position.set(p.x,p.y,p.z)
   sun.position.set(p.x+83,p.y+57,p.z+17)
   renderer.shadowMap.needsUpdate=true
  }
  course(s);rotors(f);wind(f);tokens(f,camera);dust(f,d)
  slide(f);forge(f);fracture(f);squall(f,camera)
  renderer.render(scene,camera)
 }
 return {draw,
  size(w,h){renderer.setSize(w,h,false)},
  dispose(){
   const freed=new Set(),free=obj=>{if(obj&&!freed.has(obj)){freed.add(obj);obj.dispose?.()}}
   scene.traverse(o=>{free(o.geometry);free(o.material?.map);free(o.material);if(o.isInstancedMesh)free(o)})
   free(glow);free(lamp.shadow);free(sun.shadow);renderer.dispose()
  }}
}
