# 10 · Prompt ilustrasi adegan (AI image generator)

*24 Desember 2026 · uji coba gaya karikatur untuk menggantikan ilustrasi vektor sementara.*

## Cara pakai

1. Gabungkan **blok gaya** dengan **blok adegan** satu kasus, lalu tempel ke generator.
2. Pilih hasil terbaik dan simpan sebagai `static/adegan/<tanggal>.png` (atau `.webp`/`.jpg`).
3. Isi `"gambar": "<tanggal>.png"` di `adegan` file kasus. Kalau file belum ada, halaman tetap memakai ilustrasi vektor dan `npm run cek-kasus` memberi peringatan.
4. Gambar ditampilkan dengan rasio 12:7. Rasio lain dipotong dari tengah, jadi jauhkan benda penting dari tepi.

### Setelan per generator

| Generator | Setelan |
|---|---|
| Midjourney | Tambahkan `--ar 12:7` di akhir prompt |
| ChatGPT / Gemini | Tambahkan "wide landscape image" di awal prompt |
| Ideogram / Recraft | Pilih rasio 16:9 atau yang paling lebar |

### Menjaga gaya tetap sama di semua ruangan

Setelah ada satu gambar yang cocok, jadikan gambar itu referensi gaya untuk ruangan berikutnya:

- **Midjourney:** `--sref <url gambar>`
- **ChatGPT / Gemini:** unggah gambarnya, lalu tulis "same art style as this image"
- **Recraft:** simpan sebagai custom style

## Aturan isi (wajib)

