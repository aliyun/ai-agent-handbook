import {painter} from './paint.js'
export async function display(id,images,medal,lite,compact=false){
 let canvas=document.getElementById('scene')
 const size=()=>[innerWidth,innerHeight,devicePixelRatio||1]
 let stats=null,busy=false,pending=null,worker=null,handed=false,closed=false,local=null,last=null
 function dispose(){closed=true;worker?.terminate();local?.dispose()}
 function resize(){if(worker)worker.postMessage({size:size()});else local?.size(...size())}
 function reset(){pending=null;if(worker)worker.postMessage({reset:true});else local?.reset()}
 function draw(f){
  last=f
  if(worker){if(busy){pending=f;return}busy=true;worker.postMessage(f)}
  else stats=local?.render(f)??stats
 }
 const api={get stats(){return stats},draw,dispose,resize,reset,change(mode){lite=mode;if(worker)worker.postMessage({quality:mode});else local?.change(mode)}}
 async function direct(){
  worker?.terminate();worker=null
  if(handed){
    const c=document.createElement('canvas');c.id=canvas.id;canvas.replaceWith(c);canvas=c
    handed=false
  }
  local=await painter(canvas,images,medal,id,lite,compact,...size())
  if(last)local.render(last)
  return api
 }
 if(!canvas.transferControlToOffscreen||!window.Worker||!window.createImageBitmap||!window.OffscreenCanvas)return direct()
 try{
  worker=new Worker(new URL('./paint-thread.js',import.meta.url),{type:'module'})
  let rejectStartup
  const ready=new Promise((resolve,reject)=>{
    rejectStartup=reject
    worker.onmessage=e=>e.data==='ready'?resolve():reject()
    worker.onerror=e=>{e.preventDefault();reject()}
  })
  const init=async()=>{
   const maps=await Promise.all([...images,medal].map(i=>createImageBitmap(i)))
   if(!worker||closed)return
   const target=canvas.transferControlToOffscreen();handed=true
   const seal=maps.pop()
   worker.postMessage({init:true,canvas:target,images:maps,medal:seal,id,lite,compact,size:size()},[target,...maps,seal])
  }
  const timeout=setTimeout(()=>rejectStartup(),7500)
  init().catch(rejectStartup)
  try{await ready}finally{clearTimeout(timeout)}
  worker.onerror=()=>{if(!closed)direct()}
  worker.onmessage=ev=>{
    if(ev.data!==1)stats=ev.data
    busy=false
    if(pending){const p=pending;pending=null;draw(p)}
  }
  resize();return api
 }catch{return direct()}
}
