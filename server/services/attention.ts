import { and, count, eq, inArray, lte, sql } from "drizzle-orm";
import { database } from "../../db";
import { correctionRequests, eggStockMovements, farmEvents } from "../../db/schema";
import { tableHref, tableParam } from "../../lib/domain/table-sort";
import { businessDate, formatQuantity } from "../../lib/format";
import { requireRole } from "../auth/permissions";
import { farmReaders, isEffective } from "./farm";
import { overdueVaccines } from "./health";

export type AttentionItem = {
  id: "overdue" | "today" | "sorting" | "correction";
  title: string;
  summary: string;
  severity: "danger" | "warning" | "info";
  href: string;
};

export async function operationalAttention(headers: Headers, db = database()) {
  const actor = await requireRole(headers, farmReaders, db);
  const today = businessDate();
  const [vaccines, [stock], requests] = await Promise.all([
    overdueVaccines(headers, today, db),
    db.select({ amount: sql`coalesce(sum(${eggStockMovements.deltaPieces}), 0)`.mapWith(BigInt) })
      .from(eggStockMovements).innerJoin(farmEvents, eq(farmEvents.id, eggStockMovements.eventId))
      .where(and(eq(eggStockMovements.category, "ungraded"), lte(farmEvents.businessDate, today),
        inArray(farmEvents.kind, ["egg_harvest", "egg_grading", "egg_sale", "egg_adjustment"]), isEffective(db))),
    actor.role === "administrator"
      ? db.select({ total: count() }).from(correctionRequests).where(eq(correctionRequests.status, "pending"))
      : null,
  ]);
  const items: AttentionItem[] = [];
  const vaccineHref = (filter: string) => tableHref("/kesehatan", { tab: "jadwal", akhir: today, filter });
  if (vaccines.overdue) items.push({
    id: "overdue", title: "Vaksin terlambat", summary: `${formatQuantity(vaccines.overdue)} jadwal melewati tanggal rencana`,
    severity: "danger", href: vaccineHref("overdue"),
  });
  if (vaccines.today) items.push({
    id: "today", title: "Vaksin dijadwalkan hari ini", summary: `${formatQuantity(vaccines.today)} jadwal belum terlaksana`,
    severity: "warning", href: vaccineHref("today"),
  });
  if (stock.amount > BigInt(0)) items.push({
    id: "sorting", title: "Telur belum disortir", summary: `${formatQuantity(stock.amount)} butir di gudang`,
    severity: "info", href: tableHref("/produksi-telur", { tab: "stok", akhir: today, filter: "ungraded" }),
  });
  if (requests?.[0].total) items.push({
    id: "correction", title: "Koreksi menunggu tinjauan", summary: `${formatQuantity(requests[0].total)} permintaan`,
    severity: "warning", href: tableHref("/keuangan", { tab: "riwayat", [tableParam("filter", "koreksi")]: "pending" }),
  });
  return { today, items, vaccines };
}
