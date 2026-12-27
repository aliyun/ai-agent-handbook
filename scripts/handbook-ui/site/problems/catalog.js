(function catalogController() {
'use strict';
const {questions:qs,sources:ref,topics:domains,order,checks}=problemData;
const records=Object.values(ref);
const unique=items=>Array.from(new Set(items.filter(Boolean)));
const projects=unique(records.map(r=>r.project)).sort((a,b)=>a.localeCompare(b,'en'));
const mainChannels=['GitHub Issues','阿里云开发者社区','魔搭社区','稀土掘金','V2EX','白皮书企业实践'];
const channels=unique([...mainChannels,...records.map(r=>r.channel)]);
const shortName={'GitHub Issues':'GitHub','稀土掘金':'掘金','白皮书企业实践':'白皮书实践'};
const pictos=['Wrench','RotateCcw','Database','BrainCircuit','Users','ShieldCheck','ChartNoAxesCombined','MessagesSquare','Coins','ListChecks','Sparkles','Boxes'];
const gitIcon=$('.github svg').outerHTML.replace('<svg ','<svg class="site-icon" ');
const clean=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().trim();
const choice=(v,t=v)=>`<option value="${clean(v)}">${clean(t)}</option>`;
const ajaxLink=(url,title,cls='')=>`<a href="${clean(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${title}</a>`;
const details=q=>base+qUrl(q);
const perPage=10;
const lookup=$('#term'), rail=$('#domain-list'), lib=$('#library'), modal=$('#evidence');
const empty={q:'',domain:'',product:'',channel:'',check:'',sort:'id',page:1,view:'list',id:''};
const state={...empty};
let matched=[],atlas,atlasPromise;
const aliasToRow=new Map();
for(const q of qs){
  q.idList=[q.id,...q.alias.map(a=>a.id)];
  for(const id of q.idList)aliasToRow.set(id,q);
  q.evidence=q.refs.map(r=>({...ref[r.key],key:r.key,rel:r.rel}));
  q.search=norm([q.id,q.title,q.topic,q.terms,q.first,q.test,...q.ident,...q.checks.map(k=>checks[k]),...q.alias.flatMap(a=>[a.title,a.test,a.id]),...q.evidence.flatMap(r=>[r.label,r.channel,r.project,r.note,r.repo,r.kind,r.rel,r.number])].join(' '));
  q.rank=order.indexOf(q.id.slice(1));if(q.rank<0)q.rank=order.length;
}
$('#facts').innerHTML=[[qs.length,'道工程难题'],[domains.length,'个领域'],[projects.length,'个项目与平台'],[records.length,'条来源']].map(([n,s])=>`<span><strong>${n}</strong>${s}</span>`).join('');
$('#product').innerHTML=choice('','全部项目')+projects.map(p=>choice(p)).join('');
$('#channel').innerHTML=choice('','全部来源')+channels.map(p=>choice(p)).join('');
$('#quick').innerHTML=['',...mainChannels].map(k=>`<button data-source="${clean(k)}">${k==='GitHub Issues'?gitIcon:''}${shortName[k]||k||'全部'}</button>`).join('');
rail.innerHTML=['',...domains.map(d=>d.name)].map((v,i)=>`<button class="d-choose" data-domain="${clean(v)}">${ico(i?pictos[i-1]:'Layers')}<span>${v||'全部难题'}</span><b></b></button>`).join('');
const inScope=r=>(!state.product||r.project===state.product)&&(!state.channel||r.channel===state.channel);
function matchRows(){
  const words=norm(state.q).split(/\s+/).filter(Boolean);
  const baseRows=qs.filter(q=>(!state.check||q.checks.includes(checks.indexOf(state.check)))&&q.evidence.some(inScope)&&words.every(w=>{
    if(/^q\d{1,2}$/.test(w))return aliasToRow.get('Q'+w.slice(1).padStart(2,'0'))===q;
    return q.search.includes(w);
  }));
  const count=t=>t?baseRows.filter(q=>q.topic===t).length:baseRows.length;
  all('.d-choose').forEach(b=>{
    b.setAttribute('aria-pressed',String(b.dataset.domain===state.domain));
    b.querySelector('b').textContent=count(b.dataset.domain);
  });
  $('#area').innerHTML=choice('','全部领域')+domains.map(d=>choice(d.name,`${d.name} (${count(d.name)})`)).join('');
  matched=baseRows.filter(q=>!state.domain||q.topic===state.domain).sort((a,b)=>
    (state.sort==='order'?a.rank-b.rank:state.sort==='count'?b.refs.length-a.refs.length:0)||a.id.localeCompare(b.id));
}
function label(r){
  let s=r.label;
  if(r.channel==='GitHub Issues')s=s.replace('Microsoft Agent Framework','MS Agent Framework');
  else if(['稀土掘金','魔搭社区','V2EX','博客园','CSDN','Dify 社区'].includes(r.channel))s=(r.channel==='魔搭社区'?'魔搭':shortName[r.channel]||r.channel)+' · '+s;
  return s;
}
function brand(r){
  if(r.channel==='GitHub Issues')return gitIcon;
  if(r.channel==='官方文档'||r.channel==='白皮书企业实践')return ico('BookOpen');
  if(r.channel==='研究论文')return ico('FileText');
  if(r.channel.includes('社区')||['V2EX','稀土掘金','CSDN','博客园'].includes(r.channel))return ico('MessagesSquare');
  return ico('Globe');
}
function row(q){
  let visible=q.evidence.filter(inScope);
  if(!state.product&&!state.channel){
    visible=visible.filter(r=>!['仅索引片段','原帖未核'].includes(r.verification));
    const firstCommunity=visible.findIndex(r=>mainChannels.slice(1).includes(r.channel)||['CSDN','博客园'].includes(r.channel));
    if(firstCommunity>1)visible.splice(1,0,visible.splice(firstCommunity,1)[0]);
  }
  const head=visible.slice(0,2), extra=q.evidence.length-head.length;
  return `<article class="row question"><span class="qno">${q.id}</span>
    <div class="qbody"><h3>${ajaxLink(details(q),clean(q.title))}</h3>
    <button class="tag" data-domain="${clean(q.topic)}" aria-label="筛选${clean(q.topic)}">${ico(pictos[domains.findIndex(d=>d.name===q.topic)])}${clean(q.topic)}</button></div>
    <div class="origins"><div class="origin-list">${head.map(r=>ajaxLink(r.url,brand(r)+`<span title="${clean(label(r))}">${clean(label(r))}</span>`,'origin')).join('')}</div>
    <button class="all-sources" data-proof="${q.id}" aria-label="查看 ${q.id} 的全部 ${q.evidence.length} 条来源" title="查看全部 ${q.evidence.length} 条来源">${extra?'+'+extra:ico('Info')}</button></div></article>`;
}
function drawList(){
  const pages=Math.ceil(matched.length/perPage);
  state.page=Math.max(1,Math.min(pages,state.page));
  const start=(state.page-1)*perPage;
  $('#records').innerHTML=matched.length?matched.slice(start,start+perPage).map(row).join(''):
  `<div class="empty-view">${ico('FolderSearch')}<h3>没有找到匹配的难题</h3><p>${state.product&&state.channel?'项目和来源需要匹配同一条材料。可以试着去掉其中一个条件。':'试试更短的关键词，或移除部分筛选条件。'}</p><button data-clear="all">查看全部 ${qs.length} 道难题</button></div>`;
  $('.column-label').hidden=!matched.length;
  const n=state.page,step=(p,title)=>`<button data-page="${p}"${p<1||p>pages?' disabled':''}${p===n?' aria-current="page"':''}>${title}</button>`;
  $('#pages').innerHTML=pages>1?`<span>共 ${matched.length} 题</span>`+step(n-1,'上一页')+Array.from({length:pages},(_,i)=>step(i+1,i+1)).join('')+step(n+1,'下一页'):'';
  $('#pages').hidden=pages<2;
}
function viewSource(q){
  const eligible=q.evidence.filter(inScope);
  $('#dialog-heading').textContent=`${q.id} · 问题来源（${q.evidence.length}）`;
  $('#proof').innerHTML=`<h3>${clean(q.title)}</h3><p class="explain">${(state.product||state.channel)&&eligible.length<q.evidence.length?'前 '+eligible.length+' 条符合当前筛选条件。':''}每条材料都标明了与本题的关系和查阅范围。</p>`+
    [...q.evidence].sort((a,b)=>Number(inScope(b))-Number(inScope(a))).map(r=>`<article class="evidence-block">
    <div class="meta-line">${ajaxLink(r.url,clean(label(r))+ico('ExternalLink'))}<span class="rel">${clean(r.rel)}</span><small>${clean(unique([r.channel,r.date,r.verification]).join(' · '))}</small></div>
    <p>${clean(r.note)}</p><small>${clean(r.scope)}</small></article>`).join('')+
    `<div class="submit-line">${ajaxLink(details(q),'阅读完整解答','read-sol')}${q.chapterHref?ajaxLink(base+q.chapterHref.slice(1),'阅读相关章节','chapter-a'):''}<button class="rules">选题规则与数据来源</button></div>`;
  modal.showModal();modal.scrollTop=0;
}
$('#dismiss').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)modal.close()}});
function saveState(){
 const u=new URL(location.href);
 for(const [k,v] of Object.entries(state))if(v!==empty[k])u.searchParams.set(k,v);else u.searchParams.delete(k);
 if(location.href!==u.href)history.replaceState(history.state,'',u);
}
function loadState(){
 const u=new URL(location.href);
 let h='';try{h=decodeURIComponent(u.hash.slice(1))}catch{}
 Object.assign(state,empty);
 const valid={sort:['count','order','id'],product:projects,channel:channels,domain:domains.map(t=>t.name),view:['map','list'],check:checks};
 for(const [k,list] of Object.entries(valid))if(list.includes(u.searchParams.get(k)))state[k]=u.searchParams.get(k);
 state.q=(u.searchParams.get('q')||'').slice(0,150);
 state.page=Math.min(100,Math.max(1,parseInt(u.searchParams.get('page'),10)||1));
 state.id=aliasToRow.get(u.searchParams.get('id'))?.id||'';
 const hashID=h.startsWith('q01-·-')?'Q01':h.match(/^(?:(?:hint|related)-)?(q\d\d)$/i)?.[1].toUpperCase();
 const hashDomain=domains.find(d=>h==='catalog-'+d.icon)?.name||
   (h==='catalog-regression'?'评测与回归':h==='工具调用与任务恢复'?domains[0].name:'');
 const legacy=aliasToRow.has(hashID)||!!hashDomain;
 if(legacy){
   if(!u.searchParams.has('q')&&aliasToRow.has(hashID))state.q=hashID;
   if(!state.domain&&hashDomain)state.domain=hashDomain;
   u.hash='#library';history.replaceState(history.state,'',u);
 }
 render();
 if(legacy||h==='library')requestAnimationFrame(()=>{
   toResults();if(legacy)$('#library').focus({preventScroll:true});
 });
}
const toResults=()=>lib.scrollIntoView({block:'start',behavior:'instant'});
function onAtlas(group,check,product,wide,reset,kind){
 if(reset)Object.assign(state,empty,{view:state.view});
 else {
   const next=kind==='g'?{domain:domains[group]?.name||''}:kind==='m'?{check:checks[check]||''}:{product};
   for(const [key,value] of Object.entries(next))state[key]=state[key]===value?'':value;
   Object.assign(state,{page:1,id:''});
 }
 render(true);
 if(!wide&&!reset&&innerWidth<=1090)toResults();
 return mapState();
}
function mapState(){return {ids:matched.map(q=>q.id),group:domains.findIndex(d=>d.name===state.domain),
 key:checks.indexOf(state.check),project:state.product,channel:state.channel,query:state.q}}
