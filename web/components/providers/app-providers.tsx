"use client";

import { NotifyProvider } from "@/lib/notify";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <NotifyProvider>{children}</NotifyProvider>;
}
