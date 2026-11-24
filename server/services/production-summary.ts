import { database } from "../../db";
import { dailyProductionChart } from "../../lib/domain/dashboard";
import { feedConversion } from "../../lib/domain/inventory";
import { requireRole } from "../auth/permissions";
import { eggProjection } from "./eggs";
import { farmReaders } from "./farm";
import { feedConsumedForBarns, feedProjection } from "./feed";
import { populationDashboard, populationPeriodData } from "./population";

type Period = Parameters<typeof populationPeriodData>[1];

export async function productionSummary(headers: Headers, period: Period, db = database()) {
  await requireRole(headers, farmReaders, db);
  const { summary } = await summarizeProduction(db, period, populationPeriodData(db, period));
  return summary;
}

export async function dashboardProduction(headers: Headers, period: Period, db = database()) {
  const population = await populationDashboard(headers, period, db);
  const { daily, summary: production } = await summarizeProduction(db, period, Promise.resolve(population));
  const scope = period.flockId ? "flock" : period.barnId ? "barn" : "farm";
  return { population, production, points: dailyProductionChart(daily, scope) };
}

async function summarizeProduction(db: ReturnType<typeof database>, period: Period,
  population: Promise<Pick<Awaited<ReturnType<typeof populationPeriodData>>, "timeline">>) {
  const [forecast, feed, egg] = await Promise.all([
    population,
    feedProjection(db, period.to, undefined, period.from),
    eggProjection(db, period.to),
  ]);
  const daily = forecast.timeline.map((day) => ({
    ...day,
    consumedGrams: period.flockId ? null : feedConsumedForBarns(feed, day.day, day.activeBarnIds),
  }));
  const eligible = daily.filter(({ activeBarnIds, recorded }) => activeBarnIds.length || recorded);
  const total = (values: (number | null)[]) => values.length && values.every((value) => value !== null)
    ? values.reduce<number>((sum, value) => sum + (value ?? 0), 0) : null;
  const feedGrams = total(eligible.map(({ consumedGrams }) => consumedGrams));
  const eggGrams = total(eligible.map(({ measuredGrams, mixed }) => period.flockId && mixed ? null : measuredGrams));
  const current = [...feed.balances.values()];
  const barnStocks = current.filter(({ barnId }) => barnId && (!period.barnId || period.barnId === barnId));
  return { daily, summary: {
    feedGrams, eggGrams, fcr: feedConversion(feedGrams, eggGrams),
    warehouseGrams: current.filter(({ barnId }) => barnId === null).reduce((sum, row) => sum + row.grams, 0),
    barnGrams: barnStocks.length && !barnStocks.some((row) => row.grams > 0 && row.closedOn !== period.to)
      ? barnStocks.reduce((sum, row) => sum + row.grams, 0) : null,
    completedDays: eligible.filter(({ consumedGrams }) => consumedGrams !== null).length,
    expectedDays: eligible.length,
    eggStock: egg.balances,
  } };
}
