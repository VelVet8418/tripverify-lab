"""Offline consistency of the Guangzhou story, QR inventory and entry links."""
import json
from base64 import b64decode
import unittest
from tools import build_site as site


class RainTests(unittest.TestCase):
    def test_open_questions_have_exactly_one_local_symbol_per_language(self):
        root = site.DOCS / "assets/rain"
        expected = {f"#rain?wait={w}&{q}" for w in range(13)
                    for q in [*(f"queue={k}" for k in range(11)), "known=0"]}
        encodings = set()
        for locale in ("zh","en"):
            js = (root/f"codes-{locale}.js").read_text(encoding="ascii")
            prefix, data = js.split("window.RainCodes=")
            self.assertTrue(prefix.startswith("/*"))
            table = json.loads(data.strip().removesuffix(";"))
            self.assertEqual(set(table),expected)
            for side, bits in table.values():
                self.assertIn(side, range(21,178,4))
                self.assertEqual(len(b64decode(bits,validate=True)),(side*side+7)//8)
                encodings.add(bits)
        self.assertEqual(len(encodings),312)
        art = (root/"print-art.js").read_text(encoding="ascii")
        image = b64decode(art.split("data:image/webp;base64,")[1].strip().removesuffix("';"),validate=True)
        self.assertEqual(image[8:12],b"WEBP")
        self.assertLess(len(image),550000)

    def test_independent_vignette_and_navigation(self):
        for en in (False,True):
            for city in ("",*site.DESTINATIONS):
                page = site.render(en,city)
                link = site.local(en,city,en,"guangzhou")
                self.assertIn('class="rain-tab"',page)
                self.assertIn(f'href="{link}"',page)
                if city!="guangzhou":
                    self.assertIn(f'class="rain-invite" href="{link}"',page)
                    self.assertNotIn('rain-paper.js',page)
                    continue
                self.assertNotIn('<form',page)
                self.assertIn('<noscript>',page)
                self.assertIn('08:57',page)
                self.assertIn('08:56',page)
                self.assertIn('09:00',page)
                self.assertIn('rain-paper.js',page)
                self.assertNotIn('journey.js',page)
                self.assertIn('id="rain-mood"',page)
                self.assertEqual(page.count('class="sailing"'),4)
                self.assertEqual(page.count('data-challenge='),3)
                self.assertIn(site.GIT+site.rain_page.THREAD,page)
                self.assertIn('readonly id="rain-url"',page)

    def test_illustration_sizes(self):
        for name, limit in (("river",1300000),("river-small",600000),("invite",210000)):
            data=(site.DOCS/f"assets/rain/{name}.webp").read_bytes()
            self.assertEqual(data[8:12],b"WEBP")
            self.assertEqual(int.from_bytes(data[4:8],"little")+8,len(data))
            self.assertLess(len(data),limit)
