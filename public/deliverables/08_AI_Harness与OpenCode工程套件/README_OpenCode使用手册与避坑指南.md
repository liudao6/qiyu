# OpenCode + AI Harness 开箱即用指南（历史项目二开 & 团队协作版）

> **设计目标**：将当前目录内除本 `README` 之外的所有文件（`AGENTS.md`、`opencode.json`、`.opencode/`、`.ai/`、`openspec/`、`docs/solutions/`、`scripts/harness/`）直接解压/复制到你的**目标工程根目录**，即刻拥有可证伪、防呆锁、自动更新文档、带 RSI 自改进与高精度进度评估的 OpenCode 工程体系。

---

## 一、 核心目录结构（解压到目标仓库根目录后）

```text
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
```

---

## 二、 日常对 OpenCode 怎么下指令？（自然语言 & 斜杠命令均可）

1. **项目初始化（第 1 天）**
   * 对 OpenCode 说：`帮我创建好项目架构`（或直接输入 `/bootstrap`）
   * OpenCode 会自动读取 `AGENTS.md`，检查 `.ai/project_state.json`，向你确认上线死线、技术栈与存量目录，生成 `00~07` 标准交付目录与工程基线。

2. **丢入客户需求列表（如 Excel/PDF）**
   * 对 OpenCode 说：`这是用户的需求列表，帮我分析并拆解：<文件路径>`（或输入 `/req-analyze <路径>`）
   * OpenCode 会先判定项目阶段，调用 `@req-analyst` 拆解 **A标品配置 / B底层红线 / C二开 / OUT排除**，列出所有**不清晰、缺附件、缺验收标准**的问题与你多轮对话。**未获你明确回复确认前，需求状态保持 `NEEDS_CLARIFICATION`，禁止进入编码。**

3. **防呆验证（如果你忘了确认需求就直接喊 AI 写代码）**
   * 哪怕你直接说：`按刚才那个需求直接写代码`，OpenCode 也会被 `AGENTS.md` 强制先执行 `node scripts/harness/gate_check.mjs --stage coding`，脚本检测到状态不是 `CONFIRMED` 会直接报错拦截，OpenCode 会当场提醒你：“该需求尚未完成确认，存在 X 个未澄清点，请确认后再开发”。

4. **审核通过后正式 Coding**
   * 对 OpenCode 说：`需求已确认，开始完成 REQ-001 和 REQ-002`（或 `/rpi-code REQ-001`）
   * OpenCode 自动在独立 `git worktree` 中按 **R(调研存量接口) → P(出方案) → I(写代码+跑Mock/单测) → RE(@reviewer 独立审查) → RP(写 dev_log.jsonl + @doc-keeper 同步 03/04/05 交付文档)** 执行，最后由主 Agent 跑 `verify_completion.mjs` 核对通过才汇报完成。

5. **1周 / 2周 / 1个月后查项目进度**
   * 对 OpenCode 说：`项目进度怎么样？结合前两周效率和难度评估一下`（或 `/status-eval`）
   * OpenCode 会运行 `node scripts/harness/estimate_progress.mjs`，结合历史任务的**复杂度权重（L1/L2/L3）、预估vs实际工时膨胀系数、一次过测率与返工占比、外部阻塞天数**，算出高置信度的 **P50/P80 预计完工日**，如果会撞上春节上线死线，会自动列出建议用 `1.2×` 置换法则砍掉的候选筹码。

---

## 三、 我帮你额外补齐的 6 个“容易遗漏但致命”的工程兜底

1. **数学计算不靠 LLM 拍脑袋，靠确定性脚本**：进度预测、工时膨胀系数、需求门禁全部做成 `scripts/harness/*.mjs`，模型只负责解读脚本输出，杜绝大模型“瞎估算日期”。
2. **独立只读审查（防“自己写自己夸”）**：`.opencode/agents/reviewer.md` 与 `.opencode/agents/req-analyst.md` 严格禁止写源码，用独立上下文窗口专门找漏洞。
3. **跨会话防丢失交接（Handover）**：每次任务完成必须落盘 `dev_log.jsonl`，防止第 3 个开发或新开会话接手时失忆。
4. **共享契约锁（防 Worktree 合并冲突）**：多个开发开 Worktree 并发时，禁止功能分支私改 `contracts/*.openapi.yaml` 与 `AGENTS.md` 公共部分，改公共契约必须单独提变更。
5. **金融数据脱敏与密钥防泄漏铁律**：`opencode.json` 默认对 `.env*`、生产密钥、真实客户明文样本加保护，CI/审查严格扫描日志脱敏与 `3000ms` 接口超时熔断。
6. **人机最终拍板边界**：AI **绝不**替你做 4 件事——需求终态确认、CR 等值置换拍板、生产环境部署/删库操作、给甲方发的最终签字件。
