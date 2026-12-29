import * as T from '../ridge/three.module.min.js'
import {step,span,clamp} from '../ridge/route.js'
import {effect,road,view} from './course.js'
import {pharosstone} from './pharosstone.js'
import {galley} from './galley.js'
import {pod} from './family.js'
import {reef,shoal} from './reef.js'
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
   shine.scale.setScalar((m.wide?5.4:3.7)+.24*sin(f.t*4))
   shine.material.color.setHex(m.wide?0xaafffd:0xffffff)
   root.children[1].material.emissive.setHex(m.wide?0x28ffdc:0xba5808)
   shine.position.z=-.1
   shine.material.opacity=step(158,84,d)*(.91+.085*cos(f.t*4))
  }
  for(;i<slots.length;i++)slots[i].root.visible=false
 }
}
function dome(scene,maps){
 const u={blue:{value:maps.sky},clock:{value:0},rot:{value:new T.Matrix3()},field:{value:new T.Vector2()},dusk:{value:0},gale:{value:0},mist:{value:0}}
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 q; void main(){q=position.xy;gl_Position=vec4(q,1.,1.);}`,
  fragmentShader:`varying vec2 q; uniform mat3 rot;uniform vec2 field;
  uniform sampler2D blue;uniform float clock,dusk,gale,mist;
  void main(){
   vec3 d=normalize(rot*vec3(q*field,-1.));
   float a=asin(clamp(d.y,-1.,1.));
   vec2 v=vec2(.54+atan(d.x,-d.z)*.338,.578+atan(a*1.48)*.381);
   v.y+=.003*sin(v.x*90.+clock*.92)*smoothstep(.74,.98,v.y);
   vec3 b=texture2D(blue,clamp(v,.002,.998)).rgb;
   b=mix(b,vec3(.001,.074,.16),smoothstep(.55,1.28,-a));
   b=mix(b,vec3(.12,.73,.81),smoothstep(.75,1.15,a));
   vec3 col=mix(b,b*vec3(.18,.32,.39),gale);
   col=mix(col,vec3(.001,.023,.058)+b*.162,dusk);
   col=mix(col,vec3(.0003,.001,.003),mist);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky)
 return (camera,fx,t)=>{
  const a=Math.tan(camera.fov*Math.PI/360)
  u.rot.value.setFromMatrix4(camera.matrixWorld);u.field.value.set(camera.aspect*a,a)
  u.gale.value=fx.dark;u.dusk.value=fx.abyss;u.mist.value=fx.inside;u.clock.value=t
 }
}
export function realtime(canvas,assets,medal,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.07,570)
 const maps=Object.fromEntries(Object.entries(assets).filter(([k])=>!['scooter','turtle-front','turtle-side','ship'].includes(k)).map(([k,img])=>[k,tex(img,3)]))
 for(const k of ['sky','arch','reef','kelp']){
  maps[k].wrapS=maps[k].wrapT=T.ClampToEdgeWrapping
 }
 for(const k of ['rock','wood','stone','block','sand'])maps[k].wrapS=maps[k].wrapT=T.MirroredRepeatWrapping
 scene.fog=new T.FogExp2(0xbddce3,.009)
 const hemi=new T.HemisphereLight(0x8beaff,0x27849b,1.86)
 const sun=new T.DirectionalLight(0xcaf8ff,2.02),rim=new T.DirectionalLight(0x97dffa,1.21)
 rim.position.set(-1,1.5,1)
 scene.add(hemi,sun,sun.target,rim)
 const sky=dome(scene,maps),city=pharosstone(T,scene,maps,road),ships=galley(T,scene,maps,road)
 const giant=pod(T,scene,maps),track=reef(T,scene,maps),fish=shoal(T,scene)
 const lamp=new T.SpotLight(0x9aeaff,235,53,.64,.83,1.63)
 scene.add(lamp,lamp.target)
 const glow=aura(),tokens=seals(scene,medal,glow)
 const haze=color(0x097793),blue=color(0x074b68),low=color(0x063651),black=color(0x04141e),silt=color(0x517575)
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
  const {abyss,dark,inside,blast,blaze,look}=fx
  const warmth=step(3980,4550,s)
  scene.fog.density=.0085+.0014*dark-.0022*abyss+.018*blast+.005*inside-.0042*span(4660,4780,4970,5130,s)
  scene.fog.color.copy(haze).lerp(blue,dark).lerp(low,abyss).lerp(black,inside).lerp(silt,blast*.56)
  hemi.intensity=1.49-.59*dark-.33*abyss-.16*inside
  sun.intensity=2.16-1.28*dark-.99*abyss-.59*inside+.18*warmth
  sun.color.setRGB(.59+.37*warmth,.95,.98-.27*warmth)
  rim.intensity=.69-.29*dark-.23*abyss
  lamp.intensity=159+185*dark+287*inside+147*abyss-132*look+291*blaze
  lamp.position.set(c.x,c.y+.5,c.z)
  const target=road(s+21)
  lamp.target.position.set(target.x+f.x*2.43+8*look,target.y-.84+5*look,target.z)
  if(abs(s-last)>12){
   last=s
   const p=road(s+20);sun.target.position.set(p.x,p.y,p.z)
   sun.position.set(p.x-37,p.y+86,p.z-34)
   if(shadows)renderer.shadowMap.needsUpdate=true
  }
  sky(camera,fx,f.t);track(f,fx);city(f);ships(f);giant(f);fish(f)
  tokens(f,camera);renderer.render(scene,camera)
 },
 size(w,h){renderer.setSize(w,h,false)},
 dispose(){
  const freed=new Set(),free=obj=>{if(obj&&!freed.has(obj)){freed.add(obj);obj.dispose?.()}}
  scene.traverse(o=>{free(o.geometry);free(o.material?.map);free(o.material);if(o.isInstancedMesh)free(o)})
  Object.values(maps).forEach(free);free(glow);free(sun.shadow);renderer.dispose()
 }}
}
