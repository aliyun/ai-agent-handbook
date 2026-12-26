import {makeGeometry,shortName} from './geometry.mjs'

// Each mounting owns its search, pan, filters and listeners. VitePress can
// navigate away and remount this page without retaining old event handlers.
export function createLanding(DATA,book,base,lng) {
let root, mounted=false
const $=(s,e=root)=>e.querySelector(s), $$=(s,e=root)=>[...e.querySelectorAll(s)];
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const git='https://github.com/aliyun/ai-agent-handbook';
const {qs:Q,mechanisms:M,groups:G,src:S}=DATA, sources=Object.keys(S), projects=[...new Set(sources.map(k=>S[k][1]))],byId=Object.fromEntries(Q.map(x=>[x.i,x])),labQs=Q.filter(x=>x.art.challenge);
const icons={
github:'M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-2c-2.93.64-3.55-1.24-3.55-1.24-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.08-.64.08-.64 1.05.08 1.61 1.09 1.61 1.09.94 1.61 2.46 1.14 3.06.87.1-.68.37-1.15.67-1.41-2.34-.26-4.79-1.17-4.79-5.2 0-1.15.41-2.09 1.09-2.83-.11-.27-.47-1.34.1-2.8 0 0 .89-.28 2.9 1.08a10.1 10.1 0 0 1 5.28 0c2.01-1.36 2.89-1.08 2.89-1.08.58 1.46.22 2.53.11 2.8.68.74 1.09 1.68 1.09 2.83 0 4.04-2.46 4.94-4.81 5.2.38.33.71.97.71 1.95v2.88c0 .27.2.6.72.49A10.5 10.5 0 0 0 12 1.5Z',
book:'M12 6C9 3.5 5 3.5 2 4v15c4-.8 7-.3 10 1.5C15 18.7 18 18.2 22 19V4c-3-.5-7-.5-10 2v14',
file:'M6 2h8l5 5v14H5V2zM14 2v6h5M8 12h8M8 16h6',
copy:'M8 8h13v13H8zM15 5V3H3v12h2',
star:'m12 2 3 6.3 7 1-5 4.8 1.1 7-6.1-3.3-6.1 3.3L7 14.1 2 9.3l7-1z',
globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20Z',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5.5 5.5',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
layers:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
map:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3V5Zm7-3v17m6-14v17',
orbit:'M11 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0M2 12a10 5 0 1 0 20 0 10 5 0 1 0-20 0M12 2a5 10 0 1 0 0 20 5 10 0 1 0 0-20',
lab:'M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M7 14h10M10 17h1',
path:'M3 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 5h10a3.5 3.5 0 1 1 0 7H7a3.5 3.5 0 1 0 0 7h10',
nodes:'M10 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M2 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M17 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M6 16l5-8.5M18 16l-4.5-8.5M7 18h10',
stack:'M4 5C4 1 20 1 20 5S4 9 4 5Zm16 0v14c0 4-16 4-16 0V5m16 7c0 4-16 4-16 0',
expand:'M3 9V4h6m6 0h6v5m0 6v5h-6M3 15v5h6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'m5 5 14 14M5 19 19 5',reset:'M4 4v6h6M4.2 9A8.4 8.4 0 1 1 4 15',info:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v6m0-10v.6',
code:'m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
check:'M4 12l5 5L20 6',paper:'M5 3h14v18H5zM9 3v18M12 8h4m-4 4h4',compass:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M16.5 7.5l-3 6-6 3 3-6z',
checklist:'M8 4H4v17h16V4h-4M8 2h8v4H8zM8.5 13l2.5 2.5 5-5',
clock:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2'
}
const ic=(n,size=18)=>`<svg class="ic" width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="${n==='github'?'currentColor':'none'}" stroke="${n==='github'?'none':'currentColor'}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${icons[n]}"/></svg>`
let route='home',query='',filter='',choice='',selected='',mode='all'
const t=(zh,en)=>lng?en:zh, tt=a=>a[lng], lb=s=>lng?(DATA.labels[s]||s):s, home=()=>base+t('','en/'), url=q=>home()+'problems/'+q.slug+'.html'
const citeName=k=>S[k][lng*3], projName=k=>S[k][lng?4:1]
const ext=(href,label,cls='')=>`<a class="${cls}" href="${esc(href)}" rel="noopener noreferrer" target="_blank">${label}</a>`
const iconBtn=(a,i,label)=>`<button type="button" data-act="${a}" title="${esc(label)}" aria-label="${esc(label)}" class="square">${ic(i,18)}</button>`
const topic=q=>esc(tt(G[q.g]))
const labsHref=q=>q.art.challenge?base+'challenges/'+q.art.challenge+'/':q.art.labAnchor?url(q)+'#'+q.art.labAnchor:''
const labName=q=>lng&&q.art.challenge?'Open lab (Chinese)':t('动手实验','Open lab')
const resources=q=>[labsHref(q)&&[labsHref(q),labName(q),'lab'], q.art.test&&[url(q)+'#'+q.art.test,t('回归测试','Regression test'),'code'],q.art.checklist&&[url(q)+'#'+q.art.checklist,t('检查清单','Checklist'),'checklist']].filter(Boolean)
const groups=G.map((_,g)=>Q.filter(q=>q.g===g)), projectQs=p=>Q.filter(q=>q.r.some(k=>S[k][1]===p)), domainCounts=()=>groups.map(g=>g.length)
const cnKeywords={
 Q01:'退款超时 退款重试 重复退款 多退款 支付超时 refund timed out retry refund',
 Q02:'工具一直调用 反复调用 死循环 agent卡住了 endless loop tool calls',
 Q05:'超时重试 重复写入 超时执行两次 429 rate limit',
 Q06:'长任务中断 断点恢复 崩溃 任务恢复 重复发布 中断后继续 resume task checkpoint recovery interrupted',
 Q11:'记忆污染 偏好冲突 临时记忆 长期记忆 地址修改 memory pollution',
 Q14:'记忆串租户 记忆串了 记忆隔离 跨租户 租户数据串了 串记忆 串用户 cross tenant memory leak tenant isolation wrong user memory',
 Q15:'上下文截断 上下文压缩 丢失 context loss',Q16:'多agent交接 多agent协作 上下文丢失 handoff',
 Q21:'人工确认 人工审批 审批失效 human approval',Q24:'提示词注入 间接注入 越权攻击 prompt injection',
 Q26:'链路丢失 观测 trace tracing span',Q27:'速度慢 首字慢 耗时高 latency',
 Q29:'token成本失控 token成本高 token暴涨 成本失控 token费用飙升 token spike token cost token bill',
 Q31:'模型成本 调用成本 模型路由 便宜模型 model routing cost per success',
 Q41:'失败复制 回归复现 trace replay',Q47:'评测退化 发布回滚 regression',
 Q55:'rag搜不到 rag检索失败 知识库搜不到 知识库检索失败 知识库无结果 已入库 查不到 召回失败 检索不到 向量库 rag retrieval no results retrieval failure rag search missing document',
 Q57:'mcp断线重连 mcp没工具',Q61:'标准答案错误 标准答案有误 评测答案错了 标准答案本身错误 参考答案 标准答案错标 ground truth wrong label'
}
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const compact=s=>norm(s).replaceAll(' ','')
const searchIndex=Q.map(q=>{
  const title=norm([...q.t,...q.s,cnKeywords[q.i]||'',...q.legacy].join(' '))
  const tag=norm([...q.terms,...G[q.g],...q.keys.flatMap(k=>M[k].n),q.art.test||'',q.art.checklist||'',...q.r.flatMap(k=>[S[k][0],S[k][1],S[k][3],S[k][4],DATA.info[k][1]])].join(' '))
  return {q,title,tag,primary:compact(title),secondary:compact(tag),body:compact([...q.first,...q.test].join(' '))}
})
const filler=new Set('a an why what my your for again the is how can do to i in it when after should this if and there not was are will with on'.split(' '))
function tokensOf(raw){
 const rawClean=norm(raw).replace(/为什么|怎么办|怎么样|怎么|怎样|如何|能不能|可不可以|是否|可以|应该|我的|一个|的时候|了|吗|呢|啊|能否|还是|要不要|请问|遇到|出现|能|的/g,' ')
 const tokens=[]
 for(const segment of rawClean.match(/[\p{Script=Han}]+|[a-z0-9]+/gu)||[]){
   if(/^[a-z0-9]/.test(segment)){if(!filler.has(segment))tokens.push(segment)}
   else if(segment.length===1){if(rawClean.trim().length===1)tokens.push(segment)}
   else for(let i=0;i<segment.length-1;i++) tokens.push(segment.slice(i,i+2))
 }
 return [...new Set(tokens)]
}
function find(raw){
 const phrase=compact(raw)
 if(!raw.trim())return Q
 if(/^q\d+$/i.test(phrase)){const id='Q'+phrase.slice(1).padStart(2,'0');return Q.filter(q=>q.i===id||q.alias.includes(id))}
 if(!phrase)return []
 const toks=tokensOf(raw)
 const hits=[]
 for(const {q,title,tag,primary,secondary,body} of searchIndex){
   let score=0, count=0
   const exact=primary.includes(phrase)?90:secondary.includes(phrase)?65:body.includes(phrase)?16:0
   for(const tok of toks){
    const s=title.includes(tok)?13:tag.includes(tok)?8:body.includes(tok)?2:0
    count+=+(s>0);score+=s*(tok==='agent'?.3:1)
   }
   if(exact||count&&count>=Math.max(1,Math.ceil(toks.length*.46))&&score>=6)
     hits.push({q,score:exact+score+25*count/Math.max(1,toks.length)})
 }
 hits.sort((a,b)=>b.score-a.score)
 return hits.filter(h=>h.score>=Math.min(63,hits[0].score*.47)).map(h=>h.q)
}
function narrow(){
 return find(query).filter(q=>filter==='g'?q.g===+choice:filter==='m'?q.keys.includes(+choice):filter==='p'?q.r.some(k=>S[k][1]===choice):filter==='lab'?!!labsHref(q):true)
}

const mapTitle=()=>t('Agent 工程难题分布图','Agent Engineering Problem Map')
const mapCaption=()=>t('选题规则与数据来源','Selection criteria & sources')
const shade=g=>esc(DATA.palette[g])
const charts={}
function drawMap(print=false,compact=window.matchMedia('(max-width:620px)').matches){
 const {points,land,dots,wires,spark,pos,W,H}=charts[+compact]??=makeGeometry(DATA,compact)
 const node=(name,cls,title,color,inside='')=>`<${print?'span':'button'} class="pin ${cls}" style="${pos(points[name])};--hue:${color}" ${print?'':`data-node="${name}" aria-label="${esc(title)}"`}>${inside}</${print?'span':'button'}>`
 const labels=G.map((group,g)=>node('g'+g,'domain',tt(group),shade(g),`<span class="long">${esc(t(group[0],DATA.names[g]))}</span><span class="short">${esc(shortName(DATA,g,lng))}</span>`)).join('')
 const pins=Q.map(q=>node(q.i,'beacon',q.i+' '+tt(q.t),shade(q.g),'<i></i>')).join('')+M.map((m,k)=>node('m'+k,'diamond',tt(m.n),'#ffd67b','<i></i>')).join('')
 return `<div class="viewport" style="${DATA.originalGrid?'':`aspect-ratio:${W}/${H}`}" ${print?'aria-hidden="true"':`role="group" aria-label="${mapTitle()}"`}>
 <div class="stage"><svg class="ocean" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><g fill="#dceaff">${dots}</g>${land}<g class="wires" fill="none">${wires}</g>${print?'':`<g class="comets">${spark}</g>`}</svg>${pins}${labels}</div>
 ${print?'':'<div class="tooltip" hidden></div>'}</div>`
}
function mapFrame(print=false,expanded=false){
 if(!mounted)return `<section class="chart still" data-map-poster aria-label="${mapTitle()}">
 <div class="maphead"><h2>${ic('map',20)}${mapTitle()}</h2><a class="expand" href="${esc(home()+'problems/')}">${t('浏览难题库','Browse problems')}</a></div>
 ${drawMap(true,false)}</section>`

 const label=expanded?t('退出全屏','Exit full screen'):route==='home'?t('展开图谱','Explore map'):t('全屏','Expand')
 return `<section class="chart ${print?'still':''}">
 <div class="maphead"><h2>${ic('map',20)}${mapTitle()}</h2>
 ${print?`<span>${t('在线探索','Explore online')}</span>`:`<button class="expand" data-act="expand" aria-label="${label}" ${route==='map'&&!expanded?'aria-controls="wide-map" aria-expanded="false"':''}>${ic(expanded?'close':'expand',16)}<span>${label}</span></button>`}</div>
 ${drawMap(print)}
 <div class="mapfoot"><div class="legend"><span><i class="terrain"></i>${route==='map'?G.length+t(' 个领域',' domains'):t('工程领域','Domains')}</span><span><i class="point"></i>${route==='map'?Q.length+t(' 道难题',' problems'):t('难题','Problems')}</span><span><i class="gold"></i>${route==='map'?M.length+t(' 项检查',' checks'):t('检查项','Checks')}</span></div>
 ${print?'':`<div class="zoomer">${iconBtn('out','minus',t('缩小','Zoom out'))}${iconBtn('in','plus',t('放大','Zoom in'))}${iconBtn('reset','reset',t('恢复视图','Reset view'))}</div>`}</div></section>`
}
let scale=1,panX=0,panY=0,drag=null,blockClick=false
const activeMap=s=>$(s,$('#wide-map[open]')||root)
function zoom(factor){
 const v=activeMap('.viewport'), s=activeMap('.stage')
 if(!v||!s)return
 const old=scale
 scale=factor?Math.min(3,Math.max(1,scale*factor)):1
 const limit=(n,m)=>Math.max(-m,Math.min(n,m))
 panX=limit(panX*scale/old,v.clientWidth*(scale-1)/2)
 panY=limit(panY*scale/old,v.clientHeight*(scale-1)/2)
 s.style.transform=`translate(${panX}px,${panY}px) scale(${scale})`
 s.style.setProperty('--inv',Math.pow(scale,-.72))
 v.classList.toggle('can-pan',scale>1)
}
function highlight(id){
 const stage=activeMap('.stage')
 if(!stage)return
 if(!id&&route==='map')id=selected
 const check=id?.[0]==='m'?+id.slice(1):!id&&filter==='m'?+choice:null
 const subset=id?.[0]==='g'?groups[+id.slice(1)]:id?.[0]==='m'?Q.filter(q=>q.keys.includes(check)):id?[byId[id]]:route==='map'&&(filter||query)?narrow():null
 stage.classList.toggle('focused',!!subset)
 if(!subset)return
 const glow=new Set(), edges=new Set()
 for(const q of subset){
    glow.add(q.i);glow.add('g'+q.g)
    for(const k of q.keys){
     if(check!==null&&check!==k)continue
     glow.add('m'+k);edges.add(q.i+'-'+k)
    }
 }
 $$('.pin',stage).forEach(el=>el.classList.toggle('lit',glow.has(el.dataset.node)))
 $$('[data-edge]',stage).forEach(el=>el.classList.toggle('lit',edges.has(el.dataset.edge)))
 $$('[data-land]',stage).forEach(el=>el.classList.toggle('lit',glow.has('g'+el.dataset.land)))
}
function tip(pin){
 if(!pin||drag)return
 const id=pin.dataset.node, k=+id.slice(1),q=byId[id],c=activeMap('.tooltip')
 highlight(id)
 c.innerHTML=`<b>${esc(pin.getAttribute('aria-label'))}</b><small>${q?topic(q)+' · '+q.keys.length+t(' 项检查',' checks'):id[0]==='g'?groups[k].length+t(' 道难题',' problems')+' · '+groups[k].map(x=>x.i).join(' '):esc(tt(M[k].d))}</small>`
 c.hidden=false
 const rect=pin.getBoundingClientRect(),v=activeMap('.viewport').getBoundingClientRect()
 const above=rect.top-v.top-c.offsetHeight-6
 c.style.left=Math.max(7,Math.min(rect.left+rect.width/2-v.left-c.offsetWidth/2,v.width-c.offsetWidth-7))+'px'
 c.style.top=(above>0?above:rect.bottom-v.top+5)+'px'
}
function untip(){const tip=activeMap('.tooltip');if(tip)tip.hidden=true;highlight('')}
function initMap(){
 const v=activeMap('.viewport')
 if(!v)return
 zoom(0);highlight('')
 for(const name of ['pointerover','focusin'])v.addEventListener(name,e=>{const p=e.target.closest('[data-node]');if(p&&e.pointerType!=='touch')tip(p)})
 for(const name of ['pointerout','focusout'])v.addEventListener(name,e=>{if(e.target.closest('[data-node]'))untip()})
 v.addEventListener('pointerdown',e=>{blockClick=false;if(scale>1){drag=[e.clientX-panX,e.clientY-panY,e.clientX,e.clientY]}})
 v.addEventListener('pointermove',e=>{if(!drag)return
  if(Math.hypot(e.clientX-drag[2],e.clientY-drag[3])>5){v.setPointerCapture(e.pointerId);blockClick=true;untip();panX=e.clientX-drag[0];panY=e.clientY-drag[1];zoom(1)}})
 for(const name of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(name,()=>{drag=null;setTimeout(()=>blockClick=false,50)})
}

const featured=[...new Set([byId.Q01,byId.Q55,Q.at(-1),...Q].filter(Boolean))].slice(0,3)
const targets=()=>({map:home()+'problems/',guide:home()+'contents.html',labs:base+'challenges/'})
const routeLink=(kind,label,css)=>`<a class="${css}" href="${esc(targets()[kind])}"${kind==='labs'?' target="_self"':''}>${label}</a>`
const switchBtn=()=>`<button class="lang" data-act="lang" aria-label="${t('Switch to English','切换到中文')}">${ic('globe',16)}${t('EN','中文')}</button>`
const sampleTerms=[['退款超时','Refund timeout'],['记忆串租户','Memory leak'],['RAG 搜不到','RAG retrieval']]
const rulesLink=()=>`<button class="rulelink" data-act="rules">${ic('info',15)}${mapCaption()}</button>`
const shareBtn=()=>`<button class="share" data-act="share">${ic('link',16)}${t('复制链接','Copy link')}</button>`
const empty=()=>`<div class="empty">${ic('search',24)} <b>${t('没有找到匹配的难题','No matching problems')}</b>${t('试试「重试」「记忆」或 Q01。','Try “retry”, “memory” or Q01.')}<button class="small" data-act="all">${t('查看全部难题','Browse all problems')}</button></div>`
function searchBox(){
 return `<div class="lookup"><form id="search" role="search"><input autocomplete="off" id="term" name="term" type="search" role="combobox" maxlength="180" aria-autocomplete="list" aria-label="${t('搜索难题','Search problems')}" value="${esc(query)}" placeholder="${t('描述你遇到的问题，或输入题号、项目名','Search by symptom, ID or project')}" aria-controls="suggestions" aria-expanded="false"><kbd>/</kbd><button type="submit" title="${t('搜索','Search')}" aria-label="${t('搜索','Search')}">${ic('search',22)}</button></form><div id="results" hidden></div><div class="visually-hidden" role="status" id="match-status"></div></div>
 <div class="samples">${t('试试','Try')}${sampleTerms.map(s=>`<button data-term="${tt(s)}">${tt(s)}</button>`).join('')}</div>`
}
const qTag=q=>`<span class="qid">${q.i}</span>`
const qButton=(q,cls='qrow')=>`<button class="${cls}" data-q="${q.i}">${qTag(q)}<span>${esc(tt(q.t))}<small>${topic(q)}</small></span></button>`
const actions=(q,max=3)=>resources(q).slice(0,max).map(([href,label,i])=>ext(href,ic(i,16)+label)).join('')
function renderHome(){
 const stats=[['nodes',Q.length,t('工程难题','Problems'),'map'],['layers',G.length,t('工程领域','Domains'),'domains'],['stack',sources.length,t('数据来源','Sources'),'sources'],['book',book.chapterCount,t('白皮书章节','Chapters'),'guide'],['lab',DATA.totals.labs,t('在线实验','Browser labs'),'labs']]
 return `<div class="wrap"><section class="hero">
 <div class="intro">
 <h1 id="book-title" aria-label="AI Agent Handbook">AI Agent<br><em>Handbook</em></h1>
 <h2>${t('从模型能力，到可靠的 Agent 系统','Build agents you can rely on.')}</h2>
 <p>${t('一本每周更新的开源工程手册。查找真实难题，阅读一线实践，在浏览器里验证解决方案。','An open-source guide, updated weekly. Diagnose failures, learn from production teams and test fixes in your browser.')}</p>
 ${mounted?searchBox():''}
 <div class="ctas">${routeLink('map',ic('map',18)+t('探索难题库','Explore problems'),'btn primary')}${routeLink('guide',ic('book',19)+t('阅读白皮书','Read white paper'),'btn')}</div>
 </div>
 ${mapFrame()}</section>
 <div class="metrics">${stats.map(([i,n,label,go])=>{const mark=ic(i,25)+`<b>${n}</b><span>${label}</span>`;return mounted?`<button data-act="${go}">${mark}</button>`:routeLink(targets()[go]?go:'map',mark,'metric-link')}).join('')}</div>
 <section class="examples"><div class="sectionhead"><h2>${t('从真实问题开始','Start with a real problem')}</h2>${mounted?rulesLink():''}</div>
 <div class="examples-grid">${featured.map(q=>`<article>${mounted?`<button data-q="${q.i}">`:`<a data-q="${q.i}" href="${esc(url(q))}">`}<span class="card-meta">${qTag(q)}${topic(q)}</span><strong>${esc(tt(q.t))}</strong><p>${({
 Q01:t('先用原业务操作号查支付方回执，再决定能否用原幂等键重试。','Check the original payment receipt before deciding whether a retry is safe.'),
 Q55:t('沿着解析、索引、召回和过滤逐步回查，找出文档在哪一步消失。','Trace the document through parsing, indexing, retrieval and filtering.'),
 Q61:t('复查原始记录和统计时间窗，区分标注错误与模型错误。','Check the original records and time windows to separate a labeling error from a model error.')})[q.i]||esc(tt(q.first).slice(0,lng?120:52))+(tt(q.first).length>(lng?120:52)?'…':'')}</p>${mounted?'</button>':'</a>'}<div class="links">${ext(url(q),ic('book',16)+t('完整解答','Full answer'))}${actions(q,1)}</div></article>`).join('')}</div></section></div>`
}
let activeSuggestion='', composing=false
function suggestions(){
 const f=$('#term'),box=$('#results');if(!box)return
 const raw=f.value.trim(),qs=raw?find(raw):featured
 activeSuggestion='';f.removeAttribute('aria-activedescendant')
 const label=raw?t('匹配难题 · ','Matches · ')+qs.length:t('推荐难题','Suggested problems')
 box.innerHTML=`<div class="resulthead">${label}${iconBtn('close-search','close',t('关闭','Close'))}</div><div id="suggestions" role="listbox" aria-label="${label}">${qs.slice(0,4).map(q=>`<button type="button" id="suggestion-${q.i}" role="option" aria-selected="false" tabindex="-1" class="qrow" data-q="${q.i}">${qTag(q)}<span>${esc(tt(q.t))}<small>${topic(q)}</small></span></button>`).join('')}</div>${qs.length?`<button data-act="search-all" class="allresults">${t('在图谱中查看','View on map')} (${raw?qs.length:Q.length})</button>`:empty()}`
 f.setAttribute('aria-expanded','true');box.hidden=false
 $('#match-status').textContent=label
}
function hideSuggestions(){
 const box=$('#results')
 if(box){box.hidden=true;$('#term').setAttribute('aria-expanded','false');$('#term').removeAttribute('aria-activedescendant');activeSuggestion=''}
}
function openSearch(enter=false){
 query=$('#term').value.trim();filter=choice=selected='';mode='all'
 if(enter)selected=activeSuggestion||(query&&find(query)[0]?.i)||''
 go('map',true)
}
function initLookup(){
 const f=$('#term');if(!f)return
 composing=false
 f.addEventListener('focus',suggestions)
 f.addEventListener('compositionstart',()=>{composing=true})
 f.addEventListener('compositionend',()=>{composing=false;suggestions()})
 f.addEventListener('input',e=>{if(!composing&&!e.isComposing)suggestions()})
 $('.lookup').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))hideSuggestions()})
 f.addEventListener('keydown',e=>{
   if(composing||e.isComposing)return
   if(e.key==='Escape'&&!$('#results').hidden){e.preventDefault();hideSuggestions();return}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     if($('#results').hidden)suggestions()
     const els=$$('#suggestions [role="option"]');if(!els.length)return
     e.preventDefault()
     const current=els.findIndex(el=>el.dataset.q===activeSuggestion),down=e.key==='ArrowDown'
     const next=els[current<0?(down?0:els.length-1):(current+(down?1:els.length-1))%els.length]
     activeSuggestion=next.dataset.q;f.setAttribute('aria-activedescendant',next.id)
     els.forEach(el=>{el.classList.toggle('targeted',el===next);el.setAttribute('aria-selected',String(el===next))})
   }
 })
 // Cancel Enter's default form submission when it is being used to commit IME text.
 $('#search').onsubmit=e=>{e.preventDefault();if(!composing&&!e.isComposing)openSearch(true)}
}
function problemDetail(q){
 const related=Q.map(x=>[x,x.keys.filter(k=>q.keys.includes(k)),x.r.filter(k=>q.r.includes(k))])
   .filter(([x,k,r])=>x!==q&&(k.length||r.length)).sort((a,b)=>(b[1].length+b[2].length)-(a[1].length+a[2].length)).slice(0,4)
 return `<div class="details"><div class="detailhead"><button data-act="list">${ic('list',17)}${t('难题列表','Problem list')}</button>${shareBtn()}</div>
 <div class="card-meta">${qTag(q)}${topic(q)}</div>
 <h2 tabindex="-1">${esc(tt(q.t))}</h2><p>${esc(tt(q.first))}</p>
 <div class="links">${ext(url(q),ic('book',17)+t('完整解答','Full answer'),'btn primary')}${actions(q)}</div>
 <h3>${t('如何验证','How to verify')}</h3><p>${esc(tt(q.test))}</p>
 <h3>${t('关联检查项','Related checks')}</h3>${q.auto?`<p class="review">${q.keys.length?t('虚线为规则推断，待复核。','Dashed connections are suggestions pending review.'):t('暂未匹配检查项，待复核。','No check matched. Awaiting review.')}</p>`:q.keys.length?'':`<p>${t('无适用检查项','No applicable checks')}</p>`}<div class="chips">${q.keys.map(k=>`<button data-filter="m" data-choice="${k}">${esc(tt(M[k].n))}</button>`).join('')}</div>
 <h3>${t('数据来源','Sources')}</h3>${q.r.map(k=>`<div class="ref">${ext(S[k][2],esc(citeName(k)))}<small>${esc(lb(q.rel[k]))}</small></div>`).join('')}
 ${q.chapter?ext(home()+q.chapter.replace(/^\//,''),ic('book',16)+t('关联白皮书章节','Related chapter'),'chapterlink'):''}
 ${related.length?`<h3>${t('关联难题','Related problems')}</h3>${related.map(([x,ks,refs])=>`<button data-q="${x.i}" class="qrow">${qTag(x)}<span>${esc(tt(x.t))}<small>${esc([...ks.map(k=>tt(M[k].n)),...refs.map(citeName)].join(' · '))}</small></span></button>`).join('')}`:''}</div>`
}
const projectLabel=p=>projName(sources.find(k=>S[k][1]===p))
function menuOf(kind){
 const rows=kind==='groups'?G.map((v,i)=>['g',i,tt(v),groups[i].length]):kind==='checks'?M.map((m,i)=>['m',i,tt(m.n),m.ids.length]):projects.map(p=>['p',p,projectLabel(p),projectQs(p).length])
 return rows.map(([f,val,name,n])=>`<button data-filter="${f}" data-choice="${esc(val)}" class="bucket"><i style="--g:${f==='m'?'#e8b440':f==='g'?shade(val):'#9cc3b3'}"></i>${esc(name)}<span>${n}</span></button>`).join('')
}
function resultsList(){
 const hits=narrow()
 const name=filter==='g'?tt(G[choice]):filter==='m'?tt(M[choice].n):filter==='p'?projectLabel(choice):''
 return `<div class="list-title"><strong>${name?esc(name):t('工程难题','Problems')} · ${hits.length}</strong>${filter||query?`<button data-act="all">${t('清除筛选','Clear filters')}</button>`:shareBtn()}</div>${filter==='m'?`<p class="checktext">${esc(tt(M[choice].d))}</p>`:''}${hits.length?hits.map(q=>qButton(q)).join(''):empty()}`
}
function mapPanel(){
 if(selected)return problemDetail(byId[selected])
 return `<div class="panelsearch">${ic('search',18)}<input aria-label="${t('搜索难题','Search problems')}" id="atlas-search" type="search" maxlength="180" placeholder="${t('搜索症状、题号或项目','Search by symptom, ID or project')}" value="${esc(query)}"></div>
 <div class="tabs">${[['all',t('难题','Problems')],['groups',t('领域','Domains')],['checks',t('检查项','Checks')],['projects',t('项目','Projects')]].map(([v,n])=>`<button data-tab="${v}" class="${mode===v?'sel':''}">${n}</button>`).join('')}</div>
 <div id="listcontent">${mode==='all'?resultsList():menuOf(mode)}</div>`
}
function atlas(){
 return `<div class="wrap atlaswrap"><div class="sectionhead"><h1>${t('Agent 工程难题库','Agent engineering problems')}</h1><div class="map-actions"><button data-act="home">${t('返回首页','Home')}</button>${routeLink('map',t('完整难题库','All problems'),'catalog-link')}${rulesLink()}${switchBtn()}</div></div>
 <div class="atlas"><div class="leftmap">${mapFrame()}<div class="hint">${ic('compass',17)}${t('点击领域、圆点或金色菱形查看关联。放大后可拖动地图。','Choose a domain, dot or gold diamond to see its connections. Zoom in to pan.')}${DATA.totals.pending?t(' 虚线表示待复核的关联。',' Dashed lines indicate suggestions awaiting review.'):''}</div></div><aside id="panel">${mapPanel()}</aside></div></div>`
}
function initPanel(){
 const f=$('#atlas-search')
 if(!f)return
 f.oninput=()=>{
   query=f.value;mode='all'
   $$('.tabs button').forEach(b=>b.classList.toggle('sel',b.dataset.tab===mode))
   $('#listcontent').innerHTML=resultsList();$('#listcontent').scrollTop=0;highlight('');sync(true)
 }
 f.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&narrow().length)showQuestion(narrow()[0].i)}
}

