"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const script = require.resolve("../docs/assets/math.js");
const { lake, mask, tickets, palace } = require(script);

function rows(file) {
  const csv = fs.readFileSync(path.join(__dirname, "../data", file), "utf8");
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const keys = header.split(",");
  return lines.map(line => {
    const cells = line.split(",");
    return Object.fromEntries(keys.map((key, i) => [key, cells[i]]));
  });
}

test("classic script exposes all four functions without a DOM", () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(script, "utf8"), { window });
  for (const fn of [lake, mask, tickets, palace]) {
    assert.equal(typeof window.TripMath[fn.name], "function");
  }
});

test("shared margins match the two-day table", () => {
  for (const row of rows("buffers.csv")) {
    const expected = row.gate_trip === "" ? null : Number(row.gate_trip);
    assert.equal(lake(Number(row.buffer))[row.adjustments], expected);
  }
  assert.deepEqual(lake(5), { delay: 0, either: 18 });
  assert.deepEqual(lake(6), { delay: null, either: 12 });
  assert.deepEqual(lake(7), { delay: null, either: 4 });
  assert.deepEqual(lake(8), { delay: null, either: null });
});

test("default ties and breakable ties match each support scenario", () => {
  const table = rows("default-check.csv");
  for (const k of [1, 2, 3]) {
    const scenario = support => table.find(row =>
      Number(row.k) === k && row.support === support);
    const full = scenario("full");
    assert.deepEqual(mask(k), {
      total: Number(full.masks),
      a: Number(full.missing_favors_A),
      b: Number(full.missing_favors_B),
      tied: Number(full.defaults_tie),
      free: Number(full.defaults_tie_breakable),
      bounded: Number(scenario("60").defaults_tie_breakable)
    });
  }
});

test("ticket caps preserve the signed budget gap", () => {
  for (const budget of [0, 50, 55, 80]) {
    assert.deepEqual(tickets(budget), { total: 55, gap: 55 - budget });
  }
});

test("afternoon admission stops before closing", () => {
  for (const [minute, status, remaining] of [
    [660, "open", 330], [860, "open", 130], [925, "open", 65],
    [929, "open", 61], [930, "cutoff", 60], [935, "cutoff", 55],
    [989, "cutoff", 1], [990, "closed", 0], [1020, "closed", 0]
  ]) {
    assert.deepEqual(palace(minute), { status, remaining });
  }
});

for (const [fn, min, max] of [
  [lake, 0, 8], [mask, 1, 3], [tickets, 0, 80], [palace, 660, 1020]
]) {
  test(`${fn.name} accepts only integers in range`, () => {
    for (let i = min; i <= max; i++) assert.doesNotThrow(() => fn(i));
    for (const value of [min - 1, max + 1, min + 0.5, String(min), null,
      undefined, true, NaN, Infinity, -Infinity]) {
      assert.throws(() => fn(value), RangeError);
    }
  });
}
