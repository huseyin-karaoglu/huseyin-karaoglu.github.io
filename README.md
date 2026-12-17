# huseyin-karaoglu.github.io

Hüseyin Karaoğlu — kişisel portfolyo ve kanıt sicili. Statik sayfalar + veri + küçük hareket katmanı.

- **Yayın:** GitHub Pages (bu depo, `main` dalı, kök dizin)
- **Tasarım dili:** `DESIGN.md` — krem/siyah, Geist Sans + Geist Mono, numaralı bloklar
- **Referans:** contentarchitecture.dev'in editoryal ritmi; içerik ve iddialar bize ait
- **Bağımlılık:** yok (harici font: Geist, Google Fonts CDN). Çerez yok, izleme yok, analitik yok.
- **Diller:** TR birincil; EN özet tek blok (`lang="en"`), JS'siz

## Dosyalar

| Yol | İçerik |
|---|---|
| `index.html` | Tek sayfa: hero, 001 işler, 001B proje dosyaları, 002 yöntem, 003 yıllar, 004 kanıt, 005 sistemler, 006 vitrin, 007 sorular, 008 iletişim |
| `sektorler.html` | 16 sektör, departmanlar ve iş kayıtları (rail, sekmeler) |
| `data/sectors.json` | 16 sektör, 34 departman, 52 iş kaydı; menü ve uygulamanın tek veri kaynağı |
| `404.html` | GitHub Pages 404 (mutlak `/assets/` yolları) |
| `assets/styles.css` | Token'lar, tipografi, blok ritmi, menü, responsive, baskı |
| `assets/sektor-menu.js` | Ortak üst menü: aç/kapat, 16 sektör paneli, Escape/dış tık |
| `assets/app.js` | Scroll reveal, sayaç, SSS geçişi; azaltılmış harekette susar |
| `assets/sektorler.js` | Sektör seçimi, departman sekmeleri, iş listesi, hash yönlendirme |
| `assets/sektorler.css` | Sektör sayfası, departman sekmeleri ve iş kayıtları stilleri |
| `assets/hero3d.js` | Hero sağ panelde monokrom Three.js saha ağı; azaltılmış harekette statik |
| `assets/vendor/three.module.min.js` | Three.js 0.160.0 (MIT) |
| `tests/test_sectors.py` | JSON sözleşmesi, menü ve sayfa iskeleti testleri |
| `tests/browser_check.mjs` | Playwright: menü, sektör, departman, iş, mobil taşma |
| `assets/og.png` | 1200×630 sosyal önizleme (`../tools/make_og.py`, Geist) |
| `assets/showcase/*.jpg` | Vitrin: altı canlı sayfanın 16:10 ekran görüntüsü (900×563) |
| `assets/HK_CV_2026_TR.pdf` | CV (indirilebilir) |
| `.nojekyll` | Pages'in Jekyll işlemesini kapatır |

Hareket katmanı bağımsız: JS kapalıysa içerik görünür kalır, yalnız geçişler durur.

## Yerel önizleme

```bash
python3 -m http.server 8099 --directory /home/hk/projects/site-portfolio
# http://127.0.0.1:8099/
```

## Doğrulama (yayın öncesi zorunlu)

1. `scrollWidth === innerWidth` — 320 / 390 / 768 / 1024 / 1440 / 1920
2. Hero yüksekliği ≤ 900px (1440), ≤ 800px (1024); h1 2–4 satır
3. `curl -sS -o /dev/null -w '%{http_code}'` → `200`
4. Yedi vaka satırı, 14 satırlık proje sicili, 10 proje dosyası, 004 kanıt tablosu ve iki depo bağlantısı canlı HTML'de var
5. Sektör menüsü 16 link; `sektorler.html` 16 sektör, departman sekmeleri ve iş kayıtları üretiyor
6. `npm test` ve `CHROME_PATH=… npm run test:ui` geçiyor
7. OG görseli 1200×630, metin taşması yok; `404.html` 404 döndürür
8. Hero 3D canvas görünür; `prefers-reduced-motion` altında statik, konsol hatası yok

## Yayın

```bash
git add -A && git commit -m "deploy: ..." && git tag deploy-$(date +%Y%m%d-%H%M)
git push origin main        # Pages: main / root
curl -sS -o /dev/null -w '%{http_code}' https://huseyin-karaoglu.github.io/
```

## Sınırlar

- Bu sayfa bir CV değil, kanıt sicilidir. Ölçmediğim sayıyı yazmam; CV beyanı olan değer "CV" etiketi taşır.
- "%100 uptime" iddiası yoktur; fiber uzunluğu, sözleşme tutarı ve müşteriye özel metrik yayımlanmaz.
- CV PDF'i telefon numarası içermez (public sürüm); tam sürüm talep üzerine paylaşılır.
