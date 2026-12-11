export type InputVariant = 'clinic' | 'store';
export type InputSize = 'sm' | 'md' | 'lg';

export const INPUT_SIZE_CLASSES: Record<InputSize, string> = {
  sm: 'min-h-[38px] px-3 py-1.5 text-xs',
  md: 'min-h-[44px] px-3.5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-4 py-3 text-sm',
};

export function buildInputClassName(opts: {
  size?: InputSize;
  variant?: InputVariant;
  hasError?: boolean;
  disabled?: boolean;
  extraClass?: string;
}): string {
  const { size = 'md', variant = 'clinic', hasError, disabled, extraClass = '' } = opts;
  const isStore = variant === 'store';

  return [
    'w-full rounded-xl border transition-all duration-150 outline-none',
    isStore
      ? 'bg-white dark:bg-[#1B202C] text-[#292933] dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-slate-500'
      : 'bg-white dark:bg-[#0B1F2B] text-[#1E293B] dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-slate-500',
    hasError
      ? 'border-rose-500 dark:border-rose-400 focus:ring-2 focus:ring-rose-500/25'
      : isStore
      ? 'border-[#D0D5DD] dark:border-[#2C3344] hover:border-[#6CBE45] focus:border-[#6CBE45] focus:ring-2 focus:ring-[#6CBE45]/35'
      : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#5FA8D3] focus:border-[#5FA8D3] focus:ring-2 focus:ring-[#5FA8D3]/35',
    disabled ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-[#1E293B]' : '',
    INPUT_SIZE_CLASSES[size],
    extraClass,
  ]
    .filter(Boolean)
    .join(' ');
}
