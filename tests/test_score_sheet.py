"""本地题面与分母的回归检查，不依赖网络、模型或 DeepInfer。"""
from html.parser import HTMLParser
import itertools
from pathlib import Path
import unittest

from examples.score.check import EXAMPLES, PIN, records, reference

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / 'docs/score/index.html'
URL = 'https://velvet8418.github.io/tripverify-lab/score/'


class Scan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.feed(PAGE.read_text(encoding='utf8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


class ScoreTests(unittest.TestCase):
    def test_ticket_sheet(self):
        tags = Scan().tags
        self.assertEqual(tuple(a['data-case'] for _, a in tags if 'data-case' in a), EXAMPLES)
        self.assertEqual({a['data-guess'] for _, a in tags if 'data-guess' in a},
                         {'micro', 'macro', 'same', 'empty'})
        self.assertEqual([a['href'] for t, a in tags if t == 'link' and a['rel'] == 'canonical'], [URL])
        self.assertEqual([a['content'] for t, a in tags if a.get('property') == 'og:url'], [URL])
        ids = [a['id'] for t, a in tags if 'id' in a]
        self.assertEqual(len(ids), len(set(ids)))
        for tag, attrs in tags:
            if tag in ('script', 'img', 'iframe'):
                self.assertNotIn('src', attrs)
            if 'href' in attrs:
                self.assertTrue(attrs['href'].startswith('https://'))
                self.assertIn(tag, ('a', 'link'))
            for k in ('aria-controls', 'aria-labelledby'):
                if k in attrs:
                    self.assertIn(attrs[k], ids)
        self.assertIn(PIN, PAGE.read_text(encoding='utf8'))
        self.assertIn(URL, (ROOT/'README.md').read_text(encoding='utf8'))
        self.assertIn(URL, (ROOT/'docs/dsh/index.html').read_text(encoding='utf8'))

    def test_two_denominators(self):
        for code, scores in zip(EXAMPLES[:-1], ((2/3, .5), (1/3, .5), (.5, .5), (.25, .25), (1, 1))):
            row = reference(code)
            self.assertEqual((row['score'], row['Pass@1']), scores)
        self.assertIsNone(reference("MMMM"))
        for bad in ('a', '0000', 'CCXXM', 'CCC', '../X'):
            with self.assertRaises(ValueError):
                reference(bad)

    def test_every_slot(self):
        complete = partial = empty = 0
        for chars in itertools.product('CXMT', repeat=4):
            code = ''.join(chars)
            rows = list(records(code))
            ref = reference(code)
            self.assertEqual(len(rows), len({(r['task_id'], r['sample_idx']) for r in rows}))
            if ref is None:
                self.assertEqual(rows, [])
                empty += 1
                continue
            self.assertEqual(len(rows), ref['num_rollouts'])
            self.assertEqual(sum(r['finish_reason'] == 'length' for r in rows), ref['truncated_rollouts'])
            self.assertEqual(len({r['task_id'] for r in rows}), ref['num_tasks'])
            if ref['coverage_complete']:
                self.assertEqual(ref['score'], ref['Pass@1'])
                complete += 1
            else:
                self.assertLess(len(rows), 4)
                partial += 1
        self.assertEqual((complete, partial, empty), (81, 174, 1))
