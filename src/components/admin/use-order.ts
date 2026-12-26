"use client";

import { useOptimistic, useTransition } from "react";
import { reorder } from "@/app/admin/(panel)/actions";
import { attempt } from "./use-draft";

/** Shows the new order at once and saves it. Clicks in quick succession each send the full order, so the last one wins. */
export function useOrder<Item extends { id: string }>(table: "projects" | "certifications", items: readonly Item[], message: string) {
  const [shown, setShown] = useOptimistic(items);
  const [, start] = useTransition();
  const swap = (first: Item, second: Item) => {
    const next = shown.map((item) => (item.id === first.id ? second : item.id === second.id ? first : item));
    start(async () => {
      setShown(next);
      await attempt(() => reorder(table, next.map(({ id }) => id)), message);
    });
  };
  return [shown, swap] as const;
}
