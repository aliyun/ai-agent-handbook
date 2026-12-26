// Shared geometry for the interactive map and GitHub's script-free SVG.
// Contours follow the actual node positions. No clock, random seed or network I/O.
export const xml = value => String(value ?? '').replace(/[&<>"']/g, ch =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const rnd = n => Math.round(n * 10) / 10

function isolines(slots, seed) {
  const nx=109, ny=85, step=4
  const values = new Float64Array(nx*ny)
  const bump = (x,y) => Math.exp(-x*x-y*y)
  const ox = i => (i%nx-(nx-1)/2)*step, oy = i => (Math.floor(i/nx)-(ny-1)/2)*step
  for(let i=0;i<values.length;i++) {
    const u=ox(i),v=oy(i)
    const x=u+9*Math.sin(v/29+seed+u/58)+4*Math.sin(u/14+v/11+seed)+1.35*Math.sin(v/4-u/6)
    const y=v+9*Math.sin(u/35-seed+v/57)+3*Math.cos(u/11-v/15+seed)+1.8*Math.sin(u/6+v/5)
    let value=.89*bump(x/85,y/81)
    for(const [a,b] of slots) {
      value+=.87*bump((x-a)/35,(y-b*1.44)/37)+.34*bump((x-a*.61)/54,(y-b*.88)/44)
    }
    values[i]=value
  }
  // Trace crossings around each occupied cell, then join the segments into rings.
  const lines=[]
  for(const level of [.035,.055,.08,.109,.142,.187,.234,.296,.36,.43,.514,.596,.68,.764,.85,.945,1.043,1.15,1.27,1.41,1.58,1.78,2,2.23]) {
    const points=new Map(),adj=new Map()
    function cross(a,b){
      if(a>b)[a,b]=[b,a]
      const id=2*a+Number(b-a>1)
      if(!points.has(id)){
        const t=(level-values[a])/(values[b]-values[a])
        points.set(id,[Math.round(ox(a)+(ox(b)-ox(a))*t),Math.round(oy(a)+(oy(b)-oy(a))*t)])
        adj.set(id,[])
      }
      return id
    }
    for(let row=0;row<ny-1;row++) for(let col=0;col<nx-1;col++){
      const a=row*nx+col, b=a+1, c=a+nx+1, d=a+nx
      const A=values[a]>=level,B=values[b]>=level,C=values[c]>=level,D=values[d]>=level
      if(A===B&&B===C&&C===D) continue
      const cuts=[]
      if(A!==B)cuts.push(cross(a,b))
      if(B!==C)cuts.push(cross(b,c))
      if(C!==D)cuts.push(cross(c,d))
      if(D!==A)cuts.push(cross(d,a))
      if(cuts.length===4 && A)cuts.push(cuts.shift())
      for(let j=0;j<cuts.length;j+=2) {
        const s=cuts[j],t=cuts[j+1]
        adj.get(s).push(t);adj.get(t).push(s)
      }
    }
    let path=''
    for(const start of points.keys()){
      let id=start,ring=[]
      while(points.has(id)){
        const xy=String(points.get(id))
        if(ring.at(-1)!==xy)ring.push(xy)
        points.delete(id)
        id=adj.get(id).find(k=>points.has(k))
      }
      if(ring.length>5) path+='M'+ring.filter((_,i)=>i%2===0).join(' ')+'Z'
    }
    if(path) lines.push(path)
  }
  return lines
}

const smallAnchors=[[303,237],[673,256],[345,113],[494,245],[645,364],[960,253],[897,490],[559,520],[688,32],[349,493],[355,336],[68,503],[656,646],[316,685],[704,934],[853,765],[438,782],[66,747]]
const names={tools:'工具调用',recovery:'任务恢复',book:'知识检索',memory:'上下文记忆','multi-agent':'多 Agent',permissions:'权限安全',diagnostics:'观测诊断',interface:'流式多模态',performance:'成本路由',evaluation:'评测回归',evolution:'技能进化',release:'部署发布'}
export function shortName(data,g,lng) {
  return lng ? data.mini[g][1] : (names[data.icons[g]] || [...data.groups[g][0]].slice(0,6).join(''))
}
export function makeGeometry(data, compact=false){
  const {qs,groups,mechanisms,layout,palette}=data
  const cols=compact?3:4, rows=Math.ceil(groups.length/cols)
  const W=compact?1010:1360, H=data.originalGrid?(compact?1050:805):rows*265+24
  const points={},edges=[],groupsById=groups.map((_,g)=>qs.filter(q=>q.g===g))
  let land='',wires='',dots='',spark='',seed=314
  const next=()=>((seed=seed*16807%2147483647)/2147483647)
  layout.forEach(([g,xx,yy,slots],idx)=>{
    let x=xx+30,y=yy*1.44+27
    if(compact||!data.originalGrid){
      x=W/cols*(.5+idx%cols)+(idx%2?12:-10)
      y=144+Math.floor(idx/cols)*((H-24)/rows)+(idx%2?11:-12)
    }
    points['g'+g]=[x,y]
    const c=xml(palette[g])
    land+=`<g data-land="${g}" transform="translate(${rnd(x)},${rnd(y)})" fill="${c}" stroke="${c}" stroke-linejoin="round" fill-rule="evenodd">`
    for(const [i,d] of isolines(slots,idx+1).entries()){
      land+=`<path d="${d}" fill-opacity="${i<4?.014:.023}" stroke-width="${i%4===0?1.65:1.04}" stroke-opacity="${((i%4===0?.34:.23)+i*.012).toFixed(3)}"/>`
    }
    land+='</g>'
    groupsById[g].forEach((q,i)=>{ const [u,v]=slots[i];points[q.i]=[rnd(x+u),rnd(y+v*1.44)] })
  })
  function place(k){
    const fixed=compact?smallAnchors[k]:data.gold[k]&&[data.gold[k][0]+30,data.gold[k][1]*1.44+27]
    const taken=Object.values(points)
    const gap=(x,y)=>taken.reduce((dist,[a,b])=>Math.min(dist,Math.hypot(x-a,y-b)),Infinity)
    if(data.originalGrid&&fixed&&gap(...fixed)>33)return fixed
    let best,score=-1
    for(let x=56;x<W-40;x+=32)for(let y=40;y<H-32;y+=32){
      const s=gap(x,y)-(fixed&&data.originalGrid?.09*Math.hypot(x-fixed[0],y-fixed[1]):0)
      if(s>score){score=s;best=[x,y]}
    }
    return best
  }
  mechanisms.forEach((m,k)=>{points['m'+k]=place(k)})
  for(const q of qs)for(const k of q.keys){
    const [x,y]=points[q.i],[u,v]=points['m'+k],b=(next()-.5)*.46
    const path=`M${x} ${y}Q${rnd((x+u)/2+(y-v)*b)} ${rnd((y+v)/2+(u-x)*b)} ${rnd(u)} ${rnd(v)}`
    edges.push([q.i,k])
    wires+=`<path data-edge="${q.i}-${k}" stroke="${xml(palette[q.g])}" d="${path}"${q.auto?' stroke-dasharray="7 6"':''}/>`
    if(next()<.11)spark+=`<circle r="2" fill="#fffde6"><animateMotion path="${path}" begin="-${Math.round(next()*7)}s" dur="${(4+next()*6).toFixed(1)}s" repeatCount="indefinite"/></circle>`
  }
  for(let i=0;i<270;i++)dots+=`<circle cx="${Math.floor(next()*W)}" cy="${Math.floor(next()*H)}" r="${rnd(next()*1.4+.52)}" opacity="${(next()*.55+.1).toFixed(2)}"/>`
  const pos=([x,y])=>`left:${x/W*100}%;top:${y/H*100}%`
  return {points,edges,land,dots,wires,spark,pos,W,H}
}
