import { useCallback, useMemo, useState } from 'react';

export type FieldValidator<TValues, K extends keyof TValues> = (
  value: TValues[K],
  values: TValues
) => string | undefined;

export type ValidationSchema<TValues extends Record<string, any>> = {
  [K in keyof TValues]?: FieldValidator<TValues, K>;
};

export interface UseFormValidationOptions<TValues extends Record<string, any>> {
  initialValues: TValues;
  validators: ValidationSchema<TValues>;
}

/**
 * Touched-first validation hook:
 * - No premature error messages when opening a form or switching steps.
 * - Validates a field onBlur (marks touched) and immediately clears/revalidates onChange once touched or submitted.
 * - On invalid submit (`validateAll`), focuses and scrolls cleanly to the first invalid control.
 */
export function useFormValidation<TValues extends Record<string, any>>({
  initialValues,
  validators,
}: UseFormValidationOptions<TValues>) {
  const [values, setValues] = useState<TValues>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof TValues, boolean>>>({});
  const [rawErrors, setRawErrors] = useState<Partial<Record<keyof TValues, string>>>({});
  const [submitCount, setSubmitCount] = useState(0);

  const runFieldValidator = useCallback(
    <K extends keyof TValues>(field: K, nextValues: TValues): string | undefined => {
      const fn = validators[field];
      return fn ? fn(nextValues[field], nextValues) : undefined;
    },
    [validators]
  );

  const setFieldValue = useCallback(
    <K extends keyof TValues>(field: K, value: TValues[K]) => {
      setValues((prev) => {
        const next = { ...prev, [field]: value };
        if (touched[field] || submitCount > 0) {
          const msg = runFieldValidator(field, next);
          setRawErrors((errPrev) => {
            if (!msg && !errPrev[field]) return errPrev;
            const copy = { ...errPrev };
            if (msg) copy[field] = msg;
            else delete copy[field];
            return copy;
          });
        }
        return next;
      });
    },
    [touched, submitCount, runFieldValidator]
  );

  const setFieldTouched = useCallback(
    <K extends keyof TValues>(field: K, isTouched = true) => {
      setTouched((prev) => ({ ...prev, [field]: isTouched }));
      if (isTouched) {
        setRawErrors((errPrev) => {
          const msg = runFieldValidator(field, values);
          const copy = { ...errPrev };
          if (msg) copy[field] = msg;
          else delete copy[field];
          return copy;
        });
      }
    },
    [runFieldValidator, values]
  );

  const focusField = useCallback((fieldName: string) => {
    if (typeof document === 'undefined') return;
    const el =
      document.querySelector<HTMLElement>(`[name="${fieldName}"]`) ||
      document.getElementById(fieldName);
    if (el) {
      el.focus({ preventScroll: true });
      if (typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, []);

  const validateFields = useCallback(
    (fieldsToCheck?: (keyof TValues)[]): { valid: boolean; firstErrorKey?: keyof TValues } => {
      const keys = fieldsToCheck || (Object.keys(validators) as (keyof TValues)[]);
      const nextErrors: Partial<Record<keyof TValues, string>> = {};
      const nextTouched: Partial<Record<keyof TValues, boolean>> = { ...touched };
      let firstErrorKey: keyof TValues | undefined;

      keys.forEach((key) => {
        nextTouched[key] = true;
        const msg = runFieldValidator(key, values);
        if (msg) {
          nextErrors[key] = msg;
          if (!firstErrorKey) {
            firstErrorKey = key;
          }
        }
      });

      setSubmitCount((c) => c + 1);
      setTouched(nextTouched);
      setRawErrors((prev) => {
        const merged = { ...prev };
        keys.forEach((k) => {
          if (nextErrors[k]) merged[k] = nextErrors[k];
          else delete merged[k];
        });
        return merged;
      });

      if (firstErrorKey) {
        focusField(String(firstErrorKey));
      }

      return { valid: !firstErrorKey, firstErrorKey };
    },
    [validators, touched, runFieldValidator, values, focusField]
  );

  const resetForm = useCallback(
    (nextValues?: TValues) => {
      setValues(nextValues ?? initialValues);
      setTouched({});
      setRawErrors({});
      setSubmitCount(0);
    },
    [initialValues]
  );

  const getFieldError = useCallback(
    <K extends keyof TValues>(field: K): string | undefined => {
      if (!touched[field] && submitCount === 0) return undefined;
      return rawErrors[field];
    },
    [touched, submitCount, rawErrors]
  );

  const visibleErrors = useMemo(() => {
    const out: Partial<Record<keyof TValues, string>> = {};
    (Object.keys(rawErrors) as (keyof TValues)[]).forEach((k) => {
      if (touched[k] || submitCount > 0) {
        out[k] = rawErrors[k];
      }
    });
    return out;
  }, [rawErrors, touched, submitCount]);

  return {
    values,
    setValues,
    touched,
    errors: visibleErrors,
    submitCount,
    setFieldValue,
    setFieldTouched,
    getFieldError,
    validateFields,
    validateAll: () => validateFields(),
    resetForm,
  };
}
