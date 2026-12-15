# RSI 时代下 Agent 架构选型与调优的思考、经验、方法论

<!-- 原文正文开始 -->

<p>时间过得真快啊，转眼已经来到了 2026 年的最后一个月，今年真的是<strong>开了加速键</strong>的一年，也是各类 <strong>AI 技术</strong>和 <strong>Agent 应用爆发</strong>的一年。</p>

<p>时至今日，Agent 的各类基础设施和技术组件已经比较丰富了，而且技术范式也在日渐成熟，LangChain 的一篇文章《The Anatomy of an Agent Harness》[1]里概括成了一个公式，叫“<strong>Agent = Model + Harness</strong>”。这里的 Harness 就包括了 Prompt、Skill、Tool、沙箱（Sandbox）、文件系统（File System）、Sub-Agent等等。即使是<strong>同一个模型，换一种 Harness 的组合方式，效果就很可能完全不一样</strong>。</p>

<p>他们在《Improving Deep Agents with Harness Engineering》[2]这篇文章里做过一次对比：把模型始终固定为 GPT-5.2-Codex，但是调整了提示词、工具、中间件和推理预算后，在 Terminal-Bench 2.0 上的得分就从 52.8% 提到了 66.5%，直接<strong>提高了 13.7 个百分点</strong>。这说明<strong>对 Agent Harness 的优化 ROI 还是很高的</strong>。</p>

<p>然而，也正是因为 Agent Harness 中的组件太多，所以变量也太多，优化空间虽然大，但同样地，也<strong>把 Agent 效果调优的复杂度也大大增加了</strong>。想要从这些错综复杂的排列组合中找到影响效果的<strong>关键因素</strong>，并且把它调整成一个更好的排列组合，确实是一件比较难的事，甚至还很容易出现<strong>越优化效果越差</strong>的情况。</p>

<p>因此，在2026年最后一个月的这个时间节点，再次<strong>总结一下现阶段 Agent 调优的方法论、思考以及踩坑经验</strong>。</p>

## 都RSI时代了，还需要学习调优方法论吗？

<p>看到这里，肯定会有人说：“都 RSI 时代了，还需要学什么调优？”、“直接让 AI 一把梭”、“AI时代，只要你学得够慢，你就不用学了”等等。我知道你很急，但你先别急，听我给你细细讲来。</p>

<p>前两年的时候，Agent的技术范式相对来讲还比较简单，基本上就是<strong>大模型的 Prompt + 工具调用</strong>。无非工具调用的方式有 API、MCP，或者有一些是 Workflow 等等。但现在呢，除了这些基本的调用方式之外，还多了非常多的概念，比如说 <strong>Skill、Memory、Context、SubAgent、Knowledge、LLM-Wiki </strong>等等，还包括一些 <strong>Sandbox </strong>沙箱环境、文件系统。工具的类型也从原来的 API、MCP，到 Skill 里的脚本、CLI 等等，让大家有点挑花了眼。</p>

<p>在这种状态之下，在用 Agent 的过程中就很自然而然的出现一个问题：<strong>搞不清哪些内容更适合放在什么地方，也就是技术选型成了一个痛点</strong>，而且选择了错误的技术选型，就很容易陷入<strong>调不到最优解</strong>的状态。也就是说，这些技术本身是没问题的，内容本身也是没问题的，但是<strong>放错了位置、出现了“错配”</strong>，就可能导致 Agent 效果并没有那么出彩。也有的同学，可能花了很大的精力去做了一些技术方案，但效果并不是很好，这也并不是说没有真正下功夫去做，也不一定是写的经验、流程有问题，而是<strong>可能努力错了方向，没有抓到重点上去</strong>。</p>

<p>讲到开头那个问题，既然人工调优调不上去，那就用 <strong>RSI 自进化</strong>啊，“让 AI 优化 AI”。但是呢，根据我的观察，大多数使用 “AI 优化 AI ”，都是快速的构建了一批 <strong>60 分的、可以跑通的、看起来像那么回事</strong>的 Agent，然后很快就优化不上去了，然后出现“<strong>一顿优化猛如虎，最后效果原地杵</strong>”的情况。这是为啥呢？</p>

![原文配图 1](../../assets/imgs/rsi/architecture-tuning-01.png)

<p>这是因为基于 LLM 的这种 <strong>RSI 自进化</strong>跟<strong>模型训练</strong>其实还有点<strong>本质差异</strong>。模型训练是通过梯度下降的方式去调优的，它先把所有的文本都转成了可计算的向量，然后在向量空间去寻找最优值。它是可计算、可导的，所以模型训练能够相对精确地去调整参数里面的权重，来实现一个相对可控的收敛优化。但是现在的 RSI 或者自进化，都是围绕着文本空间去进行优化。<strong>文本就是字符串，是不可计算的</strong>，完全是靠大模型类似于<strong>“抽卡”</strong>的方式，不停地去产出各种各样的“变种”，然后从中找到哪些可能更好的版本，这就是纯抽“盲盒”了，而且还挺大概率抽出不好的版本。所以，完全交给 AI 自己去抽卡肯定就“<strong>不现实”</strong>了。</p>

