import * as T from '../ridge/three.module.min.js'

// The silhouette and smile use the same control points as the expedition seal.
// Top-stitching, twill and reversed thread angles are baked only once on entry.
export function embroidery(id) {
 const c=document.createElement('canvas')
 c.width=c.height=384
 const g=c.getContext('2d')
 const accent=['','#f28b51','#f27c5c','#ecb661','#eeb97c','#e9c063'][id]
 const disk=(x,y,r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const line=(path,col,width)=>{g.strokeStyle=col;g.lineWidth=width;g.stroke(path)}
 const ring=r=>{const p=new Path2D();p.arc(0,0,r,0,2*Math.PI);return p}
 g.translate(192,192)
 disk(0,0,192,'#182433')
 disk(0,0,173,id===3?'#403b35':'#26394c')
 line(ring(177),'#141c25',9)
 line(ring(171),accent,6)
 g.setLineDash([6,6]);line(ring(182),'#928d80',4)
 g.setLineDash([2,4]);line(ring(173),'#ead8ab80',9)
 g.setLineDash([])
 g.translate(2,15);g.scale(.89,.89)
 const p=new Path2D('M-127 3 C-137 -77 -87 -137 3 -138 C86 -140 138 -91 137 -27 C137 -4 128 11 122 19 C160 24 161 57 121 64 C125 91 92 104 61 90 C42 111 5 111 -17 93 C-36 122 -85 112 -90 79 C-129 84 -160 61 -159 24 C-159 5 -145 -1 -127 3Z')
 g.lineJoin='round';g.lineCap='round'
 g.shadowOffsetY=6;g.shadowColor='#060b10cf';g.shadowBlur=7
 line(p,'#0a1b2b',11);g.shadowBlur=0;g.shadowOffsetY=0
 g.fillStyle='#e4e3d2';g.fill(p)
 line(p,'#b0bfc4',5)
 for(const x of [-65,32]){
  disk(x,-29,33,'#13273a')
  const eye=new Path2D();eye.arc(x,-29,28,2.59,5.87);line(eye,'#dce1da',3.6)
 }
 line(new Path2D('M-30 9 C-22 16 -12 18 -2 10'),'#122333',7)
 g.save();g.clip(p);g.setTransform(1,0,0,1,0,0)
 for(let i=-400;i<600;i+=3){g.strokeStyle='rgba(7,15,33,.14)';g.lineWidth=1.15;g.beginPath();g.moveTo(i,0);g.lineTo(i+200,384);g.stroke()}
 g.restore()
 const pixels=g.getImageData(0,0,384,384),a=pixels.data
 let seed=11
 for(let y=0,i=0;y<384;y++)for(let x=0;x<384;x++,i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  const l=.98+.095*Math.sin(.89*x+1.6*y)+.05*Math.sin(2.1*x-y*1.22)+.31*(seed/4294967296-.5)
  for(let k=0;k<3;k++)a[i+k]*=l
 }
 g.setTransform(1,0,0,1,0,0);g.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
