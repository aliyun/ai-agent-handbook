import * as T from '../ridge/three.module.min.js'
import {road,pose,bankWidth,span,smooth,effect} from './course.js'
import {district,trainS,ice,orange,white,metal,dark} from './district.js'
const {PI,sin,cos,max,min,abs,floor}=Math
function texture(im,wrap=true){
 const tex=new T.Texture(im)
 if(wrap)tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
 tex.anisotropy=4;tex.needsUpdate=true
 return tex
}
const atmosphere=`
 uniform sampler2D skyline;
 uniform float rain,fl,day,clock;
 vec3 sky(vec3 d){
  vec2 uv=vec2(.58+atan(d.x,-d.z)*.265,.215+asin(clamp(d.y,-1.,1.))*.59);
  vec3 c=texture2D(skyline,clamp(uv,vec2(.001,.008),vec2(.999,.998))).rgb;
  c=mix(c,vec3(.081,.158,.222),smoothstep(.02,.41,-d.y));
  c*=vec3(1.03+.23*day,1.04+.05*day,1.04-.13*day);
  c*=1.-.4*rain;
  return c+.20*rain*vec3(.25,.47,.58)+fl*vec3(.22,.30,.37);
 }
 vec3 air(vec3 col, vec3 r){
  float dist=length(r);
  float fog=1.-exp(-dist*(.0029+.0017*rain));
  vec3 h=mix(vec3(.209,.331,.439),vec3(.6,.446,.33),day*.64);
  col=mix(col,h+.21*fl,fog*.82);
  if(dist>286.)col=mix(col,sky(normalize(r)),smoothstep(286.,682.,dist));
  return col;
 }
`
function architecture(u){
 return new T.ShaderMaterial({uniforms:u,
 vertexShader:`
  attribute vec4 surface;
  varying vec3 wp,n,alb; varying vec2 st;varying float tile;
  void main(){
   vec4 p=instanceMatrix*vec4(position,1.);
   wp=(modelMatrix*p).xyz;
   n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
   alb=instanceColor;
   tile=surface.w;
   st=uv*vec2(abs(normal.x)>.5?surface.z:surface.x,surface.y)*.022;
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }`,
 fragmentShader:atmosphere+`
  uniform sampler2D pane0,pane1,pane2,pane3;
  varying vec3 wp,n,alb; varying vec2 st;varying float tile;
  void main(){
   vec3 r=wp-cameraPosition;
   vec3 dir=normalize(r);
   vec3 ref=reflect(dir,n);
   float spec=pow(1.-abs(dot(n,dir)),3.);
   vec3 col=alb;
   if(tile>-.1&&abs(n.y)<.5){
    vec3 p=tile<.5?texture2D(pane0,st).rgb:tile<1.5?texture2D(pane1,st).rgb:tile<2.5?texture2D(pane2,st).rgb:texture2D(pane3,st).rgb;
    vec3 film=texture2D(pane1,vec2(.9*ref.x+.5*ref.z,ref.y)+wp.xy*.00091).rgb;
    vec3 glass=mix(film,sky(ref),smoothstep(-.1,.39,ref.y));
    col=p*(alb*1.44+.12)*(.82+.27*abs(n.z))+glass*(.13+.38*spec)+fl*vec3(.094,.138,.17);
   }else if(tile>-.1||max(alb.x,max(alb.y,alb.z))<.87){
    col=tile>-.1?vec3(.075,.125,.16):alb;
    col*=.71+.36*abs(n.y)+.16*abs(n.z);
    col+=sky(ref)*(.03+.34*spec+.13*max(0.,n.y));
    if(n.y>.7){
     vec2 g=abs(fract(wp.xz*.73)-.5);
     col*=1.-.17*smoothstep(.45,.5,max(g.x,g.y));
    }
   }else col*=1.13;
   gl_FragColor=vec4(air(col,r),1.);
  }`})
}
function sea(u){
 return new T.ShaderMaterial({uniforms:u,vertexShader:`
  varying vec3 p;
  void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,fragmentShader:atmosphere+`
  varying vec3 p;
  uniform sampler2D pane2;
  float noise(vec2 p){return fract(sin(dot(floor(p),vec2(13.534,53.719)))*9395.345);}
  void main(){
   vec3 v=p-cameraPosition;
   vec3 d=normalize(v);
   float l=length(v);
   float wave=(noise(p.xz*vec2(.94,5.)+clock)+noise(p.xz*vec2(2.2,12.)-clock)-1.);
   vec3 reflected=sky(normalize(vec3(d.x+wave*.047,-d.y+wave*.13,d.z)));
   vec3 lights=texture2D(pane2,vec2(.45*d.x+.035*wave,d.y*.41+.068*wave)).rgb;
   float beam=pow(max(0.,1.-abs(d.x-.48+wave*.32)),12.);
   vec3 c=mix(vec3(.018,.075,.105),reflected,.48)+lights*vec3(.57,.36,.24)+.05*wave;
   c+=vec3(1.,.49,.155)*(.76+wave)*beam*day;
   gl_FragColor=vec4(air(c,v),1.);
  }`})
}
// Pack geometry in station chunks for frustum rejection. A single shader
// shades mullions, wet stone, aerials and light strips, including moving cars.
function build(scene,material,layout){
 const transform=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),tint=new T.Color()
 const chunks=new Map()
 function add(s,o){const i=floor(s/153);if(!chunks.has(i))chunks.set(i,[]);chunks.get(i).push(o)}
 for(const o of layout.blocks)add(o.s,o)
 for(const rod of layout.rods)add(rod.a[2],rod)
 function batch(arr){
  const g=new T.BoxGeometry(1,1,1),m=new T.InstancedMesh(g,material,arr.length)
  const sizes=[]
  arr.forEach((o,i)=>{
   if(o.a){
    let [x,y,s]=o.a,[X,Y,S]=o.b
    dir.set(X-x,Y-y,-S+s)
    transform.position.set((x+X)/2,(y+Y)/2,-(s+S)/2)
    transform.scale.set(o.w,dir.length(),o.w)
    transform.quaternion.setFromUnitVectors(up,dir.normalize())
   }else{
    transform.position.set(o.x,o.y,-o.s)
    transform.rotation.set(0,0,0);transform.scale.set(o.w,o.h,o.d)
   }
   transform.updateMatrix();m.setMatrixAt(i,transform.matrix)
   m.setColorAt(i,tint.setHex(o.c,T.LinearSRGBColorSpace))
   sizes.push(...transform.scale.toArray(),o.id??-1)
  })
  g.setAttribute('surface',new T.InstancedBufferAttribute(new Float32Array(sizes),4))
  scene.add(m);return m
 }
 const parts=Array.from(chunks,([i,arr])=>[153*i,batch(arr)])
 const trains=[-1,1].map(j=>{
  const bodies=[],x=j*12.6
  const box=(y,s,w,h,d,c,dx=0)=>bodies.push({x:x+dx,y,s,w,h,d,c})
  for(let k=0;k<9;k++){
   const s=j*(9.8-18.4*k)
   box(33.35,s,4.28,5.38,18,0x778ca0)
   box(34.08,s,4.42,1.58,18.08,0x091728)
   box(31.83,s,4.42,.22,18.13,orange)
   box(35.3,s,4.42,.11,18.11,white)
   box(36.21,s,3.09,.65,14,metal)
   for(let b=-7;b<8;b+=2)box(34.02,s+b,.08,1.25,1.61,(b+k)%4?0xffc17a:0x1e3c4d,-j*2.23)
   box(33,s-j*9.1,3.5,4,1,dark)
  }
  for(let h of [-1,1])box(32.7,j*19,1,.49,.4,white,h*1.25)
  return batch(bodies)
 })
 return s=>{
  for(const [z,m] of parts)m.visible=z>=s-305&&z<s+720
  trains.forEach((m,k)=>{const z=trainS(s,k?1:-1);m.position.z=-z;m.visible=z>1510&&z<2530&&abs(s-z)<398})
 }
}
function flares(scene,layout){
 const buf=new T.BufferGeometry(),pos=[],cl=[],scale=[]
 const color=new T.Color()
 for(const p of layout.lights){
  pos.push(p.x,p.y,-p.s);cl.push(...color.setHex(p.c,T.LinearSRGBColorSpace).toArray());scale.push(p.k)
 }
 buf.setAttribute('position',new T.Float32BufferAttribute(pos,3));buf.setAttribute('tint',new T.Float32BufferAttribute(cl,3));buf.setAttribute('k',new T.Float32BufferAttribute(scale,1))
 const mat=new T.ShaderMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false,
 uniforms:{size:{value:700}},vertexShader:`
  uniform float size;attribute vec3 tint;attribute float k;varying vec3 c;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   gl_PointSize=clamp(k*size/max(.5,-p.z),2.,200.);
   gl_Position=projectionMatrix*p;c=tint*(1.-smoothstep(135.,510.,-p.z));
  }`,fragmentShader:`varying vec3 c;
  void main(){vec2 q=gl_PointCoord-.5;float a=length(q);float h=exp(-a*9.)+.84*exp(-a*35.)+.33*exp(-abs(q.y)*85.-abs(q.x)*9.);
  gl_FragColor=vec4(c,h*smoothstep(0.,.18,.5-a));}`})
 scene.add(new T.Points(buf,mat))
 return height=>{mat.uniforms.size.value=height*.96}
}
function street(scene){
 const c=document.createElement('canvas'); c.width=256;c.height=1024
 const g=c.getContext('2d')
 g.fillStyle='#101722';g.fillRect(0,0,256,1024)
 for(let i=0;i<12;i++){
  const x=12+21*i
  g.fillStyle='#51535b';for(let y=0;y<1024;y+=32)g.fillRect(x-8,y,1,10)
  for(let y=i*23;y<1024;y+=136+(i%3)*16){
   const light=i>=6?'#ff6532':'#fce5a1'
   g.shadowColor=light;g.shadowBlur=6;g.fillStyle=light
   g.fillRect(x,y,1.5,49);g.fillRect(x+6,y,1.5,49);g.shadowBlur=0
  }
 }
 const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping
 const p=[],uv=[],idx=[]
 for(let i=0;i<385;i++){
  const s=i*10
  for(let side of [-1,1]){p.push(road(s).x+side*21,.36,-s);uv.push((side+1)*.5,s/193)}
  if(i){let k=2*i;idx.push(k-2,k-1,k,k-1,k+1,k)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const roadbed=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 map.colorSpace=T.SRGBColorSpace;scene.add(roadbed)
 return t=>{map.offset.y=t*.042}
}
function mark(scene,medal){
 const mount=new T.Group(),m=texture(medal,false);m.colorSpace=T.SRGBColorSpace
 const disk=new T.Mesh(new T.CircleGeometry(.83,40),new T.MeshBasicMaterial({map:m,transparent:true,alphaTest:.11}))
 mount.add(disk,new T.Mesh(new T.TorusGeometry(.815,.043,6,45),new T.MeshBasicMaterial({color:0xffd36e})))
 scene.add(mount)
 return (f,camera)=>{
  const a=f.next,d=a?.s-f.s
  mount.visible=!!a&&d>1&&d<140
  if(!mount.visible)return
  const p=road(a.s)
  mount.position.set(p.x+a.x*bankWidth,p.y+1.5+(5.6*f.jump-1.72*f.boost)*smooth(66,0,d),-a.s)
  mount.scale.setScalar((1+max(0,d-24)*.022)*min(1,d*.23));mount.quaternion.copy(camera.quaternion)
 }
}
export function realtime(canvas,assets,medal,context){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(79,1,.08,920)
 const layout=district(),maps=['sky','glass0','glass1','glass2','glass3'].map((k,i)=>texture(assets[k],i>0))
 const [skyline,pane0,pane1,pane2,pane3]=maps
 const uniforms=Object.fromEntries(Object.entries({skyline,pane0,pane1,pane2,pane3,clock:0,rain:0,fl:0,day:0,rot:new T.Matrix3(),fv:new T.Vector2()}).map(([k,value])=>[k,{value}]))
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(q,1.,1.);}`,
  fragmentShader:atmosphere+`varying vec2 q;uniform mat3 rot;uniform vec2 fv;void main(){gl_FragColor=vec4(sky(normalize(rot*vec3(q*fv,-1.))),1.);}`}))
 sky.frustumCulled=false;sky.renderOrder=-50;scene.add(sky)
 const bay=new T.Mesh(new T.PlaneGeometry(2400,1800),sea(uniforms))
 bay.rotation.x=-PI/2;scene.add(bay)
 const skylineUpdate=build(scene,architecture(uniforms),layout),lamp=mark(scene,medal),halo=flares(scene,layout),traffic=street(scene)
 return {
  draw(f,fx=effect(f.s)){
   const p=pose(f),s=f.s
   camera.aspect=canvas.width/canvas.height;camera.fov=p.fov+max(0,1-camera.aspect)*12;camera.updateProjectionMatrix()
   camera.position.set(p.x,p.y,p.z);camera.rotation.set(p.pitch,p.yaw,p.roll,'YXZ');camera.updateMatrixWorld()
   uniforms.rot.value.setFromMatrix4(camera.matrixWorld)
   const a=Math.tan(camera.fov*PI/360)
   uniforms.fv.value.set(camera.aspect*a,a)
   uniforms.day.value=smooth(3730,4710,s);uniforms.clock.value=f.t;uniforms.rain.value=fx.rain;uniforms.fl.value=fx.flash
   bay.position.z=-s
   skylineUpdate(s);lamp(f,camera);halo(canvas.height);traffic(f.t)
   renderer.render(scene,camera)
  },
  size(w,h){renderer.setSize(w,h,false)},
  dispose(){
   const free=new Set(maps)
   scene.traverse(o=>{if(o.geometry)free.add(o.geometry);if(o.material)free.add(o.material);if(o.material?.map)free.add(o.material.map);if(o.isInstancedMesh)free.add(o)})
   for(const x of free)x.dispose?.();renderer.dispose()
  }
 }
}