<p>因此，要想做好 RSI，除了要能够拿到 Agent 运行过程的 Trace[16]，从中去挖掘到一些可优化、迭代的点，以及设计一套好的 RSI 自进化框架之外，非常重要的一点是：<strong>AI 需要知道在什么场景下应该如何去优化</strong>，也就是 AI 缺少一些“最佳实践”。其实怎么去写提示词、怎么去写一个Skill、怎么去构建一个 Workflow，这对模型来说都是不难的，并且是轻而易举的。但问题是，<strong>怎么调出一个“好的提示词”或者生成的 Skill 效果好，以及“哪些内容”应该放在“什么地方”里，这一点模型是缺少最佳实践的</strong>，或者说相关最佳实践的数据还并没有回流训练到模型里面去。所以，模型就开始随机优化，这里加一点，哪里改一点，最后改的 Agent 面目全非、内容抽象，效果也没提上去。</p>

<p>因此，即使要用 RSI 自进化，让 AI 辅助人来调优 Agent，<strong>依然需要我们给它提供一些最佳实践的视角</strong>，让模型能够学会这些最佳实践，才能从某种意义上探索出一个更好的优化方向来。当然，这依然避免不了大模型“抽卡”的本质，但是至少可以有方向的“抽卡”，<strong>提升“抽出好卡”的概率</strong>。</p>

<p>所以呢，我正好趁这个时间点总结一下，<strong>我会结合我自己的一些踩坑经验，以及业界的一些优质文章和论文</strong>，来给大家解读一下：这些 Agent 技术范式究竟适合什么场景？哪一类内容最适合哪个技术选型，才能让 Agent 调出尽量好的效果？</p>

<p>当然，这里先提前叠个甲声明一下：<strong>这篇文章只是基于我个人的经验、相关技术论文、博客文章总结出来的经验之作，比较主观，非权威指南</strong>。而且，Agent 的效果本身也跟各种场景、业务的需求有关，所以大家可以参考我的文章，同时还是要具体情况具体分析，结合你自身的场景情况去进行效果调优。我这边只是给出一些建议，或者踩坑之后的一些思考。</p>

## Prompt、Skill、Knowledge、Memory：提示词怎么放？

<p>首先，第一部分，我想讲的还是大厦的根基 —— “<strong>提示词”的问题</strong>。</p>

<p>在现在的Agent架构下，提示词有挺多地方可以放的。一个就是 LLM 的 Prompt 字段本身，还分为<strong>System Prompt 和 User Prompt</strong>。然后，还有一个非常重要的组件就是 <strong>Skill</strong>。这个 Skill 本身其实是一个<strong>文本文件 + Script文件 的结合体</strong>，但是它的文本部分本质上就是一种 Prompt 的形式，只不过我们不一定把它都写在 System Prompt 里面，而是写在一个 Skill 里面做“渐进式加载”。除此之外，我们还有一些地方可以去写 Prompt，比如写在像 LLM-Wiki 这样的<strong>知识库</strong>，或者 <strong>Memory </strong>里面。</p>

<p>所以总结下来，现在的Prompt大概有四个存放位置：<strong>Prompt、Skill 的文本部分，以及 Memory、Knowledge Base</strong>。那么这四个部分分别应该去存放或者组织什么内容呢？我们一起看一下。</p>

### Prompt：分层组装与 KV Cache 优化策略

<p>Prompt 里面最重要的部分就是 <strong>System Prompt</strong>。</p>

<p>我之前深度解析过 Codex、Claude Code、OpenClaw 和 Hermes Agent 这四个非常优秀的 Harness，每个我都写过文章来介绍过它们，而且大部分我也都把它们的 System Prompt 贴出来了，大家可以去翻翻我之前的文章看看，这里篇幅有限我就不再贴一遍了。同时，在 OpenAI 的文章《Unrolling the Codex Agent Loop》[3]里，Codex 第一次发给LLM的内容也拆开给大家看了：在加入用户当轮提问之前，Codex就已经准备好了“<strong>沙箱权限、项目约定、可用Skill的简介和使用方法</strong>”，还有当前“<strong>工作目录和Shell</strong>”。这些信息是分层组装进去的。同样的，NVIDIA文章《Mastering Agentic Techniques: AI Agent Customization》[4]里，把System Prompt的职责概括成四项：“<strong>角色、可用工具、输出格式和行为约束</strong>”。</p>

![原文配图 2](../../assets/imgs/rsi/architecture-tuning-02.png)

<p>那么，结合这些高质量 Harness 的提示词设计来看，System Prompt 里面主要写什么呢？</p>

<ul>
<li><strong>身份人设</strong>：Agent 总体定位是什么身份、要做什么事、核心任务或目标是什么，这个必须设定好。</li>
<li><strong>基础行为与任务要求</strong>：主要是做哪些事，这里需要定义一些抽象的、High Level 的概念，不应该是非常具体做的操作。比如，如果是 Coding Agent，那么这里就要明确要做的核心事项：就是写代码、完成用户需求等宏观层面的要求。</li>
<li><strong>约束条件与权限边界</strong>：不可以做哪些事、不可以访问哪些东西，也必须要明确约束出来，相当于禁止条件。</li>
<li><strong>工作模式</strong>：可以使用的组件，比如，是否可以使用 Skill、是否可以使用 Sub-Agent、是否可以使用 Workflow，这些系统级调用的组件要提前明确写进去，让模型知道有哪些组件可用，而不是直接在后面的 Runtime 里直接塞给它，它就知道用。你还要写清楚什么情况下调 Skill、什么情况下触发 Sub-Agent 等等，也同样需要一个 High Level 的描述。</li>
<li><strong>Skill 的使用方法</strong>：Agent默认情况下，其实是没有Skill的，默认就只调工具，Skill本质也是通过工具读取实现的。所以，你要写清楚 Skill 的目录在哪、读取逻辑是怎样的、Available Skill 有哪些。<strong>如果场景固定，Skill 比较有限，那可以把 Available Skill 固定写死在 System Prompt 里</strong>；如果 Skill 很多并且需要检索召回，那这里就要做成动态槽位，根据具体应用情况来填槽。但这里需要注意的是，<strong>为了保证 Prefix KV Cache 不失效，Available Skill 最好仅加载初始化时所需的那些 Skill 到System Prompt 里，而后续新增的需要放在 User Prompt 里</strong>。</li>
<li><strong>Memory 的读取逻辑</strong>：如果开启 Memory，就要告诉模型记忆读取的逻辑：什么情况读、在哪里读、是主动调用 Memory 工具读，还是等待 Memory 模块自动注入、用什么标识表明它是 Memory，比如是否需要加标签或特殊 Token。</li>
<li><strong>内置工具与环境信息</strong>：如果有重要的内置工具定义，也可以在里面描述（当然如果能写在 Tool 字段里也可以不在 System Prompt 描述）。还有环境信息，如 Workspace、Git 仓库版本、提交情况、操作系统版本等也可以写入。</li>
<li><strong>安全与Guardrail</strong>：要求模型的安全边界、哪些事不该做、哪些要被拦截，可以提前描述。虽然在很多 Harness 中 Guardrail 更多是额外的门禁模块，但在 System Prompt 约束一下也是可以降低安全风险的。<br></li>
</ul>

