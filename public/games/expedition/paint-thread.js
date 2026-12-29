import {painter} from './paint.js'
// Keep only the latest camera. A busy renderer never builds up a queue of stale turns.
let scene
self.onmessage=async({data:d})=>{
 if(d.init){
  try{
   scene=await painter(d.canvas,d.images,d.medal,d.id,d.lite,d.compact,...d.size)
   self.postMessage('ready')
  }catch(error){self.postMessage('fallback')}
 }else if(d.quality!==undefined)scene?.change(d.quality)
 else if(d.reset)scene?.reset()
 else if(d.size)scene?.size(...d.size)
 else self.postMessage(scene.render(d)||1)
}
