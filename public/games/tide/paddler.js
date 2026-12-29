export function cockpit(canvas,images,medal,lite){
  const g=canvas.getContext('2d',{willReadFrequently:true}), {sin,cos,PI,min,max,abs,pow}=Math, TAU=PI*2;
  const sat=x=>min(1,max(0,x)), fract=n=>n-Math.floor(n), rnd=n=>fract(sin(378.56*n+3.454)*10947.2);
  const curve=n=>sat(n)**2*(3-2*sat(n));
  function sheet(w,h,paint){
    const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas'); c.width=w;c.height=h;
    paint(c.getContext('2d',{willReadFrequently:true}),w,h);return c;
  }
  function cut(i,x,y,w,h,path){
    return sheet(w,h,c=>{
      c.translate(-x,-y);c.beginPath();path(c);c.closePath();c.clip();c.drawImage(images[i],0,0);
    });
  }
  // Separate the deck and the paddler; each has its own pivot, inertial roll and wake.
  const deck=cut(2,395,345,478,256,c=>{
    c.moveTo(603,350); c.lineTo(595,351);
    c.bezierCurveTo(566,362,531,415,491,479);c.lineTo(422,557);
    c.lineTo(864,600);c.lineTo(734,472);c.bezierCurveTo(686,422,638,356,615,352);
  });
  const fist=cut(2,0,452,221,169,c=>{
    c.moveTo(0,483);c.lineTo(36,498);c.quadraticCurveTo(57,466,82,475);
    c.quadraticCurveTo(96,465,107,470);c.quadraticCurveTo(130,449,151,475);
    c.quadraticCurveTo(173,459,190,483);c.lineTo(209,502);c.quadraticCurveTo(223,509,213,531);
    c.lineTo(190,534);c.bezierCurveTo(160,551,175,596,183,602);c.lineTo(157,616);
    c.lineTo(85,612);c.lineTo(49,621);c.lineTo(0,621);
  });
  const shaft=sheet(400,53,c=>{
    c.rotate(-.123);c.translate(-188,-535);c.drawImage(images[2],0,0);
    c.setTransform(1,0,0,1,0,0);
    const v=c.createLinearGradient(0,0,0,53);
    ['#484d5188','#68737544','#00000022','#070d1422','#050b0f77'].forEach((col,i)=>v.addColorStop(i/4,col));
    c.fillStyle=v;c.fillRect(0,0,560,68);
  });
  const beads=sheet(46,46,c=>{
   const h=c.createRadialGradient(27,22,1,23,23,22)
   ;['#6fdfff05','#b9eeff17','#26637445','#ffffffda','#e4ffff17'].forEach((a,i)=>h.addColorStop([0,.56,.75,.89,1][i],a))
   c.fillStyle=h;c.fillRect(0,0,46,46);c.fillStyle='#ffffffed'
   c.beginPath();c.ellipse(15,11,5.8,2.5,-.43,0,TAU);c.fill()
  })
  const splash=sheet(280,182,c=>{
    c.drawImage(images[1],202,374,296,147,0,0,280,182)
    const d=c.getImageData(0,0,280,182)
    for(let j=0;j<d.data.length;j+=4){
     const x=(j/4)%280/140-1,y=Math.floor(j/1120)/91-1
     d.data[j+3]=255*sat((d.data[j+1]-137)/97)*sat((1-x*x-y*y)*2.6)
    }c.putImageData(d,0,0)
  })
  const froth=sheet(450,112,c=>{
   c.drawImage(images[0],754,368,301,100,0,0,450,112)
   const d=c.getImageData(0,0,450,112)
   for(let i=0;i<d.data.length;i+=4){
    const u=i/4%450/225-1,v=Math.floor(i/1800)/56-1
    d.data[i+3]=230*sat((d.data[i+1]-122)/117)*sat(2.6*(1-u*u-v*v))
   }c.putImageData(d,0,0)
  })
  const particles=Array.from({length:205},(_,i)=>[rnd(i+653),rnd(i+1009),rnd(i+584),rnd(i+2908)])
  const stroke=sheet(580,60,c=>{
   c.fillStyle='#171b22';c.fillRect(0,0,580,60)
   c.drawImage(shaft,4,5,356,42,0,0,580,60)
   const l=c.createLinearGradient(0,0,0,60)
   for(const [k,a] of [[0,'#19212adf'],[.18,'#f3fcff48'],[.25,'#ffffff13'],[.8,'#06080e9a'],[1,'#02050bdd']])l.addColorStop(k,a)
   c.fillStyle=l;c.fillRect(0,0,580,60)
  })
  return (f,r,light=false)=>{
   const scale=canvas.height/720,width=canvas.width/scale,half=width*.5
   g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,width,720)
   const act=f.side*f.action,t=f.t,s=f.s
   const bob=(sin(s*.34)*3.7+sin(s*.158)*6)*(1-r.air)*(1-.8*r.quiet)-13*r.impact+4*r.shake
   const tip=473+bob-28*f.jump-23*r.tilt-25*r.wave+13*r.duck+24*r.ray
   const size=min(1.07,max(.69,width/1210))
   g.save();g.translate(half+f.steer*13,tip)
   g.rotate(.017*sin(s*.12)+act*.019-.079*f.steer+.027*r.shake)
   g.scale(size*1.42,1.92+f.jump*.1);g.drawImage(deck,-209,-5);g.restore()
   const contact=sat(1-r.air*1.93-.98*f.jump)*(1-r.quiet*.87)
   for(const dir of [-1,1]){
    g.save();g.translate(half+dir*66*size,tip+58);g.scale(dir*size,1)
    g.rotate(.53+.078*sin(s*.28))
    for(let i=0;i<3;i++){
     const p=fract(s*.109+i/3)
     g.globalAlpha=contact*sin(PI*p)*.92
     g.drawImage(froth,-124+291*p,-35-37*p,351+86*p,73+54*p)
    }
    g.restore()
   }
   const near=min(1.45,max(.74,width/1150)),radius=width*.376
   g.save();g.translate(half+16*f.steer,689+bob*.61-25*f.action-29*f.jump-19*r.duck)
   g.rotate(.116*act-.054*f.steer+.011*sin(t*3.48))
   g.drawImage(stroke,-radius-30,-25*near,2*radius+60,51*near)
   for(const side of [-1,1]){
    g.save();g.translate(radius*side,0);g.scale(-side*near,near)
    g.fillStyle='#35241c';g.beginPath();g.moveTo(-186,-32);g.lineTo(-30,9);g.lineTo(6,146);g.lineTo(-364,205);g.lineTo(-214,-41);g.closePath();g.fill()
    g.drawImage(fist,-174,-95);g.restore()
   }
   g.restore()
   const water=sat((1-r.air*1.75-.8*f.jump)*(1-.78*r.quiet)),q=r.blast
   g.fillStyle='#efffff'
   for(const side of [-1,1]){
    const v=fract(s*.126+(side>0?.5:0))
    g.globalAlpha=water*(.54+.45*sin(v*PI))
    g.drawImage(splash,half+side*(226+120*v)*size-164,tip+5+103*v-80*r.wave,328,156)
   }
   const rises=curve((s-1380)/120)*curve((1930-s)/98)
   for(let i=0;i<(light?108:205);i++){
    const [a,b,c,z]=particles[i],side=i%2?1:-1,ph=fract(z+f.t*(.91+a)+.013*s)
    const x=half+side*(size*(77+a*115)+ph*(165+b*width*.38))
    const y=tip+82+ph*167-(60+216*c+113*q+67*r.wave)*sin(PI*ph)-rises*378*ph
    const rad=.63+3.2*(a**4)*ph+q*1.9
    g.globalAlpha=(.37+.61*c)*sin(ph*PI)*water
    if(i%7===0)g.drawImage(beads,x-rad*2,y-rad*2,4*rad,4*rad)
    else g.fillRect(x,y,rad,rad*(.69+b))
   }
   if(r.storm>.02){
    g.globalAlpha=.39*r.storm;g.strokeStyle='#bee9ff';g.lineWidth=1.34;g.beginPath()
    for(let i=0;i<118;i++){
     const [a,b,c]=particles[i],x=width*fract(a+t*.15),y=720*fract(b+t*(1.7+c))
     g.moveTo(x,y);g.lineTo(x-5*c,y-12-35*c)
    }g.stroke()
   }
   if(r.lightning>0){
    g.globalAlpha=r.lightning*.7;g.strokeStyle='white';g.lineWidth=2.4;g.beginPath()
    for(let i=0;i<=13;i++)g.lineTo(width*.68-i*10+25*sin(i*.45)+19*sin(i*3.6),i*27)
    g.stroke()
   }
   g.globalAlpha=1
   if(q>.005){
    g.globalAlpha=q*.56;g.drawImage(splash,-width*.2,-160,width*1.4,1140)
    g.globalAlpha=q*.68;g.fillStyle='#dffbff';g.fillRect(0,0,width,720)
   }
   if(r.white||r.lightning){
    g.globalAlpha=r.white*.37+r.lightning*.23;g.fillStyle='#effaff';g.fillRect(0,0,width,720)
   }
   for(const k of [228,390,616,850,1145,1480,1995,2550,3430,3680,3930,4850]){
    const d=(s-k)/94
    if(d<0||d>1)continue
    for(let i=0;i<34;i++){
     const [a,b,c,z]=particles[(i+k)%182],rad=3+z*z*16
     g.globalAlpha=sat((1-d*1.25+z*.25)*.86)
     g.drawImage(beads,width*a-12*d,770*b-55+173*d*d*c,rad,rad*(1+d*.4))
    }
   }
   g.globalAlpha=1
  }
}
