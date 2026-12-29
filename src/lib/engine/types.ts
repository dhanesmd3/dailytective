// Tipe data bersama untuk mesin kasus, server, dan UI. Lihat dokumen 09 (Konsep v2: grid deduksi).
//
// Model kasus v2 (ala logic grid): setiap tersangka berpasangan dengan TEPAT SATU barang dan SATU tempat
// (hari Minggu juga satu motif), tidak ada yang dipakai dua orang. Salah satu tersangka adalah pelaku.
// Jawaban = pelaku + barang dan tempat pasangannya (+ motif) (+ clue awal yang palsu, hari Sabtu).

/** 'kenapa' (motif) hanya dipakai di kasus besar hari Minggu. */
export type Kategori = 'siapa' | 'pakai' | 'dimana' | 'kenapa';
export const KATEGORI: readonly Kategori[] = ['siapa', 'pakai', 'dimana', 'kenapa'];

/** Kategori yang dipasangkan dengan tersangka di grid. */
export type KategoriPasangan = 'pakai' | 'dimana' | 'kenapa';
export const KATEGORI_PASANGAN: readonly KategoriPasangan[] = ['pakai', 'dimana', 'kenapa'];

/** Bagian tuduhan: kategori kasus, ditambah 'palsu' (clue awal yang ditanam pelaku) di hari Sabtu. */
export type BagianTuduhan = Kategori | 'palsu';

/** Jawaban/tuduhan: pelaku dan pasangannya. */
export interface Kombinasi {
	siapa: string;
	pakai: string;
	dimana: string;
	kenapa?: string;
	/** Id clue awal yang palsu. Hanya di kasus dengan bukti palsu. */
	palsu?: string;
}

export type PilihanKasus = { siapa: string[]; pakai: string[]; dimana: string[]; kenapa?: string[] };

export type JenisKasus =
	| 'pencurian'
	| 'kehilangan'
	| 'sabotase'
	| 'kejahilan'
	| 'pecah_rusak'
	| 'pembunuhan';

export type NilaiAtribut = string | number | boolean;
export type Operator = '=' | '!=' | '<' | '<=' | '>' | '>=';

/**
 * Cara menunjuk SATU tersangka di dunia kasus: lewat namanya, lewat barang/tempat/motif pasangannya,
 * atau "si pelaku". Contoh: { "dimana": "dapur" } = orang yang berada di dapur.
 */
export type Rujukan =
	| { siapa: string }
	| { pakai: string }
	| { dimana: string }
	| { kenapa: string }
	| { pelaku: true };

/** Logika satu clue. Dievaluasi terhadap satu dunia (pasangan lengkap + pelaku). */
export type Logika =
	/** a dan b orang yang sama. "Dimas di teras" = sama({siapa:dimas},{dimana:teras}). */
	| { tipe: 'sama'; a: Rujukan; b: Rujukan }
	/** a dan b orang yang berbeda. */
	| { tipe: 'beda'; a: Rujukan; b: Rujukan }
	/** Atribut orang yang dirujuk. "Yang di dapur kidal" = atribut({dimana:dapur}, tangan, kidal). */
	| { tipe: 'atribut'; ref: Rujukan; atribut: string; nilai: NilaiAtribut; op?: Operator }
	/** Sifat barang/tempat milik orang yang dirujuk. "Pelaku memegang benda logam". */
	| { tipe: 'sifat'; ref: Rujukan; kategori: 'pakai' | 'dimana'; sifat: string; ada?: boolean }
	/** Perbandingan atribut angka dua orang. "Yang di teras lebih tinggi dari Dimas". */
	| { tipe: 'banding'; a: Rujukan; b: Rujukan; atribut: string; op: '<' | '>' }
	| { tipe: 'tidak'; isi: Logika }
	| { tipe: 'atau'; isi: Logika[] }
	| { tipe: 'dan'; isi: Logika[] }
	| { tipe: 'jika'; jika: Logika; maka: Logika };

export interface ClueAwal {
	id: string;
	teks: string;
}

/** Kartu clue tertutup. Judulnya terlihat sejak awal, isinya baru dikirim saat dibuka. */
export interface KartuClue {
	id: string;
	judul: string;
	/** Gambar di punggung kartu: id ikon atau tokoh. Terlihat sebelum dibuka, jadi harus cocok dengan judul, bukan isinya. */
	lambang?: string;
	teks: string;
}

export type Waktu = 'malam' | 'siang' | 'sore';

/** Kartu ilustrasi pembuka: ruangan tempat kejadian ditemukan, plus keadaannya. Bukan petunjuk jawaban. */
export interface Adegan {
	ruangan: string;
	waktu?: Waktu;
	/** Benda sementara yang digambar di ruangan (cangkir, jejak lumpur, kotak terbuka). */
	tambah?: string[];
	/** Posisi Si Belang. */
	belang?: string;
	/** Keterangan di bawah ilustrasi, mis. "Ruang tamu, pukul 21.00". */
	keterangan: string;
	/**
	 * Ilustrasi jadi (PNG/WebP/JPG) di static/adegan/, mis. "2026-11-08.png". Kalau ada, dipakai menggantikan
	 * ilustrasi vektor `ruangan`; kalau file gagal dimuat, ilustrasi vektor tetap tampil.
	 */
	gambar?: string;
}

