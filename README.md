# Yeraltından Zirveye

## Çalıştırma ve yayın
1. stackblitz.com'da boş bir Node.js projesi aç, zip içindeki dosyaları sürükle.
2. Terminal: `npm install && npm run dev`
3. StackBlitz'den GitHub reposu oluştur, Vercel'de "Add New Project" ile repoyu seç (ayar gerekmez).

## Yapı
- app/   ekran (layout, page, stil)
- lib/   types.ts (modeller), engine.ts (kurallar), store.ts (Zustand + localStorage)
- data/  şehir, tür, ekip ve olay JSON'ları

## Yol haritası
1. (hazır) Karakter yaratma, 4 metrik, koşullu olaylar, kayıt
2. Olayları 15-20'ye çıkar (her dönem 5-7)
3. Aktiviteler: parça üretme, PR push, konser, röportaj; para ve zaman maliyetiyle
4. Ekip: rütbe avantajları, düşman husumet olayları, kendi crew'unu kurma
5. shadcn/ui (`npx shadcn@latest init`), graffiti/duman görselleri, kariyer slotları
