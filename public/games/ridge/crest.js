// Kunlun's mountain seal. One transparent master for the gates, the hand and the journal.
import {catchY,step,span} from './route.js'
const TAU=Math.PI*2
function sheet(size){
 const c=document.createElement('canvas');c.width=c.height=size;return c
}
const masters=new Map()
export function makeCrest(id=2){
 if(masters.has(id))return masters.get(id)
 const c=sheet(640),g=c.getContext('2d')
 g.scale(1.25,1.25);g.translate(256,256)
 const stops=(gradient,colors)=>{colors.forEach((col,i)=>gradient.addColorStop(i/(colors.length-1),col));return gradient}
 const styles={
 1:['#158c94','#94efde','#fff5bb','#59bfae','#fffbc7','#86e9e5','#176265','#d4ffe2','#108289','#084353','#092236','#041522','#0f4957'],
 3:['#95450f','#ffb85c','#fff0ab','#e36a2a','#ffea97','#fd9f42','#9a330e','#ffd085','#8f441e','#612b1b','#3d1d19','#1c1012','#713213'],
 4:['#1c886c','#7fe2b2','#efffd6','#36b993','#f1fff6','#80e1b1','#13785e','#c0ffcf','#237d5b','#0e4935','#0b3026','#041e20','#0c5139'],
 5:['#7278b2','#bccaf3','#ffffff','#96a9d9','#fffacd','#d7eaff','#778bb5','#ffffff','#526699','#304781','#172950','#0e143b','#1a2b56']
 }
 const v=styles[id]
 const gold=stops(g.createLinearGradient(-110,-186,73,182),v?v.slice(0,8):['#a66124','#ffdc88','#fff7c1','#e4a449','#ffffd0','#ecb454','#b66521','#ffed99'])
 const edge=stops(g.createLinearGradient(-148,-195,132,204),v?[v[2],v[3],v[9],v[5],v[2],v[0],v[10]]:['#fff4be','#cc7a31','#422116','#c88d44','#fff0a4','#ad5f26','#4b2312'])
 const brass=stops(g.createLinearGradient(-200,-122,163,178),v?[v[0],v[1],v[6],v[9],v[5],v[7],v[9]]:['#7b3b11','#eda344','#9a5b2d','#422e28','#a76628','#fcd079','#844523'])
 const enamel=stops(g.createRadialGradient(-48,-54,9,0,0,220),v?v.slice(8):['#274568','#183351','#111e39','#090e23','#211a1d'])
 function path(points,fill,line,lw=1,close=true){
  g.beginPath()
  if(typeof points==='number')g.arc(0,0,points,0,TAU)
  else for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  if(close)g.closePath()
  if(fill){g.fillStyle=fill;g.fill()}
  if(line){g.strokeStyle=line;g.lineWidth=lw;g.stroke()}
 }
 const ring=(r,col,width)=>path(r,null,col,width)
 const lens=(x,y,r)=>{
  const a=g.createRadialGradient(x,y,.25,x,y,r)
  a.addColorStop(0,'#fffefa');a.addColorStop(.18,'#fff2a9bb');a.addColorStop(.5,'#ffb3375c');a.addColorStop(1,'#ff8d1400')
  g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
 }
 g.lineJoin='round'
 path(251,v?.[10]||'#37231c',v?.[1]||'#ffc25a',2)
 path(248,edge)
 ring(244,'#fff7c353',1.8);ring(240,brass,4)
 path(237,enamel,'#301c12',4)
 ring(233,gold,3.5);ring(229,'#d29449',1)
 ring(209,'#784326',1);ring(204,edge,5)
 ring(198,'#010316',5);ring(196,gold,2.4)
 for(let k=0;k<96;k++){
  g.save();g.rotate(k*TAU/96)
  const major=k%12===0
  if(id===1){
   if(major)path([0,-233,10,-214,0,-219,-10,-214],gold)
   else path([0,-225,0,k%3?-219:-212],null,v[5],2,false)
  }else if(id===3){
   if(k%3===0)path([-12,-212,-12,-220,-8,-220,-8,-227,8,-227,8,-220,12,-220,12,-212],k%6===0?gold:brass,v[3])
  }else if(id===4){
   for(const u of [-1,1])path([0,-219+7*u*Math.cos(k*TAU/8),14.5,-219+7*u*Math.cos((k+1)*TAU/8)],null,u===1?v[1]:'#f5d786',3,false)
  }else if(id===5){
   if(k%6===0)path([0,-231,4,-222,12,-219,4,-216,0,-207,-4,-216,-12,-219,-4,-222],gold)
   else path([0,-219,1,-219],null,v[1],k%3?1.6:4,false)
  }else if(major)path([0,-230,8,-219,0,-206,-8,-219],'#ffc966','#fff5b9',1.2)
  else path([0,-226,0,k%3?-219:-211],null,k%3?'#b58149':'#ffdd84',k%3?1.6:3,false)
  g.restore()
 }
 // Dark hand-chased rays inside the dial.
 for(let i=0;i<48;i++){
  g.save();g.rotate(i*TAU/48)
  path([0,-190,0,-108],null,i%3?'#fff7ba11':'#ffc57027',i%3?1:2,false)
  g.restore()
 }
 // Loopie from the bathyscaphe's porthole. Fired enamel in a raised gold bezel.
 const disk=(x,y,r,fill)=>{
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=fill;g.fill()
 }
 const outline=()=>{
  g.beginPath()
  g.moveTo(-127,3)
  g.bezierCurveTo(-137,-77,-87,-137,3,-138)
  g.bezierCurveTo(86,-140,138,-91,137,-27)
  g.bezierCurveTo(137,-4,128,11,122,19)
  g.bezierCurveTo(160,24,161,57,121,64)
  g.bezierCurveTo(125,91,92,104,61,90)
  g.bezierCurveTo(42,111,5,111,-17,93)
  g.bezierCurveTo(-36,122,-85,112,-90,79)
  g.bezierCurveTo(-129,84,-160,61,-159,24)
  g.bezierCurveTo(-159,5,-145,-1,-127,3)
  g.closePath()
 }
 const edgeLight=(width,stroke)=>{
  g.strokeStyle=stroke;g.lineWidth=width;g.stroke()
 }
 // Recess below the rim and a real mount underneath the enamel.
 g.save()
 g.translate(4,-7);g.rotate(-.066)
 g.save()
 g.shadowColor='#02081b';g.shadowBlur=18;g.shadowOffsetY=9
 g.translate(0,7);outline();edgeLight(17,'#552715')
 g.fillStyle='#8c5720';g.fill();g.restore()
 outline();edgeLight(17,edge);edgeLight(12,gold);edgeLight(6,'#623711')
 const pearl=stops(g.createRadialGradient(-50,-89,5,-4,-32,166),['#fffef1','#f6feff','#dff3ff','#abd8fc','#558ecc','#225580'])
 g.fillStyle=pearl;g.fill()
 g.save();g.clip()
 // Indigo penumbra between the flippers and the body.
 const shade=(x,y,r,power)=>{
  const sh=g.createRadialGradient(x,y,0,x,y,r)
  sh.addColorStop(0,'rgba(19,67,119,'+power+')');sh.addColorStop(1,'rgba(31,103,186,0)')
  disk(x,y,r,sh)
 }
 shade(-118,13,44,.52);shade(137,12,57,.46)
 shade(55,102,36,.63);shade(-13,103,37,.6);shade(-94,81,34,.7)
 const brush=(x,y,c1,c2,c3,c4,u,v,col,thick)=>{
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(c1,c2,c3,c4,u,v)
  g.lineCap='round';edgeLight(thick,col)
 }
 brush(-113,17,-103,46,-130,49,-147,23,'#aeccf32a',23)
 brush(121,31,127,37,136,39,144,37,'#effbff9c',10)
 brush(-152,16,-149,6,-135,10,-128,14,'#f4feffca',6)
 brush(-80,74,-73,98,-48,105,-32,86,'#d8f4ff66',6)
 brush(-108,-46,-96,-99,-49,-122,-15,-123,'#ffffffb8',8)
 brush(-99,-69,-89,-88,-79,-95,-65,-104,'#fff',5)
 outline();edgeLight(6,'#f4faff55')
 g.restore()
 // Glass eyes with the narrow crescent from Loopie's original face.
 for(const x of [-65,32]){
  const y=-29
  disk(x,y+2,34,'#fcfded88')
  disk(x,y-1,34,'#5981a371')
  disk(x,y,33,stops(g.createLinearGradient(x-6,y-34,x+8,y+32),['#204a70','#102c50','#091934','#193866']))
  g.beginPath();g.arc(x+.5,y+1,28,2.59,5.87)
  g.lineCap='round';edgeLight(3.6,'#f0fcff')
  g.beginPath();g.arc(x,y,26,.63,1.44);edgeLight(2.1,'#82cdf944')
 }
 brush(-30,11,-22,18,-12,20,-2,12,'#f9ffff8c',7)
 brush(-30,9,-22,16,-12,18,-2,10,'#0a2446',6.5)
 g.restore()
 // Three peaks remain the authorization mark. Their silhouette is independent of the portrait.
 g.save();g.translate(0,153)
 if(id===1){
   path([-18,-4,-12,-25,-15,-29,0,-43,15,-29,12,-25,18,-4],gold)
   path([-11,-19,-72,-39,-75,-20],gold)
   path([11,-19,72,-39,75,-20],gold)
   disk(0,-24,6,'#077283')
   for(const y of [1,14]){
    g.beginPath();g.moveTo(-91,y-9);g.bezierCurveTo(-54,y+8,-27,y-9,0,y);g.bezierCurveTo(27,y+9,54,y-8,91,y-9);edgeLight(6,gold)
   }
 }else if(id===3){
   g.translate(0,-6)
   for(let j=0;j<16;j++){g.rotate(TAU/16);path([-4,-23,0,j%2?-30:-36,4,-23],gold)}
   path(19,gold);path(11,v[10])
   for(let k of [-1,1])path([k*44,-8,k*104,-28,k*72,-4,k*44,1],gold)
 }else if(id===4){
   for(let k of [-1,1]){
    g.save();g.scale(k,1)
    for(let i=0;i<3;i++){
     g.beginPath();g.moveTo(29,12-i*11);g.bezierCurveTo(64,14-i*10,60,-9-i*10,103-i*16,-18-i*10);edgeLight(5,gold)
    }
    g.restore()
   }
   g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(-72,39,72,39,0,-40);g.fillStyle=gold;g.fill()
   disk(0,0,10,v[10]);disk(-4,-4,5,v[2])
 }else if(id===5){
   g.beginPath();g.moveTo(0,-8);g.bezierCurveTo(-36,-47,-68,-10,-108,-33);g.bezierCurveTo(-87,7,-22,-7,-10,25);g.lineTo(10,25);g.bezierCurveTo(22,-7,87,7,108,-33);g.bezierCurveTo(68,-10,36,-47,0,-8);g.fillStyle=gold;g.fill()
   path([0,-53,4,-38,18,-34,4,-30,0,-16,-4,-30,-18,-34,-4,-38],'#ffe59d')
 }else{
 path([-99,6,-61,-21,-42,-10,-2,-40,33,-11,57,-26,98,4,49,17,0,26,-50,17],'#6b3b19',edge,4)
 path([-99,4,-61,-24,-42,-13,-2,-43,33,-14,57,-29,98,1,49,14,0,23,-50,14],gold,'#ffdb83',1.4)
 path([-72,1,-49,-7,-60,-14],'#11203b')
 path([-44,6,-2,-30,26,-3,-1,-14,-16,-5,-13,-12],'#1a2740')
 path([43,-9,57,-20,75,-4,58,-10,53,-6],'#11203b')
 path([-46,7,1,1,52,6,0,16],'#162640')
 }
 g.restore()
 for(const side of [-1,1]){
  disk(side*175,-2,5,'#773f13');disk(side*175,-4,4.5,gold)
 }
 lens(-90,-118,29);lens(111,83,21)
 // Surface wear is applied only inside the coin.
 g.save();g.beginPath();g.arc(0,0,249,0,TAU);g.clip()
 let seed=9765
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<19000;i++){
  const x=r()*504-252,y=r()*504-252,d=.28+.92*r()
  if(x*x+y*y<168*168)continue
  g.fillStyle=i%3?'#fff4cc22':'#180e1699';g.fillRect(x,y,d,d*.8)
 }
 for(let i=0;i<135;i++){
  const x=500*r()-250,y=500*r()-250
  if(x*x+y*y<170*170)continue
  path([x,y,x+14*r(),y-8*r()],null,i%2?'#fffde638':'#00031044',r()*.7,false)
 }
 lens(-163,-180,37);lens(108,144,20)
 g.restore()
 masters.set(id,c)
 return c
}

