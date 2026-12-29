// The Sun Engine. Camera coordinates are in the 1254 x 621 reference gate.
// The track is a projective ribbon measured against each background plate.
// The wheel drums, sleepers, sparks and cart have independent motion.
const W=1254,H=621,PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max}=Math
const clamp=x=>max(0,min(1,x)), ease=x=>(x=clamp(x),x*x*(3-2*x))
function tile(w,h,paint){
 const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d',{willReadFrequently:true}));return c
}
function path(c,p,close=true){
 c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(close)c.closePath()
}
function colour(g,stops){stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()}
function line(c,p,color,width){path(c,p,false);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
const rail=[
 [[703,284,4],[696,306,15],[687,333,34],[678,366,58],[666,410,86],[655,456,116],[630,536,165],[609,621,219]],
 [[628,389,2],[627,405,9],[627,419,26],[626,437,63],[625,457,108],[618,495,155],[611,530,193],[600,621,267]],
 [[793,230,13],[756,251,22],[722,280,39],[691,316,61],[665,360,85],[646,412,104],[634,461,124],[623,553,166],[614,621,201]],
 [[930,236,12],[807,248,22],[730,264,35],[673,294,51],[641,336,72],[620,389,92],[605,457,116],[598,536,157],[590,621,202]]
]
const poses=[
 [829,497,0,0,0],[828,498,1,0,0],[857,501,30,5,1],[836,499,7,3,1]
]
function cut(image,stage){
 const [x,y,dx,dy]=poses[stage]
 const rb=stage===2?27:stage===3?9:0
 const hands=[0,535,76,504,93,475,123,450,153,423,182,416,214,410,236,407,259,415,283,421,296,437,294,458,920+rb,458+dy,926+rb,436,940+rb,421,972+rb,415,1006+rb,409,1035+rb,417,1077+rb,446,1104+rb,477,1135+rb,502,W,554,W,H,0,H]
 // Glove silhouette, cast-iron nose and lower grab rail.
 const cart=tile(W,H-368,c=>{
   c.translate(0,-368)
   c.save();path(c,hands);c.clip();c.drawImage(image,0,0,W,H);c.restore()
   c.globalCompositeOperation='destination-out'
   path(c,[302,502+dy,788+dx,502+dy,788+dx,528+dy,539+dx,528+dy,445+dx,535+dy,279+dx,544+dy,243+dx,551+dy,285+dx,526+dy]);c.fill()
   path(c,[880+dx,502+dy,901+rb,502+dy,924+rb,532+dy,949+rb,550+dy,882+dx,540+dy]);c.fill()
   c.globalCompositeOperation='source-over'
   const top=x+17; c.beginPath();c.arc(top,y-94,16,0,TAU);c.moveTo(top-7,y-93);c.lineTo(top+7,y-93);c.lineTo(x+7,y+3);c.lineTo(x-7,y+3);c.closePath();c.clip();c.drawImage(image,0,0,W,H)
 })
 const backdrop=tile(W,H,c=>{
   c.drawImage(image,0,0,W,H)
   // Reconstruct the narrow strip hidden by the upright lever. The strip
   // follows the contour of the shaft so it never exposes a square cutout.
   const patch=c.getImageData(x-23,380,83,80),data=patch.data
   for(let row=4;row<80;row++){
     const centre=23+Math.round(17*(y-380-row)/94)
     const half=Math.max(11,Math.round(Math.sqrt(Math.max(0,21*21-(row-24)*(row-24)))))
     for(let col=centre-half;col<=centre+half;col++){
       const q=(col-centre+half)/(2*half)
       for(let ch=0;ch<3;ch++)data[(row*83+col)*4+ch]=data[(row*83+centre-half-1)*4+ch]*(1-q)+data[(row*83+centre+half+1)*4+ch]*q+sin(col*5+row*31)*2
     }
   }
   c.putImageData(patch,x-23,380)
   // The shadow of the car softens the far edge of the undercarriage.
   const cover=tile(W,95,ctx=>{
     ctx.translate(0,395);ctx.scale(1,-1);ctx.drawImage(image,0,0,W,H)
     ctx.setTransform(1,0,0,1,0,0)
     ctx.globalCompositeOperation='destination-in'
     ctx.fillStyle=colour(ctx.createLinearGradient(0,0,0,18),['#0000','#000']);ctx.fillRect(0,0,W,95)
     const feather=ctx.createLinearGradient(0,0,W,0)
     for(const [u,a] of [[0,1],[.235,1],[.32,0],[.68,0],[.736,1],[1,1]])feather.addColorStop(u,'rgba(0,0,0,'+a+')')
     ctx.fillStyle=feather;ctx.fillRect(0,0,W,95)
   })
   c.drawImage(cover,0,395)
   c.globalAlpha=1;c.save();c.translate(0,906);c.scale(1,-1);c.drawImage(c.canvas,0,285,W,168,0,285,W,168);c.restore()
   c.fillStyle=colour(c.createLinearGradient(0,425,0,555),['#1e100900','#1d0f0833','#1c0c0880','#0c0705bc']);c.fillRect(0,425,W,210)
   drawTrack(c,stage,true)
   const g=colour(c.createRadialGradient(W*.5,H*.45,162,W*.5,H*.45,717),['#0e070300','#0f090509','#0d070422','#070403a9'])
   c.fillStyle=g;c.fillRect(0,0,W,H)
 })
 const lines=tile(716,334,c=>{c.translate(-279,-221);drawTrack(c,stage,false)})
 return {cart,backdrop,lines}
}
function drum(source,thin){
 const size=thin?768:1024
 return tile(size,size,c=>{
   c.translate(size/2,size/2);c.scale(size/1024,size/1024)
   const inner=thin?395:337, steps=16,delta=TAU/steps
   // A machined brass ring tiled from the sun relief, with deep bronze returns.
   c.save();c.beginPath();c.arc(0,0,463,0,TAU);c.arc(0,0,inner,0,TAU,true);c.clip()
   c.fillStyle='#693e26';c.fillRect(-512,-512,1024,1024)
   for(let i=0;i<steps;i++){
     c.save();c.rotate(i*delta);c.beginPath();c.moveTo(0,0)
     c.arc(0,0,520,PI+.213,PI+.215+delta);c.closePath();c.clip()
     c.drawImage(source,-630,-283,W,H)
     c.restore()
   }
   c.fillStyle=colour(c.createRadialGradient(0,0,inner,0,0,463),['#130a0788','#ffe39315','#371b0c22','#ffb6410d','#1f0d0666']);c.fillRect(-480,-480,960,960)
   c.restore()
   for(let i=0;i<64;i++){
     c.rotate(TAU/64)
     if(thin&&i%4)continue
     c.fillStyle='#351c0d';c.fillRect(-12,-494,29,39)
     c.fillStyle=colour(c.createLinearGradient(-12,0,16,0),['#87512a','#d68e4d','#865024','#492512'])
     c.fillRect(-12,-496,25,37);c.fillStyle='#e8b16a';c.fillRect(-12,-496,25,2)
     if(!thin){
       c.fillStyle='#281507';c.fillRect(-10,-343,27,33)
       c.fillStyle=colour(c.createLinearGradient(-9,0,13,0),['#58321a','#9b6131','#502711']);c.fillRect(-10,-340,21,23)
       c.fillStyle='#efaf60';c.fillRect(-10,-318,21,2)
     }
     circle(c,0,-452,4.5,'#1b0b05');circle(c,0,-454,3.5,'#c68440')
   }
   for(const r of [inner,inner+6,inner+10,443,447,460]){
     c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle='#3b1d0d';c.lineWidth=6;c.stroke()
     c.beginPath();c.arc(0,0,r+2,0,TAU);c.strokeStyle='#eebe73';c.lineWidth=1.8;c.stroke()
   }
 })
}
function marker(medal){
 return tile(320,320,c=>{
   circle(c,160,160,160,colour(c.createRadialGradient(160,160,77,160,160,160),['#fff4aeff','#ffa900ba','#ffae293a','#ffc4460b','#ff9c2400']))
   c.drawImage(medal,47,47,226,226)
 })
}
function railAt(stage,v){
 const a=rail[stage];let i=0
 while(i<a.length-2&&a[i+1][2]<v)i++
 const A=a[i],B=a[i+1],p=(v-A[2])/(B[2]-A[2])
 return [A[0]+p*(B[0]-A[0]), A[1]+p*(B[1]-A[1])]
}
function sleeper(src){
 return tile(360,46,c=>{
   c.fillStyle='#2a140c';c.fillRect(0,0,360,46)
   for(let i=0;i<4;i++)c.drawImage(src,629,390,62,23,90*i,0,90,46)
   c.fillStyle=colour(c.createLinearGradient(0,0,0,46),['#ffc47952','#93512b3d','#14090466','#15080595']);c.fillRect(0,0,360,46)
   c.fillStyle='#1b0b06b0';c.fillRect(0,35,360,11)
   for(let i=1;i<=96;i++){
    const x=180+178*sin(i*73), y=23+22*cos(i*23)
    line(c,[x,y,x+22+18*sin(i),y+sin(i*4)*2],i%3?'#2a110c30':'#ffd4a322',.6+Math.abs(sin(i))*2.05)
   }
   for(const x of [44,105,255,316]){
    circle(c,x,13,6,'#30170d');circle(c,x,10,4,'#553824');circle(c,x-1,8,2.2,'#ffd697')
   }
 })
}
function drawTrack(c,stage,base){
 const lo=stage===1?6:stage>=2?18:5,hi=192
 // Timber ties move continuously toward the wheels. The rail head uses
 // parallel metal fillets for a sharp, stable highlight even at high speed.
 c.save()
 const left=[],right=[]
 for(let v=lo;v<hi;v+=5){
   const [x,y]=railAt(stage,v);left.push(x-1.04*v,y);right.unshift(x+1.04*v,y)
 }
 if(base){
  path(c,[...left,...right])
  c.fillStyle=stage===1?'#191313ca':'#271610ce';c.fill();c.restore();return
 }
 for(const side of [-1,1]){
  for(const [a,b,col] of [[-.115,.126,'#2d190e'],[-.088,.093,'#674533'],[-.088,-.064,'#36241c'],[-.067,-.04,'#966a50'],[-.04,.038,'#c69676'],[.038,.057,'#f9ddba'],[.058,.075,'#63412c'],[.076,.094,'#ad7858']]){
   const p=[],r=[]
   for(let v=lo;v<hi;v+=5){const [x,y]=railAt(stage,v);p.push(x+(side+a)*v,y);r.unshift(x+(side+b)*v,y)}
   path(c,[...p,...r]);c.fillStyle=col;c.fill()
  }
 }
 c.restore()
}
// Keep the timber frequency well below 15 Hz. Vary the spacing of actual
// ties, carry each tie across wraps and attenuate motion near the horizon.
function road(c,stage,wood,lines,travel,quality){
 const near=stage>=2?18:8
 const base=Math.floor(travel)
 const phase=travel-base
 const depth=stage===1?394:490
 const n0=stage>=2?23:quality>.66?28:20
 for(let n=n0;n>=1;n--){
  const serial=n+base
  const v=depth/(n-phase+.072*sin(serial*4.3))
  if(v<near||v>198)continue
  const [x,y]=railAt(stage,v)
  if(y>567)continue
  const h=max(1.25,min(v*.27,v*v*(stage===1?.0011:.00255)+v*.043))
  c.globalAlpha=(stage===1?.67:.88)*ease((v-near)/13)*ease((567-y)/36)*ease((n0+1-n+phase)/5)
  c.drawImage(wood,x-v*1.395,y-h,v*2.79,h)
 }
 c.globalAlpha=1
 c.drawImage(lines,279,221)
}
function beam(c,x,y,r,a){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp(a)
 circle(c,x,y,r,colour(c.createRadialGradient(x,y,0,x,y,r),['#ffefc5','#cf8b38a1','#994f1e44','#79360c00']))
 c.translate(x,y);c.scale(3,.025);circle(c,0,0,r,colour(c.createRadialGradient(0,0,0,0,0,r),['#fff5bbbf','#ffac5900']));c.restore()
}
function standard(src){
 return tile(96,1540,c=>{
  c.drawImage(src,360,258,70,115,0,148,96,412);c.drawImage(src,360,279,70,72,0,560,96,980)
  c.fillStyle=colour(c.createLinearGradient(0,0,96,0),['#ffdf9866','#7b3f1c33','#250c01aa']);c.fillRect(0,148,96,1392)
  for(let j=0;j<3;j++){
   c.fillStyle='#3a2115';c.fillRect(j*5,145-j*9,96-j*10,9)
   c.fillStyle='#e5ad6e';c.fillRect(j*5,145-j*9,96-j*10,2)
  }
  c.fillStyle='#27170e';c.fillRect(45,13,6,119)
  c.fillStyle='#ffcb7b';c.fillRect(45,13,1.5,119)
  circle(c,48,13,7,'#865026');circle(c,46,11,3,'#ffe1a6')
  c.drawImage(src,360,241,70,20,0,140,96,29)
 })
}
function sweep(c,pole,t,stage){
 for(let i=4;i>=0;i--){
  const d=2.15*(i+1)-(t%2.15)
  const v=69/d
  if(v>360)continue
  const [x,y]=railAt(stage,v)
  for(const side of [-1,1]){
   const X=x+side*v*2.92; if(X+v*1.4<0||X-v*1.4>W)continue
   c.save();c.translate(X,y);c.scale(side*v*.0078,v*.0078);c.globalAlpha=ease((v-6)/16)*ease((10.75-d)*.6);if(y+v*9.37<H)c.drawImage(pole,0,485,96,700,-48,1203,96,1850);c.drawImage(pole,-48,-316)
   const wave=sin(t*5+side+i+Math.floor(t/2.15))
   path(c,[0,-294,55,-286+wave*6,103,-291,171,-277-wave*12,128,-269,164,-251+wave*16,77,-263,21,-258,0,-266])
   c.fillStyle=colour(c.createLinearGradient(0,0,150,0),['#782c18','#c25323','#80311e','#ce632e','#7e3214']);c.fill()
   line(c,[0,-287,55,-280+wave*5,98,-283,131,-275-wave*7],'#ecac58',1.8)
   c.restore()
  }
 }
}
function flywheel(c,gear,x,y,r,a,shade){
 if(shade<.003||r>2200||r<24||x-r>W+100||x+r< -100)return
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=shade
 c.drawImage(gear,-r,-r,r*2,r*2)
 c.restore()
}
const sparks=Array.from({length:68},(_,i)=>({dx:cos(i*31.796)*588,dy:sin(i*31.796)*300+64,rate:.4*(.7+abs(sin(i*59)))}))
function motes(c,t,vx,vy,dark,quality){
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 const count=Math.round((dark?68:40)*quality)
 for(let i=0;i<count;i++){
   const {dx,dy,rate}=sparks[i]
   const p=(t*rate+i*.35817)%1
   const r=.18/(1.04-p)
   const x=vx+dx*r,y=vy+dy*r
   if(x< -10||x>W+10||y< -10||y>H+10)continue
   c.globalAlpha=clamp((p*.9+.05)*(.6+.4*sin(i*22+t*5)))*ease((1-p)*11)
   if(dark){const b=r*r*.039;line(c,[x,y,x+dx*b,y+dy*b],i%3?'#ffaf55':'#fff5d3',.6+r*1.36)}
   else circle(c,x+17*sin(t+i),y+4*sin(i*6+t),.32+r*1.45,'#ffdda6')
 }
 c.restore()
}
export function create(canvas,images,medal,lite){
 const c=canvas.getContext('2d',{alpha:false})
 const plates=images.map(cut),wheel=drum(images[1],false),ring=drum(images[1],true)
 const half=tile(324,324,g=>g.drawImage(wheel,0,0,324,324)),fine=tile(128,128,g=>g.drawImage(half,0,0,128,128))
 const wood=sleeper(images[0]),gold=marker(medal),pole=standard(images[3])
 const flare=tile(384,128,z=>beam(z,192,64,64,1))
 function draw(f){
  const {t,stage,x,steer,targets,shake=0,jump=0}=f,cw=canvas.width,ch=canvas.height
  const travel=Number.isFinite(f.s)?f.s/18.8:t
  const quality=f.detail??(lite?.55:1)
  const k=max(cw/W,ch/H)*1.098, dark=stage===1||stage===2
  const [vx,vy]=rail[stage][0], {cart,backdrop,lines}=plates[stage]
  const roll=-steer*.006-x*.011+.0035*sin(t*1.43)
  const hx=sin(t*.83)*5-x*29,hy=cos(t*.95)*2.6+sin(t*5.2)*.96+jump*16+shake*1.9*sin(t*16)
  c.setTransform(k,0,0,k,cw/2,ch/2)
  c.save();c.rotate(roll);c.translate(-W/2+hx,-H/2+hy)
  c.drawImage(backdrop,0,0)
  if(stage===0||stage===1){
   // Moving through a drum must not reset or reverse the one behind it.
   const cycle=stage===0?10.7:3.45
   const n=stage===0?1:3,now=(travel+2.9)/cycle,first=Math.floor(now)
   for(let i=n-1;i>=0;i--){
    const serial=first+1+i,left=(serial-now)*cycle
    const v=(stage===0?98:64)/left,r=v*(stage===0?6.5:5.7)
    const [sx,sy]=railAt(stage,v)
    const opacity=ease((cycle*n-left)*.8)*ease((1440-r)/556)
    flywheel(c,stage===0?ring:r<77?fine:r<188?half:wheel,sx,sy-r*.435,r,(serial%2?-1:1)*t*(dark?.32:.12),opacity)
    if(quality>.72&&r<660&&opacity>.07){
     c.globalAlpha=opacity*.45*ease((660-r)/190)
     c.drawImage(flare,sx-r*.144,sy-r*1.19,r*1.56,r*.52)
     c.globalAlpha=1
    }
   }
  }else if(stage===2){
   for(const side of [-1,1]){
    const d=5.2-((t+(side===1?2.6:0))%5.2),q=1/(.18+d*.92)
    const r=980*q,tx=vx+side*(r*1.57+84),ty=253+sin(t)*37
    flywheel(c,r<275?half:wheel,tx,ty,r,side*t*.48,ease(5.2-d))
   }
  }
  if(!dark)sweep(c,pole,travel,stage)
  road(c,stage,wood,lines,travel*8.2+.32*sin(t*1.2),quality)
  if(!dark&&quality>.61){
   c.globalAlpha=.18+.07*sin(t*1.6)
   if(stage===0)c.drawImage(flare,466,42,462,154)
   else c.drawImage(flare,415,-16,780,260)
   c.globalAlpha=1
  }
  motes(c,travel,vx,vy,dark,quality)
  c.restore()
  // Seal motion is in camera coordinates. It follows the curve at distance,
  // then follows the difference between target and actual lean near the cart.
  c.save();c.translate(-W/2,-H/2)
  for(let i=targets.length-1;i>=0;i--){
   const m=targets[i],d=m.t-t
   if(d>5.5||d<-.44)continue
   const aged=max(0,-d),q=1/(1+max(0,d)*.64)
   const radius=min(96,.197*cw/k)
   const collected=m.hit===true
   const r=radius*q*(collected?1-.84*ease(aged/.36):1+.33*aged)
   const bound=.466*cw/k-.81*r
   const [railX,railY]=railAt(stage,12+q*98)
   const dx=(m.x-x)*min(291,.218*cw/k)*(.24+.76*q)
   const tx=W/2+max(-bound,min(bound,(railX-W/2)*(1-q)+dx))
   const rise=collected?-83*ease(aged/.36):148*ease(aged/.44)
   const ty=railY-98*q+3.4*sin(t*3.32)+hy+rise
   c.globalAlpha=ease((5.5-d)*.9)*ease((.44-aged)*3.2)
   const rw=r*(.96+.04*cos(t*3.6))
   c.drawImage(gold,tx-rw,ty-r,2*rw,2*r)
  }
  c.globalAlpha=1;c.restore()
  c.save();c.rotate(roll*.46)
  c.translate(-W/2-17*x+1.4*sin(t*3.2),368-H/2+cos(t*8.5)*.86+sin(t*12.5)*.49-6*jump+2.8*abs(steer))
  c.drawImage(cart,0,0)
  c.restore()
  c.setTransform(1,0,0,1,0,0)
  const t0=t%45
  if(t>1&&t<179){
   const fade=1-ease(min(t0,45-t0)/.52)
   if(fade>0){c.fillStyle=t<100?'#291910':'#dab88b';c.globalAlpha=fade;c.fillRect(0,0,cw,ch);c.globalAlpha=1}
  }
 }
 return {draw}
}
