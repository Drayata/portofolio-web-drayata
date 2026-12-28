"use client";

import { Check, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

type Toast = { id: number; message: string; failed: boolean };
let show: ((toast: Toast) => void) | null = null;
let nextId = 0;

/** Call from any admin client component. A new message replaces the one on screen. */
export function toast(message: string, { failed = false } = {}) {
  show?.({ id: ++nextId, message, failed });
}

export function Toaster() {
  const [current, setCurrent] = useState<Toast | null>(null);

  useEffect(() => {
    show = setCurrent;
    return () => { show = null; };
  }, []);

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(() => setCurrent(null), current.failed ? 6000 : 2600);
    return () => window.clearTimeout(timer);
  }, [current]);

  const Icon = current?.failed ? TriangleAlert : Check;
  return (
    <div className="toasts" role="status">
      {current ? <div className="toast" key={current.id}><Icon size={17} strokeWidth={1.8} aria-hidden="true" /><span>{current.message}</span></div> : null}
    </div>
  );
}
