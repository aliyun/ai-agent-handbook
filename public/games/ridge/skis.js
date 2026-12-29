// Camera-space, upturned touring skis. Textures are baked once in memory.
function rng(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}
const clip = x => Math.max(0, Math.min(1, x));
const mix = (a, b, q) => a + q * (b - a);
const bell = x => Math.exp(-x*x);

function surface(T, side) {
  const w=240, h=1280, count=w*h, rand=rng(side===1?117:239);
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  // Longitudinal light reflected in the glossy red topsheet.
  const grad=ctx.createLinearGradient(0,0,w,0);
  const stops=[
    [0,'#dfebed'],[.009,'#a0b7c1'],[.016,'#212b35'],[.025,'#6b3025'],
    [.046,'#cb482f'],[.085,'#e8603e'],[.13,'#ce3c23'],[.24,'#bc351d'],
    [.37,'#c74126'],[.63,'#cf3b20'],[.88,'#ae2715'],[.938,'#a92d1a'],
    [.967,'#68241a'],[.98,'#282632'],[.99,'#bcc2c1'],[1,'#5a6e84']
  ];
  for(const [a,c] of stops)grad.addColorStop(a,c);
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  const line=(points,color,width)=>{
    ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  };
  // Old rubbed brass inlay. No typography, just a folded ridge and two thin rules.
  ctx.save();
  if(side===1){ctx.translate(w,0);ctx.scale(-1,1)}
  line([46,254,117,167,194,254,151,236,117,204,83,236,46,254],'#68241aa0',8);
  line([46,251,117,164,194,251,151,233,117,201,83,233,46,251],'#efba73ca',5);
  line([57,251,120,229,171,253],'#ffe6a39c',3);
  line([12,448,221,309,221,332,12,466],'#472629b3',4);
  line([12,457,221,320],'#e3a557df',4);
  line([29,440,29,h],'#341e21c0',3);
  line([207,360,207,h],'#421d19c0',3);
  ctx.restore();
  for(let k=0;k<640;k++){
    const x=rand()*w,y=rand()*h,r=rand();
    line([x,y,x+(rand()-.5)*6,y+r*r*104],rand()>.45?'#fff2d939':'#2a293424',.35+rand());
  }
  for(let k=0;k<143;k++){
    const x=rand()*w,y=rand()*h;
    line([x,y,x+rand()*19-9.5,y+rand()*30-5],'#ffecdf73',rand()*2);
  }
  // Multi-scale granular powder with coherent clumps, tiny ice specks and
  // wind-burnished scuffs. Relief is used for both shading and mesh heights.
  const heights=new Float32Array(count);
  const addLayer=(step,weight)=>{
    const nx=2+Math.ceil(w/step);
    const g=new Float32Array(nx*(2+Math.ceil(h/step)));
    for(let i=0;i<g.length;i++)g[i]=(rand()-.5)*weight;
    for(let y=0,p=0;y<h;y++){
      let j=Math.floor(y/step),b=y/step-j;b=b*b*(3-2*b);
      for(let x=0;x<w;x++,p++){
        let i=Math.floor(x/step),a=x/step-i;a=a*a*(3-2*a);
        const k=j*nx+i;
        heights[p]+=mix(mix(g[k],g[k+1],a),mix(g[k+nx],g[k+nx+1],a),b);
      }
    }
  };
  for(const [step,weight] of [[91,.54],[43,.59],[17,.41],[8,.38],[4,.31],[2,.24]])addLayer(step,weight);
  const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;
  for(let y=0,p=0;y<h;y++){
    const v=y/h,axis=.54+side*.14*Math.sin(v*18)+.13*Math.cos(v*31);
    for(let x=0;x<w;x++,p++){
      const u=x/w,d=Math.abs(u-.5);
      const bank=.61*bell((v-.532)/.157)*(.51+.56*bell((u-axis)/.29))+.26*bell((d-.44)/.103);
      const salt=rand();
      const cover=heights[p]+bank-.58+(.5-rand())*.18;
      const polish=bell((v-.187)/.09)*.17+.13*bell((v-.63)/.17);
      let delta=(rand()-.52)*36+heights[p]*31+polish*95;
      if(salt<.013)delta+=47;
      if(salt>.984)delta-=51;
      data[4*p]+=delta*.88;data[4*p+1]+=delta;data[4*p+2]+=delta*1.09;
      heights[p]=Math.max(0,cover)+(rand()<.009?.08+rand()*.09:0);
    }
  }
  for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
    const z=heights[p];
    const dx=heights[x?p-1:p]-heights[x<w-1?p+1:p];
    const dy=heights[y?p-w:p]-heights[y<h-1?p+w:p];
    const lit=clip(.72-dx*1.92-dy*.91+.36*(rand()-.5));
    const a=clip(z*10),occlusion=x>5&&y>2?clip(heights[p-5-2*w]*3-z*4):0;
    const value=clip(lit-.18*occlusion+.12*z);
    const shadow=1-.45*occlusion;
    const i=p*4;
    data[i]=mix(data[i]*shadow,114+value*154,a);
    data[i+1]=mix(data[i+1]*shadow,136+value*127,a);
    data[i+2]=mix(data[i+2]*shadow,166+value*95,a);
  }
  ctx.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return {map,relief:(u,v)=>heights[Math.round(v*(h-1))*w+Math.round(u*(w-1))]};
}

