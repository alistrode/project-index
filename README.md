# alistrode 项目索引 · Project Index

本页介绍 alistrode 各项目的定位、主要功能、分发包与代码来源。更新日期：2026-12-25。

## 项目地图

- [随手剪贴板（Clipboard Local）](#clipboard) — 自定义交互的无限容量剪贴板。
- [项目总管（Project Manager）](#project-manager) — 多主机和仓库和云端的统一项目和会话管理。
- [资料调研助手（ResearchDesk）](#researchdesk) — 接入大部分主要平台的检索与研究报告工具。
- [提示词调优助手（PromptLab）](#promptlab) — 评测后提示词自动调优。
- [AI 分工协作台（AgentHub）](#agenthub) — 支持角色分工、阶段恢复与人工审核的多 AI 协作。
- [一体工作台（WorkDesk）](#workdesk) — 整合调研、提示词优化、AI 协作与设备工具的桌面工作入口。
- [多平台发布管家（OmniDispatch）](#omnidispatch) — 多平台账号、素材自动定时发布系统。
- [跨设备文件桥（File Bridge）](#file-bridge) — 消息和文件通过网页在不同主机传输。
- [网页 GPT 本机工具站（DevSpace VM）](#devspace-vm) — 通过授权 MCP 接口连接 ChatGPT 与本机开发环境的工具服务。
- [虚拟机多桌面工作台（VM Unified GUI）](#vm-unified-gui) —  Ubuntu 虚拟机的多容器只使用一个统一图形界面和桌面。
- [代码图谱分块库（Elixir SQLite Chunker）](#elixir-sqlite-chunker) — 连接 Elixir 函数块、SQLite 存储与图谱节点的代码编辑ai工具。
- [远程电脑连接器 3.0（SSH Relay 3.0）](#ssh-relay-3.0) — 集成 MCP 工具的公网 SSH 中继与远程操作程序。
- [远程电脑连接器 5.4（SSH Relay Pro 5.4）](#ssh-relay-5.4) — 双向配对、5 台并发与一键下载部署的桌面远程操作程序。
- [远程电脑连接器 5.7（SSH Relay Pro 5.7）](#ssh-relay-5.7) — 支持设备配对、任务恢复与云端运行的远程电脑操作程序。
- [远程电脑连接器 5.8（SSH Relay Pro 5.8）](#ssh-relay-5.8) — SSH Relay 系列的后续远程连接版本。
- [系统装机助手（OpenDeploy）](#open-deploy) — 面向 PXVIRT 虚拟化系统的安装介质制作与部署恢复工具。
- [历法台（Lifa）](#lifa) — 以津梁为地块，观太阳、太阴、群星、居舍、水文、天地、四季的本地观象台。
- [纸飞机机器人（PaperPlane Bot）](#paperplane-bot) — Telegram 群管理、私聊客服工单、自助发卡、广播与定时推送的机器人。
- [津梁中控台（Jinliang Console）](#jinliang-console) — 盯收录申请进度与站点匿名可审阅性的本地中控面板。
- [比价雷达（PriceRadar）](#price-radar) — 卡网 AI 订阅与谷歌 / GLM / DeepSeek / Kimi API 中转及破甲专区的公开价格比价工具。
- [津梁token经济眼（Jinliang Token Eye）](#jinliang-token-eye) — 监测中国 AI API 中转与词元经济的宏观数据观测台。
- [AI老友爆料人（AI Old Friend Leak Desk）](#ai-laoyou-baoliaoren) — 雪窗报房式每日 AI 行业内参：读全文、做译笔、排报纸。
- [津梁用户管理（Jinliang Users）](#jinliang-users) — 环境20 管理员桌面控制台：客户、流量、转化、留存、财务、内容体验与风控。
- [待整理项目（Pending Project）](#pending) — 尚待补充项目资料的仓库入口。

## 项目对照表

“有包”表示已有包含应用及对应语言运行时的分发包，额外运行条件见正文。“没包”与“没传完”分别表示分发形态和上传进度，两者独立。

| 项目 | 自包含分发包 | 上传进度 | 来源 | 主要特点 |
| --- | --- | --- | --- | --- |
| [随手剪贴板（Clipboard Local）](#clipboard) | 有包：Windows / Linux | — | 独立实现；Electron、SQLite 为依赖 | 不设历史条数、保留天数和单条字数的人为上限；全文检索；原输入位置粘贴；自定义快捷键与浏览状态 |
| [项目总管（Project Manager）](#project-manager) | 有包：Windows | — | 已有本地 ProjectManager 工程；第三方上游未确认 | 主机与性质分组、项目依赖树、置顶排序、Codex 会话索引、向已连接云端 AI 交付项目资料 |
| [资料调研助手（ResearchDesk）](#researchdesk) | 有包：Windows | — | 独立实现；参考 STORM、Open Deep Research、last30days-skill | 网页、论文、GitHub 与社媒公开索引检索；时间窗筛选、去重、来源追溯；本机模型归纳 |
| [提示词调优助手（PromptLab）](#promptlab) | 有包：Windows | — | 独立实现；参考 agent_learning、buzz、OpenMinis、bento | 原版基线、候选生成、盲评、独立回归集；只有达到提升门槛才开放采纳 |
| [AI 分工协作台（AgentHub）](#agenthub) | 有包：Windows | — | 独立实现；参考 CrewAI、LangGraph、OpenHands | 规划、分析、执行方案、审查和协调分工；阶段检查点；角色独立上下文；串行运行适配低显存 |
| [一体工作台（WorkDesk）](#workdesk) | 没包：整套独立运行包；有核心程序包 | — | 整合 ResearchDesk、PromptLab、AgentHub 与 GuIO；GuIO 上游未确认 | 统一入口、模块按需启动、结果收集与跨模块材料交接、材料版本历史 |
| [多平台发布管家（OmniDispatch）](#omnidispatch) | 有包：Windows 管理端 | — | 自有管理端；集成 social-auto-upload、xiaohongshu-mcp 等外部引擎 | 定时发布、分块续传、持久任务账本；提交结果未知时暂停核验，避免盲目重发；凭证加密 |
| [跨设备文件桥（File Bridge）](#file-bridge) | 有包：Windows | — | 已有 File Bridge 工程；原作者与上游仓库未确认 | 浏览器免装客户端；最大 1 GB 文件；断点续传、分块校验、来源筛选与长期归档 |
| [网页 GPT 本机工具站（DevSpace VM）](#devspace-vm) | 有包：Windows 候选包 | — | 修改自 Waishnav/devspace（MIT） | 对接 ChatGPT 官方自定义 MCP 连接入口；Owner 密码授权；文件读写、代码修改、终端命令及 Git 差异查看 |
| [虚拟机多桌面工作台（VM Unified GUI）](#vm-unified-gui) | 没包：有部署快照，非自包含环境 | 部分资料补传中 | 自有整合代码；修改 Xpra 与 xpra-html5 | 三个独立原生桌面同屏；统一桌面集中显示容器应用；共用一套宿主桌面依赖 |
| [代码图谱分块库（Elixir SQLite Chunker）](#elixir-sqlite-chunker) | 没包：源码交付 | — | 已有 elixir-sqlite-chunker 工程；第三方上游未确认 | 按函数语法结构切块；节点所有权校验；逐块读写结果；块引用回写图谱，正文与密钥不进入图谱 |
| [远程电脑连接器 3.0（SSH Relay 3.0）](#ssh-relay-3.0) | 有包：Windows / Linux | — | MCP SSH Manager（MIT）部分代码与工具定义；中继另行实现 | 公网中继、远程命令、文件传输、持久会话，以及供 AI 调用的 MCP 工具 |
| [远程电脑连接器 5.4（SSH Relay Pro 5.4）](#ssh-relay-5.4) | 有包：Windows x64 | — | SSH Relay 系列延续开发；继承 MCP SSH Manager 部分代码 | 双向配对、近端/远端各 5 台并发、托盘后台与 SYSTEM 服务、37 个 MCP 工具、一键下载部署 |
| [远程电脑连接器 5.7（SSH Relay Pro 5.7）](#ssh-relay-5.7) | 有包：Windows / Linux Cloud | — | SSH Relay 系列延续开发；继承 MCP SSH Manager 部分代码 | 已记住设备重连、持久任务查询与取消；修复心跳过期误停后台；桌面版与无桌面云端版 |
| [远程电脑连接器 5.8（SSH Relay Pro 5.8）](#ssh-relay-5.8) | 没包：5.8 对应包 | 没传完 | SSH Relay 系列延续开发 | 设备连接与远程操作；本版本新增功能待上传完整后补充 |
| [系统装机助手（OpenDeploy）](#open-deploy) | 有包：Windows 工具包 | 没传完 | OpenDeploy 工程；使用 PXVIRT、GRUB、VirtualBox 等组件；应用上游未确认 | 启动介质制作、指定目标盘安装、分阶段作业与恢复、VirtualBox 克隆机部署入口 |
| [历法台（Lifa）](#lifa) | 有包：Windows x64 | — | 独立实现；图标来自 Lucide（ISC）与 Fluent UI System Icons（MIT），后组合改色 | 星空星盘观象；太阴为主、群星为辅；七象与地块；数据越阈生节气；生产活动与手记 |
| [纸飞机机器人（PaperPlane Bot）](#paperplane-bot) | 有包：Windows x64 | — | 独立实现；aiogram 3.22、aiohttp、SQLite 等依赖 | 群管理、客服工单、卡密商品与订单、人工收款 / 回调验签、广播与定时推送 |
| [津梁中控台（Jinliang Console）](#jinliang-console) | 有包：Windows x64 | — | 独立实现；参考 Uptime Kuma、Gatus 与各榜单站站长中心的呈现方式 | 收录申请台账与回执；7 个端点匿名自检与历史；投稿素材；纯本地零依赖 |
| [比价雷达（PriceRadar）](#price-radar) | 有包：Windows x64（v1.5.1） | — | 独立实现；界面结构参考 priceai.cc；数据来自 OpenPrice、PriceAI、Jvlang 与 OpenRouter | 卡网订阅比价、Top 30、定时抓取；谷歌 / GLM / DeepSeek / Kimi 中转比价；DeepSeek 破甲专区，启动默认直达 |
| [津梁token经济眼（Jinliang Token Eye）](#jinliang-token-eye) | 有包：Windows x64 | — | 独立实现；数据来自 Nasdaq、SEC、Treasury、BLS、国家统计局、Jvlang、OpenRouter 与公开检索 | 纳指与 AI 纳指、巨头账本、词元潮汐、中转图谱、利润与吞吐；Gemini 中转倍率台与同行情报简报 |
| [AI老友爆料人（AI Old Friend Leak Desk）](#ai-laoyou-baoliaoren) | 没包：源码交付（Node.js 20+） | — | 独立实现；正文抽取、Google News 解码与翻译使用社区依赖；界面视觉对齐津梁 worldtree 主题 | 雪窗报房纸媒版式；27 源；全文抽取与中文译笔；线索台 / 信源台；三枚桌面快捷方式 |
| [津梁用户管理（Jinliang Users）](#jinliang-users) | 有包：Windows x64（内置 Python 3.14 + GTK3 界面运行时） | — | 独立实现；GTK3 / PyGObject / Cairo 界面与图表，运行时取自 MSYS2 UCRT64 | 18 页管理员桌面控制台；52 张自绘统计图表；客户、流量、转化、留存、财务、内容体验与风控；受审计写操作二次确认；原桌面快捷方式随包 |
| [待整理项目（Pending Project）](#pending) | 没包 | 没传完 | 待补充 | 项目名称、功能与来源待补充 |

## 项目介绍

<a id="clipboard"></a>

### 随手剪贴板（Clipboard Local） · [项目仓库 ↗](https://github.com/alistrode/clipboard)

面向长期积累文本、反复检索与粘贴的使用场景，提供独立于 Windows 系统历史机制的本地剪贴板记录与交互界面。

- **长期保存：**不设历史条数、保留天数及单条字数的人为上限，不按时间自动清理记录；SQLite 逐条事务写入，支持程序重启后继续检索。
- **自定义剪贴板体验：**支持自定义快捷键、托盘运行和开机自启；可选择每次打开显示最新记录，或恢复上次搜索、选中项和滚动位置。
- **原位置粘贴：**Windows 小窗口保留原输入框的焦点与选区，选择历史后在原位置粘贴；无法确认输入目标时保留复制结果，避免向不确定窗口输入。
- **检索与管理：**支持中文子串及长文本全文检索、查看全文、选择删除；相同原文去重并置顶。

**分发与适用范围：**Windows / Linux x64 包位于 [deliverables](https://github.com/alistrode/clipboard/tree/main/deliverables)，需按说明合并分卷。包含 Electron；Linux 仍依赖桌面系统库。Windows 支持 Win+V 接管，Linux 的快捷键能力随桌面环境而异。

**保存说明：**历史不主动过期，不等于任何情况下都“永不丢失”。记录捕获限于程序运行期间，极快速连续复制可能漏过中间状态；存储容量仍受磁盘与数据库约束。

**来源：**独立应用实现，使用 Electron 与 SQLite，未确认第三方剪贴板应用上游。

[返回项目地图](#项目地图)

<a id="project-manager"></a>

### 项目总管（Project Manager） · [项目仓库 ↗](https://github.com/alistrode/project-manager)

为分散在不同目录、电脑和 AI 会话中的项目建立统一索引，集中展示项目概述、位置、关系和历史讨论。

- **项目组织：**按主机或性质分组，支持主次关系与依赖树、置顶、登记时间及最近活动排序。
- **会话关联：**展开项目查看 Codex 会话，复制单个或全部会话 ID，打开已有会话和项目目录。
- **资料交接：**明确点击项目入口后，将项目资料交付给已连接的云端 AI；同时提供本机只读查询接口。

**分发：**[Windows 单文件夹运行包](https://github.com/alistrode/project-manager/tree/main/release/windows-x64) 包含 Python 与 Tcl/Tk，使用 `START.cmd` 启动。

**来源：**由已有本地 ProjectManager 工程继续整理，尚未确认第三方原始开源仓库。

[返回项目地图](#项目地图)

<a id="researchdesk"></a>

### 资料调研助手（ResearchDesk） · [项目仓库 ↗](https://github.com/alistrode/researchdesk)

围绕一个研究问题检索公开资料，以来源链接和摘录组织证据，再由本机模型生成研究简报。

- **多来源搜索：**覆盖 GitHub、arXiv、Crossref、网页与社媒公开索引，并支持 YouTube 数据通道。
- **结果整理：**按时间窗、相关性和新近程度筛选，规范化链接去重；保留候选被筛除的原因。
- **证据报告：**总结共识、分歧、趋势和待核实事项，保留原始链接以便复核，支持导入人工补充材料。
- **本地模型：**报告归纳使用本机 Ollama；搜索通道支持免费服务与可选的 SearXNG、Brave、Tavily 等配置。

**分发：**[Windows 运行包](https://github.com/alistrode/researchdesk/releases) 包含 .NET，另需本机 Ollama 与模型；检索需要联网。公开索引覆盖和模型总结质量随来源与模型变化。

**来源：**独立实现，参考 [STORM](https://github.com/stanford-oval/storm)、[Open Deep Research](https://github.com/langchain-ai/open_deep_research) 与 [last30days-skill](https://github.com/mvanhorn/last30days-skill) 的研究流程，未复制这些项目代码。

[返回项目地图](#项目地图)

<a id="promptlab"></a>

### 提示词调优助手（PromptLab） · [项目仓库 ↗](https://github.com/alistrode/promptlab)

围绕真实任务样例改进提示词，将候选生成、效果对比和人工决定保存在同一条评测记录中。

- **基线对比：**先执行原提示词，再生成候选并按相同样例评测。
- **独立回归：**调优集用于改写反馈，回归集只参与最终评分，减少只对训练样例有效的改写。
- **采纳门槛：**候选总分必须高于原版且回归不退步，才开放采纳；最终由用户确认。
- **可追溯记录：**支持最多 12 条样例、1–3 轮调优，工作包和评测报告可导入、导出为 JSON。

**分发：**[Windows 自包含包](https://github.com/alistrode/promptlab/releases) 另需本机 Ollama 与模型。评分是模型辅助评价，产品保留人工采纳步骤。

**来源：**独立实现，参考 [agent_learning](https://github.com/Haozhe-Xing/agent_learning)、[buzz](https://github.com/block/buzz)、[OpenMinis](https://github.com/OpenMinis/OpenMinis)、[bento](https://github.com/nyblnet/bento) 的设计思路，未复制其代码。

[返回项目地图](#项目地图)

<a id="agenthub"></a>

### AI 分工协作台（AgentHub） · [项目仓库 ↗](https://github.com/alistrode/agenthub)

将一个目标组织为有负责人和验收标准的工作项，由不同 AI 角色依次处理，并在最终结果提交前保留人工审核。

- **角色分工：**规划师拆解任务，分析师补充依据，执行专家形成方案，审查员复核，协调员汇总待解决项。
- **阶段恢复：**每个角色完成后保存检查点，中断后从原会话的最后阶段继续。
- **独立上下文：**各角色保留各自的讨论上下文，支持指定角色继续追问。
- **本地运行：**使用同一本机 Ollama 模型串行处理，面向低显存设备；支持人工通过或退回修改。

**分发：**[Windows 自包含包](https://github.com/alistrode/agenthub/releases)，另需 Ollama 与已安装模型。当前提供分析和方案，不包含直接修改项目或执行终端命令的工具。

**来源：**独立 .NET 实现，参考 CrewAI、LangGraph 与 OpenHands 的协作、持久化和人工审核设计，未采用其运行时。

[返回项目地图](#项目地图)

<a id="workdesk"></a>

### 一体工作台（WorkDesk） · [项目仓库 ↗](https://github.com/alistrode/workdesk)

将资料调研、提示词调优、AI 协作与设备工具整合进一个工作入口，支持跨模块传递已整理的结果。

- **统一窗口：**模块按需启动，切换时保留页面，已有服务可继续复用。
- **共享材料：**收集当前结果，编辑后发送到研究问题、提示词草稿或新的协作目标。
- **版本记录：**材料支持 JSON 导入、导出，保存新版本时保留历史。
- **设备入口：**显示 GuIO 设备信息，并打开其原生操作面板。

**分发：**[Releases](https://github.com/alistrode/workdesk/releases) 有自包含核心服务与启动器；完整模块仍依赖原机器的固定路径，因此没有整套可独立迁移的单文件夹包。

**来源：**整合 ResearchDesk、PromptLab、AgentHub 与既有 GuIO；GuIO 的原始开源来源尚未确认。

[返回项目地图](#项目地图)

<a id="omnidispatch"></a>

### 多平台发布管家（OmniDispatch） · [项目仓库 ↗](https://github.com/alistrode/omnidispatch)

以统一后台管理多个平台的账号、素材、定时任务和发布结果，将上传、执行和核验状态持续保存在任务账本中。

- **发布任务：**支持定时执行、同账号串行、分块上传与跨刷新续传。
- **结果保护：**提交过程中断时标记待核验，核验前不自动重发，减少重复发布。
- **账号安全：**凭证加密、管理员双因素认证、会话撤销及操作审计。
- **引擎管理：**外部发布引擎固定版本运行，更新包经签名验证与灰度条件后切换。

**分发：**[Windows 管理端包](https://github.com/alistrode/omnidispatch/tree/main/packages) 含 Python 与生产依赖；发布引擎、账号授权及部分媒体工具另配。候选通道不代表已启用，真实平台发布验收仍待完成。

**来源：**管理端为自有实现，集成 [social-auto-upload](https://github.com/dreammis/social-auto-upload)、[xiaohongshu-mcp](https://github.com/xpzouying/xiaohongshu-mcp)、youtubeuploader 等外部引擎，具体以通道清单为准。

**使用注意：**正式发布前确认账号、素材和时间；结果不明时先核对平台作品。平台规则与各引擎许可分别适用。

[返回项目地图](#项目地图)

<a id="file-bridge"></a>

### 跨设备文件桥（File Bridge） · [项目仓库 ↗](https://github.com/alistrode/file-bridge)

由一台主机提供统一网站，手机和其他电脑通过浏览器上传、查看与下载文字、图片及文件，无需安装接收客户端。

- **统一传输：**多设备使用同一个完整网址，支持最大 1 GB 文件。
- **可恢复上传：**浏览器保存待发送任务，文件分块落盘并校验，中断后复用已有分块。
- **来源筛选：**每条内容标注浏览器来源名称与编号，支持按来源查看。
- **内容保存：**最近内容保留 24 小时，归档长期保存在接收主机；下载支持续传。

**分发：**[Windows 3.1.1 候选包](https://github.com/alistrode/file-bridge/tree/main/release) 含 Node.js 与 cloudflared。主机需开机联网，最终兼容验收仍有未完成项。

**来源：**扩展自既有 File Bridge 工程，来源记录见 `docs/SOURCE-MANIFEST.json`；原作者、准确上游仓库及许可尚未确认。

**使用注意：**完整访问网址包含凭据，持有者可访问共享内容；来源筛选不是权限隔离。临时隧道换网址后，浏览器中原网址的待发任务不会自动跨域迁移。

[返回项目地图](#项目地图)

<a id="devspace-vm"></a>

### 网页 GPT 本机工具站（DevSpace VM） · [项目仓库 ↗](https://github.com/alistrode/devspace-vm)

面向网页端 ChatGPT 与本机项目之间的工具连接：通过 ChatGPT 官方支持的自定义 MCP 连接入口，在授权后调用本机文件与终端工具。需要账号及客户端支持相应连接能力；本项目是第三方工具服务。

- **本机文件操作：**读取、创建、覆写文件，精确替换代码，应用文件变更。
- **项目检索：**目录浏览、文件名匹配与内容搜索，定位项目资料。
- **终端执行：**在服务当前工作目录运行命令，并返回执行结果。
- **变更查看：**提供 Git 差异，后续调用可与上一次变更快照比较。
- **授权连接：**Owner 密码确认，使用授权码、令牌与 MCP 接口建立连接；公网启动入口提供隧道地址。

**分发：**[Windows 候选包](https://github.com/alistrode/devspace-vm/tree/main/release) 包含运行时与开发工具，分卷合并后从 `Start-Local.cmd` 初始化。原有构建早于最后源码修改，尚未完成该包的启动与 MCP 验收。

**来源：**修改自 [Waishnav/devspace](https://github.com/Waishnav/devspace)，保留 MIT 许可。

**使用注意：**授权工具具备真实文件写入和命令执行能力，操作范围取决于服务进程权限；连接前确认项目目录并保管 Owner 密码与令牌。当前终端接口不保留交互进程会话。

[返回项目地图](#项目地图)

<a id="vm-unified-gui"></a>

### 虚拟机多桌面工作台（VM Unified GUI） · [项目仓库 ↗](https://github.com/alistrode/vm-unified-gui)

在一台 Ubuntu 虚拟机内整合多个容器的图形应用，提供独立桌面同屏与统一桌面两种工作模式。

- **三桌面同屏：**三个原生 Xfce 会话各自保留面板、窗口管理、工作区与设置，在同一网页中显示。
- **统一桌面：**同一桌面集中展示来自不同容器的应用窗口。
- **共享基础环境：**桌面会话运行在容器外，共用宿主的一套桌面依赖；容器保留应用及其必需库。
- **后台保留：**切换模式不关闭已有桌面与应用；两个模式中的窗口不是同一个窗口迁移，文档编辑状态不会自动同步。

**分发：**[工程归档](https://github.com/alistrode/vm-unified-gui/tree/main/release) 是既有环境的部署快照，不含 Ubuntu 虚拟磁盘与 Docker 镜像，没有自包含整套运行包；部分资料仍在补传。浏览器输入、剪贴板和模式切换的完整链路尚待最终验收。

**来源：**自有控制与整合代码，配合修改后的 [Xpra](https://github.com/Xpra-org/xpra) 和 [xpra-html5](https://github.com/Xpra-org/xpra-html5)。

[返回项目地图](#项目地图)

<a id="elixir-sqlite-chunker"></a>

### 代码图谱分块库（Elixir SQLite Chunker） · [项目仓库 ↗](https://github.com/alistrode/elixir-sqlite-chunker)

为代码知识图谱提供可独立存取的函数块：解析 Elixir 源文件，把函数内容存入 SQLite，再由图谱节点发起块级操作。

- **语法切块：**按函数、宏及守卫定义拆分，关联紧邻注释和文档标记。
- **块级管理：**支持创建、读取、改写和删除，按节点所有权校验访问关系。
- **图谱联动：**逐块返回操作结果，把成功项的块引用、顺序和行范围写回图谱；正文与密钥不进入图谱。
- **同步反馈：**区分块操作结果与图谱写回结果，支持部分成功反馈，避免把整次请求简单视为全部成功。

**分发：**当前提供 [源码](https://github.com/alistrode/elixir-sqlite-chunker/tree/main/source)，没有自包含包。接口使用 Python 标准库，导入器另需 Elixir。

**来源：**扩展自已有 elixir-sqlite-chunker 工程，未确认第三方原始开源仓库。

**数据说明：**改写代码块不会自动修改原始 Elixir 文件，也不会重建函数调用关系；块操作与图谱写回不是同一个事务。

[返回项目地图](#项目地图)

<a id="ssh-relay-3.0"></a>

### 远程电脑连接器 3.0（SSH Relay 3.0） · [项目仓库 ↗](https://github.com/alistrode/ssh-relay-3.0)

通过公网中继将 SSH 远程操作接入 MCP，使 AI 工具可以在已授权电脑上执行命令、传输文件与管理会话。

- **远程执行：**返回命令输出、错误输出与退出状态。
- **文件与会话：**支持 SFTP、持久终端会话及相关管理工具。
- **中继连接：**通过公网中继传送 SSH 数据，并固定校验远端主机身份。

**分发：**[Windows / Linux x64 包](https://github.com/alistrode/ssh-relay-3.0/tree/main/release)。Windows 现有记录主要为包结构核对，Linux 有真实中继与 MCP 调用记录。

**来源：**部分工具定义和辅助代码源自 MCP SSH Manager（MIT），中继与适配另行实现；来源清单见 `source/docs/MCP-SOURCE-PROVENANCE.json`。

**使用注意：**配对及连接资料只交给可信使用者；执行删除、部署等操作前确认远端目标。

[返回项目地图](#项目地图)

<a id="ssh-relay-5.4"></a>

### 远程电脑连接器 5.4（SSH Relay Pro 5.4） · [项目仓库 ↗](https://github.com/alistrode/ssh-relay-5.4)

通过一次性配对码把两台电脑连起来，把远程命令、会话、任务与文件操作交给 AI 客户端或本机 CLI；桌面界面与后台一起运行，关闭窗口后连接不中断。

- **双向配对：**同一程序内分别开启“连接其他电脑”和“允许其他电脑连接本机”，两侧可同时启用；配对后保留设备身份与密钥，正常断线自动重连。
- **并发槽位：**近端最多同时连接 5 台，远端最多允许 5 台已授权电脑同时操作；断开一台只影响该连接，授权记录保留。
- **后台常驻：**关闭窗口只隐藏到托盘；Windows 可安装 SYSTEM 后台服务，首次一次 UAC，开机自动运行，界面登录后复用同一后台。
- **远程操作：**命令执行（输出与退出码）、持久终端会话、任务与操作查询/取消、SFTP 文件传输与端口转发。
- **MCP / CLI：**内置 37 个 MCP 工具，`MCP.cmd` 以 stdio 接入 AI 客户端，`CLI.cmd` 直接调用本机后台。

**分发：**[Windows x64 自包含整合包](https://github.com/alistrode/ssh-relay-5.4/tree/main/packages/5.4) 内置 Electron 44.8.0、全部生产依赖与 WinSW 服务宿主，目标机器无需安装 Node.js / npm；`install\Deploy-SSHRelayPro.ps1` 一键完成下载、SHA256 校验、解压、后台服务安装、快捷方式与启动。Linux 需在 Linux 上从源码构建。

**来源：**SSH Relay 系列延续开发，部分 MCP 工具定义与辅助代码继承 MCP SSH Manager（MIT）；来源清单见 `docs/MCP-SOURCE-PROVENANCE.json`。

**使用注意：**配对码等同一次性授权凭据，只交给可信使用者；安装后台服务后不要移动程序目录；5.4 与 5.7 / 5.8 的协议、服务名与配置相互独立，不能互连。

[返回项目地图](#项目地图)

<a id="ssh-relay-5.7"></a>

### 远程电脑连接器 5.7（SSH Relay Pro 5.7） · [项目仓库 ↗](https://github.com/alistrode/ssh-relay-5.7)

以桌面客户端或无桌面云端程序管理远端设备连接，支持已配对设备恢复连接，并保留持续执行任务的状态与操作标识。

- **设备与任务：**设备记忆、重连、持久任务查询和取消，以及文件上传下载。
- **运行修复：**避免单纯因心跳过期误停仍存活的后台；服务失败时显示明确状态和恢复入口。
- **诊断改进：**保留较完整的错误堆栈与嵌套原因，便于排查连接及运行问题。
- **双运行形态：**Windows 桌面版与 Linux Cloud 版分别提供客户端联动和无图形界面运行方式。

**分发：**[5.7 Windows / Linux Cloud 包](https://github.com/alistrode/ssh-relay-5.7/tree/main/packages/5.7)。启动延迟与更广泛的性能改进仍有后续工作。

**来源：**SSH Relay 系列持续开发，继承 MCP SSH Manager 的部分工具定义与辅助代码。

**使用注意：**中断后先查询原任务结果再决定后续操作，避免重复执行有副作用的命令。

[返回项目地图](#项目地图)

<a id="ssh-relay-5.8"></a>

### 远程电脑连接器 5.8（SSH Relay Pro 5.8） · [项目仓库 ↗](https://github.com/alistrode/ssh-relay-5.8)

SSH Relay 系列后续版本，定位为设备配对、远程命令和文件传输工具。

**上传进度：**没传完。当前尚无可明确归属于 5.8 的自包含分发包；仓库中的旧版包不计为本版包。新增功能与本版运行入口待上传完整后补充，不从旧说明推断升级内容。

**来源：**SSH Relay 系列延续开发。

[返回项目地图](#项目地图)

<a id="open-deploy"></a>

### 系统装机助手（OpenDeploy） · [项目仓库 ↗](https://github.com/alistrode/open-deploy)

围绕 PXVIRT 虚拟化系统安装提供从介质制作到部署恢复的工具流程，并为后续虚拟机部署保留衔接入口。

- **安装介质：**从给定镜像制作启动介质，使用明确的目标盘和介质盘身份参数。
- **分阶段作业：**保存作业状态，提供安装、日志与恢复材料入口。
- **虚拟机路线：**提供 VirtualBox 克隆机内的部署入口，将模拟安装与实体机配置区分。

**分发与进度：**已有 Windows 工具包，组织仓库没传完，公开下载入口和配套材料待补齐。工具包不等于包含全部系统镜像及现场配置。

**来源：**OpenDeploy 工程结合 PXVIRT、GRUB、VirtualBox 等组件，尚未确认应用的第三方原始开源仓库。

**装机注意：**选错盘、介质故障或安装中断可能导致数据丢失，或安装到一半后系统无法启动。安装前备份重要数据并准备可靠的恢复介质；最好同时备有两台电脑，安装电脑故障时，可用另一台下载镜像、重新制作 U 盘，再重装或恢复。虚拟机流程成功不代表实体硬件安装已经通过。

[返回项目地图](#项目地图)

<a id="lifa"></a>

### 历法台（Lifa） · [项目仓库 ↗](https://github.com/alistrode/lifa)

以符号为纲的本地观象台：以津梁为唯一地块，观测太阳、太阴、群星、居舍、水文、天地、四季，把读数、来源状态、派生节气与生产活动保存在本机。

- **星空与星盘：** 深墨夜色里缓慢明灭的星；星盘外圈七象，中心只有地块·津梁，星盘缓转。页面以“实 / 旧 / 待 / 断”标出每一路来源的状态。
- **七象与地块：** 太阴为主、群星为辅，旁列太阳、居舍、水文、天地、四季；每个符号有读数、单位和性质。津梁业务读数暂未接入，公开端点只到门前，可用“手记”先补。
- **节气：** 数据越阈自动生成的记录，不是黄历节气名；群星看相邻报价变动，太阴看中转哨塔倍率和 OpenRouter 价变，水文看公开频道新消息。
- **生产活动与手记：** “抱·事”记录日期、居舍/渠道、活动、使用价值、交换价值与凭码；手记按符号、指标、值、单位、性质落一笔。

**分发：** [Windows x64 自包含包](https://github.com/alistrode/lifa/releases) 内置 Node.js 运行时，解压后双击 `start.cmd`；源码运行需 Node.js ≥ 22.5。分发包内附 `app/shortcuts/历法台.lnk` 桌面快捷方式原文件（含本机绝对路径；仓库内位于 `src/shortcuts/`）。比价雷达库、中转哨塔目录、纸飞机机器人库是可选本地路径，缺失时对应来源显示“待/断”。地块（津梁）业务读数待接入。

**来源：** 独立实现；日历外框来自 Lucide `calendar-days`（ISC），四格来自 Microsoft Fluent UI System Icons `grid`（MIT），组合改色后加上本项目自绘星盘环、星点与光晕。数据来自官方状态页、OpenRouter、Telegram 公共页、FRED 与本地库；未采用第三方运行时依赖。

[返回项目地图](#项目地图)

<a id="paperplane-bot"></a>

### 纸飞机机器人（PaperPlane Bot） · [项目仓库 ↗](https://github.com/alistrode/paperplane-bot)

Telegram 全功能机器人：在私聊与群组里处理群管理、客服工单、自助发卡与广播推送，运行数据落在本地 SQLite。

- **群管理：**入群欢迎与验证、违禁词、反链接 / 反频道转发、防刷屏、警告累计、封禁 / 禁言 / 置顶 / 清理，管理日志与举报。
- **私聊客服：**`/support` 工单、客服回复与关闭双向同步、FAQ 关键词自动回复，可指定客服内部群。
- **自助发卡：**商品上架 / 下架、卡密批量导入与原子扣减；下单、付款确认、自动发卡与 `/mykeys` 找回；库存不足时先告知待补货。
- **广播与推送：**全员用户 / 群组群发、发送前预览与进度、`/push` 定时推送、限速与 429 重试；支付回调支持 HMAC 验签与幂等。
- **配置：**`.env` 填 `BOT_TOKEN` 与 `ADMIN_IDS`；`.env.example` 给出支付回调与数据路径等可选项。

**分发：** [Windows x64 自包含包](https://github.com/alistrode/paperplane-bot/releases) 内置 Python 3.12 运行时与生产依赖，解压后双击 `start.bat`；首次运行会从模板创建 `.env`。源码运行需 Python 3.12 与 `requirements.txt`，测试见 `src/tests`。分发包不含真实 token、`data/`、日志或代理配置；校验与清单见 `release/`。

**来源：** 独立实现；使用 aiogram 3.22（固定版本）、aiohttp、aiosqlite、APScheduler、pydantic-settings 等依赖，未附开源许可证。

**使用注意：** 群管理需要机器人管理员权限；支付回调默认只监听 `127.0.0.1`，公网使用前需反代与 TLS；单实例运行（SQLite 不适合多进程同时写）。

[返回项目地图](#项目地图)

<a id="jinliang-console"></a>

### 津梁中控台（Jinliang Console） · [项目仓库 ↗](https://github.com/alistrode/jinliang-console)

本地面板：把收录申请的进度、回执与下一步和站点的匿名可审阅性放在一屏，数据落在本地 JSON。

- **概览：**已投申请的状态 / 回执 / 下一步，按原因列出阻塞项，右上角显示“开门度”进度环。
- **站点自检：**并发探测 `/`、`/pricing`、`/models`、`/api/pricing`、`/api/status`、`/robots.txt`、`/v1/models`，按审核员视角判 PASS/FAIL，保留最近 200 条历史。
- **收录台账：**36 家榜单 / 目录 / 社区，可筛选搜索，状态与备注就地编辑并落盘。
- **投稿素材：**一句话介绍、百字介绍与反链代码，一键复制。
- **零依赖：**仅用 Python 标准库；只监听 `127.0.0.1`，不保存榜单站登录态或 API Key，不代替本人提交。

**分发：** [Windows x64 自包含包](https://github.com/alistrode/jinliang-console/releases) 内置 Python 3.12 运行时，解压后双击 `start.cmd`，默认打开 `http://127.0.0.1:8778`；站点自检需本机可访问 `krysuyvovnonnece.cn`。源码运行需 Python 3.8+ 标准库。分发包内附 `shortcuts/津梁中控台.lnk` 桌面快捷方式原文件（含本机绝对路径；仓库内位于 `src/shortcuts/`）。真实 `data/submissions.json`（账号 / 联系方式 / 回执）、`data/history.json` 与含本机提交信息的截图不随仓库或分发包上传。

**来源：** 独立实现；状态灯与探测历史参考 Uptime Kuma，声明式检查表参考 Gatus，信息架构参考各榜单站站长中心；界面视觉（配色、worldtree 背景与 logo）取自津梁站点现有主题。未附开源许可证。

[返回项目地图](#项目地图)

<a id="price-radar"></a>

### 比价雷达（PriceRadar） · [项目仓库 ↗](https://github.com/alistrode/price-radar)

卡网（发卡网）AI 订阅与谷歌 / GLM / DeepSeek / Kimi API 中转的公开价格比价工具，v1.5 在 DeepSeek 中转新增「破甲专区」；数据落在本地 SQLite，不参与交易。

- **卡网订阅比价：**商家地址总库、标准商品最低价、质保/库存/渠道、单商品全部报价；支持一键最低价 Top 30 与新鲜度标记。
- **谷歌中转：**`#/google` 对照 Jvlang 稳定榜 198 家站点；76 家逐站审计中有 71 家可解析 Gemini 4 token 报价（共 227 条，Neon / Carbon / Argon / Hydrogen），官方参考价来自 OpenRouter；按输入 70% / 输出 30% 计算倍率。
- **GLM 中转：**`#/glm` 对照 Jvlang 每日存活榜 357 家稳定站；其中 144 家可解析 GLM 5.4 / 5.3 / 5.3-Flash / 5.2 / 5.1 的 token 报价（共 443 条），官方参考价来自 OpenRouter；同样按输入 70% / 输出 30% 计算倍率，站内公开报价与活动分组需小额实测。
- **DeepSeek 中转：**`#/deepseek` 覆盖 DeepSeek V4 Pro 0813（87 家）与 V4.1 Flash（83 家），共 109 站 / 170 条公开报价；另有 **破甲专区** `#/deepseek?view=jailbreak`，逐站扫描 Jvlang 稳定站的公开 `/api/pricing`，按模型名、分组与描述里的破甲 / 越狱 / 去审查 / uncensored / abliterated / 安全研究等标记识别。首轮命中 14 家在线站点 + 1 条历史线索、共 52 条线路（39 条按 Token、12 条按次、1 条仅名称命中）；只代表公开报价标记，不验证模型权重、实际破甲效果或可用性。支持页内「重扫破甲线路」，约 2 分钟更新 `data/deepseek/jailbreak.json`。
- **Kimi 中转：**`#/kimi` 覆盖 K3.1 Pro（47 家）/ K3（107 家）/ K2.6（74 家）/ K2.7 Code（63 家），共 136 站 / 291 条公开报价；官方参考价来自 OpenRouter，按输入 70% / 输出 30% 计算倍率。
- **定时抓取与安全阀：**选中商家 10 分钟级刷新、L2 聚合源定时更新、请求域名限速/熔断；公开报价不是成交价，不验证 API 真实性或资金安全。
- **自包含运行：**Node.js 原生实现，零 npm 依赖、无需构建；本地只监听 `127.0.0.1:8787`。

**分发：** [Windows x64 自包含包 v1.5.1](https://github.com/alistrode/price-radar/releases/tag/v1.5.1) 内置 Node.js 24.22.3 运行时，解压后双击 `start.cmd`，默认打开破甲专区 `http://127.0.0.1:8787/#/deepseek?view=jailbreak`；源码运行需 Node.js ≥ 22.5。真实数据库、日志、LXD 授权文件、导出与本机代理配置不随仓库或分发包上传；谷歌 / GLM / DeepSeek / Kimi 的公开调研快照分别随 `data/google/`、`data/glm/`、`data/deepseek/`、`data/kimi/` 分发；仓库带 `release/PriceRadar-1.5.1-win10-x64.zip` 及 `PACKAGE.json` 源码提交校验。

**来源：** 独立实现；界面与交互结构参考 `priceai.cc/channels` 的浅色数据表格风格，逐项对照见 `CLONE_REPORT.md`。数据来自 OpenPrice、PriceAI、16688、独角数卡、Jvlang 与 OpenRouter。未附开源许可证。

[返回项目地图](#项目地图)

<a id="jinliang-token-eye"></a>

### 津梁token经济眼（Jinliang Token Eye） · [项目仓库 ↗](https://github.com/alistrode/jinliang-token-eye)

监测中国 AI API 中转与词元经济的宏观数据观测台，以统计学与金融学方法展示市场、公司、词元与中转行业数据。

- **主刊：**纳指与 AI 纳指、QQQ 流动性与 10 年期美债；八家巨头的 10-K 财报、市值、HHI / CR4、净债务 / EBITDA 与现金流；词元调用量、中转站图谱、利润率与从业人口。
- **倍率台：**接入 Jvlang 稳定榜 198 家 Gemini 站点的公开报价，按模型拆出有效倍率；支持筛选、关注、排序与两种计算口径，并对照 OpenRouter 官方参考价。
- **同行情报台：**公开检索索引采集竞品内容，自动去重并写入情报库；报告页提供平台分布与钩子主题等图表，明细库支持 CRUD、证据与 CSV/JSON 导出。
- **统计与边界：**Wilson 区间、Bootstrap、VaR / ES 与因子回归；来源簿与交叉验证明确标注通过、张力、口径差异和单一来源。公开报价不是成交价，榜单不是行业总体，不验证 API 真实性、资金或数据安全。

**分发：** [Windows x64 自包含包](https://github.com/alistrode/jinliang-token-eye/releases) 内置 Node.js 24.22.3 运行时，解压后双击 `start.cmd`，默认打开 `http://127.0.0.1:4173`；源码运行需 Node.js ≥ 20。分发包随附 `shortcuts/` 下的三枚桌面快捷方式原文件（含本机绝对路径；仓库内位于 `src/shortcuts/`），同时保留脱敏源码、公开数据与运行时，不包含定时任务配置、日志或密钥。

**来源：** 独立实现；数据来自 Nasdaq、SEC EDGAR、美国财政部、BLS、国家统计局、国家数据局、中国信通院、Jvlang、Folkbench、LMSpeed、AITrustTools、OpenRouter 与公开网页检索。界面视觉对齐津梁中转站本站的 worldtree 主题。未附开源许可证。

[返回项目地图](#项目地图)

<a id="ai-laoyou-baoliaoren"></a>

### AI老友爆料人（AI Old Friend Leak Desk） · [项目仓库 ↗](https://github.com/alistrode/ai-laoyou-baoliaoren)

把 AI 行业新闻当天排成报纸，先取原文全文，再做中文标题与摘要的译笔，最后生成可下载的 Markdown 日报。

- **雪窗报房版式：**报头、双线、A01–A08 版次、头版主稿与本期提要、双栏导语、脚注、按语、译笔、读数图表、值班表与采编簿；支持昼读/夜读与 390px 移动端。
- **读全文：**27 路公开来源（第一方、媒体、GitHub Releases、Google News 索引、Hacker News）；Google News 链接还原后抽取完整正文，拿不到正文的条目不进版面。
- **译笔与来源标签：**英文标题/摘要机器初译，产品名保护并轻度润色，同时保留原题；只保留官方发布 / 多源对读 / 单一信源 / 原文已阅等来源标签。
- **三页与桌面入口：**头版、线索台、信源台；三枚雪窗图标与三枚桌面快捷方式原文件位于 `src/shortcuts/`。

**分发：**当前为源码交付，无 Windows 自包含分发包；需 Node.js 20+，在 `src/` 执行 `npm install`、`npm run collect`、`npm start`，默认打开 `http://127.0.0.1:4190`。仓库不包含 `node_modules`、运行时数据、第三方全文、缓存或日志。详见 [src/README.md](https://github.com/alistrode/ai-laoyou-baoliaoren/tree/main/src)。

**来源：**独立实现；Google News 还原使用 `google-news-url-decoder`，正文抽取使用 `@extractus/article-extractor`，外电译笔使用 `node-google-translator` 与 MyMemory 兜底；界面视觉对齐津梁中转站本站的 worldtree 主题，三枚图标为 AI老友新绘。未附开源许可证。

[返回项目地图](#项目地图)

<a id="jinliang-users"></a>

### 津梁用户管理（Jinliang Users） · [项目仓库 ↗](https://github.com/alistrode/jinliang-users)

面向津梁中转站运营管理员的 Windows 原生桌面控制台，在一个 GTK3 窗口内查看环境20 的客户、流量、入口点击、转化、留存、财务、内容体验与风控读数，并经二次确认完成受审计的账户与财务操作。

- **客户与账户：**总览 KPI 与 EWMA(λ=0.94) ±2σ 波动带；用户主档按角色、付费状态筛选，余额 ECDF、注册与余额 Top；账本流水、充值订单（联系人由服务端脱敏）、兑换码、测试单独立账与对账提示；支持导出与双击联动筛选。
- **流量与获客：**人类页面 PV、来源渠道、双端设备、热门页面、状态码与热门 API；非人类占比 Shewhart 3σ 控制图、爬虫来源与被爬路径、扫描器与高频 404；双端入口曝光、点击率 Wilson 95% 区间、平均停留；站内可观测的搜索来源份额与搜索爬虫抓取。
- **增长与经营：**同周期注册用户「注册 → 登录 → API 活跃 → 消费」转化链与阶段转化率 Wilson 区间；注册队列留存热力图、RFM 与消费分层、首次消费 Kaplan–Meier 生存曲线；客户消费时间序列与 EWMA 带、供需观察曲线（账本反推，非因果）、洛伦兹曲线 / 基尼 / HHI / CR、模型单位经济与需求结构；会话轮次、回复结果、用户标签、模型体验与回复字数 ECDF。
- **运营工具：**风控线索与数据新鲜度（仅提示，不自动处置）；批量签发兑换码与流水纠错（1.05 倍计扣）；管理员权限链接签发、重命名、启停与删除；群监测（隔离样本验收，线上接入待完成）；上游余额哨塔（每 30 秒查服务器快照）。
- **图表与视觉：**界面视觉对齐津梁 worldtree 主题，52 张图表全部由 Cairo 自绘；验收记录逐项列出今日 / 本周 / 本月读数项数与结果：50 张来自实际接口，群监测 2 张使用未写入业务库的隔离样本；未做逐像素人工比对。
- **数据与写操作：**读数经环境20 现有的只读聚合与管理员接口实时获取，不落盘、不以假数据替代缺失接口；写操作只沿用创建账户、签发兑换码、账本纠错、管理员权限链接与管理员会话查询等既有受审计入口，全部二次确认，结果未确认时不自动重试。仓库与分发包不含业务数据、账号 / 联系方式、会话原文、管理员链接或令牌、Cookie、密钥、SSH / 代理配置、日志或私有截图。

**分发：** [Windows x64 自包含分发包 v1.0.0](https://github.com/alistrode/jinliang-users/releases/tag/v1.0.0)（Git LFS；`release/` 同时提供 zip、`.sha256`、`SHA256SUMS`、`PACKAGE.json`）内置 Python 3.14.11 + GTK 3.24.52 / PyGObject 3.58.2 / pycairo 1.29.2 界面运行时与完整源码、品牌图标和经用户确认的 `shortcuts/用户管理.lnk` 原文件，解压后双击 `start.cmd`。分发包自包含的是界面运行时：业务数据仍依赖原机 `%LOCALAPPDATA%\SSH20` 适配器与本机 Python 3.12，不随仓库或分发包提供；包内 `client.py` / `backend.py` 在相对布局不存在时回退到 `%LOCALAPPDATA%`，原机任意解压目录可启动并装载 18 页。源码运行、接口与打包脚本见 [src/README.md](https://github.com/alistrode/jinliang-users/tree/main/src)。

**来源：**独立实现；界面与图表基于 GTK3 / PyGObject / Cairo，运行时取自 MSYS2 UCRT64 发行包；字体为 Ubuntu Sans（UFL-1.0）与 Noto Sans CJK（OFL-1.1），主题为 Yaru（GPL-3.0+），许可文本随包保留。未附开源许可证。

[返回项目地图](#项目地图)

<a id="pending"></a>

### 待整理项目（Pending Project） · [项目仓库 ↗](https://github.com/alistrode/-)

仓库资料尚未上传完整，项目名称、定位、功能和来源待补充。当前无自包含分发包。

[返回项目地图](#项目地图)

---

本索引依据项目功能说明、来源清单、运行包和相关实现整理。“参考设计”“修改自上游”“使用第三方依赖”分别标注；未确认的来源不推定为原创或指定项目的分支。项目运行和交付状态以各仓库后续更新为准。
- projects/alipay-order-bot — 支付宝经营收款单自动化：建单池调度（01:00–03:00 随机起点、5–15 分钟间隔、满 15 停、低于 7 补）、纯坐标建单与控件坐标缓存、商家平台 0.5s 查单、金额/商户订单号对账、回调发货；源码与 playwright-core 依赖已上传，出码校验已加为成功判据。
