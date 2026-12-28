import { test, expect } from '@playwright/test'
import { loadCatalog } from '../../.vitepress/theme/landing/catalog.mjs'
const db=loadCatalog()
const topic='评测与回归'
const num=db.qs.filter(q=>db.groups[q.g][0]===topic).length
const map=page=>page.locator('#atlas-host')
const atlasButton=(page,name)=>map(page).getByRole('button',{name,exact:true})
const ready=async page=>{
  await expect(map(page).locator('.hit.group')).toHaveCount(db.groups.length)
  await expect(map(page).locator('.hit.q')).toHaveCount(db.qs.length)
  await expect(map(page).locator('.hit.m')).toHaveCount(db.mechanisms.filter(m=>m.ids.length).length)
  await expect(atlasButton(page,'展开图谱')).toBeVisible()
}

test('首页选领域，保留筛选到二级页，圆点打开单题',async({page,baseURL})=>{
  const failures=[]
  page.on('pageerror',error=>failures.push(error.message))
  page.on('response',res=>{if(res.url().startsWith(baseURL)&&res.status()>=400)failures.push(res.url())})
  await page.setViewportSize({width:1440,height:960})
  await page.goto('./')
  await ready(page)
  await expect(page.locator('#home .node')).toHaveCount(4)
  await page.locator('#problems').scrollIntoViewIfNeeded()
  await atlasButton(page,topic).press('Enter')
  await expect(page.locator('#q-title')).toContainText(topic+' · '+num+' 题')
  await page.locator('#problems .heading a').click()
  await ready(page)
  expect(new URL(page.url()).searchParams.get('domain')).toBe(topic)
  await expect(page.locator('#sum')).toHaveText(String(num))
  await atlasButton(page,'重置图谱与筛选').click()
  await expect(page.locator('#sum')).toHaveText(String(db.qs.length))
  await atlasButton(page,'回执核对').click()
  await expect(page.locator('#sum')).toHaveText(String(db.mechanisms.find(m=>m.n[0]==='回执核对').ids.length))
  await atlasButton(page,'重置图谱与筛选').click()
  const q=db.qs.find(q=>q.i==='Q61')||db.qs[0]
  await map(page).locator('.hit.q[data-id="'+q.i+'"]').click()
  const dialog=page.getByRole('dialog',{name:'工程难题分布图'})
  const url=new URL('problems/'+q.slug+'.html',baseURL).href
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('link',{name:'阅读完整解答'})).toHaveAttribute('href',url)
  await atlasButton(page,'退出全屏').click()
  await page.locator('#term').fill(q.i)
  await expect(page.locator('#sum')).toHaveText('1')
  await expect(page.locator('#records .qbody h3 a')).toHaveAttribute('href',url)
  await page.goto(url)
  await expect(page.locator('#app')).toBeVisible()
  const articleLink=page.locator('.vp-doc a[href$="/problems/"]').first()
  await expect(articleLink).toBeVisible()
  await articleLink.click()
  await ready(page)
  expect(failures).toEqual([])
})

test('移动图谱与图文资源',async({page,request})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('problems/')
  await ready(page)
  await expect(map(page).locator('#stage')).not.toHaveClass(/\bplate\b/)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
  await atlasButton(page,topic).press('Enter')
  await expect(page.locator('#sum')).toHaveText(String(num))
  await page.getByRole('button',{name:'清除筛选',exact:true}).click()
  await expect(page.locator('#sum')).toHaveText(String(db.qs.length))
  for(const url of ['handbook-guide-2026.png','handbook-atlas-2026.webp','handbook-ui/assets/problem-atlas.webp']){
    const response=await request.get(url)
    expect(response.ok()).toBeTruthy()
    expect(response.headers()['content-type']).toMatch(/^image\//)
  }
})

