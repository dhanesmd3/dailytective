# Ilustrasi cat air

Sumber semua potret tokoh, adegan kasus, ikon, dan bahan antarmuka (kertas, meja kayu, batik, taplak, bingkai tinta). Gambarnya ditulis sebagai kode (SVG + filter cat air), lalu dirender
lewat Edge atau Chrome yang sudah terpasang. Tidak ada paket npm tambahan.

```bash
node tools/ilustrasi/buat.mjs                       # daftar nama
node tools/ilustrasi/buat.mjs raka 2026-11-06       # timpa gambar yang dipakai game
node tools/ilustrasi/buat.mjs ikon                  # semua ikon; satu saja: ikon:garam
node tools/ilustrasi/buat.mjs antarmuka             # tekstur dan bingkai; satu saja: antarmuka:meja
node tools/ilustrasi/buat.mjs situs                 # favicon, ikon aplikasi, og.png (butuh internet untuk font)
node tools/ilustrasi/buat.mjs teras --ke coba       # simpan ke folder lain dulu
node tools/ilustrasi/buat.mjs semua
```

Kalau peramban tidak ditemukan, isi environment variable `PERAMBAN` dengan path-nya.

| File | Isi |
|---|---|
| `alat.mjs` | Garis tinta, warna, dan filter cat air |
| `tokoh.mjs` | Satu fungsi per tokoh (nama = id di `data/karakter.json`) |
| `ruangan.mjs` | Benda ruang tamu, Si Belang, cahaya siang/malam |
| `adegan-ruang-tamu.mjs` | Adegan ruang tamu per kasus |
| `adegan-lain.mjs` | Dapur, kamar Nenek, ruang kerja, teras |
| `ikon.mjs` | Ikon barang, tempat, dan motif (nama = id di `data/`), lambang kartu clue, serta tanda antarmuka (`ui_...`) |
| `tekstur.mjs` | Tekstur yang bisa diulang, bingkai tinta, dan Si Belang untuk antarmuka |
| `situs.mjs` | Favicon, ikon aplikasi, dan gambar pratinjau tautan |
| `peramban.mjs`, `buat.mjs` | Render dan perintah |

## Adegan ruang tamu baru

Tambahkan satu baris di `adegan-ruang-tamu.mjs`, dengan tanggal kasus sebagai nama:

```js
'2026-11-14': () => tamu({ j: 19, m: 30, waktu: 'hujan', kucing: 'sofa' }),
```

- `j`, `m`: jam dinding. `waktu`: `siang`, `malam`, atau `hujan` (malam hujan).
- `kucing`: `sofa`, `kursi`, atau kosongkan. `kumis: true`: foto keluarga dicoret. `terbuka: true`: lemari telepon terbuka.
- `depan: (k) => { ... }`: benda khusus kasus itu. Contohnya ada di kasus lain.

Lalu jalankan `buat.mjs` dengan tanggal itu dan isi `"gambar": "2026-11-14.webp"` di `adegan` file kasusnya.

## Lambang kartu clue

Isi `"lambang"` di kartu file kasus dengan id ikon atau id tokoh, misalnya `"lambang": "struk"`. Tanpa `lambang`, kartu hanya
menampilkan kaca pembesar. Lambang terlihat sebelum kartu dibuka, jadi harus menggambarkan judulnya, bukan isinya.

## Barang, tempat, atau motif baru

Tambahkan satu fungsi di `ikon.mjs` dengan id yang sama, lalu jalankan `buat.mjs ikon:<id>`. `npm test` gagal kalau ada
barang, tempat, motif, atau lambang kartu tanpa gambar. Ikon tampil kecil (sekitar 30 px), jadi pakai bentuk gemuk dan sedikit detail.

## Aturan isi

- Jangan menggambar barang pilihan jawaban kasus itu, supaya tidak jadi petunjuk palsu.
- Cocokkan jam dan benda dengan `keterangan` dan cerita.
- Ciri tokoh yang dipakai sebagai clue (kacamata, rambut, tangan kidal) wajib terlihat.
- Foto keluarga memakai potret tokoh. Kalau salah satu potretnya berubah, buat ulang juga semua adegan ruang tamu.
