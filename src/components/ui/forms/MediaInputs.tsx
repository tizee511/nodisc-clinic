import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import { FormField } from './FormField';
import { BaseFormControlProps } from './TextInputs';

export interface FileInputProps extends BaseFormControlProps {
  accept?: string;
  fileName?: string;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

export const FileInput: React.FC<FileInputProps> = ({
  id,
  name,
  label,
  required,
  optionalLabel,
  hint,
  error,
  className,
  accept,
  fileName,
  onFileSelect,
  disabled,
}) => {
  const { lang } = useLanguage();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const controlId = id || name;

  return (
    <FormField
      id={controlId}
      label={label}
      required={required}
      optionalLabel={optionalLabel}
      hint={hint}
      error={error}
      className={className}
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          id={controlId}
          name={name}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={(e) => onFileSelect(e.target.files?.[0] || null)}
          className="hidden"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className={`flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-dashed text-xs sm:text-sm font-medium inline-flex items-center justify-between gap-2 transition-colors ${
            error
              ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300'
              : 'border-slate-300 dark:border-[#334155] bg-slate-50/70 dark:bg-[#0B1F2B] text-slate-700 dark:text-slate-200 hover:border-[#5FA8D3]'
          }`}
        >
          <span className="inline-flex items-center gap-2 truncate">
            <UploadCloud className="w-4 h-4 shrink-0 text-[#1B4965] dark:text-[#5FA8D3]" />
            <span className="truncate">
              {fileName || (lang === 'ar' ? 'اختر ملفاً للرفع...' : 'Choose a file...')}
            </span>
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] text-[11px] font-semibold shrink-0">
            {lang === 'ar' ? 'استعراض' : 'Browse'}
          </span>
        </button>

        {fileName && !disabled && (
          <button
            type="button"
            onClick={() => {
              if (inputRef.current) inputRef.current.value = '';
              onFileSelect(null);
            }}
            aria-label={lang === 'ar' ? 'إزالة الملف' : 'Remove file'}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#334155] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </FormField>
  );
};

export interface ImageUploaderProps extends BaseFormControlProps {
  value?: string;
  onChange: (dataUrl: string) => void;
  disabled?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  id,
  name,
  label,
  required,
  optionalLabel,
  hint,
  error,
  className,
  value,
  onChange,
  disabled,
}) => {
  const { lang } = useLanguage();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = useState<string | undefined>();
  const controlId = id || name;

  const handleFile = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLocalError(lang === 'ar' ? 'يرجى اختيار ملف صورة صالح' : 'Please select a valid image');
      return;
    }
    setLocalError(undefined);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <FormField
      id={controlId}
      label={label}
      required={required}
      optionalLabel={optionalLabel}
      hint={hint}
      error={error || localError}
      className={className}
    >
      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          id={controlId}
          name={name}
          type="file"
          accept="image/*"
          disabled={disabled}
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
          className="hidden"
        />
        {value ? (
          <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-[#334155] shrink-0">
            <img src={value} alt="" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-16 h-16 rounded-xl border border-dashed border-slate-300 dark:border-[#334155] bg-slate-50 dark:bg-[#0B1F2B] flex items-center justify-center shrink-0 text-slate-400">
            <ImagePlus className="w-5 h-5" />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-[#334155] bg-white dark:bg-[#0B1F2B] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#5FA8D3]"
          >
            {value
              ? lang === 'ar'
                ? 'تغيير الصورة'
                : 'Change Image'
              : lang === 'ar'
              ? 'رفع صورة'
              : 'Upload Image'}
          </button>
          {value && !disabled && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-2.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/40 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              {lang === 'ar' ? 'حذف' : 'Remove'}
            </button>
          )}
        </div>
      </div>
    </FormField>
  );
};
