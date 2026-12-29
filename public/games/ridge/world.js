import {makeCrest,crest3D} from './crest.js'
import {fork3D} from './fork.js'
const medal=makeCrest()
import * as T from './three.module.min.js'
import {makeGate,makeBell} from './gate.js'
import {makeSkis} from './skis.js'
import {clamp,step,mix,span,ground,center,bank,lane,arches,end,catchY,ledge} from './route.js'
const {sin,cos,sqrt,abs,pow,PI,exp,hypot,max,min}=Math, tau=PI*2
const V=(...a)=>new T.Vector3(...a)
const seed=(s=3)=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
const set=(o,x,y,z)=>{o.position.set(x,y,z);return o}
const lite=matchMedia('(max-width:840px)').matches||navigator.hardwareConcurrency<5
const common=`
uniform float storm,cave,tm;
uniform sampler2D powderMap,rockMap;
varying vec3 p,N;
varying vec2 st;
vec3 mist(vec3 col,float d,float nearMist){
 vec3 haze=mix(vec3(.65,.759,.88),vec3(.423,.74,.89),cave);
 haze=mix(haze,vec3(.87,.92,.97),storm);
 float f=max(nearMist,1.-exp(-pow(d*(.00205+cave*.003+storm*.011),1.52)));
 return mix(col,haze,clamp(f,0.,1.));
}
vec2 tile(vec2 v){return .003+.994*abs(2.*fract(v*.5)-1.);}
vec3 grain(vec2 uv,float side){
 vec2 q=tile(uv);
 if(side>.5)return texture2D(rockMap,uv*2.).rgb;return texture2D(powderMap,uv*2.).rgb;
}
vec3 rock(vec3 pt,vec3 nm){
 vec2 q=vec2(pt.x*.86+pt.z*.62,pt.y*1.22+pt.x*.17-pt.z*.14);
 q+=vec2(.14*sin(pt.y*1.3+pt.z*.25),.28*cos(pt.x*.53+pt.z*.37));
 vec3 c=grain(q*.047,1.);
 vec3 h=grain((q+pt.xz*.17)*.27,1.);
 return c*(.38+1.28*h);
}
`
const vert=`
 varying vec3 p,N;varying vec2 st;
 void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 p=wp.xyz;st=uv;N=normalize(vec3(vec4(normalMatrix*normal,0.)*viewMatrix));
 gl_Position=projectionMatrix*viewMatrix*wp;
 }`
const trackShader=common+`
 void main(){
 vec3 n=normalize(N);if(n.y<0.)n=-n;
 float d=distance(cameraPosition,p);
 vec2 v=p.xz;
 float x=st.x,s=-p.z,ax=abs(x);
 vec3 c=grain(v*.115,0.);
 vec3 g=grain(v*vec2(.81,.64)+vec2(.41,.22),0.);
 float crevice=clamp((.89-g.r)*1.75,-.12,.6);
 float light=clamp(dot(n,normalize(vec3(-.73,.85,-.53))),0.,1.);
 float fleck=clamp((c.r-.85)*.9,-.14,.09);
 float sh=smoothstep(.17,.86,light+fleck);
 float bend=sin(s*.051+1.6)*1.44+sin(s*.136)*.31;
 float trail=abs(x-bend);
 float line=abs(trail-.255);
 float aaw=max(.012,fwidth(line)*.65);
 float rail=1.-smoothstep(.055-aaw,.085+aaw,line);
 float lip=1.-smoothstep(.012,.046+aaw,abs(line-.102));
 float trace=(rail*.13-lip*.078)*(1.-smoothstep(18.,93.,d));
 float ripples=.013*sin(s*6.+cos(x*3.)*1.1);
 vec3 ice=vec3(.384,.553,.762);
 vec3 day=vec3(1.04,1.015,1.);
 vec3 snow=mix(ice,day,sh*.80);
 snow+=fleck+ripples*.28-crevice*.46-trace;
 snow-=.075*smoothstep(5.,8.,ax);
 float ledge=1.-smoothstep(.18,.55,n.y);
 float side=smoothstep(6.4,9.,ax+(.82-c.r)*6.);
 vec3 base=snow;
 if(side>.0){
  vec3 stone=rock(p,n)*vec3(.69,.735,.83)*(.47+.69*light);
  base=mix(base,stone,side*max(.25,ledge));
 }
 float shadow=st.y;
 base*=mix(vec3(1.),vec3(.49,.61,.78),shadow);
 base=mix(base,vec3(.27,.56,.73)*base+vec3(.114,.20,.29)*g.r,cave*.85);
 base=mix(base,vec3(.76,.841,.925)*base,storm);
 float spark=pow(clamp((g.r-.9)*11.,0.,1.),6.);
 base+=spark*.11*sh;
 gl_FragColor=vec4(mist(base,d,0.),1.);
 }`
