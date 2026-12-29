// The quarry, sanctuary and sun court. Each landmark is a single instanced
// geometry. The reliefs share the stone UV scale, including their metal inlay.
export function temples(T, stone, bronze) {
  const {sin, cos, PI} = Math, TAU = 2*PI;
  const sandstone = 0xffefde, chalk = 0xfff9f3, worn = 0xc4aca2, seam = 0x664739;
  const bronzeDark = 0x976535, bronzeMid = 0xe4943e, lapis = 0x406979, red = 0xb74b28;
  const gold = 0xffc260, blue = 0x6aa5ac, black = 0x392a25, ivory = 0xffffff;
  const shades = new Map();
  let pos, col, tex, ix, yaw=0, pitch=0, pc=0;
  function init() {
    pos=[]; col=[]; tex=[]; ix=[]; yaw=pitch=pc=0;
  }
  function done() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    return geo;
  }
  // The local XY plane follows the batter of a temple wall. +Z is outward.
  function transform(x,y,z) {
    z += (y-pc)*pitch;
    return [cos(yaw)*x + sin(yaw)*z, y, cos(yaw)*z - sin(yaw)*x];
  }
  function vertex(p,c,k=1,uv) {
    let clr = shades.get(c);
    if(!clr) {
      clr = new T.Color(c);
      if(c===gold) clr.multiplyScalar(2.35);
      if(c===bronzeMid || c===blue) clr.multiplyScalar(1.32);
      if(c===ivory) clr.multiplyScalar(1.52);
      shades.set(c,clr);
    }
    const [x,y,z]=p;
    pos.push(...transform(x,y,z));
    col.push(clr.r*k,clr.g*k,clr.b*k);
    tex.push(...(uv || [x*.194 + z*.047, y*.194+z*.059]));
  }
  function face(a,b,c,d,color,low=1,high=low) {
    const i = pos.length/3;
    vertex(a,color,low); vertex(b,color,low); vertex(c,color,high);
    ix.push(i,i+1,i+2);
    if(d) { vertex(d,color,high); ix.push(i,i+2,i+3); }
  }
  function panel(x,y,w,h,z,c,a=1,b=a) {
    face([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,a,b);
  }
  function blade(x,y,dx,dy,width,z,c,a=1,b=a) {
    const k = width*.5/Math.hypot(dx,dy);
    const i=dy*k,j=-dx*k;
    face([x+i,y+j,z],[x+dx+i,y+dy+j,z],[x+dx-i,y+dy-j,z],[x-i,y-j,z],c,a,b);
  }
  function disc(x,y,z,rx,ry,c,n=12,raise=.035) {
    const start=pos.length/3;
    vertex([x,y,z+raise],c,1.25);
    for(let i=0;i<n;i++){
      const t=TAU*i/n;
      vertex([x+rx*cos(t),y+ry*sin(t),z],c,.79+.18*sin(t));
      ix.push(start,start+i+1,start+1+(i+1)%n);
    }
  }
  // [height, x radius, color of this band, lower AO, upper AO,
  //  z radius, center x, center z]. Square courses use half-extents.
  function form(n,rows,cap=true,smooth=false,flute=0) {
    const square=n===4, step=TAU/n, scale=square?Math.SQRT2:1;
    const rim=(r,j)=>{
      const a=(j+(square?.5:0))*step, d=scale*(j%2?1-flute:1);
      return [(r[6]||0)+r[1]*d*sin(a),r[0],(r[7]||0)+(r[5]??r[1])*d*cos(a)];
    };
    let u=0;
    for(let r=0;r<rows.length-1;r++){
      const l=rows[r],h=rows[r+1],start=pos.length/3;
      const height=l[0], dh=h[0]-height;
      const span=square?8*l[1]:(l[1]+(l[5]??l[1]))*PI;
      u += .61;
      for(let j=0;j<n;j++) {
        const ao=square?1:1+.028*sin(19.3*j+5*r);
        const m=pos.length/3;
        const k=l[3]??1, f=l[4]??k;
        const emit = i=>{
          const s=(u+span*i/n)*.194;
          vertex(rim(l,i),l[2],k*ao,[s,.194*height]);
          vertex(rim(h,i),l[2],f*ao,[s,.194*(height+(dh||Math.abs(l[1]-h[1])))]);
        };
        if(!smooth||j===0)emit(j);
        if(!smooth||j<n-1)emit(j+1);
        const a=smooth?start+j*2:m, b=smooth?start+((j+1)%n)*2:m+2;
        ix.push(a,b,b+1,a,b+1,a+1);
      }
    }
    if(cap) {
      const row=rows[rows.length-1], i=pos.length/3;
      for(let j=0;j<n;j++) {
        const p=rim(row,j);
        vertex(p,row[2]??rows[rows.length-2][2],row[3]??1,[p[0]*.178,p[2]*.178]);
      }
      for(let j=1;j<n-1;j++)ix.push(i,i+j,i+j+1);
    }
  }
  function allSides(f) {
    for(let i=0;i<4;i++){ yaw=i*PI*.5;f(i); } yaw=0;
  }
  function column() {
    init();
    form(4,[[0,2.24,worn,.36,.89],[.66,2.24,chalk],[.81,2.08,sandstone]]);
    form(16,[
      [.81,1.94,sandstone,.49,1],[1.12,1.89,worn],[1.19,1.56,bronzeDark],[1.36,1.56,gold],
      [1.44,1.66,red],[1.93,1.64,bronzeMid],[2.04,1.59,sandstone,.53,1],
      [4.92,1.47,worn,.76],[4.96,1.468,sandstone,.94,1],[8.15,1.35,worn,.8],
      [8.2,1.348,sandstone,1,.65],[9.53,1.295,bronzeDark,.73],[9.61,1.37,bronzeMid],
      [9.78,1.37,lapis],[9.82,1.29,lapis],[10.48,1.29,gold],[10.53,1.39,bronzeMid],
      [10.73,1.39,worn,.72],[10.78,1.28,sandstone,.59,.87],[11.32,1.37,blue,.8],
      [12.06,1.68,lapis],[12.59,2.03,bronzeMid],[12.68,2.17,gold],[12.85,2.17,worn],
      [12.98,1.93,sandstone,.43,.93],[13.23,1.93]
    ]);
    form(4,[[13.23,1.68,red],[13.43,1.68,chalk,.7,1],[13.52,1.85,sandstone],[14,1.85]]);
    for(let i=0;i<16;i++){
      yaw=i*TAU/16;
      const c=i%2?bronzeMid:gold;
      const a=[0,10.96,1.35], b=[.315,12.52,1.923], d=[-.315,12.52,1.923];
      const v=[0,12.52,2.044];
      face(a,b,v,null,c,.49,1); face(a,v,d,null,c,.68,.92);
      panel(0,9.87,.088,.56,1.308,gold);
      face([-.29,2.09,1.526],[.29,2.09,1.526],[0,3.47,1.545],null,i%2?lapis:red,.56,.86);
      face([-.20,2.13,1.563],[.20,2.13,1.563],[0,3.01,1.582],null,bronzeMid,.85);
    }
    allSides(()=>{
      pc=4.8; pitch=-.038;
      panel(0,3.57,.53,5.41,1.49,bronzeDark);
      panel(0,3.65,.39,5.25,1.518,worn,.55,1);
      for(let i=0;i<6;i++){
        const y=3.82+i*.82;
        panel(0,y,.32,.06,1.532,gold);
        blade(-.13,y+.38,.26,.19,.09,1.53,ivory);
        panel(.04,y+.1,.07,.48,1.54,bronzeMid);
      }
    });
    return done();
  }
  function obelisk() {
    init();
    form(4,[
      [0,2.55,worn,.35,.83],[.86,2.55,sandstone],[1.09,2.34,worn,.54,.85],[1.36,2.33,bronzeDark],
      [1.46,2.18,sandstone,.64,.88],[3.1,2.10,seam],[3.19,2.13,chalk],[3.52,2.28,bronzeMid],
      [3.67,2.28,worn],[3.84,1.78,lapis,.43,1],[4.56,1.78,gold],[4.72,1.78,sandstone,.63,1.07],
      [20.98,1.06,red],[21.23,1.06,lapis],[21.47,1.06,gold,.63,1.34],[24,.026,ivory]
    ]);
    pc=4.72;pitch=-.72/16.26;
    allSides(()=>{
      panel(0,5.49,1.29,14.9,1.79,worn,.71,.89);
      panel(0,5.59,1.12,14.7,1.805,seam,.77,1.07);
      for(let s of [-1,1]) {
        panel(.718*s,5.45,.068,14.98,1.812,bronzeMid);
        panel(.943*s,5.12,.06,15.6,1.801,worn);
        panel(.524*s,5.65,.036,14.62,1.827,gold);
      }
      disc(0,19.65,1.843,.417,.422,gold);
      for(let i=0;i<9;i++){
        const y=5.78+i*1.472;
        panel(0,y,.885,.058,1.84,bronzeMid);
        const c=i%3===2?gold:chalk;
        if(i%3===0){
          disc(0,y+.968,1.848,.277,.312,c,10);
          disc(0,y+.968,1.899,.16,.176,seam,9);
          panel(0,y+.094,.15,.65,1.852,c);
          panel(0,y+.556,.83,.126,1.863,c);
        } else if(i%3===1){
          for(const s of [-1,1]){
            blade(.37*s,y+1.23,-.37*s,-.32,.135,1.837,c);
            blade(.39*s,y+.853,-.39*s,-.305,.136,1.857,c);
            panel(.295*s,y+.13,.095,.363,1.842,c);
          }
          panel(0,y+.115,.102,1.18,1.863,c);
        }else{
          blade(-.31,y+.19,.418,.948,.155,1.84,c);
          blade(-.005,y+.69,.421,-.30,.162,1.856,c);
          disc(.068,y+1.107,1.866,.186,.162,c,8);
          panel(.203,y+.988,.227,.096,1.86,c);
          panel(0,y+.136,.801,.084,1.853,c);
        }
      }
    });
    return done();
  }
  // Gilded winged-sun relief over the shrine.
  function horizon(y,z){
    for(const k of [-1,1]){
      const h=y+.13;
      blade(k*.3,h,k*4.2,1.06,.65,z,lapis,.5,.86);
      blade(k*.55,h+.46,k*4.2,.99,.14,z+.036,gold);
      for(let i=0;i<12;i++){
        const f=i/11;
        const x=(.76+f*3.58)*k,b=h+f*.882;
        blade(x,b,(.83+f*.54)*k,-1.35+.86*f,.27,z+.063,i%3===0?bronzeMid:blue,.63,1);
        blade(x,b+.264,k*.351,.084,.17,z+.091,gold);
      }
    }
    disc(0,y,z+.1,1.42,1.42,bronzeDark,18,.16);
    disc(0,y,z+.21,1.31,1.31,gold,18,.093);
    disc(0,y,z+.306,1.13,1.13,red,18,.18);
  }
  function pylon() {
    init();
    form(4,[
      [0,7.5,worn,.36,.76,4],[1.49,7.5,sandstone,.61,1,4],[1.82,7.2,worn,.73,1,3.85],
      [2,7.1,sandstone,.65,1,3.66],[16.9,6.04,bronzeDark,1,1,2.6],[17.12,6.12,bronzeMid,.6,.9,2.68],
      [17.32,6.12,worn,.7,.4,2.68],[17.43,6.03,sandstone,.38,.79,2.59],[18.03,6.18,red,.75,.83,2.74],
      [18.87,6.74,lapis,.75,1,3.3],[19.25,7.14,gold,.86,.95,3.7],[19.48,7.18,chalk,.6,1,3.74],[20,7.18,sandstone,1,1,3.74]
    ]);
    allSides(i=>{
      const long=!(i%2), z=long?3.688:7.128, half=long?6.04:2.60;
      pc=2;pitch=-1.06/14.9;
      panel(0,2.6,half*2,.21,z,bronzeDark);
      panel(0,2.91,half*2,.105,z,red);
      panel(0,16.07,half*2,.125,z,bronzeMid);
      panel(0,16.23,half*2,.55,z,lapis,.96,.54);
      const n=long?21:9;
      for(let j=0;j<n;j++){
        const x=(2*(j+.5)/n-1)*half;
        panel(x,16.275,.23,.433,z+.012,j%2?bronzeMid:sandstone);
      }
      for(let k of [-1,1]){
        const offset=long?4.68:1.995;
        const high=long?12.55:15.57;
        panel(k*offset,3.63,.71,high-3.63,z,seam,.38,.77);
        panel(k*offset,3.78,.408,high-3.78,z+.04,lapis,.76,.55);
        for(let j=0;j<(long?8:11);j++){
          const y=3.91+j*1.05;
          panel(k*offset,y,.31,.558,z+.064,j%3?bronzeMid:blue);
          panel(k*offset,y+.639,.365,.062,z+.066,gold);
        }
        panel(k*(half-.322),3.06,.19,12.95,z+.026,worn);
      }
      if(long) {
        horizon(14.32,z+.07);
        panel(0,2.08,6.29,10.4,z+.022,seam,.64,.84);
        panel(0,2.125,5.95,10.08,z+.062,chalk,.66,1.12);
        panel(0,2.16,4.82,9.53,z+.087,bronzeDark,.89,.52);
        panel(0,2.2,4.37,9.08,z+.105,black,.68,.125);
        panel(0,2.47,3.785,7.88,z+.126,seam,.98,.07);
        panel(0,2.47,.051,7.86,z+.173,black,.54,.11);
        panel(0,10.59,4.38,.634,z+.155,lapis);
        for(let k of [-1,1]) {
          const x=2.68*k;
          panel(x,2.2,.176,9.59,z+.182,bronzeMid);
          for(let j=0;j<4;j++)panel(k*(.533+j*.422),2.66,.072,7.12,z+.153,bronzeDark,.46,.04);
        }
        form(4,[[11.46,3.05,chalk,.4,1,.35,0,z+.26],[12.08,3.48,red,1,1,.62,0,z+.53],[12.31,3.48,chalk,1,1,.62,0,z+.53]]);
      } else {
        panel(0,3.52,2.41,12.1,z+.02,worn);
        panel(0,3.82,2.02,11.54,z+.04,seam,.85,.74);
        for(let j=0;j<3;j++){
          disc(0,5.63+3.85*j,z+.093,.77,.77,bronzeMid);
          disc(0,5.63+3.85*j,z+.15,.51,.51,lapis,10);
          panel(0,4.17+3.85*j,.12,.93,z+.126,sandstone);
          panel(0,6.18+3.85*j,.12,.93,z+.126,sandstone);
        }
      }
      pc=18.03;pitch=.56/.84;
      for(let j=0;j<n;j++){
        const x=(2*(j+.5)/n-1)*half;
        panel(x,18.055,.235,.8,long?2.79:6.23,j%3===1?blue:bronzeMid);
      }
      pitch=pc=0;
    });
    return done();
  }
  function arcade(x,y,z,w) {
    const h=3.41, r=w*.36, v=y+h, b=r*1.21;
    panel(x,y,r*2,h,z,black,.65,.06);
    panel(x,y+.08,r*1.65,h-.085,z+.026,bronzeMid,.78,.04);
    panel(x,y+.07,.149,h,z+.069,seam,.63,.23);
    for(let i=0;i<5;i++){
      const end=(j,d)=>[x+d*cos(PI*j/5),v+d*1.24*sin(PI*j/5),z+.052];
      const a=end(i,r), d=end(i+1,r);
      face([x,v,z],a,d,null,black,.15,.21);
      face(a,end(i,b),end(i+1,b),d,i===2?chalk:sandstone,.62,1.09);
    }
    for(const s of [-1,1]){
      panel(x+s*(r+b)*.5,y,b-r,h,z+.043,chalk,.64,.84);
      panel(x+s*(r+b)*.5,v-.185,b-r+.19,.29,z+.077,bronzeMid,.74);
    }
  }
  function palace() {
    init();
    form(4,[
      [0,9,worn,.34,.73],[1.54,9,sandstone],[1.95,8.54,red],[2.16,8.54,sandstone,.65,.83],
      [7.94,8.54,worn,.45,.58],[8.55,8.99,chalk],[8.9,8.99,bronzeMid],[9,8.84,worn],
      [9.18,8.2,sandstone,.61,.85],[14.86,8.2,worn,.36,.74],[15.24,8.73,lapis],
      [15.85,8.73,bronzeMid],[16.09,8.84,sandstone],[16.35,8.84]
    ]);
    allSides(i=>{
      const limit=i%2?1:1.5;
      for(let j=-limit;j<=limit;j++){
        const d=i%2?4.69:3.98;
        arcade(d*j,2.22,8.568,4);
        arcade((d-.11)*j,9.26,8.226,3.69);
      }
      for(let j=-3;j<=3;j++)panel(j*2.18,15.29,.87,.51,8.769,j%2?bronzeMid:blue);
    });
    for(let x of [-6.88,6.88]) for(let z of [-6.88,6.88]){
      form(4,[
        [16.33,1.17,sandstone,.68,1],[17.8,1.17,lapis,.53],[18.1,1.36,gold],[18.33,1.37,bronzeDark,.7,1],
        [19.15,1.085,bronzeMid],[19.89,.16,gold],[20.98,.069,gold]
      ].map(r=>[...r.slice(0,3),r[3],r[4],r[1],x,z]));
    }
    form(12,[
      [16.35,5.84,blue,.55,1],[17.79,5.84,bronzeMid],
      [18.22,6.04,gold,.55,.9],[18.5,5.72,lapis,.78,1],
      [20.08,5.44,blue,.74,1],[21.53,4.6,blue],[22.86,3.23,bronzeMid],[23.78,1.679,gold],
      [24.14,.49,gold],[25.37,.063]
    ]);
    for(let i=0;i<12;i++){
      yaw=i*TAU/12;
      for(let [a,b,c,d] of [[18.43,5.782,20.08,5.49],[20.08,5.49,21.53,4.65],[21.53,4.65,22.86,3.28],[22.86,3.28,23.78,1.719]]){
        face([-.073,a,b],[.073,a,b],[.068,c,d],[-.068,c,d],gold,.56,1);
      }
    }
    return done();
  }
  function guard() {
    init();
    // Ceremonial causeway plinth; the rear slab supports the feather fan.
    form(4,[
      [0,5.71,worn,.43,.88,4.38],[1.2,5.68,sandstone,.73,1,4.38],[1.58,5.29,seam,.56,.82,4.03],
      [1.83,5.29,sandstone,.6,.91,4.03],[2.69,5.22,bronzeDark,.77,1,4],[2.88,5.48,chalk,.63,1,4.19],
      [3.38,5.51,sandstone,1,1,4.19],[3.54,5.29,sandstone,1,1,4.02]
    ]);
    for(let j=-12;j<=12;j++){
      panel(j*.393,1.915,.233,.68,4.064,j%2?lapis:bronzeDark);
      panel(j*.393,2.07,.111,.389,4.088,j%2?bronzeMid:sandstone);
    }
    form(4,[[3.54,2.46,worn,.41,.93,.89,0,-2.33],[19.23,1.67,worn,1,1,.82,0,-2.33],[24.41,1.62,worn,1,1,.77,0,-2.33]]);
    for(let s of [-1,1]){
      // Swept wings rise above the shoulders in stepped, overlapping vanes.
      for(let j=0;j<9;j++){
        const f=j/8,h=12.5+f*13.46;
        form(4,[
          [8.4+9.1*f,.51,worn,.54,.97,.53,s*(1.74+f*2.47),-2.02],
          [h-2.34,.58,sandstone,.79,.99,.51,s*(3.32+f*2.16),-2.23],
          [h-.295,.444,bronzeMid,1,1,.39,s*(4.86+f*.93),-2.3],
          [h,.276,chalk,1,1,.31,s*(5.12+f*.79),-2.32]
        ]);
        blade(s*(3.32+f*2.16),h-2.34,s*(1.54-f*1.23),2.04,.244,-1.685,j%2?bronzeDark:lapis,.64,.76);
      }
      const foot=s===1?1.16:-.82, x=s*1.38;
      function member(rings,n=10,smooth=true) {
        form(n,rings.map(([y,r,d,cx,z,c,a,b])=>[y,r,c,a,b,d,s*cx,z]),true,smooth);
      }
      member([
        [3.55,1.04,1.83,1.4,foot+.65,worn,.43,.89],[3.92,1.01,1.8,1.4,foot+.65,sandstone,.85,1],
        [4.22,.99,1.58,1.38,foot+.52,sandstone,.84,.96],[4.78,.668,.77,1.38,foot,worn,.62,.95],
        [5.09,.728,.8,1.38,foot,bronzeMid],[5.65,.73,.81,1.38,foot,gold],[5.745,.745,.82,1.38,foot,sandstone,.53,.94],
        [7.81,.93,1.03,1.37,foot*.78-.208,sandstone],[8.69,.924,1.03,1.36,foot*.74-.12,worn,.83,.7],
        [9.65,.874,.986,1.35,foot*.68+.15,sandstone],[10.31,.936,1.191,1.34,foot*.62+.183,sandstone,.96,.77],
        [12.96,1.25,1.35,1.31,foot*.38,worn,.57,.38],[14.62,1.18,1.46,1.277,0]
      ]);
      for(let i=-2;i<=2;i++){
        const z=foot+2.21-.81*(i/3)**2;
        member([[3.56,.191,.51,1.39+i*.377,z,worn,.59,.94],[3.934,.183,.49,1.39+i*.377,z,chalk,.74,1],[4.081,.144,.305,1.39+i*.377,z]],6);
      }
      // Upper arm, armlet, wrist cuff and clenched fist.
      member([
        [13.27,.406,.545,3.37,1.1,sandstone,.5,.88],[13.59,.667,.803,3.39,1.15,sandstone,.8,.98],
        [14.47,.74,.881,3.411,1.14,worn],[14.89,.624,.72,3.444,1.08,gold],
        [15.06,.719,.821,3.45,1.013,lapis],[15.84,.749,.883,3.479,.804,bronzeMid],[16.02,.745,.889,3.48,.786,sandstone,.6,.93],
        [17.53,.853,.938,3.547,.17,worn,.8,.74],[18.26,.867,1.06,3.508,.065,sandstone,.82,.99],
        [19.48,.94,1.184,3.456,.135,gold],[19.63,.985,1.201,3.44,.13,lapis],
        [20.11,1.014,1.251,3.38,.115,bronzeMid],[20.26,1.025,1.248,3.343,.091,sandstone,.66,1],
        [21.21,1.099,1.32,3.127,.047,sandstone],[21.825,.899,1.124,2.904,0,chalk],
        [22.1,.56,.726,2.768,-.045]
      ]);
      member([[13.98,.288,.456,3.071,1.575,worn,.56,1],[14.45,.334,.508,3.093,1.576,sandstone],[14.701,.226,.33,3.211,1.485]],7);
      for(let i=0;i<4;i++)panel(x*2.48,13.685+.21*i,.754,.046,1.99,seam);
    }
    // Shendyt skirt and pleated gilt apron.
    form(16,[
      [11.84,3.11,bronzeDark,.47,.92,2.23],[12.18,3.116,chalk,.62,.97,2.23],
      [14.95,2.78,red,.79,.65,1.926],[15.075,2.84,bronzeMid,1,1,1.99],[15.26,2.85,lapis,1,1,2],
      [15.86,2.75,gold,1,1,1.969],[16.01,2.73,seam,.74,1,1.967]
    ]);
    for(let i=-7;i<=7;i++){
      const a=i*PI/13, r=.037;
      face([3.159*sin(a-r),12.23,2.28*cos(a-r)],[3.159*sin(a+r),12.23,2.28*cos(a+r)],
        [2.822*sin(a+r),14.92,1.96*cos(a+r)],[2.822*sin(a-r),14.92,1.96*cos(a-r)],worn,.86,.59);
    }
    form(4,[[11.45,1.1,bronzeMid,.77,1,.297,0,2.225],[11.91,1.06,lapis,.74,1,.301,0,2.181],
      [15.52,.537,gold,1,1,.315,0,1.951],[15.93,.517,gold,1,1,.31,0,1.917]]);
    for(let i=0;i<9;i++)panel(0,12.09+i*.335,1.83-i*.107,.094,2.524-i*.022,i%3?blue:gold);
    disc(0,15.51,2.333,.67,.668,bronzeMid,14,.19);
    disc(0,15.51,2.5,.447,.443,red);
    form(16,[
      [15.91,2.554,sandstone,.58,.89,1.76],[17.436,2.518,sandstone,.87,.97,1.69],[18.83,2.848,sandstone,1,.81,1.831],
      [19.48,3.06,sandstone,.77,1,1.997],[20.14,3.346,sandstone,.92,1,2.142],[21.266,3.521,sandstone,.92,.68,1.899],
      [21.94,2.84,worn,.72,.58,1.696],[22.63,1.61,seam,.73,.39,1.415],[23.399,1.58,sandstone,1,1,1.42]
    ],true,true);
    // Broad collar in nested stone, faience and gold.
    const collar = [[18.67,2.93,1.949,bronzeMid],[18.9,2.985,2.018,lapis],[19.59,3.22,2.214,gold],
      [19.78,3.281,2.276,red],[20.051,3.42,2.331,gold],[20.244,3.535,2.346,blue],
      [20.712,3.533,2.284,bronzeMid],[20.945,3.51,2.19,lapis],[21.385,3.46,2.08,gold],[21.68,3.29,1.99]];
    for(let i=-9;i<9;i++) {
      const p=(r,j)=>{
        const a=j*PI/18;
        return [r[1]*sin(a),r[0]+(1-cos(a))*(22.034-r[0]),r[2]*cos(a)];
      };
      for(let j=0;j<collar.length-1;j++){
        const l=collar[j],h=collar[j+1];
        face(p(l,i),p(l,i+1),p(h,i+1),p(h,i),j===1&&i%2?bronzeDark:l[3],.71,1);
      }
    }
    // Falcon head, striped royal headdress and projecting hooked beak.
    form(16,[
      [21.74,2.049,lapis,.37,.83,1.53,0,-.62],[23.18,2.405,blue,.71,.85,1.97,0,-.598],
      [24.76,2.628,lapis,.84,.94,2.031,0,-.525],[25.61,2.361,bronzeMid,1,1,1.97,0,-.42],
      [26.427,1.881,lapis,.91,.76,1.571,0,-.52],[26.887,.887,bronzeDark,1,1,1.16,0,-.56]
    ]);
    form(16,[
      [22.24,1.184,worn,.53,.69,1.283,0,.574],[22.819,1.617,sandstone,.66,.97,1.477,0,.623],
      [23.929,1.938,sandstone,.92,.69,1.616,0,.676],[24.773,1.957,sandstone,.93,1.064,1.64,0,.612],
      [25.721,1.722,chalk,.91,.98,1.407,0,.474],[26.32,1.124,bronzeMid,.89,.74,1.013,0,.394],
      [26.56,.521,bronzeDark,1,1,.61,0,.444]
    ],true,true);
    for(const k of [-1,1]){
      form(6,[[20.19,.796,bronzeMid,.5,.91,.632,2.179*k,.914],[20.522,.795,lapis,.84,1,.635,2.187*k,.896],
        [22.831,.586,blue,.87,1,.795,2.052*k,.84],[24.79,.681,lapis,1,1,1.068,1.941*k,.339],[25.54,.549,gold,1,1,.777,1.773*k,.239]]);
      for(let i=0;i<7;i++)panel(k*(2.172-i*.021),20.8+i*.406,1.074-i*.035,.121,1.582,bronzeMid);
      yaw=k*.863;
      const x=-.524*k;
      disc(x,24.432,2.405,.757,.51,black,14,.121);
      disc(x-.072*k,24.448,2.531,.311,.283,bronzeMid,12,.088);
      disc(x-.091*k,24.466,2.638,.183,.224,black,10,.04);
      disc(x-.149*k,24.531,2.68,.059,.064,ivory,7);
      blade(x-.934*k,24.558,1.857*k,.559,.235,2.603,bronzeMid);
      blade(x-.917*k,24.643,1.856*k,.566,.128,2.605,gold);
      blade(x+.344*k,24.14,.39*k,-.775,.219,2.424,black);
      yaw=0;
    }
    form(12,[
      [22.529,.127,bronzeDark,.39,.76,.171,0,3.536],[23.162,.429,bronzeMid,.52,.84,.527,0,3.26],
      [23.54,.868,bronzeDark,.77,.61,1.046,0,2.76],[23.647,.874,gold,.72,.94,1.096,0,2.736],
      [24.077,1.063,bronzeMid,.96,1.17,.971,0,2.553],[24.512,.743,gold,.86,.99,.734,0,2.29],
      [24.867,.316,bronzeMid,1,1,.34,0,2.188]
    ],true,true);
    // Crown. A shallow double convex disc, with the rim visible in profile.
    const R=2.896, mid=29.104;
    for(let j=0;j<32;j++){
      const rim=(n,r,z)=>[r*cos(TAU*n/32),mid+r*sin(TAU*n/32),z];
      face(rim(j,R,-.63),rim(j+1,R,-.63),rim(j+1,R,.094),rim(j,R,.094),bronzeMid,.56,.94);
      face([0,mid,-.866],rim(j+1,R,-.63),rim(j,R,-.63),null,bronzeDark);
    }
    disc(0,mid,.094,R,R,gold,32,.182);
    disc(0,mid,.201,R-.246,R-.246,red,32,.401);
    form(8,[[26.064,.816,bronzeDark,.64,.98,.977,0,-.19],[26.739,.986,gold,1,1,.787,0,-.21],[27.103,1.987,gold,1,1,.573,0,-.303]]);
    return done();
  }
  return {column:column(),obelisk:obelisk(),pylon:pylon(),palace:palace(),guard:guard()};
}
