# 阅读站维护与发布

本项目使用 VitePress 1.6 构建中英文静态阅读站。中文章节 Markdown 和图片继续在原位置维护；英文页位于 `en/`，复用已核验的 2026-12-10 全书 PDF 译文快照，不会随中文改稿自动重新翻译。

## 本地运行

需要 Node.js 22（可运行 `nvm use` 切换）。在仓库根目录执行：

```sh
npm ci
npm run dev
```

打开终端显示的地址，默认访问路径为 `/ai-agent-handbook/`。编辑原有章节 Markdown 后，浏览器自动更新。

检查并预览发布产物：

```sh
npm run check
npm run build
npm run check:build
npx playwright install chromium
npm test
npm run test:release
npm run preview
```

`check` 检查章节覆盖、地址唯一性、正文链接和图片；`check:build` 检查生成站点的每个页面、站内链接、锚点和资源。`npm test` 在原始 VitePress 构建上运行浏览器回归；`test:release` 组装中文版首页和难题目录，再对实际上传的文件做静态和浏览器检查。在 GitHub Actions 中，现有的 `npm test` 成功后会自动执行这三步，任一步失败都不会上传站点。本地单独运行 `npm test` 不会改写站点产物；组装后若要重跑原版测试，先执行 `npm run build`。输出目录是 `.vitepress/dist/`。新版入口的模板和交互代码在 `scripts/handbook-ui/site/`，发布时从正式题库生成数据，不使用预览数据快照作为题库来源。

## GitHub Pages 首次启用

1. 在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。这一步需要有权修改仓库设置的维护者操作。
2. 将网站分支合入 `main`。
3. 在 Actions 中查看 **Build and publish reading site**。检查和浏览器测试通过后，会自动部署。
4. 访问 <https://aliyun.github.io/ai-agent-handbook/>。

后续推送到 `main` 自动更新网站。Pull Request 只执行构建和测试；在其他分支手动运行也只执行验证。`github-pages` 环境如配置了审批规则，发布会等待该环境的审批。

工作流使用 GitHub 官方 Pages artifact 与部署 Action，不需要 `gh-pages` 分支或个人访问令牌。

## 内容与导航

- `00-preface/`、`01-architecture/` 至 `07-conclusion/` 和根目录调研报告：现有正文，继续在原文件编辑。
- `assets/`：现有插图。继续使用 Markdown 相对路径，构建时自动复制并生成资源地址。
- `.vitepress/book.mjs`：全书顺序、篇章、稳定网址与案例对应关系。普通章节标题直接读取正文；新增章节或案例时在这里登记，`npm run check` 会阻止遗漏正文。
- `website/`：网站首页、全书目录、阅读指南和案例分组页。
- `.vitepress/theme/`：阅读界面。章节不依赖自定义组件，仍可直接在 GitHub 阅读。
- `README.md`、`README_EN.md`：分别作为中英文关于本书页面。
- `en/`：英文首页、目录、阅读指南及全部 96 个阅读正文页；加上关于本书，共覆盖英文 PDF 的 97 个阅读条目。
- `en/book.json`：固定公开内容快照、对应中文路由、英文标题、小节目录和图片哈希。英文译文更新时需要同步这些信息，并重新核验正文、数值和图中文字。
- `public/en-assets/`：英文压缩插图和 33 张英文 Mermaid 图。产品截图补充英文标注，保留原图尺寸、图表结构和业务数值；过密标签使用英文标记与同页图例。少量无法逐字辨认的装饰性界面微文案使用明确注明的描述性英文标签，不补造业务事实。英文动图使用完整静态画面，中文原图和动图不改。
- `en/figure-review.json`：全部英文插图的语言审核记录，绑定当前图片哈希；图片改变后需要重新 OCR、核查误报和可读性，再同步审核记录。

英文回归测试会检查全部正文、代码示例、可见属性、矢量图文字及小节目录的漏译和 Markdown 残留，并对照首版英文站检查代码数值与换行。中文 `id/href` 锚点保留用于双语定位；说明英文命名优势时使用的一个中文文件名反例保留并附英文释义，不列为漏译。阅读站校正不会自动改写已发布的 PDF 附件。

中文首页为 `/`，英文首页为 `/en/`；章节使用同构网址，例如 `/architecture/chapter-01.html` 与 `/en/architecture/chapter-01.html`。导航语言菜单使用 VitePress locales，保留当前页面和小节定位。中英文搜索、目录、阅读设置与阅读进度分别显示对应语言。英文快照可先保持固定，中文原文可以继续迭代。

