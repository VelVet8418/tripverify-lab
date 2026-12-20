"""Offline checks for the distributed scroll and the community entry points."""
from base64 import b64decode
from pathlib import Path
import re
import unittest
from tools import build_site as site

ROOT = site.DOCS.parent
MEDIA = site.DOCS / "assets/scroll"


class ReaderTests(unittest.TestCase):
    def test_plates_and_card_art(self):
        for city in site.CITIES:
            for end in ("2", "3", "bank", "near", "opening", "opening-portrait"):
                path = MEDIA / f"{city}-{end}.webp"
                buf = path.read_bytes()
                self.assertEqual(buf[:4], b"RIFF")
                self.assertEqual(buf[8:12], b"WEBP")
                self.assertEqual(int.from_bytes(buf[4:8], "little") + 8, len(buf))
            card = (MEDIA / f"{city}-print.js").read_text(encoding="ascii")
            body = re.fullmatch(r"/\* [^\n]+ \*/\nwindow\.TripPostcardArt = 'data:image/webp;base64,([A-Za-z0-9+/=]+)';\n",card)
            self.assertIsNotNone(body)
            image = b64decode(body[1], validate=True)
            self.assertEqual(image[:4], b"RIFF")
            self.assertEqual(image[8:12], b"WEBP")
            self.assertLess(len(image), 500_000)

    def test_does_not_persist_or_submit_journals(self):
        for code in ("journey-model", "journey", "painting", "studio", "arrival", "rain", "rain-paper"):
            source = (site.DOCS / f"assets/{code}.js").read_text(encoding="utf-8")
            self.assertNotRegex(source, r"\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|cookie|pushState|replaceState|innerHTML|outerHTML)\b")
        for city in site.CITIES:
            for en in (False, True):
                html = site.render(en, city)
                self.assertNotIn("<form", html)
                self.assertIn('id="own-words" type="text" autocomplete="off"', html)
                self.assertEqual(html.count('data-step="'),6)
                self.assertEqual(html.count('data-sheet="'),3)
                self.assertIn('href="#story"', html)
                self.assertIn('<noscript>',html)

    def test_contribution_routes(self):
        for en in (False, True):
            for city in ("", *site.DESTINATIONS):
                html = site.render(en, city)
                self.assertIn('id="community"', html)
                self.assertIn(site.GIT+"/discussions/categories/ideas", html)
                self.assertIn(site.GIT+"/issues/new?template=correction.yml", html)
                name = "CONTRIBUTING.en.md" if en else "CONTRIBUTING.md"
                self.assertIn(site.GIT+"/blob/main/"+name,html)
                self.assertTrue((ROOT / name).is_file())
        for form in ["correction","experience"]:
            data = (ROOT / f".github/ISSUE_TEMPLATE/{form}.yml").read_text(encoding="utf-8")
            self.assertIn("required: true", data)
            self.assertIn("body:", data)
        self.assertTrue((ROOT / ".github/PULL_REQUEST_TEMPLATE.md").is_file())
        self.assertTrue((ROOT / "CODE_OF_CONDUCT.md").is_file())
