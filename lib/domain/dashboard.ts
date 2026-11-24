import { datesBetween, formatIDR } from "../format";
import { feedConversion } from "./inventory";
import { productionRates, type ProductionDay } from "./livestock";

type Observation = ProductionDay & {
  day: string; known: boolean; measuredGrams: number | null; consumedGrams: number | null;
};

export function dailyProductionChart(days: readonly Observation[], scope: "flock" | "barn" | "farm") {
  return days.map((row) => {
    const observed = row.recorded && !(scope === "flock" && row.mixed);
    const grams = observed ? row.measuredGrams : null;
    const consumption = scope === "flock" ? null : row.consumedGrams;
    return {
      day: row.day,
      hens: row.known ? row.hens : null,
      eggs: observed ? row.eggs : null,
      hdp: productionRates([row], scope).hdp,
      feedKg: consumption === null ? null : consumption / 1000,
      fcr: feedConversion(consumption, grams),
    };
  });
}

export function dailyCashChart(period: { from: string; to: string }, rows: readonly { day: string; income: bigint; expense: bigint }[]) {
  const limit = BigInt(Number.MAX_SAFE_INTEGER);
  const plotSafe = rows.every(({ income, expense }) => income >= -limit && income <= limit && expense >= -limit && expense <= limit);
  const amounts = new Map(rows.map((row) => [row.day, row]));
  return {
    hasRecords: rows.length > 0,
    plotSafe,
    points: datesBetween(period.from, period.to).map((day) => {
      const { income = BigInt(0), expense = BigInt(0) } = amounts.get(day) ?? {};
      return {
        day,
        income: plotSafe ? Number(income) : null, expense: plotSafe ? Number(expense) : null,
        labels: { income: formatIDR(income), expense: formatIDR(expense) },
      };
    }),
  };
}

export type ChartPoint = { day: string; labels?: Record<string, string> } & Record<string, string | number | null | Record<string, string> | undefined>;
export type ChartSeries = { key: string; label: string; color: string };
