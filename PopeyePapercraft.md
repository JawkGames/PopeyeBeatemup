# Popeye Papercraft Beat 'Em Up — Proje Notları

- **Sürüm:** `0.1.0` (`www/js/config.js`)
- **Stil:** 3D Pop-up Book Papercraft (`papercraft` skill / Three.js + `paperkit-3d.js` + `harness.js`)
- **Not:** Değişiklikler görsel kontrol yapılmadan yapılıyor; hataları kullanıcı bildiriyor. Üretilen ve kullanılan tüm karakter/parça görselleri ortalanmış, sağa bakan, dik duran çizimlerdir.

## Mevcut Özellikler (v0.1.0)
- **Çevre (Sahil / Korsan Koyu):** Basılı kumlu sahil, yırtık kâğıt turkuaz deniz kenarı, kâğıt dalgalar, korsan gemileri, çapraz kesim palmiyeler, korsan bayrakları, variller, sandıklar, kayalar, çalılar ve uçan martılar (`paper-life.js`).
- **Ana Karakter (Popeye):** 3D katmanlı kâğıt model (lacivert denizci gömleği, kırmızı yaka, beyaz şapka, pipo, iri kollar). Yürüme animasyonu ve sağ/sol dönüşümlü yumruk animasyonu.
- **Düşman (Korsan):** 3D katmanlı kâğıt model (kırmızı-krem çizgili gömlek, göz bandı, sakal, korsan şapkası). Popeye'ı takip eder, yumruk yiyince geri savrulur, canı bitince kâğıt gibi yere katlanır (KO) ve kısa süre sonra tekrar doğar.
- **Dövüş Değerleri:**
  - Yumruk menzili: `3.4`, bekleme: `0.38 sn`, hasar: `25`
  - Korsan canı: `100`, hızı: `3.6`, yeniden doğma: `2.6 sn`
- **Kontroller:**
  - Sol altta sanal joystick (hem dokunmatik hem fare) + klavye (`WASD` / Ok tuşları)
  - Sağ altta `YUMRUK` butonu + klavye (`Space` / `J` / `Z`)
  - Sağ üstte KO sayacı ve sadece tarayıcıda görünen `Tam Ekran` butonu (yatay kilitleme destekli).
