"use client";

import { useEffect, useRef } from "react";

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

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="confirm-title" aria-describedby="confirm-body" onClose={onClose}>
      <h2 id="confirm-title">{title}</h2>
      <p className="mu" id="confirm-body">{body}</p>
      <div className="row">
        <button type="button" className="btn" autoFocus onClick={onClose}>Batal</button>
        <button type="button" className="btn danger" disabled={pending} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
