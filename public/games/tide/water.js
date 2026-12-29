import {step,span,clamp} from '../ridge/route.js'
import {road,waterline,cloud,quiet,flights} from './course.js'
const {sin,cos,abs,min,max,floor,PI}=Math
// One continuous rippled surface. Sections share end rows; per-pixel normal
// perturbation uses descending and shear flows sampled at different frequencies.
export function river(T,scene,maps){
 const U={foam:{value:maps.rapids},sky:{value:maps.sky},gold:{value:maps.dusk},
 t:{value:0},storm:{value:0},sunset:{value:0},mist:{value:new T.Color()},density:{value:0},shadow:{value:new T.Vector3(0,-9999,0)}}
 const mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
 vertexShader:`
  varying vec3 P;varying vec4 V;varying vec3 shape;
  attribute vec4 profile;attribute vec3 surface;
  uniform float t;
  void main(){
   vec3 p=position;float u=profile.x;float s=-p.z;float edge=abs(profile.y);
   float surge=(.12*sin(s*.97+u*.66-t*4.)+.072*sin(u*1.62-s*2.04+t*3.2)+.039*cos(s*3.7+u*3.2-t*6.));
   float bump=(.37+.15*sin(s*.86+u*1.7-t*6.)) * smoothstep(.35,.99,edge);
   float lip=profile.w*(1.21+.16*sin(1.9*u+2.*t)+1.95*smoothstep(.29,.83,edge));
   p.y+=(surge+bump)*profile.z+lip;
   p.x-=sign(u)*profile.w*smoothstep(.44,.91,edge)*1.44;
   P=p;V=profile;shape=vec3(surface.xy,surge+bump+surface.z);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
 fragmentShader:`
  varying vec3 P;varying vec4 V;varying vec3 shape;
  uniform sampler2D foam,sky,gold;
  uniform float t,sunset,storm,density;
  uniform vec3 mist,shadow;
  void main(){
   vec3 eye=cameraPosition-P;float r=length(eye);eye/=r;
   float s=-P.z;float u=V.x;float energy=V.z;float edge=abs(V.y);
   vec2 uv=vec2(u*.14+.085*sin(.31*s+t),s*.114-t*.42);
   vec3 a=texture2D(foam,uv).rgb;
   vec3 b=texture2D(foam,vec2(.224*u+.039*s,-s*.159+t*.48+.081*sin(u*.88-t))+.17*a.gb).rgb;
   float f=max(a.g,b.g*.78);
   vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<0.)n=-n;
   n=normalize(n+vec3(a.g-b.g,.01,b.g-.28)*(.66*energy+.105));
   vec3 dir=reflect(-eye,n);
   vec2 st=vec2(.5+atan(dir.x,-dir.z)*.357,.51+dir.y*.46);
   vec3 env=mix(texture2D(sky,st).rgb,texture2D(gold,st).rgb,sunset);
   float F=pow(clamp(1.-dot(eye,n),0.,1.),3.);
   float jungle=(1.-shape.x)*(1.-shape.y);
   float trees=smoothstep(.18,.75,abs(dir.x)+edge*.24);
   env*=mix(vec3(1.),vec3(.064,.165,.081),jungle*trees*.96);
   vec3 bottom=mix(vec3(.004,.082,.065),vec3(.009,.226,.315),shape.x);
   bottom=mix(bottom,vec3(.059,.116,.097),sunset*.78);
   vec3 col=mix(bottom+(.23*a+.33*b)*vec3(.44,.94,.96),env,.22+.52*F+.19*shape.y);
   vec3 sun=normalize(mix(vec3(.47,.61,-.55),vec3(.45,.154,-1.),sunset));
   float spec=pow(max(dot(dir,sun),0.),114.);
   col+=mix(vec3(1.,.97,.85),vec3(1.,.51,.12),sunset)*spec*2.25;
   float side=smoothstep(.39,1.,edge);
   float br=clamp(1.46*f+.54*shape.z+.38*side+.53*V.w-.074,0.,1.);
   float foamN=smoothstep(.42,.93,br)*energy;
   col=mix(col,vec3(.79,.956,.94),min(1.,foamN));
   float fleck=sin(s*.15-u*.26)+.42*sin(s*.45+u*.44)+.29*cos(u*.85-s*.94);
   col*=1.-(1.-smoothstep(-.53,.04,fleck))*.42*jungle;
   col*=1.-.55*shadow.z*(1.-smoothstep(4.,28.,length((P.xz-shadow.xy)*vec2(.72,1.3))));
   col*=mix(vec3(1.),vec3(.31,.44,.61),storm);
   float cord=sin(s*1.14-3.3*t+u*.81)+.75*sin(s*3.5+1.74*u+t*1.43);
   float trail=smoothstep(.63,.98,edge+cord*.066);
   col+=vec3(.23,.31,.33)*trail*energy*(.17+max(0.,cord));
   col=mix(col,mist,1.-exp(-density*density*r*r));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`})
 const pages=[]
 const cols=32,rows=180
 for(let i=-1;i<48;i++){
  const pos=[],prof=[],shape=[],idx=[],start=120*i
  for(let j=0;j<=rows;j++){
   const s=start+j*120/rows,p=road(s),base=waterline(s),q=quiet(s)
   let crest=0
   for(const k of [228,2550,3430])if(abs(k-s)<26)crest=span(-19,-2,0,19,s-k)
   let froth=0
   for(const [,b] of flights)froth+=span(b-10,b,b+9,b+40,s)
   for(let c=0;c<=cols;c++){
    const v=c*2/cols-1,u=v*(p.width+.48)
    pos.push(p.x+u,base+u*p.bank,-s)
    prof.push(u,v,1-.949*q,crest)
    shape.push(cloud(s),q,froth)
    if(c===cols||j===rows)continue
    const a=j*(cols+1)+c
    idx.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [k,list,n] of [['position',pos,3],['profile',prof,4],['surface',shape,3]])geo.setAttribute(k,new T.Float32BufferAttribute(list,n))
  geo.setIndex(idx)
  const m=new T.Mesh(geo,mat);scene.add(m);pages.push({start,m})
 }
 return (f,fx,shade)=>{
  for(const {start,m} of pages)m.visible=start+120>=f.s-4&&start<f.s+297
  U.t.value=f.t;U.sunset.value=fx.dusk;U.storm.value=fx.storm;U.mist.value.copy(scene.fog.color);U.density.value=scene.fog.density
  if(shade)U.shadow.value.set(shade.x,shade.z,1);else U.shadow.value.z=0
 }
}
// Moving veils across the river and cascades that plunge over its exposed edges.
export function cataracts(T,scene,maps){
 const flow=new T.ShaderMaterial({uniforms:{t:{value:0},map:{value:maps.rapids},haze:{value:new T.Color()}},
 vertexShader:`varying vec3 V;varying vec3 P;attribute vec3 mode;uniform float t;
 void main(){P=position;V=mode;P.x+=.17*sin(position.y*.61+position.x*2.+t*6.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 V;varying vec3 P;uniform sampler2D map;uniform float t;uniform vec3 haze;
 void main(){
  vec2 u=vec2(V.x*3.1,V.y*.67+t*V.z*1.1);
  float a=texture2D(map,u).g*.72+texture2D(map,1.4*u+vec2(.3,-t*.55)).g*.65;
  float d=distance(P,cameraPosition);float v=1.-smoothstep(60.,199.,d);
  v*=.16+.81*smoothstep(.038,.68,a);
  v*=1.-smoothstep(3.3,5.6,-V.y);
  gl_FragColor=vec4(mix(vec3(.45,.72,.76),vec3(.94,1.,1.),min(a,1.)),v);
  #include <colorspace_fragment>
 }`,
 side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
 const list=[]
 function strip(s,k,m,direction=1){
  const pos=[],uv=[],idx=[],divs=k?64:24
  for(let j=0;j<=divs;j++){
   const v=j/divs,d=s+(k?m*v:0),p=road(d)
   for(let a=0;a<2;a++){
    const high=k?0:24,low=k?-72:-2
    const x=k?k*(p.width+.005+a*.87):(v*2-1)*p.width*1.1
    const y=a?low:high
    pos.push(p.x+x,waterline(d)+p.bank*x+y,-d+(k?0:x*.34+a*2))
    uv.push(v*(m||14)/9,y/12,direction)
   }
   if(j<divs){let i=j*2;idx.push(i,i+1,i+2,i+2,i+1,i+3)}
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('mode',new T.Float32BufferAttribute(uv,3));geo.setIndex(idx)
  const obj=new T.Mesh(geo,flow);scene.add(obj);list.push({obj,s,m})
 }
 for(const s of [616,1480,3930])strip(s,0,0,s===1480?-1:1)
 for(const k of [-1,1])for(let s=2620;s<3980;s+=80)strip(s,k,80)
 return f=>{flow.uniforms.t.value=f.t;for(const {obj,s,m} of list)obj.visible=s+m>f.s-20&&s<f.s+198}
}
