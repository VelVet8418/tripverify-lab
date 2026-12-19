"""Find a single-day schedule with the largest common opening-hours reserve.

Times are whole minutes from midnight. The order, visit lengths and outer
limits of the proposed day are fixed. Waiting between visits is allowed.
Travel times are supplied by the caller and may include an extra buffer on
every leg. The solver makes no assumptions about actual travel conditions.
"""

from collections.abc import Iterable
from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True, slots=True)
class Visit:
    """A proposed visit, its opening window and travel from the prior visit.

    The first inbound time is ignored. On later visits, None means the
    travel time was omitted. An explicit zero is a valid travel time.
    """

    start: int
    end: int
    opens: int
    closes: int
    inbound: int | None = None

    def __post_init__(self) -> None:
        for left, right in ((self.start, self.end), (self.opens, self.closes)):
            if type(left) is not int or type(right) is not int:
                raise TypeError("Time endpoints must be integer minutes")
            if not 0 <= left < right <= 1440:
                raise ValueError("Each interval must have positive length within one day")
        if self.inbound is not None:
            if type(self.inbound) is not int:
                raise TypeError("Inbound minutes must be an integer or None")
            if self.inbound < 0:
                raise ValueError("Inbound minutes cannot be negative")


@dataclass(frozen=True, slots=True)
class Solution:
    """A feasible result includes the optimal reserve and (start, end) pairs.

    A reserve of zero allows touching a window boundary. Both failure
    outcomes have reserve None and an empty schedule.
    """

    status: Literal["feasible", "infeasible", "missing_inbound"]
    reserve: int | None = None
    schedule: tuple[tuple[int, int], ...] = ()


def solve(day: Iterable[Visit], buffer: int = 0, delay_only: bool = True) -> Solution:
    """Maximize r minutes after opening and before closing at every visit.

    Each gap must cover the next visit's inbound time plus buffer. No visit
    may start before the first proposed start or finish after the last
    proposed end. By default each start must also respect its own proposed
    start. Set delay_only=False to allow earlier starts inside the day.

    A missing travel time on any leg yields 'missing_inbound' before any
    feasibility decision. With complete inputs, 'infeasible' means even
    zero reserve fails. For equal reserves the earliest schedule wins.

    For any prefix, the earliest finish at reserve r is max(A, B + r).
    A carries the day start and any individual start restrictions. B carries
    opening times. Extending a prefix adds the leg and visit length to both
    terms and takes a maximum with each new start restriction. This proves
    the form by induction. Testing both terms against the day end and the
    closing time minus r gives one fixed check and three upper bounds on r.
    Meeting them on every prefix suffices because waiting is allowed and a
    later finish cannot improve the next arrival. Time and space are O(n).
    """
    if type(buffer) is not int or type(delay_only) is not bool:
        raise TypeError("Expected an integer buffer and a boolean delay_only")
    if buffer < 0:
        raise ValueError("Buffer cannot be negative")
    visits = tuple(day)
    if not visits:
        raise ValueError("A day must contain at least one visit")
    if any(not isinstance(visit, Visit) for visit in visits):
        raise TypeError("Every item in day must be a Visit")

    legs = [0]
    for visit in visits[1:]:
        if visit.inbound is None:
            return Solution("missing_inbound")
        legs.append(visit.inbound + buffer)

    day_end = visits[-1].end
    fixed_finish = visits[0].start
    opening_finish = 0
    reserve = 1440
    prefixes = []
    for visit, leg in zip(visits, legs, strict=True):
        length = visit.end - visit.start
        fixed_start = fixed_finish + leg
        if delay_only:
            fixed_start = max(fixed_start, visit.start)
        fixed_finish = fixed_start + length
        opening_finish = max(opening_finish + leg, visit.opens) + length

        if fixed_finish > day_end:
            return Solution("infeasible")
        reserve = min(
            reserve,
            day_end - opening_finish,
            visit.closes - fixed_finish,
            (visit.closes - opening_finish) // 2,
        )
        if reserve < 0:
            return Solution("infeasible")
        prefixes.append((fixed_finish, opening_finish))

    schedule = []
    for visit, (fixed, opening) in zip(visits, prefixes, strict=True):
        end = max(fixed, opening + reserve)
        schedule.append((end - (visit.end - visit.start), end))
    return Solution("feasible", reserve, tuple(schedule))


if __name__ == "__main__":
    example = (
        Visit(60, 80, 30, 110),
        Visit(90, 110, 75, 140, inbound=8),
        Visit(150, 170, 120, 200, inbound=10),
    )
    print(solve(example, buffer=5))
