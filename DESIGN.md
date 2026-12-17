# github-profile — tasarım dili (DESIGN.md)

Tek kaynak: `/home/hk/company/knowledge/brand/marka-platformu.md` §8 Görsel kimlik.
Bu dosya o kimliğin **kodda** karşılığı. Referans: contentarchitecture.dev'in editoryal dili
(krem/siyah, Geist, numaralı bölümler); kopya değil, aynı disiplin.

## Konum (bir cümle)
> Kritik altyapıyı kurarım. Çalıştığını imzadan önce kanıtlarım.

Aranabilir unvan: **Test ve Devreye Alma Yöneticisi**.

## Palet

| Token | Hex | Kullanım |
|---|---|---|
| `--cream` | `#F1EEE7` | ana zemin |
| `--black` | `#232323` | metin, koyu blok, dolu düğme |
| `--dim` | `#191919` | koyu blok varyantı (kanıt) |
| `--white` | `#FAFAF8` | koyu blok metni |
| `--muted` | `#6B6862` | ikincil metin, mono etiket |
| `--line` | `rgba(35,35,35,.16)` | 1px çizgi |
| `--dark-muted` | `#A8A49C` | koyu blokta ikincil |
| `--dark-line` | `rgba(241,238,231,.16)` | koyu blokta çizgi |

Renkli vurgu yok. Hiyerarşi tipografi, boşluk ve zemin kontrastıyla kurulur.
Yeşil/amber/petrol/kil denemeleri bu sürümde kaldırıldı.

## Tipografi
- **Geist** 400/500/600 — başlık ve metin (OFL, Google Fonts; fallback: system-ui)
- **Geist Mono** 400/500 — numara, etiket, meta, tablo başlığı
- H1 `clamp(2.8rem, 4.9vw, 4.4rem)`, 500, `line-height: .96`, `letter-spacing: -.045em`
- H2 `clamp(2rem, 3.4vw, 3.1rem)`, 500, `line-height: 1.02`, `letter-spacing: -.035em`
- Gövde 17–19px / 1.5; satır uzunluğu 48–78ch
- Mono etiketler **cümle düzeninde**, 12–13px; BÜYÜK harf yalnız logo/OG'de

## Düzen
- Maks. 1280px; yatay boşluk `clamp(1.25rem, 5vw, 5rem)`; blok arası 64–128px
- Hero: solda başlık + iki paragraf, sağda siyah "Kayıt / 2026" paneli (20+ / 7 / 50); panelde monokrom Three.js saha ağı, reduced motion'da statik
- Numaralı bloklar: `001 / İşler`, `001B / Proje dosyaları`, `002 / Yöntem`, `003 / Yıllar`, `004 / Kanıt`,
  `005 / Sistemler`, `006 / Vitrin`, `007 / Sorular`, `008 / İletişim`
- Ritim: açık → koyu → açık → dim → açık → açık → açık → koyu
- Vitrin: iki sütun, 16:10 gerçek ekran görüntüleri; her kutu canlı sayfaya gider
- Kanıt bloğunda gerçek terminal çıktısı (`node tests/selftest.mjs`) monospace kutuda
- Menü: `001`–`009` her iki sayfada aynı; `009 / Sektörler` dropdown; sağda aç/kapat düğmesi. 1200 px altında logo altında iki sütun dikey menü.
- Sektörler menüsü: iki sütun 16 link; mobilde iki sütun panel; Escape ve dış tık kapatır
- Sektör sayfası: 260 px rail + departman sekmeleri; sektör → departman → iş kayıtları, `saha / uygulama / örnek` etiketleri
- Proje dosyaları: 210 px başlık + gövde; 10 proje, her biri kamuya açık kaynak bağlantılı
- İşler ve deneyim **satır** düzeninde: mono numara solda, içerik sağda, 1px çizgi
- Süsleme yok: gölge, yuvarlak köşe, gradyan, cam efekti, ikon seti yok. Tek istisna: hero sağ paneldeki monokrom Three.js saha ağı.

## Yasaklar (AI slop listesi)
Mor/mavi gradyan · cam efekti · iç içe kart · "typing" animasyonu · ziyaretçi sayacı ·
üçüncü taraf istatistik widget'ı · stok "devre" görseli · abartılı ikon seti · emoji başlık ·
serif başlık + amber vurgu kombinasyonu (ilk sürümün hatası).

## Erişilebilirlik
- Krem üstü siyah ~14:1; koyu blokta beyaz ~13:1; `--muted` krem üstü ≥ 4.5:1
- Klavye: görünür `:focus-visible`, atlama bağlantısı, semantik başlık sırası
- Dil: `lang="tr"`; İngilizce özet `lang="en"` ve tek blok
- JS yalnız hareket katmanı: scroll reveal, sayaç, SSS geçişi; içerik JS'siz okunur
- `prefers-reduced-motion` açıkken tüm geçişler kapanır, içerik görünür kalır

## Doğrulama
- `scrollWidth === innerWidth` — 320 / 390 / 768 / 1024 / 1440 / 1920
- Hero yüksekliği ≤ 900px (1440), ≤ 800px (1024)
- Canlı `curl` 200 + OG görselinde taşma yok
- Ekran görüntüsü tek başına kanıt değil; geometri kodda assert edilir