<p><strong>User Prompt</strong> 就相对简单多了。主要还是当前的<strong>用户问句、需求</strong>。同时，也可以把一些要<strong>更新的信息</strong>注入进去，比如根据用户的对话发展情况，需要新增一批 Available Skill、工具要求、环境变化信息，根据场景往后面 Append 就可以了。以前的时候，我们经常会在 System Prompt 里动态修改内容，但现在为了追求速度和效果，<strong>在需要提高 KV Cache 缓存命中率的大背景下，一般不应该再去动 System Prompt，所有需要追加的信息都往User Prompt 里加</strong>。OpenAI 在今年 7 月的一篇文章《How GPT-5.6 Fuses Frontier Intelligence with Frontier Efficiency》[5]里专门讲了怎么去保住 KV Cache 前缀缓存：<strong>新消息、工具结果、环境变化都追加到末尾</strong>。缓存看的是前面那段内容能不能精确匹配，追加在后面的工具结果仍然可以保留自己的消息角色。</p>

### Skill 中的 Prompt：可复用流程的标准化封装

<p>下一部分，再谈谈 <strong>Skill</strong>。Skill里面的文本部分，本质也是一种Prompt。那这一部分是用来写什么呢？</p>

<p>主要还是要写<strong>某一类问题的处理方法</strong>，而且这一类处理方法<strong>一定是可复用的</strong>。如果某个处理方法只在单轮生效，完全可以就在 User Prompt 里直接写。但如果是一个可以长期复用的逻辑，比如，<strong>企业里某个领域的固定处理流程</strong>，并且经常被 Agent 复用，就可以通过 Skill 的方式去写。</p>

<p>在Skill里面，你可以写清楚：<strong>处理某件事的逻辑步骤（第1、2、3步...）、需要调用的工具列表、注意事项以及领域定义</strong>。这些都是高度被复用的内容，写完以后很长一段时间都会经常用到，那么就可以把它沉淀成一个 Skill。</p>

![原文配图 3](../../assets/imgs/rsi/architecture-tuning-03.png)

<p>Anthropic 在《Skills Explained: How Skills Compares to Prompts, Projects, MCP, and Subagents》[6]里举了两个很容易区分的例子：临时让 Claude 总结一篇文章，直接在对话中提要求就行；但要是公司每次写文档、做 PPT 都得用同一套品牌色、字体和版式，就可以把这套规范做成一个 Skill。</p>

<p>另外还有一点需要注意：<strong>Skill的更新频率可以不那么高</strong>。因为它经常被<strong>复用</strong>，所以尽量不要太频繁的更新，<strong>你的流程在设计上就应该尽可能保持相对固定</strong>。</p>

### 知识、Memory 与 Skill：按更新频率分层管理

<p>那么，如果你有一些信息，要经常更新，该怎么处理？放在哪里合适呢？这里主要涉及两类高频变化的内容：<strong>知识</strong>和 <strong>Memory</strong>。</p>

<p>知识，通俗点来理解，其实就是我们的一些<strong>文档、介绍类</strong>或者<strong>FAQ类</strong>的内容。比如，在企业领域内经常答疑的问题、FAQ，或者文档、操作手册。这类内容基本上就可以归到“知识”的范畴，因为它们可<strong>能经常会变</strong>：今天介绍某个产品的功能是这些，过两天功能列表就可能会增加，过两天又有某些功能要下线，甚至出现了新的产品。这些东西很多时候都应该作为知识写到知识库里面去，因为无论是 LLM-Wiki 这类 AI 知识库，还是通过 RAG 的方式，一般都是经过检索、召回的形式去<strong>加载知识片段</strong>到 Agent 里面，因此增加、修改、删除一些信息不会对全局产生较大的影响。但<strong>不建议在 Skill 里写太多这样的知识</strong>，否则会导致 Skill 更新频率过高，尤其是对 Skill 的描述、SKILL.md 内容的修改，就很容易直接影响到 Agent 效果稳定性。<strong>Skill 里面应该更多写读取知识的逻辑</strong>。比如，遇到什么情况才应该去检索知识库、调用 RAG 工具，或者引导到知识库路径让沙箱命令去访问。</p>

![原文配图 4](../../assets/imgs/rsi/architecture-tuning-04.png)

