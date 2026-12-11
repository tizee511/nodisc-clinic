import React from 'react';
import { AlertCircle } from 'lucide-react';

export interface FormFieldProps {
  id?: string;
  label?: string;
  required?: boolean;
  optionalLabel?: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  required,
  optionalLabel,
  hint,
  error,
  className = '',
  children,
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="block text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-[#E2E8F0]"
          >
            {label}
            {required && <span className="text-rose-600 ms-1">*</span>}
          </label>
          {!required && optionalLabel && (
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {optionalLabel}
            </span>
          )}
        </div>
      )}

      {children}

      {error ? (
        <p
          role="alert"
          className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1 font-medium animate-accordion-reveal"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : (
        hint && <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{hint}</p>
      )}
    </div>
  );
};
