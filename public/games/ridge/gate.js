// Kunlun • the Gate of Two Skies.  All measurements in metres.
// Both models batch static geometry by finish. Clone their returned groups
// to share vertex buffers and textures along the mountain.
import {mergeGeometries} from './BufferGeometryUtils.js';

const {sin,cos,abs,pow,PI}=Math, TAU=2*PI, sides=[-1,1]
const dark=0x212835, stone=0x515966, grey=0x7d848a, teal=0x225359,
 pine=0x193b44, vermilion=0xb84124, lacquer=0x762722, gold=0xffbe55,
 bronze=0xa96024, brass=0xd49849, snow=0xe4edf7, red=0xe9582a;
let cached=null
function finishes(T){
 if(cached)return cached
 // Neutral linear weather maps let each panel, bracket and timber use its own finish.
 function patina(wood){
  const n=128,a=new Uint8Array(n*n*4)
  let seed=31337
  const rand=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const j=(x+n*y)*4,u=x*TAU/n,v=y*TAU/n;
   const broad=sin(u*4+sin(3*v)+.35*cos(u*7-v))*cos(3*v-2*u)
   const fiber=cos(25*u+6*broad+sin(6*u-v)+sin(3*v))
   const pitting=rand()<.012?65*rand():0;
   const value=Math.min(255,228+17*broad+(wood?19*fiber:0)+42*(rand()-.5)-pitting)
   a[j]=a[j+1]=a[j+2]=value;a[j+3]=255
  }
  const tex=new T.DataTexture(a,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.anisotropy=2;tex.needsUpdate=true;return tex
 }
 const map=patina(false), opts={vertexColors:true,side:T.DoubleSide}
 cached={
  rock:new T.MeshLambertMaterial({...opts,map}),
  wood:new T.MeshLambertMaterial({...opts,map:patina(true)}),
  metal:new T.MeshStandardMaterial({...opts,map,roughness:.48,metalness:.29}),
  lit:new T.MeshBasicMaterial({...opts,toneMapped:false})
 }
 return cached
}

function atelier(T){
 const batches={wood:[],metal:[],rock:[],lit:[]},V=T.Vector3
 function add(g,kind,color,sx=1,sy=1,bottom=.81,top=1){
  const p=g.attributes.position,uv=g.attributes.uv, col=new Float32Array(p.count*3)
  let high=-1e6,low=1e6
  for(let i=0;i<p.count;i++){const v=p.getY(i);high=Math.max(high,v);low=Math.min(low,v)}
  const c=new T.Color(color)
  for(let i=0;i<p.count;i++){
   const t=(p.getY(i)-low)/Math.max(.0001,high-low)
   let shade=bottom+t*(top-bottom)
   if(kind==='lit')shade=.61+.63*sin(t*PI)
   const q=i*3;col[q]=c.r*shade;col[q+1]=c.g*shade;col[q+2]=c.b*shade
   if(uv)uv.setXY(i,uv.getX(i)*sx,uv.getY(i)*sy)
  }
  if(!uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2))
  g.setAttribute('color',new T.BufferAttribute(col,3))
  if(!g.index)g.setIndex(Array.from({length:p.count},(_,i)=>i))
  g.clearGroups();batches[kind].push(g)
 }
 function box(k,c,x,y,z,w,h,d,rot=0){
  let g=new T.BoxGeometry(w,h,d)
  if(rot)g.rotateZ(rot)
  add(g.translate(x,y,z),k,c,Math.max(.3,w*.74),Math.max(.18,h*.76))
 }
 function shaft(k,c,x,y,z,r1,r2,h,n=12){
  const g=new T.CylinderGeometry(r2,r1,h,n,1,false)
  add(g.translate(x,y,z),k,c,Math.max(.33,PI*2*r1*.81),Math.max(.18,.52*h),.74,1)
 }
 function lathe(k,c,x,y,z,profile,n=20){
  const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
  add(g.translate(x,y,z),k,c,4,2,.69,1.06)
 }
 function orb(k,c,x,y,z,r,h=r,d=r,n=8){
  add(new T.SphereGeometry(1,n,Math.max(4,n/2)).scale(r,h,d).translate(x,y,z),k,c)
 }
 function rod(k,c,a,b,r,r2=r,n=6){
  const a1=new V(...a),b1=new V(...b),v=b1.clone().sub(a1)
  let g=new T.CylinderGeometry(r2,r,v.length(),n,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize()))
  a1.lerp(b1,.5)
  add(g.translate(a1.x,a1.y,a1.z),k,c,1,v.length()*.5)
 }
 function tube(k,c,pts,r,n=6,m=pts.length*2){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
  add(new T.TubeGeometry(curve,m,r,n,false),k,c,curve.getLength()*.75,1)
 }
 function grid(k,c,n,m,f,reverse=false){
  const pos=[],uv=[],idx=[],g=new T.BufferGeometry()
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const a=i+(n+1)*j,b=a+1,e=a+n+1,h=e+1
    pos.push(...f(2*i/n-1,j/m,i,j));uv.push(i/n,j/m)
    if(i<n&&j<m){
     if(reverse)idx.push(a,e,b,b,e,h)
     else idx.push(a,b,e,e,b,h)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();add(g,k,c,n/10,m/4)
 }
 function finish(name){
  const g=new T.Group();g.name=name
  const mats=finishes(T)
  for(const [k,parts] of Object.entries(batches)){
   if(!parts.length)continue
   const geo=mergeGeometries(parts,false);geo.computeBoundingSphere();geo.computeBoundingBox()
   const item=new T.Mesh(geo,mats[k]);item.name=name+' · '+k;item.receiveShadow=true;item.castShadow=k!=='lit'
   g.add(item);for(const p of parts)p.dispose()
  }
  return g
 }
 return {add,box,shaft,lathe,orb,rod,tube,grid,finish}
}

