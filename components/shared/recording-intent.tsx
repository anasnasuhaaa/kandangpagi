"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { RecordingIntent } from "@/lib/domain/recording-intent";

const Intent = createContext<RecordingIntent | null>(null);

export function RecordingIntentScope({ intent, children }: { intent: RecordingIntent; children: ReactNode }) {
  return <Intent.Provider value={intent}>{children}</Intent.Provider>;
}

export function useRecordingIntent() {
  return useContext(Intent);
}
