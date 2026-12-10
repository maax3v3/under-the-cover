import React from 'react';
import { Check, X } from 'lucide-react';
import { Avatar } from './Avatar';

export interface ChipProps {
  label: string;
  avatar?: { emoji: string; color: string };
  meta?: string | number;
  selected?: boolean;
  onToggle?: () => void;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  avatar,
  meta,
  selected = false,
  onToggle,
  onDismiss,
  dismissLabel = 'Remove',
}) => {
  return (
    <div
      role={onToggle ? 'button' : undefined}
      tabIndex={onToggle ? 0 : undefined}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (onToggle && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onToggle();
        }
      }}
      className={`ui-focus ui-pressable inline-flex items-center gap-1.5 pl-1.5 pr-1.5 py-1 rounded-full border text-sm font-medium select-none max-w-full ${
        onToggle ? 'cursor-pointer' : ''
      } ${
        selected
          ? 'border-amber-500/70 bg-amber-500/15 text-slate-900 dark:text-white shadow-2xs'
          : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 opacity-80 hover:opacity-100'
      }`}
    >
      {avatar && <Avatar emoji={avatar.emoji} color={avatar.color} size="xs" />}
      <span className={`truncate ${!avatar ? 'pl-1.5' : ''}`}>{label}</span>
      {meta !== undefined && (
        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 shrink-0">
          {meta}
        </span>
      )}
      {selected && <Check className="w-3.5 h-3.5 text-amber-500 stroke-[3] shrink-0" />}
      {onDismiss && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          aria-label={dismissLabel}
          className="ui-focus w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/15 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-3 h-3 stroke-[2.5]" />
        </button>
      )}
    </div>
  );
};