<p>总之，<strong>Skill更多是写经验、写处理某一类问题的流程</strong>；而具体的文档、FAQ 细则，则写到知识库里，不要都塞在Skill里。这是我的一个经验吧：<strong>“动静分离”，尽量在一个地方维护高频变化的东西，在另一个地方维护低频变化的东西</strong>。如果所有地方都高频变化，那就很容易维护出问题。当处理事情的逻辑或经验发生大变化时，才去改Skill；如果只是知识变了，动知识库就可以了。</p>

<p>另一类高频变化的东西就是 <strong>Memory</strong>。我们可以把知识库和 Skill 理解为<strong>长期的持久化记忆</strong>，比如 Skill 存的是领域 Know-how 经验，知识库存的是细节的文档、FAQ 信息，它们都是长期保存、随用随取的。而一般来讲的 <strong>Memory 更多是一种短期记忆，是可遗忘的</strong>。比如，Session 内的对话是一种像 RAM 内存一样的短期记忆，断电就没了。但是要记下来这些 Session 中的内容，并且实现<strong>跨 Session 的短期记忆</strong>，那就应该使用 Memory 技术了。</p>

<p>Memory 的好处是可以记下每天都做了什么事，为了什么问题，也可以记录偏好或未完成任务的状态，下次继续时能快速拉起当时的细节，不会马上忘掉。<strong>Memory 本质上也是高频变化的</strong>，因为每天发生的事都可以算作 Memory，只是有的记下来了、有的没记下来。所以它更适合存在专门的 Memory 库里，而不是知识库或 Skill 里。</p>

<p>Memory 库的召回逻辑也有很多方式，比如可以按照<strong>记忆调取次数</strong>或<strong>时间衰减</strong>来遗忘：用得越多记得越清楚，时间越久记得越模糊。比如，AWS 在 2026 年 9 月的一篇文章《Designing Lifecycle Policies for AgentCore Memory》[7]里给过一套具体的记忆遗忘打分办法：<strong>一条记忆的产生时间、上次使用时间、总使用次数这三个因素都会影响它的分数</strong>。这种逻辑能以更像人的方式来管理 Memory，是一个比较合理的方案。</p>

## API、MCP、Script、CLI：工具怎么选型

<p>第二个话题，我们来讨论一下<strong>工具</strong>。现在的工具种类也确实是越来越多了。</p>

<p>第一种，最简单的 <strong>API 工具</strong>，可它能是一个 HTTP 接口、SDK、函数计算或其他类型接口。我们统统把它定义为API 工具。它的调用最简单：只要 Agent 系统能调通这个 API，就可以把它内化为 Agent 的内置工具中，但是要额外写一下工具描述和入参定义。模型输出了 Tool Call 的 JSON 之后，系统解析对应的 JSON 然后去执行这个工具就可以了。这也是最基本的一种工具类型。如果你现有系统里已经有大量包装好的API，那就用最天然的内置 API 方式调用最合适。相当于把现成接口直接接入Agent即可。</p>

<p>第二种，是<strong>MCP</strong>。它背后虽然也是API，但是单独包装成了一种 MCP 协议。这种协议天然就是 Agent 友好的，可以直接通过协议读取相应 Agent 工具列表、以及每个工具的描述定义和入参。<strong>如果只给你自己的某一个 Agent 调，真的没必要包成MCP</strong>，除非为了后续快速迁移，用 MCP 作为最标准协议。</p>

<p><strong>MCP 工具</strong>非常适合需要跨多个Agent或外部多方共享的场景。比如，AWS在《Transforming Renewable Asset Development Using Agentic AI》[8]里有个案例：做风电场设计时，负责风机布局的Agent和负责仿真的Agent都要查风况，他们就把已有的风况API包成一个MCP工具让两个Agent共用。它比API更标准化，比CLI更通用，因为 MCP 不依赖沙箱。当你的工具要给全世界很多地方的人用时，一定要发布成对外的MCP，让外部用户都能注册安装。</p>

![原文配图 5](../../assets/imgs/rsi/architecture-tuning-05.png)

<p>第三种，是<strong>Skill里面的 Script</strong>。之前说过，Skill 是一个复合体，除了上文讲到的文本 Prompt 之外，还有一个很重要的部分就是 Script。这个 Script 可以是任何一种语言，大部分是 Python，也可以是 Shell 命令、TypeScript、JavaScript 等等。比如，NVIDIA在《Mastering Agentic Techniques: AI Agent Customization》[4]里展示了一个排查故障的 Skill，目录里既有说明怎么排查的<code>SKILL.md</code>，也有负责采集日志的 Shell 脚本、解析日志和汇总结果的 Python 脚本。<strong>哪些事需要模型判断、哪些事交给程序跑，就比较直观</strong>。</p>

<p>当你在里面写脚本时，脚本需要在运行时环境里跑，这就要求<strong>必须配套沙箱和文件系统</strong>。如果没有沙箱，就跑不了脚本，就只能支持纯文本的 Skill，甚至支持不了 Skill。如果有沙箱和文件系统，你的Agent就需要提供一个脚本执行工具（比如 Bash 或 Python 工具）。让模型调用 Bash 工具直接运行代码、安装环境、跑复杂脚本，就可以实现各种需求。<strong>相当于用一个工具就扩展了各种边界</strong>，用 Skill 里的 Script 来实现 Skill 想要达到的工具能力。</p>

