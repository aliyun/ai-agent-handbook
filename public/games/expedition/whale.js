// City of the Sky Whale. All surfaces are sampled from the expedition's own
// art. Road stations, lights, flags, wind and seals are projected in depth.
export function create(canvas, images, medal, lite) {
  const c = canvas.getContext('2d',{alpha:false});
  const TAU = Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=x=>Math.min(1,Math.max(0,x));
  const ramp=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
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
  const flag=cut(1,960,172,244,172,'M961 184 L984 175 L1005 178 L976 184 Q1019 197 1043 222 L1069 231 L1116 227 L1137 230 L1109 230 L1074 238 L1061 237 Q1111 254 1121 271 L1145 276 L1177 278 L1161 282 L1129 280 L1146 296 L1164 317 L1203 345 L1172 329 L1149 312 L1135 295 L1108 285 L1067 257 L1036 256 L1027 262 L1007 267 L982 258 L980 228 L972 201 Z');
  const timber=surface(194,44,g=>{
    for(let x=0;x<194;x++)g.drawImage(images[1],285+x*.5,392-x*.203,1,22,x,0,1,44)
  });
  const stone=surface(154,167,g=>{
    for(let x=0;x<154;x++)g.drawImage(images[3],898+x*.418,316+x*.076,1,74+x*.036,x,0,1,167)
  });
  const woodPost=surface(69,135,g=>{
    for(let y=0;y<135;y++)g.drawImage(images[1],390-y*.107,317+y*.34,20,1,0,y,69,1)
  });
  const grass=surface(275,147,g=>{
    const fade=g.createRadialGradient(137,74,4,137,74,125);
    fade.addColorStop(0,'#fff');fade.addColorStop(.48,'#fff');fade.addColorStop(1,'#fff0');
    g.drawImage(images[0],298,357,216,66,0,0,275,147);
    g.globalCompositeOperation='destination-in';g.scale(1,.56);g.translate(0,56);g.fillStyle=fade;g.fillRect(0,-56,275,263)
  });
  function rail(tex,a,b,dist,stone,quality){
    const dx=b.x-a.x,dy=b.y-a.y,n=stone?Math.min(22,Math.max(1,Math.ceil(Math.abs(dx)*quality/15))):1;
    if(Math.abs(dx)<.01||Math.min(a.x,b.x)>canvas.width*1.08||Math.max(a.x,b.x)<-.08*canvas.width)return;
    c.save();
    if(stone&&Math.abs(dx)>22){
      c.beginPath();c.moveTo(a.x,a.y-a.r*.04);c.lineTo(b.x,b.y-b.r*.04);
      c.lineTo(b.x,b.y+b.r*.282);c.lineTo(a.x,a.y+a.r*.282);c.closePath();c.clip();
    }
    c.translate(a.x,a.y);c.transform(dx/tex.width,dy/tex.width,0,1,0,0);
    const sw=tex.width/n;
    for(let j=0;j<n;j++){
      const m=(j+.5)/n;
      const hh=(b.r*m+a.r*(1-m))*dist;
      c.drawImage(tex,j*sw,0,sw,tex.height,j*sw,-hh*(stone?.07:.43),sw+.8,hh)
    }
    c.restore()
  }
  const lantern=cut(3,512,278,44,72,'M520 347 L521 341 L518 333 L515 311 L520 304 L528 299 L531 288 L535 288 L536 298 L546 303 L551 310 L549 333 L546 341 L545 347 Z');
  const leaf=cut(0,865,347,21,21,'M866 352 L874 355 L874 348 L879 354 L881 351 L880 357 L885 357 L880 361 L880 366 L874 363 L869 367 L870 360 L866 358 L869 356 Z');
  const rock=surface(203,93,g=>{
    g.save();g.translate(-352,-276);g.clip(new Path2D('M355 359 L373 323 L388 318 L390 297 L407 284 L430 289 L440 277 L462 302 L475 307 L497 310 L520 305 L547 318 L540 353 L448 350 L390 364 Z'));g.drawImage(images[0],0,0);g.restore();
    const mask=g.createRadialGradient(101,29,14,101,29,98);mask.addColorStop(0,'#fff');mask.addColorStop(.55,'#ffffffdb');mask.addColorStop(1,'#fff0');
    g.globalCompositeOperation='destination-in';g.scale(1,.73);g.fillStyle=mask;g.fillRect(0,0,203,130)
  });
  const plume=surface(224,160,g=>{
    const fade=g.createRadialGradient(112,80,2,112,80,79);
    fade.addColorStop(0,'#fff');fade.addColorStop(.5,'#ffffffba');fade.addColorStop(1,'#fff0');
    g.drawImage(images[2],324,392,222,128,0,0,224,160);
    g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,224,160)
  });
  const glow=surface(192,192,g=>{
    const grad=g.createRadialGradient(96,96,0,96,96,96);
    grad.addColorStop(0,'#fff7ce');grad.addColorStop(.21,'#ffd172af');
    grad.addColorStop(.46,'#fea74742');grad.addColorStop(1,'#ff741600');
    g.fillStyle=grad;g.fillRect(0,0,192,192)
  });
  // Unproject each material into a repeating flat swatch. Its near and far
  // edges overlap so that the same plank never pops into place.
  function floor(n,top,bottom,ax,bx,az,bz){
    const photo=images[n],height=bottom-top;
    return function paint(u,delta,left,y,width,hh){
      function texture(v){
        const l=ax+(az-ax)*v,r=bx+(bz-bx)*v;
        const th=Math.max(.82,delta*height*.81);
        c.drawImage(photo,l,top+Math.max(0,v*height-th),r-l,th,left,y,width,hh)
      }
      texture(.19+.81*u);
      if(u>.80) {
        const a=c.globalAlpha;c.globalAlpha=a*(u-.8)*5;
        texture(.19*(u-.8)*5);c.globalAlpha=a
      }
    }
  }
  const mats=[floor(0,317,480,483,769,230,995), floor(1,307,417,501,759,419,826),null,floor(3,341,457,758,879,373,923)];
  function stroke(x,y,x2,y2,w,col){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function edge(points,k,inner,outer,paint){
    c.fillStyle=paint;c.beginPath();
    for(let i=0;i<points.length;i++){const a=points[i];c.lineTo(a.x+k*outer*a.r,a.y)}
    for(let i=points.length-1;i>=0;i--){const a=points[i];c.lineTo(a.x+k*inner*a.r,a.y)}
    c.fill()
  }
  function spot(x,y,r,intensity=1){
    const old=c.globalAlpha;c.globalAlpha*=intensity;
    c.drawImage(glow,x-r,y-r,r*2,r*2);c.globalAlpha=old
  }
  function draw(f){
    const {width:w,height:h}=canvas;
    if(!w||!h)return;
    const {t,x=0,action=0,shake=0,jump=0,pace=.55,steer=0}=f;
    const quality=Math.min(lite?.65:1,Math.max(.36,f.detail??1));
    const s=Math.min(3,f.stage??Math.floor(t/45)),elapsed=t-45*s,u=elapsed/45;
    const M=w/2,unit=Math.min(h,w*.93);

    const travel=Number.isFinite(f.s)?f.s/14.4:t
    const rocks=sin(t*10.6)*.52+sin(t*17.2)*.24;
    const pitch=sin(t*.73)*.004+sin(t*.43)*.007 + (.0008+shake*.003)*rocks + .012*jump;
    const horizon=h*([.443,.488,.656,.517][s]+pitch);
    const bend=[.065,.058,.097,.047][s]*sin(.563*t+.4)+(.015*sin(.27*t));
    const pathX=M+unit*(bend+[0,0,.065,.088][s]-.014*steer);
    const focus=.455, r0=unit*[1.16,.92,.85,1.02][s];
    const jumpH=jump*.061*h;
    function project(z) {
      const p=focus/Math.max(.14,focus+z);
      const r=r0*p,curve=bend*.69*sin(z*.76)*ramp(0,.66,z);
      const y=horizon+((.81*h-horizon)+jumpH)*p+(.009*h*sin(z*.92+t*.92))*ramp(0,.78,z);
      return {x:M+(pathX-M)*(1-p)+curve*unit-x*.588*r, y, p,r,z}
    }
    c.save();
    c.fillStyle=['#7c6160','#615262','#97756e','#4c3839'][s];c.fillRect(0,0,w,h);
    // The whale's eye comes into view before the approach to the lanterns.
    const skyScale=Math.max(w/1200,h/[487,401,605,494][s])*(1.02+[.115,.14,.24,.12][s]*u);
    const skyCX=[630,622,w<h?495+u*66:568+u*142,780][s], skyCY=[226,219,350,276][s];
    let ox=pathX-skyCX*skyScale-x*unit*.011;
    ox=Math.min(-w*.04,Math.max(ox,w*1.04-1254*skyScale));
    const oy=Math.min(-h*.05,horizon-skyCY*skyScale-.013*h*sin(t*.55));
    const cutY=[462,405,458,453][s];
    const baseY=oy+cutY*skyScale;
    c.drawImage(images[s],0,0,1254,cutY,ox,oy,1254*skyScale,cutY*skyScale);
    if(baseY<h*1.15) {
      const g=c.createLinearGradient(0,baseY-112,0,baseY+h*.26);
      g.addColorStop(0,'rgba(100,75,78,0)');g.addColorStop(.31,['#856560','#69515a','#bc9280','#543b36'][s]);g.addColorStop(1,'#382b34');
      c.fillStyle=g;c.fillRect(-w*.1,baseY-112,w*1.2,h);
    }
    if(s===2){
      const v=mod(t*.103,1);
      for(let i=0;i<3;i++){
        const p=mod(v+i/3,1),r=(.29+.36*p)*h;
        const cx=M+sin(t*.23+i*2.8)*unit*.34-x*r*.27;
        c.globalAlpha=.75*sin(p*Math.PI);
        c.drawImage(plume,cx-r*1.5,h*(.58+.46*p)-r*.53,r*3,r*1.12)
      }
      c.globalAlpha=1;
    }
    if(s!==3){
      const n=Math.round((s===2?13:4)*quality)+1;
      for(let i=0;i<n;i++){
        const p=mod(t*.24+rand(822+i),1),r=(.13+p*.48)*h;
        const cx=M+(rand(90+i)-.5)*w*(1.74+p*.9)-x*r*.43;
        const cy=(s===2?.60:.58)*h+p*.44*h+sin(t*.5+i)*.041*h;if(cx+r<0||cx-r>w) continue;
        c.globalAlpha=sin(p*Math.PI)*(s===2?.87:.31);
        c.drawImage(plume,cx-r,cy-r*.57,r*2,r*1.14)
      }
      c.globalAlpha=1
    }
    if(s===1) {
      const flash=Math.pow(Math.max(0,sin(t*1.42)*sin(t*.225)),12);
      if(flash>.005){c.fillStyle='rgba(255,221,166,'+(flash*.28)+')';c.fillRect(-w,-h,w*3,h*3)}
    }
    const floorTex=mats[s];
    const lanes=[.84,1,1,1][s];
    const start=-.39;
    if(floorTex){
      // Work in inverse depth. The same projected stations are used every
      // frame, so small camera motions no longer cause strip sampling jumps.
      const tile=[.704,.781,.85,.862][s],N=quality>.82?80:quality>.65?67:quality>.5?58:50;
      const span=.81*h-horizon+jumpH;
      const first=focus/(4.65+focus);
      const count=Math.ceil((1.007*h-horizon)/span*N);
      let back=project(4.65);
      const railProfile=[];
      for(let i=1;i<=count;i++){
        const p=first+i/N,z=focus*(1/p-1),a=project(z);
        const dz=back.z-z,tx=mod(-(travel+z)/tile,1);
        c.globalAlpha=ramp(4.65,1.52,z);
        const dw=2*a.r*lanes;
        floorTex(tx,dz/tile,a.x-dw*.5,back.y-.65,dw,Math.max(1,a.y-back.y+1.2));
        if(s===1&&(i%4===0||i===count))railProfile.push(a);
        back=a;
      }
      c.globalAlpha=1;
      if(s===1)for(const k of [-1,1]){
        edge(railProfile,k,.921,1.045,'#432a20');
        edge(railProfile,k,.915,.946,'#94613f')
      }
    }
    // World-space roadside. Keep the mast bases locked to the same
    // stations as the surface so that steering causes real parallax.
    for(let k=1;k>=-1;k-=2){
      const interval=[.227,.365,.34,.39][s];
      const t0=Math.floor((travel+4.17)/interval);
      let prev=null;
      for(let j=t0;j>t0-5/interval;j--){
        let z=j*interval-travel;
        if(z<start)break;
        const a=project(z),r=a.r,bx=a.x+k*r*[.74,.99,.73,.97][s],by=a.y;
        const alpha=ramp(4.12,1.3,z);if(alpha<.02)continue;
        c.globalAlpha=alpha;
        if(s===0){
          if((k===-1&&bx+r*.85<0)||(k===1&&bx-r*.45>w))continue;
          const size=r*(.25+.26*rand(j*k));
          if(rand(33+j*k)>.61)c.drawImage(rock,bx-size*.55-k*.085*r,by-size*.36,size,size*.44);
          c.drawImage(grass,bx-r*.31,by-r*.18,r*.58,r*.285);
          if(z<1.1&&quality>.68){
            const len=.102*r;
            c.beginPath();
            for(let b=0;b<7;b++){
              const n=rand(j*31+b),tx=bx+(n-.32)*k*.35*r;
              const l=(.43+.62*rand(j*28+b+.33))*len;
              c.moveTo(tx,by);c.lineTo(tx+(.56+.19*sin(t*2.1+j+b))*l,by-l)
            }
            c.strokeStyle='#d2a856ab';c.lineWidth=Math.max(.46,.0012*r);c.stroke()
          }
        }
        if(s===1||s===3){
          const height=s===1?.24:.28,top=by-r*height;
          const point={x:bx,y:top,r};
          if(prev)rail(s===1?timber:stone,prev,point,s===1?.071:.344,s===3,quality);
          prev=point;
          if(bx+r*.32<0||bx-r*.32>w)continue;
          const bw=.053*r;
          if(s===1)c.drawImage(woodPost,bx-bw,top-bw,bw*2.1,by-top+bw*1.45);
          else c.drawImage(images[3],967,333,20,70,bx-bw,top-bw,bw*2.1,by-top+bw*1.45);
          if(s===3&&j%2===0){
            c.drawImage(lantern,bx-r*.119,top-.42*r,r*.235,.39*r);
            spot(bx,top-.205*r,r*.34,.73)
          }
        }
        if(s===2){
          const sy=by+sin(t*2.6+j*.5)*r*.03;
          spot(bx,sy,r*.061,.93);
          if(prev)stroke(prev.x,prev.y,bx,sy,r*.003,'#ffdc9399');
          prev={x:bx,y:sy};
        }
        if((s===0||s===1)&&(j+(k===1?0:2))%5===0){
          const top=by-1.04*r;
          stroke(bx,by,bx,top,.026*r,'#2d1d1c');
          stroke(bx,by,bx,by-r*.139,.042*r,'#4f3626');
          stroke(bx-.008*r,by,bx-.008*r,top,.005*r,'#cf985a');
          c.drawImage(flag,bx-r*.013,top+r*.034,r*(.68+.087*sin(t*4+j)),r*.54)
        }
      }
    }
    c.globalAlpha=1;
    // Blue-silver air gates remain centered on their physical approach line.
    for(let i=f.targets.length-1;i>=0;i--){
      const target=f.targets[i],z=target.t-t;
      if(z>5.75||z<-.27)continue;
      const picked=target.hit===true;
      const pop=picked?ramp(0,.27,-z):0;
      const p=project(picked?0:z),cx=p.x+.588*p.r*target.x;
      const cy=p.y-p.p*h*(.145+.008*sin(t*2.5+i))-pop*.052*h;
      const r=unit*(.014+.076*p.p/(.78+.22*p.p))*(1-pop*.48);
      const a=picked?1-pop:ramp(5.75,4.28,z)*ramp(-.225,-.045,z);
      c.globalAlpha=a;
      const gl=c.createRadialGradient(cx,cy,r*.35,cx,cy,r*1.94);
      gl.addColorStop(0,'#e0ffffc4');gl.addColorStop(.43,'#93dfff77');gl.addColorStop(1,'#4ca3ff00');
      c.fillStyle=gl;c.fillRect(cx-2*r,cy-2*r,4*r,4*r);
      const rx=r*(.925+.075*cos(t*2.45+i));
      c.drawImage(medal,cx-rx,cy-r,2*rx,2*r);
      for(let j=0;j<3;j++){
        const phase=t*2+j*TAU/3;
        c.beginPath();c.arc(cx,cy,r*1.08,phase,phase+.86);c.strokeStyle='#e2f7ff';c.lineWidth=Math.max(1,r*.022);c.stroke();
      }
      if(picked) {
        c.strokeStyle='#dcfaff';c.lineWidth=1.5;c.beginPath();
        c.arc(cx,cy,r+pop*unit*.13,0,TAU);c.stroke()
      } else if(s!==2) {
        c.fillStyle='#33252e65';c.beginPath();c.ellipse(cx,p.y,r*.9,r*.132,0,0,TAU);c.fill();
      }
      c.globalAlpha=1
    }
    const count=8+Math.floor(quality*15);
    for(let i=0;i<count;i++) {
      const k=mod(rand(i)+travel*(.208+rand(i+1)*.21),1);
      const a=rand(63+i)*TAU;
      const r=(.04+k*k)*h,px=M+r*cos(a)*1.44-x*r*.25;
      const py=horizon+r*sin(a)+sin(i+t*1.92)*r*.147;
      const size=(3+rand(i+.51)*.036*r);
      c.globalAlpha=ramp(.02,.32,k)*ramp(1,.86,k);
      c.drawImage(leaf,px-size*.5,py-size*.5,size,Math.max(2,size*Math.abs(cos(t*3+i))));
    }
    c.globalAlpha=1;
    if(pace>.54||jump>.1) {
      const count=Math.floor(quality*15);
      c.beginPath();for(let i=0;i<count;i++){
        const p=mod(rand(73+i)+travel*.88,1),angle=TAU*rand(i+34);
        const px=cos(angle)*w*.66,py=sin(angle)*h*.68;
        const k=.53+p*.46;
        c.moveTo(M+px*k,h*.5+py*k);const trail=k+.092*sin(p*Math.PI);
        c.lineTo(M+px*trail,h*.5+py*trail)
      }
      c.strokeStyle='rgba(255,231,191,'+(.079*pace+.104*jump)+')';c.lineWidth=1.34;c.stroke()
    }
    c.restore();
    // Bars, brake cables and wheel are separate layers attached to the rider.
    const size=Math.min(w*(w<h?1.3:1.12),h*2.16),bw=size/1254;
    c.save();c.translate(M+steer*unit*.018+sin(t*5)*unit*.003*pace,h-Math.min(.053*h,bw*34)+bw*(rocks*1.86+action*3-jump*9));
    // Only the handlebars roll. Rotating the whole view would resample
    // every texture slice and make fine rail details shimmer.
    const lean=.044*steer+sin(t*5)*.003*pace+shake*sin(t*14)*.009;
    if(quality>.58||Math.abs(lean)>.008)c.rotate(lean);
    c.scale(bw,bw);
    c.save();c.translate(steer*13,0);if(quality>.58)c.rotate(steer*.047);
    c.drawImage(tire,-42,-104-jump*27,85,151);
    c.restore();
    c.strokeStyle='#1e1415';c.lineWidth=5;c.beginPath();
    c.moveTo(-237,-18);c.quadraticCurveTo(-32,-106,19,15);
    c.moveTo(256,-17);c.quadraticCurveTo(102,-89,8,-8);c.stroke();
    const stem=c.createLinearGradient(-41,0,35,0);
    stem.addColorStop(0,'#0a0707');stem.addColorStop(.12,'#393132');stem.addColorStop(.28,'#201920');
    stem.addColorStop(.73,'#110f15');stem.addColorStop(.9,'#393132');stem.addColorStop(1,'#0a0707');
    c.fillStyle=stem;c.fillRect(-42,27,79,190);
    c.drawImage(bars,-627,-99);
    c.restore();
    if(s>0&&elapsed<.54){
      c.fillStyle='rgba(255,232,190,'+(.5*ramp(.54,0,elapsed))+')';c.fillRect(0,0,w,h)
    }
    if(elapsed>44.44&&s!==3){
      c.fillStyle='rgba(255,232,190,'+(.5*ramp(44.44,45,elapsed))+')';c.fillRect(0,0,w,h)
    }
  }
  return {draw,dispose(){for(const image of [bars,tire,flag,timber,stone,woodPost,grass,lantern,leaf,rock,plume,glow])image.close?.()}}
}
