import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import {
  buildWbsWorkbook,
  buildRaidWorkbook,
  buildStakeholderWorkbook,
  buildQiyuVerificationWorkbook,
  buildTestCasesWorkbook,
} from './data_excel.ts';
import { DOC_TEMPLATES } from './data_docs.ts';
import { HARNESS_FILES } from './data_harness.ts';

interface ExcelPreviewSheet {
  name: string;
  rowCount: number;
  colCount: number;
  rows: string[][];
}

export type DeliverableExt = 'xlsx' | 'md' | 'json' | 'jsonl' | 'mjs' | 'sh' | 'yaml';

export interface DeliverableItem {
  id: string;
  relPath: string;
  folderKey: string;
  folderLabel: string;
  filename: string;
  title: string;
  ext: DeliverableExt;
  stage: string;
  owner: string;
  signRequired: boolean;
  sizeBytes: number;
  url: string;
  previewMarkdown?: string;
  previewText?: string;
  excelSheets?: ExcelPreviewSheet[];
}

const ROOT_OUT = path.resolve(process.cwd(), 'public/deliverables');

const STANDARD_DIRS = [
  '00_项目管理与过程控制/01_立项与计划',
  '00_项目管理与过程控制/02_团队与资源',
  '00_项目管理与过程控制/03_会议纪要',
  '00_项目管理与过程控制/04_周报与进度跟踪',
  '00_项目管理与过程控制/05_风险问题与变更台账',
  '00_项目管理与过程控制/06_项目总结与复盘',
  '01_商务与范围基线',
  '02_产品设计与需求规格/01_调研与能力评估',
  '02_产品设计与需求规格/02_PRD与原型',
  '02_产品设计与需求规格/03_标准配置方案',
  '02_产品设计与需求规格/04_数据与报表口径',
  '03_技术架构与研发设计',
  '04_研发实施与系统配置/01_源码与构建包',
  '04_研发实施与系统配置/02_七鱼系统配置基线',
  '04_研发实施与系统配置/03_联调与Mock记录',
  '05_测试与质量保证',
  '06_上线切换与用户培训',
  '07_项目终验与运维移交',
  '08_AI_Harness与OpenCode工程套件/.opencode/agents',
  '08_AI_Harness与OpenCode工程套件/.opencode/commands',
  '08_AI_Harness与OpenCode工程套件/.ai/requirements',
  '08_AI_Harness与OpenCode工程套件/.ai/tasks',
  '08_AI_Harness与OpenCode工程套件/.ai/logs',
  '08_AI_Harness与OpenCode工程套件/openspec/specs',
  '08_AI_Harness与OpenCode工程套件/contracts',
  '08_AI_Harness与OpenCode工程套件/evals/report_golden',
  '08_AI_Harness与OpenCode工程套件/docs/solutions',
  '08_AI_Harness与OpenCode工程套件/scripts/harness',
];

const FOLDER_LABELS: Record<string, string> = {
  ROOT: '00 总目录与使用说明',
  '00_项目管理与过程控制': '00 项目管理与过程控制',
  '01_商务与范围基线': '01 商务与范围基线',
  '02_产品设计与需求规格': '02 产品设计与需求规格',
  '03_技术架构与研发设计': '03 技术架构与研发设计',
  '04_研发实施与系统配置': '04 研发实施与系统配置',
  '05_测试与质量保证': '05 测试与质量保证',
  '06_上线切换与用户培训': '06 上线切换与用户培训',
  '07_项目终验与运维移交': '07 项目终验与运维移交',
  '08_AI_Harness与OpenCode工程套件': '08 AI Harness与OpenCode工程套件',
};

function getFolderInfo(relPath: string) {
  const firstSegment = relPath.includes('/') ? relPath.split('/')[0] : 'ROOT';
  return {
    folderKey: firstSegment,
    folderLabel: FOLDER_LABELS[firstSegment] || firstSegment,
  };
}

function getExt(filename: string): DeliverableExt {
  const ext = path.extname(filename).replace('.', '').toLowerCase();
  if (ext === 'xlsx' || ext === 'md' || ext === 'json' || ext === 'jsonl' || ext === 'mjs' || ext === 'sh' || ext === 'yaml') {
    return ext;
  }
  return 'md';
}

function cellValueToString(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return String(val);
  }
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  if (typeof val === 'object') {
    if ('formula' in val) {
      const f = val as ExcelJS.CellFormulaValue;
      return f.result !== undefined ? `${f.result} [公式]` : `[=${f.formula}]`;
    }
    if ('richText' in val) {
      return (val as ExcelJS.CellRichTextValue).richText.map((t) => t.text).join('');
    }
    if ('text' in val) {
      return String((val as ExcelJS.CellHyperlinkValue).text);
    }
  }
  return String(val);
}

async function extractExcelPreview(filePath: string): Promise<ExcelPreviewSheet[]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(filePath);
  return wb.worksheets.map((sheet) => {
    const rows: string[][] = [];
    const maxPreviewRows = Math.min(sheet.rowCount, 14);
    const colCount = sheet.columnCount;
    for (let r = 1; r <= maxPreviewRows; r++) {
      const row = sheet.getRow(r);
      const rowValues: string[] = [];
      for (let c = 1; c <= colCount; c++) {
        rowValues.push(cellValueToString(row.getCell(c).value));
      }
      rows.push(rowValues);
    }
    return {
      name: sheet.name,
      rowCount: sheet.rowCount,
      colCount,
      rows,
    };
  });
}

