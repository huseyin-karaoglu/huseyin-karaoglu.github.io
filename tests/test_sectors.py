import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SECTORS = ROOT / "data" / "sectors.json"
KINDS = {"saha", "uygulama", "ornek"}


class TestSectors(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(SECTORS.read_text(encoding="utf-8"))

    def test_sixteen_unique_slugs(self):
        self.assertEqual(len(self.data), 16)
        slugs = [sector["slug"] for sector in self.data]
        self.assertEqual(len(slugs), len(set(slugs)))
        self.assertEqual(len([sector for sector in self.data if sector["group"]]), 16)

    def test_departments_and_works(self):
        for sector in self.data:
            for key in ("slug", "name", "group", "line"):
                self.assertTrue(str(sector[key]).strip(), f"{sector['slug']}: {key}")
            self.assertGreaterEqual(len(sector["departments"]), 2, sector["slug"])
            dept_slugs = [department["slug"] for department in sector["departments"]]
            self.assertEqual(len(dept_slugs), len(set(dept_slugs)), sector["slug"])
            for department in sector["departments"]:
                self.assertTrue(department["name"].strip(), sector["slug"])
                self.assertTrue(department["summary"].strip(), sector["slug"])
                self.assertGreaterEqual(len(department["works"]), 1, f"{sector['slug']}/{department['slug']}")
                for work in department["works"]:
                    self.assertIn(work["kind"], KINDS, sector["slug"])
                    self.assertTrue(work["title"].strip(), sector["slug"])
                    self.assertTrue(work["summary"].strip(), sector["slug"])

    def test_evidence_matches_kind(self):
        for sector in self.data:
            for department in sector["departments"]:
                for work in department["works"]:
                    if work["kind"] == "saha":
                        self.assertTrue(work.get("evidence", "").startswith("CV"), f"{sector['slug']}/{work['slug']}: CV kanıtı yok")
                    if work["kind"] == "uygulama":
                        self.assertTrue(work.get("link"), f"{sector['slug']}/{work['slug']}: uygulama bağlantısı yok")
                    if work["kind"] == "ornek":
                        self.assertIn("Örnek", work.get("evidence", ""), f"{sector['slug']}/{work['slug']}: örnek etiketi yok")

    def test_no_measured_claim_or_old_flow(self):
        raw = SECTORS.read_text(encoding="utf-8")
        for needle in ("%100 uptime", "3 fırsat", "brief", "Üç fırsatı tara", "Şirket büyüklüğü"):
            self.assertNotIn(needle, raw)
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
            'id="department-tabs"',
            'id="department-select"',
            'id="agent-output"',
            'id="sector-list"',
            "assets/sektorler.js",
            "data/sectors.json",
        ):
            self.assertIn(needle, html)
        for old in ('id="scan"', 'id="company-size"', 'id="data-maturity"'):
            self.assertNotIn(old, html)

    def test_index_navigation_and_3d(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        for needle in (
            'id="hero-net"',
            "assets/hero3d.js",
            'href="#lab">005 / Sistemler',
            'id="lab"',
        ):
            self.assertIn(needle, html)
        self.assertNotIn("005 / Laboratuvar", html)
        self.assertNotIn("Sektör Ajanı", html)

    def test_navigation_consistent(self):
        labels = (
            "001 / İşler", "002 / Yöntem", "003 / Yıllar", "004 / Kanıt",
            "005 / Sistemler", "006 / Vitrin", "007 / Sorular", "008 / İletişim",
            "009 / Sektörler",
        )
        for page in ("index.html", "sektorler.html", "404.html"):
            html = (ROOT / page).read_text(encoding="utf-8")
            for needle in ('id="site-nav"', 'id="menu-toggle"', 'aria-controls="site-nav"'):
                self.assertIn(needle, html, page)
            for label in labels:
                self.assertIn(label, html, page)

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