const cliffShader=common+`
uniform sampler2D crag;
 void main(){
 vec3 n=normalize(N);
 float d=distance(cameraPosition,p);
 vec3 raw=rock(p,n);
 float light=dot(n,normalize(vec3(-.765,.68,-.5)));
 vec3 dark=raw*vec3(.51,.59,.69)*(.57+max(light,0.)*1.34);
 float edge=n.y+.62*(raw.r-.42)+.03*sin(p.y*2.);
 float snow=smoothstep(.29,.7,edge);
 vec3 white=mix(vec3(.39,.55,.74),vec3(.96,.95,.92),smoothstep(-.03,.64,light));
 vec3 stone=mix(dark,white*(.63+.65*raw.b),snow);
 float crev=.5+.5*cos(p.x*.92+p.z*.6+2.*sin(p.y*.07));
 vec3 glass=vec3(.05,.38,.57)*(.56+raw.b)+vec3(.31,.47,.45)*pow(crev,5.)*raw.g;
 stone=mix(stone,mix(glass,white,snow),cave*(.75-.38*snow));

 vec3 color=mist(stone,d,0.);
 float reveal=smoothstep(705.,839.,-p.z)*(1.-smoothstep(1110.,1245.,-p.z));
 if(reveal>.0){
   // The top of the face consists of fractured snow shelves, fading to blue ice within the pass.


   float farBank=step(146.,abs(p.x));
   vec3 q=p/(74.+33.*farBank);
   vec3 w=normalize(n);
   float skew=.026*sin(p.z*.085+p.x*.06)+.017*cos(p.y*.096-p.x*.058);
   float h=q.y-.086*q.x-.075*q.z+skew;
   // Blend world-aligned projections so steep faces keep the same texel density.
   vec2 u0=vec2(q.z+.114*q.x+skew,h)+vec2(.18,.83);
   vec2 u1=vec2(q.x-.168*q.z+skew,h)+vec2(.41,.36);
   vec2 u2=vec2(q.x,q.z)+vec2(.56,.34);
   vec3 bl=pow(abs(w)+.052,vec3(3.));
   bl/=dot(bl,vec3(1.));
   vec3 photo=texture2D(crag,u0).rgb*bl.x+texture2D(crag,u1).rgb*bl.z+texture2D(crag,u2).rgb*bl.y;
   float top=smoothstep(.968,1.,st.x);
   float facing=clamp(.5+.5*dot(w,normalize(vec3(-.61,.86,-.28))),.0,1.);
   float whiteness=smoothstep(.55,.94,photo.r);
   float drift=clamp(whiteness+top*.47+.25*max(w.y,0.),0.,1.);
   vec3 mat=photo*vec3(.945,.965,1.)*(.9+.19*facing);
   mat=mix(mat,vec3(.87,.906,.968),top*.47*drift);
   mat*=mix(vec3(.73,.826,.941),vec3(1.12,1.054,1.01),facing);
   mat+=vec3(.038,.06,.093)*(1.-facing);
   mat+=top*drift*vec3(.135,.067,.025);
   mat+=.36*(raw-.395)*(1.-whiteness)*(1.-smoothstep(18.,91.,d));
   mat=mix(mat,vec3(.74,.80,.884),smoothstep(53.,393.,d)*.37);
   float depthFog=1.-exp(-pow(d*(.00135+cave*.003+storm*.011),1.68));
   vec3 hue=mix(vec3(.61,.729,.862),vec3(.43,.713,.861),cave);
   mat=mix(mat,hue,depthFog);
   color=mix(color,mat,reveal*(1.-.89*cave));
 }
 gl_FragColor=vec4(color,1.);
 }`
const relicShader=common+`
 uniform float metal;
 void main(){
 vec3 n=normalize(N);
 float d=distance(cameraPosition,p);
 vec3 raw=rock(p,n);
 raw=mix(raw,grain(p.xz*.145+vec2(p.y*.032,0.),1.),.43);
 float lum=clamp(dot(n,normalize(vec3(-.55,.78,.35))),0.,1.);
 vec3 dark=raw*vec3(.74,.79,.88)*(.54+.86*lum);
 float patina=.5+.5*sin(33.*st.x+2.7*sin(st.y*13.)+.3*raw.r);
 vec3 brass=vec3(.97,.648,.25)*(.62+raw.r)*(.48+.76*lum);
 float gold=max(max(metal,.9*(1.-smoothstep(.0,.078,abs(sin(p.z*.41+p.x*.021))))) ,(1.-smoothstep(.03,.067,patina))*smoothstep(.41,.51,raw.r));
 vec3 col=mix(dark,brass,gold);
 float frost=smoothstep(.70,.97,abs(n.y)+.48*(raw.r-.42));
 col=mix(col,vec3(.81,.9,1.)*(.55+raw.r),frost*(1.-.78*metal));
 gl_FragColor=vec4(mist(col,d,.025),1.);
 }`
