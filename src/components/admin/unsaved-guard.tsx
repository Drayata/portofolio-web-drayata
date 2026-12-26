"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "./confirm-dialog";

// The parts of the Navigation API used here; TypeScript 5.9 does not describe it yet.
type NavigateEvent = Event & { navigationType: string; destination: { key: string } };
type Navigation = EventTarget & { traverseTo: (key: string) => void };

/** Asks before leaving with unsaved changes: links, the sign-out form, back and forward, and closing the tab. */
export function UnsavedGuard({ dirty }: { dirty: boolean }) {
  const router = useRouter();
  const allowed = useRef(false);
  const [leave, setLeave] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (!dirty) return;
    allowed.current = false;
    const ask = (event: Event, proceed: () => void) => {
      event.preventDefault();
      event.stopPropagation();
      setLeave(() => proceed);
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      const newTab = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link?.target === "_blank";
      if (allowed.current || !link || newTab || link.getAttribute("href")?.startsWith("#")) return;
      const { href, origin, pathname, search, hash } = link;
      ask(event, () => (origin === location.origin ? router.push(pathname + search + hash) : location.assign(href)));
    };
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (allowed.current || !(form instanceof HTMLFormElement) || form.closest("main")) return;
      ask(event, () => form.requestSubmit());
    };
    const onNavigate = (event: Event) => {
      const { navigationType, destination, cancelable } = event as NavigateEvent;
      if (allowed.current || navigationType !== "traverse" || !cancelable) return;
      ask(event, () => navigation?.traverseTo(destination.key));
    };
    const onUnload = (event: BeforeUnloadEvent) => { if (!allowed.current) event.preventDefault(); };

    const { navigation } = window as unknown as { navigation?: Navigation };
    // Capture on window runs before React and next/link see the event.
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    window.addEventListener("beforeunload", onUnload);
    navigation?.addEventListener("navigate", onNavigate);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("beforeunload", onUnload);
      navigation?.removeEventListener("navigate", onNavigate);
    };
  }, [dirty, router]);

  return (
    <ConfirmDialog
      open={Boolean(leave)}
      title="Perubahan belum disimpan"
      body="Kalau pindah sekarang, perubahan di halaman ini hilang."
      confirmLabel="Buang perubahan"
      onConfirm={() => { allowed.current = true; setLeave(null); leave?.(); }}
      onClose={() => setLeave(null)}
    />
  );
}
