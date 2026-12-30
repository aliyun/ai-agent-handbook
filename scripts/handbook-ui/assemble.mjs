// Merge the shared bilingual homepage and Chinese catalog into a completed VitePress build.
// The preview copy is never a substitute for the repository's source catalog.
import { readFileSync as read, writeFileSync as write, existsSync, mkdirSync, cpSync,
  statSync, renameSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { sourceCatalog, prepare } from '../../.vitepress/theme/landing/catalog.mjs'
import { publicBookData, resolveEnglishProblemLink } from '../../.vitepress/book.mjs'
import { parse, serialize } from 'parse5'

const here=dirname(fileURLToPath(import.meta.url))
const site=join(here,'site'), out=join(here,'../../.vitepress/dist')
const text=f=>read(f,'utf8'), template=f=>text(join(site,f))
const src=sourceCatalog(), db=prepare(src), book=publicBookData()
const {catalog,answers}=src, byId=new Map(db.qs.map(q=>[q.i,q]))
const folder='handbook-ui', assets=join(out,folder)
const ensure=f=>assert(existsSync(join(out,f))&&statSync(join(out,f)).isFile(),'Missing built file: '+f)
const json=obj=>JSON.stringify(obj).replaceAll('<','\\u003c')
const fromSite=f=>{const s=template(f);return JSON.parse(s.slice(s.indexOf('={')+1).trim().replace(/;$/,''))}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const chapters=book.parts.flatMap(part=>part.pages.filter(p=>Number.isInteger(p.chapter)))
  .sort((a,b)=>a.chapter-b.chapter).map(p=>p.title.replace(/^第\s*\d+\s*章\s*/,''))
const appearance=`const saved=localStorage.getItem('vitepress-theme-appearance')??localStorage.getItem('handbook_theme');
document.documentElement.dataset.theme=['light','dark'].includes(saved)?saved:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'`
const topics=catalog.topics.map(t=>t.name)
const checks=db.mechanisms.map(m=>m.n[0])
const questions=catalog.questions.map(q=>{
  const a=answers[q.id], m=byId.get(q.id)
  assert(a && m && q.refs.length && topics.includes(q.topic),'Incomplete '+q.id)
  ensure('problems/'+a.slug+'.html')
  if (a.challenge) ensure('challenges/'+a.challenge+'/index.html')
  if (q.chapterHref) {
    assert(/^\/[a-z0-9/_-]+(\.html)?(#[^ ]*)?$/i.test(q.chapterHref),'Unexpected chapter URL for '+q.id)
    const chapter=q.chapterHref.split('#')[0].slice(1)
    ensure(chapter.endsWith('/')?chapter+'index.html':chapter)
  }
  return {...q,alias:q.alias||[],slug:a.slug,ident:[a.test,a.checklist].filter(Boolean),checks:m.keys}
})
const data={asOf:catalog.asOf,topics:catalog.topics,questions,sources:catalog.sources,order:catalog.order,checks}
const library={
  chapters,topics,asOf:catalog.asOf,sources:Object.keys(catalog.sources).length,
  questions:questions.map(q=>({
    id:q.id,title:q.title,t:topics.indexOf(q.topic),terms:q.terms||'',
    p:[...new Set(q.refs.map(r=>catalog.sources[r.key].project))],slug:q.slug,
    chapter:q.chapterHref?.slice(1)||'',lab:answers[q.id].challenge
  }))
}
assert.equal(book.chapterCount,library.chapters.length,'Update the chapter tabs in shared.js and data.js for the new book structure.')
// The selected labs have custom introductions. New available labs remain accessible in the directory.
for (const id of ['Q01','Q06','Q11','Q31']) assert(answers[id]?.challenge && byId.has(id),'Update the homepage lab selection: '+id)
assert(!library.questions.some(q=>/[<>]/.test(q.title+topics[q.t])),'Review markup in catalog titles.')
assert(!checks.some(s=>/[<>]/.test(s)),'Review markup in check labels.')
const allFiles=['index.html','problems/index.html','about.html','contents.html','en/index.html',
 'en/problems/index.html','challenges/index.html','games/index.html','handbook-guide-tutorials-2026.png','handbook-atlas-2026.webp']
allFiles.forEach(ensure)
for(const rel of ['index.html','problems/index.html']){
  for(const [,dest] of template(rel).matchAll(/data-go="([^"]+)"/g))
    ensure(dest.endsWith('/')?dest+'index.html':dest)
}
for(const [,dest] of template('shared.js').matchAll(/'(cases\/chapter-[^']+\.html)'/g)) ensure(dest)
for(const [,key,l,h] of template('shared.js').matchAll(/'([a-z]+)',(\d+),(\d+),'/g)){
  ensure(key+'/index.html')
  for(let i=Number(l);i<=Number(h);i++)ensure(key+'/chapter-'+String(i).padStart(2,'0')+(i>=25&&i<=28?'/index.html':'.html'))
}
// Translate text and accessibility attributes, never duplicate the homepage DOM.
const englishCopy={
 'AI Agent Handbook · 开源 Agent 工程手册':'AI Agent Handbook · Open-source guide to agent engineering',
 '系统学习 Agent 工程，阅读企业实践，查找工程难题，在浏览器里动手实验。':'Learn agent engineering, explore production case studies, and work through practical problems and browser-based labs.',
 '跳至正文':'Skip to content','首页导航':'Main navigation','首页':'Home','系统学习':'Learn','企业实践':'Case Studies',
 '工程难题库':'Problem Library','在线实验':'Online Labs','更多':'More','游戏':'Games','关于本项目':'About the Project',
 '搜索手册':'Search','切换到英文版':'Switch to Simplified Chinese','切换深色模式':'Switch to dark mode',
 'GitHub 项目仓库':'GitHub repository','展开导航':'Open navigation','项目首页':'Project home',
 '从模型能力到可靠的 Agent 系统':'Build agents you can rely on.',
 '既有教程，可用于体系化的学习；也有实践，汇集企业生产中的常见难题。每周更新，不断更。':'Follow structured tutorials, then tackle the problems teams face when running agents in production. Updated every week.',
 '开始系统学习':'Start learning','探索工程难题':'Explore problems','项目架构图，点击各模块可前往对应内容':'Project map. Choose a section to explore.',
 '了解项目架构':'Open project guide','AI 工程手册':'AI Agent Handbook','项目导览':'Project Guide',
 '从架构读到企业实践':'From architecture to production','按现象查找问题和解法':'Find problems by symptom','在浏览器里动手验证':'Test your ideas in the browser',
 '工具与技能':'Tools & Skills','了解正在筹备的工具':'See what we are preparing','筹备中':'Coming soon',
 '手册内容概览':'Handbook at a glance','全书目录':'Contents','下载 PDF':'Download PDF','白皮书篇章':'Handbook parts',
 '围绕 Agent 的全生命周期展开，持续更新最新实践。':'Follow the full agent lifecycle, with new engineering practices added regularly.',
 '企业工程实践':'Engineering Case Studies','全部实践':'All case studies','看看一线团队如何在真实业务中做技术选择。':'See how teams make engineering decisions in real production systems.',
 '浏览全部难题':'Browse all problems','每周收录最新的实践难题，覆盖':'New problems from practice every week, covering','个工程领域。':'engineering domains.',
 '精选难题':'Featured problems','全部 51 题':'All 51 problems','在线工程实验':'Online Engineering Labs','实验目录':'All labs',
 '遇到这些真实的问题，该如何解决？':'How would you solve these real-world problems?',
 '想换个方式体验 Agent 自进化？':'Want to explore how agents improve through experience?','进入《智能体进化探险游戏》':'Play Agent Evolution Adventure',
 '工程工具与技能':'Engineering Tools & Skills','我们正在整理可复用的工具、模板和 Agent 技能。欢迎告诉我们，你最想把哪项工程实践用到自己的项目里。':'We are gathering reusable tools, templates, and agent skills. Tell us which engineering practice you would most like to apply in your own project.',
 '提交建议':'Suggest a tool','开发者调研与社区共建':'Developer Research & Community','Agent 开发者调研':'Agent Developer Survey',
 '了解开发者在技术选型、系统上线和调优中遇到的挑战。':'Learn where developers run into challenges choosing tools, shipping agents, and improving them in production.',
 '2026 年 11 月报告':'November 2026 report','1–7 月报告':'January–July 2026 report','参与开源共建':'Contribute to the Handbook',
 '分享脱敏后的案例和验证过的解法，或者补充你在手册里还没找到的问题。':'Share a case with sensitive details removed, a fix you have verified, or a problem the handbook does not cover yet.',
 '反馈工程难题':'Submit a problem','在 GitHub 上参与':'Contribute on GitHub','Apache-2.0 · 阿里云与社区贡献者共同维护':'Apache-2.0 · Maintained by Alibaba Cloud and community contributors',
 '关于本书':'About the handbook','搜索手册内容':'Search handbook content','搜索章节、案例、工程难题或实验':'Search chapters, cases, problems, or labs',
 '关闭搜索':'Close search','关闭导览':'Close guide','可以从一章白皮书开始，也可以带着具体问题来。':'Start with a handbook chapter, or come with a problem you need to solve.',
 '在项目中验证了解法？':'Found a fix that works in your project?','分享你的实践':'Share your experience',
}
function localizeHome(page){
 const translate=value=>value.replace(/^(\s*)(.*?)(\s*)$/s,(_,head,key,tail)=>{
   assert(!/\p{Script=Han}/u.test(key)||Object.hasOwn(englishCopy,key),'Untranslated homepage text: '+key)
   return head+(englishCopy[key]??key)+tail
 })
 const doc=parse(page)
 function visit(node){
   if(node.tagName==='script'||node.tagName==='style')return
   if(node.nodeName==='#text')node.value=translate(node.value)
   for(const attr of node.attrs||[])if(['aria-label','title','alt','placeholder','content'].includes(attr.name))attr.value=translate(attr.value)
   for(const child of node.childNodes||[])visit(child)
 }
 visit(doc)
 return serialize(doc)
}
const rewriteHtml=(rel,inner,english=false)=>{
 const root=inner||english?'../':''
 let page=template(rel).replace(/\b(src|href)="([^"]+)"/g,(full,attr,raw)=>{
   if(!/\.(?:css|js|webp|woff|svg)$/.test(raw)||raw.includes('://'))return full
   const dest=inner?(raw.startsWith('../')?raw.slice(3):'problems/'+raw):raw
   assert(existsSync(join(site,dest)),dest)
   return attr+'="'+root+folder+'/'+dest+'"'
 })
 page=page.replace(/data-go="([^"]+)"/g,(_,dest)=>{
   const route=english?(dest==='games/'?'games/?lang=en':dest==='challenges/'?dest:'en/'+dest):dest
   ensure(route.split('?')[0].replace(/\/$/,'/index.html'))
   return `data-go="${route}" href="${root+route}"`
 }).replaceAll('data-issue>', 'data-issue href="https://github.com/aliyun/ai-agent-handbook/issues">')
   .replace(/try\{document\.documentElement\.dataset\.theme=.*?\}catch\(e\)\{\}/,`try{${appearance}}catch(e){}`)
 page=page.replace('</head>',`<link rel="stylesheet" href="${root}handbook-stars.css">
<script type="module" src="${root}handbook-stars.js"></script>
</head>`)
 const lang=inner?'../en/problems/':english?'../':'en/'
 const link='<link rel="alternate" hreflang="'+(english?'zh-CN':'en')+'" href="'+lang+'">'
 page=page.replace('</head>',link+'\n</head>')
 if(english)page=localizeHome(page).replace('<html lang="zh-CN">','<html lang="en">')
   .replace(`src="../${folder}/data.js"`,`src="../${folder}/data-en.js"`)
   .replace('class="circle language" href="en/" lang="en" hreflang="en" aria-label="English" title="Switch to Simplified Chinese">EN</a>',
    'class="circle language" href="../" lang="zh-CN" hreflang="zh-CN" aria-label="简体中文" title="Switch to Simplified Chinese">中文</a>')
 if(inner){
   const anchors=['agent-工程问题库','工具调用与任务恢复','catalog-regression','q01-·-退款请求超时-agent-能再发一次吗',
     ...catalog.topics.map(t=>'catalog-'+t.icon)]
     .map(id=>`<span id="${escape(id)}"></span>`).join('')
   const rows=questions.map(q=>`<li id="${q.id}">${q.alias.map(a=>`<span id="${escape(a.id)}"></span>`).join('')}<a class="fallback-answer" href="${escape(q.slug)}.html">${q.id} · ${escape(q.title)}</a></li>`).join('')
   page=page.replace('<div id="records"></div>',`<div id="records">${anchors}<ol>${rows}</ol></div>`)
 }else{
   const parts=english?book.english.parts:book.parts
   page=page.replace('<div id="chapters" role="tabpanel"></div>',
     '<div id="chapters" role="tabpanel"><ul>'+parts.map(p=>`<li><a href="${root+escape(p.href.slice(1))}">${escape(p.title)}</a></li>`).join('')+'</ul></div>')
   const fallback=(selector,url,label)=>`<div ${selector}><noscript><a href="${url}">${label}</a></noscript></div>`
   page=page.replace('<div id="case-list"></div>',fallback('id="case-list"','cases/',english?'Read engineering case studies':'阅读企业实践'))
   page=page.replace('<div class="experiments"></div>',fallback('class="experiments"',root+'challenges/',english?'Browse all online labs':'浏览全部在线实验'))
 }
 return page
}
const home=rewriteHtml('index.html',false), englishHome=rewriteHtml('index.html',false,true), problems=rewriteHtml('problems/index.html',true)
const replace=(s,find,sub)=>{assert(s.includes(find),'Missing template token '+find);return s.replace(find,()=>sub)}
const shared=replace(template('shared.js'),"'https://aliyun.github.io/ai-agent-handbook/'","new URL('../',document.currentScript.src).href")
const englishLibrary={
 ...library,
 chapterPages:book.english.parts.flatMap(p=>p.pages).filter(p=>Number.isInteger(p.chapter)).sort((a,b)=>a.chapter-b.chapter),
 parts:book.english.parts.map(p=>[p.title,p.description]),
 topics:db.groups.map(g=>g[1]),
 checks:db.mechanisms.map(m=>m.n[1]),
 projects:Object.fromEntries(Object.values(db.src).map(s=>[s[1],s[4]||s[1]])),
 questions:library.questions.map(q=>{
   const m=byId.get(q.id)
   return {...q,title:m.t[1],terms:m.terms.join(' '),
     chapter:m.chapter?resolveEnglishProblemLink(m.chapter).slice(1):''}
 }),
}
assert.equal(englishLibrary.chapterPages.length,chapters.length,'Missing English chapter titles')
let homejs=template('home.js').replace("new URL('assets/',location.href)","new URL('handbook-ui/assets/',base)")
homejs=replace(homejs,"[21,tr('实践案例'","["+book.caseCount+",tr('实践案例'")
homejs=replace(homejs,"[labs.length,tr('在线实验'","["+db.totals.labs+",tr('在线实验'")
homejs=homejs.replace("const featured=['Q01','Q55','Q61'].map(id=>questions.find(q=>q.id===id)).filter(Boolean)",
  "const featured=[...new Set(['Q01','Q55','Q61',...questions.map(q=>q.id)].map(id=>questions.find(q=>q.id===id)).filter(Boolean))].slice(0,3)")