/** State ilustrasi ruangan (dipakai komponen ruang/). */
export type StateRuangan = Pick<Adegan, 'tambah' | 'belang' | 'waktu'>;

export interface Penjelasan {
	teks: string;
	/** Id clue awal / kartu yang dipakai di langkah ini. */
	bukti: string[];
}

/** Pasangan setiap tersangka: barang, tempat, (motif). */
export type Penugasan = Record<string, { pakai: string; dimana: string; kenapa?: string }>;

export interface Solusi {
	pelaku: string;
	penugasan: Penugasan;
}

/** Satu file kasus di folder `kasus/`. Berisi bagian publik DAN bagian rahasia; server yang memisahkannya. */
export interface KasusFile {
	versi_skema: 2;
	id: number;
	tanggal: string;
	judul: string;
	jenis: JenisKasus;
	kesulitan: { bintang: 1 | 2 | 3; label: string };
	adegan: Adegan;
	cerita: string;
	pilihan: PilihanKasus;
	clue_awal: ClueAwal[];
	kartu: KartuClue[];
	// --- rahasia: tidak pernah dikirim ke pemain sebelum kasus selesai ---
	/** Id clue awal yang ditanam pelaku (hari Sabtu). Clue ini SALAH; semua clue lain benar. */
	bukti_palsu?: string;
	solusi: Solusi;
	logika: Record<string, Logika>;
	penjelasan: Penjelasan[];
	komentar_nenek: string;
	/** Terjemahan teks kasus, per kode bahasa. Yang tidak diterjemahkan memakai teks Indonesia. */
	terjemahan?: Partial<Record<'en', TerjemahanKasus>>;
}

export interface TerjemahanKasus {
	judul?: string;
	cerita?: string;
	adegan?: string;
	clue_awal?: Record<string, string>;
	kartu?: Record<string, { judul?: string; teks?: string }>;
	/** Urutan sama dengan `penjelasan` di kasus. */
	penjelasan?: string[];
	komentar_nenek?: string;
}

// --- Data dunia (folder data/) ---

export interface AtributKarakter {
	tinggi: 'tinggi' | 'sedang' | 'pendek';
	tinggi_cm: number;
	tangan: 'kidal' | 'kanan';
	sepatu: number;
	rambut: string;
	kacamata: boolean;
	kelamin: 'L' | 'P';
	tinggal_di_rumah: boolean;
}

export interface Karakter {
	id: string;
	nama: string;
	peran: string;
	usia: number;
	atribut: AtributKarakter;
	ciri: string[];
	kebiasaan: string;
	en?: { nama: string; peran: string; rambut: string; kebiasaan: string };
}

export interface Barang {
	id: string;
	nama: string;
	nama_en?: string;
	kelompok: string;
	/** Sifat yang bisa disebut clue: "logam", "tajam", "berat", ... (lihat data/sifat.json). */
	sifat?: string[];
}

export interface Motif {
	id: string;
	nama: string;
	nama_en?: string;
}

export interface Lokasi {
	id: string;
	nama: string;
	nama_en?: string;
	jenis: 'ruangan' | 'titik';
	ruangan?: string;
	/** "luar", "dalam", "tinggi", ... */
	sifat?: string[];
}

export interface Ruangan {
	id: string;
	nama: string;
	nama_en?: string;
	ilustrasi: boolean;
}

export interface Sifat {
	id: string;
	nama: string;
	nama_en?: string;
}

export interface DataDunia {
	karakter: Karakter[];
	barang: Barang[];
	lokasi: Lokasi[];
	motif: Motif[];
	ruangan: Ruangan[];
	sifat: Sifat[];
}

// --- Sesi main ---

export interface Tuduhan extends Kombinasi {
	benar: number;
}

export type StatusSesi = 'berjalan' | 'menang' | 'kalah';

export interface Sesi {
	versi: 2;
	pemain_id: string;
	kasus_id: number;
	tanggal: string;
	/** Id kartu clue yang sudah dibuka, urut. */
	kartu: string[];
	tuduhan: Tuduhan[];
	status: StatusSesi;
	mulai_at: string;
	selesai_at: string | null;
	/** Percobaan ke berapa. Tidak ada = 1 (belum pernah mengulang). */
	percobaan?: number;
	/** Hasil percobaan pertama. Statistik, streak, dan teks share memakai ini, bukan percobaan ulang. */
	pertama?: RingkasanPercobaan;
	/** Pemain yang gagal memilih melihat jawaban. Sesudahnya kasus tidak bisa diulang. */
	jawaban_dibuka?: boolean;
}

export type RingkasanPercobaan = Pick<Sesi, 'kartu' | 'tuduhan' | 'status' | 'mulai_at' | 'selesai_at'>;
