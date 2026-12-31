// The starting platforms are built in metres around the athlete's boots.
import * as T from '../ridge/three.module.min.js'
const {PI,min,max,abs,sin,cos,pow}=Math
const xyz=(...p)=>new T.Vector3(...p)
const tint=(c,m=1)=>new T.Color(c).multiplyScalar(m)
// Multi-scale stone, water-streaked steel, and windblown snow grain.
function field(id){
 const n=256,a=new Uint8Array(n*n*4)
 let state=3456
 const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296
 const v=new Float32Array(n*n)
 for(let k=8;k<=n;k*=2){
  const grid=Float32Array.from({length:k*k},()=>rand()-.5)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*k/n,y=j*k/n,u=x|0,w=y|0,p=x-u,q=y-w,b=(u+1)%k,d=(w+1)%k
   const r=grid[w*k+u]*(1-p)+grid[w*k+b]*p,s=grid[d*k+u]*(1-p)+grid[d*k+b]*p
   v[n*j+i]+=(r+(s-r)*q)*(.46+3/k)
  }
 }
 for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++){
  const h=v[j*n+k],grain=rand()-.5
  const val=min(255,max(24,(id===2?228:207)+h*(id===2?39:78)+grain*34))
  a[i++]=val;a[i++]=val;a[i++]=val;a[i++]=255
 }
 const m=new T.DataTexture(a,n,n)
 m.generateMipmaps=true;m.anisotropy=4;m.wrapS=m.wrapT=T.RepeatWrapping
 m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.needsUpdate=true
 return m
}
export function makeDeck(id,lite=false){
 const root=new T.Group(),updates=[]
 root.name='Launch platform'
 const out={root,update(t){for(const animate of updates)animate(t)}}
 if(id===4)return out
 const map=lite?null:field(id)
 const layers={}
 let seed=91422
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const stage=(key='stone')=>layers[key]??=( {p:[],n:[],uv:[],c:[],index:[]} )
 function vertex(a,x,y,z,nx,ny,nz,c){
  a.p.push(x,y,z);a.n.push(nx,ny,nz);a.c.push(c.r,c.g,c.b)
  if(!lite){
   const span=id===2?1.36:id===3?.56:.92
   a.uv.push((abs(nx)>.65?z:x)/span,(abs(ny)>.5?z:y)/span)
  }
 }
 function quad(c,p,q,r,s,key='stone'){
  const layer=stage(key),b=layer.p.length/3
  const n=xyz(...q).sub(xyz(...p)).cross(xyz(...r).sub(xyz(...p))).normalize(),col=tint(c)
  for(const pt of [p,q,r,s])vertex(layer,...pt,n.x,n.y,n.z,col)
  layer.index.push(b,b+1,b+2,b,b+2,b+3)
 }
 function flat(c,x,z,w,d,y=.003,key='stone'){
  quad(c,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],key)
 }
 function solid(c,g,key='stone'){
  const a=stage(key),base=a.p.length/3,v=g.attributes.position,n=g.attributes.normal
  const col=tint(c)
  for(let i=0;i<v.count;i++)vertex(a,v.getX(i),v.getY(i),v.getZ(i),n.getX(i),n.getY(i),n.getZ(i),col)
  for(const k of g.index.array)a.index.push(k+base)
 }
 const unit=new T.BoxGeometry()
 function box(c,x,y,z,w,h,d,key='stone'){
  solid(c,unit.clone().scale(w,h,d).translate(x,y,z),key)
 }
 function beam(c,p,q,w,h=w,key='steel'){
  const start=xyz(...p),end=xyz(...q),dir=end.clone().sub(start)
  const center=start.add(end).multiplyScalar(.5)
  const g=unit.clone().scale(w,h,dir.length()+.001)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(xyz(0,0,1),dir.normalize()))
  solid(c,g.translate(center.x,center.y,center.z),key)
 }
 function light(x,y,z,color,power,period){
  const glow=new T.PointLight(color,power,1.63,2)
  glow.position.set(x,y,z);root.add(glow)
  updates.push(t=>{glow.intensity=power*(.79+.21*cos(period*t))})
 }
 const iron=0x313c47,steel=0x7c919e,dark=0x101923,gold=0xdba239,ivory=0xecdeb9
 if(id===1){
  // A drain slot and expansion joints catch the alternating runway paint.
  box(dark,0,-.088,3.05,7.6,.155,7.9)
  for(let k=0;k<9;k++){
   const z=-.45+.9*k
   for(let j=-3;j<=3;j++){
    const c=tint(0x42505f,.81+.22*rand())
    flat(c,j*1.04,z,1.033,.891,0,'wet')
    if(!lite&&abs(j)<=2){
     for(let l of [-1,1])for(let i of [-1,1])
      flat(0x24313c,1.04*j+.465*i,z+.399*l,.023,.023,.001,'steel')
     for(let i=0;i<3;i++){
      const x=j*1.04+rand()*.6-.3
      flat(0x384658,x,z+rand()*.6-.3,.08+rand()*.22,.012+rand()*.04,.0006,'pool')
     }
    }
   }
   for(const j of [-1,1]){
    flat(0xc5c5b7,j*.76,z,.042,.51,.002)
    flat(0xce8722,j*.83,z,.02,.86,.002)
   }
  }
  flat(dark,0,-.72,7.21,.26,.006)
  for(let k=-10;k<11;k++){
   const x=k*.347
   quad(tint(gold,.87+.25*rand()),[x-.133,.007,-.6],[x+.055,.007,-.6],[x+.185,.007,-.84],[x,.007,-.84])
  }
  flat(0xf7cd6e,0,-.854,7.24,.018,.008)
  if(!lite)for(let i=0;i<360;i++){
   const x=(rand()-.5)*3.75,z=-.61-rand()*.22
   flat(tint(0x484640,.26+rand()*.63),x,z,.002+rand()*.028,.001+.006*rand(),.0076)
  }
  const x=-1.48
  for(let k=0;k<6;k++){
   let z=-.68+k*1.4
   box(dark,x,.024,z,.17,.048,.21)
   box(iron,x,.5,z,.064,1,.066,'steel')
   box(steel,x,.96,z,.079,.078,.077,'steel')
   if(!lite)for(const side of [-1,1]){
    box(steel,x+side*.056,.052,z+.073,.019,.013,.019,'steel')
    box(steel,x+side*.056,.052,z-.073,.019,.013,.019,'steel')
    box(dark,x,.695+side*.225,z,.074,.038,.079)
   }
  }
  // Sections shorter than the camera travel remain visible on CPU when
  // the closest section crosses its near plane during the push in.
  for(let i=0;i<10;i++){
   const z=-.36+.70*i
   for(const y of [.5,.94]){
    box(iron,x,y,z,.046,.052,.70,'steel')
    box(steel,x+.013,y+.026,z,.017,.004,.70,'steel')
   }
   box(iron,x,.084,z,.032,.15,.70)
  }
  for(let j of [-1,1]){
   const X=j*1.18
   box(dark,X,.063,-.54,.24,.126,.28)
   box(iron,X,.157,-.54,.172,.078,.175,'steel')
   box(0xffad42,X,.234,-.54,.119,.127,.118,'bulb')
   box(iron,X,.304,-.54,.15,.027,.15)
   box(0xffda73,X,.099,-.392,.19,.039,.015,'bulb')
   for(let k of [-1,1])box(dark,X+k*.053,.232,-.478,.012,.13,.016)
   if(!lite)light(X,.27,-.33,0xff8b27,.76,4+j)
   // Power lead in the foreground.
   const path=new T.CatmullRomCurve3([[1.17,-.4],[1.13,-.26],[1.04,.02],[1.13,.27],[1.23,.52],[1.28,1.33],[1.37,2]].map(([a,b])=>xyz(a*j,.012,b)))
   if(lite){
    const pts=path.getPoints(8)
    for(let i=0;i<8;i++)beam(dark,pts[i].toArray(),pts[i+1].toArray(),.02)
   }else solid(0x171d27,new T.TubeGeometry(path,30,.012,6,false))
  }
 }
 if(id===2){
  const snow=(x,z)=>-.012-.24*max(0,-z-.46)**2+.13*abs(x)**1.3*(.52+.28*sin(x*6+z*3)+.1*cos(x*10-z*6))+.02*sin(z*6+x*9)*min(1,abs(x))
  const skiX=(j,z)=>j*.19+.087*max(z-.6,0)**1.45-.017*max(-z-.5,0)
  const nx=lite?20:72,nz=lite?20:81
  const g=new T.PlaneGeometry(6.2,11.4,nx,nz)
  g.rotateX(-PI/2);g.translate(0,0,2.3)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   p.setY(i,snow(x,z)+(lite?0:rand()*.006))
  }
  g.computeVertexNormals()
  solid(0xddeaff,g)
  for(let j of [-1,1]){
   const at=(z,w)=>[skiX(j,z)+w,snow(skiX(j,z)+w,z)+(lite?.034:.011)-.0009*abs(w),z]
   const n=lite?15:85
   const stripes=lite?[[-.053,.053,0xa7bfd7]]:[[-.065,-.05,0xb1c5dd],[-.05,-.038,0x9babc4],[-.038,.039,0xbaccde],[.039,.05,0x9aadc6],[.05,.062,0xf4f8ff]]
   for(let k=0;k<n;k++){
    let z=4.9-k*8/n,r=z-8/n
    for(const [a,b,c] of stripes)quad(c,at(z,a),at(z,b),at(r,b),at(r,a))
   }
   const x=j*1.75,z=-1.1
   beam(iron,[x,-.5,z],[x,1.67,z],.026)
   box(gold,x,1.683,z,.047,.037,.047)
   for(let k=0;k<3;k++)box(ivory,x,.31+.17*k,z,.028,.075,.028)
   const f=new T.Group()
   root.add(f);f.position.set(x,1.58,z)
   const w=lite?6:16,h=lite?4:7
   const flag=new T.PlaneGeometry(1,1,w,h)
   const cloth=new T.MeshStandardMaterial({color:0xbb2b20,roughness:.82,side:T.DoubleSide})
   const mesh=new T.Mesh(flag,cloth)
   f.add(mesh)
   function flutter(t){
    const v=flag.attributes.position
    for(let l=0;l<=h;l++)for(let k=0;k<=w;k++){
     const u=k/w,r=l/h,freq=10*u-5.7*t+2*j
     const ripple=.74*sin(freq+1.5*r)+.21*cos(freq*2.6-r)
     v.setXYZ(l*(w+1)+k,j*u*(.58-.13*sin(PI*r)),-.346*r-.076*u+.064*ripple*u,-u*(.22+.17*ripple))
    }
    v.needsUpdate=true;flag.computeVertexNormals()
   }
   flutter(0);updates.push(flutter)
  }
 }
 if(id===3){
  // The rails crest under the vehicle and fall away over a ravine.
  const y=z=>-.004*max(0,-z-1)**2-.13*max(0,-z-3)
  const count=lite?14:38
  for(let j of [-1,1])for(let k=0;k<count;k++){
   const edge=i=>i<4?3-i*.75:-(i-4)*26/(count-4)
   const z=edge(k),r=edge(k+1)
   const rail=(x,off,w,h,c,type)=>beam(c,[x,y(z)+off,z],[x,y(r)+off,r],w,h,type)
   rail(j*.41,-.037,.086,.074,0x504039,'steel')
   rail(j*.41,-.009,.067,.018,0xb6b5af,'steel')
   rail(j*.41,-.178,.172,.159,0x533a2a,'stone')
   if(!lite){
    rail(j*.41,-.078,.12,.025,0x925437,'steel')
    rail(j*.429,-.002,.01,.004,0xe9c7a5,'steel')
    rail(j*.775,-.24,.022,.022,0x241d16,'steel')
   }
  }
  for(let k=0;k<(lite?54:74);k++){
   const z=2.16-.386*k
   box(tint(0x8b5637,.68+rand()*.48),(rand()-.5)*.055,y(z)-.115,z,1.46+rand()*.095,.087,.157)
   if(!lite&&k<39){
    for(const j of [-1,1]){
     box(0x42302b,.407*j,y(z)-.079,z,.234,.03,.11,'steel')
     for(const x of [.326,.495])box(0x806853,x*j,y(z)-.055,z,.028,.025,.05,'steel')
     for(let i=0;i<3;i++)flat(0x563723,.21*j+rand()*.11,z+rand()*.09-.045,.11+rand()*.15,.003,y(z)-.069)
    }
   }
   if(k%5===0){
    box(0x482721,0,y(z)-.315,z,1.94,.15,.19)
    for(const j of [-1,1]){
     beam(0x4d3024,[j*.75,y(z)-.27,z],[j*1.1,y(z)-5,z],.177,.177,'stone')
     if(k<35)beam(0x77452a,[j*.78,y(z)-.28,z],[-j*.86,y(z)-2.1,z],.132,.115,'stone')
     if(k%10===0){
      const X=j*.91
      box(0x4e3328,X,y(z)-.07,z,.11,.64,.129)
      box(0xbb6b29,X,y(z)+.24,z,.128,.083,.142,'steel')
      box(0xff8a21,X,y(z)+.33,z,.092,.13,.095,'bulb')
      box(iron,X,y(z)+.409,z,.13,.03,.128)
     }
    }
   }
  }
  if(!lite)light(-.9,.25,.12,0xff7327,.58,7)
 }
 if(id===5){
  const sand=0xb99262,rock=0x6e5038,bright=0xd9b888,bronze=0x9b6931,verd=0x44756b
  // Tumbled masonry. The brick faces extend slightly below the broken lip.
  const edge=(x,k,z,d)=>[x+.043*sin(13*x+k*7),0,z+d*sin(3*x+k)]
  const a=(p,y)=>[p[0],y,p[2]]
  for(let k=0;k<8;k++){
   const z=-1.11+.76*k
   for(let i=-4;i<=4;i++){
    const x=.711*i+(k%2?.18:-.15)
    if(abs(x)>2.49+.22*min(3,k))continue
    const A=edge(x,k,z,k===0?.17:.013),B=edge(x+.711,k,z,k===0?.17:.013)
    const D=edge(x,k+1,z+.76,.013),C=edge(x+.711,k+1,z+.76,.013)
    const surf=tint(sand,.84+rand()*.48)
    const q=[A,B,C,D].map(p=>[p[0]+.011*(p[0]<x+.35?1:-1),0,p[2]+.014*(p[2]<z+.38?1:-1)])
    quad(surf,q[3],q[2],q[1],q[0])
    for(let j=0;j<4;j++){
     const b=(j+1)%4
     const P=a([A,B,C,D][j],-.035),Q=a([A,B,C,D][b],-.035)
     quad(tint(rock,.9+rand()*.7),q[j],q[b],Q,P)
     if((!lite&&k<4)||k===0)quad(rock,P,Q,a(Q,-.51),a(P,-.51))
    }
   }
  }
  // Concentric tarnished brass bands, interrupted by a four-point rose.
  function band(R,w,n,c,height){
   const angle=(i,r)=>[r*cos(i*PI*2/n),height,r*sin(i*PI*2/n)+.17]
   for(let j=0;j<n;j++){
    const metal=tint(c,.65+rand()*.54)
    quad(metal,angle(j,R),angle(j+1,R),angle(j+1,R+w),angle(j,R+w),'steel')
   }
  }
  band(.805,.093,lite?32:120,bronze,.005)
  band(.896,.007,lite?32:120,bright,.006)
  band(.786,.009,lite?32:120,verd,.006)
  if(!lite){
   band(.645,.018,96,gold,.004)
   band(1.042,.025,96,bronze,.004)
  }
  for(let k=0;k<16;k++){
   const t=k*PI/8,j=k%2===0
   const c=(r,da,y=.008)=>[r*cos(t+da),y,.17+r*sin(t+da)]
   quad(j?gold:bright,c(.89,0),c(.84,-.039),c(.81,0),c(.84,.039),'steel')
   if(j){
    quad(0xb89154,c(1.01,0),c(.801,-.042),c(.35,0),c(.801,.042),'steel')
    quad(0xdab272,c(1.01,0,.009),c(.801,-.042,.009),c(.35,0,.009),c(.801,0,.009),'steel')
   }
  }
  // Right hand remnant of the old wind gate.
  const x=1.68,z=-.47
  const base=(c,h,w,d)=>box(c,x,h,z,w,d,w*.78)
  base(rock,.067,.79,.134)
  base(sand,.158,.726,.083)
  base(bronze,.213,.658,.032)
  base(bright,.26,.631,.068)
  base(sand,.444,.55,.32)
  base(bronze,.605,.588,.026)
  base(rock,.635,.51,.041)
  const side=(j,r,u,y)=>[x+j*r,y,z+u*r*.66]
  for(const j of [-1,1]){
   quad(sand,side(j,.245,1,.64),side(j,.245,-1,.64),side(j,.144,-1,2.32+j*.17),side(j,.144,1,2.38+j*.17))
   quad(tint(sand,j>0?1.1:.87),side(-1,.245,j,.64),side(1,.245,j,.64),side(1,.144,j,2.55),side(-1,.144,j,2.21))
   beam(bronze,[x+j*.197,.66,z+.167],[x+j*.116,2.3+j*.163,z+.102],.026,.022)
   beam(bronze,[x+.25,.66,z+j*.127],[x+.144,2.54,z+j*.072],.026,.022)
   for(let i=0;i<2;i++){
    const y=1.21+i*.52
    beam(gold,[x,y-.19,z+.159-i*.022],[x+j*.125,y,z+.149-i*.022],.026,.013)
    beam(gold,[x+j*.125,y,z+.149-i*.022],[x,y+.19,z+.140-i*.022],.026,.013)
   }
  }
  base(bronze,.768,.52,.06)
  // Sparse wind-swept dry grasses; all leaves are batched into one pass.
  for(let k=0;k<(lite?13:45);k++){
   const X=(.94+rand()*1.38)*(k%3===0?1:-1),Z=-.79+rand()**2*2.63
   for(let i=0;i<(lite?7:17);i++){
    const h=.05+.31*rand(),u=X+rand()*.21,v=Z+rand()*.123,w=.004+rand()*.013
    const d=h*(rand()-.79)
    quad(tint(i%4===0?0xd6b457:0x8f8843,.55+rand()*.85),[u,.001,v],[u+w,.001,v],[u+w+d*.62,h*.63,v+.03],[u+d,h,v+.04])
   }
  }
 }
 // One pass for each surface finish, shared even by small rivets and blades.
 for(const [name,a] of Object.entries(layers)){
  const g=new T.BufferGeometry()
  g.setIndex(a.index)
  for(const [attr,list] of [['position',a.p],['normal',a.n],['color',a.c],['uv',a.uv]])if(list.length)
   g.setAttribute(attr,new T.Float32BufferAttribute(list,attr==='uv'?2:3))
  const opts={vertexColors:true,side:T.DoubleSide}
  const smooth=name==='wet'||name==='pool',metal=name==='steel'
  const lit=name==='bulb'
  const m=lit?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial({...opts,
   map,bumpMap:map,bumpScale:id===2?.0013:metal?.0004:.0022,
   metalness:metal?.41:smooth?.16:.04,
   roughness:metal?.35:smooth?name==='pool'?.11:.28:.85
  })
  const shape=new T.Mesh(g,m)
  shape.receiveShadow=true
  root.add(shape)
 }
 return out
}
