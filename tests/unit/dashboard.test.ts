import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyCashChart, dailyProductionChart } from "../../lib/domain/dashboard";
import { formatIDR } from "../../lib/format";

const day = { day: "2026-11-01", hens: 100, housed: 120, eggs: 0, measuredGrams: 0, consumedGrams: 0, known: true, recorded: true, mixed: false };

test("daily charts distinguish zero, missing and mixed flock harvest", () => {
  const result = dailyProductionChart([
    day,
    { ...day, day: "2026-11-02", known: false, recorded: false, consumedGrams: null },
    { ...day, day: "2026-11-03", eggs: 80, measuredGrams: 5000, consumedGrams: 10000 },
    { ...day, day: "2026-11-04", eggs: 80, mixed: true, measuredGrams: 5000, consumedGrams: null },
  ], "flock");
  assert.equal(dailyProductionChart([{ ...day, measuredGrams: 5000, consumedGrams: 10000 }], "farm")[0].fcr, 2);
  assert.deepEqual(result.map(({ hens, eggs, hdp, feedKg, fcr }) => [hens, eggs, hdp, feedKg, fcr]), [
    [100, 0, 0, null, null], [null, null, null, null, null], [100, 80, 80, null, null], [100, null, null, null, null],
  ]);
});

test("cash graph uses exact labels and avoids unsafe plots", () => {
  const income = BigInt("9007199254740993");
  const result = dailyCashChart({ from: "2026-11-01", to: "2026-11-02" }, [{ day: "2026-11-02", income, expense: BigInt(0) }]);
  assert.equal(result.plotSafe, false);
  assert.equal(result.points[1].income, null);
  assert.equal(result.points[1].labels.income, formatIDR(income));
  assert.equal(result.points[0].labels.income, formatIDR(BigInt(0)));
});
