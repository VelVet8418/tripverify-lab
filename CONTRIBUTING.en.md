# Help shape the next scroll

[中文](CONTRIBUTING.md) · [Travelogue](https://velvet8418.github.io/tripverify-lab/en/) · [Community guidelines](CODE_OF_CONDUCT.md)

A single correction or one moment of indecision can start a contribution. GitHub submissions are public. Remove names, contact details, addresses, bookings, identity documents, location traces and unpublished research. Check images for personal details and reuse rights.

## Begin with a minute in Guangzhou

[Try the ferry puzzle](https://velvet8418.github.io/tripverify-lab/en/guangzhou/) and change the wait or the queue. Copy a link or save a scannable poster. Only the conditions travel with it. [Join the first discussion](https://github.com/VelVet8418/tripverify-lab/discussions/1) with a single change or suggest a scene from another city.

For a visual correction, compare the [two drawings and public references](https://github.com/VelVet8418/tripverify-lab/tree/main/media/guangzhou), then name a landmark and one detail in the [skyline discussion](https://github.com/VelVet8418/tripverify-lab/discussions/2). A link to a public source with its credit and licence is welcome.

The [template](tools/rain_page.py), [clock logic](docs/assets/arrival.js), [reader](docs/assets/rain.js) and [boundary tests](tests/arrival.test.js) are separate. Review the [timing guide](TIMING.md#english-guide) before changing a rule. For a different host or range of settings, update `ORIGIN` and rebuild the QR tables. The optional [QR tool](tools/puzzle_codes.py) uses Node.js and the Python packages `segno`, `numpy` and `opencv-python-headless`. Run `python tools/puzzle_codes.py --write`, regenerate the HTML, then scan both languages. Replace any static posters, illustrations and previews with assets you have permission to distribute.

## Contribute without writing code

| What you noticed | Where to go | Include |
| --- | --- | --- |
| A ticket rule, time or source changed | [Source correction](https://github.com/VelVet8418/tripverify-lab/issues/new?template=correction.yml) | Official link, dates, ticket type and relevant passage. Separate caps from prices |
| A possible new story | [Ideas](https://github.com/VelVet8418/tripverify-lab/discussions/categories/ideas) | A city, a dilemma, two possible actions and their consequences. Label invented details |
| You got stuck or found an accessibility problem | [Experience report](https://github.com/VelVet8418/tripverify-lab/issues/new?template=experience.yml) | Page, language, device, browser version, steps, expected and actual results |
| A question about a calculation | [Q&A](https://github.com/VelVet8418/tripverify-lab/discussions/categories/q-a) | The example, assumptions and input in question |

A proposal might begin at a windy ferry terminal as the light fades. Would you wait for the next crossing or follow the river on foot? How much time would each cost? What can you verify from a source, and what is invented? Leave the reader to decide how they feel. An imagined itinerary is enough.

Everyone can skip the choices and the mood entries. Keep journals on the reader’s device. Personal reflections cannot establish the effect of a decision.

## A first patch

Python 3.10+ and Node.js 18+ cover the project checks. Open `docs/index.html` directly, or preview from the repository root with

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Visit `http://127.0.0.1:8000/`. After editing [the generator](tools/build_site.py), run `python tools/build_site.py` and commit any changed HTML files. Manual edits to generated files will be overwritten.

| Change | Files | A useful check |
| --- | --- | --- |
| Writing, translations, landmarks and alt text | [Templates](tools/build_site.py), [story model](docs/assets/journey-model.js) | Match times, assumptions and outcomes in both languages |
| Choices, navigation or keyboard access | [Reader](docs/assets/journey.js), [styles](docs/assets/journey.css) | Going back and changing a route clears dependent entries |
| Illustration and sound | [Painting](docs/assets/painting.js), [sound and postcards](docs/assets/studio.js) | Reduced motion still allows all chapters. Muting persists across steps |
| Boundary conditions | [Math](docs/assets/math.js), [tests](tests/) | Compare 15:25 with 15:30. Check what ¥50 and ¥55 can guarantee |

A new city needs both languages, two skippable decisions, sources and assumptions, descriptive alt text, offline assets cleared for distribution and at least one input that changes a conclusion. Discuss the idea early. Contributing just one piece is welcome.

## Review

1. Branch from the current `main` and focus on one problem. Read [Sources and reuse](SOURCES.md). Share only work you have the right to contribute. Original code uses [MIT](LICENSE). Art, text, fonts, data and papers have separate terms. Describe any third-party material and AI assistance.
2. Keep dated examples intact when a policy changes. Document the effective dates, scope and new source. State what is still unknown.
3. Run the relevant checks below from the repository root. For prose, say which links you verified. Omit private paths, credentials, tickets and raw predictions.
4. Open a pull request with reproduction steps, checks and limitations. For page changes review both languages, desktop and narrow layouts, keyboard access, reduced motion, offline use and existing share links. Check evidence and rights before merging changes to source material.

```sh
python tools/check_tables.py
python tools/build_site.py --check
python -m unittest discover -s tests
node --test tests/math.test.js tests/journey.test.js tests/arrival.test.js
```
