"""Compare the scheduling solver with exhaustive searches on synthetic days."""

from dataclasses import replace
from itertools import product
import unittest

from tools.lake_hours import Solution, Visit, solve


def exhaustive(day, buffer, delay_only):
    """Try each schedule in start-time order and score its actual margins."""
    lengths = [v.end - v.start for v in day]
    choices = [range(day[0].start, day[-1].end - d + 1) for d in lengths]
    best = Solution("infeasible")
    for starts in product(*choices):
        if delay_only and any(s < v.start for s, v in zip(starts, day)):
            continue
        ends = [s + d for s, d in zip(starts, lengths)]
        if any(starts[i] - ends[i - 1] < buffer + day[i].inbound
               for i in range(1, len(day))):
            continue
        margin = min(min(s - v.opens, v.closes - e)
                     for s, e, v in zip(starts, ends, day))
        if margin >= 0 and (best.reserve is None or margin > best.reserve):
            best = Solution("feasible", margin, tuple(zip(starts, ends)))
    return best


class TestLakeHours(unittest.TestCase):
    def test_small_days_against_every_possible_schedule(self):
        # Includes overlaps, narrow windows, reversed proposals and late openings.
        visits = (
            Visit(0, 1, 0, 4),
            Visit(1, 2, 0, 5),
            Visit(3, 4, 1, 5),
            Visit(4, 5, 0, 7),
            Visit(1, 3, 2, 3),
            Visit(2, 3, 3, 6),
            Visit(6, 7, 4, 8),
        )
        for n in (1, 2, 3):
            for proposal in product(visits, repeat=n):
                for legs in product((0, 1), repeat=n - 1):
                    day = (proposal[0],) + tuple(
                        replace(v, inbound=t) for v, t in zip(proposal[1:], legs)
                    )
                    for buffer, delay in product((0, 1), (False, True)):
                        self.assertEqual(solve(day, buffer, delay),
                                         exhaustive(day, buffer, delay),
                                         (day, buffer, delay))

    def test_waiting_and_rounding_down(self):
        day = (
            Visit(60, 80, 30, 110),
            Visit(90, 110, 75, 140, inbound=8),
            Visit(150, 170, 120, 200, inbound=10),
        )
        # The middle visit has 45 minutes to share across both window edges.
        result = solve(iter(day), buffer=5)
        self.assertEqual(result, Solution("feasible", 22, ((60, 80), (97, 117), (150, 170))))

    def test_unknown_and_zero_are_distinct(self):
        first = Visit(0, 2, 0, 2)
        last = Visit(2, 3, 2, 3)
        self.assertEqual(solve([first, last]), Solution("missing_inbound"))
        self.assertEqual(solve([replace(first, closes=1), last]), Solution("missing_inbound"))
        timed = [first, replace(last, inbound=0)]
        self.assertEqual(solve(timed), Solution("feasible", 0, ((0, 2), (2, 3))))
        self.assertEqual(solve(timed, buffer=1), Solution("infeasible"))

    def test_each_leg_gets_the_buffer(self):
        day = [Visit(5, 6, 0, 20), Visit(8, 9, 3, 20, 1), Visit(11, 12, 9, 20, 1)]
        self.assertEqual(solve(day, 1), Solution("feasible", 2, ((5, 6), (8, 9), (11, 12))))
        self.assertEqual(solve(day, 2, delay_only=False), Solution("infeasible"))

    def test_earlier_start_needed_within_original_span(self):
        day = [Visit(0, 1, 0, 10), Visit(5, 6, 0, 10, 0), Visit(6, 7, 0, 10, 1)]
        self.assertEqual(solve(day), Solution("infeasible"))
        self.assertEqual(solve(day, delay_only=False),
                         Solution("feasible", 3, ((3, 4), (4, 5), (6, 7))))

    def test_opening_and_closing_at_different_visits_limit_reserve(self):
        day = [Visit(0, 2, 1, 21), Visit(8, 10, 0, 16, 1), Visit(17, 19, 0, 13, 2)]
        self.assertEqual(solve(day, delay_only=False),
                         Solution("feasible", 1, ((2, 4), (5, 7), (9, 11))))

    def test_single_visit_has_no_transfer_and_cannot_move(self):
        day = [Visit(300, 325, 270, 345, inbound=999)]
        self.assertEqual(solve(day, buffer=2000), Solution("feasible", 20, ((300, 325),)))
        self.assertEqual(solve([Visit(0, 1440, 0, 1440)]),
                         Solution("feasible", 0, ((0, 1440),)))
        self.assertEqual(solve([Visit(0, 10, 1, 11)], delay_only=False),
                         Solution("infeasible"))

    def test_bad_intervals_and_arguments(self):
        v = Visit(0, 1, 0, 1440)
        for changes in (dict(start=-1), dict(end=0), dict(end=1441), dict(opens=-1),
                        dict(closes=0), dict(closes=1441), dict(inbound=-1)):
            with self.assertRaises(ValueError):
                replace(v, **changes)
        for changes in (dict(end=1.0), dict(opens=False), dict(inbound=True)):
            with self.assertRaises(TypeError):
                replace(v, **changes)
        with self.assertRaises(ValueError):
            solve([])
        with self.assertRaises(ValueError):
            solve([v], buffer=-1)
        with self.assertRaises(TypeError):
            solve([(0, 1, 0, 1440, None)])
        for changes in (dict(buffer=True), dict(buffer=1.0), dict(delay_only=1)):
            with self.assertRaises(TypeError):
                solve([v], **changes)
