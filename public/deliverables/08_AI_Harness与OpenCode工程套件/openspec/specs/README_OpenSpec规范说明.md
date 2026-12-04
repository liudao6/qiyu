# OpenSpec 增量需求与 CR 变更规范（Brownfield 专用）

当项目进入 `scope_frozen: true`（范围冻结）后，任何需求改动不得直接口头让 OpenCode 修改代码，必须按如下目录生成差分变更规范：

```text
openspec/changes/
└── CR-001_example/
    ├── proposal.md    # 变更背景、1.5x折算工作量与1.2x置换方案选择
    ├── spec_delta.md  # [ADDED] / [MODIFIED] / [REMOVED] 精确差异点
    └── tasks.md       # 拆解后的任务与验收命令
```

## `spec_delta.md` 写法示例
```markdown
## MODIFIED: REQ-002 客户360侧边栏展示规则
- **原基线**：仅展示VIP状态与平台来源。
- **新增要求 [ADDED]**：当企业存在逾期未处理工单时，顶部显示警示条。
- **置换削减 [REMOVED/DEFERRED]**：原 `REQ-009 语音点字定位音频` 延后至二期（释放 4 人天）。
```
