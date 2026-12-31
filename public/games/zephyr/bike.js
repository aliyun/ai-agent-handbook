import {step,span} from '../ridge/route.js'
import {road} from './course.js'
// The name of this module is retained for existing preload links.
export function cockpit(canvas, assets) {
  const c = canvas.getContext('2d');
  const TAU = Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=x=>Math.min(1,Math.max(0,x));
  const mod=(x,n)=>x-Math.floor(x/n)*n;
  const rand=i=>mod(sin(8365.485*i+2.4)*20001,1);
  function surface(w,h,paint) {
    const dst=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');dst.width=w;dst.height=h;
    const d=dst.getContext('2d',{willReadFrequently:true});
    paint(d,w,h);return dst.transferToImageBitmap?.()||dst
  }
  // Independent arms pivot just below the frame. Matching the wrist lift
  // to the turn and the descent keeps the horizon and the cuffs distinct.
  const wing=assets.wing||new Image()
  if(!assets.wing)wing.src=new URL('./wing.webp',import.meta.url)
  const cloud=assets.wisp||new Image()
  if(!assets.wisp)cloud.src=new URL('./wisp.webp',import.meta.url)
  let shadow
  function sleeves(f,a,bank,v,wind,W,H){
    if(!wing.width)return
    if(!shadow)shadow=surface(792,446,(g,w,h)=>{
      g.drawImage(wing,0,0,w,h);g.globalCompositeOperation='source-atop'
      g.fillStyle='#142341ae';g.fillRect(0,0,w,h)
    })
    const w=Math.min(H*.606,W*.435),h=w*.563,s=f.s,t=f.t
    const lift=span(3730,3800,3890,3955,s)+span(2286,2340,2450,2492,s)
    const shade=clamp(.11+.85*a.storm+.64*a.over+.21*a.look+.15*a.white+.26*span(132,245,354,452,s))
    const tension=Math.min(1,.67*f.boost+.23*a.duck+.19*v+.44*span(2472,2516,2560,2606,s))
    for (const side of [1,-1]){
      const load=side*bank,u=sin(t*3.1+side*1.2),buffet=wind*(.009*cos(t*23+side*3)+.006*sin(t*35.7+side))
      const offset=-.13-.19*tension+.031*f.jump-.033*load+.007*u
      const bottom=.206+.041*load+.132*tension-.036*f.jump-.032*lift+.02*u+.027*a.shake
      c.save()
      c.translate(side>0?0:W,0);c.scale(side,1)
      c.translate(w*offset,H+bottom*h)
      c.rotate(-.116-.089*f.jump+.095*tension+.012*u+.103*load-.061*lift+buffet)
      c.drawImage(wing,0,-h,w,h)
      c.globalAlpha=clamp(shade+.07*side*(.5-a.dusk))
      c.drawImage(shadow,0,-h,w,h)
      c.restore()
    }
  }
  const streak=surface(135,13,(g,w,h)=>{
    const v=g.createLinearGradient(0,0,w,0);v.addColorStop(0,'#fffde4');v.addColorStop(1,'#fff5c000')
    g.fillStyle=v;g.beginPath();g.moveTo(0,6);g.lineTo(w,1);g.lineTo(w,12);g.fill()
  })
  const n=62,seed=Array.from({length:n},(_,i)=>[rand(i+64),rand(i*211),rand(3*i)])
  return (f,a,lite)=>{
    const W=canvas.width,H=canvas.height,s=f.s,t=f.t
    c.clearRect(0,0,W,H)
    const v=clamp(.38*f.boost+.47*a.air+.25*a.storm+(f.speed-24)/43)*(1-a.look*.8)
    const bank=f.steer*.57-2.66*road(s).bank+.094*sin(s*.03),wind=v+.34
    c.save();c.translate(.5*W,.445*H)
    for(let i=0;i<(lite?35:n);i++){
      const [b,k,j]=seed[i],p=(.0184*s+j)%1
      const ang=TAU*b,rx=cos(ang),ry=sin(ang)
      const dist=.055+(p*p)*.65,x=rx*W*dist,y=ry*H*dist
      c.save();c.translate(x,y);c.rotate(Math.atan2(y,x))
      if(i%6===0&&s<1160){
        c.globalAlpha=.84*p;c.fillStyle=i%2?'#f9b54f':'#ede297';c.rotate(s*.07+i);c.scale(1,sin(i+s*.22))
        c.beginPath();c.ellipse(0,0,H*.012*p,H*.004*p,0,0,TAU);c.fill()
      }else{
        c.globalAlpha=(.125+.36*k)*p*wind
        c.drawImage(streak,0,0,H*(.004+.094*v)*p,H*(.001+k*.0018)*p)
      }
      c.restore()
    }
    c.restore()
    const crown=step(5336,5377,s)*step(5399,5383,s)
    if(crown>0){
      const gold=c.createRadialGradient(W*.5,H*.41,0,W*.5,H*.41,H*.72)
      gold.addColorStop(0,'#fffcdf02');gold.addColorStop(.55,'#ffec9341');gold.addColorStop(1,'#ffb230a2')
      c.globalAlpha=crown;c.fillStyle=gold;c.fillRect(0,0,W,H);c.globalAlpha=1
    }
    if(a.white+a.lightning>0){c.fillStyle='rgba(255,248,234,'+(.61*a.white+.45*a.lightning)+')';c.fillRect(0,0,W,H)}
    sleeves(f,a,bank,v,wind,W,H)
    // Faint condensation brushes across the sleeves and out of frame.
    const humidity=.046+.61*a.white+.11*a.air+.125*a.storm+.084*f.boost
    if(cloud.width)for(let i=0;i<(lite?4:8);i++){
      const [b,k,j]=seed[i+9],side=(i&1)?1:-1,p=(.021*s+j+i*.13)%1
      const r=H*(.24+.31*k+.48*p),y=H*(.65+.21*b+.22*p)
      c.save();c.translate(W*(.5+side*(.15+.43*p)),y)
      c.rotate(side*(.37+.21*b-.13*f.jump)+.053*bank)
      c.globalAlpha=humidity*sin(p*Math.PI)*(.52+.41*b)
      c.drawImage(cloud,-r*.77,-.14*r,r*1.54,r*(.127+.057*k+.13*a.white));c.restore()
    }
    if(a.storm>.01){c.fillStyle='rgba(14,27,45,'+a.storm*.145+')';c.fillRect(0,0,W,H)}
  }
}
