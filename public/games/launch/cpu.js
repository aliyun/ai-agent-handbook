// Fallback for browsers without hardware WebGL. Render the same rig, in metres,
// to transparent RGBA. A reciprocal-depth buffer keeps the narrow threads and
// buckles in front of the fabric without sorting thousands of overlapping faces.
const {min,max,ceil,floor,sqrt}=Math
const daylight=[
 null,
 [.70,.84,1.12, .39,.78,1.28],
 [1.16,1.22,1.35, 1.45,.97,.55],
 [1.27,.96,.66, 1.68,.62,.20],
 [.89,1.09,1.03, 1.07,1.27,.71],
 [1.17,1.08,.98, 1.69,1.03,.47]
]
const gamma=new Uint8Array(4096)
for(let i=0;i<4096;i++){
 const x=i/4095
 gamma[i]=Math.round(255*(x<.0031308?12.92*x:1.055*x**(1/2.4)-.055))
}
const encode=x=>gamma[min(4095,max(0,x*4095|0))]

export function makeCpu(canvas,id){
 const ctx=canvas.getContext('2d',{alpha:true})
 const [r,g,b,rr,gr,br]=daylight[id]
 let width=0,height=0,last=-Infinity,frame,pixels,depth
 let verts=new Float32Array(6*1024),badge=null,dead=false
 let ox,oy,near,extra
 const levels=new WeakMap()
 // Choose a prefiltered size for the moving embroidered disc.
 function insignia(source,size){
  let mips=levels.get(source)
  if(!mips){
   const {width:w,height:h}=source
   mips=[source.getContext('2d').getImageData(0,0,w,h)]
   levels.set(source,mips)
  }
  let a=mips[0]
  for(let level=1;a.width>max(24,size*1.55);level++){
   if(!mips[level]){
    const w=a.width>>1,h=a.height>>1,buf=new Uint8ClampedArray(w*h*4)
    const data=a.data,line=a.width*4
    let k=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const p=y*2*line+8*x
     for(let j=p;j<p+4;j++)buf[k++]=(data[j]+data[j+4]+data[j+line]+data[j+line+4]+2)>>2
    }
    mips[level]={width:w,height:h,data:buf}
   }
   a=mips[level]
  }
  return a
 }
 // Only the handful of triangles crossing the lens need clipping. Behind
 // the near plane, X and Y are stored before division and Z as signed depth.
 function edge(out,a,b){
  const v=verts,d=1/v[a+2],t=(d-near)/(d-near-v[b+2])
  const u=(1-t)*d/near,w=t/near
  v[out]=ox+u*(v[a]-ox)+w*v[b]
  v[out+1]=oy+u*(v[a+1]-oy)+w*v[b+1]
  v[out+2]=1/near
  v[out+3]=badge?u*v[a+3]+w*v[b+3]:v[a+3]+t*(v[b+3]-v[a+3])
  v[out+4]=badge?u*v[a+4]+w*v[b+4]:v[a+4]+t*(v[b+4]-v[a+4])
  v[out+5]=v[a+5]+t*(v[b+5]-v[a+5])
 }
 function clip(a,b,c,sign){
  const i=verts[a+2]>0,j=verts[b+2]>0,k=verts[c+2]>0,n=i+j+k
  if(!n)return
  const x=extra,y=extra+6
  if(n===1){
   const A=i?a:j?b:c,B=i?b:j?c:a,C=i?c:j?a:b
   edge(x,A,B);edge(y,A,C);triangle(A,x,y,sign)
  }else{
   const C=!i?a:!j?b:c,A=!i?b:!j?c:a,B=!i?c:!j?a:b
   edge(x,A,C);edge(y,B,C);triangle(A,B,y,sign);triangle(A,y,x,sign)
  }
 }
 function triangle(A,B,C,sign){
  const v=verts
  if(v[A+2]<=0||v[B+2]<=0||v[C+2]<=0)return clip(A,B,C,sign)
  const ax=v[A],ay=v[A+1],bx=v[B],by=v[B+1],cx=v[C],cy=v[C+1]
  const u=bx-ax,w=by-ay,p=cx-ax,q=cy-ay,area=u*q-p*w
  if(area*sign>0||Math.abs(area)<.003)return
  const start=max(0,ceil(min(ay,by,cy))),end=min(height,ceil(max(ay,by,cy)))
  if(start>=end||max(0,ceil(min(ax,bx,cx)))>=min(width,max(ax,bx,cx)))return
  // The three interpolants are sRGB for opaque cloth and metal, and
  // perspective-correct U/Z, V/Z and diffuse light for the badge.
  const inv=1/area
  const z=v[A+2],red=v[A+3],green=v[A+4],blue=v[A+5]
  const z1=v[B+2]-z,z2=v[C+2]-z,r1=v[B+3]-red,r2=v[C+3]-red
  const g1=v[B+4]-green,g2=v[C+4]-green,b1=v[B+5]-blue,b2=v[C+5]-blue
  const zx=(z1*q-z2*w)*inv,zy=(z2*u-z1*p)*inv
  const rx=(r1*q-r2*w)*inv,ry=(r2*u-r1*p)*inv
  const gx=(g1*q-g2*w)*inv,gy=(g2*u-g1*p)*inv
  const bx0=(b1*q-b2*w)*inv,by0=(b2*u-b1*p)*inv
  if(ay>by){const t=A;A=B;B=t}
  if(v[B+1]>cy){const t=B;B=C;C=t}
  if(v[A+1]>v[B+1]){const t=A;A=B;B=t}
  const x0=v[A],x1=v[B],y0=v[A+1],y1=v[B+1],y2=v[C+1]
  const slope=(v[C]-x0)/(y2-y0),top=(x1-x0)/(y1-y0),bottom=(v[C]-x1)/(y2-y1)
  for(let y=start;y<end;y++){
   const left=x0+(y-y0)*slope,right=y<y1?x0+(y-y0)*top:x1+(y-y1)*bottom
   const first=max(0,ceil(min(left,right))),stop=min(width,ceil(max(left,right)))
   const dx=first-ax,dy=y-ay
   let d=z+dx*zx+dy*zy,R=red+dx*rx+dy*ry,G=green+dx*gx+dy*gy,Bv=blue+dx*bx0+dy*by0
   const limit=y*width+stop
   if(badge){
    const {width:tw,height:th,data}=badge
    for(let j=y*width+first;j<limit;j++,d+=zx,R+=rx,G+=gx,Bv+=bx0){
     if(d<depth[j])continue
     const k=4*(min(th-1,max(0,G*th/d|0))*tw+min(tw-1,max(0,R*tw/d|0)))
     if(data[k+3]<90)continue
     depth[j]=d
     pixels[j]=0xff000000|min(255,data[k]*Bv)|(min(255,data[k+1]*Bv)<<8)|(min(255,data[k+2]*Bv)<<16)
    }
   }else{
    for(let j=y*width+first;j<limit;j++,d+=zx,R+=rx,G+=gx,Bv+=bx0){
     if(d<depth[j])continue
     depth[j]=d;pixels[j]=mark|R|(G<<8)|(Bv<<16)
    }
   }
  }
 }
 // Static ripstop and weathering. Fine grain is sampled once per visible
 // pixel. Surface marks follow the stone, metal and snow in world space.
 const grain=new Float32Array(256*256)
 let seed=428
 for(let y=0,i=0;y<256;y++)for(let x=0;x<256;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const scratch=(seed/4294967296-.5)*.14
  grain[i++]=scratch+.022*Math.sin(x*.335+y*.44+4*Math.cos(y*.17))+
   .023*Math.sin(y*.42+.44*Math.sin(x*.66))+.024*Math.sin(x*.16+3*Math.sin(y*.071))
 }
 let mark,actor
 const foot=id===2?.18:.13,scaleX=[0,82,65,57,0,104][id],scaleZ=[0,96,129,239,0,113][id]
 function finish(camera){
  const m=camera.matrixWorld.elements,P=camera.projectionMatrix.elements
  const ax=2*m[0]/(P[0]*width),az=2*m[2]/(P[0]*width)
  const bx=-2*m[4]/(P[5]*height),bz=-2*m[6]/(P[5]*height)
  const cx=m[12],cz=m[14],px=actor?.[12]??0,pz=actor?.[14]??0
  const strength=id===3?1:max(0,min(1,1.26-.62*Math.abs(pz)))
  for(let y=0,k=0;y<height;y++){
   const rx=bx*(y-oy)-m[8],rz=bz*(y-oy)-m[10]
   for(let x=0;x<width;x++,k++){
    const color=pixels[k],layer=color>>>24
    if(!layer||layer===255)continue
    let v=1,R=0,G=0,B=0
    if(layer===253){
     v=.997+grain[(x&255)+((y&255)<<8)]*.71
    }else{
     const d=1/depth[k]
     const X=cx+(ax*(x-ox)+rx)*d,Z=cz+(az*(x-ox)+rz)*d
     const phase=grain[((X*scaleX+8192)&255)+(((Z*scaleZ+8192)&255)<<8)]
     v=.976+phase*(id===2?.69:1.33)
     const dx=X-px,dz=Z-pz
     if(Math.abs(dx)<2&&Math.abs(dz)<1.8){
      const i=.8*dx+.6*dz-.57,j=.6*dx-.8*dz
      const band=max(0,1-.6*i*i-4.1*j*j)
      const offset=Math.abs(dx)-foot
      const pad=id===3?max(0,1-1.72*dx*dx-.95*dz*dz):
       max(0,1-20*offset*offset-(id===2?1.05:7.5)*dz*dz)
      const loss=(.39*band*band+.52*pad*pad)*strength
      v*=1-loss
      if(id===2){G=8*loss;B=31*loss}
     }
     if(id===1){
      const ex=Math.abs(X)-1.18,ez=Z+.43
      const reflection=max(0,1-ex*ex*21-ez*ez*1.24)
      const light=reflection*reflection*(1.02+phase*4)
      R=107*light;G=46*light;B=8*light
     }else if(id===5){
      const a=X-1.68,b=Z+.47
      v*=1-.41*max(0,1-a*a*1.39-b*b*1.86)
     }
    }
    pixels[k]=0xff000000|min(255,(color&255)*v+R)|
     (min(255,((color>>8)&255)*v+G)<<8)|(min(255,((color>>16)&255)*v+B)<<16)
   }
  }
 }
 function mesh(obj,camera,deck){
  const geo=obj.geometry,m=obj.material
  if(!m||m.visible===false||m.opacity<=0||!geo.attributes.position)return
  const direct=m.isMeshBasicMaterial||m.emissiveIntensity>0&&m.emissive?.getHex()!==0
  const ground=deck&&!direct,cloth=!deck&&!direct&&(m.vertexColors||m.map?.isDataTexture)
  mark=ground?0xfe000000:cloth?0xfd000000:0xff000000
  const mv=obj.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld)
  const a=mv.elements,n=obj.normalMatrix.getNormalMatrix(mv).elements
  const P=camera.projectionMatrix.elements
  const sx=.5*width*P[0],sy=-.5*height*P[5],cx=.5*(1-P[8])*width-.5,cy=.5*(1+P[9])*height-.5
  if(!geo.attributes.normal)geo.computeVertexNormals()
  const attr=geo.attributes,pos=attr.position.array,norm=attr.normal.array
  const count=attr.position.count,colors=attr.color?.array,cs=attr.color?.itemSize||3
  const scale=attr.color?.normalized&&colors.BYTES_PER_ELEMENT===1?1/255:1
  const col=m.color,cr=(col?.r??1)*scale,cg=(col?.g??1)*scale,cb=(col?.b??1)*scale
  const em=m.emissive,power=m.emissiveIntensity??1
  const er=(em?.r||0)*power,eg=(em?.g||0)*power,eb=(em?.b||0)*power
  const shine=.022+.52*(1-(m.roughness??.72))**2+.08*(m.metalness||0)
  const patch=obj.userData.patch&&m.map?.image,uv=attr.uv?.array
  extra=6*count;near=max(.001,camera.near);ox=cx;oy=cy
  if(verts.length<extra+12)verts=new Float32Array(extra+12)
  const v=verts
  let hi=-Infinity,lo=Infinity
  for(let k=0,i=0,j=0;k<count;k++,i+=3,j+=6){
   const x=pos[i],y=pos[i+1],z=pos[i+2]
   const distance=-(a[2]*x+a[6]*y+a[10]*z+a[14])
   const visible=distance>=near,iz=visible?1/distance:1
   v[j]=(visible?cx:0)+sx*(a[0]*x+a[4]*y+a[8]*z+a[12])*iz
   v[j+1]=(visible?cy:0)+sy*(a[1]*x+a[5]*y+a[9]*z+a[13])*iz
   v[j+2]=visible?iz:distance-near
   const h=norm[i],l=norm[i+1],t=norm[i+2]
   let X=n[0]*h+n[3]*l+n[6]*t,Y=n[1]*h+n[4]*l+n[7]*t,Z=n[2]*h+n[5]*l+n[8]*t
   const inv=1/(sqrt(X*X+Y*Y+Z*Z)||1)
   X*=inv;Y*=inv;Z*=inv
   const key=max(0,-.65*X+.61*Y+.44*Z)
   const fill=direct?1:(.39+.14*Y+.71*key)*(ground?(id===2?.76:.82):1)
   if(patch){
    lo=min(lo,v[j]);hi=max(hi,v[j])
    v[j+3]=uv[k*2]*iz;v[j+4]=(1-uv[k*2+1])*iz;v[j+5]=.72+.26*fill
    continue
   }
   const half=max(0,-.383*X+.36*Y+.85*Z)
   const h2=half*half,h4=h2*h2,h8=h4*h4
   const spec=direct?0:shine*h8*h8
   const rim=max(0,.70*X+.68*Y-.21*Z)
   const light=direct?0:(.34+shine)*rim*rim*rim*rim*(ground?.48:1)
   const u=k*cs
   v[j+3]=encode(r*(cr*(colors?colors[u]:1)*fill+spec)+rr*light+er)
   v[j+4]=encode(g*(cg*(colors?colors[u+1]:1)*fill+spec)+gr*light+eg)
   v[j+5]=encode(b*(cb*(colors?colors[u+2]:1)*fill+spec)+br*light+eb)
  }
  badge=patch?insignia(patch,hi-lo):null
  const sign=m.side===2?0:(m.side===1?-1:1)*(mv.determinant()<0?-1:1)
  const idx=geo.index?.array,first=geo.drawRange.start,end=min(idx?.length??count,first+geo.drawRange.count)
  if(idx)for(let i=first;i<end-2;i+=3)triangle(idx[i]*6,idx[i+1]*6,idx[i+2]*6,sign)
  else for(let i=first*6;i<6*(end-2);i+=18)triangle(i,i+6,i+12,sign)
 }
 function visit(node,camera,deck=false){
  if(!node.visible||node.userData.noCpu)return
  if(node.userData.actor)actor=node.matrixWorld.elements
  if(node.userData.deck)deck=true
  if(node.isMesh)mesh(node,camera,deck)
  for(const child of node.children)visit(child,camera,deck)
 }
 function draw(scene,camera){
  if(dead)return false
  const now=performance.now()
  if(width!==canvas.width||height!==canvas.height){
   width=canvas.width;height=canvas.height
   if(!width||!height)return false
   frame=ctx.createImageData(width,height)
   pixels=new Uint32Array(frame.data.buffer)
   depth=new Float32Array(width*height)
  }else if(now-last<32)return false
  last=now
  scene.updateMatrixWorld()
  camera.updateWorldMatrix(true,false)
  depth.fill(0);pixels.fill(0)
  visit(scene,camera)
  finish(camera)
  ctx.putImageData(frame,0,0)
  return true
 }
 return {draw,dispose(){dead=true;frame=pixels=depth=verts=badge=actor=null}}
}