// Light lies in the same tangent plane as the seal, keeping its narrow rim legible.
function corona(g,x,y,r,a){
 const glow=g.createRadialGradient(x,y,r*.81,x,y,r*1.68)
 glow.addColorStop(0,'rgba(255,184,73,0)')
 glow.addColorStop(.22,'rgba(255,236,135,'+a+')')
 glow.addColorStop(.28,'rgba(255,190,45,'+a*.77+')')
 glow.addColorStop(.55,'rgba(255,150,18,'+a*.29+')')
 glow.addColorStop(1,'rgba(255,120,15,0)')
 g.fillStyle=glow;g.fillRect(x-1.7*r,y-1.7*r,r*3.4,r*3.4)
}
const fade=t=>span(122.05,123.6,132.15,133.35,t)
export function crest3D(T,scene,image){
 const hand=new T.Group(),seal=new T.Group()
 hand.add(seal);scene.add(hand);hand.visible=false
 seal.rotation.x=-Math.PI/2
 const canvas=sheet(256)
 corona(canvas.getContext('2d'),128,128,73,1)
 const texture=source=>{
  const tx=new T.CanvasTexture(source)
  tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
  return tx
 }
 const add=(geo,props,layer)=>{
  const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false,...props})
  const shape=new T.Mesh(geo,material);shape.renderOrder=layer
  seal.add(shape)
  return shape
 }
 const glow=add(new T.PlaneGeometry(3.47,3.47),{map:texture(canvas),blending:T.AdditiveBlending},5)
 const rim=add(new T.CylinderGeometry(.988,.949,.059,80,1,true),{color:0xb36a22},6)
 rim.rotation.x=Math.PI/2;rim.position.z=-.029
 const coin=add(new T.CircleGeometry(1,96),{map:texture(image)},7)
 const bead=add(new T.TorusGeometry(.966,.009,7,96),{color:0xffdf82},8)
 bead.position.z=.006
 return ({t})=>{
  const a=fade(t)
  hand.visible=a>.001
  if(!hand.visible)return
  const low=1-step(121,134.96,t),rise=step(126.8,130.55,t)
  // Same transform as the fingers. As the palm meets the frozen ledge, its
  // inscription lifts through the powder to stay just above the snow cap.
  hand.position.set(22*low,catchY-82*low,-2370-28*low)
  hand.rotation.set(.014-.31*low,0,-.28*low)
  seal.position.set(0,5+low*(8+75*rise)-3.3*rise,2+28*low*(1-rise))
  seal.scale.setScalar(12.6-3.4*rise)
  coin.material.opacity=bead.material.opacity=rim.material.opacity=a
  glow.material.opacity=a*(.73+.17*Math.cos(t*4))
 }
}
export function crestLite(g,image,f,P){
 const a=fade(f.t)
 if(a<.001)return
 const p=P(2370),r=p.k*10.2
 g.save()
 g.globalAlpha*=a
 g.imageSmoothingQuality="high"
 g.translate(p.x-p.k,p.y+5.4*p.k);g.scale(1,.91)
 corona(g,0,0,r,.72+.15*Math.cos(f.t*4))
 g.drawImage(image,-r,-r,r*2,r*2)
 g.restore()
}
