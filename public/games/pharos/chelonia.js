// Green turtle. Local axis +Z runs from tail to beak; Y points up.
// All six meshes share the same atlas and underwater caustic light.
const {PI,cos,sin,pow,sqrt,abs,max,min}=Math
const tau=PI*2,clamp=n=>min(1,max(0,n))
const textures=new WeakMap()
function atlas(T){
 if(textures.has(T))return textures.get(T)
 const N=768,a=document.createElement('canvas')
 a.width=a.height=N*2
 const c=a.getContext('2d')
 let seed=192
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 c.fillStyle='#ffffff';c.fillRect(0,0,N*2,N*2)
 c.scale(N,N)
 function poly(points){
  c.beginPath()
  for(const p of points)c.lineTo(...p)
  c.closePath()
 }
 function tile(ps,light=false,edge=false){
  const n=ps.length,x=ps.reduce((a,p)=>a+p[0],0)/n,y=ps.reduce((a,p)=>a+p[1],0)/n
  const r=edge?.12:.19
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,light?'#ffefbe':rand()>.5?'#2c605b':'#34674a')
  g.addColorStop(.47,light?'#fad49c':'#426e43')
  g.addColorStop(.83,light?'#ebc48d':rand()>.55?'#ae7230':'#94762f')
  g.addColorStop(1,light?'#b6966e':'#543831')
  c.save();poly(ps);c.fillStyle=g;c.fill();c.clip()
  for(let i=0;i<38;i++){
   const u=.1+.93*i/38
   poly(ps.map(([a,b])=>[x+(a-x)*u+.012*rand(),y+(b-y)*u+.012*rand()]))
   c.strokeStyle=i%2?'#fff29928':'#291a172b';c.lineWidth=.001+rand()*.004;c.stroke()
  }
  for(let i=0;i<89;i++){
   const q=rand()*tau,u=.016+rand()*.1,v=u+.008+rand()*.092
   c.beginPath();c.moveTo(x+u*cos(q),y+u*sin(q));c.lineTo(x+v*cos(q+.11),y+v*sin(q+.11))
   c.strokeStyle=light?'#ad7f4e14':rand()>.35?'#ffbe4b65':'#22292e7f';c.lineWidth=.001+.004*rand();c.stroke()
  }
  c.restore()
  poly(ps);c.strokeStyle=light?'#ac795d':'#231e17';c.lineWidth=light?.004:.009;c.stroke()
  c.strokeStyle=light?'#fff6cc':'#f0c172';c.lineWidth=.0025;c.stroke()
 }
 // Scutes meet in alternating three-way joins along the vertebral stripe.
 for(let j=0;j<2;j++){
  c.save();c.translate(0,j);c.beginPath();c.rect(0,0,1,1);c.clip()
  c.fillStyle=j?'#ddc19b':'#ab783a';c.fillRect(0,0,1,1)
  const x=(q,s)=>.5+s*(.158-.053*((q-.5)*2)**2)
  for(let i=-1;i<5;i++){
   const z=i*.2,m=z+.10,n=z+.2
   tile([[.5,z-.047],[x(z,1),z],[x(m,1),m],[.5,n-.047],[x(m,-1),m],[x(z,-1),z]],j)
   for(const s of [-1,1])tile([[x(m,s),m],[x(n,s),n],[x(n+.10,s),n+.10],[.5+s*.53,n+.165],[.5+s*.53,m-.04]],j)
  }
  for(let i=0;i<28;i++){
   const p=(r,k)=>[.5+.5*r*cos(k*tau/28),.5+.5*r*sin(k*tau/28)]
   tile([p(.827,i),p(.827,i+1),p(1.09,i+1),p(1.09,i)],j,true)
  }
  c.restore()
 }
 c.save();c.translate(1,0);c.beginPath();c.rect(0,0,1,1);c.clip()
 c.fillStyle='#99af87';c.fillRect(0,0,1,1)
 // A jittered cell complex for the flippers and crown.
 const node=(i,j)=>[(1.5*i+.19*rand())/23,(1.732*j+.21*rand())/23]
 for(let i=-1;i<=16;i++)for(let j=-1;j<=14;j++){
  const [x,y]=node(i,j+.5*(i&1))
  const ps=Array.from({length:6},(_,k)=>[x+(.033+.009*rand())*cos(tau*k/6),y+(.034+.01*rand())*sin(tau*k/6)])
  const g=c.createLinearGradient(x,y-.043,x,y+.043)
  g.addColorStop(0,'#255a49');g.addColorStop(.57,rand()>.39?'#276861':'#386243');g.addColorStop(1,'#7a892d')
  poly(ps);c.fillStyle=g;c.fill();c.strokeStyle='#2a3a34';c.lineWidth=.002;c.stroke()
  for(let l=0;l<7;l++){
   c.fillStyle='#ffe98759';c.beginPath();c.arc(x+.038*(rand()-.5),y+.042*(rand()-.5),rand()*.004,0,tau);c.fill()
  }
 }
 c.restore()
 for(let i=0;i<16000;i++){
  const x=rand()*2,y=rand()*2
  if(x>1&&y>1)continue
  c.fillStyle=i%2?'#ffe08544':'#071e2033';c.fillRect(x,y,.0019,.0016)
 }
 const map=new T.CanvasTexture(a);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=3
 textures.set(T,map)
 return map
}
export function turtle(T,maps){
 const root=new T.Group(),shell=new T.Group(),head=new T.Group(),timer={value:0}
 root.add(shell);shell.add(head);head.position.z=7.1
 const mat=new T.MeshPhongMaterial({map:atlas(T),vertexColors:true,side:T.DoubleSide,specular:0x69928d,shininess:33})
 mat.onBeforeCompile=sh=>{
  sh.uniforms.lagoon=timer
  sh.vertexShader='varying vec3 eddy;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\neddy=position;')
  sh.fragmentShader='varying vec3 eddy;uniform float lagoon;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`
   float a=sin(eddy.x*1.42+sin(eddy.z*1.83+lagoon*.83)+lagoon*.57);
   float b=cos(eddy.z*1.27+sin(eddy.y*1.22+eddy.x*1.83-lagoon*.48)+lagoon*.3);
   float line=pow(max(0.,1.-abs(a+b*.94)),8.);
   totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.28,.41,.35)+line*vec3(.1,.22,.19));
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.17,.33,.29)*pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
  `)
 }
 const brown=0xa89150,cream=0xffe8be
 function batch(group,z0=0){
  const p=[],uv=[],idx=[],col=[],rgb=new T.Color()
  function grid(n,m,fn){
   const a=p.length/3
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const [x,y,z,c=0xffffff,u=.77,v=.77]=fn(i/n,j/m)
    p.push(x,y,z-z0);uv.push(u,v);rgb.setHex(c);col.push(rgb.r,rgb.g,rgb.b)
    if(i*j){const k=a+j*(n+1)+i,h=k-n-2;idx.push(h,h+1,k,h,k,k-1)}
   }
  }
  function oval(x,y,z,w,h,d,c,n=16,m=10){
   grid(n,m,(u,v)=>{const a=tau*u,b=PI*(v-.5);return[x+w*cos(a)*cos(b),y+h*sin(b),z+d*sin(a)*cos(b),c]})
  }
  function build(){
   const geo=new T.BufferGeometry()
   for(const [key,data,n] of [['position',p,3],['uv',uv,2],['color',col,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
   geo.setIndex(idx);geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,mat);group.add(mesh)
   return geo
  }
  return {grid,oval,build}
 }
 const body=batch(shell)
 for(const j of [-1,1])body.grid(96,26,(u,v)=>{
  const a=tau*u,b=PI*v*.5,r=sin(b),top=j>0
  const s=cos(a)*r,t=sin(a)*r
  const w=1+.085*t-.082*t*t+.008*cos(28*a)*r**6
  const y=(top?4.56:-2.11)*cos(b)**(top?1.36:1.02)+.18*t+(top?.03*cos(28*a)*r**3:0)
  return [s*7.52*w,y,t*10.15,0xffffff,.25+.248*s,(top?.25:.75)+.248*t]
 })
 body.grid(112,8,(u,v)=>{
  const a=tau*u,s=cos(a),t=sin(a),w=1+.085*t-.082*t*t+.008*cos(28*a),k=1+.021*cos(tau*v)
  return [s*7.52*w*k,.18*t+.185*sin(tau*v),10.15*t*k,v<.5?brown:cream]
 })
 body.oval(0,-.25,-9.08,.58,.43,2.39,brown)
 body.build()
 const h=batch(head,7.1)
 const profile=[[6,.0,2,1.1],[7.8,-.16,1.95,1.39],[9.4,-.39,1.64,1.22],[10.5,-.34,1.79,1.56],[11.9,-.24,2.07,1.91],[12.9,-.39,2,1.82],[14,-.58,1.64,1.37],[14.8,-.74,.97,.81],[15.14,-.83,0,0]]
 function shape(t){
  const s=clamp(t)*(profile.length-1),i=min(profile.length-2,Math.floor(s)),k=s-i
  const [a,b,c,d]=[i-1,i,i+1,i+2].map(j=>profile[max(0,min(profile.length-1,j))])
  return b.map((v,j)=>v+.5*k*(c[j]-a[j]+k*(2*a[j]-5*v+4*c[j]-d[j]+k*(3*(v-c[j])+d[j]-a[j]))))
 }
 h.grid(58,47,(u,v)=>{
  const [z,y,w,d]=shape(v),a=tau*u,s=sin(a),j=cos(a)
  const r=1+.03*cos(52*v)*(1-clamp((v-.17)*4))
  const pale=s<-.21+.07*sin(8*v)
  return [j*w*r,y+s*d*r,z,pale?cream:0xffffff,pale?.8:.75+.242*j,pale?.8:.009+.474*v]
 })
 for(const j of [-1,1]){
  h.oval(1.57*j,.036,13.37,.46,.497,.4,0xb8ae61,24,13)
  h.oval(1.59*j,.029,13.42,.42,.464,.41,0x553929,24,13)
  h.oval(1.633*j,.025,13.49,.381,.416,.39,0x101d22,24,13)
  h.oval(1.752*j,.171,13.827,.083,.086,.065,0xedffff)
  h.oval(1.707*j,.084,13.866,.037,.034,.026,0x95dae8)
  h.oval(.4*j,-.346,15.01,.098,.048,.057,0x4e412c)
  h.grid(8,28,(u,v)=>{
   const [z,y,w,d]=shape(1-.342*v),k=-.58*(1-v)**1.3+.12*v,a=u*tau
   return [j*(sqrt(1-k*k)*w+.04+.058*cos(a)),y+d*k-.16*(1-v)**2+.058*sin(a),z+.051,0x503425]
  })
 }
 h.build()
 const fins=[]
 for(const front of [true,false])for(const j of [-1,1]){
  const shoulder=new T.Group()
  shoulder.position.set(j*(front?4.19:3.69),-.45,front?5.64:-6.64)
  shell.add(shoulder)
  const fin=batch(shoulder)
  fin.grid(27,35,(u,v)=>{
   const a=tau*u,c=cos(a),s=sin(a)
   const r=pow(sin(PI*v),.45)+.43*(1-v)**4
   const x=(front?13.15:5.17)*v,z=front?2.36*sin(v*3.93)-3.56*v*v:-4.73*v
   const b=(front?3.09:2.44)*r*(1-.29*v)
   const d=(front?.919:.659)*r*(1-.51*v)
   const y=.31*sin(v*5)+.12*v-.095*b*c
   return [j*x,y+d*s,z+b*c,0xffffff,.515+.47*v,.25+.22*c*r]
  })
  const geo=fin.build(),pos=geo.attributes.position,norm=geo.attributes.normal,p=pos.array.slice(),no=norm.array.slice()
  geo.computeBoundingSphere();geo.boundingSphere.radius+=2.5
  fins.push(cycle=>{
   const t=cycle+.04*j+(front?0:1.8)
   const stroke=sin(t)-.08*sin(t*2)
   shoulder.rotation.set((front?.139:.067)*cos(t),j*((front?.142:.114)*cos(t-.65)+.021),j*stroke*(front?.369:.178),'YZX')
   const bend=(front?-1.48:-.67)*cos(t-.26),twist=(front?.21:.11)*cos(t-.72)
   for(let k=0;k<=35;k++){
    const v=k/35,A=twist*v,co=cos(A),si=sin(A),y=pow(v,2.38)*bend
    const d=j*2.38*pow(v,1.38)*bend/(front?13.15:5.17)
    for(let i=k*28*3;i<(k+1)*28*3;i+=3){
     pos.array[i+1]=p[i+1]*co-p[i+2]*si+y
     pos.array[i+2]=p[i+1]*si+p[i+2]*co
     norm.array[i]=no[i]-d*no[i+1]
     norm.array[i+1]=no[i+1]*co-no[i+2]*si
     norm.array[i+2]=no[i+1]*si+no[i+2]*co
    }
   }
   pos.needsUpdate=norm.needsUpdate=true
  })
 }
 function swim(t,phase=0){
  timer.value=t
  const cycle=t*1.06+phase+.14*sin(t*.8+phase)
  shell.rotation.x=.029*sin(cycle-.7)
  shell.rotation.z=.021*sin(cycle*.59)
  shell.position.y=.23*sin(cycle-1.5)
  head.rotation.x=-.045+.035*sin(cycle-.63)
  head.rotation.y=.077*sin(cycle*.63-.75)
  for(const fn of fins)fn(cycle)
 }
 swim(0)
 return {root,swim}
}