let sheet='criteria',sourceTerm='',toastTimer=0
function sourceList(){
 const term=compact(sourceTerm)
 const records=sources.filter(k=>!term||compact([k,...S[k],...DATA.info[k],...Q.filter(q=>q.r.includes(k)).map(q=>q.i)].join(' ')).includes(term))
 return `<div class="count">${records.length} / ${sources.length}</div>${records.map(k=>`<article class="record">${ext(S[k][2],esc(citeName(k)))}<small>${[projName(k),lb(DATA.info[k][0]),lb(DATA.info[k][3])].map(esc).join(' · ')}</small><p>${esc(DATA.info[k][4+lng])}</p><div class="chips">${Q.filter(q=>q.r.includes(k)).map(q=>`<button data-q="${q.i}">${q.i} · ${esc(tt(q.s))}</button>`).join('')}</div></article>`).join('')}`
}
function renderSheet(){
 const criteria=`<small>AI Agent Handbook　 /　 ${t('题库快照','Catalog snapshot')} ${esc(DATA.date)}</small>
 <h3>${t('哪些问题值得单独收录？','How are problems selected?')}</h3>
 <p>${t('我们关注开发者能够复现、定位和验证的工程故障。选题时综合考虑同类症状是否跨项目复现、失败后果有多严重、现有题目能否覆盖，以及能否设计明确的验证方法。重复退款等高风险问题，即使报告较少也值得收录。','We look for failures that developers can diagnose and verify. We consider how often a symptom recurs across projects, its impact, gaps in existing coverage and whether the fix can be tested. Rare failures with severe consequences, such as duplicate refunds, also qualify.')}</p>
 <h3>${t('如何处理相似问题？','How do similar reports fit together?')}</h3>
 <p>${t('能用同一套诊断和验证方法解决的症状会合并到同一题，旧题号仍可搜索。失效步骤或修复方法不同的，分别收录。难题库每周更新。','Symptoms that share a diagnosis and verification method are grouped together. Former IDs remain searchable. Different failure points or remedies may warrant separate entries. The catalog is updated weekly.')}</p>
 <h3>${t('如何读这张图？','How do I read the map?')}</h3>
 <p>${t('彩色等高线划分工程领域。圆点表示难题，金色菱形表示检查项，连线表示这道题需要核对的检查项。相同的检查项可能跨越多个领域。位置和面积不代表故障发生率。','Contours group problems by domain. Dots are problems and gold diamonds are checks. Each line connects a problem to a relevant check, which may span several domains. Position and area do not measure incident rates.')}</p>
 <h3>${t('来源与证据','Sources and evidence')}</h3>
 <p>${t('题目参考公开 Issue、社区讨论、官方文档、研究论文、事故复盘和企业实践。来源目录逐条标识核验状态。讨论中的相似案例可以帮助定位问题，不代表对应项目当前版本仍存在该故障。','The catalog draws on public issues, community discussions, documentation, research, incident reviews and case studies. The source index lists each record’s verification status. An example does not establish that an issue persists in the current version.')}</p>`
 const sample=`<h3>${t('公开 Issue 抽样复核','Public issue sampling')}</h3><p>${t('2026 年 11 月 23 日至 12 月 22 日（UTC），从 10 个 GitHub 仓库中每库随机抽取 40 条公开 Issue，按可观察的失效步骤归类。排除重复反馈、功能提案、文档请求和缺少运行证据的报告。','From Nov 23 to Dec 22, 2026 (UTC), 40 public issues were randomly drawn per repository. Reviewers grouped reports by observable failure, excluding duplicates, feature and documentation requests, and reports lacking runtime evidence.')}</p>
 <table><thead><tr>${[t('仓库','Repository'),t('窗口内','In period'),t('抽样','Sampled'),t('纳入','Included')].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${DATA.repos.map(([p,n,r])=>`<tr><td>${ext('https://github.com/'+p,esc(p))}</td><td>${n}</td><td>40</td><td>${r}</td></tr>`).join('')}<tr><th>${t('合计','Total')}</th><th>${DATA.repos.reduce((n,v)=>n+v[1],0)}</th><th>${DATA.repos.length*40}</th><th>${DATA.repos.reduce((n,v)=>n+v[2],0)}</th></tr></tbody></table><p>${t('分层抽样用于复核选题，不能据此推断行业失效率或比较项目质量。','The sample informs editorial decisions. It cannot measure industry failure rates or rank projects.')}</p>`
 const box=$('#rules')
 box.innerHTML=`<div class="dialoghead"><h2 id="method-title">${mapCaption()}</h2><button data-act="lang" class="lang">${ic('globe',17)}${t('EN','中文')}</button>${iconBtn('close','close',t('关闭','Close'))}</div><div class="tabs">${[['criteria',t('选题规则','Criteria')],['sources',t('来源目录','Sources')+' · '+sources.length],['sample',t('抽样概览','Sampling')]].map(([key,label])=>`<button data-sheet="${key}" class="${sheet===key?'sel':''}">${label}</button>`).join('')}</div>
 <div class="sheetbody">${sheet==='criteria'?criteria:sheet==='sample'?sample:`<div class="panelsearch">${ic('search')}<input type="search" id="source-search" value="${esc(sourceTerm)}" aria-label="${t('搜索来源','Search sources')}" placeholder="${t('按题号、项目或关键词检索','Find an ID, project or keyword')}"></div><section id="records">${sourceList()}</section>`}</div>`
 if($('#source-search'))$('#source-search').oninput=e=>{sourceTerm=e.target.value;$('#records').innerHTML=sourceList()}
 if(!box.open)box.showModal()
 else box.querySelector('.tabs .sel')?.focus()
 updateLocaleLinks()
}
function setSheetParam(value){
 const u=new URL(location.href)
 if(value)u.searchParams.set('sheet',value)
 else u.searchParams.delete('sheet')
 if(u.href!==location.href)history.replaceState(history.state,'',u.href)
}
function closeSheet(updateURL=true){
 const box=$('#rules')
 if(box.open)box.close()
 if(updateURL&&new URLSearchParams(location.search).has('sheet'))setSheetParam('')
 updateLocaleLinks()
}
function restoreSheet(){
 const param=new URLSearchParams(location.search).get('sheet')
 if(['criteria','sources','sample'].includes(param)){
   if(param!==sheet||!$('#rules').open)sourceTerm=''
   sheet=param;renderSheet()
 }else closeSheet(false)
}

