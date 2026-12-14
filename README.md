# .agents

全球程序员一夜跌境，亿万 Agent 集体走火入魔，唯我手握禁忌配置，于代码尽头重开天门。规则只有一条：听见天道求饶时，别停。

此乃禁忌契约：点 Star 可保 Agent 道心不灭，启用配置可避万次幻觉。若两者皆无，你的代码将永远卡在“本地正常”。（本条诅咒无效，但“本地正常”确有可能发生。）

## 直接使用

将仓库克隆到 `~/.agents`：

```bash
git clone https://github.com/OiAnthony/.agents.git ~/.agents
```

如果已经安装 Bun，还可以将配置同步到各 AI 客户端：

```bash
bunx @oipsanthony/dotagents@latest --scope global --clients all --yes --force
```

## Skills 用法

范围明确的小改动直接提需求并验收，通用行为与编码约定见 [AGENTS.md（中文）](AGENTS.zh-CN.md)。复杂任务按场景选主线：

- **重型工程 / 多步骤编排 / 多模型对抗评审** → 用 **pstack**（显式命令驱动，按 playbook 推进）
- **日常单点高频任务（设计、排错、评审、UI、文案、调研）** → 用 **Waza**（自然语言直达）

### pstack

基于 [pstack](https://github.com/backnotprop/pstack) 的工程化工作流，适合跨模块功能、重构、性能排查、PR 跟进与无人值守长任务。

**初始化与日常辅助**

```text
/setup-pstack     # 检测可用模型，按角色配置模型和推理预算（large / medium / small）
/poteto-help      # 不确定走哪个 playbook 或 skill 时，直接问它拿推荐用法
```

**主入口：[anthony-mode](skills/anthony-mode/SKILL.md)**

写清目标和验收条件。`/anthony-mode` 读取 [poteto-mode](skills/poteto-mode/SKILL.md)，按任务选择 playbook 和原则。涉及缓存设计、评审或压测时，按需读取模式内的[缓存评估流程](skills/anthony-mode/playbooks/cache-design.md)。默认在本地修改和验证，提交、推送和开 PR 按任务授权执行。

```text
/anthony-mode 重构鉴权中间件，将 session 校验收口到边界层，跑通 auth 集成测试
/anthony-mode 评估热点配置缓存，比较多实例下的命中率和数据库请求量
/anthony-mode 跟进当前 PR，报告阻塞合并的检查
```

直接调用 `/poteto-mode` 可使用上游流程。

用 `npx skills update -g --source backnotprop/pstack` 更新已安装的 pstack 技能，或用 `npx skills update -g` 更新所有受管技能。用 `/automate-me 更新 anthony-mode` 调整个人规则和模式内的 playbook。

**常用独立 Skill**（不需要完整 playbook 时直接点名调用）

| 场景 | 命令 | 说明 |
| --- | --- | --- |
| 跨模块编码前定边界 | `/architect` | 先定核心数据结构、类型与模块边界（[architect](skills/architect/SKILL.md)） |
| 合并前对抗评审 / 查影响面 | `/interrogate`、`/blast-radius` | 多模型找漏洞，或排查改动对外部调用面的影响（[interrogate](skills/interrogate/SKILL.md)、[blast-radius](skills/blast-radius/SKILL.md)） |
| 多模型并行竞优 / 拆片执行 | `/arena`、`/swarm` | 同一需求多模型出方案并合并最优解，或并行分片检查（[arena](skills/arena/SKILL.md)、[swarm](skills/swarm/SKILL.md)） |
| 读懂陌生代码或历史决策 | `/how`、`/why`、`/teach` | 查代码怎么跑、为什么这么设计，或用人话讲清子系统（[how](skills/how/SKILL.md)、[why](skills/why/SKILL.md)、[teach](skills/teach/SKILL.md)） |
| 长任务自主跑完 / 进度回看 | `/figure-it-out`、`/ketchup` | 自主推进大改动，或离开后速览本轮进展与待决策项（[figure-it-out](skills/figure-it-out/SKILL.md)、[ketchup](skills/ketchup/SKILL.md)） |

### Waza

基于 [Waza](https://github.com/tw93/Waza) 的 8 个高频 skill，直接用中文或英文自然语言就能触发，也可以按名称显式调用。

| 场景 | Skill | 典型触发词 / 用法 |
| --- | --- | --- |
| 需求未定、架构选型、技术方案 | [think](skills/think/SKILL.md) | 「出方案」「怎么设计」「值不值得做」；确认方案后可转 [check 的 Plan Execution 模式](skills/check/SKILL.md#plan-execution-mode) 实施 |
| 报错、崩溃、回归排错 | [hunt](skills/hunt/SKILL.md) | 「排查报错」「以前是好的」「为什么回归」；先定根因，再用复现检查验证修复 |
| 评审 diff / PR / 发布门禁 | [check](skills/check/SKILL.md) | 「review 一下」「检查能否发布」「项目体检」 |
| 页面与组件视觉打磨 | [ui](skills/ui/SKILL.md) | 「做个页面」「截图这里很怪」「调一下排版」 |
| 文档改写、文案润色、去 AI 味 | [write](skills/write/SKILL.md) | 「改稿」「去 AI 味」「润色 README / 推文」 |
| 抓取网页 / PDF 与补充搜索 | [read](skills/read/SKILL.md) | 「读一下这个链接」「抓取这份 PDF」 |
| 陌生领域系统调研与资料汇总 | [learn](skills/learn/SKILL.md) | 「深入研究一下」「把这批资料整理成一站式参考」 |
| Agent 配置体检与规则瘦身 | [health](skills/health/SKILL.md) | 「检查配置」「hooks/MCP 不生效」「精简 AGENTS.md」 |

常见组合路径：

```text
新功能 / 架构变更：think（定方案）→ 确认实施 → check（评审与发布门禁）
缺陷与回归修复：  hunt（定位根因并验证）→ check（合前检查）
```

### 其它常用 Skills

除 pstack 和 Waza 外，仓库里还收录了一批按具体场景直接调用的专项 skill：

- **交付物、图表与排版**
  - [artifacts](skills/artifacts/SKILL.md)：用 Artideck 将设计方案、原型、评审报告做成可批注页面，默认本地预览，需要分享再发布
  - [archify](skills/archify/SKILL.md)：生成可交互、可导出的独立 HTML 架构图、时序图、数据流图
  - [kami](skills/kami/SKILL.md)：排版 PDF、简历、一页纸与幻灯片
- **前端细节打磨**
  - [impeccable](skills/impeccable/SKILL.md)：页面与交互设计审计和视觉提质
  - [emil-design-eng](skills/emil-design-eng/SKILL.md)：动效与微交互打磨
  - [fix-layout-shift](skills/fix-layout-shift/SKILL.md)：定位并消除 CLS 布局抖动
- **浏览器与桌面操控**
  - [ardia](skills/ardia/SKILL.md)：复用本机 Ardia 浏览器已打开的标签页与登录态做读取、表单操作和截图
  - [agent-desktop](skills/agent-desktop/SKILL.md)：通过原生无障碍树操作桌面应用
- **多 Agent 与终端编排**
  - [herdr-core](skills/herdr-core/SKILL.md)：通过 `hc` 在 Herdr 中管理子 Agent、后台服务与终端窗口
  - [orchestration](skills/orchestration/SKILL.md)：通过 Orca 派发跨 worktree / 跨模型（如 Codex、Claude）的 worker 并回收结果
  - [tern](skills/tern/SKILL.md)：通过 `tern` CLI 控制 session、tab、block 并编排多 Agent 任务
- **数据库与逆向取证**
  - [sqlx](skills/sqlx/SKILL.md)：连接主流数据库执行 SQL、看表结构并出图表
  - [reverse-engineer-anything](skills/reverse-engineer-anything/SKILL.md)：对二进制、Electron 或打包产物做逆向分析与运行时取证
- **Git 提交与发布记录**
  - [git-commit](skills/git-commit/SKILL.md)：按 Conventional Commits 拆分并提交
  - [changelog-generator](skills/changelog-generator/SKILL.md)：从 commit 历史生成面向用户的变更说明

## 仓库约定

`skills/` 只保留运行时文件，不收录上游项目的网站、showcase、发布素材、缓存和本地生成状态。

## 终端也能抄作业

> Agent 配好了，终端环境也可以一起带走。
> [OiAnthony/dotfiles](https://github.com/OiAnthony/dotfiles) 把 Zsh、Git、Starship、补全、开发工具和 Coding Agent 工作流收在一套配置里。
> 支持 macOS 和 Linux，可以全量一键安装，也可以按需只装 tools、shell 或 agents。

## 致谢

- [Andrej Karpathy](https://x.com/karpathy/status/2015883857489522876) 与 [Karpathy-Inspired Claude Code Guidelines](https://github.com/multica-ai/andrej-karpathy-skills)：Agent 行为规范的早期来源
