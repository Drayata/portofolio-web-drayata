"use client";

import { useOptimistic, useTransition } from "react";
import type { Result } from "@/types/portfolio";
import { attempt } from "./use-draft";

type SwitchProps = { checked: boolean; label: string; action: (next: boolean) => Promise<Result>; on: string; off: string; text?: (checked: boolean) => string };

/** Saves on click. The new position shows at once and goes back if the save fails. */
export function Switch({ checked, label, action, on, off, text }: SwitchProps) {
  const [shown, setShown] = useOptimistic(checked);
  const [pending, start] = useTransition();
  const flip = () => {
    if (pending) return;
    start(async () => {
      setShown(!checked);
      await attempt(() => action(!checked), checked ? off : on);
    });
  };
  return <>{text?.(shown)}<button type="button" className="sw" role="switch" aria-checked={shown} aria-label={label} onClick={flip} /></>;
}
