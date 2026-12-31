import * as T from '../ridge/three.module.min.js'
import {athlete} from './athlete.js'
import {makeDeck} from './deck.js'

const {min,max,sin,PI}=Math
export const ease=(a,b,t)=>{t=min(1,max(0,(t-a)/(b-a)));return t*t*t*(t*(6*t-15)+10)}
const mix=(a,b,t)=>a+(b-a)*t
const V=(...a)=>new T.Vector3(...a)
const light=[
 null,[0xcbe4ff,0x8794ac,0xffb06d,0x5cc5ff],
 [0xe4efff,0x94acce,0xffc290,0xd0e5ff],
 [0xffdfb7,0xf37a44,0xffab4a,0xffbe86],
 [0xe6fff8,0x628386,0xffeaab,0x81ebdd],
 [0xf8edce,0x8999b3,0xffb659,0xffedca]
]
// Both the WebGL and depth-buffer fallback render the same moving camera,
// attachment points, body and vehicles. All landmarks are in scene metres.
export function makeShot(id,lite){
 const seated=id===3||id===4
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1.778,.017,92)
 const rider=athlete(id,lite),platform=makeDeck(id,lite)
 platform.root.userData.deck=true
 scene.add(platform.root,rider.root)
 const [sky,floor,sun,rim]=light[id]
 const hemi=new T.HemisphereLight(sky,floor,id===1?1.48:1.76)
 const key=new T.DirectionalLight(sun,id===1?2.12:3.76)
 key.position.set(-4,3,-3)
 const contour=new T.DirectionalLight(rim,id===1?4.5:2.14)
 contour.position.set(4,1.8,-3)
 const bounce=new T.DirectionalLight(sky,id===1?1.32:1.23)
 bounce.position.set(-1.1,1.8,3)
 scene.add(hemi,key,contour,bounce)
 if(!lite){
  scene.fog=new T.Fog([0,0x395e89,0xcad9ec,0xc3673e,0xacc1b3,0xffd3a9][id],id===2?3.9:5.1,id===3?40:16)
  // Wide contact plus two tighter foot shadows, independent of shadow-map support.
  const c=document.createElement('canvas');c.width=c.height=96
  const g=c.getContext('2d'),fade=g.createRadialGradient(48,48,1,48,48,48)
  fade.addColorStop(0,'#071326ee');fade.addColorStop(.33,'#031328a8');fade.addColorStop(1,'#00000000')
  g.fillStyle=fade;g.fillRect(0,0,96,96)
  const map=new T.CanvasTexture(c)
  for(const s of seated?[0]:[-1,0,1]){
   const sh=new T.Mesh(new T.PlaneGeometry(s?.48:1.87,s?.62:1.12),
    new T.MeshBasicMaterial({map,transparent:true,opacity:s?.94:.66,depthWrite:false}))
   sh.rotation.x=-PI/2;sh.position.set(s*(id===2?.18:.13)+(s?0:.18),.014,s?-.05:.11)
   if(id!==4)scene.add(sh)
   sh.userData.foot=true;sh.userData.noCpu=true
  }
 }
 const rear=V(),head=V(),aim=V(),wide=V()
 function sample(t,w,h){
  rider.update(t);platform.update(t)
  const ratio=w/h,portrait=min(1,ratio/1.23)
  const open=ease(.08,2.70,t),rise=ease(1.65,3.96,t),push=ease(3.36,4.87,t)
  const bend=ease(3.39,4.19,t),follow=ease(3.66,4.83,t)
  rider.anchor.getWorldPosition(rear);rider.head.getWorldPosition(head)
  for(const obj of scene.children)if(obj.userData.foot)obj.material.opacity=(1-follow)*.77
  // Begin inches from the shoulder. Drift in an arc to see the launch point,
  // then accelerate past the crown following the pilot's forward motion.
  const orbit=mix(-1.07,.07,rise)
  wide.set(orbit,seated?1.33:1.41,(seated?2.54:3.13)+rise*.19)
  const eye=cam.position
  eye.copy(rear).add(V(-.184-.049*t,.045+.038*t,.573+.164*t)).lerp(wide,open)
  eye.y+=bend*.24
  eye.lerp(V(head.x-.08,head.y+.355,head.z-.38),push)
  aim.copy(rear).add(V(-.089*portrait,.024,.01))
  aim.lerp(V(-.36*portrait*(1-.27*rise),seated?.776:.975,-.044),open)
  aim.y-=bend*.088
  aim.lerp(V(.01,head.y+.21,head.z-2.21),push)
  eye.x+=.009*sin(t*3.27);eye.y+=.008*sin(t*4.07)
  cam.aspect=ratio
  cam.fov=39.8+open*1.4+push*25+max(0,1-ratio)*22
  cam.updateProjectionMatrix();cam.lookAt(aim)
  cam.rotateZ((.008*sin(t*1.89)+.021*open-.055*push)*(id===4?1.6:1))
  cam.updateMatrixWorld()
  return {open,rise,push,bend,follow}
 }
 function dispose(){
  const objects=new Set()
  scene.traverse(node=>{
   if(node.geometry)objects.add(node.geometry)
   if(node.material){
    objects.add(node.material)
    for(const x of Object.values(node.material))if(x?.isTexture)objects.add(x)
   }
  })
  for(const o of objects)o.dispose?.()
  scene.clear()
 }
 return {sample,scene,cam,dispose}
}
