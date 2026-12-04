#!/usr/bin/env node
/**
 * gate_check.mjs — OpenCode Coding 前置防呆硬门禁
 * 用法: node scripts/harness/gate_check.mjs --stage coding --req REQ-003
 * 若需求未经过人类确认、或缺少验收标准/接口契约，返回 exit 1 物理拦截进入编码。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const args = process.argv.slice(2);
function getArg(name) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

const stage = getArg('--stage') || 'coding';
const reqFilter = getArg('--req');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = fs.existsSync(path.join(process.cwd(), '.ai/project_state.json'))
  ? process.cwd()
  : path.resolve(__dirname, '../..');
const statePath = path.join(rootDir, '.ai/project_state.json');
const regPath = path.join(rootDir, '.ai/requirements/requirements_registry.json');

if (!fs.existsSync(statePath) || !fs.existsSync(regPath)) {
  console.error('[GATE_BLOCKED] 未找到 .ai/project_state.json 或 requirements_registry.json。请先执行 /bootstrap 初始化项目架构！');
  process.exit(1);
}

const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
const registry = JSON.parse(fs.readFileSync(regPath, 'utf-8'));

if (stage === 'coding') {
  let targets = registry.items || [];
  if (reqFilter) {
    const tokens = reqFilter.split(/[\s,]+/).filter(Boolean);
    const matched = targets.filter((it) => tokens.includes(it.req_id));
    if (matched.length === 0) {
      console.error(`[GATE_BLOCKED] 未在台账中找到需求编号 "${reqFilter}"。请先运行 /req-analyze 分析并录入需求台账！`);
      process.exit(1);
    }
    targets = matched;
  }

  const failures = [];
  for (const req of targets) {
    const reasons = [];
    if (req.status !== 'CONFIRMED' && req.status !== 'CODING' && req.status !== 'DONE') {
      reasons.push(`当前状态为 "${req.status}"（未锁定确认）`);
    }
    if (!req.confirmed_by_human) {
      reasons.push('尚未获得用户明确确认 (confirmed_by_human !== true)');
    }
    if (!Array.isArray(req.acceptance_criteria) || req.acceptance_criteria.length === 0) {
      reasons.push('缺少可证伪的验收标准 (acceptance_criteria 为空)');
    }
    if (req.category === 'C_custom' && !req.api_contract) {
      reasons.push('属于定制二开项但尚未绑定接口契约 (api_contract 为空)');
    }
    if (Array.isArray(req.open_questions) && req.open_questions.length > 0) {
      reasons.push(`仍有 ${req.open_questions.length} 条未澄清问题：${req.open_questions.join('；')}`);
    }

    if (reasons.length > 0) {
      failures.push({ req_id: req.req_id, title: req.title, reasons });
    }
  }

  if (failures.length > 0) {
    console.error('============================================================');
    console.error('[GATE_BLOCKED] 禁止直接进入 Coding！以下需求未完成确认或存在缺口：');
    for (const f of failures) {
      console.error(`\n- ${f.req_id}: ${f.title}`);
      for (const r of f.reasons) {
        console.error(`    * ${r}`);
      }
    }
    console.error('\n[下一步动作] 请先与用户对话逐项确认上述问题，并运行 /req-analyze 锁定需求后再编码。');
    console.error('============================================================');
    process.exit(1);
  }

  console.log(`[GATE_PASS] 项目(${state.project_code}) 门禁核对通过：共 ${targets.length} 项需求已确认且契约齐全，允许进入 RPI 编码。`);
}
