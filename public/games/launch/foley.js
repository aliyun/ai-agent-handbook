// Non-musical launch foley. Render the one-shot details into one short
// stereo buffer so a dropped frame never bunches several impacts together.
const length = 4.9
const rate = 24000
const clamp = x => Math.max(0, Math.min(1, x))
const silent = {tick(){}, stop(){}}

function gear(ac,id){
  const track = ac.createBuffer(2,Math.ceil(rate*length),rate)
  const left = track.getChannelData(0), right = track.getChannelData(1)
  let seed = 317*id
  const noise = () => ((seed = Math.imul(seed,1664525)+1013904223|0) / 2147483648)
  // Equal-power balance and up to 0.5 ms of arrival delay at the far ear.
  function pan(start,len,x,level){
    const first = Math.floor(start*rate), size = Math.round(len*rate)
    const dx = Math.round(12*x), l = first+Math.max(0,dx), r = first+Math.max(0,-dx)
    const a = level*Math.sqrt(.5-.5*x), b = level*Math.sqrt(.5+.5*x)
    return {l,r,a,b,size,n:Math.min(size,left.length-Math.max(l,r))}
  }
  // A mass of moving air filtered by two leaky integrators. The spectral
  // centre can slide independently from the pressure envelope.
  function air(t,len,x,g,lo,hi,peak=.27){
    const {l,r,a,b,size,n}=pan(t,len,x,g)
    let fast=0,slow=0,s=seed
    const k = f => 1-Math.exp(-6.28*f/rate)
    const from=k(lo), delta=k(hi)-from
    for(let i=0;i<n;i++){
      s=Math.imul(s,1664525)+1013904223|0
      const u=i/size, f=from+u*delta
      fast+=(s/2147483648-fast)*f
      slow+=(fast-slow)*(.24*f)
      const p = u<peak?u/peak:(1-u)/(1-peak)
      const v=(fast-slow)*p*(2-p)
      left[l+i]+=v*a
      right[r+i]+=v*b
    }
    seed=s
  }
  // Damped material resonances, with inharmonic overtones for the buckle,
  // hollow hull, brake housing, and aluminium poles.
  function shell(t,x,hz,g,decay,bend=0){
    const {l,r,a,b,size,n}=pan(t,decay,x,g)
    const w=2*Math.PI*hz/rate
    for(let i=0;i<n;i++){
      const u=i/size
      const v=Math.sin(w*i*(1+bend*u))*Math.exp(-6*u)*Math.min(1,i*(1400/rate))
      left[l+i]+=v*a
      right[r+i]+=v*b
    }
  }
  function lock(t,x,scale,g=1){
    air(t-.014,.047,x,.55*g,3600,850,.33)
    shell(t,x,352*scale,.19*g,.098,-.22)
    shell(t,x,1043*scale,.099*g,.096)
    shell(t+.002,x,1721*scale,.047*g,.265)
    shell(t+.011,x,3029*scale,.025*g,.108)
    air(t+.024,.034,x,.23*g,3200,960,.18)
  }
  // A wide valley with a short pressure dip just before the push-off.
  for(const side of [-1,1]){
    air(0,3.76,.76*side,.53,260,115,.58+.16*side)
    air(.02,3.32,.8*side,.071,720,1440,.35+.2*side)
    air(3.62+.11*side,1.28-.11*side,.63*side,.7,120,450,.79)
    air(4+.08*side,.9-.08*side,.85*side,.11,450,2450,.66)
  }
  // Shoulder straps sliding against the coat; quick return as they tighten.
  air(.07,.6,-.31,.123,740,3100,.69)
  air(.47,.34,.22,.158,2280,470,.26)
  air(3.31,.45,-.34,.115,930,2140,.57)
  if(id===1){
    lock(.616,.29,1.17)
    lock(.77,.36,.96,.56)
    for(let k=0;k<72;k++){
      const t=.1+(1+noise())*2.16,x=.82*noise()
      air(t,.018,x,.032+.023*noise(),4850,1400,.1)
    }
    air(1.2,2.07,.23,.4,200,80,.38)
    lock(3.61,-.51,.42,.7)
    air(3.77,.34,.29,.28,680,190,.23)
  }else if(id===2){
    for(const [time,x] of [[.38,-.56],[.92,.5],[3.52,-.46],[3.67,.52]]){
      lock(time,x,1.6,.66)
      air(time,.39,x,.19,2970,670,.2)
      shell(time+.03,x,176,.09,.134,-.32)
    }
    // Grains of compacted powder sheared by the ski edges.
    for(let i=0;i<72;i++){
      air(3.84+.88*i/72,.02+.013*noise(),.84*noise(),.071,4300,950,.16)
    }
  }else if(id===3){
    air(.15,.53,-.27,.37,1700,140,.62)
    for(let i=0;i<5;i++)lock(.43+.016*i*i,-.41,.61+.04*i,i===4?1:.48)
    shell(.7,-.04,97,.15,.69,-.21)
    air(1.04,2.58,.29,.52,98,121,.57)
    lock(3.51,.52,.72,1.13)
    for(const t of [3.73,4.15,4.47,4.7]){
      lock(t,-.28,.49,.59)
      lock(t+.07,.35,.55,.51)
    }
  }else if(id===4){
    for(const [t,x] of [[.42,-.48],[.61,-.41],[3.43,.62]]){
      air(t,.053,x,.42,2270,680,.13)
      shell(t,x,184,.21,.19,-.29)
      shell(t,x,451,.12,.159,-.18)
      shell(t+.012,x,103,.119,.26,-.1)
    }
    for(const [t,x] of [[.94,-.64],[3.61,.63],[4.18,-.72]]){
      air(t,.7,x,.27,450,2760,.41)
      air(t,.64,x,.45,379,110,.36)
      for(let i=0;i<20;i++)shell(t+.25+.23*noise(),x,670+470*noise(),.029,.053,.51)
    }
  }else{
    for(const [t,x] of [[.57,-.54],[1.03,.55],[3.61,.33],[3.83,-.73]]){
      air(t-.13,.38,x,.23,3910,570,.36)
      air(t,.23,x,.49,570,97,.14)
      // Wind rattles loose folds before the wings inflate.
      for(let i=0;i<6;i++)air(t+.021*i,.046,x,.128,1250,380,.13)
    }
  }
  return track
}

