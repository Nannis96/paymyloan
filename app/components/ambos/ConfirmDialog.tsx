"use client";

import { useCallback, useRef, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";

type ConfirmOptions = { title?: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean };

// Reemplazo de window.confirm con el estilo de los modales del sitio (UsersTable/AddRoleCard).
// Uso: const [confirm, confirmDialog] = useConfirm();  ...  if (!(await confirm({ message }))) return;
// y renderizar {confirmDialog} en el componente.
export function useConfirm() {
  const { t } = useSite();
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback((o: ConfirmOptions) => {
    resolver.current?.(false);
    setOpts(o);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOpts(null);
  };

  const dialog = opts ? (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      onKeyDown={(e) => e.key === "Escape" && close(false)}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-[420px] rounded-2xl border border-rule bg-surface p-6 shadow-2xl">
        <h2 id="confirm-dialog-title" className="mb-2 text-lg font-black text-ink">
          {opts.title ?? t.confirmDialog.title}
        </h2>
        <p id="confirm-dialog-message" className="mb-6 text-[14px] text-ink-2">
          {opts.message}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => close(false)}
            className="flex-1 rounded-lg border border-rule px-4 py-2.5 text-sm font-bold text-ink hover:bg-surface-2"
          >
            {opts.cancelLabel ?? t.confirmDialog.cancel}
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => close(true)}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition-opacity hover:opacity-90 ${opts.danger ? "bg-crit text-white" : "bg-accent text-accent-ink"}`}
          >
            {opts.confirmLabel ?? t.confirmDialog.confirm}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return [confirm, dialog] as const;
}
