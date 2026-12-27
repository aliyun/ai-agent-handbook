// Merge two standalone entry pages into a completed VitePress build. Node 22+.
// The preview copy is never a substitute for the repository's source catalog.
import { readFileSync as read, writeFileSync as write, existsSync, mkdirSync, cpSync,
  statSync, renameSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { sourceCatalog, prepare } from '../../.vitepress/theme/landing/catalog.mjs'
import { publicBookData } from '../../.vitepress/book.mjs'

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
 'en/problems/index.html','challenges/index.html','games/index.html','handbook-guide-2026.png','handbook-atlas-2026.webp']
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
const rewriteHtml=(rel,inner)=>{
 const root=inner?'../':''
 let page=template(rel).replace(/\b(src|href)="([^"]+)"/g,(full,attr,raw)=>{
   if(!/\.(?:css|js|webp|woff|svg)$/.test(raw)||raw.includes('://'))return full
   const dest=inner?(raw.startsWith('../')?raw.slice(3):'problems/'+raw):raw
   assert(existsSync(join(site,dest)),dest)
   return attr+'="'+root+folder+'/'+dest+'"'
 })
 page=page.replace(/data-go="([^"]+)"/g,(_,dest)=>`data-go="${dest}" href="${root+dest}"`)
   .replaceAll('data-issue>', 'data-issue href="https://github.com/aliyun/ai-agent-handbook/issues">')
   .replace(/try\{document\.documentElement\.dataset\.theme=.*?\}catch\(e\)\{\}/,`try{${appearance}}catch(e){}`)
 const lang=inner?'en/problems/':'en/'
 const link='<link rel="alternate" hreflang="en" href="'+root+lang+'">'
 page=page.replace('</head>',link+'\n</head>')
 if(inner){
   const anchors=['agent-工程问题库','工具调用与任务恢复','catalog-regression','q01-·-退款请求超时-agent-能再发一次吗',
     ...catalog.topics.map(t=>'catalog-'+t.icon)]
     .map(id=>`<span id="${escape(id)}"></span>`).join('')
   const rows=questions.map(q=>`<li id="${q.id}">${q.alias.map(a=>`<span id="${escape(a.id)}"></span>`).join('')}<a class="fallback-answer" href="${escape(q.slug)}.html">${q.id} · ${escape(q.title)}</a></li>`).join('')
   page=page.replace('<div id="records"></div>',`<div id="records">${anchors}<ol>${rows}</ol></div>`)
 }else{
   page=page.replace('<div id="chapters" role="tabpanel"></div>',
     '<div id="chapters" role="tabpanel"><ul>'+book.parts.map(p=>`<li><a href="${escape(p.href.slice(1))}">${escape(p.title)}</a></li>`).join('')+'</ul></div>')
   page=page.replace('id="case-list"></div>','id="case-list"><noscript><a href="cases/">阅读企业实践</a></noscript></div>')
   page=page.replace('class="experiments"></div>','class="experiments"><noscript><a href="challenges/">浏览全部在线实验</a></noscript></div>')
 }
 return page
}
const home=rewriteHtml('index.html',false), problems=rewriteHtml('problems/index.html',true)
const replace=(s,find,sub)=>{assert(s.includes(find),'Missing template token '+find);return s.replace(find,()=>sub)}
const shared=replace(template('shared.js'),"'https://aliyun.github.io/ai-agent-handbook/'","new URL('../',document.currentScript.src).href")
let homejs=template('home.js').replaceAll('src="assets/', 'src="'+folder+'/assets/')
homejs=replace(homejs,"[21,'实践案例'","["+book.caseCount+",'实践案例'")
homejs=replace(homejs,"[labs.length,'在线实验'","["+db.totals.labs+",'在线实验'")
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
 'export function openAtlas(host,onFilter,root,onView){return mountAtlas(host,structuredClone(catalogModel),false,root,onFilter,onView)}\n'+atlas.slice(end)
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
 'data.js':'const library='+json(library)+';\n','problems/catalog-data.js':'const problemData='+json(data)+';\n',
 'problems/atlas.js':moduleSource,'home.js':homejs,'shared.js':shared
})) write(join(assets,f),v)
write(marker,JSON.stringify({name:'handbook-ui',asOf:catalog.asOf,...db.totals,artwork:complete.originalGrid})+'\n')
for (const [file,html] of [['index.html',home],['problems/index.html',problems]]){
 const target=join(out,file)
 for(const [,url] of html.matchAll(/\b(?:href|src)="([^"]+\.(?:svg|webp|css|js|woff))"/g)){
  if (!url.includes('://')) assert(existsSync(join(dirname(target),url)),'Missing asset: '+url)
 }
 write(target+'.new',html);renameSync(target+'.new',target)
}
console.log('Chinese entry pages prepared',db.totals,identical?'original map':'catalog-driven layout')
