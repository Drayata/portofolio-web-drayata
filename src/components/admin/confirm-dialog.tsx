"use client";

import { useEffect, useId, useRef } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  pending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/** Native modal dialog: the browser traps focus, closes on Escape and returns focus afterwards. */
export function ConfirmDialog({ open, title, body, confirmLabel, pending, onConfirm, onClose }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-body`} onClose={onClose}>
      <h2 id={`${id}-title`}>{title}</h2>
      <p className="mu" id={`${id}-body`}>{body}</p>
      <div className="row">
        <button type="button" className="btn" autoFocus onClick={() => ref.current?.close()}>Batal</button>
        <button type="button" className="btn danger" disabled={pending} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
