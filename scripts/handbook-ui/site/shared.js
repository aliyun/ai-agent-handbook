'use strict';
const base='https://aliyun.github.io/ai-agent-handbook/',github='https://github.com/aliyun/ai-agent-handbook';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const ico=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">'+paths[k]+'</svg>';
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ext=(href,title,cls='')=>{
 const url=new URL(href,base);
 return /^https?:$/.test(url.protocol)?'<a class="'+cls+'" href="'+escapeHtml(url.href)+'" target="_blank" rel="noopener">'+title+'</a>':title;
};
const num=n=>String(n).padStart(2,'0');
const {chapters,topics,questions,sources}=library;
const english=document.documentElement.lang==='en',tr=(zh,en)=>english?en:zh;
const localePath=path=>tr(path,'en/'+path);
const chapterTitle=n=>english?library.chapterPages[n-1].title.replace(/^Chapter\s+\d+\s*[:·–—-]\s*/i,''):chapters[n-1];
const chapterLabel=n=>tr('第 '+num(n)+' 章','Chapter '+num(n));
const parts=[
 ['架构篇','architecture',1,2,'先了解 Agent 能做什么，再判断自己的业务需要怎样的架构。','Network'],
 ['构建篇','build',3,6,'了解 Agent 如何拆解任务、组织上下文、调用工具并核验结果。','Blocks'],
 ['运行篇','run',7,12,'从一次调用走向长时间运行，学习如何保存状态、恢复任务和协调多个 Agent。','Workflow'],
 ['治理篇','governance',13,16,'追踪 Agent 在每一步做了什么，限定权限，验证输出质量。','ShieldCheck'],
 ['调优篇','optimization',17,24,'从真实的运行记录里发现问题，构建评测集，比较不同改进方案。','SlidersHorizontal'],
 ['实践篇','cases',25,29,'从企业一线的案例中理解，团队如何在效果、成本和可靠性之间做取舍。','BriefcaseBusiness'],
 ['总结与展望','outlook',30,30,'从智能应用的发展过程，思考下一代 Agent 系统的形态。','Telescope']
].map((item,i)=>{
 if(!english)return item;
 const [title,description]=library.parts[i];
 return [title,item[1],item[2],item[3],description,item[5]];
});
const cases=[
 [tr('吉利汽车','Geely Auto'),tr('智能运维','IT Operations'),tr('了解汽车企业如何把智能体用于日常运维与故障处理。','See how an automaker uses agents for daily operations and incident response.'),'cases/chapter-27/geely.html'],
 ['MiniMax',tr('长周期记忆','Long-term Memory'),tr('看看支撑海量用户长期记忆的数据系统是怎样搭建的。','See how MiniMax built a data system for persistent memory at scale.'),'cases/chapter-28/minimax.html'],
 [tr('滔搏体育','Topsports'),tr('企业级智能体','Enterprise Agents'),tr('从单点试验到规模化运营，零售企业怎样推广智能体？','Follow a retailer as it moves from an agent pilot to a wider rollout.'),'cases/chapter-28/topsports.html']
];
const labs=[
 ['Q01',tr('退款超时，能直接重试吗？','Can you retry a timed-out refund?'),tr('修改退款逻辑，让回执丢失的订单也只退款一次。','Change the refund logic so each order is refunded only once, even if the receipt is lost.'),'ReceiptText'],
 ['Q06',tr('任务中断，如何接着做？','How do you resume an interrupted task?'),tr('从上次中断的位置恢复报告任务，避免漏掉步骤或重复发布。','Resume a report job where it stopped without skipping steps or publishing twice.'),'RefreshCcw'],
 ['Q11',tr('临时改址，为什么变成了长期记忆？','Why did a one-time address change become a lasting preference?'),tr('区分临时要求和长期偏好，让下一次配送仍然用对地址。','Keep one-time requests separate from lasting preferences so the next delivery goes to the right address.'),'BrainCircuit'],
 ['Q31',tr('怎样降低模型调用成本？','How can you reduce model costs?'),tr('为同一批售后工单选择处理策略，再对比准确性和开销。','Choose strategies for the same batch of support tickets, then compare accuracy and cost.'),'Coins']
];
const palette=[['#2e64ed','#eaf1ff'],['#de8a17','#fff4de'],['#8153df','#f2ecff'],['#178393','#e4f7fa'],['#009d85','#dcf9f2']];
const metric=(icon,id)=>'<span class="metric" style="--color:'+palette[id][0]+';--pale:'+palette[id][1]+'">'+ico(icon)+'</span>';
const index=[];
function register(title,tag,url,tags=''){index.push({title,tag,url,tags:(title+' '+tag+' '+tags).toLowerCase()})}
all('[data-icon]').forEach(el=>el.outerHTML=ico(el.dataset.icon));
all('[data-go],[data-issue]').forEach(a=>{a.href=a.hasAttribute('data-issue')?github+'/issues':base+a.dataset.go;if(a.lang!=='en'){a.target='_blank';a.rel='noopener'}});
all('dialog:not(#evidence)').forEach(d=>d.addEventListener('click',e=>{if(e.target.closest('[data-close],a')) d.close();else if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
const chapterUrl=(n,section)=>english?library.chapterPages[n-1].href.slice(1):section+'/chapter-'+num(n)+(n>=25&&n<=28?'/':'.html');
const caseTag=tr('企业实践','Case Study'), labTag=tr('在线实验','Online Lab'), surveyTag=tr('调研报告','Survey');
parts.forEach(([part,key,start,end,detail])=>{
 register(part,tr('篇章导读','Part Overview'),localePath(key+'/'),detail);
 for(let n=start;n<=end;n++)register(chapterTitle(n),chapterLabel(n),chapterUrl(n,key),part);
});
cases.forEach(([name,area,desc,url])=>register(tr(name+'的'+area+'实践',name+' · '+area),caseTag,localePath(url),desc));
const qUrl=q=>localePath('problems/'+q.slug+'.html'),labUrl=q=>'challenges/'+q.lab+'/';
questions.forEach(q=>register(q.title,q.id,qUrl(q),q.terms+' '+topics[q.t]+' '+q.p.map(p=>library.projects?.[p]||p).join(' ')));
labs.forEach(([id,title,desc])=>{ const q=questions.find(q=>q.id===id);register(title,labTag,labUrl(q),id+' '+desc);});
register(tr('2026 年 11 月 Agent 开发者调研报告','November 2026 Agent Developer Survey'),surveyTag,localePath('survey.html'));
register(tr('2026 年 1–7 月 Agent 开发者调研报告','January–July 2026 Agent Developer Survey'),surveyTag,localePath('survey/archive/2026-original.html'));
register(tr('失落文明 · AgentLoop 五境','Lost Civilizations · AgentLoop Five Worlds'),tr('游戏闯关','Game'),tr('games/','games/?lang=en'));
register(tr('自进化小岛：海底探险（旧版）','Undersea Adventure (Legacy, Chinese)'),tr('游戏闯关','Game'),'games/legacy-map.html');
register(tr('运维领域的智能体评测和调优实践','Agent Evaluation and Tuning for IT Operations'),caseTag,localePath('cases/chapter-25/aiops-agent-evaluation.html'),'STAROps 标准答案 评测集');
register(tr('增强 Code Review 的智能体实践','An Agent for Better Code Review'),caseTag,localePath('cases/chapter-25/kitta.html'),'代码评审');
const find=$('#find'),input=$('#query');
let selected=-1;
function filterIndex(){
 const term=input.value.trim().toLowerCase();
 const hits=term?index.filter(item=>term.split(/\s+/).every(t=>item.tags.includes(t))):[index[1],index.find(i=>i.tag==='Q01'),index.find(i=>i.tag===labTag),index.find(i=>i.tag===caseTag),index.find(i=>i.tag===surveyTag)];
 const message=term?(hits.length?tr('找到 '+hits.length+' 条相关内容',hits.length+' result'+(hits.length===1?'':'s')):tr('没有找到匹配内容，试试“记忆”“退款”或“评测”。','No matches. Try “memory”, “refund”, or “evaluation”.')):tr('推荐阅读','Recommended reading');
 $('#matches').innerHTML='<p>'+message+'</p>'+hits.map(i=>ext(i.url,'<small>'+escapeHtml(i.tag)+'</small><span>'+escapeHtml(i.title)+'</span>','match')).join('');
 selected=-1;$('#matches').scrollTop=0;
}
function openFind(){if($('dialog[open]')||document.querySelector('#atlas-host')?.shadowRoot?.querySelector('dialog[open]'))return;hideNav();input.value='';filterIndex();find.showModal();input.focus()}
input.addEventListener('input',filterIndex);
input.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 // Search inputs can consume Escape by clearing the text instead of closing the dialog.
 if(e.key==='Escape'){e.preventDefault();find.close();return}
 const hits=all('.match');if(!hits.length)return;
 if(e.key==='Enter'){e.preventDefault();hits[Math.max(0,selected)].click()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
 e.preventDefault();selected=e.key==='ArrowDown'?(selected+1)%hits.length:(selected<=0?hits.length-1:selected-1);
 hits.forEach((h,i)=>h.classList.toggle('selected',i===selected));hits[selected].scrollIntoView({block:'nearest'});
 }
});
$('.search-trigger').onclick=openFind;
const toggleNav=(toggle)=>{$('#nav').classList.toggle('open',toggle);$('#menu').setAttribute('aria-expanded',toggle);$('#menu').innerHTML=ico(toggle?'X':'Menu');$('#menu').setAttribute('aria-label',toggle?tr('关闭导航','Close navigation'):tr('展开导航','Open navigation'))};
const toggleMore=state=>{$('#more-list').hidden=!state;$('#more').setAttribute('aria-expanded',state)};
function hideNav(){toggleMore(false);toggleNav(false)}
$('#menu').onclick=()=>toggleNav(!$('#nav').classList.contains('open'));
$('#more').onclick=()=>toggleMore($('#more-list').hidden);
document.addEventListener('click',e=>{if(e.target.closest('nav a')||!e.target.closest('.bar'))hideNav();else if(!e.target.closest('.more'))toggleMore(false)});
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openFind()}
 if(e.key==='Escape'){
   const focused=document.activeElement;
   if(!$('#more-list').hidden&&$('#more-list').contains(focused)){toggleMore(false);$('#more').focus();return}
   const restore=$('#nav').classList.contains('open')&&$('#nav').contains(focused);
   hideNav();if(restore)$('#menu').focus();
 }
});
function theme(v){
 document.documentElement.dataset.theme=v;const dark=v==='dark';const t=$('#theme');t.innerHTML=ico(dark?'Sun':'Moon');
 t.title=dark?tr('切换浅色模式','Switch to light mode'):tr('切换深色模式','Switch to dark mode');t.setAttribute('aria-label',t.title);
}
theme(document.documentElement.dataset.theme||'light');
const appearanceKey='vitepress-theme-appearance',systemTheme=matchMedia('(prefers-color-scheme: dark)');
$('#theme').onclick=()=>{
 const value=document.documentElement.dataset.theme==='light'?'dark':'light';
 theme(value);try{localStorage.setItem(appearanceKey,value);localStorage.removeItem('handbook_theme')}catch{}
};
function followAppearance(){try{
 const saved=localStorage.getItem(appearanceKey)??localStorage.getItem('handbook_theme');
 theme(['light','dark'].includes(saved)?saved:systemTheme.matches?'dark':'light');
}catch{}}
systemTheme.addEventListener('change',followAppearance);
window.addEventListener('storage',e=>{if(!e.key||e.key===appearanceKey)followAppearance()});
window.addEventListener('pageshow',followAppearance);