const atlas=template('problems/atlas.js')
const start=atlas.indexOf('const checks='),end=atlas.indexOf('// The supplied artwork')
assert(start>0&&end>start,'Cannot locate the preview model')
const snapshot=fromSite('problems/catalog-data.js')
const signature=rows=>rows.map(q=>[q.id,q.topic,q.checks])
const identical=JSON.stringify(signature(snapshot.questions))===JSON.stringify(signature(questions))
  && JSON.stringify(checks)===JSON.stringify(snapshot.checks)
const complete={...db,originalGrid:db.originalGrid&&identical}
const moduleSource=atlas.slice(0,start)+'const catalogModel='+json(complete)+';\n'+
 'export function openAtlas(host,onFilter,root,onView,english=false){return mountAtlas(host,structuredClone(catalogModel),english,root,onFilter,onView)}\n'+atlas.slice(end)
// Never replace the existing hashed assets tree or an unrelated directory.
const marker=join(assets,'release.json')
if (existsSync(assets)) {
 assert(existsSync(marker) && JSON.parse(text(marker)).name==='handbook-ui',
    'The output path /handbook-ui/ is already occupied. Resolve before copying.')
}
mkdirSync(join(assets,'problems'),{recursive:true})
cpSync(join(site,'assets'),join(assets,'assets'),{recursive:true})
for(const f of ['icons.js','home.css','problems/catalog.css','problems/catalog.js'])write(join(assets,f),template(f))
for(const [f,v] of Object.entries({
 'data.js':'const library='+json(library)+';\n','data-en.js':'const library='+json(englishLibrary)+';\n',
 'problems/catalog-data.js':'const problemData='+json(data)+';\n',
 'problems/atlas.js':moduleSource,'home.js':homejs,'shared.js':shared
})) write(join(assets,f),v)
write(marker,JSON.stringify({name:'handbook-ui',asOf:catalog.asOf,...db.totals,artwork:complete.originalGrid})+'\n')
for (const [file,html] of [['index.html',home],['en/index.html',englishHome],['problems/index.html',problems]]){
 const target=join(out,file)
 for(const [,url] of html.matchAll(/\b(?:href|src)="([^"]+\.(?:svg|webp|css|js|woff))"/g)){
  if (!url.includes('://')) assert(existsSync(join(dirname(target),url)),'Missing asset: '+url)
 }
 write(target+'.new',html);renameSync(target+'.new',target)
}
console.log('Bilingual homepages and Chinese catalog prepared',db.totals,identical?'original map':'catalog-driven layout')
