"""Check both standalone editions against the saved CLI evidence, offline."""
import json
from pathlib import Path
import re
from subprocess import run
import sys
import unittest
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
DEMO = ROOT / 'examples/dsh'
URL = 'https://velvet8418.github.io/tripverify-lab/'


class Links(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.tags = []
        self.feed(page)
        self.close()

    def handle_starttag(self, name, attrs):
        self.tags.append((name, dict(attrs)))

    def first(self, name, field=None, value=None):
        return next(a for tag, a in self.tags
                    if tag == name and (field is None or a.get(field) == value))


class LessonTests(unittest.TestCase):
    def test_feedback_leads_to_the_lesson_thread(self):
        thread = 'https://github.com/VelVet8418/tripverify-lab/discussions/4'
        for folder in (ROOT, DEMO):
            for name in ('README.md', 'README.en.md'):
                path = folder / name
                self.assertIn(f']({thread})', path.read_text(encoding='utf8'), path)
        for slug in ('dsh', 'en/dsh'):
            page = DOCS / slug / 'index.html'
            links = Links(page.read_text(encoding='utf8'))
            self.assertIn(thread, [a.get('href') for tag, a in links.tags if tag == 'a'], page)

    def test_two_local_captures(self):
        for name in ('capture.json', 'capture-rc2.json'):
            with self.subTest(name=name):
                result = run([sys.executable, '-B', '-X', 'utf8', str(DEMO / 'score.py'),
                              str(DEMO / name)], capture_output=True, encoding='utf8', timeout=20)
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_pages_and_outputs(self):
        capture = json.loads((DEMO / 'capture.json').read_text(encoding='utf-8-sig'))
        records = {row['id']: row for row in capture['results']}
        for lang, slug, other in [('zh-CN', 'dsh/', 'en/dsh/'), ('en', 'en/dsh/', 'dsh/')]:
            with self.subTest(lang=lang):
                path = DOCS / slug / 'index.html'
                page = path.read_text(encoding='utf8')
                tags = Links(page)
                self.assertEqual(tags.first('html')['lang'], lang)
                self.assertEqual(tags.first('link', 'rel', 'canonical')['href'], URL + slug)
                self.assertEqual(tags.first('meta', 'property', 'og:url')['content'], URL + slug)
                self.assertEqual((path.parent / tags.first('a', 'class', 'language')['href']).resolve(),
                                 DOCS / other / 'index.html')
                for tag, attrs in tags.tags:
                    for field in ('href', 'src'):
                        if field not in attrs:
                            continue
                        dest = urlsplit(attrs[field])
                        if dest.scheme:
                            self.assertEqual(dest.scheme, 'https')
                            self.assertIn(tag, ('a', 'link'))
                        elif dest.path:
                            target = (path.parent / dest.path).resolve()
                            self.assertTrue(target.is_relative_to(DOCS) and target.is_file(), target)
                start = re.search(r'const\s+records\s*=\s*', page)
                self.assertIsNotNone(start)
                displayed, _ = json.JSONDecoder().raw_decode(page[start.end():])
                self.assertEqual(set(displayed), set(records))
                for key, shown in displayed.items():
                    for field in ['id', 'directExit', 'dshExit', 'toolStatus', 'finalReason',
                                  'observedMarker', 'states', 'claim', 'paired', 'evidenceRequests']:
                        self.assertIn(field, shown)
                        self.assertEqual(shown[field], records[key].get(field))
                self.assertIn(capture['runtime'], page)
