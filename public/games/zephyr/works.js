// Software renderer for the windworks. Bake the relief once; rotating parts
// and gate leaves retain independent world transforms and the same sweeps
// as their GL counterparts.
export function works(g,assets,road){
 const {PI,sin,cos,min,max,atan2,abs,exp}=Math,tau=PI*2
 const step=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
 const both=[-1,1],black='#132329',cream='#ffe8af',sun='#fff8bd',rust='#a95d24',brass='#df9c46'
 function relief(l,b,w,h,res,paint){
  const im=document.createElement('canvas')
  im.width=Math.ceil(w*res);im.height=Math.ceil(h*res)
  const c=im.getContext('2d');c.scale(res,res);c.translate(-l,-b)
  const ramp=(a,b,x,y,colors)=>{
   const r=c.createLinearGradient(a,b,x,y)
   colors.forEach((v,i)=>r.addColorStop(i/(colors.length-1),v))
   return r
  }
  const gold=(x,w)=>ramp(x,0,x+w,0,['#472912','#ad6131','#ffc671','#fffabc','#d28b41','#734b27','#5c3419'])
  const teal=(x,w)=>ramp(x,0,x+w,0,['#0b2933','#3f8292','#499a9c','#145868','#143139'])
  const tile=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  function shape(col,points){
   c.beginPath();c.moveTo(...points[0])
   for(let i=1;i<points.length;i++)c.lineTo(...points[i])
   c.closePath();c.fillStyle=col;c.fill()
  }
  function arc(col,x,y,r,t=0,a=0,b=tau){
   c.beginPath();c.arc(x,y,r,a,b)
   if(t){c.strokeStyle=col;c.lineWidth=t;c.stroke()}
   else{c.fillStyle=col;c.fill()}
  }
  function ray(col,x,y,u,v,t){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=t;c.strokeStyle=col;c.stroke()
  }
  function stamp(pic,a){
   if(!pic)return
   c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=a;c.drawImage(pic,l,b,w,h);c.restore()
  }
  function radial(x,y,n,fn){
   c.save();c.translate(x,y)
   for(let i=0;i<n;i++){fn(i);c.rotate(tau/n)}
   c.restore()
  }
  function sunburst(x,y,r){
   arc(black,x,y,r);arc(gold(x-r,2*r),x,y,r*.96,r*.12)
   arc(brass,x,y,r*.73,.053);arc(sun,x,y,r*.68,.069)
   radial(x,y,16,i=>shape(i%2?cream:brass,[[.14*r,-.083*r],[r*(i%2?.62:.5),0],[.14*r,.083*r]]))
   arc(rust,x,y,.25*r);arc(sun,x,y,.16*r)
  }
  paint({c,shape,tile,ramp,arc,ray,stamp,radial,sunburst,gold,teal})
  const lod=[im]
  for(let src=im;src.width>84;){
   const dst=document.createElement('canvas');dst.width=src.width>>1;dst.height=src.height>>1
   dst.getContext('2d').drawImage(src,0,0,dst.width,dst.height)
   lod.push(dst);src=dst
  }
  return r=>g.drawImage(lod[min(lod.length-1,max(0,Math.floor(Math.log2(res/r))))],l,b,w,h)
 }
 const motor=relief(-25,-41,50,72,11,({c,shape,tile,arc,ray,stamp,radial,gold,teal})=>{
  for(const s of both){
   c.save();c.scale(s,1)
   shape(black,[[18.8,10],[20.2,10],[22.4,-33],[19.65,-41],[16.6,-33]])
   shape(teal(17.9,3.28),[[19.33,10],[20.1,10],[21.72,-33],[19.65,-39.4],[17.88,-33]])
   for(const h of [-32,-25,-18,-10,-1,7]){
    tile(gold(17.38,4.44),17.38,h,4.44,1.4)
    tile(cream,17.38,h+1.18,4.44,.12)
   }
   for(let j=0;j<3;j++)ray(black,19.65,11,25,16+6*j,.13)
   for(const [y,col,width] of [[14,black,1.34],[-16,black,1.62],[14,brass,.3],[-16,brass,.31]])ray(col,19.65,y,0,0,width)
   c.restore()
  }
  arc(black,0,0,19.54,1.23);arc(gold(-20,40),0,0,19.65,.34)
  arc(sun,0,0,19.01,.13)
  radial(0,0,36,()=>tile(brass,18.85,-.14,1.59,.29))
  arc(black,0,0,4.94);arc(gold(-4.8,9.6),0,0,4.21,1.06)
  stamp(assets.metal,.23)
 })
 const rotor=relief(-19,-19,38,38,19,({c,shape,ray,arc,ramp,stamp,radial,sunburst,gold})=>{
  radial(0,0,6,()=>{
   shape(gold(1,17),[[1,-.61],[4,-1.09],[15.82,-3.93],[18.3,-4],[18.3,-1.38],[16,-.34],[4,1],[1,.79]])
   shape(ramp(9,-4,9,1,['#092736','#125266','#427b7e','#9ac7b7','#2d5f67']),[[1,-.35],[4,-.83],[15.9,-3.47],[16,-.63],[4,.65],[1,.61]])
   shape('#bd4822',[[17,-3.92],[18.22,-3.88],[18.22,-1.44],[17,-.97]])
   ray(sun,18.32,-3.99,18.32,-1.44,.16);ray(cream,4,.83,16,-.42,.094)
   ray('#071b25',4,-.19,16,-2.48,.16)
   for(let i=3;i<17;i+=1.33)arc(cream,i,1.2-.1*i,.061)
  })
  stamp(assets.metal,.19);sunburst(0,0,2.56)
 })
 const wall=relief(-15,-5,30,36,24,({c,shape,tile,arc,ray,stamp,sunburst,gold,teal,ramp})=>{
  const marble=ramp(0,3,0,16,['#614a44','#a68667','#ddc197','#ffedbd'])
  arc('#644937',0,5,8.29,2.51,0,PI)
  for(let i=0;i<17;i++)arc(marble,0,5,8.21,2.04,i*PI/17+.003,(i+1)*PI/17-.003)
  for(const [r,w,col] of [[7.11,.17,brass],[7.35,.09,cream],[9.12,.22,brass],[9.33,.1,cream]])arc(col,0,5,r,w,0,PI)
  tile('#776052',-10,13.63,20,1.62);tile(cream,-9,14.82,18,.53);tile(brass,-9,15.35,18,.21)
  for(let i=-5;i<=5;i++)tile(gold(i*1.31-.25,.5),i*1.31-.25,15.55,.5,1.79)
  tile('#f1d9ae',-8,17.29,16,.37)
  for(const s of both){
   c.save();c.scale(s,1)
   tile(ramp(7.34,0,13.64,0,['#735849','#e2c69f','#baa088','#fce7bb','#6e5748']),7.34,-5,6.26,23.89)
   tile('#263c43',9,5.52,3,8.91)
   for(const x of [8.31,12.71]){
    tile(ramp(x-.39,0,x+.39,0,['#765447','#fff2cf','#b8a38f','#746054']),x-.39,-4.92,.78,19.7)
    for(const y of [1.1,4.29,5.36,13.82])tile(gold(x-.56,1.12),x-.56,y,1.12,.42)
   }
   shape(teal(6.57,7.86),[[6.57,17.86],[9.81,25.57],[10.5,29.12],[11.19,25.57],[14.43,17.86]])
   for(let i=-2;i<=2;i++)ray(brass,10.5+1.89*i,18,10.5,27.19,.1)
   for(const y of [0,4.53,14.16,17.55]){
    tile('#55423b',6.96,y-.51,7.08,.62);tile(marble,6.96,y,7.08,.6)
    tile(gold(6.96,7.08),6.96,y+.61,7.08,.42);tile(cream,6.96,y+.98,7.08,.09)
   }
   tile(brass,10.35,26.73,.3,3.21);arc(cream,10.5,28.85,.38)
   shape(ramp(9.32,0,11.68,0,['#671d13','#c44222','#773222','#b9431d']),[[9.32,13.55],[11.68,13.55],[11.68,7.16],[10.35,6.05],[9.32,7.15]])
   for(const j of both){
    ray(cream,10.5,12.53,10.5+j*.79,10.44,.08);ray(brass,10.5+j*.79,10.44,10.5,8.6,.08)
   }
   tile(gold(9.15,2.7),9.15,13.4,2.7,.22)
   c.restore()
  }
  stamp(assets.stone,.29);sunburst(0,13.94,2.34)
 })
 const door=relief(-3,-2,6,15,40,({tile,stamp,ray,sunburst,gold,teal})=>{
  tile(teal(-3,6),-3,-2,6,15)
  for(const d of both){
   for(const x of [2.7,1.99])tile(gold(x*d-.14,.28),x*d-.14,-1.74,.28,14.63)
   for(const h of [1.12,8.83])ray(brass,1.95*d,h,0,h+2.66,.25)
  }
  for(const y of [.23,.93,10.96,11.63])tile(brass,-3,y,6,.24)
  stamp(assets.metal,.24);sunburst(0,5.98,2.61)
  for(const d of both)tile(sun,2.93*d-.055,-1.69,.11,14.11)
 })
 const crown=relief(-15,-15,30,30,24,({arc,stamp,radial,shape,tile,gold})=>{
  const lining=gold(-9,18)
  arc('#734322',0,0,8.55,1.39);arc(lining,0,0,8.57,1.21)
  arc(cream,0,0,8.47,.38);arc(brass,0,0,7.66,.23);arc(lining,0,0,10.09,.28)
  radial(0,0,24,i=>{
   const h=i%3===0?14.69:11.88
   tile(brass,7.59,-.23,3,.46)
   shape(cream,[[9.95,-.72],[9.76,0],[h,0]])
   shape(rust,[[9.76,0],[9.95,.72],[h,0]])
   if(i%3===0)arc(sun,9.48,0,.43)
  })
  stamp(assets.metal,.17);arc(sun,0,0,8.49,.18)
 })
 const beacons=relief(-.72,-2,1.44,6,42,({tile,shape,arc,gold})=>{
  tile(black,-.31,-.12,.62,2.73);tile(gold(-.5,1),-.5,-.12,1,.3)
  for(const h of [.52,1.61,2.44])tile(gold(-.48,.96),-.48,h,.96,.26)
  arc(cream,0,3.03,.55,.1)
  shape(sun,[[-.37,2.7],[.37,2.7],[.14,3.49],[-.14,3.49]])
 })
 const items=[]
 for(const [s,x,y,k] of [[1510,-27,15,.72],[1590,32,13,.93],[1680,0,26.7,1],[1780,-32,18,1.18],[1880,36,9,1.24],[1970,-31,12,.95],[2120,0,26.7,1],[2250,36,13,1.1],[2340,-35,15,1]]){
  items.push([s,x,0,k,'fan',y])
 }
 for(const s of [4000,4182,4330,4480,4610,4760,4910,5020,5100,5180])items.push([s,0,0,1,'gate'])
 for(let s=3980;s<5450;s+=17.7)if(![4330,4910,5370].some(u=>abs(s-u)<5.7)){
  const p=road(s)
  for(const j of both)items.push([s,j*(p.width+.09),p.bank*j*p.width,1,'lamp'])
 }
 for(const [d,k] of [[0,1],[3.3,1.21],[7.8,1.52]])items.push([5370+d,0,5.74,k,'sun'])
 items.sort((a,b)=>b[0]-a[0])
 return (f,project)=>{
  const s=f.s
  if(s<1160||s>2340&&s<3700)return
  const W=g.canvas.width
  for(const [z,x,y,k,kind,rise] of items){
   const d=z-s,far=kind==='lamp'?123:kind==='gate'?300:341
   if(d<1.1||d>far)continue
   const a=project(z,x,y)
   if(!a||!(a.r>0))continue
   const r=a.r*k,w=kind==='lamp'?.8:kind==='fan'?25:15
   if(a.x+w*r<0||a.x-w*r>W)continue
   const b=project(z,x+.48,y)
   if(!b||b.r<=0)continue
   g.save();g.globalAlpha=(1-step(far*.62,far,d))*exp(-d*d*.000024)
   g.translate(a.x,a.y);g.rotate(atan2(b.y-a.y,b.x-a.x));g.scale(r,-r)
   if(z>4000&&d>12){
    // Clip the bases of towers hidden behind the nearest crest.
    const eye=road(s).y+1.64,base=road(z).y
    let lip=0
    for(const u of [.07,.14,.26,.42,.58,.77,.9])lip=max(lip,eye+(road(s+d*u).y-eye)/u-base)
    if(lip>.42){g.beginPath();g.rect(-50,(lip-y)/k,100,70);g.clip()}
   }
   if(kind==='fan'){
    g.translate(0,rise/k);motor(r)
    const sign=z===2120||x<0?-1:1
    g.rotate(-PI/2+.138-sign*d*.078/k)
    rotor(r)
   }else if(kind==='gate'){
    g.beginPath();g.rect(-16,-.55,32,33);g.clip()
    if(z===4330||z===4910){
     const v=step(-112,-59,-d)*(1-step(-47,-13,-d))
     const half=6.78-6.68*v-.31*exp(-abs(13-d)*.23)*sin((13-d)*.91)
     for(const j of both){g.save();g.translate((half+3)*j,0);door(r);g.restore()}
    }
    wall(r)
   }else if(kind==='sun'){
    g.beginPath();g.rect(-16,-5.74/k,32,31);g.clip()
    g.rotate((f.t*.37+step(-96,-8,s-5370)*1.45)*(k===1?1:k===1.21?-.88:.65));crown(r)
    if(s>5301&&k===1){
     g.lineWidth=.13;g.strokeStyle='#fffed5'
     for(let j=0;j<4;j++){
      g.beginPath();g.arc(0,0,(7.54+j*.57)*(1+.23*step(-69,-1,s-5370)),0,tau);g.stroke()
     }
    }
   }else beacons(r)
   g.restore()
  }
 }
}