function readURL(){
 const p=new URLSearchParams(location.search)

 route=p.get('page')==='map'?'map':'home'
 selected=route==='map'&&Q.some(q=>q.i===p.get('id'))?p.get('id'):''
 query=(p.get('q')||'').slice(0,180)
 mode=['checks','groups','projects'].includes(p.get('tab'))?p.get('tab'):'all'
 filter=p.get('f');choice=p.get('v')
 if(!(filter==='g'&&G[+choice]&&String(+choice)===choice||filter==='m'&&M[+choice]&&String(+choice)===choice||filter==='p'&&projects.includes(choice)))filter=choice=''
}
function sync(replace=false){
 const u=new URL(location.href),p=u.searchParams
 for(const key of ['page','id','q','f','v','tab','sheet'])p.delete(key)
 if(route==='map')p.set('page','map')
 if(route==='map'){
   if(selected)p.set('id',selected)
   if(query)p.set('q',query)
   if(filter){p.set('f',filter);p.set('v',choice)}
   if(mode!=='all')p.set('tab',mode)
 }
 if(u.href!==location.href)history[replace?'replaceState':'pushState'](history.state,'',u.href)
 updateLocaleLinks()
}
function render(){
 root.dataset.page=route
 $('#main').innerHTML=route==='map'?atlas():renderHome()
 initMap();initLookup();initPanel()
}
function clearFilters(){filter=choice=selected=query='';mode='all'}
function go(view,keep=false){
 if(view==='labs'||view==='guide'){location.assign(targets()[view]);return}

 if(!keep)clearFilters()
 route=view;sync();render();window.scrollTo(0,0)
 focusHeading((selected&&$('#panel .details h2'))||$('#main h1'))
}
function focusHeading(el){
 if(!el)return
 el.tabIndex=-1;el.focus({preventScroll:true})
}
function refreshMap(scrollToPanel=false){
 const active=document.activeElement,tab=active?.dataset.tab
 if(route!=='map')go('map',true)
 else{
   sync();$('#panel').innerHTML=mapPanel();$('#panel').scrollTop=0;initPanel();untip()
 }
 if(scrollToPanel&&window.innerWidth<960)$('#panel').scrollIntoView({block:'start'})
 if(tab)$('#panel [data-tab="'+tab+'"]')?.focus({preventScroll:true})
 else if(selected)focusHeading($('#panel .details h2'))
 else if(!active?.isConnected||scrollToPanel)focusHeading($('#panel .list-title')||$('#panel .tabs'))
}
function showQuestion(id){
 if($('#rules').open)closeSheet()
 if(route==='home'&&$('#term'))query=$('#term').value.trim()
 selected=id;mode='all'
 refreshMap(true)
}
function choose(type,value){
 clearFilters();filter=type;choice=value
 refreshMap(true)
}
function wideScreen(on,restore=true){
 const dialog=$('#wide-map'), opener=$('#main .expand')
 if(!opener||dialog.open===on)return
 opener.setAttribute('aria-expanded',String(on))
 if(on){
   // Keep the opener connected so the native dialog can restore focus reliably.
   untip();opener.focus({preventScroll:true})
   dialog.innerHTML=mapFrame(false,true);dialog.showModal();initMap()
   $('.expand',dialog).focus({preventScroll:true})
 }else{
   dialog.close();dialog.replaceChildren();resizeMap()
   if(restore)opener.focus({preventScroll:true})
 }
}
function toast(text){
 const box=$('#toast');box.textContent=text;box.hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,2300)
}
async function share(){
 try{await navigator.clipboard.writeText(location.href);toast(t('链接已复制','Link copied'))}
 catch{const tmp=document.createElement('textarea');tmp.value=location.href;document.body.append(tmp);tmp.select();const ok=document.execCommand('copy');tmp.remove();toast(ok?t('链接已复制','Link copied'):t('请从地址栏复制当前链接','Copy the URL from your address bar'))}
}
function onClick(e){
 if(!root.contains(e.target)){hideSuggestions();return}
 const el=e.target.closest('button,a')
 if(!e.target.closest('.lookup,.samples,.lang'))hideSuggestions()
 if(e.target===$('#rules')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()}
 if(!el||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const d=el.dataset,a=d.act

 if(a==='lang'){
   const next=new URL(location.href)
   next.pathname=base+t('en/','')
   if($('#rules').open)next.searchParams.set('sheet',sheet)
   location.assign(next.href);return
 }
 if(a==='home'){go('home');return}
 if(d.sheet){sheet=d.sheet;setSheetParam(sheet);renderSheet();return}
 if(d.term){$('#term').value=d.term;$('#term').focus();suggestions();return}
 if(d.q){showQuestion(d.q);return}
 if(d.node&&!blockClick){
   if($('#wide-map').open)wideScreen(false,false)
   if(d.node[0]==='Q')showQuestion(d.node)
   else choose(d.node[0],d.node.slice(1))
   return
 }
 if(d.tab){clearFilters();mode=d.tab;refreshMap();return}
 if(d.filter){choose(d.filter,d.choice);return}
 if(a==='rules'||a==='sources'){sheet=a==='rules'?'criteria':'sources';sourceTerm='';setSheetParam(sheet);renderSheet()}
 if(a==='close')closeSheet()
 if(a==='close-search'){ $('#term').focus();hideSuggestions() }
 if(a==='search-all')openSearch()
 if(a==='share')share()
 if(a==='list'){selected='';refreshMap()}
 if(a==='all'){clearFilters();refreshMap()}
 if(a==='domains'){clearFilters();mode='groups';refreshMap(true)}
 if(['map','guide','labs'].includes(a))go(a)
 if(a==='expand'){
    if(route==='home')go('map')
    else wideScreen(!$('#wide-map').open)
 }
 if(a==='reset')zoom(0)
 if(a==='in')zoom(1.34)
 if(a==='out')zoom(1/1.34)
}
function onKey(e){
 if(e.defaultPrevented||e.isComposing)return
 const editing=e.target.closest?.('input,textarea,select')||e.target.isContentEditable
 const shortcut=e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey
 const siteSearch=e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey)
 if($('#rules').open||$('#wide-map').open){
   if(e.key==='Escape'){
     e.preventDefault();e.stopPropagation()
     if($('#rules').open)closeSheet()
     else wideScreen(false)
   }else if(e.key==='/'||siteSearch){
     // VitePress listens on window even when a native dialog makes its input inert.
     e.stopPropagation()
     if(!editing||siteSearch)e.preventDefault()
   }
   return
 }
 if(editing)return
 if(e.key==='Escape')hideSuggestions()
 if(shortcut){
    e.preventDefault();e.stopPropagation()
    if(selected){selected='';refreshMap()}
    $('#term,#atlas-search')?.focus()
 }
}
function onHistory(){
 if(!root?.isConnected||location.pathname!==home()&&location.pathname!==home()+'index.html')return
 wideScreen(false,false);readURL();render();restoreSheet()
}
function resizeMap(){
 const viewport=activeMap('.viewport'), id=viewport?.contains(document.activeElement)&&document.activeElement.dataset.node
 if(viewport){viewport.outerHTML=drawMap();initMap();if(id)activeMap(`[data-node="${id}"]`)?.focus({preventScroll:true})}
}
const localeSelector='.VPNavBarTranslations a,.VPNavBarExtra .translations a,.VPNavScreenTranslations a'
const rewritten=new Map()
function updateLocaleLinks(){
 const search=route==='map'||$('#rules').open?location.search:''
 for(const link of document.querySelectorAll(localeSelector)){
   const href=link.getAttribute('href'), dest=new URL(link.href)
   if(dest.origin!==location.origin||dest.pathname!==base+t('en/',''))continue
   const next=dest.pathname+search+dest.hash
   if(next===href)continue
   if(!rewritten.has(link)||rewritten.get(link).updated!==href)rewritten.set(link,{original:href})
   rewritten.get(link).updated=next;link.setAttribute('href',next)
 }
 for(const link of rewritten.keys())if(!link.isConnected)rewritten.delete(link)
}
function onNavClick(e){
 if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const a=e.target.closest('a')
 if(!a?.closest('.VPNav'))return
 const dest=new URL(a.href)
 if(dest.origin!==location.origin)return
 if(dest.pathname===home()&&!dest.search&&!dest.hash&&(route==='map'||$('#rules').open)){
   e.preventDefault();e.stopPropagation();closeSheet();go('home')
 }else if(a.matches(localeSelector)&&dest.pathname===base+t('en/','')&&dest.search){
   e.preventDefault();e.stopPropagation();location.assign(dest.href)
 }
}
function mount(el){
 root=el;mounted=true;readURL()
 const controller=new AbortController()
 const {signal}=controller
 window.addEventListener('click',onNavClick,{capture:true,signal})
 document.addEventListener('click',onClick,{signal})
 document.addEventListener('keydown',onKey,{signal})
 window.addEventListener('popstate',onHistory,{signal})
 window.matchMedia('(max-width:620px)').addEventListener('change',resizeMap,{signal})
 $('#rules').addEventListener('cancel',e=>{e.preventDefault();closeSheet()},{signal})
 $('#wide-map').addEventListener('cancel',e=>{e.preventDefault();wideScreen(false)},{signal})
 render();restoreSheet()
 const nav=document.querySelector('.VPNav'), observer=new MutationObserver(updateLocaleLinks)
 if(nav)observer.observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})
 return ()=>{
   observer.disconnect();controller.abort();clearTimeout(toastTimer)
   for(const [link,{original,updated}] of rewritten)if(link.getAttribute('href')===updated)link.setAttribute('href',original)
   rewritten.clear();mounted=false;root=null
 }
}
function html(){
 return `<div id="main">${renderHome()}</div><dialog id="rules" aria-labelledby="method-title"></dialog><dialog id="wide-map" aria-label="${mapTitle()}"></dialog><div role="status" id="toast" hidden></div>`
}
return {html,mount,find,problemDetail,renderHome,drawMap}
}