test('旧版地图、目录片段及浏览器返回仍可用',async({page})=>{
  await page.setViewportSize({width:1440,height:960})
  await page.goto('en/?page=map&id=Q01&q=refund')
  await expect(page.locator('.details .qid').first()).toHaveText('Q01')
  const translations=page.locator('.VPNavBarTranslations')
  await translations.locator('button').click()
  await translations.getByRole('link',{name:'简体中文',exact:true}).click()
  const dialog=page.getByRole('dialog',{name:'工程难题分布图'})
  await expect(dialog.locator('#side-title')).toContainText('Q01')
  await expect(page.locator('#term')).toHaveValue('refund')
  await page.reload()
  await expect(dialog.locator('#side-title')).toContainText('Q01')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page).not.toHaveURL(/view=map/)
  await page.goBack()
  await expect(page.locator('.details .qid').first()).toHaveText('Q01')
  await page.goForward()
  await expect(page.locator('#term')).toHaveValue('refund')

  await page.setViewportSize({width:390,height:844})
  for(const [fragment,count] of [['#related-q55',1],['#catalog-regression',num],['#library',db.qs.length]]){
    await page.goto('problems/'+fragment)
    await expect(page.locator('#sum')).toHaveText(String(count))
    await expect(page).toHaveURL(/#library$/)
    // A single result may clamp scrolling at the document end. Check what the reader sees.
    await expect(page.locator('.list-heading')).toBeInViewport({ratio:1})
    await expect(page.locator('#records .qbody h3 a').first()).toBeInViewport({ratio:1})
    if(fragment!=='#library')await expect(page.locator('#library')).toBeFocused()
  }
})

test('图谱缩放键盘操作、筛选组合及移动横屏',async({page})=>{
  await page.setViewportSize({width:667,height:320})
  await page.goto('problems/?q=Q55')
  await ready(page)
  const node=map(page).locator('.hit.q[data-id="Q55"]')
  await node.press('Enter')
  const dialog=page.getByRole('dialog',{name:'工程难题分布图'})
  await expect(dialog.locator('#side-title')).toContainText('Q55')
  await page.keyboard.press('Escape')
  await expect(node).toBeFocused()
  await atlasButton(page,'展开图谱').click()
  const stage=dialog.locator('#stage')
  await expect.poll(()=>stage.evaluate(el=>el.getBoundingClientRect().bottom)).toBeLessThan(320)
  await atlasButton(page,'放大').click()
  const art=stage.locator('#art')
  const before=await art.getAttribute('transform')
  await stage.press('ArrowRight')
  await expect(art).not.toHaveAttribute('transform',before)
  await atlasButton(page,'重置缩放').click()
  await expect(art).toHaveAttribute('transform','translate(0 0) scale(1)')
  await expect(page.locator('#term')).toHaveValue('Q55')
  await dialog.locator('[data-mode="p"]').click()
  const project=db.src[db.qs.find(q=>q.i==='Q55').r[0]][1]
  await dialog.locator('#pfind').fill(project)
  await dialog.locator('[data-choose]').filter({hasText:project}).first().click()
  await expect(page.locator('#term')).toHaveValue('Q55')
  await expect(page.locator('#sum')).toHaveText('1')
  expect(new URL(page.url()).searchParams.get('product')).toBe(project)
  await atlasButton(page,'退出全屏').click()
  await page.locator('#term').fill('no-such-problem-987654')
  await expect(page.getByRole('heading',{name:'没有找到匹配的难题'})).toBeVisible()
  await page.getByRole('button',{name:'清除筛选',exact:true}).click()
  await expect(page.locator('#records .qno').first()).toHaveText('Q01')
  const evidence=page.getByRole('button',{name:/查看 Q01 的全部/})
  await evidence.click()
  await expect(page.getByRole('dialog',{name:/Q01 · 问题来源/})).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(evidence).toBeFocused()
})

const githubRepo='https://github.com/aliyun/ai-agent-handbook'
const githubApi='https://api.github.com/repos/aliyun/ai-agent-handbook'
const starsBadge='https://img.shields.io/github/stars/aliyun/ai-agent-handbook?label='

test.beforeEach(async({page})=>{
  // Release checks must not depend on GitHub's anonymous quota or external uptime.
  await page.route(githubApi,route=>route.abort())
  await page.route(starsBadge,route=>route.abort())
})

