import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button, IconButton } from './Button';

export interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  size?: 'sm' | 'md';
  sheetOnMobile?: boolean;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  size = 'sm',
  sheetOnMobile = false,
  children,
}) => {
  useEffect(() => {
    if (!open || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex justify-center ${
        sheetOnMobile ? 'items-end sm:items-center p-0 sm:p-4' : 'items-center p-4'
      }`}
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${size === 'md' ? 'max-w-lg' : 'max-w-sm'} max-h-[90dvh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden ${
          sheetOnMobile ? 'rounded-t-3xl sm:rounded-3xl' : 'rounded-3xl'
        }`}
      >
        {title && (
          <div className="flex items-center justify-between gap-2 px-5 pt-5 pb-3 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
            <h3 className="font-bold text-base truncate">{title}</h3>
            {onClose && (
              <IconButton variant="ghost" size="sm" onClick={onClose} aria-label="Close">
                <X className="w-4 h-4" />
              </IconButton>
            )}
          </div>
        )}
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: 'danger' | 'primary';
  extraAction?: {
    label: string;
    onClick: () => void;
  };
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  icon,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'danger',
  extraAction,
}) => {
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="text-center">
        {icon && <div className="mb-3 flex justify-center">{icon}</div>}
        <h3 className="text-lg font-bold tracking-tight">{title}</h3>
        {description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            {description}
          </p>
        )}

        {extraAction ? (
          <div className="mt-5 flex flex-col gap-2">
            <Button variant="soft-accent" fullWidth onClick={extraAction.onClick}>
              {extraAction.label}
            </Button>
            <Button
              variant={tone === 'danger' ? 'danger' : 'primary'}
              fullWidth
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
            <Button variant="secondary" fullWidth onClick={onClose}>
              {cancelLabel}
            </Button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="secondary" fullWidth onClick={onClose}>
              {cancelLabel}
            </Button>
            <Button
              variant={tone === 'danger' ? 'danger' : 'primary'}
              fullWidth
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