- **Tanpa orang.** Tersangka tidak boleh muncul di adegan.
- **Tanpa tulisan.** Generator AI biasanya merusak huruf.
- **Jangan menampilkan pilihan barang kasus itu** (misalnya kardus atau tas di kasus #7), supaya gambar tidak memberi petunjuk palsu atau membocorkan jawaban.
- **Si Belang** selalu kucing kampung oranye-putih yang gemuk dan sedang tidur.
- Benda yang disebut di `keterangan` harus terlihat jelas.

## Blok gaya

```
Warm, humorous cartoon illustration in the style of cozy mystery board game box art. Bold hand-inked
outlines with slightly uneven line weight, flat colors with one level of cel shading, chunky exaggerated
proportions, slightly wonky playful perspective, furniture that leans and bulges a little, subtle paper
grain texture. Limited warm palette: cream, mustard yellow, brick red, bottle green, muted night blue,
warm wood browns, dark brown ink lines. Front view from slightly above, like a theater stage: back wall,
floor, furniture in front. Not realistic, not 3D, not anime, not horror, no gradients. No people,
no text, no letters, no numbers.
```

## Adegan

### Kasus #7 · 2026-11-08 · Kamar Nenek (Kalung Emas Nenek Menghilang)

Keterangan: *Kamar Nenek, pukul 20.00. Kotak perhiasan terbuka, kalung emasnya tidak ada.*
Hindari menampilkan: kardus, tas belanja, keranjang cucian, toples.

```
Scene: Grandma's bedroom in an old Javanese-Indonesian house, at night around 8 p.m., lit by a warm
yellow ceiling lamp. Back wall with faded cream wallpaper with tiny flower dots, a wooden window with
cream curtains showing a dark blue night sky and a crescent moon. On the left, a tall carved teak
wardrobe with a long mirror on one door. Next to it, a wooden vanity table with an oval mirror; on the
vanity sits an open, empty red velvet jewelry box, clearly the focal point, with a small glow on it.
In the center-right, an old wooden double bed with a batik bedspread and two puffy pillows; a fat
orange-and-white cat is sleeping curled up on one pillow. On the wall, a framed portrait of a smiling
old grandpa with a black peci cap, and a small white first-aid box with a red cross. A round red alarm
clock on a bedside table, a standing electric fan, a wooden walking cane leaning on the wall, a low
shelf with a folded prayer mat, a pair of green slippers beside the bed, an oval maroon rug on the
wooden floor. Cozy but slightly mysterious mood. Keep all important objects away from the edges.
No cardboard boxes, no bags, no baskets, no jars.
```

## Lewat Claude Code (MCP Hugging Face, gratis)

Proyek ini punya [.mcp.json](../.mcp.json) yang menyambungkan server MCP Hugging Face. Token diambil dari environment variable `HF_TOKEN`, lalu Space `evalstate/flux1_schnell` ditambahkan di Settings → MCP akun Hugging Face.

FLUX schnell hanya membaca sekitar 70 kata, jadi blok gaya dan adegan dipadatkan. Ukuran 1344 × 784 (≈ 12:7), 4 langkah.

Hasil terpakai untuk kasus #7 (`static/adegan/2026-11-08.webp`, seed 21):

```
Cartoon caricature illustration, cozy mystery board game box art, bold uneven hand-inked outlines, flat colors
with cel shading, chunky wonky furniture. Grandma's bedroom in an old Indonesian house at night, front view.
Cream wallpaper with tiny flowers. Left: carved teak wardrobe. Middle: vanity table with oval mirror, on it an
open empty red velvet jewelry box. Right: wooden bed with batik blanket, fat orange-white cat asleep on pillow.
Window with moon, warm lamp light. Clean bare wooden floor with one small rug. No people, no text.
```

Pelajaran dari percobaan:

- **Sebut posisi benda.** Menulis "Left / Middle / Right" membuat benda fokus berada di tempatnya. Tanpa itu, kotak perhiasan malah muncul di kasur.
- **Larangan seperti "no jars" kurang dipatuhi.** Lebih ampuh menulis apa yang ada di sana, misalnya "clean bare wooden floor", supaya tidak muncul wadah yang mirip pilihan barang kasus.
- **Seed yang sama dengan prompt sedikit diubah** menghasilkan komposisi yang mirip. Ini berguna untuk perbaikan kecil.

## Batas akun gratis (teruji 24 Des 2026)

- Ada **dua batas** yang berlaku sekaligus: kuota 300 detik GPU per hari, dan batas jumlah run. Batas run kena setelah sekitar 8 gambar, padahal kuota detiknya masih tersisa ±258 detik.
- **Jangan kirim beberapa permintaan sekaligus**, karena permintaan paralel langsung ditolak. Jalankan satu per satu.
- Kuota direset 24 jam setelah pemakaian pertama.
- Prompt dibatasi 77 token CLIP. Kata-kata di akhir prompt yang panjang bisa terabaikan, jadi taruh hal penting di depan.

## Antrean adegan (belum dibuat)

Semuanya memakai seed 21 dan 1344 × 784. Kasus ruang tamu berbagi deskripsi dasar yang sama supaya ruangannya terlihat sama.

| Kasus | Prompt |
|---|---|
| #2 · 2026-11-03 Kumis di Foto | `… Old Indonesian living room, front view, cream wallpaper with tiny flowers. Left: tall wooden bookshelf. Middle: green sofa and low wooden coffee table. Right: small cabinet with rotary telephone. Window with curtains. Bright morning sunlight. Above the sofa a big framed family photo where every face has a silly thick doodled mustache. Fat orange-white cat asleep on an armchair. No text.` |
| #3 · 2026-11-04 Uang Arisan | `… Left: tall wooden bookshelf. Middle: green sofa, low coffee table, framed painting above. Right: small cabinet with rotary telephone on top, its little door wide open, an empty torn white envelope on the floor. Window with long curtains. Night, warm lamp light. No people, no text.` |
| #4 · 2026-11-05 Guci Kakek | `… Left: tall wooden bookshelf. Middle: green sofa and low wooden coffee table. Right: big potted plant with broken blue ceramic vase shards peeking out behind it. Framed painting, window with curtains. Bright morning sunlight. Fat orange-white cat asleep on an armchair. No people, no text.` |
| #5 · 2026-11-06 HP Raka | `… Left: tall wooden bookshelf. Middle: green sofa and low wooden coffee table. In front: an empty phone tripod with a round ring light, the phone holder empty. Right: small cabinet with rotary telephone. Window with curtains. Night, lamps just switched back on. No people, no text.` |
| #6 · 2026-11-07 Rendang | `… Old Indonesian kitchen at night, front view, warm lamp light, green tiled wall. Left: old clay stove with a kettle. Middle: wooden table with a big pot of dark rendang curry and an open woven food cover beside it. Right: tall old fridge with a fat orange-white cat asleep on top. Clean empty counters. No people, no text.` |

`…` = blok gaya pendek: *Cartoon caricature illustration, cozy mystery board game box art, bold uneven hand-inked outlines, flat colors with cel shading, chunky wonky furniture.* Prompt kasus #3–#5 juga diawali deskripsi dasar ruang tamu dari kasus #2.
