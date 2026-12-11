import React, { useState } from 'react';
import { Eye, EyeOff, Phone, Search, X } from 'lucide-react';
import { FormField } from './FormField';
import { buildInputClassName, InputSize, InputVariant } from './inputStyles';

export interface BaseFormControlProps {
  id?: string;
  name?: string;
  label?: string;
  required?: boolean;
  optionalLabel?: string;
  hint?: string;
  error?: string;
  size?: InputSize;
  variant?: InputVariant;
  className?: string;
  inputClassName?: string;
}

export interface TextInputProps
  extends BaseFormControlProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {}

export const TextInput: React.FC<TextInputProps> = ({
  id,
  name,
  label,
  required,
  optionalLabel,
  hint,
  error,
  size = 'md',
  variant = 'clinic',
  className,
  inputClassName,
  disabled,
  ...rest
}) => {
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
      <input
        id={controlId}
        name={name}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={buildInputClassName({
          size,
          variant,
          hasError: Boolean(error),
          disabled,
          extraClass: inputClassName,
        })}
        {...rest}
      />
    </FormField>
  );
};

export interface PhoneInputProps extends Omit<TextInputProps, 'type'> {
  prefixText?: string;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  id,
  name,
  label,
  required,
  optionalLabel,
  hint,
  error,
  size = 'md',
  variant = 'clinic',
  className,
  inputClassName,
  disabled,
  prefixText,
  ...rest
}) => {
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
      <div className="relative flex items-center" dir="ltr">
        <span className="absolute start-3 text-slate-400 pointer-events-none">
          <Phone className="w-4 h-4" />
        </span>
        {prefixText && (
          <span className="absolute end-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums pointer-events-none">
            {prefixText}
          </span>
        )}
        <input
          id={controlId}
          name={name}
          type="tel"
          dir="ltr"
          inputMode="tel"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={buildInputClassName({
            size,
            variant,
            hasError: Boolean(error),
            disabled,
            extraClass: `ps-9 ${prefixText ? 'pe-14' : 'pe-3.5'} tabular-nums ${inputClassName || ''}`,
          })}
          {...rest}
        />
      </div>
    </FormField>
  );
};

export interface PasswordInputProps extends Omit<TextInputProps, 'type'> {}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  name,
  label,
  required,
  optionalLabel,
  hint,
  error,
  size = 'md',
  variant = 'clinic',
  className,
  inputClassName,
  disabled,
  ...rest
}) => {
  const [visible, setVisible] = useState(false);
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
      <div className="relative">
        <input
          id={controlId}
          name={name}
          type={visible ? 'text' : 'password'}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={buildInputClassName({
            size,
            variant,
            hasError: Boolean(error),
            disabled,
            extraClass: `pe-10 ${inputClassName || ''}`,
          })}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </FormField>
  );
};

export interface SearchInputProps extends Omit<TextInputProps, 'type'> {
  onClear?: () => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  id,
  name,
  label,
  required,
  optionalLabel,
  hint,
  error,
  size = 'md',
  variant = 'clinic',
  className,
  inputClassName,
  disabled,
  value,
  onClear,
  ...rest
}) => {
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
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
        <input
          id={controlId}
          name={name}
          type="search"
          disabled={disabled}
          value={value}
          aria-invalid={Boolean(error)}
          className={buildInputClassName({
            size,
            variant,
            hasError: Boolean(error),
            disabled,
            extraClass: `ps-9 ${value && onClear ? 'pe-9' : ''} ${inputClassName || ''}`,
          })}
          {...rest}
        />
        {value && onClear && !disabled && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </FormField>
  );
};

export interface TextareaProps
  extends BaseFormControlProps,
    React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea: React.FC<TextareaProps> = ({
  id,
  name,
  label,
  required,
  optionalLabel,
  hint,
  error,
  size = 'md',
  variant = 'clinic',
  className,
  inputClassName,
  disabled,
  rows = 3,
  ...rest
}) => {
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
      <textarea
        id={controlId}
        name={name}
        rows={rows}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={buildInputClassName({
          size,
          variant,
          hasError: Boolean(error),
          disabled,
          extraClass: `resize-y min-h-[84px] ${inputClassName || ''}`,
        })}
        {...rest}
      />
    </FormField>
  );
};
