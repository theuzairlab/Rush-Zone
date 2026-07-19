"use client";

import { useCallback, useEffect, useState } from "react";
import { Toaster, toast as sonnerToast } from "sonner";

export type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
};

type ActiveConfirm = ConfirmOptions & { id: string; resolve: (ok: boolean) => void };

let confirmHandler: ((options: ActiveConfirm) => void) | null = null;

export const toast = {
  success: (message: string, title?: string) =>
    sonnerToast.success(title ?? "Success", { description: message }),
  error: (message: string, title?: string) =>
    sonnerToast.error(title ?? "Error", { description: message }),
  info: (message: string, title?: string) =>
    sonnerToast.info(title ?? "Info", { description: message }),
  warning: (message: string, title?: string) =>
    sonnerToast.warning(title ?? "Warning", { description: message }),
  promise: <T,>(
    promise: Promise<T>,
    messages: { loading: string; success: string; error: string },
  ) => sonnerToast.promise(promise, messages),
};

export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!confirmHandler) {
      resolve(false);
      return;
    }
    confirmHandler({
      ...options,
      id: `${Date.now()}`,
      confirmLabel: options.confirmLabel ?? "Confirm",
      cancelLabel: options.cancelLabel ?? "Cancel",
      resolve,
    });
  });
}

export function NotifyProvider({ children }: { children: React.ReactNode }) {
  const [confirmState, setConfirmState] = useState<ActiveConfirm | null>(null);

  const showConfirm = useCallback((options: ActiveConfirm) => {
    setConfirmState(options);
  }, []);

  useEffect(() => {
    confirmHandler = showConfirm;
    return () => {
      confirmHandler = null;
    };
  }, [showConfirm]);

  const closeConfirm = async (ok: boolean) => {
    if (!confirmState) return;
    if (ok) {
      try {
        await confirmState.onConfirm?.();
        confirmState.resolve(true);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Action failed");
        confirmState.resolve(false);
      }
    } else {
      confirmState.onCancel?.();
      confirmState.resolve(false);
    }
    setConfirmState(null);
  };

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          },
        }}
      />
      {confirmState && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-6"
          onClick={() => closeConfirm(false)}
        >
          <div
            className="card w-full max-w-md border border-[var(--border)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-2 text-lg font-black text-[var(--text)]">{confirmState.title}</h3>
            {confirmState.message ? (
              <p className="mb-6 text-sm leading-relaxed text-[var(--text-2)]">{confirmState.message}</p>
            ) : null}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-inset)] py-3 text-sm font-bold text-[var(--text)]"
              >
                {confirmState.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className={`flex-1 rounded-lg py-3 text-sm font-extrabold ${
                  confirmState.destructive
                    ? "border border-[rgba(231,76,60,0.4)] bg-[rgba(231,76,60,0.12)] text-[#E74C3C]"
                    : "bg-[var(--spark-gradient)] text-white"
                }`}
              >
                {confirmState.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
