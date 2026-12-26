"use client";

import { useState, useTransition } from "react";
import type { Result } from "@/types/portfolio";
import { toast } from "./toast";

/** Runs a Server Action and reports the outcome. Resolves to the data, or null when nothing was saved. */
export async function attempt<Data>(action: () => Promise<Result<Data>>, message: string | ((data: Data) => string)) {
  try {
    const result = await action();
    if (result.ok) {
      toast(typeof message === "string" ? message : message(result.data));
      return { data: result.data };
    }
    toast(result.message, { failed: true });
  } catch {
    toast("Gagal menyimpan. Periksa koneksi lalu coba lagi.", { failed: true });
  }
  return null;
}

/** Form state for one record. A different `key` means a different record, so the form starts over. */
export function useDraft<Values extends object>(source: Values, key: string) {
  const [state, setState] = useState({ key, saved: source, draft: source });
  if (state.key !== key) setState({ key, saved: source, draft: source });
  const [saving, startSaving] = useTransition();

  return {
    draft: state.draft,
    saving,
    dirty: JSON.stringify(state.draft) !== JSON.stringify(state.saved),
    change: (patch: Partial<Values>) => setState((current) => ({ ...current, draft: { ...current.draft, ...patch } })),
    reset: () => setState((current) => ({ ...current, draft: current.saved })),
    save<Data extends Partial<Values>>(action: (draft: Values) => Promise<Result<Data>>, message: string | ((data: Data) => string), after?: (data: Data) => void) {
      const sent = state.draft;
      startSaving(async () => {
        const done = await attempt(() => action(sent), message);
        if (!done) return;
        const saved = { ...sent, ...done.data };
        // Anything typed while the save was running stays in the form, still marked as unsaved.
        setState((current) => (current.key === key ? { key, saved, draft: current.draft === sent ? saved : current.draft } : current));
        after?.(done.data);
      });
    },
  };
}
