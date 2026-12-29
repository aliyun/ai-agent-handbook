import {step} from '../ridge/route.js'
export function cockpit(canvas, images, medal, lite) {
  const c = canvas.getContext('2d');
  const TAU = Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=x=>Math.min(1,Math.max(0,x));
  const mod=(x,n)=>x-Math.floor(x/n)*n;
  const rand=i=>mod(sin(8365.485*i+2.4)*20001,1);
  function surface(w,h,paint) {
    const dst=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');dst.width=w;dst.height=h;
    const d=dst.getContext('2d',{willReadFrequently:true});
    paint(d,w,h);return dst.transferToImageBitmap?.()||dst
  }
  function cut(n,x,y,w,h,path) {
    return surface(w,h,g=>{
      g.translate(-x,-y);g.clip(new Path2D(path));g.drawImage(images[n],0,0)
    })
  }
  const bars=cut(2,0,458,1254,163,`M0 569 L37 542 Q71 457 160 463 Q203 465 219 489
    L226 510 L240 516 L246 510 L299 513 L330 505 L338 508 L401 509 L415 518
    L394 531 L345 520 L302 516 L286 524 L309 532 L411 537 L440 538 L463 536
    L515 546 L581 553 L590 543 L611 544 L611 554 L641 554 L645 543 L663 543 L668 555
    L799 539 L819 537 L870 535 L931 533 L965 526 L939 518 L910 517 L853 527 L841 529
    L842 516 L885 505 L966 512 L1016 512 L1022 524 L1035 525 L1049 494
    Q1083 480 1113 485 Q1181 487 1214 538 L1254 560 L1254 626 L1225 626
    L1190 602 L1092 593 L1069 582 L1056 585 L1008 585 L989 585 L980 576
    L886 578 L855 586 L822 585 L796 590 L690 605 L672 608 L663 634
    L578 633 L570 605 L478 593 L381 581 L326 574 L290 575 L274 587
    L250 579 L214 572 L190 579 L150 610 L125 625 L0 625 Z`);
  const tire=cut(1,580,420,85,134,'M589 550 L590 469 Q596 429 621 428 Q649 424 654 467 L654 556 Z');
  const streak=surface(135,13,(g,w,h)=>{
    const v=g.createLinearGradient(0,0,w,0);v.addColorStop(0,'#fffde4');v.addColorStop(1,'#fff5c000')
    g.fillStyle=v;g.beginPath();g.moveTo(0,6);g.lineTo(w,1);g.lineTo(w,12);g.fill()
  })
  const n=62,seed=Array.from({length:n},(_,i)=>[rand(i+64),rand(i*211),rand(3*i)])
  return (f,a,lite)=>{
    const W=canvas.width,H=canvas.height,s=f.s,t=f.t
    c.clearRect(0,0,W,H)
    const v=clamp(.38*f.boost+.47*a.air+.25*a.storm+(f.speed-24)/43)*(1-a.look*.8)
    const bank=f.steer*.65+.24*sin(s*.03),wind=v+.34
    c.save();c.translate(.5*W,.445*H)
    for(let i=0;i<(lite?35:n);i++){
      const [b,k,j]=seed[i],p=(.023*s+j)%1
      const ang=TAU*b,rx=cos(ang),ry=sin(ang)
      const dist=.055+(p*p)*.65,x=rx*W*dist,y=ry*H*dist
      c.save();c.translate(x,y);c.rotate(Math.atan2(y,x))
      if(i%6===0&&s<1160){
        c.globalAlpha=.84*p;c.fillStyle=i%2?'#f9b54f':'#ede297';c.rotate(s*.07+i);c.scale(1,sin(i+s*.22))
        c.beginPath();c.ellipse(0,0,H*.012*p,H*.004*p,0,0,TAU);c.fill()
      }else{
        c.globalAlpha=(.175+.47*k)*p*wind
        c.drawImage(streak,0,0,H*(.004+.094*v)*p,H*(.001+k*.0018)*p)
      }
      c.restore()
    }
    c.restore()
    const crown=step(5336,5377,s)*step(5399,5383,s)
    if(crown>0){
      const gold=c.createRadialGradient(W*.5,H*.41,0,W*.5,H*.41,H*.72)
      gold.addColorStop(0,'#fffcdf02');gold.addColorStop(.55,'#ffec9341');gold.addColorStop(1,'#ffb230a2')
      c.globalAlpha=crown;c.fillStyle=gold;c.fillRect(0,0,W,H);c.globalAlpha=1
    }
    if(a.white+a.lightning>0){c.fillStyle='rgba(255,248,234,'+(.61*a.white+.45*a.lightning)+')';c.fillRect(0,0,W,H)}
    const launch=.57*f.jump*(1-a.air)+a.air
    const h=Math.min(H*.219,W*.218),w=h*7.693
    const r=1-launch*.76,shock=H*(.024*a.impact+.008*a.shake)
    const x=.5*W-.027*W*bank+.002*W*sin(t*7.7)*r
    const y=H+h*(.185-.27*launch+.135*a.duck+.13*a.over)+shock+H*.006*(sin(s*.64)+.65*cos(s*.92))*r
    c.save();c.translate(x,y)
    c.rotate(-.056*bank+.009*sin(t*10)*r+.019*a.shake-.05*a.air*cos(.054*s))
    const b=Math.min(h*.59,W*.102),j=.005*cos(t*15)
    c.save();c.translate(bank*.025*W,-1.07*h);c.rotate(-.12*bank)
    c.fillStyle='#191218';c.fillRect(-b*.43,b*.61,b*.86,b*1.27)
    c.drawImage(tire,-b*.5,-b*(.44+.26*launch+j),b,1.57*b);c.restore()
    // Grip and brake assembly, aligned to the steering axis.
    c.drawImage(bars,-w/2,-h,w,h)
    c.restore()
    if(a.storm>.01){c.fillStyle='rgba(14,27,45,'+a.storm*.145+')';c.fillRect(0,0,W,H)}
  }
}
