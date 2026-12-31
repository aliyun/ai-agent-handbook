// Run the opening in parallel with the world loader. The game clock and
// persisted run are created separately, only once the camera has handed over.
export function prepareLaunch(id,{q,en,quiet}){
 const preference=q.get('intro')
 if(/^[234]$/.test(q.get('chapter'))||preference==='0'||
    (preference!=='1'&&matchMedia('(prefers-reduced-motion: reduce)').matches))return null

 const controller=new AbortController(),{signal}=controller
 const wait=document.getElementById('wait')
 let resolveReady,present=false,painted=false
 const ready=new Promise(resolve=>{resolveReady=resolve})
 const sequence=import('./intro.js').then(({launch})=>{
  if(signal.aborted)return
  const result=launch(id,{en,quiet,chapter:1,ready,signal})
  present=true
  if(painted)wait.hidden=true
  return result
 }).catch(error=>{
  console.warn('Opening unavailable',error)
  controller.abort()
 })
 function cancel(){
  resolveReady(false)
  controller.abort()
  wait.hidden=false
 }
 async function handoff(draw){
  draw()
  painted=true
  if(present)wait.hidden=true
  resolveReady(true)
  // A slow or missing cinematic must not block a ready course. Count only
  // visible time, and keep the silent first frame valid through rotation.
  let timer,stamp,expire,remaining=22000
  const timeout=new Promise(resolve=>{expire=resolve})
  function watch(){
   if(timer){
    clearTimeout(timer);timer=0
    remaining-=performance.now()-stamp
   }
   if(!document.hidden){
    stamp=performance.now()
    timer=setTimeout(()=>{controller.abort();expire()},remaining)
   }
  }
  addEventListener('resize',draw)
  document.addEventListener('visibilitychange',watch)
  watch()
  try{
   await Promise.race([sequence,timeout])
   while(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
  }finally{
   clearTimeout(timer)
   document.removeEventListener('visibilitychange',watch)
   removeEventListener('resize',draw)
  }
 }
 return {handoff,cancel}
}
