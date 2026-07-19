export type ToastType = 'success' | 'error' | 'info' | 'warning';

export type ToastOptions = {
  title?: string;
  message: string;
  type?: ToastType;
  duration?: number;
};

export type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
};

type ToastListener = (toast: ToastOptions & { id: string }) => void;
type ConfirmListener = (options: ConfirmOptions & { id: string; resolve: (ok: boolean) => void }) => void;

let toastListener: ToastListener | null = null;
let confirmListener: ConfirmListener | null = null;

export function registerNotifyHandlers(handlers: {
  onToast: ToastListener;
  onConfirm: ConfirmListener;
}) {
  toastListener = handlers.onToast;
  confirmListener = handlers.onConfirm;
}

export function unregisterNotifyHandlers() {
  toastListener = null;
  confirmListener = null;
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const toast = {
  show(options: ToastOptions) {
    toastListener?.({ ...options, id: uid(), type: options.type ?? 'info' });
  },
  success(message: string, title?: string) {
    toast.show({ message, title, type: 'success' });
  },
  error(message: string, title?: string) {
    toast.show({ message, title, type: 'error', duration: 4500 });
  },
  info(message: string, title?: string) {
    toast.show({ message, title, type: 'info' });
  },
  warning(message: string, title?: string) {
    toast.show({ message, title, type: 'warning' });
  },
};

export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!confirmListener) {
      resolve(false);
      return;
    }
    confirmListener({
      ...options,
      id: uid(),
      confirmLabel: options.confirmLabel ?? 'Confirm',
      cancelLabel: options.cancelLabel ?? 'Cancel',
      resolve,
    });
  });
}
