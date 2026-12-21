"""Check both editions, static links and distribution assets without a browser."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import re
import struct
import unittest

from tools import build_site as site


ROOT = site.DOCS.parent


class Scan(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.nodes = []
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.nodes.append((tag, dict(attrs)))

    def get(self, tag, **expected):
        return [a for t, a in self.nodes if t == tag and
                all(a.get(k) == v for k, v in expected.items())]


class SiteTests(unittest.TestCase):
    def setUp(self):
        self.pages = {}
        for city in ('', *site.DESTINATIONS):
            for en in (False, True):
                path = site.DOCS / site.route(en, city) / 'index.html'
                self.pages[en, city] = path, Scan(path.read_text(encoding='utf8'))

    def test_generator_and_alternate_editions(self):
        standalone = {site.DOCS / path for path in ('dsh/index.html', 'en/dsh/index.html',
                                                    'score/index.html')}
        self.assertEqual({p for p, _ in self.pages.values()} | standalone, set(site.DOCS.rglob('*.html')))
        for (en, city), (path, scan) in self.pages.items():
            with self.subTest(path=path):
                self.assertEqual(path.read_bytes(), site.render(en, city).encode())
                self.assertEqual(len(scan.get('h1')), 1)
                self.assertEqual(scan.get('html')[0]['lang'], 'en' if en else 'zh-CN')
                url = site.absolute(en, city)
                self.assertEqual(scan.get('link', rel='canonical')[0]['href'], url)
                self.assertEqual(scan.get('meta', property='og:url')[0]['content'], url)
                for key, english in [('zh-CN', False), ('en', True), ('x-default', False)]:
                    self.assertEqual(scan.get('link', hreflang=key)[0]['href'],
                                     site.absolute(english, city))
                other = scan.get('a', **{'class': 'language'})[0]['href']
                self.assertEqual((path.parent / other).resolve(), self.pages[not en, city][0])
                ids = [a['id'] for _, a in scan.nodes if 'id' in a]
                self.assertEqual(len(ids), len(set(ids)))
                for tag, attrs in scan.nodes:
                    for key in ('for', 'aria-labelledby', 'aria-describedby', 'data-show'):
                        if key in attrs:
                            # Accessible names and descriptions can combine several nodes.
                            targets = attrs[key].split() if key.startswith('aria-') else [attrs[key]]
                            self.assertTrue(targets)
                            for target in targets:
                                self.assertIn(target, ids)
                    anchor = attrs.get('href', '')
                    if anchor.startswith('#'):
                        self.assertIn(anchor[1:], ids)

    def test_local_resources_and_footnotes(self):
        for path, scan in self.pages.values():
            for tag, attrs in scan.nodes:
                refs = [attrs[k] for k in ('src', 'href', 'data-src') if k in attrs]
                if 'srcset' in attrs:
                    refs.extend(item.strip().split()[0] for item in attrs['srcset'].split(','))
                for ref in refs:
                    dst = urlsplit(ref)
                    if dst.scheme:
                        self.assertEqual(dst.scheme, 'https')
                        self.assertIn(tag, ('a', 'link'))
                        if tag == 'link':
                            self.assertIn(attrs['rel'], ('canonical', 'alternate'))
                    elif dst.path:
                        target = (path.parent / dst.path).resolve()
                        self.assertTrue(target.is_relative_to(site.DOCS) and target.is_file(), ref)
        for css in (site.DOCS / 'assets').glob('*.css'):
            for file in re.findall(r'url\("([^"]+)"\)', css.read_text(encoding='utf8')):
                self.assertTrue((css.parent / file).is_file(), file)
        for doc in [*ROOT.glob('*.md'), ROOT / 'data/README.md']:
            for link in re.findall(r'\]\(([^)]+)\)', doc.read_text(encoding='utf8')):
                u = urlsplit(link)
                if not u.scheme:
                    self.assertTrue((doc.parent / u.path).exists(), (doc, link))
        for icon in (site.DOCS / 'assets').rglob('*.svg'):
            ElementTree.parse(icon)

    def test_cards_and_posters(self):
        expected = set()
        for (en, city), (path, scan) in self.pages.items():
            slug = site.pageslug(en, city)
            preview = f'assets/share/{slug}.jpg'
            expected.add(slug + '.jpg')
            self.assertTrue((site.DOCS / preview).read_bytes().startswith(b'\xff\xd8'))
            for key in ('og:image', 'twitter:image'):
                tag = {'property' if key == 'og:image' else 'name': key}
                self.assertEqual(scan.get('meta', **tag)[0]['content'], site.ORIGIN + preview)
            if not city:
                continue
            poster = site.DOCS / 'assets/share' / (slug + '-poster.png')
            expected.add(poster.name)
            links = [a['href'] for a in scan.get('a') if 'download' in a]
            self.assertEqual(len(links), 1 if city == site.rain_page.CITY else 2)
            for link in links:
                self.assertEqual((path.parent / link).resolve(), poster)
            with poster.open('rb') as fh:
                header = fh.read(24)
            self.assertEqual(header[:8], b'\x89PNG\r\n\x1a\n')
            self.assertEqual(struct.unpack('>II', header[16:24]), (1080, 1920))
            address = scan.get('input', type='text')[0]
            self.assertIn('readonly', address)
            self.assertEqual(address['value'], site.absolute(en, city))
        self.assertEqual(expected, {p.name for p in (site.DOCS / 'assets/share').iterdir()})

if __name__ == '__main__':
    unittest.main()