export function makeGate(T){
 const {box,shaft,lathe,orb,rod,tube,grid,finish}=atelier(T)
 const metal='metal',rock='rock',wood='wood',lit='lit'
 // Four bays of basalt footings, with the throughway kept clear all the way down.
 for(const s of sides){
  box(rock,stone,9.21*s,.01,0,4.35,2.27,4.4)
  box(rock,dark,9.21*s,1.13,0,4.42,.23,4.45)
  box(rock,snow,9.21*s,1.3,0,4.48,.16,4.52)
  for(const f of sides){
   box(rock,grey,s*9.21,.61,2.22*f,3.86,.58,.11)
   box(rock,stone,s*9.21,.61,2.29*f,3.68,.42,.09)
   for(let b=-2;b<3;b++)box(rock,grey,s*9.21+b*.66,.61,f*2.36,.23,.23,.07,PI/4)
   for(const j of [0,1]){
    const x=s*(7.7+3.04*j),z=1.48*f
    lathe(rock,stone,x,0,z,[[.62,1.33],[.63,1.57],[.51,1.65],[.47,1.82],[.57,1.89],[.56,2],[.43,2.08]],14)
    shaft(wood,j?0x9a3520:vermilion,x,4.8,z,.45,.394,5.64,18)
    shaft(metal,brass,x,2.12,z,.48,.47,.22)
    shaft(metal,brass,x,2.43,z,.467,.465,.05)
    shaft(metal,brass,x,6.79,z,.424,.422,.12)
    shaft(wood,lacquer,x,7.16,z,.447,.49,.59)
    shaft(metal,gold,x,7.23,z,.49,.498,.08)
    box(wood,pine,x,7.57,z,1.21,.32,1.32)
    box(wood,vermilion,x,8.04,z+f*.59,1.11,.26,2.56)
    box(wood,teal,x,8.35,z+f*1.11,1.55,.32,2.29)
   }
   const a=8.82*s
   // Diagonal brackets, recessed bronze trim and ornamental scrolls.
   rod(wood,lacquer,[a,5.99,1.44*f],[a-2.11*s,7.57,1.44*f],.25,.31,8)
   rod(metal,brass,[a,5.98,1.71*f],[a-2.11*s,7.53,1.71*f],.043)
   tube(metal,brass,[[8.64,6.11],[7.86,6.35],[7.24,7.07],[6.22,7.38],[5.95,7.13],[6.29,7.12]].map(([x,y])=>[x*s,y,1.68*f]),.075,5)
   box(wood,lacquer,9.2*s,4.46,1.42*f,2.84,4.96,.25)
   box(wood,pine,9.2*s,4.52,1.57*f,2.39,4.14,.12)
   for(let v=-2;v<3;v++)box(wood,vermilion,(9.2+.39*v)*s,4.56,1.67*f,.085,4.16,.11)
   for(let v=-1;v<=1;v++)box(metal,brass,9.2*s,4.57+1.42*v,1.75*f,2.29,.087,.09)
   // Free-hanging red silk lanterns suspended outside the line of travel.
   const x=8.99*s,z=2.73*f
   shaft(metal,bronze,x,7.08,z,.038,.036,2.06,6)
   const profile=[[.2,-.68],[.42,-.56],[.62,-.31],[.67,0],[.62,.31],[.42,.56],[.2,.68]]
   lathe(lit,0xff531c,x,5.98,z,profile,16)
   for(let j=0;j<8;j++){
    const u=j*PI/4
    tube(wood,lacquer,profile.map(([r,h])=>[x+cos(u)*r,5.98+h,z+sin(u)*r]),.019,3,6)
   }
   for(const y of [5.3,6.66])shaft(metal,brass,x,y,z,.32,.32,.16,12)
   shaft(wood,red,x,4.84,z,.109,.04,.78,8)
   shaft(metal,gold,x,5.15,z,.095,.08,.1,8)
  }
 }
 // Painted lintel and nested bracket sets.
 box(wood,0x47201e,0,8.29,0,22.4,1.96,3.28)
 for(const f of sides){
  for(const [y,w,h,c] of [[7.43,22.66,.34,vermilion],[7.65,22.46,.095,brass],[8.04,22.47,.66,teal],[8.43,22.84,.15,vermilion],[8.64,23.64,.28,pine],[8.9,24.36,.23,vermilion]]){
   box(c===brass?metal:wood,c,0,y,1.82*f,w,h,.43)
  }
  for(let i=-5;i<=5;i++){
   let x=i*2.09
   box(wood,pine,x,8.04,f*2.04,1.96,.48,.08)
   for(const s of sides)box(metal,brass,x+s*.54,8.04,2.11*f,.65,.061,.08,s*.1)
   box(metal,brass,x,8.04,f*2.145,.32,.32,.07,PI/4)
   box(wood,vermilion,x,8.77,f*2.52,.49,.36,1.34)
   box(wood,teal,x,8.99,f*2.93,1.34,.24,1.12)
   for(const s of sides){
    box(wood,lacquer,x+s*.43,9.17,3.43*f,.29,.25,1.29)
    box(metal,brass,x+s*.43,9.17,4.08*f,.235,.178,.035)
   }
  }
  // Carved roundel: the sun and twin spiral cloud trails.
  box(metal,bronze,0,8.07,2.215*f,2.24,1.55,.16)
  box(wood,pine,0,8.07,2.30*f,2.13,1.43,.16)
  orb(metal,gold,0,8.07,2.41*f,.25,.25,.09,12)
  for(const s of sides){
   tube(metal,gold,[[.33,.07],[.26,.33],[0,.44],[-.27,.36],[-.48,.08],[-.6,-.02],[-.84,.09],[-.8,.32],[-.67,.3]].map(([x,y])=>[x*s,8.07+y*s,2.42*f]),.047,6)
   tube(metal,brass,[[.45,.41],[.22,.53],[-.35,.53],[-.69,.47],[-.92,.51]].map(([x,y])=>[x*s,8.07+y*s,2.39*f]),.027,5)
  }
 }
 // Set-back upper gallery, amber light between bronze screens.
 box(wood,0x532622,0,11.65,0,16.68,3.18,3.75)
 for(const f of sides){
  box(wood,vermilion,0,12.69,2.1*f,17.7,.42,.52)
  box(wood,pine,0,13.03,2.27*f,18.62,.32,.72)
  box(metal,brass,0,12.41,2.18*f,17.6,.1,.24)
  for(let i=-5;i<=5;i++){
   box(wood,vermilion,i*1.6,11.85,2.03*f,.35,1.62,.41)
   box(wood,teal,i*1.6,12.89,2.56*f,.44,.31,1.07)
   if(i===5)break
   const x=i*1.6+.8
   box(lit,0xfb9237,x,11.99,1.91*f,1.28,.83,.093)
   for(let r=-1;r<=1;r++)box(wood,pine,x+r*.32,11.99,1.99*f,.077,.85,.08)
   box(wood,lacquer,x,12,1.99*f,1.27,.084,.08)
  }
 }
 function roof(y,w,d,h,r,lift,count,top){
  const rise=v=>h*(.23*v+.77*pow(Math.max(0,v),1.73))
  const curl=(v,u)=>pow(abs(u),5)*lift*pow(1-v,1.79)+.14*pow(abs(u),5)*v*v
  function face(u,v,f,side,offset=0){
   const a=w-(w-r)*v,b=d*(1-v)
   return [side?a*f:u*a, y+rise(v)+curl(v,side?1:u)+offset,side?b*u:b*f]
  }
  for(const f of sides)for(const side of [false,true]){
   const n=side?18:count,inv=side?f===1:f===-1
   // The turned roof folds are actual silhouettes. Powder thins near the lower lip.
   grid(rock,dark,n,6,(u,v)=>face(u,v,f,side),inv)
   grid(rock,snow,n*2,6,(u,v,i)=>{
    const k=.078+.046*sin(27*u+f)+.012*cos(44*u)
    return face(u,k+v*(1-k),f,side,.088+.027*(i%2)+.018*sin(13*u+v*4))
   },inv)
   grid(wood,pine,n,1,(u,v)=>face(u,0,f,side,-.32*v),inv)
   grid(wood,0x45251e,n,3,(u,v)=>face(u,v,f,side,-.314),!inv)
   const edge=Array.from({length:15},(_,i)=>face(i/7-1,0,f,side,-.25))
   tube(metal,brass,edge,.056,5,20)
   for(let i=0;i<n;i++){
    const u=(i+.5)/n*2-1,beg=face(u,-.009,f,side,-.03),end=face(u,.145,f,side,.012)
    rod(rock,0x384653,beg,end,.112,.085,5)
    if(!side&&i%2===0){
     const pt=face(u,-.014,f,side,-.033)
     rod(metal,brass,pt,beg,.078,.079,5)
    }
   }
  }
  box(rock,dark,0,y+h+.09,0,r*2+.2,.39,.41)
  box(metal,brass,0,y+h+.29,0,r*2+.26,.11,.49)
  box(rock,snow,0,y+h+.41,0,r*2+.16,.15,.49)
  for(const s of sides){
   const crest=[[r-.9,.17],[r-.17,.32],[r+.31,.71],[r+.29,.94],[r+.09,.98],[r-.07,.79]]
   tube(metal,brass,crest.map(([x,v])=>[x*s,y+h+v,0]),.122,7)
   rod(metal,gold,[s*(r+.21),y+h+.53,0],[s*(r+.71),y+h+1.27,0],.17,.008)
   for(const f of sides){
    const corner=Array.from({length:9},(_,i)=>face(s,i/8,f,false,.155))
    tube(metal,brass,corner,.129,6,13)
    const x=s*w,z=f*d,b=y+lift
    const end=[[.82,.03],[.18,.12],[-.26,.28],[-.44,.53],[-.13,.58],[-.04,.41]]
    tube(metal,brass,end.map(([a,c])=>[x-s*a,b+c,z-f*a*.28]),.094,6)
    rod(metal,gold,[x+.26*s,b+.32,z+.086*f],[x+.81*s,b+1.12,z+.24*f],.102,.007)
    // Small wind bells beneath all four lifted corners.
    const by=b-(top?1.02:1.29)
    shaft(metal,bronze,x,(b+by)/2-.09,z,.025,.029,b-by-.12,5)
    lathe(metal,brass,x,by,z,[[.242,-.37],[.25,-.299],[.19,-.26],[.138,.023],[.091,.08],[0,.08]],10)
    shaft(metal,bronze,x,by-.45,z,.054,.043,.28,6)
    shaft(wood,red,x,by-.79,z,.074,.022,.49,6)
   }
  }
 }
 roof(9.46,13.54,4.58,2.23,8.36,1.13,50,false)
 roof(13.37,10.56,3.24,2.54,6.87,1.24,42,true)
 lathe(metal,gold,0,16.28,0,[[.52,0],[.52,.1],[.29,.2],[.16,.31],[.36,.48],[.23,.71],[.103,.79],[0,1.22]],14)
 return finish('Kunlun · Gate of Two Skies')
}

