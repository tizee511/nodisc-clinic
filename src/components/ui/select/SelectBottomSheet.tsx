import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { matchesNormalizedQuery } from '../../../utils/arabicText';
import { SelectOptionRenderer } from './SelectOptionRenderer';
import { SelectGroupData, SelectOptionData, SelectVariant, useResolvedDir } from './types';

interface SelectBottomSheetProps<T extends string = string> {
  open: boolean;
  onClose: () => void;
  title?: string;
  options: SelectOptionData<T>[];
  groups?: SelectGroupData<T>[];
  selectedValues: T[];
  multiSelect?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  clearable?: boolean;
  clearLabel?: string;
  onSelect: (value: T) => void;
  onClear?: () => void;
  dir?: 'rtl' | 'ltr' | 'auto';
  variant?: SelectVariant;
  renderOption?: (option: SelectOptionData<T>, state: { selected: boolean; query?: string }) => React.ReactNode;
}

export function SelectBottomSheet<T extends string = string>({
  open,
  onClose,
  title,
  options,
  groups,
  selectedValues,
  multiSelect = false,
  searchable = false,
  searchPlaceholder,
  emptyText,
  clearable = false,
  clearLabel,
  onSelect,
  onClear,
  dir: explicitDir,
  variant = 'clinic',
  renderOption,
}: SelectBottomSheetProps<T>) {
  const isStore = variant === 'store';
  const dir = useResolvedDir(explicitDir);
  const isRTL = dir === 'rtl';
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filterList = (list: SelectOptionData<T>[]) => {
    if (!query.trim()) return list;
    return list.filter((opt) => {
      const haystack = [opt.label, opt.description, opt.subtitle, ...(opt.keywords || [])]
        .filter(Boolean)
        .join(' ');
      return matchesNormalizedQuery(haystack, query);
    });
  };

  const filteredFlat = filterList(options);
  const filteredGroups = groups
    ?.map((g) => ({ ...g, options: filterList(g.options) }))
    .filter((g) => g.options.length > 0);

  const hasResults = filteredGroups
    ? filteredGroups.length > 0
    : filteredFlat.length > 0;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          dir={dir}
          role="dialog"
          aria-modal="true"
          aria-label={title || (isRTL ? 'اختر من القائمة' : 'Select option')}
          className="fixed inset-0 z-[90] flex flex-col justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B1F2B]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className={`relative z-10 w-full max-h-[82vh] flex flex-col rounded-t-3xl border-t shadow-2xl ${
              isStore
                ? 'bg-white dark:bg-[#1B202C] border-[#EAECF0] dark:border-[#2C3344]'
                : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]'
            }`}
          >
            {/* Grab Handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <span
                aria-hidden="true"
                className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600"
              />
            </div>

            {/* Header */}
            <div className="px-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-3 shrink-0">
              <span className="font-display font-bold text-sm text-[#1E293B] dark:text-[#F8FAFC] truncate">
                {title || (isRTL ? 'اختر من القائمة' : 'Select option')}
              </span>
              <div className="flex items-center gap-1.5">
                {clearable && onClear && selectedValues.some((v) => v !== '') && (
                  <button
                    type="button"
                    onClick={() => {
                      onClear();
                      if (!multiSelect) onClose();
                    }}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold text-[#64748B] dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#243449]"
                  >
                    {clearLabel || (isRTL ? 'مسح' : 'Clear')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={isRTL ? 'إغلاق' : 'Close'}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#64748B] dark:text-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-[#243449]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Search bar */}
            {searchable && (
              <div className="p-3 border-b border-[#E2E8F0] dark:border-[#334155] shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      searchPlaceholder || (isRTL ? 'ابحث في الخيارات...' : 'Search options...')
                    }
                    className="w-full min-h-[44px] ps-9 pe-9 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0F172A] text-sm text-[#1E293B] dark:text-[#F8FAFC]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={isRTL ? 'مسح البحث' : 'Clear search'}
                      className="absolute top-1/2 -translate-y-1/2 end-2 p-1 rounded-md text-[#64748B] hover:text-[#1E293B]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Options list */}
            <div
              role="listbox"
              aria-multiselectable={multiSelect || undefined}
              className="flex-1 overflow-y-auto p-2 space-y-1"
            >
              {!hasResults ? (
                <div className="py-10 px-4 text-center space-y-2">
                  <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
                    {emptyText || (isRTL ? 'لا توجد نتائج مطابقة' : 'No matching options')}
                  </p>
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className={`text-xs font-bold hover:underline ${
                        isStore ? 'text-[#006464] dark:text-[#6CBE45]' : 'text-[#1B4965] dark:text-[#5FA8D3]'
                      }`}
                    >
                      {isRTL ? 'مسح البحث' : 'Reset search'}
                    </button>
                  )}
                </div>
              ) : filteredGroups ? (
                filteredGroups.map((group) => (
                  <div key={group.label} className="space-y-1 pb-2">
                    <div className="px-3 py-1.5 text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                      {group.label}
                    </div>
                    {group.options.map((opt) => {
                      const isSelected = selectedValues.includes(opt.value);
                      return (
                        <button
                          key={opt.value || '__empty'}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          disabled={opt.disabled}
                          onClick={() => {
                            if (opt.disabled) return;
                            onSelect(opt.value);
                            if (!multiSelect) onClose();
                          }}
                          className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center text-start transition-colors ${
                            isSelected
                              ? isStore
                                ? 'bg-[#E9F5E3] dark:bg-[#006464]/35'
                                : 'bg-[#E0F0F7] dark:bg-[#1B4965]/40'
                              : isStore
                              ? 'hover:bg-[#F9FAFB] dark:hover:bg-[#222836]'
                              : 'hover:bg-[#F0F7FB] dark:hover:bg-[#243449]'
                          } ${opt.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {renderOption ? (
                            renderOption(opt, { selected: isSelected, query })
                          ) : (
                            <SelectOptionRenderer
                              option={opt}
                              selected={isSelected}
                              query={query}
                              variant={variant}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              ) : (
                filteredFlat.map((opt) => {
                  const isSelected = selectedValues.includes(opt.value);
                  return (
                    <button
                      key={opt.value || '__empty'}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      onClick={() => {
                        if (opt.disabled) return;
                        onSelect(opt.value);
                        if (!multiSelect) onClose();
                      }}
                      className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center text-start transition-colors ${
                        isSelected
                          ? isStore
                            ? 'bg-[#E9F5E3] dark:bg-[#006464]/35'
                            : 'bg-[#E0F0F7] dark:bg-[#1B4965]/40'
                          : isStore
                          ? 'hover:bg-[#F9FAFB] dark:hover:bg-[#222836]'
                          : 'hover:bg-[#F0F7FB] dark:hover:bg-[#243449]'
                      } ${opt.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {renderOption ? (
                        renderOption(opt, { selected: isSelected, query })
                      ) : (
                        <SelectOptionRenderer
                          option={opt}
                          selected={isSelected}
                          query={query}
                          variant={variant}
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {multiSelect && (
              <div className="p-3 border-t border-[#E2E8F0] dark:border-[#334155] shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className={`w-full min-h-[44px] rounded-xl text-white text-sm font-bold ${
                    isStore ? 'bg-[#006464] hover:bg-[#004E4E]' : 'bg-[#1B4965] hover:bg-[#143344]'
                  }`}
                >
                  {isRTL ? 'تأكيد الاختيار' : 'Done'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