test('首页 GitHub Star 数随接口更新，深色与窄屏下仍在导航内',async({page},info)=>{
  let count=4584
  await page.route(githubApi,route=>route.fulfill({json:{stargazers_count:count}}))
  await page.setViewportSize({width:1440,height:960})
  await page.goto('./#home')
  const counter=page.locator('#github-stars')
  const link=page.getByRole('link',{name:'GitHub 项目仓库，4,584 个 Star'})
  await expect(counter).toHaveText('4.6K')
  await expect(link).toHaveAttribute('href',githubRepo)
  await page.locator('#theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.screenshot({animations:'disabled',clip:{x:0,y:0,width:1440,height:75},path:info.outputPath('github-stars-dark.png')})
  for(const width of [1231,1101,981,390]){
    await page.setViewportSize({width,height:820})
    await expect(link).toBeInViewport({ratio:1})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  }
  await page.screenshot({clip:{x:0,y:0,width:390,height:66},path:info.outputPath('github-stars-mobile.png')})
  count=730
  await page.reload()
  await expect(counter).toHaveText('730')
  await expect(page.getByRole('link',{name:'GitHub 项目仓库，730 个 Star'})).toBeVisible()
})

test('GitHub 限流时显示备用计数，备用也不可用时保留链接',async({page})=>{
  await page.route(githubApi,route=>route.fulfill({status:403,json:{message:'API rate limit exceeded'}}))
  let body='<svg xmlns="http://www.w3.org/2000/svg"><text>4.6k</text></svg>'
  await page.route(starsBadge,route=>route.fulfill({contentType:'image/svg+xml',body}))
  await page.goto('./')
  const counter=page.locator('#github-stars')
  await expect(counter).toHaveText('4.6K')
  await expect(page.getByRole('link',{name:'GitHub 项目仓库，约 4.6K 个 Star'})).toHaveAttribute('href',githubRepo)
  body='<svg xmlns="http://www.w3.org/2000/svg"><text>unavailable</text></svg>'
  await Promise.all([page.waitForResponse(starsBadge),page.reload()])
  await expect(counter).toBeHidden()
  await expect(page.getByRole('link',{name:'GitHub 项目仓库',exact:true})).toHaveAttribute('href',githubRepo)
})

test('首页导航、深色模式和窄屏视觉检查',async({page},info)=>{
  await page.setViewportSize({width:1440,height:960})
  await page.goto('./')
  await ready(page)
  await page.screenshot({path:info.outputPath('home-desktop.png')})
  await expect(page.locator('#chapters .reading a')).toHaveCount(2)
  await page.getByRole('tab',{name:'构建篇'}).click()
  await expect(page.locator('#chapters .reading a')).toHaveCount(4)
  await expect(page.locator('#case-list a')).toHaveCount(3)
  await expect(page.locator('#labs article')).toHaveCount(db.totals.labs)
  await expect(page.locator('#tools')).toContainText('筹备中')
  await page.locator('#theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.locator('nav').getByRole('link',{name:'工程难题库'}).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await ready(page)
  await page.screenshot({path:info.outputPath('catalog-dark.png')})
  await page.locator('#more').click()
  await page.getByRole('link',{name:'English',exact:true}).click()
  await expect(page.locator('.problem-catalog h1')).toContainText('Engineering Problem Library')
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  const translations=page.locator('.VPNavBarTranslations')
  await translations.locator('button').click()
  await translations.getByRole('link',{name:'简体中文',exact:true}).click()
  await ready(page)

  await page.setViewportSize({width:320,height:740})
  for(const url of ['./','problems/']){
    await page.goto(url)
    await ready(page)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
    await page.locator('#menu').click()
    await page.locator('#nav a').first().focus()
    await page.keyboard.press('Escape')
    await expect(page.locator('#menu')).toBeFocused()
    await expect(page.locator('#menu')).toHaveAttribute('aria-expanded','false')
    await page.screenshot({path:info.outputPath(url==='./'?'home-mobile.png':'catalog-mobile.png')})
  }
})

test.describe('无脚本读取',()=>{
  test.use({javaScriptEnabled:false})
  test('首页导读和题库静态答案都能打开',async({page})=>{
    await page.goto('./')
    const contents=page.locator('#learn').getByRole('link',{name:'全书目录'})
    await expect(contents).toHaveAttribute('href','contents.html')
    await expect(page.locator('#chapters').getByRole('link')).toHaveCount(7)
    await page.getByRole('link',{name:'探索工程难题'}).click()
    await expect(page.locator('a.fallback-answer')).toHaveCount(db.qs.length)
    await page.locator('a.fallback-answer').first().click()
    await expect(page).toHaveURL(/\/problems\/q01-refund-timeout\.html$/)
    await expect(page.locator('.vp-doc h1')).toContainText('退款请求超时')
  })
})
