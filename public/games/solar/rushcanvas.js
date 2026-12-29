// Same station-triggered close calls as the real-time pass. Local fabric and
// tooling details are cached once; the camera projects every moving anchor.
const {PI,sin,cos,sqrt,abs,min,max,hypot,floor}=Math
const clamp=x=>min(1,max(0,x))
const step=(a,b,x)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
const brass=['#3c1910','#bc6831','#ffdb84','#7a3218','#c87538','#592714']
const steel=['#fffdd0','#ffd078','#d2772e','#753414','#fcd682','#ffeeb3','#b56735']
const patina=['#090c15','#165769','#2c7c7a','#152f33','#0d202d']
function panel(w,h,fn){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 fn(el.getContext('2d',{willReadFrequently:true}),w,h)
 return el
}
function shade(c,x,y,w,h,colors){
 const g=c.createLinearGradient(x,y,x+w,y+h)
 for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i])
 return g
}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function fill(c,col){c.fillStyle=col;c.fill()}
function disk(c,col,x,y,r){c.beginPath();c.arc(x,y,r,0,2*PI);fill(c,col)}
function path(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function poly(c,col,...p){path(c,p);fill(c,col)}
function glow(c,x,y,r,a=1){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#fffecf');g.addColorStop(.11,'#ffca57c9');g.addColorStop(.40,'#ff651452');g.addColorStop(1,'#ff551400')
 c.save();c.globalAlpha*=a;rect(c,g,x-r,y-r,2*r,2*r);c.restore()
}
function plate(c,img,x,y,w,h,overlay){
 c.drawImage(img,x,y,w,h)
 if(overlay)rect(c,overlay,x,y,w,h)
}
function crest(c,x,y,r){
 c.save();c.translate(x,y)
 disk(c,'#2b110c',0,0,r*1.06)
 disk(c,shade(c,-r,-r,2*r,2*r,brass),0,0,r)
 disk(c,shade(c,-r,0,r*2,0,patina),0,0,r*.88)
 for(let i=0;i<24;i++){
  c.rotate(PI/12)
  poly(c,i%2?'#fff0a8':'#c87b2c',-.057*r,-.43*r,.057*r,-.43*r,0,-r*.83)
 }
 disk(c,shade(c,-r/2,0,r,r*.25,steel),0,0,.47*r)
 disk(c,'#ab380e',0,0,.38*r)
 glow(c,0,0,r*1.48)
 c.restore()
}
function splitRock(rock,seed,detail){
 return panel(detail,detail,(c,w)=>{
  const outline=[],facets=[],N=17
  function rand(){return (seed=Math.imul(seed,16807)>>>0)/4294967296}
  for(let j=0;j<N;j++){
   const angle=2*PI*(j+rand()*.58)/N
   const r=.43+rand()*.067-.065*(j%5===2)
   outline.push(w*(.5+cos(angle)*r),w*(.5+sin(angle)*r*.96))
   const inner=r*(.54+.36*rand())
   facets.push(w*(.45+inner*cos(angle)),w*(.46+inner*sin(angle)))
  }
  path(c,outline);c.clip()
  plate(c,rock,0,0,w,w,shade(c,0,0,w*.66,w,['#ffbd6299','#8a472600','#38141671','#180b16ae']))
  for(let j=0;j<N;j++){
   const a=j*2,b=(a+2)%(N*2)
   const k=(outline[a+1]+.48*outline[a])/w
   const col=k<.45?'#ffd99473':k<.66?'#a8451317':k<.91?'#521d174b':'#250c148e'
   poly(c,col,outline[a],outline[a+1],outline[b],outline[b+1],facets[b],facets[b+1],facets[a],facets[a+1])
   c.lineWidth=.007*w;c.strokeStyle=k<.58?'#ffe4acbe':'#200b0e5c';c.beginPath();c.moveTo(outline[a],outline[a+1]);c.lineTo(outline[b],outline[b+1]);c.stroke()
  }
 })
}
function pillar({metal,stone}){
 return panel(156,832,(c,w,h)=>{
  const shading=shade(c,16,0,120,0,['#ffcd8294','#ffffac16','#34101170','#180b16c4','#ffc47566'])
  for(let y=0;y<h;y+=104){
   plate(c,stone,18,y,120,104,shading);rect(c,'#170e0b99',18,y,120,3)
   rect(c,'#ffdfabaa',18,y+4,120,1)
   for(let i=0;i<9;i++){rect(c,'#45191052',22+i*13,y+3,5,99);rect(c,'#ffe2974a',27+i*13,y+3,3,99)}
  }
  const gold=shade(c,0,0,w,0,brass)
  for(let y of [83,386,739]){
   plate(c,metal,13,y,130,67,shading)
   rect(c,gold,11,y,134,8);rect(c,gold,11,y+59,134,8)
  }
  rect(c,gold,0,0,w,12);rect(c,gold,5,13,w-10,58)
  for(let i=0;i<7;i++){
   let x=18+i*20
   poly(c,'#144043',x-10,18,x+10,18,x,69)
   poly(c,'#fed372',x-6,18,x+6,18,x,52)
  }
  crest(c,73,114,28);rect(c,gold,3,h-25,w-6,24)
 })
}
// A single jaw faces inwards from the right. The left one is mirrored.
function crusher({metal}){
 return panel(416,608,(c,w,h)=>{
  rect(c,'#1b0c13',92,0,w-92,h)
  plate(c,metal,116,0,w-116,h,shade(c,112,0,w-112,0,['#ee7d2e44','#330d0f75','#110f12c2']))
  for(let i=0;i<6;i++){
   let y=59+i*92
   rect(c,'#160d0e',112,y-43,300,86)
   plate(c,metal,133,y-38,280,76,'#46180d59')
   rect(c,shade(c,0,y-42,0,16,brass),109,y-42,308,16)
   rect(c,shade(c,0,y+26,0,16,brass),109,y+26,308,16)
   rect(c,shade(c,42,y-31,0,62,brass),40,y-31,76,62)
   disk(c,shade(c,4,y-36,72,72,steel),40,y,36)
   disk(c,shade(c,11,y-23,61,43,patina),40,y,27)
   disk(c,'#ffda83',40,y,13)
   glow(c,40,y,39,.65)
   crest(c,236,y,29)
  }
  for(let x of [96,119,156,302]){
   rect(c,shade(c,x,0,21,0,brass),x,0,21,h)
   rect(c,'#ffd779',x+4,0,1.8,h)
  }
  rect(c,shade(c,101,0,16,0,['#ff500f','#fff799','#ff8817']),101,0,16,h)
  for(let i=0;i<6;i++)glow(c,108,57+92*i,67)
 })
}
function pendulum({metal}){
 return panel(416,620,(c,w,h)=>{
  c.translate(w/2,0)
  const gold=shade(c,-24,0,48,0,brass)
  rect(c,gold,-24,0,48,498)
  rect(c,shade(c,-10,0,20,0,patina),-10,0,20,450)
  for(let k=0;k<7;k++){
   const y=k*58+18
   rect(c,shade(c,0,y,0,16,brass),-33,y,66,16)
   disk(c,'#ffbd5f',0,y+26,3.8)
  }
  c.save();c.translate(0,484)
  disk(c,shade(c,-123,-123,225,255,steel),0,0,129)
  disk(c,'#6f3c24',0,0,119)
  disk(c,shade(c,-112,-65,220,154,patina),0,0,112)
  for(let i=0;i<24;i++){
   c.rotate(PI/12)
   if(i%3===0)rect(c,'#ffcb6b',-4,-109,8,25)
   else disk(c,'#fff2a3',0,-99,3.6)
  }
  crest(c,0,0,75);glow(c,0,0,104,.68)
  c.restore()
 })
}
function grille({metal}){
 return panel(784,600,(c,w,h)=>{
  const mid=w/2
  for(let i=-7;i<=7;i++){
   let x=mid+i*51
   rect(c,shade(c,x-13,0,26,0,brass),x-13,0,26,h-51)
   rect(c,'#ffc071',x-8,60,2,h-148)
   rect(c,shade(c,x-21,0,42,0,brass),x-21,h-101,42,31)
   rect(c,shade(c,x-17,0,34,0,brass),x-17,h-76,34,52)
   disk(c,shade(c,x-22,h-42,42,42,steel),x,h-24,21)
   disk(c,'#124550',x,h-24,14)
   disk(c,'#ffdf69',x,h-24,8)
  }
  for(let y of [53,342]){
   rect(c,'#14090b',0,y,w,126)
   for(let i=0;i<3;i++)plate(c,metal,i*262,y+8,262,110)
   for(let j of [0,105])rect(c,shade(c,0,y+j,0,20,brass),0,y+j,w,20)
   rect(c,'#ffbf4f',0,y+113,w,6)
  }
  for(let k of [-1,1]){
   c.save();c.translate(mid,412);c.scale(k,1)
   for(let i=0;i<8;i++){
    let y=-57+13*i,x=288-23*i
    poly(c,'#ffca61',47,y,x,y-37,x-20,y-21,48,y+11)
    poly(c,'#124347',50,y+2,x-6,y-35,x-22,y-24,51,y+9)
   }
   c.restore()
  }
  crest(c,mid,404,98)
  for(let i=-7;i<=7;i++)glow(c,mid+i*51,570,54,.55)
 })
}
const localEvents=[
 [345,'rocks',-1],[745,'column',1],[1865,'rocks',1],[2480,'column',-1],
 [2840,'jaws',1],[3050,'axe',1],[3550,'jaws',1],[3790,'axe',-1],
 [3990,'grille',1],[4430,'rocks',-1],[5330,'grille',1.65]
]
function random(k){const n=sin(481.2*k+19.9)*7432.74;return n-floor(n)}
export function rushcanvas(assets,road){
 const stones=[splitRock(assets.rock,843,416),splitRock(assets.rock,385,150),splitRock(assets.rock,512,84)]
 const shaft=pillar(assets),jaw=crusher(assets),axe=pendulum(assets),gate=grille(assets)
 const warning=panel(144,144,c=>glow(c,72,72,72))
 const bits=Array.from({length:36},(_,i)=>[random(i),random(i+67),random(3*i+305),random(i-515)])
 return function drawThreats(c,f,P,w,h){
  const {s}=f
  for(const [at,kind,dir] of localEvents){
   const d=at-s
   if(d>150||d< -22)continue
   const reach=step(150,78,d)*step(-22,4,d)
   const anchor=road(at),Q=(x,y)=>P(anchor,x,y)
   function rock(x,y,z,r,rot,img){
    const a=P(road(z),x,y)
    if(a.depth<.6)return
    const k=a.k*r
    if(k<.4||abs(a.x)>w*.7+k||abs(a.y)>h*.7+k)return
    c.save();c.translate(a.x,a.y);c.rotate(rot)
    c.drawImage(img,-k,-k,k*2,k*2);c.restore()
   }
   function frame(x,y,w,h,shade){
    const a=Q(x,y),b=Q(x+w,y),u=Q(x+w,y-h),v=Q(x,y-h)
    if(min(a.depth,b.depth,u.depth,v.depth)<.56)return
    poly(c,shade,a.x,a.y,b.x,b.y,u.x,u.y,v.x,v.y)
   }
   // Project a rotating rectangle as narrow strips. Re-evaluate the depth
   // along the span so the near end of a fallen pillar looms over the cart.
   function face(img,x,y,ux,uy,vx,vy,columns=1,rows=1){
    if(d<.45)return
    const cellW=img.width/columns,cellH=img.height/rows
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
     const mx=x+ux*i/columns+vx*j/rows,my=y+uy*i/columns+vy*j/rows
     const p=Q(mx,my),u=Q(mx+ux/columns,my+uy/columns),v=Q(mx+vx/rows,my+vy/rows)
     if(min(p.depth,u.depth,v.depth)<.42)continue
     const rx=abs(p.x-u.x)+abs(p.x-v.x),ry=abs(p.y-u.y)+abs(p.y-v.y)
     if(abs(p.x)>w*.68+rx||abs(p.y)>h*.68+ry)continue
     c.save()
     c.transform((u.x-p.x)/cellW,(u.y-p.y)/cellW,(v.x-p.x)/cellH,(v.y-p.y)/cellH,p.x,p.y)
     c.drawImage(img,i*cellW,j*cellH,cellW,cellH,0,0,cellW+min(1,cellW*.01),cellH+min(1,cellH*.01))
     c.restore()
    }
   }
   function light(x,y,r){
    const p=Q(x,y)
    if(p.depth<2)return
    const k=p.k*r
    c.drawImage(warning,p.x-k,p.y-k,k*2,k*2)
   }
   c.save();c.globalAlpha=reach
   if(kind==='rocks'||kind==='column'){
    const avalanche=kind==='rocks'
    const limit=avalanche?bits.length:17
    for(let i=0;i<limit;i++){
     const [a,b,u,v]=bits[i]
     const z=at+u*47-37
     const t=(149-d-42*b)/(72+56*a)
     if(t<=0||t>=1.38||z<=s+2)continue
     const x=dir*(14+u*7-t*(17+v*18)),y=10+11*v+5*t-17*t*t
     if(z-s<10&&abs(x)<4.6&&y<6)continue
     const r=avalanche?.11+1.6*b**3:.09+.61*b**3
     rock(x,y,z,r,12*t+u*4,stones[r>.75?1:2])
    }
    if(avalanche){
     const t=clamp(1-d/106)
     rock(dir*(23-31.8*t),18-13.9*t*t,at,5.35,.31+dir*1.96*t,stones[0])
     const a=clamp((114-d)/98)
     rock(dir*(16-12.9*a),15-24*a*a,at-10,2.28,-dir*3.5*a,stones[1])
    }else{
     face(shaft,dir*14-3.57,7.12,7.14,0,0,-40,1,5)
     const angle=.08+1.49*clamp((140-d)/131)**2.5
     const wx=5.65*cos(angle),wy=5.65*dir*sin(angle)
     const vx=32*dir*sin(angle),vy=-32*cos(angle)
     face(shaft,14*dir-vx-wx*.5,6.5-vy-wy*.5,wx,wy,vx,vy,1,d<42?12:5)
    }
   }else{
    const close=step(75,45,d)*(1-step(22,6,d))
    const gap=5.7-4.25*close,tip=gap-2.06
    const scale=kind==='grille'?dir:1
    const height=4.1+scale*7.35*(1-clamp((72-d)/72)**1.7)-5*step(-5,-15,d)
    const theta=dir*sin((18-max(d,0))*PI/41)
    if(kind==='jaws'){
     for(const side of [-1,1]){
      for(const y of [2,6.5]){
       frame(side*gap,y,side*11,1.1,'#260f0f')
       frame(side*gap,y,side*11,.18,'#ce8651')
      }
      face(jaw,side*tip,10.36+side*.445,side*8.06,0,0,-11.78,d<24?4:1,1)
      light(gap*side,2.24+side*.445,1.7+sin(s*.78)*.54)
     }
    }else if(kind==='axe'){
     frame(-8.5,11.8,17,2.2,'#220e0b')
     frame(-8.5,11.7,17,.16,'#d79d4c')
     frame(-8.5,9.8,17,.22,'#ffae4f')
     const wx=cos(theta)*6.74,wy=sin(theta)*6.74
     face(axe,-wx/2,10.6-wy/2,wx,wy,10*sin(theta),-10*cos(theta),1,d<32?6:2)
     light(7.8*sin(theta),10.6-7.8*cos(theta),1.72)
    }else{
     for(const side of [-1,1]){
      face(shaft,side*7.88*scale-1.18*scale,20.4*scale,2.36*scale,0,0,-26*scale,1,4)
      frame(side*6.99*scale,17.2*scale,.16*side,17.9*scale,'#ffbf5d')
     }
     frame(-8.2*scale,19*scale,16.4*scale,3.5*scale,'#32180f')
     frame(-8.2*scale,15.71*scale,16.4*scale,.24,'#e09949')
     face(gate,-8.08*scale,height+12.36*scale,16.16*scale,0,0,-12.36*scale,d<45?10:4,1)
     light(0,height+3.86*scale,4.15*scale)
    }
    if(d>5&&d<118){
     const t=step(118,72,d)*(.38+.25*sin(d*.69))
     c.globalAlpha=t*reach
     for(const side of [-1,1])light(6.8*side*scale,3.28+side*.35,1.95*scale)
     c.globalAlpha=reach
    }
    if(d<49&&d>1){
     c.lineCap='round'
     c.globalAlpha=reach*step(49,27,d)
     for(let i=0;i<22;i++){
      const [a,b,r,u]=bits[i],n=(f.s*(.046+.028*a)+r)%1
      const side=i%2?1:-1
      const x=kind==='axe'?9.75*sin(theta)+side*2.7*r:kind==='grille'?side*(.8+6*r)*scale:side*gap
      const y=kind==='axe'?10.6-9.53*cos(theta):kind==='grille'?height+.52:1.28+5.8*u
      const p=Q(x+side*(u-.65)*4.7*n,y+4*a*n-6*n*n)
      if(p.depth<2||abs(p.x)>w*.7||abs(p.y)>h*.7)continue
      c.lineWidth=min(2.8,.56+p.k*.025);c.strokeStyle=i%3?'#ffd063':'#fff8b9'
      c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+p.k*side*.27*(u-.65),p.y+p.k*(.72*n-.29*a));c.stroke()
     }
    }
   }
   c.restore()
  }
 }
}
