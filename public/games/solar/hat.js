// Arc-length parameterization of the foundry's top hat. Stations are the
// simulation clock. Travel distance is longer because both shafts are vertical.
// A sampled symmetric easement keeps the tangent continuous even at ±90°.
// At the two verticals z is constant, so no Z-based slope calculation is used.
const {sin,cos,PI,floor}=Math
const start=1960,end=2390,N=512,L=54,V=76,C=10
const angle=u=>PI*.5*(u-.83*sin(2*PI*u)/(2*PI))
const h=new Float64Array(N+1)
for(let i=1;i<=N;i++)h[i]=h[i-1]+sin(angle((i-.5)/N))*L/N
const Q=h[N],run=(end-start-C-4*Q)*.5,top=Q*2+V
const rise=u=>{const v=u*N,i=floor(v);return i>=N?Q:i<0?0:h[i]+(h[i+1]-h[i])*(v-i)}
// Distance, station and positive speed at each join. The descent runs
// roughly four times faster than the lip, then the brakes catch.
const half=run+2*L+V+C*.5,total=2*half
const stops=[
 [start,0,1],[2049,run,1.78],[2079,run+L,1.69],
 [2132,run+L+V,1.15],[2190,half-C*.5,.51],[2210,half+C*.5,.55],
 [2250,half+C*.5+L,2.06],[2280,total-run-L,2.72],[2303,total-run,2.08],
 [end,total,1]
]
export function coaster(s){
 if(s<=start||s>=end)return {pitch:0,weight:0,speed:1,rise:0,z:-s,arc:s+(s>=end?total-(end-start):0),g:0}
 let i=1
 while(stops[i][0]<s)i++
 const [s0,a,v]=stops[i-1],[s1,b,w]=stops[i],m=s1-s0,u=(s-s0)/m
 const c=3*(b-a)-m*(2*v+w),d=-2*(b-a)+m*(w+v)
 const arc=a+u*(m*v+u*(c+u*d)),speed=v+u*(2*c+3*d*u)/m
 const ascending=arc<=half,k=(ascending?arc:total-arc)-run
 let y=0,z=k,pitch=0,g=0
 if(k>0&&k<L){
  const p=k/L
  y=rise(p);z=Q-rise(1-p);pitch=angle(p);g=sin(PI*p)**2
 }else if(k>=L&&k<=L+V){
  y=Q+k-L;z=Q;pitch=PI*.5
 }else if(k>L+V&&k<2*L+V){
  const p=(2*L+V-k)/L
  y=top-rise(p);z=Q+rise(1-p);pitch=angle(p);g=-(sin(PI*p)**2)
 }else if(k>=2*L+V){y=top;z=2*Q+k-2*L-V}
 const f=Math.min((s-start)/23,(end-s)/23,1)
 return {pitch:ascending?pitch:-pitch,weight:f*f*(3-2*f),speed,rise:y,z:ascending?-start-run-z:-end+run+z,arc:start+arc,g}
}