async function main() {
  if (fs.existsSync(ROOT_OUT)) {
    fs.rmSync(ROOT_OUT, { recursive: true, force: true });
  }
  fs.mkdirSync(ROOT_OUT, { recursive: true });

  for (const dir of STANDARD_DIRS) {
    fs.mkdirSync(path.join(ROOT_OUT, dir), { recursive: true });
  }

  const excelSpecs = [
    {
      relPath: '00_项目管理与过程控制/01_立项与计划/01_项目主计划与WBS任务分解表_v1.0_20261203.xlsx',
      title: '项目主计划与WBS任务分解表（含里程碑与第3开发测算）',
      stage: 'W0~W9 全周期主线',
      owner: 'PM',
      signRequired: false,
      builder: buildWbsWorkbook,
    },
    {
      relPath: '00_项目管理与过程控制/05_风险问题与变更台账/02_RAID风险问题与变更置换台账_v1.0_20261203.xlsx',
      title: 'RAID风险、问题、外部依赖与CR等值置换台账',
      stage: 'W0~G5 动态管控',
      owner: 'PM + PdM',
      signRequired: false,
      builder: buildRaidWorkbook,
    },
    {
      relPath: '00_项目管理与过程控制/01_立项与计划/03_项目干系人登记册与沟通矩阵_v1.0_20261203.xlsx',
      title: '项目干系人登记册与例会沟通矩阵',
      stage: 'W0 启动立项',
      owner: 'PM',
      signRequired: false,
      builder: buildStakeholderWorkbook,
    },
    {
      relPath: '02_产品设计与需求规格/01_调研与能力评估/04_七鱼需求核销与范围定性矩阵_v1.0_20261203.xlsx',
      title: '七鱼需求核销、隐藏Sheet统计与置换筹码池矩阵',
      stage: 'W0~W2 培训与定界',
      owner: 'PdM',
      signRequired: false,
      builder: buildQiyuVerificationWorkbook,
    },
    {
      relPath: '05_测试与质量保证/05_系统测试用例集与口径核对模板_v1.0_20261203.xlsx',
      title: '系统测试用例集（P0集成/配置核对/报表口径验算）',
      stage: 'W3~W7 测试验收',
      owner: '测试1 + 测试2',
      signRequired: false,
      builder: buildTestCasesWorkbook,
    },
  ];

  const manifest: DeliverableItem[] = [];
  let idx = 1;

  for (const spec of excelSpecs) {
    const absPath = path.join(ROOT_OUT, spec.relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    await spec.builder(absPath);
    const stat = fs.statSync(absPath);
    const excelSheets = await extractExcelPreview(absPath);
    const { folderKey, folderLabel } = getFolderInfo(spec.relPath);
    const encodedUrl =
      '/deliverables/' +
      spec.relPath
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');

    manifest.push({
      id: `doc-${String(idx++).padStart(2, '0')}`,
      relPath: spec.relPath,
      folderKey,
      folderLabel,
      filename: path.basename(spec.relPath),
      title: spec.title,
      ext: 'xlsx',
      stage: spec.stage,
      owner: spec.owner,
      signRequired: spec.signRequired,
      sizeBytes: stat.size,
      url: encodedUrl,
      excelSheets,
    });
  }

  for (const doc of [...DOC_TEMPLATES, ...HARNESS_FILES]) {
    const absPath = path.join(ROOT_OUT, doc.relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, doc.content, 'utf-8');
    if (doc.relPath.endsWith('.sh')) {
      fs.chmodSync(absPath, 0o755);
    }
    const stat = fs.statSync(absPath);
    const { folderKey, folderLabel } = getFolderInfo(doc.relPath);
    const ext = getExt(doc.relPath);
    const encodedUrl =
      '/deliverables/' +
      doc.relPath
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');

    manifest.push({
      id: `doc-${String(idx++).padStart(2, '0')}`,
      relPath: doc.relPath,
      folderKey,
      folderLabel,
      filename: path.basename(doc.relPath),
      title: doc.title,
      ext,
      stage: doc.stage,
      owner: doc.owner,
      signRequired: doc.signRequired,
      sizeBytes: stat.size,
      url: encodedUrl,
      ...(ext === 'md' ? { previewMarkdown: doc.content } : { previewText: doc.content }),
    });
  }

  manifest.sort((a, b) => a.relPath.localeCompare(b.relPath, 'zh-CN'));

  const manifestOut = {
    projectName: '网易七鱼客服系统一期（P0）部署与定制开发交付库',
    generatedAt: '2026-12-03',
    phase1GoLive: '2027-01-29',
    finalAcceptance: '2027-03-31',
    directories: STANDARD_DIRS,
    totalFiles: manifest.length,
    excelCount: manifest.filter((m) => m.ext === 'xlsx').length,
    docCount: manifest.filter((m) => m.ext === 'md').length,
    harnessCount: manifest.filter((m) => m.folderKey === '08_AI_Harness与OpenCode工程套件').length,
    items: manifest,
  };

  fs.writeFileSync(
    path.join(ROOT_OUT, 'manifest.json'),
    JSON.stringify(manifestOut, null, 2),
    'utf-8'
  );

  console.log(
    `Generated ${manifest.length} files (${manifestOut.excelCount} xlsx, ${manifestOut.docCount} md, ${manifestOut.harnessCount} harness items) across ${STANDARD_DIRS.length} directories.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
