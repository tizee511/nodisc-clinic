import React from 'react';
import { motion } from 'motion/react';

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const GeometricSectionDivider: React.FC<{ variant?: 'light' | 'subtle' }> = ({
  variant = 'light',
}) => (
  <motion.div
    initial={{ opacity: 0, scaleX: 0.78 }}
    whileInView={{ opacity: 1, scaleX: 1 }}
    viewport={{ once: true, amount: 0.5 }}
    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
    aria-hidden="true"
    className={`w-full py-2 ${
      variant === 'subtle' ? 'bg-[#F8FAFC] dark:bg-[#0F172A]' : 'bg-transparent'
    }`}
  >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-center gap-3">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#1B4965]/25 dark:via-[#5FA8D3]/30 to-[#1B4965]/45 dark:to-[#5FA8D3]/50" />
      <span className="w-1.5 h-1.5 rotate-45 border border-[#5FA8D3]/60 bg-white dark:bg-[#1E293B] shrink-0" />
      <div className="relative w-6 h-6 rotate-45 rounded-[4px] border border-[#D4A843]/50 bg-white dark:bg-[#1E293B] shadow-xs flex items-center justify-center shrink-0">
        <span className="w-2 h-2 rounded-[2px] bg-gradient-to-br from-[#1B4965] to-[#D4A843]" />
      </div>
      <span className="w-1.5 h-1.5 rotate-45 border border-[#5FA8D3]/60 bg-white dark:bg-[#1E293B] shrink-0" />
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#1B4965]/25 dark:via-[#5FA8D3]/30 to-[#1B4965]/45 dark:to-[#5FA8D3]/50" />
    </div>
  </motion.div>
);

export const GeometricTitleRule: React.FC<{ light?: boolean }> = ({ light = false }) => (
  <div aria-hidden="true" className="flex items-center gap-1.5 mt-2">
    <span
      className={`h-[3px] w-10 rounded-full ${
        light
          ? 'bg-gradient-to-r from-[#D4A843] to-[#97CDE9]'
          : 'bg-gradient-to-r from-[#1B4965] to-[#5FA8D3] dark:from-[#5FA8D3] dark:to-[#D4A843]'
      }`}
    />
    <span
      className={`w-1.5 h-1.5 rotate-45 rounded-[1px] ${
        light ? 'bg-[#D4A843]' : 'bg-[#D4A843]'
      }`}
    />
    <span
      className={`h-[1.5px] w-4 rounded-full ${
        light ? 'bg-white/35' : 'bg-[#1B4965]/25 dark:bg-[#5FA8D3]/35'
      }`}
    />
  </div>
);