<p><strong>Skill 里面的 Script</strong> 适合<strong>仅在这个 Skill 下运行的逻辑</strong>。比如你有一个视频剪辑 Skill，写了如何剪视频的流程。但只写文字模型剪不了视频，必须配套视频剪辑工具。很多剪辑逻辑通过 Bash 或 Python 脚本就能实现，那就把相关逻辑写成脚本放在 Skill 里。加载Skill时同时加载这段脚本去做剪辑，而其他 Skill 或场景用不上这个能力，就不需要共享，放在 Skill 里最合适。</p>

<p>最后一种，就是<strong>CLI</strong>。因为 Script 的引入，你会发现有些脚本需要被多个 Skill 复用，甚至在某个 Agent 里高频使用。当<strong>多个 Skill 需要调同一组工具时，写在一个 Script 里就不合适了</strong>，需要把 Script 共享出来。最好的办法是把 Script 注册成 CLI 工具（比如，安装到沙箱环境的 Bash 命令），这样多个 Skill 就可以通过 CLI 命令的方式调用这堆脚本和工具。现在的工具也比较泛化了，除了脚本之外，API 或 MCP类型的工具本质很多也是 HTTP/HTTPS 的，也可以把这些 HTTP 工具注册成 CLI，就有了远程 CLI 工具。CLI 相比 MCP 的好处是：<strong>不仅可以在Agent里用，也可以在终端命令行里人工手动调</strong>。</p>

<p>但 CLI 有个坏处：<strong>必须依赖终端和沙箱</strong>。如果你的Agent环境没有沙箱和文件系统，就装不了 CLI，只能装 MCP。比如，Google Cloud在《Empower Your Agents with the Google Cloud CLI Remote MCP Server》[9]里有个例子：把终端里用的<code>gcloud</code>和<code>bq</code>这些 CLI 命令包装成了远程 MCP 服务，这样即使 Agent 所在的网页环境装不了 CLI，也能用上这些命令。所以 <strong>CLI 更适合有终端的环境，MCP 更通用，适合大部分 Agent 运行环境</strong>。</p>

<p>总结下来，工具选型跟下面这三点有关，根据这三个维度，你就可以判断到底应该选哪一种工具：</p>

<ol>
<li><strong>现有能力形态</strong>：你现有的接口是什么形态？如果改造成本高，最好以兼容现有形态为主。</li>
<li><strong>使用环境支持</strong>：你的环境支不支持MCP协议？支不支持沙箱和文件系统？这直接影响选型。</li>
<li><strong>使用范围与场景</strong>：如果范围局限（只在某些Agent或某个Skill里用），用API或Skill Script就够了；如果需要跨多个Agent或Skill共享，可能要包装成MCP或CLI发布，甚至也可以让外部用户都能注册安装。</li>
</ol>

## Skill vs Workflow：流程编排如何选型

<p>说完工具，我们再来说<strong>流程</strong>。其实在讲工具的时候可能就有同学问：Workflow这类编排后的流程不也是一种工具吗？Workflow 比较特殊，其实是在 Agent 发展早期的一种特殊产物，它是一种低代码编排框架。所以，我把它定义为一种<strong>介于 Skill 和工具之间的形态</strong>。</p>

<p>以现有的 Agent 能力来讲，你已经可以把流程和业务逻辑都写在 Skill 里了，通过文本描述、脚本执行，绝大多数场景是没问题的。但是吧，有些工具并不是脚本形态，而是 API 形式，Skill 与API 其实并没有强绑定关系。你还是要把 API 注册集成到 Agent 里，然后在 Skill 里写文本逻辑说明什么情况下调哪个工具。而且 Skill <strong>是文本驱动的，由大模型来执行流程</strong>。比如，你的 Skill 有第1、2、3、4、5 共五步，大模型在轮次多的情况下有一定概率会跳步，比如1、2、3、5，第4步跳过了，那如果你的期望是必须全都执行，这时候你会发现 Skill 的稳定性比较弱，而且每次调一遍这 5 步的耗时也比较长。</p>

<p>那怎么办呢？<strong>Workflow 就是一种很好的解决方案</strong>。你可以把它理解为一个<strong>集合了工具、脚本与大模型的编排</strong>：基于已有的 API 工具、脚本编排出一个流程，流程里甚至可以引入 <strong>LLM 或 Jev 决策模型</strong>。这样就能实现非常灵活的流程编排，而且<strong>整个过程是确定性的</strong>，不像 Skill 那样通过自然语言描述存在不确定性。所以 Workflow 是很多企业很喜欢的技术范式。而且它是低代码的，非技术人员也能看懂，可读性比脚本好。当然，Workflow 和 Skill 还是各有优劣势，我的建议是从下面这三点来判断如何选型。</p>

![原文配图 6](../../assets/imgs/rsi/architecture-tuning-06.png)

<p><strong>第一，看面向人群</strong>。如果面向管理和运营团队等非技术人员，Workflow 的可读性和可维护性更高。它就是一个低代码拖拽画布，把需要的工具、模型和流程串起来就能 Work。而且在现在的 AI 时代，AI 直接生成和编辑 Workflow 的成本变得非常非常低。以前人拖拽节点流转还比较麻烦，现在一个Coding 或者办公 Agent 里接入 Workflow 的 CLI 工具之后就可以很快构建出一个能运行的 Workflow。</p>