// A single moving environmental source reuses the in-game field recordings.
// (file, start, gain, horizontal origin, elevation, initial depth, travel)
const horizons = [null,
  ['thunder',1.28,.44,2.4,2,-4,1.6],
  ['ice',1.6,.26,-2,-1,-3,2],
  ['lava',.05,.34,1,-2,-3,1.7],
  ['river',.03,.37,-1.2,-.8,-3,2.3],
  ['whale',.68,.15,3,1.6,-4,2]
]

export function createFoley(id){
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
  if(!Audio||!horizons[id])return silent
  let ac,output,point,bed,cue,controller,started=false,heard=false,dead=false
  const events=['pointerdown','keydown','touchend']
  function wake(){
    if(!dead&&ac.state!=='running')ac.resume()?.catch(()=>{})
  }
  function stop(){
    if(dead)return
    dead=true
    controller?.abort()
    for(const type of events)globalThis.removeEventListener?.(type,wake)
    if(!ac)return
    const close=()=>{if(ac.state!=='closed')ac.close()?.catch(()=>{})}
    if(output&&ac.state==='running'){
      output.gain.setTargetAtTime(0,ac.currentTime,.006)
      setTimeout(close,44)
    }else close()
  }
  const [name,onset,level,fromX,y,z,travel]=horizons[id]
  try{
    ac=new Audio()
    wake()
    for(const type of events)globalThis.addEventListener?.(type,wake,{passive:true})
    output=ac.createGain()
    output.gain.value=.86
    output.connect(ac.destination)
    try{
      point=ac.createPanner()
      point.panningModel='HRTF'
      point.rolloffFactor=0
      if(!point.positionX)throw Error()
    }catch{
      point=ac.createStereoPanner?.()||ac.createGain()
    }
    point.connect(output)
    controller=new AbortController()
    fetch(new URL('../fx/'+name+'.mp3',import.meta.url),{signal:controller.signal})
      .then(r=>r.ok?r.arrayBuffer():null)
      .then(b=>b&&!dead?ac.decodeAudioData(b):null)
      .then(b=>{if(!dead)cue=b}).catch(()=>{})
    bed=gear(ac,id)
  }catch{
    stop()
    return silent
  }
  function play(buffer,offset,gain,destination,fade){
    const node=ac.createBufferSource(),volume=ac.createGain()
    const start=ac.currentTime,end=start+Math.min(length-(destination===point?onset:0),buffer.duration)-offset
    if(end-start<.08)return
    node.buffer=buffer
    node.connect(volume)
    volume.connect(destination)
    const up=Math.min((end-start)*.4,fade)
    volume.gain.setValueAtTime(0,start)
    volume.gain.linearRampToValueAtTime(gain,start+up)
    volume.gain.setValueAtTime(gain,Math.max(start+up,end-.19))
    volume.gain.linearRampToValueAtTime(0,end)
    node.start(start,offset)
    node.stop(end)
  }
  function tick(t){
    if(dead||!Number.isFinite(t)||t<0)return
    if(t>=length)return stop()
    if(ac.state!=='running')return
    try{
      if(!started){
        started=true
        play(bed,t,1,output,.029)
      }
      const u=clamp((t-onset)/(length-onset)),x=fromX*(1-u*1.44)
      if(point.positionX){
        point.positionX.setTargetAtTime(x,ac.currentTime,.045)
        point.positionY.setTargetAtTime(y,ac.currentTime,.045)
        point.positionZ.setTargetAtTime(z+travel*u,ac.currentTime,.045)
      }else if(point.pan)point.pan.setTargetAtTime(.22*x,ac.currentTime,.045)
      if(cue&&!heard&&t>=onset){
        heard=true
        play(cue,t-onset,level,point,t-onset<.06?.032:.18)
      }
    }catch{stop()}
  }
  return {tick,stop}
}