function geom(v,uv,idx){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
function join(idx,a,b){idx.push(a,a+1,b,b,a+1,b+1)}
function tex(img,srgb=false){
 const tx=new T.Texture(img);tx.needsUpdate=true;tx.anisotropy=1
 if(srgb)tx.colorSpace=T.SRGBColorSpace
 return tx
}
function terrain(scene,track,cliff){
 const rng=seed(653),xs=[-37,-25,-17,-12,-10,-9,-8.1,-7.5,-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7,7.5,8.1,9,10,12,17,25,37]
 function road(a,b){
  const steps=Math.ceil((b-a)/1.15),w=xs.length,v=[],uv=[],idx=[]
  for(let i=0;i<=steps;i++){
   const s=mix(a,b,i/steps),x0=center(s)
   const wid=1+.093*sin(s*.078)+.05*sin(s*.3)
   for(let j=0;j<w;j++){
    let x=xs[j],excess=max(0,abs(x)-7)
    let depth=excess*(1.19+.34*sin(s*.25+x)+rng()*.29)+pow(excess,1.36)*1.01
    let u=x*(1+(.84*wid-.84)*step(5,10,abs(x)))
    if(excess>.1)u+=rng()*.5
    if(s>=2370&&s<2570){depth*=.028;u*=mix(1.,.49,step(8,37,abs(x))*step(2380,2410,s)*(1-step(2525,2570,s)))} let h=lane(s,x)-depth
    let sh=0
    for(const z of arches)sh=max(sh,span(z-12+.56*x,z-10+.56*x,z-5+.56*x,z-3+.56*x,s)*.8)
    let first=sin(s*.075+.04*x+2)+.7*sin(s*.036+x*.061)
    sh=max(sh,step(.4,1.2,first)*.43)
    if(abs(x)>7)sh+=.23
    v.push(x0+u,h,-s);uv.push(x,min(1,sh));if(i&&j)join(idx,i*w+j-w-1,i*w+j-1)
   }
  }
  let m=new T.Mesh(geom(v,uv,idx),track);scene.add(m);m.userData.at=a
 }
 for(const [lo,hi] of [[-54,2260],[2370,3340]])for(let i=lo;i<hi;i+=95)road(i,min(hi,i+95))
 // Layered ridges, physically separate from the piste. Cross sections break into ledges and ribs.
 for(let side of [-1,1])for(let layer of [0,1]){
  for(let pos=-160;pos<3490;pos+=150){
   if(pos>2120&&pos<2440)continue
   const detailed=pos>=590&&pos<=1190
   const grid=detailed?(layer?70:128):(layer?38:70),levels=layer?14:23
   const v=[],uv=[],idx=[]
   const phase=side*2+layer*1.9
   for(let i=0;i<=grid;i++){
    const s=pos+150*i/grid,groove=.53*sin(s*.214+phase)+.54*sin(s*.62)+.4*cos(s*.391)
    const slit=span(940,1110,1430,1630,s)
    const shield=span(1420,1510,1780,1950,s)
    const peak=.38*sin(s*.028+phase)+.38*sin(s*.051+side)+.21*sin(s*.086)+.08*groove+.22*sin(s*.012)
    let ht=layer?77*peak-42:34*peak-26
    ht+=slit*(layer?80:68)+shield*(side<0?50:8)
    let space=(layer?220+55*cos(.012*s):65+21*sin(s*.026+phase))+groove*3
    if(layer===0)space=mix(space,10.5+2.7*abs(groove),slit)
    if(s>2020&&s<2550)ht-=100*span(2020,2160,2430,2550,s)
    // Round the transition into the hanging-bell valley. A broad horseshoe of
    // rock sits back from the track and opens a view of the distant sun.
    const accent=layer?span(715,841,1180,1294,s):span(715,841,1068,1150,s)
    if(accent>0){
     const l=side<0,shift=l?0:29
     const jag=.61*sin(s*.219+phase)+.38*sin(s*.463)+.27*cos(s*.739+phase)
     const tear=.65*cos(s*1.133)+.49*sin(s*1.89+phase)+.31*sin(2.661*s)
     const run=span(866+shift,967+shift,1004+shift,1064+shift,s)
     let shelves=(l?44:23)*run-19+37*step(1008,1115,s)
     shelves+=l ? 10*span(918,964,985,1022,s)+7*span(986,997,1004,1029,s)+15*span(1021,1038,1049,1073,s)
                : -12*span(994,1034,1070,1112,s)
     const shape=layer?(-32+peak*24-90*span(994,1080,1192,1270,s)):(shelves+2.45*jag+.97*tear+3.1*cos(.081*s+phase))
     ht=mix(ht,shape,accent)
     if(!layer && !l) ht-=10*span(1065,1098,1110,1139,s)
     let base=mix(56+12*sin(s*.036+phase),14,step(963,1108,s))
     if(l)base-=8.5*span(889,934,973,1010,s)
     if(!layer)space=mix(space,base+1.5*jag+.47*tear,accent)
    }
    for(let j=0;j<=levels;j++){
     const edge=j/levels
     const f=mix(edge,1.-(1.-edge)**2.2,accent),h=-216+f*(216+ht)
     let v1=1.5+sin(s*.33+phase)*1.5
     let rim=max(0,f-.932)
     let dx=space+(layer?65:24)*pow(abs(f-.79),1.32)+rim*138+v1*sin(h*.16+groove)+.8*sin(i*2.35+j*2.2)*sin(i/grid*PI)
     if(accent>.0){
      const strata=step(.68,1,f)
      const lip=step(.96,1,f)
      let drift=(layer?40:16)*strata+lip*(layer?8:2.7)
      const notch=.65*sin(s*.43+h*.11)+.53*cos(s*.88-h*.29)+.30*sin(s*1.7+h*.52)
      const shelf=f+.007*sin(s*.12)+.003*sin(s*.38)
      const rack=f>.3?1.04*sin(132*shelf)+.59*sin(67*shelf+.2)+.5*sin(252*shelf):0
      const brow=step(.95,1,f)
      const face=space+drift+(notch*1.24+rack+2.9*sin(s*.117+h*.025))*(1.-brow*.82)
      dx=mix(dx,max(10.6,face),accent)
     }
     v.push(center(s)+side*dx,ground(s)+h+(.95-.51*accent)*sin(i*2+j)*sin(i/grid*PI),-s+(.51-.36*accent)*cos(i+j*2)*sin(i/grid*PI))
     uv.push(f,i/grid)
     if(i&&j){
      const base=i*(levels+1)+j-1
      if(side>0)join(idx,base-levels-1,base)
      else join(idx,base,base-levels-1)
     }
    }
   }
   let cm=new T.Mesh(geom(v,uv,idx),cliff);scene.add(cm);cm.userData.at=pos
  }
 }
}


function facing(scene,cam,imgs,U){
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{...U,sky:{value:tex(imgs.sky)},inv:{value:cam.projectionMatrixInverse},rot:{value:cam.matrixWorld}},
  depthTest:false,depthWrite:false,
  vertexShader:`uniform mat4 inv,rot;varying vec3 dir;
   void main(){dir=mat3(rot)*(inv*vec4(position.xy,1.,1.)).xyz;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`uniform sampler2D sky;uniform float storm,cave;varying vec3 dir;
   void main(){vec3 d=normalize(dir);
   vec2 uv=vec2(.453+atan(d.x,-d.z)*.39,.585+d.y*.86);uv.x=1.-abs(1.-mod(uv.x,2.));
   vec3 c=texture2D(sky,clamp(uv,.001,.999)).rgb;
   c=mix(c,vec3(.155,.326,.56),smoothstep(.96,1.25,uv.y));
   c=mix(c,vec3(.48,.615,.776),smoothstep(.15,.68,-d.y)*.9);
   c=mix(c,vec3(.56,.758,.89),cave*.77);
   c=mix(c,vec3(.857,.903,.957),storm*.96);
   gl_FragColor=vec4(c,1.);
   }`}))
 sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky)
 const plates=[]
 const maps=[tex(imgs.temple),tex(imgs.guardian)]
 function massif(i,x,y,s,w,angle=0,opacity=.98){
  const g=new T.PlaneGeometry(w,w,80,70),v=g.attributes.position
  for(let j=0;j<v.count;j++){
   const u=v.getX(j)/w,y0=v.getY(j)/w
   const a=i?exp(-9*(u-.032)**2-7*(y0-.048)**2):exp(-6*u*u-2*y0*y0)
   v.setZ(j,(a-.5)*w*(i?.16:.18))
  }
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,
   uniforms:{...U,art:{value:maps[i]},weight:{value:opacity},giant:{value:i}},
   vertexShader:vert,fragmentShader:common+`
   uniform sampler2D art;uniform float weight,giant;
   void main(){
    vec4 c=texture2D(art,st);if(c.a<.14)discard;
    float d=distance(p,cameraPosition);
    float a=smoothstep(.0,.23,st.y)*c.a*weight*smoothstep(0.,.105,min(st.x,1.-st.x));
    vec3 rgb=c.rgb*vec3(.98,.997,1.025);
    float glow=smoothstep(.78,.96,c.r)*max(0.,c.r-c.b);
    rgb+=vec3(.39,.21,.063)*glow;
    float f=smoothstep(135.,720.,d)*.70+storm*.85+cave*.38;
    rgb=mix(rgb,vec3(.68,.79,.897),min(.99,f));
    gl_FragColor=vec4(rgb,a);
   }`})
  mat.forceSinglePass=true
  const m=new T.Mesh(g,mat);set(m,x,y,-s);m.rotation.y=angle;scene.add(m);m.renderOrder=1;plates.push(m);return m
 }
 const palace=(s,x,w,offset,angle=0)=>massif(0,center(s)+x,ground(s)+offset,s,w,angle)
 palace(338,173,195,2,-.32);palace(690,-158,202,22,.33)
 palace(968,112,185,8,-.42);palace(1464,-133,220,48,.37)
 palace(1800,-66,92,1,.2);palace(1850,184,285,36,-.25)
 palace(2153,-144,210,-18,.22)
 const giant=massif(1,-127,catchY+27,2585,264,.25)
 palace(2647,183,203,21,-.16)
 palace(2770,-146,220,20,.35)
 palace(3024,140,173,7,-.39)
 const finish=palace(end+98,0,174,-30,.0)
 return f=>{
  for(const ob of plates){
   const dist=-ob.position.z-f.s
   ob.visible=dist<820&&dist>-150
   ob.material.uniforms.weight.value=step(820,534,dist)
  }
  giant.material.uniforms.weight.value=step(122,127,f.t)*(1-step(142,149,f.t))
  giant.visible=f.t>119&&f.t<149
  giant.position.y=catchY+23+step(122,135,f.t)*8
  giant.rotation.z=-.032*step(124,136,f.t)
  finish.material.uniforms.weight.value=step(145,160,f.t)
 }
}
function guardian(scene,stone,gold){
 const body=new T.Group();scene.add(body)
 // Index to little finger, then the opposing thumb. Knuckle profiles taper into the palm.
 function tube(path,size,material=stone,squash=.89){
  const curve=new T.CatmullRomCurve3(path.map(a=>V(...a)))
  const seg=48,n=32,frames=curve.computeFrenetFrames(seg,false),v=[],uv=[],idx=[]
  for(let j=0;j<=seg;j++){
   let f=j/seg,k=f*(size.length-1),i=min(size.length-2,Math.floor(k))
   let r=mix(size[i],size[i+1],k-i)
   const pos=curve.getPointAt(f)
   for(let h=0;h<=n;h++){
    const a=tau*h/n,off=frames.normals[j].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[j],sin(a)).multiplyScalar(r)
    off.y*=squash
    v.push(pos.x+off.x,pos.y+off.y,pos.z+off.z);uv.push(a/tau,f)
    if(j&&h){const q=j*(n+1)+h-1;join(idx,q,q-n-1)}
   }
  }
  for(let h=1;h<n-1;h++){
   const e=seg*(n+1);idx.push(0,h+1,h,e,e+h,e+h+1)
  }
  const m=new T.Mesh(geom(v,uv,idx),material);body.add(m);return m
 }
 const item=(g,mat,x,y,z,a,b,c)=>{
  let m=new T.Mesh(g,mat);set(m,x,y,z);m.scale.set(a,b,c);body.add(m);return m
 }
 const unit=new T.SphereGeometry(1,72,38)
 item(unit,stone,0,-17.6,-6,45,14,45)
 item(unit,stone,0,-21.3,-25,37,15,40)
 const fingers=[]
 for(let i=0;i<4;i++){
  let x=[-27,-9,9,26][i],l=[64,73,69,55][i],r=[9.6,10.1,9.4,8.2][i]
  let m=tube([[x*.71,-11,5],[x,-7,22],[x*1.16,-4,l*.54],[x*1.44,3,l*.79],[x*1.46,16,l*.966],[x*1.37,25,l]],[r*.9,r*1.03,r,r*.91,r*.99,r*.92,r*.93,r*.88,r*.78,r*.62,r*.06])
  fingers.push(m)
  const ring=item(new T.TorusGeometry(1,.073,9,48),gold,x*1.22,-3,l*.6,r,r*.89,r);ring.rotation.x=-.32
 }
 tube([[24,-14,-29],[35,-9,-14],[49,-4,1],[59,2,18],[60,10,31],[54,18,38]],[14,16,15,13,12,11,10,10,9,7,.05])
 tube([[0,-23,-18],[0,-24,-48],[0,-31,-88],[0,-43,-148],[-13,-51,-200],[-74,-64,-268]],[15,20,17,22,23,26,31,35,35],stone,.85)
 for(let off of [52,56,76,81,104,124,158,164,188]){
  const r=off*.092+15
  const band=item(new T.TorusGeometry(1,.091,12,72),gold,0,-r*.85-.085*off-2.25,-off,r,r*.78,r)
  band.rotation.x=-.085
 }
 for(let side of [-1,1]){
  for(let k of [0,1,2]){
   let shifts=[20,12.8,14,12.8,16,14,13,15]
   let path=shifts.map((z,i)=>[side*(z+k*1.35),-2.7-.10*(i*24+13)+1.17*sin(i*2.3+k*3)+(k===1?.42:0),-i*24-13])
   tube(path,k===1?[3.1,3.8,3.4,3.9,3.3,2.7]:[2.7,3.7,2.7,3.6,3.2,2.1],k===1?gold:stone)
  }
 }
 return f=>{
  body.visible=f.t>116&&f.t<157
  if(!body.visible)return
  const reach=step(121,134.96,f.t)
  set(body,22*(1-reach),catchY-(1-reach)*82,-2370-28*(1-reach))
  body.rotation.x=.014-(1-reach)*.31;body.rotation.z=(1-reach)*-.28
  for(let i=0;i<4;i++)fingers[i].rotation.x=-.16*(1-reach)*sin(f.t*.85+i*.52)
 }
}


function landmarks(scene,U,targets,stone,gold){
 const gate=makeGate(T),bell=makeBell(T),objects=[]
 function place(m,s,x,dy,scale=1){
  const ob=m.clone()
  ob.scale.setScalar(scale)
  set(ob,center(s)+x,lane(s,clamp(x,-7,7))+dy,-s)
  ob.rotation.y=-Math.atan((center(s+4)-center(s-4))/8)
  scene.add(ob);objects.push(ob);return ob
 }
 const bells=[]
 const footing=new T.Mesh(new T.BoxGeometry(4.27,11,4.32),new T.MeshLambertMaterial({color:0x495568}))
 for(const s of arches){
  const arch=place(gate,s,0,-.28)
  // Deep stone footings bridge both sides of a steep, winding piste.
  for(const sign of [-1,1])arch.add(set(footing.clone(),sign*9.21,-6.57,0))
  bells.push(place(bell,s,0,7.34,.535))
 }
 for(const s of [290,545,715,1140,1484,1513,1844,1977,2741,2896,2942,3030]){
  let side=sin(s)>0?1:-1
  let ob=place(gate,s,side*42,-40,2.45);ob.rotation.y+=.21*side
  place(bell,s,side*42,-21.3,1.93)
 }
 const pole=new T.CylinderGeometry(.026,.051,1,6),wood=new T.MeshLambertMaterial({color:0x593521})
 const cloth=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
 vertexShader:`uniform float tm;varying vec2 st;varying float r,d;
 void main(){
  st=uv;vec3 v=position;float f=uv.x;
  float s=tm*5.+modelMatrix[3][2]*.36;
  r=sin(f*8.-s)+.34*cos(f*17.-s*1.83+uv.y*1.3);
  v.z+=f*r*.245;v.y+=f*(.14*r-.3+.12*cos(s));
  v.x-=.32*f*f*(1.-abs(uv.y-.5)*2.);
  vec4 wp=modelMatrix*vec4(v,1.);d=distance(wp.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*wp;
 }`,fragmentShader:`uniform float storm;varying vec2 st;varying float r,d;
 void main(){
  float f=st.x;float y=abs(st.y-.5);
  if(f>.91+.08*sin(st.y*73.)+.05*sin(st.y*29.))discard;
  vec3 c=vec3(.79,.103,.034)*(.90+.24*r+.105*sin(22.*f+r))+.07;
  if(y>.434||f<.066||abs(y+abs(f-.255)-.172)<.021)c=vec3(1.,.695,.306);
  gl_FragColor=vec4(mix(c,vec3(.73,.809,.88),smoothstep(20.,240.-storm*145.,d)),1.);
 }`})
 const flagGeo=new T.PlaneGeometry(1.8,.66,11,2);flagGeo.translate(.9,0,0)
 const finial=new T.SphereGeometry(.082,7,5),trim=new T.MeshBasicMaterial({color:0xffcb64})
 const shadow=new T.PlaneGeometry(1,1),dark=new T.MeshBasicMaterial({color:0x49678e,transparent:true,opacity:.47,depthWrite:false,side:T.DoubleSide})
 function flag(x,s,side,h,score){
  let g=new T.Group()
  set(g,center(s)+x,lane(s,x),-s)
  const stick=new T.Mesh(pole,wood);set(stick,0,h*.49,0);stick.scale.y=h*1.12;g.add(stick)
  const tip=new T.Mesh(finial,trim);set(tip,0,h*1.048,0);g.add(tip)
  const fabric=new T.Mesh(flagGeo,cloth);set(fabric,0,h-.29,0);fabric.scale.set(score?side*1.07:side*.7,score?1.23:.72,1);fabric.rotation.y=side*.3;g.add(fabric)
  g.rotation.z=-side*.036
  scene.add(g);objects.push(g)
  const v=[],uv=[],idx=[]
  for(let k=0;k<7;k++){
   let r=k/6,up=s-h*r*.67
   for(let b of [-1,1]){
    let xi=x+h*r*1.08+b*(k>=5?.26:.04)
    v.push(center(up)+xi,lane(up,xi)+.04,-up);uv.push(r,b)
   }
   if(k>0)join(idx,k*2-2,k*2)
  }
  const sm=new T.Mesh(geom(v,uv,idx),dark);g.addEventListener('removed',()=>sm.removeFromParent())
  scene.add(sm)
 }
 for(const e of targets)for(const side of [-1,1])flag(e.x+side*2.46,e.s,side,3.19,true)
 for(let s=6;s<3150;s+=14){
  if((s>1578&&s<1660)||(s>2258&&s<2375)||targets.some(m=>abs(m.s-s)<5))continue
  if((s>300&&s<560)||(s>740&&s<918)||(s>1682&&s<1860)||(s>2480&&s<2570))continue
  const side=sin(s*.022)>.22?1:-1
  flag(side*6.36,s,side,2.09+.23*sin(s*.09),false)
 }
 const rnd=seed(841)
 // The cornice sheds angular slabs and spindrift just before takeoff.
 const rings=[]
 const token=new T.Mesh(new T.TorusGeometry(.461,.028,10,56),new T.MeshBasicMaterial({color:0xffb21c}))
 const stamp=new T.CanvasTexture(medal);stamp.colorSpace=T.SRGBColorSpace;stamp.anisotropy=4
 const seal=new T.Mesh(new T.PlaneGeometry(.98,.98),new T.MeshBasicMaterial({map:stamp,side:T.DoubleSide,alphaTest:.24}))
 seal.position.z=.031;token.add(seal)
 const sp=document.createElement('canvas');sp.width=sp.height=96
 const ctx=sp.getContext('2d'),gr=ctx.createRadialGradient(48,48,0,48,48,48)
 gr.addColorStop(0,'#ffab17c0');gr.addColorStop(.52,'#ff940d77');gr.addColorStop(1,'#ffbd1700');ctx.fillStyle=gr;ctx.fillRect(0,0,96,96)
 let spr=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(sp),depthWrite:false,transparent:true}));spr.scale.set(1.84,1.84,1);spr.position.z=-.05;token.add(spr)
 for(const e of targets){
  let r=token.clone();set(r,center(e.s)+e.x,lane(e.s,e.x)+1.2,-e.s);r.userData.e=e
  scene.add(r);rings.push(r)
 }
 const shard=new T.DodecahedronGeometry(1,0)
 const vertices=shard.attributes.position
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
  const taper=.83+.29*sin(x*7+y*3+z*9)
  vertices.setXYZ(i,x*taper,.54*y+.17*x,z*(1.2+.23*y))
 }
 shard.computeVertexNormals()
 const chips=new T.InstancedMesh(shard,new T.MeshLambertMaterial({color:0xc1d4e4}),116)
 const bits=Array.from({length:116},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
 const tmp=new T.Object3D()
 chips.frustumCulled=false;scene.add(chips)
 return f=>{
  for(const ob of objects){const z=-ob.position.z-f.s;ob.visible=z<(ob.isGroup&&ob.children.length===3?165:316)&&z>-24}
  for(const r of rings){
   const a=r.userData.e,d=a.s-f.s
   r.visible=d>1.65&&d<98
   if(!r.visible)continue
   r.scale.setScalar(1.19*step(1.54,6.1,d))
   r.rotation.y=.38*sin(3*f.t)
   r.position.y=lane(a.s,a.x)+1.3+.10*sin(f.t*3)
  }
  for(const bell of bells)bell.rotation.z=sin(f.t*2.7+bell.position.z)*.082
  chips.visible=f.t>117.5&&f.t<135
  if(chips.visible)bits.forEach(([a,b,c,d,e],i)=>{
   const q=f.t-117.5-a*4
   tmp.position.set((b-.5)*(18+q*4),ledge-1-.88*q*q+q*(e*3-2),-2261-7.8*q-d*13)
   tmp.rotation.set(c*5+q,a*6+q*.76,b*5+q)
   const n=q>0?(.026+e**4*.62):0
   tmp.scale.set(n,n*(.34+b*.34),n*1.35);tmp.updateMatrix();chips.setMatrixAt(i,tmp.matrix)
  })
  if(chips.visible)chips.instanceMatrix.needsUpdate=true
 }
}
function snow(scene,camera,U){
 const gen=seed(7700),n=lite?770:1400
 const geo=new T.BufferGeometry(),ar=[]
 for(let j=0;j<n;j++)ar.push(gen(),gen(),gen())
 geo.setAttribute('position',new T.Float32BufferAttribute(ar,3))
 const mat=new T.ShaderMaterial({uniforms:{...U,travel:{value:0},pp:{value:1}},
  transparent:true,depthTest:true,depthWrite:false,
  vertexShader:`uniform float tm,storm,travel,pp;varying float a;void main(){
  vec3 q=position;
  float z=fract(q.z-travel*.024+tm*.01);
  vec3 pt=vec3(fract(q.x+tm*.081+.026*sin(q.z*48.+tm*2.))-.5,fract(q.y-tm*.057+.035*sin(q.x*22.+tm))-.5,-z);
  pt*=vec3(32.,21.,34.);
  a=(.33+.63*storm)*smoothstep(.01,.1,z)*(1.-z*.78)*(.25+.75*q.y);
  if(q.z>.47+.53*storm)a=0.;
  gl_PointSize=pp*min(24.,.6+(.4+q.x*q.x)*.85/max(z,.01));
  gl_Position=projectionMatrix*vec4(pt,1.);
  }`,fragmentShader:`varying float a;void main(){
   vec2 d=(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.974,.985,1.,a*(1.-smoothstep(.0,1.,dot(d,d))));
  }`})
 const m=new T.Points(geo,mat);m.frustumCulled=false;m.renderOrder=24;scene.add(m)
 // Plumes shed from the upper wall. A rolling front crosses the skier's path.
 const white=document.createElement('canvas');white.width=white.height=256
 const wc=white.getContext('2d')
 for(let i=0;i<360;i++){
  const a=gen()*tau,dr=gen()**.685*88,x=128+cos(a)*dr,y=128+sin(a)*dr,r=(36+gen()*40)*(1-dr/164)
  const plume=wc.createRadialGradient(x,y,0,x,y,r)
  const val=Math.floor(213-(y-127)*.26+gen()*20)
  plume.addColorStop(0,'rgba('+val+','+(val+7)+',255,.58)');plume.addColorStop(1,'rgba(237,247,255,0)')
  wc.fillStyle=plume;wc.fillRect(x-r,y-r,r*2,r*2)
 }
 const whiteMap=new T.CanvasTexture(white);whiteMap.colorSpace=T.SRGBColorSpace
 const front=Array.from({length:36},(_,i)=>{
  const mat=new T.SpriteMaterial({map:whiteMap,transparent:true,depthWrite:false,fog:false,rotation:gen()*1.4-.7})
  const p=new T.Sprite(mat)
  scene.add(p);p.renderOrder=10
  return {p,v:gen(),a:gen(),b:gen(),s:1600+i*9.5}
 })
 // Volumes of blowing snow on both edges of the ridge.
 const buf=document.createElement('canvas');buf.width=buf.height=128
 const c=buf.getContext('2d'),grad=c.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#fafaffab');grad.addColorStop(.32,'#ddeeff80');grad.addColorStop(1,'#aaccff00')
 c.fillStyle=grad;c.fillRect(0,0,128,128)
 let mist=new T.CanvasTexture(buf);mist.colorSpace=T.SRGBColorSpace
 const list=Array.from({length:42},(_,i)=>{
  const m=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,fog:false}))
  m.scale.set(47+gen()*80,16+gen()*32,1);scene.add(m);m.renderOrder=8
  return m
 })
 return f=>{
  for(const {p,v,a,b,s} of front){
   const dist=s-f.s
   p.visible=dist<230&&dist>-35&&f.t>77&&f.t<106
   if(!p.visible)continue
   const wave=step(79+v*4,99+b*4,f.t)
   const slide=step(79+v*1.8,93+a*5,f.t)
   const size=14+a*27+20*slide
   set(p,center(s)-85+wave*97-b*15,ground(s)+36*(1-slide)+v*11-3,-s+cos(a+f.t)*1.1)
   p.scale.set(size*1.26,size,1)
   p.material.rotation=(a-.5)*1.8-(f.t-83)*.29
   p.material.opacity=span(-10,15,141,230,dist)*(.75+.23*v)*span(77,81,98,103,f.t)
  }
  mat.uniforms.travel.value=f.s;mat.uniforms.pp.value=Math.min(1.65,innerHeight/770)
  list.forEach((v,i)=>{
   const d=((i*29.47-f.s%222+222)%222)-14
   const s=f.s+d,layer=(i%2?1:-1)
   v.position.set(center(s)+layer*(29+18*sin(i*3.56+f.t*.6))+f.storm*18,ground(s)+sin(i*.86+f.t*.5)*11-8+f.storm*8,-s)
   v.material.opacity=span(-10,20,165,207,d)*(.26+.44*f.storm+.12*f.air)
  })
 }
}
export function create3D(canvas,imgs,targets,testWidth=0){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.035,1320)
 scene.add(camera)
 scene.fog=new T.FogExp2(0xb3c6dc,.00365)
 function cropTexture(side){
  const image=imgs.atlas,half=image.width>>1
  const map=document.createElement('canvas');map.width=half;map.height=image.height
  map.getContext('2d').drawImage(image,half*side,0,half,image.height,0,0,half,image.height)
  const tx=tex(map);tx.wrapS=tx.wrapT=T.MirroredRepeatWrapping;return tx
 }
 const U={tm:{value:0},storm:{value:0},cave:{value:0},powderMap:{value:cropTexture(0)},rockMap:{value:cropTexture(1)}}
 const material=(shader,more={})=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:shader,uniforms:{...U,...more},side:T.DoubleSide})
 const crag=imgs.cornice?tex(imgs.cornice):U.rockMap.value
 crag.wrapS=crag.wrapT=T.MirroredRepeatWrapping
 crag.anisotropy=2
 const rock=material(cliffShader,{crag:{value:crag}}),track=material(trackShader)
 const stone=material(relicShader,{metal:{value:0}}),gold=material(relicShader,{metal:{value:1}})
 terrain(scene,track,rock)
 scene.add(new T.HemisphereLight(0xfff6eb,0x9cb5df,1.73))
 const sun=new T.DirectionalLight(0xffecd4,2.02);set(sun,-82,93,32);scene.add(sun)
 const faces=facing(scene,camera,imgs,U),god=guardian(scene,stone,gold),lights=landmarks(scene,U,targets,stone,gold)
 const oldPath=fork3D(T,scene),reveal=crest3D(T,scene,medal)
 const sections=scene.children.filter(o=>Number.isFinite(o.userData.at));const skis=makeSkis(T,camera),weather=snow(scene,camera,U)
 let quality=1,slow=0
 function resize(ww,hh){
  const w=ww||testWidth||innerWidth,h=hh||(testWidth?testWidth*.55:innerHeight)
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setPixelRatio(testWidth?1:min(devicePixelRatio||1,1.65,sqrt((lite?1100000:2350000)/(w*h)))*quality)
  renderer.setSize(w,h,false)
 }
 resize()
 function draw(f){
  const {t,dt,x,s,jump,steer,tuck,impact,air,cave,storm}=f
  if(dt>.043)slow++;else slow=max(0,slow-.44)
  if(slow>10&&quality>.62){quality*=.816;slow=0;resize()}
  scene.fog.density=.0032+.0028*cave+.011*storm
  U.tm.value=t;U.cave.value=cave;U.storm.value=storm
  const course=span(119.9,122,132,135.2,t)
  const bob=.023*(sin(t*9.1)+.32*cos(t*21))*(1-air)
  const rise=1.63-.27*tuck+.12*air+min(jump,3)+bob-.14*impact
  const eye=lane(s,x)+rise
  set(camera,center(s)+x,eye,-s)
  const ds=14
  let angle=-Math.atan((center(s+ds)-center(s-3))/(ds+3))
  const tangent=Math.hypot(ds,center(s+ds)-center(s))
  const slope=Math.atan2(ground(min(s+ds,s<2260?2260:4000))-ground(s),tangent)
  const rush=clamp((-slope-.28)/.42)*(1-span(117,119,135,138,t))
  let pitch=slope-.121+step(.03,.31,slope)*.062
  if(t>=119&&t<136){
   const into=step(119,121,t),out=1-step(131.8,135.05,t)
   pitch=mix(pitch,-.79-.33*sin((t-120)*.246),into*out)
   if(t>=120)pitch=mix(-.244,-.9-.28*sin((t-120)*.246),into*out)
   pitch+=span(125.8,128,129.5,132,t)*.82
   angle+=.39*span(123,127,129.1,133,t)
  }
  angle+=.12*span(86.2,87.4,89,90.3,t)
  angle+=.651*span(135.5,139,141.5,145,t)
  pitch+=.457*span(135.9,139.1,141.48,145.2,t)+.07*step(173,180,t)
  const rumble=(sin(t*44)+.5*cos(t*68))*(storm*.0033+.008*impact)
  camera.rotation.set(pitch+.009*sin(t*2.8)+rumble+.018*tuck-.034*jump,angle-steer*.095+.006*sin(t*.8),bank(s)+steer*.092+.015*sin(t*.954)+.078*course*sin(t*1.05)+rumble,'YXZ')
  camera.fov=64+6*rush+19*abs(bank(s))+5*tuck+4*storm+course*9+1.5*impact+clamp(1.25-camera.aspect)*16
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  for(const el of sections)el.visible=el.userData.at<s+610&&el.userData.at+163>s;lights(f);god(f);faces(f);skis(f);weather(f)
  oldPath(f);reveal(f)
  renderer.render(scene,camera)
 }
 return {draw,resize,dispose(){renderer.dispose()}}
}

