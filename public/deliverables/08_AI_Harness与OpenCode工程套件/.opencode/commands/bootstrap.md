---
description: 初始化项目标准目录(00~07)、AI状态机(.ai/)、OpenSpec规范与Worktree脚手架
---
用户要求初始化或重建项目架构。附加说明：$ARGUMENTS

请严格按以下步骤执行：
1. 读取 `.ai/project_state.json`。如果当前仍是示例模板状态或缺少关键字段（项目名称、上线截止日期 `phase1_deadline`、终验日期、团队人力编制、存量代码路径/对接系统清单、核心技术栈），**先用简洁清单向用户一次性问清楚**。
2. 确认基础信息后，补全/校验以下标准目录结构与文件：
   - `00_项目管理与过程控制/` ~ `07_项目终验与运维移交/`
   - `.ai/project_state.json`、`.ai/requirements/requirements_registry.json`、`.ai/tasks/tasks.json`、`.ai/logs/dev_log.jsonl`
   - `openspec/specs/`、`contracts/`、`mocks/`、`evals/`
3. 核对 `scripts/harness/` 下的门禁脚本、完结核对脚本与进度预测脚本均存在且可执行。
4. 运行一次 `node scripts/harness/estimate_progress.mjs` 验证底座健康度，最后向用户输出清晰的项目架构就绪清单及下一步操作提示（如“请丢入用户需求清单并执行 /req-analyze”）。
