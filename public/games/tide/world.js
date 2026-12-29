import * as T from '../ridge/three.module.min.js'
import {step,span,clamp} from '../ridge/route.js'
import {effect,road,view,cloud} from './course.js'
import {waterline} from './course.js'
import {river,cataracts} from './water.js'
import {canopy} from './canopy.js'
import {templeRush} from './temple-rush.js'
import {wildlife} from './leviathan.js'
const {sin,cos,PI,max,min,abs}=Math
const color=h=>new T.Color(h)
function tex(image,count=2){
 const m=new T.Texture(image)
 m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping
 m.anisotropy=count;m.needsUpdate=true
 return m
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
  const disk=new T.Mesh(new T.CircleGeometry(.54,48),new T.MeshBasicMaterial({map:medalMap,transparent:true,alphaTest:.14,side:T.DoubleSide}))
  const rim=new T.Mesh(new T.TorusGeometry(.512,.044,7,42),new T.MeshPhongMaterial({color:0xffbc45,emissive:0xba5808,specular:0xffdc7c}))
  const shine=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}))
  root.add(disk,rim,shine);scene.add(root)
  return {root,shine,disk}
 })
 return (f,camera)=>{
  let i=0
  for(const m of f.targets){
   const d=m.s-f.s
   if(!m.open||d<.45||d>158||i>=slots.length)continue
   const {root,shine,disk}=slots[i++],p=road(m.s),x=m.x*2.62
   root.visible=true
   root.position.set(p.x+x,p.y+1.43+x*p.bank+.085*sin(f.t*3.2),-m.s)
   root.quaternion.copy(camera.quaternion)
   root.rotateY(.39*sin(f.t*3.7))
   root.scale.setScalar((1+.008*max(0,d-26))*min(1,.26*d))
   shine.scale.setScalar(3.7+.24*sin(f.t*4))
   shine.position.z=-.1
   shine.material.opacity=step(158,84,d)*(.91+.085*cos(f.t*4))
  }
  for(;i<slots.length;i++)slots[i].root.visible=false
 }
}
function dome(scene,maps){
 const u={blue:{value:maps.sky},gold:{value:maps.dusk},rot:{value:new T.Matrix3()},field:{value:new T.Vector2()},dusk:{value:0},gale:{value:0},mist:{value:0}}
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 q; void main(){q=position.xy;gl_Position=vec4(q,1.,1.);}`,
  fragmentShader:`varying vec2 q; uniform mat3 rot;uniform vec2 field;
  uniform sampler2D blue,gold;uniform float dusk,gale,mist;
  void main(){
   vec3 d=normalize(rot*vec3(q*field,-1.));
   float a=asin(clamp(d.y,-1.,1.));
   vec2 v=vec2(.505+atan(d.x,-d.z)*.379,.503+a*.529);
   vec3 b=texture2D(blue,clamp(v,.002,.998)).rgb;
   b=mix(b,vec3(.057,.235,.55),smoothstep(.61,.931,a));
   b=mix(b,vec3(.53,.775,.874),smoothstep(.63,.94,-a));
   vec3 g=texture2D(gold,clamp(v-vec2(0.,.063),.002,.998)).rgb;
   vec3 col=mix(b,g,dusk);
   col=mix(col,vec3(.029,.068,.127)+.24*col,gale);
   col=mix(col,vec3(.78,.904,.989),mist*.89);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky)
 return (camera,fx)=>{
  const a=Math.tan(camera.fov*Math.PI/360)
  u.rot.value.setFromMatrix4(camera.matrixWorld);u.field.value.set(camera.aspect*a,a)
  u.gale.value=fx.storm;u.dusk.value=fx.dusk;u.mist.value=fx.white
 }
}
function horizon(scene,maps){
 const plane=new T.PlaneGeometry(1,1)
 const rows=[]
 for(const k of ['island','cliff','tree','idol']){
  const g=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:maps[k],alphaTest:.37,side:T.DoubleSide}),80)
  g.frustumCulled=false;scene.add(g)
  let entries=[]
  for(let i=0;i<160;i++){
   const side=i%2?-1:1,s=i*36+7*sin(i*25)
   let p=road(s),w=44+12*cos(i*.51),h=w*(.9+.31*sin(3*i)),shift=w*.7+34,y=-7
   if(k==='island'){
    if(s<2650||s>3960||i%3===0)continue
    shift+=9;h*=.81;y=-17+24*sin(i*.7)
   }else{
    if(s>2660&&s<4000)continue
    if(k==='cliff'){if(i%3===0)continue;h*=1.38;shift+=18}
    if(k==='tree'){if(s>4110||i%3===1)continue;w*=.55;h*=.63;shift=p.width+w*.72+5;y=-3}
    if(k==='idol'){
     if(![4,14,37,52,71,77].includes(i)&&s<4100)continue
     w=21+7*sin(i);h=w*1.41;shift=p.width+w*.68+3;y=-2
    }
   }
   const pos=new T.Vector3(p.x+side*shift,p.y+y+h*.46,-s)
   const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-side*.54)
   const scale=new T.Vector3(i%4>=2?-w:w,h,1)
   entries.push({s,m:new T.Matrix4().compose(pos,q,scale)})
  }
  rows.push({entries,g})
 }
 let prev=-1e3
 return s=>{
  if(abs(s-prev)<8)return
  prev=s
  for(const {entries,g} of rows){
   let n=0
   for(const {s:d,m} of entries)if(d>s-73&&d<s+321)g.setMatrixAt(n++,m)
   g.count=n;g.instanceMatrix.needsUpdate=true
  }
 }
}
function spray(scene){
 const n=760,g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(n*6),3)
 g.setAttribute('position',a)
 const m=new T.LineBasicMaterial({color:0xd7faff,transparent:true,opacity:.58,depthWrite:false})
 const o=new T.LineSegments(g,m);o.frustumCulled=false;scene.add(o)
 const seeds=Array.from({length:n},(_,i)=>[Math.random(),Math.random(),Math.random(),Math.random()])
 return (f,fx)=>{
  const s=f.s,t=f.t,p=road(s),q=road(s+32)
  const rising=span(1340,1490,1850,2010,s)
  const storm=fx.storm,b=span(4760,4800,4850,4900,s)
  m.opacity=.55+.22*storm-.39*fx.quiet+.29*b
  for(let i=0;i<n;i++){
   const [z,u,v,h]=seeds[i]
   const d=(z*45+5700-s+f.t*3)%45,sign=i%2?-1:1
   let x=p.x+(q.x-p.x)*d/32,y=p.y+(q.y-p.y)*d/32,Z=-s-d
   let dy=.038*h,dz=.068
   if(i<300){
    x+=sign*((p.width-1)*(.75+v*.52))
    y+=(.12+3*h*u)*(1-fx.air)+rising*9*((t*.65+v)%1)
    dy+=rising*.39
   }else if(i<550&&b>.01){
    const ph=(h+t*.69)%1
    x=road(4900).x+(v-.24)*(19+25*ph)
    y=road(4900).y+4*ph*(1-ph)*b*u*16
    Z=-4900+z*12;dy=.29
   }else{
    x+=32*v-16
    y+=18*((h+t*(.17+.25*u)*(rising*2-1)-t*storm*.8+400)%1)-3
    dy+=1.21*storm+.082*rising
   }
   a.setXYZ(2*i,x,y,Z);a.setXYZ(2*i+1,x+.05*storm,y+dy,Z-dz)
  }
  a.needsUpdate=true
 }
}
export function realtime(canvas,assets,medal,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.07,570)
 const maps=Object.fromEntries(Object.entries(assets).filter(([k])=>!['hero'].includes(k)).map(([k,img])=>[k,tex(img,3)]))
 for(const k of ['sky','dusk','leaf','idol','tree','island','cliff']){
  maps[k].wrapS=maps[k].wrapT=T.ClampToEdgeWrapping
 }
 for(const k of ['rock','rapids','stone','bark'])maps[k].wrapS=maps[k].wrapT=T.MirroredRepeatWrapping
 scene.fog=new T.FogExp2(0xbddce3,.009)
 const hemi=new T.HemisphereLight(0xf5faff,0x95c4aa,1.86)
 const sun=new T.DirectionalLight(0xffeda2,2.02),rim=new T.DirectionalLight(0xfcede0,1.21)
 rim.position.set(-1,1.5,1)
 scene.add(hemi,sun,sun.target,rim)
 const sky=dome(scene,maps),isles=horizon(scene,maps),grove=canopy(T,scene,maps,road,waterline)
 const water=river(T,scene,maps),falls=cataracts(T,scene,maps),rain=spray(scene),guardian=wildlife(T,scene,maps,road),temples=templeRush(T,scene,maps,road)
 const glow=aura(),tokens=seals(scene,medal,glow)
 const haze=color(0xb1d7df),low=color(0x557282),white=color(0xeaf7ff),gold=color(0xf1b485)
 const shadows=renderer.capabilities.getMaxAnisotropy()>=4&&navigator.hardwareConcurrency>=8&&!matchMedia('(pointer:coarse)').matches
 if(shadows){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-48,right:48,top:47,bottom:-47,near:1,far:285})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00045;sun.shadow.normalBias=.048
 }
 let last=-1000
 return {draw(f,fx=effect(f.s)){
  const s=f.s,c=view(f,fx)
  camera.aspect=canvas.width/canvas.height;camera.fov=c.fov+clamp(1.15-camera.aspect)*16
  camera.position.set(c.x,c.y,c.z);camera.rotation.set(c.pitch,c.yaw,c.roll,'YXZ')
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const {storm,dusk,lightning,white:fog,ray}=fx
  scene.fog.density=.0091-.0023*cloud(s)+storm*.005+.031*fog-.0021*fx.quiet
  scene.fog.color.copy(haze).lerp(gold,dusk).lerp(low,storm).lerp(white,max(fog,.72*lightning))
  hemi.intensity=1.98-.7*storm-.14*dusk-.37*ray+lightning*2.33
  sun.intensity=2.49-1.72*storm+.25*dusk-1.24*ray
  sun.color.setRGB(1,.894-.29*dusk,.66-.34*dusk)
  rim.intensity=1.08-.41*storm+.21*ray
  if(abs(s-last)>12){
   last=s
   const p=road(s+20);sun.target.position.set(p.x,p.y,p.z)
   sun.position.set(p.x+63,p.y+84-45*dusk,p.z-49)
   if(shadows)renderer.shadowMap.needsUpdate=true
  }
  sky(camera,fx);isles(s);grove(f);temples(f);falls(f);rain(f,fx)
  const shade=guardian(f)
  water(f,fx,shade);tokens(f,camera);renderer.render(scene,camera)
 },
 size(w,h){renderer.setSize(w,h,false)},
 dispose(){
  const freed=new Set(),free=obj=>{if(obj&&!freed.has(obj)){freed.add(obj);obj.dispose?.()}}
  scene.traverse(o=>{free(o.geometry);free(o.material?.map);free(o.material);if(o.isInstancedMesh)free(o)})
  Object.values(maps).forEach(free);free(glow);free(sun.shadow);renderer.dispose()
 }}
}
