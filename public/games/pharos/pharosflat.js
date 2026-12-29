// Software renderer for the harbour. Bake the relief once; broken columns
// and gate leaves retain independent world transforms and the same sweeps
// as their GL counterparts.
export function pharosflat(g,assets,road){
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
 const weather=(ramp,x,w)=>ramp(x,0,x+w,0,['#052029','#36524c','#54746a','#a2aa84','#7b9279','#364743','#1e3834'])
 const halo=(c,x,y,r)=>{
  const q=c.createRadialGradient(x,y,0,x,y,r)
  q.addColorStop(0,'#fffcd8');q.addColorStop(.16,'#ffe486db');q.addColorStop(.4,'#ffb95550');q.addColorStop(1,'#ffad3200')
  c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const arch=relief(-18,-6,36,34,18,({c})=>{
  c.save();c.translate(0,28);c.scale(1,-1)
  c.drawImage(assets.arch,-18,0,36,34)
  c.restore()
  // The innermost columns in the source plate are on the far bank.
  // Carve the passage so that the actual next vault is visible beyond it.
  c.globalCompositeOperation='destination-out'
  c.beginPath();c.moveTo(-4.95,-7);c.lineTo(-4.95,10.2)
  c.bezierCurveTo(-4.9,17.6,4.9,17.6,4.95,10.2);c.lineTo(4.95,-7);c.fill()
  c.globalCompositeOperation='source-over'
  for(const j of both){
   const x=j*5
   const inner=c.createLinearGradient(x,0,x+j*1.7,0)
   inner.addColorStop(0,'#0c2529f5');inner.addColorStop(.41,'#182e30a5');inner.addColorStop(1,'#0a353511')
   c.fillStyle=inner;c.fillRect(x-.08*j,-5,1.81*j,15.36)
   for(let i=0;i<13;i++){
    const w=1.21+.45*cos(43*i)
    c.fillStyle=inner;c.fillRect(x-.08*j,-4+1.15*i,w*j,1.09)
    c.fillStyle='#669278a8';c.fillRect(x-.08*j,-4+1.15*i,w*j,.036)
   }
  }
 })
 const column=relief(-2.5,-.33,5,16.5,37,({c,shape,tile,ray,stamp,ramp,gold,arc})=>{
  const paint=weather(ramp,-1.14,2.28)
  shape(paint,[[-1.16,0],[1.16,0],[.97,13.8],[-.97,13.8]])
  for(let i=-5;i<=5;i++)ray('#0a282663',i*.197,.86,i*.163,13.31,.061)
  for(const [y,w,h] of [[0,3.5,.52],[.52,2.71,.51],[1.03,2.45,.23],[13.28,2.31,.35],[14.32,3.1,.4],[14.73,3.44,.27],[15,3.81,.35]]){
   tile(weather(ramp,-w*.5,w),-w*.5,y,w,h);tile('#a7b992',-w*.5,y+h-.044,w,.044)
  }
  shape(paint,[[-1,13.6],[1,13.6],[1.54,14.36],[-1.54,14.36]])
  for(let i=0;i<12;i++){
   const x=sin(i*74)*1.43
   shape(i%3?'#395536':'#487056',[[x,15],[x+.17,15.14],[x+.3*cos(i),13.98+sin(i*2.6)]])
  }
  stamp(assets.rock,.28)
  stamp(assets.block,.21)
 })
 const tower=relief(-24,-11,48,101,11,({c,tile,ramp,stamp,arc,gold,teal,ray,shape,sunburst})=>{
  for(const j of both)tile(weather(ramp,12*j-5,10),12*j-5,-11,10,30)
  for(const [x,w,y,h] of [[0,34,16,3.36],[0,26,19,22],[0,27,40,2.3],[0,18.7,42,19],[0,19,60,2],[0,14.7,62,5.65],[0,17,66,1.52]]){
   tile(weather(ramp,x-w*.5,w),x-w*.5,y,w,h)
   tile('#b5b992',x-w*.5,y+h-.25,w,.25)
  }
  for(const j of both){
   for(let i=0;i<5;i++)tile('#0a2c33',j*6.1-.74,21+i*3.94,1.49,2.33)
   for(let i=0;i<4;i++)tile('#264744',j*4.71-.53,43+i*4.13,1.07,3.11)
   for(const s of [2.4,6])tile(gold(j*s-.45,.9),j*s-.45,67,.9,10.59)
  }
  tile(gold(-7.6,15.2),-7.6,77,15.2,.98)
  shape(teal(-8,16),[[-8,78],[8,78],[0,84.22]]);tile(brass,-.31,83,.62,5.6)
  stamp(assets.block,.33);stamp(assets.stone,.19)
  sunburst(0,27.66,3.71)
  halo(c,0,72.1,16.93);arc(sun,0,72,2.37)
 })
 const door=relief(-3.54,-5,7.08,20,34,({tile,teal,stamp,sunburst,gold,ray})=>{
  tile(teal(-3.54,7.08),-3.54,-5,7.08,20)
  for(const j of both){
   tile(gold(j*3.26-.19,.38),j*3.26-.19,-5,.38,20)
   for(let i=0;i<6;i++)ray('#775232',.18*j,-5+3.1*i,3*j,-2+3.1*i,.23)
  }
  for(let i=0;i<7;i++)tile(gold(-3.5,7),-3.5,-5+3.1*i,7,.21)
  stamp(assets.metal,.31)
  sunburst(0,3.1,2.65)
 })
 const lamp=relief(-2,-7,4,10,32,({c,tile,arc,gold,stamp,ramp})=>{
  tile(ramp(-.38,0,.38,0,['#061925','#285354','#93845a','#294344','#061821']),-.37,-7,.74,7)
  for(let j=0;j<3;j++)tile(gold(-.42,.84),-.42,-1.3-.22*j,.84,.088)
  stamp(assets.block,.31)
  tile(gold(-.57,1.14),-.57,-.13,1.14,.36)
  halo(c,0,.63,1.94);arc(sun,0,.52,.19)
 })
 const lens=relief(-11.77,-11.77,23.54,23.54,20,({arc,ray,radial,shape,gold})=>{
  arc(gold(-11,22),0,0,8.36,.82)
  arc(sun,0,0,7.88,.15)
  arc('#d29852',0,0,10.87,.36)
  arc('#82efff',0,0,10.52,.11)
  radial(0,0,30,i=>{
   shape(i%5?'#c2843d':sun,[[8.4,-.7],[8.4,.5],[10.74,0]])
   ray(brass,8.37,-.74,10.77,-.97,.19)
  })
 })
 const queue=[],add=(s,x,y,scale,pic,width,range,type='')=>queue.push({s,x,y,scale,pic,width,range,type})
 for(const s of [99,262,406,663,732,760,932,1160,1225,4100,4240,4380,4520,4705,4770,5120,5140,5176,5212,5248,5300,5390,5430]){
  if(s===5120)add(s+4,0,0,1,tower,24,392)
  add(s,0,0,s>=5140?.86:1,arch,18,264,s===5120||s===4520?'gate':'')
 }
 for(const [a,b] of [[10,1260],[3988,5340]]){
  for(let s=a;s<b;s+=29)for(const j of both){
   const k=s*j
   if(s<5120)add(s+4*j,j*(10.5+3.4*sin(k)),-4.2,.83+.62*cos(k*89),column,2,152)
   add(s,j*6.5,.1,1,lamp,2,117)
   if(s%4===1&&j<0||s%4===0&&j>0)add(s,j*(52+9*cos(s)),-18+4*sin(s),1.53+.29*cos(s),arch,18,202)
  }
 }
 for(const [z,j] of [[480,-1],[1010,1]])add(z,9.94*j,-3.58,1.45,column,16,224,'fall')
 for(let k=0;k<3;k++)add(5365+5*k,0,3.34,1+.29*k,lens,12,192,'lens')
 queue.sort((a,b)=>b.s-a.s)
 return (f,project)=>{
  const s=f.s
  if(s>1310&&s<3650)return
  for(const p of queue){
   const d=p.s-s
   if(d>p.range)continue
   if(d<.6)break
   if(p.pic===arch&&d<3.7||p.pic!==arch&&d<1.48)continue
   const a=project(p.s,p.x,p.y)
   if(!a||a.r<=0)continue
   const r=a.r*p.scale
   if(a.x+r*p.width<0||a.x-r*p.width>g.canvas.width)continue
   const b=project(p.s,p.x+.45,p.y)
   if(!b)continue
   g.save();g.translate(a.x,a.y);g.rotate(max(-.43,min(.43,atan2(b.y-a.y,b.x-a.x))));g.scale(r,-r)
   g.globalAlpha=(p.pic===arch?step(3.7,9.2,d):step(1.48,3,d))*step(p.range,p.range*.65,d)*exp(-d*d*(p.pic===tower?.0000056:.000037))
   if(p.type==='gate'){
    const x=10.57-7.06*step(112,55,d)*step(12,45,d)
    g.save();g.beginPath();g.rect(-9,-5,18,21);g.clip()
    for(const j of both){g.save();g.translate(j*x,0);door(r);g.restore()}
    g.restore()
   }else if(p.type==='fall'){
    const u=step(96,8,d),j=p.x<0?-1:1
    g.translate(0,-2*step(21,2,d));g.rotate(j*1.643*u*(.62+.38*u))
   }else if(p.type==='lens')g.rotate((p.s===5370?-1:1)*(f.t*.35+1.73*step(79,5,d)))
   p.pic(r)
   if(p.pic===tower){
    const b=1.37*sin(f.t*1.3),x=107*sin(b)
    const v=g.createLinearGradient(0,72,x,49)
    v.addColorStop(0,'#ffdf83e1');v.addColorStop(.45,'#fff5a956');v.addColorStop(1,'#ffedb200')
    g.beginPath();g.moveTo(0,72.8);g.lineTo(x,64);g.lineTo(x,37);g.lineTo(0,71.2);g.fillStyle=v;g.fill()
   }
   g.restore()
  }
 }
}
