/* Moving sound field for the expedition. Short local foley samples augment
   procedural sources. The game owns the AudioContext and the mute control. */
(() => {
  'use strict';
  let ctx, noise, scene, idle;
  // Every frame uses listener-space metres. Left is -X, up is +Y and forward
  // is -Z. The camera stays at the origin; local sources follow the course.
  const audioRoot = typeof document==='object' && document.currentScript?.src;
  const samples = new Map();
  const desired = [[],['breath','whoosh','thunder'],['ice','whoosh'],['lava','whoosh','breath'],['river','thunder'],['breath','whale','whoosh','thunder']];
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const set=(p,v,t,k=.024)=>p.setTargetAtTime(v,t,k);
  // Join repeated requests on pause/resume. Procedural foley is always
  // available so a slow transfer can never delay control or queue a late shot.
  function prepare(ac,id){
    if(!audioRoot || typeof fetch!=='function')return;
    for(const name of desired[id]){
      if(samples.has(name))continue;
      samples.set(name,null);
      fetch(new URL('fx/'+name+'.mp3',audioRoot)).then(response=>{
        if(!response.ok)throw Error('No field sample');
        return response.arrayBuffer();
      }).then(bytes=>ac.decodeAudioData(bytes)).then(buffer=>{
        samples.set(name,buffer);
      }).catch(()=>{samples.delete(name)});
    }
  }
  // The listener always hears the dry signal. Two independent, dull early
  // returns open up in the mine, the glacier and the downtown canyon.
  function room(ac,out){
    const send=ac.createGain(),returns=ac.createGain();
    send.connect(out);returns.gain.value=.09;returns.connect(out);
    if(ac.createDelay)for(const side of [-1,1]){
      const tap=ac.createDelay(.13),damp=ac.createBiquadFilter();
      tap.delayTime.value=side<0?.039:.084;
      damp.type='lowpass';damp.frequency.value=side<0?3280:2010;
      send.connect(tap);tap.connect(damp);
      if(ac.createStereoPanner){
        const wall=ac.createStereoPanner();
        wall.pan.value=.87*side;
        damp.connect(wall);wall.connect(returns);
      }else damp.connect(returns);
    }
    return {send,returns};
  }
  function locator(ac,out){
    let p;
    try{
      p=ac.createPanner();
      p.panningModel='HRTF';
      // Distance and high-frequency losses below also drive the stereo fallback.
      p.distanceModel='inverse';p.refDistance=1;p.rolloffFactor=0;
      if(!p.positionX&&!p.setPosition)throw Error('No point-source control');
    }catch{p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain()}
    p.connect(out);
    const level=ac.createGain(),air=ac.createBiquadFilter();
    air.type='lowpass';air.Q.value=.58;
    level.gain.value=0;level.connect(air);air.connect(p);
    return {input:level,place(t,x,y,z,g,distance){
      const r=Math.hypot(x,y,z);
      const rolloff=distance/(distance+r*.7);
      const rear=clamp(z/(r+.01));
      set(level.gain,Math.max(0,g)*rolloff,t,.019);
      set(air.frequency,Math.min(.46*ac.sampleRate,900+14100*rolloff*(1-.61*rear)),t,.023);
      if(p.positionX){
        set(p.positionX,x,t,.013);set(p.positionY,y,t,.013);set(p.positionZ,z,t,.013);
      }else if(p.setPosition)p.setPosition(x,y,z);
      else if(p.pan)set(p.pan,clamp(x/(r+.01),-1,1),t,.013);
    }};
  }
  const rings=[2336,2355,2374,2519,2536,2554].map((s,i)=>({s,x:i%2?-.31:.31}));
  const skiEvents=[
    [24.7,'bell',1],[33.5,'bell',-1],[54.6,'crack',1],[81.4,'crack',-1],
    [87,'slide',-1],[95.5,'slide',1],[109.75,'bell',1],[117,'crack',0],
    [125.7,'giant',-1],[134.95,'land',0],[142.7,'giant',1],[156.7,'bell',-1],[175.7,'bell',1]
  ].map(([t,type,side])=>({t,type,side}));
  function nearest(list,f,timed=false){
    let event,delta=Infinity;
    if(list)for(const e of list){
      const d=timed?(e.t-f.t)*17:e.s-f.s;
      if(Math.abs(d)<Math.abs(delta)){event=e;delta=d}
      if(d>0)break;
    }
    return [event,delta];
  }
  // Three panners cover most of the route. They are continuously re-used across
  // neighbouring landmarks instead of allocating a node for every flake.
  function stage(ac,out,id,helmet=out){
    prepare(ac,id);
    // A same-origin iframe can defer Web Audio until its first local gesture.
    // Only resume an active run, never the muted or paused predecessor.
    const awaken=()=>{if(ac.state==='suspended'||ac.state==='interrupted')ac.resume()?.catch(()=>{})};
    const gestures=['pointerdown','keydown','touchend'];
    for(const event of gestures)window.addEventListener?.(event,awaken,{passive:true});
    const sources=new Set(),{send,returns}=room(ac,out);
    const edge=locator(ac,send),pass=locator(ac,send),landmark=locator(ac,send);
    const white=ac.createBuffer(1,Math.floor(ac.sampleRate*2.31),ac.sampleRate);
    const data=white.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    function grain(destination,tone,resonance,volume){
      const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();
      n.loop=true;n.buffer=white;
      b.type='bandpass';b.frequency.value=tone;b.Q.value=resonance;g.gain.value=volume;
      sources.add(n);n.connect(b);b.connect(g);g.connect(destination.input);
      n.start(ac.currentTime,rand(0,white.duration));
      return (t,hz,rate)=>{
        set(n.playbackRate,rate,t,.032);set(b.frequency,hz,t,.031);
      };
    }
    const wing=grain(edge,810,.9,.57),hiss=grain(edge,3750,.7,.13);
    const flyby=grain(pass,1780,.86,.65),body=grain(pass,257,.93,1.2);
    const hiss2=grain(landmark,910,1.03,.59),rumble=grain(landmark,170,.86,1.28);
    const train=id===1?locator(ac,send):null;
    const traction=train&&grain(train,263,2.65,1.07);
    const bogie=train&&grain(train,1450,2.91,.33);
    let nextBreath=0,prior=-1,lastSample,lastPass;
    const fired=new Map();
    function sample(name,input,amp=1,rate=1){
      const b=samples.get(name),t=ac.currentTime;
      if(!b||sources.size>=15||(fired.get(name)??-10)>t)return false;
      const n=ac.createBufferSource(),g=ac.createGain();
      const length=b.duration/rate;
      fired.set(name,t+Math.min(length*.77,4));
      n.buffer=b;n.playbackRate.value=rate;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(amp,t+.02);
      g.gain.setValueAtTime(amp,t+Math.max(.02,length-.085));
      g.gain.linearRampToValueAtTime(0,t+length);
      n.connect(g);g.connect(input);
      sources.add(n);n.onended=()=>{n.disconnect();g.disconnect();sources.delete(n)};
      n.start(t);
      return true;
    }
    function update(f={},heat=0,coaster,beats){
      if(!Number.isFinite(f.s)||ac.state!=='running')return;
      const t=ac.currentTime,station=f.s;
      if(t-prior<.019)return;
      prior=t;
      const x=f.x||0,steer=f.steer||0,k=Math.abs(steer);
      const boost=f.boost||f.tuck||0,alt=f.jump||0;
      const slope=coaster?.pitch||0,roll=clamp(coaster?.weight||(id===1?1:0));
      const head=coaster?.roll??(-.18*steer),ca=Math.cos(head),sa=Math.sin(head);
      const plunge=roll*Math.max(0,-Math.sin(slope)),lift=roll*Math.max(0,Math.sin(slope));
      const tuck=boost*.35+plunge*.9;
      const width=id===2?1:id===1?6.5:id===3?2.05:2.62;
      const metres=x*width;
      const speed=id===2?Math.max(3,27.78*(f.speed||0)):clamp(f.speed||30,4,104);
      const pace=clamp(speed/47+.24*tuck-.18*lift,.14,1.48);
      const rush=1+.18*boost+.33*plunge;
      const gliding=id===1||id===5;
      const air=f.air||0;
      const side=clamp(.48*steer+.21*Math.sin((f.t||0)*.73)+.56*metres/3,-1,1);
      const cave=id===1?.75:id===2?f.cave:id===3?Number(station>2650&&station<4040):id===4?.38:station>4090?.44:.04;
      set(returns.gain,.058+.155*(cave||0),t,.18);
      // Inward edge and suit/boat contact. Gain follows pressure, not a beat.
      const scrape=id===2?(1-air)*(.13+.48*k):id===3?.21+.19*heat:id===4?.27+.28*k:.18+.24*k+.12*tuck;
      const y=id===2?-1.25:id===3?-1.47:id===4?-.63:-.22;
      edge.place(t,side*1.47,y-.48*plunge,.24+.62*lift-.51*plunge,scrape*(.56+.58*pace),1.7);
      wing(t,(id===2?1550:id===3?390:id===4?1170:585)*(.88+.68*k)*rush,.85+.21*pace);
      hiss(t,(id===4?2420:3400)*(.69+.58*pace),.79+.28*pace);

      if(train){
        // The pilot closes at 0.31 route speed on the right-hand train.
        // Pan to the nearest car, then pass the oncoming train at 2.05x.
        const right=station<2200;
        const progress=.31*(station-1580);
        const dz=right?progress-clamp(progress,0,152):(station-2350)*2.05;
        const lateral=right?12.6:-12.6;
        const load=clamp((68-Math.abs(dz))/51);
        const shift=343/(343+clamp(dz/11,-1,1)*Math.min(144,speed*(right?.31:2.05)));
        const joint=Math.max(0,Math.sin((f.t||0)*22+.5*Math.sin((f.t||0)*2.8)))**14;
        const tx=lateral-metres,ty=33-(coaster?.y??(36+5.6*alt-1.72*boost));
        train.place(t,tx*ca+ty*sa,ty*ca-tx*sa,dz,load*(.83+joint*.41),10);
        traction(t,(251+19*joint)*shift,.54*shift);
        bogie(t,(1404+721*joint)*shift,shift);
      }
      // A fixed obstacle starts ahead of us, is loudest alongside, and then
      // trails behind. The Doppler shift uses closing speed in metres/second.
      const tube=id===5&&((station>2310&&station<2400)||(station>2492&&station<2575));
      const [target,d]=nearest(tube?rings:f.targets,f);
      if(target&&Math.abs(d)<43){
        const sign=target.x?Math.sign(target.x):(Math.floor(target.s)%2?1:-1);
        const dx=(target.x||0)*width+sign*(id===2?2.6:2.15)-metres;
        const dy=(id===4?-.65:id===2?.22:.62)-alt*.74+lift-plunge;
        const r=Math.hypot(dx,dy,d);
        const doppler=343/(343-speed*d/Math.max(1,r));
        const a=clamp(1-Math.abs(d)/(tube?10:35));
        const gain=(.56+.46*pace)*a*a*(id===2?.69:1);
        pass.place(t,dx*ca+dy*sa,dy*ca-dx*sa,-d,gain,3.2);
        flyby(t,(id===3?1690:id===4?1340:1080)*doppler**1.75,doppler);
        body(t,(id===3?326:247)*doppler,doppler*.8);
        if(lastPass!==target&&d/speed<.31&&d>0&&Math.floor(target.s)%4===0){
          lastPass=target;sample('whoosh',pass.input,.69,doppler);
        }
      }else pass.place(t,0,0,-36,0,3);

      const [mark,meters]=nearest(id===2?skiEvents:beats,f,id===2);
      const kind=mark?.type,sign=mark?.side||1;
      const rolling=kind==='thunder'||kind==='bolt'||kind==='slide';
      const animal=['over','escort','song','shadow','ray','breach'].includes(kind);
      const speedway=kind==='train';
      const waterfall=['surf','splash','rise','veil','spray'].includes(kind);
      const horizon=animal||rolling?130:waterfall?91:speedway?86:68;
      if(mark&&Math.abs(meters)<horizon){
        const distance=Math.abs(meters),a=clamp(1-distance/horizon);
        const z=-meters*(speedway?(sign>0?.31:2.05):animal?.23:rolling?.34:.8);
        let X=sign*(rolling?17:animal?13:4.5)-metres;
        let Y=(rolling?16:animal?9:waterfall?-.75:2.7)-alt;
        if(['bridge','arch','rotor','door','blade','gate'].includes(kind)){
          X=sign*1.45-metres;Y=3.7-alt;
        }else if(speedway){
          X=sign*12.6-metres;Y=-3;
        }else if(kind==='slide'){
          X=sign*clamp(meters*.27,-11,16)-metres;Y=6+meters*.14;
        }else if(kind==='giant'||kind==='rise'||kind==='ray'){
          Y=kind==='giant'?-13:kind==='rise'?meters*.42:11;
          X=sign*meters*.17-metres;
        }else if(kind==='over'||kind==='escort'){
          X=sign*(kind==='over'?meters*.18:12)-metres;Y=kind==='over'?14:6;
        }
        const closing=speed*clamp(meters/Math.max(.1,Math.hypot(X,Y,z)),-1,1);
        const rate=343/(343-closing*(speedway?1.55:animal?.4:1));
        const depth=rolling?29:animal?18:waterfall?11:7.4;
        const volume=kind==='crest'?0:rolling?.63:animal?.48:speedway?.49:waterfall?.77:.53;
        if(id===1)Y+=1.72*boost-4.6*alt-1.8*Math.sin(slope);
        landmark.place(t,X*ca+Y*sa,Y*ca-X*sa,z,(volume+.11*pace)*a,depth);
        hiss2(t,(animal?285:rolling?410:id===4?1270:speedway?1780:970)*rate**1.5,rate);
        rumble(t,(rolling?104:animal?135:speedway?360:195)*rate,rate*.92);
        // Start only as the player approaches. No replay after returning
        // from pause on the far side of a crossing.
        if(mark!==lastSample&&meters>=0){
          const until=meters/Math.max(11,id===2?17:speed);
          let shot;
          if(kind==='thunder'||kind==='bolt')shot=['thunder',1.16,.98,.08];
          else if(id===2&&['slide','crack'].includes(kind))shot=['ice',.86,1,.33];
          else if(id===5&&(kind==='song'||kind==='escort'))shot=['whale',.94,kind==='escort'?.87:1,1.10];
          else if(id===4&&(waterfall||kind==='breach'))shot=['river',.66,1.05,1.95];
          else if(id===3&&heat>.4&&!roll)shot=['lava',.83,1,1.61];
          else if(speedway||['bridge','arch','rotor','blade','door'].includes(kind))shot=['whoosh',.9,speedway?.84:1,speedway?.37:.31];
          if(shot&&until<shot[3]&&sample(shot[0],landmark.input,shot[1],shot[2]))lastSample=mark;
        }
      }else landmark.place(t,0,1,-65,0,7);
      const nearingRim=(id===3&&station>2050&&station<2250)||(id===5&&station>2300&&station<2500);
      if(gliding&&!nearingRim&&t>nextBreath){
        const strain=clamp(.55*plunge+.5*k+.41*boost+.41*lift);
        // This breath lives inside the helmet, in the centre of the head.
        // Keep it out of the external HRTF and out of the wall returns.
        if(sample('breath',helmet,.21+.09*strain,1+.13*strain+rand(-.05,.04))){
          nextBreath=t+rand(5.8,9.3)-2*strain;
        }
      }
    }
    return {update,inhale(){
      nextBreath=ac.currentTime+5;
      return sample('breath',helmet,.33,1.22);
    },stop(){
      for(const event of gestures)window.removeEventListener?.(event,awaken);
      const old=Array.from(sources);
      for(const n of old){try{n.stop(ac.currentTime+.12)}catch{}}
      setTimeout(()=>{for(const n of old)n.disconnect();send.disconnect();returns.disconnect();sources.clear()},205);
    }};
  }
  // The ski run owns its context and limiter. It contributes the same
  // moving layer, retaining the original board, bell and whiteout foley.
  function makeStage(ac,out,id,helmet){
    try{return stage(ac,out,id,helmet)}catch{return null}
  }
  function skiLayer(ac,out){
    return makeStage(ac,out,2);
  }

  const rand = (a,b) => a + (b-a)*Math.random();
  const gain = (x,out) => {
    const g = ctx.createGain();
    g.gain.value = x;
    g.connect(out);
    return g;
  };
  function filter(type,hz,q,out) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    f.connect(out);
    return f;
  }
  function pan(x,out) {
    if (!x || !ctx.createStereoPanner) return out;
    const p = ctx.createStereoPanner();
    p.pan.value = x;
    p.connect(out);
    return p;
  }
  function track(s,node) {
    s.live.add(node);
    node.onended = () => {
      s.live.delete(node);
      node.disconnect();
    };
    return node;
  }
  function source(s, out, when, duration=0) {
    const b = track(s,ctx.createBufferSource());
    b.buffer = noise;
    b.loop = true;
    b.playbackRate.value = rand(.84,1.17);
    b.connect(out);
    b.start(when,rand(0,noise.duration));
    if (duration) b.stop(when+duration);
  }
  function mod(s,param,rate,depth,wave='sine') {
    const o = track(s,ctx.createOscillator());
    o.type = wave;
    o.frequency.value = rate;
    o.connect(gain(depth,param));
    o.start();
    return o;
  }
  // The same wind moves past the two ears at slightly different rates.
  function bed(s,type,hz,q,level,extra,x,drift=.26) {
    const g = gain(level,pan(x,s.beds));
    const swell = gain(1,g);
    mod(s,swell.gain,rand(.13,.33),drift);
    mod(s,swell.gain,rand(.42,.71),drift*.24);
    const f = filter(type,hz,q,swell);
    mod(s,f.frequency,rand(.09,.21),hz*.13);
    source(s,f,ctx.currentTime);
    s.links.push([g.gain,level,extra]);
    return {f,swell};
  }
  function envelope(t,up,duration,peak,out) {
    const a = gain(0,out);
    a.gain.setValueAtTime(0,t);
    a.gain.linearRampToValueAtTime(peak,t+up);
    a.gain.exponentialRampToValueAtTime(.00005,t+duration);
    a.gain.linearRampToValueAtTime(0,t+duration+.008);
    return a;
  }
  // Swipes and spray are noise with a moving spectral centre. Short low
  // pressure impulses supply the weight of ice, wood, metal or a splash.
  function rush(s,t,hz,to,level,len,x=0,up=.016,q=.83) {
    const a = envelope(t,up,len,level,pan(x,s.bus));
    const f = filter('bandpass',hz,q,a);
    f.frequency.setValueAtTime(hz,t);
    f.frequency.exponentialRampToValueAtTime(to,t+len*.76);
    source(s,f,t,len+.012);
  }
  function hit(s,t,hz,level,len,x=0,end=.37) {
    const o = track(s,ctx.createOscillator());
    o.frequency.setValueAtTime(hz,t);
    o.frequency.exponentialRampToValueAtTime(hz*end,t+len*.72);
    o.connect(envelope(t,.004,len,level,pan(x,s.bus)));
    o.start(t);
    o.stop(t+len+.012);
  }
  function water(s,t,x,k) {
    rush(s,t,730,3250,.27*k,.56,x,.045);
    rush(s,t+.04,310,140,.58*k,.82,x,.055);
    for(let i=0;i<6;i++) {
      const d = rand(.015,.41);
      hit(s,t+d,rand(270,1240),rand(.005,.024)*k,rand(.042,.112),x*.74,rand(1.38,2.08));
    }
  }
  function tick(s,t) {
    const x = s.side *= -1, k = s.power;
    if(s.revealed) {
      if (s.id === 2) rush(s,t,145,63,.36,2.2,x*.36,.38);
      if (s.id === 3) {
        hit(s,t,126,.046,.27,x*.38);
        rush(s,t,1550,390,.16,.24,x*.42);
      }
      if (s.id === 4) water(s,t,x*.63,.38);
      if (s.id === 5) rush(s,t,770,340,.10,2.6,x*.5,.76);
      return rand(2.4,5);
    }
    switch (s.id) {
      case 1: {
        // Uneven raindrops on the visor, a brief snap at the seam.
        const j=rand(.12,.78)*x,amount=.52+1.48*(s.rain??.26);
        for(let i=0;i<4;i++)rush(s,t+rand(.02,.39),rand(3100,5500),1370,rand(.023,.064)*amount,.073,j,.002,1.16);
        rush(s,t,rand(630,920),310,.13+.075*k,.49,x*.62,.067);
        return rand(.5,1.03)/(1+.37*k);
      }
      case 2:
        rush(s,t,rand(1900,3100),570,.14+.18*k,.65,x*.62,.084);
        rush(s,t+.03,340,130,.30+.25*k,.86,x*.44,.128);
        return rand(.62,1.32)/(1+.71*k);
      case 3:
        if(s.flying)return .09;
        for (const a of [0,.091-.04*k]) {
          const p = a ? -.35 : .42;
          hit(s,t+a,rand(135,163),(.074+.045*k)*(a?.65:1),.145,p);
          rush(s,t+a,rand(1350,1820),640,.21+.09*k,.123,p,.003,1.15);
          rush(s,t+a+.006,3320,2280,.115,.145,p,.002,4.5);
        }
        return rand(.42,.51)/(1+.73*k);
      case 4:
        if(s.flying)return .15;
        water(s,t,.75*x,.64+.54*k);
        return rand(1.08,1.71)/(1+.58*k);
      default:
        // Small fabric ripples in alternating wingtips.
        rush(s,t,rand(460,910),270,.11+.12*k,rand(.35,.61),.82*x,.078);
        return rand(.74,1.86)/(1+.46*k);
    }
  }
  function pump(s) {
    if (scene !== s || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    s.next = Math.max(now+.012,s.next);
    if (s.next < now+.125) s.next += tick(s,s.next);
  }
  function start(id) {
    id = Number(id);
    if (![1,2,3,4,5].includes(id)) return stop();
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      stop();
      clearTimeout(idle);
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        noise = ctx.createBuffer(1,Math.ceil(ctx.sampleRate*4.07),ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
      }
      if (ctx.state !== 'running') ctx.resume()?.catch(()=>{});
      const now = ctx.currentTime;
      const ceiling = ctx.createDynamicsCompressor();
      ceiling.threshold.value = -15;
      ceiling.knee.value = 8;
      ceiling.ratio.value = 5;
      ceiling.attack.value = .004;
      ceiling.release.value = .22;
      ceiling.connect(ctx.destination);
      const bus = gain(0,filter('highpass',41,.68,ceiling));
      const pressure=gain(1,bus);
      const s = scene = {id,bus,ceiling,pressure,beds:gain(1,pressure),live:new Set(),links:[],
        power:0,side:1,revealed:false,next:now+rand(.24,.67)};
      s.spatial=makeStage(ctx,pressure,id,bus);
      bus.gain.setTargetAtTime(.79,now,.12);
      // Correct for the noise bandwidth on interfaces running at 96 kHz.
      const factor = Math.min(1.4,Math.sqrt(ctx.sampleRate/48000));
      const layer = (type,f,q,a,b,pan,modulation) =>
        bed(s,type,f,q,a*factor,b*factor,pan,modulation);
      if (id===1){
        layer('lowpass',238,.72,.31,.52,0,.23);
        for(const side of [-1,1]){
          layer('bandpass',521+side*70,1.64,.071,.118,.79*side,.43);
          layer('bandpass',4200+side*590,1.2,.035,.017,.85*side,.19);
        }
        layer('bandpass',119,2.32,.23,.32,0,.19);
      } else if (id===2 || id===5) {
        layer('lowpass',id===2?270:165,.73,.35,.52,0);
        for(const side of [-1,1])
          layer('bandpass',id===2?835:475,1.48,.113,.13,.74*side,.42);
        if(id===2) layer('bandpass',3040,.95,.028,.085,.26,.42);
        else {
          layer('bandpass',2340,.88,.018,.094,.15,.34);
          layer('bandpass',760,2.3,.027,.075,-.27,.27);
        }
      } else if(id===3) {
        layer('lowpass',165,.9,.57,.55,0);
        layer('bandpass',522,2,.16,.23,-.42);
        layer('bandpass',1660,.88,.065,.12,.46);
      } else {
        layer('lowpass',345,.7,.35,.34,0,.13);
        for(const side of [-1,1])
          layer('bandpass',side<0?1380:1970,.7,.102,.087,.72*side,.16);
      }
      s.timer = setInterval(()=>pump(s),70);
    } catch { stop(); }
  }
  function drive(x) {
    const s = scene;
    if (!s || s.revealed || !Number.isFinite(x)) return;
    const k = Math.max(0,Math.min(1,x));
    if (Math.abs(s.power-k)<.005) return;
    s.power = k;
    for(const [p,a,b] of s.links) p.setTargetAtTime(a+b*k,ctx.currentTime,.09);
  }
  function reveal() {
    const s = scene;
    if (!s || s.revealed) return;
    drive(0);
    s.revealed = true;
    setTimeout(()=>{if(scene===s)s.revealed=false},2400);
    const t = ctx.currentTime+.012, g=s.beds.gain;
    g.setTargetAtTime(s.id===5?.015:.17,t,.078);
    g.setTargetAtTime(s.id===4?.74:.56,t+(s.id===5?1.12:.61),.52);
    s.next=t+2.4;
    if (s.id===2) {
      rush(s,t,3350,170,.51,.81,.32,.043);
      hit(s,t+.081,108,.18,.85);
      rush(s,t+.16,174,77,1.33,3.9,-.35,.41);
      rush(s,t+.71,600,146,.53,3.4,.52,.51);
    } else if (s.id===3) {
      rush(s,t,2160,541,.53,.5,-.53,.02);
      hit(s,t+.056,144,.22,.49);
      for(const d of [.12,.248,.435,.70])
        rush(s,t+d,1200,430,.33*Math.exp(-2.8*d),.71,.54,.014,2);
      rush(s,t+.139,316,108,.91,2.45,.12,.36);
    } else if (s.id===4) {
      water(s,t,-.68,1.3);
      water(s,t+.19,.63,.9);
      rush(s,t+.08,223,1130,.56,2.5,0,.48);
      hit(s,t+.1,90,.096,.375);
    } else {
      rush(s,t,1100,228,.31,.29,-.15,.021);
      hit(s,t+.03,132,.10,.24);
      rush(s,t+1.10,141,61,.73,4.5,.17,.76);
      rush(s,t+1.26,346,800,.24,3.1,-.65,.75);
    }
  }
  function stop() {
    const s = scene;
    if (!s || !ctx) return;
    scene = null;
    clearInterval(s.timer);
    s.spatial?.stop();
    const now = ctx.currentTime;
    s.bus.gain.setTargetAtTime(0,now,.025);
    setTimeout(()=>{
      for (const node of s.live) {
        try {node.stop();node.disconnect();} catch {}
      }
      s.live.clear();
      s.ceiling.disconnect();
      s.bus.disconnect();
    },190);
    idle = setTimeout(()=>{
      if (!scene && ctx?.state==='running') ctx.suspend()?.catch(()=>{});
    },290);
  }
  // One short contact sound per pickup. It never blocks rendering or input.
  function cue(kind){
    const s=scene
    if(!s||!ctx||ctx.state!=='running')return
    const t=ctx.currentTime+.005
    if(kind==='gate'&&s.id===3){
      const side=s.side*=-1
      rush(s,t,1480,356,.32,.44,side*.62,.02,1.1)
      rush(s,t+.071,454,101,.4,.73,-side*.6,.08)
      hit(s,t+.046,131,.125,.24)
    }else if(kind==='jump'){
      rush(s,t,340,s.id===4?2150:1180,.22,.44,0,.06)
    }else{
      const hz=s.id===3?1240:s.id===4?825:1460
      hit(s,t,hz,.05,.23,0,s.id===4?1.25:1.035)
      rush(s,t,3600,1900,.08,.12,0,.003,3)
    }
  }
  // The axle goes silent over a real gap. The rush of wind is separate
  // from the carriage, so the landing doubles as an audible depth cue.
  function surface(flying,sand) {
    const s=scene
    if(!s||s.id!==3||!ctx)return
    const t=ctx.currentTime+.012
    if(flying!==s.flying){
      s.flying=flying
      const g=s.beds.gain
      g.cancelScheduledValues(t)
      g.setTargetAtTime(flying?.047:.85,t,.08)
    }
    if(sand>.04&&(!s.gust||s.gust<t)){
      s.gust=t+.44
      rush(s,t,780,113,1.21*sand,1.8,-.7,.44)
      rush(s,t+.26,1550,310,.42*sand,1.26,.7,.32)
    }
  }
  function holdBreath(s,t){
    s.next=Math.max(s.next,t+.84)
    if(!s.spatial?.inhale()){
      rush(s,t,512,1430,.18,.72,-.07,.22)
      rush(s,t+.43,1040,358,.12,.38,.07,.062)
    }
  }
  function incident(kind,warning,side=0) {
    const s=scene
    if(!s||s.id!==3||!ctx||ctx.state!=='running')return
    const t=ctx.currentTime+.01
    if(['lift','crest','plunge','recover'].includes(kind)){
      if(warning)return
      if(kind==='crest')holdBreath(s,t)
      if(kind==='lift')rush(s,t,233,1020,.38,1.41,.22,.24)
      if(kind==='recover'){
        hit(s,t,116,.18,.46,0,.56)
        rush(s,t,1353,161,.49,.66,-.21,.023)
      }
      return
    }
    if(warning){
      if(kind==='rock'||kind==='pillar'||kind==='break'){
        rush(s,t,166,72,1.12,3.5,side*.5,.78)
        for(let i=0;i<9;i++){
          const a=t+1.54*Math.sqrt(i/9)
          hit(s,a,88+27*i,.053,.31,side*.63)
          rush(s,a,2700-i*180,431,.17,.45,side*.63,.013)
        }
      }else if(kind==='sand'||kind==='dive'){
        rush(s,t,322,86,.96,3.1,-.48,.46)
        rush(s,t+.27,1570,331,.32,1.83,.57,.4)
      }else{
        rush(s,t,304,873,.58,1.82,.32,.4,2)
        for(const a of [0,.33,.62])hit(s,t+a,164,.102,.18,-.4)
        rush(s,t+.53,2443,326,.26,1.25,side*.72,.28)
      }
    }else if(kind==='dive'||kind==='break'){
      hit(s,t,213,.14,.27)
      rush(s,t,1813,472,.63,kind==='dive'?3.8:2.62,.38,.98)
      rush(s,t+.17,625,125,1.18,3.2,-.48,.94)
    }else if(kind==='blade'){
      rush(s,t,1640,145,.66,.7,-side*.71,.03)
      rush(s,t+.11,772,106,.58,.42,side*.64,.04)
    }else if(kind==='land'||kind==='jaw'||kind==='gate'){
      const at=t+(kind==='gate'?.16:0)
      hit(s,at,121,.33,.66);hit(s,at+.12,199,.13,.3)
      rush(s,at,1272,132,.87,.73,.07,.009)
      rush(s,at+.07,3710,1120,.27,.4,-.3,.01)
    }else{
      rush(s,t,239,61,1.46,1.73,-side*.42,.061)
      hit(s,t,99,.28,.72)
      rush(s,t+.07,1903,214,.58,1.17,.41,.07)
    }
  }
  function rapid(flying,storm,calm){
    const s=scene
    if(!s||(s.id!==4&&s.id!==5)||!ctx)return
    const t=ctx.currentTime+.005
    const v=s.id===5?.86+.31*storm-.44*calm-(flying?.28:0):flying?.045:.85+.37*storm-.52*calm
    if(s.flying!==flying||s.lastWater==null||Math.abs(v-s.lastWater)>.025){
      const g=s.beds.gain
      g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.092)
      s.flying=flying;s.lastWater=v
    }
  }
  function flood(kind,warn,x){
    const s=scene
    if(!s||s.id!==4||!ctx||ctx.state!=='running')return
    const t=ctx.currentTime+.006
    if(kind==='bank'||kind==='dive'){
      if(!warn){water(s,t,x*.7,.53);rush(s,t+.19,429,1350,.33,1.07,-x*.57,.4)}
    }else if(kind==='wake'){
      if(!warn){water(s,t,.35,.5);water(s,t+.49,-.35,.44)}
    }else if(kind==='ray'||kind==='breach'){
      const k=warn?.44:1
      rush(s,t,240,83,.97*k,3.35,-x*.51,.67)
      rush(s,t+.26,618,122,.67*k,2.34,x*.6,.48)
      hit(s,t+.11,87,.073*k,2.47,x*.54,.5)
      if(kind==='breach'&&warn){water(s,t+1.18,.64,1.6);water(s,t+1.36,-.5,1.36)}
    }else if(kind==='splash'||kind==='veil'||kind==='surf'||kind==='rise'){
      if(warn){rush(s,t,267,912,.84,3.2,x*.73,1.67);return}
      for(let i=0;i<3;i++)water(s,t+i*.091,i%2?-.7:.67,1.1-.15*i)
      hit(s,t,117,.21,.42)
      rush(s,t,4230,144,.74,.81,-.34,.09)
      if(kind==='rise')rush(s,t,946,240,1.05,6.41,.37,1.9)
    }else if(kind==='fall'||kind==='launch'||kind==='edge'){
      if(warn){rush(s,t,540,121,.73,2.45,0,.41);return}
      rush(s,t,390,1711,.51,3.45,-.6,1.2)
      rush(s,t+.08,187,724,.63,3.55,.61,.93)
    }else if(kind==='thunder'){
      rush(s,t,155,66,1.08,3.13,x*.46,warn?.52:.02)
      if(!warn){hit(s,t,142,.13,1.12);rush(s,t,1900,211,.93,.78,x*.8)}
    }else if(warn){
      rush(s,t,175,68,1.1,2.8,x*.61,.38)
      for(let i=0;i<9;i++){
        const u=t+Math.sqrt(i/9)*1.55
        hit(s,u,147+i*24,.067,.32,x*.76)
        rush(s,u,1980-i*105,232,.21,.33,x*.73)
      }
    }else{
      hit(s,t,92,.24,1.1,-x*.38)
      rush(s,t,1296,85,.94,1.38,.6)
      water(s,t+.06,-x*.67,1.26)
    }
  }
  function sky(kind,warn,side){
    const s=scene
    if(!s||s.id!==5||!ctx||ctx.state!=='running')return
    const t=ctx.currentTime+.012,x=.68*side
    if(kind==='crest')return holdBreath(s,t)
    if(kind==='plunge')return // speed and pitch drive the vertical wind pocket
    if(kind==='bank'||kind==='rise'){
      if(!warn)rush(s,t,290,1310,.79,1.71,x,.51)
    }else if(kind==='shadow'||kind==='song'||kind==='escort'||kind==='over'){
      const k=kind==='shadow'?.4:1
      rush(s,t,147,75,.87*k,4.8,x,.83,2.5)
      if(kind==='song'||kind==='escort'){
        // A resonant, sliding exhalation and its reflected breath.
        rush(s,t,303,116,1.14*k,4.35,.46,.65,29)
        rush(s,t+.38,466,223,.64*k,3.7,-.55,.68,41)
        hit(s,t+.16,122,.087,3.2,.49,.56)
      }else rush(s,t,340,103,.9*k,3,-.32,.21)
    }else if(warn){
      rush(s,t,kind==='rotor'?730:150,77,1.19,2.9,x,.82)
      for(let i=0;i<7;i++){
        const d=t+i*.273
        if(kind==='rotor')rush(s,d,1560,198,.45,.48,x*(i%2?1:-1),.14)
        else hit(s,d,89+12*i,.074,.38,x)
      }
    }else if(kind==='dive'||kind==='fly'){
      rush(s,t,1290,328,.81,2.28,-.39,.26)
      rush(s,t+.15,311,91,1.1,2.9,.34,.45)
    }else if(kind==='land'){
      rush(s,t,173,1060,.68,1.46,-.31,.47)
      rush(s,t+.11,2150,411,.23,1.14,.71,.22)
    }else if(kind==='halo')reveal()
    else{
      hit(s,t,kind==='bolt'?86:131,.29,.66,x)
      rush(s,t,2230,81,1.23,.99,-x,.01)
      rush(s,t+.04,192,56,1.45,2.31,x,.08)
      if(kind==='rock'||kind==='bolt')for(let i=0;i<10;i++)rush(s,t+.05*i,3300-i*182,570,.32,.51,x*(1-.17*i))
    }
  }
  function city(kind,warn,side=0,state){
    const s=scene;
    if(!s||s.id!==1||!ctx||ctx.state!=='running'||warn)return;
    const t=ctx.currentTime+.006,x=side*.74;
    if(kind==='signal')kind=state==='lost'?'lost':state==='fixed'?'restore':'beacon';
    if(kind==='train'){
      // Structure-borne rail chatter behind the moving flyby.
      for(let i=0;i<6;i++){
        const a=t+.093*i+.0045*i*i;
        hit(s,a,185-i*10,.061,.11,x,.74);
        rush(s,a,1410-i*134,274,.14,.25,x,.004);
      }
      rush(s,t,284,72,.93,1.24,x,.043);
    }else if(kind==='thunder'){
      hit(s,t,127,.19,.72,x);
      rush(s,t,1910,280,.44,.54,x,.003);
      rush(s,t+.106,153,53,1.21,3.72,x*.87,.23);
      rush(s,t+.65,180,75,.71,3.3,-x*.51,.42);
    }else if(kind==='lost'||kind==='beacon'||kind==='restore'){
      // A short non-musical transponder chirp with an interruption.
      const lost=kind==='lost';
      hit(s,t,lost?1140:776,.052,.22,x,lost?.62:1.18);
      rush(s,t,1985,1380,lost?.22:.05,lost?.49:.16,x,.006,1.55);
      if(kind==='restore')hit(s,t+.145,842,.038,.28,x,1.06);
    }else if(kind==='spray'){
      rush(s,t,4170,940,.35,1.2,x,.064);
      rush(s,t+.09,1750,410,.41,1.45,-x,.11);
    }else if(kind==='jump'||kind==='finish'){
      rush(s,t,823,182,.36,.36,-.13,.04);
      rush(s,t+.12,177,918,.73,1.72,.12,.34);
    }else{
      rush(s,t,624,176,.45,.58,x,.033);
      rush(s,t+.09,901,228,.27,.89,-x,.082);
    }
  }
  // Drive foley with the same phase and station used by the visual effects.
  // Never enqueue missed sounds after a slow frame, pause or chapter seek.
  function motion(f,heat=0,coaster,beats){
    const s=scene
    if(!s||!ctx||ctx.state!=='running')return
    s.spatial?.update(f,heat,coaster,beats)
    const t=ctx.currentTime+.012
    // Weather and track contact remain independent of the moving sources.
    if(coaster){
      const p=Math.sin(coaster.pitch||0)*clamp(coaster.weight||(s.id===1?1:0))
      const lift=Math.max(0,p),dive=Math.max(0,-p)
      // Slow over the lip and briefly let the other voices fall away.
      const still=clamp((1-(coaster.speed??1))/.62)*clamp(coaster.weight||0);
      const power=1-.65*still+.17*dive-.08*lift;
      if(Math.abs(power-(s.pressureLevel??1))>.009){
        s.pressureLevel=power;
        set(s.pressure.gain,power,t,.11);
      }
      if(lift>.42&&s.id===3&&(s.chainAt??0)<t){
        s.chainAt=t+.18+.12*lift
        hit(s,t,181,.079,.21,-.18,.5)
        rush(s,t+.016,2800,1050,.18,.27,.41,.006,2.15)
      }
      if(dive>.46&&!s.diving){
        rush(s,t,275,825,.76,2.11,-.54,.49)
        rush(s,t+.08,343,1130,.61,1.94,.71,.42)
      }
      if(s.diving&&dive<.14){
        hit(s,t,85,.11,.47,0,.53)
        rush(s,t,497,110,.49,.85,.05,.19)
      }
      if(dive>.46)s.diving=true
      if(dive<.14)s.diving=false
    }
    if(s.id===1){
      const jet=f.boost||0,rain=clamp(coaster?.rain??.26)
      if(Math.abs(rain-(s.rain??0))>.01){
        s.rain=rain
        set(s.beds.gain,.79+.5*rain,t,.19)
      }
      if(jet>.18&&!s.jet){
        rush(s,t,196,850,.66,.91,-.59,.14)
        rush(s,t+.04,261,1160,.51,.8,.61,.17)
        hit(s,t,121,.087,.48,0,.41)
      }
      s.jet=jet>.18
      if(Math.abs(f.vRise)>.44&&(s.gustAt??0)<t){
        rush(s,t,933,299,.41,.59,.48*f.steer,.024)
        rush(s,t+.01,1530,431,.23,.44,-.69*f.steer,.012)
        s.gustAt=t+.78
      }
    }else if(s.id===3){
      if(heat>.1&&(s.pressureLevel??1)>.58&&(s.ventAt??0)<t){
        const x=rand(-.77,.77)
        rush(s,t,112,69,.43*heat,1.54,x,.26,1.36)
        rush(s,t,1080,175,.22*heat,.96,x,.093)
        for(let i=0;i<3;i++)rush(s,t+rand(0,.45),rand(1480,3210),539,.09*heat,.084,x,.002)
        s.ventAt=t+rand(.33,.85)
      }
    }else if(s.id===5){
      const load=Math.abs(f.steer)*.54+Math.abs(f.vRise)*.36+f.boost*.22
      if(load>.2&&(s.gustAt??0)<t){
        rush(s,t,317,1140,.25*load,.69,-f.steer*.81,.19)
        rush(s,t+.036,1260,425,.19*load,.57,f.steer*.52,.04)
        s.gustAt=t+.41
      }
    }
  }
  window.fieldAudio = {skiLayer,motion,city,sky,flood,rapid,start,drive,reveal,stop,cue,incident,surface};
})();
