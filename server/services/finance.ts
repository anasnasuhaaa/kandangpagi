import { and, desc, eq, gte, inArray, lt, lte, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { database } from "../../db";
import { farmCash, farmEvents, transactionReceipts } from "../../db/schema";
import { dailyCashChart } from "../../lib/domain/dashboard";
import { cashOpeningSchema, manualCashSchema } from "../../lib/domain/finance-input";
import { requireRole } from "../auth/permissions";
import { ServiceError } from "./errors";
import { farmCommand, isEffective, parseInput, type Store } from "./farm";

export const financeReaders = ["administrator", "pemilik"] as const;

export async function openCash(headers: Headers, raw: unknown, db = database()) {
  return farmCommand(headers, ["administrator"], db, "cash_opening", parseInput(cashOpeningSchema, raw),
    async (tx, _, event, input) => {
      const [previous] = await tx.select({ id: farmCash.id }).from(farmCash).innerJoin(farmEvents, eq(farmEvents.id, farmCash.id))
        .where(and(eq(farmCash.direction, "opening"), isEffective(tx))).limit(1);
      if (previous) throw new ServiceError("conflict", "Kas farm sudah memiliki saldo awal.");
      const [earlier] = await tx.select({ id: farmCash.id }).from(farmCash).innerJoin(farmEvents, eq(farmEvents.id, farmCash.id))
        .where(and(isEffective(tx), lt(farmEvents.businessDate, input.businessDate))).limit(1);
      if (earlier) throw new ServiceError("conflict", "Saldo awal harus dicatat sebelum transaksi kas pertama.");
      await tx.insert(farmCash).values({ id: event.id, direction: "opening", deltaIdr: input.amount, category: "Saldo awal" });
    });
}

export async function postCash(headers: Headers, raw: unknown, db = database()) {
  return farmCommand(headers, ["administrator"], db, "cash_manual", parseInput(manualCashSchema, raw),
    async (tx, _, event, input) => {
      await tx.insert(farmCash).values({
        id: event.id, direction: input.direction, category: input.category,
        deltaIdr: input.direction === "income" ? input.amount : -input.amount,
      });
    });
}

export async function farmCashSummary(store: Store, period: { from: string; to: string }) {
  const original = alias(farmCash, "cash_original");
  const direction = sql`coalesce(${original.direction}, ${farmCash.direction})`;
  const total = (where?: ReturnType<typeof sql>) => where
    ? sql`coalesce(sum(${farmCash.deltaIdr}) filter (where ${where}), 0)`.mapWith(BigInt)
    : sql`coalesce(sum(${farmCash.deltaIdr}), 0)`.mapWith(BigInt);
  const [summary] = await store.select({
    balance: total(),
    starting: total(sql`${farmEvents.businessDate} < ${period.from}`),
    income: total(sql`${farmEvents.businessDate} >= ${period.from} and ${direction} = 'income'`),
    outgoing: total(sql`${farmEvents.businessDate} >= ${period.from} and ${direction} = 'expense'`),
    opening: total(sql`${direction} = 'opening'`),
    hasOpening: sql<boolean>`coalesce(sum(case when ${direction} <> 'opening' then 0 when ${farmCash.direction} = 'reversal' then -1 else 1 end), 0) > 0`,
    count: sql`count(*)`.mapWith(Number),
  }).from(farmCash).innerJoin(farmEvents, eq(farmEvents.id, farmCash.id))
    .leftJoin(original, eq(farmCash.reversesId, original.id)).where(lte(farmEvents.businessDate, period.to));
  const { outgoing, ...rest } = summary;
  return { ...rest, expense: -outgoing, net: rest.income + outgoing };
}

export async function financeView(headers: Headers, period: { from: string; to: string }, db = database()) {
  await requireRole(headers, financeReaders, db);
  const [summary, rows] = await Promise.all([
    farmCashSummary(db, period),
    db.select({
      id: farmCash.id, direction: farmCash.direction, category: farmCash.category, delta: farmCash.deltaIdr,
      reversesId: farmCash.reversesId, date: farmEvents.businessDate, origin: farmEvents.kind, note: farmEvents.note,
      effective: isEffective(db), attachment: transactionReceipts.id,
    }).from(farmCash).innerJoin(farmEvents, eq(farmCash.id, farmEvents.id))
      .leftJoin(transactionReceipts, and(eq(transactionReceipts.cashId, farmCash.id), eq(transactionReceipts.status, "active")))
      .where(and(gte(farmEvents.businessDate, period.from), lte(farmEvents.businessDate, period.to)))
      .orderBy(desc(farmEvents.businessDate), desc(farmEvents.sequence)),
  ]);
  return { ...summary, rows };
}

export async function financeSummary(headers: Headers, period: { from: string; to: string }, db = database()) {
  await requireRole(headers, financeReaders, db);
  return farmCashSummary(db, period);
}

export async function dashboardCash(headers: Headers, period: { from: string; to: string }, db = database()) {
  await requireRole(headers, financeReaders, db);
  const [summary, daily] = await Promise.all([
    farmCashSummary(db, period),
    db.select({
      day: farmEvents.businessDate,
      income: sql`coalesce(sum(${farmCash.deltaIdr}) filter (where ${farmCash.direction} = 'income'), 0)`.mapWith(BigInt),
      expense: sql`coalesce(-sum(${farmCash.deltaIdr}) filter (where ${farmCash.direction} = 'expense'), 0)`.mapWith(BigInt),
    }).from(farmCash).innerJoin(farmEvents, eq(farmEvents.id, farmCash.id))
      .where(and(gte(farmEvents.businessDate, period.from), lte(farmEvents.businessDate, period.to),
        inArray(farmCash.direction, ["income", "expense"]), isEffective(db)))
      .groupBy(farmEvents.businessDate),
  ]);
  return { ...summary, chart: dailyCashChart(period, daily) };
}
