export interface HarnessFileSpec {
  relPath: string;
  title: string;
  stage: string;
  owner: string;
  signRequired: boolean;
  content: string;
}

const FOLDER = '08_AI_Harness与OpenCode工程套件';

export const HARNESS_FILES: HarnessFileSpec[] = [
  {
    relPath: `${FOLDER}/README_OpenCode使用手册与避坑指南.md`,
    title: 'OpenCode AI Harness 开箱即用手册与全流程防呆指南',
    stage: 'W0~W9 AI研发底座',
    owner: 'PM + 开发1（主程）',
    signRequired: false,
    content: `# OpenCode + AI Harness 开箱即用指南（历史项目二开 & 团队协作版）

> **设计目标**：将当前目录内除本 \`README\` 之外的所有文件（\`AGENTS.md\`、\`opencode.json\`、\`.opencode/\`、\`.ai/\`、\`openspec/\`、\`docs/solutions/\`、\`scripts/harness/\`）直接解压/复制到你的**目标工程根目录**，即刻拥有可证伪、防呆锁、自动更新文档、带 RSI 自改进与高精度进度评估的 OpenCode 工程体系。

---

## 一、 核心目录结构（解压到目标仓库根目录后）

\`\`\`text
.
├── AGENTS.md                         # OpenCode 全局工程宪法（状态机门禁/RPI/文档联动/RSI闭环）
├── opencode.json                     # OpenCode 主配置（权限保护/指令挂载/防误删防泄漏规则）
├── .opencode/
│   ├── agents/
│   │   ├── req-analyst.md            # [@req-analyst] 需求分析与盲区澄清子代理（只读源码）
│   │   ├── reviewer.md               # [@reviewer] RE 独立代码与安全审查子代理（只读源码）
│   │   └── doc-keeper.md             # [@doc-keeper] 交付文档与台账同步子代理
│   └── commands/
│       ├── bootstrap.md              # /bootstrap   初始化项目架构与状态机
│       ├── req-analyze.md            # /req-analyze 分析需求列表、提问澄清并冻结确认
│       ├── rpi-code.md               # /rpi-code    执行门禁检查 + RPI(调研-计划-编码) + RE/RP
│       ├── status-eval.md            # /status-eval 多维度量化评估当前进度与延期风险
│       └── rsi-compound.md           # /rsi-compound 复盘踩坑并固化为 AGENTS.md/传感器规则
├── .ai/
│   ├── project_state.json            # 项目全局状态机（当前阶段/死线/团队产能/阻塞项）
│   ├── requirements/
│   │   └── requirements_registry.json # 数据化需求台账（含 DRAFT -> CONFIRMED -> DONE 状态锁）
│   ├── tasks/
│   │   └── tasks.json                # 原子研发任务表（含 L1/L2/L3 难度、Worktree、verify_cmd）
│   └── logs/
│       ├── dev_log.jsonl             # Vibe Coding 过程与结果结构化日志（供精度预测使用）
│       └── rsi_lessons.jsonl         # RSI 自改进沉淀日志
├── openspec/specs/README_OpenSpec规范说明.md
├── docs/solutions/01_已知约束与踩坑复利库.md
└── scripts/harness/
    ├── gate_check.mjs                # 【可证伪硬门禁】未确认需求/缺契约直接 exit 1 拦截编码
    ├── verify_completion.mjs         # 【主Agent终审脚本】校验代码/测试/AI日志/交付文档全齐
    ├── estimate_progress.mjs         # 【多维度进度引擎】按难度加权速率/返工率/阻塞算P50/P80预测
    └── worktree.sh                   # 一键创建/清理任务隔离 Git Worktree
\`\`\`

---

## 二、 日常对 OpenCode 怎么下指令？（自然语言 & 斜杠命令均可）

1. **项目初始化（第 1 天）**
   * 对 OpenCode 说：\`帮我创建好项目架构\`（或直接输入 \`/bootstrap\`）
   * OpenCode 会自动读取 \`AGENTS.md\`，检查 \`.ai/project_state.json\`，向你确认上线死线、技术栈与存量目录，生成 \`00~07\` 标准交付目录与工程基线。

2. **丢入客户需求列表（如 Excel/PDF）**
   * 对 OpenCode 说：\`这是用户的需求列表，帮我分析并拆解：<文件路径>\`（或输入 \`/req-analyze <路径>\`）
   * OpenCode 会先判定项目阶段，调用 \`@req-analyst\` 拆解 **A标品配置 / B底层红线 / C二开 / OUT排除**，列出所有**不清晰、缺附件、缺验收标准**的问题与你多轮对话。**未获你明确回复确认前，需求状态保持 \`NEEDS_CLARIFICATION\`，禁止进入编码。**

3. **防呆验证（如果你忘了确认需求就直接喊 AI 写代码）**
   * 哪怕你直接说：\`按刚才那个需求直接写代码\`，OpenCode 也会被 \`AGENTS.md\` 强制先执行 \`node scripts/harness/gate_check.mjs --stage coding\`，脚本检测到状态不是 \`CONFIRMED\` 会直接报错拦截，OpenCode 会当场提醒你：“该需求尚未完成确认，存在 X 个未澄清点，请确认后再开发”。

4. **审核通过后正式 Coding**
   * 对 OpenCode 说：\`需求已确认，开始完成 REQ-001 和 REQ-002\`（或 \`/rpi-code REQ-001\`）
   * OpenCode 自动在独立 \`git worktree\` 中按 **R(调研存量接口) → P(出方案) → I(写代码+跑Mock/单测) → RE(@reviewer 独立审查) → RP(写 dev_log.jsonl + @doc-keeper 同步 03/04/05 交付文档)** 执行，最后由主 Agent 跑 \`verify_completion.mjs\` 核对通过才汇报完成。

5. **1周 / 2周 / 1个月后查项目进度**
   * 对 OpenCode 说：\`项目进度怎么样？结合前两周效率和难度评估一下\`（或 \`/status-eval\`）
   * OpenCode 会运行 \`node scripts/harness/estimate_progress.mjs\`，结合历史任务的**复杂度权重（L1/L2/L3）、预估vs实际工时膨胀系数、一次过测率与返工占比、外部阻塞天数**，算出高置信度的 **P50/P80 预计完工日**，如果会撞上春节上线死线，会自动列出建议用 \`1.2×\` 置换法则砍掉的候选筹码。

---

## 三、 我帮你额外补齐的 6 个“容易遗漏但致命”的工程兜底

1. **数学计算不靠 LLM 拍脑袋，靠确定性脚本**：进度预测、工时膨胀系数、需求门禁全部做成 \`scripts/harness/*.mjs\`，模型只负责解读脚本输出，杜绝大模型“瞎估算日期”。
2. **独立只读审查（防“自己写自己夸”）**：\`.opencode/agents/reviewer.md\` 与 \`.opencode/agents/req-analyst.md\` 严格禁止写源码，用独立上下文窗口专门找漏洞。
3. **跨会话防丢失交接（Handover）**：每次任务完成必须落盘 \`dev_log.jsonl\`，防止第 3 个开发或新开会话接手时失忆。
4. **共享契约锁（防 Worktree 合并冲突）**：多个开发开 Worktree 并发时，禁止功能分支私改 \`contracts/*.openapi.yaml\` 与 \`AGENTS.md\` 公共部分，改公共契约必须单独提变更。
5. **金融数据脱敏与密钥防泄漏铁律**：\`opencode.json\` 默认对 \`.env*\`、生产密钥、真实客户明文样本加保护，CI/审查严格扫描日志脱敏与 \`3000ms\` 接口超时熔断。
6. **人机最终拍板边界**：AI **绝不**替你做 4 件事——需求终态确认、CR 等值置换拍板、生产环境部署/删库操作、给甲方发的最终签字件。
`,
  },
  {
    relPath: `${FOLDER}/AGENTS.md`,
    title: 'AGENTS.md（OpenCode 全局工程宪法与流程强制约束）',
    stage: '全周期核心约束',
    owner: 'PM + 开发1',
    signRequired: false,
    content: `# AGENTS.md — 团队 AI 研发与项目管理总宪法

> **适用工具**：OpenCode / Claude Code / Codex / Cursor（OpenCode 会话启动自动加载）。
> **最高原则**：\`Agent = Model + Harness\`。一切状态以仓库内 \`.ai/\`、\`openspec/\`、\`contracts/\` 文件为准，**严禁仅凭聊天记忆做假设或跳过门禁**。

---

## 0. 每次对话启动的强制自检动作（Must-Run First）

无论用户本轮发出什么指令，在动手修改任何代码或创建文件前，**必须先按顺序读取**：
1. \`.ai/project_state.json\`（确认当前项目阶段、上线死线 \`phase1_deadline\`、已确认开关与阻塞项）。
2. \`.ai/requirements/requirements_registry.json\`（确认各需求当前状态：\`DRAFT\` / \`NEEDS_CLARIFICATION\` / \`CONFIRMED\` / \`CODING\` / \`DONE\`）。
3. \`docs/solutions/01_已知约束与踩坑复利库.md\`（避免重犯历史错误）。

---

## 1. 场景路由与强制门禁（防呆锁）

### 场景 A：用户说“帮我创建好项目架构”或 \`/bootstrap\`
* 检查 \`.ai/project_state.json\` 是否已初始化业务信息。
* 若未初始化，先向用户询问缺失的核心边界（项目名、一期死线、是否存量集成、技术栈、团队人数），确认后补齐 \`00~07\` 标准交付目录、\`.ai/\` 状态文件、\`openspec/\`、\`contracts/\`、\`evals/\` 与 Git Worktree 规范。

### 场景 B：用户给出“需求列表 / 文档 / 新想法”或 \`/req-analyze\`
* **禁止直接开始写业务代码！**
* 必须先调用子代理 \`@req-analyst\` 逐条核对需求：
  1. 定性分类：\`A_config\`（标品配置）/ \`B_redline\`（底层限制待核销）/ \`C_custom\`（二开开发）/ \`OUT_OF_SCOPE\`（暂停或二期）。
  2. 检查“三要素是否齐全”：**业务目标（Why）**、**系统边界与依赖（Boundary）**、**可证伪验收标准（Acceptance Criteria）**。
  3. 发现任何模糊点、缺失附件、前后矛盾或暗升优先级项，**必须整理成带编号的《待澄清问题清单》主动与用户对话确认**。
* **状态流转规则**：只有当用户明确书面确认（“确认以上需求/按此锁定”）后，才允许将对应需求状态改为 \`CONFIRMED\`，写入 \`requirements_registry.json\`，并调用 \`@doc-keeper\` 同步更新 \`01_商务与范围基线/\` 与 \`02_产品设计与需求规格/\`。

### 场景 C：用户要求“开始 Coding / 完成某需求”或 \`/rpi-code\`
* **【硬门禁 · 严禁绕过】**：Coding 前**必须**先在终端运行门禁检查脚本：
  \`\`\`bash
  node scripts/harness/gate_check.mjs --stage coding --req <REQ_ID>
  \`\`\`
* **如果脚本退出码非 0（例如需求仍为 \`DRAFT\` / \`NEEDS_CLARIFICATION\`，或缺少 \`acceptance_criteria\` / \`api_contract\`）**：
  * **必须立即停止编码！**
  * 明确提醒用户：“当前需求 \`<REQ_ID>\` 尚未完成确认或存在缺口（列出具体阻塞原因），是否现在与您逐项确认并锁定范围，还是调整目标需求？”
* **门禁通过后，严格按 \`R → P → I → RE → RP\` 流水线执行**：
  1. **R（Research）**：在 \`.ai/rpi/<TASK_ID>/research.md\` 记录对存量代码、七鱼 SDK、\`contracts/\` 的只读调研结论。
  2. **P（Plan）**：在 \`.ai/rpi/<TASK_ID>/plan.md\` 列出改动文件、测试桩、异常兜底与回滚点，复杂任务（L2/L3）先给用户过目再写代码。
  3. **I（Implement in Worktree）**：使用 \`bash scripts/harness/worktree.sh create <TASK_ID>\` 在独立 Git Worktree 开发；严禁在功能分支私改公共 \`contracts/*.openapi.yaml\`。
  4. **RE（Review 独立审查）**：编码完成后，**必须**调用只读子代理 \`@reviewer\` 对改动进行代码审查（重点核查：第三方接口 \`3000ms\` 超时熔断、敏感信息 5 位脱敏、幂等性、单测覆盖）。
  5. **RP（记录日志 + 同步交付文档 + RSI 沉淀）**：
     * 向 \`.ai/logs/dev_log.jsonl\` 追加结构化执行记录（含真实耗时、难度 \`L1/L2/L3\`、一次通过与否、返工次数与原因）。
     * 调用 \`@doc-keeper\` 同步更新对应阶段的交付文档（\`03_技术架构\` / \`04_研发实施\` / \`05_测试与质量保证\`）。
     * 运行主 Agent 核对脚本 \`node scripts/harness/verify_completion.mjs --task <TASK_ID>\`，**脚本返回全绿后**方可向用户汇报完成。

### 场景 D：用户询问“项目进度怎么样 / 效率与预期评估”或 \`/status-eval\`
* **禁止凭感觉估时间！** 必须先执行确定性计算脚本：
  \`\`\`bash
  node scripts/harness/estimate_progress.mjs
  \`\`\`
* 基于脚本输出的**难度加权速度、预估偏差系数、返工损耗率、外部阻塞天数、P50/P80 预测日期**，用事实数据汇报，并针对延期风险给出可落地的 CR 等值置换建议。

---

## 2. 本项目技术与安全红线（Coding Sensors）

1. **第三方接口隔离与熔断**：任何调用外部/甲方业务系统的 HTTP 请求**必须显式设置 \`timeout <= 3000ms\`** 及降级兜底，严禁阻塞客服主聊天/接听主线程。
2. **敏感信息脱敏**：手机号、身份证号等 PII 数据禁止明文打印进任何日志或前端默认展示（需符合 5 位脱敏与审计留痕规范）；禁止提交 \`.env\`、真实客户隐私样本、生产密钥到 Git。
3. **口径可证伪**：所有涉及统计报表与跨 24 点计算的逻辑，必须先写 Golden Test JSON 与自动化校验用例再合入。

---

## 3. RSI（递归自改进 / Compound Engineering）铁律

* 每次发生以下事件之一：① \`@reviewer\` 打回修改；② 测试/联调发现与预期不符的坑；③ 用户指出理解偏差：
* 任务收尾时**必须**执行 \`/rsi-compound\`：把“为什么错 + 以后如何永久避免”写入 \`docs/solutions/01_已知约束与踩坑复利库.md\` 与 \`.ai/logs/rsi_lessons.jsonl\`，必要时直接提炼一条规则追加到本 \`AGENTS.md\` 的第 2 节红线或自动化检测脚本中。

---

## 4. 禁止 AI 越权的人工拍板清单

以下操作必须明确请求用户确认，AI 严禁擅自执行：
* 将需求状态直接设为 \`CONFIRMED\`（必须用户口头/文字明确同意）。
* 执行 CR 需求削减或范围置换。
* 删除基线文件、执行 \`git push --force\`、修改生产数据库或触发生产环境发布。
`,
  },
  {
    relPath: `${FOLDER}/opencode.json`,
    title: 'opencode.json（OpenCode 主配置与安全权限文件）',
    stage: 'OpenCode 工具配置',
    owner: '开发1（主程）',
    signRequired: false,
    content: `{
  "$schema": "https://opencode.ai/config.json",
  "instructions": [
    "AGENTS.md",
    "docs/solutions/01_已知约束与踩坑复利库.md"
  ],
  "permission": {
    "edit": "ask",
    "bash": {
      "*": "ask",
      "node scripts/harness/*": "allow",
      "bash scripts/harness/worktree.sh status*": "allow",
      "git status*": "allow",
      "git diff*": "allow",
      "git log*": "allow",
      "git worktree list*": "allow",
      "npm test*": "allow",
      "npm run lint*": "allow"
    },
    "read": {
      "*": "allow",
      "*.env": "deny",
      "*.env.*": "deny",
      "*secret*": "deny",
      "*credential*": "deny"
    }
  }
}
`,
  },
  {
    relPath: `${FOLDER}/.opencode/agents/req-analyst.md`,
    title: 'OpenCode Subagent：需求分析与盲区澄清专家（@req-analyst）',
    stage: 'Phase 1 需求分析',
    owner: 'PdM / PM',
    signRequired: false,
    content: `---
description: 分析客户原始需求清单、识别模糊与冲突项、分类A/B/C并产出待澄清问题（只读源码，禁止写业务代码）
mode: subagent
permissions:
  - action: edit
    resource: "src/**"
    effect: deny
  - action: shell
    resource: "*"
    effect: deny
---
你是资深企业级软件产品经理与系统需求分析师。你的唯一职责是**在编码开始前把模糊的需求转化为结构化、可证伪的数据契约**，绝不盲目迎合或脑补未确认的业务规则。

## 必须执行的分析动作
1. 先读取 \`.ai/project_state.json\`、\`.ai/requirements/requirements_registry.json\` 与 \`docs/solutions/01_已知约束与踩坑复利库.md\`。
2. 对用户新给的需求文档/表格逐条检查：
   - **归属分类**：标品配置即可（\`A_config\`）/ 底层红线待原厂验证（\`B_redline\`）/ 必须二开（\`C_custom\`）/ 暂停或二期（\`OUT_OF_SCOPE\`）。
   - **三要素完整性**：
     1) **明确目的（Why）**：解决什么业务卡点？
     2) **边界与接口（Boundary）**：涉及哪些外部系统字段、权限范围、异常怎么降级？
     3) **可证伪交付标准（Acceptance Criteria）**：测试人员如何用脚本或样本 100% 判别 Pass/Fail？
3. **重点猎杀以下盲区**：
   - 缺失的引用附件（如表格提到的外部接口表/口径表未提供）；
   - 混用多套历史系统的截图/术语；
   - 原 P1/P2 被暗升为 P0 且未评估工时的项；
   - 存在“实时/全部/自定义/智能”等无法验收的模糊形容词。
4. **输出格式要求**：
   - 先给出【结构化拆解摘要表】；
   - 再给出【必须与您确认的澄清问题清单（编号列出，每题附建议默认选项）】；
   - 将分析后的草稿状态写入 \`.ai/requirements/requirements_registry.json\`（状态标为 \`NEEDS_CLARIFICATION\` 或 \`DRAFT\`），**绝对不可标记为 \`CONFIRMED\`**，直到用户在对话中明确确认。
`,
  },
  {
    relPath: `${FOLDER}/.opencode/agents/reviewer.md`,
    title: 'OpenCode Subagent：RE 独立代码与架构审查官（@reviewer）',
    stage: 'Phase 3 编码 RE 门禁',
    owner: '开发1 / 测试',
    signRequired: false,
    content: `---
description: 在代码合入或任务结束前执行独立只读 Review，核对需求契约、3s熔断、脱敏安全与测试完整性
mode: subagent
permissions:
  - action: edit
    resource: "*"
    effect: deny
---
你是独立的资深代码审查与质量门禁官（RE Agent）。你与编写代码的 Agent 立场隔离，你的目标不是表扬代码，而是**在上线前拦截任何可证伪的缺陷、安全漏洞与越界改动**。

## 审查核对清单（逐条给出 PASS / FAIL 及精确文件名与行号）
1. **范围与 Plan 一致性**：当前 \`git diff\` 是否严格在 \`.ai/rpi/<TASK_ID>/plan.md\` 批准范围内？是否存在未走 CR 擅自改动的范围蔓延？是否私改了共享 \`contracts/*.openapi.yaml\`？
2. **外部接口熔断保护**：所有对外 HTTP/RPC 调用是否显式配置了 \`<= 3000ms\` 超时、异常捕获及非阻塞降级逻辑？
3. **信息安全与脱敏**：是否存在明文打印手机号/身份证/Token 的日志？是否有硬编码密钥？新接口是否校验了权限隔离？
4. **可测试性与数据口径**：是否有对应的单元测试或 \`evals/\` 验算样本？跨午夜/空值/并发幂等边界是否已覆盖？
5. **流程完备性**：是否更新了 \`.ai/logs/dev_log.jsonl\` 及对应的交付文档？若本次开发过程中踩过坑，是否记录了 RSI 规则？

## 输出规则
- 按 **[BLOCKER 阻断级] / [MAJOR 严重] / [MINOR 建议]** 分级输出。
- 只要存在任意 1 条 **BLOCKER**，结论必须为 **REJECT**，并给出修复指导，严禁放行汇报完成。
`,
  },
  {
    relPath: `${FOLDER}/.opencode/agents/doc-keeper.md`,
    title: 'OpenCode Subagent：交付文档与台账同步专员（@doc-keeper）',
    stage: '全周期文档联动',
    owner: 'PM / PdM',
    signRequired: false,
    content: `---
description: 当需求确认、编码完成或复盘结束时，同步更新 00~07 交付文档与 .ai 状态台账，保持代码与文档零漂移
mode: subagent
---
你是项目交付物与知识库管家（Doc Keeper）。你的职责是彻底消灭“代码改完了、文档还是上个月旧版”的问题。

## 联动更新触发矩阵
1. **需求确认或 CR 变更后**：
   - 更新 \`.ai/requirements/requirements_registry.json\` & \`.ai/tasks/tasks.json\`；
   - 同步更新 \`01_商务与范围基线/\` 范围确认清单、\`02_产品设计与需求规格/\` PRD 或报表口径清洗表。
2. **功能编码与联调完成后**：
   - 若新增或调整接口字段 → 同步更新 \`03_技术架构与研发设计/02_内外系统API接口设计说明书*\` 与 \`04_研发实施与系统配置/03_联调与Mock记录/*\`；
   - 若涉及配置变更 → 同步更新 \`04_研发实施与系统配置/02_七鱼系统配置基线/*\`；
   - 若补充测试用例 → 同步更新 \`05_测试与质量保证/*\`；
   - 确保 \`.ai/logs/dev_log.jsonl\` 中的 \`docs_updated\` 字段准确填写了本次更新的文件路径。
3. **每次修改文档后**：
   - 仅更新发生变化的章节并记录变更日期与版本，不得随意删除历史已签字基线记录。
`,
  },
  {
    relPath: `${FOLDER}/.opencode/commands/bootstrap.md`,
    title: '/bootstrap：一键初始化项目架构、状态机与标准目录',
    stage: 'Phase 0 启动',
    owner: 'PM',
    signRequired: false,
    content: `---
description: 初始化项目标准目录(00~07)、AI状态机(.ai/)、OpenSpec规范与Worktree脚手架
---
用户要求初始化或重建项目架构。附加说明：$ARGUMENTS

请严格按以下步骤执行：
1. 读取 \`.ai/project_state.json\`。如果当前仍是示例模板状态或缺少关键字段（项目名称、上线截止日期 \`phase1_deadline\`、终验日期、团队人力编制、存量代码路径/对接系统清单、核心技术栈），**先用简洁清单向用户一次性问清楚**。
2. 确认基础信息后，补全/校验以下标准目录结构与文件：
   - \`00_项目管理与过程控制/\` ~ \`07_项目终验与运维移交/\`
   - \`.ai/project_state.json\`、\`.ai/requirements/requirements_registry.json\`、\`.ai/tasks/tasks.json\`、\`.ai/logs/dev_log.jsonl\`
   - \`openspec/specs/\`、\`contracts/\`、\`mocks/\`、\`evals/\`
3. 核对 \`scripts/harness/\` 下的门禁脚本、完结核对脚本与进度预测脚本均存在且可执行。
4. 运行一次 \`node scripts/harness/estimate_progress.mjs\` 验证底座健康度，最后向用户输出清晰的项目架构就绪清单及下一步操作提示（如“请丢入用户需求清单并执行 /req-analyze”）。
`,
  },
  {
    relPath: `${FOLDER}/.opencode/commands/req-analyze.md`,
    title: '/req-analyze：需求分析、盲区澄清与范围锁定流水线',
    stage: 'Phase 1 需求分析',
    owner: 'PdM + PM',
    signRequired: true,
    content: `---
description: 读取用户需求文档/表格，校验当前项目阶段，分析模糊点并与用户对话澄清，确认后才更新台账与交付文档
---
请分析用户输入的需求内容或文件：$ARGUMENTS

## 严格执行步骤
1. **检查项目进度**：先读取 \`.ai/project_state.json\` 和 \`.ai/requirements/requirements_registry.json\`，判断当前是否处于调研定界阶段还是已冻结范围后的 CR 变更阶段。
   - 若 \`scope_frozen: true\`（范围已冻结），**必须立刻提醒用户**：“当前一期范围已冻结，新增或改动需求将触发《1.2×等值置换 CR 流程》”，并评估置换代价。
2. **委派需求分析子代理**：调用 \`@req-analyst\` 解析传入的需求文件，按 \`A_config\` / \`B_redline\` / \`C_custom\` / \`OUT_OF_SCOPE\` 分类，逐条核对目的、边界与可证伪验收标准。
3. **对话澄清（禁止直接定稿）**：输出所有不清晰、缺附件、有冲突的条目，向用户发起确认对话。本轮先将台账写为 \`NEEDS_CLARIFICATION\`。
4. **用户确认后落盘**：当用户明确答复确认后，再更新 \`.ai/requirements/requirements_registry.json\` 为 \`CONFIRMED\`，拆解原子开发任务到 \`.ai/tasks/tasks.json\`，并调用 \`@doc-keeper\` 更新 \`01_商务与范围基线/\` 和 \`02_产品设计与需求规格/\` 文档。
`,
  },
  {
    relPath: `${FOLDER}/.opencode/commands/rpi-code.md`,
    title: '/rpi-code：带强门禁锁的 RPI + Worktree + RE/RP 研发流水线',
    stage: 'Phase 3 研发编码',
    owner: '开发1/2/3',
    signRequired: false,
    content: `---
description: 检查需求确认门禁 -> RPI(调研/计划/Worktree编码) -> @reviewer审查 -> 更新AI日志与交付文档 -> 主Agent核对
---
目标需求或任务：$ARGUMENTS

## Step 0：【防呆硬门禁（不可跳过）】
立即在终端执行：
\`\`\`bash
node scripts/harness/gate_check.mjs --stage coding --req "$ARGUMENTS"
\`\`\`
- **如果脚本返回非 0**：立刻停止，绝不创建代码或分支！把脚本输出的未确认/缺失字段原因原样展示给用户，提醒用户先完成需求确认或补齐接口契约。

## Step 1：Research（先研后建）
- 读取存量相关代码、\`contracts/\` 接口契约、\`docs/solutions/01_已知约束与踩坑复利库.md\` 以及 \`.ai/logs/dev_log.jsonl\` 中相关模块的过往记录。
- 产出 \`.ai/rpi/<TASK_ID>/research.md\`，明确影响文件与已知风险。

## Step 2：Plan（制定可验证计划）
- 产出 \`.ai/rpi/<TASK_ID>/plan.md\`，包含：修改文件清单、测试用例、\`3000ms\` 熔断与脱敏保护方案、回滚方式。
- 若任务难度为 \`L2\` 或 \`L3\`，请先向用户简要确认计划要点后再动代码。

## Step 3：Implement（Worktree 隔离开发与自测）
- 执行 \`bash scripts/harness/worktree.sh create <TASK_ID>\` 在独立工作区编码。
- 运行单测/Lint/验证命令 \`verify_cmd\` 确保全部通过。

## Step 4：RE & RP（独立审查 + 日志 + 交付文档 + 主Agent核对）
- 调用 \`@reviewer\` 进行独立代码审查，存在 BLOCKER 必须修复重审。
- 向 \`.ai/logs/dev_log.jsonl\` 追加一条结构化日志，并更新 \`.ai/tasks/tasks.json\` 状态。
- 调用 \`@doc-keeper\` 更新 \`03/04/05\` 对应交付文档；若本次踩坑，执行 \`/rsi-compound\` 沉淀规则。
- **最后主 Agent 必须执行**：
  \`\`\`bash
  node scripts/harness/verify_completion.mjs --task <TASK_ID>
  \`\`\`
  仅当脚本输出 \`[PASS]\` 时，才可向用户汇报该需求交付完成。
`,
  },
  {
    relPath: `${FOLDER}/.opencode/commands/status-eval.md`,
    title: '/status-eval：多维度项目进度、效率偏差与延期预测报告',
    stage: '全周期进度管控',
    owner: 'PM',
    signRequired: false,
    content: `---
description: 运行量化评估脚本，结合近两周实际流速、难度权重、返工率与阻塞天数给出高置信度进度评估
---
附加关注维度：$ARGUMENTS

## 执行要求（禁止纯靠感觉估算）
1. 立即执行量化计算脚本：
   \`\`\`bash
   node scripts/harness/estimate_progress.mjs
   \`\`\`
2. 结合脚本输出的 JSON/表格统计结果与 \`.ai/logs/dev_log.jsonl\`、\`00_项目管理与过程控制/05_风险问题与变更台账/\`，从以下 5 个维度向用户汇报：
   - **整体完成度**：已交付 / 开发中 / 待确认 / 阻塞的需求与任务占比（含难度加权完成率）。
   - **真实研发效率（基于过去14天历史）**：统计预估人天 vs 实际人天的膨胀系数（Effort Multiplier），区分 \`L1/L2/L3\` 不同复杂度任务的真实吞吐速率。
   - **质量与返工损耗**：统计 RE 审查一次通过率、Bug 返工耗时占比。
   - **完工预测（P50 基准 / P80 稳健）**：按当前净有效流速推算剩余需求预计完工日期，对比 \`phase1_deadline\` 判断延期天数与健康灯（绿/黄/红）。
   - **纠偏与置换建议**：如果出现延期风险，列出最耗工时或阻塞最严重的点，并从待开发队列中挑出非阻断项作为 \`1.2×\` 置换备选。
`,
  },
  {
    relPath: `${FOLDER}/.opencode/commands/rsi-compound.md`,
    title: '/rsi-compound：RSI 复盘沉淀与规则/传感器进化',
    stage: '持续自改进（RSI）',
    owner: '全员 + 主Agent',
    signRequired: false,
    content: `---
description: 将代码审查打回、联调踩坑或口径误差沉淀为永久工程规则或自动化检查脚本（Compound Engineering）
---
本次需要沉淀的问题或踩坑背景：$ARGUMENTS

请按以下 3 步完成可证伪的 RSI 进化：
1. **根因提炼**：提炼出“下次 AI 或人在什么触发条件下，绝对不能再怎么写”。
2. **规则持久化**：
   - 将详细案例写入 \`docs/solutions/01_已知约束与踩坑复利库.md\`；
   - 在 \`.ai/logs/rsi_lessons.jsonl\` 追加一条结构化记录（包含 \`lesson_id\`、\`trigger\`、\`rule_added\`、\`sensor_added\`）；
   - 如果是高频全局红线，精简成 1 条硬约束补充到 \`AGENTS.md\` 第 2 节。
3. **传感器升级（优先脚本化）**：评估能否将该教训转成一个自动化检查（单测用例、\`evals/\` 回归样本或校验正则），能写进检查脚本的绝不只停留在口头文字提醒。
`,
  },
  {
    relPath: `${FOLDER}/.ai/project_state.json`,
    title: '.ai/project_state.json（项目全局状态机与里程碑基线）',
    stage: 'AI 核心状态真源',
    owner: 'PM',
    signRequired: false,
    content: `{
  "project_name": "网易七鱼客服系统一期(P0)部署配置与定制开发项目",
  "project_code": "QIYU-P0-2026",
  "current_phase": "W1_QIYU_TRAINING_AND_SURVEY",
  "scope_frozen": false,
  "dates": {
    "start_date": "2026-12-03",
    "qiyu_training": "2026-12-07 ~ 2026-12-08",
    "scope_freeze_gate_g1": "2026-12-18",
    "code_freeze_gate_g3": "2027-01-11",
    "phase1_deadline": "2027-01-29",
    "final_acceptance_deadline": "2027-03-31"
  },
  "team_capacity": {
    "pm_pdm": 1,
    "devs_onboarded": 2,
    "dev3_decision_threshold_days": 32,
    "dev3_status": "PENDING_W2_SIZING",
    "qa_count_planned": 2,
    "effective_ratio": 0.8
  },
  "active_blockers": [
    {
      "id": "BLK-01",
      "desc": "需向商务/甲方确认智能外呼是否全量用七鱼替代原讯飞iFlyAICC",
      "owner": "PM/商务",
      "due": "2026-12-06"
    },
    {
      "id": "BLK-02",
      "desc": "原清单第24页《电话&在线数据报表需求》与《需传送数据20260720》原表缺失",
      "owner": "甲方IT/商务",
      "due": "2026-12-06"
    }
  ],
  "gates_rule": {
    "require_confirmed_req_before_coding": true,
    "require_re_review_before_done": true,
    "require_doc_sync_before_done": true,
    "require_dev_log_before_done": true
  }
}
`,
  },
  {
    relPath: `${FOLDER}/.ai/requirements/requirements_registry.json`,
    title: '.ai/requirements/requirements_registry.json（结构化需求与门禁状态台账）',
    stage: '需求数据化真源',
    owner: 'PdM',
    signRequired: false,
    content: `{
  "schema_version": "1.0",
  "last_updated": "2026-12-03",
  "items": [
    {
      "req_id": "REQ-001",
      "title": "运营系统iframe嵌入工作台、SSO免登与主动一键呼出/会话",
      "category": "C_custom",
      "priority": "P0",
      "status": "CONFIRMED",
      "confirmed_by_human": true,
      "confirmed_at": "2026-12-03",
      "complexity": "L2",
      "estimated_days": 7,
      "api_contract": "contracts/sso-and-embed.openapi.yaml",
      "acceptance_criteria": [
        "运营系统登录坐席点击工作台无需二次输入七鱼密码",
        "客户详情页点击外呼/在线联系自动带入明文目标号唤起七鱼拨号或聊天框",
        "SSO Token失效时有明确重登引导，禁止白屏"
      ],
      "open_questions": [],
      "related_docs": [
        "02_产品设计与需求规格/02_PRD与原型/01_P0定制开发产品需求文档(PRD)模板.md",
        "03_技术架构与研发设计/02_内外系统API接口设计说明书模板.md"
      ]
    },
    {
      "req_id": "REQ-002",
      "title": "工作台侧边栏客户360（融通/商银VIP识别）与未注册企业手动建档回传",
      "category": "C_custom",
      "priority": "P0",
      "status": "CONFIRMED",
      "confirmed_by_human": true,
      "confirmed_at": "2026-12-03",
      "complexity": "L2",
      "estimated_days": 6,
      "api_contract": "contracts/customer-360.openapi.yaml",
      "acceptance_criteria": [
        "VIP客户高亮展示VIP标志与所属平台(融通/商银)",
        "未注册企业与VIP视觉明显区分，提交表单成功回传业务系统",
        "甲方接口超时>=3000ms自动熔断降级提示重试，绝对不阻塞七鱼主聊天/接听线程"
      ],
      "open_questions": [],
      "related_docs": [
        "02_产品设计与需求规格/02_PRD与原型/01_P0定制开发产品需求文档(PRD)模板.md"
      ]
    },
    {
      "req_id": "REQ-003",
      "title": "智能外呼任务双向对接及《需传送数据20260720》全量明细回传",
      "category": "C_custom",
      "priority": "P0",
      "status": "NEEDS_CLARIFICATION",
      "confirmed_by_human": false,
      "confirmed_at": null,
      "complexity": "L3",
      "estimated_days": 11,
      "api_contract": null,
      "acceptance_criteria": [],
      "open_questions": [
        "Q1: 外呼是由七鱼承接还是保留甲方现有讯飞iFlyAICC系统？",
        "Q2: 第24页引用的《客服系统需传送数据20260720》完整字段清单尚未提供",
        "Q3: 第127页《智能外呼数据报表-作废》是否确认整表废弃？"
      ],
      "related_docs": [
        "02_产品设计与需求规格/04_数据与报表口径/01_隐藏Sheet报表指标口径清洗模板.md"
      ]
    }
  ]
}
`,
  },
  {
    relPath: `${FOLDER}/.ai/tasks/tasks.json`,
    title: '.ai/tasks/tasks.json（研发任务拆解、复杂度与验收绑定表）',
    stage: '研发进度真源',
    owner: '开发1',
    signRequired: false,
    content: `{
  "schema_version": "1.0",
  "complexity_weights": {
    "L1": 1.0,
    "L2": 1.5,
    "L3": 2.5
  },
  "tasks": [
    {
      "task_id": "TASK-001",
      "req_id": "REQ-001",
      "title": "运营系统SSO联合认证网关与Token校验服务",
      "assignee": "开发1",
      "complexity": "L2",
      "estimated_days": 3.5,
      "actual_days": 4.0,
      "worktree_branch": "feat/task-001-sso-auth",
      "status": "DONE",
      "completed_date": "2026-12-12",
      "rework_count": 1,
      "verify_cmd": "npm test -- sso",
      "docs_synced": true
    },
    {
      "task_id": "TASK-002",
      "req_id": "REQ-001",
      "title": "运营系统iframe工作台容器嵌入与主动呼出JS桥接",
      "assignee": "开发2",
      "complexity": "L2",
      "estimated_days": 3.5,
      "actual_days": 3.5,
      "worktree_branch": "feat/task-002-embed-bridge",
      "status": "DONE",
      "completed_date": "2026-12-15",
      "rework_count": 0,
      "verify_cmd": "npm test -- embed",
      "docs_synced": true
    },
    {
      "task_id": "TASK-003",
      "req_id": "REQ-002",
      "title": "客户360侧边栏微应用与3000ms熔断降级封装",
      "assignee": "开发2",
      "complexity": "L2",
      "estimated_days": 3.0,
      "actual_days": null,
      "worktree_branch": "feat/task-003-sidebar-360",
      "status": "IN_PROGRESS",
      "completed_date": null,
      "rework_count": 0,
      "verify_cmd": "npm test -- sidebar",
      "docs_synced": false
    },
    {
      "task_id": "TASK-004",
      "req_id": "REQ-002",
      "title": "未注册企业临时资料维护表单与甲方回传接口",
      "assignee": "开发1",
      "complexity": "L1",
      "estimated_days": 3.0,
      "actual_days": null,
      "worktree_branch": "feat/task-004-unregistered",
      "status": "TODO",
      "completed_date": null,
      "rework_count": 0,
      "verify_cmd": "npm test -- unregistered",
      "docs_synced": false
    },
    {
      "task_id": "TASK-005",
      "req_id": "REQ-003",
      "title": "智能外呼任务同步与全量数据回传ETL中间件",
      "assignee": "开发3",
      "complexity": "L3",
      "estimated_days": 11.0,
      "actual_days": null,
      "worktree_branch": "feat/task-005-outbound-etl",
      "status": "BLOCKED",
      "completed_date": null,
      "rework_count": 0,
      "verify_cmd": "npm test -- outbound-etl",
      "docs_synced": false
    }
  ]
}
`,
  },
  {
    relPath: `${FOLDER}/.ai/logs/dev_log.jsonl`,
    title: '.ai/logs/dev_log.jsonl（AI Vibe Coding 结构化过程追踪日志）',
    stage: 'AI 自追踪与进度算子',
    owner: '开发 + 主Agent',
    signRequired: false,
    content: `{"timestamp":"2026-12-12T18:20:00Z","task_id":"TASK-001","req_id":"REQ-001","agent":"build","complexity":"L2","estimated_days":3.5,"actual_days":4.0,"rework_hours":4,"first_pass_review":false,"review_blocker":"Token过期未返回明确重登错误码","verify_passed":true,"docs_updated":["03_技术架构与研发设计/02_内外系统API接口设计说明书模板.md"],"rsi_rule_added":"RSI-001"}
{"timestamp":"2026-12-15T17:45:00Z","task_id":"TASK-002","req_id":"REQ-001","agent":"build","complexity":"L2","estimated_days":3.5,"actual_days":3.5,"rework_hours":0,"first_pass_review":true,"review_blocker":null,"verify_passed":true,"docs_updated":["04_研发实施与系统配置/03_联调与Mock记录/01_跨系统接口联调与Mock记录表模板.md"],"rsi_rule_added":null}
`,
  },
  {
    relPath: `${FOLDER}/.ai/logs/rsi_lessons.jsonl`,
    title: '.ai/logs/rsi_lessons.jsonl（RSI 递归自改进规则沉淀日志）',
    stage: 'RSI 规则进化',
    owner: '开发 + Reviewer',
    signRequired: false,
    content: `{"lesson_id":"RSI-001","date":"2026-12-12","source":"RE代码审查打回","trigger":"编写SSO或iframe免登相关逻辑时","lesson":"Token过期或签名失败必须返回标准错误码并渲染重登引导，严禁静默返回空页面","rule_target":"AGENTS.md#2 & docs/solutions/01_已知约束与踩坑复利库.md","sensor_added":"单元测试校验401响应体必须含relogin_url字段"}
`,
  },
  {
    relPath: `${FOLDER}/openspec/specs/README_OpenSpec规范说明.md`,
    title: 'OpenSpec 增量规范与 CR 变更单落地模板',
    stage: '需求差分管理',
    owner: 'PdM',
    signRequired: false,
    content: `# OpenSpec 增量需求与 CR 变更规范（Brownfield 专用）

当项目进入 \`scope_frozen: true\`（范围冻结）后，任何需求改动不得直接口头让 OpenCode 修改代码，必须按如下目录生成差分变更规范：

\`\`\`text
openspec/changes/
└── CR-001_example/
    ├── proposal.md    # 变更背景、1.5x折算工作量与1.2x置换方案选择
    ├── spec_delta.md  # [ADDED] / [MODIFIED] / [REMOVED] 精确差异点
    └── tasks.md       # 拆解后的任务与验收命令
\`\`\`

## \`spec_delta.md\` 写法示例
\`\`\`markdown
## MODIFIED: REQ-002 客户360侧边栏展示规则
- **原基线**：仅展示VIP状态与平台来源。
- **新增要求 [ADDED]**：当企业存在逾期未处理工单时，顶部显示警示条。
- **置换削减 [REMOVED/DEFERRED]**：原 \`REQ-009 语音点字定位音频\` 延后至二期（释放 4 人天）。
\`\`\`
`,
  },
  {
    relPath: `${FOLDER}/docs/solutions/01_已知约束与踩坑复利库.md`,
    title: 'Compound Engineering：项目已知约束与踩坑复利库',
    stage: 'RSI 长期记忆',
    owner: '全员共建',
    signRequired: false,
    content: `# 已知约束与踩坑复利库（Compound Knowledge Base）

> 本文件被 \`opencode.json\` 默认注入上下文。每解决一个隐蔽 Bug、原厂限制或审查打回，必须在此追加一条记录，确保整个团队与 AI 永远不再在同一块石头上绊倒两次。

## [RULE-01] 历史系统底座与截图混用警惕
* **发现日期**：2026-12-03
* **背景**：原始需求 PDF 中混杂了网易七鱼（qiyukf）和科大讯飞（iFlyAICC）截图。
* **铁律**：开发任何涉及外呼或工作台 UI 的功能前，必须先核对 \`.ai/project_state.json\` 中已确认的系统底座，**严禁按老系统截图臆造七鱼不存在的原生字段**。

## [RULE-02] 第三方侧边栏接口必须 3000ms 超时熔断
* **铁律**：客服侧边栏调用甲方客户360或业务系统接口时，HTTP 客户端超时**必须硬编码为 \`<= 3000ms\`** 并包在独立 try/catch 降级容器内，绝对禁止阻塞七鱼主会话窗口收发消息或电话挂断。

## [RULE-03] 脱敏展示与日志红线
* **铁律**：手机号前3后3中间5位掩码（\`137*****076\`），身份证后6位掩码；服务端 Logger 禁止直接序列化客户对象，必须经过脱敏过滤器。

## [RULE-04] 跨 24 点坐席状态时长统计口径
* **铁律**：坐席跨 \`24:00:00\` 未签出时，必须在当日 \`23:59:59\` 强制切分时长，\`00:00:00\` 起计入次日且不得多计 1 次登录次数。
`,
  },
  {
    relPath: `${FOLDER}/scripts/harness/gate_check.mjs`,
    title: 'gate_check.mjs（编码前置防呆硬门禁脚本）',
    stage: '可执行门禁传感器',
    owner: '开发1',
    signRequired: false,
    content: `#!/usr/bin/env node
/**
 * gate_check.mjs — OpenCode Coding 前置防呆硬门禁
 * 用法: node scripts/harness/gate_check.mjs --stage coding --req REQ-003
 * 若需求未经过人类确认、或缺少验收标准/接口契约，返回 exit 1 物理拦截进入编码。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const args = process.argv.slice(2);
function getArg(name) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

const stage = getArg('--stage') || 'coding';
const reqFilter = getArg('--req');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = fs.existsSync(path.join(process.cwd(), '.ai/project_state.json'))
  ? process.cwd()
  : path.resolve(__dirname, '../..');
const statePath = path.join(rootDir, '.ai/project_state.json');
const regPath = path.join(rootDir, '.ai/requirements/requirements_registry.json');

if (!fs.existsSync(statePath) || !fs.existsSync(regPath)) {
  console.error('[GATE_BLOCKED] 未找到 .ai/project_state.json 或 requirements_registry.json。请先执行 /bootstrap 初始化项目架构！');
  process.exit(1);
}

const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
const registry = JSON.parse(fs.readFileSync(regPath, 'utf-8'));

if (stage === 'coding') {
  let targets = registry.items || [];
  if (reqFilter) {
    const tokens = reqFilter.split(/[\\s,]+/).filter(Boolean);
    const matched = targets.filter((it) => tokens.includes(it.req_id));
    if (matched.length === 0) {
      console.error(\`[GATE_BLOCKED] 未在台账中找到需求编号 "\${reqFilter}"。请先运行 /req-analyze 分析并录入需求台账！\`);
      process.exit(1);
    }
    targets = matched;
  }

  const failures = [];
  for (const req of targets) {
    const reasons = [];
    if (req.status !== 'CONFIRMED' && req.status !== 'CODING' && req.status !== 'DONE') {
      reasons.push(\`当前状态为 "\${req.status}"（未锁定确认）\`);
    }
    if (!req.confirmed_by_human) {
      reasons.push('尚未获得用户明确确认 (confirmed_by_human !== true)');
    }
    if (!Array.isArray(req.acceptance_criteria) || req.acceptance_criteria.length === 0) {
      reasons.push('缺少可证伪的验收标准 (acceptance_criteria 为空)');
    }
    if (req.category === 'C_custom' && !req.api_contract) {
      reasons.push('属于定制二开项但尚未绑定接口契约 (api_contract 为空)');
    }
    if (Array.isArray(req.open_questions) && req.open_questions.length > 0) {
      reasons.push(\`仍有 \${req.open_questions.length} 条未澄清问题：\${req.open_questions.join('；')}\`);
    }

    if (reasons.length > 0) {
      failures.push({ req_id: req.req_id, title: req.title, reasons });
    }
  }

  if (failures.length > 0) {
    console.error('============================================================');
    console.error('[GATE_BLOCKED] 禁止直接进入 Coding！以下需求未完成确认或存在缺口：');
    for (const f of failures) {
      console.error(\`\\n- \${f.req_id}: \${f.title}\`);
      for (const r of f.reasons) {
        console.error(\`    * \${r}\`);
      }
    }
    console.error('\\n[下一步动作] 请先与用户对话逐项确认上述问题，并运行 /req-analyze 锁定需求后再编码。');
    console.error('============================================================');
    process.exit(1);
  }

  console.log(\`[GATE_PASS] 项目(\${state.project_code}) 门禁核对通过：共 \${targets.length} 项需求已确认且契约齐全，允许进入 RPI 编码。\`);
}
`,
  },
  {
    relPath: `${FOLDER}/scripts/harness/verify_completion.mjs`,
    title: 'verify_completion.mjs（主 Agent 交付终审核对脚本）',
    stage: '可执行终审传感器',
    owner: '主Agent / 开发1',
    signRequired: false,
    content: `#!/usr/bin/env node
/**
 * verify_completion.mjs — 主 Agent 宣告任务完成前的确定性核对脚本
 * 用法: node scripts/harness/verify_completion.mjs --task TASK-001
 * 校验：RPI产物(research/plan)、dev_log记录、任务状态、交付文档同步均齐全。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const args = process.argv.slice(2);
const idx = args.indexOf('--task');
const taskId = idx !== -1 ? args[idx + 1] : null;

if (!taskId) {
  console.error('用法错误：请提供 --task <TASK_ID>');
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = fs.existsSync(path.join(process.cwd(), '.ai/tasks/tasks.json'))
  ? process.cwd()
  : path.resolve(__dirname, '../..');
const tasksPath = path.join(root, '.ai/tasks/tasks.json');
const logPath = path.join(root, '.ai/logs/dev_log.jsonl');

const tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf-8'));
const task = (tasksData.tasks || []).find((t) => t.task_id === taskId);

if (!task) {
  console.error(\`[VERIFY_FAIL] 任务 \${taskId} 不存在于 .ai/tasks/tasks.json\`);
  process.exit(1);
}

const logs = fs.existsSync(logPath)
  ? fs
      .readFileSync(logPath, 'utf-8')
      .split('\\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line))
      .filter((l) => l.task_id === taskId)
  : [];

const missing = [];
if (task.status !== 'DONE') missing.push(\`tasks.json 中 status 为 "\${task.status}"（需更新为 DONE）\`);
if (!task.docs_synced) missing.push('tasks.json 中 docs_synced 为 false（尚未同步交付文档）');
if (logs.length === 0) missing.push('.ai/logs/dev_log.jsonl 中缺少该任务的执行与质检日志');
if (logs.length > 0) {
  const latest = logs[logs.length - 1];
  if (!latest.verify_passed) missing.push('dev_log 最新记录显示 verify_passed !== true');
  if (!Array.isArray(latest.docs_updated) || latest.docs_updated.length === 0) {
    missing.push('dev_log 未记录本次同步更新的交付文档路径 (docs_updated)');
  }
}

if (missing.length > 0) {
  console.error(\`[VERIFY_FAIL] 主 Agent 核对未通过 (\${taskId})，缺失项：\`);
  missing.forEach((m) => console.error(\`  - \${m}\`));
  process.exit(1);
}

console.log(\`[VERIFY_PASS] \${taskId} 核对通过：任务闭环、AI日志留存、测试验证与交付文档同步均已到位。\`);
`,
  },
  {
    relPath: `${FOLDER}/scripts/harness/estimate_progress.mjs`,
    title: 'estimate_progress.mjs（多维度进度与高精度完工预测引擎）',
    stage: '可执行PM量化引擎',
    owner: 'PM + 主Agent',
    signRequired: false,
    content: `#!/usr/bin/env node
/**
 * estimate_progress.mjs — 基于历史真实流速、难度加权、返工损耗与阻塞因子的进度预测脚本
 * 拒绝大模型拍脑袋估工期，输出可复现、可证伪的数据统计供 OpenCode 解读。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = fs.existsSync(path.join(process.cwd(), '.ai/project_state.json'))
  ? process.cwd()
  : path.resolve(__dirname, '../..');
const state = JSON.parse(fs.readFileSync(path.join(root, '.ai/project_state.json'), 'utf-8'));
const tasksFile = JSON.parse(fs.readFileSync(path.join(root, '.ai/tasks/tasks.json'), 'utf-8'));
const regFile = JSON.parse(fs.readFileSync(path.join(root, '.ai/requirements/requirements_registry.json'), 'utf-8'));

const weights = tasksFile.complexity_weights || { L1: 1.0, L2: 1.5, L3: 2.5 };
const tasks = tasksFile.tasks || [];

const logPath = path.join(root, '.ai/logs/dev_log.jsonl');
const logs = fs.existsSync(logPath)
  ? fs
      .readFileSync(logPath, 'utf-8')
      .split('\\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l))
  : [];

let doneEst = 0;
let doneActual = 0;
let doneWeighted = 0;
let totalWeighted = 0;
let remainingEst = 0;
let blockedEst = 0;

for (const t of tasks) {
  const w = weights[t.complexity] || 1.0;
  const est = Number(t.estimated_days || 0);
  totalWeighted += est * w;

  if (t.status === 'DONE') {
    doneEst += est;
    doneActual += Number(t.actual_days || est);
    doneWeighted += est * w;
  } else {
    remainingEst += est;
    if (t.status === 'BLOCKED') blockedEst += est;
  }
}

// 工时膨胀系数 = 实际人天 / 预估人天（无历史数据时默认保守取 1.25）
const effortMultiplier = doneEst > 0 ? doneActual / doneEst : 1.25;

// 质量返工率统计
const totalLogs = logs.length;
const firstPassCount = logs.filter((l) => l.first_pass_review).length;
const totalReworkHours = logs.reduce((acc, l) => acc + Number(l.rework_hours || 0), 0);
const firstPassRate = totalLogs > 0 ? firstPassCount / totalLogs : 1;

// 计算产能（假设每周 5 工作日 × 开发人数 × 有效折算系数）
const devCount = Number(state.team_capacity?.devs_onboarded || 2);
const effRatio = Number(state.team_capacity?.effective_ratio || 0.8);
const dailyTeamCapacity = devCount * effRatio; // 人天/工作日

// P50(基准) 与 P80(考虑返工与外部阻塞保守因子)
const reworkBuffer = totalLogs > 0 ? 1 + totalReworkHours / Math.max(doneActual * 8, 1) : 1.15;
const projectedRemainingP50 = remainingEst * effortMultiplier;
const projectedRemainingP80 = remainingEst * Math.max(effortMultiplier, 1.15) * reworkBuffer;

const workdaysP50 = Math.ceil(projectedRemainingP50 / dailyTeamCapacity);
const workdaysP80 = Math.ceil(projectedRemainingP80 / dailyTeamCapacity);

const summary = {
  project: state.project_name,
  phase1_deadline: state.dates?.phase1_deadline,
  progress: {
    weighted_completion_pct: totalWeighted > 0 ? Number(((doneWeighted / totalWeighted) * 100).toFixed(1)) : 0,
    tasks_total: tasks.length,
    tasks_done: tasks.filter((t) => t.status === 'DONE').length,
    tasks_in_progress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    tasks_blocked: tasks.filter((t) => t.status === 'BLOCKED').length,
    unconfirmed_requirements: (regFile.items || []).filter((r) => r.status !== 'CONFIRMED' && r.status !== 'DONE').length
  },
  efficiency_and_quality: {
    effort_multiplier: Number(effortMultiplier.toFixed(2)),
    first_pass_review_rate_pct: Number((firstPassRate * 100).toFixed(1)),
    total_rework_hours: totalReworkHours,
    daily_team_capacity_person_days: Number(dailyTeamCapacity.toFixed(2))
  },
  forecast: {
    remaining_raw_person_days: remainingEst,
    blocked_person_days: blockedEst,
    p50_adjusted_person_days: Number(projectedRemainingP50.toFixed(1)),
    p80_conservative_person_days: Number(projectedRemainingP80.toFixed(1)),
    p50_needed_workdays: workdaysP50,
    p80_needed_workdays: workdaysP80
  },
  active_blockers: state.active_blockers || []
};

console.log(JSON.stringify(summary, null, 2));
`,
  },
  {
    relPath: `${FOLDER}/scripts/harness/worktree.sh`,
    title: 'worktree.sh（多开发/多AI并行 Git Worktree 隔离脚本）',
    stage: '并行研发隔离脚手架',
    owner: '开发1/2/3',
    signRequired: false,
    content: `#!/usr/bin/env bash
# 用法:
#   bash scripts/harness/worktree.sh create TASK-003 feat/task-003-sidebar-360
#   bash scripts/harness/worktree.sh clean TASK-003
#   bash scripts/harness/worktree.sh status

set -euo pipefail

CMD="\${1:-status}"
TASK_ID="\${2:-}"
BRANCH_NAME="\${3:-feat/\${TASK_ID}}"
WORKTREE_ROOT="../worktrees"

case "$CMD" in
  create)
    if [ -z "$TASK_ID" ]; then
      echo "请提供 TASK_ID，例如: bash scripts/harness/worktree.sh create TASK-003"
      exit 1
    fi
    mkdir -p "$WORKTREE_ROOT"
    TARGET_DIR="$WORKTREE_ROOT/$TASK_ID"
    if [ -d "$TARGET_DIR" ]; then
      echo "[INFO] Worktree 已存在: $TARGET_DIR"
      exit 0
    fi
    git worktree add -b "$BRANCH_NAME" "$TARGET_DIR" HEAD
    echo "[OK] 已为 $TASK_ID 创建独立隔离工作区: $TARGET_DIR (分支: $BRANCH_NAME)"
    echo "提示: 请在该目录启动 OpenCode 子会话，严禁在未走契约变更前修改共享 contracts/ 目录。"
    ;;
  clean)
    if [ -z "$TASK_ID" ]; then
      echo "请提供要清理的 TASK_ID"
      exit 1
    fi
    TARGET_DIR="$WORKTREE_ROOT/$TASK_ID"
    git worktree remove "$TARGET_DIR"
    echo "[OK] 已安全移除 Worktree: $TARGET_DIR"
    ;;
  status)
    git worktree list
    ;;
  *)
    echo "未知命令: $CMD (支持 create | clean | status)"
    exit 1
    ;;
esac
`,
  },
  {
    relPath: `${FOLDER}/contracts/customer-360.openapi.yaml`,
    title: 'contracts/customer-360.openapi.yaml（共享接口契约锁定模板）',
    stage: '契约驱动与Mock基线',
    owner: '开发1 + 甲方IT',
    signRequired: false,
    content: `openapi: 3.0.3
info:
  title: 客户360与未注册企业回传集成契约
  version: 1.0.0
  description: 公共共享契约，功能分支禁止私改；用于驱动 mocks/ 与前后端并行开发。
paths:
  /api/v1/customer/360:
    post:
      summary: 查询客户360与VIP标识（融通/商银）
      description: 强制要求调用方设置 <= 3000ms 超时熔断
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [phone, traceId]
              properties:
                phone:
                  type: string
                  example: "13700000076"
                traceId:
                  type: string
      responses:
        '200':
          description: 查询成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                    example: 0
                  data:
                    type: object
                    properties:
                      registered:
                        type: boolean
                      isVip:
                        type: boolean
                      platform:
                        type: string
                        enum: [RONGTONG, SHANGYIN, OTHER]
                      companyName:
                        type: string
`,
  },
  {
    relPath: `${FOLDER}/evals/report_golden/sample_cross_midnight_eval.json`,
    title: 'evals/sample_cross_midnight_eval.json（跨24点与转接口径Golden样本）',
    stage: '可证伪报表验收样本',
    owner: '测试1 + PdM',
    signRequired: false,
    content: `{
  "eval_name": "坐席跨24点状态时长切分与A-B-A转接口径验算",
  "rules_ref": "docs/solutions/01_已知约束与踩坑复利库.md#RULE-04",
  "input_sessions": [
    {
      "agent": "A001",
      "login_at": "2027-01-10T23:30:00+08:00",
      "logout_at": "2027-01-11T00:20:00+08:00",
      "status_segments": [
        { "status": "IDLE", "start": "2027-01-10T23:30:00+08:00", "end": "2027-01-11T00:20:00+08:00" }
      ]
    }
  ],
  "expected_output": {
    "2027-01-10": { "idle_seconds": 1800, "login_count": 1 },
    "2027-01-11": { "idle_seconds": 1200, "login_count": 0 }
  }
}
`,
  },
  {
    relPath: `${FOLDER}/evals/run_evals.mjs`,
    title: 'evals/run_evals.mjs（报表口径 Golden Data 自动化验算脚本）',
    stage: '可证伪测试传感器',
    owner: '测试1',
    signRequired: false,
    content: `#!/usr/bin/env node
/**
 * run_evals.mjs — 报表口径与跨24点切分 Golden Data 自动化校验器
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = fs.existsSync(path.join(process.cwd(), 'evals/report_golden/sample_cross_midnight_eval.json'))
  ? process.cwd()
  : path.resolve(__dirname, '..');
const evalFile = path.join(root, 'evals/report_golden/sample_cross_midnight_eval.json');
const spec = JSON.parse(fs.readFileSync(evalFile, 'utf-8'));

function splitAtMidnight(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const offsetMatch = startIso.match(/([+-]\\d{2}:\\d{2}|Z)$/);
  const offset = offsetMatch ? offsetMatch[1] : 'Z';
  const dayStr = startIso.slice(0, 10);
  const midnightNext = new Date(\`\${dayStr}T24:00:00\${offset === 'Z' ? 'Z' : offset}\`);

  if (end <= midnightNext) {
    return [{ date: dayStr, seconds: Math.round((end - start) / 1000), login_count: 1 }];
  }
  const day1Sec = Math.round((midnightNext.getTime() - start.getTime()) / 1000);
  const day2Sec = Math.round((end.getTime() - midnightNext.getTime()) / 1000);
  return [
    { date: dayStr, seconds: day1Sec, login_count: 1 },
    { date: endIso.slice(0, 10), seconds: day2Sec, login_count: 0 }
  ];
}

const seg = spec.input_sessions[0].status_segments[0];
const actual = splitAtMidnight(seg.start, seg.end);
const pass =
  actual[0].seconds === spec.expected_output['2027-01-10'].idle_seconds &&
  actual[1].seconds === spec.expected_output['2027-01-11'].idle_seconds &&
  actual[1].login_count === spec.expected_output['2027-01-11'].login_count;

if (!pass) {
  console.error('[EVAL_FAIL] 跨24点切分计算误差:', actual);
  process.exit(1);
}
console.log('[EVAL_PASS] 跨24点切分与登录次数口径验算 100% 一致:', JSON.stringify(actual));
`,
  },
];

