// The wheel's local origin sits on the rail. Its pupil stays completely clear.
// One indexed geometry per finish per rotor keeps the number of draw calls low.
export function buildWheel(T, variant = 0, metalTexture) {
  const {PI,sin,cos,hypot} = Math, tau=PI*2
  const group = new T.Group()
  group.name='Solar gate'
  const forge=variant===1, astral=variant===2
  const bronze=new T.MeshPhongMaterial({
    map:metalTexture||null,vertexColors:true,specular:0x987049,shininess:27
  })
  const polish=new T.MeshPhongMaterial({
    vertexColors:true,specular:0xffdfa5,shininess:56
  })
  const lamp=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  const tint=(hex, gain=1)=>new T.Color(hex).multiplyScalar(gain).toArray()
  const metal=metalTexture?1.78:1
  const brass=tint(0xffdda6,metal), aged=tint(0xc0956d,metal), dark=tint(0x65504b,metal)
  const lip=tint(0xffce7a), sun=tint(0xffefb0,1.45), ember=tint(0xff8a29,1.35)
  const gold=tint(0xe19b49), occlusion=tint(0x422d28)
  const enamel=tint(astral?0x164353:forge?0x412621:0x205053)
  const P=(r,a,z)=>[r*cos(a),r*sin(a),z]
  const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i*tau/n,i)}
  function rotor(name) {
    const hub=new T.Group()
    hub.position.y=2.5
    hub.name=name
    group.add(hub)
    const pools=[bronze,polish,lamp].map(mat=>({mat,p:[],n:[],u:[],c:[],ix:[]}))
    function put(pool,p,n,c,u,v) {
      pool.p.push(...p); pool.n.push(...n); pool.c.push(...c); pool.u.push(u,v)
    }
    function face(m,A,B,C,D,col) {
      const pool=pools[m],i=pool.p.length/3
      const [x,y,z]=B.map((v,i)=>v-A[i]), [u,v,w]=D.map((t,i)=>t-A[i])
      const n=[y*w-z*v,z*u-x*w,x*v-y*u],l=hypot(...n)||1
      for(let j=0;j<3;j++)n[j]/=l
      const s=hypot(x,y,z)*.33,t=hypot(u,v,w)*.33
      put(pool,A,n,col,0,0); put(pool,B,n,col,s,0)
      put(pool,C,n,col,s,t); put(pool,D,n,col,0,t)
      pool.ix.push(i,i+1,i+2,i,i+2,i+3)
    }
    // Each profile vertex defines the surface finish up to the next one.
    function lathe(path,N=96,offsetY=0) {
      for(let j=1;j<path.length;j++) {
        const [r,z,col,m=0]=path[j-1], [R,Z]=path[j],pool=pools[m]
        const dr=R-r,dz=Z-z,l=hypot(dr,dz)
        let start=pool.p.length/3
        const reps=Math.max(1,Math.round(PI*(R+r)/4))
        for(let k=0;k<=N;k++){
          const a=tau*k/N,x=cos(a),y=sin(a),n=[-dz*x/l,-dz*y/l,dr/l]
          put(pool,[r*x,r*y+offsetY,z],n,col,k*reps/N,0)
          put(pool,[R*x,R*y+offsetY,Z],n,col,k*reps/N,l*.25)
          if(k<N)pool.ix.push(start,start+1,start+3,start,start+3,start+2)
          start+=2
        }
      }
    }
    // Radial splayed extrusions. Widths are specified in metres.
    function block(r,R,w,W,z,h,a,twist,col,m=0) {
      const b=a+twist, q=w*.5/r, f=W*.5/R
      const A=P(r,a-q,z),B=P(R,b-f,z),C=P(R,b+f,z),D=P(r,a+q,z)
      face(m,A,B,C,D,col)
      if(h<=0)return
      const A0=P(r,a-q,z-h),B0=P(R,b-f,z-h),C0=P(R,b+f,z-h),D0=P(r,a+q,z-h)
      face(m,A0,D0,C0,B0,col)
      face(m,A0,B0,B,A,col);face(m,B0,C0,C,B,col)
      face(m,C0,D0,D,C,col);face(m,D0,A0,A,D,col)
    }
    // Turned bosses and planets, with smooth vertex normals.
    function ball(x,y,z,r,deep,c,u=10,v=6,m=1) {
      const pool=pools[m]
      let start=pool.p.length/3
      for(let j=0;j<=v;j++){
        const th=PI*j/v, s=sin(th),h=cos(th)
        for(let i=0;i<=u;i++){
          const a=tau*i/u,nx=cos(a)*s,ny=sin(a)*s,nz=h*r/deep,l=hypot(nx,ny,nz)
          put(pool,[x+r*nx,y+r*ny,z+deep*h],[nx/l,ny/l,nz/l],c,i/u,j/v)
          if(j<v&&i<u) {
            if(j>0)pool.ix.push(start,start+u+1,start+1)
            if(j<v-1)pool.ix.push(start+1,start+u+1,start+u+2)
          }
          start++
        }
      }
    }
    function finish(){
      for(const b of pools){
        if(!b.ix.length)continue
        const g=new T.BufferGeometry()
        for(const [name,data,count] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])
          g.setAttribute(name,new T.Float32BufferAttribute(data,count))
        g.setIndex(b.ix)
        g.computeBoundingSphere()
        hub.add(new T.Mesh(g,b.mat))
      }
    }
    return {hub,lathe,block,ball,finish}
  }
  const inner=rotor('Escapement')
  {
    const {lathe,block,ball}=inner
    lathe([[7.48,-1.92,dark],[7.48,-1.24,gold,1],[7.48,-1.11,aged],
      [7.48,1.1,gold,1],[7.48,1.26,dark],[7.48,1.87,lip,1],[7.63,2.04,brass],
      [7.99,2.04,occlusion,1],[8.09,1.93,enamel,1],[9.13,1.93,gold,1],
      [9.24,2.04,aged],[9.63,2.04,lip,1],[9.8,1.88,dark],[9.8,-1.92,dark],[7.48,-1.92]])
    lathe([[7.77,2.055,ember,2],[7.845,2.055]])
    const teeth=forge?32:40
    each(teeth,(a,i)=>{
      const dim=i%4!==0
      block(6.87,7.52,forge?.78:.47,forge?.98:.69,1.49,3.02,a,0,dim?aged:brass)
      block(6.84,7.09,forge?.8:.5,forge?.88:.61,1.55,3.14,a,0,dim?gold:lip,1)
      block(6.829,6.85,forge?.59:.31,forge?.59:.31,.78,1.56,a,0,dim?ember:sun,2)
      // Bright chamfered cartouches inside alternating lapis and bronze recesses.
      block(8.14,8.65,.08,.76,2.01,.10,a,0,gold,1)
      block(8.65,9.07,.76,.08,2.01,.10,a,0,gold,1)
      ball(...P(8.63,a,2.05),dim?.16:.31,dim?.13:.26,dim?occlusion:sun,8,4,dim?1:2)
      const b=a+PI/teeth
      block(8.25,8.96,.13,.13,1.99,0,b,0,dim?lip:ember,dim?1:2)
      block(9.38,9.72,.3,.32,2.1,.26,a,0,aged)
    })
    const arms=forge?16:8
    each(arms,a=>{
      const twist=forge?.125:.045
      block(9.5,13.98,1.34,.39,1.08,1.81,a,twist,brass)
      block(9.7,13.98,.24,.08,1.16,.16,a,twist,lip,1)
      block(9.67,10.34,1.64,1.43,1.31,2.38,a,twist*.1,aged)
      ball(...P(10.05,a,1.32),.18,.14,lip,8,4)
    })
    inner.finish()
  }
  const carrier=rotor('Zodiac')
  {
    const {lathe,block,ball}=carrier
    lathe([[13.65,-1.17,dark],[13.65,1.45,lip,1],[13.82,1.62,brass],
      [14.44,1.62,gold,1],[14.6,1.45,aged],[14.6,-1.17,dark],[13.65,-1.17]])
    lathe([[14.09,1.635,ember,2],[14.18,1.635]])
    lathe([[16.48,-.45,aged],[16.48,.16,gold,1],[16.73,.16,dark],[16.73,-.45,dark],[16.48,-.45]])
    each(forge?16:8,(a,i)=>{
      const r=i%2?.53:.87
      ball(...P(14.13,a,1.75),r+.10,r+.23,aged,12,7,0)
      ball(...P(14.13,a,2.1),r*.86,r,lip,12,7)
      ball(...P(14.13,a,2.1+r),r*.35,r*.27,sun,8,4,2)
      const twist=astral?.24:forge?-.07:0
      block(14.35,19.53,.56,.86,.64,1.39,a,twist,aged)
      for(const side of [-1,1]){
        block(14.37,19.59,.18,.35,.83,1.55,a+.031*side,twist+.054*side,gold,1)
        block(18.08,19.5,.35,.62,1.05,2.1,a+.07*side+twist,0,aged)
      }
      block(18.0,19.53,1.15,1.66,1.09,2.16,a+twist,0,brass)
      block(15.42,17.57,.12,.12,.76,.16,a+twist*.2,twist*.48,ember,2)
    })
    each(96,(a,i)=>block(13.67,13.91,.09,.12,1.65,0,a,0,i%4?gold:lip,1))
    carrier.finish()
  }
  const corona=rotor('Corona')
  {
    const {lathe,block,ball}=corona
    lathe([[19.22,-1.96,dark],[19.22,1.89,lip,1],[19.45,2.08,brass],
      [19.8,2.08,gold,1],[19.91,1.94,aged],[22.21,1.94,lip,1],
      [22.4,2.08,brass],[22.82,2.08,gold,1],[23.05,1.88,dark],[23.05,-1.96,dark],[19.22,-1.96]],144)
    lathe([[19.51,2.095,ember,2],[19.66,2.095]],144)
    lathe([[22.49,2.095,lip,1],[22.63,2.095]],144)
    each(64,(a,i)=>{
      const large=i%4===0
      const radius=forge?24.5:large?27.38:i%2?23.9:25.07
      block(22.93,radius,1.54,forge?1.29:.15,1.29,2.71,a,0,large?brass:aged)
      if(large){
        block(22.98,radius-.12,.51,.085,1.36,.17,a,0,lip,1)
        block(19.30,22.98,1.43,1.79,2.24,.45,a,0,brass)
        ball(...P(21.03,a,2.24),.68,.36,gold,10,5)
        ball(...P(21.03,a,2.56),.41,.22,ember,8,4,2)
      }else{
        // Raked feather motifs between jewel mounts.
        block(20.14,21.94,.31,.085,2.09,.18,a,0,lip,1)
        for(const side of [-1,1]){
          block(20.14,21.45,.18,.31,2.06,.14,a+side*.01,side*.026,gold,1)
          block(21.1,22.12,.15,.17,2.06,.14,a+side*.01,side*.028,gold,1)
        }
      }
    })
    corona.finish()
  }
  const eclipse=rotor('Occultation')
  if(!forge) {
    const {lathe,block,ball}=eclipse
    const h=13.1, r=3.07
    // Eclipse held above the running clearance on the stationary front axle.
    block(15.8,22.6,.28,1.04,3.07,.84,PI/2,0,brass)
    block(17.25,18.21,1.23,1.24,3.41,1.23,PI/2,0,gold,1)
    block(19.12,22.99,1.36,2.9,3.33,1.54,PI/2,0,aged)
    ball(0,20.95,3.3,.94,.8,lip,14,8)
    ball(0,h,3.43,r,1.17,tint(0x261b1b),36,18,0)
    lathe([[r-.14,3.69,gold,1],[r,3.79,sun,2],[r+.17,3.79,ember,2],[r+.29,3.74]],96,h)
    lathe([[r+.55,3.4,lip,1],[r+.64,3.4]],96,h)
    eclipse.finish()
    const p=[],c=[],ix=[]
    const levels=[[r+.05,1],[r+.28,.74],[r+.65,.29],[r+1.47,.095],[r+3.05,0]]
    each(97,(a,i)=>{
      a=i*tau/96
      levels.forEach(([d,alpha],j)=>{
        const n=i*levels.length+j
        const radius=d+(j>=3?.28*(sin(33*a)+cos(14*a)):0)
        p.push(radius*cos(a),h+radius*sin(a),3.81)
        c.push(1,.59,.18,alpha)
        if(i<96&&j<levels.length-1)ix.push(n,n+1,n+6,n,n+6,n+5)
      })
    })
    const halo=new T.BufferGeometry()
    halo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    halo.setAttribute('color',new T.Float32BufferAttribute(c,4))
    halo.setIndex(ix)
    eclipse.hub.add(new T.Mesh(halo,new T.MeshBasicMaterial({
      transparent:true,vertexColors:true,depthWrite:false,toneMapped:false
    })))
  }
  function animate(t) {
    inner.hub.rotation.z=(forge?-.405:astral?.294:-.184)*t+.16
    carrier.hub.rotation.z=(forge?.227:astral?-.195:.126)*t+.41
    corona.hub.rotation.z=(forge?-.103:astral?.078:-.058)*t
    const glow=.91+.09*sin(t*3.41)
    lamp.color.setRGB(1,glow,glow*glow)
  }
  animate(0)
  return {group,animate}
}