<p><strong>第二，看确定性程度</strong>。如果流程确定性很高（比如，第1到第5步，必须全部执行一遍，不允许跳步），就非常适合用 Workflow，因为它一定是确定性执行完的。但如果场景里的 5 步不是硬性走完，可能有时走1、3、5，有时走2、4或1、3、4 等等，那用 Workflow 编排就非常困难了，因为排列组合太多，每种情况都要写一大堆 if-else，而且很难维护。而且如果 if 要由模型决策就更难了：每个 if 配一个模型（哪怕是 Jev 模型）都要大量调试提示词，还可能调出奇怪的情况，比如上一步错了下一步错误累计导致全乱掉，显得非常机械。<strong>这种情况下就不适合用 Workflow 了，可以拆解成子 Workflow 或者直接用 Skill 编排</strong>。Skill 就比较灵活，是可以做到跳步的。所以 <strong>Workflow 适合确定性很强、无法再拆解的操作步骤；可拆解、可跳步、模糊、需要模型决策的，适合用 Skill 来描述流程</strong>。</p>

<p><strong>第三，看是否需要人工审核</strong>。很多 Workflow 中加入了人工审核节点，运行到了这一步一定会 block 住，等待人反馈、审核或审批，这是一种强校验。比如，Dify在《The Human Input Node: Bringing Human Judgment into Automated Workflows》[10]里介绍了一类人工输入节点：流程跑到人工输入节点就暂停，把表单送到指定人手里，审核人选了哪个操作，流程才沿对应分支继续走。<strong>等待审批是工作流本身的一个状态</strong>。比如一些高风险操作，Workflow 可以通过阻断功能，卡在那儿等待人进来审批。如果用 Skill，虽然也可以写逻辑说“到这一步必须要反问用户、确认后再执行”，但毕竟是 LLM 控制，有一定风险会跳过。<strong>所以涉及风险审批或人工干预的场景，建议用 Workflow 的人工节点来阻断流程</strong>。</p>

<p>综上所述，<strong>看你的面向人群、确定性程度，以及需不需要人工干预</strong>，这三点是可以帮助你判断什么情况下适合 Workflow、什么情况下适合 Skill。</p>

## Skill vs Multi-Agent vs Sub-Agent：多方如何协同

<p>还有一个非常重要、也很难权衡的技术选型：<strong>Skill、Multi-Agent 和 Sub-Agent 的选型</strong>。</p>

<p>这里经常会有两派争论。一派非常喜欢 Multi-Agent、Sub-Agent 协同，认为把一个问题拆给多个 Agent 完成是一件很酷的事。很多营销号和媒体也经常喜欢报道“某某人带着多少个 Agent 完成了多么复杂的问题”，给人一种 Multi-Agent、Sub-Agent 协同非常黑科技、效果非常好、非常前卫的感觉。另外一派人就认为，不需要搞太多 Agent，给一个单 Agent 作为最强大脑就足够了，然后给它提供多个 Skill，就能让这个 Agent 很出色的完成复杂任务。</p>

<p>实际上，Multi-Agent、Sub-Agent 协同有好处也有负面性，同样地，单 Agent + 多个 Skill 这种方式也有强项和劣势。那什么情况下多个 Agent 协同更好？什么情况下单个 Agent 加多个 Sub-Agent 更合适？什么情况下单 Agent +多个 Skill 效果更好？应该怎么取舍？我建议从下面三个角度来出发考虑。</p>

![原文配图 7](../../assets/imgs/rsi/architecture-tuning-07.png)

<p><strong>第一点，</strong>就是看这个场景<strong>需不需要隔离上下文？</strong> 你要执行的任务需不需要主 Agent 关心所有细节？</p>

<p>比如做视频剪辑，有三个相关 Skill：剪辑、加字幕、配音。它们之间是有关系的：剪辑完要配音，要根据剪辑的内容加字幕，又要根据字幕内容来配音，如果用户提出了修改方案，又要在配了音的基础上去剪辑，那剪辑的时候就要考虑到配音的音轨对齐问题。如果你希望这个过程更丝滑，那<strong>这种情况下单个 Agent + Skill 的效果会更好</strong>，因为执行者都是主 Agent，只是加载不同的 Skill 作为操作手册来完成任务。整个过程中单个 Agent 会非常高效，它知道上下文前因后果，剪辑的每个时间点以及对应字幕和配音要如何配，每一步需要干什么都很清楚，这样剪出来的视频里画面、文字、配音的一致性就会很高。<strong>这也是目前主流 Agent Harness 的做法</strong>：上下文都有，执行效果也比较流畅。</p>

<p>但如果你的场景需要上下文隔离呢？比如，我有个任务要分析 100 家公司的财报。用一个主 Agent + Skill 串行一个个读能不能做到？能做，现在模型上下文也比较长了。但问题是：就算上下文再长，读到第100 家时上下文也一定炸了。而且主 Agent 其实并不应该关心每个公司拉取财报的中间细节，比如访问官网、下载PDF、解析文件这些过程，它其实不 care，它只 care 最终结果：拿到100份财报后应该重点分析什么。<strong>这种情况就非常适合用主 Agent + Sub-Agent</strong>。子 Agent 内部怎么拿 PDF 我主 Agent 并不关心，只看内容；甚至只看结果 100 份 PDF 内容都拿过来也都太多了，所以子 Agent 还应该帮我把每份PDF 做成精简摘要，主 Agent 只看重点内容即可。<strong>这就是上下文需要隔离的场景</strong>：当主 Agent 不需要关心细节时，交给 Sub-Agent；当主 Agent 需要关心所有细节、过程连贯效果才更好时，主 Agent + Skill 更合适。</p>

<p>Anthropic 在《Steering Claude Code: When to Use CLAUDE.md, Skills, Hooks, and Subagents》[11]里给了一个很实用的判断办法：<strong>如果你希望在主对话里看到每一步、随时调整做法，就用Skill；如果中间要翻很多文件、查很多日志，最后只需要一个结论，就把这部分交给有独立上下文的子 Agent</strong>。</p>

