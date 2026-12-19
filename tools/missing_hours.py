"""Count missing-hours outcomes for two routes that pass every reference visit.

Each distinct site has one window shared by all its visits. Sites vary
independently and each may keep its reference window. An inventory row
groups sites by scenario (support), routes visiting them (touched), and
who could win if only that site changed (possible_winners). AB means
either winner is possible in separate worlds. No site identifiers are needed.
"""
import argparse
from collections import Counter
import csv
from math import comb
import sys


def defaults(a_sites, b_sites, shared, k):
    """Count uniform k-site masks under missing-as-failure. Both totals include shared."""
    if any(type(n) is not int or n < 0 for n in (a_sites, b_sites, shared, k)):
        raise ValueError("site counts and k must be nonnegative integers")
    if shared > min(a_sites, b_sites):
        raise ValueError("shared count exceeds a route total")
    masks = comb(a_sites + b_sites - shared, k)
    # A wins exactly when a nonempty mask hits only sites exclusive to B.
    favors_a = comb(b_sites - shared, k) if k else 0
    favors_b = comb(a_sites - shared, k) if k else 0
    return dict(masks=masks, missing_favors_A=favors_a, missing_favors_B=favors_b,
                defaults_tie=masks - favors_a - favors_b)


def _row(support, groups, totals, k):
    a, b, shared = totals
    base = defaults(a, b, shared, k)
    none = sum(n for (_, winners), n in groups.items() if winners == "none")
    only_a = groups["B", "A"] + groups["AB", "A"]
    only_b = groups["A", "B"] + groups["AB", "B"]

    # A win needs one site where B can fail while A passes. Keeping every
    # other window unchanged suffices. Thus a mask admits the union of its
    # sites' possible winners, and the original tie is always reachable.
    stable = comb(none, k)
    a_tie = comb(none + only_a, k) - stable
    tie_b = comb(none + only_b, k) - stable
    either = base["masks"] - stable - a_tie - tie_b

    # Remove stable masks that nevertheless produce a default winner.
    stable_defaults = stable
    if k:
        stable_defaults -= comb(groups["A", "none"], k) + comb(groups["B", "none"], k)
    # A mask allowing both winners must touch both routes, so defaults tie.
    return dict(k=k, support=support, masks=base["masks"],
                missing_favors_A=base["missing_favors_A"],
                missing_favors_B=base["missing_favors_B"],
                tie_only=stable, A_tie=a_tie, tie_B=tie_b, A_tie_B=either,
                defaults_tie=base["defaults_tie"], defaults_tie_stable=stable_defaults,
                defaults_tie_breakable=base["defaults_tie"] - stable_defaults,
                defaults_tie_either_winner=either)


def summarize(inventory, ks=(1, 2, 3)):
    """Accept CSV-style dictionaries. Return aggregate rows in scenario order.

    Each scenario covers the same sites exactly once. A mask size larger
    than the union produces zero counts. The empty mask preserves the tie.
    """
    allowed = {"A": {"none", "B"}, "B": {"none", "A"}, "AB": {"none", "A", "B", "AB"}}
    scenarios = {}
    for row in inventory:
        support = str(row["support"]).strip()
        touched, winners, n = row["touched"], row["possible_winners"], row["sites"]
        if not support or winners not in allowed.get(touched, set()):
            raise ValueError("invalid scenario or incompatible touched and possible_winners")
        if isinstance(n, str) and n.isdecimal():
            n = int(n)
        if type(n) is not int or n < 0:
            raise ValueError("sites must be a nonnegative integer")
        scenarios.setdefault(support, Counter())[touched, winners] += n
    sizes = tuple(ks)
    if not scenarios or not sizes:
        raise ValueError("at least one scenario and mask size are required")

    rows = []
    reference = None
    for support, groups in scenarios.items():
        totals = tuple(sum(n for (t, _), n in groups.items() if label in t)
                       for label in ("A", "B", "AB"))
        if reference is not None and totals != reference:
            raise ValueError("route or shared site totals differ across scenarios")
        reference = totals
        rows.extend(_row(support, groups, totals, k) for k in sizes)
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory", help="CSV with support,touched,possible_winners,sites")
    parser.add_argument("--k", nargs="+", type=int, default=[1, 2, 3])
    args = parser.parse_args()
    try:
        with open(args.inventory, encoding="utf-8-sig", newline="") as stream:
            rows = summarize(csv.DictReader(stream), args.k)
    except (KeyError, ValueError, OSError, csv.Error) as error:
        parser.error(str(error))
    writer = csv.DictWriter(sys.stdout, fieldnames=list(rows[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)


if __name__ == "__main__":
    main()
