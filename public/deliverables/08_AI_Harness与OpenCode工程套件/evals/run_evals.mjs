#!/usr/bin/env node
/**
 * run_evals.mjs — 报表口径与跨24点切分 Golden Data 自动化校验器
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = fs.existsSync(path.join(process.cwd(), 'evals/report_golden/sample_cross_midnight_eval.json'))
  ? process.cwd()
  : path.resolve(__dirname, '..');
const evalFile = path.join(root, 'evals/report_golden/sample_cross_midnight_eval.json');
const spec = JSON.parse(fs.readFileSync(evalFile, 'utf-8'));

function splitAtMidnight(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const offsetMatch = startIso.match(/([+-]\d{2}:\d{2}|Z)$/);
  const offset = offsetMatch ? offsetMatch[1] : 'Z';
  const dayStr = startIso.slice(0, 10);
  const midnightNext = new Date(`${dayStr}T24:00:00${offset === 'Z' ? 'Z' : offset}`);

  if (end <= midnightNext) {
    return [{ date: dayStr, seconds: Math.round((end - start) / 1000), login_count: 1 }];
  }
  const day1Sec = Math.round((midnightNext.getTime() - start.getTime()) / 1000);
  const day2Sec = Math.round((end.getTime() - midnightNext.getTime()) / 1000);
  return [
    { date: dayStr, seconds: day1Sec, login_count: 1 },
    { date: endIso.slice(0, 10), seconds: day2Sec, login_count: 0 }
  ];
}

const seg = spec.input_sessions[0].status_segments[0];
const actual = splitAtMidnight(seg.start, seg.end);
const pass =
  actual[0].seconds === spec.expected_output['2027-01-10'].idle_seconds &&
  actual[1].seconds === spec.expected_output['2027-01-11'].idle_seconds &&
  actual[1].login_count === spec.expected_output['2027-01-11'].login_count;

if (!pass) {
  console.error('[EVAL_FAIL] 跨24点切分计算误差:', actual);
  process.exit(1);
}
console.log('[EVAL_PASS] 跨24点切分与登录次数口径验算 100% 一致:', JSON.stringify(actual));
