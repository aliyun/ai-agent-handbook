// Contact geometry for the seated launch shots. Local +Z points to the stern.
import * as T from '../ridge/three.module.min.js'
import {mergeGeometries} from '../ridge/BufferGeometryUtils.js'
const V=(...xyz)=>new T.Vector3(...xyz)
const {sin,cos,PI,abs,min,max,sqrt}=Math, tau=PI*2
function oxide(wood){
  const w=256,h=128,data=new Uint8Array(w*h*4)
  let seed=157
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const t=(x+y*w)*4,u=tau*x/w,v=tau*y/h
    const undulation=sin(5*u+2*v)*cos(3*v+u)
    const q=v+.027*undulation+.07*sin(u+v)
    const grain=wood?
      183+17*sin(11*q)+19*sin(36*q+2*sin(u+9*q))+14*noise()-50*Math.pow(abs(sin(17*q)),18):
      181+25*undulation+33*noise()-59*Math.pow(abs(noise()),12)
    data[t]=grain;data[t+1]=grain;data[t+2]=grain;data[t+3]=255
  }
  const tex=new T.DataTexture(data,w,h)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true
  return tex
}

function shop(lite){
  const pieces=new Map(),Y=V(0,1,0)
  function finish(color,roughness=.5,metalness=.04,skin){
    const spec={color,roughness,metalness}
    if(!lite&&skin){
      spec.map=spec.bumpMap=oxide(skin==='wood')
      spec.bumpScale=skin==='wood'?.00072:.00031
    }
    return new T.MeshStandardMaterial(spec)
  }
  function add(mat,g,x=0,y=0,z=0){
    g.translate(x,y,z)
    if(!pieces.has(mat))pieces.set(mat,[])
    pieces.get(mat).push(g)
  }
  function box(m,x,y,z,w,h,d,tilt=0,angle=0){
    const g=new T.BoxGeometry(w,h,d)
    if(m.map){
      const uv=g.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*max(w,d)*1.12+.77*y,uv.getY(i)*h*5+y+z)
    }
    add(m,g.rotateZ(tilt).rotateY(angle),x,y,z)
  }
  function rod(m,a,b,r,N=lite?6:16,r2=r){
    const A=V(...a),B=V(...b),vec=B.clone().sub(A)
    const g=new T.CylinderGeometry(r2,r,vec.length(),N)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,vec.normalize()))
    add(m,g,...A.lerp(B,.5).toArray())
  }
  function cable(m,path,r,segments=path.length*3,closed=false){
    const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)),closed)
    add(m,new T.TubeGeometry(curve,segments,r,lite?4:7,closed))
  }
  // A loft with a smooth wrap seam and controllable chine, section by section.
  function skin(m,n,rows,point){
    const pos=[],uv=[],idx=[]
    for(let i=0;i<rows.length;i++){
      for(let j=0;j<n;j++){
        const a=pos.length/3,b=i*n+(j+1)%n
        pos.push(...point(rows[i],j*tau/n))
        uv.push(j/n,i/(rows.length-1))
        if(i+1<rows.length)idx.push(a,b,a+n,a+n,b,b+n)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(m,g)
  }
  function seal(){
    const group=new T.Group()
    for(const [m,geometries] of pieces){
      const g=mergeGeometries(geometries)
      const mesh=new T.Mesh(g,m)
      mesh.castShadow=mesh.receiveShadow=true
      group.add(mesh)
      for(const part of geometries)part.dispose()
    }
    pieces.clear()
    return group
  }
  return {finish,box,rod,cable,skin,seal}
}

function trolley(lite){
  const {finish,rod,box,cable,seal}=shop(lite)
  const walnut=finish(0xb57749,.83,.01,'wood'),iron=finish(0x544e45,.57,.41,'rust')
  const brass=finish(0xd49c5a,.41,.48),bronze=finish(0x994823,.5,.33)
  const rim=finish(0x9a9991,.35,.57),coal=finish(0x201e1c,.82),hide=finish(0x473125,.68)
  const drum=(mat,x,y,z,r,d,n=lite?8:20,r2=r)=>rod(mat,[x,y,z],[x,y,z+d],r,n,r2)
  box(coal,0,.257,0,.97,.104,1.19)
  box(walnut,0,.316,0,1.014,.048,1.19)
  box(hide,0,.354,.01,.63,.059,.34)
  for(const z of [-.382,.382]){
    rod(iron,[-.485,.122,z],[.485,.122,z],.048)
    for(const side of [-1,1]){
      const wheel=(m,x,x2,r,n)=>rod(m,[side*x,.122,z],[side*x2,.122,z],r,lite?8:n)
      wheel(rim,.36,.456,.122,24)
      wheel(coal,.345,.375,.134,24)
      wheel(iron,.456,.471,.093,24)
      wheel(brass,.471,.498,.048,16)
      box(iron,side*.49,.211,z,.061,.165,.151)
      wheel(coal,.504,.524,.037,6)
    }
  }
  for(let i=0;i<2;i++){
    box(walnut,0,.358+i*.081,.556,.98,.078,.051)
    box(walnut,0,.358+i*.081,-.568,.98,.078,.051)
  }
  for(const side of [-1,1]){
    const x=side*.493
    for(let j=0;j<2;j++)box(walnut,x,.358+j*.081,0,1.157,.078,.052,0,PI/2)
    box(iron,x,.28,0,.083,.065,1.28)
    box(iron,x,.48,0,.071,.023,1.21)
    box(brass,x,.494,0,.072,.006,1.21)
    for(const z of [-.55,.04,.55]){
      box(iron,x,.386,z,.082,.201,.077)
      if(!lite)for(const y of [.337,.432]){
        rod(brass,[x+side*.04,y,z],[x+side*.051,y,z],.017,6)
      }
    }
    for(const q of [.19,.44]){
      box(iron,q*side,.386,.589,.071,.21,.021)
      for(const y of [.332,.445])drum(brass,q*side,y,.598,.017,.01,6)
    }
    const bx=side*.369
    drum(iron,bx,.246,.565,.081,.116)
    drum(brass,bx,.246,.642,.085,.017)
    drum(coal,bx,.246,.68,.114,.05)
    drum(iron,bx,.246,.73,.11,.01,12,.098)
    if(!lite)for(let i=0;i<3;i++)drum(bronze,bx,.246,.59+i*.017,.086,.008)
    // Slanted support meets the forward hand rail, clear of the fingers.
    rod(iron,[side*.445,.33,-.36],[side*.389,.82,-.51],.029)
    rod(brass,[side*.389,.82,-.51],[side*.4,.73,-.483],.036)
    rod(hide,[side*.095,.82,-.51],[side*.369,.82,-.51],.026)
    if(!lite)for(let i=0;i<21;i++){
      const u=.1+i*.013
      rod(coal,[side*u,.82,-.51],[side*(u+.003),.82,-.51],.0267,10)
    }
  }
  rod(rim,[-.408,.82,-.51],[.408,.82,-.51],.018)
  box(iron,0,.489,.564,.995,.019,.083)
  box(brass,0,.498,.564,.995,.005,.073)
  box(iron,0,.289,.616,.348,.158,.072)
  drum(bronze,0,.328,.633,.13,.063,18)
  drum(iron,0,.328,.691,.107,.028)
  drum(brass,0,.328,.719,.084,.012)
  drum(coal,0,.328,.73,.068,.012)
  drum(brass,0,.328,.743,.036,.024,6)
  if(!lite){
    for(let j=0;j<18;j++){
      const a=tau*j/18
      box(brass,.126*cos(a),.328+.126*sin(a),.678,.033,.024,.027,a)
      if(j%3===0)drum(rim,.093*cos(a),.328+.093*sin(a),.719,.009,.008,6)
    }
    for(const s of [-1,1])cable(iron,[[s*.14,.324,.63],[s*.18,.247,.67],[s*.239,.202,.636],[s*.318,.214,.607]],.012)
  }
  return {body:seal()}
}

function rescue(lite){
  const {finish,rod,box,skin,cable,seal}=shop(lite)
  const yellow=finish(0xfeb722,.32),ochre=finish(0xde6510,.41),charcoal=finish(0x22272a,.43)
  const black=finish(0x10151a,.81),rope=finish(0x495159,.66),fitting=finish(0xbbbdb2,.36,.5)
  const fiberglass=finish(0xf65f20,.36),spray=finish(0xb8e7dd,.31)
  // Station, beam radius, sheer line. The keel rises out of the water at both ends.
  const sections=[[-1.58,.003,.392],[-1.52,.075,.367],[-1.36,.152,.322],[-1.05,.243,.269],[-.68,.337,.234],[-.33,.382,.229],[0,.398,.219],[.29,.389,.215],[.68,.344,.217],[.97,.258,.238],[1.21,.165,.254],[1.34,.094,.276],[1.37,.003,.286]]
  const profile=([z,r,h],a)=>{
    const v=sin(a),size=min(1,sqrt(r/.32))
    return [r*cos(a),h+(v>0?.122*v:-.366*(-v)**.74)*size,z]
  }
  skin(yellow,lite?10:28,sections,profile)
  for(const side of [-1,1]){
    const flank=(col,a,r,scale=1)=>cable(col,sections.map(row=>{
      const [x,y,z]=profile(row,a);return [side*x*scale,y,z]
    }),r,lite?12:42)
    flank(charcoal,-.026,.019)
    flank(ochre,.29,.012)
    flank(yellow,.58,.011)
    if(!lite){
      flank(fitting,.105,.003)
      flank(rope,.231,.005,1.013)
      // Short clusters of broken foam at the water line.
      for(let k=0;k<68;k++){
        const z=-1.09+(k%23)*.089+.031*cos(12*k)
        const x=(.376-.14*z*z+.037*abs(sin(17*k)))*side
        const y=.012+.023*sin(27*k)+.008*cos(k)
        rod(spray,[x,y,z],[x+.009*side,y+.009*sin(k),z+.031+.029*cos(k)],.007+.005*sin(k*3),4,.001)
      }
    }
  }
  const coaming=Array.from({length:20},(_,j)=>{
    const a=tau*j/20
    return [.312*cos(a),.34+.025*cos(2*a+PI),-.104+.511*sin(a)]
  })
  skin(black,lite?8:20,Array.from({length:11},(_,i)=>-.64+1.07*i/10), (z,a)=>{
    const r=Math.sqrt(max(.0001,1-((z+.105)/.535)**2))
    return [.316*r*cos(a),.315+.073*r*sin(a),z]
  })
  cable(charcoal,coaming,.028,lite?20:52,true)
  if(!lite)cable(ochre,coaming.map(([x,y,z])=>[x,y+.023,z]),.006,52,true)
  // Recessed deck hatch under the crossed shock cords.
  rod(black,[0,.335,.736],[0,.359,.736],.172,lite?12:36)
  rod(charcoal,[0,.36,.736],[0,.369,.736],.148,lite?12:36)
  for(const s of [-1,1]){
    const pts=[[.207*s,.319,.451],[-.17*s,.351,.788],[.139*s,.34,1.021]]
    for(const [x,y,z] of pts){
      box(black,x,y,z,.058,.034,.054)
      if(!lite)rod(fitting,[x,y+.016,z],[x,y+.024,z],.009,8)
    }
    cable(rope,[pts[0],[.023*s,.393,.627],pts[1]],.009,lite?4:12)
    cable(black,[pts[1],[0,.389,.911],pts[2]],.009,lite?4:12)
  }
  cable(charcoal,[[-.113,.356,1.14],[-.064,.394,1.177],[.073,.394,1.177],[.113,.356,1.14]],.017,lite?6:18)
  const body=seal()
  rod(charcoal,[-.74,0,0],[.74,0,0],.0165)
  rod(fitting,[-.038,0,0],[.038,0,0],.0174)
  for(const s of [-1,1]){
    const shaft=(m,x,x2,r)=>rod(m,[s*x,0,0],[s*x2,0,0],r)
    shaft(black,.145,.403,.0187)
    shaft(ochre,.416,.443,.0186)
    shaft(black,.545,.56,.037)
    shaft(fitting,.595,.61,.0178)
    // Feathered asymmetric spoon blade, convex rib and replaceable tip.
    const blade=([u,h,offset],a)=>{
      const t=cos(a),v=sin(a*s),depth=(.004+.008*(1-t*t))*v+.014*t*t
      return [s*u,h*t+offset,depth+s*.19*h*t]
    }
    const rows=[[.596,.013,0],[.678,.037,.005],[.755,.077,.011],[.916,.097,.018],[1.008,.089,.022],[1.046,.067,.016],[1.063,.007,.014]]
    skin(fiberglass,lite?6:16,rows,blade)
    shaft(charcoal,.61,.861,.013)
    cable(ochre,rows.slice(0,6).map(row=>blade(row,PI*.5*s)),.008,lite?6:15)
    for(const a of [0,PI])cable(black,rows.map(row=>blade(row,a)),.005,lite?6:18)
  }
  return {body,paddle:seal()}
}
export function makeVehicle(id,lite=false){
  return id===3?trolley(lite):id===4?rescue(lite):{body:new T.Group()}
}
