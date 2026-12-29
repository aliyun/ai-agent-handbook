// Keep a broadside silhouette against the sky, with the city in view.
const {sin,cos,PI,max,min,atan2}=Math
const clamp=x=>max(0,min(1,x))
function ease(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const route=[
 [2400,178,-20,288,-.08],[2590,108,11,187,.01],
 [2710,38,23,133,.08],[2810,-24,21,105,.035],[2890,-31,20,89,-.038],
 [2980,-2,17,80,-.13],[3060,11,9.7,75,-.158],
 [3120,3,11,65,-.123],[3160,-2,14,57,-.054],
 [3184,-7,16,55,.025],[3230,-16,22,56,.136],
 [3300,-27,28,65,.214],[3390,-47,32,86,.138],
 [3460,-57,26,112,.026],[3550,-35,13,159,-.069],
 [3680,-25,12,225,-.045],[3830,0,-32,412,-.02]
]
function pose(s){
 let i=1
 while(i<route.length-1&&route[i][0]<s)i++
 const b=route[i-1],c=route[i],a=route[max(0,i-2)],d=route[min(i+1,route.length-1)]
 const h=c[0]-b[0],u=clamp((s-b[0])/h),v=1-u,t=u*u*(3-2*u)
 return b.map((y,k)=>y+t*(c[k]-y)+u*v*h*(v*(c[k]-a[k])/(c[0]-a[0])-u*(d[k]-y)/(d[0]-b[0])))
}
export function calflite(g,assets,road){
 const loops=Array.from({length:54},(_,i)=>[i*.618%1,sin(81*i),cos(41*i),i%3])
 return (f,point)=>{
  const s=f.s,t=f.t
  if(s<2420||s>=3810)return
  const [,x,y,d,angle]=pose(s),p=road(s),q=road(s+46)
  const near=ease(3020,3130,s)*ease(3250,3180,s)
  const heading=atan2(q.x-p.x,46)*.65*(1-near)
  const wave=sin(1.29*t)*(.96-.57*near)
  const xx=p.x+x*cos(heading)+d*sin(heading),yy=p.y+1.64+y+(q.y-p.y)*.013*min(120,d)+wave
  const anchor=point(xx,yy,s+d*cos(heading)-x*sin(heading))
  if(!anchor)return
  const opacity=ease(2420,2770,s)*ease(3810,3430,s)*(.91+.09*near)
  const scale=anchor.r*(.152-.012*near)
  const rot=angle+.029*cos(t*.88)
  g.save()
  g.globalAlpha=opacity
  g.translate(anchor.x,anchor.y)
  g.rotate(rot)
  g.scale(scale,scale)
  // Streamlines slip off the trailing fluke, each cloud thread travelling
  // independently of the body while the rider gains on it.
  if(near<.92){
   for(const [u,v,w,j] of loops){
    const progress=(u+t*(.236+.051*j))%1
    const x=364+254*progress+17*v,y=-69+v*54+w*progress*53+10*sin(t*2-progress*7+w)
    g.globalAlpha=.61*opacity*(1-near)*sin(PI*progress)
    g.strokeStyle=j===0?'#fff5cd':'#fffcf5'
    g.lineWidth=1.37+.45*v
    g.beginPath();g.moveTo(x,y);g.lineTo(x+9+7*w,y+2*sin(t+u));g.stroke()
   }
  }
  g.globalAlpha=opacity
  g.drawImage(assets.whale,-211,-200,664,442)
  if(near>.06){
   for(let i=0;i<14;i++){
    const phase=t*2.7-i*.49
    g.globalAlpha=opacity*near*(.46+.31*sin(phase))
    g.fillStyle=i%4?'#ffd48a':'#fffaaf'
    g.beginPath();g.arc(32+8.76*i,-10-6*sin(i*.42),.42+.26*cos(i*3.8),0,PI*2);g.fill()
   }
  }
  g.restore()
 }
}
