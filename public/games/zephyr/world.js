import * as T from '../ridge/three.module.min.js'
import {step,span,clamp} from '../ridge/route.js'
import {rotor} from './thermal.js'
import {effect,road,view,flightPoint} from './course.js'
import {way} from './way.js'
import {aerie} from './aerie.js'
import {aurelia} from './aurelia.js'
import {cetacean} from './cetacean.js'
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
   const {root,shine,disk}=slots[i++],p=flightPoint(m.s,m.x*2.62,-.13+.085*sin(f.t*3.2)+step(49,0,d)*(1.98*f.jump-.29*f.boost))
   root.visible=true
   root.position.set(p.x,p.y,p.z)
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
function dome(scene,maps,canvas){
 const u={blue:{value:maps.sky},gold:{value:maps.dusk},rot:{value:new T.Matrix3()},field:{value:new T.Vector2()},dusk:{value:0},gale:{value:0},mist:{value:0}}
 const horizonColour=`uniform mat3 rot;uniform vec2 field;
  uniform sampler2D blue,gold;uniform float dusk,gale,mist;
  vec3 skyAt(vec2 q){
   vec3 d=normalize(rot*vec3(q*field,-1.));
   float a=asin(clamp(d.y,-1.,1.));
   vec2 v=vec2(.495+atan(d.x,-d.z)*.348,.51+atan(a*1.69)*.388);
   vec3 b=texture2D(blue,clamp(v,.002,.998)).rgb;
   b=mix(b,vec3(.021,.089,.228),smoothstep(.61,.931,a));
   b=mix(b,vec3(.42,.338,.3),smoothstep(.63,.94,-a));
   vec3 g=texture2D(gold,clamp(v,.002,.998)).rgb;
   vec3 col=mix(b,g,dusk);
   // The nadir looks straight down onto cloud tops. Fade out radial stretching.
   vec3 lowDeck=texture2D(blue,vec2(.5,.19)+d.xz*vec2(.42,.16)).rgb;
   col=mix(col,lowDeck*mix(vec3(.99),vec3(1.32,.94,.61),dusk),smoothstep(.66,1.26,-a));
   // Above the eye, the zenith has no azimuth. Keep the overhead sun
   // continuous as the trajectory meets the pole.
   vec3 zenith=mix(vec3(.013,.087,.21),vec3(.052,.17,.32),dusk);
   float sunbeam=max(0.,dot(d,normalize(vec3(-.34,1.,-.12))));
   zenith+=vec3(1.,.88,.56)*(.58*pow(sunbeam,35.)+1.7*pow(sunbeam,640.));
   col=mix(col,zenith,smoothstep(.78,1.19,a));
   col=mix(col,vec3(.029,.068,.127)+.24*col,gale);
   col=mix(col,vec3(.78,.904,.989),mist*.89);
   return col;
  }`
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 q; void main(){q=position.xy;gl_Position=vec4(q,1.,1.);}`,
  fragmentShader:`varying vec2 q;
  ${horizonColour}
  void main(){
   gl_FragColor=vec4(skyAt(q),1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky)
 // Blend distant surfaces back into the sky along the same view ray. A
 // constant fog colour would outline the far islands against the cloud deck.
 const pixel={value:new T.Vector2()},seen=new Set()
 function veil(){
  scene.traverse(obj=>{
   const m=obj.material
   if(!m||!m.fog||seen.has(m)||m.isShaderMaterial||m.isSpriteMaterial)return
   seen.add(m)
   const before=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-aerial-'+m.transparent
   m.onBeforeCompile=(shader,renderer)=>{
    before.call(m,shader,renderer)
    const fade=m.transparent?'gl_FragColor.a*=1.-smoothstep(.57,1.,fogFactor);':
     `if(fogFactor>.18){
       vec3 rayColour=skyAt(gl_FragCoord.xy*skyPixel-1.);
       gl_FragColor.rgb=mix(gl_FragColor.rgb, linearToOutputTexel(vec4(rayColour,1.)).rgb, smoothstep(.18,.96,fogFactor));
     }`
    if(!m.transparent){
     Object.assign(shader.uniforms,u,{skyPixel:pixel})
     shader.fragmentShader='uniform vec2 skyPixel;\n'+horizonColour+'\n'+shader.fragmentShader
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
     '#include <fog_fragment>\n#ifdef USE_FOG\n'+fade+'\n#endif\n')
   }
  })
 }
 return {veil,draw(camera,fx){
  pixel.value.set(2/canvas.width,2/canvas.height)
  const a=Math.tan(camera.fov*Math.PI/360)
  u.rot.value.setFromMatrix4(camera.matrixWorld);u.field.value.set(camera.aspect*a,a)
  u.gale.value=fx.storm;u.dusk.value=fx.dusk;u.mist.value=fx.white
 }}
}
function horizon(scene,maps){
 const p=new T.PlaneGeometry(1,1),pool=[],tmp=new T.Object3D()
 const shelf=new T.InstancedMesh(p,new T.MeshBasicMaterial({map:maps.wisp,depthWrite:false,transparent:true,opacity:.91,color:0xffcd97}),36)
 for(let i=0;i<36;i++){
  const s=4130-i*2.6,a=road(3980)
  tmp.position.set(a.x+(i%2?1:-1)*(18+31*cos(7*i)),a.y-45-11*sin(i),-s)
  tmp.scale.set(119+37*cos(i),48+12*sin(i),1);tmp.updateMatrix();shelf.setMatrixAt(i,tmp.matrix)
 }
 shelf.frustumCulled=false;shelf.renderOrder=-8;scene.add(shelf)
 const cloud=new T.InstancedMesh(p,new T.MeshBasicMaterial({map:maps.wisp,depthWrite:false,transparent:true,opacity:.79}),86)
 cloud.frustumCulled=false;cloud.renderOrder=-10;scene.add(cloud)
 const city=new T.InstancedMesh(p,new T.MeshBasicMaterial({map:maps.tower,alphaTest:.37,side:T.DoubleSide}),80)
 city.frustumCulled=false;scene.add(city)
 for(let i=0;i<680;i++){
  const s=i*9-80,z=road(s),d=i%2?1:-1,alpine=s<1130
  if((i%2===0||s>1100)&&(s<3830||s>4080)){
   const w=111+39*sin(i*3.13)+22*cos(i*1.08)
   let y=-32+17*cos(i*.44)
   const offset=d*(i%4===0?28:71+25*sin(i*1.75))
   if(i%4===3)y=alpine?-27:6*sin(i);y-=16+step(166,0,s)*69
   pool.push({s,x:z.x+offset,y:z.y+y,w,h:w*(.29+.18*cos(i*5)),angle:-.15*d,cloud:true})
  }
  if(s>4130){
   const h=50+26*sin(i*.84)+17*cos(i*.19),w=h*(.64+.16*sin(i*.28))
   pool.push({s,x:z.x+d*(36+w*.56+20*sin(i*1.07)),y:z.y+h*.20-11,w:i%4<2?-w:w,h,angle:-d*.59,cloud:false})
  }
 }
 return (s,fx)=>{
  shelf.visible=s>3450&&s<4150
  let a=0,b=0
  for(let i=pool.length-1;i>=0;i--){
   const q=pool[i]
   if(q.s>s+445)continue
   if(q.s<s-26)break
   tmp.position.set(q.x,q.y,-q.s);tmp.scale.set(q.w,q.h,1)
   tmp.rotation.set(0,q.angle,0);tmp.updateMatrix()
   if(q.cloud)cloud.setMatrixAt(a++,tmp.matrix)
   else city.setMatrixAt(b++,tmp.matrix)
  }
  cloud.count=a;city.count=b;cloud.instanceMatrix.needsUpdate=city.instanceMatrix.needsUpdate=true
  cloud.material.color.setRGB(1-.55*fx.storm,.98-.27*fx.dusk-.42*fx.storm,.98-.45*fx.dusk-.21*fx.storm)
 }
}
function lightning(scene){
 const p=road(2380),arr=[]
 let x=p.x-92,z=p.z
 for(let i=0;i<53;i++){
  const X=x+3*sin(i*12.3)+2*cos(i*4.75),Z=z+3*sin(i)
  arr.push(x,p.y+3*i,z,X,p.y+3*i+3,Z)
  if(i%5===1)arr.push(x,p.y+3*i,z,x+sin(i)*8,p.y+3*i-5,z+8*cos(i))
  x=X;z=Z
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(arr,3))
 const arc=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xe1f8ff,transparent:true,depthWrite:false}))
 scene.add(arc)
 return s=>{arc.material.opacity=.34*span(2227,2240,2246,2268,s);arc.visible=arc.material.opacity>.004}
}
export function realtime(canvas,assets,medal,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.07,570)
 const maps=Object.fromEntries(Object.entries(assets).filter(([k])=>!['hero','wing'].includes(k)).map(([k,img])=>[k,tex(img,3)]))
 for(const k of ['sky','dusk','pine','island','tower','whale','wisp']){
  maps[k].wrapS=maps[k].wrapT=T.ClampToEdgeWrapping
 }
 for(const k of ['rock','wood','stone','gravel','grass','skin','paving'])maps[k].wrapS=maps[k].wrapT=T.MirroredRepeatWrapping
 scene.fog=new T.FogExp2(0xbddce3,.009)
 const hemi=new T.HemisphereLight(0xf5faff,0xbd977d,1.86)
 const sun=new T.DirectionalLight(0xffeda2,2.02),rim=new T.DirectionalLight(0xfcede0,1.21)
 rim.position.set(-1,1.5,1)
 scene.add(hemi,sun,sun.target,rim)
 const sky=dome(scene,maps,canvas),isles=horizon(scene,maps),grove=aerie(T,scene,maps,road),bolt=lightning(scene)
 const track=way(T,scene,maps),guardian=cetacean(T,scene,maps,road),harbour=aurelia(T,scene,maps,road)
 const glow=aura(),tokens=seals(scene,medal,glow),thermal=rotor(T,scene,maps)
 const haze=color(0xf5d8b6),low=color(0x557282),white=color(0xeaf7ff),gold=color(0xf9af6e)
 const shadows=renderer.capabilities.getMaxAnisotropy()>=4&&navigator.hardwareConcurrency>=8&&!matchMedia('(pointer:coarse)').matches
 if(shadows){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-48,right:48,top:47,bottom:-47,near:1,far:285})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00045;sun.shadow.normalBias=.048
 }
 sky.veil()
 let last=-1000
 return {draw(f,fx=effect(f.s)){
  const s=f.s,c=view(f,fx)
  camera.aspect=canvas.width/canvas.height;camera.fov=c.fov+clamp(1.15-camera.aspect)*16
  camera.position.set(c.x,c.y,c.z);camera.rotation.set(c.pitch,c.yaw,c.roll,'YXZ')
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const {storm,dusk,lightning,white:fog}=fx,ray=fx.over*.92+.32*fx.look
  scene.fog.density=.0057+storm*.003+.022*fog-.001*fx.look
  scene.fog.color.copy(haze).lerp(gold,dusk).lerp(low,storm).lerp(white,max(fog,.72*lightning))
  hemi.intensity=1.52-.45*storm-.13*dusk-.32*ray+lightning*2.33
  sun.intensity=2.37-1.83*storm+.24*dusk-1.43*ray
  sun.color.setRGB(1,.894-.29*dusk,.66-.34*dusk)
  rim.intensity=.77-.32*storm+.11*ray
  if(abs(s-last)>12){
   last=s
   const p=s>2216&&s<2688?flightPoint(s+18):road(s+20);sun.target.position.set(p.x,p.y,p.z)
   sun.position.set(p.x-72+135*dusk,p.y+69-30*dusk,p.z-50)
   if(shadows)renderer.shadowMap.needsUpdate=true
  }
  sky.draw(camera,fx);isles(-c.z,fx);grove(c.z===-s?f:{...f,s:-c.z});harbour(f);bolt(s);thermal(f)
  track(f,fx);guardian(f);tokens(f,camera);renderer.render(scene,camera)
 },
 size(w,h){renderer.setSize(w,h,false)},
 dispose(){
  const freed=new Set(),free=obj=>{if(obj&&!freed.has(obj)){freed.add(obj);obj.dispose?.()}}
  scene.traverse(o=>{free(o.geometry);free(o.material?.map);free(o.material);if(o.isInstancedMesh)free(o)})
  Object.values(maps).forEach(free);free(glow);free(sun.shadow);renderer.dispose()
 }}
}
