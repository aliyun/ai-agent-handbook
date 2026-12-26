import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { buildAtlas } from '../atlas/model.mjs'
import titleLoader from '../components/problemTitles.data.mjs'
import { answers } from '../../../problems/answers.mjs'
import { levels } from '../../../challenges/levels.mjs'

export const root=fileURLToPath(new URL('../../../',import.meta.url))
const json = f=>JSON.parse(readFileSync(join(root,f),'utf8'))
export function sourceCatalog(){
  const catalog=json('problems/catalog.json'),english=json('problems/catalog-en.json')
  const files=catalog.questions.map(q=>{
    const slug=answers[q.id]?.slug
    if(!/^[a-z0-9-]+$/.test(slug || ''))throw Error(q.id+': missing or unsafe answer slug')
    return join(root,'en','problems',slug+'.md')
  })
  return {catalog,english,answers,titles:titleLoader.load(files),levels}
}
export function prepare({catalog,english,answers,titles,levels}){
  const db=buildAtlas(catalog,english,answers,titles)
  const raw=new Map(catalog.questions.map(q=>[q.id,q]))
  const seen=new Set(),labs=levels.filter(l=>l.status==='available')
  if(raw.size!==catalog.questions.length)throw Error('Duplicate question IDs')
  if(db.groups.some(g=>!g[1])) throw Error('Missing English topic label')
  for(const q of db.qs){
    const z=raw.get(q.i),e=english.questions[q.i],art=answers[q.i]
    if(!q.r.every(k=>Object.hasOwn(db.src,k))) throw Error(q.i+': unknown source')
    if(![...q.t,...q.first,...q.test].every(v=>typeof v==='string'&&v.trim()))throw Error(q.i+': missing bilingual content')
    if(seen.has(q.slug)||!/^q[a-z0-9-]+$/.test(q.slug))throw Error(q.i+': invalid answer slug')
    seen.add(q.slug)
    if(art.challenge&&!labs.some(l=>l.id===art.challenge))throw Error(q.i+': unavailable standalone lab')
    for(const field of ['test','checklist','labAnchor','challenge']){
      if(art[field]&&!/^[a-zA-Z0-9_-]+$/.test(art[field]))throw Error(q.i+': invalid '+field)
    }
    Object.assign(q,{terms:[z.terms||'',e.terms||''],alias:(z.alias||[]).map(a=>a.id),
      legacy:[...(z.alias||[]),...(e.alias||[])].map(a=>a.title),
      chapter:z.chapterHref||'',art})
  }
  db.icons=catalog.topics.map(t=>t.icon)
  db.labs=labs.map(l=>({id:l.id,title:l.title}))
  db.totals={questions:db.qs.length,domains:db.groups.length,checks:db.mechanisms.length,
    sources:Object.keys(db.src).length,projects:new Set(Object.values(db.src).map(s=>s[1])).size,
    edges:db.qs.reduce((n,q)=>n+q.keys.length,0),labs:labs.length,
    pending:db.qs.filter(q=>q.auto).length}
  return db
}
export function loadCatalog(){return prepare(sourceCatalog())}
