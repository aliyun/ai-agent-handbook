// The disused pilgrims' crossing. Both renderers share the same independent
// spans, fracture times and world-space avalanche. Everything is seekable.
import {ground,center,step,span,at,clamp} from './route.js'
const {cos,sin,abs,max,min,PI}=Math, start=at(85)-1.4,L=10.6
const rand=i=>{const n=sin(i*36.733+8.52)*39876.21;return n-Math.floor(n)}
const off=s=>-4.1-.246*(s-start)-.020*max(0,s-start-65)
const above=s=>-.29+.052*(s-start)+.46*sin((s-start)*.102)
const pieces=Array.from({length:15},(_,i)=>{
 const a=start+i*L,b=a+L,m=.5*(a+b)
 return {i,a,b,m,X:center(m)+off(m),Y:ground(m)+above(m),
   time:87.00+.028*max(0,m-1678)+rand(i)*.12}
})
function pose(seg,t){
 const {i,time}=seg
 const d=i<5?0:max(0,t-time),r=rand(i+3)
 return {x:d*(.53+r*1.3),y:-d*(.32+5.3*d),z:d*(rand(i)*3-1),
  ax:d*(i%2?-.76:.48),ay:(r-.41)*d*.43,az:d*(.9+.53*r)*(i%3?1:-1),d}
}
function coord(s,x,y){return [center(s)+off(s)+x,ground(s)+above(s)+y,-s]}
const ice=0xabc6df,white=0xe9f5ff,shade=0x78889d,wood=0x543629,grain=0x805335,silver=0xacc3cb,
      blue=0x51c2ec,blueDark=0x1a749b,deep=0x24374c,gilt=0xcc9f51
const signs=(i,side)=>side===-1||i===0||i>=2&&i%2===0
// Time travels from the near abutment towards the far cliff. Each impact
// drives a new front of snow ahead of the break, then a smaller wake.
function gusts(t,visit){
 for(let i=5;i<pieces.length;i++){
  const seg=pieces[i]
  for(let k=0;k<3;k++){
   const j=(i-5)*3+k,r=rand(j+70),q=t-seg.time-(k===0?-.21:k*.082)
   if(q< -1.5||q>1.8)continue
   const s=seg.m+5*(r-.5)
   const u=step(-1.5,.28,q)
   const age=max(0,q)
   const reach=k===0?7.6:4.3
   const x=off(s)-4.4-(1-u)*(17+11*r)+reach*age
   const y=above(s)+2.05+(1-u)*(14+8*r)+1.7*k-age*(1.2+2.8*age)
   const size=(k===0?12:7)+r*4+age*4
   const opacity=span(-1.5,-.93,.27,1.72,q)*(k===0?.75:.31)
   visit(j,s,x,y,size,opacity,(r-.5)*2.4-q*.82)
  }
 }
}
let cloud
function powder(){
 if(cloud)return cloud
 const c=document.createElement('canvas');c.width=c.height=160
 const ctx=c.getContext('2d')
 for(let i=0;i<145;i++){
  const theta=rand(i)*PI*2,d=rand(i+162)**.62*48
  const x=80+cos(theta)*d,y=80+sin(theta)*d,r=19+15*rand(i+380)
  const v=Math.round(235-min(1,y/145)*25+12*rand(i+920))
  const grad=ctx.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,'rgba('+v+','+(v+8)+',255,.54)');grad.addColorStop(1,'rgba(236,248,255,0)')
  ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 return cloud=c
}

