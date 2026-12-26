"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { Visit } from "@/lib/visits";

const enabled = process.env.NODE_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

const isPrivate = () => navigator.webdriver || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

/** sendBeacon never delays a navigation and still goes out while the page closes. Offline it would only log a network error. */
function send(visit: Visit) {
  if (!navigator.onLine) return;
  try {
    navigator.sendBeacon("/api/visit", JSON.stringify(visit));
  } catch {
    // Counting a visit is never worth breaking the page for.
  }
}

const newId = () => crypto.randomUUID();
const origin = (path: string) => ({
  path,
  // The host is enough to name a source. Search terms and full addresses never leave the browser.
  referrer: URL.canParse(document.referrer) ? new URL(document.referrer).hostname : "",
  campaign: (new URLSearchParams(location.search).get("utm_source") ?? "").slice(0, 60),
  touch: navigator.maxTouchPoints > 1,
});

export function VisitTracker() {
  const path = usePathname();

  useEffect(() => {
    if (!enabled || isPrivate()) return;
    let id = "";
    let visible = 0;
    let since: number | null = null;
    let sent = 0;

    const start = () => {
      id = newId();
      visible = sent = 0;
      since = document.hidden ? null : performance.now();
      send({ kind: "view", id, ...origin(path) });
    };
    const pause = () => {
      if (since !== null) visible += performance.now() - since;
      since = null;
      const visibleMs = Math.min(Math.round(visible), 86_400_000);
      if (visibleMs > sent) send({ kind: "time", id, visibleMs });
      sent = visibleMs;
    };
    const onVisibility = () => (document.hidden ? pause() : (since ??= performance.now()));
    // Coming back through the browser's page cache does not run this effect again.
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) start(); };
    // A middle click opens the link too, but reports itself as auxclick, just like a right click.
    const onClick = (event: MouseEvent) => {
      if (event.button === 2) return;
      const channel = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-channel]")?.dataset.channel : undefined;
      if (channel) send({ kind: "contact", id: newId(), ...origin(path), channel: channel as Extract<Visit, { kind: "contact" }>["channel"] });
    };

    start();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", onShow);
    document.addEventListener("click", onClick);
    document.addEventListener("auxclick", onClick);
    return () => {
      pause();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("click", onClick);
      document.removeEventListener("auxclick", onClick);
    };
  }, [path]);

  return null;
}
