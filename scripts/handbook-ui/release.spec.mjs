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
  for(const url of ['handbook-guide-tutorials-2026.png','handbook-atlas-2026.webp','handbook-ui/assets/problem-atlas.webp']){
    const response=await request.get(url)
    expect(response.ok()).toBeTruthy()
    expect(response.headers()['content-type']).toMatch(/^image\//)
  }
})

test('旧版地图、目录片段及浏览器返回仍可用',async({page,baseURL})=>{
  await page.setViewportSize({width:1440,height:960})
  await page.goto('en/?page=map&id=Q01&q=refund')
  const englishMap=page.getByRole('dialog',{name:'Engineering Problem Map'})
  await expect(englishMap.locator('#side-title')).toContainText('Q01')
  await expect(englishMap.getByRole('link',{name:'Read full answer'})).toHaveJSProperty('href',new URL('en/problems/q01-refund-timeout.html',baseURL).href)
  await page.keyboard.press('Escape')
  await page.getByRole('link',{name:'简体中文',exact:true}).click()
  const dialog=page.getByRole('dialog',{name:'工程难题分布图'})
  await expect(dialog.locator('#side-title')).toContainText('Q01')
  await expect(page.locator('#term')).toHaveValue('refund')
  await page.reload()
  await expect(dialog.locator('#side-title')).toContainText('Q01')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page).not.toHaveURL(/view=map/)
  await page.goBack()
  await expect(page).toHaveURL(/\/en\/\?page=map/)
  await expect(page.locator('#q-list')).toContainText('Q01')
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

for(const locale of ['', 'en/']){
  test(`${locale || 'zh/'} 首页与章节共用书标和明暗配色`,async({page,request,baseURL})=>{
    const assets=await Promise.all(['favicon.svg','handbook-ui/assets/mark.svg'].map(async path=>{
      const response=await request.get(new URL(path,baseURL).href)
      expect(response.ok()).toBe(true)
      return (await response.text()).trim()
    }))
    expect(assets[0]).toBe(assets[1])
    for(const colorScheme of ['light','dark']){
      await page.emulateMedia({colorScheme})
      await page.goto('./'+locale)
      const colors=await page.evaluate(()=>({
        ink:getComputedStyle(document.querySelector('#home h1')).color,
        bg:getComputedStyle(document.body).backgroundColor,
        accent:getComputedStyle(document.querySelector('#nav a[aria-current]')).color,
      }))
      expect(colors.ink).not.toBe(colors.accent)
      await page.goto(locale+'architecture/chapter-01.html')
      await expect(page.locator('.vp-doc h1').first()).toHaveCSS('color',colors.ink)
      await expect(page.locator('body')).toHaveCSS('background-color',colors.bg)
      await expect(page.locator('.font-controls [aria-pressed="true"]')).toHaveCSS('color',colors.accent)
      await expect(page.locator('.VPSidebarItem.is-active > .item > .link .text').first()).toHaveCSS('color',colors.accent)
    }
  })
}

test('英文题库搜索框在明暗模式下保持边界对比度与焦点提示',async({page})=>{
  const luminance=color=>color.match(/\d+/g).slice(0,3).map(Number).reduce((sum,channel,i)=>{
    const c=channel/255
    return sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
  },0)
  for(const colorScheme of ['light','dark']){
    await page.emulateMedia({colorScheme})
    await page.goto('en/problems/')
    const field=page.locator('.catalog-search')
    const {border,fill,canvas}=await field.evaluate(element=>({
      border:getComputedStyle(element).borderTopColor,
      fill:getComputedStyle(element).backgroundColor,
      canvas:getComputedStyle(document.body).backgroundColor,
    }))
    for(const adjacent of [fill,canvas]){
      const [low,high]=[luminance(border),luminance(adjacent)].sort((a,b)=>a-b)
      expect((high+.05)/(low+.05),colorScheme).toBeGreaterThanOrEqual(3)
    }
    const search=field.getByRole('searchbox')
    await expect(search).toBeEnabled()
    await search.focus()
    await expect(search).toBeFocused()
    const accent=await field.locator('svg').evaluate(element=>getComputedStyle(element).color)
    expect(accent).not.toBe(border)
    await expect(field).toHaveCSS('border-top-color',accent)
  }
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
  const language=page.getByRole('link',{name:'English',exact:true})
  for(const width of [1231,1141,1101,981,431,387,390,375,360,320]){
    await page.setViewportSize({width,height:820})
    await expect(link).toBeInViewport({ratio:1})
    await expect(language).toBeInViewport({ratio:1})
    expect((await language.boundingBox()).x).toBeLessThan((await page.locator('#theme').boundingBox()).x)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  }
  await page.screenshot({clip:{x:0,y:0,width:320,height:66},path:info.outputPath('github-stars-mobile.png')})
  count=730
  await page.reload()
  await expect(counter).toHaveText('730')
  await expect(page.getByRole('link',{name:'GitHub 项目仓库，730 个 Star'})).toBeVisible()
})

const sampleSlug=db.qs.find(q=>q.i==='Q01').slug
const starRoutes={
  '中英文首页和难题库':['./','en/','problems/','en/problems/'],
  '中英文阅读页及企业实践':['contents.html','en/contents.html','problems/'+sampleSlug+'.html','en/problems/'+sampleSlug+'.html','architecture/chapter-01.html','cases/chapter-25/agentmate-managed.html'],
  '实验和游戏':['challenges/','challenges/01-refund-timeout/','games/','games/?lang=en','games/legacy-map.html'],
}
for(const [group,routes] of Object.entries(starRoutes)){
  test(group+'统一显示 GitHub Star 数',async({page})=>{
    let hits=0
    await page.route(githubApi,route=>{
      hits++
      return route.fulfill({json:{stargazers_count:4646}})
    })
    await page.setViewportSize({width:390,height:844})
    for(const path of routes){
      const before=hits
      await page.goto(path,{waitUntil:'domcontentloaded'})
      const name=path.startsWith('en/')||path.endsWith('?lang=en')?'GitHub repository, 4,646 stars':'GitHub 项目仓库，4,646 个 Star'
      const link=page.getByRole('link',{name,exact:true})
      await expect(link,path).toHaveAttribute('href',githubRepo)
      await expect(link,path).toHaveAttribute('target','_blank')
      await expect(link,path).toBeInViewport({ratio:1})
      await expect(link.locator('.hb-count'),path).toHaveText('4.6K')
      expect(hits-before,path).toBe(1)
      if(path==='en/problems/'){
        await page.setViewportSize({width:320,height:740})
        await expect(page.locator('.VPNavBarHamburger')).toBeInViewport({ratio:1})
        await expect(link).toBeInViewport({ratio:1})
      }
    }
  })
}

test('数量在前台刷新，后台暂停，回到过期的页面立即刷新',async({page})=>{
  await page.clock.install()
  let hits=0
  await page.route(githubApi,route=>route.fulfill({json:{stargazers_count:[4599,4651,4999][hits++]}}))
  await page.goto('problems/')
  const counter=page.locator('#github-stars')
  await expect(counter).toHaveText('4.6K')
  await page.clock.fastForward(120000)
  await expect(counter).toHaveText('4.7K')
  const hide=value=>page.evaluate(hidden=>{
    Object.defineProperty(document,'hidden',{value:hidden,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
  },value)
  await hide(true)
  await page.clock.fastForward(240000)
  expect(hits).toBe(2)
  await hide(false)
  await expect(counter).toHaveText('5.0K')
  expect(hits).toBe(3)
})

test('阅读页切章不重复请求，404 保留原入口且不请求计数',async({page})=>{
  let hits=0
  await page.route(githubApi,route=>{
    hits++
    return route.fulfill({json:{stargazers_count:4646}})
  })
  await page.setViewportSize({width:1440,height:900})
  await page.goto('404.html')
  await expect(page.getByRole('link',{name:'GitHub 仓库',exact:true})).toHaveAttribute('href',githubRepo)
  await expect(page.locator('#github-stars')).toHaveCount(0)
  expect(hits).toBe(0)
  await page.goto('architecture/chapter-01.html')
  const count=page.locator('#github-stars')
  await expect(count).toHaveText('4.6K')
  await page.locator('.VPDocFooter a.next').click()
  await expect(page).toHaveURL(/architecture\/chapter-02\.html$/)
  await expect(count).toHaveText('4.6K')
  expect(hits).toBe(1)
})

test('GitHub 限流时显示备用计数，刷新失败保留读数，首次失败保留链接',async({page})=>{
  await page.clock.install()
  await page.route(githubApi,route=>route.fulfill({status:403,json:{message:'API rate limit exceeded'}}))
  let body='<svg xmlns="http://www.w3.org/2000/svg"><text>4.6k</text></svg>'
  await page.route(starsBadge,route=>route.fulfill({contentType:'image/svg+xml',body}))
  await page.goto('./')
  const counter=page.locator('#github-stars')
  await expect(counter).toHaveText('4.6K')
  await expect(page.getByRole('link',{name:'GitHub 项目仓库，约 4.6K 个 Star'})).toHaveAttribute('href',githubRepo)
  body='<svg xmlns="http://www.w3.org/2000/svg"><text>unavailable</text></svg>'
  await Promise.all([page.waitForResponse(starsBadge),page.clock.fastForward(120000)])
  await expect(counter).toHaveText('4.6K')
  await Promise.all([page.waitForResponse(starsBadge),page.reload()])
  await expect(counter).toBeHidden()
  await expect(page.getByRole('link',{name:'GitHub 项目仓库',exact:true})).toHaveAttribute('href',githubRepo)
})

test('首页导航、深色模式和窄屏视觉检查',async({page},info)=>{
  await page.setViewportSize({width:1440,height:960})
  await page.goto('./')
  await ready(page)
  await page.screenshot({path:info.outputPath('home-desktop.png')})
  await expect(page.locator('#home .intro p')).toHaveText('既有教程，可用于体系化的学习；也有实践，汇集企业生产中的常见难题。每周更新，不断更。')
  await expect(page.locator('#learn .sub')).toHaveText('围绕 Agent 的全生命周期展开，持续更新最新实践。')
  await expect(page.locator('#problems .sub')).toHaveText(`每周收录最新的实践难题，覆盖 ${db.totals.domains} 个工程领域。`)
  await expect(page.locator('#labs .sub')).toHaveText('遇到这些真实的问题，该如何解决？')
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
  await page.goto('./')
  await page.locator('#more').click()
  const more=page.locator('#more-list').getByRole('link')
  await expect(more).toHaveText(['游戏','关于本项目'])
  await expect(more.nth(0)).toHaveJSProperty('href',new URL('games/',page.url()).href)
  await expect(more.nth(1)).toHaveJSProperty('href',new URL('about.html',page.url()).href)
  await page.locator('#more').click()
  await page.getByRole('link',{name:'English',exact:true}).click()
  await expect(page).toHaveURL(/\/en\/$/)
  await expect(page.getByRole('heading',{level:2,name:'Build agents you can rely on.'})).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await expect(page.getByRole('link',{name:'简体中文',exact:true})).toBeVisible()
  await page.getByRole('link',{name:'简体中文',exact:true}).click()
  await ready(page)

  await page.setViewportSize({width:320,height:740})
  for(const url of ['./','problems/']){
    await page.goto(url)
    await ready(page)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
    if(url==='./')await expect(page.getByRole('link',{name:'English',exact:true})).toBeInViewport({ratio:1})
    await page.locator('#menu').click()
    await page.locator('#nav a').first().focus()
    await page.keyboard.press('Escape')
    await expect(page.locator('#menu')).toBeFocused()
    await expect(page.locator('#menu')).toHaveAttribute('aria-expanded','false')
    await page.screenshot({path:info.outputPath(url==='./'?'home-mobile.png':'catalog-mobile.png')})
  }
})

test('双语首页共用结构，英文入口与题库筛选保持本地化',async({page,baseURL},info)=>{
  await page.route(githubApi,route=>route.fulfill({json:{stargazers_count:4584}}))
  await page.setViewportSize({width:1440,height:960})
  await page.goto('./')
  const sectionIDs=()=>page.locator('main > section[id], main > .tint > section[id]').evaluateAll(els=>els.map(el=>el.id))
  const sections=await sectionIDs()
  expect(sections).toContain('problems')
  const game=page.locator('#labs .game').getByRole('link')
  await expect(game).toHaveText('进入《智能体进化探险游戏》')
  await expect(game).toHaveJSProperty('href',new URL('games/',baseURL).href)
  await page.getByRole('link',{name:'English',exact:true}).click()
  await expect(page.locator('html')).toHaveAttribute('lang','en')
  await expect(game).toHaveText('Play Agent Evolution Adventure')
  await expect(game).toHaveJSProperty('href',new URL('games/?lang=en',baseURL).href)
  await expect(atlasButton(page,'Expand map')).toBeVisible()
  expect(await sectionIDs()).toEqual(sections)
  await expect(page.locator('#home .node')).toHaveCount(4)
  await expect(page.locator('#chapters .reading a').first()).toHaveJSProperty('href',new URL('en/architecture/chapter-01.html',baseURL).href)
  await expect(page.locator('#case-list a').first()).toHaveJSProperty('href',new URL('en/cases/chapter-27/geely.html',baseURL).href)
  await expect(page.locator('#labs .exp a').first()).toHaveJSProperty('href',new URL('challenges/01-refund-timeout/',baseURL).href)
  const lang=page.getByRole('link',{name:'简体中文',exact:true})
  const github=page.getByRole('link',{name:'GitHub repository, 4,584 stars'})
  for(const width of [1440,1381,1281,1231,1101,1091,1040,981,980,431,390,320]){
    await page.setViewportSize({width,height:900})
    await expect(lang,`Language switch at ${width}px`).toBeInViewport({ratio:1})
    expect((await lang.boundingBox()).x).toBeLessThan((await page.locator('#theme').boundingBox()).x)
    await expect(github,`GitHub stars at ${width}px`).toBeInViewport({ratio:1})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`No overflow at ${width}px`).toBe(true)
  }
  await page.setViewportSize({width:390,height:844})
  await page.locator('#theme').click()
  await page.screenshot({animations:'disabled',path:info.outputPath('unified-home-en-mobile-dark.png')})
  await page.setViewportSize({width:1440,height:960})
  await page.locator('#theme').click()
  await page.screenshot({animations:'disabled',path:info.outputPath('unified-home-en-desktop.png')})
  await page.locator('#more').click()
  const more=page.locator('#more-list').getByRole('link')
  await expect(more).toHaveText(['Games','About the Project'])
  await expect(more.first()).toHaveJSProperty('href',new URL('games/?lang=en',baseURL).href)
  await expect(more.last()).toHaveJSProperty('href',new URL('en/about.html',baseURL).href)
  await page.getByRole('button',{name:'Search',exact:true}).click()
  await page.getByRole('searchbox',{name:'Search handbook content'}).fill('refund')
  await expect(page.locator('#matches .match').filter({hasText:'Q01'})).toHaveJSProperty('href',new URL('en/problems/q01-refund-timeout.html',baseURL).href)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog',{name:'Search',exact:true})).not.toBeVisible()
  const domain=db.groups.find(group=>group[0]===topic)[1]
  await atlasButton(page,domain).press('Enter')
  await expect(page.locator('#q-title')).toHaveText(`${domain} · ${num} problems`)
  await expect(page.locator('#q-list')).not.toContainText(/[\p{Script=Han}]/u)
  await page.locator('#problems .heading a').click()
  await expect(page).toHaveURL(/\/en\/problems\/\?domain=/)
  await expect(page.locator('.catalog-selection')).toContainText(domain)
  await page.goto('en/')
  const check=db.mechanisms.find(m=>m.n[0]==='回执核对')
  await atlasButton(page,check.n[1]).press('Enter')
  await expect(page.locator('#q-title')).toContainText(check.n[1])
  await page.locator('#problems .heading a').click()
  await expect(page).toHaveURL(/\/en\/problems\/\?check=\d+/)
  await expect(page.locator('.catalog-selection')).toContainText(check.n[1])
  const results=page.locator('.catalog-heading').getByRole('status')
  await expect(results).toHaveText(`${check.ids.length} problems`)
  await page.getByRole('button',{name:'Clear filters',exact:true}).click()
  await expect(page).not.toHaveURL(/[?&]check=/)
  await expect(page.locator('.catalog-selection')).toHaveCount(0)
  await expect(results).toHaveText(`${db.qs.length} problems`)
  await page.locator('.VPNavBarTitle a').click()
  await expect(page).toHaveURL(/\/en\/$/)
  await expect(atlasButton(page,'Expand map')).toBeVisible()
})

test.describe('无脚本读取',()=>{
  test.use({javaScriptEnabled:false})
  test('首页导读和题库静态答案都能打开',async({page})=>{
    await page.goto('./')
    await expect(page.getByRole('link',{name:'English',exact:true})).toHaveAttribute('href','en/')
    await expect(page.locator('#coverage')).not.toBeEmpty()
    const contents=page.locator('#learn').getByRole('link',{name:'全书目录'})
    await expect(contents).toHaveAttribute('href','contents.html')
    await expect(page.locator('#chapters').getByRole('link')).toHaveCount(7)
    await page.getByRole('link',{name:'探索工程难题'}).click()
    await expect(page.locator('a.fallback-answer')).toHaveCount(db.qs.length)
    await page.locator('a.fallback-answer').first().click()
    await expect(page).toHaveURL(/\/problems\/q01-refund-timeout\.html$/)
    await expect(page.locator('.vp-doc h1')).toContainText('退款请求超时')
  })
  test('英文首页可在无脚本时切换语言并打开英文阅读页',async({page})=>{
    await page.goto('./')
    await page.getByRole('link',{name:'English',exact:true}).click()
    await expect(page.locator('html')).toHaveAttribute('lang','en')
    await expect(page.getByRole('link',{name:'简体中文',exact:true})).toHaveAttribute('href','../')
    await expect(page.locator('#chapters').getByRole('link')).toHaveCount(7)
    await expect(page.locator('#learn').getByRole('link',{name:'Contents',exact:true})).toHaveAttribute('href','../en/contents.html')
    await page.locator('#chapters').getByRole('link').first().click()
    await expect(page).toHaveURL(/\/en\/architecture\/$/)
    await expect(page.locator('.vp-doc h1')).toBeVisible()
  })
})