function buildSpan(T,seg,material){
 const {i,a,b,X,Y,m}=seg,verts=[],cols=[],indices=[]
 function quad(c,A,B,C,D){
  const n=verts.length/3,colour=new T.Color(c)
  verts.push(...A,...B,...C,...D)
  for(let j=0;j<4;j++)cols.push(colour.r,colour.g,colour.b)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function pt(s,x,y){return [center(s)+off(s)+x-X,ground(s)+above(s)+y-Y,m-s]}
 // Tapered planks and square hewn rails follow the local contour.
 function stick(s1,s2,x1,x2,y1,y2,W,H,c){
  const frame=(s,x,y)=>[pt(s,x-W/2,y-H/2),pt(s,x+W/2,y-H/2),pt(s,x+W/2,y+H/2),pt(s,x-W/2,y+H/2)]
  const a=frame(s1,x1,y1),b=frame(s2,x2,y2)
  for(let j=0;j<4;j++){const l=(j+1)%4;quad(c,a[j],a[l],b[l],b[j])}
  quad(c,...a.slice().reverse());quad(c,...b)
 }
 function post(s,x,H,F){
  const corners=[[-.088,-.10],[.088,-.10],[.088,.10],[-.088,.10]]
  for(let j=0;j<4;j++){
   const [dx,dz]=corners[j],[ex,ez]=corners[(j+1)%4]
   quad(j%2?wood:grain,pt(s+dz,x+dx,-.39),pt(s+ez,x+ex,-.39),pt(s+ez,x+ex,H),pt(s+dz,x+dx,H))
  }
  stick(s-.12,s+.12,x,x,H,H,.24,.14,F?gilt:white)
  stick(s-.114,s+.114,x,x,1.08,1.08,.229,.152,deep)
 }
 for(const side of [-1,1]){
  stick(a,b,side*2.7,side*2.7,-.58,-.58,.39,.55,wood)
  stick(a,b,side*3.06,side*3.06,-.252,-.252,.14,.44,grain)
  if(!signs(i,side)&&i<2)continue
  const x=side*2.93
  for(let j=0;j<3;j++){
   const s=a+.37+j*L/3
   const F=j===0&&signs(i,side)&&(i===0||i%2===0)
   post(s,x,F?3.57:1.33,F)
   if(!F)continue
   function edge(t,y){
    const wave=sin(t*9+i)*.14*t,notch=(1-abs(2*y-1))*.49*t**3
    const dir=i===0?-side:side
    return pt(s+.05-.56*t+wave,x+dir*(t*2.4-notch),3.40-.24*t-.91*y+.074*cos(8*t+.5*i))
   }
   for(let j=0;j<12;j++){
    const t=j/12,z=(j+1)/12
    for(const [v,w,col]of [[0,.076,white],[.076,.93,j%5===0?blueDark:blue],[.93,1,silver]]){
     quad(col,edge(t,v),edge(z,v),edge(z,w),edge(t,w))
    }
   }
  }
  for(let j=0;j<3;j++){
   const s=a+j*L/3,e=s+L/3
   stick(s,e,x,x,1.17,1.17,.17,.16,wood)
   stick(s,e,x,x,1.28,1.28,.20,.065,white)
   stick(s,e,x,x,.47,.47,.071,.064,grain)
  }
 }
 for(let j=0;j<16;j++){
  const lo=a+j*L/16,hi=lo+L/16
  const c=j%3===1?grain:wood
  stick(lo,hi-.027,0,0,-.295,-.295,6.52,.195,c)
  const cuts=[-3.14,-2.6,-2.32,-1.41,-.33,-.249,.24,.34,1.9,2.86,3.14]
  const palette=[ice,shade,ice,white,ice,white,ice,white,ice,white]
  for(let k=0;k<cuts.length-1;k++){
   const p=cuts[k],q=cuts[k+1],h=(v,x)=>.013*sin(4.6*v+x)+.07*cos(x*.61)-.012*x
   const c=k===3&&j%5===0?0xe1edf6:palette[k]
   quad(c,pt(lo,p,h(lo,p)),pt(lo,q,h(lo,q)),pt(hi,q,h(hi,q)),pt(hi,p,h(hi,p)))
  }
  for(let k of [-1,1]){
   const x=k*3.14
   quad(ice,pt(lo,x,.04),pt(hi,x,.04),pt(hi,x,-.21),pt(lo,x,-.21))
  }
 }
 // Timber cross-bracing hangs under the span and becomes visible as it overturns.
 for(const side of [-1,1]){
  const x=side*2.74
  stick(a,m,x,x,-.67,-2.55,.29,.31,grain)
  stick(m,b,x,x,-2.55,-.67,.29,.31,wood)
  stick(m-.13,m+.13,0,0,-2.51,-2.51,5.86,.24,deep)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 return new T.Mesh(geometry,material)
}
export function fork3D(T,scene){
 const root=new T.Group();root.name='Kunlun · abandoned pilgrims’ crossing';scene.add(root)
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const parts=pieces.map(seg=>{const mesh=buildSpan(T,seg,material);root.add(mesh);return mesh})
 const tex=new T.CanvasTexture(powder());tex.colorSpace=T.SRGBColorSpace
 const sprites=Array.from({length:30},()=>{
  const p=new T.Sprite(new T.SpriteMaterial({map:tex,fog:false,transparent:true,depthWrite:false}))
  p.renderOrder=9;root.add(p);return p
 })
 const bits=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xc7ddf2}),100)
 bits.frustumCulled=false;root.add(bits)
 const obj=new T.Object3D()
 root.visible=false
 return f=>{
  const {t,s}=f
  root.visible=t>73&&t<94
  if(!root.visible)return
  bits.visible=t>86.2&&t<92.8
  for(const seg of pieces){
   const ob=parts[seg.i],q=pose(seg,t)
   ob.visible=seg.b>s-9&&q.d<4.3
   ob.position.set(seg.X+q.x,seg.Y+q.y,-seg.m+q.z)
   ob.rotation.set(q.ax,q.ay,q.az)
   if(bits.visible&&seg.i>=5)for(let j=0;j<10;j++){
    const k=(seg.i-5)*10+j,a=rand(k),b=rand(k+30),c=rand(k+540),d=t-seg.time-b*.31
    const scale=d<0||d>2.66?0:.07+.83*a**2
    obj.position.set(seg.X-3.8+6*a+d*(b*8-.9),seg.Y+c*.58+d*(2+8*c)-d*d*5.78,-seg.m+6*(b-.5)+d*6*(c-.5))
    obj.scale.set(scale,scale*.47,scale*.78)
    obj.rotation.set(a+3.7*d,b*2+d,c+d*2.7);obj.updateMatrix()
    bits.setMatrixAt(k,obj.matrix)
   }
  }
  if(bits.visible)bits.instanceMatrix.needsUpdate=true
  for(const p of sprites)p.visible=false
  if(t>84.3&&t<92.7)gusts(t,(j,u,l,y,size,alpha,angle)=>{
   const p=sprites[j],dist=u-s
   if(dist<4||dist>150)return
   p.visible=true;p.position.set(center(u)+l,ground(u)+y,-u)
   p.scale.set(size*1.06,size*.91,1);p.material.opacity=alpha*span(4,15,100,150,dist)
   p.material.rotation=angle
  })
 }
}