<p><strong>第二点：你是串行还是并行？</strong> Skill 加载一定是串行的：加载第一个 Skill 完成后再加载第二个。如果是并行任务，通过 Sub-Agent 更合适，因为它可以一下子创建很多子 Agent 去异步执行，最终汇总到主Agent。比如 LangChain 在《Building Multi-Agent Applications with Deep Agents》[12]里的案例：子 Agent在自己上下文里做了 20 次工具调用，主Agent只需看到最后结果。这样的子任务可以并行跑，还能各自指定模型。还是用刚刚的查 100 家公司财报的场景为例，一方面每家公司的检索过程留在各自子任务里，无需主 Agent 关心，另一方面并行查询的速度更快，如果分 10 个子 Agent，相当于平均只要等待 10个 公司数据处理的时间就可以获得 100 个公司的财报结论。</p>

<p><strong>第三点：是否需要多个不同模型参与，甚至互相博弈？</strong> 单个 Agent 加载多个 Skill 只能用一个模型，没法切换。但用多个 Agent 协同就可以换多种模型或者多组Prompt配置。你还可以利用多模型、多 Prompt 之间的博弈和合作解决复杂问题。比如用 GPT 写代码，用 Gemini 做 Code Review。<strong>这种场景下， Multi-Agent 协同效果会比较好</strong>，因为如果都用一个Agent，Agent 很容易过度自信。Anthropic在《Harness Design for Long-Running Application Development》[13]里记录了一个现象：让生成页面的 Agent 给自己的作品打分，很容易给出过高评价；而把生成和评审拆开后，可以单独调整评审标准，让评审者更严格地找问题。</p>

<p>另外一个场景是脑暴，需要多种不同类型模型、不同类型的 Prompt 帮忙找不同思路，也非常适合 Multi-Agent 来做。在 2026 年来自新加坡国立大学和香港中文大学的 ACL 论文《Diversity Collapse in Multi-Agent LLM Systems: Structural Coupling and Collective Failure in Open-Ended Idea Generation》[14]中有个有意思的发现：<strong>多个Agent之间交流得太密，反而可能让不同想法过早趋同</strong>。所以做这类创意时，可以先让大家各自想一轮，再把方案放到一起讨论，避免提前降低多样性，效果会更好。</p>

<p>所以说，这些技术都有各自的优劣势。很多时候大家仅仅是为了追求高大上而选择 Multi-Agent，结果发现调优的时候 hold 不住，在各种 Agent 之间产生了混乱。<strong>如果你的场景本身通过单 Agent + 多 Skill 就能解决问题且效果比较好，转成 Multi-Agent 效果反而可能出问题</strong>：因为上下文被强行隔离，彼此不知道内部思考过程，出现对不上的 gap 和奇怪结论，因为互相不了解反而拖后腿。</p>

<p>所以，这些技术选型各有各的利弊，我们要发扬好处、避免短处，根据实际场景理性取舍。</p>

## 验证评测：一切架构选型最终都要回归效果

<p>当然，涉及到 Agent 效果调优就一定绕不过的，也是很重要的一点，就是<strong>验证和评测</strong>。</p>

<p>当你 Agent 里的 Skill、Workflow 等一堆架构调优方法论都用完之后，最重要的就是看效果。上面讲的方法论也都是经验之谈，只是最佳实践、可能的调优路径，这样做“大概率”会更好，但事实无绝对，不一定在所有场景下都生效，所以<strong>最终还是效果说了算</strong>。</p>

![原文配图 8](../../assets/imgs/rsi/architecture-tuning-08.png)

<p>评测是个老生常谈的话题了，因为篇幅原因我在这里就不讲太多了，大家可以去看看我之前写的《<a href="https://mp.weixin.qq.com/s?__biz=MzA3NjgwMTY4Mw==&amp;mid=2456753017&amp;idx=1&amp;sn=c63fe432401ab8204b83780528b36db0&amp;scene=21#wechat_redirect">Agent到底如何评测？基本概念与经典方法</a>》。这里我主要还是想说一下<strong>验证和评测</strong>分两种视角。</p>

<p><strong>第一种是验证视角</strong>。通过构造测试用例来验证架构设计或效果是否合适，更多是验证<strong>工程架构、整个 Harness 设计的健壮性和可靠性</strong>，以及<strong>每个分支下是否都能正确运行</strong>。比如 OpenAI 在《Testing Agent Skills Systematically with Evals》[17]里，拿一个创建演示应用的 Skill 做测试：第一条用例直接点名让它用这个 Skill；第二条只描述需求，看它会不会自己选对；还有一条是给已有应用加样式，这时候反而要检查它有没有误触发创建新应用的流程。</p>

<p><strong>第二种是评测视角</strong>。这个更多看的是端到端总体效果：在Agent Skill、工具、Script 都能跑通的前提下，看这种 Harness 架构 + 模型，最终的准确率或执行完成率大概是多少。这就需要根据你的场景构建评测集和Benchmark，跑出具体量化指标，基于指标好坏判定当前技术选型是否有效。比如我把流程都放在Workflow里，跑出来端到端准确率是 70%；放到 Skill 里发现到了 75%；再把 Skill 和 Workflow 做个权衡，一部分放Skill、一部分放Workflow，发现能跑到80%，那就说明这个混合方案效果最好，那就用这一版。<strong>一切都是评测和验证的效果来决定最终选型</strong>。</p>