中文文件名映射为稳定地址，例如第 3 章为 `/build/chapter-03.html`。修改标题时保持公开地址不变。相对章节链接和目录链接由 Markdown 插件转换；正文中的 `{{input}}` 等模板示例会按字面显示。Mermaid 图在进入视野时加载，源码始终可展开查看。

阅读位置和字号只保存在读者自己的浏览器，无需登录。搜索索引随站点构建，不依赖外部搜索服务。章节按打开时加载，关闭目录链接的自动预取；Mermaid 使用 Dagre 布局，避免首次阅读额外下载大型 ELK 模块。打印功能导出当前章节；全书 PDF/EPUB 不在当前构建范围内。

## 难题库分布图与每周更新

中文 `/problems/` 启用分布图；英文 `/en/problems/` 保留原目录。两者复用 `ProblemCatalog.vue`。分布图在中文页面按需加载，浏览器根据正式题库绘制等高线、题目、排查要点和连线。发布仍由现有 Pages 工作流负责，无须定时任务、外部模型或密钥。

1. 每周按现有规范维护 `problems/catalog.json` 的 `asOf`、`questions`、`topics` 和 `sources`，同步 `problems/catalog-en.json`、`problems/answers.mjs`、中英文解答及对应回归用例。新增独立题使用唯一题号，合并后的旧题号放在 `alias`。英文题名取自英文解答一级标题。
2. 领域归属由 `topic` 决定，引用关系由 `refs[].key` 决定，项目归属取自对应来源。共享来源或排查要点时，详情面板列出相关题目。新题自动分配坐标，新增领域采用网格布局。图内计数随目录更新。来源目录随引用更新；初始调研只展示仓库级汇总，不把未被题库引用的逐条抽样记录纳入站点。
3. 查看 `npm run check` 输出中的 `Review suggested checks`。新题按双语题名、`terms`、`first` 和 `test` 匹配 `.vitepress/theme/atlas/model.mjs` 中的规则，自动连线显示为虚线。未命中时保留题目、领域和来源，在详情中提示待复核。已有编辑归纳保存在 `.vitepress/theme/atlas/checks.json`，只对当前独立题生效。
4. 需要人工确认或纠正时，在中文目录的题目对象内加 `"atlasChecks": ["receipt", "idempotency"]`。两种语言共用这组键，按此字段、既有编辑归纳、关键词匹配的顺序取值。显式空数组表示已确认无适用要点。键名见 `checks.json` 的 `key`，未知或重复的键会使检查失败。新增排查要点时同步维护中英文名、说明、短标签、布局锚点和匹配规则。
5. 执行 `npm run check`、`npm run build`、`npm run check:build`、`npm test`。单独核对图谱可运行 `node --test scripts/problem-atlas.test.mjs`，构建后可运行 `npx playwright test tests/atlas.spec.ts`。图谱测试会在内存中增删模拟题并核对关联结果，不修改正式题库。

## 自定义域名或仓库名

默认 `SITE_BASE=/ai-agent-handbook/`。若部署在独立域名根目录，构建时设置：

```sh
SITE_BASE=/ SITE_URL=https://book.example.com/ npm run build
SITE_BASE=/ npm run check:build
SITE_BASE=/ npm run preview
```

同时在工作流的 build job 中设置这两个环境变量；如运行浏览器测试，`SITE_BASE` 也要传入 `npm test`。`SITE_URL` 用于 sitemap，应包含最终部署子路径。为 GitHub Pages 自定义域名时，还需完成仓库域名设置与 DNS 配置。

框架升级优先跟随稳定版。依赖使用公共 npm 源与锁文件，CI 使用 `npm ci` 以保持构建可复现。VitePress 1.6 的上游依赖仍是 Vite 5，`package.json` 显式覆盖为 Vite 6.4.4，并将 esbuild、KaTeX 固定到安全修复版本。本项目通过构建、开发预览和浏览器测试验证这个组合；升级 VitePress 或 Mermaid 时应重新检查这些覆盖配置，并重新执行验证。

发布流程参考 [VitePress 部署文档](https://vitepress.dev/guide/deploy#github-pages) 与 [GitHub Pages 自定义工作流文档](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。
