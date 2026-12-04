#!/usr/bin/env bash
# 用法:
#   bash scripts/harness/worktree.sh create TASK-003 feat/task-003-sidebar-360
#   bash scripts/harness/worktree.sh clean TASK-003
#   bash scripts/harness/worktree.sh status

set -euo pipefail

CMD="${1:-status}"
TASK_ID="${2:-}"
BRANCH_NAME="${3:-feat/${TASK_ID}}"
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
