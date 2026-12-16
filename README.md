# huseyin-karaoglu.github.io

Hüseyin Karaoğlu — kişisel portfolyo ve kanıt sicili. Tek HTML + tek CSS + ~140 satır JS.

- **Yayın:** GitHub Pages (bu depo, `main` dalı, kök dizin)
- **Tasarım dili:** `../DESIGN.md` — marka platformu `company/knowledge/brand/marka-platformu.md` §8
- **Bağımlılık:** yok (harici font: IBM Plex, Google Fonts CDN). Çerez yok, izleme yok, analitik yok.
- **Diller:** TR birincil, EN ikincil (`html[lang]` ile; iki metin de işaretlemede durur, JS'siz de okunur)
- **Tema:** grafit (varsayılan) / kâğıt; tercih `localStorage`'da, ilk boyamadan önce uygulanır

## Dosyalar

| Yol | İçerik |
|---|---|
| `index.html` | Tek sayfa: konum, omurga, kanıt, sistemler, sertifikalar, iletişim |
| `404.html` | GitHub Pages 404 (mutlak `/assets/` yolları, token tabanlı) |
| `assets/styles.css` | Tüm tasarım: token'lar, tipografi, düzen, baskı ve `prefers-reduced-motion` |
| `assets/app.js` | Tema, dil, aria etiketleri, scroll-reveal, omurga dolumu, aktif bölüm |
| `assets/og.png` | 1200×630 sosyal önizleme (`../tools/make_og.py` üretir, IBM Plex) |
| `assets/HK_CV_2026_TR.pdf` | CV (indirilebilir) |
| `.nojekyll` | Pages'in Jekyll işlemesini kapatır |

## Yerel önizleme

```bash
python3 -m http.server 8088 --directory /home/hk/github-profile/site
# http://127.0.0.1:8088/
```

## Doğrulama (yayın öncesi zorunlu)

1. `scrollWidth === innerWidth` — 320 / 390 / 768 / 1280 / 1920 genişliklerinde taşma yok
2. `curl -sS -o /dev/null -w '%{http_code}'` → `200`
3. Dil ve tema düğmeleri: tıklama sonrası `html[lang]` / `html[data-theme]` değişiyor, tercih kalıcı
4. `[data-reveal]` öğeleri `prefers-reduced-motion` açıkken görünür kalıyor
5. Kanıt tablosunda değerler amber + mono; KPI değeri ile etiketi aynı x'te başlıyor

## Yayın

```bash
git add -A && git commit -m "deploy: ..." && git tag deploy-$(date +%Y%m%d-%H%M)
git push origin main        # Pages: main / root
curl -sS -o /dev/null -w '%{http_code}' https://huseyin-karaoglu.github.io/
```

## Sınırlar

- Bu sayfa bir CV değil, kanıt sicilidir. Ölçmediğim sayıyı yazmam; CV beyanı olan değer “CV” etiketi taşır.
- “%100 uptime” iddiası yoktur; fiber uzunluğu, sözleşme tutarı ve müşteriye özel metrik yayımlanmaz.
- CV PDF'i telefon numarası içerir; herkese açık indirilebilir olduğu bilinerek yayınlandı. Tam sürüm talep üzerine paylaşılır.
