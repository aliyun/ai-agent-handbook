// The Rising River • whitewater, reversed gravity and a glassy lake.
// All moving cues share the camera's perspective and player lane coordinate.
export function create(canvas,images,medal,lite){
  const g=canvas.getContext('2d'), {sin,cos,PI,min,max,abs,pow}=Math, TAU=PI*2;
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
  // Prepare a clean environment plate. Water beneath the camera will be projected separately.
  const scenes=images.map((img,i)=>sheet(1254,621,c=>{
    c.drawImage(img,0,0);
    const mask=[405,377,349,345][i];
    // Blend adjacent water into the silhouette of the original paddler. Read once
    // when building the plate, never during play. All assets are bundled locally.
    const frame=c.getImageData(0,0,1254,621), out=frame.data, src=new Uint8ClampedArray(out);
    for(let y=mask-44;y<621;y++){
      const half=35+Math.max(0,y-mask)*1.14;
      const edge=curve((y-mask+44)/38);
      const wet=curve((y-413)/32);
      const sy=y<=443?y:443-Math.floor(30*(1-Math.cos((y-443)*.074)));
      for(let x=0;x<1254;x++){
        const cover=curve((half+67-abs(x-604))/67)*edge;
        const v=max(cover,wet);
        if(v===0)continue;
        const i=4*(x+y*1254);
        const j=4*(Math.floor(346+(x-604)*.59)+sy*1254);
        const k=4*(Math.floor(900+(x-604)*.53)+sy*1254);
        const q=curve((x-463)/290);
        for(let d=0;d<3;d++){
          const p=src[j+d]*(1-q)+src[k+d]*q;
          out[i+d]=out[i+d]*(1-v)+p*v;
        }
      }
    }
    c.putImageData(frame,0,0);
    // Water absorption is static in camera space; tint each plate once.
    const tint=c.createLinearGradient(0,[385,350,330,285][i],0,585);
    tint.addColorStop(0,'rgba(31,86,86,0)');
    tint.addColorStop(.5,i===3?'rgba(35,76,60,.10)':'rgba(27,108,99,.39)');
    tint.addColorStop(1,i===3?'#244039':'#205f55');
    c.fillStyle=tint;c.fillRect(0,270,1254,351);
  }));
  // Whitewater patches become small, overlapping textured crests in the wave field.
  function patch(i,x,y,w,h,opacity=1){
    return sheet(w,h,(c)=>{
      c.drawImage(images[i],x,y,w,h,0,0,w,h);
      c.globalCompositeOperation='destination-in';c.scale(w,h);
      const v=c.createRadialGradient(.5,.5,.10,.5,.5,.5);
      v.addColorStop(0,'rgba(0,0,0,'+opacity+')');v.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=v;c.fillRect(0,0,1,1);
    });
  }
  const foam=[
    patch(1,180,325,264,121),patch(0,90,350,285,116),patch(1,732,378,305,139),
    patch(2,804,390,150,193),patch(1,269,400,152,100)
  ];
  const calm=[patch(3,722,248,349,109),patch(3,20,256,328,169),patch(3,274,324,176,151)];
  // Six precomposited ribbons, projected from the same travelled distance as
  // the pickups. No offscreen render pass or bitmap allocations during play.
  const ribbons=Array.from({length:6},(_,n)=>sheet(720,116,c=>{
    const tiles=n>=4?calm:foam;
    for(let j=0;j<9;j++){
      const id=n*23+j, h=93+rnd(id)*25;
      c.globalAlpha=.7;
      c.drawImage(tiles[Math.floor(rnd(id*3+13)*tiles.length)],j*88-101,55-h*.5+8*sin(id),222,h);
    }
    c.globalAlpha=1;
    const fade=c.createLinearGradient(0,0,0,116);
    fade.addColorStop(0,'#0000');fade.addColorStop(.3,'#000d');fade.addColorStop(.7,'#000b');fade.addColorStop(1,'#0000');
    c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,720,116);
  }));
  const leaf=cut(3,1058,369,194,49,c=>{
    c.moveTo(1064,386);c.quadraticCurveTo(1100,374,1156,384);
    c.lineTo(1161,379);c.lineTo(1167,382);c.lineTo(1166,374);
    c.lineTo(1178,381);c.lineTo(1184,371);c.lineTo(1188,380);c.lineTo(1201,375);c.lineTo(1199,385);
    c.quadraticCurveTo(1233,385,1242,398);c.quadraticCurveTo(1201,414,1150,398);c.quadraticCurveTo(1091,400,1064,386);
  });
  // Individual drifting leaves are projected from the canopy into the current.
  const petal=cut(0,974,122,115,42,c=>{
    c.moveTo(987,137); c.bezierCurveTo(1010,124,1044,126,1086,159);
    c.bezierCurveTo(1050,146,1013,133,987,137);
  });
  const orb=sheet(128,128,c=>{
    const v=c.createRadialGradient(64,64,0,64,64,64);
    v.addColorStop(0,'#fff');v.addColorStop(.12,'#befbea');v.addColorStop(.42,'#5affcf68');v.addColorStop(1,'#76fbd400');
    c.fillStyle=v;c.fillRect(0,0,128,128);
  });
  const drop=sheet(76,76,c=>{
    c.beginPath();c.arc(38,38,35,0,TAU);c.clip();
    c.globalAlpha=.57;c.drawImage(images[1],241,38,56,56,2,2,72,72);
    c.globalAlpha=1;c.strokeStyle='#faffffba';c.lineWidth=2;c.stroke();
    c.fillStyle='white';c.beginPath();c.ellipse(24,16,7,3,-.67,0,TAU);c.fill();
  });
  const plume=sheet(250,225,c=>{
    for(let n=0;n<385;n++){
      const q=rnd(n+48), a=q*PI*.68-PI*.8,z=rnd(n*3+8);
      c.fillStyle='rgba(251,254,255,'+(rnd(n*7)*.83)+')';
      c.beginPath();c.ellipse(90+cos(a)*z*150,214+sin(a)*z*203,.3+rnd(n*4)*1.2,(1.4-z)*3,a+PI/2,0,TAU);c.fill();
    }
  });
  // A single front-lit medallion with a baked halo. Use mip levels to preserve
  // the relief when the projected coin is small on the horizon.
  const seals=[sheet(640,640,c=>{
    c.globalAlpha=.8;c.drawImage(orb,0,0,640,640);
    c.globalAlpha=.9;c.drawImage(orb,100,474,440,130);
    c.globalAlpha=1;c.drawImage(medal,160,160,320,320);
  })];
  for(const n of [320,160,80])seals.push(sheet(n,n,c=>c.drawImage(seals[seals.length-1],0,0,n,n)));
  const flakes=Array.from({length:lite?71:171},(_,i)=>({x:rnd(i)*2-1,y:rnd(i+90),z:rnd(i*.2+7),r:rnd(i*5),k:i%5}));
  let count,detail,jump,width,half,base,amplitude,stage,t,sway,turn,flow=0,lastT=0,tilt;
  const horizon=[438,393,416,307];
  function vista(i,weight){
    const C=scenes[i];
    // A slow, unidirectional push per chapter with ample horizontal overscan.
    const travel=curve((t-i*45)/46);
    const s=max(1.244,(width+191)/1254)*(1+travel*.103);
    const y=i===2?-16-travel*15:min(-28,horizon[i]-([403,369,341,251][i])*s);
    const x=half-627*s+sway;
    g.globalAlpha=weight;
    g.drawImage(C,-x/s,0,width/s,621,0,y,width,max(621*s,735-y));g.globalAlpha=1;
  }
  // Textured undulating river. The surface moves in depth with the paddler;
  // foam is advected by a different current and breaks up over the crest lines.
  function water(f){
    const quiet=stage===3;
    const from=base-12,height=733-from;
    const drift=quiet?flow*.49:flow*.85;
    // Separate foam fronts. Extrude into depth, not screen space; neighbouring
    // crests keep their identity when one slips underneath the bow.
    for(let i=6;i>=0;i--){
      const d=(i+1-fract(drift))/7;
      const n=i+Math.floor(drift),z=1/(.56+3.72*d);
      const at=from+(z-.20)*height+z*(quiet?3:7)*sin(n+t*1.8);
      const w=width*(1.05+.33*z),h=(quiet?90:145)*z;
      if(at-h*.5>=720)continue;
      const cx=half-z*f.x*96+turn*(1-d)*.72+sin(n*3.5)*24*z;
      g.globalAlpha=(quiet?.37:.86)*curve((1-d)*4)*min(1,z*1.86);
      g.drawImage(ribbons[quiet?4+n%2:n%4],cx-w*.5,at-h*.5,w,h);
    }
    g.globalAlpha=1;
    // Rippling crests with a narrow specular edge.
    for(let j=0;j<2;j++){
      g.beginPath();
      for(let i=j;i<count;i+=2){
        const p=flakes[i],d=fract(p.y-drift*.14),s=1/(.57+d*4.3);
        const x=half+width*s*p.x*1.24+turn*d*.5-f.x*s*128;
        if(x< -28||x>width+28)continue;
        const y=from+height*(s-.15)*.89+sin(d*11+t*2+p.r*5)*4;
        if(y>727)continue;
        const len=s*(quiet?36:28)*p.r;
        g.moveTo(x,y);g.quadraticCurveTo(x+len*.35,y-s*2,x+len,y+p.x*len*(quiet?.09:.27));
      }
      g.lineWidth=1+j*.6;g.strokeStyle=j?'#ffffff75':'#a4e3cd5e';g.stroke();
    }
    if(quiet){
      for(let i=0;i<7;i++){
        const v=fract(i/7-flow*.041),s=1/(.4+3*v);
        const x=half+(i%2?1:-1)*s*(width*.45+82*rnd(i))-f.x*155*s;
        const y=base+258*s-58;
        g.globalAlpha=curve(1-v);
        g.drawImage(leaf,x-115*s,y-29*s,230*s,58*s);
      }
      g.globalAlpha=1;
    }
  }
  function spray(f,front){
    const quiet=stage===3;
    for(let i=0;i<count;i++){
      const p=flakes[i],cycle=fract(p.z+t*(quiet?.093:.29)+flow*.034),z=1-cycle;
      if((z<.21)!==front)continue;
      if(quiet&&i%4)continue;
      const s=1/(.47+z*4);
      const xx=half+(p.x*(width*.65+138)-f.x*144)*s+turn*z*.64;
      let y=base+(110+p.y*113)*s;
      const rise=stage===2?cycle**2*(p.r*750+261):((p.r>.84?550:232)*cycle*(1-cycle)*3);
      y-=quiet?(230+p.r*180)*cycle:rise;
      const r=s*(p.r>.84?4+p.k*1.5:1.25+p.y*2.1);
      if(xx<-20||xx>width+20||y<-20||y>760)continue;
      g.globalAlpha=sin(PI*cycle)*(quiet?.5:.90);
      if(p.r>.84||stage===2)g.drawImage(drop,xx-r,y-r,r*2,r*2);
      else {g.fillStyle='#eafffa';g.beginPath();g.ellipse(xx,y,r*.55,r,.5,0,TAU);g.fill()}
    }
    g.globalAlpha=1;
  }
  function canopy(f){
    if(stage===3)return;
    for(let j=0;j<(lite?3:7*detail);j++){
      const p=flakes[j],v=fract(p.z+flow*.067),s=1/(1.7-v*1.49);
      const x=half+(p.x*(width*.6+70)-f.x*107)*s+sin(t*1.88+j)*53;
      const y=stage===2?base+40-v*670+p.y*205:90+p.y*219+v*267+cos(t*2.1+j)*40;
      const r=s*(16+p.r*20);
      if(x<-r||x>width+r||y<-r||y>720+r)continue;
      g.save();g.globalAlpha=.93*curve(v*5)*curve((1-v)*5);
      g.translate(x,y);g.rotate(t*1.36+j*5);
      g.scale(1,cos(t*3.6+j));g.drawImage(petal,-r,-r*.4,r*2,r*.8);g.restore();
    }
  }
  function aim(f){
    const range=max(132,min(width*.355,416));
    for(let i=f.targets.length-1;i>=0;i--){
      const a=f.targets[i],u=a.t-t;
      if(u>4.6||u<-.39)continue;
      const scale=1/(1+max(0,u)*.65);
      const hit=a.hit===true;
      const exit=curve(-u/(hit?.33:.39));
      const alpha=curve((4.6-u)*1.2)*(1-exit);
      if(alpha<.025)continue;
      const x=half+(a.x-f.x)*range*scale+turn*min(1,max(0,u)*.15);
      const r=(width<620?57:73)*pow(scale,.83)*(1+(hit?-.32:.14)*exit);
      const y=base*.46+25+(378-base*.46-25)*scale-.61*r+sin(2.3*t)*3+(hit?-62:96)*exit;
      const h=r*2, w=h*(.94+.06*cos(1.67*t));
      const px=r*canvas.height/360;
      g.globalAlpha=alpha;
      g.drawImage(seals[px>160?0:px>80?1:px>40?2:3],x-w,y-h,w*2,h*2);
      const p=fract(t*.92);
      g.strokeStyle='#b4ffe5';g.lineWidth=1.8;g.globalAlpha=alpha*(1-p)*.79;
      g.beginPath();g.ellipse(x,y+h*.69,w*(.28+p*.56),h*(.04+p*.10),0,0,TAU);g.stroke();
      g.globalAlpha=1;
    }
  }
  function boat(f){
    const shift=f.side*f.action;
    const bob=amplitude*(sin(t*4.13)*5+2*sin(t*7.14));
    const scale=width<680?.88:1;
    const tip=424+(stage===3?24*curve((t-135)/1.35):0)+bob-f.action*4-jump*41;
    g.save();g.translate(half,tip);g.scale(scale,1);
    for(const side of [-1,1]){
      for(let j=0;j<4;j+=lite?2:1){
        const p=fract(t*1.37+j*.25);
        g.strokeStyle='rgba(239,255,255,'+(.32*(1-p))+')';g.lineWidth=1.35;
        g.beginPath();g.moveTo(side*(53+70*p),60+60*p);
        g.quadraticCurveTo(side*(116+98*p),192,side*(517+120*p),340+41*p);g.stroke();
      }
    }
    g.rotate(tilt*1.35+sin(t*1.67)*.012+shift*.016);
    g.scale(1.27,1.76+.19*jump);
    g.drawImage(deck,-209,-5);g.restore();
    if(!lite&&jump<.90&&(stage!==3||f.action>.03)){
      for(const side of [-1,1]){
        const x=half+side*min(490,width*.44),kick=side===f.side?f.action:0;
        const v=.5+.5*cos(t*8.46+side);
        if(kick<.1&&detail<.74)continue;
        g.save();g.translate(x,808-kick*63-32*v);g.scale(side*(.85+.24*v+kick*.48),.89+kick*.57);
        g.globalAlpha=((stage===3?0:.24)+kick*.55)*(1-jump);g.drawImage(plume,-155,-227);g.restore();
      }
    }
    // Paddle entry follows actual strokes. Hands, shaft and bow have independent depth.
    const radius=max(width*.38,127),grip=max(.62,min(1.43,width/1130));
    const hand=max(112,width*.143);
    const a=sin(t*2.2)*.012+shift*.105-tilt*.72;
    g.save();g.translate(half,672+bob*.7-18*f.action-13*jump);g.rotate(a);
    g.drawImage(shaft,-radius-2,-29*grip,radius*2+4,58*grip);
    g.fillStyle='#19252b';
    for(const side of [-1,1]){
      g.save();g.translate(radius*side,0);g.scale(-side*hand/125,grip);
      g.beginPath();g.moveTo(-188,-12);g.lineTo(-36,1);
      g.quadraticCurveTo(26,79,-38,149);g.lineTo(-96,271);g.lineTo(-230,276);g.closePath();g.fill();
      g.drawImage(fist,-139,-105);g.restore();
    }
    g.restore();
  }
  function draw(f){
    if(!(canvas.width&&canvas.height))return;
    t=f.t;stage=f.stage;width=canvas.width*720/canvas.height;half=width/2;
    detail=Number.isFinite(f.detail)?f.detail:(lite?.6:1);count=Math.floor(flakes.length*(.1+detail*.31));jump=f.jump||0;
    const step=t-lastT;
    flow=Number.isFinite(f.s)?f.s*.322:flow+(step>=0&&step<.3?step*(2.15+1.14*f.pace):step*2.7);
    lastT=t;
    const blend=stage>0?curve((t-45*stage)/1.35):1;
    base=horizon[stage]*blend+horizon[max(0,stage-1)]*(1-blend);
    amplitude=stage===3?.18:.64;
    sway=sin(.36*t)*14+7*cos(.23*t)-f.x*58;
    turn=sin(.48*t)*17-f.steer*13;
    tilt=sin(1.51*t)*.008*amplitude-f.steer*.026-f.side*f.action*.01;
    g.save();
    const factor=canvas.height/720;
    g.setTransform(factor,0,0,factor,0,0);
    g.save();
    // Keep the horizon steady while the hull banks independently below it.
    g.translate(0,sin(t*3.3)*3*amplitude+jump*9);
    if(blend<1)vista(stage-1,1);
    vista(stage,blend);water(f);spray(f,false);canopy(f);aim(f);
    g.restore();boat(f);spray(f,true);

    g.restore();
  }
  return {draw};
}
