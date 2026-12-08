# AI 3D Sanal Stüdyo & Otomatik Arka Plan Silmeli Video Kaydedici

Telefonda bilgisayar veya yeşil perde gerekmeden çalışan, Three.js tabanlı canlı 3D yayın stüdyosu. MediaPipe Selfie Segmentation ile kendi görüntünüzün arka planını tarayıcı içinde gerçek zamanlı siler ve sizi 3D odanın içine yerleştirir.

## Özellikler

- **Canlı 3D Stüdyo Sahnesi** — parmakla 360° gezilebilir oda: ahşap çıtalı arka duvar, renk/parlaklık ayarlanabilir dikey LED şeritler, havada duran yayıncı masası, dual monitör (logo/görsel yüklenebilir), yayıncı mikrofonu, bitkiler, sıcak spot ışıkları.
- **3 Hazır Tema**: Modern Tech & YouTube Stüdyosu, Lüks Podcast Odası, Kapadokya Taş Kemer & Sıcak Işıklı Stüdyo.
- **Sinematik Dolly/Parallax** kamera hareketi aç/kapat butonu.
- **Yeşil Perdesiz Arka Plan Silme**: ön kamera veya galeriden video ile, @mediapipe/selfie_segmentation + Canvas kullanılarak gerçek zamanlı segmentasyon, kenar yumuşatma ve LED rengine uyumlu rim-light.
- **Kayıt**: MediaRecorder API ile sahne + ses birleştirilip doğrudan telefona indirilir.

## Geliştirme

Statik bir sitedir, build adımı gerekmez:

```bash
npx serve .
# veya
python3 -m http.server 8080
```

Kamera izni için HTTPS gerekir — yerelde `localhost` güvenlidir, telefonda test için Vercel linkini kullanın.

## Dağıtım

```bash
vercel --prod --yes --name yalcin-3d-studyo
```

## Termux FFmpeg Birleştirici

```bash
pkg install ffmpeg
python3 studyo_birlestir.py --speech konusma.mp4 --background studyo.jpg -o cikti.mp4
```

Renk uyumu, sıcak ton ve bokeh/derinlik bulanıklığı otomatik eklenir. Yeşil perdeli kaynaklar için `--chromakey 0x00FF00` kullanılabilir.

## Blender Köprüsü

Blender > Scripting > `blender_studyo_olustur.py` dosyasını aç > Run Script. Dosya başındaki `THEME` değişkeniyle (0/1/2) tema seçilir.
