"""Synthetic examples and an exhaustive check independent of the formulas."""
import csv
import io
from itertools import combinations, product
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from missing_hours import defaults, summarize


def inventory(groups, support="example"):
    return [dict(support=support, touched=t, possible_winners=w, sites=n)
            for t, w, n in groups]


def enumerate_masks(groups, k):
    # Each site's toy worlds list the routes failing there. Empty means
    # both pass. A shared site may also fail both without creating a win.
    sites = []
    for touched, winners, count in groups:
        worlds = [""]
        if "A" in winners:
            worlds.append("B")
        if "B" in winners:
            worlds.append("A")
        if touched == "AB":
            worlds.append("AB")
        sites.extend([(touched, worlds)] * count)

    def result(failures):
        failed = set("".join(failures))
        return "A" if failed == {"B"} else "B" if failed == {"A"} else "tie"

    fields = ("masks", "missing_favors_A", "missing_favors_B", "tie_only",
              "A_tie", "tie_B", "A_tie_B", "defaults_tie", "defaults_tie_stable",
              "defaults_tie_breakable", "defaults_tie_either_winner")
    out = dict.fromkeys(fields, 0)
    for mask in combinations(sites, k):
        out["masks"] += 1
        default = result(t for t, _ in mask)
        reached = {result(world) for world in product(*(opts for _, opts in mask))}
        label = "_".join(r for r in ("A", "tie", "B") if r in reached)
        out["tie_only" if label == "tie" else label] += 1
        if default == "tie":
            out["defaults_tie"] += 1
            out["defaults_tie_stable"] += len(reached) == 1
            out["defaults_tie_breakable"] += len(reached) > 1
            out["defaults_tie_either_winner"] += len(reached) == 3
        else:
            out["missing_favors_" + default] += 1
    return dict(k=k, support="example", **out)


class TestMissingHours(unittest.TestCase):
    def test_four_sites_by_hand(self):
        # Of six pairs, one hides both B-only sites. All other pairs
        # hit both routes. Only the pair of "none" sites forces a tie.
        self.assertEqual(defaults(2, 3, 1, 2), dict(
            masks=6, missing_favors_A=1, missing_favors_B=0, defaults_tie=5))
        source = io.StringIO("support,touched,possible_winners,sites\n"
                             "toy,A,none,1\ntoy,B,A,1\ntoy,B,none,1\ntoy,AB,B,1\n")
        self.assertEqual(summarize(csv.DictReader(source), [2]), [dict(
            k=2, support="toy", masks=6, missing_favors_A=1, missing_favors_B=0,
            tie_only=1, A_tie=2, tie_B=2, A_tie_B=1, defaults_tie=5,
            defaults_tie_stable=1, defaults_tie_breakable=4,
            defaults_tie_either_winner=1)])

    def test_all_categories_against_explicit_worlds(self):
        groups = [("A", "none", 2), ("A", "B", 1), ("B", "none", 1),
                  ("B", "A", 2), ("AB", "none", 1), ("AB", "A", 1),
                  ("AB", "B", 1), ("AB", "AB", 1)]
        sizes = range(12)  # includes the empty mask and one impossible size
        self.assertEqual(summarize(inventory(groups), sizes),
                         [enumerate_masks(groups, k) for k in sizes])

    def test_same_defaults_different_windows(self):
        data = inventory([("AB", "none", 2)], "narrow")
        data += inventory([("AB", "AB", 2)], "wide")
        narrow, wide = summarize(data, [1])
        self.assertEqual([narrow["support"], wide["support"]], ["narrow", "wide"])
        self.assertEqual(narrow["defaults_tie"], wide["defaults_tie"])
        self.assertEqual(narrow["defaults_tie_stable"], 2)
        self.assertEqual(wide["defaults_tie_either_winner"], 2)

    def test_invalid_counts_and_inconsistent_groups(self):
        for args in [(1, 2, 2, 1), (2, 2, 1, -1), (2, 2, 1, 1.5)]:
            with self.assertRaises(ValueError):
                defaults(*args)
        for rows in ([], inventory([("A", "A", 1)]), inventory([("B", "none", -2)]),
                     inventory([("AB", "none", 1)], "first")
                     + inventory([("AB", "AB", 2)], "second")):
            with self.assertRaises(ValueError):
                summarize(rows)


if __name__ == "__main__":
    unittest.main()