function onMapView(wide,id){
 state.view=wide?'map':'list';state.id=wide?(id||''):'';saveState();
}
function ensureMap(){
 if(!atlasPromise)atlasPromise=import('./atlas.js').then(module=>{const host=$('#atlas-host');atlas=module.openAtlas(host,onAtlas,base,onMapView);host.setAttribute('data-loaded','');return atlas}).catch(e=>{
  atlasPromise=null;console.error(e);$('#atlas-host').setAttribute('data-loaded','');$('#atlas-host').innerHTML=`<p>分布图未能载入。${ajaxLink(base+'problems/','查看线上分布图')}</p>`;return null;
 });
 return atlasPromise;
}
async function syncMap(){
 const map=await ensureMap();
 if(!map)return;
 map.sync(mapState());
 if(state.view==='map')map.expand(state.id);
 else map.collapse();
 const url=new URL(location.href),sheet=['criteria','sources','sample'].indexOf(url.searchParams.get('sheet'));
 if(sheet>=0){url.searchParams.delete('sheet');history.replaceState(history.state,'',url);map.openMethod(sheet);}
}
function render(fromAtlas=false){
 matchRows();
 if(lookup.value!==state.q)lookup.value=state.q;
 $('#erase').hidden=!state.q;$('.lookup kbd').hidden=!!state.q;
 for(const key of ['product','channel','sort','area']){
    const el=$('#'+key), v=state[key==='area'?'domain':key];
    el.value=v;el.classList.toggle('live',!!v&&v!=='id');el.title=el.selectedOptions[0]?.textContent||'';
 }
 for(const b of all('#quick button'))b.setAttribute('aria-pressed',String(state.channel===b.dataset.source));
 for(const b of all('.suggest button'))b.setAttribute('aria-pressed',String(state.q===b.textContent));
 const filterText=state.domain||state.check||state.product||state.channel||state.q;
 $('#show-results span').textContent=filterText ? ((state.domain||state.check||'筛选结果')+' · '+matched.length+' 题') : '浏览全部 '+qs.length+' 道难题';
 $('#sum').textContent=matched.length;
 $('#count').textContent=`找到 ${matched.length} 道工程难题`;
 const tags=['q','domain','product','channel','check'].filter(k=>state[k]);
 $('#filters').hidden=!tags.length;
 $('#filters').innerHTML=tags.map(k=>`<button data-clear="${k}" aria-label="移除${clean(state[k])}">${k==='q'?'“'+clean(state.q)+'”':clean(state[k])}${ico('X')}</button>`).join('')+`<button data-clear="all" class="reset">${ico('RotateCcw')}清除筛选</button>`;
 drawList();if(!fromAtlas)syncMap();
 saveState();
}
function set(f,scroll=false){
 if(!('page' in f)&&!('view' in f))state.page=1;
 Object.assign(state,f);render();
 if(scroll)toResults();
}
function setQuery(){if(lookup.value!==state.q)set({q:lookup.value})}
lookup.addEventListener('input',e=>{if(!e.isComposing)setQuery()});
lookup.addEventListener('compositionend',setQuery);
$('.lookup').onsubmit=e=>{e.preventDefault();setQuery();lookup.blur();toResults()};
$('#erase').onclick=()=>{set({q:''});lookup.focus()};

