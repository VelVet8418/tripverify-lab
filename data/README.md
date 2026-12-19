# Reading the example tables

Two fixed two-day routes, A and B, fit all reference opening windows. A visits
10 distinct sites and B visits 18. They share 6, so the union has 22 sites.
The missing-hours example uses both routes at their proposed times. The
scheduling example uses B alone and allows changes to the proposed times.

Run both checks from the project root with Python 3.10 or later. They use
the standard library and work offline.

```sh
python tools/check_tables.py
python -m unittest discover -s tests -p test_check_tables.py
```

## Missing opening hours

[group-inventory.csv](group-inventory.csv) groups distinct sites by three
categories. `sites` counts the sites in each group.

| Field | Meaning |
| --- | --- |
| `support` | A number gives the maximum movement in minutes of each window endpoint, independently in either direction. Endpoints stay on the same day and form a nonempty interval. `full` permits any such interval or closure. |
| `touched` | A, B or both (`AB`) visit the site. All visits there share one daily window. |
| `possible_winners` | If only this site changes, `none` preserves the tie in every case. `A` or `B` names the only possible strict winner. `AB` allows either winner under different windows. |

Sites can vary independently. The reference window remains available, so
the original tie is always possible. A route wins if it still passes every
visit while the other route fails at least one. A single site allowing
that difference suffices because the other windows can stay unchanged.

[default-check.csv](default-check.csv) lists all ways to hide `k` distinct
sites, counted once per subset. `masks` is the number of these subsets.
Each `support` uses the same subsets.

* Under the missing-as-failure rule, each route touching a hidden site fails.
  `missing_favors_A` and `missing_favors_B` count false wins relative to the
  reference tie. `defaults_tie` counts the remaining masks.
* `tie_only`, `A_tie`, `tie_B` and `A_tie_B` partition all masks by their exact
  set of reachable outcomes under the allowed windows.
* Among default ties, `defaults_tie_stable` counts forced ties and
  `defaults_tie_breakable` counts masks admitting a strict winner.
  `defaults_tie_either_winner` is the subset admitting both winners.

For example, hiding one site gives A 12 false wins and B 4. The 6 shared
sites produce default ties. With a 30-minute allowance, one of those six
ties can turn into an A win. The counts describe one fixed pair of routes.
They provide no estimate of how often hours change or go missing.

## Transfer buffers and opening-hour reserves for B

Each day keeps its visit order, visit lengths and outer time limits. Waiting
is allowed. In `adjustments`, `delay` allows each visit to start on time or
later. `either` also allows earlier starts within the day's limits. A buffer
`b` adds the same number of minutes to each reported transfer time. A reserve
`r` requires every visit to start at least `r` minutes after opening and end
at least `r` minutes before closing. Both quantities are nonnegative integers.

Each row of [coefficients.csv](coefficients.csv) gives a constraint for one
`day` and adjustment rule. Every row for that day and rule must hold.

```text
steps * b + load * r <= rhs
```

`steps` counts transfer legs in a constraint. `load` counts the opening and
closing margins it uses, from zero to two. `rhs` is the remaining time in
minutes after required durations and reported transfers. For matching
coefficients the smallest right-hand side was retained. Constraints implied
by a single stronger row were removed.

[buffers.csv](buffers.csv) gives each `buffer` through the first infeasible
trip value. `day1_limit` and `day2_limit` are the largest feasible buffers
at zero reserve. `whole_limit` is their minimum. `gate_day1` and `gate_day2`
give the largest reserves for that buffer. `gate_trip` is the smaller reserve
when both days are feasible. A blank means infeasible even at zero reserve.
A zero means a visit can touch a window boundary.

With delays only, the trip permits 5 extra minutes per transfer at zero
reserve. Allowing earlier starts raises this limit to 7 minutes with 4
minutes of reserve. At 8 extra minutes, day two still permits a 3-minute
reserve, but day one makes the trip infeasible.

## What can be verified

The checker validates the inventory totals and the growth of possible
outcomes as windows widen. It recalculates every count from the inventory
and every buffer threshold and reserve from the inequalities. The tests
independently enumerate subsets and integer buffer and reserve values.

These checks take the anonymous groups and inequalities as inputs. The
tables omit site identities, visit times and individual transfers. Readers
cannot reconstruct the routes, verify the original classification of each
site, or derive the inequalities again from these tables. Reported transfers
do not establish actual travel times or physical feasibility.

## Source and transformations

The reference hours come from [ChinaTravel Sandbox Environment Database,
LAMDA-NeSy](https://huggingface.co/datasets/LAMDA-NeSy/ChinaTravel-Sandbox/tree/885c7dad143bf040238ddca263f4788d582ee0f4),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The example combines those hours with two fixed proposed routes, converts
times to integer minutes and publishes category counts and reduced scheduling
inequalities with their derived results.
