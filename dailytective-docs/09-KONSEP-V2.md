# 09 · Konsep v2: grid deduksi + kartu clue

*24 Desember 2026 · menggantikan alur TKP/ruangan di dokumen 02, bagian clue di 04, dan bagian keamanan jawaban di 06.*

## Kenapa diubah

Versi 1 (jelajah 5 ruangan, jatah periksa 60 benda, pengakuan bohong) terlalu panjang untuk game harian.
Versi 2 mengikuti pola teka-teki logika ala Murdle: semua informasi ada di satu halaman, dan pemain menalar di grid.
Ada empat tambahan dari pola dasar itu:

1. **Kartu clue tertutup sebagai skor.** Pemain boleh membuka sebanyak apa pun. Setiap kartu di atas minimum menurunkan peringkat.
2. **Bukti palsu di hari Sabtu.** Satu clue awal ditanam pelaku dan isinya salah. Pemain harus menunjuk clue yang mana.
3. **Grid ramah HP.** Ketuk untuk ✕/✓, silang otomatis, urungkan, dan isi tersimpan di perangkat.
4. **Rute tercepat di layar hasil.** Solver menampilkan himpunan kartu terkecil yang sudah cukup, beserta penjelasan langkah demi langkah.

Kekurangan pola dasar yang ditutup:

| Kekurangan | Jawaban di v2 |
|---|---|
| Grid besar membingungkan di HP | Bentuk tangga, ukuran sel ikut lebar layar, clue di bottom sheet |
| Semua clue terbuka, jadi tidak ada keputusan | Kartu tertutup: buka sekarang atau coba menalar dulu |
| Skornya hanya benar/salah | Matriks dua sumbu: kartu × tuduhan ke berapa |
| Gagal berarti selesai | Ulangi kasus (kartu tetap terbuka) atau buka jawaban |
| Tidak tahu di mana salah nalar | Grid lengkap, semua kartu, dan rute tercepat di layar hasil |

## Alur satu halaman

```
Kartu adegan (ilustrasi + keterangan + cerita)
Daftar pilihan (tersangka + ciri, barang/tempat + sifat)
Clue awal (gratis)  ·  Kartu clue tertutup (2 ketuk untuk membuka)
Grid deduksi
Form tuduhan (isi dari grid)  →  Hasil (di atas papan, tanpa pindah halaman)
```

Desktop: kiri berisi adegan, clue, dan pilihan; kanan (sticky) berisi grid dan form. HP: satu kolom, ditambah tombol **Clue** mengambang.

## Aturan

- Tiap tersangka memegang tepat satu barang dan berada di tepat satu tempat (bijeksi). Di hari Minggu, tiap tersangka juga punya tepat satu motif.
- Satu tersangka adalah pelaku. Jawaban terdiri dari pelaku dan pasangannya, plus clue palsu di hari Sabtu.
- Ada 3 kesempatan menuduh dengan umpan balik "X dari N benar". Tuduhan yang sama tidak bisa diulang.
- Penalti = maks(0, kartu dibuka − kartu minimum) + 2 × (tuduhan ke − 1).
  - 0 → Legendaris
  - ≤ 2 → Ulung
  - ≤ 4 → Tekun
  - selebihnya → Beruntung
  - Menang setelah mengulang → Pantang Menyerah
  - Kalah → Kasus Ditutup

## Jadwal mingguan ([jadwal.ts](../src/lib/engine/jadwal.ts))

| Hari | Bintang | Tersangka | Twist |
|---|---|---|---|
| Senin–Selasa | ★ | 3 | – |
| Rabu–Jumat | ★★ | 4 | – |
| Sabtu | ★★★ | 4 | Bukti palsu (`bukti_palsu` = id clue awal) |
| Minggu | ★★★ | 4 | Motif (`pilihan.kenapa`) |

## Format kasus (skema v2)

Tipe lengkapnya ada di `KasusFile` ([types.ts](../src/lib/engine/types.ts)). Isinya:

- `adegan`: ruangan ilustrasi, waktu, benda tambahan, posisi Si Belang, dan keterangan. Pilih adegan yang tidak membocorkan tempat pelaku.
- `clue_awal`: 1–3 clue gratis.
- `kartu`: 3–8 kartu clue, masing-masing berisi judul (terlihat saat tertutup) dan teks.
- `logika`: satu entri per clue, dengan tipe `sama`, `beda`, `atribut`, `sifat`, `banding`, `tidak`, `atau`, `dan`, atau `jika`.
  Rujukan bisa berupa `{siapa}`, `{pakai}`, `{dimana}`, `{kenapa}`, atau `{pelaku: true}`.
- `solusi`: pelaku dan penugasan semua tersangka.
- `penjelasan`, `komentar_nenek`, `terjemahan.en`.

Sifat barang dan tempat (logam, tajam, di luar, tinggi, ...) ada di `data/sifat.json`, dan dipakai di `barang.json` dan `lokasi.json`.

## Cek solver (wajib lolos sebelum terbit)

| Kode | Syarat |
|---|---|
| S1 | Dengan semua clue, grid terisi penuh secara unik dan sama dengan solusi |
| S2 | Clue awal saja menyisakan lebih dari satu jawaban |
| S3 | Kartu minimum lebih kecil dari jumlah kartu |
| S4 | Ada minimal 2 jalur kartu minimal, supaya pemain punya pilihan |
| S5 | Tidak ada satu kartu yang langsung menjawab (kecuali ★) |
| S6 | Semua clue benar untuk solusi; clue palsu harus salah |

Target kasar per bintang (catatan saja, bukan syarat lolos):

| Bintang | Kartu minimum | Jawaban sesudah clue awal |
|---|---|---|
| ★ | 1–2 | ≥ 3 |
| ★★ | 2–3 | ≥ 6 |
| ★★★ | 2–4 | ≥ 10 |

Jalankan `npm run cek-kasus` untuk mengecek.

## Keamanan jawaban

- Data awal hanya berisi judul kartu, tidak teksnya. Teks kartu dikirim lewat `POST /api/kasus/:id/buka`.
- Tuduhan dinilai di server. Jawaban, grid lengkap, dan rute tercepat hanya dikirim saat menang, atau saat pemain yang gagal memilih membuka jawaban.
- Kasus Sabtu hanya memberi tahu bahwa ada bukti palsu, tidak yang mana.

## Belum dikerjakan

- **Benang merah mingguan**: kasus Senin–Sabtu menyimpan petunjuk untuk kasus besar Minggu.
- **Clue visual**: satu clue yang hanya bisa dibaca dari ilustrasi adegan.
- Kalibrasi target kartu minimum dengan data playtest.
