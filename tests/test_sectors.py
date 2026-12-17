import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SECTORS = ROOT / "data" / "sectors.json"
PATTERNS = {"anomaly", "forecast", "vision", "rag", "optimization", "triage", "risk", "recommendation"}
FIELDS = ("title", "problem", "approach", "data", "mvp", "kpi", "guardrail", "risk", "stack")


class TestSectors(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(SECTORS.read_text(encoding="utf-8"))

    def test_sixteen_unique_slugs(self):
        self.assertEqual(len(self.data), 16)
        slugs = [sector["slug"] for sector in self.data]
        self.assertEqual(len(slugs), len(set(slugs)))
        self.assertEqual(len([sector for sector in self.data if sector["group"]]), 16)

    def test_project_fields_complete(self):
        for sector in self.data:
            self.assertIn(sector["pattern"], PATTERNS, sector["slug"])
            for key in ("slug", "name", "group", "line"):
                self.assertTrue(str(sector[key]).strip(), f"{sector['slug']}: {key}")
            project = sector["project"]
            for key in FIELDS:
                self.assertTrue(str(project[key]).strip(), f"{sector['slug']}: {key}")
            self.assertIn(project["impact"], range(1, 6), sector["slug"])
            self.assertIn(project["effort"], range(1, 6), sector["slug"])

    def test_no_measured_claim(self):
        raw = SECTORS.read_text(encoding="utf-8")
        self.assertNotIn("%100 uptime", raw)
        self.assertNotRegex(raw, r"başarıyla tamamlandı|kanıtlandı")

    def test_index_has_sector_menu(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        for needle in (
            'id="sector-toggle"',
            'id="sector-menu"',
            'aria-controls="sector-menu"',
            "assets/sektor-menu.js",
            'href="sektorler.html"',
        ):
            self.assertIn(needle, html)

    def test_sector_page_shell(self):
        html = (ROOT / "sektorler.html").read_text(encoding="utf-8")
        for needle in (
            'id="sector-rail"',
            'id="agent-output"',
            'id="sector-list"',
            "assets/sektorler.js",
            "data/sectors.json",
        ):
            self.assertIn(needle, html)


    def test_index_has_project_registry(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertEqual(html.count('class="row"'), 7)
        self.assertIn('class="registry"', html)
        self.assertIn('data-count="7"', html)
        self.assertNotIn("Altı işe bakın", html)
        for name in (
            "KMO — Kuzey Marmara Otoyolu",
            "ICA — Yavuz Sultan Selim Köprüsü",
            "COK — 1915 Çanakkale Köprüsü",
            "GOI — İstanbul–İzmir Otoyolu",
            "ANO — Ankara–Niğde Otoyolu",
            "İGA — İstanbul Havalimanı",
            "Avrasya Tüneli",
            "HGS entegrasyonlu otopark ve park sistemleri",
        ):
            self.assertIn(name, html)


    def test_project_files(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertEqual(html.count('class="project"'), 10)
        for anchor in ("#deneyim", "#lab", "#sorular", "#proje-dosyalari"):
            self.assertIn(f'href="{anchor}"', html)
        for anchor in ("p-kmo", "p-ica", "p-cok", "p-goi", "p-ano", "p-iga", "p-avrasya", "p-ado", "p-kgm", "p-bakad"):
            self.assertIn(f'id="{anchor}"', html)


if __name__ == "__main__":
    unittest.main()