$('#show-results').onclick=toResults;

for(const id of ['product','channel','sort','area'])$('#'+id).onchange=e=>set({[id==='area'?'domain':id]:e.target.value});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('domain'in d)set({domain:d.domain},true);
 if('source'in d)set({channel:d.source===state.channel?'':d.source});
 if('proof'in d)viewSource(aliasToRow.get(d.proof));
 if('page'in d){set({page:Number(d.page)},true);$('#pages [aria-current]')?.focus({preventScroll:true})}
 if('clear'in d)set(d.clear==='all'?{...empty,view:state.view}:{[d.clear]:''});
 if(b.closest('.suggest'))set({q:b.textContent===state.q?'':b.textContent});
 if(b.matches('.rules')){
  if(modal.open)modal.close();
  const a=await ensureMap();
  if(a)a.openMethod(0);else set({view:'map'},true);
 }
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||$('dialog[open]')||atlas?.isOverlayOpen()||e.target===$('#atlas-host'))return;
 if(e.key==='/'&&!(e.ctrlKey||e.metaKey||e.altKey)&&!e.target.closest('input,select,textarea,[contenteditable]')){e.preventDefault();lookup.focus();lookup.select()}
 if(e.key==='Escape'&&e.target===lookup){e.preventDefault();set({q:''})}
});
window.addEventListener('popstate',loadState);
loadState();
})();
