# Two commands, one decision

[Try the exercise](https://velvet8418.github.io/tripverify-lab/en/dsh/) · [中文说明](README.md) · [Share a counterexample](https://github.com/VelVet8418/tripverify-lab/discussions/4)

Both commands return 1. TripVerify has a valid report showing an overspend. The citation checker cannot find the requested claim. Which one would you retry?

This unofficial DeepSeek Harness (DSH) exercise uses real local commands and scripted model replies. Open the [standalone page](../../docs/en/dsh/index.html) with a partner. Say what evidence you need, then reveal both results. The page can run offline and never launches a shell.

| Case | Exit | Evidence |
|---|---:|---|
| [A](plans/A.json) | 0 | One ticket takes the entire ¥80 budget. The second price is unknown. |
| [B](plans/B.json) | 1 | The budget falls to ¥79. The first ticket already costs more. |
| [C](plans/C.json) | 0 | The second ticket is explicitly free. The two tickets fit. |
| [D](plans/D.json) | 1 | The second visit starts at 10:30. The first ends at 11:00. |
| T3-11 | 0 | The ledger is consistent. The quote fails to support the claim, marked KILL. |
| T4-01 | 0 | The ledger is consistent. The entry needs a revision, marked FIX. |
| T1-99 | 1 | No such claim. No verdict. |
| missing | 64 | No plan file. No report. |

The plans use two fictional, non-negative ticket prices with no discounts or refunds. No case establishes that the journey between stops is feasible. The plan's own ceiling is checked by `budget_total`. The ledger exercise cannot determine current travel policy.

## Check the saved evidence

From the repository root, use Python 3.10+ with the standard library. The output is in Chinese. The two numbers in the final lines count fixture matches and intentionally altered summaries rejected by the scorer.

```sh
cd examples/dsh
python -X utf8 score.py
python -X utf8 score.py capture-rc2.json
```

Change the first price in a copy of C from ¥80 to ¥79. Its exit code and six states can stay identical while its total changes. The scorer checks the fixed inputs so the old summary cannot silently stand in for that new example. Test new hypotheses with a separate expected result.

Each runtime matched 8/8 expected results and the scorer rejected 21/21 altered summaries for each. Every run recorded two extra PowerShell diagnostics separately. These captures include the fixture and evidence fields. Use the scorer from the same revision.

## Run the commands yourself

Follow the [Windows replay guide](REPLAY.md). The [runner](replay.mjs) establishes an independent baseline before each real DSH run. It checks the [project skill](skill/verify-results/SKILL.md), pairs calls and results, compares outputs and looks for evidence in a later model request. PowerShell can emit extra language-mode diagnostics on this host. The runner counts those known lines separately. The [scorer](score.py) checks these specific fixtures, including two expected input errors.

Both versions run the same eight cases. Altered records are offline checks. The experiment measures transport and command outcomes, leaving model selection, reasoning and real user adoption untested. Inspired by [a question on headless acceptance](https://github.com/deepseek-ai/deepseek-harness/discussions/16104). The original permission scenario was not repeated. AI assisted with design, code, testing and translation. See [sources](../../SOURCES.md).

## Compare a custom tool

The [Trip Card plugin](https://github.com/VelVet8418/dsh-verdict-lab/tree/main/trip-card) returns the Python exit code, report type and individual verdicts as structured data. This exercise runs commands through PowerShell and checks them independently. The plugin uses different prices and times, so read the inputs before comparing results.
