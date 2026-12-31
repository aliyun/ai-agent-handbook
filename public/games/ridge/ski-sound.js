// Kunlun field sound. All sources are generated locally, after a user gesture.
(function () {
  'use strict';
  const Context = window.AudioContext || window.webkitAudioContext;
  let ctx, textures, active;
  const clamp = x => Number.isFinite(x) ? Math.min(1, Math.max(0,x)) : 0;
  const random = Math.random;
  const smooth = (p,x,t,k=.075) => p.setTargetAtTime(x,t,k);

  // A dry wind source and a second source with grains of compacted snow.
  function texture(grit) {
    const b = ctx.createBuffer(1,148837,32000), y = b.getChannelData(0);
    let grain = 0;
    for (let i=0; i<y.length; ++i) {
      if (grit) grain = random()<.004 ? random()**2 : grain*.988;
      y[i] = (2*random()-1)*(grit ? .17+grain : 1);
    }
    return b;
  }

  function field(ac) {
    const now = ac.currentTime, live = new Set(), loops = {}, recent = {};
    const gain = v => { const n=ac.createGain(); n.gain.value=v; return n };
    const band = (hz,q,type='bandpass') => {
      const f=ac.createBiquadFilter();
      f.type=type; f.frequency.value=hz; f.Q.value=q;
      return f;
    };
    const pan = x => {
      if (!ac.createStereoPanner) return gain(1);
      const p=ac.createStereoPanner(); p.pan.value=x; return p;
    };
    const master=gain(0), sum=gain(1), peaks=ac.createDynamicsCompressor();
    peaks.threshold.value=-15; peaks.knee.value=10; peaks.ratio.value=5;
    peaks.attack.value=.004; peaks.release.value=.18;
    sum.connect(band(32,.68,'highpass')).connect(peaks).connect(master).connect(ac.destination);
    smooth(master.gain,.93,now,.17);

    // Two differently spaced, high-frequency-damped reflections. More return
    // in the cave. Neither delay takes its input from the other one.
    const wet=gain(.09), sends=gain(1), echoes=[];
    sends.connect(sum); wet.connect(sum);
    for (const s of [-1,1]) {
      const d=ac.createDelay(.35), low=band(1740,.65,'lowpass'), fb=gain(.29);
      d.delayTime.value=s===1 ? .179 : .113;
      sends.connect(d); d.connect(low); low.connect(fb); fb.connect(d);
      low.connect(pan(.78*s)).connect(wet); echoes.push(fb);
    }

    function noise(grit) {
      const n=ac.createBufferSource();
      n.buffer=textures[+!!grit]; n.loop=true;
      return n;
    }
    function play(src,t,length) {
      live.add(src);
      src.onended=()=>live.delete(src);
      if (src.buffer) src.start(t,random()*src.buffer.duration);
      else src.start(t);
      if (length) src.stop(t+length);
    }

    function layer(key,x,hz,q,rate,grit) {
      const n=noise(grit), b=band(hz,q), v=gain(0), p=pan(x);
      n.playbackRate.value=rate;
      n.connect(b).connect(v).connect(p).connect(sends);
      play(n,now);
      loops[key]=(t,volume,freq,pos)=>{
        smooth(v.gain,volume,t,key==='edge' ? .037 : .082);
        smooth(b.frequency,freq,t);
        if (p.pan && pos!==undefined) smooth(p.pan,pos,t);
      };
    }
    layer('west',-.74,250,.68,.81);
    layer('east', .74,270,.65,.934);
    layer('air',.12,1110,1.2,1);
    layer('base',0,530,.66,.68,true);
    layer('edge',0,2250,.70,1.12,true);
    layer('floor',0,90,.87,.554);

    let prev=-1;
    function update({t=0,speed,steer,tuck,air,storm,cave}={}) {
      const at=ac.currentTime;
      if (at-prev<.027) return;
      prev=at;
      t=Number.isFinite(t)?t:0;
      const v=clamp(speed), s=Math.max(-1, Math.min(1, +steer||0)), k=Math.abs(s);
      const m=clamp(tuck), a=clamp(air), u=clamp(storm), c=clamp(cave);
      const gust=.93+.13*Math.sin(t*1.8)+.092*Math.sin(t*3.23)+.05*Math.sin(t*5.11);
      const wind=(.095+v*.20+u*.17)*gust*(1-.28*m)*(1-.83*a)*(1-.56*c);
      const contact=v*(1-a)*(1-a);
      const ruts=.91+.078*Math.sin(t*26)+.076*Math.sin(t*14.57);
      loops.west(at,wind*(1-.14*s),160+148*v+68*u+39*Math.sin(.73*t));
      loops.east(at,wind*(1+.14*s),153+133*v+88*u+44*Math.sin(1.04*t));
      loops.air(at,wind*(.095+.085*v),810+v*540+u*360,Math.sin(.93*t)*.41);
      loops.base(at,contact*(.43+.25*k)*ruts,330+385*v+120*k,s*.24);
      loops.edge(at,contact*(.125+Math.pow(k,.8)*.45)*ruts,1290+974*v+850*k,-s*.68);
      loops.floor(at,(.074+.16*c+.75*u+.042*v)*(1-.90*a),74+15*gust);
      smooth(wet.gain,.075+.26*c,at,.16);
    }

    // One-shot envelopes and irregular resonant partials, without samples.
    function burst(t,d,hz,end,amp,x=0,q=.9,grit=false,rise=.006) {
      const n=noise(grit), b=band(hz,q), v=gain(0);
      n.playbackRate.value=.84+.25*random();
      n.connect(b).connect(v).connect(pan(x)).connect(sends);
      b.frequency.setValueAtTime(hz,t);
      b.frequency.exponentialRampToValueAtTime(end,t+d);
      v.gain.setValueAtTime(0,t);
      v.gain.linearRampToValueAtTime(amp,t+rise);
      v.gain.exponentialRampToValueAtTime(.0001,t+d);
      play(n,t,d+.02);
    }
    function mode(t,d,hz,end,amp,x=0,rise=.009) {
      const o=ac.createOscillator(), v=gain(0);
      o.frequency.setValueAtTime(hz,t);
      o.frequency.exponentialRampToValueAtTime(end,t+d);
      o.connect(v).connect(pan(x)).connect(sends);
      v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(amp,t+rise);
      v.gain.exponentialRampToValueAtTime(.00003,t+d);
      play(o,t,d+.02);
    }
    function bell(t,large) {
      const base=large ? 131 : 189;
      burst(t,.32,1360,260,.29,-.08);
      burst(t,.65,309,125,.67);
      // Beating doublets model the two flexural axes of the casting.
      for (const [ratio,level,d,x] of [[1,.07,5,-.31],[1.008,.048,5.1,.26],
        [2.31,.036,3.5,.22],[2.326,.023,3.3,-.22],[3.82,.027,2.4,-.25],
        [5.72,.017,1.75,.2],[8.33,.011,1,.06],[10.08,.009,.55,-.25]]) {
        const f=base*ratio;
        mode(t,d*(large?1.22:1),f*1.004,f,level,x,.012);
      }
    }
    function cue(name) {
      const t=ac.currentTime+.004;
      if (t-recent[name]<.095 || live.size>100) return;
      recent[name]=t;
      const side=random()>.5?1:-1;
      switch(name) {
        case 'gate':  // Flash of fabric on either side, and a tiny brass clasp.
          burst(t,.36,670,1720,.30,-.7,.86,false,.08);
          burst(t+.085,.33,1630,510,.23,.68,.7,false,.065);
          mode(t+.11,.39,1378,1360,.024,-.35);
          mode(t+.11,.25,2367,2360,.012,.32);
          break;
        case 'hit':
          burst(t,.23,580,105,.95,.18);
          burst(t+.03,.49,3100,470,.79,-.33,.65,true);
          mode(t,.19,131,52,.115);
          break;
        case 'jump':
          burst(t,.42,1820,570,.85,-.5,.84,true,.034);
          burst(t,.41,770,173,.41,.45,.74,false,.043);
          break;
        case 'land':
          burst(t,.34,222,57,1.55);
          burst(t+.015,.67,1950,485,1.27,.4,.76,true,.039);
          burst(t+.036,.51,1470,340,.77,-.62,.7,true);
          mode(t,.22,112,44,.089);
          break;
        case 'crack':
          burst(t,.19,2280,375,.55,-.54);
          burst(t+.044,.34,880,99,1.13,.08);
          mode(t,.45,138,39,.125);
          for (let i=0; i<7; i++) {
            const dt=.072+i*.066+random()*.046;
            burst(t+dt,.22+random()*.31,700+random()*2600,250,.18+random()*.22,side*(i-3)/4);
          }
          burst(t+.1,3.6,110,48,1.73,0,.83,false,.41);
          burst(t+.3,3.7,635,81,.67,.32,.76,true,.51);
          break;
        case 'giant':
          burst(t,4.8,73,49,1.62,-.05,.75,false,.85);
          burst(t+.17,3.2,428,147,1.37,.42,.65,true,.65);
          burst(t+.3,4.15,292,67,.88,-.6,.7,true,.75);
          mode(t,3.8,62,45,.091,-.32,.51);
          mode(t+.25,3.7,92,60,.054,.17,.72);
          mode(t+.36,2.8,174,111,.029,.36,.86);
          for (let j=0;j<6;j++)
            burst(t+.4+random()*1.4,.49,127+230*random(),73,.59,random()*1.6-.8);
          break;
        case 'bell': bell(t,false); break;
        case 'finish': bell(t,true); burst(t,3,217,710,.24,0,.83,false,.49); break;
      }
    }
    function stop() {
      const t=ac.currentTime;
      smooth(master.gain,0,t,.016);
      for (const n of live) { try { n.stop(t+.11) } catch {} }
      setTimeout(()=>{
        echoes.forEach(n=>n.disconnect()); master.disconnect(); live.clear();
        if (!active && ac.state==='running' && ac.suspend) ac.suspend().catch(()=>{});
      },180);
    }
    const spatial=window.fieldAudio?.skiLayer(ac,sum);
    return {update(f){update(f);spatial?.update(f)},cue,stop(){spatial?.stop();stop()}};
  }

  window.skiAudio = {
    start() {
      if (!Context) return;
      try {
        if (!ctx || ctx.state==='closed') { ctx=new Context(); textures=null; active=null }
        if (ctx.state!=='running' && ctx.resume) ctx.resume().catch(()=>{});
        if (!textures) textures=[texture(false),texture(true)];
        if (!active) { active=field(ctx); active.update() }
      } catch { /* A device can be out of audio channels. Keep skiing. */ }
    },
    update(state){ if (active) active.update(state) },
    cue(name){ if (active) active.cue(name) },
    stop(){ if (active) { active.stop(); active=null } }
  };
})();