// A hanging bell with real inner walls. The local origin is its suspension
// point, so small rotations around Z or X pivot the whole casting correctly.
export function makeBell(T){
 const {shaft,lathe,orb,rod,tube,grid,finish}=atelier(T),m='metal'
 const cast=0x976037,age=0x554330,rim=0xf8b551
 // Two opposing dragon heads arch over the crown to form the hanger.
 for(const s of sides){
  const loop=[[0,-.113],[.29,-.17],[.433,-.407],[.32,-.665],[.54,-.778],[.717,-.657]]
  tube(m,brass,loop.map(([x,y])=>[x*s,y,0]),.116,7,11)
  rod(m,rim,[s*.41,-.61,0],[s*.729,-.372,0],.108,.01)
  orb(m,brass,s*.65,-.69,0,.163,.143,.159)
  for(const f of sides)orb(m,age,s*.7,-.655,f*.109,.04)
 }
 lathe(m,cast,0,0,0,[[1.92,-4.39],[1.73,-4.04],[1.56,-3.49],[1.403,-2.59],[1.31,-1.47],[1.27,-1.31],[1.12,-1.116],[.884,-.987],[.422,-.89],[.295,-.802],[0,-.792]],42)
 lathe(m,0x452e1e,0,0,0,[[0,-1.09],[.79,-1.221],[1.08,-1.403],[1.22,-2.54],[1.428,-3.483],[1.667,-4.37]],36)
 // Fluted skirt and raised bands cast around the sound bow.
 const lip=u=>-.088*cos(6*PI*u)
 function ring(c,y,r,H,d,n=36){
  lathe(m,c,0,0,0,[[r-d,y-H],[r,y-H*.48],[r,y+H*.48],[r-d,y+H]],n)
 }
 grid(m,brass,72,6,(u,v,i,j)=>{
  const a=u*PI,r=[1.89,1.978,2.004,2.00,1.83,1.768,1.632][j],y=[-4.31,-4.385,-4.457,-4.51,-4.517,-4.482,-4.274][j]
  return [r*sin(a),y+sin(v*PI)*lip(u),r*cos(a)]
 },true)
 for(const [r,y,h,c] of [[.574,-.874,.092,brass],[1.331,-1.373,.066,brass],[1.354,-1.544,.047,rim],[1.427,-2.06,.066,brass],[1.482,-2.76,.069,brass],[1.64,-3.52,.057,rim],[1.694,-3.684,.074,brass],[1.825,-4.015,.047,rim]]){
  ring(c,y,r,h,.125)
 }
 const point=(a,y,r)=>[r*sin(a),y,r*cos(a)]
 for(let j=0;j<18;j++){
  const a=TAU*j/18
  const lines=[[-.159,-1.5,1.32],[-.122,-1.658,1.35],[0,-1.959,1.39],[.125,-1.658,1.35],[.16,-1.5,1.32]]
  tube(m,brass,lines.map(([u,y,r])=>point(a+u,y,r)),.033,4,5)
  orb(m,brass,...point(a,-1.72,1.365),.075,.09,.075,6)
  orb(m,brass,...point(a,-3.85,1.688),.083,.083,.083,6)
 }
 for(let i=0;i<6;i++){
  const a=TAU*i/6
  // Gilded clouds on the shoulder.
  const scroll=[[-.522,-2.25],[-.213,-2.565],[.162,-2.219],[.364,-2.328],[.316,-2.514],[.179,-2.507],[.15,-2.39],[.24,-2.362]]
  tube(m,brass,scroll.map(([u,y])=>point(a+u,y,1.424)),.043,5,15)
  // Undulating low relief of a river dragon chasing the sun.
  const dragon=[[-.514,-3.305],[-.438,-3.011],[-.31,-2.969],[-.165,-3.245],[-.038,-3.267],[.099,-3.075],[.162,-3.086],[.258,-3.184]]
  const onSkin=([u,y])=>point(a+u,y,1.589-(y+3.41)*.17)
  tube(m,brass,dragon.map(onSkin),.068,6,12)
  for(const t of [-.39,-.068]){
   tube(m,brass,[[t,-3.079],[t-.024,-3.249],[t-.118,-3.329]].map(onSkin),.036,4,4)
  }
  orb(m,brass,...onSkin([.151,-3.093]),.116,.101,.11,6)
  rod(m,rim,onSkin([.115,-3.021]),onSkin([.014,-2.897]),.056,.008,5)
  orb(m,rim,...onSkin([.387,-3.123]),.141,.141,.141,8)
 }
 shaft(m,age,0,-3.086,0,.071,.058,3.09,10)
 orb(m,cast,0,-4.63,0,.299,.37,.299,14)
 return finish('Kunlun · Dawn Bell')
}
