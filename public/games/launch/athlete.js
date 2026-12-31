import * as T from '../ridge/three.module.min.js'
import {makeHelmet,makePack} from './gear.js'
import {embroidery} from './thread.js'
import {makeVehicle} from './vehicles.js'
const {PI,sin,cos,sqrt,min,max,abs}=Math
const v=(...a)=>new T.Vector3(...a)
const down=v(0,-1,0)
const curve=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)}

function child(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function put(parent,geo,m,x=0,y=0,z=0){
 const obj=new T.Mesh(geo,m);parent.add(obj);obj.position.set(x,y,z)
 return obj
}
const paint=(color,roughness=.7,metalness=.04)=>new T.MeshStandardMaterial({color,roughness,metalness})
// Lathed elliptical sections with a changing cut. Two bias wrinkles meet at
// the side seam, bunching at a cuff or at the hinge of a bent joint.
function tailor(lite){
 const cloth=new T.MeshStandardMaterial({roughness:.77,vertexColors:true})
 return (parent,sections,swatch,phase=.5,amount=1)=>{
  const n=lite?12:36,counts=lite?2:4
  const pos=[],tri=[],cols=[]
  const last=sections.length-1
  for(let j=0;j<=last*counts;j++){
   const u=j/counts,k=min(last-1,Math.floor(u)),a=sections[k],b=sections[k+1]
   const mix=i=>(a[i]||0)+(u-k)*((b[i]||0)-(a[i]||0))
   const y=mix(0),rx=mix(1),rz=mix(2),z=mix(3),x=mix(4)
   for(let i=0;i<n;i++){
    const theta=i*2*PI/n,c=cos(theta),s=sin(theta),edge=sin(j/(counts*last)*PI)
    const m=sin(y*117+5*s+phase)+.54*sin(y*159+8*c+phase)+.24*sin(y*281-10*s)
    const fold=amount*(.043*m+.018*sin(theta*7+y*7)+.023*cos(theta*4+phase))*edge
    pos.push(x+s*rx*(1+fold),y+sin(theta*2+phase+y*12)*.003*amount*edge,z+c*rz*(1+fold))
    const tint=new T.Color(swatch(y,s,c,u/last))
    tint.multiplyScalar((1+fold*1.75)*(.68+.32*edge)*(.94+.065*sin(2*theta+phase)))
    cols.push(tint.r,tint.g,tint.b)
    if(j<last*counts){
     const q=i+j*n,r=j*n+(i+1)%n
     tri.push(q,r,q+n,q+n,r,r+n)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  geo.setIndex(tri);geo.computeVertexNormals()
  return put(parent,geo,cloth)
 }
}
export function athlete(id,lite=false){
 const flight=id===1||id===5, ski=id===2,seated=id===3||id===4,paddle=id===4
 const [suit,accent,cloth,leg]=[[],[0x202937,0xe5672f,0x3b4955,0x222832],
 [0xd94320,0xec6340,0x293a50,0x202d3f],[0x6d5240,0xd5953c,0x51392e,0x473c33],
 [0x155460,0xeb7027,0x223341,0x222d37],[0x233554,0xebb03c,0x385072,0x1f324c]][id]
 const dark=0x171d26,ink=paint(dark,.6),rubber=paint(0x111419),aluminum=paint(0x9da7af,.32,.5)
 const bright=paint(accent,.52),hi=paint(0xd4d4ca,.53),leather=paint(0x28272b)
 const sew=tailor(lite)
 const oval=(par,m,x,y,z,rx,ry,rz)=>put(par,new T.SphereGeometry(1,lite?8:17,lite?5:11),m,x,y,z).scale.set(rx,ry,rz)
 const band=(par,m,x,y,z,r,h,rz=r)=>{
  const b=put(par,new T.CylinderGeometry(r,r*.986,h,lite?10:30),m,x,y,z);b.scale.z=rz/r
  return b
 }
 const bar=(par,m,x,y,z,w,h,d)=>put(par,new T.BoxGeometry(w,h,d),m,x,y,z)
 const root=new T.Group(),base=child(root),hips=child(base),body=child(hips)
 base.userData.actor=true
 const gear=makeVehicle(id,lite)
 if(seated)base.add(gear.body)
 if(paddle)base.add(gear.paddle)
 const torso=[[-.076,.055,.033],[-.064,.177,.112],[-.025,.198,.128],[.04,.196,.129],[.06,.185,.126],[.086,.183,.12],[.14,.174,.114],[.17,.18,.124],[.23,.183,.12],[.30,.198,.134],[.38,.216,.145],[.44,.23,.14],[.481,.248,.125],[.515,.247,.105],[.54,.212,.095],[.563,.131,.09],[.585,.082,.067],[.59,.002,.001]]
 sew(body,torso,(y,s,c)=>y<.016?leg:y<.062?dark:y>.52||abs(s)<.62?cloth:suit,4)
 band(body,ink,0,.058,0,.20,.06,.139)
 band(body,leather,0,.065,0,.202,.009,.14)
 const head=child(body,0,.697,-.035)
 band(body,rubber,0,.575,-.01,.103,.142,.1)
 oval(body,ink,0,.544,.006,.138,.085,.125)
 band(body,ink,0,.576,0,.124,.025,.118)
 const patchMap=embroidery(id)
 const helmet=makeHelmet(id),pack=makePack(id,patchMap)
 pack.traverse(m=>{if(m.material?.map===patchMap)m.userData.patch=true})
 head.add(helmet);body.add(pack);pack.position.set(0,.325,.126);pack.rotation.x=.028
 const anchor=child(pack,0,.055,.16)
 const limbs=[]
 for(const side of [-1,1]){
  const upper=child(base),fore=child(base),palm=child(base)
  const sleeve=(y,s,c)=>y>-.048?cloth:
    y<-.278?dark:abs(s)>.775&&side*s>0?(id===1?accent:cloth):id===5?accent:suit
  sew(upper,[[-.337,.015,.016],[-.316,.067,.064],[-.292,.072,.07],[-.261,.079,.071],[-.228,.071,.079],[-.184,.082,.085],[-.103,.091,.093],[-.053,.088,.1],[.018,.089,.096],[.052,.069,.079],[.071,.04,.05],[.08,.002,.001]],sleeve,2+side)
  band(upper,ink,0,-.157,0,.096,.027,.102)
  band(upper,bright,0,-.148,0,.097,.005,.103)
  band(upper,hi,0,-.172,0,.095,.005,.102)
  if(!lite){
   const tab=bar(upper,leather,side*.045,-.09,.078,.061,.063,.016)
   tab.rotation.y=.41*side
   for(let i=-1;i<=1;i++)bar(upper,i===0?hi:bright,side*.045,-.09+.011*i,.088,.038,.004,.003).rotation.y=.41*side
  }
  sew(fore,[[-.305,.021,.02],[-.286,.051,.045],[-.235,.055,.052],[-.217,.058,.058],[-.191,.057,.057],[-.142,.066,.066],[-.105,.069,.074],[-.072,.074,.067],[-.036,.068,.07],[-.012,.067,.065],[.021,.056,.048],[.045,.01,.005]],(y,s,c)=>y<-.21||y>-.06?dark:c>.7?cloth:flight?accent:suit,side*3)
  band(fore,ink,0,-.246,0,.059,.065,.056)
  band(fore,bright,0,-.223,0,.06,.006,.057)
  if(!lite)bar(fore,aluminum,0,-.244,.055,.044,.017,.009)
  oval(palm,ink,0,-.044,-.004,.049,.075,.043)
  oval(palm,leather,0,-.047,.025,.046,.046,.023)
  for(let k=0;k<4;k++){
   const y=seated?-.081:-.105+.01*abs(k-1)
   oval(palm,rubber,(k-1.5)*.021,y,-.005,.013,seated?.032:.048,.024)
   if(!lite)oval(palm,ink,(k-1.5)*.021,-.072,.030,.012,.016,.008)
  }
  oval(palm,ink,-side*.043,-.047,-.015,.019,.044,.025)
  const thigh=child(hips,side*.103,-.016),calf=child(thigh,0,-.427),foot=child(calf,0,-.428)
  sew(thigh,[[-.475,.022,.04],[-.438,.074,.072],[-.414,.073,.077],[-.368,.081,.078],[-.302,.094,.087],[-.271,.093,.089],[-.194,.098,.108],[-.139,.106,.121],[-.088,.106,.132],[-.04,.109,.129],[.014,.106,.118],[.044,.085,.11],[.076,.015,.012]],(y,s)=>s*side>.73?cloth:leg,side)
  band(thigh,ink,0,-.143,0,.109,.044,.126)
  band(thigh,leather,0,-.155,0,.11,.006,.127)
  if(!lite)bar(thigh,aluminum,0,-.145,.127,.051,.031,.008)
  sew(calf,[[-.46,.031,.025],[-.42,.061,.075],[-.34,.074,.079],[-.305,.068,.076],[-.254,.08,.086,.006],[-.19,.091,.095,.01],[-.158,.087,.09,.012],[-.112,.081,.09,.01],[-.059,.079,.083],[-.015,.072,.077],[.022,.067,.062],[.049,.02,.015]],(y,s,c)=>y<-.285?dark:s*side>.83?accent:leg,1.23*side)
  oval(foot,ink,0,-.011,-.061,.078,.075,.148)
  bar(foot,rubber,0,-.067,-.067,.15,.037,.297)
  bar(foot,leather,0,.008,.064,.087,.106,.027)
  for(let i=0;i<2;i++)band(calf,i?ink:bright,0,-.34+i*.07,0,.082,i?.028:.014,.09)
  let pole
  if(ski){
   pole=child(palm);band(pole,aluminum,0,-.579,0,.008,1.15)
   band(pole,rubber,0,-.04,0,.023,.178)
   band(pole,bright,0,-.312,0,.01,.225)
   band(pole,ink,0,-1.095,0,.066,.018)
   const ski=child(base,side*.182,.024,-.20)
   bar(ski,ink,0,-.012,0,.139,.023,1.93)
   bar(ski,bright,0,.002,0,.135,.013,1.93)
   bar(ski,hi,0,.009,.4,.016,.003,1)
   bar(ski,leather,0,.036,.345,.124,.056,.063)
   bar(ski,aluminum,0,.014,.94,.14,.01,.036)
  }
  let wing
  if(flight){
   const grid=new T.PlaneGeometry(1,1,12,10)
   const fabric=paint(suit,.78);fabric.side=T.DoubleSide
   const colors=[]
   for(let y=0;y<=10;y++)for(let x=0;x<=12;x++)colors.push(...new T.Color(x===11?accent:x===12?dark:x===9?cloth:id===1?0x3a424b:0x385378).toArray())
   fabric.color.set(0xffffff);fabric.vertexColors=true
   grid.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   wing=put(base,grid,fabric);wing.frustumCulled=false
  }
  limbs.push({upper,fore,palm,thigh,calf,foot,pole,wing,side})
 }
 const temp=v(),joint=v(),wrist=v(),tip=v()
 function update(t){
  const ready=curve(2.74,3.59,t),release=curve(3.55,4.35,t),launch=curve(3.64,4.95,t)
  const dip=ready*(1-release),reach=curve(id===5?2.69:3.22,id===5?4.09:4.22,t)
  const breathe=.0054*sin(4.072*t+.22)
  base.position.set(0,paddle?.021*sin(4*t):id===3?.003*sin(42*t)*ready:0,-(flight?1.52:ski?1.62:id===3?2.9:1.43)*launch**1.5)
  base.rotation.set(paddle?.024*cos(3*t):0,0,paddle?.036*sin(5*t):0)
  if(flight){base.position.y=.125*sin(PI*launch)-.305*launch*launch;base.rotation.x=-launch*.73}
  const flex=seated?1.32:ski?.41+.32*dip+.16*release:.14+.47*dip+.08*release
  hips.position.set(.012*sin(2.31*t),seated?.48:.101+.855*cos(flex)+(ski?.042:0),seated?0:.067*dip)
  body.rotation.set((seated?-.15:ski?-.29:-.072)-.26*dip-(flight?.48:ski?.23:paddle?.095:.07)*reach+breathe*1.3,
   paddle?.19*sin(3.22*t):sideLook(t,id)*.083,.014*sin(t*3)+(paddle?.056*sin(3.22*t):-.04*release))
  body.scale.y=1+breathe
  pack.rotation.z=.01*sin(2.88*t)-body.rotation.z*.17
  head.rotation.set(.011+.075*sin(3.28*t)+.21*reach+.16*dip,sideLook(t,id)*.38+.055*cos(3*t),.05*sin(t*3.1))
  if(paddle){
   const p=gear.paddle
   p.position.set(.07*sin(3.22*t),.869+.065*cos(3.22*t),-.462-.036*reach)
   p.rotation.set(.08*cos(3.22*t),.31*sin(3.22*t),(.33+.34*ready)*cos(3.22*t))
   p.updateMatrix()
  }
  body.updateMatrix();hips.updateMatrix()
  for(const {upper,fore,palm,thigh,calf,foot,pole,wing,side:s} of limbs){
   thigh.rotation.set(flex,0,(ski?.096:.069)*s)
   calf.rotation.x=seated?-.53:-2*flex
   foot.rotation.x=seated?-.44:flex+(flight?.45*release:0)
   const shoulder=temp.set(.231*s,.461,0).applyMatrix4(body.matrix).applyMatrix4(hips.matrix)
   if(paddle)wrist.set(.346*s,.054,.008).applyMatrix4(gear.paddle.matrix)
   else if(seated)wrist.set(.321*s,.874,-.502)
   else if(ski)wrist.set((.408+.063*dip)*s,.951+.108*dip-.18*release+.038*s*sin(4*t),-.36-.22*dip+.676*release)
   else wrist.set(s*(.335+.052*dip+.529*reach),shoulder.y-.545+.496*reach+.021*sin(t*4+s),shoulder.z-.054+.13*dip+.17*reach+.023*s*sin(t*3))
   const arm=joint.copy(wrist).sub(shoulder)
   const len=seated?arm.length():min(.598,arm.length())
   arm.normalize();wrist.copy(shoulder).addScaledVector(arm,len)
   const back=v(.37*s,-.66,.84)
   back.addScaledVector(arm,-back.dot(arm)).normalize()
   const elbow=tip.copy(shoulder).addScaledVector(arm,len*.5+.014).addScaledVector(back,sqrt(max(.0006,.302**2-len**2*.25)))
   upper.position.copy(shoulder)
   const place=(part,a,b,L)=>{
    const d=v().subVectors(b,a)
    part.position.copy(a);part.scale.y=d.length()/L
    part.quaternion.setFromUnitVectors(down,d.normalize())
   }
   place(upper,shoulder,elbow,.32);place(fore,elbow,wrist,.285)
   palm.position.copy(wrist)
   palm.quaternion.copy(fore.quaternion)
   if(paddle)palm.quaternion.copy(gear.paddle.quaternion)
   else if(seated)palm.rotation.set(.1,0,0)
   if(pole){
    pole.quaternion.copy(palm.quaternion).invert()
    pole.rotateX(-.67+.39*dip-.75*release)
    pole.position.y=-.055
   }
   if(wing){
    const g=wing.geometry,xyz=g.attributes.position
    for(let y=0,n=0;y<=10;y++)for(let x=0;x<=12;x++,n++){
     const u=x/12,h=y/10
     const top=v().lerpVectors(shoulder,wrist,u)
     const lower=v(s*(.128+.049*u),hips.position.y-.195*u,.02)
     top.lerp(lower,h)
     top.z+=.029+sin(PI*h)*(.076+.019*sin(u*47+h*4+t*5)+.03*sin(t*11-u*7)*release)
     top.x+=s*.038*sin(u*PI)*sin(PI*h)
     xyz.setXYZ(n,top.x,top.y,top.z)
    }
    xyz.needsUpdate=true;g.computeVertexNormals()
   }
  }
  root.updateMatrixWorld(true)
 }
 return {root,update,head,anchor}
}
function sideLook(t,id){
 return (id%2?1:-1)*(.72*curve(.32,1.56,t)-1.08*curve(1.6,2.85,t)+.45*curve(3,3.96,t))
}
