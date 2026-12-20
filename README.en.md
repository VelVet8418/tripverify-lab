# Before you go · TripVerify Lab

**Community story 01 · [A break in the rain, Guangzhou](https://velvet8418.github.io/tripverify-lab/en/guangzhou/)** · [中文版](https://velvet8418.github.io/tripverify-lab/guangzhou/) · [Change one detail](https://github.com/VelVet8418/tripverify-lab/discussions/1) · [Timing guide](TIMING.md#english-guide)

[![A red umbrella under the arcades, a ferry on the Pearl River and seventeen minutes to go](docs/assets/share/guangzhou-en.jpg)](https://velvet8418.github.io/tripverify-lab/en/guangzhou/)

[Explore the skyline](https://velvet8418.github.io/tripverify-lab/en/guangzhou/#landmarks) · [Before, after and photo references](https://github.com/VelVet8418/tripverify-lab/tree/main/media/guangzhou) · [Discuss the drawing](https://github.com/VelVet8418/tripverify-lab/discussions/2)

Follow the white arch from Canton Tower towards the two glass towers. Which one is taller? Choose **Look closer** to spot the cabins and folded roofline. Swipe or use the arrow keys to change views. Press Esc to return to your place in the story.

Wait four minutes, then walk ten along the river. Can you still board if the queue takes [up to two minutes](https://velvet8418.github.io/tripverify-lab/en/guangzhou/#rain?wait=4&queue=2)? What about [three](https://velvet8418.github.io/tripverify-lab/en/guangzhou/#rain?wait=4&queue=3)? Make your own puzzle and save a scannable poster in [English](docs/assets/share/guangzhou-en-poster.png) or [Chinese](docs/assets/share/guangzhou-poster.png). The puzzle link and poster contain only the settings. Your route and mood stay on the page. The crossing and timetable are fictional.

## Three illustrated journeys

[Explore the three cities](https://velvet8418.github.io/tripverify-lab/en/) · [中文说明](README.md)

[![West Lake at dusk, a ferry in Xiamen and a palace tower above a snowy moat in Beijing](docs/assets/share/cities-en.jpg)](https://velvet8418.github.io/tripverify-lab/en/)

You pause for five minutes on the bridge. How long will your friend at the teahouse have to wait? A bowl of soup or a photograph can change the rest of your day, too.

Pick a city. Scroll, drag sideways or use the arrow keys. Make two choices, or select **Scenery only** and **Play the scroll** for a tour of about 42 seconds. Touch the picture or scroll to pause. On arrival, keep a postcard with a scene, your route and a note to yourself. Sound starts off. Reduced motion uses still chapters.

**You choose whether to record a mood.** Choices, moods and notes stay in the current page. Reloading or closing it discards them. A downloaded postcard includes your entries. Share links carry only numeric experiment settings. The site has no visitor accounts, analytics scripts or survey backend.

[Contribute](CONTRIBUTING.en.md) · [Suggest a city](https://github.com/VelVet8418/tripverify-lab/discussions/categories/ideas) · [Correct a source](https://github.com/VelVet8418/tripverify-lab/issues/new?template=correction.yml) · [Offline edition](https://github.com/VelVet8418/tripverify-lab/releases/latest)

## From the story to an experiment

The stories are fictional and the scenes are composites. The separate experiments use dated public information or research exercises. Two AI itineraries fit the opening times, yet one asks you to leave a place and reach the next in the same minute, six times. Skip straight to an experiment or try changing one input below.

| City | Try it | Poster |
| --- | --- | --- |
| [Hangzhou · Five minutes](https://velvet8418.github.io/tripverify-lab/en/hangzhou/) | [Add seven minutes to each transfer.](https://velvet8418.github.io/tripverify-lab/en/hangzhou/#try?buffer=7) How close to opening or closing does the tightest stop get? | [EN](docs/assets/share/hangzhou-en-poster.png) · [中文](docs/assets/share/hangzhou-poster.png) |
| [Xiamen · Two tickets](https://velvet8418.github.io/tripverify-lab/en/xiamen/) | [Take ¥55 for two admission tickets.](https://velvet8418.github.io/tripverify-lab/en/xiamen/#try?budget=55) What do you still need to check? | [EN](docs/assets/share/xiamen-en-poster.png) · [中文](docs/assets/share/xiamen-poster.png) |
| [Beijing · At the gate](https://velvet8418.github.io/tripverify-lab/en/beijing/) | [Reach the ticket check at 15:25.](https://velvet8418.github.io/tripverify-lab/en/beijing/#try?clock=925) Can you still spend two hours inside? | [EN](docs/assets/share/beijing-en-poster.png) · [中文](docs/assets/share/beijing-poster.png) |

For a custom day, `start_windows` in [lake_hours.py](tools/lake_hours.py) returns the first and last starts that keep the best reserve and the closing times that constrain them. [arrival.js](docs/assets/arrival.js) works backwards from a strict deadline. See the [examples](TIMING.md#english-guide).

## Two commands return 1. Which would you retry?

One ticket costs ¥80 on a ¥79 budget. A travel checker flags the overspend. A citation checker cannot find a claim. Both commands return 1. What evidence would change your next step?

[Try four pairs](https://velvet8418.github.io/tripverify-lab/en/dsh/) · [中文](https://velvet8418.github.io/tripverify-lab/dsh/) · [Replay eight examples](examples/dsh/README.en.md) · [Share a counterexample](https://github.com/VelVet8418/tripverify-lab/discussions/4)

This independent, unofficial exercise uses real commands and scripted model replies in two versions of DeepSeek Harness. It uses fictional plans and a public demo ledger.

## How much time is left?

Between two consecutive visits on the same day, the gap has to cover the travel time reported in the plan. In Hangzhou, all eight transfers fit in A. Seven of the 16 fall short in B. Keep the visit order, durations and daily limits of B. Add an equal buffer to every transfer, then maximize the smallest margin between any visit and its opening or closing time.

| Extra minutes per transfer | Delays only | Earlier or later |
| ---: | ---: | ---: |
| 5 | 0 min, just fits | 18 min |
| 6 | No fit | 12 min |
| 7 | No fit | 4 min |
| 8 | No fit | No fit |

At the original visit times, both plans passed the hours check. Of the 22 distinct sites, four appear only in A, 12 only in B, and six in both. Hide the hours for any three and count a missing record as a failure. In 224 of the 1,540 ways to do this, a tie becomes a false win. Hiding three sites exclusive to B gives A the win in 220 cases. The reverse happens in four. **All 1,540 combinations use one pair of plans.** They cannot establish a model ranking or a rate of real travel problems.

The Xiamen and Beijing stories describe hypothetical visits on 29 December 2026. Public ticket rules are separate from the research examples on those pages. Check actual prices, availability, transport and temporary changes before travelling.

## Reproduce the examples

Download and unzip this repository, then open [docs/index.html](docs/index.html) or [docs/en/index.html](docs/en/index.html). The fonts, illustrations and JavaScript are bundled. No account, model API or build step is required. The calculations run in your browser. Shared settings are numeric URL fragments.

Run these commands from the repository root with Python 3.10+ and, for the last check, Node.js 18+. They require no third-party packages.

```sh
python tools/check_tables.py
python tools/missing_hours.py data/group-inventory.csv --k 3
python tools/build_site.py --check
python -m unittest discover -s tests
node --test tests/math.test.js tests/journey.test.js tests/arrival.test.js
```

- The [data notes](data/README.md) describe the anonymous groups and inequalities behind the counts and margins. The summaries cannot validate the omitted route records.
- Use the [scheduling solver](tools/lake_hours.py) with your own day of visits or the [missing-hours counter](tools/missing_hours.py) with grouped site counts.
- Edit the [page generator](tools/build_site.py), then run `python tools/build_site.py` to rebuild the ten HTML pages. Styles and interactions live in [docs/assets](docs/assets/). A separate deployment needs its own site addresses, repository links, QR codes and appropriate material permissions.

## Credits and scope

The examples include AI-generated plans. AI assisted the analysis, code, illustrations and bilingual writing. Each scene is an artistic composite. See [sources, versions and transformations](SOURCES.md) for the LAMDA-NeSy ChinaTravel data, archived predictions, public notices, artwork references and font licenses.

The [MIT license](LICENSE) covers original software code only. It excludes editorial text, illustrations, data, papers and third-party materials.
