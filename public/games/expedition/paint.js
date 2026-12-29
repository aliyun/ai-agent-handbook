// The simulation owns the clock. Drawing can lower the pixel budget, never change game time.
export async function painter(canvas,images,medal,id,lite,compact,w,h,ratio){
 const {create}=await import('./'+['','','','sun','river','whale'][id]+'.js')
 // A software canvas avoids GPU/CPU round trips on hosts with slow compositing.
 canvas.getContext('2d',{alpha:false,willReadFrequently:compact})
 const scene=create(canvas,images,medal,lite)
 let limit,quality=1,previous=0,deltas=[],streak=0,hold=0,epoch=0,frames=0
 function size(width=w,height=h,density=ratio){
  w=width;h=height;ratio=density
  const area=Math.max(1,w*h)
  limit=Math.min(ratio,lite?1.18:1.6,(lite?1280:1920)/Math.max(w,h,1),Math.sqrt((lite?875000:1850000)/area))
  const scale=Math.max(Math.min(1,438/Math.max(w,h,1)),limit*quality)
  const cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale))
  if(cw!==canvas.width||ch!==canvas.height){canvas.width=cw;canvas.height=ch}
 }
 function setQuality(desired){
  const minimum=lite?Math.min(770,Math.max(640,w*.48)):Math.min(960,Math.max(760,w*.59))
  const floor=Math.min(1,minimum/(Math.max(1,w,h)*limit))
  const next=Math.max(floor,Math.min(1,desired))
  if(Math.abs(quality-next)<.035)return
  quality=next;size();hold=12;deltas.length=0;streak=0
 }
 function reset(){
  previous=0;streak=0;hold=1;deltas.length=0;epoch=0;frames=0
 }
 function render(f){
  const now=performance.now(),ms=now-previous
  if(previous&&ms>0){
   if(hold>0)hold--
   else {
    deltas.push(ms)
    const urgent=deltas.length>=3&&deltas.slice(-3).every(v=>v>65)
    if(urgent||deltas.length>=20){
     const a=deltas.sort((a,b)=>a-b),median=a[a.length>>1],upper=a[Math.floor(a.length*.8)]
     if(median>26||upper>43){
      const multiplier=median>70?.56:median>40?.75:.87
      setQuality(quality*multiplier);streak=0
     }else if(median<19&&upper<23&&++streak>=6){
      setQuality(quality+.08);streak=0
     }else if(upper>26)streak=0
     deltas.length=0
    }
   }
  }
  previous=now
  f.detail=Math.min(lite?.72:1,quality*1.08)
  scene.draw(f)
  if(!epoch)epoch=now
  else frames++
  if(now-epoch>=1200){
    const count=Math.round(1000*frames/(now-epoch))
    epoch=now;frames=0
    return {count,width:canvas.width,height:canvas.height}
  }
 }
 size()
 return {render,size,reset,change(mode){lite=mode;quality=mode?Math.min(quality,.87):1;reset();size()},dispose(){scene.dispose?.()}}
}
