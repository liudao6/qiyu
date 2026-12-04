---
description: 将代码审查打回、联调踩坑或口径误差沉淀为永久工程规则或自动化检查脚本（Compound Engineering）
---
本次需要沉淀的问题或踩坑背景：$ARGUMENTS

请按以下 3 步完成可证伪的 RSI 进化：
1. **根因提炼**：提炼出“下次 AI 或人在什么触发条件下，绝对不能再怎么写”。
2. **规则持久化**：
   - 将详细案例写入 `docs/solutions/01_已知约束与踩坑复利库.md`；
   - 在 `.ai/logs/rsi_lessons.jsonl` 追加一条结构化记录（包含 `lesson_id`、`trigger`、`rule_added`、`sensor_added`）；
   - 如果是高频全局红线，精简成 1 条硬约束补充到 `AGENTS.md` 第 2 节。
3. **传感器升级（优先脚本化）**：评估能否将该教训转成一个自动化检查（单测用例、`evals/` 回归样本或校验正则），能写进检查脚本的绝不只停留在口头文字提醒。
