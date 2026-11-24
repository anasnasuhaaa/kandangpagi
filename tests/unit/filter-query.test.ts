import assert from "node:assert/strict";
import { test } from "node:test";
import { filterPeriodValid, moduleTabHref, presetPeriod } from "../../lib/domain/filter-query";
import { ledgerQuery, preserveLedgerParams } from "../../lib/domain/ledger-query";
import { tableHref } from "../../lib/domain/table-sort";
import { businessDate } from "../../lib/format";

test("presets are inclusive in WIB across the year boundary", () => {
  const today = businessDate(new Date("2026-12-31T17:01:00Z"));
  assert.deepEqual(presetPeriod("week", today), { mulai: "2026-12-26", akhir: "2027-01-01" });
  assert.deepEqual(presetPeriod("month", today), { mulai: "2026-12-03", akhir: "2027-01-01" });
  assert.deepEqual(presetPeriod("yesterday", today), { mulai: "2026-12-31", akhir: "2026-12-31" });
  assert.deepEqual(presetPeriod("calendar-month", today), { mulai: today, akhir: today });
  assert.equal(filterPeriodValid("2026-10-03", today, today), false);
  assert.equal(filterPeriodValid("2026-10-04", today, today), true);
  assert.equal(filterPeriodValid("2026-02-30", today, today), false);
  assert.equal(filterPeriodValid(today, "2027-01-02", today), false);
});

test("tabs retain only compatible period and entity filters", () => {
  const state = { mulai: "2026-11-01", akhir: "2026-11-12", kandang: "id", filter: "product", cari: "telur", halaman: "2" };
  assert.equal(moduleTabHref("/populasi", "mutasi", state), "/populasi?mulai=2026-11-01&akhir=2026-11-12&kandang=id&tab=mutasi");
  assert.equal(moduleTabHref("/pakan", "jenis", state), "/pakan?tab=jenis");
  assert.equal(moduleTabHref("/pakan", "sisa", state), "/pakan?mulai=2026-11-01&akhir=2026-11-12&filter=product&tab=sisa");
});

test("resetting one ledger scope can leave another applied scope intact", () => {
  const raw = { cari: "sudah", halaman: "2", "koreksi-cari": "menunggu", "koreksi-halaman": "3" };
  const other = preserveLedgerParams(raw);
  assert.equal(tableHref("/keuangan", { ...other, "koreksi-cari": "", tab: "riwayat" }), "/keuangan?cari=sudah&halaman=2&tab=riwayat");
  assert.equal(ledgerQuery({ cari: "   ", halaman: "0", akhir: "invalid" }).search, "");
  assert.equal(ledgerQuery({ halaman: "0" }).page, 1);
});

test("size and offset parameters remain scoped and allowlisted", () => {
  const raw = { ukuran: "50", "koreksi-ukuran": "25", "koreksi-halaman": "3", "koreksi-cari": "menunggu" };
  assert.equal(ledgerQuery(raw).pageSize, 50);
  assert.equal(ledgerQuery(raw, "koreksi").pageSize, 25);
  assert.equal(ledgerQuery(raw, "koreksi").page, 3);
  assert.equal(ledgerQuery(raw, "koreksi").search, "menunggu");
  assert.deepEqual(preserveLedgerParams(raw, "koreksi"), {
    "koreksi-cari": "menunggu", "koreksi-halaman": "3", "koreksi-ukuran": "25",
  });
  assert.equal(ledgerQuery({ ukuran: "500" }).pageSize, 12);
});
