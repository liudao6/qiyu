---
description: 读取用户需求文档/表格，校验当前项目阶段，分析模糊点并与用户对话澄清，确认后才更新台账与交付文档
---
请分析用户输入的需求内容或文件：$ARGUMENTS

## 严格执行步骤
1. **检查项目进度**：先读取 `.ai/project_state.json` 和 `.ai/requirements/requirements_registry.json`，判断当前是否处于调研定界阶段还是已冻结范围后的 CR 变更阶段。
   - 若 `scope_frozen: true`（范围已冻结），**必须立刻提醒用户**：“当前一期范围已冻结，新增或改动需求将触发《1.2×等值置换 CR 流程》”，并评估置换代价。
2. **委派需求分析子代理**：调用 `@req-analyst` 解析传入的需求文件，按 `A_config` / `B_redline` / `C_custom` / `OUT_OF_SCOPE` 分类，逐条核对目的、边界与可证伪验收标准。
3. **对话澄清（禁止直接定稿）**：输出所有不清晰、缺附件、有冲突的条目，向用户发起确认对话。本轮先将台账写为 `NEEDS_CLARIFICATION`。
4. **用户确认后落盘**：当用户明确答复确认后，再更新 `.ai/requirements/requirements_registry.json` 为 `CONFIRMED`，拆解原子开发任务到 `.ai/tasks/tasks.json`，并调用 `@doc-keeper` 更新 `01_商务与范围基线/` 和 `02_产品设计与需求规格/` 文档。
