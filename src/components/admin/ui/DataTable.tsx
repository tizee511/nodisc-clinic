import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Inbox,
  Printer,
  Search,
} from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';

export interface DataTableColumn<T> {
  key: string;
  headerAr: string;
  headerEn: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  exportValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  mobilePrimary?: boolean;
  hideOnMobile?: boolean;
  align?: 'start' | 'center' | 'end';
}

export interface DataTableBulkAction<T> {
  id: string;
  labelAr: string;
  labelEn: string;
  variant?: 'default' | 'danger';
  onAction: (selectedRows: T[]) => void;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string;
  searchPlaceholderAr?: string;
  searchPlaceholderEn?: string;
  searchFilter?: (row: T, query: string) => boolean;
  pageSize?: number;
  exportFilename?: string;
  enableExport?: boolean;
  enablePrint?: boolean;
  enableColumnToggle?: boolean;
  bulkActions?: DataTableBulkAction<T>[];
  onRowClick?: (row: T) => void;
  emptyTitleAr?: string;
  emptyTitleEn?: string;
  emptyDescAr?: string;
  emptyDescEn?: string;
  headerExtra?: React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  searchPlaceholderAr = 'بحث في الجدول...',
  searchPlaceholderEn = 'Search table...',
  searchFilter,
  pageSize = 10,
  exportFilename = 'nodisc-export',
  enableExport = true,
  enablePrint = false,
  enableColumnToggle = true,
  bulkActions,
  onRowClick,
  emptyTitleAr = 'لا توجد سجلات مطابقة',
  emptyTitleEn = 'No matching records',
  emptyDescAr = 'جرب تعديل معايير البحث أو الفلتر لعرض البيانات.',
  emptyDescEn = 'Try adjusting your search or filter criteria.',
  headerExtra,
}: DataTableProps<T>) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hiddenCols, setHiddenCols] = useState<string[]>([]);
  const [colMenuOpen, setColMenuOpen] = useState(false);

  const visibleColumns = useMemo(
    () => columns.filter((c) => !hiddenCols.includes(c.key)),
    [columns, hiddenCols]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    if (searchFilter) return data.filter((r) => searchFilter(r, q));
    return data.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [data, query, searchFilter]);

  const sorted = useMemo(() => {
    if (!sortCol) return filtered;
    const col = columns.find((c) => c.key === sortCol);
    if (!col || !col.sortValue) return filtered;
    const getter = col.sortValue;
    return [...filtered].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [filtered, sortCol, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, safePage, pageSize]);

  const toggleSort = (key: string) => {
    if (sortCol === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(key);
      setSortDir('asc');
    }
  };

  const toggleSelectAllPage = () => {
    const pageKeys = paged.map(rowKey);
    const allSelected = pageKeys.every((k) => selectedIds.includes(k));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageKeys.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageKeys])));
    }
  };

  const toggleRowSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExportCsv = () => {
    const exportCols = visibleColumns.filter((c) => c.exportValue);
    const colsToUse = exportCols.length > 0 ? exportCols : visibleColumns;
    const headerRow = colsToUse
      .map((c) => `"${(lang === 'ar' ? c.headerAr : c.headerEn).replace(/"/g, '""')}"`)
      .join(',');
    const bodyRows = sorted.map((row) =>
      colsToUse
        .map((c) => {
          const val = c.exportValue ? c.exportValue(row) : (row as any)[c.key] ?? '';
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(',')
    );
    const csvContent = '\uFEFF' + [headerRow, ...bodyRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportFilename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedRows = sorted.filter((r) => selectedIds.includes(rowKey(r)));

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-[#334155] shadow-xs overflow-hidden">
      {/* Toolbar */}
      <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-[#334155] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-xs min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={lang === 'ar' ? searchPlaceholderAr : searchPlaceholderEn}
              className="w-full ps-8 pe-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#334155] text-xs bg-slate-50 dark:bg-[#0F172A] focus:bg-white dark:focus:bg-[#0B1F2B]"
            />
          </div>
          {headerExtra}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {enableColumnToggle && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setColMenuOpen((o) => !o)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449] inline-flex items-center gap-1.5"
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'الأعمدة' : 'Columns'}</span>
              </button>
              {colMenuOpen && (
                <div className="absolute end-0 top-full mt-1.5 w-52 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] rounded-xl shadow-lg p-2 z-30 space-y-1">
                  {columns.map((c) => {
                    const visible = !hiddenCols.includes(c.key);
                    return (
                      <label
                        key={c.key}
                        className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-50 dark:hover:bg-[#243449] text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={visible}
                          onChange={() =>
                            setHiddenCols((prev) =>
                              prev.includes(c.key)
                                ? prev.filter((k) => k !== c.key)
                                : [...prev, c.key]
                            )
                          }
                          className="accent-[#1B4965]"
                        />
                        <span className="truncate">{lang === 'ar' ? c.headerAr : c.headerEn}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {enableExport && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}

          {enablePrint && (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#334155] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243449] inline-flex items-center gap-1.5 no-print"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'طباعة' : 'Print'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {bulkActions && selectedRows.length > 0 && (
        <div className="px-4 py-2.5 bg-[#F0F7FB] dark:bg-[#173C52] border-b border-sky-200 dark:border-[#334155] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#1B4965] dark:text-[#97CDE9] tabular-nums">
            {lang === 'ar'
              ? `تم تحديد ${selectedRows.length} سجل`
              : `${selectedRows.length} selected`}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {bulkActions.map((ba) => (
              <button
                key={ba.id}
                type="button"
                onClick={() => {
                  ba.onAction(selectedRows);
                  setSelectedIds([]);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  ba.variant === 'danger'
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-[#1B4965] text-white hover:bg-[#143344]'
                }`}
              >
                {lang === 'ar' ? ba.labelAr : ba.labelEn}
              </button>
            ))}
          </div>
        </div>
      )}

      {paged.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="font-display font-bold text-sm text-slate-800 dark:text-slate-200">
            {lang === 'ar' ? emptyTitleAr : emptyTitleEn}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'ar' ? emptyDescAr : emptyDescEn}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Compact Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-50 dark:bg-[#0F172A] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-[#334155]">
                <tr>
                  {bulkActions && bulkActions.length > 0 && (
                    <th className="px-3 py-3 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={paged.length > 0 && paged.every((r) => selectedIds.includes(rowKey(r)))}
                        onChange={toggleSelectAllPage}
                        aria-label="Select all rows on page"
                        className="accent-[#1B4965]"
                      />
                    </th>
                  )}
                  {visibleColumns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-4 py-3 font-semibold text-${col.align || 'start'} whitespace-nowrap`}
                    >
                      {col.sortable && col.sortValue ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                        >
                          <span>{lang === 'ar' ? col.headerAr : col.headerEn}</span>
                          <ArrowDownUp className="w-3 h-3 opacity-60" />
                        </button>
                      ) : (
                        <span>{lang === 'ar' ? col.headerAr : col.headerEn}</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#334155]">
                {paged.map((row) => {
                  const k = rowKey(row);
                  const checked = selectedIds.includes(k);
                  return (
                    <tr
                      key={k}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={`${
                        onRowClick ? 'cursor-pointer' : ''
                      } ${
                        checked
                          ? 'bg-sky-50/50 dark:bg-[#173C52]/40'
                          : 'hover:bg-slate-50 dark:hover:bg-[#243449]'
                      } transition-colors`}
                    >
                      {bulkActions && bulkActions.length > 0 && (
                        <td
                          className="px-3 py-3 text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRowSelect(k)}
                            aria-label={`Select row ${k}`}
                            className="accent-[#1B4965]"
                          />
                        </td>
                      )}
                      {visibleColumns.map((col) => (
                        <td key={col.key} className={`px-4 py-3 text-${col.align || 'start'}`}>
                          {col.render(row)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card List (<768px) */}
          <div className="md:hidden divide-y divide-slate-100 dark:divide-[#334155]">
            {paged.map((row) => {
              const k = rowKey(row);
              const mobileCols = visibleColumns.filter((c) => !c.hideOnMobile);
              return (
                <div
                  key={k}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`p-4 space-y-2.5 ${
                    onRowClick ? 'cursor-pointer active:bg-slate-50 dark:active:bg-[#243449]' : ''
                  }`}
                >
                  {mobileCols.map((col) => (
                    <div
                      key={col.key}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <span className="text-slate-500 dark:text-slate-400 shrink-0 font-medium">
                        {lang === 'ar' ? col.headerAr : col.headerEn}
                      </span>
                      <div className="text-end text-slate-900 dark:text-slate-100 min-w-0">
                        {col.render(row)}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      <div className="px-4 py-3 border-t border-slate-200 dark:border-[#334155] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          {lang === 'ar'
            ? `عرض ${paged.length} من أصل ${sorted.length} سجل`
            : `Showing ${paged.length} of ${sorted.length} records`}
        </span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-[#334155] disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-[#243449]"
              aria-label="Previous page"
            >
              <ChevronRight className="w-3.5 h-3.5 rtl:rotate-0 ltr:rotate-180" />
            </button>
            <span className="px-2 font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-[#334155] disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-[#243449]"
              aria-label="Next page"
            >
              <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-0 ltr:rotate-180" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
