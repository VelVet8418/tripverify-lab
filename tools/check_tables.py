"""Recompute the example tables offline using Python 3.10 or later."""

import csv
from itertools import product
from pathlib import Path

if __package__:
    from .missing_hours import summarize
else:
    from missing_hours import summarize


DATA = Path(__file__).resolve().parents[1] / "data"
SUPPORTS = ("0", "15", "30", "60", "120", "full")
MODES = ("delay", "either")


def _read(path, fields):
    with path.open(encoding="utf-8", newline="") as stream:
        reader = csv.DictReader(stream, strict=True)
        if reader.fieldnames != list(fields):
            raise ValueError(f"Unexpected columns in {path.name}")
        rows = list(reader)
    if any(None in row or None in row.values() for row in rows):
        raise ValueError(f"Malformed row in {path.name}")
    return rows


def _compare(path, expected):
    actual = _read(path, expected[0])
    if len(actual) != len(expected):
        raise ValueError(f"Wrong row count in {path.name}")
    for line, (row, target) in enumerate(zip(actual, expected), start=2):
        for key, value in target.items():
            if row[key] != ("" if value is None else str(value)):
                raise ValueError(f"{path.name} line {line} differs in {key}")


def _check_inventory(rows):
    # The support grows, so within each visit category any previously
    # possible winner must remain possible. Counts cannot link individual sites.
    counts = {}
    for row in rows:
        key = row["support"], row["touched"], row["possible_winners"]
        if key in counts or key[0] not in SUPPORTS or int(row["sites"]) < 1:
            raise ValueError("Unexpected or duplicate inventory group")
        counts[key] = int(row["sites"])
    for touched, size in (("A", 4), ("B", 12), ("AB", 6)):
        prior = (0, 0, 0, 0)
        for support in SUPPORTS:
            none, a, b, both = (counts.get((support, touched, w), 0)
                                for w in ("none", "A", "B", "AB"))
            if none + a + b + both != size or (support == "0" and none != size):
                raise ValueError("Unexpected reference counts or site totals")
            current = (size - none, a + both, b + both, both)
            if any(x > y for x, y in zip(prior, current)):
                raise ValueError("Winner counts shrink under wider support")
            prior = current


def _reserve(terms, buffer):
    """Largest integer reserve allowed by the terms, or None if infeasible."""
    caps = []
    for steps, load, rhs in terms:
        slack = rhs - steps * buffer
        if slack < 0:
            return None
        if load:
            caps.append(slack // load)
    return min(caps)


def _curves(rows):
    groups = {key: {} for key in product(MODES, ("1", "2"))}
    for row in rows:
        group = groups.get((row["adjustments"], row["day"]))
        steps, load, rhs = (int(row[key]) for key in ("steps", "load", "rhs"))
        if (group is None or (steps, load) in group or load not in (0, 1, 2)
                or not 0 <= steps <= 1440 or not 0 <= rhs <= 1440):
            raise ValueError("Invalid or duplicate coefficient")
        group[steps, load] = rhs

    result = []
    for mode in MODES:
        days = []
        limits = []
        for day in ("1", "2"):
            terms = [(s, l, v) for (s, l), v in groups[mode, day].items()]
            if not any(s for s, _, _ in terms) or not any(l for _, l, _ in terms):
                raise ValueError("Each day needs bounds on both buffer and reserve")
            for s, l, v in terms:
                if any(i >= s and j >= l and w <= v and (i, j) != (s, l)
                       for i, j, w in terms):
                    raise ValueError("Dominated coefficient")
            days.append(terms)
            limits.append(min(v // s for s, _, v in terms if s))
        # Include the first buffer at which the trip becomes infeasible.
        for b in range(min(limits) + 2):
            gates = [_reserve(terms, b) for terms in days]
            result.append(dict(adjustments=mode, buffer=b, day1_limit=limits[0],
                               day2_limit=limits[1], whole_limit=min(limits),
                               gate_day1=gates[0], gate_day2=gates[1],
                               gate_trip=None if None in gates else min(gates)))
    return result


def check(folder=DATA):
    """Check the two aggregate inputs and compare every derived cell."""
    inventory = _read(folder / "group-inventory.csv",
                      ("support", "touched", "possible_winners", "sites"))
    _check_inventory(inventory)
    masks = summarize(inventory)
    _compare(folder / "default-check.csv", masks)
    terms = _read(folder / "coefficients.csv", ("adjustments", "day", "steps", "load", "rhs"))
    curves = _curves(terms)
    _compare(folder / "buffers.csv", curves)
    return masks, curves


if __name__ == "__main__":
    try:
        masks, curves = check()
    except (ValueError, OSError, csv.Error) as exc:
        raise SystemExit(str(exc)) from exc
    print(f"Verified {len(masks)} mask rows and {len(curves)} reserve rows.")
    for row in curves:
        if row["buffer"] == row["whole_limit"]:
            print(f"B ({row['adjustments']}) allows {row['buffer']} extra minutes per leg "
                  f"with {row['gate_trip']} minutes of reserve at that limit.")
