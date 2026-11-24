import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { recordingActions, recordingHref, type RecordingIntent } from "@/lib/domain/recording-intent";

export function QuickRecording({ today, actions }: { today: string; actions: readonly RecordingIntent[] }) {
  if (!actions.length) return null;
  return <section aria-label="Pencatatan cepat" className="space-y-2">
    <h2 className="text-base font-semibold">Pencatatan cepat</h2>
    <div className="flex flex-wrap gap-2">
      {actions.map((intent, index) => <Link key={intent} href={recordingHref(intent, today)} prefetch={false}
        className={buttonVariants({ variant: index === 0 ? "default" : "outline", className: "min-h-11" })}>
        <Plus aria-hidden="true" />{recordingActions[intent].label}
      </Link>)}
    </div>
  </section>;
}