<p>当然，前面的方法论在一定程度上能够尽可能缩短我们走弯路的可能性。因为如果你盲目尝试 Multi-Agent、纯 Workflow 或者纯 Skill，很可能出现比较明显问题，比如 Multi-Agent 协同过程中一定会出现很多 Gap，准确性变差；纯 Workflow 太僵化，灵活性不够强；纯 Skill 执行太冗长，稳定性又不好。</p>

<p>所以，<strong>根据你的场景和选型，最后通过评测结果来决定应该选择哪种架构</strong>，是最重要的一步。</p>

## 模型升级 ≠ Agent 变强：Harness与Model的适配陷阱

<p>最后，还有一个<strong>非常隐蔽、难发现但又很普遍的问题</strong>。随着 SOTA 模型不断出现，很容易会想到的一个思路是在同一个 Harness 上更换不同模型。因为按照公式“ Agent = Harness + Model”，大家都期望在 Harness 不变的前提下， Model 一旦变强，Agent自然就会变强，这不是很对吗？</p>

<p><strong>实际上并不一定是，</strong> 而且这个逻辑非常有迷惑性。听起来很像是“控制变量法”：Harness不变，改Model，理论上 Model 强了整体就应该变强。但这里忽略了一个关键点：<strong>Harness 是根据特定 Model 定制出来的，</strong>Harness跟Model之间是有依赖关系的，虽然公式没问题，但这个 Harness 是 Model Specific的，是一种“模型定制款”，因此这<strong>并不是一个真正科学的控制变量法</strong>。</p>

<p>为什么呢？因为，你一定是在某个版本的 Model 上去打磨了一套 Harness，这样做很容易让这套 Harness 适配当前模型的。因为 Harness 本身就是根据模型经常犯的错误情况来兜底的：比如模型调用入参经常出错，你就会加一些 Prompt的约束，甚至通过引入 Hook 来校正；模型在某些情况下会出现幻觉，你会考虑接入<strong>后置处理模块</strong>或<strong>校验模块</strong>来校验。而<strong>一旦突然换了另一个模型，这些问题可能就变了</strong>，老模型的问题可能不存在了，你加的额外校验一方面费时费力，还很有可能把<strong>正确的东西改成错误的</strong>，或者出现很机械、很奇怪的结果。同时，新模型一定会出现新的错误或者不符合预期的地方，而这些地方你又没有提前适配好对应策略，因此有可能评测下来是 Agent 效果反而是下降的。</p>

![原文配图 9](../../assets/imgs/rsi/architecture-tuning-09.png)

<p>这种情况，做一个比喻，就相当于<strong>一匹马（Model）的马鞍（Harness）给到另外一匹马去适配</strong>，你会发现好像不太能对得上。这并不是因为新的一匹马不好，而是马鞍跟新马不配套。<strong>Harness 跟新 Model 可能就是不配套的</strong>。所以在更换Model之后，如果评测发现有所下降，<strong>不要着急去否定新Model</strong>，而是应该根据情况调整优化 Harness：把之前的<strong>已经变成过度设计的部分</strong>该删减的删减、针对<strong>新模型的兜底</strong>该新增的新增，再去评测新 Harness + Model 的效果，才能科学的看出来是不是有在变更好。</p>

<p>Anthropic 在《Harness Design for Long-Running Application Development》[13]里就讲过这样一个案例：在用 Opus 4.5 时，他们把开发任务拆成了一轮一轮，每轮做完都要评审；后来换成 Opus 4.6 以后，这样效果反而不好，他们尝试去掉在 Opus4.5 上的分轮执行，把评审放到最后，结果发现模型可以更连贯地工作两个多小时，效果更好于之前的版本。因此，<strong>今天在 Harness 上的一些设计可能是“帮了大忙”，但等模型升级之后可能就变成“拖后腿”</strong>，值得再进行相应调整，这个问题还是“很隐蔽”的。</p>

## 总结

<p>以上就是在当下这个时间点（2026年12月），我看到比较常见的一些在构建Agent过程中所遇到的问题和所想到的点，大家无论是“<strong>人工古法”</strong>调优 Agent，还是使用<strong>“RSI 自进化”</strong>去让 AI 调优 Agent，我都建议大家把上面的这些方法论吸纳进去，或者转成一个 AGENTS.md 给到 AI，让它更好的帮你去做技术架构设计和选型。</p>

### References:

<p>[1] LangChain - 《The Anatomy of an Agent Harness》</p>

<p>[2] LangChain - 《Improving Deep Agents with harness engineering》</p>

<p>[3] OpenAI - 《Unrolling the Codex agent loop》</p>

<p>[4] Nvidia - 《Mastering Agentic Techniques: AI Agent Customization》</p>

<p>[5] OpenAI - 《How GPT-5.6 fuses frontier intelligence with frontier efficiency》</p>

<p>[6] Anthropic - 《Skills explained: How Skills compares to prompts, Projects, MCP, and subagents</p>

<p>[7] AWS -《Designing lifecycle policies for AgentCore memory》</p>

<p>[8] AWS -《Transforming renewable asset development using Agentic AI》</p>

<p>[9] Google Cloud -《Empower your agents with the Google Cloud CLI remote MCP server》 </p>

<p>[10] Dify - 《The Human Input Node: Bringing Human Judgment into Automated Workflows》</p>

<p>[11] Anthropic - 《Steering Claude Code: when to use CLAUDE.md, skills, hooks, and subagents》</p>

<p>[12] LangChain -《Building Multi-Agent Applications with Deep Agents》</p>

<p>[13] Anthropic -《Harness design for long-running application development》 </p>

<!-- 原文正文结束 -->
