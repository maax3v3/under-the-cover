import React from 'react';
import { Minus, Plus } from 'lucide-react';

const CONTROL_BASE =
  'ui-focus w-full min-w-0 rounded-xl text-sm bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = '', ...rest }, ref) => (
  <input
    ref={ref}
    className={`${CONTROL_BASE} h-10 px-3.5 ${className}`}
    {...rest}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = '', ...rest }, ref) => (
  <textarea
    ref={ref}
    className={`${CONTROL_BASE} p-3 leading-relaxed ${className}`}
    {...rest}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className = '', children, ...rest }, ref) => (
  <select
    ref={ref}
    className={`${CONTROL_BASE} h-10 px-3 cursor-pointer ${className}`}
    {...rest}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  'aria-label': string;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  'aria-label': ariaLabel,
  disabled = false,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`ui-focus w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
      checked ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
    }`}
  >
    <span
      className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export type StepperTone = 'neutral' | 'undercover' | 'mrwhite';

export interface StepperProps {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  disableDecrement?: boolean;
  disableIncrement?: boolean;
  tone?: StepperTone;
  decrementLabel?: string;
  incrementLabel?: string;
}

const STEPPER_TONE: Record<StepperTone, { btn: string; val: string }> = {
  neutral: {
    btn: 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200',
    val: 'text-slate-900 dark:text-white',
  },
  undercover: {
    btn: 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300',
    val: 'text-amber-700 dark:text-amber-300',
  },
  mrwhite: {
    btn: 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-700 dark:text-cyan-300',
    val: 'text-cyan-700 dark:text-cyan-300',
  },
};

export const Stepper: React.FC<StepperProps> = ({
  value,
  onDecrement,
  onIncrement,
  disableDecrement = false,
  disableIncrement = false,
  tone = 'neutral',
  decrementLabel = 'Decrease',
  incrementLabel = 'Increase',
}) => {
  const styles = STEPPER_TONE[tone];
  return (
    <div className="inline-flex items-center gap-2.5">
      <button
        type="button"
        disabled={disableDecrement}
        onClick={onDecrement}
        aria-label={decrementLabel}
        className={`ui-focus ui-pressable w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${styles.btn}`}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className={`text-lg font-bold w-6 text-center tabular-nums ${styles.val}`}>
        {value}
      </span>
      <button
        type="button"
        disabled={disableIncrement}
        onClick={onIncrement}
        aria-label={incrementLabel}
        className={`ui-focus ui-pressable w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${styles.btn}`}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
