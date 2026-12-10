import React from 'react';

export type BannerTone = 'info' | 'warning' | 'success' | 'danger' | 'accent';

export interface BannerProps {
  tone?: BannerTone;
  icon?: React.ReactNode;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const BANNER_CLASSES: Record<BannerTone, string> = {
  info: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  danger: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  accent:
    'border-amber-500/35 bg-gradient-to-r from-amber-500/15 to-orange-500/10 text-slate-900 dark:text-white',
};

export const Banner: React.FC<BannerProps> = ({
  tone = 'warning',
  icon,
  title,
  children,
  className = '',
}) => (
  <div
    className={`rounded-2xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${BANNER_CLASSES[tone]} ${className}`}
  >
    {icon && <span className="shrink-0 mt-0.5">{icon}</span>}
    <div className="min-w-0 flex-1">
      {title && <p className="font-bold text-sm leading-tight mb-0.5">{title}</p>}
      <div className="leading-relaxed">{children}</div>
    </div>
  </div>
);

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 px-6 py-10 text-center">
    {icon && (
      <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 flex items-center justify-center mx-auto mb-3">
        {icon}
      </div>
    )}
    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</p>
    {description && (
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
        {description}
      </p>
    )}
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);
