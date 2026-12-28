'use strict';
// Keep older map bookmarks working in both languages.
const legacyURL=new URL(location.href),legacy=legacyURL.searchParams;
const legacyMap=legacy.get('page')==='map';
const assetsURL=new URL('assets/',location.href);
const catalogPath='problems/';
if(legacyMap&&!english){
 const src=legacyURL.searchParams,dest=new URL('problems/',base),p=dest.searchParams;
 const id=src.get('id'),term=src.get('q'),choice=src.get('v');
 const group=src.get('f')==='g'&&/^\d+$/.test(choice)?topics[Number(choice)]:'';
 const check=src.get('f')==='m'&&/^\d+$/.test(choice)?problemData.checks[Number(choice)]:'';
 if(id&&questions.some(q=>q.id===id)){p.set('id',id);p.set('view','map')}
 if(term)p.set('q',term.slice(0,150));
 if(group)p.set('domain',group);
 if(check)p.set('check',check);
 if(src.get('f')==='p'&&questions.some(q=>q.p.includes(choice)))p.set('product',choice);
 const sheet=src.get('sheet');
 if(['criteria','sources','sample'].includes(sheet))p.set('sheet',sheet);
 location.replace(dest.href);
}
async function showGithubStars(){
 const counter=document.querySelector('#github-stars');
 const link=counter.closest('a');
 const repo='aliyun/ai-agent-handbook';
 const get=async url=>{
  const response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(3000)});
  if(!response.ok)throw new Error('Star count unavailable');
  return response;
 };
 let compact, spoken;
 try{
  const {stargazers_count:count}=await (await get('https://api.github.com/repos/'+repo)).json();
  if(!Number.isSafeInteger(count)||count<0)throw new Error('Invalid star count');
  compact=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(count);
  spoken=count.toLocaleString(tr('zh-CN','en-US'));
 }catch{
  // Shields shares a cache across visitors, so GitHub's anonymous API limit
  // does not hide the counter for everyone on a shared network.
  try{
   const svg=await (await get('https://img.shields.io/github/stars/'+repo+'?label=')).text();
   const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
   if(doc.documentElement.localName!=='svg')return;
   const number=[...doc.getElementsByTagNameNS('http://www.w3.org/2000/svg','text')]
    .map(node=>node.textContent.trim()).find(text=>/^(?:\d+|\d+(?:\.\d+)?[kmbt])$/i.test(text));
   if(!number)return;
   compact=number.toUpperCase();
   spoken=/[A-Z]$/.test(compact)?tr('约 ','about ')+compact:Number(compact).toLocaleString(tr('zh-CN','en-US'));
  }catch{return;}
 }
 counter.textContent=compact;
 counter.hidden=false;
 const label=tr(`GitHub 项目仓库，${spoken} 个 Star`,`GitHub repository, ${spoken} ${spoken==='1'?'star':'stars'}`);
 link.setAttribute('aria-label',label);
 link.title=label;
}
showGithubStars();
const stats=[[chapters.length,tr('白皮书章节','Chapters'),'BookOpenText','learn'],[21,tr('实践案例','Case studies'),'BriefcaseBusiness','cases'],[questions.length,tr('工程难题','Problems'),'CircleHelp','problems'],[labs.length,tr('在线实验','Labs'),'FlaskConical','labs'],[all('#community [data-go]').length,tr('调研报告','Surveys'),'ChartColumn','community']];
$('#coverage').textContent=topics.length;
$('.stats').innerHTML=stats.map(([count,txt,key,go],idx)=>'<a class="stat" href="'+(go==='problems'?catalogPath:'#'+go)+'">'+metric(key,idx)+'<div><strong>'+count+'</strong><span>'+txt+'</span></div></a>').join('');
const mods=[
 [tr('系统学习','Learn'),'learn',tr('按七个篇章阅读白皮书，先了解架构，再学习实现。','Read the handbook in seven parts, from architecture to implementation.')],
 [tr('工程难题库','Problem Library'),'problems',tr('从具体问题出发，了解成因，查看来源和解决方法。','Start from a symptom, then investigate causes, sources, and fixes.')],
 [tr('在线实验','Online Labs'),'labs',tr('选择一个真实场景，亲手改逻辑、跑测试。','Choose a real scenario, edit the logic, and run the tests.')],
 [tr('工具与技能','Tools & Skills'),'tools',tr('可在项目中复用的工具和技能，正在筹备中。','Reusable tools and skills for your own projects are in the works.')],
];
$('#guide-items').innerHTML=mods.map(([name,id,desc],i)=>'<a href="'+(id==='problems'?catalogPath:'#'+id)+'" class="guide-item"><img src="'+new URL('icon'+i+'.webp',assetsURL).href+'" alt=""><div><b>'+name+'</b><span>'+desc+'</span></div></a>').join('');
const portData=[[160,97],[462,94],[153,338],[467,336]];
$('#ports').innerHTML=portData.map(([x,y],i)=>'<circle id="pt'+i+'" cx="'+x+'" cy="'+y+'" r="5"/>').join('');
const showPath=(n,b)=>{['#wire','#pt'].forEach(k=>$(k+n).classList.toggle('active',b))};
all('.node').forEach(a=>{
 for (const ev of ['pointerenter','focus','pointerleave','blur','click'])a.addEventListener(ev,()=>showPath(a.dataset.n,['focus','pointerenter'].includes(ev)));
});
$('#overview').onclick=()=>$('#guide').showModal();
parts.forEach(([part,key,start,end,detail,icon],i)=>{
 const b=document.createElement('button');b.innerHTML=ico(icon)+part;
 b.setAttribute('role','tab');b.id='tab-'+key;b.setAttribute('aria-controls','chapters');
 b.onclick=()=>setPart(i);$('#tabs').append(b);
 b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
  e.preventDefault();let idx=e.key==='Home'?0:e.key==='End'?parts.length-1:(i+(e.key==='ArrowRight'?1:-1)+parts.length)%parts.length;
  setPart(idx);$('#tabs').children[idx].focus();
 }};
});
function setPart(i){
 const [part,key,start,end,desc]=parts[i];
 all('#tabs button').forEach((b,j)=>{b.tabIndex=i===j?0:-1;b.setAttribute('aria-selected',i===j)});
 const b=$('#tabs').children[i];$('#chapters').setAttribute('aria-labelledby',b.id);
 if($('#tabs').scrollWidth>$('#tabs').clientWidth)$('#tabs').scrollLeft=b.offsetLeft-$('#tabs').offsetLeft-20;
 const range=num(start)+(start===end?'':'–'+num(end));
 const partName=tr('第 '+range+' 章',(start===end?'Chapter ':'Chapters ')+range);
 const links=Array.from({length:end-start+1},(_,j)=>start+j).map(n=>ext(chapterUrl(n,key),'<small>'+chapterLabel(n)+'</small>'+escapeHtml(chapterTitle(n))));
 $('#chapters').innerHTML='<div class="part-intro"><b>'+partName+'　'+part+'</b><p>'+desc+'</p>'+ext(localePath(key+'/'),tr('阅读本篇导读','Read the part overview'))+'</div><div class="reading">'+links.join('')+'</div>';
}
setPart(0);
$('#case-list').innerHTML=cases.map(([name,area,desc,url],i)=>{
 return ext(localePath(url),'<div><img loading="lazy" src="'+new URL('case'+i+'.webp',assetsURL).href+'" alt=""></div><h3>'+name+' · '+area+'</h3><p>'+desc+'</p>','story');
}).join('');
// Both pages use the same atlas. Featured rows are only a starting point,
 // leaving all domains and all check points active before selection.
