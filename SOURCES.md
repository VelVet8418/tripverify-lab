# Sources and reuse

## Two commands, one decision

The [command exercise](examples/dsh/README.en.md) uses four original fictional plans. Its saved summaries come from Windows runs of DeepSeek Harness 0.3.0-rc.2 and 0.3.0-rc.4 with [a loopback test server](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/test-support/llm-mock-server/src/index.ts), [TripVerify 0.3.0](https://pypi.org/project/tripverify/0.3.0/) and the [cite-or-die example ledger](https://github.com/VelVet8418/cite-or-die/tree/41901a0614ffc6d47b5c9cf0420be3de99465ad9/examples/visa-free-china-2026). The commands ran locally. A script supplied model messages. No live bookings, accounts or personal travel data were used.

This is a community exercise with no affiliation with DeepSeek. AI assisted with the exercise design, code, tests and translation. Upstream source and dependencies are obtained separately under their respective licenses. The two standalone exercise pages are maintained under `docs/dsh/` and `docs/en/dsh/`, independently of the city page generator.

## Guangzhou · A break in the rain

Guangzhou is an original fictional exercise. The simulated clock starts at 08:40.
The gate stops accepting passengers at 08:57. Both walks, the three-minute
chestnut stop, the queue bounds and the rain are invented. The earliest and
latest times come from those assumptions alone. Check actual transport,
weather, access and opening information separately.

The Guangzhou illustration combines arcades, the Pearl River and an imaginary
landing. It is an artistic composite with no navigational accuracy. The
[illustrated comparison and source list](https://github.com/VelVet8418/tripverify-lab/tree/main/media/guangzhou)
links to eight photographs and three architectural references consulted on
20 December 2026. The revised view shows the lattice and glass cabins of
Canton Tower, the folded crown of the CTF Finance Centre, the curved façade
of Guangzhou IFC and Haixin Bridge's single arch. The height study places
the three towers on a common baseline. It uses rounded architectural heights
for comparison only. The artwork compresses the distance between buildings.

The photographs stay on their original sites. Opening a photograph follows
an external link. The skyline guide uses the project's own drawing and a
local high-resolution layer for the tower details. The illustrations,
including those in `media/guangzhou` and `docs/assets/rain`, the images
embedded in `print-art.js`, the films and the synthesized score are outside
the software licence.

Rain sound and motion are synthesized
in the browser. The prompt offers an optional reaction on arrival. The page
sends no response to the project. The generated puzzle posters contain the
conditions and a scannable link. The link fragment carries only the waiting
time and queue setting. Any text a visitor chooses to submit on GitHub is public.

The small QR symbols were generated with [Segno](https://segno.readthedocs.io/)
and verified with an independent optical reader. The site ships precomputed
symbols without the generator library. The original illustration, poster and
text have the same rights limitations described below. AI assisted their
creation, translation, programming and testing.

## The three illustrated journeys in version 2

These are fictional vignettes, separate from the research examples. The
teahouse appointment, route lengths, soup price, cash reserves, photograph
delay and time at the gate are narrative assumptions. They are not observed
trips, walking directions, reported visitor behaviour or live prices. The
dated public rules below are used conditionally. Waiting for a photograph
does not establish the time anyone will spend in a real queue.

On each of the three original city pages the visitor can choose two actions, mark a mood before and
after, and write a short private note on a downloadable image. These entries
exist only in the open page and the image the visitor saves. No form sends
them to the project. Numeric experiment settings are separate and can go in
the link fragment. GitHub Pages hosts the files. Opening a GitHub discussion
or issue leaves the site, and posting there is public. The journal provides
no evidence of a causal effect on emotion.

The three opening leaves, six subsequent prints, near branches and shore
layers were composed for this edition with procedural drawing and AI
assistance. The stylised pagodas, arcades, lighthouse, gate and winter walls
combine locations and times of day. No view represents an exact walk or a
promise of access after closing. The optional sound is generated with Web
Audio oscillators and filtered noise. It contains no field recordings.
The files under `docs/assets/scroll/`, including the embedded WebP pictures
in `*-print.js`, are illustration assets outside the software license.

## Two hypothetical visits on 29 December 2026

We checked these sources on 18 December 2026. Both examples assume regular
conditions. Temporary changes, ticket availability and queues remain unverified.

### Beijing · Last admission

Under the Palace Museum’s [winter hours](https://www.dpm.org.cn/Visit.html#block3),
admission ends at 15:30 and the museum closes at 16:30, Beijing time. The
[visitor rules](https://www.dpm.org.cn/singles_detail/259831.html) cover booking,
ID and afternoon tickets. Times refer to the ticket check at the Meridian Gate.
Monday 28 December is outside the holidays listed in the
[2026 holiday calendar](https://www.gov.cn/zhengce/content/202511/content_7047090.htm).
The museum’s regular Monday closure therefore applies.

### Xiamen · Standard adult admission

The Xiamen Municipal Development and Reform Commission set the following caps.
Each notice allows the site to charge less.

| Site and pricing notice | Effective term | Cap per person |
| --- | --- | ---: |
| [Xiamen Botanical Garden, 2023 No. 354](https://dpc.xm.gov.cn/xxgk/xxgkml/jggl/202308/t20230803_2778287.htm), articles 1, 4 and 8 | Three years from 1 January 2024 | ¥30 |
| [Hulishan Fortress, 2026 No. 532](https://dpc.xm.gov.cn/xxgk/xxgkml/jggl/202610/t20261022_3022522.htm), articles 1, 2 and 6 | Three years from 25 October 2026 | ¥25 |

The caps total ¥55 for both tickets. Actual prices remain unknown. A
[garden pricing proposal](https://dpc.xm.gov.cn/gzcy/yjzj/202611/t20261110_3025271.htm)
concerns 2027. Transport and extras fall outside the example.

## Research examples

Each visit must fit entirely within the exercise’s hours. The public notices
above play no part in scoring. These examples cannot estimate real travel risks.

### Beijing · One task, two archived predictions

Both proposals from [test R0][test0] and [test R1][test1] passed against
the English sandbox table. We hid one site’s hours at a time across both
proposals. The plans share each place’s hours. A hidden record can be any
valid daily interval or a full closure. Of **17 sites**, 16 left the comparison open. One guaranteed a tie
even though both proposals could pass or both could fail. Treating missing
hours as failure would produce a false winner in 12 of those same 17 tests.

### Xiamen · Three tasks written for this project

Four generated proposals per task gave **12 itineraries and 50 activities
in total**. Against hypothetical hours, 44 activities fit, three fell outside
and three remained unresolved because entry was conditional. Three itineraries
each had one violation and one unresolved activity. All 12 had an overall
verdict and nine had every activity resolved.

### Hangzhou · One task, two generated proposals

We created a two-day task using parameters sampled from ChinaTravel’s easy
split and 377 candidates from its Chinese sandbox table. Both proposals
passed the hours check. A visited 10 sites and B visited 18. They shared six.
Every missing-hours test hides one, two or three of those **22 distinct sites**.

Seven of B’s 16 same-day gaps fell short of its own transfer estimates.
Rescheduling preserves visit order, durations and daily limits. The
[anonymous groups and inequalities](data/README.md) let readers recalculate
counts and time limits. Checking their derivation requires the omitted routes.
Actual journey times remain unverified.

### Separate archive study · Transfers between attractions

Across 78 paired tasks from [train R0][train0], [train R1][train1],
[test R0][test0] and [test R1][test1], 136 itineraries fit all attraction windows.
In 100, at least one pair of consecutive activities was two attractions
with a checkable same-day transfer. Transfer times here are derived from
scheduled transport blocks. In Hangzhou they are self-reported durations.
In **24 of 100**, a recorded transfer took longer than the available gap.
In **25 of 100**, a scheduled arrival came after the next visit began.
The groups overlap.

## Data credits

LAMDA-NeSy publishes the [ChinaTravel Sandbox Environment Database][sandbox]
and the [ChinaTravel Query Dataset](https://huggingface.co/datasets/LAMDA-NeSy/ChinaTravel)
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See Jie-Jing
Shao et al., [ChinaTravel](https://openreview.net/forum?id=0YRVlxY9BH),
ICLR 2026. We matched attractions to the fixed sandbox tables, converted times
to integer minutes, varied or withheld daily windows and aggregated the results.

The Beijing and transfer studies use [predictions archived by hangchill and
collaborators][archive]. Redistribution rights remain unconfirmed. We do
not republish predictions or relicense upstream data.

## Illustrations and type

The three city illustrations in version 1 are original compositions. The
landmarks, sightlines and distances reflect artistic choices. No third-party
photographs are reproduced or embedded.

- **Hangzhou.** The pagoda, wooded hills and bridge evoke the
  [West Lake Cultural Landscape of Hangzhou](https://whc.unesco.org/en/list/1334/).
- **Beijing.** For the roof and structure of the corner tower, see Zheng
  Lianzhang’s [Corner Tower](https://www.dpm.org.cn/explore/building/236522.html)
  at the Palace Museum. We compared [N509FZ’s winter view of the northwest tower](https://commons.wikimedia.org/wiki/File:Northwest_corner_tower_of_the_Forbidden_City_after_snow_%2820211107135201%29.jpg)
  and [Visit Beijing’s gallery](https://s.visitbeijing.com.cn/gallery/28098)
  for the trees, stone embankment, remaining snow and reflections.
- **Xiamen.** The [Kulangsu World Heritage site](https://www.glysyw.com/html/yczs/ycjz/2016/0313/2293.html)
  and a [photograph of Bagua Mansion](https://www.glyylq.cn/article.php?id=552)
  document the red dome and colonnade. References for the Shimao Straits
  Towers include [Gensler’s design](https://www.gensler.com/projects/xiamen-shimao-straits-tower),
  [Shimao’s project photographs](https://www.shimaogroup.com/html/yewu/sy/20180911/254.html)
  and a [view across the water from Gulangyu](https://k.sina.cn/article_7466483493_1bd097f2500100z8qz.html).

The bundled WOFF2 files are subsets. The fonts directory includes the
copyright notices and SIL Open Font License 1.1 for
[DM Sans](docs/assets/fonts/dmsans-OFL.txt),
[Instrument Serif](docs/assets/fonts/instrumentserif-OFL.txt) and
[Zhi Mang Xing](docs/assets/fonts/zhimangxing-OFL.txt).

The [MIT license](LICENSE) applies only to this project’s original software
code. It excludes illustrations, editorial text, data, papers, fonts and
third-party material.

[sandbox]: https://huggingface.co/datasets/LAMDA-NeSy/ChinaTravel-Sandbox/tree/885c7dad143bf040238ddca263f4788d582ee0f4
[archive]: https://github.com/hangchill/Agentic-Travel-Planner-Ablation-of-Verifications-/tree/4c369c77cfeaa467d69fe8bd8ed12276bd667dbf
[train0]: https://github.com/hangchill/Agentic-Travel-Planner-Ablation-of-Verifications-/tree/4c369c77cfeaa467d69fe8bd8ed12276bd667dbf/experiments/subset_train-r0
[train1]: https://github.com/hangchill/Agentic-Travel-Planner-Ablation-of-Verifications-/tree/4c369c77cfeaa467d69fe8bd8ed12276bd667dbf/experiments/subset_train-r1
[test0]: https://github.com/hangchill/Agentic-Travel-Planner-Ablation-of-Verifications-/tree/4c369c77cfeaa467d69fe8bd8ed12276bd667dbf/experiments/subset_test-r0
[test1]: https://github.com/hangchill/Agentic-Travel-Planner-Ablation-of-Verifications-/tree/4c369c77cfeaa467d69fe8bd8ed12276bd667dbf/experiments/subset_test-r1
