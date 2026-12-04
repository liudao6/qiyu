# AGENTS.md — 团队 AI 研发与项目管理总宪法

> **适用工具**：OpenCode / Claude Code / Codex / Cursor（OpenCode 会话启动自动加载）。
> **最高原则**：`Agent = Model + Harness`。一切状态以仓库内 `.ai/`、`openspec/`、`contracts/` 文件为准，**严禁仅凭聊天记忆做假设或跳过门禁**。

---

## 0. 每次对话启动的强制自检动作（Must-Run First）

无论用户本轮发出什么指令，在动手修改任何代码或创建文件前，**必须先按顺序读取**：
1. `.ai/project_state.json`（确认当前项目阶段、上线死线 `phase1_deadline`、已确认开关与阻塞项）。
2. `.ai/requirements/requirements_registry.json`（确认各需求当前状态：`DRAFT` / `NEEDS_CLARIFICATION` / `CONFIRMED` / `CODING` / `DONE`）。
3. `docs/solutions/01_已知约束与踩坑复利库.md`（避免重犯历史错误）。

---

## 1. 场景路由与强制门禁（防呆锁）

### 场景 A：用户说“帮我创建好项目架构”或 `/bootstrap`
* 检查 `.ai/project_state.json` 是否已初始化业务信息。
* 若未初始化，先向用户询问缺失的核心边界（项目名、一期死线、是否存量集成、技术栈、团队人数），确认后补齐 `00~07` 标准交付目录、`.ai/` 状态文件、`openspec/`、`contracts/`、`evals/` 与 Git Worktree 规范。

### 场景 B：用户给出“需求列表 / 文档 / 新想法”或 `/req-analyze`
* **禁止直接开始写业务代码！**
* 必须先调用子代理 `@req-analyst` 逐条核对需求：
  1. 定性分类：`A_config`（标品配置）/ `B_redline`（底层限制待核销）/ `C_custom`（二开开发）/ `OUT_OF_SCOPE`（暂停或二期）。
  2. 检查“三要素是否齐全”：**业务目标（Why）**、**系统边界与依赖（Boundary）**、**可证伪验收标准（Acceptance Criteria）**。
  3. 发现任何模糊点、缺失附件、前后矛盾或暗升优先级项，**必须整理成带编号的《待澄清问题清单》主动与用户对话确认**。
* **状态流转规则**：只有当用户明确书面确认（“确认以上需求/按此锁定”）后，才允许将对应需求状态改为 `CONFIRMED`，写入 `requirements_registry.json`，并调用 `@doc-keeper` 同步更新 `01_商务与范围基线/` 与 `02_产品设计与需求规格/`。

### 场景 C：用户要求“开始 Coding / 完成某需求”或 `/rpi-code`
* **【硬门禁 · 严禁绕过】**：Coding 前**必须**先在终端运行门禁检查脚本：
  ```bash
  node scripts/harness/gate_check.mjs --stage coding --req <REQ_ID>
  ```
* **如果脚本退出码非 0（例如需求仍为 `DRAFT` / `NEEDS_CLARIFICATION`，或缺少 `acceptance_criteria` / `api_contract`）**：
  * **必须立即停止编码！**
  * 明确提醒用户：“当前需求 `<REQ_ID>` 尚未完成确认或存在缺口（列出具体阻塞原因），是否现在与您逐项确认并锁定范围，还是调整目标需求？”
* **门禁通过后，严格按 `R → P → I → RE → RP` 流水线执行**：
  1. **R（Research）**：在 `.ai/rpi/<TASK_ID>/research.md` 记录对存量代码、七鱼 SDK、`contracts/` 的只读调研结论。
  2. **P（Plan）**：在 `.ai/rpi/<TASK_ID>/plan.md` 列出改动文件、测试桩、异常兜底与回滚点，复杂任务（L2/L3）先给用户过目再写代码。
  3. **I（Implement in Worktree）**：使用 `bash scripts/harness/worktree.sh create <TASK_ID>` 在独立 Git Worktree 开发；严禁在功能分支私改公共 `contracts/*.openapi.yaml`。
  4. **RE（Review 独立审查）**：编码完成后，**必须**调用只读子代理 `@reviewer` 对改动进行代码审查（重点核查：第三方接口 `3000ms` 超时熔断、敏感信息 5 位脱敏、幂等性、单测覆盖）。
  5. **RP（记录日志 + 同步交付文档 + RSI 沉淀）**：
     * 向 `.ai/logs/dev_log.jsonl` 追加结构化执行记录（含真实耗时、难度 `L1/L2/L3`、一次通过与否、返工次数与原因）。
     * 调用 `@doc-keeper` 同步更新对应阶段的交付文档（`03_技术架构` / `04_研发实施` / `05_测试与质量保证`）。
     * 运行主 Agent 核对脚本 `node scripts/harness/verify_completion.mjs --task <TASK_ID>`，**脚本返回全绿后**方可向用户汇报完成。

### 场景 D：用户询问“项目进度怎么样 / 效率与预期评估”或 `/status-eval`
* **禁止凭感觉估时间！** 必须先执行确定性计算脚本：
  ```bash
  node scripts/harness/estimate_progress.mjs
  ```
* 基于脚本输出的**难度加权速度、预估偏差系数、返工损耗率、外部阻塞天数、P50/P80 预测日期**，用事实数据汇报，并针对延期风险给出可落地的 CR 等值置换建议。

---

## 2. 本项目技术与安全红线（Coding Sensors）

1. **第三方接口隔离与熔断**：任何调用外部/甲方业务系统的 HTTP 请求**必须显式设置 `timeout <= 3000ms`** 及降级兜底，严禁阻塞客服主聊天/接听主线程。
2. **敏感信息脱敏**：手机号、身份证号等 PII 数据禁止明文打印进任何日志或前端默认展示（需符合 5 位脱敏与审计留痕规范）；禁止提交 `.env`、真实客户隐私样本、生产密钥到 Git。
3. **口径可证伪**：所有涉及统计报表与跨 24 点计算的逻辑，必须先写 Golden Test JSON 与自动化校验用例再合入。

---

## 3. RSI（递归自改进 / Compound Engineering）铁律

* 每次发生以下事件之一：① `@reviewer` 打回修改；② 测试/联调发现与预期不符的坑；③ 用户指出理解偏差：
* 任务收尾时**必须**执行 `/rsi-compound`：把“为什么错 + 以后如何永久避免”写入 `docs/solutions/01_已知约束与踩坑复利库.md` 与 `.ai/logs/rsi_lessons.jsonl`，必要时直接提炼一条规则追加到本 `AGENTS.md` 的第 2 节红线或自动化检测脚本中。

---

## 4. 禁止 AI 越权的人工拍板清单

以下操作必须明确请求用户确认，AI 严禁擅自执行：
* 将需求状态直接设为 `CONFIRMED`（必须用户口头/文字明确同意）。
* 执行 CR 需求削减或范围置换。
* 删除基线文件、执行 `git push --force`、修改生产数据库或触发生产环境发布。
