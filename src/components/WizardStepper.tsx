import React from 'react';
import { Check } from 'lucide-react';

export interface WizardStepItem<T extends number = number> {
  step: T;
  label: string;
}

interface WizardStepperProps<T extends number> {
  steps: WizardStepItem<T>[];
  currentStep: T;
  maxReachedStep: T;
  isStepCompleted?: (step: T) => boolean;
  onStepClick: (step: T) => void;
  counterLabel: string;
  variant?: 'clinic' | 'store';
}

export function WizardStepper<T extends number>({
  steps,
  currentStep,
  maxReachedStep,
  isStepCompleted,
  onStepClick,
  counterLabel,
  variant = 'clinic',
}: WizardStepperProps<T>) {
  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.step === currentStep)
  );
  const progressPct = steps.length > 1 ? (currentIdx / (steps.length - 1)) * 100 : 0;
  const activeLabel = steps.find((s) => s.step === currentStep)?.label || '';
  const isStore = variant === 'store';

  return (
    <div
      className={`border-b px-3 sm:px-8 py-4 sm:py-5 space-y-4 sm:space-y-5 ${
        isStore
          ? 'bg-[#F7F8FA] dark:bg-[#141720] border-[#EAECF0] dark:border-[#2C3344]'
          : 'bg-slate-50/90 border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-md whitespace-nowrap ${
            isStore
              ? 'text-[#006464] dark:text-[#ACEC98] bg-[#E9F5E3] dark:bg-[#006464]/40'
              : 'text-[#0F4C5C] bg-[#0F4C5C]/10'
          }`}
        >
          {counterLabel}
        </span>
        <span
          className={`text-[11px] sm:text-xs font-semibold truncate ${
            isStore ? 'text-[#475467] dark:text-[#CBD5E1]' : 'text-slate-600'
          }`}
        >
          {activeLabel}
        </span>
      </div>

      {/* Continuous Line Timeline Stepper (no boxes around steps) */}
      <div className="relative">
        {/* Track Line connecting centers of first and last step */}
        <div
          aria-hidden="true"
          className={`absolute top-4 sm:top-[18px] ${
            steps.length === 3
              ? 'start-[16.6667%] end-[16.6667%]'
              : steps.length === 2
              ? 'start-[25%] end-[25%]'
              : 'start-[12.5%] end-[12.5%]'
          } h-[3px] rounded-full overflow-hidden ${
            isStore ? 'bg-[#EAECF0] dark:bg-[#2C3344]' : 'bg-slate-200'
          }`}
        >
          <div
            className={`absolute top-0 start-0 h-full rounded-full transition-[width] duration-300 ease-out ${
              isStore
                ? 'bg-gradient-to-r from-[#006464] via-[#039D55] to-[#6CBE45]'
                : 'bg-gradient-to-r from-[#0F4C5C] via-[#0284C7] to-emerald-500'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div
          className={`relative z-10 grid gap-1 sm:gap-2 ${
            steps.length === 3
              ? 'grid-cols-3'
              : steps.length === 2
              ? 'grid-cols-2'
              : 'grid-cols-4'
          }`}
        >
          {steps.map(({ step, label }) => {
            const isActive = currentStep === step;
            const isCompleted = isStepCompleted
              ? isStepCompleted(step)
              : step < currentStep;
            const canJump = step <= maxReachedStep || step < currentStep;

            return (
              <button
                key={step}
                type="button"
                disabled={!canJump}
                onClick={() => onStepClick(step)}
                aria-current={isActive ? 'step' : undefined}
                className={`group flex flex-col items-center text-center gap-1.5 sm:gap-2 bg-transparent border-0 p-0 min-h-[44px] focus-visible:outline-none ${
                  canJump ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center text-xs sm:text-sm font-bold shrink-0 ring-4 transition-all duration-200 ${
                    isStore ? 'ring-[#F7F8FA] dark:ring-[#141720]' : 'ring-slate-50'
                  } ${
                    isActive
                      ? isStore
                        ? 'bg-[#006464] text-white shadow-md scale-110'
                        : 'bg-gradient-to-br from-[#0F4C5C] to-[#0284C7] text-white shadow-[0_4px_14px_-2px_rgba(2,132,199,0.55)] scale-110'
                      : isCompleted
                      ? isStore
                        ? 'bg-[#6CBE45] text-white shadow-xs group-hover:scale-105'
                        : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs group-hover:scale-105'
                      : isStore
                      ? 'bg-white dark:bg-[#1B202C] border-2 border-[#D0D5DD] dark:border-[#2C3344] text-[#667085] dark:text-[#94A3B8]'
                      : 'bg-white border-2 border-slate-300 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step}
                </span>

                <span
                  className={`text-[10.5px] sm:text-xs font-bold leading-snug line-clamp-2 max-w-[78px] sm:max-w-none transition-colors ${
                    isActive
                      ? isStore
                        ? 'text-[#006464] dark:text-[#ACEC98]'
                        : 'text-[#0F4C5C]'
                      : isCompleted
                      ? isStore
                        ? 'text-[#039D55] dark:text-[#6CBE45]'
                        : 'text-emerald-700 group-hover:text-emerald-800'
                      : isStore
                      ? 'text-[#667085] dark:text-[#94A3B8]'
                      : 'text-slate-400'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
