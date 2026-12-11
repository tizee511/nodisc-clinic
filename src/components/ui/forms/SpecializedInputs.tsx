import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { FormField } from './FormField';
import { BaseFormControlProps } from './TextInputs';
import { buildInputClassName } from './inputStyles';

export interface NumberInputProps
  extends BaseFormControlProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {}

export const NumberInput: React.FC<NumberInputProps> = ({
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
        type="number"
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={buildInputClassName({
          size,
          variant,
          hasError: Boolean(error),
          disabled,
          extraClass: `tabular-nums ${inputClassName || ''}`,
        })}
        {...rest}
      />
    </FormField>
  );
};

export interface CurrencyInputProps extends NumberInputProps {
  currencyLabel?: string;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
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
  currencyLabel = 'YER',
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
      <div className="relative flex items-center">
        <input
          id={controlId}
          name={name}
          type="number"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={buildInputClassName({
            size,
            variant,
            hasError: Boolean(error),
            disabled,
            extraClass: `pe-14 tabular-nums ${inputClassName || ''}`,
          })}
          {...rest}
        />
        <span className="absolute end-3 text-[11px] font-bold text-slate-500 dark:text-slate-400 pointer-events-none select-none">
          {currencyLabel}
        </span>
      </div>
    </FormField>
  );
};

export interface DatePickerProps
  extends BaseFormControlProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {}

export const DatePicker: React.FC<DatePickerProps> = ({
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
      <div className="relative">
        <Calendar className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 end-3 pointer-events-none" />
        <input
          id={controlId}
          name={name}
          type="date"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={buildInputClassName({
            size,
            variant,
            hasError: Boolean(error),
            disabled,
            extraClass: `pe-9 tabular-nums ${inputClassName || ''}`,
          })}
          {...rest}
        />
      </div>
    </FormField>
  );
};

export interface TimePickerProps
  extends BaseFormControlProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {}

export const TimePicker: React.FC<TimePickerProps> = ({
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
      <div className="relative">
        <Clock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 end-3 pointer-events-none" />
        <input
          id={controlId}
          name={name}
          type="time"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={buildInputClassName({
            size,
            variant,
            hasError: Boolean(error),
            disabled,
            extraClass: `pe-9 tabular-nums ${inputClassName || ''}`,
          })}
          {...rest}
        />
      </div>
    </FormField>
  );
};
