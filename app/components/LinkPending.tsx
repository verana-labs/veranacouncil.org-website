"use client";

import { useLinkStatus } from "next/link";

export function LinkPending() {
  const { pending } = useLinkStatus();
  return <span className="nav-pending" data-on={pending} aria-hidden="true" />;
}
