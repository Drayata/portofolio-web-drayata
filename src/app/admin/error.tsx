"use client";

import PanelError from "./(panel)/error";

/** Catches a failed admin check, which happens in the panel layout, above the panel's own error screen. */
export default function AdminError(props: React.ComponentProps<typeof PanelError>) {
  return <main className="wrap"><PanelError {...props} /></main>;
}
