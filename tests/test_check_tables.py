"""Independent enumerations of the published counts and integer constraints."""

from collections import Counter
import csv
from itertools import combinations
import unittest
from unittest.mock import patch

from tools import check_tables as tables


def load(name):
    with (tables.DATA / name).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


class TestTables(unittest.TestCase):
    def test_every_mask(self):
        inventory = load("group-inventory.csv")
        rows, _ = tables.check()
        self.assertEqual(len(rows), 18)
        for row in rows:
            sites = []
            for group in inventory:
                if group["support"] == row["support"]:
                    winners = group["possible_winners"]
                    site = group["touched"], "" if winners == "none" else winners
                    sites.extend([site] * int(group["sites"]))
            counts = Counter()
            for mask in combinations(sites, row["k"]):
                counts["masks"] += 1
                touched = set("".join(t for t, _ in mask))
                wins = sorted(set("".join(w for _, w in mask)))
                label = {"": "tie_only", "A": "A_tie", "B": "tie_B", "AB": "A_tie_B"}
                counts[label["".join(wins)]] += 1
                if len(touched) == 1:
                    counts["missing_favors_A" if "B" in touched else "missing_favors_B"] += 1
                else:
                    counts["defaults_tie"] += 1
                    counts["defaults_tie_breakable" if wins else "defaults_tie_stable"] += 1
                    counts["defaults_tie_either_winner"] += len(wins) == 2
            for name in row.keys() - {"support", "k"}:
                self.assertEqual(row[name], counts[name], (row["support"], row["k"], name))

    def test_integer_grid_and_first_infeasible_buffer(self):
        terms = load("coefficients.csv")
        _, rows = tables.check()
        self.assertEqual(len(rows), 16)
        for mode, limit, gate in (("delay", 5, 0), ("either", 7, 4)):
            curve = [r for r in rows if r["adjustments"] == mode]
            self.assertEqual(curve[-2]["buffer"], limit)
            self.assertEqual(curve[-2]["gate_trip"], gate)
            self.assertIsNone(curve[-1]["gate_trip"])
            for day in ("1", "2"):
                inequalities = [(int(t["steps"]), int(t["load"]), int(t["rhs"]))
                                for t in terms if t["adjustments"] == mode and t["day"] == day]
                for row in curve:
                    b = row["buffer"]
                    feasible = [r for r in range(1441)
                                if all(i * b + j * r <= v for i, j, v in inequalities)]
                    self.assertEqual(row["gate_day" + day], max(feasible, default=None))
                daily_limit = max(b for b in range(1441)
                                  if all(i * b <= v for i, _, v in inequalities))
                self.assertEqual(curve[0]["day" + day + "_limit"], daily_limit)

    def test_bad_totals_duplicate_terms_and_changed_results(self):
        read = tables._read
        for filename, column, value in (
            ("group-inventory.csv", "sites", "3"),
            ("coefficients.csv", "load", "3"),
            ("default-check.csv", "tie_only", "0"),
            ("buffers.csv", "gate_trip", ""),
        ):
            def changed(path, fields):
                rows = read(path, fields)
                if path.name == filename:
                    rows[0][column] = value
                return rows

            with self.subTest(filename=filename), patch.object(tables, "_read", changed):
                with self.assertRaises(ValueError):
                    tables.check()
        terms = load("coefficients.csv")
        with self.assertRaises(ValueError):
            tables._curves(terms + terms[:1])


if __name__ == "__main__":
    unittest.main()