export function forkLite(g,f,P,w,h){
 const {t,s}=f
 if(t<=73||t>=94)return
 g.save()
 function face(c,...v){
  g.fillStyle=c;g.beginPath();for(const p of v)g.lineTo(p.x,p.y)
  g.closePath();g.fill()
 }
 function edge(c,r,...v){
  g.strokeStyle=c;g.lineWidth=max(.54,r);g.beginPath()
  for(const p of v)g.lineTo(p.x,p.y);g.stroke()
 }
 for(let i=pieces.length-1;i>=0;i--){
  const seg=pieces[i],q=pose(seg,t)
  const a=max(seg.a,s+1.36),b=seg.b
  if(a>=b||a-s>208||q.d>3.6)continue
  const sa=sin(q.ax),ca=cos(q.ax),sb=sin(q.ay),cb=cos(q.ay),sc=sin(q.az),cc=cos(q.az)
  function pt(u,x,y=0){
   if(!q.d)return P(u,off(u)+x,above(u)+y)
   const [wx,wy]=coord(u,x,y),dx=wx-seg.X,dy=wy-seg.Y,dz=seg.m-u
   const X=cc*dx-sc*dy,Y=sc*dx+cc*dy,Z=cb*dz-sb*X
   const v=max(s+1.38,seg.m-q.z-(ca*Z+sa*Y))
   return P(v,seg.X+q.x+cb*X+sb*dz-center(v),seg.Y+q.y+ca*Y-sa*Z-ground(v))
  }
  const k=pt(.5*(a+b),0).k
  g.globalAlpha=(1-step(86,209,a-s))*(1-step(2.28,3.59,q.d))
  if(q.d>0){
   for(const side of [-1,1])edge('#4a3f3b',k*.33,pt(a,2.74*side,-.36),pt((a+b)*.5,2.74*side,-2.52),pt(b,2.74*side,-.36))
  }
  const c=pt(a,-3.12),d=pt(a,3.12),e=pt(b,3.12),f0=pt(b,-3.12)
  if(i>1)face('#573929',c,d,pt(a,3.12,-.56),pt(a,-3.12,-.56))
  if(i>0)face('#4b3625',d,e,pt(b,3.12,-.57),pt(a,3.12,-.57))
  face('#c3d9ec',c,d,e,f0)
  for(let j=0;j<5;j++){
   const z=a+(b-a)*j/5,r=z+(b-a)/5
   face(j%2?'#e7f3ff':'#ddecf9',pt(z,-2.82),pt(z,2.9),pt(r,2.9),pt(r,-2.82))
   edge('#a7bfd9',k*.10,pt(z,-2.80),pt(z,1.8),pt(z,2.9))
  }
  for(const side of [-1,1]){
   edge('#9cb4cc',k*.09,pt(a,.34*side),pt(b,.34*side))
   if(!signs(i,side)&&i<2)continue
   const x=side*2.93
   for(let j=2;j>=0;j--){
    const u=seg.a+.37+j*L/3
    if(u<a)continue
    const flag=!j&&signs(i,side)&&i%2===0
    const H=flag?3.57:1.32,foot=pt(u,x),tip=pt(u,x,H)
    edge('#573d2c',foot.k*.17,foot,tip)
    edge(flag?'#d8a75b':'#f1f7fc',foot.k*.22,tip,pt(u,x,H-.135))
    if(flag){
     function corner(z,h){
      const dir=i===0?-side:side
      return pt(u+z*.52,x+z*2.36*dir,3.43-.28*z-h+.09*z*sin(7*t+i-7*z))
     }
     face('#1488b9',corner(0,0),corner(1,0),corner(.76,.51),corner(1,.97),corner(0,.97))
     face('#6bd5f8',corner(0,0),corner(.68,0),corner(.41,.91),corner(0,.91))
     edge('#e8fcff',foot.k*.07,corner(0,0),corner(.68,0),corner(1,0))
     edge('#edfaff',foot.k*.07,corner(0,.96),corner(1,.96))
    }
   }
   edge('#55392b',.17*k,pt(a,x,1.17),pt(b,x,1.17))
   edge('#f5f9fe',.091*k,pt(a,x,1.29),pt(b,x,1.29))
   edge('#584335',.086*k,pt(a,x,.52),pt(b,x,.52))
  }
  if(i>=5&&q.d>0&&q.d<2.66){
   for(let j=0;j<10;j++){
    const n=(i-5)*10+j,l=rand(n),v=rand(n+30),r=rand(n+540),z=t-seg.time-v*.31
    const u=seg.m-6*(v-.5)-z*6*(r-.5)
    if(z<0||u<s+3)continue
    let p=P(u,seg.X-center(u)-3.8+6*l+z*(v*8-.9),seg.Y-ground(u)+r*.58+z*(2+8*r)-z*z*5.78)
    const size=(.07+.83*l*l)*p.k
    g.save();g.translate(p.x,p.y);g.rotate(z*3+l)
    g.fillStyle='#abbfda';g.fillRect(-size,-size*.5,2*size,size)
    g.fillStyle='#fbffff';g.fillRect(-size,-size*.5,2*size,size*.25);g.restore()
   }
  }
 }
 if(t>84.3&&t<92.7)gusts(t,(j,u,x,y,size,alpha,angle)=>{
  if(u-s<4||u-s>150)return
  const p=P(u,x,y),r=size*p.k
  if(p.x+r<0||p.y+r<0||p.x-r>w||p.y-r>h)return
  g.save();g.translate(p.x,p.y);g.rotate(-angle)
  g.globalAlpha=alpha*span(4,15,100,150,u-s);g.drawImage(powder(),-r*.53,-r*.455,r*1.06,r*.91);g.restore()
 })
 g.restore()
}
