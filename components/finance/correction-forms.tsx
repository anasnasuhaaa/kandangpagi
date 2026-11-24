"use client";

import { LedgerFields, LedgerForm, amountField, selectField, textField, type Choice } from "@/components/inventory/ledger-form";
import { correctionInputSchema, correctionReviewSchema } from "@/lib/domain/finance-input";
import { formatIDR, formatQuantity } from "@/lib/format";
import { wholePieces, positiveIdr } from "@/lib/domain/production-input";
import { kilogramsSchema } from "@/lib/validation";
import { directCorrectionAction, requestCorrectionAction, reviewCorrectionAction } from "@/server/services/workflow-actions";

export type CorrectionChoice = Choice & { modes: ("cancel" | "count" | "amount" | "closing")[] };
const options = {
  cancel: "Batalkan pencatatan", count: "Ganti jumlah mutasi", amount: "Ganti nilai kas", closing: "Ganti atau verifikasi sisa pakan",
};
export function CorrectionForm({ selected, choices, direct }: {
  selected?: CorrectionChoice; choices?: CorrectionChoice[]; direct: boolean;
}) {
  return <LedgerForm intentIcon="edit" title={direct ? "Koreksi catatan" : "Ajukan koreksi"} description={direct
    ? "Catatan asli tetap ada. Sistem memeriksa dampak pada riwayat sebelum menyimpan."
    : "Ajukan perubahan untuk ditinjau Administrator."}
    fields={[...(selected ? [] : [selectField("id", "Catatan yang dikoreksi", choices ?? [])]), textField("reason", "Alasan koreksi")]}
    schema={correctionInputSchema} action={direct ? directCorrectionAction : requestCorrectionAction}
    prepare={(raw) => ({ ...raw, id: selected?.value ?? raw.id })}
    initial={{ proposed: "cancel" }}
    destructive={direct && selected?.modes.length === 1 && selected.modes[0] === "cancel"}
    preview={(values) => {
      if (values.proposed === "amount") {
        const amount = positiveIdr.safeParse(values.amount);
        return amount.success ? `Nilai pengganti ${formatIDR(amount.data)}` : undefined;
      }
      if (values.proposed === "count") {
        const count = wholePieces.safeParse(values.count);
        return count.success ? `Jumlah pengganti ${formatQuantity(count.data)} ekor` : undefined;
      }
      if (values.proposed === "closing") {
        const closing = kilogramsSchema.safeParse(values.closing);
        return closing.success ? `Pengukuran baru ${formatQuantity(closing.data / 1000)} kg` : undefined;
      }
    }}
    confirm={direct ? "Koreksi disimpan sebagai pembalik dan, bila diperlukan, catatan pengganti." : undefined}
    renderExtra={(errors, values, update) => {
      const choice = selected ?? choices?.find(({ value }) => value === values.id);
      const modes = choice?.modes ?? ["cancel"];
      return <LedgerFields fields={[
        selectField("proposed", "Bentuk koreksi", modes.map((mode) => ({ value: mode, label: options[mode as keyof typeof options] })), "cancel"),
        ...(values.proposed === "count" ? [amountField("count", "Jumlah pengganti (ekor)")] : []),
        ...(values.proposed === "amount" ? [amountField("amount", "Nilai pengganti (Rp)")] : []),
        ...(values.proposed === "closing" ? [amountField("closing", "Sisa terukur pengganti (kg)", undefined, true)] : []),
      ]} errors={errors} update={update} />;
    }} />;
}

export function ReviewCorrectionForm({ id }: { id: string }) {
  return <LedgerForm intentIcon="history" title="Tinjau permintaan" description="Periksa catatan, usulan, dan alasan sebelum menentukan keputusan."
    schema={correctionReviewSchema} action={reviewCorrectionAction} fields={[
      selectField("outcome", "Keputusan", [{ value: "approved", label: "Setujui" }, { value: "rejected", label: "Tolak" }]),
      textField("reason", "Alasan keputusan"),
    ]} prepare={(raw) => ({ ...raw, id })} confirm="Keputusan akan tercatat dalam riwayat koreksi." />;
}
