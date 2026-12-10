import React from 'react';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'civilian'
  | 'undercover'
  | 'mrwhite'
  | 'danger'
  | 'violet';

export type BadgeSize = 'xs' | 'sm';

export interface BadgeProps {
  tone?: BadgeTone;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
  accent: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20',
  civilian: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25',
  undercover: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25',
  mrwhite: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25',
  danger: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25',
  violet: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/25',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  xs: 'text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide',
  sm: 'text-xs px-2.5 py-0.5 rounded-full font-semibold',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  size = 'sm',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap ${TONE_CLASSES[tone]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </span>
  );
};
