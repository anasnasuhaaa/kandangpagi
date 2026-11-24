import { and, count, eq, inArray } from "drizzle-orm";
import { database } from "../../db";
import { barns, farmEvents, feedProducts } from "../../db/schema";
import type { RecordingIntent } from "../../lib/domain/recording-intent";
import { businessDate } from "../../lib/format";
import { requireRole } from "../auth/permissions";
import { eggProjection } from "./eggs";
import { farmOperators, isEffective } from "./farm";
import { feedProjection } from "./feed";
import { populationPeriodData } from "./population";

export async function dailyOperations(headers: Headers, db = database()) {
  const actor = await requireRole(headers, farmOperators, db);
  const today = businessDate();
  const [population, feed, stock, activeBarns, products, issues] = await Promise.all([
    populationPeriodData(db, { from: today, to: today }),
    feedProjection(db, today, undefined, today),
    eggProjection(db, today),
    db.select({ id: barns.id }).from(barns).where(eq(barns.active, true)),
    db.select({ id: feedProducts.id }).from(feedProducts).where(eq(feedProducts.active, true)),
    db.select({ total: count() }).from(farmEvents).where(and(eq(farmEvents.businessDate, today), isEffective(db), inArray(farmEvents.kind, ["feed_issue"]))),
  ]);
  const day = population.timeline[0];
  const activeBarnIds = new Set(activeBarns.map(({ id }) => id));
  const activeProductIds = new Set(products.map(({ id }) => id));
  const measurements = feed.daily.filter((row) => row.day === today);
  const readyWarehouse = [...feed.balances.values()].some(({ barnId, productId, grams }) => !barnId && grams > 0 && activeProductIds.has(productId));
  const actions: RecordingIntent[] = [];
  if (day.activeBarnIds.some((id) => activeBarnIds.has(id))) actions.push("panen");
  if (readyWarehouse && activeBarns.length) actions.push("distribusi");
  if (products.length && activeBarns.length) actions.push("sisa");
  if (day.activeFlocks) actions.push("mutasi");
  if (activeBarns.length) actions.push("kesehatan");
  if (stock.balances.ungraded > 0) actions.push("sortir");
  if (actor.role === "administrator") {
    if (products.length) actions.push("pembelian");
    actions.push("pemasukan");
  }

  return {
    today, actions,
    harvest: { recorded: day.observedBarnsToday, expected: day.activeBarnIds.length },
    feedClose: {
      recorded: measurements.filter(({ closing, stale }) => closing !== null && !stale).length,
      expected: measurements.length,
      stale: measurements.filter(({ stale }) => stale).length,
    },
    distributions: issues[0].total,
    ungraded: stock.balances.ungraded,
  };
}
