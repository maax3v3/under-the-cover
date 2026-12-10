import React from 'react';

export type CardVariant = 'default' | 'inset' | 'accent' | 'dashed';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 shadow-xs',
  inset:
    'border border-slate-200/70 dark:border-slate-800/70 bg-slate-50 dark:bg-slate-950/60',
  accent:
    'border border-amber-500/35 bg-gradient-to-br from-amber-500/15 to-orange-500/5',
  dashed:
    'border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}) => (
  <div
    className={`rounded-2xl ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`}
    {...rest}
  >
    {children}
  </div>
);

export interface SectionHeaderProps {
  icon?: React.ReactNode;
  title: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  icon,
  title,
  badge,
  action,
  className = '',
}) => (
  <div className={`flex flex-wrap items-center justify-between gap-2 ${className}`}>
    <div className="flex items-center gap-2 min-w-0">
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <h2 className="font-semibold text-base tracking-tight truncate">{title}</h2>
      {badge}
    </div>
    {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
  </div>
);

export const Overline: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <p
    className={`text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${className}`}
  >
    {children}
  </p>
);
