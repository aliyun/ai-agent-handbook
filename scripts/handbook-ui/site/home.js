'use strict';
// Translate old homepage map bookmarks and state sent by the English landing page.
const legacyURL=new URL(location.href);
if(legacyURL.searchParams.get('page')==='map'){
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
  spoken=count.toLocaleString('zh-CN');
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
   spoken=/[A-Z]$/.test(compact)?'约 '+compact:Number(compact).toLocaleString('zh-CN');
  }catch{return;}
 }
 counter.textContent=compact;
 counter.hidden=false;
 const label=`GitHub 项目仓库，${spoken} 个 Star`;
 link.setAttribute('aria-label',label);
 link.title=label;
}
showGithubStars();
const stats=[[chapters.length,'白皮书章节','BookOpenText','learn'],[21,'实践案例','BriefcaseBusiness','cases'],[questions.length,'工程难题','CircleHelp','problems'],[labs.length,'在线实验','FlaskConical','labs'],[all('#community [data-go^=survey]').length,'调研报告','ChartColumn','community']];
$('#coverage').textContent='题库收录了 '+sources+' 条来源记录，覆盖 '+topics.length+' 个工程领域。';
$('.stats').innerHTML=stats.map(([count,txt,key,go],idx)=>'<a class="stat" href="'+(go==='problems'?'problems/':'#'+go)+'">'+metric(key,idx)+'<div><strong>'+count+'</strong><span>'+txt+'</span></div></a>').join('');
const mods=[['系统学习','learn','按七个篇章阅读白皮书，先了解架构，再学习实现。'],['工程难题库','problems','从具体问题出发，了解成因，查看来源和解决方法。'],['在线实验','labs','选择一个真实场景，亲手改逻辑、跑测试。'],['工具与技能','tools','可在项目中复用的工具和技能，正在筹备中。']];
$('#guide-items').innerHTML=mods.map(([name,id,desc],i)=>'<a href="'+(id==='problems'?'problems/':'#'+id)+'" class="guide-item"><img src="assets/icon'+i+'.webp" alt=""><div><b>'+name+'</b><span>'+desc+'</span></div></a>').join('');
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
 const partName='第 '+num(start)+(start===end?'':'–'+num(end))+' 章';
 $('#chapters').innerHTML='<div class="part-intro"><b>'+partName+'　'+part+'</b><p>'+desc+'</p>'+ext(key+'/','阅读本篇导读')+'</div><div class="reading">'+chapters.slice(start-1,end).map((title,t)=>ext(chapterUrl(start+t,key),'<small>第 '+num(start+t)+' 章</small>'+escapeHtml(title))).join('')+'</div>';
}
setPart(0);
$('#case-list').innerHTML=cases.map(([name,area,desc,url],i)=>{
 return ext(url,'<div><img loading="lazy" src="assets/case'+i+'.webp" alt=""></div><h3>'+name+' · '+area+'</h3><p>'+desc+'</p>','story');
}).join('');
// Both pages use the same atlas. Featured rows are only a starting point,
 // leaving all domains and all check points active before selection.
let homeMap, page=0, selection='featured', homeRows=[]
const featured=['Q01','Q55','Q61'].map(id=>questions.find(q=>q.id===id)).filter(Boolean)
const allIDs=questions.map(q=>q.id)
const checksByID=new Map(problemData.questions.map(q=>[q.id,q.checks]))
const browseLink=$('#problems .heading a')
function setCatalogLink(query){
 const params=new URLSearchParams(query).toString()
 browseLink.href='problems/'+(params?'?'+params:'')
 browseLink.textContent=params?'查看所选 '+homeRows.length+' 题 →':'浏览全部难题 →'
}
function showRows(which=0){
 page=which
 const pages=Math.ceil(homeRows.length/3)
 $('#q-title').textContent=selection==='featured'?'精选难题':(selection==='all'?'全部难题':selection)+' · '+homeRows.length+' 题'
 $('#all-q').textContent=selection==='featured'?'全部 '+questions.length+' 题':'返回精选'
 $('#q-list').innerHTML=homeRows.slice(which*3,which*3+3).map(q=>'<div class="q-row">'+ext(qUrl(q),'<b>'+q.id+'</b><span>'+escapeHtml(q.title)+'</span>')+'<div><span>'+escapeHtml(topics[q.t])+'</span>'+(q.chapter?ext(q.chapter,'相关章节'):'')+(q.lab?ext(labUrl(q),'动手实验'):'')+'</div></div>').join('')
 $('#q-pages').innerHTML=pages<=1?'':'<button data-step="-1" '+(!which?'disabled':'')+'>上一页</button><span>'+(which+1)+' / '+pages+'</span><button data-step="1" '+(which+1===pages?'disabled':'')+'>下一页</button>'
}
function onMapSelect(group,key,project,wide,reset){
 selection=topics[group]||problemData.checks[key]||project||'featured'
 homeRows=selection==='featured'?featured:questions.filter(q=>
    (group<0||q.t===group)&&(key<0||checksByID.get(q.id)?.includes(key))&&(!project||q.p.includes(project)))
 setCatalogLink(group>=0?{domain:selection}:key>=0?{check:selection}:project?{product:project}:{})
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
onMapSelect(-1,-1,'',false,true)
import('./problems/atlas.js').then(module=>{
 const host=$('#atlas-host')
 homeMap=module.openAtlas(host,onMapSelect,base)
 homeMap.sync({ids:allIDs,group:-1,key:-1,project:'',channel:'',query:''})
 host.setAttribute('data-loaded','')
}).catch(err=>{
 console.error(err)
 $('#atlas-host').setAttribute('data-loaded','')
 $('#atlas-host').innerHTML='<a href="problems/">按工程领域查看全部难题</a>'
})

$('.experiments').innerHTML=labs.map(([id,title,desc,key],i)=>{
 const q=questions.find(q=>q.id===id);
 return '<article class="exp">'+metric(key,[0,4,2,1][i])+'<div><h3>'+title+'</h3><p>'+desc+'</p>'+ext(labUrl(q),'进入实验')+ext(qUrl(q),'查看相关难题')+'</div></article>'
}).join('');
function track(){
 let id='home';
 for(const s of all('main section[id]'))if(s.getBoundingClientRect().top<=Math.max(98,window.innerHeight*.27))id=s.id;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)id='community';
 for(const a of all('nav a'))if((a.dataset.section||a.hash)==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 $('.more').classList.toggle('on',!!$('#more-list [aria-current]'));
}
window.addEventListener('scroll',track,{passive:true});track();
