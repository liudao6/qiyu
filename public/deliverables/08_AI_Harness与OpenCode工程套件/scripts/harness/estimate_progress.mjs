#!/usr/bin/env node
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
      .split('\n')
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
