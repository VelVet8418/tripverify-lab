"""Compare the complete start ranges with the set of optimal schedules."""
from dataclasses import replace
from itertools import product
import unittest

from tools.lake_hours import Visit, Solution, Flexibility, start_windows, solve


def all_optima(day, extra, delay_only):
    lengths = [v.end - v.start for v in day]
    candidates = [range(day[0].start, day[-1].end + 1 - d) for d in lengths]
    best = -1
    keep = set()
    for starts in product(*candidates):
        if delay_only and any(t < v.start for t, v in zip(starts, day)):
            continue
        if any(starts[i] - starts[i-1] - lengths[i-1] < day[i].inbound + extra
               for i in range(1, len(day))):
            continue
        gap = min(min(t - v.opens, v.closes - t - d)
                  for t, d, v in zip(starts, lengths, day))
        if gap < 0 or gap < best:
            continue
        if gap > best:
            best = gap
            keep.clear()
        keep.add(starts)
    return best, keep


class FlexibilityTests(unittest.TestCase):
    def test_ranges_and_joint_extremes(self):
        samples = (
            Visit(0,1,0,4), Visit(1,2,0,5), Visit(3,4,1,5), Visit(4,5,0,7),
            Visit(1,3,2,3), Visit(2,3,3,6), Visit(6,7,4,8),
        )
        count = 0
        for n in (1,2,3):
            for proposed in product(samples, repeat=n):
                for travel in product((0,1), repeat=n-1):
                    day = (proposed[0],) + tuple(replace(v, inbound=d) for v,d in zip(proposed[1:],travel))
                    for extra, delay in product((0,1), (True,False)):
                        count += 1
                        best, schedules = all_optima(day, extra, delay)
                        windows = start_windows(iter(day), extra, delay)
                        self.assertEqual(windows.solution, solve(day, extra, delay))
                        if not schedules:
                            self.assertEqual(windows, Flexibility(Solution("infeasible")))
                            self.assertEqual(windows.windows, ())
                            continue
                        self.assertEqual(windows.solution.reserve, best)
                        self.assertIn(windows.latest, schedules)
                        self.assertIn(tuple(low for low,_ in windows.windows), schedules)
                        for i, (low, high) in enumerate(windows.windows):
                            self.assertEqual(set(range(low, high+1)), {s[i] for s in schedules})
                            # A binding suffix is tight up to the cited closing time or day end.
                            k = windows.limited_by[i]
                            end = len(day)-1 if k is None else k
                            self.assertGreaterEqual(end, i)
                            arrival = high + sum(v.end-v.start for v in day[i:end+1])
                            arrival += sum(v.inbound + extra for v in day[i+1:end+1])
                            self.assertEqual(arrival, day[-1].end if k is None else day[end].closes-best)
        self.assertEqual(count, 4*(7+49*2+343*4))

    def test_individual_ranges_are_not_free_combinations(self):
        day = (Visit(0,1,0,1), Visit(1,2,0,10,0), Visit(2,3,0,10,0), Visit(8,9,0,10,0))
        f = start_windows(day)
        self.assertEqual(f.windows, ((0,0),(1,6),(2,7),(8,8)))
        self.assertEqual(f.limited_by, (0,None,None,None))
        self.assertGreater(f.windows[1][1]+1, f.windows[2][0])

    def test_transfer_and_closing_tie(self):
        day = [Visit(60,80,30,110),Visit(90,110,75,140,8),Visit(150,170,120,200,10)]
        f = start_windows(day, buffer=5)
        self.assertEqual(f.windows, ((60,65),(97,98),(150,150)))
        self.assertEqual(f.limited_by, (1,1,None))
        same = start_windows([Visit(0,1,0,1),Visit(1,2,0,2,0)])
        self.assertEqual(same.limited_by,(0,1))

    def test_missing_and_invalid_inputs(self):
        f = start_windows([Visit(0,5,0,3),Visit(5,6,1,9)])
        self.assertEqual(f, Flexibility(Solution('missing_inbound')))
        for day, problem in (([],ValueError),([1],TypeError)):
            with self.assertRaises(problem):
                start_windows(day)
        with self.assertRaises(ValueError):
            start_windows([Visit(0,1,0,2)], -1)