function buildSki(T,side){
  const {map,relief}=surface(T,side);
  const vertices=[],uv=[],rgb=[],index=[];
  const nr=86,nc=23;
  function add(x,y,z,u,v,c){
    vertices.push(x,y,z);uv.push(u,1-v);rgb.push(c,c,c)
  }
  // Bevel, broad shovel, steel running edge, camber and a rounded rocker.
  for(let k=0;k<=nr;k++){
    const v=Math.pow(k/nr,1.42),s=.88*v;
    const cap=s<.075?Math.sqrt(Math.max(.0001,1-(1-s/.075)**2)):1;
    const width=cap*(.061+.013*bell((v-.17)/.29));
    const rocker=.096*Math.pow(Math.max(0,1-s/.26),2.7);
    const z=s-.88;
    add(-width,rocker-.015,z,.015,v,.19);
    for(let j=0;j<=nc;j++){
      const u=j/nc,lift=relief(u,v);
      const edge=Math.pow(Math.abs(2*u-1),12);
      const y=rocker+.003*(1-edge)+.009*lift;
      const shine=.82+.12*Math.sin(v*8)+.42*edge*(1-u);
      add(width*(2*u-1),y,z,u,v,shine)
    }
    add(width,rocker-.015,z,.984,v,.22);
    if(k>0)for(let j=0;j<nc+2;j++){
      const a=(k-1)*(nc+3)+j,b=a+nc+3;
      index.push(a,b,b+1, a,b+1,a+1)
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geom.setIndex(index);
  const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthTest:false,
    depthWrite:false,fog:false,side:T.DoubleSide,toneMapped:false});
  mat.forceSinglePass=true;
  const ski=new T.Mesh(geom,mat);ski.renderOrder=904;
  ski.frustumCulled=false;
  return ski;
}

