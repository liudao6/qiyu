import React, { useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Archive,
  Check,
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Menu,
  PenLine,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { MarkdownViewer } from './components/MarkdownViewer';

interface ExcelPreviewSheet {
  name: string;
  rowCount: number;
  colCount: number;
  rows: string[][];
}

type DeliverableExt = 'xlsx' | 'md' | 'json' | 'jsonl' | 'mjs' | 'sh' | 'yaml';

interface DeliverableItem {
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

interface ManifestData {
  projectName: string;
  generatedAt: string;
  phase1GoLive: string;
  finalAcceptance: string;
  directories: string[];
  totalFiles: number;
  excelCount: number;
  docCount: number;
  harnessCount?: number;
  items: DeliverableItem[];
}

type TypeFilter = 'ALL' | 'xlsx' | 'md' | 'HARNESS' | 'SIGN';

const FOLDER_ORDER = [
  'ROOT',
  '00_项目管理与过程控制',
  '01_商务与范围基线',
  '02_产品设计与需求规格',
  '03_技术架构与研发设计',
  '04_研发实施与系统配置',
  '05_测试与质量保证',
  '06_上线切换与用户培训',
  '07_项目终验与运维移交',
  '08_AI_Harness与OpenCode工程套件',
];

const MILESTONE_GATES = [
  { gate: 'G0', date: '12-08', name: '七鱼2天培训核销与沙箱获取' },
  { gate: 'G1', date: '12-18', name: '一期P0范围签字冻结·第3开发拍板' },
  { gate: 'G2', date: '12-23', name: 'PRD/架构/接口契约评审通过' },
  { gate: 'G3', date: '01-11', name: '代码冻结提测·双测试进场回归' },
  { gate: 'G4', date: '01-29', name: 'UAT签字·春节前全量上线' },
  { gate: 'G5', date: '03-31', name: '全套归档移交·项目终验回款' },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return `${kb.toFixed(1)} KB`;
}

export default function App() {
  const [manifest, setManifest] = useState<ManifestData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedFolder, setSelectedFolder] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [zipProgress, setZipProgress] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/deliverables/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ManifestData>;
      })
      .then((data) => {
        if (!active) return;
        setManifest(data);
        const wbs = data.items.find((it) => it.ext === 'xlsx') || data.items[0];
        if (wbs) setSelectedItemId(wbs.id);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : '加载交付物清单失败');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const folderGroups = useMemo(() => {
    if (!manifest) return [];
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const item of manifest.items) {
      const existing = map.get(item.folderKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.folderKey, {
          key: item.folderKey,
          label: item.folderLabel,
          count: 1,
        });
      }
    }
    return FOLDER_ORDER.map((k) => map.get(k)).filter(
      (g): g is { key: string; label: string; count: number } => Boolean(g)
    );
  }, [manifest]);

  const filteredItems = useMemo(() => {
    if (!manifest) return [];
    const q = searchQuery.trim().toLowerCase();
    return manifest.items.filter((item) => {
      if (selectedFolder !== 'ALL' && item.folderKey !== selectedFolder) return false;
      if (typeFilter === 'xlsx' && item.ext !== 'xlsx') return false;
      if (typeFilter === 'md' && item.ext !== 'md') return false;
      if (typeFilter === 'HARNESS' && item.folderKey !== '08_AI_Harness与OpenCode工程套件') {
        return false;
      }
      if (typeFilter === 'SIGN' && !item.signRequired) return false;
      if (q) {
        const hay = `${item.title} ${item.relPath} ${item.stage} ${item.owner}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [manifest, selectedFolder, typeFilter, searchQuery]);

  const selectedItem = useMemo(() => {
    if (!manifest) return null;
    return manifest.items.find((i) => i.id === selectedItemId) || filteredItems[0] || null;
  }, [manifest, selectedItemId, filteredItems]);

  useEffect(() => {
    setActiveSheetIdx(0);
  }, [selectedItem?.id]);

  const activeFolderLabel = useMemo(() => {
    if (selectedFolder === 'ALL') return '全部交付物（00~08全目录）';
    return folderGroups.find((f) => f.key === selectedFolder)?.label || selectedFolder;
  }, [selectedFolder, folderGroups]);

  const handleDownloadAllZip = async () => {
    if (!manifest || zipProgress) return;
    try {
      const zip = new JSZip();
      for (let i = 0; i < manifest.items.length; i++) {
        const item = manifest.items[i];
        setZipProgress(`打包中 ${i + 1}/${manifest.items.length}`);
        const res = await fetch(item.url);
        if (!res.ok) throw new Error(`下载失败: ${item.filename}`);
        const blob = await res.blob();
        zip.file(item.relPath, blob);
      }
      setZipProgress('生成压缩包...');
      const archiveBlob = await zip.generateAsync({ type: 'blob' });
      const blobUrl = URL.createObjectURL(archiveBlob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `网易七鱼客服一期P0标准交付物库_${manifest.generatedAt.replace(/-/g, '')}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '打包导出失败，请重试');
    } finally {
      setZipProgress(null);
    }
  };

  const handleDownloadHarnessZip = async () => {
    if (!manifest || zipProgress) return;
    const prefix = '08_AI_Harness与OpenCode工程套件/';
    const harnessItems = manifest.items.filter(
      (item) => item.folderKey === '08_AI_Harness与OpenCode工程套件'
    );
    if (harnessItems.length === 0) return;

    try {
      const zip = new JSZip();
      for (let i = 0; i < harnessItems.length; i++) {
        const item = harnessItems[i];
        setZipProgress(`打包套件 ${i + 1}/${harnessItems.length}`);
        const res = await fetch(item.url);
        if (!res.ok) throw new Error(`下载失败: ${item.filename}`);
        const blob = await res.blob();
        const relativeRootPath = item.relPath.startsWith(prefix)
          ? item.relPath.slice(prefix.length)
          : item.relPath;
        zip.file(relativeRootPath, blob);
      }
      setZipProgress('生成套件...');
      const archiveBlob = await zip.generateAsync({ type: 'blob' });
      const blobUrl = URL.createObjectURL(archiveBlob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `opencode_ai_harness_kit_${manifest.generatedAt.replace(/-/g, '')}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '导出 Harness 套件失败');
    } finally {
      setZipProgress(null);
    }
  };

  const handleCopyText = async (item: DeliverableItem) => {
    const content = item.previewMarkdown || item.previewText;
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
    } catch {
      // Clipboard API blocked fallback ignored silently
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-slate-200 px-4 py-3.5">
        <div className="text-sm font-bold tracking-tight text-slate-900">
          七鱼客服二开 · 交付物库
        </div>
        <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-slate-500 tabular-nums">
          <span>一期上线 {manifest?.phase1GoLive || '2027-01-29'}</span>
          <span>·</span>
          <span>终验 {manifest?.finalAcceptance || '2027-03-31'}</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3">
        <div className="mb-1.5 px-2 text-[11px] font-semibold tracking-wider text-slate-400">
          标准交付目录 (00–08)
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedFolder('ALL');
            setMobileMenuOpen(false);
          }}
          className={`mb-1 flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-xs transition-colors ${
            selectedFolder === 'ALL'
              ? 'bg-slate-900 font-semibold text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span className="flex items-center gap-2 truncate">
            <FolderOpen className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">全部交付物</span>
          </span>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              selectedFolder === 'ALL' ? 'text-slate-300' : 'text-slate-400'
            }`}
          >
            {manifest?.totalFiles ?? 0}
          </span>
        </button>

        <div className="space-y-0.5">
          {folderGroups.map((group) => {
            const active = selectedFolder === group.key;
            return (
              <button
                key={group.key}
                type="button"
                onClick={() => {
                  setSelectedFolder(group.key);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'bg-slate-900 font-semibold text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  {active ? (
                    <FolderOpen className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                  <span className="truncate">{group.label}</span>
                </span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {group.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 border-t border-slate-200 pt-3">
          <div className="mb-2 px-2 text-[11px] font-semibold tracking-wider text-slate-400">
            关键门禁节点 (Gates)
          </div>
          <div className="space-y-1.5 px-2">
            {MILESTONE_GATES.map((m) => (
              <div key={m.gate} className="flex items-baseline justify-between gap-2 text-[11px]">
                <div className="truncate text-slate-600">
                  <span className="font-mono font-semibold text-slate-900">{m.gate}</span>{' '}
                  {m.name}
                </div>
                <span className="shrink-0 font-mono text-slate-400 tabular-nums">{m.date}</span>
              </div>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 border-r border-slate-200 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 w-[264px] border-r border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 right-3 rounded p-1 text-slate-500 hover:bg-slate-100"
              aria-label="关闭目录"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar Contract */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="打开目录"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
              <span className="hidden sm:inline">交付目录库</span>
              <span className="hidden sm:inline">/</span>
              <span className="truncate font-semibold text-slate-900">{activeFolderLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索交付物、WBS、负责人..."
                className="h-8 w-36 rounded border border-slate-200 bg-slate-50 pr-2.5 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none sm:w-56 md:w-64"
              />
            </div>

            <button
              type="button"
              disabled={!manifest || Boolean(zipProgress)}
              onClick={handleDownloadHarnessZip}
              title="解压到任意项目根目录即可直接使用 OpenCode"
              className="hidden h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:inline-flex"
            >
              <Terminal className="h-3.5 w-3.5 text-indigo-600" />
              <span>导出 OpenCode 套件</span>
            </button>

            <button
              type="button"
              disabled={!manifest || Boolean(zipProgress)}
              onClick={handleDownloadAllZip}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded bg-slate-900 px-3 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>{zipProgress || '导出全套 (.zip)'}</span>
            </button>
          </div>
        </header>

        {/* Filter & Summary Strip */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'ALL', label: '全部文件' },
                { id: 'xlsx', label: '预填表格 (.xlsx)' },
                { id: 'md', label: '文档模板 (.md)' },
                { id: 'HARNESS', label: 'AI Harness 套件' },
                { id: 'SIGN', label: '签字门禁件' },
              ] as { id: TypeFilter; label: string }[]
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`rounded px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 font-medium text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 tabular-nums">
            <span>当前 {filteredItems.length} 份</span>
            <span>·</span>
            <span>Excel {manifest?.excelCount ?? 0}</span>
            <span>·</span>
            <span>文档 {manifest?.docCount ?? 0}</span>
            <span>·</span>
            <span>Harness {manifest?.harnessCount ?? 0}</span>
          </div>
        </div>

        {/* Workspace Split Grid */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left/Center Table */}
          <div className="min-w-0 flex-1 overflow-auto border-r border-slate-200 bg-white">
            {loading ? (
              <div className="divide-y divide-slate-100 p-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="flex h-10 items-center gap-4 py-2">
                    <div className="h-3.5 w-8 animate-pulse rounded bg-slate-200" />
                    <div className="h-3.5 flex-1 animate-pulse rounded bg-slate-200" />
                    <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200" />
                    <div className="h-3.5 w-16 animate-pulse rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="m-6 rounded border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                加载失败：{loadError}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm font-medium text-slate-700">未找到匹配的交付物</p>
                <p className="mt-1 text-xs text-slate-500">
                  尝试清除搜索词或切换回“全部文件”视图。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedFolder('ALL');
                    setTypeFilter('ALL');
                  }}
                  className="mt-3 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  重置筛选条件
                </button>
              </div>
            ) : (
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">交付物名称与归档路径</th>
                    <th className="hidden w-36 px-3 py-2.5 md:table-cell">所属阶段</th>
                    <th className="hidden w-28 px-3 py-2.5 sm:table-cell">责任人</th>
                    <th className="w-16 px-3 py-2.5 text-right">大小</th>
                    <th className="w-20 px-3 py-2.5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => {
                          setSelectedItemId(item.id);
                          setMobilePreviewOpen(true);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-3 py-2.5">
                          <div className="flex items-start gap-2.5">
                            {item.ext === 'xlsx' ? (
                              <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                            ) : item.ext === 'md' ? (
                              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                            ) : (
                              <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`truncate text-xs font-medium ${
                                    isSelected ? 'text-slate-950' : 'text-slate-800'
                                  }`}
                                >
                                  {item.title}
                                </span>
                                {item.signRequired && (
                                  <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-amber-700">
                                    <PenLine className="h-3 w-3" />
                                    需签字
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                {item.relPath}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-3 py-2.5 text-slate-600 md:table-cell">
                          {item.stage}
                        </td>
                        <td className="hidden px-3 py-2.5 text-slate-600 sm:table-cell">
                          {item.owner}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[11px] text-slate-500 tabular-nums">
                          {formatBytes(item.sizeBytes)}
                        </td>
                        <td
                          className="px-3 py-2.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={item.url}
                            download={item.filename}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                            title={`下载 ${item.filename}`}
                          >
                            <Download className="h-3 w-3" />
                            <span>下载</span>
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Right Preview / Inspector Panel */}
          {selectedItem && (
            <section className="hidden w-[48%] max-w-[700px] min-w-[380px] flex-col overflow-hidden bg-white lg:flex">
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-mono text-[11px] text-slate-500">
                      {selectedItem.relPath}
                    </div>
                    <h2 className="mt-1 text-sm font-semibold text-slate-900">
                      {selectedItem.title}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                      <span>阶段：{selectedItem.stage}</span>
                      <span>·</span>
                      <span>责任人：{selectedItem.owner}</span>
                      <span>·</span>
                      <span>大小：{formatBytes(selectedItem.sizeBytes)}</span>
                      {selectedItem.signRequired && (
                        <>
                          <span>·</span>
                          <span className="font-medium text-amber-700">里程碑签字交付件</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {(selectedItem.previewMarkdown || selectedItem.previewText) && (
                      <button
                        type="button"
                        onClick={() => handleCopyText(selectedItem)}
                        className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {copiedId === selectedItem.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                            <span>已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>复制正文</span>
                          </>
                        )}
                      </button>
                    )}
                    <a
                      href={selectedItem.url}
                      download={selectedItem.filename}
                      className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>下载原文件</span>
                    </a>
                  </div>
                </div>

                {/* Excel Sheet Tabs */}
                {selectedItem.ext === 'xlsx' && selectedItem.excelSheets && (
                  <div className="mt-3 flex flex-wrap gap-1 border-t border-slate-200 pt-2.5">
                    {selectedItem.excelSheets.map((sheet, idx) => {
                      const active = idx === activeSheetIdx;
                      return (
                        <button
                          key={sheet.name}
                          type="button"
                          onClick={() => setActiveSheetIdx(idx)}
                          className={`rounded px-2.5 py-1 text-[11px] whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-emerald-700 font-medium text-white'
                              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {sheet.name} ({sheet.rowCount}行)
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Inspector Body */}
              <div className="flex-1 overflow-auto p-5">
                {selectedItem.ext === 'xlsx' && selectedItem.excelSheets ? (
                  (() => {
                    const sheet =
                      selectedItem.excelSheets[activeSheetIdx] || selectedItem.excelSheets[0];
                    if (!sheet) return null;
                    const headerRow = sheet.rows[0] || [];
                    const dataRows = sheet.rows.slice(1);
                    return (
                      <div>
                        <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
                          <span>
                            工作表预览：前 {sheet.rows.length} 行（共 {sheet.rowCount} 行 ×{' '}
                            {sheet.colCount} 列，完整样式与动态公式请下载 .xlsx 查看）
                          </span>
                        </div>
                        <div className="overflow-x-auto rounded border border-slate-200">
                          <table className="w-full border-collapse text-left text-[11px]">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-800 text-white">
                                {headerRow.map((cell, cIdx) => (
                                  <th
                                    key={cIdx}
                                    className="border-r border-slate-700 px-2.5 py-2 font-medium whitespace-nowrap last:border-r-0"
                                  >
                                    {cell || `列${cIdx + 1}`}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white">
                              {dataRows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-slate-50">
                                  {headerRow.map((_, cIdx) => {
                                    const val = row[cIdx] ?? '';
                                    const isFormulaOrNum =
                                      val.includes('[=') ||
                                      val.includes('[公式]') ||
                                      /^\d+(\.\d+)?%?$/.test(val);
                                    return (
                                      <td
                                        key={cIdx}
                                        className={`max-w-[260px] border-r border-slate-100 px-2.5 py-2 align-top leading-relaxed last:border-r-0 ${
                                          isFormulaOrNum
                                            ? 'font-mono text-slate-900 tabular-nums'
                                            : 'text-slate-700'
                                        }`}
                                      >
                                        {val}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()
                ) : selectedItem.previewMarkdown ? (
                  <MarkdownViewer content={selectedItem.previewMarkdown} />
                ) : selectedItem.previewText ? (
                  <pre className="overflow-x-auto rounded border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                    {selectedItem.previewText}
                  </pre>
                ) : (
                  <p className="text-xs text-slate-500">暂无内容预览，请直接点击右上角下载原文件。</p>
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Narrow Screen Preview Slide-Over */}
      {mobilePreviewOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobilePreviewOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="min-w-0 pr-3">
                <div className="truncate font-mono text-[11px] text-slate-500">
                  {selectedItem.relPath}
                </div>
                <div className="truncate text-sm font-semibold text-slate-900">
                  {selectedItem.title}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={selectedItem.url}
                  download={selectedItem.filename}
                  className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded bg-slate-900 px-3 text-xs font-medium text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>下载</span>
                </a>
                <button
                  type="button"
                  onClick={() => setMobilePreviewOpen(false)}
                  className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100"
                  aria-label="关闭预览"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {selectedItem.ext === 'xlsx' && selectedItem.excelSheets && (
              <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 px-4 py-2">
                {selectedItem.excelSheets.map((sheet, idx) => {
                  const active = idx === activeSheetIdx;
                  return (
                    <button
                      key={sheet.name}
                      type="button"
                      onClick={() => setActiveSheetIdx(idx)}
                      className={`rounded px-2.5 py-1 text-[11px] whitespace-nowrap ${
                        active
                          ? 'bg-emerald-700 font-medium text-white'
                          : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {sheet.name} ({sheet.rowCount}行)
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex-1 overflow-auto p-4">
              {selectedItem.ext === 'xlsx' && selectedItem.excelSheets ? (
                (() => {
                  const sheet =
                    selectedItem.excelSheets[activeSheetIdx] || selectedItem.excelSheets[0];
                  if (!sheet) return null;
                  const headerRow = sheet.rows[0] || [];
                  const dataRows = sheet.rows.slice(1);
                  return (
                    <div className="overflow-x-auto rounded border border-slate-200">
                      <table className="w-full border-collapse text-left text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-800 text-white">
                            {headerRow.map((cell, cIdx) => (
                              <th
                                key={cIdx}
                                className="border-r border-slate-700 px-2.5 py-2 font-medium whitespace-nowrap last:border-r-0"
                              >
                                {cell || `列${cIdx + 1}`}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {dataRows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {headerRow.map((_, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="max-w-[240px] border-r border-slate-100 px-2.5 py-2 align-top text-slate-700 last:border-r-0"
                                >
                                  {row[cIdx] ?? ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()
              ) : selectedItem.previewMarkdown ? (
                <MarkdownViewer content={selectedItem.previewMarkdown} />
              ) : selectedItem.previewText ? (
                <pre className="overflow-x-auto rounded border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                  {selectedItem.previewText}
                </pre>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
