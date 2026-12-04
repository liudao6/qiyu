---
description: 检查需求确认门禁 -> RPI(调研/计划/Worktree编码) -> @reviewer审查 -> 更新AI日志与交付文档 -> 主Agent核对
---
目标需求或任务：$ARGUMENTS

## Step 0：【防呆硬门禁（不可跳过）】
立即在终端执行：
```bash
node scripts/harness/gate_check.mjs --stage coding --req "$ARGUMENTS"
```
- **如果脚本返回非 0**：立刻停止，绝不创建代码或分支！把脚本输出的未确认/缺失字段原因原样展示给用户，提醒用户先完成需求确认或补齐接口契约。

## Step 1：Research（先研后建）
- 读取存量相关代码、`contracts/` 接口契约、`docs/solutions/01_已知约束与踩坑复利库.md` 以及 `.ai/logs/dev_log.jsonl` 中相关模块的过往记录。
- 产出 `.ai/rpi/<TASK_ID>/research.md`，明确影响文件与已知风险。

## Step 2：Plan（制定可验证计划）
- 产出 `.ai/rpi/<TASK_ID>/plan.md`，包含：修改文件清单、测试用例、`3000ms` 熔断与脱敏保护方案、回滚方式。
- 若任务难度为 `L2` 或 `L3`，请先向用户简要确认计划要点后再动代码。

## Step 3：Implement（Worktree 隔离开发与自测）
- 执行 `bash scripts/harness/worktree.sh create <TASK_ID>` 在独立工作区编码。
- 运行单测/Lint/验证命令 `verify_cmd` 确保全部通过。

## Step 4：RE & RP（独立审查 + 日志 + 交付文档 + 主Agent核对）
- 调用 `@reviewer` 进行独立代码审查，存在 BLOCKER 必须修复重审。
- 向 `.ai/logs/dev_log.jsonl` 追加一条结构化日志，并更新 `.ai/tasks/tasks.json` 状态。
- 调用 `@doc-keeper` 更新 `03/04/05` 对应交付文档；若本次踩坑，执行 `/rsi-compound` 沉淀规则。
- **最后主 Agent 必须执行**：
  ```bash
  node scripts/harness/verify_completion.mjs --task <TASK_ID>
  ```
  仅当脚本输出 `[PASS]` 时，才可向用户汇报该需求交付完成。