function powder(T,root){
  const n=264,r=rng(976),draw=new T.BufferGeometry();
  const p=new Float32Array(n*3),aux=new Float32Array(n*3),vel=new Float32Array(n*3);
  const age=new Float32Array(n),span=new Float32Array(n);
  const attr=(name,data)=>draw.setAttribute(name,new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
  attr('position',p);attr('powder',aux);
  const mat=new T.ShaderMaterial({
    toneMapped:false,transparent:true,depthWrite:false,depthTest:false,fog:false,
    uniforms:{vp:{value:720}},
    vertexShader:`
      attribute vec3 powder;
      uniform float vp;
      varying vec2 drift;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(powder.x*vp/max(.12,-eye.z),1.,118.);
        drift=powder.yz;
        if(drift.x<=0.)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      varying vec2 drift;
      void main(){
        vec2 q=2.*gl_PointCoord-1.;
        float a=max(0.,1.-dot(q,q));
        gl_FragColor=vec4(vec3(.84,.91,1.),drift.x*mix(a,a*a*a,drift.y));
        #include <colorspace_fragment>
      }`
  });
  const spray=new T.Points(draw,mat);spray.frustumCulled=false;spray.renderOrder=906;
  const size=new T.Vector2();
  spray.onBeforeRender=renderer=>{mat.uniforms.vp.value=renderer.getDrawingBufferSize(size).y};
  root.add(spray);
  let next=0,budget=0;
  return function sprayUpdate(dt,skis,steer,speed,air,impact){
    budget+=dt*((1-air)*(68+375*Math.abs(steer))*speed+impact*1230);
    while(budget>=1){
      budget--;
      const i=next,j=i*3;next=(next+1)%n;
      const side=r()<(.5+.36*steer)?-1:1;
      const ski=skis[side<0?0:1];
      const fwd=.39+r()*.23,cloud=r()<.27;
      p[j]=ski.position.x+side*(.058+.027*r())-fwd*Math.sin(ski.rotation.y);
      p[j+1]=ski.position.y+.006+side*.06*Math.sin(ski.rotation.z);
      p[j+2]=ski.position.z-fwd;
      vel[j]=side*(.36+r()*1.46+Math.abs(steer)*.77);
      vel[j+1]=.4+r()*(.76+1.3*Math.abs(steer)+1.75*impact);
      vel[j+2]=1.7+speed*1.6+r();
      aux[j]=cloud?.036+r()*.057:.00085+r()**2*.004;
      aux[j+2]=cloud?1:0;
      span[i]=age[i]=.097+r()*.122;
    }
    for(let i=0,j=0;i<n;i++,j+=3){
      if(age[i]<=0)continue;
      age[i]-=dt;
      p[j]+=vel[j]*dt;
      p[j+1]+=vel[j+1]*dt;
      p[j+2]+=vel[j+2]*dt;
      vel[j+1]-=7.2*dt;
      const f=clip(age[i]/span[i]);
      aux[j+1]=(aux[j+2]===1?.19:.94)*Math.min(1,6*(1-f))*f*clip((-p[j+2]-.18)*4);
    }
    draw.attributes.position.needsUpdate=draw.attributes.powder.needsUpdate=true;
  };
}

export function makeSkis(T,camera){
  const root=new T.Group();root.renderOrder=900;
  const skis=[buildSki(T,-1),buildSki(T,1)];
  root.add(...skis);camera.add(root);
  const dust=powder(T,root);
  let edge=0,load=0;
  function update({t=0,dt=.016,steer=0,tuck=0,air=0,speed=0,impact=0}={}){
    dt=Math.max(0,Math.min(.06,dt));
    const tan=Math.tan(camera.fov*Math.PI/360);
    edge=mix(edge,steer,1-Math.exp(-13*dt));
    load=mix(load,tuck,1-Math.exp(-11*dt));
    const chop=speed*(1-air);
    for(let i=0;i<2;i++){
      const s=i?1:-1,ski=skis[i];
      const bob=Math.sin(13*t+.37*s)+.51*Math.sin(27*t+s)+.36*Math.sin(47*t+2*s);
      const press=s*edge;
      const rise=.035*load+.063*impact+.008*chop*bob+.012*press;
      const width=.118+.012*air+.003*Math.sin(3*t+s)*speed-.008*load;
      ski.position.set(s*width+.017*edge,(-.753+rise)*tan,-.4-.04*press-.005*chop*bob);
      ski.rotation.set(
        .008*chop*bob+air*(.067+.047*Math.sin(2.8*t+s))-.03*impact,
        .015*s-.123*edge+.006*chop*Math.sin(11*t+s)-s*.043*air,
        -.31*edge+.013*bob*chop+.069*air*Math.sin(t*3+s),'YXZ'
      );
    }
    dust(dt,skis,edge,speed,air,impact);
  }
  update();
  return update;
}
