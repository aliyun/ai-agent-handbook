/* Expedition foley. Classic script. All noise, moving filters and short impacts
   are synthesized locally. start() is the only call that unlocks audio. */
(() => {
  'use strict';
  let ctx, noise, scene, idle;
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
      case 1:
        rush(s,t,480,122,.31+.11*k,.72,.29*x,.11);
        for(let i=0;i<4;i++)hit(s,t+.07*i,rand(290,710),rand(.004,.018),.12,.59*x,1.67)
        return rand(.58,1.11)/(1+.37*k)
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
        if(s.flying)return .09;
        rush(s,t,rand(350,680),120,.23+.12*k,.23,.24*x,.012);
        rush(s,t,2300,1250,.06+.06*k,.16,.5*x,.005);
        if (Math.random()>.58) hit(s,t+.024,110,.039,.15);
        return rand(.18,.72)/(1+.52*k);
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
      const s = scene = {id,bus,ceiling,beds:gain(1,bus),live:new Set(),links:[],
        power:0,side:1,revealed:false,next:now+rand(.24,.67)};
      bus.gain.setTargetAtTime(.85,now,.12);
      // Correct for the noise bandwidth on interfaces running at 96 kHz.
      const factor = Math.min(1.4,Math.sqrt(ctx.sampleRate/48000));
      const layer = (type,f,q,a,b,pan,modulation) =>
        bed(s,type,f,q,a*factor,b*factor,pan,modulation);
      if (id===1){
        layer('lowpass',210,.82,.52,.61,0,.24)
        layer('bandpass',410,1.57,.085,.18,-.47,.12)
        layer('bandpass',870,1.22,.061,.12,.47,.11)
        layer('bandpass',118,7,.41,.61,.04,.35)
      } else if (id===2 || id===5) {
        layer('lowpass',id===2?270:165,.73,.35,.52,0);
        for(const side of [-1,1])
          layer('bandpass',id===2?835:475,1.48,.113,.13,.74*side,.42);
        if(id===2) layer('bandpass',3040,.95,.028,.085,.26,.42);
        else {
          const hub = layer('bandpass',3620,2.35,.052,.026,-.34,.12);
          const wheel = mod(s,hub.swell.gain,26,.7,'triangle');
          s.links.push([wheel.frequency,26,36]);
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
  function incident(kind,warning,side=0) {
    const s=scene
    if(!s||s.id!==3||!ctx||ctx.state!=='running')return
    const t=ctx.currentTime+.01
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
    const v=flying?.045:.85+.37*storm-.52*calm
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
    }else if(kind==='halo')reveal()
    else{
      hit(s,t,kind==='bolt'?86:131,.29,.66,x)
      rush(s,t,kind==='land'?750:2230,81,1.23,.99,-x,.01)
      if(kind!=='land')rush(s,t+.04,192,56,1.45,2.31,x,.08)
      if(kind==='rock'||kind==='bolt')for(let i=0;i<10;i++)rush(s,t+.05*i,3300-i*182,570,.32,.51,x*(1-.17*i))
    }
  }
  function dive(kind,warn,side){
    const s=scene
    if(!s||s.id!==1||!ctx||ctx.state!=='running')return
    const t=ctx.currentTime+.012,x=side*.75
    if(warn){
      rush(s,t,183,52,1.8,3.1,x,.95)
      if(kind==='anchor'||kind==='keel'||kind==='door')for(let i=0;i<9;i++)hit(s,t+i*.187,226-i*17,.037,.59,x,.79)
    }else if(kind==='reef'||kind==='family'||kind==='turtle'){
      water(s,t,x,.62);water(s,t+.53,-x,.41)
      rush(s,t,332,150,.55,2.72,x,.48)
      if(kind==='turtle')rush(s,t+.2,606,289,.29,2.4,-x,.81)
    }else if(kind==='bank'||kind==='rise'||kind==='drop'||kind==='rush'){
      const j=kind==='bank'?x:.65
      rush(s,t,186,1140,.76,1.28,j,.48)
      rush(s,t+.36,1411,282,.55,1.22,-j,.27)
      water(s,t+.36,-j,.7)
    }else if(kind==='light'||kind==='signal'||kind==='beam'){
      hit(s,t,838,.046,1.4,x,.994)
      hit(s,t+.34,838,.018,1.54,-x,.994)
      if(kind==='light')rush(s,t,255,1110,1.2,1.22,0,.64)
    }else if(['column','door','anchor','keel','break'].includes(kind)){
      rush(s,t,440,66,1.8,1.26,x,.045)
      hit(s,t,103,.19,.84,x)
      for(let i=0;i<11;i++){const n=t+i*.05;hit(s,n,rand(83,195),.038,.47,x);rush(s,n,1040,212,.35,.33,x)}
    }else{
      rush(s,t,129,412,1.24,2.56,x,.72)
      water(s,t+.051,-x,.66)
    }
  }
  window.fieldAudio = {dive,sky,flood,rapid,start,drive,reveal,stop,cue,incident,surface};
})();