let homeMap, page=0, selection='featured', homeRows=[]
const featured=['Q01','Q55','Q61'].map(id=>questions.find(q=>q.id===id)).filter(Boolean)
const allIDs=questions.map(q=>q.id)
const checksByID=new Map(problemData.questions.map(q=>[q.id,q.checks]))
const checkLabels=english?library.checks:problemData.checks
const browseLink=$('#problems .heading a')
const problemCount=n=>tr(n+' 题',n+' problem'+(n===1?'':'s'))
function setCatalogLink(query){
 const params=new URLSearchParams(query).toString()
 browseLink.href=catalogPath+(params?'?'+params:'')
 browseLink.textContent=params?tr('查看所选 '+problemCount(homeRows.length)+' →','Browse '+problemCount(homeRows.length)+' →'):tr('浏览全部难题 →','Browse all problems →')
}
function showRows(which=0){
 page=which
 const pages=Math.ceil(homeRows.length/3)
 $('#q-title').textContent=selection==='featured'?tr('精选难题','Featured problems'):(selection==='all'?tr('全部难题','All problems'):selection)+' · '+problemCount(homeRows.length)
 $('#all-q').textContent=selection==='featured'?tr('全部 ','All ')+problemCount(questions.length):tr('返回精选','Featured')
 $('#q-list').innerHTML=homeRows.slice(which*3,which*3+3).map(q=>'<div class="q-row">'+ext(qUrl(q),'<b>'+q.id+'</b><span>'+escapeHtml(q.title)+'</span>')+'<div><span>'+escapeHtml(topics[q.t])+'</span>'+(q.chapter?ext(q.chapter,english&&!q.chapter.startsWith('en/')?'Related chapter (Chinese)':tr('相关章节','Related chapter')):'')+(q.lab?ext(labUrl(q),tr('动手实验','Try the lab')):'')+'</div></div>').join('')
 if(!homeRows.length)$('#q-list').textContent=tr('没有找到匹配的难题。','No matching problems.')
 $('#q-pages').innerHTML=pages<=1?'':'<button data-step="-1" '+(!which?'disabled':'')+'>'+tr('上一页','Previous')+'</button><span>'+(which+1)+' / '+pages+'</span><button data-step="1" '+(which+1===pages?'disabled':'')+'>'+tr('下一页','Next')+'</button>'
}
function onMapSelect(group,key,project,wide,reset,query=''){
 selection=topics[group]||checkLabels[key]||library.projects?.[project]||project||(query?tr('搜索结果','Search results'):'featured')
 const terms=query.toLowerCase().split(/\s+/).filter(Boolean)
 homeRows=selection==='featured'?featured:questions.filter(q=>
    (group<0||q.t===group)&&(key<0||checksByID.get(q.id)?.includes(key))&&(!project||q.p.includes(project))&&
    terms.every(term=>[q.id,q.title,q.terms,topics[q.t],...q.p].join(' ').toLowerCase().includes(term)))
 const params=group>=0?{domain:problemData.topics[group].name}:key>=0?{check:english?key:selection}:project?{product:project}:{};
 if(query)params.q=query;
 setCatalogLink(params)
 showRows()
 if(!wide&&!reset&&innerWidth<=1090) $('.results-panel').scrollIntoView({block:'start'})
 return selection==='featured'?allIDs:homeRows.map(q=>q.id)
}
$('#all-q').onclick=()=>{
 selection=selection==='featured'?'all':'featured'
 homeRows=selection==='featured'?featured:questions
 setCatalogLink({})
 showRows()
 homeMap?.sync({ids:allIDs,group:-1,key:-1,project:'',channel:'',query:''})
}
$('#q-pages').onclick=e=>{if(e.target.dataset.step){
 const step=e.target.dataset.step;
 showRows(page+Number(step));
 if(e.detail===0)($('#q-pages [data-step="'+step+'"]:not(:disabled)')||$('#q-pages button:not(:disabled)'))?.focus({preventScroll:true});
}}
const legacyValue=legacy.get('v')||'';
const oldIndex=(mode,values)=>legacyMap&&english&&legacy.get('f')===mode&&/^\d+$/.test(legacyValue)&&values[Number(legacyValue)]?Number(legacyValue):-1;
const group=oldIndex('g',topics),key=oldIndex('m',checkLabels);
const project=legacyMap&&english&&legacy.get('f')==='p'&&questions.some(q=>q.p.includes(legacyValue))?legacyValue:'';
const search=legacyMap&&english?(legacy.get('q')||'').slice(0,150):'';
const initialIDs=onMapSelect(group,key,project,false,true,search);
const languageLink=$('.language');
if(legacyMap&&english)languageLink.search=legacyURL.search;
else if(['#home','#learn','#cases','#problems','#labs','#tools','#community'].includes(legacyURL.hash))languageLink.hash=legacyURL.hash;
import('./problems/atlas.js').then(module=>{
 const host=$('#atlas-host');
 homeMap=module.openAtlas(host,(g,k,p,wide,reset)=>onMapSelect(g,k,p,wide,reset),base,undefined,english);
 homeMap.sync({ids:initialIDs,group,key,project,channel:'',query:search});
 host.setAttribute('data-loaded','');
 if(legacyMap&&english){
   homeMap.expand(legacy.get('id'));
   const sheet=['criteria','sources','sample'].indexOf(legacy.get('sheet'));
   if(sheet>=0)homeMap.openMethod(sheet);
 }
}).catch(err=>{
 console.error(err);
 $('#atlas-host').setAttribute('data-loaded','');
 $('#atlas-host').innerHTML='<a href="'+catalogPath+'">'+tr('按工程领域查看全部难题','Browse all problems by domain')+'</a>';
})

$('.experiments').innerHTML=labs.map(([id,title,desc,key],i)=>{
 const q=questions.find(q=>q.id===id);
 return '<article class="exp">'+metric(key,[0,4,2,1][i])+'<div><h3>'+title+'</h3><p>'+desc+'</p>'+ext(labUrl(q),tr('进入实验','Open lab'))+ext(qUrl(q),tr('查看相关难题','Read related problem'))+'</div></article>'
}).join('');
function track(){
 let id='home';
 for(const s of all('main section[id]'))if(s.getBoundingClientRect().top<=Math.max(98,window.innerHeight*.27))id=s.id;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)id='community';
 for(const a of all('nav a'))if((a.dataset.section||a.hash)==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 $('.more').classList.toggle('on',!!$('#more-list [aria-current]'));
}
window.addEventListener('scroll',track,{passive:true});track();
