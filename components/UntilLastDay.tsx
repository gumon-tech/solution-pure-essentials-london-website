"use client";

import type { ReactNode } from "react";
import { useLondonDay } from "@/lib/use-london-day";

/** Shows its children through `ends` (YYYY-MM-DD, London), then `fallback` or nothing. */
export default function UntilLastDay({
  ends,
  buildDay,
  fallback = null,
  children,
}: {
  ends: string;
  buildDay: string;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  return useLondonDay(buildDay) <= ends ? children : fallback;
}
