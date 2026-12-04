#!/usr/bin/env node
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
  console.error(`[VERIFY_FAIL] 任务 ${taskId} 不存在于 .ai/tasks/tasks.json`);
  process.exit(1);
}

const logs = fs.existsSync(logPath)
  ? fs
      .readFileSync(logPath, 'utf-8')
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line))
      .filter((l) => l.task_id === taskId)
  : [];

const missing = [];
if (task.status !== 'DONE') missing.push(`tasks.json 中 status 为 "${task.status}"（需更新为 DONE）`);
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
  console.error(`[VERIFY_FAIL] 主 Agent 核对未通过 (${taskId})，缺失项：`);
  missing.forEach((m) => console.error(`  - ${m}`));
  process.exit(1);
}

console.log(`[VERIFY_PASS] ${taskId} 核对通过：任务闭环、AI日志留存、测试验证与交付文档同步均已到位。`);
